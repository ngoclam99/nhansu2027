(function initializeDashboard(document) {
  'use strict';
  const page = document.querySelector('#home');
  if (!page) return;
  const $ = selector => page.querySelector(selector);
  const number = value => Number(value || 0).toLocaleString('vi-VN');
  const percent = (value, total) => total ? `${(Number(value) * 100 / Number(total)).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%` : '0%';
  const dateText = value => value ? new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString('vi-VN') : '-';
  const relativeTime = value => {
    const milliseconds = Date.now() - new Date(value).getTime();
    const minutes = Math.max(0, Math.floor(milliseconds / 60000));
    if (minutes < 60) return `${minutes} phút trước`;
    const hours = Math.floor(minutes / 60); if (hours < 24) return `${hours} giờ trước`;
    return `${Math.floor(hours / 24)} ngày trước`;
  };

  function setText(selector, value) { const element = $(selector); if (element) element.textContent = value; }
  function setStat(selector, value) { const element = $(selector); if (element?.firstChild) element.firstChild.nodeValue = `\n         ${value}\n         `; }
  function render(data) {
    const total = data.summary.total;
    setText('#dashboard-date', new Date(`${data.date}T00:00:00`).toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase());
    setStat('#dashboard-total', number(total)); setStat('#dashboard-present', number(data.summary.present));
    setText('#dashboard-present-rate', percent(data.summary.present, total)); setStat('#dashboard-pending', number(data.summary.pendingLeave)); setStat('#dashboard-leave-today', number(data.summary.leaveToday));
    document.querySelectorAll('.nav-count').forEach(element => { element.textContent = number(total); });
    setText('#attendance-total', number(total));
    const attendance = [['present', data.attendance.present], ['late', data.attendance.late], ['leave', data.attendance.leave], ['absent', data.attendance.absent]];
    attendance.forEach(([key, value]) => { setText(`#attendance-${key}`, number(value)); setText(`#attendance-${key}-rate`, `(${percent(value, total)})`); });
    const slices = attendance.map(([, value]) => total ? value * 100 / total : 0); let cursor = 0;
    const colors = ['#4b8be9', '#f1ba56', '#b89ce9', '#e8edf3'];
    const gradient = slices.map((slice, index) => { const start = cursor; cursor += slice; return `${colors[index]} ${start}% ${cursor}%`; }).join(', ');
    const donut = $('#attendance-donut'); if (donut) donut.style.background = `conic-gradient(${gradient || '#e8edf3 0 100%'})`;

    const leaveList = $('#dashboard-leave-list'); leaveList.replaceChildren();
    data.pendingLeaves.forEach(item => { const row = document.createElement('div'); row.className = 'leave-row'; row.innerHTML = `<span class="avatar avatar-coral"></span><span class="leave-person"><strong></strong><small></small></span><span class="leave-days"></span>`; row.querySelector('.avatar').textContent = item.employee.initials; row.querySelector('.leave-person strong').textContent = item.employee.name; row.querySelector('.leave-person small').textContent = `${item.employee.department} · ${item.title}`; row.querySelector('.leave-days').textContent = `${dateText(item.start_date)} - ${dateText(item.end_date)}`; leaveList.append(row); });
    if (!data.pendingLeaves.length) leaveList.textContent = 'Không có đơn nghỉ chờ duyệt.';
    setText('#dashboard-leave-description', data.summary.pendingLeave ? `Có ${number(data.summary.pendingLeave)} đơn cần bạn phê duyệt` : 'Không có đơn chờ phê duyệt');
    const remainingLeaves = Math.max(0, data.summary.pendingLeave - data.pendingLeaves.length);
    const leaveButton = $('#show-leaves'); if (leaveButton) leaveButton.textContent = remainingLeaves ? `Xem ${number(remainingLeaves)} đơn còn lại →` : 'Xem danh sách đơn nghỉ →';

    const employeeRows = $('#dashboard-new-employees'); employeeRows.replaceChildren();
    data.newEmployees.forEach(item => { const row = document.createElement('tr'); row.innerHTML = '<td><span class="table-person"><span class="avatar avatar-sky"></span><span><strong></strong><small></small></span></span></td><td></td><td></td><td><span class="status-pill">Đang làm</span></td>'; row.querySelector('.avatar').textContent = item.initials; row.querySelector('strong').textContent = item.name; row.querySelector('small').textContent = item.employeeCode || '-'; row.children[1].textContent = item.department; row.children[2].textContent = dateText(item.startingDate); employeeRows.append(row); });
    if (!data.newEmployees.length) employeeRows.innerHTML = '<tr><td colspan="4">Chưa có dữ liệu nhân viên.</td></tr>';

    const activityList = $('#dashboard-activities'); activityList.replaceChildren();
    data.activities.forEach(item => { const row = document.createElement('div'); row.className = 'activity-item'; row.innerHTML = '<span class="activity-icon activity-blue">•</span><span><strong></strong><small></small></span><time></time>'; row.querySelector('strong').textContent = item.title; row.querySelector('small').textContent = item.detail; row.querySelector('time').textContent = relativeTime(item.time); activityList.append(row); });
    if (!data.activities.length) activityList.textContent = 'Chưa có hoạt động gần đây.';
  }

  fetch('/api/dashboard').then(async response => { const data = await response.json(); if (!response.ok || !data.ok) throw new Error(data.message || 'Không tải được dashboard.'); render(data); }).catch(error => { page.dataset.dashboardError = error.message; });
})(document);
