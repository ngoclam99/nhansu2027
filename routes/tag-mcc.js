'use strict';

function normalize(body, id = 0) {
    const date = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? String(value) : null;
    const ids = value => [...new Set((Array.isArray(value) ? value : []).map(Number)
        .filter(item => Number.isInteger(item) && item > 0))];
    return {
        id,
        departmentId: Number(body.department_id) || 0,
        tagCheckin: Number(body.tag_checkin) || 0,
        tagCheckout: Number(body.tag_checkout) || 0,
        scope: body.apply_scope === 'employees' ? 'individual' : String(body.apply_scope || ''),
        groupIds: ids(body.group_ids),
        userIds: ids(body.user_ids),
        startDate: date(body.start_date),
        endDate: body.end_date ? date(body.end_date) : null
    };
}

function validate(config, editing = false) {
    if (!config.departmentId || !config.tagCheckin || !config.tagCheckout || !config.startDate) return 'Vui lòng chọn đầy đủ phòng ban, tag check-in, tag check-out và ngày bắt đầu.';
    if (!['department', 'groups', 'individual'].includes(config.scope)) return 'Phạm vi áp dụng không hợp lệ.';
    if (config.tagCheckin === config.tagCheckout) return 'Tag check-in và tag check-out cần khác nhau.';
    if (config.endDate && config.endDate < config.startDate) return 'Ngày kết thúc không được trước ngày bắt đầu.';
    if (config.scope === 'groups' && (!config.groupIds.length || (editing && config.groupIds.length > 1))) return editing ? 'Khi sửa, vui lòng chọn một tổ/nhóm.' : 'Vui lòng chọn ít nhất một tổ/nhóm.';
    if (config.scope === 'individual' && !config.userIds.length) return 'Vui lòng chọn ít nhất một nhân viên.';
    return '';
}

async function handleTagMcc({ model, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý booking caddy.' });
    const pathname = url.pathname;
    const match = pathname.match(/^\/api\/admin\/tag-mcc\/(\d+)$/);
    if (req.method === 'GET' && pathname === '/api/admin/tag-mcc/options') {
        const options = await model.options(Number(url.searchParams.get('department_id')) || 0);
        return sendJson(res, 200, { ok: true, ...options });
    }
    if (req.method === 'GET' && pathname === '/api/admin/tag-mcc') {
        return sendJson(res, 200, { ok: true, configurations: await model.list() });
    }
    if (req.method === 'GET' && match) {
        const configuration = await model.find(Number(match[1]));
        return configuration
            ? sendJson(res, 200, { ok: true, configuration })
            : sendJson(res, 404, { ok: false, message: 'Không tìm thấy cấu hình.' });
    }
    if (req.method === 'POST' && pathname === '/api/admin/tag-mcc') {
        const config = normalize(await readBody(req));
        const error = validate(config);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (!await model.validateReferences(config)) return sendJson(res, 400, { ok: false, message: 'Phòng ban, tag hoặc đối tượng áp dụng không hợp lệ.' });
        await model.create(config);
        return sendJson(res, 201, { ok: true, message: 'Đã lưu cấu hình tag.' });
    }
    if (req.method === 'PUT' && match) {
        const id = Number(match[1]);
        if (!await model.find(id)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy cấu hình.' });
        const config = normalize(await readBody(req), id);
        const error = validate(config, true);
        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (!await model.validateReferences(config)) return sendJson(res, 400, { ok: false, message: 'Phòng ban, tag hoặc đối tượng áp dụng không hợp lệ.' });
        await model.update(config);
        return sendJson(res, 200, { ok: true, message: 'Đã cập nhật cấu hình tag.' });
    }
    if (req.method === 'DELETE' && match) {
        if (!await model.find(Number(match[1]))) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy cấu hình.' });
        await model.delete(Number(match[1]));
        return sendJson(res, 200, { ok: true, message: 'Đã xóa cấu hình tag.' });
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác quản lý booking caddy.' });
}

module.exports = { handleTagMcc };
