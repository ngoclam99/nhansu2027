module.exports = function createAccountModel(dbPool) {
    return {
        async list() {
            const [rows] = await dbPool.execute(
                `SELECT u.id, u.username, u.full_name, u.role_id, u.is_active,
                        r.role_key AS role
                 FROM hrm_users AS u
                 INNER JOIN hrm_roles AS r ON r.id = u.role_id
                 ORDER BY u.id`
            );

            return rows;
        },

        async listRoles() {
            const [rows] = await dbPool.execute(
                'SELECT id, role_key FROM hrm_roles ORDER BY id'
            );

            return rows;
        },

        async roleExists(roleId) {
            const [rows] = await dbPool.execute(
                'SELECT id FROM hrm_roles WHERE id = ? LIMIT 1',
                [roleId]
            );

            return rows.length > 0;
        },

        async usernameExists(username, exceptId = null) {
            const query = exceptId === null
                ? 'SELECT id FROM hrm_users WHERE username = ? LIMIT 1'
                : 'SELECT id FROM hrm_users WHERE username = ? AND id <> ? LIMIT 1';
            const parameters = exceptId === null
                ? [username]
                : [username, exceptId];
            const [rows] = await dbPool.execute(query, parameters);

            return rows.length > 0;
        },

        async create(account) {
            const [result] = await dbPool.execute(
                `INSERT INTO hrm_users
                    (username, full_name, password_hash, role_id, is_active)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    account.username,
                    account.fullName,
                    account.passwordHash,
                    account.roleId,
                    account.isActive
                ]
            );

            return result;
        },

        async findForUpdate(accountId) {
            const [rows] = await dbPool.execute(
                `SELECT u.username, u.role_id, u.is_active, r.role_key AS role
                 FROM hrm_users AS u
                 INNER JOIN hrm_roles AS r ON r.id = u.role_id
                 WHERE u.id = ?
                 LIMIT 1`,
                [accountId]
            );

            return rows[0] || null;
        },

        async findForDeactivation(accountId) {
            const [rows] = await dbPool.execute(
                `SELECT r.role_key AS role, u.is_active
                 FROM hrm_users AS u
                 INNER JOIN hrm_roles AS r ON r.id = u.role_id
                 WHERE u.id = ?
                 LIMIT 1`,
                [accountId]
            );

            return rows[0] || null;
        },

        async countActiveAdmins() {
            const [rows] = await dbPool.execute(
                `SELECT COUNT(*) AS total
                 FROM hrm_users AS u
                 INNER JOIN hrm_roles AS r ON r.id = u.role_id
                 WHERE u.is_active = 1 AND r.role_key = 'admin'`
            );

            return Number(rows[0]?.total || 0);
        },

        async update(account) {
            if (account.passwordHash) {
                await dbPool.execute(
                    `UPDATE hrm_users
                     SET username = ?, full_name = ?, password_hash = ?,
                         role_id = ?, is_active = ?
                     WHERE id = ?`,
                    [
                        account.username,
                        account.fullName,
                        account.passwordHash,
                        account.roleId,
                        account.isActive,
                        account.accountId
                    ]
                );

                return;
            }

            await dbPool.execute(
                `UPDATE hrm_users
                 SET username = ?, full_name = ?, role_id = ?, is_active = ?
                 WHERE id = ?`,
                [
                    account.username,
                    account.fullName,
                    account.roleId,
                    account.isActive,
                    account.accountId
                ]
            );
        },

        async deactivate(accountId) {
            const [result] = await dbPool.execute(
                'UPDATE hrm_users SET is_active = 0 WHERE id = ?',
                [accountId]
            );

            return result;
        }
    };
};
