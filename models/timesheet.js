'use strict';

module.exports = function createTimesheetModel(dbPool) {
  const defaultSchedule = {
    morning_addtime: '07:30:00',
    morning_work_time: '08:00:00',
    morning_endtime: '12:00:00',
    afternoon_addtime: '13:00:00',
    afternoon_work_time: '13:30:00',
    afternoon_endtime: '17:30:00'
  };

  const truncate = (value, precision = 2) => {
    const multiplier = 10 ** precision;
    return Math.trunc(value * multiplier) / multiplier;
  };

  const timeOnDate = (timestamp, time) => {
    const date = new Date(timestamp * 1000);
    const parts = String(time || '00:00:00').split(':').map(Number);
    date.setHours(parts[0] || 0, parts[1] || 0, parts[2] || 0, 0);
    return Math.floor(date.getTime() / 1000);
  };

  const calculateWorkingTime = (record, schedule) => {
    const result = { workingDays: 0, lateMinutes: 0, isOvertime: false };
    if (!record.end_time) return result;

    const morningWork = timeOnDate(record.start_time, schedule.morning_work_time);
    const morningEnd = timeOnDate(record.start_time, schedule.morning_endtime);
    const afternoonOpen = timeOnDate(record.start_time, schedule.afternoon_addtime);
    const afternoonWork = timeOnDate(record.start_time, schedule.afternoon_work_time);
    const officeEnd = timeOnDate(record.start_time, schedule.afternoon_endtime);
    const actualStart = Number(record.start_time);
    let actualEnd = Number(record.end_time);

    if (actualStart > officeEnd) {
      result.isOvertime = true;
      result.workingDays = truncate((actualEnd - actualStart) / (8 * 60 * 60));
      return result;
    }
    actualEnd = Math.min(actualEnd, officeEnd);

    if (actualStart > morningWork && actualStart < morningEnd) {
      result.lateMinutes = Math.round((actualStart - morningWork) / 60);
    } else if (actualStart > afternoonWork && actualStart < officeEnd) {
      result.lateMinutes = Math.round((actualStart - afternoonWork) / 60);
    }

    if (actualStart <= morningWork && actualEnd >= officeEnd) {
      result.workingDays = 1;
    } else if (actualStart <= morningWork && actualEnd >= morningEnd && actualEnd < afternoonWork) {
      result.workingDays = 0.5;
    } else if (actualStart >= afternoonOpen && actualStart <= afternoonWork && actualEnd >= officeEnd) {
      result.workingDays = 0.5;
    } else if (actualStart > morningWork && actualStart < morningEnd && actualEnd >= officeEnd) {
      result.workingDays = 1;
    } else if (actualStart > morningWork && actualStart < morningEnd && actualEnd >= morningEnd && actualEnd < afternoonWork) {
      result.workingDays = 0.5;
    } else if (actualStart > afternoonWork && actualStart < officeEnd && actualEnd >= officeEnd) {
      result.workingDays = 0.5;
    } else if (actualStart > morningWork && actualStart < morningEnd && actualEnd < morningEnd) {
      result.workingDays = truncate(0.5 * ((actualEnd - actualStart) / (morningEnd - morningWork)));
    } else if (actualStart > afternoonWork && actualStart < officeEnd && actualEnd < officeEnd) {
      result.workingDays = truncate(0.5 * ((actualEnd - actualStart) / (officeEnd - afternoonWork)));
    } else if (actualStart <= morningWork && actualEnd < officeEnd && actualEnd > afternoonWork) {
      result.workingDays = 0.5 + truncate(0.5 * ((actualEnd - afternoonWork) / (officeEnd - afternoonWork)));
    } else if (actualStart <= morningWork && actualEnd > morningEnd && actualEnd < afternoonWork) {
      result.workingDays = 0.5;
    }

    return result;
  };

  const monthRange = (year, month) => ({
    start: Math.floor(new Date(year, month - 1, 1).getTime() / 1000),
    end: Math.floor(new Date(year, month, 0, 23, 59, 59).getTime() / 1000)
  });

  const getSchedule = async (year, month) => {
    const range = monthRange(year, month);
    try {
      const [rows] = await dbPool.execute(
        `SELECT morning_addtime, morning_work_time, morning_endtime,
                afternoon_addtime, afternoon_work_time, afternoon_endtime
         FROM hrm_work_schedule
         WHERE addtime <= ? AND finishtime >= ?
         ORDER BY addtime DESC LIMIT 1`,
        [range.end, range.start]
      );
      const row = rows[0] || {};
      return Object.fromEntries(Object.entries(defaultSchedule).map(([key, fallback]) => [key, row[key] || fallback]));
    } catch {
      return { ...defaultSchedule };
    }
  };

  const getMonthData = async (userId, year, month) => {
    const range = monthRange(year, month);
    const schedule = await getSchedule(year, month);
    const [[profileRows], [records], [holidays], [leaveRows]] = await Promise.all([
      dbPool.execute(
        `SELECT u.id, u.username, u.full_name, p.employee_code, p.mcc_id,
                p.position, d.title AS department_name, g.title AS group_name
         FROM hrm_users AS u
         LEFT JOIN hrm_employee_profiles AS p ON p.user_id = u.id
         LEFT JOIN hrm_department AS d ON d.id = p.department_id
         LEFT JOIN hrm_group AS g ON g.id = p.group_id
         WHERE u.id = ? LIMIT 1`,
        [userId]
      ),
      dbPool.execute(
        `SELECT f.*, ci.title AS checkin_title, ci.id_symbol AS checkin_symbol,
                ci.note_c AS checkin_note, co.title AS checkout_title,
                co.id_symbol AS checkout_symbol, co.note_c AS checkout_note
         FROM hrm_face AS f
         LEFT JOIN hrm_classification AS ci ON ci.id = f.id_classification_checkin
         LEFT JOIN hrm_classification AS co ON co.id = f.id_classification_checkout
         WHERE f.userid = ? AND f.start_time >= ? AND f.start_time <= ?
         ORDER BY f.start_time`,
        [userId, range.start, range.end]
      ),
      dbPool.execute(
        `SELECT day, title FROM hrm_day_off WHERE year = ? AND month = ?
         UNION ALL
         SELECT DAY(day) AS day, title
         FROM hrm_work_schedule_day_off
         WHERE day >= FROM_UNIXTIME(?) AND day <= FROM_UNIXTIME(?)`,
        [year, month, range.start, range.end]
      ),
      dbPool.execute(
        `SELECT r.day, r.title, r.leave_type, c.id_symbol, c.note_c
         FROM hrm_day_off_request AS r
         LEFT JOIN hrm_classification AS c ON c.id = r.id_classification
         WHERE r.userid = ? AND r.status = 1 AND r.year = ? AND r.month = ?`,
        [userId, year, month]
      )
    ]);

    const recordsByDay = new Map();
    records.forEach(record => {
      const day = new Date(Number(record.start_time) * 1000).getDate();
      if (!recordsByDay.has(day)) recordsByDay.set(day, []);
      recordsByDay.get(day).push(record);
    });
    const holidayByDay = new Map(holidays.map(item => [Number(item.day), item]));
    const leaveByDay = new Map(leaveRows.map(item => [Number(item.day), item]));
    const daysInMonth = new Date(year, month, 0).getDate();
    const days = [];
    const symbolCounts = new Map();
    let totalWorkingDays = 0;
    let totalWorkingHours = 0;
    let totalLateMinutes = 0;
    let attendanceDays = 0;

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dailyRecords = recordsByDay.get(day) || [];
      const holiday = holidayByDay.get(day) || null;
      const leave = leaveByDay.get(day) || null;
      const date = new Date(year, month - 1, day);
      const base = {
        day,
        date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        weekday: ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][date.getDay()],
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        holiday: holiday?.title || '',
        leave: leave ? {
          title: leave.title,
          symbol: leave.id_symbol || 'N/P',
          note: leave.note_c || '',
          leaveType: Number(leave.leave_type)
        } : null,
        records: dailyRecords.length
      };

      if (!dailyRecords.length) {
        days.push({ ...base, hasAttendance: false, checkinTime: '', checkoutTime: '', workingHours: 0,
          workingDays: 0, lateMinutes: 0, isOvertime: false, checkinSymbol: leave ? 'N/P' : '',
          checkoutSymbol: leave?.id_symbol || '', detailId: 0 });
        continue;
      }

      attendanceDays += 1;
      const first = dailyRecords[0];
      const completed = dailyRecords.filter(item => Number(item.end_time) > 0);
      const last = completed.reduce((current, item) => !current || Number(item.end_time) > Number(current.end_time) ? item : current, null) || first;
      const combined = { start_time: Number(first.start_time), end_time: Number(last.end_time) || 0 };
      const working = calculateWorkingTime(combined, schedule);
      const workingHours = dailyRecords.reduce((total, item) => total + (Number(item.end_time) > 0
        ? Math.max(0, Number(item.end_time) - Number(item.start_time)) / 3600 : 0), 0);
      const checkoutSymbol = last.checkout_symbol || (leave && !last.end_time ? leave.id_symbol : '') || '';
      if (checkoutSymbol) symbolCounts.set(checkoutSymbol, (symbolCounts.get(checkoutSymbol) || 0) + 1);
      totalWorkingDays += working.workingDays;
      totalWorkingHours += workingHours;
      totalLateMinutes += working.lateMinutes;

      days.push({
        ...base,
        hasAttendance: true,
        checkinTime: new Date(Number(first.start_time) * 1000).toLocaleTimeString('vi-VN'),
        checkoutTime: last.end_time ? new Date(Number(last.end_time) * 1000).toLocaleTimeString('vi-VN') : '',
        workingHours: Number(workingHours.toFixed(2)),
        workingDays: Number(working.workingDays.toFixed(2)),
        lateMinutes: working.lateMinutes,
        isOvertime: working.isOvertime,
        checkinSymbol: first.checkin_symbol || (leave && !last.end_time ? 'N/P' : '') || '',
        checkinLabel: first.checkin_title || '',
        checkoutSymbol,
        checkoutLabel: last.checkout_title || leave?.title || '',
        detailId: Number(first.id)
      });
    }

    return {
      profile: profileRows[0] || null,
      schedule,
      days,
      summary: {
        totalWorkingDays: Number(totalWorkingDays.toFixed(2)),
        totalWorkingHours: Number(totalWorkingHours.toFixed(2)),
        totalLateMinutes,
        attendanceDays,
        absentDays: daysInMonth - attendanceDays,
        checkoutSymbols: Array.from(symbolCounts, ([symbol, count]) => ({ symbol, count }))
      }
    };
  };

  const getDayDetail = async (userId, recordId) => {
    const [anchorRows] = await dbPool.execute(
      'SELECT id, start_time FROM hrm_face WHERE id = ? AND userid = ? LIMIT 1',
      [recordId, userId]
    );
    if (!anchorRows[0]) return null;
    const anchorDate = new Date(Number(anchorRows[0].start_time) * 1000);
    const start = Math.floor(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate()).getTime() / 1000);
    const end = start + 86_399;
    const [rows] = await dbPool.execute(
      `SELECT f.id, f.start_time, f.end_time, f.location, f.address,
              f.checkout_address, f.img_start, f.img_end, f.note,
              ci.title AS checkin_title, ci.id_symbol AS checkin_symbol, ci.note_c AS checkin_note,
              co.title AS checkout_title, co.id_symbol AS checkout_symbol, co.note_c AS checkout_note
       FROM hrm_face AS f
       LEFT JOIN hrm_classification AS ci ON ci.id = f.id_classification_checkin
       LEFT JOIN hrm_classification AS co ON co.id = f.id_classification_checkout
       WHERE f.userid = ? AND f.start_time BETWEEN ? AND ?
       ORDER BY f.start_time`,
      [userId, start, end]
    );
    return { date: `${anchorDate.getFullYear()}-${String(anchorDate.getMonth() + 1).padStart(2, '0')}-${String(anchorDate.getDate()).padStart(2, '0')}`, records: rows };
  };

  return { getMonthData, getDayDetail };
};
