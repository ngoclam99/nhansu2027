(function (document) {
  'use strict';
  const $ = id => document.getElementById(id);
  const month = $('my-payroll-month');
  const year = $('my-payroll-year');
  const now = new Date();
  const labels = { responsibility: 'Trách nhiệm', technical: 'Kỹ thuật', language: 'Trợ cấp tiếng', position: 'Chức vụ/vị trí', hazard: 'Độc hại', travel: 'Đi lại', productionBonus: 'Thưởng sản xuất', note: 'Ghi chú', youngChildren: 'Con dưới 6 tuổi', monthlyBonus: 'Thưởng hàng tháng', specialBonus: 'Thưởng đặc biệt', salaryAdjustment: 'Bù lương' };
  const money = value => value === null ? 'Chưa thiết lập' : `${new Intl.NumberFormat('vi-VN').format(value)} đ`;
  for (let index = 1; index <= 12; index++) month.add(new Option(`Tháng ${index}`, index));
  month.value = String(now.getMonth() + 1);
  year.value = now.getFullYear();
  async function load() {
    for (const id of ['my-payroll-salary', 'my-payroll-standard', 'my-payroll-days', 'my-payroll-total']) $(id).textContent = '—';
    $('my-payroll-grade').textContent = '';
    $('my-payroll-period').textContent = 'Đang tải thông tin lương...';
    const loadingBody = $('my-payroll-details');
    loadingBody.replaceChildren();
    const loadingCell = loadingBody.insertRow().insertCell();
    loadingCell.colSpan = 2;
    loadingCell.textContent = 'Đang tải dữ liệu...';
    const params = new URLSearchParams({ month: month.value, year: year.value });
    const response = await fetch(`/api/employee-payroll/mine?${params}`, { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.message || 'Không tải được bảng lương.');
    $('my-payroll-salary').textContent = money(data.salary);
    $('my-payroll-standard').textContent = data.standardDays;
    $('my-payroll-days').textContent = data.workingDays;
    $('my-payroll-total').textContent = money(data.calculatedSalary);
    $('my-payroll-period').textContent = `Thông tin lương tháng ${data.month}/${data.year}`;
    $('my-payroll-grade').textContent = data.grade ? `Cấp bậc: ${data.grade}` : '';
    const body = $('my-payroll-details');
    body.replaceChildren();
    const entries = Object.entries(labels).filter(([key]) => data.details && data.details[key] !== null && data.details[key] !== undefined && data.details[key] !== '');
    if (!entries.length) { const row = body.insertRow(); const cell = row.insertCell(); cell.colSpan = 2; cell.textContent = 'Chưa có thông tin phụ cấp và thưởng.'; return; }
    entries.forEach(([key, label]) => { const row = body.insertRow(); row.insertCell().textContent = label; row.insertCell().textContent = key === 'note' || key === 'youngChildren' ? data.details[key] : money(data.details[key]); });
  }
  function fail(error) { $('my-payroll-period').textContent = 'Không tải được thông tin lương'; const body = $('my-payroll-details'); body.replaceChildren(); const cell = body.insertRow().insertCell(); cell.colSpan = 2; cell.textContent = error.message; }
  $('my-payroll-filter').addEventListener('submit', event => { event.preventDefault(); load().catch(fail); });
  load().catch(fail);
})(document);
