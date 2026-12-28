'use strict';

module.exports = function createTimesheetModel(dbPool) {
  const defaultSchedule = { morning_addtime: '07:30:00', morning_work_time: '08:00:00', morning_endtime: '12:00:00', afternoon_addtime: '13:00:00', afternoon_work_time: '13:30:00', afternoon_endtime: '17:30:00' };
  const truncate = (value, precision = 2) => Math.floor(Number(value || 0) * (10 ** precision)) / (10 ** precision);
  const monthRange = (year, month) => ({ start: Math.floor(new Date(year, month - 1, 1).getTime() / 1000), end: Math.floor(new Date(year, month, 0, 23, 59, 59).getTime() / 1000) });
  const timeOnDate = (timestamp, time) => { const date = new Date(Number(timestamp) * 1000); const parts = String(time || '00:00:00').split(':').map(Number); date.setHours(parts[0] || 0, parts[1] || 0, parts[2] || 0, 0); return Math.floor(date.getTime() / 1000); };
  const uniqueIds = values => [...new Set(values.map(Number).filter(value => value > 0))];

  async function queryByIds(ids, createQuery) {
    const values = uniqueIds(ids);
    if (!values.length) return [];
    const chunks = [];
    for (let index = 0; index < values.length; index += 500) chunks.push(values.slice(index, index + 500));
    const results = await Promise.all(chunks.map(async chunk => {
      const [sql, params] = createQuery(chunk.map(() => '?').join(', '), chunk);
      const [rows] = await dbPool.execute(sql, params);
      return rows;
    }));
    return results.flat();
  }

  function calculateWorkingTime(record, schedule) {
    const result = { workingDays: 0, lateMinutes: 0, isOvertime: false };
    if (!Number(record.end_time)) return result;
    const officeOpen = timeOnDate(record.start_time, schedule.morning_addtime);
    const workStart = timeOnDate(record.start_time, schedule.morning_work_time);
    const morningEnd = timeOnDate(record.start_time, schedule.morning_endtime);
    const afternoonOpen = timeOnDate(record.start_time, schedule.afternoon_addtime);
    const afternoonStart = timeOnDate(record.start_time, schedule.afternoon_work_time);
    const officeEnd = timeOnDate(record.start_time, schedule.afternoon_endtime);
    const actualStart = Number(record.start_time);
    let actualEnd = Number(record.end_time);
    if (actualStart > officeEnd) { result.isOvertime = true; result.workingDays = truncate((actualEnd - actualStart) / (8 * 3600)); return result; }
    actualEnd = Math.min(actualEnd, officeEnd);
    if (actualStart > workStart && actualStart < morningEnd) result.lateMinutes = Math.max(0, Math.round((actualStart - workStart) / 60));
    else if (actualStart > afternoonStart && actualStart < officeEnd) result.lateMinutes = Math.max(0, Math.round((actualStart - afternoonStart) / 60));
    if (actualStart < morningEnd && actualEnd >= officeEnd) result.workingDays = 1;
    else if (actualStart <= morningEnd && actualEnd <= afternoonOpen) result.workingDays = actualEnd >= morningEnd ? 0.5 : truncate((actualEnd - actualStart) / (8 * 3600));
    else if (actualStart >= afternoonOpen && actualEnd >= officeEnd) result.workingDays = 0.5;
    else if (actualStart < morningEnd && actualEnd > afternoonStart) result.workingDays = 0.5 + truncate((actualEnd - afternoonStart) / (4 * 3600));
    else if ((actualStart >= officeOpen && actualStart <= morningEnd) || (actualStart >= afternoonOpen && actualStart <= officeEnd)) result.workingDays = Math.min(0.5, truncate((actualEnd - actualStart) / (8 * 3600)));
    return result;
  }

  async function getSchedule(year, month) {
    const range = monthRange(year, month);
    try {
      const [rows] = await dbPool.execute(`SELECT morning_addtime, morning_work_time, morning_endtime, afternoon_addtime, afternoon_work_time, afternoon_endtime FROM hrm_work_schedule WHERE addtime <= ? AND finishtime >= ? ORDER BY addtime DESC LIMIT 1`, [range.end, range.start]);
      return { ...defaultSchedule, ...(rows[0] || {}) };
    } catch { return { ...defaultSchedule }; }
  }

  async function getOptions(user) {
    if (user.role !== 'admin') return { departments: [], groups: [] };
    const [[departments], [groups]] = await Promise.all([
      dbPool.execute('SELECT id, title FROM hrm_department ORDER BY weight, title'),
      dbPool.execute('SELECT id, title, id_department FROM hrm_group ORDER BY id_department, title')
    ]);
    return { departments, groups };
  }

  async function getMatrixData(user, year, month, filters = {}) {
    const range = monthRange(year, month);
    const schedulePromise = getSchedule(year, month);
    const activeStatus = filters.status === 0 ? 0 : 1;
    let filteredProfileRows = [];
    let candidateIds = [];

    if (user.role === 'admin' && (filters.departmentId > 0 || filters.groupId > 0)) {
      const conditions = [];
      const params = [];
      if (filters.departmentId > 0) { conditions.push('department_id = ?'); params.push(filters.departmentId); }
      if (filters.groupId > 0) { conditions.push('group_id = ?'); params.push(filters.groupId); }
      [filteredProfileRows] = await dbPool.execute(`SELECT user_id, employee_code, department_id, group_id, position FROM hrm_employee_profiles WHERE ${conditions.join(' AND ')}`, params);
      candidateIds = filteredProfileRows.map(item => Number(item.user_id));
      if (!candidateIds.length) {
        const schedule = await schedulePromise;
        const daysInMonth = new Date(year, month, 0).getDate();
        const calendarDays = Array.from({ length: daysInMonth }, (_, index) => { const date = new Date(year, month - 1, index + 1); return { day: index + 1, weekday: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()], isWeekend: [0, 6].includes(date.getDay()) }; });
        return { schedule, calendarDays, employees: [], symbols: [] };
      }
    } else if (user.role !== 'admin') candidateIds = [Number(user.id)];

    let employees = [];
    if (candidateIds.length) {
      employees = await queryByIds(candidateIds, (placeholders, chunk) => [`SELECT id, username, full_name, is_active FROM hrm_users WHERE id IN (${placeholders}) AND is_active = ? ORDER BY full_name, username`, [...chunk, activeStatus]]);
    } else {
      [employees] = await dbPool.execute('SELECT id, username, full_name, is_active FROM hrm_users WHERE is_active = ? ORDER BY full_name, username', [activeStatus]);
    }
    const ids = employees.map(item => Number(item.id));
    const daysInMonth = new Date(year, month, 0).getDate();
    const calendarDays = Array.from({ length: daysInMonth }, (_, index) => { const date = new Date(year, month - 1, index + 1); return { day: index + 1, weekday: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()], isWeekend: [0, 6].includes(date.getDay()) }; });
    const schedule = await schedulePromise;
    if (!ids.length) return { schedule, calendarDays, employees: [], symbols: [] };

    const [profileRows, records, leaveRows] = await Promise.all([
      filteredProfileRows.length
        ? Promise.resolve(filteredProfileRows)
        : queryByIds(ids, (placeholders, chunk) => [`SELECT user_id, employee_code, department_id, group_id, position FROM hrm_employee_profiles WHERE user_id IN (${placeholders})`, chunk]),
      queryByIds(ids, (placeholders, chunk) => [`SELECT id, userid, start_time, end_time, location, address, note, img_start, img_end, id_classification_checkin, id_classification_checkout FROM hrm_face WHERE userid IN (${placeholders}) AND start_time BETWEEN ? AND ? ORDER BY start_time`, [...chunk, range.start, range.end]]),
      queryByIds(ids, (placeholders, chunk) => [`SELECT userid, day, leave_type, session, title, addtime, history, id_classification FROM hrm_day_off_request WHERE userid IN (${placeholders}) AND month = ? AND year = ? AND status = 1`, [...chunk, month, year]])
    ]);

    const departmentIds = profileRows.map(item => item.department_id);
    const groupIds = profileRows.map(item => item.group_id);
    const classificationIds = [
      ...records.flatMap(item => [item.id_classification_checkin, item.id_classification_checkout]),
      ...leaveRows.map(item => item.id_classification)
    ];
    const [departmentRows, groupRows, referencedClassificationRows, departmentClassificationRows] = await Promise.all([
      queryByIds(departmentIds, (placeholders, chunk) => [`SELECT id, title FROM hrm_department WHERE id IN (${placeholders})`, chunk]),
      queryByIds(groupIds, (placeholders, chunk) => [`SELECT id, title, id_department FROM hrm_group WHERE id IN (${placeholders})`, chunk]),
      queryByIds(classificationIds, (placeholders, chunk) => [`SELECT id, title, note_c, id_symbol, id_department FROM hrm_classification WHERE id IN (${placeholders})`, chunk]),
      queryByIds(departmentIds, (placeholders, chunk) => [`SELECT id, title, note_c, id_symbol, id_department FROM hrm_classification WHERE id_department IN (${placeholders}) AND id_symbol <> ''`, chunk])
    ]);
    const classificationRows = [...new Map(
      [...referencedClassificationRows, ...departmentClassificationRows].map(item => [Number(item.id), item])
    ).values()];
    const profilesByUser = new Map(profileRows.map(item => [Number(item.user_id), item]));
    const departmentsById = new Map(departmentRows.map(item => [Number(item.id), item]));
    const groupsById = new Map(groupRows.map(item => [Number(item.id), item]));
    const classificationsById = new Map(classificationRows.map(item => [Number(item.id), item]));
    records.forEach(record => {
      const checkin = classificationsById.get(Number(record.id_classification_checkin));
      const checkout = classificationsById.get(Number(record.id_classification_checkout));
      record.checkin_title = checkin?.title || '';
      record.checkin_note = checkin?.note_c || '';
      record.checkin_symbol = checkin?.id_symbol || '';
      record.checkout_title = checkout?.title || '';
      record.checkout_note = checkout?.note_c || '';
      record.checkout_symbol = checkout?.id_symbol || '';
    });
    leaveRows.forEach(leave => {
      const classification = classificationsById.get(Number(leave.id_classification));
      leave.classification_symbol = classification?.id_symbol || '';
      leave.classification_note = classification?.note_c || '';
    });
    const recordsByUserDay = new Map();
    records.forEach(record => { const day = new Date(Number(record.start_time) * 1000).getDate(); const key = `${record.userid}:${day}`; if (!recordsByUserDay.has(key)) recordsByUserDay.set(key, []); recordsByUserDay.get(key).push(record); });
    const leaveByUserDay = new Map(leaveRows.map(item => [`${item.userid}:${item.day}`, item]));
    const usedSymbols = new Set();
    const matrix = employees.map(employee => {
      const profile = profilesByUser.get(Number(employee.id)) || {};
      const department = departmentsById.get(Number(profile.department_id));
      const group = groupsById.get(Number(profile.group_id));
      let totalWorkingHours = 0; let totalWorkingDays = 0; let totalLateMinutes = 0; let attendanceDays = 0;
      const symbolCounts = new Map();
      const days = calendarDays.map(calendarDay => {
        const dailyRecords = recordsByUserDay.get(`${employee.id}:${calendarDay.day}`) || [];
        const leave = leaveByUserDay.get(`${employee.id}:${calendarDay.day}`) || null;
        const completed = dailyRecords.filter(item => Number(item.end_time) > 0);
        const first = dailyRecords[0] || null; const last = completed[completed.length - 1] || first;
        let workingHours = 0; let workingDays = 0; let lateMinutes = 0;
        dailyRecords.forEach(record => { if (Number(record.end_time) > Number(record.start_time)) workingHours += (Number(record.end_time) - Number(record.start_time)) / 3600; });
        if (first && last) { const working = calculateWorkingTime({ start_time: first.start_time, end_time: last.end_time }, schedule); workingDays = working.workingDays; lateMinutes = working.lateMinutes; }
        const checkoutSymbol = last?.checkout_symbol || '';
        const leaveSymbol = leave?.classification_symbol || (leave ? (Number(leave.leave_type) === 1 ? 'N/P' : 'N/0') : '');
        const attendanceSymbol = completed.length ? 'X' : '';
        const displaySymbol = checkoutSymbol || leaveSymbol || attendanceSymbol;
        if (displaySymbol) { usedSymbols.add(displaySymbol); symbolCounts.set(displaySymbol, (symbolCounts.get(displaySymbol) || 0) + 1); }
        if (dailyRecords.length) attendanceDays += 1;
        totalWorkingHours += workingHours; totalWorkingDays += workingDays; totalLateMinutes += lateMinutes;
        return { ...calendarDay, workingHours: truncate(workingHours), workingDays, lateMinutes, firstCheckin: first?.start_time || 0, lastCheckout: last?.end_time || 0, symbol: displaySymbol, checkoutSymbol, isLeave: Boolean(leave), leave: leave ? { type: Number(leave.leave_type), session: Number(leave.session), title: leave.title, addtime: leave.addtime, history: leave.history, symbol: leaveSymbol } : null, hasRecords: dailyRecords.length > 0 };
      });
      return { id: Number(employee.id), username: employee.username, fullName: employee.full_name, employeeCode: profile.employee_code || '', departmentId: Number(profile.department_id || 0), department: department?.title || 'Chưa phân phòng ban', group: group?.title || 'Chưa phân tổ/nhóm', position: profile.position || '-', totalWorkingHours: truncate(totalWorkingHours), totalWorkingDays: truncate(totalWorkingDays), averageHours: attendanceDays ? truncate(totalWorkingHours / attendanceDays) : 0, totalLateMinutes, attendanceDays, symbols: Object.fromEntries(symbolCounts), days };
    });
    matrix.sort((first, second) => {
      const firstHasData = first.attendanceDays > 0 || first.days.some(day => day.isLeave);
      const secondHasData = second.attendanceDays > 0 || second.days.some(day => day.isLeave);
      return Number(secondHasData) - Number(firstHasData);
    });
    const visibleEmployees = user.role === 'admin'
      ? matrix.filter(employee => employee.attendanceDays > 0)
      : matrix;
    const symbols = classificationRows
      .filter(item => item.id_symbol)
      .map(item => ({ symbol: item.id_symbol, note: item.note_c, title: item.title, id_department: item.id_department, department_title: departmentsById.get(Number(item.id_department))?.title || '', used: usedSymbols.has(item.id_symbol) }));
    for (const symbol of usedSymbols) if (!symbols.some(item => item.symbol === symbol)) symbols.push({ symbol, title: symbol, note: '', department_title: '', used: true });
    return { schedule, calendarDays, employees: visibleEmployees, symbols };
  }

  async function getDayDetail(user, userId, date) {
    const targetUserId = user.role === 'admin' ? Number(userId) : Number(user.id);
    if (!targetUserId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const start = Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000); const end = start + 86_399;
    const [rows] = await dbPool.execute('SELECT id, start_time, end_time, location, address, note, img_start, img_end, id_classification_checkin, id_classification_checkout FROM hrm_face WHERE userid = ? AND start_time BETWEEN ? AND ? ORDER BY start_time', [targetUserId, start, end]);
    const classificationRows = await queryByIds(
      rows.flatMap(item => [item.id_classification_checkin, item.id_classification_checkout]),
      (placeholders, chunk) => [`SELECT id, title, note_c, id_symbol FROM hrm_classification WHERE id IN (${placeholders})`, chunk]
    );
    const classificationsById = new Map(classificationRows.map(item => [Number(item.id), item]));
    rows.forEach(record => {
      const checkin = classificationsById.get(Number(record.id_classification_checkin));
      const checkout = classificationsById.get(Number(record.id_classification_checkout));
      record.checkin_title = checkin?.title || '';
      record.checkin_note = checkin?.note_c || '';
      record.checkin_symbol = checkin?.id_symbol || '';
      record.checkout_title = checkout?.title || '';
      record.checkout_note = checkout?.note_c || '';
      record.checkout_symbol = checkout?.id_symbol || '';
    });
    return { date, records: rows };
  }

  return { getOptions, getMatrixData, getDayDetail };
};
