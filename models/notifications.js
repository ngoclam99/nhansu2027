'use strict';
const fs = require('node:fs');
const path = require('node:path');

module.exports = pool => ({
 async ensureSchema() { await pool.query(fs.readFileSync(path.join(__dirname, '../database/notifications.sql'), 'utf8')); },
 async list(userId) {
  const [items] = await pool.execute('SELECT id,kind,title,link,is_read,DATE_FORMAT(created_at,\'%Y-%m-%d %H:%i:%s\') AS created_at FROM hrm_notifications WHERE user_id=? ORDER BY id DESC LIMIT 50', [userId]);
  const [[count]] = await pool.execute('SELECT COUNT(*) AS total FROM hrm_notifications WHERE user_id=? AND is_read=0', [userId]);
  return { items, unread: Number(count.total) };
 },
 async markRead(userId,id) { await pool.execute('UPDATE hrm_notifications SET is_read=1 WHERE user_id=? AND id=?', [userId,id]); },
 async markAllRead(userId) { await pool.execute('UPDATE hrm_notifications SET is_read=1 WHERE user_id=? AND is_read=0', [userId]); },
 async taskRecipients(id) {
  const [rows] = await pool.execute('SELECT DISTINCT u.id FROM hrm_users u WHERE u.is_active=1 AND (EXISTS (SELECT 1 FROM hrm_tasks t WHERE t.id=? AND (t.created_by=u.id OR t.owner_id=u.id)) OR EXISTS (SELECT 1 FROM hrm_task_assignees a WHERE a.task_id=? AND a.user_id=u.id) OR EXISTS (SELECT 1 FROM hrm_task_members m WHERE m.task_id=? AND m.user_id=u.id))', [id,id,id]);
  return rows.map(row=>Number(row.id));
 }
});
