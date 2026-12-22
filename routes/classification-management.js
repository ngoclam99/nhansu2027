'use strict';

function normalizeInput(body, id = 0) {
    return {
        id,
        title: String(body.title || '').trim(),
        note: String(body.note || '').trim(),
        symbol: String(body.symbol || '').trim(),
        idDepartment: Number(body.department_id) || 0
    };
}

function validateInput(classification) {
    if (!['Checkin', 'Checkout'].includes(classification.title)) {
        return 'Vui lòng chọn tiêu đề Checkin hoặc Checkout.';
    }
    if (!classification.symbol || classification.symbol.length > 30) {
        return 'Vui lòng nhập ký hiệu không quá 30 ký tự.';
    }
    if (classification.note.length > 50) {
        return 'Ghi chú không được vượt quá 50 ký tự.';
    }
    if (!Number.isInteger(classification.idDepartment) || classification.idDepartment < 1) {
        return 'Vui lòng chọn phòng ban.';
    }

    return '';
}

async function handleClassificationManagement({ model, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);

    if (!user) {
        return sendJson(res, 401, { ok: false });
    }
    if (user.role !== 'admin') {
        return sendJson(res, 403, {
            ok: false,
            message: 'Bạn không có quyền quản lý phân loại chấm công.'
        });
    }

    const pathname = url.pathname;
    const classificationIdMatch = pathname.match(/^\/api\/admin\/classifications\/(\d+)$/);

    if (req.method === 'GET' && pathname === '/api/admin/classifications') {
        const [classifications, departments] = await Promise.all([
            model.list(),
            model.listDepartments()
        ]);
        return sendJson(res, 200, { ok: true, classifications, departments });
    }

    if (req.method === 'POST' && pathname === '/api/admin/classifications') {
        const classification = normalizeInput(await readBody(req));
        const error = validateInput(classification);

        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (!await model.departmentExists(classification.idDepartment)) {
            return sendJson(res, 400, { ok: false, message: 'Phòng ban không tồn tại.' });
        }
        if (await model.duplicateExists(classification)) {
            return sendJson(res, 409, {
                ok: false,
                message: 'Tiêu đề và ký hiệu này đã tồn tại trong phòng ban.'
            });
        }

        const result = await model.create(classification);
        return sendJson(res, 201, { ok: true, id: result.insertId });
    }

    if (req.method === 'PUT' && classificationIdMatch) {
        const classificationId = Number(classificationIdMatch[1]);
        const classification = normalizeInput(await readBody(req), classificationId);
        const error = validateInput(classification);

        if (error) return sendJson(res, 400, { ok: false, message: error });
        if (!await model.find(classificationId)) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phân loại.' });
        }
        if (!await model.departmentExists(classification.idDepartment)) {
            return sendJson(res, 400, { ok: false, message: 'Phòng ban không tồn tại.' });
        }
        if (await model.duplicateExists(classification)) {
            return sendJson(res, 409, {
                ok: false,
                message: 'Tiêu đề và ký hiệu này đã tồn tại trong phòng ban.'
            });
        }

        await model.update(classification);
        return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'DELETE' && classificationIdMatch) {
        const classificationId = Number(classificationIdMatch[1]);
        const classification = await model.find(classificationId);

        if (!classification) {
            return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phân loại.' });
        }

        const usageCount = await model.countUsage(classificationId);
        if (usageCount > 0) {
            return sendJson(res, 409, {
                ok: false,
                message: `Không thể xóa vì phân loại đang được sử dụng tại ${usageCount} bản ghi.`
            });
        }

        await model.delete(classificationId);
        return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác phân loại.' });
}

module.exports = { handleClassificationManagement };
