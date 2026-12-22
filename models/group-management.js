'use strict';

module.exports = function createGroupManagementModel(dbPool) {
    return {
        async list(departmentId = 0) {
            const parameters = [];
            let whereClause = '';

            if (departmentId > 0) {
                whereClause = 'WHERE g.id_department = ?';
                parameters.push(departmentId);
            }

            const [rows] = await dbPool.execute(
                `SELECT g.id, g.title, g.id_department,
                        d.title AS department_title
                 FROM hrm_group AS g
                 LEFT JOIN hrm_department AS d ON d.id = g.id_department
                 ${whereClause}
                 ORDER BY g.id DESC`,
                parameters
            );

            return rows;
        },

        async listDepartments() {
            const [rows] = await dbPool.execute(
                'SELECT id, title FROM hrm_department ORDER BY weight, title'
            );

            return rows;
        },

        async find(groupId) {
            const [rows] = await dbPool.execute(
                `SELECT id, title, id_department
                 FROM hrm_group
                 WHERE id = ?
                 LIMIT 1`,
                [groupId]
            );

            return rows[0] || null;
        },

        async departmentExists(departmentId) {
            const [rows] = await dbPool.execute(
                'SELECT id FROM hrm_department WHERE id = ? LIMIT 1',
                [departmentId]
            );

            return rows.length > 0;
        },

        async create(group) {
            const [result] = await dbPool.execute(
                'INSERT INTO hrm_group (title, id_department) VALUES (?, ?)',
                [group.title, group.departmentId]
            );

            return result;
        },

        async update(group) {
            const [result] = await dbPool.execute(
                `UPDATE hrm_group
                 SET title = ?, id_department = ?
                 WHERE id = ?`,
                [group.title, group.departmentId, group.id]
            );

            return result;
        },

        async countEmployees(groupId) {
            const [rows] = await dbPool.execute(
                'SELECT COUNT(*) AS total FROM hrm_employee_profiles WHERE group_id = ?',
                [groupId]
            );

            return Number(rows[0]?.total || 0);
        },

        async delete(groupId) {
            const [result] = await dbPool.execute(
                'DELETE FROM hrm_group WHERE id = ?',
                [groupId]
            );

            return result;
        }
    };
};
