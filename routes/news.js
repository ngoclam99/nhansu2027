'use strict';

async function handleNews({ model, readSession, sendJson, req, res, url }) {
    const user = readSession(req);
    if (!user) return sendJson(res, 401, { ok: false, message: 'Vui lòng đăng nhập.' });
    if (!['admin', 'employee'].includes(user.role)) return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền xem tin tức.' });
    if (req.method !== 'GET') return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });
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
