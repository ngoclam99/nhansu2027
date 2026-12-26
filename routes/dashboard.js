'use strict';

async function handleDashboard({ model, readSession, sendJson, req, res }) {
  const user = readSession(req);
  if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });
  if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Chỉ quản trị viên được xem dashboard.' });
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
  return sendJson(res, 200, { ok: true, ...(await model.getData()) });
}

module.exports = { handleDashboard };
