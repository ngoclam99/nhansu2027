'use strict';

function isIsoDate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

function dateParts(startDate, endDate) {
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    const dates = [];
    for (let cursor = start; cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
        dates.push({ day: cursor.getUTCDate(), month: cursor.getUTCMonth() + 1, year: cursor.getUTCFullYear() });
        if (dates.length > 366) break;
    }
    return dates;
}

function appendHistory(history, action, user, note = '') {
    let entries = [];
    try { entries = JSON.parse(history || '[]'); } catch { entries = []; }
    if (!Array.isArray(entries)) entries = [];
    entries.push({ action, admin_id: Number(user.id), admin_name: user.full_name || user.username, note, time: new Date().toISOString() });
    return JSON.stringify(entries);
}

function normalizeRequest(body) {
    return {
        scope: String(body.scope || 'employee'),
        targetId: Number(body.target_id) || 0,
        startDate: String(body.start_date || ''),
        endDate: String(body.end_date || ''),
        leaveType: Number(body.leave_type),
        session: Number(body.session),
        title: String(body.title || '').trim(),
        classificationId: Number(body.classification_id) || 0,
        adminNote: String(body.admin_note || '').trim()
    };
}

function validateRequest(data) {
    if (!['employee', 'group', 'department'].includes(data.scope) || data.targetId < 1) return 'Vui lòng chọn đối tượng nghỉ phép.';
    if (!isIsoDate(data.startDate) || !isIsoDate(data.endDate) || data.startDate > data.endDate) return 'Khoảng ngày nghỉ không hợp lệ.';
    if (!dateParts(data.startDate, data.endDate).length || dateParts(data.startDate, data.endDate).length > 366) return 'Đơn nghỉ phép không được vượt quá 366 ngày.';
    if (![0, 1].includes(data.leaveType)) return 'Loại nghỉ phép không hợp lệ.';
    if (![0, 1, 2].includes(data.session)) return 'Buổi nghỉ không hợp lệ.';
    if (!data.title || data.title.length > 255) return 'Vui lòng nhập lý do nghỉ không quá 255 ký tự.';
    if (data.adminNote.length > 1000) return 'Ghi chú quản trị không được vượt quá 1.000 ký tự.';
    return '';
}

async function handleLeaveManagement({ model, notifications, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý nghỉ phép.' });

    const pathname = url.pathname;
    const requestMatch = pathname.match(/^\/api\/admin\/leave-requests\/(\d+)$/);
    const statusMatch = pathname.match(/^\/api\/admin\/leave-requests\/(\d+)\/status$/);
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });

    if (req.method === 'GET' && pathname === '/api/admin/leave-requests') {
        const statusValue = url.searchParams.get('status');
        const filters = {
            status: statusValue === null || statusValue === '' ? null : Number(statusValue),
            departmentId: Number(url.searchParams.get('department_id')) || 0,
            fromDate: String(url.searchParams.get('from_date') || ''),
            toDate: String(url.searchParams.get('to_date') || '')
        };
        const [requests, stats] = await Promise.all([model.list(filters), model.stats(today)]);
        return sendJson(res, 200, { ok: true, requests, stats });
    }
    if (req.method === 'GET' && pathname === '/api/admin/leave-requests/options') {
        return sendJson(res, 200, { ok: true, ...(await model.options()) });
    }
    if (req.method === 'GET' && pathname === '/api/admin/leave-requests/today') {
        return sendJson(res, 200, { ok: true, requests: await model.listToday(today), date: today });
    }
    if (req.method === 'GET' && requestMatch) {
        const request = await model.find(Number(requestMatch[1]));
        return request ? sendJson(res, 200, { ok: true, request }) : sendJson(res, 404, { ok: false, message: 'Không tìm thấy đơn nghỉ phép.' });
    }
    if (req.method === 'POST' && pathname === '/api/admin/leave-requests') {
        const data = normalizeRequest(await readBody(req));
        const error = validateRequest(data);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        const employeeIds = await model.resolveEmployeeIds(data.scope, data.targetId);
        if (!employeeIds.length) return sendJson(res, 400, { ok: false, message: 'Không tìm thấy nhân viên phù hợp.' });
        if (!await model.classificationIsValid(data.classificationId, employeeIds)) return sendJson(res, 400, { ok: false, message: 'Phân loại không thuộc phòng ban của nhân viên.' });
        const conflicts = await model.findConflicts(employeeIds, data.startDate, data.endDate, data.session);
        if (conflicts.length) return sendJson(res, 409, { ok: false, message: `Có ${conflicts.length} nhân viên đã có đơn trùng ngày hoặc buổi nghỉ.` });
        const timestamp = Math.floor(Date.now() / 1000);
        const history = appendHistory('', 'Tạo và duyệt đơn', user, data.adminNote);
        const ids = await model.createMany({ ...data, timestamp, adminUserId: Number(user.id), history }, employeeIds, dateParts(data.startDate, data.endDate));
        notifications.notify(employeeIds);
        return sendJson(res, 201, { ok: true, ids, total: ids.length });
    }
    if (req.method === 'PUT' && requestMatch) {
        const requestId = Number(requestMatch[1]);
        const current = await model.find(requestId);
        if (!current) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy đơn nghỉ phép.' });
        const body = await readBody(req);
        const data = normalizeRequest({ ...body, scope: 'employee', target_id: current.userid });
        const error = validateRequest(data);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (!await model.classificationIsValid(data.classificationId, [Number(current.userid)])) return sendJson(res, 400, { ok: false, message: 'Phân loại không thuộc phòng ban của nhân viên.' });
        const conflicts = await model.findConflicts([Number(current.userid)], data.startDate, data.endDate, data.session, requestId);
        if (conflicts.length) return sendJson(res, 409, { ok: false, message: 'Nhân viên đã có đơn trùng ngày hoặc buổi nghỉ.' });
        const timestamp = Math.floor(Date.now() / 1000);
        const history = appendHistory(current.history, 'Cập nhật đơn', user, data.adminNote);
        await model.update(requestId, { ...data, employeeId: Number(current.userid), status: Number(current.status), addtime: Number(current.addtime), timestamp, adminUserId: Number(user.id), history }, dateParts(data.startDate, data.endDate));
        notifications.notify([current.userid]);
        return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'PUT' && statusMatch) {
        const requestId = Number(statusMatch[1]);
        const current = await model.find(requestId);
        if (!current) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy đơn nghỉ phép.' });
        const body = await readBody(req);
        const status = Number(body.status);
        const note = String(body.admin_note || '').trim();
        if (![1, 3].includes(status)) return sendJson(res, 400, { ok: false, message: 'Trạng thái không hợp lệ.' });
        if (status === 3 && !note) return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập lý do từ chối.' });
        const history = appendHistory(current.history, status === 1 ? 'Duyệt đơn' : 'Từ chối đơn', user, note);
        await model.setStatus(requestId, status, Number(user.id), note, history, Math.floor(Date.now() / 1000));
        notifications.notify([current.userid]);
        return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'DELETE' && requestMatch) {
        const requestId = Number(requestMatch[1]);
        const current = await model.find(requestId);
        if (!current) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy đơn nghỉ phép.' });
        await model.delete(requestId, Number(user.id));
        notifications.notify([current.userid]);
        return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác nghỉ phép.' });
}

module.exports = { handleLeaveManagement };
