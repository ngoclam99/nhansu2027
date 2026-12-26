(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const state = { configurations: [], editing: 0 };
  async function api(path, options = {}) {
    const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Không thể xử lý yêu cầu.');
    return data;
  }
  function option(value, text) { const node = document.createElement('option'); node.value = value; node.textContent = text; return node; }
  function dateValue(value) { return value ? String(value).slice(0, 10) : ''; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function checkedValues(container) { return [...container.querySelectorAll('input[type="checkbox"]:checked')].map(input => Number(input.value)); }
  function renderChecks(container, rows, type, selected = []) {
    container.replaceChildren();
    if (!rows.length) { const empty = document.createElement('p'); empty.className = 'tag-empty'; empty.textContent = type === 'group' ? 'Phòng ban chưa có tổ/nhóm.' : 'Không có nhân viên phù hợp.'; container.append(empty); return; }
    rows.forEach(row => {
      const label = document.createElement('label'); label.dataset.search = `${row.full_name || row.title} ${row.employee_code || ''}`.toLocaleLowerCase('vi');
      const input = document.createElement('input'); input.type = 'checkbox'; input.value = row.id; input.checked = selected.includes(Number(row.id));
      const span = document.createElement('span'); span.textContent = type === 'group' ? row.title : `${row.employee_code ? `${row.employee_code} - ` : ''}${row.full_name}`;
      label.append(input, span); container.append(label);
    });
  }
  function fillTags(classifications, selectedIn = '', selectedOut = '') {
    [['#tag-checkin', 'Chọn tag check-in', selectedIn], ['#tag-checkout', 'Chọn tag check-out', selectedOut]].forEach(([selector, placeholder, selected]) => {
      const select = $(selector); select.replaceChildren(option('', placeholder));
      classifications.forEach(item => select.append(option(item.id, [item.id_symbol, item.title].filter(Boolean).join(' - '))));
      select.value = selected || '';
    });
  }
  async function loadOptions(departmentId = 0, selected = {}) {
    const data = await api(`/api/admin/tag-mcc/options?department_id=${departmentId || ''}`);
    if (!departmentId) {
      const select = $('#tag-department'); select.replaceChildren(option('', 'Chọn phòng ban'));
      data.departments.forEach(item => select.append(option(item.id, item.title)));
      renderChecks($('#tag-groups'), [], 'group'); renderChecks($('#tag-employees'), [], 'employee'); fillTags([]); return;
    }
    renderChecks($('#tag-groups'), data.groups, 'group', selected.groups || []);
    renderChecks($('#tag-employees'), data.employees, 'employee', selected.employees || []);
    fillTags(data.classifications, selected.checkin, selected.checkout);
  }
  function scopeLabel(config) {
    if (config.target_type === 'department') return ['Toàn bộ phòng ban', ''];
    if (config.target_type === 'groups') return ['Tổ/Nhóm', config.group_name || 'Không xác định'];
    return ['Nhân viên cụ thể', config.user_names.join(', ') || 'Chưa xác định'];
  }
  function status(config) {
    const now = today(), start = dateValue(config.start_date), end = dateValue(config.end_date);
    if (start > now) return ['Sắp áp dụng', 'future'];
    if (end && end < now) return ['Đã hết hạn', ''];
    return ['Đang áp dụng', 'active'];
  }
  function tagText(tag) { return tag ? [tag.id_symbol, tag.title].filter(Boolean).join(' - ') : '-'; }
  function renderList() {
    const body = $('#tag-body'); body.replaceChildren(); $('#tag-count').textContent = `${state.configurations.length} cấu hình`;
    if (!state.configurations.length) { const row = document.createElement('tr'); const cell = document.createElement('td'); cell.colSpan = 7; cell.className = 'tag-empty'; cell.textContent = 'Chưa có cấu hình tag.'; row.append(cell); body.append(row); return; }
    state.configurations.forEach(config => {
      const row = document.createElement('tr'); const [scope, detail] = scopeLabel(config); const [statusText, statusClass] = status(config);
      const period = `${dateValue(config.start_date).split('-').reverse().join('/')}${config.end_date ? ` - ${dateValue(config.end_date).split('-').reverse().join('/')}` : ' - Không giới hạn'}`;
      [config.department_name, scope, tagText(config.checkin), tagText(config.checkout), period, statusText].forEach((value, index) => {
        const cell = document.createElement('td'), span = document.createElement('span'); span.textContent = value;
        if (index === 2 || index === 3) span.className = `tag-chip${index === 3 ? ' checkout' : ''}`;
        if (index === 5) span.className = `tag-status ${statusClass}`;
        cell.append(span); if (index === 1 && detail) { const small = document.createElement('small'); small.className = 'tag-scope-detail'; small.textContent = detail; cell.append(small); } row.append(cell);
      });
      const actions = document.createElement('td'); actions.className = 'tag-row-actions';
      const editButton = document.createElement('button'); editButton.type = 'button'; editButton.className = 'tag-edit'; editButton.dataset.edit = config.id; editButton.textContent = 'Sửa';
      const deleteButton = document.createElement('button'); deleteButton.type = 'button'; deleteButton.className = 'tag-delete'; deleteButton.dataset.delete = config.id; deleteButton.textContent = 'Xóa';
      actions.append(editButton, deleteButton); row.append(actions); body.append(row);
    });
  }
  async function loadList() { const data = await api('/api/admin/tag-mcc'); state.configurations = data.configurations; renderList(); }
  function setScope(value) { const normalized = value === 'individual' ? 'employees' : value; const radio = $(`input[name="tag-scope"][value="${normalized}"]`); if (radio) radio.checked = true; $('#tag-employees-section').classList.toggle('hidden', normalized !== 'employees'); }
  function reset() { state.editing = 0; $('#tag-form').reset(); $('#tag-id').value = ''; $('#tag-start').value = today(); $('#tag-cancel').classList.add('hidden'); $('#tag-save').textContent = 'Lưu cấu hình'; $('#tag-department').value = ''; setScope('department'); loadOptions(); }
  async function edit(id) {
    const data = await api(`/api/admin/tag-mcc/${id}`), config = data.configuration; state.editing = id; $('#tag-id').value = id; $('#tag-department').value = config.id_department;
    await loadOptions(config.id_department, { groups: config.id_group ? [Number(config.id_group)] : [], employees: config.user_ids, checkin: config.tag_checkin, checkout: config.tag_checkout });
    $('#tag-start').value = dateValue(config.start_date); $('#tag-end').value = dateValue(config.end_date); setScope(config.target_type); $('#tag-cancel').classList.remove('hidden'); $('#tag-save').textContent = 'Cập nhật cấu hình'; window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function remove(id) {
    const result = await Swal.fire({ icon: 'warning', title: 'Xóa cấu hình?', text: 'Cấu hình tag này sẽ bị xóa khỏi hệ thống.', showCancelButton: true, confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', confirmButtonColor: '#dc3545' });
    if (!result.isConfirmed) return; await api(`/api/admin/tag-mcc/${id}`, { method: 'DELETE' }); await loadList(); if (state.editing === id) reset(); Swal.fire({ icon: 'success', title: 'Đã xóa', timer: 1200, showConfirmButton: false });
  }
  $('#tag-department').addEventListener('change', event => loadOptions(Number(event.target.value)));
  document.querySelectorAll('input[name="tag-scope"]').forEach(input => input.addEventListener('change', () => setScope(input.value)));
  $('#tag-groups-all').addEventListener('change', event => $('#tag-groups').querySelectorAll('input').forEach(input => { input.checked = event.target.checked; }));
  $('#tag-employees-all').addEventListener('change', event => $('#tag-employees').querySelectorAll('input').forEach(input => { if (!input.closest('label').hidden) input.checked = event.target.checked; }));
  $('#tag-employee-search').addEventListener('input', event => { const term = event.target.value.trim().toLocaleLowerCase('vi'); $('#tag-employees').querySelectorAll('label').forEach(label => { label.hidden = Boolean(term && !label.dataset.search.includes(term)); }); });
  $('#tag-form').addEventListener('submit', async event => {
    event.preventDefault(); const payload = { department_id: Number($('#tag-department').value), tag_checkin: Number($('#tag-checkin').value), tag_checkout: Number($('#tag-checkout').value), apply_scope: $('input[name="tag-scope"]:checked').value, group_ids: checkedValues($('#tag-groups')), user_ids: checkedValues($('#tag-employees')), start_date: $('#tag-start').value, end_date: $('#tag-end').value };
    try { await api(state.editing ? `/api/admin/tag-mcc/${state.editing}` : '/api/admin/tag-mcc', { method: state.editing ? 'PUT' : 'POST', body: JSON.stringify(payload) }); await loadList(); reset(); Swal.fire({ icon: 'success', title: 'Lưu thành công', timer: 1400, showConfirmButton: false }); } catch (error) { Swal.fire({ icon: 'error', title: 'Không thể lưu', text: error.message }); }
  });
  $('#tag-cancel').addEventListener('click', reset); $('#tag-refresh').addEventListener('click', loadList);
  $('#tag-body').addEventListener('click', event => { const editButton = event.target.closest('[data-edit]'), deleteButton = event.target.closest('[data-delete]'); if (editButton) edit(Number(editButton.dataset.edit)); if (deleteButton) remove(Number(deleteButton.dataset.delete)); });
  $('#tag-start').value = today(); loadOptions().then(loadList).catch(error => Swal.fire({ icon: 'error', title: 'Không tải được dữ liệu', text: error.message }));
})();
