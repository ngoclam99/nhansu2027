'use strict';

module.exports = function createEmployeeProfileModel(dbPool) {
    const decodeHtmlEntities = value => String(value || '')
        .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCodePoint(Number.parseInt(code, 16)))
        .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Number(code)))
        .replace(/&(amp|lt|gt|quot|apos);/gi, (match, entity) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[entity.toLowerCase()]);
    const asDate = value => value instanceof Date ? value.toISOString().slice(0, 10) : (value ? String(value).slice(0, 10) : '');

    return {
        async ensureSchema() {
            const [columns] = await dbPool.execute(`SELECT COLUMN_NAME FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hrm_employee_profiles'
                AND COLUMN_NAME = 'work_history' LIMIT 1`);
            if (!columns.length) await dbPool.execute('ALTER TABLE hrm_employee_profiles ADD COLUMN work_history TEXT DEFAULT NULL AFTER notes');
            await dbPool.execute(`CREATE TABLE IF NOT EXISTS hrm_employee_profile_images (
                id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                user_id INT UNSIGNED NOT NULL,
                mime VARCHAR(32) NOT NULL,
                bytes MEDIUMBLOB NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                KEY idx_profile_image_user (user_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        },
        async find(userId) {
            const [users] = await dbPool.execute("SELECT u.id, u.username, u.full_name, u.is_active FROM hrm_users u JOIN hrm_roles r ON r.id = u.role_id WHERE u.id = ? AND r.role_key IN ('employee', 'admin') LIMIT 1", [userId]);
            if (!users[0]) return null;
            const [profiles] = await dbPool.execute(`SELECT employee_code, email, gender, birthday, department_id, group_id,
                position, phone, mcc_id, starting_date, notes, work_history, avatar_url FROM hrm_employee_profiles WHERE user_id = ? LIMIT 1`, [userId]);
            const profile = profiles[0] || {};
            const departmentId = Number(profile.department_id || 0);
            const groupId = Number(profile.group_id || 0);
            const [departmentResult, groupResult] = await Promise.all([
                departmentId ? dbPool.execute('SELECT title FROM hrm_department WHERE id = ? LIMIT 1', [departmentId]) : Promise.resolve([[]]),
                groupId ? dbPool.execute('SELECT title FROM hrm_group WHERE id = ? LIMIT 1', [groupId]) : Promise.resolve([[]])
            ]);
            return {
                ...users[0], ...profile,
                full_name: decodeHtmlEntities(users[0].full_name),
                birthday: asDate(profile.birthday), starting_date: asDate(profile.starting_date),
                department_name: departmentResult[0][0]?.title || 'Chưa phân phòng ban',
                group_name: groupResult[0][0]?.title || 'Chưa phân tổ/nhóm'
            };
        },
        async updateAvatar(userId, avatarUrl) {
            const [result] = await dbPool.execute('UPDATE hrm_employee_profiles SET avatar_url = ? WHERE user_id = ?', [avatarUrl, userId]);
            return result.affectedRows;
        },
        async addImage(userId, mime, bytes) {
            const [result] = await dbPool.execute('INSERT INTO hrm_employee_profile_images (user_id, mime, bytes) VALUES (?, ?, ?)', [userId, mime, bytes]);
            return result.insertId;
        },
        async findImage(userId, imageId) {
            const [rows] = await dbPool.execute('SELECT mime, bytes FROM hrm_employee_profile_images WHERE user_id = ? AND id = ?', [userId, imageId]);
            return rows[0];
        },
        async updateWorkHistory(userId, workHistory, actorId) {
            const c=await dbPool.getConnection();
            try { await c.beginTransaction();const [result]=await c.execute('UPDATE hrm_employee_profiles SET work_history = ? WHERE user_id = ?', [workHistory,userId]);
                if(result.changedRows)await c.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'profile','Thông tin quá trình làm việc của bạn đã được cập nhật','/home' FROM hrm_users WHERE id=? AND is_active=1 AND id<>?",[actorId,userId,actorId]);
                await c.commit();return result;
            } catch(error) {await c.rollback();throw error;} finally {c.release();}
        }
    };
};
