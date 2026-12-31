'use strict';

module.exports = pool => ({
    async list({ keyword, date, start, length, sort, direction }) {
        const conditions = [];
        const values = [];
        if (keyword) {
            conditions.push('(n.title LIKE ? OR n.description LIKE ?)');
            values.push('%' + keyword + '%', '%' + keyword + '%');
        }
        if (date) {
            conditions.push('n.created_at >= ? AND n.created_at < DATE_ADD(?, INTERVAL 1 DAY)');
            values.push(date, date);
        }
        const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';
        const [[total]] = await pool.execute('SELECT COUNT(*) AS count FROM hrm_news');
        const [[filtered]] = await pool.execute('SELECT COUNT(*) AS count FROM hrm_news n' + where, values);
        const columns = { 1: 'n.title', 2: 'n.news_type', 3: 'u.full_name', 4: 'n.created_at' };
        const column = columns[sort] || 'n.created_at';
        const order = direction === 'asc' ? 'ASC' : 'DESC';
        const [records] = await pool.execute(
            `SELECT n.id, n.title, n.description, n.thumbnail, n.news_type,
                    COALESCE(NULLIF(u.full_name, ''), NULLIF(u.username, ''), '') AS author,
                    DATE_FORMAT(n.created_at, '%Y-%m-%d %H:%i:%s') AS created_at
             FROM hrm_news n LEFT JOIN hrm_users u ON u.id = n.created_by${where}
             ORDER BY ${column} ${order}, n.id DESC LIMIT ? OFFSET ?`,
            [...values, length, start]
        );
        return { records, total: Number(total.count), filtered: Number(filtered.count) };
    },
    async featured() {
        const [rows] = await pool.execute(
            `SELECT id, title, description, thumbnail, banner,
                    DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
             FROM hrm_news WHERE news_type = 'main' ORDER BY created_at DESC, id DESC LIMIT 1`
        );
        return rows[0] || null;
    },
    async latest(limit, offset, excludedId) {
        const [rows] = await pool.execute(
            `SELECT id, title, description, thumbnail,
                    DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
             FROM hrm_news WHERE id <> ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
            [excludedId, limit, offset]
        );
        return rows;
    },
    async count() {
        const [[row]] = await pool.execute('SELECT COUNT(*) AS total FROM hrm_news');
        return Number(row.total);
    },
    async findForReader(id) {
        const [rows] = await pool.execute(
            `SELECT id, title, description, thumbnail, content,
                    DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
             FROM hrm_news WHERE id = ? LIMIT 1`,
            [id]
        );
        return rows[0] || null;
    },
    async find(id) { const [rows] = await pool.execute('SELECT * FROM hrm_news WHERE id = ?', [id]); return rows[0] || null; },
    async create(item, userId) { const [result] = await pool.execute('INSERT INTO hrm_news (title, description, thumbnail, banner, content, news_type, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)', [item.title, item.description, item.thumbnail, item.banner, item.content, item.newsType, userId]); return result.insertId; },
    async update(id, item) { await pool.execute('UPDATE hrm_news SET title = ?, description = ?, thumbnail = ?, banner = ?, content = ?, news_type = ? WHERE id = ?', [item.title, item.description, item.thumbnail, item.banner, item.content, item.newsType, id]); },
    async delete(id) { await pool.execute('DELETE FROM hrm_news WHERE id = ?', [id]); }
});
