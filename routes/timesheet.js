'use strict';

async function handleTimesheet({ model, readSession, sendJson, url, req, res }) {
  const user = readSession(req);
  if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });

  if (req.method === 'GET' && url.pathname === '/api/timesheet') {
    const now = new Date();
    const month = Number(url.searchParams.get('month')) || now.getMonth() + 1;
    const year = Number(url.searchParams.get('year')) || now.getFullYear();
    if (!Number.isInteger(month) || month < 1 || month > 12
        || !Number.isInteger(year) || year < 2025 || year > now.getFullYear() + 1) {
      return sendJson(res, 400, { ok: false, message: 'Tháng hoặc năm không hợp lệ.' });
    }
    const data = await model.getMonthData(Number(user.id), year, month);
    return sendJson(res, 200, { ok: true, month, year, ...data });
  }

  const detailMatch = url.pathname.match(/^\/api\/timesheet\/(\d+)$/);
  if (req.method === 'GET' && detailMatch) {
    const detail = await model.getDayDetail(Number(user.id), Number(detailMatch[1]));
    if (!detail) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy dữ liệu chấm công.' });
    return sendJson(res, 200, { ok: true, ...detail });
  }

  return sendJson(res, 404, { ok: false, message: 'Không tìm thấy API bảng công.' });
}

module.exports = { handleTimesheet };
