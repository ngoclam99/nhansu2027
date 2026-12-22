(() => {
    'use strict';

    const state = { departments: [], departmentAccounts: [] };
    const rows = document.querySelector('#department-table-rows');
    const empty = document.querySelector('#department-empty');
    const count = document.querySelector('#department-list-count');
    const dialog = document.querySelector('#department-editor-dialog');
    const editorForm = document.querySelector('#department-editor-form');
    const adminDialog = document.querySelector('#department-admin-dialog');
    const adminForm = document.querySelector('#department-admin-form');
    const adminOptions = document.querySelector('#department-admin-options');
    const adminSearch = document.querySelector('#department-admin-search');
    const groupsDialog = document.querySelector('#department-groups-dialog');
    const groupRows = document.querySelector('#department-groups-rows');
    const classificationsDialog = document.querySelector('#department-classifications-dialog');
    const classificationRows = document.querySelector('#department-classifications-rows');

    if (!rows || !dialog || !editorForm || !adminDialog || !adminForm || !groupsDialog || !groupRows || !classificationsDialog || !classificationRows) return;

    async function request(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
            ...options
        });
        const payload = await response.json().catch(() => ({}));

        if (!response.ok) throw new Error(payload.message || 'Không thể xử lý yêu cầu.');
        return payload;
    }

    function notify(message, type = 'success') {
        if (window.Swal) {
            return window.Swal.fire({
                title: 'Thông báo',
                text: message,
                icon: type,
                confirmButtonText: 'Đóng'
            });
        }

        window.alert(message);
        return Promise.resolve();
    }

    function renderDepartments() {
        rows.replaceChildren();
        count.textContent = `${state.departments.length} phòng ban`;
        empty.classList.toggle('hidden', state.departments.length > 0);

        state.departments.forEach((department, index) => {
            const row = document.createElement('tr');
            const order = document.createElement('td');
            const orderActions = document.createElement('span');
            const up = document.createElement('button');
            const down = document.createElement('button');
            const id = document.createElement('td');
            const title = document.createElement('td');
            const alias = document.createElement('td');
            const groups = document.createElement('td');
            const groupCount = document.createElement('button');
            const classifications = document.createElement('td');
            const classificationCount = document.createElement('button');
            const actions = document.createElement('td');
            const actionWrap = document.createElement('span');
            const edit = document.createElement('button');
            const remove = document.createElement('button');

            orderActions.className = 'department-order-actions';
            up.type = 'button';
            up.dataset.action = 'up';
            up.dataset.id = department.id;
            up.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 10 6-6 6 6"/><path d="M12 4v16"/></svg>';
            up.title = 'Chuyển lên';
            up.setAttribute('aria-label', `Chuyển ${department.title} lên`);
            up.disabled = index === 0;
            down.type = 'button';
            down.dataset.action = 'down';
            down.dataset.id = department.id;
            down.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 14 6 6 6-6"/><path d="M12 20V4"/></svg>';
            down.title = 'Chuyển xuống';
            down.setAttribute('aria-label', `Chuyển ${department.title} xuống`);
            down.disabled = index === state.departments.length - 1;
            orderActions.append(up, down);
            order.append(orderActions);
            id.textContent = department.id;
            title.textContent = department.title;
            alias.textContent = department.alias || '';
            const adminCell = document.createElement('td');
            const adminNames = document.createElement('span');
            const assignedAdmins = department.assigned_admins || [];
            adminNames.className = `department-admin-names${assignedAdmins.length ? '' : ' is-empty'}`;
            adminNames.textContent = assignedAdmins.length
                ? assignedAdmins.map(admin => admin.full_name || admin.username).join(', ')
                : 'Chưa chỉ định';
            adminCell.append(adminNames);
            groupCount.className = 'department-group-count';
            groupCount.type = 'button';
            groupCount.dataset.action = 'groups';
            groupCount.dataset.id = department.id;
            groupCount.setAttribute('aria-label', `Xem ${department.group_count} tổ nhóm thuộc ${department.title}`);
            groupCount.title = 'Xem danh sách tổ nhóm';
            groupCount.textContent = department.group_count;
            groups.append(groupCount);
            classificationCount.className = 'department-classification-count';
            classificationCount.type = 'button';
            classificationCount.dataset.action = 'classifications';
            classificationCount.dataset.id = department.id;
            classificationCount.setAttribute('aria-label', `Xem ${department.classification_count} phân loại thuộc ${department.title}`);
            classificationCount.title = 'Xem danh sách phân loại';
            classificationCount.textContent = department.classification_count;
            classifications.append(classificationCount);
            actionWrap.className = 'department-actions';
            edit.type = 'button';
            edit.className = 'department-edit';
            edit.dataset.action = 'edit';
            edit.dataset.id = department.id;
            edit.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg><span>Sửa</span>';
            const manageAdmin = document.createElement('button');
            manageAdmin.type = 'button';
            manageAdmin.className = 'department-admin';
            manageAdmin.dataset.action = 'admins';
            manageAdmin.dataset.id = department.id;
            manageAdmin.title = 'Thêm admin';
            manageAdmin.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg><span>Thêm admin</span>';
            remove.type = 'button';
            remove.className = 'department-delete';
            remove.dataset.action = 'delete';
            remove.dataset.id = department.id;
            remove.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg><span>Xóa</span>';
            actionWrap.append(manageAdmin, edit, remove);
            actions.append(actionWrap);
            row.append(order, id, title, alias, adminCell, groups, classifications, actions);
            rows.append(row);
        });
    }

    async function loadDepartments() {
        rows.innerHTML = '<tr><td colspan="8">Đang tải dữ liệu...</td></tr>';
        const payload = await request('/api/admin/departments');
        state.departments = payload.departments || [];
        renderDepartments();
    }

    function openEditor(department = null) {
        editorForm.reset();
        document.querySelector('#department-edit-id').value = department?.id || '';
        document.querySelector('#department-edit-title').value = department?.title || '';
        document.querySelector('#department-editor-title').textContent = department
            ? 'Sửa phòng ban'
            : 'Thêm phòng ban mới';
        dialog.classList.remove('hidden');
        dialog.setAttribute('aria-hidden', 'false');
        document.querySelector('#department-edit-title').focus();
    }

    function closeEditor() {
        dialog.classList.add('hidden');
        dialog.setAttribute('aria-hidden', 'true');
    }

    function syncDepartmentAccountSelections() {
        adminOptions.querySelectorAll('input[name="admin_ids"]').forEach(input => {
            const account = state.departmentAccounts.find(item => Number(item.id) === Number(input.value));
            if (account) account.selected = input.checked;
        });
    }

    function renderDepartmentAccounts(filter = '') {
        syncDepartmentAccountSelections();
        const keyword = filter.trim().toLocaleLowerCase('vi');
        const accounts = state.departmentAccounts.filter(account => {
            const haystack = `${account.full_name || ''} ${account.username || ''} ${account.employee_code || ''}`
                .toLocaleLowerCase('vi');
            return !keyword || haystack.includes(keyword);
        });

        adminOptions.replaceChildren();
        if (!accounts.length) {
            const message = document.createElement('p');
            message.className = 'department-admin-empty';
            message.textContent = state.departmentAccounts.length
                ? 'Không tìm thấy nhân viên phù hợp.'
                : 'Phòng ban chưa có nhân viên đang hoạt động với tài khoản hệ thống.';
            adminOptions.append(message);
            return;
        }

        accounts.forEach(account => {
            const label = document.createElement('label');
            const checkbox = document.createElement('input');
            const text = document.createElement('span');
            const name = document.createElement('strong');
            const details = document.createElement('small');
            label.className = 'department-admin-option';
            checkbox.type = 'checkbox';
            checkbox.name = 'admin_ids';
            checkbox.value = account.id;
            checkbox.checked = Boolean(account.selected);
            name.textContent = account.full_name || account.username;
            details.textContent = [account.employee_code, account.username].filter(Boolean).join(' - ');
            text.append(name, details);
            label.append(checkbox, text);
            adminOptions.append(label);
        });
    }

    async function openAdminEditor(department) {
        document.querySelector('#department-admin-id').value = department.id;
        document.querySelector('#department-admin-name').textContent = department.title;
        adminSearch.value = '';
        adminOptions.innerHTML = '<p class="department-admin-empty">Đang tải danh sách nhân viên...</p>';
        adminDialog.classList.remove('hidden');
        adminDialog.setAttribute('aria-hidden', 'false');
        const payload = await request(`/api/admin/departments/${department.id}/admins`);
        const selectedIds = new Set((payload.selected_ids || []).map(Number));
        state.departmentAccounts = (payload.accounts || []).map(account => ({
            ...account,
            selected: selectedIds.has(Number(account.id))
        }));
        renderDepartmentAccounts();
        adminSearch.focus();
    }

    function closeAdminEditor() {
        adminDialog.classList.add('hidden');
        adminDialog.setAttribute('aria-hidden', 'true');
    }

    function closeGroupsDialog() {
        groupsDialog.classList.add('hidden');
        groupsDialog.setAttribute('aria-hidden', 'true');
    }

    async function openGroupsDialog(department) {
        document.querySelector('#department-groups-name').textContent = department.title;
        groupRows.innerHTML = '<tr><td colspan="3">Đang tải dữ liệu...</td></tr>';
        groupsDialog.classList.remove('hidden');
        groupsDialog.setAttribute('aria-hidden', 'false');

        const payload = await request(`/api/admin/departments/${department.id}/groups`);
        groupRows.replaceChildren();

        if (!payload.groups?.length) {
            groupRows.innerHTML = '<tr class="department-groups-empty"><td colspan="3">Phòng ban chưa có tổ nhóm.</td></tr>';
            return;
        }

        payload.groups.forEach(group => {
            const row = document.createElement('tr');
            const id = document.createElement('td');
            const title = document.createElement('td');
            const employees = document.createElement('td');
            const employeeCount = document.createElement('span');
            id.textContent = group.id;
            title.textContent = group.title;
            employeeCount.className = 'department-employee-count';
            employeeCount.textContent = group.employee_count;
            employees.append(employeeCount);
            row.append(id, title, employees);
            groupRows.append(row);
        });
    }

    function closeClassificationsDialog() {
        classificationsDialog.classList.add('hidden');
        classificationsDialog.setAttribute('aria-hidden', 'true');
    }

    async function openClassificationsDialog(department) {
        document.querySelector('#department-classifications-name').textContent = department.title;
        classificationRows.innerHTML = '<tr><td colspan="4">Đang tải dữ liệu...</td></tr>';
        classificationsDialog.classList.remove('hidden');
        classificationsDialog.setAttribute('aria-hidden', 'false');

        const payload = await request(`/api/admin/departments/${department.id}/classifications`);
        classificationRows.replaceChildren();

        if (!payload.classifications?.length) {
            classificationRows.innerHTML = '<tr class="department-classifications-empty"><td colspan="4">Phòng ban chưa có phân loại.</td></tr>';
            return;
        }

        payload.classifications.forEach(classification => {
            const row = document.createElement('tr');
            const id = document.createElement('td');
            const type = document.createElement('td');
            const typeBadge = document.createElement('span');
            const note = document.createElement('td');
            const symbol = document.createElement('td');
            const symbolBadge = document.createElement('span');
            id.textContent = classification.id;
            typeBadge.className = `department-classification-type department-classification-type-${classification.title.toLowerCase()}`;
            typeBadge.textContent = classification.title;
            type.append(typeBadge);
            note.textContent = classification.note || '';
            symbolBadge.className = 'department-classification-symbol';
            symbolBadge.textContent = classification.symbol;
            symbol.append(symbolBadge);
            row.append(id, type, note, symbol);
            classificationRows.append(row);
        });
    }

    async function reorderDepartment(department, offset) {
        const currentIndex = state.departments.findIndex(item => Number(item.id) === Number(department.id));
        const targetIndex = currentIndex + offset;
        if (currentIndex < 0 || targetIndex < 0 || targetIndex >= state.departments.length) return;

        const reordered = [...state.departments];
        [reordered[currentIndex], reordered[targetIndex]] = [reordered[targetIndex], reordered[currentIndex]];
        await request('/api/admin/departments/order', {
            method: 'PUT',
            body: JSON.stringify({ ids: reordered.map(item => item.id) })
        });
        state.departments = reordered;
        renderDepartments();
    }

    async function deleteDepartment(department) {
        let confirmed;
        if (window.Swal) {
            const result = await window.Swal.fire({
                title: 'Xóa phòng ban?',
                text: department.title,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Xóa',
                cancelButtonText: 'Hủy'
            });
            confirmed = result.isConfirmed;
        } else {
            confirmed = window.confirm(`Bạn có chắc chắn muốn xóa phòng ban "${department.title}"?`);
        }

        if (!confirmed) return;
        await request(`/api/admin/departments/${department.id}`, { method: 'DELETE' });
        await loadDepartments();
        await notify(`Xóa ${department.title} thành công.`);
    }

    document.querySelector('#department-add-button').addEventListener('click', () => openEditor());
    document.querySelectorAll('[data-close-department-modal]').forEach(button => {
        button.addEventListener('click', closeEditor);
    });
    document.querySelectorAll('[data-close-department-admin-modal]').forEach(button => {
        button.addEventListener('click', closeAdminEditor);
    });
    document.querySelectorAll('[data-close-department-groups-modal]').forEach(button => {
        button.addEventListener('click', closeGroupsDialog);
    });
    document.querySelectorAll('[data-close-department-classifications-modal]').forEach(button => {
        button.addEventListener('click', closeClassificationsDialog);
    });
    dialog.addEventListener('click', event => {
        if (event.target === dialog) closeEditor();
    });
    adminDialog.addEventListener('click', event => {
        if (event.target === adminDialog) closeAdminEditor();
    });
    groupsDialog.addEventListener('click', event => {
        if (event.target === groupsDialog) closeGroupsDialog();
    });
    classificationsDialog.addEventListener('click', event => {
        if (event.target === classificationsDialog) closeClassificationsDialog();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !dialog.classList.contains('hidden')) closeEditor();
        if (event.key === 'Escape' && !adminDialog.classList.contains('hidden')) closeAdminEditor();
        if (event.key === 'Escape' && !groupsDialog.classList.contains('hidden')) closeGroupsDialog();
        if (event.key === 'Escape' && !classificationsDialog.classList.contains('hidden')) closeClassificationsDialog();
    });
    adminSearch.addEventListener('input', () => renderDepartmentAccounts(adminSearch.value));
    rows.addEventListener('click', async event => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const department = state.departments.find(item => Number(item.id) === Number(button.dataset.id));
        if (!department) return;

        try {
            if (button.dataset.action === 'edit') openEditor(department);
            else if (button.dataset.action === 'admins') await openAdminEditor(department);
            else if (button.dataset.action === 'groups') await openGroupsDialog(department);
            else if (button.dataset.action === 'classifications') await openClassificationsDialog(department);
            else if (button.dataset.action === 'delete') await deleteDepartment(department);
            else await reorderDepartment(department, button.dataset.action === 'up' ? -1 : 1);
        } catch (error) {
            await notify(error.message, 'error');
        }
    });
    editorForm.addEventListener('submit', async event => {
        event.preventDefault();
        const departmentId = Number(document.querySelector('#department-edit-id').value) || 0;
        const title = document.querySelector('#department-edit-title').value.trim();

        try {
            await request(departmentId
                ? `/api/admin/departments/${departmentId}`
                : '/api/admin/departments', {
                method: departmentId ? 'PUT' : 'POST',
                body: JSON.stringify({ title })
            });
            closeEditor();
            await loadDepartments();
            await notify(departmentId
                ? `Cập nhật ${title} thành công.`
                : `Thêm ${title} thành công.`);
        } catch (error) {
            await notify(error.message, 'error');
        }
    });
    adminForm.addEventListener('submit', async event => {
        event.preventDefault();
        const departmentId = Number(document.querySelector('#department-admin-id').value);
        const department = state.departments.find(item => Number(item.id) === departmentId);
        syncDepartmentAccountSelections();
        const adminIds = state.departmentAccounts
            .filter(account => account.selected)
            .map(account => Number(account.id));

        if (!department) return;

        try {
            await request(`/api/admin/departments/${departmentId}/admins`, {
                method: 'PUT',
                body: JSON.stringify({ admin_ids: adminIds })
            });
            closeAdminEditor();
            await loadDepartments();
            await notify(`Cập nhật admin cho ${department.title} thành công.`);
        } catch (error) {
            await notify(error.message, 'error');
        }
    });

    loadDepartments().catch(error => notify(error.message, 'error'));
})();
