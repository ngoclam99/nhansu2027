'use strict';
const fs = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const path = require('node:path');

async function handleNews({ model, readSession, sendJson, req, res, url }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false, message: 'Vui lòng đăng nhập.' });
    if (!['admin', 'employee'].includes(user.role)) return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền xem tin tức.' });
    if (req.method !== 'GET') return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
    const imageMatch = url.pathname.match(/^\/api\/news\/images\/([a-f0-9]{32}\.(jpeg|png|webp))$/);
    if (imageMatch) {
        try {
            const bytes = await fs.readFile(path.join(__dirname, '..', 'storage', 'news', imageMatch[1]));
            res.writeHead(200, { 'Content-Type': 'image/' + imageMatch[2], 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
            return res.end(bytes);
        } catch (error) { if (error.code === 'ENOENT') return sendJson(res, 404, { ok: false, message: 'Không tìm thấy ảnh.' }); throw error; }
    }
    const attachmentMatch = url.pathname.match(/^\/api\/news\/(\d+)\/attachment$/);
    if (attachmentMatch) {
        const file = await model.attachment(Number(attachmentMatch[1]));
        if (!file) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tệp.' });
        let filePath = null;
        if (file.storage_name) {
            if (!/^[a-f0-9]{32}$/.test(file.storage_name)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tệp.' });
            filePath = path.join(__dirname, '..', 'storage', 'news', 'attachments', file.storage_name);
            try { await fs.access(filePath); } catch (error) { if (error.code === 'ENOENT') return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tệp.' }); throw error; }
        }
        const pdf = file.mime === 'application/pdf';
        res.writeHead(200, {
            'Content-Type': pdf ? 'application/pdf' : 'application/octet-stream',
            'Content-Disposition': (pdf ? 'inline' : 'attachment') + '; filename="attachment' + (pdf ? '.pdf' : '') + '"; filename*=UTF-8\'\'' + encodeURIComponent(file.filename),
            'Cache-Control': 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'SAMEORIGIN',
            'Content-Security-Policy': "default-src 'none'; sandbox"
        });
        if (!filePath) return res.end(file.bytes);
        const stream = createReadStream(filePath);
        stream.on('error', () => res.destroy());
        stream.pipe(res);
        return;
    }
    const match = url.pathname.match(/^\/api\/news\/(\d+)$/);
    if (match) {
        const article = await model.findForReader(Number(match[1]));
        return article ? sendJson(res, 200, { ok: true, article }) : sendJson(res, 404, { ok: false, message: 'Không tìm thấy bài viết.' });
    }
    if (url.pathname !== '/api/news') return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác.' });
    if (url.searchParams.get('view') === 'home') {
        const featured = await model.featured();
        const latest = await model.latest(5, 0, featured?.id || 0);
        return sendJson(res, 200, { ok: true, featured, latest });
    }
    const page = Math.min(Math.max(parseInt(url.searchParams.get('page'), 10) || 1, 1), 1000000);
    const limit = 10;
    const [articles, total] = await Promise.all([model.latest(limit, (page - 1) * limit, 0), model.count()]);
    return sendJson(res, 200, { ok: true, articles, total, page, pages: Math.ceil(total / limit) });
}

module.exports = { handleNews };
