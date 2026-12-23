(() => {
    'use strict';

    const state = { requests: [], departments: [], groups: [], employees: [], classifications: [] };
    const $ = selector => document.querySelector(selector);
    const rows = $('#leave-rows');
    const editor = $('#leave-editor');
    const form = $('#leave-form');
    let table = null;
    if (!rows || !editor || !form) return;

    async function request(url, options = {}) {
        const response = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Không thể xử lý yêu cầu.');
        return payload;
    }
    function notify(message, icon = 'success') {
        return window.Swal ? window.Swal.fire({ title: 'Thông báo', text: message, icon, confirmButtonText: 'Đóng' }) : Promise.resolve(window.alert(message));
    }
    function openModal(element) { element.classList.remove('hidden'); element.setAttribute('aria-hidden', 'false'); }
    function closeModal(element) { element.classList.add('hidden'); element.setAttribute('aria-hidden', 'true'); }
    function option(select, label, value) { select.append(new Option(label, value)); }
    function formatDate(value) { if (!value) return ''; const [year, month, day] = String(value).slice(0, 10).split('-'); return `${day}/${month}/${year}`; }
    function statusLabel(status) { return ({ 0: 'Chờ duyệt', 1: 'Đã duyệt', 3: 'Từ chối' })[Number(status)] || 'Không xác định'; }
    function sessionLabel(session) { return ({ 0: 'Cả ngày', 1: 'Buổi sáng', 2: 'Buổi chiều' })[Number(session)] || ''; }
    function employeeLabel(employee) { return `${employee.full_name || employee.username}${employee.employee_code ? ` - ${employee.employee_code}` : ''}`; }

    function renderOptions() {
        const departmentSelects = [$('#leave-filter-department'), $('#leave-department')];
        departmentSelects.forEach((select, index) => {
            const current = select.value;
            select.replaceChildren(new Option(index ? '-- Chọn phòng ban --' : 'Tất cả phòng ban', ''));
            state.departments.forEach(item => option(select, item.title, item.id));
            select.value = current;
        });
        updateDependentOptions();
    }
    function updateDependentOptions() {
        const departmentId = Number($('#leave-department').value) || 0;
        const group = $('#leave-group');
        const employee = $('#leave-employee');
        const classification = $('#leave-classification');
        const oldGroup = group.value; const oldEmployee = employee.value; const oldClassification = classification.value;
        group.replaceChildren(new Option('-- Chọn tổ nhóm --', ''));
        employee.replaceChildren(new Option('-- Chọn nhân viên --', ''));
        classification.replaceChildren(new Option('Không chọn', '0'));
        state.groups.filter(item => !departmentId || Number(item.id_department) === departmentId).forEach(item => option(group, item.title, item.id));
        state.employees.filter(item => !departmentId || Number(item.department_id) === departmentId).forEach(item => option(employee, employeeLabel(item), item.id));
        state.classifications.filter(item => !departmentId || Number(item.id_department) === departmentId).forEach(item => option(classification, `${item.title} - ${item.note_c || item.id_symbol}`, item.id));
        group.value = oldGroup; employee.value = oldEmployee; classification.value = oldClassification;
        updateScope();
    }
    function updateScope() {
        const scope = $('#leave-scope').value;
        const editing = Boolean($('#leave-id').value);
        $('#leave-scope').disabled = editing;
        $('#leave-department-wrap').classList.toggle('hidden', editing);
        $('#leave-group-wrap').classList.toggle('hidden', editing || scope !== 'group');
        $('#leave-employee-wrap').classList.toggle('hidden', editing || scope !== 'employee');
        const departmentId = Number($('#leave-department').value) || 0;
        const count = scope === 'department'
            ? state.employees.filter(item => Number(item.department_id) === departmentId).length
            : scope === 'group'
                ? state.employees.filter(item => Number(item.group_id) === Number($('#leave-group').value)).length
                : 1;
        $('#leave-bulk-hint').textContent = !editing && scope !== 'employee' && departmentId ? `Thao tác sẽ tạo đơn đã duyệt cho ${count} nhân viên.` : '';
    }
    function actionButton(action, label) {
        const button = document.createElement('button'); button.type = 'button'; button.dataset.action = action; button.className = `leave-${action}`; button.textContent = label; return button;
    }
    function renderRows() {
        if (table) { table.destroy(); table = null; }
        rows.replaceChildren();
        state.requests.forEach(item => {
            const tr = document.createElement('tr');
            const person = document.createElement('td'); person.className = 'leave-person'; person.innerHTML = `<strong></strong><small></small>`; person.querySelector('strong').textContent = item.full_name || item.username; person.querySelector('small').textContent = item.employee_code || item.username;
            const period = document.createElement('td'); period.textContent = `${formatDate(item.start_date)} - ${formatDate(item.end_date)} (${item.total_days} ngày, ${sessionLabel(item.session)})`;
            const type = document.createElement('td'); const typeBadge = document.createElement('span'); typeBadge.className = `leave-badge leave-type-${item.leave_type}`; typeBadge.textContent = Number(item.leave_type) ? 'Có phép' : 'Không phép'; type.append(typeBadge);
            const status = document.createElement('td'); const statusBadge = document.createElement('span'); statusBadge.className = `leave-badge leave-status-${item.status}`; statusBadge.textContent = statusLabel(item.status); status.append(statusBadge);
            const actions = document.createElement('td'); const wrap = document.createElement('span'); wrap.className = 'leave-actions';
            wrap.append(actionButton('view', 'Chi tiết'), actionButton('edit', 'Sửa'));
            if (Number(item.status) !== 1) wrap.append(actionButton('approve', 'Duyệt'));
            if (Number(item.status) !== 3) wrap.append(actionButton('reject', 'Từ chối'));
            wrap.append(actionButton('delete', 'Xóa')); actions.append(wrap);
            [item.id, person, item.department_title || '', period, type, item.title, status, actions].forEach(value => { const td = value instanceof HTMLElement ? value : document.createElement('td'); if (!(value instanceof HTMLElement)) td.textContent = value; tr.append(td); });
            tr.dataset.id = item.id; rows.append(tr);
        });
        if (!state.requests.length) rows.innerHTML = '<tr><td colspan="8">Chưa có đơn nghỉ phép phù hợp.</td></tr>';
        if (state.requests.length && typeof window.DataTable === 'function') table = new window.DataTable('.leave-table', { order: [[0, 'desc']], pageLength: 10, columnDefs: [{ targets: 7, orderable: false, searchable: false }], language: { emptyTable: 'Chưa có đơn nghỉ phép.', info: 'Hiển thị _START_ đến _END_ trong _TOTAL_ đơn', infoEmpty: 'Không có đơn nghỉ phép', lengthMenu: 'Hiển thị _MENU_ dòng', search: 'Tìm kiếm:', zeroRecords: 'Không tìm thấy dữ liệu', paginate: { first: 'Đầu', last: 'Cuối', next: 'Sau', previous: 'Trước' } } });
    }
    async function loadOptions() { const payload = await request('/api/admin/leave-requests/options'); Object.assign(state, payload); renderOptions(); }
    async function loadRequests() {
        const params = new URLSearchParams();
        [['status', '#leave-filter-status'], ['department_id', '#leave-filter-department'], ['from_date', '#leave-filter-from'], ['to_date', '#leave-filter-to']].forEach(([key, selector]) => { if ($(selector).value) params.set(key, $(selector).value); });
        const payload = await request(`/api/admin/leave-requests?${params}`); state.requests = payload.requests || []; renderRows();
        $('#leave-stat-pending').textContent = payload.stats.pending; $('#leave-stat-approved').textContent = payload.stats.approved; $('#leave-stat-rejected').textContent = payload.stats.rejected; $('#leave-stat-today').textContent = payload.stats.today;
    }
    function openEditor(item = null) {
        form.reset(); $('#leave-id').value = item?.id || ''; $('#leave-editor-title').textContent = item ? `Sửa đơn #${item.id}` : 'Thêm đơn nghỉ';
        if (item) { $('#leave-department').value = item.department_id || ''; updateDependentOptions(); $('#leave-start').value = String(item.start_date).slice(0, 10); $('#leave-end').value = String(item.end_date).slice(0, 10); $('#leave-type').value = item.leave_type; $('#leave-session').value = item.session; $('#leave-title').value = item.title; $('#leave-note').value = item.admin_note || ''; $('#leave-classification').value = item.id_classification || 0; }
        else { const today = new Date().toLocaleDateString('en-CA'); $('#leave-start').value = today; $('#leave-end').value = today; }
        updateScope(); openModal(editor);
    }
    function requestBody() {
        const scope = $('#leave-scope').value;
        return { scope, target_id: scope === 'department' ? $('#leave-department').value : scope === 'group' ? $('#leave-group').value : $('#leave-employee').value, start_date: $('#leave-start').value, end_date: $('#leave-end').value, leave_type: Number($('#leave-type').value), session: Number($('#leave-session').value), title: $('#leave-title').value.trim(), classification_id: Number($('#leave-classification').value), admin_note: $('#leave-note').value.trim() };
    }
    function openStatus(item, status) { $('#leave-status-id').value = item.id; $('#leave-status-value').value = status; $('#leave-status-note').value = ''; $('#leave-status-title').textContent = status === 1 ? `Duyệt đơn #${item.id}` : `Từ chối đơn #${item.id}`; openModal($('#leave-status-modal')); }
    function showDetail(item) {
        let history = []; try { history = JSON.parse(item.history || '[]'); } catch { history = []; }
        const content = $('#leave-detail-content'); content.replaceChildren(); const grid = document.createElement('div'); grid.className = 'leave-detail-grid';
        [['Nhân viên', item.full_name || item.username], ['Phòng ban / tổ nhóm', `${item.department_title || '-'} / ${item.group_title || '-'}`], ['Thời gian', `${formatDate(item.start_date)} - ${formatDate(item.end_date)}`], ['Buổi nghỉ', sessionLabel(item.session)], ['Loại nghỉ', Number(item.leave_type) ? 'Có phép' : 'Không phép'], ['Phân loại', item.classification_note || item.classification_symbol || '-'], ['Lý do', item.title], ['Ghi chú quản trị', item.admin_note || '-']].forEach(([label, value]) => { const div = document.createElement('div'); const small = document.createElement('small'); const strong = document.createElement('strong'); small.textContent = label; strong.textContent = value; div.append(small, strong); grid.append(div); }); content.append(grid);
        if (history.length) { const list = document.createElement('ol'); list.className = 'leave-history'; history.forEach(entry => { const li = document.createElement('li'); li.textContent = `${entry.action} - ${entry.admin_name || ''}${entry.note ? `: ${entry.note}` : ''}`; list.append(li); }); content.append(list); }
        openModal($('#leave-detail-modal'));
    }
    async function showToday() { const payload = await request('/api/admin/leave-requests/today'); const list = $('#leave-today-list'); list.replaceChildren(); (payload.requests || []).forEach(item => { const row = document.createElement('div'); row.className = 'leave-today-row'; [item.full_name || item.username, item.department_title || '-', `${sessionLabel(item.session)} - ${item.title}`].forEach(text => { const span = document.createElement('span'); span.textContent = text; row.append(span); }); list.append(row); }); if (!list.children.length) list.textContent = 'Hôm nay không có nhân viên nghỉ.'; openModal($('#leave-today-modal')); }

    $('#leave-add').addEventListener('click', () => openEditor()); $('#leave-scope').addEventListener('change', updateScope); $('#leave-department').addEventListener('change', updateDependentOptions); $('#leave-group').addEventListener('change', updateScope);
    document.querySelectorAll('[data-close-leave]').forEach(button => button.addEventListener('click', () => closeModal(editor))); document.querySelectorAll('[data-close-status]').forEach(button => button.addEventListener('click', () => closeModal($('#leave-status-modal')))); document.querySelectorAll('[data-close-detail]').forEach(button => button.addEventListener('click', () => closeModal($('#leave-detail-modal')))); document.querySelectorAll('[data-close-today]').forEach(button => button.addEventListener('click', () => closeModal($('#leave-today-modal'))));
    $('#leave-filters').addEventListener('submit', event => { event.preventDefault(); loadRequests().catch(error => notify(error.message, 'error')); });
    $('#leave-filter-reset').addEventListener('click', () => { $('#leave-filters').reset(); loadRequests().catch(error => notify(error.message, 'error')); });
    document.querySelectorAll('.leave-stats [data-status]').forEach(button => button.addEventListener('click', () => { $('#leave-filter-status').value = button.dataset.status; loadRequests().catch(error => notify(error.message, 'error')); })); $('#leave-today').addEventListener('click', () => showToday().catch(error => notify(error.message, 'error')));
    form.addEventListener('submit', async event => { event.preventDefault(); const id = $('#leave-id').value; try { const payload = requestBody(); if (!id && payload.scope !== 'employee') { const result = await window.Swal.fire({ title: 'Xác nhận tạo hàng loạt', text: $('#leave-bulk-hint').textContent, icon: 'question', showCancelButton: true, confirmButtonText: 'Tạo đơn', cancelButtonText: 'Hủy' }); if (!result.isConfirmed) return; } await request(id ? `/api/admin/leave-requests/${id}` : '/api/admin/leave-requests', { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) }); closeModal(editor); await loadRequests(); await notify(id ? 'Cập nhật đơn nghỉ phép thành công.' : 'Thêm đơn nghỉ phép thành công.'); } catch (error) { await notify(error.message, 'error'); } });
    $('#leave-status-form').addEventListener('submit', async event => { event.preventDefault(); const id = $('#leave-status-id').value; const status = Number($('#leave-status-value').value); try { await request(`/api/admin/leave-requests/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, admin_note: $('#leave-status-note').value.trim() }) }); closeModal($('#leave-status-modal')); await loadRequests(); await notify(status === 1 ? 'Duyệt đơn nghỉ phép thành công.' : 'Từ chối đơn nghỉ phép thành công.'); } catch (error) { await notify(error.message, 'error'); } });
    rows.addEventListener('click', async event => { const button = event.target.closest('button[data-action]'); if (!button) return; const item = state.requests.find(row => Number(row.id) === Number(button.closest('tr').dataset.id)); if (!item) return; if (button.dataset.action === 'view') showDetail(item); if (button.dataset.action === 'edit') openEditor(item); if (button.dataset.action === 'approve') openStatus(item, 1); if (button.dataset.action === 'reject') openStatus(item, 3); if (button.dataset.action === 'delete') { const result = await window.Swal.fire({ title: 'Xóa đơn nghỉ phép?', text: 'Dữ liệu từng ngày nghỉ của đơn cũng sẽ bị xóa.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', confirmButtonColor: '#d94a4a' }); if (!result.isConfirmed) return; try { await request(`/api/admin/leave-requests/${item.id}`, { method: 'DELETE' }); await loadRequests(); await notify('Xóa đơn nghỉ phép thành công.'); } catch (error) { await notify(error.message, 'error'); } } });
    Promise.all([loadOptions(), loadRequests()]).catch(error => notify(error.message, 'error'));
})();
