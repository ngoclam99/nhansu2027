(function initializeEmployeeLeave(document, window) {
    'use strict';

    const page = document.querySelector('#employee-leave-page');
    if (!page) return;

    const rows = document.querySelector('#employee-leave-rows');
    const cards = document.querySelector('#employee-leave-cards');
    const editor = document.querySelector('#employee-leave-editor');
    const detail = document.querySelector('#employee-leave-detail');
    const form = document.querySelector('#employee-leave-form');
    let requests = [];

    const statusMeta = {
        0: { label: 'Chờ duyệt', className: 'pending' },
        1: { label: 'Đã duyệt', className: 'approved' },
        3: { label: 'Từ chối', className: 'rejected' }
    };

    function formatDate(value) {
        const parts = String(value || '').slice(0, 10).split('-');
        return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : '-';
    }

    function dateValue(value) {
        return String(value || '').slice(0, 10);
    }

    function periodLabel(item) {
        const start = formatDate(item.start_date);
        const end = formatDate(item.end_date);
        return start === end ? start : `${start} - ${end}`;
    }

    function typeLabel(value) {
        return Number(value) === 1 ? 'Nghỉ có phép' : 'Nghỉ không lương';
    }

    function sessionLabel(value) {
        return ['Cả ngày', 'Buổi sáng', 'Buổi chiều'][Number(value)] || 'Cả ngày';
    }

    function statusElement(status) {
        const meta = statusMeta[Number(status)] || { label: 'Không xác định', className: 'pending' };
        const span = document.createElement('span');
        span.className = `employee-leave-status employee-leave-status--${meta.className}`;
        span.textContent = meta.label;
        return span;
    }

    function actionButtons(item) {
        const wrap = document.createElement('div');
        wrap.className = 'employee-leave-row-actions';
        const view = document.createElement('button');
        view.type = 'button';
        view.dataset.action = 'view';
        view.textContent = 'Xem';
        wrap.append(view);
        if (Number(item.status) === 0) {
            const edit = document.createElement('button');
            edit.type = 'button';
            edit.dataset.action = 'edit';
            edit.textContent = 'Sửa';
            const cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.dataset.action = 'cancel';
            cancel.className = 'is-danger';
            cancel.textContent = 'Hủy đơn';
            wrap.append(edit, cancel);
        }
        return wrap;
    }

    function appendCell(row, content) {
        const cell = document.createElement('td');
        if (content instanceof Node) cell.append(content);
        else cell.textContent = content;
        row.append(cell);
    }

    function render() {
        rows.replaceChildren();
        cards.replaceChildren();
        if (!requests.length) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = 6;
            cell.className = 'employee-leave-empty';
            cell.textContent = 'Bạn chưa có đơn xin nghỉ nào.';
            row.append(cell);
            rows.append(row);
            const empty = document.createElement('p');
            empty.className = 'employee-leave-empty';
            empty.textContent = 'Bạn chưa có đơn xin nghỉ nào.';
            cards.append(empty);
            return;
        }

        requests.forEach(item => {
            const row = document.createElement('tr');
            row.dataset.id = item.id;
            appendCell(row, periodLabel(item));
            appendCell(row, `${typeLabel(item.leave_type)} - ${sessionLabel(item.session)}`);
            appendCell(row, item.title);
            appendCell(row, String(Number(item.total_days || 0)));
            appendCell(row, statusElement(item.status));
            appendCell(row, actionButtons(item));
            rows.append(row);

            const card = document.createElement('article');
            card.className = 'employee-leave-card';
            card.dataset.id = item.id;
            const header = document.createElement('header');
            const strong = document.createElement('strong');
            strong.textContent = periodLabel(item);
            header.append(strong, statusElement(item.status));
            const reason = document.createElement('p');
            reason.textContent = item.title;
            const meta = document.createElement('small');
            meta.textContent = `${typeLabel(item.leave_type)} - ${sessionLabel(item.session)} - ${Number(item.total_days || 0)} ngày`;
            card.append(header, reason, meta, actionButtons(item));
            cards.append(card);
        });
    }

    async function api(url, options = {}) {
        const response = await fetch(url, {
            headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
            ...options
        });
        const result = await response.json().catch(() => ({}));
        if (response.status === 401) {
            window.location.assign('/login');
            throw new Error('Phiên đăng nhập đã hết hạn.');
        }
        if (!response.ok || !result.ok) throw new Error(result.message || 'Không thể xử lý yêu cầu.');
        return result;
    }

    async function load() {
        const result = await api('/api/employee/leave-requests');
        requests = result.requests || [];
        document.querySelector('#employee-leave-pending').textContent = result.stats?.pending || 0;
        document.querySelector('#employee-leave-approved').textContent = result.stats?.approved || 0;
        document.querySelector('#employee-leave-rejected').textContent = result.stats?.rejected || 0;
        render();
    }

    function setModal(modal, open) {
        modal.classList.toggle('hidden', !open);
        document.body.style.overflow = open ? 'hidden' : '';
    }

    function openEditor(item = null) {
        form.reset();
        document.querySelector('#employee-leave-id').value = item?.id || '';
        document.querySelector('#employee-leave-editor-title').textContent = item ? 'Sửa đơn xin nghỉ' : 'Tạo đơn xin nghỉ';
        if (item) {
            document.querySelector('#employee-leave-start').value = dateValue(item.start_date);
            document.querySelector('#employee-leave-end').value = dateValue(item.end_date);
            document.querySelector('#employee-leave-type').value = String(item.leave_type);
            document.querySelector('#employee-leave-session').value = String(item.session);
            document.querySelector('#employee-leave-title').value = item.title;
        } else {
            const today = new Date().toLocaleDateString('en-CA');
            document.querySelector('#employee-leave-start').value = today;
            document.querySelector('#employee-leave-end').value = today;
        }
        setModal(editor, true);
        document.querySelector('#employee-leave-start').focus();
    }

    function openDetail(item) {
        const values = [
            ['Thời gian nghỉ', periodLabel(item)],
            ['Loại nghỉ', typeLabel(item.leave_type)],
            ['Thời gian', sessionLabel(item.session)],
            ['Số ngày', String(Number(item.total_days || 0))],
            ['Lý do', item.title],
            ['Trạng thái', statusMeta[Number(item.status)]?.label || 'Không xác định'],
            ['Phản hồi quản trị', item.admin_note || 'Chưa có phản hồi']
        ];
        const content = document.querySelector('#employee-leave-detail-content');
        content.replaceChildren();
        values.forEach(([label, value]) => {
            const term = document.createElement('dt');
            const description = document.createElement('dd');
            term.textContent = label;
            description.textContent = value;
            content.append(term, description);
        });
        setModal(detail, true);
    }

    async function notify(message, icon = 'success') {
        if (window.Swal) return window.Swal.fire({ icon, title: message, confirmButtonText: 'Đóng' });
        window.alert(message);
    }

    async function handleAction(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const container = button.closest('[data-id]');
        const item = requests.find(request => Number(request.id) === Number(container?.dataset.id));
        if (!item) return;
        if (button.dataset.action === 'view') openDetail(item);
        if (button.dataset.action === 'edit') openEditor(item);
        if (button.dataset.action === 'cancel') {
            const accepted = window.Swal
                ? (await window.Swal.fire({ icon: 'warning', title: 'Hủy đơn xin nghỉ?', text: 'Thao tác này không thể hoàn tác.', showCancelButton: true, confirmButtonText: 'Hủy đơn', cancelButtonText: 'Giữ lại' })).isConfirmed
                : window.confirm('Bạn có chắc muốn hủy đơn xin nghỉ này?');
            if (!accepted) return;
            try {
                await api(`/api/employee/leave-requests/${item.id}`, { method: 'DELETE' });
                await load();
                await notify('Đã hủy đơn xin nghỉ.');
            } catch (error) {
                await notify(error.message, 'error');
            }
        }
    }

    document.querySelector('#employee-leave-add').addEventListener('click', () => openEditor());
    rows.addEventListener('click', handleAction);
    cards.addEventListener('click', handleAction);
    document.querySelectorAll('[data-close-employee-leave]').forEach(button => button.addEventListener('click', () => {
        setModal(button.closest('.employee-leave-modal'), false);
    }));
    document.querySelectorAll('.employee-leave-modal').forEach(modal => modal.addEventListener('click', event => {
        if (event.target === modal) setModal(modal, false);
    }));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') document.querySelectorAll('.employee-leave-modal:not(.hidden)').forEach(modal => setModal(modal, false));
    });
    document.querySelector('#employee-leave-start').addEventListener('change', event => {
        const end = document.querySelector('#employee-leave-end');
        end.min = event.target.value;
        if (!end.value || end.value < event.target.value) end.value = event.target.value;
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const id = document.querySelector('#employee-leave-id').value;
        const payload = {
            start_date: document.querySelector('#employee-leave-start').value,
            end_date: document.querySelector('#employee-leave-end').value,
            leave_type: Number(document.querySelector('#employee-leave-type').value),
            session: Number(document.querySelector('#employee-leave-session').value),
            title: document.querySelector('#employee-leave-title').value.trim()
        };
        try {
            await api(id ? `/api/employee/leave-requests/${id}` : '/api/employee/leave-requests', {
                method: id ? 'PUT' : 'POST',
                body: JSON.stringify(payload)
            });
            setModal(editor, false);
            await load();
            await notify(id ? 'Đã cập nhật đơn xin nghỉ.' : 'Đã gửi đơn xin nghỉ để chờ duyệt.');
        } catch (error) {
            await notify(error.message, 'error');
        }
    });

    load().catch(error => {
        rows.innerHTML = `<tr><td class="employee-leave-empty" colspan="6"></td></tr>`;
        rows.querySelector('td').textContent = error.message;
    });
})(document, window);
