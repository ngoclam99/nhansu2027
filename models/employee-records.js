'use strict';

module.exports = function createEmployeeRecordsModel(dbPool) {
    const decodeHtmlEntities = value => String(value || '')
        .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCodePoint(Number.parseInt(code, 16)))
        .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Number(code)))
        .replace(/&(amp|lt|gt|quot|apos);/gi, (match, entity) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[entity.toLowerCase()]);
    const queryByIds = async (table, columns, ids) => {
        const uniqueIds = [...new Set(ids.map(Number).filter(Number.isInteger))];
        if (!uniqueIds.length) return [];
        const placeholders = uniqueIds.map(() => '?').join(',');
        const [rows] = await dbPool.execute(
            `SELECT ${columns} FROM ${table} WHERE id IN (${placeholders})`,
            uniqueIds
        );
        return rows;
    };

    return {
        async ensureSchema() {
            await dbPool.execute(`CREATE TABLE IF NOT EXISTS hrm_record_categories (
                id INT NOT NULL AUTO_INCREMENT,
                title VARCHAR(255) NOT NULL DEFAULT '',
                description TEXT DEFAULT NULL,
                color VARCHAR(30) NOT NULL DEFAULT '',
                icon VARCHAR(100) NOT NULL DEFAULT '',
                weight INT NOT NULL DEFAULT 0,
                status TINYINT NOT NULL DEFAULT 1,
                PRIMARY KEY (id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
            await dbPool.execute(`CREATE TABLE IF NOT EXISTS hrm_employee_records (
                id INT NOT NULL AUTO_INCREMENT,
                userid INT NOT NULL DEFAULT 0,
                category_id INT NOT NULL DEFAULT 0,
                title VARCHAR(500) NOT NULL DEFAULT '',
                content TEXT DEFAULT NULL,
                note TEXT DEFAULT NULL,
                record_time INT NOT NULL DEFAULT 0,
                status TINYINT NOT NULL DEFAULT 1,
                created_by INT NOT NULL DEFAULT 0,
                approved_by INT NOT NULL DEFAULT 0,
                addtime INT NOT NULL DEFAULT 0,
                updatetime INT NOT NULL DEFAULT 0,
                PRIMARY KEY (id),
                KEY idx_record_user_time (userid, record_time),
                KEY idx_record_category (category_id),
                KEY idx_record_status (status)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
            await dbPool.execute(
                `INSERT INTO hrm_record_categories (title, description, color, icon, weight, status)
                 SELECT ?, ?, ?, ?, ?, 1 WHERE NOT EXISTS
                 (SELECT 1 FROM hrm_record_categories WHERE title = ? LIMIT 1)`,
                ['Khen thưởng', 'Quyết định khen thưởng nhân viên', '#16a34a', 'award', 10, 'Khen thưởng']
            );
            await dbPool.execute(
                `INSERT INTO hrm_record_categories (title, description, color, icon, weight, status)
                 SELECT ?, ?, ?, ?, ?, 1 WHERE NOT EXISTS
                 (SELECT 1 FROM hrm_record_categories WHERE title = ? LIMIT 1)`,
                ['Kỷ luật', 'Quyết định kỷ luật nhân viên', '#dc2626', 'warning', 20, 'Kỷ luật']
            );
            await dbPool.execute(
                `INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
                 SELECT NULL, 'employee-records', 'Khen thưởng - kỷ luật', '/employee-records', 'chart', 'admin', 65, 1
                 WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'employee-records' LIMIT 1)`
            );
        },

        async list(filters = {}) {
            const conditions = ['status = 1'];
            const parameters = [];
            const keyword = String(filters.keyword || '').trim();
            const employeeId = Number(filters.userid);
            const categoryId = Number(filters.category_id);
            const departmentId = Number(filters.department_id);
            if (keyword) {
                conditions.push('(title LIKE ? OR content LIKE ? OR note LIKE ?)');
                parameters.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
            }
            if (employeeId > 0) { conditions.push('userid = ?'); parameters.push(employeeId); }
            if (categoryId > 0) { conditions.push('category_id = ?'); parameters.push(categoryId); }
            if (filters.start_date && /^\d{4}-\d{2}-\d{2}$/.test(filters.start_date)) {
                conditions.push('record_time >= ?'); parameters.push(Math.floor(new Date(`${filters.start_date}T00:00:00`).getTime() / 1000));
            }
            if (filters.end_date && /^\d{4}-\d{2}-\d{2}$/.test(filters.end_date)) {
                conditions.push('record_time <= ?'); parameters.push(Math.floor(new Date(`${filters.end_date}T23:59:59`).getTime() / 1000));
            }
            if (departmentId > 0) {
                const [profiles] = await dbPool.execute('SELECT user_id FROM hrm_employee_profiles WHERE department_id = ?', [departmentId]);
                const ids = profiles.map(row => Number(row.user_id));
                if (!ids.length) return { records: [], total: 0, page: 1, limit: 20, totalPages: 0 };
                conditions.push(`userid IN (${ids.map(() => '?').join(',')})`);
                parameters.push(...ids);
            }
            const where = conditions.join(' AND ');
            const [[countRow]] = await dbPool.execute(`SELECT COUNT(*) AS total FROM hrm_employee_records WHERE ${where}`, parameters);
            const limit = filters.export === '1'
                ? 10000
                : Math.min(Math.max(Number(filters.limit) || 20, 1), 100);
            const page = Math.max(Number(filters.page) || 1, 1);
            const offset = (page - 1) * limit;
            const sort = ['record_time ASC', 'addtime DESC', 'addtime ASC'].includes(filters.sort)
                ? filters.sort : 'record_time DESC';
            const [records] = await dbPool.execute(
                `SELECT id, userid, category_id, title, content, note, record_time, created_by, addtime, updatetime
                 FROM hrm_employee_records WHERE ${where} ORDER BY ${sort} LIMIT ? OFFSET ?`,
                [...parameters, limit, offset]
            );
            const users = (await queryByIds('hrm_users', 'id, username, full_name', records.flatMap(row => [row.userid, row.created_by])))
                .map(row => ({ ...row, full_name: decodeHtmlEntities(row.full_name) }));
            const categories = await queryByIds('hrm_record_categories', 'id, title, color, icon', records.map(row => row.category_id));
            const userMap = new Map(users.map(row => [Number(row.id), row]));
            const categoryMap = new Map(categories.map(row => [Number(row.id), row]));
            const userIds = [...new Set(records.map(row => Number(row.userid)))];
            let profiles = [];
            if (userIds.length) {
                const placeholders = userIds.map(() => '?').join(',');
                [profiles] = await dbPool.execute(`SELECT user_id, employee_code, department_id FROM hrm_employee_profiles WHERE user_id IN (${placeholders})`, userIds);
            }
            const profileMap = new Map(profiles.map(row => [Number(row.user_id), row]));
            const departments = await queryByIds('hrm_department', 'id, title', profiles.map(row => row.department_id));
            const departmentMap = new Map(departments.map(row => [Number(row.id), row.title]));
            return {
                records: records.map(row => ({
                    ...row,
                    employee: userMap.get(Number(row.userid)) || null,
                    creator: userMap.get(Number(row.created_by)) || null,
                    category: categoryMap.get(Number(row.category_id)) || null,
                    employee_code: profileMap.get(Number(row.userid))?.employee_code || '',
                    department: departmentMap.get(Number(profileMap.get(Number(row.userid))?.department_id)) || 'Chưa phân phòng ban'
                })),
                total: Number(countRow.total || 0), page, limit,
                totalPages: Math.ceil(Number(countRow.total || 0) / limit)
            };
        },

        async lookups() {
            const [roles] = await dbPool.execute("SELECT id FROM hrm_roles WHERE role_key = 'employee' LIMIT 1");
            const [users] = roles[0]
                ? await dbPool.execute('SELECT id, username, full_name FROM hrm_users WHERE role_id = ? AND is_active = 1 ORDER BY full_name', [roles[0].id])
                : [[]];
            const userIds = users.map(row => Number(row.id));
            let profiles = [];
            if (userIds.length) {
                const placeholders = userIds.map(() => '?').join(',');
                [profiles] = await dbPool.execute(
                    `SELECT user_id, employee_code, department_id FROM hrm_employee_profiles WHERE user_id IN (${placeholders})`,
                    userIds
                );
            }
            const profileMap = new Map(profiles.map(row => [Number(row.user_id), row]));
            const [departments] = await dbPool.execute('SELECT id, title FROM hrm_department ORDER BY weight, title');
            const [categories] = await dbPool.execute('SELECT id, title, color FROM hrm_record_categories WHERE status = 1 ORDER BY weight, title');
            const [stats] = await dbPool.execute('SELECT category_id, COUNT(*) AS total FROM hrm_employee_records WHERE status = 1 GROUP BY category_id');
            return {
                employees: users.map(row => ({
                    ...row,
                    full_name: decodeHtmlEntities(row.full_name),
                    employee_code: profileMap.get(Number(row.id))?.employee_code || '',
                    department_id: profileMap.get(Number(row.id))?.department_id || 0
                })),
                departments,
                categories,
                stats
            };
        },

        async find(id) {
            const [rows] = await dbPool.execute('SELECT * FROM hrm_employee_records WHERE id = ? AND status = 1 LIMIT 1', [id]);
            return rows[0] || null;
        },
        async categoryExists(id) {
            const [rows] = await dbPool.execute('SELECT id FROM hrm_record_categories WHERE id = ? AND status = 1 LIMIT 1', [id]);
            return rows.length > 0;
        },
        async employeeExists(id) {
            const [rows] = await dbPool.execute('SELECT id FROM hrm_users WHERE id = ? AND is_active = 1 LIMIT 1', [id]);
            return rows.length > 0;
        },
        async create(record) {
            const now = Math.floor(Date.now() / 1000);
            const c=await dbPool.getConnection();
            try { await c.beginTransaction();const [result] = await c.execute(`INSERT INTO hrm_employee_records
                (userid, category_id, title, content, note, record_time, status, created_by, approved_by, addtime, updatetime)
                VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
                [record.userId, record.categoryId, record.title, record.content, record.note, record.recordTime, record.adminId, record.adminId, now, now]);
                await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'record','Bạn có quyết định nhân sự mới','/home' FROM hrm_users WHERE id=? AND is_active=1 AND id<>?",[record.adminId,record.userId,record.adminId]);
                await c.commit();return result;
            } catch(error) {await c.rollback();throw error;} finally {c.release();}
        },
        async update(record) {
            const c=await dbPool.getConnection();
            try {await c.beginTransaction();const [previous]=await c.execute('SELECT userid FROM hrm_employee_records WHERE id=? AND status=1 FOR UPDATE',[record.id]);
                const result=await c.execute(`UPDATE hrm_employee_records SET userid = ?, category_id = ?, title = ?, content = ?, note = ?, record_time = ?, updatetime = ? WHERE id = ? AND status = 1`,
                [record.userId, record.categoryId, record.title, record.content, record.note, record.recordTime, Math.floor(Date.now() / 1000), record.id]);
                if(previous.length)for(const id of new Set([Number(previous[0].userid),record.userId]))await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'record','Quyết định nhân sự liên quan đến bạn đã được cập nhật','/home' FROM hrm_users WHERE id=? AND is_active=1 AND id<>?",[record.adminId,id,record.adminId]);
                await c.commit();return result;
            } catch(error) {await c.rollback();throw error;} finally {c.release();}
        },
        async delete(id,actorId) {
            const c=await dbPool.getConnection();
            try {await c.beginTransaction();await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT u.id,?,'record','Quyết định nhân sự liên quan đến bạn đã bị xóa','/home' FROM hrm_employee_records r JOIN hrm_users u ON u.id=r.userid WHERE r.id=? AND r.status=1 AND u.is_active=1 AND u.id<>?",[actorId,id,actorId]);
                const result=await c.execute('UPDATE hrm_employee_records SET status = 0, updatetime = ? WHERE id = ?', [Math.floor(Date.now() / 1000), id]);await c.commit();return result;
            } catch(error) {await c.rollback();throw error;} finally {c.release();}
        }
    };
};
