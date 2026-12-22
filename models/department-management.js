'use strict';

module.exports = function createDepartmentManagementModel(dbPool) {
    const parseAdminIds = value => {
        if (Array.isArray(value)) return value.map(Number).filter(Number.isInteger);

        try {
            const parsed = value ? JSON.parse(value) : [];
            return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isInteger) : [];
        } catch {
            return [];
        }
    };

    return {
        async list() {
            const [rows] = await dbPool.execute(
                `SELECT d.id, d.title, d.alias, d.addtime, d.weight, d.list_admin,
                        COALESCE(g.group_count, 0) AS group_count,
                        COALESCE(c.classification_count, 0) AS classification_count
                 FROM hrm_department AS d
                 LEFT JOIN (
                     SELECT id_department, COUNT(*) AS group_count
                     FROM hrm_group
                     GROUP BY id_department
                 ) AS g ON g.id_department = d.id
                 LEFT JOIN (
                     SELECT id_department, COUNT(*) AS classification_count
                     FROM hrm_classification
                     GROUP BY id_department
                 ) AS c ON c.id_department = d.id
                 ORDER BY d.weight, d.id`
            );

            const departments = rows.map(row => ({
                ...row,
                admin_ids: parseAdminIds(row.list_admin),
                group_count: Number(row.group_count || 0),
                classification_count: Number(row.classification_count || 0)
            }));
            const assignedIds = [...new Set(departments.flatMap(row => row.admin_ids))];
            const assignedUsers = new Map();

            if (assignedIds.length) {
                const placeholders = assignedIds.map(() => '?').join(', ');
                const [users] = await dbPool.execute(
                    `SELECT id, username, full_name
                     FROM hrm_users
                     WHERE id IN (${placeholders})`,
                    assignedIds
                );
                users.forEach(user => assignedUsers.set(Number(user.id), user));
            }

            return departments.map(row => ({
                id: row.id,
                title: row.title,
                alias: row.alias,
                addtime: row.addtime,
                weight: row.weight,
                group_count: row.group_count,
                classification_count: row.classification_count,
                admin_ids: row.admin_ids,
                assigned_admins: row.admin_ids
                    .map(id => assignedUsers.get(id))
                    .filter(Boolean)
            }));
        },

        async find(departmentId) {
            const [rows] = await dbPool.execute(
                `SELECT id, title, alias, addtime, weight
                 FROM hrm_department
                 WHERE id = ?
                 LIMIT 1`,
                [departmentId]
            );

            return rows[0] || null;
        },

        async listDepartmentAccounts(departmentId) {
            const [rows] = await dbPool.execute(
                `SELECT u.id, u.username, u.full_name, p.employee_code
                 FROM hrm_users AS u
                 INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                 WHERE p.department_id = ? AND u.is_active = 1
                 ORDER BY u.full_name, u.username`,
                [departmentId]
            );

            return rows;
        },

        async validDepartmentAccountIds(departmentId, ids) {
            if (!ids.length) return [];
            const placeholders = ids.map(() => '?').join(', ');
            const [rows] = await dbPool.execute(
                `SELECT u.id
                 FROM hrm_users AS u
                 INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                 WHERE p.department_id = ? AND u.is_active = 1
                   AND u.id IN (${placeholders})`,
                [departmentId, ...ids]
            );

            return rows.map(row => Number(row.id));
        },

        async updateAdmins(departmentId, adminIds) {
            const [result] = await dbPool.execute(
                'UPDATE hrm_department SET list_admin = ? WHERE id = ?',
                [adminIds.length ? JSON.stringify(adminIds) : null, departmentId]
            );

            return result;
        },

        async create(department) {
            const connection = await dbPool.getConnection();

            try {
                await connection.beginTransaction();
                const [[weightRow]] = await connection.execute(
                    'SELECT COALESCE(MAX(weight), 0) + 1 AS next_weight FROM hrm_department FOR UPDATE'
                );
                const [result] = await connection.execute(
                    `INSERT INTO hrm_department (title, alias, addtime, weight)
                     VALUES (?, ?, ?, ?)`,
                    [department.title, department.alias, department.addtime, Number(weightRow.next_weight)]
                );
                await connection.commit();

                return result;
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async update(department) {
            const [result] = await dbPool.execute(
                `UPDATE hrm_department
                 SET title = ?, alias = ?
                 WHERE id = ?`,
                [department.title, department.alias, department.id]
            );

            return result;
        },

        async countGroups(departmentId) {
            const [rows] = await dbPool.execute(
                'SELECT COUNT(*) AS total FROM hrm_group WHERE id_department = ?',
                [departmentId]
            );

            return Number(rows[0]?.total || 0);
        },

        async listDepartmentGroups(departmentId) {
            const [rows] = await dbPool.execute(
                `SELECT g.id, g.title, COUNT(p.user_id) AS employee_count
                 FROM hrm_group AS g
                 LEFT JOIN hrm_employee_profiles AS p ON p.group_id = g.id
                 WHERE g.id_department = ?
                 GROUP BY g.id, g.title
                 ORDER BY g.id DESC`,
                [departmentId]
            );

            return rows.map(row => ({
                id: Number(row.id),
                title: row.title,
                employee_count: Number(row.employee_count || 0)
            }));
        },

        async listDepartmentClassifications(departmentId) {
            const [rows] = await dbPool.execute(
                `SELECT id, title, note_c, id_symbol
                 FROM hrm_classification
                 WHERE id_department = ?
                 ORDER BY id DESC`,
                [departmentId]
            );

            return rows.map(row => ({
                id: Number(row.id),
                title: row.title,
                note: row.note_c,
                symbol: row.id_symbol
            }));
        },

        async delete(departmentId) {
            const [result] = await dbPool.execute(
                'DELETE FROM hrm_department WHERE id = ?',
                [departmentId]
            );

            return result;
        },

        async reorder(ids) {
            const connection = await dbPool.getConnection();

            try {
                await connection.beginTransaction();

                for (let index = 0; index < ids.length; index += 1) {
                    await connection.execute(
                        'UPDATE hrm_department SET weight = ? WHERE id = ?',
                        [index + 1, ids[index]]
                    );
                }

                await connection.commit();
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        }
    };
};
