module.exports = function createCheckinModel(dbPool) {
  const workCalendar = require('../services/work-calendar');
  const getOpenRecord = async (executor, userId, lock = false) => {
    const [rows] = await executor.execute(
      `SELECT id, userid, start_time, end_time, location, address, status,
              recognition_rate, img_start, id_classification_checkin,
              id_classification_checkout
       FROM hrm_face
       WHERE userid = ? AND end_time = 0 AND status != 2
       ORDER BY start_time DESC LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
      [userId]
    );
    return rows[0] || null;
  };

  return {
    async getWorkingDepartments() {
      const [rows] = await dbPool.execute(
        `SELECT u.id, u.full_name, u.username, d.id AS department_id, d.title AS department_title, d.weight
         FROM hrm_users u
         JOIN hrm_roles r ON r.id = u.role_id AND r.role_key = 'employee'
         LEFT JOIN hrm_employee_profiles p ON p.user_id = u.id
         LEFT JOIN hrm_department d ON d.id = p.department_id
         WHERE u.is_active = 1 AND EXISTS (SELECT 1 FROM hrm_face f WHERE f.userid = u.id AND f.end_time = 0 AND f.status != 2)
         ORDER BY d.id IS NULL, d.weight, d.title, d.id, u.full_name, u.id`
      );
      const departments = new Map();
      for (const row of rows) {
        const id = Number(row.department_id || 0);
        if (!departments.has(id)) departments.set(id, { id, title: row.department_title || 'Chưa phân phòng ban', employees: [] });
        departments.get(id).employees.push({ id: Number(row.id), full_name: row.full_name, username: row.username });
      }
      return [...departments.values()];
    },
    /** Lịch làm việc hiện tại (tháng này) */
    async getWorkSchedule() {
      const now = new Date();
      const startOfMonth = Math.floor(new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000);
      const endOfMonth = Math.floor(new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime() / 1000);
      const defaultSchedule = {
        id: 0,
        title: 'Ca hành chính mặc định',
        morning_addtime: '07:30:00',
        morning_endtime: '11:30:00',
        afternoon_addtime: '13:00:00',
        afternoon_endtime: '17:00:00',
        day_off: '',
        workday: '',
        daily_checkin_limit: 0
      };
      try {
        const [rows] = await dbPool.execute(
          `SELECT id, title, morning_addtime, morning_endtime,
                  afternoon_addtime, afternoon_endtime, day_off, workday, daily_checkin_limit, apply_days, custom_days, overtime_start, overtime_end
           FROM hrm_work_schedule
           WHERE addtime <= ? AND finishtime >= ?
           ORDER BY addtime DESC LIMIT 1`,
          [endOfMonth, startOfMonth]
        );
        return rows[0] || defaultSchedule;
      } catch (error) { throw error; }
    },

    /** Trạng thái checkin hiện tại của user */
    async getStatus(userId) {
      const openRecord = await getOpenRecord(dbPool, userId);
      if (openRecord) return { checkedIn: true, record: openRecord };
      const [rows] = await dbPool.execute(
        `SELECT id, userid, start_time, end_time, location, address, status,
                recognition_rate, img_start
         FROM hrm_face
         WHERE userid = ?
         ORDER BY start_time DESC LIMIT 1`,
        [userId]
      );
      const record = rows[0] || null;
      if (!record) return { checkedIn: false, record: null };
      return { checkedIn: false, record };
    },

    async getDailyCheckinUsage(userId) {
      const now = new Date();
      const start = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000);
      const end = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() / 1000);
      const [schedule, [rows]] = await Promise.all([
        this.getWorkSchedule(),
        dbPool.execute('SELECT COUNT(*) AS total FROM hrm_face WHERE userid = ? AND start_time >= ? AND start_time < ?', [userId, start, end])
      ]);
      const limit = Number(schedule.daily_checkin_limit) || 0;
      const used = Number(rows[0].total);
      return { limit, used, remaining: limit ? Math.max(0, limit - used) : null };
    },

    /** Quy tắc chấm công hiện tại của nhân viên. */
    async getAttendanceContext(userId) {
      const now = new Date();
      const [schedule, dayOffResult, profileResult] = await Promise.all([
        this.getWorkSchedule(),
        dbPool.execute(
          'SELECT id, title FROM hrm_day_off WHERE day = ? AND month = ? AND year = ? LIMIT 1',
          [now.getDate(), now.getMonth() + 1, now.getFullYear()]
        ),
        dbPool.execute(
          'SELECT department_id FROM hrm_employee_profiles WHERE user_id = ? LIMIT 1',
          [userId]
        )
      ]);
      const configuredDayOff = dayOffResult[0][0] || null;
      let scheduleDaysOff = [];
      if (schedule?.day_off) {
        try {
          const parsed = JSON.parse(schedule.day_off);
          scheduleDaysOff = Array.isArray(parsed) ? parsed.map(Number) : [];
        } catch {
          scheduleDaysOff = String(schedule.day_off).split(',').map(Number);
        }
      }
      const overrides = ['alternate', 'monthly'].includes(schedule?.apply_days) ? await workCalendar.getOverrides(dbPool, now.getFullYear(), now.getMonth() + 1) : {};
      const scheduled = workCalendar.isWorkDay(now, schedule, overrides);
      const dayOff = configuredDayOff || (scheduleDaysOff.includes(now.getDate()) || !scheduled
        ? { title: 'Ngày nghỉ theo lịch làm việc' }
        : null);
      const departmentId = Number(profileResult[0][0]?.department_id || 0);
      let classifications = [];
      if (departmentId > 0) {
        const [rows] = await dbPool.execute(
          `SELECT id, title, note_c, id_symbol
           FROM hrm_classification
           WHERE id_department = ?
           ORDER BY title, id`,
          [departmentId]
        );
        classifications = rows;
      }

      const currentTime = [now.getHours(), now.getMinutes(), now.getSeconds()]
        .map(value => String(value).padStart(2, '0')).join(':');
      const inRange = (start, end) => Boolean(start && end && currentTime >= start && currentTime <= end);
      const effectiveSchedule = schedule || {
        morning_addtime: '07:30:00',
        morning_endtime: '11:30:00',
        afternoon_addtime: '13:00:00',
        afternoon_endtime: '17:00:00'
      };
      const isSunday = now.getDay() === 0;
      const isWorkingTime = !dayOff && !isSunday && (
        inRange(effectiveSchedule.morning_addtime, effectiveSchedule.morning_endtime)
        || inRange(effectiveSchedule.afternoon_addtime, effectiveSchedule.afternoon_endtime)
      );
      const overtimeStart = effectiveSchedule.overtime_start;
      const overtimeEnd = effectiveSchedule.overtime_end;
      const minute = now.getHours() * 60 + now.getMinutes();
      const toMinutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
      const startMinute = overtimeStart ? toMinutes(overtimeStart) : 0;
      const endMinute = overtimeEnd ? toMinutes(overtimeEnd) : 0;
      const inOvertime = Boolean(overtimeStart && overtimeEnd && startMinute !== endMinute &&
        (startMinute < endMinute ? minute >= startMinute && minute < endMinute : minute >= startMinute || minute < endMinute));

      return {
        isDayOff: Boolean(dayOff),
        dayOffTitle: dayOff?.title || '',
        isWorkingTime,
        inOvertime,
        requireConfirm: !isWorkingTime,
        message: dayOff
          ? `Hôm nay là ngày nghỉ${dayOff.title ? `: ${dayOff.title}` : ''}. Bạn vẫn muốn checkin?`
          : (isSunday ? 'Chủ nhật là ngày ngoài hành chính. Bạn vẫn muốn checkin?' : isWorkingTime
              ? 'Đang trong thời gian làm việc.'
              : inOvertime ? 'Bạn đang trong khung giờ làm thêm. Bạn vẫn muốn checkin?' : 'Bạn đang checkin ngoài thời gian làm việc. Bạn vẫn muốn tiếp tục?'),
        classifications
      };
    },

    async classificationIsValid(userId, classificationId) {
      const [rows] = await dbPool.execute(
        `SELECT c.id
         FROM hrm_classification AS c
         INNER JOIN hrm_employee_profiles AS p ON p.department_id = c.id_department
         WHERE p.user_id = ? AND c.id = ?
         LIMIT 1`,
        [userId, classificationId]
      );
      return rows.length > 0;
    },

    /** Lịch sử 30 ngày gần nhất */
    async getHistory(userId, limit = 20) {
      const [rows] = await dbPool.execute(
        `SELECT id, start_time, end_time, address, recognition_rate,
                img_start, img_end, status, note, location
         FROM hrm_face
         WHERE userid = ?
         ORDER BY start_time DESC LIMIT ?`,
        [userId, limit]
      );
      return rows;
    },

    /** Thống kê tháng hiện tại */
    async getMonthStats(userId) {
      const now = new Date();
      const startTs = Math.floor(new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000);
      const endTs = Math.floor(new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime() / 1000);
      const [rows] = await dbPool.execute(
        `SELECT
           COUNT(*) AS total_sessions,
           SUM(CASE WHEN end_time > 0 AND status = 2 THEN 1 ELSE 0 END) AS completed,
           SUM(CASE WHEN end_time > 0 AND status = 2 THEN (end_time - start_time) ELSE 0 END) AS total_seconds,
           SUM(CASE WHEN end_time = 0 THEN 1 ELSE 0 END) AS ongoing
         FROM hrm_face
         WHERE userid = ? AND start_time >= ? AND start_time <= ?`,
        [userId, startTs, endTs]
      );
      return rows[0] || { total_sessions: 0, completed: 0, total_seconds: 0, ongoing: 0 };
    },

    /** Checkin */
    async checkin({ userId, latitude, longitude, address, ip, note, classificationId, imagePath }) {
      const startTime = Math.floor(Date.now() / 1000);
      const location = (latitude && longitude) ? `${latitude},${longitude}` : '';
      const connection = await dbPool.getConnection();
      try {
        await connection.beginTransaction();
        await connection.execute('SELECT id FROM hrm_users WHERE id = ? FOR UPDATE', [userId]);
        if (await getOpenRecord(connection, userId, true)) {
          const error = new Error('Bạn đang trong ca làm việc, chưa checkout.');
          error.code = 'ALREADY_CHECKED_IN';
          throw error;
        }
        const now = new Date(startTime * 1000);
        const start = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000);
        const end = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() / 1000);
        const monthStart = Math.floor(new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000);
        const monthEnd = Math.floor(new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime() / 1000);
        const [schedules] = await connection.execute(
          'SELECT daily_checkin_limit FROM hrm_work_schedule WHERE addtime <= ? AND finishtime >= ? ORDER BY addtime DESC LIMIT 1',
          [monthEnd, monthStart]
        );
        const limit = Number(schedules[0]?.daily_checkin_limit) || 0;
        if (limit) {
          const [counts] = await connection.execute('SELECT COUNT(*) AS total FROM hrm_face WHERE userid = ? AND start_time >= ? AND start_time < ?', [userId, start, end]);
          if (Number(counts[0].total) >= limit) {
            const error = new Error(`Bạn đã dùng hết ${limit} lượt check-in hôm nay.`);
            error.code = 'DAILY_CHECKIN_LIMIT';
            throw error;
          }
        }
        const [result] = await connection.execute(
          `INSERT INTO hrm_face
             (userid, userid_for, start_time, end_time, recognition_rate,
               location, address, ip, note, status, id_classification_checkin, img_start)
            VALUES (?, ?, ?, 0, 0, ?, ?, ?, ?, 0, ?, ?)`,
          [userId, userId, startTime, location, address || '', ip || '', note || '', classificationId || 0, imagePath]
        );
        await connection.commit();
        return { id: result.insertId, start_time: startTime };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    /** Checkout */
    async checkout({ userId, latitude, longitude, address, ip, classificationId, imagePath }) {
      const endTime = Math.floor(Date.now() / 1000);
      // Tìm bản ghi đang mở
      const connection = await dbPool.getConnection();
      try {
        await connection.beginTransaction();
        await connection.execute('SELECT id FROM hrm_users WHERE id = ? FOR UPDATE', [userId]);
        const record = await getOpenRecord(connection, userId, true);
        if (!record) {
          await connection.rollback();
          return null;
        }
        await connection.execute(
          `UPDATE hrm_face SET
             end_time = ?, status = 2,
             checkout_latitude = ?, checkout_longitude = ?,
             checkout_address = ?, checkout_ip = ?, id_classification_checkout = ?, img_end = ?
           WHERE id = ?`,
          [endTime, latitude || '', longitude || '', address || '', ip || '', classificationId || 0, imagePath, record.id]
        );
        await connection.commit();
        return { id: record.id, start_time: record.start_time, end_time: endTime };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    }
  };
};
