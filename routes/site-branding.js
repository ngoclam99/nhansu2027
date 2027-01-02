'use strict';

async function handleSiteBranding({ model, readSession, readBody, sendJson, req, res, url }) {
  if (req.method === 'GET' && url.pathname === '/api/site-branding/logo') {
    const logo = await model.getLogo();
    if (!logo?.logo || !['image/png', 'image/jpeg', 'image/webp'].includes(logo.logo_mime)) return sendJson(res, 404, { ok: false });
    res.writeHead(200, { 'Content-Type': logo.logo_mime, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.end(logo.logo);
  }
  if (req.method === 'GET' && url.pathname === '/api/site-branding') {
    const branding = await model.get();
    return sendJson(res, 200, { ok: true, name: branding?.site_name || 'HRM', logo: branding?.logo_mime ? '/api/site-branding/logo?v=' + new Date(branding.updated_at).getTime() : '' });
  }
  if (req.method === 'PUT' && url.pathname === '/api/admin/site-branding') {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập đã hết hạn.' });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền thay đổi cấu hình.' });
    let origin;
    try { origin = new URL(req.headers.origin); } catch { return sendJson(res, 403, { ok: false, message: 'Yêu cầu không hợp lệ.' }); }
    if (origin.host !== req.headers.host || !String(req.headers['content-type'] || '').startsWith('application/json')) return sendJson(res, 403, { ok: false, message: 'Yêu cầu không hợp lệ.' });
    const body = await readBody(req, 2900000);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 100) return sendJson(res, 400, { ok: false, message: 'Tên website cần từ 1 đến 100 ký tự.' });
    let image = null;
    if (body.logo) {
      const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(body.logo));
      if (!match) return sendJson(res, 400, { ok: false, message: 'Chọn logo JPG, PNG hoặc WebP.' });
      const bytes = Buffer.from(match[2], 'base64');
      const valid = match[1] === 'png' ? bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) : match[1] === 'jpeg' ? bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
      if (!valid || bytes.length > 2 * 1024 * 1024) return sendJson(res, 400, { ok: false, message: 'Logo không hợp lệ hoặc vượt quá 2 MB.' });
      image = { bytes, mime: 'image/' + match[1] };
    }
    await model.save(name, image);
    return sendJson(res, 200, { ok: true });
  }
  return sendJson(res, 405, { ok: false });
}

module.exports = { handleSiteBranding };
