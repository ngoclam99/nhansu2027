'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const imageDirectory = path.join(__dirname, '..', 'storage', 'news');
const attachmentDirectory = path.join(imageDirectory, 'attachments');
const maxAttachmentBytes = 50 * 1024 * 1024;
function readImage(value, required, maxBytes = 2097152) {
    if (!value && !required) return '';
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(value || ''));
    if (!match) throw new Error('Ảnh phải là JPEG, PNG hoặc WebP.');
    const bytes = Buffer.from(match[2], 'base64');
    const valid = match[1] === 'jpeg' ? bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : match[1] === 'png' ? bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) : bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
    if (!valid || bytes.length > maxBytes) throw new Error('Ảnh không hợp lệ hoặc vượt quá ' + (maxBytes / 1048576) + ' MB.');
    return value;
}
async function saveImage(value, required, previous, maxBytes = 2097152) {
    if (value === null && previous) return previous;
    const data = readImage(value, required, maxBytes);
    if (!data) return '';
    const match = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(data);
    await fs.mkdir(imageDirectory, { recursive: true });
    const filename = crypto.randomBytes(16).toString('hex') + '.' + match[1];
    await fs.writeFile(path.join(imageDirectory, filename), Buffer.from(match[2], 'base64'), { flag: 'wx' });
    return '/api/news/images/' + filename;
}
function readAttachment(body) {
    const name = path.basename(String(body.name || '').replace(/\\/g, '/')).replace(/[\x00-\x1f\x7f]/g, '').slice(0, 180);
    const ext = path.extname(name).toLowerCase();
    const match = /^data:[^;,]*;base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(body.data || ''));
    if (!match || !['.pdf','.docx','.xlsx'].includes(ext)) throw new Error('Tệp phải là PDF, DOCX hoặc XLSX.');
    const bytes = Buffer.from(match[1], 'base64');
    const valid = ext === '.pdf' ? bytes.subarray(0, 1024).indexOf('%PDF-') !== -1 : bytes.length >= 4 && bytes.readUInt32LE(0) === 0x04034b50;
    if (!valid || bytes.length > maxAttachmentBytes) throw new Error('Tệp không hợp lệ hoặc vượt quá 50 MB.');
    return { name, bytes, mime: ext === '.pdf' ? 'application/pdf' : 'application/octet-stream' };
}
async function saveAttachmentStream(req) {
    let name;
    try { name = decodeURIComponent(String(req.headers['x-news-filename'] || '')); } catch { throw new Error('Tên tệp không hợp lệ.'); }
    name = path.basename(name.replace(/\\/g, '/')).replace(/[\x00-\x1f\x7f]/g, '').slice(0, 180);
    const ext = path.extname(name).toLowerCase();
    if (!['.pdf', '.docx', '.xlsx'].includes(ext)) throw new Error('Tệp phải là PDF, DOCX hoặc XLSX.');
    const length = Number(req.headers['content-length']);
    if (Number.isFinite(length) && length > maxAttachmentBytes) throw new Error('Tệp không được vượt quá 50 MB.');
    await fs.mkdir(attachmentDirectory, { recursive: true });
    const storageName = crypto.randomBytes(16).toString('hex');
    const filePath = path.join(attachmentDirectory, storageName);
    const handle = await fs.open(filePath, 'wx');
    let size = 0, prefix = Buffer.alloc(0), complete = false;
    try {
        for await (const chunk of req) {
            size += chunk.length;
            if (size > maxAttachmentBytes) throw new Error('Tệp không được vượt quá 50 MB.');
            if (prefix.length < 1024) prefix = Buffer.concat([prefix, chunk.subarray(0, 1024 - prefix.length)]);
            await handle.writeFile(chunk);
        }
        const valid = ext === '.pdf' ? prefix.indexOf('%PDF-') !== -1 : prefix.length >= 4 && prefix.readUInt32LE(0) === 0x04034b50;
        if (!valid || !size) throw new Error('Không nhận diện được nội dung tệp. Vui lòng kiểm tra đúng định dạng PDF, DOCX hoặc XLSX.');
        complete = true;
        return { name, size, storageName, mime: ext === '.pdf' ? 'application/pdf' : 'application/octet-stream' };
    } finally {
        await handle.close();
        if (!complete) await fs.unlink(filePath).catch(() => {});
    }
}
async function saveLegacyAttachment(req, readBody) {
    const file = readAttachment(await readBody(req, 70_000_000));
    await fs.mkdir(attachmentDirectory, { recursive: true });
    const storageName = crypto.randomBytes(16).toString('hex');
    await fs.writeFile(path.join(attachmentDirectory, storageName), file.bytes, { flag: 'wx' });
    return { name: file.name, mime: file.mime, size: file.bytes.length, storageName };
}
async function handleNewsManagement({ model, notifications, readSession, queryUser, sendJson, readBody, url, req, res }) {
    const session = readSession(req);
    if (!session) return sendJson(res, 401, { ok: false, message: 'Vui lòng đăng nhập.' });
    const user = await queryUser(session.username);
    if (!user || Number(user.id) !== Number(session.id)) return sendJson(res, 401, { ok: false, message: 'Phiên đăng nhập không còn hợp lệ.' });
    const canManage = user.role === 'admin';
    if (req.method === 'GET' && url.pathname === '/api/admin/news-management/permissions') {
        return sendJson(res, 200, { ok: true, permissions: { create: canManage, edit: canManage, delete: canManage } });
    }
    if (!canManage) return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý tin tức.' });
    const match = url.pathname.match(/^\/api\/admin\/news-management\/(\d+)$/);
    const collection = url.pathname === '/api/admin/news-management';
    const attachmentMatch = url.pathname.match(/^\/api\/admin\/news-management\/(\d+)\/attachment$/);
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
        if (record) record.attachment = await model.attachmentInfo(record.id);
        return record ? sendJson(res, 200, { ok: true, record }) : sendJson(res, 404, { ok: false, message: 'Không tìm thấy bài viết.' });
    }
    if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
        const origin = req.headers.origin;
        if (!origin || new URL(origin).host !== req.headers.host || !(String(req.headers['content-type'] || '').startsWith('application/json') || (attachmentMatch && req.method === 'POST' && String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() === 'application/octet-stream'))) return sendJson(res, 403, { ok: false, message: 'Yêu cầu không hợp lệ.' });
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/news-management/content-image') {
        try {
            const body = await readBody(req, 7500000);
            const imageUrl = await saveImage(body.data, true, null, 5 * 1024 * 1024);
            return sendJson(res, 201, { ok: true, url: imageUrl });
        } catch (error) { return sendJson(res, 400, { ok: false, message: error.message || 'Không thể tải ảnh.' }); }
    }
    if (attachmentMatch && ['POST','DELETE'].includes(req.method)) {
        const id = Number(attachmentMatch[1]);
        if (!await model.find(id)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy bài viết.' });
        if (req.method === 'DELETE') { await model.removeAttachment(id); await model.markUpdated(id, Number(user.id)); return sendJson(res, 200, { ok: true }); }
        let file;
        try {
            file = String(req.headers['content-type'] || '').startsWith('application/json')
                ? await saveLegacyAttachment(req, readBody) : await saveAttachmentStream(req);
        } catch (error) { return sendJson(res, 400, { ok: false, message: error.message || 'Không thể tải tệp.' }); }
        try { await model.putAttachment(id, file); }
        catch (error) { await fs.unlink(path.join(attachmentDirectory, file.storageName)).catch(() => {}); throw error; }
        await model.markUpdated(id, Number(user.id));
        return sendJson(res, 200, { ok: true, attachment: { filename: file.name, mime: file.mime, size: file.size } });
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
        try { item.thumbnail = await saveImage(body.thumbnail, true, previous?.thumbnail); item.banner = await saveImage(body.banner, false, previous?.banner); } catch (error) { return sendJson(res, 400, { ok: false, message: error.message }); }
        if (id) await model.update(id, item, Number(user.id)); else { item.id = await model.create(item, Number(user.id)); notifications.notify(); }
        return sendJson(res, id ? 200 : 201, { ok: true, id: id || item.id });
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác.' });
}
module.exports = { handleNewsManagement };
