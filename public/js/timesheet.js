(function initializeTimesheet(document, window) {
  'use strict';
  const page = document.querySelector('#timesheet-page');
  if (!page) return;
  const $ = selector => document.querySelector(selector);
  const filter = $('#timesheet-filter');
  const department = $('#timesheet-department');
  const group = $('#timesheet-group');
  const month = $('#timesheet-month');
  const year = $('#timesheet-year');
  const status = $('#timesheet-status');
  const tableWrap = $('#timesheet-table-wrap');
  const topScroll = document.querySelector('.timesheet-top-scroll');
  const colors = ['#dc3545', '#087cf0', '#28a745', '#fd7e14', '#6f42c1', '#17a2b8', '#ffc107', '#e83e8c', '#20c997', '#6610f2', '#ff6b6b', '#4bc0c0'];
  const symbolColors = { BD: '#dc3545', 'CĐ': '#087cf0', CD: '#087cf0', L: '#28a745', O: '#fd7e14', SC: '#6f42c1', TS: '#17a2b8', V: '#ffc107', X: '#e83e8c', 'X/2': '#20c997', XD1: '#6610f2', XD3: '#ff6b6b', 'XL/2': '#4bc0c0' };
  let options = { departments: [], groups: [], role: 'employee' };
  let currentData = null;
  let syncingScroll = false;

  function formatNumber(value) { return Number(value || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 }); }
  function formatTime(timestamp) { return timestamp ? new Date(Number(timestamp) * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '-'; }
  function isoDate(day) { return `${currentData.year}-${String(currentData.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`; }
  function symbolColor(symbol) { if (symbolColors[symbol]) return symbolColors[symbol]; const index = [...String(symbol)].reduce((total, character) => total + character.codePointAt(0), 0); return colors[index % colors.length]; }
  function makeCell(tag, text, className = '') { const cell = document.createElement(tag); cell.textContent = text; if (className) cell.className = className; return cell; }

  async function api(url) {
    const response = await fetch(url);
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) { window.location.assign('/login'); throw new Error('Phiên đăng nhập đã hết hạn.'); }
    if (!response.ok || !result.ok) throw new Error(result.message || 'Không thể tải bảng chấm công.');
    return result;
  }

  function initializePeriods() {
    const now = new Date();
    for (let value = 1; value <= 12; value += 1) { const option = document.createElement('option'); option.value = value; option.textContent = `Tháng ${value}`; option.selected = value === now.getMonth() + 1; month.append(option); }
    for (let value = now.getFullYear(); value >= now.getFullYear() - 5; value -= 1) { const option = document.createElement('option'); option.value = value; option.textContent = value; year.append(option); }
  }

  function fillOptions(select, items, placeholder) {
    select.replaceChildren(new Option(placeholder, '0'));
    items.forEach(item => select.append(new Option(item.title, item.id)));
  }

  function updateGroups() {
    const departmentId = Number(department.value);
    fillOptions(group, options.groups.filter(item => !departmentId || Number(item.id_department) === departmentId), 'Tất cả tổ/nhóm');
  }

  async function loadOptions() {
    options = await api('/api/timesheet/options');
    document.body.classList.toggle('timesheet-is-employee', options.role !== 'admin');
    if (options.role !== 'admin') document.querySelectorAll('.timesheet-admin-filter').forEach(element => element.classList.add('hidden'));
    fillOptions(department, options.departments || [], 'Tất cả phòng ban');
    updateGroups();
  }

  function renderHead(data) {
    const head = $('#timesheet-head'); head.replaceChildren();
    $('#timesheet-matrix').style.width = `${40 + 180 + (data.calendarDays.length * 59) + 72 + 105}px`;
    const firstRow = document.createElement('tr');
    const indexCell = makeCell('th', 'STT', 'sticky-index');
    const nameCell = makeCell('th', 'Họ và tên', 'sticky-name');
    firstRow.append(indexCell, nameCell);
    data.calendarDays.forEach(day => {
      const th = document.createElement('th'); th.className = `date-column${day.isWeekend ? ' weekend' : ''}`;
      const weekday = document.createElement('span'); weekday.className = 'timesheet-weekday'; weekday.textContent = day.weekday;
      const date = document.createElement('span'); date.className = 'timesheet-date'; date.textContent = day.day;
      th.append(weekday, date); firstRow.append(th);
    });
    const hoursCell = makeCell('th', 'Số giờ làm', 'timesheet-total');
    const symbolsCell = makeCell('th', 'Tổng ký hiệu', 'timesheet-symbol-total');
    firstRow.append(hoursCell, symbolsCell);
    head.append(firstRow);
  }

  function dayButton(employee, day) {
    const button = document.createElement(day.hasRecords || day.isLeave ? 'button' : 'div');
    button.className = `timesheet-day${day.hasRecords || day.isLeave ? ' has-data' : ''}${day.isLeave ? ' is-leave' : ''}`;
    if (button.tagName === 'BUTTON') { button.type = 'button'; button.dataset.userId = employee.id; button.dataset.day = day.day; }
    if (day.workingHours) { const hours = document.createElement('strong'); hours.textContent = `${formatNumber(day.workingHours)}h`; button.append(hours); }
    if (day.symbol) { const symbol = document.createElement('span'); symbol.className = `symbol ${day.isLeave ? 'leave-symbol' : 'checkout-symbol'}`; symbol.textContent = day.symbol; symbol.style.backgroundColor = symbolColor(day.symbol); button.append(symbol); }
    if (!button.children.length && day.isWeekend) { const empty = document.createElement('span'); empty.className = 'empty-weekend'; empty.textContent = '-'; button.append(empty); }
    button.title = day.isLeave ? `Nghỉ: ${day.leave.title}` : (day.hasRecords ? 'Xem chi tiết chấm công' : '');
    return button;
  }

  function renderBody(data) {
    const body = $('#timesheet-body'); body.replaceChildren();
    if (!data.employees.length) { const row = document.createElement('tr'); const cell = makeCell('td', 'Không có nhân viên phù hợp.', 'timesheet-empty'); cell.colSpan = 4 + data.calendarDays.length; row.append(cell); body.append(row); return; }
    data.employees.forEach((employee, index) => {
      const row = document.createElement('tr');
      const displayName = [employee.employeeCode, employee.fullName || employee.username].filter(Boolean).join(' ');
      row.append(makeCell('td', String(index + 1), 'sticky-index'), makeCell('td', displayName, 'sticky-name'));
      employee.days.forEach(day => { const cell = document.createElement('td'); cell.className = `date-column${day.isWeekend ? ' weekend' : ''}`; cell.append(dayButton(employee, day)); row.append(cell); });
      row.append(makeCell('td', `${formatNumber(employee.totalWorkingHours)}h`, 'timesheet-total'));
      const symbolTotalCell = document.createElement('td'); symbolTotalCell.className = 'timesheet-symbol-total';
      Object.entries(employee.symbols || {}).filter(([, count]) => count).forEach(([symbol, count]) => {
        const summary = document.createElement('span'); summary.className = 'timesheet-symbol-summary'; summary.style.backgroundColor = symbolColor(symbol); summary.textContent = `${symbol}: ${count}`; symbolTotalCell.append(summary);
      });
      row.append(symbolTotalCell);
      body.append(row);
    });
  }

  function renderLegend(data) {
    const legend = $('#timesheet-legend'); const items = $('#timesheet-legend-items'); const departments = $('#timesheet-legend-departments'); items.replaceChildren(); departments.replaceChildren(); items.className = 'timesheet-legend-items';
    const summarizedSymbols = new Set();
    data.symbols.filter(item => item.used).forEach(item => { if (summarizedSymbols.has(item.symbol)) return; summarizedSymbols.add(item.symbol); const chip = document.createElement('span'); chip.className = 'timesheet-symbol-chip'; chip.textContent = item.symbol; chip.style.backgroundColor = symbolColor(item.symbol); items.append(chip); });
    if (!items.children.length) { const empty = document.createElement('span'); empty.className = 'timesheet-legend-empty'; empty.textContent = 'Chưa có ký hiệu được sử dụng.'; items.append(empty); }
    const groupedSymbols = new Map();
    data.symbols.forEach(item => { const key = item.department_title || 'Khác'; if (!groupedSymbols.has(key)) groupedSymbols.set(key, []); groupedSymbols.get(key).push(item); });
    groupedSymbols.forEach((symbols, departmentTitle) => {
      const group = document.createElement('section'); group.className = 'timesheet-legend-group';
      const title = document.createElement('h4'); title.textContent = `${departmentTitle}:`;
      const list = document.createElement('div'); list.className = 'timesheet-legend-group-items';
      symbols.forEach(item => { const chip = document.createElement('span'); chip.className = 'timesheet-legend-detail'; chip.style.backgroundColor = symbolColor(item.symbol); chip.textContent = `${item.symbol} (${item.note || item.title || item.symbol})`; list.append(chip); });
      group.append(title, list); departments.append(group);
    });
    legend.classList.toggle('hidden', !data.symbols.length);
  }

  function syncScrollWidth() { $('#timesheet-top-scroll-content').style.width = `${$('#timesheet-matrix').scrollWidth}px`; }
  function queryString() { const params = new URLSearchParams({ month: month.value, year: year.value }); if (options.role === 'admin') { params.set('department', department.value); params.set('group', group.value); params.set('status', status.value); } return params.toString(); }

  async function loadTimesheet() {
    $('#timesheet-loading').classList.remove('hidden'); $('#timesheet-content').classList.add('hidden'); $('#timesheet-signatures').classList.add('hidden');
    try {
      const data = await api(`/api/timesheet?${queryString()}`); currentData = data;
      $('#timesheet-period').textContent = `Tháng ${data.month} năm ${data.year}`;
      renderHead(data); renderBody(data); renderLegend(data);
      $('#timesheet-content').classList.remove('hidden'); $('#timesheet-signatures').classList.remove('hidden');
      requestAnimationFrame(syncScrollWidth);
    } catch (error) {
      if (window.Swal) window.Swal.fire({ icon: 'error', title: 'Không tải được bảng công', text: error.message });
    } finally { $('#timesheet-loading').classList.add('hidden'); }
  }

  function renderLeaveSummary(employee, day) {
    const summary = $('#timesheet-detail-summary'); summary.replaceChildren();
    [['Nhân viên', employee.fullName], ['Ngày', isoDate(day.day).split('-').reverse().join('/')], ['Loại nghỉ', day.leave.type === 1 ? 'Nghỉ có phép' : 'Nghỉ không phép'], ['Buổi nghỉ', ['Cả ngày', 'Buổi sáng', 'Buổi chiều'][day.leave.session] || '-'], ['Lý do', day.leave.title], ['Số giờ làm', `${formatNumber(day.workingHours)}h`]].forEach(([label, value]) => { const item = document.createElement('div'); const small = document.createElement('small'); const strong = document.createElement('strong'); small.textContent = label; strong.textContent = value; item.append(small, strong); summary.append(item); });
  }

  async function openDetail(userId, dayNumber) {
    const employee = currentData.employees.find(item => Number(item.id) === Number(userId)); const day = employee?.days.find(item => item.day === Number(dayNumber)); if (!employee || !day) return;
    const modal = $('#timesheet-detail-modal'); const list = $('#timesheet-detail-list');
    $('#timesheet-detail-title').textContent = `${employee.fullName} - ${isoDate(day.day).split('-').reverse().join('/')}`;
    renderLeaveSummary(employee, day); list.textContent = 'Đang tải chi tiết...'; modal.classList.remove('hidden');
    try {
      const data = await api(`/api/timesheet/day?user_id=${employee.id}&date=${isoDate(day.day)}`); list.replaceChildren();
      if (!data.records.length) { list.textContent = day.isLeave ? 'Ngày nghỉ không có phiên chấm công.' : 'Không có phiên chấm công.'; return; }
      data.records.forEach((record, index) => {
        const article = document.createElement('article'); article.className = 'timesheet-detail-record';
        const header = document.createElement('header'); header.textContent = `Phiên ${index + 1}`;
        const grid = document.createElement('div'); grid.className = 'timesheet-detail-grid';
        [['Giờ vào', formatTime(record.start_time)], ['Giờ ra', formatTime(record.end_time)], ['Tổng giờ', record.end_time ? `${formatNumber((record.end_time - record.start_time) / 3600)}h` : '-'], ['Checkin', [record.checkin_symbol, record.checkin_note || record.checkin_title].filter(Boolean).join(' - ') || '-'], ['Checkout', [record.checkout_symbol, record.checkout_note || record.checkout_title].filter(Boolean).join(' - ') || '-'], ['Địa điểm', record.address || record.location || '-'], ['Ghi chú', record.note || '-']].forEach(([label, value]) => { const item = document.createElement('div'); const small = document.createElement('small'); const strong = document.createElement('strong'); small.textContent = label; strong.textContent = value; item.append(small, strong); grid.append(item); });
        article.append(header, grid);
        if (record.img_start || record.img_end) { const images = document.createElement('div'); images.className = 'timesheet-detail-images'; [record.img_start, record.img_end].filter(Boolean).forEach(source => { const image = document.createElement('img'); image.src = source.startsWith('/') ? source : `/${source}`; image.alt = 'Ảnh chấm công'; images.append(image); }); article.append(images); }
        list.append(article);
      });
    } catch (error) { list.textContent = error.message; }
  }

  initializePeriods();
  department.addEventListener('change', updateGroups);
  filter.addEventListener('submit', event => { event.preventDefault(); loadTimesheet(); });
  $('#timesheet-export').addEventListener('click', () => { window.location.assign(`/api/timesheet/export?${queryString()}`); });
  $('#timesheet-body').addEventListener('click', event => { const button = event.target.closest('button[data-user-id]'); if (button) openDetail(button.dataset.userId, button.dataset.day); });
  $('#timesheet-detail-close').addEventListener('click', () => $('#timesheet-detail-modal').classList.add('hidden'));
  $('#timesheet-detail-modal').addEventListener('click', event => { if (event.target.id === 'timesheet-detail-modal') event.target.classList.add('hidden'); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') $('#timesheet-detail-modal').classList.add('hidden'); });
  tableWrap.addEventListener('scroll', () => { if (syncingScroll) return; syncingScroll = true; topScroll.scrollLeft = tableWrap.scrollLeft; syncingScroll = false; });
  topScroll.addEventListener('scroll', () => { if (syncingScroll) return; syncingScroll = true; tableWrap.scrollLeft = topScroll.scrollLeft; syncingScroll = false; });
  window.addEventListener('resize', syncScrollWidth);
  loadOptions().then(loadTimesheet).catch(error => { $('#timesheet-loading').classList.add('hidden'); if (window.Swal) window.Swal.fire({ icon: 'error', title: 'Không tải được bảng công', text: error.message }); });
})(document, window);
