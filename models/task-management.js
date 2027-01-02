'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

module.exports = function createTaskManagementModel(pool) {
    const fail = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode });
    const statusNames = { new:'Chưa thực hiện',doing:'Đang thực hiện',review:'Chờ duyệt',done:'Hoàn thành',rework:'Yêu cầu làm lại',paused:'Tạm dừng',cancelled:'Đã hủy' };
    function plainText(value) {
        return String(value || '').replace(/<\s*br\s*\/?\s*>|<\s*\/\s*(?:p|div|li|h[1-6]|blockquote)\s*>/gi, '\n')
            .replace(/<[^>]*>/g, '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity) => {
                const named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
                if(entity[0]!=='#')return named[entity.toLowerCase()] || match;
                const code=entity[1].toLowerCase()==='x'?parseInt(entity.slice(2),16):parseInt(entity.slice(1),10);
                return code>0 && code<=0x10ffff && !(code>=0xd800 && code<=0xdfff) ? String.fromCodePoint(code) : '';
            }).replace(/\n{3,}/g,'\n\n').trim();
    }
    async function labelChanges(c, taskId, newIds) {
        const [before]=taskId ? await c.execute('SELECT l.id,l.title FROM hrm_task_label_assignments a JOIN hrm_task_labels l ON l.id=a.label_id WHERE a.task_id=?',[taskId]) : [[]];
        const [after]=newIds.length ? await c.execute('SELECT id,title FROM hrm_task_labels WHERE id IN ('+newIds.map(()=>'?').join(',')+')',newIds) : [[]];
        const oldIds=new Set(before.map(row=>Number(row.id))),nextIds=new Set(after.map(row=>Number(row.id)));
        const added=after.filter(row=>!oldIds.has(Number(row.id))).map(row=>row.title);
        const removed=before.filter(row=>!nextIds.has(Number(row.id))).map(row=>row.title);
        return [...(added.length?['Thêm nhãn: '+added.join(', ')]:[]),...(removed.length?['Bỏ nhãn: '+removed.join(', ')]:[])];
    }
    async function assigneeChanges(c, beforeIds, afterIds) {
        const oldSet=new Set(beforeIds.map(Number)),newSet=new Set(afterIds.map(Number));
        const added=[...newSet].filter(id=>!oldSet.has(id)),removed=[...oldSet].filter(id=>!newSet.has(id)),ids=[...added,...removed];
        if(!ids.length)return [];
        const [users]=await c.execute('SELECT id,full_name,username FROM hrm_users WHERE id IN ('+ids.map(()=>'?').join(',')+')',ids);
        const name=id=>{const user=users.find(row=>Number(row.id)===id);return user?.full_name||user?.username||('#'+id);};
        return [...(added.length?['Thêm Assignee: '+added.map(name).join(', ')]:[]),...(removed.length?['Bỏ Assignee: '+removed.map(name).join(', ')]:[])];
    }
    const scope = user => user.role === 'admin' ? { sql: '1=1', values: [] } : {
        sql: '(t.created_by = ? OR t.owner_id = ? OR EXISTS (SELECT 1 FROM hrm_task_assignees a WHERE a.task_id=t.id AND a.user_id=?) OR EXISTS (SELECT 1 FROM hrm_task_members m WHERE m.task_id = t.id AND m.user_id = ?) OR EXISTS (SELECT 1 FROM hrm_task_permissions p WHERE p.user_id = ? AND (p.department_id = 0 OR p.department_id = t.department_id)))',
        values: [user.id, user.id, user.id, user.id, user.id]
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
        const [assignees] = await connection.execute('SELECT user_id FROM hrm_task_assignees WHERE task_id=?', [id]);
        const member = members.find(row => Number(row.user_id) === Number(user.id));
        const manage = Number(task.created_by) === Number(user.id) || await manager(user, task.department_id, connection);
        const owner = Number(task.owner_id) === Number(user.id) || assignees.some(row=>Number(row.user_id)===Number(user.id));
        if (!manage && !owner && !member) throw fail('Bạn không có quyền xem công việc.', 403);
        return { task, members, assignees, manage, owner, member: member?.member_role || '' };
    }
    async function history(connection, taskId, userId, action, detail, addedAssignees = []) {
        await connection.execute('INSERT INTO hrm_task_history (task_id,user_id,action,detail) VALUES (?,?,?,?)', [taskId, userId, action, detail]);
        const verbs={create:'Bạn được giao hoặc tham gia công việc: ',edit:'Công việc được cập nhật: ',update:'Có trao đổi mới trong công việc: ',comment_delete:'Bình luận trong công việc đã được xóa: ',status:'Trạng thái công việc thay đổi: ',file:'Có tài liệu mới trong công việc: '};
        const added=[...new Set(addedAssignees.map(Number))];
        const message=added.length?'CASE WHEN u.id IN ('+added.map(()=>'?').join(',')+") THEN 'Bạn được giao công việc: ' ELSE ? END":'?';
        await connection.execute(`INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link)
            SELECT DISTINCT u.id,?,'task',LEFT(CONCAT(${message},t.title),255),CONCAT('/tasks/',t.id)
            FROM hrm_users u JOIN hrm_tasks t ON t.id=?
            WHERE u.is_active=1 AND u.id<>? AND (u.id=t.created_by OR u.id=t.owner_id
              OR EXISTS (SELECT 1 FROM hrm_task_assignees a WHERE a.task_id=t.id AND a.user_id=u.id)
              OR EXISTS (SELECT 1 FROM hrm_task_members m WHERE m.task_id=t.id AND m.user_id=u.id))`,[userId,...added,verbs[action]||'Công việc được cập nhật: ',taskId,userId]);
    }
    async function notifyRemoved(connection,taskId,actorId,oldIds) {
        for(const id of new Set(oldIds.map(Number))) {
            if(id===Number(actorId))continue;
            await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT u.id,?,'task',LEFT(CONCAT('Bạn không còn được phân công công việc: ',t.title),255),'/home' FROM hrm_users u JOIN hrm_tasks t ON t.id=? WHERE u.id=? AND u.is_active=1 AND u.id<>t.created_by AND u.id<>t.owner_id AND NOT EXISTS (SELECT 1 FROM hrm_task_assignees a WHERE a.task_id=t.id AND a.user_id=u.id) AND NOT EXISTS (SELECT 1 FROM hrm_task_members m WHERE m.task_id=t.id AND m.user_id=u.id)",[actorId,taskId,id]);
        }
    }
    async function transaction(fn) {
        const c = await pool.getConnection();
        try { await c.beginTransaction(); const result = await fn(c); await c.commit(); return result; }
        catch (error) { await c.rollback(); throw error; }
        finally { c.release(); }
    }
    async function validateReferences(c, task, previous, existingUsers = []) {
        const [departments] = await c.execute('SELECT id FROM hrm_department WHERE id=?', [task.departmentId]);
        if (!departments.length) throw fail('Phòng ban không hợp lệ.');
        if (task.categoryId) {
            const [categories] = await c.execute('SELECT id FROM hrm_task_categories WHERE id=? AND (active=1 OR id=?)', [task.categoryId, previous?.category_id || 0]);
            if (!categories.length) throw fail('Lĩnh vực không hợp lệ.');
        }
        const ids = [...new Set([...task.assigneeIds, ...task.members.map(m => m.userId)])];
        const [users] = await c.execute('SELECT id,is_active FROM hrm_users WHERE id IN (' + ids.map(() => '?').join(',') + ')', ids);
        const existing=new Set(existingUsers.map(Number));
        if (users.length !== ids.length || users.some(row=>!Number(row.is_active)&&!existing.has(Number(row.id)))) throw fail('Assignee hoặc người tham gia không hợp lệ.');
    }
    function conditions(user, filters) {
        const base = scope(user), where = [base.sql], values = [...base.values];
        if (filters.keyword) { where.push('(t.title LIKE ? OR t.description LIKE ? OR t.document_number LIKE ?)'); values.push(...Array(3).fill('%' + filters.keyword + '%')); }
        if (filters.tableSearch) {
            where.push('(t.title LIKE ? OR t.description LIKE ? OR t.document_number LIKE ? OR EXISTS (SELECT 1 FROM hrm_task_categories sc WHERE sc.id=t.category_id AND sc.title LIKE ?) OR EXISTS (SELECT 1 FROM hrm_task_assignees sa JOIN hrm_users su ON su.id=sa.user_id WHERE sa.task_id=t.id AND (su.full_name LIKE ? OR su.username LIKE ?)) OR EXISTS (SELECT 1 FROM hrm_task_label_assignments sl JOIN hrm_task_labels lbl ON lbl.id=sl.label_id WHERE sl.task_id=t.id AND lbl.title LIKE ?))');
            values.push(...Array(7).fill('%' + filters.tableSearch + '%'));
        }
        if (filters.labelId) { where.push('EXISTS (SELECT 1 FROM hrm_task_label_assignments fl WHERE fl.task_id=t.id AND fl.label_id=?)'); values.push(filters.labelId); }
        if (filters.status === 'overdue') where.push("t.due_at < NOW() AND t.status NOT IN ('done','cancelled')");
        else if (filters.status) { where.push('t.status = ?'); values.push(filters.status); }
        if(filters.ownerId){where.push('(t.owner_id=? OR EXISTS (SELECT 1 FROM hrm_task_assignees fa WHERE fa.task_id=t.id AND fa.user_id=?))');values.push(filters.ownerId,filters.ownerId);}
        for (const [key, column] of [['priority','t.priority'],['categoryId','t.category_id'],['departmentId','t.department_id']]) {
            if (filters[key]) { where.push(column + ' = ?'); values.push(filters[key]); }
        }
        if (filters.from) { where.push('t.due_at >= ?'); values.push(filters.from); }
        if (filters.to) { where.push('t.due_at < DATE_ADD(?, INTERVAL 1 DAY)'); values.push(filters.to); }
        return { clause: where.join(' AND '), values };
    }
    const select = `SELECT t.id,t.title,t.description,t.document_number,t.priority,t.department_id,t.category_id,t.created_by,t.owner_id,t.status,t.progress,t.version,
        DATE_FORMAT(t.start_at,'%Y-%m-%d %H:%i:%s') AS start_at,DATE_FORMAT(t.due_at,'%Y-%m-%d %H:%i:%s') AS due_at,
        DATE_FORMAT(t.created_at,'%Y-%m-%d %H:%i:%s') AS created_at,
        c.title AS category,u.full_name AS owner_name,d.title AS department,creator.full_name AS creator_name,
        (t.due_at < NOW() AND t.status NOT IN ('done','cancelled')) AS overdue
        FROM hrm_tasks t LEFT JOIN hrm_task_categories c ON c.id=t.category_id
        LEFT JOIN hrm_users u ON u.id=t.owner_id LEFT JOIN hrm_department d ON d.id=t.department_id LEFT JOIN hrm_users creator ON creator.id=t.created_by`;
    return {
        async ensureLabelsSchema() {
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-labels.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-label-assignments.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-views.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-migrations.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-assignees.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-comment-replies.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-deleted-comments.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-images.sql'), 'utf8'));
            await pool.query(fs.readFileSync(path.join(__dirname, '../database/task-image-drafts.sql'), 'utf8'));
            const [avatarColumns] = await pool.execute("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='hrm_employee_profiles' AND COLUMN_NAME='avatar_url'");
            if (!avatarColumns.length) {
                try { await pool.query(fs.readFileSync(path.join(__dirname, '../database/employee-avatar.sql'), 'utf8')); }
                catch (error) { if (error.code !== 'ER_DUP_FIELDNAME') throw error; }
            }
            await transaction(async c => {
                const [result] = await c.execute('INSERT IGNORE INTO hrm_task_migrations (migration_key) VALUES (?)', ['default_task_labels_v1']);
                if (result.affectedRows) await c.query(fs.readFileSync(path.join(__dirname, '../database/task-default-labels.sql'), 'utf8'));
            });
            const [taskTables] = await pool.execute("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='hrm_tasks'");
            if(taskTables.length)await transaction(async c=>{const [result]=await c.execute('INSERT IGNORE INTO hrm_task_migrations (migration_key) VALUES (?)',['task_assignees_v1']);if(result.affectedRows)await c.query(fs.readFileSync(path.join(__dirname, '../database/task-assignees-backfill.sql'),'utf8'));});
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
        async recordView(user, id) {
            await access(pool, user, id);
            await pool.execute('INSERT IGNORE INTO hrm_task_views (task_id,user_id) VALUES (?,?)', [id,user.id]);
        },
        async options(user) {
            const [departments] = await pool.execute('SELECT id,title FROM hrm_department ORDER BY weight,title');
            const [categories] = await pool.execute('SELECT id,title FROM hrm_task_categories WHERE active=1 ORDER BY title');
            const [users] = await pool.execute('SELECT u.id,u.full_name,u.username,p.department_id FROM hrm_users u LEFT JOIN hrm_employee_profiles p ON p.user_id=u.id WHERE u.is_active=1 ORDER BY u.full_name,u.username');
            const [grants] = user.role === 'admin' ? [[]] : await pool.execute('SELECT department_id FROM hrm_task_permissions WHERE user_id=?', [user.id]);
            const [taskLabels] = await pool.execute('SELECT id,title,color FROM hrm_task_labels ORDER BY title,id');
            return { departments, categories, users, taskLabels, grants: grants.map(row => Number(row.department_id)), isAdmin: user.role === 'admin', currentUserId: user.id };
        },
        async list(user, filters, start = 0, limit = 10) {
            const q = conditions(user, filters);
            const [[count]] = await pool.execute('SELECT COUNT(*) AS total FROM hrm_tasks t WHERE ' + q.clause, q.values);
            const [rows] = await pool.execute(select + ' WHERE ' + q.clause + ' ORDER BY t.created_at DESC,t.id DESC LIMIT ? OFFSET ?', [...q.values, limit, start]);
            if (rows.length) {
                const [assigned] = await pool.execute('SELECT a.task_id,l.id,l.title,l.color FROM hrm_task_label_assignments a JOIN hrm_task_labels l ON l.id=a.label_id WHERE a.task_id IN (' + rows.map(() => '?').join(',') + ') ORDER BY l.title', rows.map(row => row.id));
                const [assignees] = await pool.execute('SELECT a.task_id,u.id,u.full_name,u.username FROM hrm_task_assignees a JOIN hrm_users u ON u.id=a.user_id WHERE a.task_id IN ('+rows.map(()=>'?').join(',')+') ORDER BY u.full_name,u.username',rows.map(row=>row.id));
                for (const row of rows) {row.labels = assigned.filter(label => Number(label.task_id) === Number(row.id));row.assignees=assignees.filter(person=>Number(person.task_id)===Number(row.id));row.owner_name=row.assignees.map(person=>person.full_name||person.username).join(', ')||row.owner_name;}
            }
            const [status] = await pool.execute('SELECT t.status,COUNT(*) AS total FROM hrm_tasks t WHERE ' + q.clause + ' GROUP BY t.status', q.values);
            const [[overdue]] = await pool.execute("SELECT COUNT(*) AS total FROM hrm_tasks t WHERE " + q.clause + " AND t.due_at < NOW() AND t.status NOT IN ('done','cancelled')", q.values);
            const [owners] = await pool.execute('SELECT COALESCE(u.full_name,u.username) AS name,COUNT(*) AS total FROM hrm_tasks t JOIN hrm_task_assignees a ON a.task_id=t.id JOIN hrm_users u ON u.id=a.user_id WHERE ' + q.clause + ' GROUP BY a.user_id,u.full_name,u.username ORDER BY total DESC LIMIT 8', q.values);
            const [categories] = await pool.execute("SELECT COALESCE(c.title,'Chưa phân loại') AS name,COUNT(*) AS total FROM hrm_tasks t LEFT JOIN hrm_task_categories c ON c.id=t.category_id WHERE " + q.clause + ' GROUP BY t.category_id,c.title ORDER BY total DESC LIMIT 8', q.values);
            const [taskLabels] = await pool.execute('SELECT l.id,l.title AS name,l.color,COUNT(DISTINCT t.id) AS total FROM hrm_tasks t JOIN hrm_task_label_assignments la ON la.task_id=t.id JOIN hrm_task_labels l ON l.id=la.label_id WHERE ' + q.clause + ' GROUP BY l.id,l.title,l.color ORDER BY total DESC,l.title LIMIT 8', q.values);
            return { rows, total: Number(count.total), status, overdue: Number(overdue.total), owners, categories, taskLabels };
        },
        async detail(user, id) {
            const allowed = await access(pool, user, id);
            const [rows] = await pool.execute(select + ' WHERE t.id=?', [id]);
            const [updates] = await pool.execute('SELECT x.id,x.user_id,x.message,x.progress,x.created_at,u.full_name,u.username,p.avatar_url,r.parent_id,(d.update_id IS NOT NULL) AS is_deleted FROM hrm_task_updates x LEFT JOIN hrm_users u ON u.id=x.user_id LEFT JOIN hrm_employee_profiles p ON p.user_id=x.user_id LEFT JOIN hrm_task_comment_replies r ON r.update_id=x.id LEFT JOIN hrm_task_deleted_comments d ON d.update_id=x.id WHERE x.task_id=? ORDER BY x.id DESC', [id]);
            const [files] = await pool.execute('SELECT id,update_id,filename,mime,size,created_at FROM hrm_task_attachments WHERE task_id=? ORDER BY id DESC', [id]);
            const [taskLabels] = await pool.execute('SELECT l.id,l.title,l.color FROM hrm_task_label_assignments a JOIN hrm_task_labels l ON l.id=a.label_id WHERE a.task_id=? ORDER BY l.title', [id]);
            const [members] = await pool.execute('SELECT m.user_id,m.member_role,u.full_name,u.username FROM hrm_task_members m LEFT JOIN hrm_users u ON u.id=m.user_id WHERE m.task_id=? ORDER BY u.full_name,u.username', [id]);
            const [assignees] = await pool.execute('SELECT u.id,u.full_name,u.username,p.avatar_url FROM hrm_task_assignees a JOIN hrm_users u ON u.id=a.user_id LEFT JOIN hrm_employee_profiles p ON p.user_id=u.id WHERE a.task_id=? ORDER BY u.full_name,u.username',[id]);
            const [participants] = await pool.execute(`SELECT u.id,u.full_name,u.username,pf.avatar_url,m.member_role,
                (u.id=t.owner_id OR assignee.user_id IS NOT NULL) AS is_owner,(v.user_id IS NOT NULL) AS has_viewed
                FROM (SELECT owner_id AS user_id FROM hrm_tasks WHERE id=?
                      UNION SELECT user_id FROM hrm_task_members WHERE task_id=?
                      UNION SELECT user_id FROM hrm_task_assignees WHERE task_id=?
                      UNION SELECT user_id FROM hrm_task_views WHERE task_id=?) p
                JOIN hrm_users u ON u.id=p.user_id JOIN hrm_tasks t ON t.id=?
                LEFT JOIN hrm_employee_profiles pf ON pf.user_id=u.id
                LEFT JOIN hrm_task_members m ON m.task_id=t.id AND m.user_id=u.id
                LEFT JOIN hrm_task_assignees assignee ON assignee.task_id=t.id AND assignee.user_id=u.id
                LEFT JOIN hrm_task_views v ON v.task_id=t.id AND v.user_id=u.id
                ORDER BY is_owner DESC,u.full_name,u.username`, [id,id,id,id,id]);
            const [historyRows] = user.role === 'admin' ? await pool.execute('SELECT h.action,h.detail,h.created_at,u.full_name FROM hrm_task_history h LEFT JOIN hrm_users u ON u.id=h.user_id WHERE h.task_id=? ORDER BY h.id DESC LIMIT 100', [id]) : [[]];
            for (const row of historyRows) if (row.action==='status') row.detail=row.detail.replace(/^(new|doing|review|done|rework|paused|cancelled)\s*→\s*(new|doing|review|done|rework|paused|cancelled)/,(_,from,to)=>'Trạng thái: '+statusNames[from]+' → '+statusNames[to]);
            return { task: rows[0], members, assignees, participants, labels: taskLabels, updates, files, history: historyRows, currentUserId: user.id, isAdmin: user.role === 'admin', canManage: allowed.manage, canUpdate: allowed.manage || allowed.owner || allowed.member === 'collaborator', canSubmit: allowed.owner };
        },
        async save(user, task, id) {
            return transaction(async c => {
                let previous, oldMembers = [], oldAssignees=[];
                if (id) {
                    const allowed = await access(c, user, id, true);
                    if (!allowed.manage) throw fail('Bạn không có quyền sửa công việc.', 403);
                    previous = allowed.task;
                    oldMembers = allowed.members;
                    oldAssignees=allowed.assignees.map(row=>Number(row.user_id));
                    if (task.attachment && ['done','cancelled'].includes(previous.status)) throw fail('Công việc đã kết thúc.');
                    if (Number(previous.version) !== task.version) throw fail('Công việc đã thay đổi, vui lòng tải lại.', 409);
                    if (!(await manager(user, task.departmentId, c)) && (user.role !== 'admin' && Number(previous.created_by) !== Number(user.id) || Number(previous.department_id) !== task.departmentId)) throw fail('Bạn không có quyền chuyển sang phòng ban này.', 403);
                } else if (!await manager(user, task.departmentId, c)) throw fail('Bạn không có quyền giao việc cho phòng ban này.', 403);
                if(!task.assigneeIds)task.assigneeIds=previous&&Number(previous.owner_id)===task.ownerId?oldAssignees:[task.ownerId];
                if(!task.assigneeIds.length)task.assigneeIds=[task.ownerId];
                if(previous&&task.assigneeIds.includes(Number(previous.owner_id)))task.ownerId=Number(previous.owner_id);else task.ownerId=task.assigneeIds[0];
                if (task.categoryId === undefined) task.categoryId = previous?.category_id || null;
                await validateReferences(c, task, previous, [...oldAssignees,...oldMembers.map(row=>row.user_id)]);
                if (task.labelIds.length) {
                    const [found] = await c.execute('SELECT id FROM hrm_task_labels WHERE id IN (' + task.labelIds.map(() => '?').join(',') + ') FOR UPDATE', task.labelIds);
                    if (found.length !== task.labelIds.length) throw fail('Nhãn công việc không hợp lệ.');
                }
                if (task.documentNumber === null) task.documentNumber = previous?.document_number || '';
                const labelAudit=await labelChanges(c,id,task.labelIds);
                const assigneeAudit=await assigneeChanges(c,oldAssignees,task.assigneeIds);
                const params = [task.title,task.description,task.categoryId,task.documentNumber,task.priority,task.departmentId,task.ownerId,task.startAt,task.dueAt];
                if (id) {
                    await c.execute('UPDATE hrm_tasks SET title=?,description=?,category_id=?,document_number=?,priority=?,department_id=?,owner_id=?,start_at=?,due_at=?,version=version+1 WHERE id=?', [...params,id]);
                    await c.execute('DELETE FROM hrm_task_members WHERE task_id=?', [id]);
                } else {
                    const [result] = await c.execute('INSERT INTO hrm_tasks (title,description,category_id,document_number,priority,department_id,owner_id,start_at,due_at,created_by) VALUES (?,?,?,?,?,?,?,?,?,?)', [...params,user.id]);
                    id = result.insertId;
                }
                const draftTokens=[...new Set([...task.description.matchAll(/\/api\/tasks\/draft-images\/([a-f0-9]{32})/g)].map(match=>match[1]))];
                if(draftTokens.length>100)throw fail('Số lượng ảnh vượt quá giới hạn.');
                for(const token of draftTokens) {
                    const [drafts]=await c.execute('SELECT mime,bytes FROM hrm_task_image_drafts WHERE token=? AND user_id=? FOR UPDATE',[token,user.id]);
                    if(!drafts.length)throw fail('Ảnh chưa được tải lên hoặc không thuộc tài khoản của bạn.');
                    const [image]=await c.execute('INSERT INTO hrm_task_images (task_id,user_id,mime,bytes) VALUES (?,?,?,?)',[id,user.id,drafts[0].mime,drafts[0].bytes]);
                    task.description=task.description.split('/api/tasks/draft-images/'+token).join('/api/tasks/'+id+'/images/'+image.insertId);
                    await c.execute('DELETE FROM hrm_task_image_drafts WHERE token=? AND user_id=?',[token,user.id]);
                }
                if(draftTokens.length)await c.execute('UPDATE hrm_tasks SET description=? WHERE id=?',[task.description,id]);
                for (const member of task.members) await c.execute('INSERT INTO hrm_task_members (task_id,user_id,member_role) VALUES (?,?,?)', [id,member.userId,member.role]);
                if(previous)await c.execute('DELETE FROM hrm_task_assignees WHERE task_id=?',[id]);
                for(const assigneeId of task.assigneeIds)await c.execute('INSERT INTO hrm_task_assignees (task_id,user_id) VALUES (?,?)',[id,assigneeId]);
                if (id && previous) await c.execute('DELETE FROM hrm_task_label_assignments WHERE task_id=?', [id]);
                for (const labelId of task.labelIds) await c.execute('INSERT INTO hrm_task_label_assignments (task_id,label_id) VALUES (?,?)', [id,labelId]);
                if (task.attachment) await c.execute('INSERT INTO hrm_task_attachments (task_id,user_id,filename,mime,bytes,size) VALUES (?,?,?,?,?,?)', [id,user.id,task.attachment.name,task.attachment.mime,task.attachment.bytes,task.attachment.bytes.length]);
                let audit = ['Tạo công việc',...assigneeAudit,...labelAudit,...(task.attachment?['Đính kèm: '+task.attachment.name]:[])].join('; ');
                if (previous) {
                    const changes = [];
                    const fields = [['title','Tên',task.title],['description','Nội dung',task.description],['category_id','Lĩnh vực',task.categoryId],['document_number','Số văn bản',task.documentNumber],['priority','Ưu tiên',task.priority],['department_id','Phòng ban',task.departmentId],['start_at','Bắt đầu',task.startAt],['due_at','Hạn hoàn thành',task.dueAt]];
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
                    changes.push(...labelAudit);
                    changes.push(...assigneeAudit);
                    if (task.attachment) changes.push('Đính kèm: ' + task.attachment.name);
                    audit = changes.length ? 'Cập nhật: ' + changes.join(', ') : 'Lưu công việc';
                }
                await history(c,id,user.id,previous ? 'edit' : 'create',audit,task.assigneeIds.filter(id=>!oldAssignees.includes(Number(id))));
                if(previous)await notifyRemoved(c,id,user.id,[...oldAssignees,...oldMembers.map(row=>row.user_id)]);
                return id;
            });
        },
        async updateFields(user,id,update) {
            return transaction(async c=>{
                const a=await access(c,user,id,true), changes=update.changes;
                if(!a.manage)throw fail('Bạn không có quyền sửa công việc.',403);
                if(Number(a.task.version)!==update.version)throw fail('Công việc đã thay đổi, vui lòng tải lại.',409);
                if('progress' in changes && user.role!=='admin')throw fail('Chỉ quản trị viên được cập nhật tiến độ.',403);
                if(('progress' in changes || 'attachment' in changes) && ['done','cancelled'].includes(a.task.status))throw fail('Công việc đã kết thúc.');
                const [[times]]=await c.execute("SELECT DATE_FORMAT(start_at,'%Y-%m-%d %H:%i:%s') AS start_at,DATE_FORMAT(due_at,'%Y-%m-%d %H:%i:%s') AS due_at FROM hrm_tasks WHERE id=?",[id]);
                const start='startAt' in changes?changes.startAt:times.start_at, due='dueAt' in changes?changes.dueAt:times.due_at;
                if(start && due && start>due)throw fail('Thời hạn phải sau thời gian bắt đầu.');
                const assigneeIds='assigneeIds' in changes?changes.assigneeIds:'ownerId' in changes?[changes.ownerId]:null;
                let assigneeAudit=[];
                if(assigneeIds){
                    const previous=a.assignees.map(row=>Number(row.user_id)),existing=new Set(previous);
                    const [users]=await c.execute('SELECT id,is_active FROM hrm_users WHERE id IN ('+assigneeIds.map(()=>'?').join(',')+')',assigneeIds);
                    if(users.length!==assigneeIds.length||users.some(row=>!Number(row.is_active)&&!existing.has(Number(row.id))))throw fail('Assignee không hợp lệ.');
                    assigneeAudit=await assigneeChanges(c,previous,assigneeIds);
                    changes.ownerId=assigneeIds.includes(Number(a.task.owner_id))?Number(a.task.owner_id):assigneeIds[0];
                }
                if(changes.labelIds?.length){const [rows]=await c.execute('SELECT id FROM hrm_task_labels WHERE id IN ('+changes.labelIds.map(()=>'?').join(',')+') FOR UPDATE',changes.labelIds);if(rows.length!==changes.labelIds.length)throw fail('Nhãn công việc không hợp lệ.');}
                const labelAudit='labelIds' in changes?await labelChanges(c,id,changes.labelIds):[];
                const columns={title:'title',description:'description',ownerId:'owner_id',startAt:'start_at',dueAt:'due_at',progress:'progress'};
                const fields=Object.keys(columns).filter(key=>key in changes);
                await c.execute('UPDATE hrm_tasks SET '+fields.map(key=>columns[key]+'=?,').join('')+'version=version+1 WHERE id=?',[...fields.map(key=>changes[key]),id]);
                if(assigneeIds){await c.execute('DELETE FROM hrm_task_assignees WHERE task_id=?',[id]);for(const assigneeId of assigneeIds)await c.execute('INSERT INTO hrm_task_assignees (task_id,user_id) VALUES (?,?)',[id,assigneeId]);}
                if('labelIds' in changes){await c.execute('DELETE FROM hrm_task_label_assignments WHERE task_id=?',[id]);for(const labelId of changes.labelIds)await c.execute('INSERT INTO hrm_task_label_assignments (task_id,label_id) VALUES (?,?)',[id,labelId]);}
                if(changes.attachment){const f=changes.attachment;await c.execute('INSERT INTO hrm_task_attachments (task_id,user_id,filename,mime,bytes,size) VALUES (?,?,?,?,?,?)',[id,user.id,f.name,f.mime,f.bytes,f.bytes.length]);}
                const audit=[];
                if('title' in changes&&changes.title!==a.task.title)audit.push('Tên: '+a.task.title+' → '+changes.title);
                if('description' in changes&&changes.description!==a.task.description)audit.push('Cập nhật nội dung công việc');
                audit.push(...assigneeAudit);
                if('startAt' in changes&&changes.startAt!==times.start_at)audit.push('Bắt đầu: '+(times.start_at||'(trống)')+' → '+(changes.startAt||'(trống)'));
                if('dueAt' in changes&&changes.dueAt!==times.due_at)audit.push('Hạn hoàn thành: '+(times.due_at||'(trống)')+' → '+(changes.dueAt||'(trống)'));
                if('progress' in changes&&changes.progress!==Number(a.task.progress))audit.push('Tiến độ: '+a.task.progress+'% → '+changes.progress+'%');
                if(changes.attachment)audit.push('Đính kèm: '+changes.attachment.name);
                audit.push(...labelAudit);
                await history(c,id,user.id,'edit',audit.length?audit.join('; '):'Lưu công việc',assigneeIds?assigneeIds.filter(id=>!a.assignees.some(row=>Number(row.user_id)===Number(id))):[]);
                if(assigneeIds)await notifyRemoved(c,id,user.id,a.assignees.map(row=>row.user_id));
            });
        },
        async update(user, id, body) {
            return transaction(async c => {
                const a = await access(c,user,id,true);
                if (!(a.manage || a.owner || a.member)) throw fail('Không có quyền trao đổi.',403);
                if (['done','cancelled'].includes(a.task.status)) throw fail('Công việc đã kết thúc.');
                if (body.progress !== null && user.role !== 'admin') throw fail('Chỉ quản trị viên được cập nhật tiến độ.',403);
                if(body.parentId){
                    const [parent]=await c.execute('SELECT x.id,r.parent_id,d.update_id AS deleted_id FROM hrm_task_updates x LEFT JOIN hrm_task_comment_replies r ON r.update_id=x.id LEFT JOIN hrm_task_deleted_comments d ON d.update_id=x.id WHERE x.id=? AND x.task_id=? FOR UPDATE',[body.parentId,id]);
                    if(!parent.length || parent[0].parent_id || parent[0].deleted_id)throw fail('Không tìm thấy bình luận gốc.',404);
                }
                const [created]=await c.execute('INSERT INTO hrm_task_updates (task_id,user_id,message,progress) VALUES (?,?,?,?)', [id,user.id,body.message,body.progress]);
                if(body.parentId)await c.execute('INSERT INTO hrm_task_comment_replies (update_id,parent_id) VALUES (?,?)',[created.insertId,body.parentId]);
                if (body.progress !== null) await c.execute('UPDATE hrm_tasks SET progress=?,version=version+1 WHERE id=?', [body.progress,id]);
                const message=plainText(body.message)||'(không có nội dung văn bản)';
                const audit=(body.parentId?'Trả lời bình luận: ':'Bình luận: ')+message+(body.progress===null?'':'; Tiến độ: '+a.task.progress+'% → '+body.progress+'%');
                await history(c,id,user.id,'update',audit);
            });
        },
        async deleteComment(user,taskId,commentId) {
            return transaction(async c=>{
                await access(c,user,taskId,true);
                const [rows]=await c.execute('SELECT x.user_id,d.update_id AS deleted_id FROM hrm_task_updates x LEFT JOIN hrm_task_deleted_comments d ON d.update_id=x.id WHERE x.id=? AND x.task_id=? FOR UPDATE',[commentId,taskId]);
                if(!rows.length||rows[0].deleted_id)throw fail('Không tìm thấy bình luận.',404);
                if(Number(rows[0].user_id)!==Number(user.id))throw fail('Bạn chỉ có thể xóa bình luận của mình.',403);
                await c.execute('INSERT INTO hrm_task_deleted_comments (update_id,deleted_by) VALUES (?,?)',[commentId,user.id]);
                await c.execute("UPDATE hrm_task_updates SET message='',progress=NULL WHERE id=? AND task_id=?",[commentId,taskId]);
                await history(c,taskId,user.id,'comment_delete','Đã xóa bình luận');
            });
        },
        async transition(user, id, target, note) {
            return transaction(async c => {
                const a = await access(c,user,id,true), old = a.task.status;
                const transitions = {
                    new: ['doing','paused','cancelled','done'], doing: ['review','paused','cancelled','done'],
                    rework: ['doing','review','paused','cancelled','done'], review: ['done','rework','cancelled'],
                    paused: ['doing','cancelled','done'], done: [], cancelled: []
                };
                if (!transitions[old]?.includes(target)) throw fail('Chuyển trạng thái không hợp lệ.');
                if (target === 'review' ? !a.owner : ['done','rework','paused','cancelled'].includes(target) ? !a.manage : !(a.owner || a.manage)) throw fail('Bạn không có quyền thực hiện thao tác này.',403);
                if (['rework','paused','cancelled'].includes(target) && !note) throw fail('Vui lòng nhập lý do.');
                await c.execute('UPDATE hrm_tasks SET status=?,progress=?,version=version+1 WHERE id=?', [target,target === 'done' ? 100 : a.task.progress,id]);
                await history(c,id,user.id,'status','Trạng thái: '+statusNames[old]+' → '+statusNames[target]+(note ? '; Lý do: '+note : ''));
            });
        },
        async addDraftImage(user,image) {
            if(user.role!=='admin') {
                const [grants]=await pool.execute('SELECT 1 FROM hrm_task_permissions WHERE user_id=? LIMIT 1',[user.id]);
                if(!grants.length)throw fail('Không có quyền tạo công việc.',403);
            }
            const token=crypto.randomBytes(16).toString('hex');
            await pool.execute('INSERT INTO hrm_task_image_drafts (token,user_id,mime,bytes) VALUES (?,?,?,?)',[token,user.id,image.mime,image.bytes]);
            return token;
        },
        async draftImage(user,token) {
            const [rows]=await pool.execute('SELECT mime,bytes FROM hrm_task_image_drafts WHERE token=? AND user_id=?',[token,user.id]);
            if(!rows.length)throw fail('Không tìm thấy ảnh.',404);
            return rows[0];
        },
        async addImage(user,id,image) {
            return transaction(async c=>{
                const a=await access(c,user,id,true);
                if (!(a.manage || a.owner || a.member)) throw fail('Không có quyền tải ảnh.',403);
                if (['done','cancelled'].includes(a.task.status)) throw fail('Công việc đã kết thúc.');
                const [result]=await c.execute('INSERT INTO hrm_task_images (task_id,user_id,mime,bytes) VALUES (?,?,?,?)',[id,user.id,image.mime,image.bytes]);
                return result.insertId;
            });
        },
        async image(user,taskId,imageId) {
            await access(pool,user,taskId);
            const [rows]=await pool.execute('SELECT mime,bytes FROM hrm_task_images WHERE id=? AND task_id=?',[imageId,taskId]);
            if(!rows.length)throw fail('Không tìm thấy ảnh.',404);
            return rows[0];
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
