'use strict';

function createAlias(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

async function handleDepartmentManagement({ model, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);

    if (!user) {
        return sendJson(res, 401, { ok: false });
    }

    if (user.role !== 'admin') {
        return sendJson(res, 403, {
            ok: false,
            message: 'Bạn không có quyền quản lý phòng ban.'
        });
    }

    const pathname = url.pathname;
    const departmentIdMatch = pathname.match(/^\/api\/admin\/departments\/(\d+)$/);
    const departmentAdminsMatch = pathname.match(/^\/api\/admin\/departments\/(\d+)\/admins$/);
    const departmentGroupsMatch = pathname.match(/^\/api\/admin\/departments\/(\d+)\/groups$/);
    const departmentClassificationsMatch = pathname.match(/^\/api\/admin\/departments\/(\d+)\/classifications$/);

    if (req.method === 'GET' && pathname === '/api/admin/departments') {
        return sendJson(res, 200, { ok: true, departments: await model.list() });
    }

    if (req.method === 'GET' && departmentAdminsMatch) {
        const departmentId = Number(departmentAdminsMatch[1]);
        const department = await model.find(departmentId);

        if (!department) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phòng ban.' });
        }

        const [accounts, departments] = await Promise.all([
            model.listDepartmentAccounts(departmentId),
            model.list()
        ]);
        const current = departments.find(item => Number(item.id) === departmentId);
        return sendJson(res, 200, {
            ok: true,
            accounts,
            selected_ids: current?.admin_ids || []
        });
    }

    if (req.method === 'GET' && departmentGroupsMatch) {
        const departmentId = Number(departmentGroupsMatch[1]);
        const department = await model.find(departmentId);

        if (!department) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phòng ban.' });
        }

        return sendJson(res, 200, {
            ok: true,
            department,
            groups: await model.listDepartmentGroups(departmentId)
        });
    }

    if (req.method === 'GET' && departmentClassificationsMatch) {
        const departmentId = Number(departmentClassificationsMatch[1]);
        const department = await model.find(departmentId);

        if (!department) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phòng ban.' });
        }

        return sendJson(res, 200, {
            ok: true,
            department,
            classifications: await model.listDepartmentClassifications(departmentId)
        });
    }

    if (req.method === 'POST' && pathname === '/api/admin/departments') {
        const body = await readBody(req);
        const title = String(body.title || '').trim();

        if (!title || title.length > 255) {
            return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập tên phòng ban.' });
        }

        const result = await model.create({
            title,
            alias: createAlias(title),
            addtime: Math.floor(Date.now() / 1000)
        });
        return sendJson(res, 201, { ok: true, id: result.insertId });
    }

    if (req.method === 'PUT' && pathname === '/api/admin/departments/order') {
        const body = await readBody(req);
        const ids = Array.isArray(body.ids)
            ? [...new Set(body.ids.map(Number).filter(id => Number.isInteger(id) && id > 0))]
            : [];
        const departments = await model.list();
        const currentIds = departments.map(item => Number(item.id));

        if (ids.length !== currentIds.length || currentIds.some(id => !ids.includes(id))) {
            return sendJson(res, 400, { ok: false, message: 'Thứ tự phòng ban không hợp lệ.' });
        }

        await model.reorder(ids);
        return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'PUT' && departmentAdminsMatch) {
        const departmentId = Number(departmentAdminsMatch[1]);
        const body = await readBody(req);
        const adminIds = Array.isArray(body.admin_ids)
            ? [...new Set(body.admin_ids.map(Number).filter(id => Number.isInteger(id) && id > 0))]
            : [];

        if (!await model.find(departmentId)) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phòng ban.' });
        }

        const validAdminIds = await model.validDepartmentAccountIds(departmentId, adminIds);
        if (validAdminIds.length !== adminIds.length) {
            return sendJson(res, 400, { ok: false, message: 'Danh sách admin không hợp lệ.' });
        }

        await model.updateAdmins(departmentId, validAdminIds);
        return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'PUT' && departmentIdMatch) {
        const departmentId = Number(departmentIdMatch[1]);
        const body = await readBody(req);
        const title = String(body.title || '').trim();

        if (!title || title.length > 255) {
            return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập tên phòng ban.' });
        }

        if (!await model.find(departmentId)) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phòng ban.' });
        }

        await model.update({ id: departmentId, title, alias: createAlias(title) });
        return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'DELETE' && departmentIdMatch) {
        const departmentId = Number(departmentIdMatch[1]);

        if (!await model.find(departmentId)) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phòng ban.' });
        }

        const groupCount = await model.countGroups(departmentId);
        if (groupCount > 0) {
            return sendJson(res, 409, {
                ok: false,
                message: `Vui lòng xóa ${groupCount} tổ nhóm trong phòng ban này trước khi xóa.`
            });
        }

        const result = await model.delete(departmentId);
        return result.affectedRows
            ? sendJson(res, 200, { ok: true })
            : sendJson(res, 404, { ok: false, message: 'Không tìm thấy phòng ban.' });
    }

    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác phòng ban.' });
}

module.exports = { handleDepartmentManagement };
