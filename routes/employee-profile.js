'use strict';

async function handleEmployeeProfile({ model, recordsModel, notifications, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền xem hồ sơ nhân viên.' });
    const match = url.pathname.match(/^\/api\/admin\/employee-profiles\/(\d+)$/);
    if (!match) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy hồ sơ.' });
    const userId = Number(match[1]);
    if (req.method === 'GET') {
        const employee = await model.find(userId);
        if (!employee) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
        const [records, lookups] = await Promise.all([
            recordsModel.list({ userid: userId, limit: 100, page: 1 }),
            recordsModel.lookups()
        ]);
        return sendJson(res, 200, { ok: true, employee, records: records.records, categories: lookups.categories });
    }
    if (req.method === 'PUT') {
        if (!await model.find(userId)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
        const body = await readBody(req);
        const workHistory = String(body.work_history || '').trim();
        if (workHistory.length > 20000) return sendJson(res, 400, { ok: false, message: 'Quá trình làm việc không được vượt quá 20.000 ký tự.' });
        const result=await model.updateWorkHistory(userId, workHistory, Number(user.id));
        if(result.changedRows)notifications.notify([userId]);
        return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
}

module.exports = { handleEmployeeProfile };
