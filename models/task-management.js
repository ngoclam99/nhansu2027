'use strict';

const fs = require('node:fs');
const path = require('node:path');

module.exports = function createTaskManagementModel(pool) {
    const fail = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode });
    const scope = user => user.role === 'admin' ? { sql: '1=1', values: [] } : {
        sql: '(t.created_by = ? OR t.owner_id = ? OR EXISTS (SELECT 1 FROM hrm_task_members m WHERE m.task_id = t.id AND m.user_id = ?) OR EXISTS (SELECT 1 FROM hrm_task_permissions p WHERE p.user_id = ? AND (p.department_id = 0 OR p.department_id = t.department_id)))',
        values: [user.id, user.id, user.id, user.id]
    };
    async function manager(user, departmentId, connection = pool) {
        if (user.role === 'admin') return true;
        const [rows] = await connection.execute('SELECT 1 FROM hrm_task_permissions WHERE user_id = ? AND department_id IN (0, ?) LIMIT 1', [user.id, departmentId]);
        return rows.length > 0;
    }
    async function access(connection, user, id, lock = false) {
        const [rows] = await connection.execute('SELECT * FROM hrm_tasks WHERE id = ?' + (lock ? ' FOR UPDATE' : ''), [id]);
        const task = rows[0];
        if (!task) throw fail('Không tìm thấy công việc.', 404);
        const [members] = await connection.execute('SELECT user_id, member_role FROM hrm_task_members WHERE task_id = ?', [id]);
        const member = members.find(row => Number(row.user_id) === Number(user.id));
        const manage = Number(task.created_by) === Number(user.id) || await manager(user, task.department_id, connection);
        const owner = Number(task.owner_id) === Number(user.id);
        if (!manage && !owner && !member) throw fail('Bạn không có quyền xem công việc.', 403);
        return { task, members, manage, owner, member: member?.member_role || '' };
    }
    async function history(connection, taskId, userId, action, detail) {
        await connection.execute('INSERT INTO hrm_task_history (task_id,user_id,action,detail) VALUES (?,?,?,?)', [taskId, userId, action, detail]);
    }
    async function transaction(fn) {
        const c = await pool.getConnection();
        try { await c.beginTransaction(); const result = await fn(c); await c.commit(); return result; }
        catch (error) { await c.rollback(); throw error; }
        finally { c.release(); }
    }
    async function validateReferences(c, task, previous) {
        const [departments] = await c.execute('SELECT id FROM hrm_department WHERE id=?', [task.departmentId]);
        if (!departments.length) throw fail('Phòng ban không hợp lệ.');
        if (task.categoryId) {
            const [categories] = await c.execute('SELECT id FROM hrm_task_categories WHERE id=? AND (active=1 OR id=?)', [task.categoryId, previous?.category_id || 0]);
            if (!categories.length) throw fail('Lĩnh vực không hợp lệ.');
        }
        const ids = [...new Set([task.ownerId, ...task.members.map(m => m.userId)])];
        const [users] = await c.execute('SELECT id FROM hrm_users WHERE is_active=1 AND id IN (' + ids.map(() => '?').join(',') + ')', ids);
        if (users.length !== ids.length || task.members.some(m => m.userId === task.ownerId)) throw fail('Người tham gia không hợp lệ.');
    }
    function conditions(user, filters) {
        const base = scope(user), where = [base.sql], values = [...base.values];
        if (filters.keyword) { where.push('(t.title LIKE ? OR t.description LIKE ? OR t.document_number LIKE ?)'); values.push(...Array(3).fill('%' + filters.keyword + '%')); }
        if (filters.status === 'overdue') where.push("t.due_at < NOW() AND t.status NOT IN ('done','cancelled')");
        else if (filters.status) { where.push('t.status = ?'); values.push(filters.status); }
        for (const [key, column] of [['priority','t.priority'],['ownerId','t.owner_id'],['categoryId','t.category_id'],['departmentId','t.department_id']]) {
            if (filters[key]) { where.push(column + ' = ?'); values.push(filters[key]); }
        }
        if (filters.from) { where.push('t.due_at >= ?'); values.push(filters.from); }
        if (filters.to) { where.push('t.due_at < DATE_ADD(?, INTERVAL 1 DAY)'); values.push(filters.to); }
        return { clause: where.join(' AND '), values };
    }
    const select = `SELECT t.id,t.title,t.description,t.document_number,t.priority,t.department_id,t.category_id,t.created_by,t.owner_id,t.status,t.progress,t.version,
        DATE_FORMAT(t.start_at,'%Y-%m-%d %H:%i:%s') AS start_at,DATE_FORMAT(t.due_at,'%Y-%m-%d %H:%i:%s') AS due_at,
        DATE_FORMAT(t.created_at,'%Y-%m-%d %H:%i:%s') AS created_at,
        c.title AS category,u.full_name AS owner_name,d.title AS department,
        (t.due_at < NOW() AND t.status NOT IN ('done','cancelled')) AS overdue
        FROM hrm_tasks t LEFT JOIN hrm_task_categories c ON c.id=t.category_id
        LEFT JOIN hrm_users u ON u.id=t.owner_id LEFT JOIN hrm_department d ON d.id=t.department_id`;
    return {
        async ensureLabelsSchema() {
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-labels.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-label-assignments.sql'), 'utf8'));
        },
        async labels() {
            const [rows] = await pool.execute('SELECT id,title,color FROM hrm_task_labels ORDER BY title,id');
            return rows;
        },
        async addLabel(title, color) {
            const c = await pool.getConnection();
            let locked = false;
            try {
                const [[lock]] = await c.query("SELECT GET_LOCK('hrm_task_labels_color', 10) AS acquired");
                if (!lock.acquired) throw fail('Không thể tạo nhãn lúc này. Vui lòng thử lại.', 503);
                locked = true;
                if (!color) {
                    const [rows] = await c.execute('SELECT color FROM hrm_task_labels');
                    const used = new Set(rows.map(row => row.color.toLowerCase()));
                    const palette = ['#2563eb','#dc2626','#16a34a','#9333ea','#ea580c','#0891b2','#db2777','#4f46e5','#65a30d','#b45309'];
                    color = palette.find(value => !used.has(value));
                    for (let i = 0; !color && i < 0x1000000; i++) {
                        const candidate = '#' + ((i * 2654435761 >>> 0) & 0xffffff).toString(16).padStart(6, '0');
                        if (!used.has(candidate)) color = candidate;
                    }
                    if (!color) throw fail('Không còn màu tự động khả dụng.');
                }
                await c.execute('INSERT INTO hrm_task_labels (title,color) VALUES (?,?)', [title,color]);
            } finally {
                try { if (locked) await c.query("SELECT RELEASE_LOCK('hrm_task_labels_color')"); }
                finally { c.release(); }
            }
        },
        async editLabel(id, title, color) {
            const [result] = await pool.execute('UPDATE hrm_task_labels SET title=?,color=? WHERE id=?', [title,color,id]);
            if (!result.affectedRows) throw fail('Không tìm thấy nhãn.', 404);
        },
        async deleteLabel(id) {
            const [result] = await pool.execute('DELETE FROM hrm_task_labels WHERE id=?', [id]);
            if (!result.affectedRows) throw fail('Không tìm thấy nhãn.', 404);
        },
        async mayManage(user, departmentId) { return manager(user, departmentId); },
        async options(user) {
            const [departments] = await pool.execute('SELECT id,title FROM hrm_department ORDER BY weight,title');
            const [categories] = await pool.execute('SELECT id,title FROM hrm_task_categories WHERE active=1 ORDER BY title');
            const [users] = await pool.execute('SELECT u.id,u.full_name,u.username,p.department_id FROM hrm_users u LEFT JOIN hrm_employee_profiles p ON p.user_id=u.id WHERE u.is_active=1 ORDER BY u.full_name,u.username');
            const [grants] = user.role === 'admin' ? [[]] : await pool.execute('SELECT department_id FROM hrm_task_permissions WHERE user_id=?', [user.id]);
            const [taskLabels] = await pool.execute('SELECT id,title,color FROM hrm_task_labels ORDER BY title,id');
            return { departments, categories, users, taskLabels, grants: grants.map(row => Number(row.department_id)), isAdmin: user.role === 'admin' };
        },
        async list(user, filters, start = 0, limit = 10) {
            const q = conditions(user, filters);
            const [[count]] = await pool.execute('SELECT COUNT(*) AS total FROM hrm_tasks t WHERE ' + q.clause, q.values);
            const [rows] = await pool.execute(select + ' WHERE ' + q.clause + ' ORDER BY t.created_at DESC,t.id DESC LIMIT ? OFFSET ?', [...q.values, limit, start]);
            if (rows.length) {
                const [assigned] = await pool.execute('SELECT a.task_id,l.id,l.title,l.color FROM hrm_task_label_assignments a JOIN hrm_task_labels l ON l.id=a.label_id WHERE a.task_id IN (' + rows.map(() => '?').join(',') + ') ORDER BY l.title', rows.map(row => row.id));
                for (const row of rows) row.labels = assigned.filter(label => Number(label.task_id) === Number(row.id));
            }
            const [status] = await pool.execute('SELECT t.status,COUNT(*) AS total FROM hrm_tasks t WHERE ' + q.clause + ' GROUP BY t.status', q.values);
            const [[overdue]] = await pool.execute("SELECT COUNT(*) AS total FROM hrm_tasks t WHERE " + q.clause + " AND t.due_at < NOW() AND t.status NOT IN ('done','cancelled')", q.values);
            const [owners] = await pool.execute('SELECT u.full_name AS name,COUNT(*) AS total FROM hrm_tasks t LEFT JOIN hrm_users u ON u.id=t.owner_id WHERE ' + q.clause + ' GROUP BY t.owner_id,u.full_name ORDER BY total DESC LIMIT 8', q.values);
            const [categories] = await pool.execute("SELECT COALESCE(c.title,'Chưa phân loại') AS name,COUNT(*) AS total FROM hrm_tasks t LEFT JOIN hrm_task_categories c ON c.id=t.category_id WHERE " + q.clause + ' GROUP BY t.category_id,c.title ORDER BY total DESC LIMIT 8', q.values);
            return { rows, total: Number(count.total), status, overdue: Number(overdue.total), owners, categories };
        },
        async detail(user, id) {
            const allowed = await access(pool, user, id);
            const [rows] = await pool.execute(select + ' WHERE t.id=?', [id]);
            const [updates] = await pool.execute('SELECT x.id,x.user_id,x.message,x.progress,x.created_at,u.full_name FROM hrm_task_updates x LEFT JOIN hrm_users u ON u.id=x.user_id WHERE x.task_id=? ORDER BY x.id DESC', [id]);
            const [files] = await pool.execute('SELECT id,update_id,filename,mime,size,created_at FROM hrm_task_attachments WHERE task_id=? ORDER BY id DESC', [id]);
            const [taskLabels] = await pool.execute('SELECT l.id,l.title,l.color FROM hrm_task_label_assignments a JOIN hrm_task_labels l ON l.id=a.label_id WHERE a.task_id=? ORDER BY l.title', [id]);
            const [historyRows] = await pool.execute('SELECT h.action,h.detail,h.created_at,u.full_name FROM hrm_task_history h LEFT JOIN hrm_users u ON u.id=h.user_id WHERE h.task_id=? ORDER BY h.id DESC LIMIT 100', [id]);
            return { task: rows[0], members: allowed.members, labels: taskLabels, updates, files, history: historyRows, canManage: allowed.manage, canUpdate: allowed.manage || allowed.owner || allowed.member === 'collaborator', canSubmit: allowed.owner };
        },
        async save(user, task, id) {
            return transaction(async c => {
                let previous, oldMembers = [], oldLabels = [];
                if (id) {
                    const allowed = await access(c, user, id, true);
                    if (!allowed.manage) throw fail('Bạn không có quyền sửa công việc.', 403);
                    previous = allowed.task;
                    oldMembers = allowed.members;
                    const [assigned] = await c.execute('SELECT label_id FROM hrm_task_label_assignments WHERE task_id=?', [id]);
                    oldLabels = assigned.map(row => Number(row.label_id));
                    if (task.attachment && ['done','cancelled'].includes(previous.status)) throw fail('Công việc đã kết thúc.');
                    if (Number(previous.version) !== task.version) throw fail('Công việc đã thay đổi, vui lòng tải lại.', 409);
                    if (!(await manager(user, task.departmentId, c)) && (user.role !== 'admin' && Number(previous.created_by) !== Number(user.id) || Number(previous.department_id) !== task.departmentId)) throw fail('Bạn không có quyền chuyển sang phòng ban này.', 403);
                } else if (!await manager(user, task.departmentId, c)) throw fail('Bạn không có quyền giao việc cho phòng ban này.', 403);
                await validateReferences(c, task, previous);
                if (task.labelIds.length) {
                    const [found] = await c.execute('SELECT id FROM hrm_task_labels WHERE id IN (' + task.labelIds.map(() => '?').join(',') + ') FOR UPDATE', task.labelIds);
                    if (found.length !== task.labelIds.length) throw fail('Nhãn công việc không hợp lệ.');
                }
                if (task.documentNumber === null) task.documentNumber = previous?.document_number || '';
                const params = [task.title,task.description,task.categoryId,task.documentNumber,task.priority,task.departmentId,task.ownerId,task.startAt,task.dueAt];
                if (id) {
                    await c.execute('UPDATE hrm_tasks SET title=?,description=?,category_id=?,document_number=?,priority=?,department_id=?,owner_id=?,start_at=?,due_at=?,version=version+1 WHERE id=?', [...params,id]);
                    await c.execute('DELETE FROM hrm_task_members WHERE task_id=?', [id]);
                } else {
                    const [result] = await c.execute('INSERT INTO hrm_tasks (title,description,category_id,document_number,priority,department_id,owner_id,start_at,due_at,created_by) VALUES (?,?,?,?,?,?,?,?,?,?)', [...params,user.id]);
                    id = result.insertId;
                }
                for (const member of task.members) await c.execute('INSERT INTO hrm_task_members (task_id,user_id,member_role) VALUES (?,?,?)', [id,member.userId,member.role]);
                if (id && previous) await c.execute('DELETE FROM hrm_task_label_assignments WHERE task_id=?', [id]);
                for (const labelId of task.labelIds) await c.execute('INSERT INTO hrm_task_label_assignments (task_id,label_id) VALUES (?,?)', [id,labelId]);
                if (task.attachment) await c.execute('INSERT INTO hrm_task_attachments (task_id,user_id,filename,mime,bytes,size) VALUES (?,?,?,?,?,?)', [id,user.id,task.attachment.name,task.attachment.mime,task.attachment.bytes,task.attachment.bytes.length]);
                let audit = 'Tạo công việc';
                if (previous) {
                    const changes = [];
                    const fields = [['title','Tên',task.title],['description','Nội dung',task.description],['category_id','Lĩnh vực',task.categoryId],['document_number','Số văn bản',task.documentNumber],['priority','Ưu tiên',task.priority],['department_id','Phòng ban',task.departmentId],['owner_id','Người chủ trì',task.ownerId],['start_at','Bắt đầu',task.startAt],['due_at','Hạn hoàn thành',task.dueAt]];
                    for (const [key, label, value] of fields) {
                        const oldDate = previous[key];
                        const pad = v => String(v).padStart(2, '0');
                        const old = oldDate instanceof Date ? oldDate.getFullYear() + '-' + pad(oldDate.getMonth()+1) + '-' + pad(oldDate.getDate()) + ' ' + pad(oldDate.getHours()) + ':' + pad(oldDate.getMinutes()) + ':' + pad(oldDate.getSeconds()) : oldDate;
                        if (String(old ?? '') !== String(value ?? '')) {
                            const display = v => { const text=String(v ?? ''); return text.length > 200 ? text.slice(0,200) + '…' : text || '(trống)'; };
                            changes.push(label + ': ' + display(old) + ' → ' + display(value));
                        }
                    }
                    const before = oldMembers.map(m => m.user_id + ':' + m.member_role).sort().join(',');
                    const after = task.members.map(m => m.userId + ':' + m.role).sort().join(',');
                    if (before !== after) changes.push('Người tham gia: ' + (before || '(trống)') + ' → ' + (after || '(trống)'));
                    if (oldLabels.slice().sort((a,b)=>a-b).join(',') !== task.labelIds.slice().sort((a,b)=>a-b).join(',')) changes.push('Cập nhật nhãn');
                    if (task.attachment) changes.push('Đính kèm: ' + task.attachment.name);
                    audit = changes.length ? 'Cập nhật: ' + changes.join(', ') : 'Lưu công việc';
                }
                await history(c,id,user.id,previous ? 'edit' : 'create',audit);
                return id;
            });
        },
        async update(user, id, body) {
            return transaction(async c => {
                const a = await access(c,user,id,true);
                if (!(a.manage || a.owner || a.member)) throw fail('Không có quyền trao đổi.',403);
                if (['done','cancelled'].includes(a.task.status)) throw fail('Công việc đã kết thúc.');
                if (body.progress !== null && !(a.manage || a.owner || a.member === 'collaborator')) throw fail('Không có quyền cập nhật tiến độ.',403);
                await c.execute('INSERT INTO hrm_task_updates (task_id,user_id,message,progress) VALUES (?,?,?,?)', [id,user.id,body.message,body.progress]);
                if (body.progress !== null) await c.execute('UPDATE hrm_tasks SET progress=?,version=version+1 WHERE id=?', [body.progress,id]);
                await history(c,id,user.id,'update',body.progress === null ? 'Thêm trao đổi' : 'Cập nhật tiến độ: ' + body.progress + '%');
            });
        },
        async transition(user, id, target, note) {
            return transaction(async c => {
                const a = await access(c,user,id,true), old = a.task.status;
                const transitions = {
                    new: ['doing','paused','cancelled'], doing: ['review','paused','cancelled'],
                    rework: ['doing','review','paused','cancelled'], review: ['done','rework','cancelled'],
                    paused: ['doing','cancelled'], done: [], cancelled: []
                };
                if (!transitions[old]?.includes(target)) throw fail('Chuyển trạng thái không hợp lệ.');
                if (target === 'review' ? !a.owner : ['done','rework','paused','cancelled'].includes(target) ? !a.manage : !(a.owner || a.manage)) throw fail('Bạn không có quyền thực hiện thao tác này.',403);
                if (['rework','paused','cancelled'].includes(target) && !note) throw fail('Vui lòng nhập lý do.');
                await c.execute('UPDATE hrm_tasks SET status=?,progress=?,version=version+1 WHERE id=?', [target,target === 'done' ? 100 : a.task.progress,id]);
                await history(c,id,user.id,'status',old + ' → ' + target + (note ? ': ' + note : ''));
            });
        },
        async addAttachment(user,id,file) {
            return transaction(async c => {
                const a=await access(c,user,id,true);
                if (!(a.manage || a.owner || a.member === 'collaborator')) throw fail('Không có quyền tải tệp.',403);
                if (['done','cancelled'].includes(a.task.status)) throw fail('Công việc đã kết thúc.');
                await c.execute('INSERT INTO hrm_task_attachments (task_id,user_id,filename,mime,bytes,size) VALUES (?,?,?,?,?,?)',[id,user.id,file.name,file.mime,file.bytes,file.bytes.length]);
                await history(c,id,user.id,'file','Đính kèm: '+file.name);
            });
        },
        async attachment(user, taskId, fileId) {
            await access(pool,user,taskId);
            const [rows]=await pool.execute('SELECT filename,mime,bytes FROM hrm_task_attachments WHERE id=? AND task_id=?',[fileId,taskId]);
            if (!rows.length) throw fail('Không tìm thấy tệp.',404);
            return rows[0];
        },
        async categories() { const [rows]=await pool.execute('SELECT id,title,active FROM hrm_task_categories ORDER BY title'); return rows; },
        async addCategory(title) { await pool.execute('INSERT INTO hrm_task_categories (title) VALUES (?)',[title]); },
        async editCategory(id,title,active) { const [result]=await pool.execute('UPDATE hrm_task_categories SET title=?,active=? WHERE id=?',[title,active?1:0,id]); if(!result.affectedRows)throw fail('Không tìm thấy lĩnh vực.',404); },
        async permissions() {
            const [rows]=await pool.execute('SELECT p.user_id,p.department_id,u.full_name,d.title AS department FROM hrm_task_permissions p LEFT JOIN hrm_users u ON u.id=p.user_id LEFT JOIN hrm_department d ON d.id=p.department_id ORDER BY u.full_name,d.title');
            return rows;
        },
        async setPermission(actor,userId,departmentId,enabled) {
            return transaction(async c=>{
                const [users]=await c.execute('SELECT id FROM hrm_users WHERE id=? AND is_active=1',[userId]);
                if(!users.length)throw fail('Tài khoản không hợp lệ.');
                if(departmentId){const [departments]=await c.execute('SELECT id FROM hrm_department WHERE id=?',[departmentId]);if(!departments.length)throw fail('Phòng ban không hợp lệ.');}
                if(enabled)await c.execute('INSERT IGNORE INTO hrm_task_permissions (user_id,department_id,granted_by) VALUES (?,?,?)',[userId,departmentId,actor.id]);
                else await c.execute('DELETE FROM hrm_task_permissions WHERE user_id=? AND department_id=?',[userId,departmentId]);
            });
        }
    };
};
