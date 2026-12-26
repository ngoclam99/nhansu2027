'use strict';

module.exports = function createDashboardModel(dbPool) {
  const uniqueIds = values => [...new Set(values.map(Number).filter(value => value > 0))];
  const placeholders = values => values.map(() => '?').join(', ');
  const initials = value => String(value || '').trim().split(/\s+/).slice(-2).map(part => part[0] || '').join('').toUpperCase() || 'NV';

  async function getData(now = new Date()) {
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    const startTimestamp = Math.floor(dayStart.getTime() / 1000);
    const endTimestamp = Math.floor(dayEnd.getTime() / 1000);
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const [roles] = await dbPool.execute("SELECT id FROM hrm_roles WHERE role_key = 'employee' LIMIT 1");
    if (!roles.length) return { date, summary: { total: 0, present: 0, pendingLeave: 0, leaveToday: 0 }, attendance: { total: 0, present: 0, late: 0, leave: 0, absent: 0 }, pendingLeaves: [], newEmployees: [], activities: [] };

    const [employees] = await dbPool.execute('SELECT id, full_name, username, is_active FROM hrm_users WHERE role_id = ? AND is_active = 1 ORDER BY full_name, username', [roles[0].id]);
    const employeeIds = employees.map(item => Number(item.id));
    if (!employeeIds.length) return { date, summary: { total: 0, present: 0, pendingLeave: 0, leaveToday: 0 }, attendance: { total: 0, present: 0, late: 0, leave: 0, absent: 0 }, pendingLeaves: [], newEmployees: [], activities: [] };
    const employeePlaceholders = placeholders(employeeIds);

    const [[faces], [profiles], [pendingLeaves], [pendingCountRows], [leaveTodayRows], [scheduleRows]] = await Promise.all([
      dbPool.execute(`SELECT id, userid, start_time, end_time, status FROM hrm_face WHERE userid IN (${employeePlaceholders}) AND start_time BETWEEN ? AND ? ORDER BY start_time DESC`, [...employeeIds, startTimestamp, endTimestamp]),
      dbPool.execute(`SELECT user_id, employee_code, department_id, starting_date, created_at FROM hrm_employee_profiles WHERE user_id IN (${employeePlaceholders})`, employeeIds),
      dbPool.execute('SELECT id, userid, start_date, end_date, leave_type, title, addtime FROM hrm_leave_request WHERE status = 0 ORDER BY id DESC LIMIT 10'),
      dbPool.execute('SELECT COUNT(*) AS total FROM hrm_leave_request WHERE status = 0'),
      dbPool.execute('SELECT DISTINCT userid FROM hrm_leave_request WHERE status = 1 AND start_date <= ? AND end_date >= ?', [date, date]),
      dbPool.execute('SELECT morning_work_time FROM hrm_work_schedule WHERE addtime <= ? AND finishtime >= ? ORDER BY addtime DESC LIMIT 1', [endTimestamp, startTimestamp])
    ]);

    const employeesById = new Map(employees.map(item => [Number(item.id), item]));
    const profilesByUser = new Map(profiles.map(item => [Number(item.user_id), item]));
    const presentIds = new Set(faces.map(item => Number(item.userid)));
    const leaveIds = new Set(leaveTodayRows.map(item => Number(item.userid)));
    const firstFaceByUser = new Map();
    faces.slice().reverse().forEach(item => { if (!firstFaceByUser.has(Number(item.userid))) firstFaceByUser.set(Number(item.userid), item); });
    const workStart = String(scheduleRows[0]?.morning_work_time || '08:00:00').split(':').map(Number);
    const late = [...firstFaceByUser.values()].filter(item => {
      const threshold = new Date(Number(item.start_time) * 1000);
      threshold.setHours(workStart[0] || 8, workStart[1] || 0, workStart[2] || 0, 0);
      return Number(item.start_time) > Math.floor(threshold.getTime() / 1000);
    }).length;
    const absent = Math.max(0, employees.length - new Set([...presentIds, ...leaveIds]).size);

    const departmentIds = uniqueIds(profiles.map(item => item.department_id));
    const [departments] = departmentIds.length
      ? await dbPool.execute(`SELECT id, title FROM hrm_department WHERE id IN (${placeholders(departmentIds)})`, departmentIds)
      : [[]];
    const departmentsById = new Map(departments.map(item => [Number(item.id), item.title]));
    const employeeView = userId => {
      const employee = employeesById.get(Number(userId)) || {};
      const profile = profilesByUser.get(Number(userId)) || {};
      return { id: Number(userId), name: employee.full_name || employee.username || 'Nhân viên', initials: initials(employee.full_name || employee.username), employeeCode: profile.employee_code || '', department: departmentsById.get(Number(profile.department_id)) || 'Chưa phân phòng ban' };
    };

    const newEmployees = profiles
      .slice()
      .sort((first, second) => String(second.starting_date || second.created_at).localeCompare(String(first.starting_date || first.created_at)))
      .slice(0, 3)
      .map(profile => ({ ...employeeView(profile.user_id), startingDate: profile.starting_date || profile.created_at, isActive: true }));
    const pendingLeaveItems = pendingLeaves.slice(0, 3).map(item => ({ ...item, employee: employeeView(item.userid) }));
    const activities = [
      ...newEmployees.map(item => ({ type: 'employee', title: 'Nhân viên mới được thêm', detail: `${item.name} · ${item.department}`, time: item.startingDate })),
      ...pendingLeaves.slice(0, 3).map(item => ({ type: 'leave', title: 'Có đơn nghỉ phép chờ duyệt', detail: `${employeeView(item.userid).name} · ${item.title}`, time: Number(item.addtime) * 1000 })),
      ...faces.slice(0, 3).map(item => ({ type: 'attendance', title: Number(item.end_time) ? 'Nhân viên đã checkout' : 'Nhân viên đã checkin', detail: employeeView(item.userid).name, time: Number(item.end_time || item.start_time) * 1000 }))
    ].filter(item => item.time).sort((first, second) => new Date(second.time) - new Date(first.time)).slice(0, 3);

    return {
      date,
      summary: { total: employees.length, present: presentIds.size, pendingLeave: Number(pendingCountRows[0]?.total || 0), leaveToday: leaveIds.size },
      attendance: { total: employees.length, present: Math.max(0, presentIds.size - late), late, leave: leaveIds.size, absent },
      pendingLeaves: pendingLeaveItems,
      newEmployees,
      activities
    };
  }

  return { getData };
};
