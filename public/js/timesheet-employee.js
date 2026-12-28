'use strict';

(function initEmployeeTimesheet() {
  const page = document.querySelector('#employee-timesheet-page');
  if (!page) return;

  const $ = selector => document.querySelector(selector);
  const monthSelect = $('#employee-timesheet-month');
  const yearSelect = $('#employee-timesheet-year');
  const rows = $('#employee-timesheet-rows');
  const calendar = $('#employee-timesheet-calendar');
  const modal = $('#employee-timesheet-modal');
  const detailList = $('#employee-timesheet-detail-list');
  const now = new Date();

  for (let month = 1; month <= 12; month += 1) monthSelect.add(new Option(`Tháng ${month}`, month));
  for (let year = now.getFullYear() + 1; year >= now.getFullYear() - 5; year -= 1) yearSelect.add(new Option(year, year));
  monthSelect.value = now.getMonth() + 1;
  yearSelect.value = now.getFullYear();

  const formatNumber = value => Number(value || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const formatTime = timestamp => timestamp ? new Date(Number(timestamp) * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '-';
  const initials = value => String(value || '').trim().split(/\s+/).slice(-2).map(part => part[0] || '').join('').toUpperCase() || 'NV';

  function statusFor(day) {
    if (day.isLeave) return { label: day.leave?.title || 'Nghỉ phép', type: 'leave' };
    if (day.hasRecords && !day.lastCheckout) return { label: 'Đang mở', type: 'open' };
    if (day.hasRecords) return { label: 'Có công', type: 'present' };
    if (day.isWeekend) return { label: 'Cuối tuần', type: 'weekend' };
    return { label: 'Không chấm công', type: 'absent' };
  }

  function badge(text, type = '') {
    const element = document.createElement('span');
    element.className = `employee-timesheet-badge ${type}`.trim();
    element.textContent = text || '-';
    return element;
  }

  function detailButton(employee, day) {
    if (!day.hasRecords) return document.createTextNode('');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'employee-timesheet-detail-button';
    button.dataset.userId = employee.id;
    button.dataset.day = day.day;
    button.textContent = 'Chi tiết';
    return button;
  }

  function renderProfile(employee, schedule) {
    $('#employee-timesheet-avatar').textContent = initials(employee.fullName || employee.username);
    $('#employee-timesheet-name').textContent = employee.fullName || employee.username || 'Nhân viên';
    $('#employee-timesheet-meta').textContent = [employee.employeeCode, employee.department, employee.position].filter(Boolean).join(' · ') || 'Chưa cập nhật hồ sơ';
    $('#employee-timesheet-schedule').textContent = `${String(schedule.morning_work_time || schedule.morning_addtime || '').slice(0, 5)} - ${String(schedule.morning_endtime || '').slice(0, 5)} / ${String(schedule.afternoon_work_time || schedule.afternoon_addtime || '').slice(0, 5)} - ${String(schedule.afternoon_endtime || '').slice(0, 5)}`;
  }

  function renderSummary(employee, year, month) {
    const today = new Date();
    const absentDays = employee.days.filter(day => {
      const date = new Date(year, month - 1, day.day);
      return !day.isWeekend && !day.isLeave && !day.hasRecords && date <= today;
    }).length;
    $('#employee-timesheet-working-days').textContent = formatNumber(employee.totalWorkingDays);
    $('#employee-timesheet-working-hours').textContent = formatNumber(employee.totalWorkingHours);
    $('#employee-timesheet-attendance-days').textContent = employee.attendanceDays;
    $('#employee-timesheet-late-minutes').textContent = employee.totalLateMinutes;
    $('#employee-timesheet-absent-days').textContent = absentDays;
    const symbols = Object.entries(employee.symbols || {});
    $('#employee-timesheet-symbols').textContent = symbols.length ? `Ký hiệu: ${symbols.map(([symbol, count]) => `${symbol} (${count})`).join(', ')}` : 'Chưa có ký hiệu chấm công.';
  }

  function renderCalendar(employee, year, month) {
    calendar.replaceChildren();
    const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    for (let index = 0; index < blanks; index += 1) {
      const blank = document.createElement('span'); blank.className = 'employee-timesheet-blank'; calendar.append(blank);
    }
    employee.days.forEach(day => {
      const status = statusFor(day);
      const cell = document.createElement(day.hasRecords ? 'button' : 'div');
      if (day.hasRecords) { cell.type = 'button'; cell.dataset.userId = employee.id; cell.dataset.day = day.day; }
      cell.className = `employee-timesheet-day ${status.type}`;
      const number = document.createElement('strong'); number.textContent = day.day;
      const label = document.createElement('span'); label.textContent = day.firstCheckin ? formatTime(day.firstCheckin) : status.label;
      const hours = document.createElement('small'); hours.textContent = day.hasRecords ? `${formatNumber(day.workingHours)}h` : (day.symbol || '');
      cell.append(number, label, hours); calendar.append(cell);
    });
  }

  function renderTable(employee, year, month) {
    rows.replaceChildren();
    employee.days.forEach(day => {
      const status = statusFor(day);
      const row = document.createElement('tr');
      if (day.isWeekend) row.classList.add('is-weekend');
      [`${String(day.day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`, day.weekday, formatTime(day.firstCheckin), formatTime(day.lastCheckout)].forEach(value => {
        const cell = document.createElement('td'); cell.textContent = value; row.append(cell);
      });
      const symbol = document.createElement('td'); symbol.append(badge(day.symbol)); row.append(symbol);
      [formatNumber(day.workingHours), formatNumber(day.workingDays), day.lateMinutes ? `${day.lateMinutes} phút` : '-'].forEach(value => { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); });
      const action = document.createElement('td'); action.append(badge(status.label, status.type), document.createTextNode(' '), detailButton(employee, day)); row.append(action);
      rows.append(row);
    });
  }

  async function openDetail(userId, day) {
    const year = Number(yearSelect.value); const month = Number(monthSelect.value);
    const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    detailList.textContent = 'Đang tải chi tiết...'; modal.classList.remove('hidden');
    try {
      const response = await fetch(`/api/timesheet/day?user_id=${userId}&date=${date}`); const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Không tải được chi tiết.');
      $('#employee-timesheet-detail-title').textContent = `Chi tiết ngày ${date.split('-').reverse().join('/')}`;
      detailList.replaceChildren();
      if (!data.records.length) { detailList.textContent = 'Không có phiên chấm công.'; return; }
      data.records.forEach((record, index) => {
        const article = document.createElement('article'); const heading = document.createElement('h3'); heading.textContent = `Phiên ${index + 1}`;
        const grid = document.createElement('div'); grid.className = 'employee-timesheet-detail-grid';
        [['Giờ vào', formatTime(record.start_time)], ['Giờ ra', formatTime(record.end_time)], ['Phân loại vào', [record.checkin_symbol, record.checkin_title, record.checkin_note].filter(Boolean).join(' - ') || '-'], ['Phân loại ra', [record.checkout_symbol, record.checkout_title, record.checkout_note].filter(Boolean).join(' - ') || '-'], ['Địa điểm', record.address || record.location || '-'], ['Ghi chú', record.note || '-']].forEach(([label, value]) => { const item = document.createElement('div'); const small = document.createElement('small'); const strong = document.createElement('strong'); small.textContent = label; strong.textContent = value; item.append(small, strong); grid.append(item); });
        article.append(heading, grid); detailList.append(article);
      });
    } catch (error) { detailList.textContent = error.message; }
  }

  async function loadTimesheet() {
    rows.innerHTML = '<tr><td colspan="9" class="employee-timesheet-loading">Đang tải bảng công...</td></tr>';
    const month = Number(monthSelect.value); const year = Number(yearSelect.value);
    try {
      const response = await fetch(`/api/timesheet?month=${month}&year=${year}`); const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Không tải được bảng công.');
      const employee = data.employees[0];
      if (!employee) throw new Error('Không tìm thấy hồ sơ nhân viên.');
      $('#employee-timesheet-calendar-title').textContent = `Lịch chấm công tháng ${month}/${year}`;
      $('#employee-timesheet-table-title').textContent = `Bảng công chi tiết tháng ${month}/${year}`;
      renderProfile(employee, data.schedule || {}); renderSummary(employee, year, month); renderCalendar(employee, year, month); renderTable(employee, year, month);
    } catch (error) { rows.innerHTML = `<tr><td colspan="9" class="employee-timesheet-loading"></td></tr>`; rows.querySelector('td').textContent = error.message; }
  }

  $('#employee-timesheet-filter').addEventListener('submit', event => { event.preventDefault(); loadTimesheet(); });
  page.addEventListener('click', event => { const button = event.target.closest('[data-user-id][data-day]'); if (button) openDetail(button.dataset.userId, button.dataset.day); });
  $('#employee-timesheet-detail-close').addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', event => { if (event.target === modal) modal.classList.add('hidden'); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') modal.classList.add('hidden'); });
  loadTimesheet();
})();
