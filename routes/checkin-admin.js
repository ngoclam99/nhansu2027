/**
 * checkin-admin.js  —  Route handlers cho quản trị chấm công
 * Tất cả route đều yêu cầu phiên admin.
 */
'use strict';

function formatTs(ts) {
  if (!ts) return '';
  const d = new Date(Number(ts) * 1000);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function durationStr(seconds) {
  if (!seconds || seconds <= 0) return '0 phút';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h} giờ ${m} phút`;
  return `${m} phút`;
}

/**
 * Gắn các handler vào server.js.
 * @param {object} opts
 * @param {object} opts.model      — instance của createCheckinAdminModel
 * @param {function} opts.readSession
 * @param {function} opts.sendJson
 * @param {function} opts.readBody
 * @param {URL} opts.url
 * @param {http.IncomingMessage} opts.req
 * @param {http.ServerResponse} opts.res
 */
async function handleCheckinAdmin({ model, readSession, sendJson, readBody, url, req, res }) {
  const user = readSession(req);
  if (!user)             return sendJson(res, 401, { ok: false });
  if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Chỉ quản trị viên mới được phép truy cập.' });

  const pathname = url.pathname;
  const day          = url.searchParams.get('day') || '';
  const from         = url.searchParams.get('from') || day;
  const to           = url.searchParams.get('to') || day;
  const departmentId = Number(url.searchParams.get('department') || 0);
  const groupId      = Number(url.searchParams.get('group')      || 0);

  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
  if ((from || to) && (!validDate(from) || !validDate(to) || from > to)) {
    return sendJson(res, 400, { ok: false, message: 'Khoảng ngày không hợp lệ.' });
  }

  /* GET /api/admin/checkin/stats */
  if (req.method === 'GET' && pathname === '/api/admin/checkin/stats') {
    const stats = await model.getDayStats({ day, from, to, departmentId, groupId });
    return sendJson(res, 200, { ok: true, stats });
  }

  /* GET /api/admin/checkin/list?tab=checkin|checkout|not-checkin|overnight */
  if (req.method === 'GET' && pathname === '/api/admin/checkin/list') {
    const tab = url.searchParams.get('tab') || 'checkin';
    const filters = { day, from, to, departmentId, groupId };
    let rows = [];
    if (tab === 'checkin') {
      rows = (await model.getCheckinList(filters)).map(r => ({
        ...r,
        start_time_fmt: formatTs(r.start_time),
        duration: durationStr(Math.floor(Date.now()/1000) - Number(r.start_time)),
      }));
    } else if (tab === 'checkout') {
      rows = (await model.getCheckoutList(filters)).map(r => ({
        ...r,
        first_checkin_fmt: formatTs(r.first_checkin),
        last_checkout_fmt: formatTs(r.last_checkout),
        total_duration: durationStr(r.total_seconds),
      }));
    } else if (tab === 'not-checkin') {
      rows = await model.getNotCheckinList(filters);
    } else if (tab === 'overnight') {
      rows = (await model.getOvernightList(filters)).map(r => ({
        ...r,
        start_time_fmt: formatTs(r.start_time),
        duration: durationStr(Math.floor(Date.now()/1000) - Number(r.start_time)),
      }));
    }
    return sendJson(res, 200, { ok: true, rows });
  }

  /* GET /api/admin/checkin/lookup — departments + groups */
  if (req.method === 'GET' && pathname === '/api/admin/checkin/lookup') {
    const [departments, groups] = await Promise.all([
      model.listDepartments(),
      model.listGroups(),
    ]);
    return sendJson(res, 200, { ok: true, departments, groups });
  }

  /* GET /api/admin/checkin/history?userid=&day= */
  if (req.method === 'GET' && pathname === '/api/admin/checkin/history') {
    const userId = Number(url.searchParams.get('userid'));
    if (!userId) return sendJson(res, 400, { ok: false, message: 'Thiếu userid.' });
    const records = (await model.getEmployeeHistory(userId, from, to)).map(r => ({
      ...r,
      start_time_fmt:   formatTs(r.start_time),
      end_time_fmt:     r.end_time ? formatTs(r.end_time) : '',
      duration:         r.end_time ? durationStr(r.end_time - r.start_time) : durationStr(Math.floor(Date.now()/1000) - Number(r.start_time)),
    }));
    return sendJson(res, 200, { ok: true, records });
  }

  /* GET /api/admin/checkin/search?keyword=&day= */
  if (req.method === 'GET' && pathname === '/api/admin/checkin/search') {
    const keyword = (url.searchParams.get('keyword') || '').trim();
    if (!keyword) return sendJson(res, 400, { ok: false, message: 'Nhập từ khóa tìm kiếm.' });
    const rows = await model.searchEmployee(keyword, from, to);
    return sendJson(res, 200, { ok: true, rows });
  }

  /* POST /api/admin/checkin/do-checkin */
  if (req.method === 'POST' && pathname === '/api/admin/checkin/do-checkin') {
    const body = await readBody(req);
    const userId = Number(body.userid);
    if (!userId) return sendJson(res, 400, { ok: false, message: 'Thiếu userid.' });
    const result = await model.adminCheckin({ userId, note: String(body.note || '').slice(0, 500) });
    return sendJson(res, 200, { ok: true, record: result });
  }

  /* POST /api/admin/checkin/do-checkout */
  if (req.method === 'POST' && pathname === '/api/admin/checkin/do-checkout') {
    const body = await readBody(req);
    const recordId = Number(body.id);
    if (!recordId) return sendJson(res, 400, { ok: false, message: 'Thiếu id bản ghi.' });
    const result = await model.adminCheckout({ recordId, note: String(body.note || '').slice(0, 500) });
    return sendJson(res, 200, { ok: true, record: result });
  }

  /* POST /api/admin/checkin/update-note */
  if (req.method === 'POST' && pathname === '/api/admin/checkin/update-note') {
    const body = await readBody(req);
    const recordId = Number(body.id);
    if (!recordId) return sendJson(res, 400, { ok: false, message: 'Thiếu id bản ghi.' });
    await model.updateCheckinNote({ recordId, note: String(body.note || '') });
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { ok: false, message: 'Không tìm thấy API checkin-admin.' });
}

module.exports = { handleCheckinAdmin };
