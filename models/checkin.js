module.exports = function createCheckinModel(dbPool) {
  return {
    /** Lịch làm việc hiện tại (tháng này) */
    async getWorkSchedule() {
      const now = new Date();
      const startOfMonth = Math.floor(new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000);
      const endOfMonth = Math.floor(new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime() / 1000);
      try {
        const [rows] = await dbPool.execute(
          `SELECT id, title, morning_addtime, morning_endtime,
                  afternoon_addtime, afternoon_endtime, day_off, workday
           FROM hrm_work_schedule
           WHERE addtime <= ? AND finishtime >= ?
           ORDER BY addtime DESC LIMIT 1`,
          [endOfMonth, startOfMonth]
        );
        return rows[0] || null;
      } catch { return null; }
    },

    /** Trạng thái checkin hiện tại của user */
    async getStatus(userId) {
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
      const checkedIn = record.end_time === 0 && record.status !== 2;
      return { checkedIn, record };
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
    async checkin({ userId, latitude, longitude, address, ip, note }) {
      const startTime = Math.floor(Date.now() / 1000);
      const location = (latitude && longitude) ? `${latitude},${longitude}` : '';
      const [result] = await dbPool.execute(
        `INSERT INTO hrm_face
           (userid, userid_for, start_time, end_time, recognition_rate,
            location, address, ip, note, status)
         VALUES (?, ?, ?, 0, 0, ?, ?, ?, ?, 0)`,
        [userId, userId, startTime, location, address || '', ip || '', note || '']
      );
      return { id: result.insertId, start_time: startTime };
    },

    /** Checkout */
    async checkout({ userId, latitude, longitude, address, ip }) {
      const endTime = Math.floor(Date.now() / 1000);
      // Tìm bản ghi đang mở
      const [rows] = await dbPool.execute(
        `SELECT id, start_time FROM hrm_face
         WHERE userid = ? AND end_time = 0 AND status != 2
         ORDER BY start_time DESC LIMIT 1`,
        [userId]
      );
      if (!rows[0]) return null;
      const record = rows[0];
      const checkoutLocation = (latitude && longitude) ? `${latitude},${longitude}` : '';
      await dbPool.execute(
        `UPDATE hrm_face SET
           end_time = ?, status = 2,
           checkout_latitude = ?, checkout_longitude = ?,
           checkout_address = ?, checkout_ip = ?
         WHERE id = ?`,
        [endTime, latitude || '', longitude || '', address || '', ip || '', record.id]
      );
      return { id: record.id, start_time: record.start_time, end_time: endTime };
    }
  };
};
