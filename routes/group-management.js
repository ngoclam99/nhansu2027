'use strict';

async function handleGroupManagement({ model, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);

    if (!user) {
        return sendJson(res, 401, { ok: false });
    }

    if (user.role !== 'admin') {
        return sendJson(res, 403, {
            ok: false,
            message: 'Bạn không có quyền quản lý tổ nhóm.'
        });
    }

    const pathname = url.pathname;
    const groupIdMatch = pathname.match(/^\/api\/admin\/groups\/(\d+)$/);

    if (req.method === 'GET' && pathname === '/api/admin/groups') {
        const departmentId = Math.max(Number(url.searchParams.get('department_id')) || 0, 0);
        const [groups, departments] = await Promise.all([
            model.list(departmentId),
            model.listDepartments()
        ]);

        return sendJson(res, 200, { ok: true, groups, departments });
    }

    if (req.method === 'GET' && groupIdMatch) {
        const group = await model.find(Number(groupIdMatch[1]));

        return group
            ? sendJson(res, 200, { ok: true, group })
            : sendJson(res, 404, { ok: false, message: 'Không tìm thấy tổ nhóm.' });
    }

    if (req.method === 'POST' && pathname === '/api/admin/groups') {
        const body = await readBody(req);
        const title = String(body.title || '').trim();
        const departmentId = Number(body.id_department);

        if (!title || title.length > 255 || !Number.isInteger(departmentId) || departmentId <= 0) {
            return sendJson(res, 400, {
                ok: false,
                message: 'Vui lòng nhập tên tổ nhóm và chọn phòng ban.'
            });
        }

        if (!await model.departmentExists(departmentId)) {
            return sendJson(res, 400, { ok: false, message: 'Phòng ban không hợp lệ.' });
        }

        const result = await model.create({ title, departmentId });
        return sendJson(res, 201, { ok: true, id: result.insertId });
    }

    if (req.method === 'PUT' && groupIdMatch) {
        const groupId = Number(groupIdMatch[1]);
        const body = await readBody(req);
        const title = String(body.title || '').trim();
        const departmentId = Number(body.id_department);

        if (!title || title.length > 255 || !Number.isInteger(departmentId) || departmentId <= 0) {
            return sendJson(res, 400, {
                ok: false,
                message: 'Vui lòng nhập tên tổ nhóm và chọn phòng ban.'
            });
        }

        if (!await model.find(groupId)) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tổ nhóm.' });
        }

        if (!await model.departmentExists(departmentId)) {
            return sendJson(res, 400, { ok: false, message: 'Phòng ban không hợp lệ.' });
        }

        await model.update({ id: groupId, title, departmentId });
        return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'DELETE' && groupIdMatch) {
        const groupId = Number(groupIdMatch[1]);

        if (!await model.find(groupId)) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tổ nhóm.' });
        }

        const employeeCount = await model.countEmployees(groupId);
        if (employeeCount > 0) {
            return sendJson(res, 409, {
                ok: false,
                message: `Không thể xóa vì tổ nhóm đang có ${employeeCount} nhân viên.`
            });
        }

        const result = await model.delete(groupId);
        return result.affectedRows
            ? sendJson(res, 200, { ok: true })
            : sendJson(res, 404, { ok: false, message: 'Không tìm thấy tổ nhóm.' });
    }

    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác tổ nhóm.' });
}

module.exports = { handleGroupManagement };
