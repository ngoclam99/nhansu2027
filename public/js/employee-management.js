(function initializeEmployeeManagement() {
  'use strict';

  const page = document.querySelector('#employee-manager-rows');
  if (!page) return;

  const endpoint = '/api/admin/employees';
  const form = document.querySelector('#employee-editor-form');
  const modal = document.querySelector('#employee-editor-dialog');
  const filterForm = document.querySelector('#employee-filter-form');
  const rows = document.querySelector('#employee-manager-rows');
  const count = document.querySelector('#employee-list-count');
  const empty = document.querySelector('#employee-empty');
  const fields = {
    id: document.querySelector('#employee-edit-id'),
    code: document.querySelector('#employee-edit-code'),
    name: document.querySelector('#employee-edit-name'),
    username: document.querySelector('#employee-edit-username'),
    email: document.querySelector('#employee-edit-email'),
    password: document.querySelector('#employee-edit-password'),
    active: document.querySelector('#employee-edit-active'),
    birthday: document.querySelector('#employee-edit-birthday'),
    department: document.querySelector('#employee-edit-department'),
    group: document.querySelector('#employee-edit-group'),
    position: document.querySelector('#employee-edit-position'),
    phone: document.querySelector('#employee-edit-phone'),
    mcc: document.querySelector('#employee-edit-mcc'),
    startingDate: document.querySelector('#employee-edit-starting-date'),
    notes: document.querySelector('#employee-edit-notes'),
    addToDevices: document.querySelector('#employee-add-to-devices'),
    syncToMcc: document.querySelector('#employee-sync-to-mcc'),
    devices: document.querySelector('#employee-edit-devices'),
    devicePicker: document.querySelector('#employee-device-picker')
  };
  let employees = [];
  let lookups = { departments: [], groups: [], devices: [] };
  let returnFocusTarget = null;

  const actionIcons = {
    edit: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>',
    deactivate: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>'
  };

  function notify(message) {
    if (window.Swal) return window.Swal.fire({ toast: true, position: 'top-end', icon: 'success', titleText: message, showConfirmButton: false, timer: 2400 });
    const toast = document.querySelector('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.setTimeout(() => toast.classList.remove('show'), 2400);
  }

  async function request(url, options = {}) {
    const response = await fetch(url, options);
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.message || 'Không thể tải dữ liệu nhân viên.');
    return result;
  }

  function addOptions(select, items, placeholder, selectedValue = '') {
    select.replaceChildren(new Option(placeholder, ''));
    items.forEach(item => select.add(new Option(item.title, String(item.id))));
    select.value = selectedValue ? String(selectedValue) : '';
  }

  function filterGroups(select, departmentId = '', selectedValue = '') {
    const groups = lookups.groups.filter(group => !departmentId || Number(group.department_id) === Number(departmentId));
    addOptions(select, groups, '-- Chọn tổ / nhóm --', selectedValue);
  }

  function textCell(value, className = '') {
    const cell = document.createElement('td');
    cell.textContent = value || '—';
    if (className) cell.className = className;
    return cell;
  }

  function employeeCell(employee) {
    const cell = document.createElement('td');
    const content = document.createElement('span');
    const name = document.createElement('strong');
    const account = document.createElement('small');
    content.className = 'employee-cell';
    name.textContent = employee.full_name;
    account.textContent = `${employee.username} · ${employee.email || 'Chưa có email'}`;
    content.append(name, account);
    cell.append(content);
    return cell;
  }

  function renderRows() {
    rows.replaceChildren();
    count.textContent = `${employees.length} nhân viên`;
    empty.classList.toggle('hidden', employees.length > 0);
    if (!employees.length) return;

    employees.forEach(employee => {
      const row = document.createElement('tr');
      row.append(employeeCell(employee));
      row.append(textCell(employee.employee_code));
      row.append(textCell(({ M: 'Nam', F: 'Nữ', N: 'Không xác định' })[employee.gender] || 'Chưa cập nhật'));
      row.append(textCell(employee.position));
      row.append(textCell(employee.phone));
      row.append(textCell(employee.mcc_id));
      row.append(textCell(employee.birthday ? new Date(`${employee.birthday}T00:00:00`).toLocaleDateString('vi-VN') : 'Chưa cập nhật'));
      row.append(textCell(employee.starting_date ? new Date(`${employee.starting_date}T00:00:00`).toLocaleDateString('vi-VN') : '—'));
      const noteCell = textCell(employee.notes || '—');
      noteCell.title = employee.notes || '';
      row.append(noteCell);
      row.append(textCell([employee.department_name, employee.group_name].filter(Boolean).join(' / ')));

      const statusCell = document.createElement('td');
      const status = document.createElement('span');
      status.className = `employee-status${Number(employee.is_active) ? '' : ' inactive'}`;
      status.textContent = Number(employee.is_active) ? 'Đang hoạt động' : 'Đã ngưng';
      statusCell.append(status);
      row.append(statusCell);

      const actions = document.createElement('td');
      actions.className = 'employee-actions';
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'button-base button-blue button-small employee-action-button';
      edit.innerHTML = `${actionIcons.edit}<span>Sửa</span>`;
      edit.dataset.action = 'edit';
      edit.dataset.id = employee.user_id;
      actions.append(edit);
      if (Number(employee.is_active)) {
        const deactivate = document.createElement('button');
        deactivate.type = 'button';
        deactivate.className = 'button-base button-red button-small employee-action-button';
        deactivate.innerHTML = `${actionIcons.deactivate}<span>Ngừng</span>`;
        deactivate.dataset.action = 'deactivate';
        deactivate.dataset.id = employee.user_id;
        actions.append(deactivate);
      }
      row.append(actions);
      rows.append(row);
    });
  }

  async function loadEmployees() {
    const params = new URLSearchParams();
    new FormData(filterForm).forEach((value, key) => {
      if (String(value).trim()) params.set(key, value);
    });
    try {
      const result = await request(`${endpoint}?${params.toString()}`);
      employees = result.employees || [];
      lookups = {
        departments: result.departments || [],
        groups: result.groups || [],
        devices: result.devices || []
      };
      addOptions(document.querySelector('#employee-filter-department'), lookups.departments, 'Tất cả phòng ban', document.querySelector('#employee-filter-department').value);
      addOptions(document.querySelector('#employee-edit-department'), lookups.departments, '-- Chọn phòng ban --', fields.department.value);
      filterGroups(document.querySelector('#employee-filter-group'), document.querySelector('#employee-filter-department').value, document.querySelector('#employee-filter-group').value);
      filterGroups(fields.group, fields.department.value, fields.group.value);
      fields.devices.replaceChildren(...lookups.devices.map(device => new Option(`${device.device_name} (${device.device_ip}:${device.device_port})`, String(device.id))));
      renderRows();
    } catch (error) {
      rows.replaceChildren();
      count.textContent = 'Không tải được danh sách';
      if (window.Swal) window.Swal.fire({ showCloseButton: true, icon: 'error', title: 'Không tải được nhân viên', text: error.message, confirmButtonText: 'Đóng' });
    }
  }

  function setModalOpen(open) {
    if (open) returnFocusTarget = document.activeElement;
    modal.classList.toggle('hidden', !open);
    modal.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('modal-open', open);
    if (open) {
      fields.code.focus();
    } else if (returnFocusTarget instanceof HTMLElement) {
      returnFocusTarget.focus();
      returnFocusTarget = null;
    }
  }

  function openEditor(employee = null) {
    form.reset();
    fields.id.value = employee?.user_id || '';
    fields.code.value = employee?.employee_code || '';
    fields.name.value = employee?.full_name || '';
    fields.username.value = employee?.username || '';
    fields.username.readOnly = Boolean(employee);
    fields.email.value = employee?.email || '';
    fields.password.value = '';
    fields.password.required = !employee;
    document.querySelector('#employee-password-required').classList.toggle('hidden', Boolean(employee));
    document.querySelector('#employee-password-note').textContent = employee ? 'Để trống nếu không đổi mật khẩu.' : 'Ít nhất 8 ký tự.';
    document.querySelector('#employee-active-field').classList.toggle('hidden', !employee);
    fields.active.checked = employee ? Boolean(Number(employee.is_active)) : true;
    fields.birthday.value = employee?.birthday || '';
    addOptions(fields.department, lookups.departments, '-- Chọn phòng ban --', employee?.department_id);
    filterGroups(fields.group, employee?.department_id || '', employee?.group_id || '');
    fields.position.value = employee?.position || '';
    fields.phone.value = employee?.phone || '';
    fields.mcc.value = employee?.mcc_id || '';
    fields.startingDate.value = employee?.starting_date || '';
    fields.notes.value = employee?.notes || '';
    document.querySelector(`input[name="gender"][value="${employee?.gender || 'F'}"]`).checked = true;
    fields.addToDevices.checked = Boolean(employee?.add_to_mcc_devices);
    if (fields.syncToMcc) {
      fields.syncToMcc.checked = Boolean(employee?.sync_to_mcc);
    }
    document.querySelector('#employee-mcc-info').classList.toggle('hidden', !employee || !employee.mcc_id);
    document.querySelector('#employee-current-mcc-id').textContent = employee?.mcc_id || '—';
    document.querySelector('#employee-current-mcc-name').textContent = employee?.full_name || '—';
    document.querySelector('#employee-sync-mcc-field').classList.toggle('hidden', !employee);
    [...fields.devices.options].forEach(option => { option.selected = (employee?.mcc_device_ids || []).map(Number).includes(Number(option.value)); });
    fields.devicePicker.classList.toggle('hidden', !fields.addToDevices.checked);
    document.querySelector('#employee-editor-title').textContent = employee ? 'Sửa thông tin nhân viên' : 'Thêm nhân viên mới';
    setModalOpen(true);
  }

  async function saveEmployee(event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const payload = {
      employee_code: fields.code.value.trim(),
      full_name: fields.name.value.trim(),
      username: fields.username.value.trim(),
      email: fields.email.value.trim(),
      password: fields.password.value,
      gender: form.querySelector('input[name="gender"]:checked')?.value || 'N',
      birthday: fields.birthday.value,
      department_id: fields.department.value,
      group_id: fields.group.value,
      position: fields.position.value.trim(),
      phone: fields.phone.value.trim(),
      mcc_id: fields.mcc.value,
      starting_date: fields.startingDate.value,
      notes: fields.notes.value.trim(),
      add_to_mcc_devices: fields.addToDevices.checked,
      sync_to_mcc: fields.syncToMcc.checked,
      mcc_device_ids: [...fields.devices.selectedOptions].map(option => Number(option.value)),
      is_active: fields.active.checked
    };
    const id = fields.id.value;
    try {
      await request(id ? `${endpoint}/${id}` : endpoint, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setModalOpen(false);
      notify(id ? 'Đã cập nhật hồ sơ nhân viên.' : 'Đã thêm nhân viên.');
      await loadEmployees();
    } catch (error) {
      window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Không lưu được nhân viên', text: error.message, confirmButtonText: 'Đóng' });
    }
  }

  async function deactivateEmployee(employee) {
    const confirm = await window.Swal?.fire({
      showCloseButton: true,
      icon: 'warning',
      title: 'Ngưng tài khoản nhân viên?',
      text: `${employee.full_name} sẽ không thể đăng nhập sau thao tác này.`,
      showCancelButton: true,
      confirmButtonText: 'Ngưng tài khoản',
      cancelButtonText: 'Hủy',
      buttonsStyling: false,
      customClass: { confirmButton: 'swal-confirm-button', cancelButton: 'swal-cancel-button' }
    });
    if (!confirm?.isConfirmed) return;
    try {
      await request(`${endpoint}/${employee.user_id}`, { method: 'DELETE' });
      notify('Đã ngưng tài khoản nhân viên.');
      await loadEmployees();
    } catch (error) {
      window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Không ngưng được tài khoản', text: error.message, confirmButtonText: 'Đóng' });
    }
  }

  filterForm.addEventListener('submit', event => { event.preventDefault(); loadEmployees(); });
  document.querySelector('#employee-filter-reset').addEventListener('click', () => { filterForm.reset(); loadEmployees(); });
  document.querySelector('#employee-filter-department').addEventListener('change', event => {
    filterGroups(document.querySelector('#employee-filter-group'), event.target.value);
    loadEmployees();
  });
  fields.department.addEventListener('change', () => filterGroups(fields.group, fields.department.value));
  fields.addToDevices.addEventListener('change', () => fields.devicePicker.classList.toggle('hidden', !fields.addToDevices.checked));
  document.querySelector('#employee-add-button').addEventListener('click', () => openEditor());
  document.querySelectorAll('[data-close-employee-modal]').forEach(button => button.addEventListener('click', () => setModalOpen(false)));
  modal.addEventListener('click', event => { if (event.target === modal) setModalOpen(false); });
  document.addEventListener('keydown', event => {
    if (modal.classList.contains('hidden')) return;
    if (event.key === 'Escape') {
      setModalOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button:not(:disabled), input:not(:disabled):not([type=\"hidden\"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex=\"-1\"])')]
      .filter(element => !element.closest('.hidden') && element.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  form.addEventListener('submit', saveEmployee);
  rows.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const employee = employees.find(item => Number(item.user_id) === Number(button.dataset.id));
    if (!employee) return;
    if (button.dataset.action === 'edit') openEditor(employee);
    if (button.dataset.action === 'deactivate') deactivateEmployee(employee);
  });
  document.querySelector('#employee-generate-mcc').addEventListener('click', async () => {
    try {
      const result = await request(`${endpoint}/next-mcc-id`);
      fields.mcc.value = result.next_id;
    } catch (error) {
      window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Không lấy được ID MCC', text: error.message, confirmButtonText: 'Đóng' });
    }
  });

  loadEmployees();
})();
