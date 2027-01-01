(function (document) {
  'use strict';
  const $ = id => document.getElementById(id);
  const form = $('payroll-filter');
  const month = $('payroll-month'); const year = $('payroll-year');
  const dept = $('payroll-department'); const group = $('payroll-group');
  const now = new Date(); let groups = []; let grades = [];
  const money = value => value === null ? 'Chưa thiết lập' : `${new Intl.NumberFormat('vi-VN').format(value)} đ`;
  function cell(row, value) { const td = document.createElement('td'); td.textContent = value; row.append(td); return td; }
  async function api(path, options) { const response = await fetch(path, options); const data = await response.json(); if (!response.ok || !data.ok) throw new Error(data.message || 'Không thể tải dữ liệu.'); return data; }
  function fail(error) { if (window.Swal) window.Swal.fire('Có lỗi xảy ra', error.message, 'error'); else window.alert(error.message); }
  function updateGroups() { group.replaceChildren(new Option('Tất cả tổ/nhóm', '0')); groups.filter(item => !Number(dept.value) || Number(item.id_department) === Number(dept.value)).forEach(item => group.add(new Option(item.title, item.id))); }
  function renderGrades() {
    const body = $('payroll-grade-list'); body.replaceChildren();
    if (!grades.length) { const row = body.insertRow(); const td = cell(row, 'Chưa có cấp bậc. Hãy thêm cấp bậc và mức lương.'); td.colSpan = 3; return; }
    grades.forEach(grade => { const row = body.insertRow(); cell(row, grade.title); cell(row, money(Number(grade.monthly_salary))); const td = cell(row, ''); const button = document.createElement('button'); button.type = 'button'; button.className = 'button-base'; button.textContent = 'Sửa'; button.addEventListener('click', () => { $('payroll-grade-id').value = grade.id; $('payroll-grade-title').value = grade.title; $('payroll-grade-salary').value = grade.monthly_salary; $('payroll-grade-title').focus(); }); td.append(button); });
  }
  function resetGrade() { $('payroll-grade-form').reset(); $('payroll-grade-id').value = ''; }
  async function load() {
    const params = new URLSearchParams({ month: month.value, year: year.value, department: dept.value, group: group.value, status: $('payroll-status').value });
    const data = await api(`/api/employee-payroll?${params}`); grades = data.grades; renderGrades();
    $('payroll-period').textContent = `Bảng lương tháng ${data.month}/${data.year}`;
    $('payroll-summary').textContent = `${data.employees.length} nhân viên có chấm công · ${data.standardDays} ngày làm việc theo lịch`;
    const unassigned = data.employees.filter(employee => employee.salary === null).length;
    const calculable = data.employees.filter(employee => employee.calculatedSalary !== null);
    $('payroll-stat-employees').textContent = new Intl.NumberFormat('vi-VN').format(data.employees.length);
    $('payroll-stat-days').textContent = new Intl.NumberFormat('vi-VN').format(data.standardDays);
    $('payroll-stat-unassigned').textContent = new Intl.NumberFormat('vi-VN').format(unassigned);
    $('payroll-stat-salary').textContent = calculable.length ? money(calculable.reduce((sum, employee) => sum + Number(employee.calculatedSalary), 0)) : 'Chưa tính được';
    $('payroll-stat-salary-note').textContent = `Đã tính ${calculable.length}/${data.employees.length} nhân viên`;
    const body = $('payroll-body'); body.replaceChildren();
    if (!data.employees.length) { const row = body.insertRow(); const td = cell(row, 'Không có nhân viên chấm công trong kỳ.'); td.colSpan = 10; return; }
    data.employees.forEach((employee, index) => {
      const row = body.insertRow(); cell(row, index + 1); cell(row, employee.fullName); cell(row, employee.department); cell(row, employee.group); cell(row, employee.fullDays); cell(row, employee.workingDays);
      const td = cell(row, ''); const select = document.createElement('select'); select.setAttribute('aria-label', `Cấp bậc của ${employee.fullName}`); select.add(new Option('Chưa chọn', '0')); grades.forEach(grade => select.add(new Option(grade.title, grade.id))); select.value = String(employee.gradeId || 0); select.addEventListener('change', async () => { select.disabled = true; try { await api('/api/employee-payroll/assign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: employee.id, grade_id: Number(select.value) }) }); await load(); } catch (error) { select.value = String(employee.gradeId || 0); fail(error); } finally { select.disabled = false; } }); td.append(select); cell(row, money(employee.salary));
      const labels = { responsibility: 'Trách nhiệm', technical: 'Kỹ thuật', language: 'Trợ cấp tiếng', position: 'Chức vụ/vị trí', hazard: 'Độc hại', travel: 'Đi lại', productionBonus: 'Thưởng sản xuất', note: 'Ghi chú', youngChildren: 'Con dưới 6 tuổi', monthlyBonus: 'Thưởng hàng tháng', specialBonus: 'Thưởng đặc biệt', salaryAdjustment: 'Bù lương' };
      const details = employee.details ? Object.entries(labels).filter(([key]) => employee.details[key] !== null && employee.details[key] !== '').map(([key, label]) => `${label}: ${key === 'note' || key === 'youngChildren' ? employee.details[key] : money(employee.details[key])}`).join(' · ') : '';
      cell(row, details || '—'); cell(row, money(employee.calculatedSalary));
    });
  }
  for (let i = 1; i <= 12; i++) month.add(new Option(`Tháng ${i}`, i)); month.value = String(now.getMonth() + 1); year.value = now.getFullYear();
  const gradeDialog = $('payroll-grades');
  $('payroll-grades-toggle').addEventListener('click', () => gradeDialog.showModal());
  $('payroll-grades-close').addEventListener('click', () => gradeDialog.close());
  gradeDialog.addEventListener('click', event => { if (event.target === gradeDialog) gradeDialog.close(); });
  $('payroll-import-file').addEventListener('change', async event => {
    const input = event.target; const file = input.files[0]; const status = $('payroll-import-status');
    if (!file) return;
    if (!/\.xlsx$/i.test(file.name) || file.size > 2 * 1024 * 1024) { status.textContent = 'Vui lòng chọn tệp .xlsx tối đa 2 MB.'; input.value = ''; return; }
    input.disabled = true; status.textContent = 'Đang nhập dữ liệu...';
    try {
      const encoded = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.onerror = () => reject(new Error('Không đọc được tệp.')); reader.readAsDataURL(file); });
      const result = await api('/api/employee-payroll/grade-import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: file.name, file: encoded }) });
      status.textContent = result.type === 'employees' ? `Đã nhập ${result.imported} nhân viên.${result.unmatched.length ? ` Không tìm thấy mã thẻ: ${result.unmatched.join(', ')}.` : ''}` : `Đã thêm ${result.added} cấp bậc, bỏ qua ${result.skipped} cấp bậc đã tồn tại.`;
      try { await load(); } catch { status.textContent += ' Không thể làm mới danh sách; vui lòng tải lại trang.'; }
    } catch (error) { status.textContent = error.message; } finally { input.disabled = false; input.value = ''; }
  });
  $('payroll-grade-cancel').addEventListener('click', resetGrade);
  $('payroll-grade-form').addEventListener('submit', async event => { event.preventDefault(); try { await api('/api/employee-payroll/grade', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Number($('payroll-grade-id').value || 0), title: $('payroll-grade-title').value, monthly_salary: Number($('payroll-grade-salary').value) }) }); resetGrade(); await load(); } catch (error) { fail(error); } });
  dept.addEventListener('change', updateGroups); form.addEventListener('submit', event => { event.preventDefault(); load().catch(fail); });
  api('/api/timesheet/options').then(data => { data.departments.forEach(item => dept.add(new Option(item.title, item.id))); groups = data.groups; updateGroups(); return load(); }).catch(error => { $('payroll-body').innerHTML = '<tr><td colspan="9" class="payroll-error">Không tải được bảng lương.</td></tr>'; fail(error); });
})(document);
