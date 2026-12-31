'use strict';

function isIsoDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function dateParts(startDate, endDate) {
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    const dates = [];
    for (const cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
        dates.push({ day: cursor.getUTCDate(), month: cursor.getUTCMonth() + 1, year: cursor.getUTCFullYear() });
        if (dates.length > 366) break;
    }
    return dates;
}

function normalize(body) {
    return {
        startDate: String(body.start_date || ''),
        endDate: String(body.end_date || ''),
        leaveType: Number(body.leave_type),
        session: Number(body.session),
        title: String(body.title || '').trim()
    };
}

function validate(data, dates) {
    if (!isIsoDate(data.startDate) || !isIsoDate(data.endDate) || data.startDate > data.endDate) {
        return 'Khoảng ngày nghỉ không hợp lệ.';
    }
    if (!dates.length || dates.length > 366) return 'Đơn xin nghỉ không được vượt quá 366 ngày.';
    if (![0, 1].includes(data.leaveType)) return 'Loại nghỉ không hợp lệ.';
    if (![0, 1, 2].includes(data.session)) return 'Buổi nghỉ không hợp lệ.';
    if (!data.title || data.title.length > 255) return 'Lý do nghỉ phải có từ 1 đến 255 ký tự.';
    return '';
}

function historyEntry(action, user) {
    return JSON.stringify([{
        action,
        user_id: Number(user.id),
        user_name: user.full_name || user.username,
        time: new Date().toISOString()
    }]);
}

async function handleEmployeeLeave({ model, notifications, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });
    if (user.role !== 'employee') {
        return sendJson(res, 403, { ok: false, message: 'Chức năng này chỉ dành cho nhân viên.' });
    }

    const userId = Number(user.id);
    const requestMatch = url.pathname.match(/^\/api\/employee\/leave-requests\/(\d+)$/);

    if (req.method === 'GET' && url.pathname === '/api/employee/leave-requests') {
        const [requests, stats] = await Promise.all([model.list(userId), model.stats(userId)]);
        return sendJson(res, 200, { ok: true, requests, stats });
    }

    if (req.method === 'GET' && requestMatch) {
        const request = await model.findOwned(Number(requestMatch[1]), userId);
        return request
            ? sendJson(res, 200, { ok: true, request })
            : sendJson(res, 404, { ok: false, message: 'Không tìm thấy đơn xin nghỉ.' });
    }

    if (req.method === 'POST' && url.pathname === '/api/employee/leave-requests') {
        const data = normalize(await readBody(req));
        const dates = dateParts(data.startDate, data.endDate);
        const error = validate(data, dates);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (await model.findConflicts(userId, data.startDate, data.endDate, data.session)) {
            return sendJson(res, 409, { ok: false, message: 'Bạn đã có đơn trùng ngày hoặc buổi nghỉ.' });
        }
        const timestamp = Math.floor(Date.now() / 1000);
        const totalDays = dates.length * (data.session === 0 ? 1 : 0.5);
        const id = await model.create(userId, {
            ...data,
            timestamp,
            totalDays,
            history: historyEntry('Nhân viên tạo đơn', user)
        }, dates);
        notifications.notify();
        return sendJson(res, 201, { ok: true, id });
    }

    if (req.method === 'PUT' && requestMatch) {
        const requestId = Number(requestMatch[1]);
        const current = await model.findOwned(requestId, userId);
        if (!current) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy đơn xin nghỉ.' });
        if (Number(current.status) !== 0) {
            return sendJson(res, 409, { ok: false, message: 'Chỉ có thể sửa đơn đang chờ duyệt.' });
        }
        const data = normalize(await readBody(req));
        const dates = dateParts(data.startDate, data.endDate);
        const error = validate(data, dates);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (await model.findConflicts(userId, data.startDate, data.endDate, data.session, requestId)) {
            return sendJson(res, 409, { ok: false, message: 'Bạn đã có đơn khác trùng ngày hoặc buổi nghỉ.' });
        }
        const timestamp = Math.floor(Date.now() / 1000);
        const totalDays = dates.length * (data.session === 0 ? 1 : 0.5);
        const updated = await model.update(requestId, userId, {
            ...data,
            timestamp,
            totalDays,
            history: historyEntry('Nhân viên cập nhật đơn', user)
        }, dates, Number(current.addtime));
        if(updated)notifications.notify();
        return updated
            ? sendJson(res, 200, { ok: true })
            : sendJson(res, 409, { ok: false, message: 'Đơn đã được xử lý và không thể sửa.' });
    }

    if (req.method === 'DELETE' && requestMatch) {
        const deleted = await model.deletePending(Number(requestMatch[1]), userId);
        if(deleted)notifications.notify();
        return deleted
            ? sendJson(res, 200, { ok: true })
            : sendJson(res, 409, { ok: false, message: 'Chỉ có thể hủy đơn đang chờ duyệt.' });
    }

    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy API xin nghỉ phép.' });
}

module.exports = { handleEmployeeLeave };
