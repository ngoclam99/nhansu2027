'use strict';

async function handleRoles({ model, readSession, readBody, sendJson, req, res, url }) {
  const user = readSession(req);
  if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });
  if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý vai trò.' });
  const match = url.pathname.match(/^\/api\/admin\/roles\/(\d+)$/);
  if (req.method === 'GET' && !match) return sendJson(res, 200, { ok: true, roles: await model.list() });
  if (req.method === 'DELETE' && match) {
    const origin = req.headers.origin;
    if (!origin || new URL(origin).host !== req.headers.host || !String(req.headers['content-type'] || '').startsWith('application/json')) return sendJson(res, 403, { ok: false, message: 'Yêu cầu không hợp lệ.' });
    const id = Number(match[1]);
    if (!Number.isSafeInteger(id) || id < 1) return sendJson(res, 400, { ok: false, message: 'Mã vai trò không hợp lệ.' });
    const result = await model.remove(id);
    if (result === 'not_found') return sendJson(res, 404, { ok: false, message: 'Không tìm thấy vai trò.' });
    if (result === 'protected') return sendJson(res, 403, { ok: false, message: 'Không thể xóa vai trò hệ thống.' });
    if (result === 'in_use') return sendJson(res, 409, { ok: false, message: 'Vai trò đang được tài khoản sử dụng.' });
    return sendJson(res, 200, { ok: true });
  }
  if (req.method === 'POST' && !match) {
    const origin = req.headers.origin;
    if (!origin || new URL(origin).host !== req.headers.host || !String(req.headers['content-type'] || '').startsWith('application/json')) return sendJson(res, 403, { ok: false, message: 'Yêu cầu không hợp lệ.' });
    const body = await readBody(req);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 100) return sendJson(res, 400, { ok: false, message: 'Nhập tên vai trò tối đa 100 ký tự.' });
    const role = await model.create(name);
    return sendJson(res, 201, { ok: true, ...role });
  }
  return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
}

module.exports = { handleRoles };
