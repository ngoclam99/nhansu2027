module.exports = function createUserModel(dbPool) {
    return {
        async findActiveByUsername(username) {
            const [rows] = await dbPool.execute(
                `SELECT u.id, u.username, u.full_name, u.password_hash,
                        r.role_key AS role,
                        COALESCE(s.setting_value, 'vertical') AS menu_orientation
                 FROM hrm_users AS u
                 INNER JOIN hrm_roles AS r ON r.id = u.role_id
                 LEFT JOIN hrm_settings AS s
                    ON s.user_id = u.id
                    AND s.setting_key = 'menu_orientation'
                 WHERE u.username = ? AND u.is_active = 1
                 LIMIT 1`,
                [username]
            );

            return rows[0] || null;
        }
    };
};
