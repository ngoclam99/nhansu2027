module.exports = function createWorkScheduleModel(dbPool) {
  return {
    async getConfig() {
      try {
        const [rows] = await dbPool.execute(
          'SELECT id, title, morning_addtime, morning_endtime, afternoon_addtime, afternoon_endtime, addtime, finishtime FROM hrm_work_schedule ORDER BY id DESC LIMIT 1'
        );
        return rows[0] || null;
      } catch { return null; }
    },
    async saveConfig({ title, morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime }) {
      const addtime = Math.floor(new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() / 1000);
      const finishtime = Math.floor(new Date(new Date().getFullYear() + 10, 0, 1).getTime() / 1000);
      const [existing] = await dbPool.execute('SELECT id FROM hrm_work_schedule ORDER BY id DESC LIMIT 1');
      if (existing.length) {
        await dbPool.execute(
          'UPDATE hrm_work_schedule SET title=?, morning_addtime=?, morning_endtime=?, afternoon_addtime=?, afternoon_endtime=? WHERE id=?',
          [title || 'Ca lam viec', morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime, existing[0].id]
        );
        return existing[0].id;
      }
      const [result] = await dbPool.execute(
        'INSERT INTO hrm_work_schedule (title, morning_addtime, morning_endtime, afternoon_addtime, afternoon_endtime, day_off, workday, addtime, finishtime) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [title || 'Ca lam viec', morningAddtime, morningEndtime, afternoonAddtime, afternoonEndtime, '[]', '[]', addtime, finishtime]
      );
      return result.insertId;
    },
    async listDayOff(year, month) {
      const [rows] = await dbPool.execute('SELECT id, day, month, year, title FROM hrm_day_off WHERE year=? AND month=? ORDER BY day ASC', [year, month]);
      return rows;
    },
    async addDayOff({ day, month, year, title }) {
      const ts = Math.floor(Date.now() / 1000);
      const [result] = await dbPool.execute('INSERT INTO hrm_day_off (day, month, year, title, created_at) VALUES (?, ?, ?, ?, ?)', [day, month, year, title || '', ts]);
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
      const [offRows] = await dbPool.execute('SELECT COUNT(*) AS total FROM hrm_day_off WHERE year=? AND month=?', [year, month]);
      const offDays = Number(offRows[0].total);
      return { totalDays: daysInMonth, workDays: daysInMonth - offDays, offDays };
    }
  };
};
