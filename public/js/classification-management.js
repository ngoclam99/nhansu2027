(() => {
    'use strict';

    const state = { classifications: [], departments: [] };
    const rows = document.querySelector('#classification-table-rows');
    const empty = document.querySelector('#classification-empty');
    const count = document.querySelector('#classification-list-count');
    const dialog = document.querySelector('#classification-editor-dialog');
    const form = document.querySelector('#classification-editor-form');
    const departmentSelect = document.querySelector('#classification-edit-department');
    let classificationTable = null;

    if (!rows || !empty || !count || !dialog || !form || !departmentSelect) return;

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
        const currentValue = departmentSelect.value;
        departmentSelect.replaceChildren(new Option('-- Chọn phòng ban --', ''));
        state.departments.forEach(department => {
            departmentSelect.append(new Option(department.title, department.id));
        });
        departmentSelect.value = currentValue;
    }

    function createActionButton(type, classification) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `classification-${type}`;
        button.dataset.action = type;
        button.dataset.id = classification.id;

        if (type === 'edit') {
            button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg><span>Sửa</span>';
        } else {
            button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg><span>Xóa</span>';
        }

        return button;
    }

    function destroyClassificationTable() {
        if (!classificationTable) return;
        classificationTable.destroy();
        classificationTable = null;
    }

    function initializeClassificationTable() {
        if (!state.classifications.length || typeof window.DataTable !== 'function') return;

        classificationTable = new window.DataTable('.classification-table', {
            order: [[0, 'desc']],
            pageLength: 10,
            lengthMenu: [10, 25, 50, 100],
            columnDefs: [
                { targets: 5, orderable: false, searchable: false }
            ],
            language: {
                decimal: ',',
                emptyTable: 'Chưa có dữ liệu phân loại.',
                info: 'Hiển thị _START_ đến _END_ trong tổng số _TOTAL_ phân loại',
                infoEmpty: 'Không có phân loại',
                infoFiltered: '(lọc từ _MAX_ phân loại)',
                lengthMenu: 'Hiển thị _MENU_ dòng',
                loadingRecords: 'Đang tải...',
                processing: 'Đang xử lý...',
                search: 'Tìm kiếm:',
                zeroRecords: 'Không tìm thấy phân loại phù hợp',
                paginate: {
                    first: 'Đầu',
                    last: 'Cuối',
                    next: 'Sau',
                    previous: 'Trước'
                }
            }
        });
    }

    function renderClassifications() {
        destroyClassificationTable();
        rows.replaceChildren();
        count.textContent = `${state.classifications.length} phân loại`;
        empty.classList.toggle('hidden', state.classifications.length > 0);

        state.classifications.forEach(classification => {
            const row = document.createElement('tr');
            const id = document.createElement('td');
            const title = document.createElement('td');
            const titleBadge = document.createElement('span');
            const note = document.createElement('td');
            const department = document.createElement('td');
            const departmentBadge = document.createElement('span');
            const symbol = document.createElement('td');
            const symbolBadge = document.createElement('span');
            const actions = document.createElement('td');
            const actionWrap = document.createElement('span');

            id.textContent = classification.id;
            titleBadge.className = `classification-type classification-type-${classification.title.toLowerCase()}`;
            titleBadge.textContent = classification.title;
            title.append(titleBadge);
            note.textContent = classification.note_c || '';
            departmentBadge.className = 'classification-badge';
            departmentBadge.textContent = classification.department_title || 'Không xác định';
            department.append(departmentBadge);
            symbolBadge.className = 'classification-badge classification-symbol';
            symbolBadge.textContent = classification.id_symbol;
            symbol.append(symbolBadge);
            actionWrap.className = 'classification-actions';
            actionWrap.append(
                createActionButton('edit', classification),
                createActionButton('delete', classification)
            );
            actions.append(actionWrap);
            row.append(id, title, note, department, symbol, actions);
            rows.append(row);
        });

        initializeClassificationTable();
    }

    async function loadClassifications() {
        rows.innerHTML = '<tr><td colspan="6">Đang tải dữ liệu...</td></tr>';
        const payload = await request('/api/admin/classifications');
        state.classifications = payload.classifications || [];
        state.departments = payload.departments || [];
        renderDepartments();
        renderClassifications();
    }

    function openEditor(classification = null) {
        form.reset();
        document.querySelector('#classification-edit-id').value = classification?.id || '';
        document.querySelector('#classification-edit-title').value = classification?.title || '';
        document.querySelector('#classification-edit-department').value = classification?.id_department || '';
        document.querySelector('#classification-edit-symbol').value = classification?.id_symbol || '';
        document.querySelector('#classification-edit-note').value = classification?.note_c || '';
        document.querySelector('#classification-editor-title').textContent = classification
            ? 'Sửa phân loại'
            : 'Thêm phân loại mới';
        dialog.classList.remove('hidden');
        dialog.setAttribute('aria-hidden', 'false');
        document.querySelector('#classification-edit-title').focus();
    }

    function closeEditor() {
        dialog.classList.add('hidden');
        dialog.setAttribute('aria-hidden', 'true');
    }

    async function deleteClassification(classification) {
        let confirmed;
        if (window.Swal) {
            const result = await window.Swal.fire({
                title: 'Xóa phân loại?',
                text: `${classification.title} - ${classification.id_symbol}`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Xóa',
                cancelButtonText: 'Hủy'
            });
            confirmed = result.isConfirmed;
        } else {
            confirmed = window.confirm(`Bạn có chắc chắn muốn xóa phân loại "${classification.title} - ${classification.id_symbol}"?`);
        }

        if (!confirmed) return;
        await request(`/api/admin/classifications/${classification.id}`, { method: 'DELETE' });
        await loadClassifications();
        await notify(`Xóa ${classification.title} - ${classification.id_symbol} thành công.`);
    }

    document.querySelector('#classification-add-button').addEventListener('click', () => openEditor());
    document.querySelectorAll('[data-close-classification-modal]').forEach(button => {
        button.addEventListener('click', closeEditor);
    });
    dialog.addEventListener('click', event => {
        if (event.target === dialog) closeEditor();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !dialog.classList.contains('hidden')) closeEditor();
    });
    rows.addEventListener('click', async event => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const classification = state.classifications.find(item => Number(item.id) === Number(button.dataset.id));
        if (!classification) return;

        try {
            if (button.dataset.action === 'edit') openEditor(classification);
            else await deleteClassification(classification);
        } catch (error) {
            await notify(error.message, 'error');
        }
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const classificationId = Number(document.querySelector('#classification-edit-id').value) || 0;
        const title = document.querySelector('#classification-edit-title').value;
        const symbol = document.querySelector('#classification-edit-symbol').value.trim();
        const body = {
            title,
            symbol,
            note: document.querySelector('#classification-edit-note').value.trim(),
            department_id: Number(departmentSelect.value)
        };

        try {
            await request(classificationId
                ? `/api/admin/classifications/${classificationId}`
                : '/api/admin/classifications', {
                method: classificationId ? 'PUT' : 'POST',
                body: JSON.stringify(body)
            });
            closeEditor();
            await loadClassifications();
            await notify(classificationId
                ? `Cập nhật ${title} - ${symbol} thành công.`
                : `Thêm ${title} - ${symbol} thành công.`);
        } catch (error) {
            await notify(error.message, 'error');
        }
    });

    loadClassifications().catch(error => notify(error.message, 'error'));
})();
