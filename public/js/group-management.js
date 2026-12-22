(() => {
    'use strict';

    const state = { groups: [], departments: [] };
    const rows = document.querySelector('#group-table-rows');
    const empty = document.querySelector('#group-empty');
    const count = document.querySelector('#group-list-count');
    const filterForm = document.querySelector('#group-filter-form');
    const filterDepartment = document.querySelector('#group-filter-department');
    const editDepartment = document.querySelector('#group-edit-department');
    const dialog = document.querySelector('#group-editor-dialog');
    const editorForm = document.querySelector('#group-editor-form');

    if (!rows || !filterForm || !dialog || !editorForm) {
        return;
    }

    async function request(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
            ...options
        });
        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(payload.message || 'Không thể xử lý yêu cầu.');
        }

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

    function fillDepartments() {
        const selectedFilter = filterDepartment.value;
        const selectedEditor = editDepartment.value;
        filterDepartment.replaceChildren(
            new Option('Tất cả phòng ban', ''),
            ...state.departments.map(item => new Option(item.title, item.id))
        );
        editDepartment.replaceChildren(
            new Option('-- Chọn phòng ban --', ''),
            ...state.departments.map(item => new Option(item.title, item.id))
        );
        filterDepartment.value = selectedFilter;
        editDepartment.value = selectedEditor;
    }

    function renderGroups() {
        rows.replaceChildren();
        count.textContent = `${state.groups.length} tổ nhóm`;
        empty.classList.toggle('hidden', state.groups.length > 0);

        state.groups.forEach(group => {
            const row = document.createElement('tr');
            const id = document.createElement('td');
            const title = document.createElement('td');
            const department = document.createElement('td');
            const actions = document.createElement('td');
            const actionWrap = document.createElement('span');
            const edit = document.createElement('button');
            const remove = document.createElement('button');

            id.textContent = group.id;
            title.textContent = group.title;
            department.textContent = group.department_title || 'Chưa xác định';
            actionWrap.className = 'group-actions';
            edit.type = 'button';
            edit.className = 'group-edit';
            edit.dataset.action = 'edit';
            edit.dataset.id = group.id;
            edit.textContent = 'Sửa';
            remove.type = 'button';
            remove.className = 'group-delete';
            remove.dataset.action = 'delete';
            remove.dataset.id = group.id;
            remove.textContent = 'Xóa';
            actionWrap.append(edit, remove);
            actions.append(actionWrap);
            row.append(id, title, department, actions);
            rows.append(row);
        });
    }

    async function loadGroups() {
        const departmentId = filterDepartment.value;
        const query = departmentId ? `?department_id=${encodeURIComponent(departmentId)}` : '';

        rows.innerHTML = '<tr><td colspan="4">Đang tải dữ liệu...</td></tr>';
        const payload = await request(`/api/admin/groups${query}`);
        state.groups = payload.groups || [];
        state.departments = payload.departments || [];
        fillDepartments();
        renderGroups();
    }

    function openEditor(group = null) {
        editorForm.reset();
        document.querySelector('#group-edit-id').value = group?.id || '';
        document.querySelector('#group-edit-title').value = group?.title || '';
        editDepartment.value = group?.id_department || filterDepartment.value || '';
        document.querySelector('#group-editor-title').textContent = group
            ? 'Sửa tổ nhóm'
            : 'Thêm tổ nhóm mới';
        dialog.classList.remove('hidden');
        dialog.setAttribute('aria-hidden', 'false');
        document.querySelector('#group-edit-title').focus();
    }

    function closeEditor() {
        dialog.classList.add('hidden');
        dialog.setAttribute('aria-hidden', 'true');
    }

    async function deleteGroup(group) {
        let confirmed;

        if (window.Swal) {
            const result = await window.Swal.fire({
                title: 'Xóa tổ nhóm?',
                text: group.title,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Xóa',
                cancelButtonText: 'Hủy'
            });
            confirmed = result.isConfirmed;
        } else {
            confirmed = window.confirm(`Bạn có chắc chắn muốn xóa tổ nhóm "${group.title}"?`);
        }

        if (!confirmed) {
            return;
        }

        await request(`/api/admin/groups/${group.id}`, { method: 'DELETE' });
        await loadGroups();
        await notify(`Xóa ${group.title} thành công.`);
    }

    document.querySelector('#group-add-button').addEventListener('click', () => openEditor());
    document.querySelectorAll('[data-close-group-modal]').forEach(button => {
        button.addEventListener('click', closeEditor);
    });
    dialog.addEventListener('click', event => {
        if (event.target === dialog) closeEditor();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !dialog.classList.contains('hidden')) closeEditor();
    });
    filterForm.addEventListener('submit', async event => {
        event.preventDefault();
        try { await loadGroups(); } catch (error) { await notify(error.message, 'error'); }
    });
    document.querySelector('#group-filter-reset').addEventListener('click', async () => {
        filterDepartment.value = '';
        try { await loadGroups(); } catch (error) { await notify(error.message, 'error'); }
    });
    rows.addEventListener('click', async event => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const group = state.groups.find(item => Number(item.id) === Number(button.dataset.id));
        if (!group) return;

        try {
            if (button.dataset.action === 'edit') openEditor(group);
            else await deleteGroup(group);
        } catch (error) {
            await notify(error.message, 'error');
        }
    });
    editorForm.addEventListener('submit', async event => {
        event.preventDefault();
        const groupId = Number(document.querySelector('#group-edit-id').value) || 0;
        const body = {
            title: document.querySelector('#group-edit-title').value.trim(),
            id_department: Number(editDepartment.value)
        };

        try {
            await request(groupId ? `/api/admin/groups/${groupId}` : '/api/admin/groups', {
                method: groupId ? 'PUT' : 'POST',
                body: JSON.stringify(body)
            });
            closeEditor();
            await loadGroups();
            await notify(groupId
                ? `Cập nhật ${body.title} thành công.`
                : `Thêm ${body.title} thành công.`);
        } catch (error) {
            await notify(error.message, 'error');
        }
    });

    loadGroups().catch(error => notify(error.message, 'error'));
})();
