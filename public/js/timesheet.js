'use strict';

(function initTimesheet() {
  const page = document.querySelector('#timesheet-page');
  if (!page) return;

  const $ = selector => document.querySelector(selector);
  const monthSelect = $('#timesheet-month');
  const yearSelect = $('#timesheet-year');
  const filter = $('#timesheet-filter');
  const rows = $('#timesheet-rows');
  const calendar = $('#timesheet-calendar');
  const modal = $('#timesheet-detail-modal');
  const detailList = $('#timesheet-detail-list');
  const now = new Date();

  for (let month = 1; month <= 12; month += 1) monthSelect.add(new Option(`Tháng ${month}`, month));
  for (let year = now.getFullYear(); year >= 2025; year -= 1) yearSelect.add(new Option(year, year));
  monthSelect.value = now.getMonth() + 1;
  yearSelect.value = now.getFullYear();

  const formatHours = value => Number(value || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const badge = (text, type = '') => {
    const span = document.createElement('span');
    span.className = `timesheet-badge ${type}`.trim();
    span.textContent = text || '-';
    return span;
  };
  const initials = value => String(value || '').trim().split(/\s+/).slice(-2).map(part => part[0] || '').join('').toUpperCase() || 'NV';

  function renderProfile(data) {
    const profile = data.profile || {};
    $('#timesheet-avatar').textContent = initials(profile.full_name || profile.username);
    $('#timesheet-name').textContent = profile.full_name || profile.username || 'Nhân viên';
    $('#timesheet-meta').textContent = [profile.employee_code, profile.department_name, profile.position].filter(Boolean).join(' · ') || 'Chưa cập nhật hồ sơ';
    const schedule = data.schedule || {};
    $('#timesheet-schedule').textContent = `${schedule.morning_work_time || schedule.morning_addtime} - ${schedule.morning_endtime} / ${schedule.afternoon_work_time || schedule.afternoon_addtime} - ${schedule.afternoon_endtime}`;
  }

  function renderSummary(data) {
    const summary = data.summary;
    $('#timesheet-working-days').textContent = formatHours(summary.totalWorkingDays);
    $('#timesheet-working-hours').textContent = formatHours(summary.totalWorkingHours);
    $('#timesheet-attendance-days').textContent = summary.attendanceDays;
    $('#timesheet-late-minutes').textContent = summary.totalLateMinutes;
    $('#timesheet-absent-days').textContent = summary.absentDays;
    $('#timesheet-symbols').textContent = summary.checkoutSymbols.length
      ? `Ký hiệu checkout: ${summary.checkoutSymbols.map(item => `${item.symbol} (${item.count})`).join(', ')}`
      : 'Chưa có ký hiệu checkout.';
  }

  function statusFor(day) {
    if (day.leave) return { label: day.leave.symbol || 'Nghỉ phép', type: 'leave' };
    if (day.holiday) return { label: day.holiday, type: 'holiday' };
    if (day.hasAttendance && day.isOvertime) return { label: 'Tăng ca', type: 'overtime' };
    if (day.hasAttendance && !day.checkoutTime) return { label: 'Đang mở', type: 'open' };
    if (day.hasAttendance) return { label: 'Có công', type: 'present' };
    if (day.isWeekend) return { label: 'Cuối tuần', type: 'weekend' };
    return { label: 'Không chấm công', type: 'absent' };
  }

  function detailButton(day) {
    if (!day.detailId) return document.createTextNode('-');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'timesheet-detail-button';
    button.dataset.id = day.detailId;
    button.textContent = 'Chi tiết';
    return button;
  }

  function renderTable(data) {
    rows.replaceChildren();
    data.days.forEach(day => {
      const status = statusFor(day);
      const tr = document.createElement('tr');
      if (day.isWeekend) tr.classList.add('is-weekend');
      const values = [
        `${String(day.day).padStart(2, '0')}/${String(data.month).padStart(2, '0')}/${data.year}`,
        day.weekday,
        day.checkinTime || '-',
        day.checkoutTime || '-'
      ];
      values.forEach(value => { const td = document.createElement('td'); td.textContent = value; tr.append(td); });
      const checkin = document.createElement('td'); checkin.append(badge(day.checkinSymbol, day.checkinSymbol === 'N/P' ? 'leave' : 'checkin')); tr.append(checkin);
      const checkout = document.createElement('td'); checkout.append(badge(day.checkoutSymbol, day.leave ? 'leave' : 'checkout')); tr.append(checkout);
      [formatHours(day.workingHours), formatHours(day.workingDays), day.lateMinutes ? `${day.lateMinutes} phút` : '-'].forEach(value => {
        const td = document.createElement('td'); td.textContent = value; tr.append(td);
      });
      const action = document.createElement('td');
      action.append(badge(status.label, status.type), document.createTextNode(' '), detailButton(day));
      tr.append(action);
      rows.append(tr);
    });
  }

  function renderCalendar(data) {
    calendar.replaceChildren();
    const firstDow = new Date(data.year, data.month - 1, 1).getDay();
    const blanks = (firstDow + 6) % 7;
    for (let index = 0; index < blanks; index += 1) {
      const blank = document.createElement('span'); blank.className = 'timesheet-calendar-blank'; calendar.append(blank);
    }
    data.days.forEach(day => {
      const status = statusFor(day);
      const cell = document.createElement(day.detailId ? 'button' : 'div');
      if (day.detailId) { cell.type = 'button'; cell.dataset.id = day.detailId; }
      cell.className = `timesheet-calendar-day ${status.type}`;
      const number = document.createElement('strong'); number.textContent = day.day;
      const label = document.createElement('span'); label.textContent = day.checkinTime ? day.checkinTime.slice(0, 5) : status.label;
      const hours = document.createElement('small'); hours.textContent = day.hasAttendance ? `${formatHours(day.workingHours)}h` : (day.checkoutSymbol || '');
      cell.append(number, label, hours);
      calendar.append(cell);
    });
  }

  async function openDetail(recordId) {
    detailList.textContent = 'Đang tải chi tiết...';
    modal.classList.remove('hidden');
    try {
      const response = await fetch(`/api/timesheet/${recordId}`);
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Không tải được chi tiết.');
      $('#timesheet-detail-title').textContent = `Chi tiết ngày ${data.date.split('-').reverse().join('/')}`;
      detailList.replaceChildren();
      data.records.forEach((record, index) => {
        const article = document.createElement('article');
        const heading = document.createElement('h3'); heading.textContent = `Phiên ${index + 1}`;
        const grid = document.createElement('div'); grid.className = 'timesheet-detail-grid';
        const endTime = Number(record.end_time) > 0 ? new Date(Number(record.end_time) * 1000) : null;
        const values = [
          ['Giờ vào', new Date(Number(record.start_time) * 1000).toLocaleTimeString('vi-VN')],
          ['Giờ ra', endTime ? endTime.toLocaleTimeString('vi-VN') : 'Chưa checkout'],
          ['Thời gian', endTime ? `${formatHours((Number(record.end_time) - Number(record.start_time)) / 3600)} giờ` : '-'],
          ['Phân loại vào', [record.checkin_symbol, record.checkin_title, record.checkin_note].filter(Boolean).join(' - ') || '-'],
          ['Phân loại ra', [record.checkout_symbol, record.checkout_title, record.checkout_note].filter(Boolean).join(' - ') || '-'],
          ['Địa điểm vào', record.address || record.location || '-'],
          ['Địa điểm ra', record.checkout_address || '-'],
          ['Ghi chú', record.note || '-']
        ];
        values.forEach(([label, value]) => {
          const item = document.createElement('div'); const small = document.createElement('small'); const strong = document.createElement('strong');
          small.textContent = label; strong.textContent = value; item.append(small, strong); grid.append(item);
        });
        article.append(heading, grid);
        const images = document.createElement('div'); images.className = 'timesheet-detail-images';
        [['Ảnh checkin', record.img_start], ['Ảnh checkout', record.img_end]].forEach(([label, source]) => {
          if (!source || !/^(https?:\/\/|\/)/i.test(source)) return;
          const figure = document.createElement('figure'); const image = document.createElement('img'); const caption = document.createElement('figcaption');
          image.src = source; image.alt = label; image.loading = 'lazy'; caption.textContent = label; figure.append(image, caption); images.append(figure);
        });
        if (images.children.length) article.append(images);
        detailList.append(article);
      });
    } catch (error) {
      detailList.textContent = error.message;
    }
  }

  async function loadTimesheet() {
    rows.innerHTML = '<tr><td colspan="10" class="timesheet-loading">Đang tải bảng công...</td></tr>';
    const month = Number(monthSelect.value);
    const year = Number(yearSelect.value);
    try {
      const response = await fetch(`/api/timesheet?month=${month}&year=${year}`);
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Không tải được bảng công.');
      $('#timesheet-calendar-title').textContent = `Lịch chấm công tháng ${month}/${year}`;
      $('#timesheet-table-title').textContent = `Bảng công chi tiết tháng ${month}/${year}`;
      renderProfile(data); renderSummary(data); renderCalendar(data); renderTable(data);
    } catch (error) {
      rows.innerHTML = '';
      const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 10; td.className = 'timesheet-loading'; td.textContent = error.message; tr.append(td); rows.append(tr);
    }
  }

  filter.addEventListener('submit', event => { event.preventDefault(); loadTimesheet(); });
  page.addEventListener('click', event => { const button = event.target.closest('[data-id]'); if (button) openDetail(button.dataset.id); });
  $('#timesheet-detail-close').addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', event => { if (event.target === modal) modal.classList.add('hidden'); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') modal.classList.add('hidden'); });
  loadTimesheet();
})();
