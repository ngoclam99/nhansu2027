'use strict';

module.exports = function createTagMccModel(dbPool) {
    const decodeHtmlEntities = value => String(value || '')
        .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCodePoint(Number.parseInt(code, 16)))
        .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Number(code)))
        .replace(/&(amp|lt|gt|quot|apos);/gi, (match, entity) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[entity.toLowerCase()]);

    const positiveIds = values => [...new Set((Array.isArray(values) ? values : [])
        .map(Number).filter(value => Number.isInteger(value) && value > 0))];

    async function queryByIds(table, columns, ids) {
        const normalized = positiveIds(ids);
        if (!normalized.length) return [];
        const placeholders = normalized.map(() => '?').join(',');
        const [rows] = await dbPool.execute(
            `SELECT ${columns} FROM ${table} WHERE id IN (${placeholders})`,
            normalized
        );
        return rows;
    }

    return {
        async ensureSchema() {
            await dbPool.execute(`CREATE TABLE IF NOT EXISTS hrm_classification_mcc (
                id INT NOT NULL AUTO_INCREMENT,
                id_department INT NOT NULL DEFAULT 0,
                id_group INT NOT NULL DEFAULT 0,
                tag_checkin INT NOT NULL DEFAULT 0,
                tag_checkout INT NOT NULL DEFAULT 0,
                target_type VARCHAR(30) NOT NULL DEFAULT '',
                start_date DATE NOT NULL,
                end_date DATE DEFAULT NULL,
                list_userid TEXT DEFAULT NULL,
                created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                KEY idx_mcc_department (id_department),
                KEY idx_mcc_group (id_group),
                KEY idx_mcc_scope_date (target_type, start_date, end_date)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
            await dbPool.execute(`INSERT INTO hrm_menus
                (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
                SELECT NULL, 'tag-mcc', 'Quản lý booking caddy', '/tag-mcc', 'clock', 'admin', 38, 1
                WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'tag-mcc' LIMIT 1)`);
        },

        async options(departmentId = 0) {
            const [departments] = await dbPool.execute(
                'SELECT id, title FROM hrm_department ORDER BY weight, title'
            );
            if (!(departmentId > 0)) return { departments, groups: [], classifications: [], employees: [] };
            const [[groups], [classifications], [profiles]] = await Promise.all([
                dbPool.execute('SELECT id, title FROM hrm_group WHERE id_department = ? ORDER BY title', [departmentId]),
                dbPool.execute(`SELECT id, title, note_c, id_symbol FROM hrm_classification
                    WHERE id_department = ? ORDER BY title, id_symbol`, [departmentId]),
                dbPool.execute(`SELECT user_id, employee_code, group_id FROM hrm_employee_profiles
                    WHERE department_id = ? ORDER BY employee_code`, [departmentId])
            ]);
            const users = await queryByIds('hrm_users', 'id, username, full_name, is_active', profiles.map(row => row.user_id));
            const profileMap = new Map(profiles.map(row => [Number(row.user_id), row]));
            return {
                departments,
                groups,
                classifications,
                employees: users.filter(row => Number(row.is_active) === 1).map(row => ({
                    id: Number(row.id),
                    username: row.username,
                    full_name: decodeHtmlEntities(row.full_name),
                    employee_code: profileMap.get(Number(row.id))?.employee_code || '',
                    group_id: Number(profileMap.get(Number(row.id))?.group_id || 0)
                })).sort((left, right) => left.full_name.localeCompare(right.full_name, 'vi'))
            };
        },

        async list() {
            const [rows] = await dbPool.execute(`SELECT id, id_department, id_group, tag_checkin,
                tag_checkout, target_type, start_date, end_date, list_userid, created_at, updated_at
                FROM hrm_classification_mcc ORDER BY start_date DESC, id DESC`);
            const departments = await queryByIds('hrm_department', 'id, title', rows.map(row => row.id_department));
            const groups = await queryByIds('hrm_group', 'id, title', rows.map(row => row.id_group));
            const tags = await queryByIds('hrm_classification', 'id, title, note_c, id_symbol', rows.flatMap(row => [row.tag_checkin, row.tag_checkout]));
            const userIds = rows.flatMap(row => String(row.list_userid || '').split(','));
            const users = await queryByIds('hrm_users', 'id, username, full_name', userIds);
            const departmentMap = new Map(departments.map(row => [Number(row.id), row.title]));
            const groupMap = new Map(groups.map(row => [Number(row.id), row.title]));
            const tagMap = new Map(tags.map(row => [Number(row.id), row]));
            const userMap = new Map(users.map(row => [Number(row.id), decodeHtmlEntities(row.full_name) || row.username]));
            return rows.map(row => ({
                ...row,
                department_name: departmentMap.get(Number(row.id_department)) || 'Không xác định',
                group_name: groupMap.get(Number(row.id_group)) || '',
                checkin: tagMap.get(Number(row.tag_checkin)) || null,
                checkout: tagMap.get(Number(row.tag_checkout)) || null,
                user_ids: positiveIds(String(row.list_userid || '').split(',')),
                user_names: positiveIds(String(row.list_userid || '').split(',')).map(id => userMap.get(id)).filter(Boolean)
            }));
        },

        async find(id) {
            const [rows] = await dbPool.execute('SELECT * FROM hrm_classification_mcc WHERE id = ? LIMIT 1', [id]);
            if (!rows[0]) return null;
            return { ...rows[0], user_ids: positiveIds(String(rows[0].list_userid || '').split(',')) };
        },

        async validateReferences(config) {
            const [departments, tags] = await Promise.all([
                queryByIds('hrm_department', 'id', [config.departmentId]),
                queryByIds('hrm_classification', 'id, id_department', [config.tagCheckin, config.tagCheckout])
            ]);
            if (!departments.length || tags.length !== 2 || tags.some(row => Number(row.id_department) !== config.departmentId)) return false;
            if (config.scope === 'groups') {
                const groups = await queryByIds('hrm_group', 'id, id_department', config.groupIds);
                if (groups.length !== config.groupIds.length || groups.some(row => Number(row.id_department) !== config.departmentId)) return false;
            }
            if (config.scope === 'individual') {
                const users = await queryByIds('hrm_users', 'id, is_active', config.userIds);
                if (users.length !== config.userIds.length || users.some(row => Number(row.is_active) !== 1)) return false;
                const placeholders = config.userIds.map(() => '?').join(',');
                const [profiles] = await dbPool.execute(`SELECT user_id FROM hrm_employee_profiles
                    WHERE department_id = ? AND user_id IN (${placeholders})`, [config.departmentId, ...config.userIds]);
                if (profiles.length !== config.userIds.length) return false;
            }
            return true;
        },

        async create(config) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                const groupIds = config.scope === 'groups' ? config.groupIds : [0];
                const userList = config.scope === 'individual' ? config.userIds.join(',') : '';
                for (const groupId of groupIds) {
                    await connection.execute(`INSERT INTO hrm_classification_mcc
                        (id_department, id_group, tag_checkin, tag_checkout, target_type, start_date, end_date, list_userid)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [config.departmentId, groupId, config.tagCheckin,
                        config.tagCheckout, config.scope, config.startDate, config.endDate, userList]);
                }
                await connection.commit();
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async update(config) {
            const groupId = config.scope === 'groups' ? config.groupIds[0] : 0;
            const userList = config.scope === 'individual' ? config.userIds.join(',') : '';
            return dbPool.execute(`UPDATE hrm_classification_mcc SET id_department = ?, id_group = ?,
                tag_checkin = ?, tag_checkout = ?, target_type = ?, start_date = ?, end_date = ?, list_userid = ?
                WHERE id = ?`, [config.departmentId, groupId, config.tagCheckin, config.tagCheckout,
                config.scope, config.startDate, config.endDate, userList, config.id]);
        },

        async delete(id) {
            return dbPool.execute('DELETE FROM hrm_classification_mcc WHERE id = ?', [id]);
        }
    };
};
