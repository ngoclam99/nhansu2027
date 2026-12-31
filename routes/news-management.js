'use strict';
function readImage(value, required) {
    if (!value && !required) return '';
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(value || ''));
    if (!match) throw new Error('Ảnh phải là JPEG, PNG hoặc WebP.');
    const bytes = Buffer.from(match[2], 'base64');
    const valid = match[1] === 'jpeg' ? bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : match[1] === 'png' ? bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) : bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
    if (!valid || bytes.length > 2097152) throw new Error('Ảnh không hợp lệ hoặc vượt quá 2 MB.');
    return value;
}
async function handleNewsManagement({ model, readSession, sendJson, readBody, url, req, res }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false, message: 'Vui lòng đăng nhập.' });
    if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý tin tức.' });
    const match = url.pathname.match(/^\/api\/admin\/news-management\/(\d+)$/);
    const collection = url.pathname === '/api/admin/news-management';
    if (req.method === 'GET' && collection) {
        const keyword = String(url.searchParams.get('keyword') || '').trim().slice(0, 200);
        const date = String(url.searchParams.get('date') || '');
        if (date) {
            const parsed = new Date(date + 'T00:00:00Z');
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return sendJson(res, 400, { ok: false, message: 'Ngày đăng không hợp lệ.' });
        }
        const start = Math.min(Math.max(parseInt(url.searchParams.get('start'), 10) || 0, 0), 100000000);
        const length = Math.min(Math.max(parseInt(url.searchParams.get('length'), 10) || 10, 1), 100);
        const sort = Number(url.searchParams.get('sort'));
        const direction = url.searchParams.get('direction') === 'asc' ? 'asc' : 'desc';
        return sendJson(res, 200, { ok: true, ...await model.list({ keyword, date, start, length, sort, direction }) });
    }
    if (req.method === 'GET' && match) {
        const record = await model.find(Number(match[1]));
        return record ? sendJson(res, 200, { ok: true, record }) : sendJson(res, 404, { ok: false, message: 'Không tìm thấy bài viết.' });
    }
    if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
        const origin = req.headers.origin;
        if (!origin || new URL(origin).host !== req.headers.host || !String(req.headers['content-type'] || '').startsWith('application/json')) return sendJson(res, 403, { ok: false, message: 'Yêu cầu không hợp lệ.' });
    }
    if (req.method === 'DELETE' && match) {
        if (!await model.find(Number(match[1]))) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy bài viết.' });
        await model.delete(Number(match[1])); return sendJson(res, 200, { ok: true });
    }
    if ((req.method === 'POST' && collection) || (req.method === 'PUT' && match)) {
        let body;
        try { body = await readBody(req, 6500000); } catch { return sendJson(res, 400, { ok: false, message: 'Dữ liệu không hợp lệ hoặc quá lớn.' }); }
        const id = match ? Number(match[1]) : 0, previous = id ? await model.find(id) : null;
        if (id && !previous) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy bài viết.' });
        const item = { title: String(body.title || '').trim(), description: String(body.description || '').trim(), content: String(body.content || '').trim(), newsType: String(body.news_type || '') };
        if (!item.title || item.title.length > 255 || !item.description || item.description.length > 2000 || !item.content || item.content.length > 500000 || !['main', 'list'].includes(item.newsType)) return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập đầy đủ thông tin hợp lệ.' });
        try { item.thumbnail = readImage(body.thumbnail === null && previous ? previous.thumbnail : body.thumbnail, true); item.banner = readImage(body.banner === null && previous ? previous.banner : body.banner, false); } catch (error) { return sendJson(res, 400, { ok: false, message: error.message }); }
        if (id) await model.update(id, item); else item.id = await model.create(item, Number(user.id));
        return sendJson(res, id ? 200 : 201, { ok: true, id: id || item.id });
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác.' });
}
module.exports = { handleNewsManagement };
