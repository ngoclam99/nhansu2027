/**
 * checkin-admin.js
 * Model quản trị chấm công – dùng schema thực tế:
 *   hrm_face, hrm_users, hrm_employee_profiles, hrm_department, hrm_group
 */
module.exports = function createCheckinAdminModel(dbPool) {

  /* ── Tiện ích ────────────────────────────────────────────────────── */
  function todayTs(dayStr) {
    const d = dayStr ? new Date(dayStr) : new Date();
    const start = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0).getTime() / 1000);
    const end   = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59).getTime() / 1000);
    return { start, end };
  }

  /* ── Danh sách phòng ban & nhóm ─────────────────────────────────── */
  async function listDepartments() {
    try {
      const [rows] = await dbPool.execute(
        `SELECT id, title FROM hrm_department ORDER BY weight, title`
      );
      return rows;
    } catch { return []; }
  }

  async function listGroups() {
    try {
      const [rows] = await dbPool.execute(
        `SELECT id, title, id_department AS department_id FROM hrm_group ORDER BY title`
      );
      return rows;
    } catch { return []; }
  }

  /* ── Nhân viên đang làm việc (checkin hôm nay, chưa checkout) ───── */
  async function getCheckinList({ day, departmentId, groupId } = {}) {
    const { start, end } = todayTs(day);
    const params = [start, end];
    let where = 'f.start_time >= ? AND f.start_time <= ? AND f.end_time = 0 AND f.status != 2';
    if (departmentId > 0) { where += ' AND ep.department_id = ?'; params.push(departmentId); }
    if (groupId > 0)      { where += ' AND ep.group_id = ?'; params.push(groupId); }
    const [rows] = await dbPool.execute(
      `SELECT f.id, f.userid, f.start_time, f.location, f.address, f.note,
              u.full_name,
              dep.title AS department_name,
              grp.title AS group_name
       FROM hrm_face f
       JOIN hrm_users u ON u.id = f.userid
       LEFT JOIN hrm_employee_profiles ep ON ep.user_id = f.userid
       LEFT JOIN hrm_department dep ON dep.id = ep.department_id
       LEFT JOIN hrm_group grp ON grp.id = ep.group_id
       WHERE ${where}
       ORDER BY f.start_time DESC`,
      params
    );
    return rows;
  }

  /* ── Nhân viên đã checkout hôm nay ──────────────────────────────── */
  async function getCheckoutList({ day, departmentId, groupId } = {}) {
    const { start, end } = todayTs(day);
    const params = [start, end];
    let where = 'f.start_time >= ? AND f.start_time <= ? AND f.end_time > 0 AND f.status = 2';
    if (departmentId > 0) { where += ' AND ep.department_id = ?'; params.push(departmentId); }
    if (groupId > 0)      { where += ' AND ep.group_id = ?'; params.push(groupId); }
    const [rows] = await dbPool.execute(
      `SELECT
         f.userid,
         MIN(f.start_time) AS first_checkin,
         MAX(f.end_time)   AS last_checkout,
         SUM(f.end_time - f.start_time) AS total_seconds,
         COUNT(*) AS total_sessions,
         u.full_name,
         dep.title AS department_name,
         grp.title AS group_name
       FROM hrm_face f
       JOIN hrm_users u ON u.id = f.userid
       LEFT JOIN hrm_employee_profiles ep ON ep.user_id = f.userid
       LEFT JOIN hrm_department dep ON dep.id = ep.department_id
       LEFT JOIN hrm_group grp ON grp.id = ep.group_id
       WHERE ${where}
       GROUP BY f.userid, u.full_name, dep.title, grp.title
       ORDER BY last_checkout DESC`,
      params
    );
    return rows;
  }

  /* ── Nhân viên chưa checkin hôm nay ─────────────────────────────── */
  async function getNotCheckinList({ day, departmentId, groupId } = {}) {
    const { start, end } = todayTs(day);
    const extraParams = [];
    let deptFilter = '';
    if (departmentId > 0) { deptFilter += ' AND ep.department_id = ?'; extraParams.push(departmentId); }
    if (groupId > 0)      { deptFilter += ' AND ep.group_id = ?'; extraParams.push(groupId); }
    const [rows] = await dbPool.execute(
      `SELECT u.id AS userid, u.full_name, u.username,
              ep.email,
              dep.title AS department_name,
              grp.title AS group_name
       FROM hrm_users u
       LEFT JOIN hrm_employee_profiles ep ON ep.user_id = u.id
       LEFT JOIN hrm_department dep ON dep.id = ep.department_id
       LEFT JOIN hrm_group grp ON grp.id = ep.group_id
       WHERE u.is_active = 1 ${deptFilter}
         AND u.id NOT IN (
           SELECT DISTINCT userid FROM hrm_face
           WHERE start_time >= ? AND start_time <= ?
         )
       ORDER BY u.full_name`,
      [...extraParams, start, end]
    );
    return rows;
  }

  /* ── Làm qua đêm: checkin trước hôm nay, chưa checkout ─────────── */
  async function getOvernightList({ day, departmentId, groupId } = {}) {
    const { start } = todayTs(day);
    const params = [start];
    let where = 'f.end_time = 0 AND f.status != 2 AND f.start_time < ?';
    if (departmentId > 0) { where += ' AND ep.department_id = ?'; params.push(departmentId); }
    if (groupId > 0)      { where += ' AND ep.group_id = ?'; params.push(groupId); }
    const [rows] = await dbPool.execute(
      `SELECT f.id, f.userid, f.start_time, f.location, f.address, f.note,
              u.full_name,
              dep.title AS department_name,
              grp.title AS group_name
       FROM hrm_face f
       JOIN hrm_users u ON u.id = f.userid
       LEFT JOIN hrm_employee_profiles ep ON ep.user_id = f.userid
       LEFT JOIN hrm_department dep ON dep.id = ep.department_id
       LEFT JOIN hrm_group grp ON grp.id = ep.group_id
       WHERE ${where}
       ORDER BY f.start_time ASC`,
      params
    );
    return rows;
  }

  /* ── Thống kê tổng quan trong ngày ──────────────────────────────── */
  async function getDayStats({ day, departmentId, groupId } = {}) {
    const { start, end } = todayTs(day);

    // Tổng nhân viên hoạt động
    const totalParams = [];
    let totalJoin = '';
    let totalWhere = 'u.is_active = 1';
    if (departmentId > 0 || groupId > 0) {
      totalJoin = 'LEFT JOIN hrm_employee_profiles ep ON ep.user_id = u.id';
      if (departmentId > 0) { totalWhere += ' AND ep.department_id = ?'; totalParams.push(departmentId); }
      if (groupId > 0)      { totalWhere += ' AND ep.group_id = ?'; totalParams.push(groupId); }
    }
    const [[{ total }]] = await dbPool.execute(
      `SELECT COUNT(*) AS total FROM hrm_users u ${totalJoin} WHERE ${totalWhere}`,
      totalParams
    );

    // Điều kiện lọc dept/group cho các query dùng JOIN ep
    const epJoin = 'LEFT JOIN hrm_employee_profiles ep ON ep.user_id = f.userid';
    const deptCond = departmentId > 0 ? ' AND ep.department_id = ?' : '';
    const groupCond = groupId > 0 ? ' AND ep.group_id = ?' : '';
    const extraFilters = [
      ...(departmentId > 0 ? [departmentId] : []),
      ...(groupId > 0 ? [groupId] : []),
    ];

    const [[{ checkin }]] = await dbPool.execute(
      `SELECT COUNT(DISTINCT f.userid) AS checkin
       FROM hrm_face f ${epJoin}
       WHERE f.start_time >= ? AND f.start_time <= ? AND f.end_time = 0 AND f.status != 2
             ${deptCond}${groupCond}`,
      [start, end, ...extraFilters]
    );

    const [[{ checkout }]] = await dbPool.execute(
      `SELECT COUNT(DISTINCT f.userid) AS checkout
       FROM hrm_face f ${epJoin}
       WHERE f.start_time >= ? AND f.start_time <= ? AND f.end_time > 0 AND f.status = 2
             ${deptCond}${groupCond}`,
      [start, end, ...extraFilters]
    );

    const [[{ overnight }]] = await dbPool.execute(
      `SELECT COUNT(*) AS overnight
       FROM hrm_face f ${epJoin}
       WHERE f.end_time = 0 AND f.status != 2 AND f.start_time < ?
             ${deptCond}${groupCond}`,
      [start, ...extraFilters]
    );

    const notCheckin = Math.max(0, total - checkin - checkout - overnight);
    return { total, checkin, checkout, overnight, notCheckin };
  }

  /* ── Lịch sử ca làm việc của một nhân viên trong ngày ───────────── */
  async function getEmployeeHistory(userId, day) {
    const { start, end } = todayTs(day);
    const [rows] = await dbPool.execute(
      `SELECT id, start_time, end_time, location, address,
              checkout_address, note, status
       FROM hrm_face
       WHERE userid = ? AND start_time >= ? AND start_time <= ?
       ORDER BY start_time ASC`,
      [userId, start, end]
    );
    return rows;
  }

  /* ── Admin checkin cho nhân viên ────────────────────────────────── */
  async function adminCheckin({ userId, note }) {
    const startTime = Math.floor(Date.now() / 1000);
    const [result] = await dbPool.execute(
      `INSERT INTO hrm_face
         (userid, userid_for, start_time, end_time, recognition_rate,
          location, address, ip, note, status)
       VALUES (?, ?, ?, 0, 0, '', '', '', ?, 0)`,
      [userId, userId, startTime, String(note || '').slice(0, 500)]
    );
    return { id: result.insertId, start_time: startTime };
  }

  /* ── Admin checkout cho nhân viên ───────────────────────────────── */
  async function adminCheckout({ recordId, note }) {
    const endTime = Math.floor(Date.now() / 1000);
    await dbPool.execute(
      `UPDATE hrm_face
       SET end_time = ?, status = 2, checkout_address = ''
       WHERE id = ? AND end_time = 0`,
      [endTime, recordId]
    );
    return { id: recordId, end_time: endTime };
  }

  /* ── Cập nhật ghi chú ────────────────────────────────────────────── */
  async function updateCheckinNote({ recordId, note }) {
    await dbPool.execute(
      `UPDATE hrm_face SET note = ? WHERE id = ?`,
      [String(note || '').slice(0, 500), recordId]
    );
  }

  /* ── Tìm kiếm nhân viên ──────────────────────────────────────────── */
  async function searchEmployee(keyword, day) {
    const { start, end } = todayTs(day);
    const kw = `%${keyword}%`;
    const [rows] = await dbPool.execute(
      `SELECT u.id AS userid, u.full_name, u.username,
              dep.title AS department_name,
              grp.title AS group_name,
              (SELECT COUNT(*) FROM hrm_face f2
               WHERE f2.userid = u.id AND f2.start_time >= ? AND f2.start_time <= ?) AS sessions_today,
              (SELECT COUNT(*) FROM hrm_face f3
               WHERE f3.userid = u.id AND f3.start_time >= ? AND f3.start_time <= ?
                 AND f3.end_time = 0 AND f3.status != 2) AS is_working
       FROM hrm_users u
       LEFT JOIN hrm_employee_profiles ep ON ep.user_id = u.id
       LEFT JOIN hrm_department dep ON dep.id = ep.department_id
       LEFT JOIN hrm_group grp ON grp.id = ep.group_id
       WHERE u.is_active = 1
         AND (u.full_name LIKE ? OR u.username LIKE ?)
       ORDER BY u.full_name
       LIMIT 30`,
      [start, end, start, end, kw, kw]
    );
    return rows;
  }

  return {
    listDepartments,
    listGroups,
    getCheckinList,
    getCheckoutList,
    getNotCheckinList,
    getOvernightList,
    getDayStats,
    getEmployeeHistory,
    adminCheckin,
    adminCheckout,
    updateCheckinNote,
    searchEmployee,
  };
};
