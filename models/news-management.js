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
        const columns = { 1: 'n.title', 2: 'n.news_type', 3: 'u.full_name', 4: 'editor.full_name', 5: 'n.created_at' };
        const column = columns[sort] || 'n.created_at';
        const order = direction === 'asc' ? 'ASC' : 'DESC';
        const [records] = await pool.execute(
            `SELECT n.id, n.title, n.description, n.thumbnail, n.news_type,
                    COALESCE(NULLIF(u.full_name, ''), NULLIF(u.username, ''), '') AS author,
                    COALESCE(NULLIF(editor.full_name, ''), NULLIF(editor.username, ''), '') AS editor,
                    n.created_by, n.updated_by,
                    DATE_FORMAT(n.created_at, '%Y-%m-%d %H:%i:%s') AS created_at
             FROM hrm_news n LEFT JOIN hrm_users u ON u.id = n.created_by
             LEFT JOIN hrm_users editor ON editor.id = n.updated_by${where}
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
                    (SELECT filename FROM hrm_news_attachments WHERE news_id = hrm_news.id) AS attachment_name,
                    DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
             FROM hrm_news WHERE id = ? LIMIT 1`,
            [id]
        );
        return rows[0] || null;
    },
    async attachmentInfo(id) { const [rows] = await pool.execute('SELECT filename,mime,size FROM hrm_news_attachments WHERE news_id=?', [id]); return rows[0] || null; },
    async attachment(id) { const [rows] = await pool.execute('SELECT filename,mime,bytes,size,storage_name FROM hrm_news_attachments WHERE news_id=?', [id]); return rows[0] || null; },
    async putAttachment(id, file) { await pool.execute('INSERT INTO hrm_news_attachments (news_id,filename,mime,bytes,size,storage_name) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE filename=VALUES(filename),mime=VALUES(mime),bytes=VALUES(bytes),size=VALUES(size),storage_name=VALUES(storage_name)', [id,file.name,file.mime,Buffer.alloc(0),file.size,file.storageName]); },
    async removeAttachment(id) { await pool.execute('DELETE FROM hrm_news_attachments WHERE news_id=?', [id]); },
    async find(id) { const [rows] = await pool.execute('SELECT * FROM hrm_news WHERE id = ?', [id]); return rows[0] || null; },
    async create(item, userId) {
        const c=await pool.getConnection();
        try {
            await c.beginTransaction();
            const [result]=await c.execute('INSERT INTO hrm_news (title, description, thumbnail, banner, content, news_type, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)', [item.title, item.description, item.thumbnail, item.banner, item.content, item.newsType, userId]);
            await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'news',LEFT(CONCAT('Tin tức mới: ',?),255),? FROM hrm_users WHERE is_active=1 AND id<>?",[userId,item.title,'/news/'+result.insertId,userId]);
            await c.commit();return result.insertId;
        } catch(error) { await c.rollback();throw error; } finally { c.release(); }
    },
    async update(id, item, userId) { await pool.execute('UPDATE hrm_news SET title = ?, description = ?, thumbnail = ?, banner = ?, content = ?, news_type = ?, updated_by = ? WHERE id = ?', [item.title, item.description, item.thumbnail, item.banner, item.content, item.newsType, userId, id]); },
    async markUpdated(id, userId) { await pool.execute('UPDATE hrm_news SET updated_by = ? WHERE id = ?', [userId, id]); },
    async delete(id) { await pool.execute('DELETE FROM hrm_news WHERE id = ?', [id]); }
});
