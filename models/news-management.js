'use strict';
module.exports = pool => ({
    async list(keyword) { const [rows] = await pool.execute('SELECT id, title, description, thumbnail, news_type FROM hrm_news WHERE title LIKE ? OR description LIKE ? ORDER BY id DESC LIMIT 50', ['%' + keyword + '%', '%' + keyword + '%']); return rows; },
    async find(id) { const [rows] = await pool.execute('SELECT * FROM hrm_news WHERE id = ?', [id]); return rows[0] || null; },
    async create(item, userId) { const [result] = await pool.execute('INSERT INTO hrm_news (title, description, thumbnail, banner, content, news_type, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)', [item.title, item.description, item.thumbnail, item.banner, item.content, item.newsType, userId]); return result.insertId; },
    async update(id, item) { await pool.execute('UPDATE hrm_news SET title = ?, description = ?, thumbnail = ?, banner = ?, content = ?, news_type = ? WHERE id = ?', [item.title, item.description, item.thumbnail, item.banner, item.content, item.newsType, id]); },
    async delete(id) { await pool.execute('DELETE FROM hrm_news WHERE id = ?', [id]); }
});
