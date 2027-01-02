module.exports = function createUserModel(dbPool) {
    const selectUser = `SELECT u.id, u.username, u.full_name, u.password_hash,
                               CASE WHEN r.role_key = 'admin' THEN 'admin' ELSE 'employee' END AS role,
                               r.role_key AS role_key, r.name AS role_name, p.avatar_url,
                               COALESCE(s.setting_value, 'vertical') AS menu_orientation
                        FROM hrm_users AS u
                        INNER JOIN hrm_roles AS r ON r.id = u.role_id
                        LEFT JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                        LEFT JOIN hrm_settings AS s
                           ON s.user_id = u.id
                           AND s.setting_key = 'menu_orientation'`;

    return {
        async findActiveByUsername(username) {
            const [rows] = await dbPool.execute(
                `${selectUser}
                 WHERE u.username = ? AND u.is_active = 1 LIMIT 1`,
                [username]
            );

            return rows[0] || null;
        },

        async findActiveByGoogleSub(googleSub) {
            const [rows] = await dbPool.execute(
                `${selectUser}
                 WHERE u.google_sub = ? AND u.is_active = 1 LIMIT 1`,
                [googleSub]
            );

            return rows[0] || null;
        },

        async signInWithGoogle(profile, createPasswordHash) {
            const connection = await dbPool.getConnection();

            try {
                await connection.beginTransaction();
                const [linkedUsers] = await connection.execute(
                    'SELECT id, is_active FROM hrm_users WHERE google_sub = ? LIMIT 1 FOR UPDATE',
                    [profile.googleSub]
                );
                let userId = Number(linkedUsers[0]?.id || 0);

                if (linkedUsers[0] && !Number(linkedUsers[0].is_active)) {
                    const error = new Error('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
                    error.code = 'GOOGLE_ACCOUNT_DISABLED';
                    throw error;
                }

                if (!userId) {
                    const [emailUsers] = await connection.execute(
                        `SELECT u.id, u.is_active
                         FROM hrm_users AS u
                         INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                         INNER JOIN hrm_roles AS r ON r.id = u.role_id
                         WHERE p.email = ? AND r.role_key <> 'admin'
                         LIMIT 1 FOR UPDATE`,
                        [profile.email]
                    );

                    if (emailUsers[0]) {
                        if (!Number(emailUsers[0].is_active)) {
                            const error = new Error('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
                            error.code = 'GOOGLE_ACCOUNT_DISABLED';
                            throw error;
                        }
                        userId = Number(emailUsers[0].id);
                        await connection.execute(
                            'UPDATE hrm_users SET google_sub = ?, full_name = ? WHERE id = ?',
                            [profile.googleSub, profile.fullName, userId]
                        );
                    } else {
                        const [roles] = await connection.execute(
                            "SELECT id FROM hrm_roles WHERE role_key = 'employee' LIMIT 1"
                        );
                        if (!roles[0]) throw new Error('Chưa cấu hình vai trò nhân viên trong hệ thống.');

                        const localPart = profile.email.split('@')[0]
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '')
                            .replace(/[^a-zA-Z0-9_.-]/g, '')
                            .slice(0, 70) || 'google-user';
                        let username = localPart;
                        let suffix = 1;
                        while (true) {
                            const [duplicates] = await connection.execute(
                                'SELECT id FROM hrm_users WHERE username = ? LIMIT 1',
                                [username]
                            );
                            if (!duplicates.length) break;
                            suffix += 1;
                            username = `${localPart.slice(0, 70 - String(suffix).length)}-${suffix}`;
                        }

                        const [userResult] = await connection.execute(
                            `INSERT INTO hrm_users
                                (username, full_name, password_hash, role_id, is_active, google_sub)
                             VALUES (?, ?, ?, ?, 1, ?)`,
                            [username, profile.fullName, createPasswordHash(), roles[0].id, profile.googleSub]
                        );
                        userId = Number(userResult.insertId);
                        await connection.execute(
                            `INSERT INTO hrm_employee_profiles
                                (user_id, employee_code, email, gender, department_id, group_id,
                                 position, phone, mcc_id, notes, add_to_mcc_devices,
                                 sync_to_mcc, mcc_device_ids)
                             VALUES (?, ?, ?, 'N', 0, 0, '', '', '', '', 0, 0, '[]')`,
                            [userId, `GOOGLE-${String(userId).padStart(6, '0')}`, profile.email]
                        );
                    }
                }

                await connection.commit();
                const [rows] = await connection.execute(
                    `${selectUser} WHERE u.id = ? AND u.is_active = 1 LIMIT 1`,
                    [userId]
                );
                return rows[0] || null;
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        }
    };
};
