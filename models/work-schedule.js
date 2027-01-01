module.exports = function createWorkScheduleModel(dbPool) {
  const workCalendar = require('../services/work-calendar');
  return {
    async getConfig() {
      try {
        const [rows] = await dbPool.execute(
          `SELECT id, title, morning_addtime, morning_endtime, afternoon_addtime, afternoon_endtime,
                  shift_type, apply_days, custom_days, late_allow_min, break_min, work_coeff, ot_mode, overnight, daily_checkin_limit,
                  addtime, finishtime, day_off, overtime_start, overtime_end
           FROM hrm_work_schedule ORDER BY id DESC LIMIT 1`
        );
        return rows[0] || null;
      } catch (error) { throw error; }
    },
    async saveConfig({
      title, morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime,
      shiftType, applyDays, customDays, lateAllowMin, breakMin, workCoeff, otMode, overnight, dailyCheckinLimit, overtimeStart, overtimeEnd
    }, executor = dbPool) {
      const addtime  = Math.floor(new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() / 1000);
      const finishtime = Math.floor(new Date(new Date().getFullYear() + 10, 0, 1).getTime() / 1000);
      const safeTitle = String(title || 'Ca hành chính').slice(0, 100);
      const safeShift = ['HC','ca1','ca2','dem'].includes(shiftType) ? shiftType : 'HC';
      const safeDays  = ['mon-fri','mon-sat','custom','alternate','monthly'].includes(applyDays) ? applyDays : 'mon-fri';
      const safeCDays = String(customDays || '[]').slice(0, 50);
      const safeLate  = Math.min(Math.max(Number(lateAllowMin) || 0, 0), 120);
      const safeBreak = Math.min(Math.max(Number(breakMin)     || 0, 0), 480);
      const safeCoeff = [2.0, 1.0, 0.5].includes(Number(workCoeff)) ? Number(workCoeff) : 1.0;
      const safeOt    = otMode === 'auto' ? 'auto' : 'manual';
      const safeOvnt  = overnight ? 1 : 0;
      const safeLimit = Number(dailyCheckinLimit);
      if (!Number.isInteger(safeLimit) || safeLimit < 0 || safeLimit > 100) throw new Error('Số lượt check-in phải từ 0 đến 100.');

      const [existing] = await executor.execute('SELECT id FROM hrm_work_schedule ORDER BY id DESC LIMIT 1');
      if (existing.length) {
        await executor.execute(
          `UPDATE hrm_work_schedule
           SET title=?, morning_addtime=?, morning_endtime=?, afternoon_addtime=?, afternoon_endtime=?,
               shift_type=?, apply_days=?, custom_days=?, late_allow_min=?, break_min=?, work_coeff=?, ot_mode=?, overnight=?, daily_checkin_limit=?, overtime_start=?, overtime_end=?
           WHERE id=?`,
          [safeTitle, morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime,
           safeShift, safeDays, safeCDays, safeLate, safeBreak, safeCoeff, safeOt, safeOvnt, safeLimit, overtimeStart, overtimeEnd, existing[0].id]
        );
        return existing[0].id;
      }
      const [result] = await executor.execute(
        `INSERT INTO hrm_work_schedule
           (title, morning_addtime, morning_endtime, afternoon_addtime, afternoon_endtime,
            day_off, workday, addtime, finishtime,
            shift_type, apply_days, custom_days, late_allow_min, break_min, work_coeff, ot_mode, overnight, daily_checkin_limit, overtime_start, overtime_end)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [safeTitle, morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime,
         '[]', '[]', addtime, finishtime,
         safeShift, safeDays, safeCDays, safeLate, safeBreak, safeCoeff, safeOt, safeOvnt, safeLimit, overtimeStart, overtimeEnd]
      );
      return result.insertId;
    },
    async listDayOff(year, month) {
      const [rows] = await dbPool.execute('SELECT id, day, month, year, title FROM hrm_day_off WHERE year=? AND month=? ORDER BY day ASC', [year, month]);
      return rows;
    },
    async getCalendar(year, month) {
      const [config, overrides, dayOffs] = await Promise.all([
        this.getConfig(), workCalendar.getOverrides(dbPool, year, month), this.listDayOff(year, month)
      ]);
      const offDays = new Set(dayOffs.map(row => Number(row.day)));
      if (config?.day_off) {
        let legacyDays;
        try { legacyDays = JSON.parse(config.day_off); } catch { legacyDays = String(config.day_off).split(','); }
        if (Array.isArray(legacyDays)) legacyDays.forEach(day => offDays.add(Number(day)));
      }
      const days = [];
      const weekend = [];
      for (let day = 1; day <= new Date(year, month, 0).getDate(); day++) {
        const date = new Date(year, month - 1, day);
        const scheduled = workCalendar.isWorkDay(date, config, overrides);
        const working = scheduled && !offDays.has(day);
        days.push({ day, working, scheduled, outsideOffice: date.getDay() === 0 });
        if (date.getDay() === 0 || date.getDay() === 6) weekend.push({ date: workCalendar.dateKey(date), day, weekday: date.getDay(), scheduled: workCalendar.isWorkDay(date, { apply_days: 'alternate' }, overrides), holiday: offDays.has(day) });
      }
      const workDays = days.filter(day => day.working).length;
      return { days, weekend, stats: { totalDays: days.length, workDays, offDays: days.length - workDays } };
    },
    async saveSchedule(config, weekend, actorId) {
      const connection = await dbPool.getConnection();
      try {
        await connection.beginTransaction();
        await this.saveConfig(config, connection);
        for (const item of weekend) {
          await connection.execute('INSERT INTO hrm_work_calendar_override (work_date, is_working) VALUES (?, ?) ON DUPLICATE KEY UPDATE is_working = VALUES(is_working)', [item.date, item.working ? 1 : 0]);
        }
        await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'schedule','Lịch làm việc đã được cập nhật','/home' FROM hrm_users WHERE is_active=1 AND id<>?",[actorId,actorId]);
        await connection.commit();
      } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
    },
    async addDayOff({ day, month, year, title },actorId) {
      const c=await dbPool.getConnection();try{await c.beginTransaction();const [result]=await c.execute('INSERT INTO hrm_day_off (day, month, year, title) VALUES (?, ?, ?, ?)', [day, month, year, title || '']);
        await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'schedule','Lịch nghỉ chung đã được cập nhật','/home' FROM hrm_users WHERE is_active=1 AND id<>?",[actorId,actorId]);await c.commit();return result.insertId;
      }catch(error){await c.rollback();throw error;}finally{c.release();}
    },
    async updateDayOff({ id, day, month, year, title },actorId) {
      const c=await dbPool.getConnection();try{await c.beginTransaction();const [result]=await c.execute('UPDATE hrm_day_off SET day=?, month=?, year=?, title=? WHERE id=?', [day, month, year, title || '', id]);
        if(result.changedRows)await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'schedule','Lịch nghỉ chung đã được cập nhật','/home' FROM hrm_users WHERE is_active=1 AND id<>?",[actorId,actorId]);await c.commit();
      }catch(error){await c.rollback();throw error;}finally{c.release();}
    },
    async deleteDayOff(id,actorId) {
      const c=await dbPool.getConnection();try{await c.beginTransaction();const [result]=await c.execute('DELETE FROM hrm_day_off WHERE id=?', [id]);
        if(result.affectedRows)await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'schedule','Lịch nghỉ chung đã được cập nhật','/home' FROM hrm_users WHERE is_active=1 AND id<>?",[actorId,actorId]);await c.commit();
      }catch(error){await c.rollback();throw error;}finally{c.release();}
    },
    async getMonthStats(year, month) {
      const daysInMonth = new Date(year, month, 0).getDate();

      // Lấy cấu hình lịch làm việc để biết những ngày nào trong tuần là ngày làm việc
      const config = await this.getConfig();
      const applyDays = config ? config.apply_days : 'mon-fri';
      let customWorkDays = [];
      if (applyDays === 'custom' && config && config.custom_days) {
        try { customWorkDays = JSON.parse(config.custom_days); } catch { customWorkDays = []; }
      }

      // Xác định ngày làm việc trong tuần: 0=CN, 1=T2, ..., 6=T7
      const isWorkDayOfWeek = (dow) => {
        if (applyDays === 'mon-fri') return dow >= 1 && dow <= 5;
        if (applyDays === 'mon-sat') return dow >= 1 && dow <= 6;
        if (applyDays === 'custom')  return customWorkDays.includes(dow);
        return dow >= 1 && dow <= 5;
      };

      // Lấy danh sách ngày nghỉ lễ trong tháng
      const [offRows] = await dbPool.execute(
        'SELECT day FROM hrm_day_off WHERE year=? AND month=?',
        [year, month]
      );
      const offDaySet = new Set(offRows.map(r => Number(r.day)));

      // Đếm ngày làm việc thực tế: ngày trong tuần hợp lệ VÀ không phải ngày nghỉ lễ
      let workDays = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        const dow = new Date(year, month - 1, d).getDay(); // 0=CN
        if (isWorkDayOfWeek(dow) && !offDaySet.has(d)) {
          workDays++;
        }
      }

      // Ngày nghỉ = tổng ngày - ngày làm việc
      const offDays = daysInMonth - workDays;
      return { totalDays: daysInMonth, workDays, offDays };
    }
  };
};
