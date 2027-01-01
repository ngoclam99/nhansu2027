(function initializeEmployeeManagement() {
  'use strict';

  if (!document.querySelector('#employee-manager-rows')) return;

  const LIMIT = 10; // cố định 10 dòng/trang

  const endpoint   = '/api/admin/employees';
  const form       = document.querySelector('#employee-editor-form');
  const modal      = document.querySelector('#employee-editor-dialog');
  const filterForm = document.querySelector('#employee-filter-form');
  const rows       = document.querySelector('#employee-manager-rows');
  const countEl    = document.querySelector('#employee-list-count');
  const empty      = document.querySelector('#employee-empty');
  const pagination = document.querySelector('#employee-pagination');
  const pageInfo   = document.querySelector('#emp-page-info');
  const prevBtn    = document.querySelector('#emp-page-prev');
  const nextBtn    = document.querySelector('#emp-page-next');
  const firstBtn   = document.querySelector('#emp-page-first');
  const lastBtn    = document.querySelector('#emp-page-last');

  const fields = {
    id:          document.querySelector('#employee-edit-id'),
    code:        document.querySelector('#employee-edit-code'),
    name:        document.querySelector('#employee-edit-name'),
    username:    document.querySelector('#employee-edit-username'),
    email:       document.querySelector('#employee-edit-email'),
    password:    document.querySelector('#employee-edit-password'),
    active:      document.querySelector('#employee-edit-active'),
    birthday:    document.querySelector('#employee-edit-birthday'),
    department:  document.querySelector('#employee-edit-department'),
    group:       document.querySelector('#employee-edit-group'),
    position:    document.querySelector('#employee-edit-position'),
    phone:       document.querySelector('#employee-edit-phone'),
    mcc:         document.querySelector('#employee-edit-mcc'),
    startDate:   document.querySelector('#employee-edit-starting-date'),
    notes:       document.querySelector('#employee-edit-notes'),
    addDevices:  document.querySelector('#employee-add-to-devices'),
    syncMcc:     document.querySelector('#employee-sync-to-mcc'),
    devices:     document.querySelector('#employee-edit-devices'),
    devicePicker:document.querySelector('#employee-device-picker')
  };

  let employees   = [];
  let lookups     = { departments: [], groups: [], devices: [] };
  let currentPage = 1;
  let totalPages  = 1;
  let totalCount  = 0;
  let returnFocus = null;
  let previewUrl = null;
  let previewName = '';

  function showAvatarPreview(src, name) {
    const preview = document.querySelector('#employee-avatar-preview');
    preview.textContent = initials(name);
    if (!src) return;
    const image = document.createElement('img');
    image.alt = 'Ảnh đại diện';
    image.onerror = () => { preview.textContent = initials(name); };
    image.src = src;
    preview.replaceChildren(image);
  }

  /* ── Helpers ──────────────────────────────────────────────────── */
  function notify(msg, icon = 'success') {
    if (window.Swal) return window.Swal.fire({ toast: true, position: 'top-end', icon, titleText: msg, showConfirmButton: false, timer: 2200 });
    const t = document.querySelector('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, options);
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.message || 'Lỗi không xác định');
    return data;
  }

  function addOpts(sel, items, placeholder, selected = '') {
    sel.replaceChildren(new Option(placeholder, ''));
    items.forEach(i => sel.add(new Option(i.title, String(i.id))));
    sel.value = selected ? String(selected) : '';
  }

  function filterGroups(sel, deptId = '', selected = '') {
    const list = lookups.groups.filter(g => !deptId || Number(g.department_id) === Number(deptId));
    addOpts(sel, list, '-- Chọn tổ / nhóm --', selected);
  }

  function restoreFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    filterForm.reset();
    for (const control of filterForm.elements) {
      if (!control.name || !params.has(control.name)) continue;
      const value = params.get(control.name);
      if (['department_id', 'group_id'].includes(control.name) && /^\d+$/.test(value) && ![...control.options].some(option => option.value === value)) {
        control.add(new Option(value, value));
      }
      control.value = value;
    }
    const page = Number(params.get('page'));
    currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
    const advanced = filterForm.querySelector('.employee-advanced-filters');
    advanced.open = ['phone', 'position', 'mcc_id', 'birthday', 'starting_date', 'notes'].some(key => Boolean(params.get(key)));
  }

  function filterParams() {
    const params = new URLSearchParams();
    new FormData(filterForm).forEach((value, key) => {
      const text = String(value).trim();
      if (!text || (key === 'birthday_type' && !filterForm.elements.birthday.value.trim()) || (key === 'starting_date_type' && !filterForm.elements.starting_date.value.trim())) return;
      params.set(key, text);
    });
    if (currentPage > 1) params.set('page', String(currentPage));
    return params;
  }

  function updateFilterUrl() {
    const query = filterParams().toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.pushState(null, '', url);
  }

  function initials(name) {
    return (name || '').trim().split(/\s+/).slice(-2).map(p => p[0] || '').join('').toUpperCase() || '?';
  }

  /* ── Render bảng ──────────────────────────────────────────────── */
  function renderRows() {
    rows.replaceChildren();
    countEl.textContent = `${totalCount} tài khoản`;
    empty.classList.toggle('hidden', employees.length > 0);

    if (!employees.length) {
      pagination.style.display = 'none';
      return;
    }

    employees.forEach(emp => {
      const tr = document.createElement('tr');
      if (!Number(emp.is_active)) tr.classList.add('emp-row-inactive');

      /* Ảnh */
      const avTd = document.createElement('td');
      avTd.className = 'emp-avatar-cell';
      const av = document.createElement('div');
      av.className = 'emp-avatar' + (Number(emp.is_active) ? '' : ' emp-avatar-inactive');
      av.textContent = initials(emp.full_name);
      if (/^\/uploads\/avatars\/[a-f0-9]{40}\.(?:png|jpg|webp)$/.test(String(emp.avatar_url || ''))) {
        const image = document.createElement('img');
        image.src = emp.avatar_url;
        image.alt = '';
        image.onerror = () => image.remove();
        av.append(image);
      }
      avTd.append(av);
      tr.append(avTd);

      /* Mã */
      const codeTd = document.createElement('td');
      codeTd.className = 'emp-code-cell';
      codeTd.textContent = emp.employee_code || '—';
      tr.append(codeTd);

      /* Họ tên */
      const nameTd = document.createElement('td');
      const nameA = document.createElement('a');
      nameA.href = `/employees/${emp.user_id}`;
      nameA.className = 'emp-name-link';
      nameA.textContent = emp.full_name || '—';
      nameTd.append(nameA);
      // Thêm username nhỏ bên dưới
      const sub = document.createElement('small');
      sub.className = 'emp-name-sub';
      sub.textContent = emp.role_key === 'admin' ? `${emp.username} · Quản trị viên` : emp.username;
      nameTd.append(document.createElement('br'), sub);
      tr.append(nameTd);

      if (emp.role_key === 'admin') {
        tr.append(td(emp.position || 'Quản trị viên'), td(emp.mcc_id || '—'), td(emp.department_name || '—'), td(emp.group_name || '—'), td(Number(emp.is_active) ? 'Đang hoạt động' : 'Đã ngưng'));
        const accountCell = document.createElement('td');
        accountCell.className = 'emp-actions-cell';
        const editAdmin = iconBtn('blue', 'Sửa hồ sơ quản trị viên', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>');
        editAdmin.addEventListener('click', () => openEditor(emp));
        const accountLink = document.createElement('a');
        accountLink.href = '/settings/accounts';
        accountLink.textContent = 'Quản lý tài khoản';
        accountCell.append(editAdmin, accountLink);
        tr.append(accountCell);
        rows.append(tr);
        return;
      }

      /* Chức vụ */
      tr.append(td(emp.position || '—'));

      /* ID MCC */
      tr.append(td(emp.mcc_id || '—'));

      /* Phòng ban — dropdown inline */
      const deptTd = document.createElement('td');
      deptTd.append(makeInlineSel(
        lookups.departments, emp.department_id, '—',
        async val => {
          await patchEmployee(emp, { department_id: val, group_id: emp.group_id });
          emp.department_id = Number(val);
        }
      ));
      tr.append(deptTd);

      /* Tổ/Nhóm — dropdown inline */
      const grpTd = document.createElement('td');
      const grpItems = lookups.groups.filter(g => !emp.department_id || Number(g.department_id) === Number(emp.department_id));
      grpTd.append(makeInlineSel(
        grpItems, emp.group_id, '—',
        async val => {
          await patchEmployee(emp, { department_id: emp.department_id, group_id: val });
          emp.group_id = Number(val);
        }
      ));
      tr.append(grpTd);

      /* Toggle hoạt động */
      const togTd = document.createElement('td');
      togTd.className = 'emp-toggle-cell';
      togTd.append(makeToggle(Number(emp.is_active), async checked => {
        try {
          await apiFetch(`${endpoint}/${emp.user_id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(buildPayload(emp, { is_active: checked }))
          });
          emp.is_active = checked ? 1 : 0;
          tr.classList.toggle('emp-row-inactive', !checked);
          av.classList.toggle('emp-avatar-inactive', !checked);
        } catch (err) {
          notify('Không cập nhật được trạng thái', 'error');
          return false;
        }
      }));
      tr.append(togTd);

      /* Thao tác */
      const actTd = document.createElement('td');
      actTd.className = 'emp-actions-cell';

      // Nút Sửa
      const editBtn = iconBtn('blue', 'Sửa hồ sơ',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>');
      editBtn.addEventListener('click', () => openEditor(emp));
      actTd.append(editBtn);

      // Nút Đình chỉ / Khôi phục
      if (Number(emp.is_active)) {
        const suspBtn = iconBtn('orange', 'Đình chỉ',
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 9h1.5v6H9zm4.5 0H15v6h-1.5z"/></svg>');
        suspBtn.addEventListener('click', () => confirmSuspend(emp));
        actTd.append(suspBtn);
      } else {
        const restBtn = iconBtn('green', 'Khôi phục',
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 7v5h-5"/><path d="M5.6 9a7 7 0 0 1 11.8-2L20 12"/><path d="M4 17v-5h5"/><path d="M18.4 15a7 7 0 0 1-11.8 2L4 12"/></svg>');
        restBtn.addEventListener('click', () => confirmRestore(emp));
        actTd.append(restBtn);
      }

      tr.append(actTd);
      rows.append(tr);
    });

    /* Phân trang */
    const show = totalPages > 1;
    pagination.style.display = show ? 'flex' : 'none';
    if (show) {
      const from = (currentPage - 1) * LIMIT + 1;
      const to   = Math.min(currentPage * LIMIT, totalCount);
      pageInfo.textContent = `${from}–${to} / ${totalCount}  (Trang ${currentPage}/${totalPages})`;
      firstBtn.disabled = currentPage <= 1;
      prevBtn.disabled  = currentPage <= 1;
      nextBtn.disabled  = currentPage >= totalPages;
      lastBtn.disabled  = currentPage >= totalPages;
    }
  }

  function td(text, cls = '') {
    const el = document.createElement('td');
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  function iconBtn(color, title, svgHtml) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = title;
    btn.className = `emp-icon-btn emp-icon-btn-${color}`;
    btn.innerHTML = svgHtml;
    return btn;
  }

  function makeInlineSel(items, selectedId, placeholder, onChange) {
    const sel = document.createElement('select');
    sel.className = 'emp-inline-select';
    sel.add(new Option(placeholder, ''));
    items.forEach(i => {
      const o = new Option(i.title, String(i.id));
      if (Number(i.id) === Number(selectedId)) o.selected = true;
      sel.add(o);
    });
    sel.addEventListener('change', async () => {
      const prev = sel.value;
      try { await onChange(sel.value); }
      catch { sel.value = prev; notify('Không cập nhật được', 'error'); }
    });
    return sel;
  }

  function makeToggle(active, onToggle) {
    const label = document.createElement('label');
    label.className = 'emp-toggle';
    label.title = active ? 'Đang hoạt động' : 'Đã ngưng';
    const inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.checked = Boolean(active);
    const track = document.createElement('span');
    track.className = 'emp-toggle-track';
    label.append(inp, track);
    inp.addEventListener('change', async () => {
      inp.disabled = true;
      const result = await onToggle(inp.checked);
      inp.disabled = false;
      if (result === false) inp.checked = !inp.checked;
      label.title = inp.checked ? 'Đang hoạt động' : 'Đã ngưng';
    });
    return label;
  }

  function buildPayload(emp, overrides = {}) {
    return {
      employee_code: emp.employee_code,
      full_name:     emp.full_name,
      email:         emp.email || '',
      gender:        emp.gender,
      birthday:      emp.birthday || '',
      department_id: emp.department_id,
      group_id:      emp.group_id,
      position:      emp.position || '',
      phone:         emp.phone || '',
      mcc_id:        emp.mcc_id || '',
      starting_date: emp.starting_date || '',
      notes:         emp.notes || '',
      add_to_mcc_devices: emp.add_to_mcc_devices,
      sync_to_mcc:        emp.sync_to_mcc,
      mcc_device_ids:     emp.mcc_device_ids || [],
      is_active:     emp.is_active,
      ...overrides
    };
  }

  async function patchEmployee(emp, overrides) {
    await apiFetch(`${endpoint}/${emp.user_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildPayload(emp, overrides))
    });
  }

  /* ── Confirm đình chỉ / khôi phục ───────────────────────────── */
  async function confirmSuspend(emp) {
    const confirmed = await window.Swal?.fire({
      icon: 'warning',
      title: 'Đình chỉ tài khoản?',
      text: `${emp.full_name} sẽ không thể đăng nhập.`,
      showCancelButton: true,
      confirmButtonText: 'Đình chỉ',
      cancelButtonText: 'Hủy',
      buttonsStyling: false,
      customClass: { confirmButton: 'swal-confirm-button swal-btn-orange', cancelButton: 'swal-cancel-button' }
    });
    if (!confirmed?.isConfirmed) return;
    try {
      await apiFetch(`${endpoint}/${emp.user_id}`, { method: 'DELETE' });
      notify('Đã đình chỉ tài khoản nhân viên.');
      await loadEmployees();
    } catch (err) {
      window.Swal?.fire({ icon: 'error', title: 'Không thực hiện được', text: err.message, confirmButtonText: 'Đóng' });
    }
  }

  async function confirmRestore(emp) {
    const confirmed = await window.Swal?.fire({
      icon: 'question',
      title: 'Khôi phục tài khoản?',
      text: `${emp.full_name} sẽ được đăng nhập trở lại.`,
      showCancelButton: true,
      confirmButtonText: 'Khôi phục',
      cancelButtonText: 'Hủy',
      buttonsStyling: false,
      customClass: { confirmButton: 'swal-confirm-button', cancelButton: 'swal-cancel-button' }
    });
    if (!confirmed?.isConfirmed) return;
    try {
      await patchEmployee(emp, { is_active: true });
      notify('Đã khôi phục tài khoản nhân viên.');
      await loadEmployees();
    } catch (err) {
      window.Swal?.fire({ icon: 'error', title: 'Không thực hiện được', text: err.message, confirmButtonText: 'Đóng' });
    }
  }

  /* ── Tải dữ liệu ──────────────────────────────────────────────── */
  async function loadEmployees(resetPage = false) {
    if (resetPage) currentPage = 1;
    const params = filterParams();
    params.set('page', currentPage);
    params.set('limit', LIMIT);
    try {
      const result = await apiFetch(`${endpoint}?${params}`);
      employees   = result.employees || [];
      totalCount  = result.total || 0;
      totalPages  = result.totalPages || 1;
      currentPage = result.page || 1;
      lookups = {
        departments: result.departments || [],
        groups:      result.groups || [],
        devices:     result.devices || []
      };
      /* Cập nhật lookups vào filter và form */
      addOpts(document.querySelector('#employee-filter-department'), lookups.departments, 'Tất cả phòng ban',
              document.querySelector('#employee-filter-department').value);
      addOpts(document.querySelector('#employee-edit-department'), lookups.departments, '-- Chọn phòng ban --', fields.department.value);
      filterGroups(document.querySelector('#employee-filter-group'),
                   document.querySelector('#employee-filter-department').value,
                   document.querySelector('#employee-filter-group').value);
      filterGroups(fields.group, fields.department.value, fields.group.value);
      fields.devices.replaceChildren(
        ...lookups.devices.map(d => new Option(`${d.device_name} (${d.device_ip}:${d.device_port})`, String(d.id)))
      );
      renderRows();
    } catch (err) {
      rows.replaceChildren();
      countEl.textContent = 'Không tải được danh sách';
      pagination.style.display = 'none';
      window.Swal?.fire({ icon: 'error', title: 'Lỗi tải dữ liệu', text: err.message, confirmButtonText: 'Đóng' });
    }
  }

  /* ── Modal Sửa / Thêm ─────────────────────────────────────────── */
  function setModalOpen(open) {
    if (open) returnFocus = document.activeElement;
    modal.classList.toggle('hidden', !open);
    modal.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('modal-open', open);
    if (!open && previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    if (open) { fields.code.focus(); }
    else if (returnFocus instanceof HTMLElement) { returnFocus.focus(); returnFocus = null; }
  }

  function openEditor(emp = null) {
    form.reset();
    if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    previewName = emp?.full_name || '';
    const avatarPath = String(emp?.avatar_url || '');
    showAvatarPreview(/^\/uploads\/avatars\/[a-f0-9]{40}\.(?:png|jpg|webp)$/.test(avatarPath) ? avatarPath : '', previewName);
    fields.id.value       = emp?.user_id || '';
    fields.code.value     = emp?.employee_code || '';
    fields.name.value     = emp?.full_name || '';
    fields.username.value = emp?.username || '';
    fields.username.readOnly = Boolean(emp);
    fields.email.value    = emp?.email || '';
    fields.password.value = '';
    fields.password.required = !emp;
    document.querySelector('#employee-password-required').classList.toggle('hidden', Boolean(emp));
    document.querySelector('#employee-password-note').textContent = emp ? 'Để trống nếu không đổi mật khẩu.' : 'Ít nhất 8 ký tự.';
    document.querySelector('#employee-active-field').classList.toggle('hidden', !emp || emp.role_key === 'admin');
    fields.active.checked = emp ? Boolean(Number(emp.is_active)) : true;
    fields.birthday.value = emp?.birthday || '';
    addOpts(fields.department, lookups.departments, '-- Chọn phòng ban --', emp?.department_id);
    filterGroups(fields.group, emp?.department_id || '', emp?.group_id || '');
    fields.position.value  = emp?.position || '';
    fields.phone.value     = emp?.phone || '';
    fields.mcc.value       = emp?.mcc_id || '';
    fields.startDate.value = emp?.starting_date || '';
    fields.notes.value     = emp?.notes || '';
    const genderVal = emp?.gender || 'F';
    const genderRadio = form.querySelector(`input[name="gender"][value="${genderVal}"]`);
    if (genderRadio) genderRadio.checked = true;
    fields.addDevices.checked = Boolean(emp?.add_to_mcc_devices);
    if (fields.syncMcc) fields.syncMcc.checked = Boolean(emp?.sync_to_mcc);
    document.querySelector('#employee-mcc-info').classList.toggle('hidden', !emp?.mcc_id);
    document.querySelector('#employee-current-mcc-id').textContent   = emp?.mcc_id || '—';
    document.querySelector('#employee-current-mcc-name').textContent = emp?.full_name || '—';
    document.querySelector('#employee-sync-mcc-field').classList.toggle('hidden', !emp);
    [...fields.devices.options].forEach(o => { o.selected = (emp?.mcc_device_ids || []).map(Number).includes(Number(o.value)); });
    fields.devicePicker.classList.toggle('hidden', !fields.addDevices.checked);
    document.querySelector('#employee-editor-title').textContent = emp?.role_key === 'admin' ? 'Sửa thông tin quản trị viên' : emp ? 'Sửa thông tin nhân viên' : 'Thêm nhân viên mới';
    setModalOpen(true);
  }

  async function saveEmployee(e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const avatar = document.querySelector('#employee-edit-avatar').files[0];
    if (avatar && (!['image/jpeg', 'image/png', 'image/webp'].includes(avatar.type) || !avatar.size || avatar.size > 2 * 1024 * 1024)) {
      window.Swal?.fire({ icon: 'error', title: 'Ảnh không hợp lệ', text: 'Chọn ảnh JPG, PNG hoặc WebP tối đa 2 MB.' });
      return;
    }
    const payload = {
      employee_code: fields.code.value.trim(),
      full_name:     fields.name.value.trim(),
      username:      fields.username.value.trim(),
      email:         fields.email.value.trim(),
      password:      fields.password.value,
      gender:        form.querySelector('input[name="gender"]:checked')?.value || 'N',
      birthday:      fields.birthday.value,
      department_id: fields.department.value,
      group_id:      fields.group.value,
      position:      fields.position.value.trim(),
      phone:         fields.phone.value.trim(),
      mcc_id:        fields.mcc.value,
      starting_date: fields.startDate.value,
      notes:         fields.notes.value.trim(),
      add_to_mcc_devices: fields.addDevices.checked,
      sync_to_mcc:        fields.syncMcc.checked,
      mcc_device_ids: [...fields.devices.selectedOptions].map(o => Number(o.value)),
      is_active: fields.active.checked
    };
    const id = fields.id.value;
    try {
      const result = await apiFetch(id ? `${endpoint}/${id}` : endpoint, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setModalOpen(false);
      if (avatar) {
        try {
          const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('Không đọc được ảnh.')); reader.readAsDataURL(avatar); });
          const uploaded = await apiFetch(`/api/admin/employee-profiles/${id || result.id}/avatar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file: String(data).split(',')[1] }) });
          if (String(id || result.id) === document.querySelector('#dashboard-view')?.dataset.currentUserId && /^\/uploads\/avatars\/[a-f0-9]{40}\.(?:png|jpg|webp)$/.test(uploaded.avatar_url)) {
            document.querySelectorAll('.avatar-admin').forEach(element => { const image = document.createElement('img'); image.src = uploaded.avatar_url; image.alt = ''; image.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%'; element.replaceChildren(image); });
          }
        } catch (error) {
          await loadEmployees();
          window.Swal?.fire({ icon: 'warning', title: 'Đã lưu hồ sơ', text: `Chưa cập nhật được ảnh: ${error.message}` });
          return;
        }
      }
      notify(id ? 'Đã cập nhật hồ sơ.' : 'Đã thêm nhân viên mới.');
      await loadEmployees();
    } catch (err) {
      window.Swal?.fire({ icon: 'error', title: 'Không lưu được', text: err.message, confirmButtonText: 'Đóng' });
    }
  }

  /* ── Event listeners ──────────────────────────────────────────── */
  document.querySelector('#employee-edit-avatar').addEventListener('change', event => {
    if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    const file = event.target.files[0];
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      const employee = employees.find(item => String(item.user_id) === fields.id.value);
      const path = String(employee?.avatar_url || '');
      showAvatarPreview(/^\/uploads\/avatars\/[a-f0-9]{40}\.(?:png|jpg|webp)$/.test(path) ? path : '', previewName);
      return;
    }
    previewUrl = URL.createObjectURL(file);
    showAvatarPreview(previewUrl, previewName);
  });
  filterForm.addEventListener('submit', e => { e.preventDefault(); currentPage = 1; updateFilterUrl(); loadEmployees(); });
  document.querySelector('#employee-filter-reset').addEventListener('click', () => { filterForm.reset(); filterGroups(document.querySelector('#employee-filter-group')); currentPage = 1; updateFilterUrl(); loadEmployees(); });
  document.querySelector('#employee-filter-department').addEventListener('change', e => {
    filterGroups(document.querySelector('#employee-filter-group'), e.target.value);
    currentPage = 1;
    updateFilterUrl();
    loadEmployees();
  });
  fields.department.addEventListener('change', () => filterGroups(fields.group, fields.department.value));
  fields.addDevices.addEventListener('change', () => fields.devicePicker.classList.toggle('hidden', !fields.addDevices.checked));
  document.querySelector('#employee-add-button').addEventListener('click', () => openEditor());
  document.querySelectorAll('[data-close-employee-modal]').forEach(b => b.addEventListener('click', () => setModalOpen(false)));
  modal.addEventListener('click', e => { if (e.target === modal) setModalOpen(false); });

  /* Phân trang */
  firstBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage = 1; updateFilterUrl(); loadEmployees(); } });
  prevBtn.addEventListener('click',  () => { if (currentPage > 1) { currentPage--; updateFilterUrl(); loadEmployees(); } });
  nextBtn.addEventListener('click',  () => { if (currentPage < totalPages) { currentPage++; updateFilterUrl(); loadEmployees(); } });
  lastBtn.addEventListener('click',  () => { if (currentPage < totalPages) { currentPage = totalPages; updateFilterUrl(); loadEmployees(); } });
  window.addEventListener('popstate', () => { restoreFiltersFromUrl(); loadEmployees(); });

  /* Trap focus trong modal */
  document.addEventListener('keydown', e => {
    if (modal.classList.contains('hidden')) return;
    if (e.key === 'Escape') { setModalOpen(false); return; }
    if (e.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll(
      'button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled)'
    )].filter(el => !el.closest('.hidden') && el.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  form.addEventListener('submit', saveEmployee);

  document.querySelector('#employee-generate-mcc').addEventListener('click', async () => {
    try {
      const r = await apiFetch(`${endpoint}/next-mcc-id`);
      fields.mcc.value = r.next_id;
    } catch (err) {
      window.Swal?.fire({ icon: 'error', title: 'Không lấy được ID MCC', text: err.message, confirmButtonText: 'Đóng' });
    }
  });

  restoreFiltersFromUrl();
  loadEmployees();
})();
