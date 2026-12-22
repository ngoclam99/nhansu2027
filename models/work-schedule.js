module.exports = function createWorkScheduleModel(dbPool) {
  return {
    async getConfig() {
      try {
        const [rows] = await dbPool.execute(
          `SELECT id, title, morning_addtime, morning_endtime, afternoon_addtime, afternoon_endtime,
                  shift_type, apply_days, custom_days, late_allow_min, break_min, work_coeff, ot_mode, overnight,
                  addtime, finishtime
           FROM hrm_work_schedule ORDER BY id DESC LIMIT 1`
        );
        return rows[0] || null;
      } catch { return null; }
    },
    async saveConfig({
      title, morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime,
      shiftType, applyDays, customDays, lateAllowMin, breakMin, workCoeff, otMode, overnight
    }) {
      const addtime  = Math.floor(new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() / 1000);
      const finishtime = Math.floor(new Date(new Date().getFullYear() + 10, 0, 1).getTime() / 1000);
      const safeTitle = String(title || 'Ca hành chính').slice(0, 100);
      const safeShift = ['HC','ca1','ca2','dem'].includes(shiftType) ? shiftType : 'HC';
      const safeDays  = ['mon-fri','mon-sat','custom'].includes(applyDays) ? applyDays : 'mon-fri';
      const safeCDays = String(customDays || '[]').slice(0, 50);
      const safeLate  = Math.min(Math.max(Number(lateAllowMin) || 0, 0), 120);
      const safeBreak = Math.min(Math.max(Number(breakMin)     || 0, 0), 480);
      const safeCoeff = [1.0, 0.5].includes(Number(workCoeff)) ? Number(workCoeff) : 1.0;
      const safeOt    = otMode === 'auto' ? 'auto' : 'manual';
      const safeOvnt  = overnight ? 1 : 0;

      const [existing] = await dbPool.execute('SELECT id FROM hrm_work_schedule ORDER BY id DESC LIMIT 1');
      if (existing.length) {
        await dbPool.execute(
          `UPDATE hrm_work_schedule
           SET title=?, morning_addtime=?, morning_endtime=?, afternoon_addtime=?, afternoon_endtime=?,
               shift_type=?, apply_days=?, custom_days=?, late_allow_min=?, break_min=?, work_coeff=?, ot_mode=?, overnight=?
           WHERE id=?`,
          [safeTitle, morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime,
           safeShift, safeDays, safeCDays, safeLate, safeBreak, safeCoeff, safeOt, safeOvnt, existing[0].id]
        );
        return existing[0].id;
      }
      const [result] = await dbPool.execute(
        `INSERT INTO hrm_work_schedule
           (title, morning_addtime, morning_endtime, afternoon_addtime, afternoon_endtime,
            day_off, workday, addtime, finishtime,
            shift_type, apply_days, custom_days, late_allow_min, break_min, work_coeff, ot_mode, overnight)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [safeTitle, morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime,
         '[]', '[]', addtime, finishtime,
         safeShift, safeDays, safeCDays, safeLate, safeBreak, safeCoeff, safeOt, safeOvnt]
      );
      return result.insertId;
    },
    async listDayOff(year, month) {
      const [rows] = await dbPool.execute('SELECT id, day, month, year, title FROM hrm_day_off WHERE year=? AND month=? ORDER BY day ASC', [year, month]);
      return rows;
    },
    async addDayOff({ day, month, year, title }) {
      const [result] = await dbPool.execute('INSERT INTO hrm_day_off (day, month, year, title) VALUES (?, ?, ?, ?)', [day, month, year, title || '']);
      return result.insertId;
    },
    async updateDayOff({ id, day, month, year, title }) {
      await dbPool.execute('UPDATE hrm_day_off SET day=?, month=?, year=?, title=? WHERE id=?', [day, month, year, title || '', id]);
    },
    async deleteDayOff(id) {
      await dbPool.execute('DELETE FROM hrm_day_off WHERE id=?', [id]);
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
