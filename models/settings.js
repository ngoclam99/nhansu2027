module.exports = function createSettingsModel(dbPool) {
    return {
        async getMenuOrientation(userId) {
            const [rows] = await dbPool.execute(
                `SELECT setting_value
                 FROM hrm_settings
                 WHERE user_id = ? AND setting_key = 'menu_orientation'
                 LIMIT 1`,
                [userId]
            );

            return rows[0]?.setting_value === 'horizontal'
                ? 'horizontal'
                : 'vertical';
        },

        async saveMenuOrientation(userId, orientation) {
            await dbPool.execute(
                `INSERT INTO hrm_settings
                    (user_id, setting_key, setting_value, description)
                 VALUES (?, 'menu_orientation', ?, 'Kiểu hiển thị menu')
                 ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
                [userId, orientation]
            );
        }
    };
};
