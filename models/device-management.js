'use strict';

module.exports = function createDeviceManagementModel(dbPool) {
    function parseDeviceIds(value) {
        if (Array.isArray(value)) return value.map(Number).filter(Number.isInteger);
        try {
            const decoded = JSON.parse(String(value || '[]'));
            return Array.isArray(decoded) ? decoded.map(Number).filter(Number.isInteger) : [];
        } catch {
            return String(value || '').split(',').map(Number).filter(Number.isInteger);
        }
    }

    return {
        async ensureMenu() {
            await dbPool.execute(`INSERT INTO hrm_menus
                (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
                SELECT NULL, 'device-management', 'Quản lý thiết bị MCC', '/devices', 'clock', 'admin', 39, 1
                WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'device-management' LIMIT 1)`);
            await dbPool.execute(`INSERT INTO hrm_menus
                (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
                SELECT NULL, 'zkteco-control', 'Điều khiển máy ZKTeco', '/devices/zk-control', 'clock', 'admin', 40, 1
                WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'zkteco-control' LIMIT 1)`);
        },

        async list() {
            const [rows] = await dbPool.execute(`SELECT id, device_name, device_ip, resolved_ip,
                device_port, device_type, sync_enabled, get_user, notes, status, is_active,
                connection_status, last_seen, created_at, updated_at
                FROM hrm_api_attendance_devices ORDER BY id DESC`);
            return rows;
        },

        async find(id) {
            const [rows] = await dbPool.execute(`SELECT id, device_name, device_ip, resolved_ip,
                device_port, device_type, sync_enabled, get_user, notes, status, is_active,
                connection_status, last_seen, created_at, updated_at
                FROM hrm_api_attendance_devices WHERE id = ? LIMIT 1`, [id]);
            return rows[0] || null;
        },

        async findConnection(id) {
            const [rows] = await dbPool.execute(`SELECT id, device_name, device_ip, resolved_ip,
                device_port, device_password, device_type, is_active
                FROM hrm_api_attendance_devices WHERE id = ? LIMIT 1`, [id]);
            return rows[0] || null;
        },

        async duplicateExists(device) {
            const [rows] = await dbPool.execute(`SELECT id FROM hrm_api_attendance_devices
                WHERE device_ip = ? AND device_port = ? AND id <> ? LIMIT 1`,
            [device.deviceIp, device.devicePort, device.id || 0]);
            return rows.length > 0;
        },

        async create(device) {
            const [result] = await dbPool.execute(`INSERT INTO hrm_api_attendance_devices
                (device_name, device_ip, resolved_ip, device_port, device_password, device_type,
                sync_enabled, get_user, notes, status, is_active, connection_status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, '', NOW(), NOW())`, [device.deviceName,
                device.deviceIp, device.resolvedIp, device.devicePort, device.devicePassword,
                device.deviceType, device.syncEnabled, device.getUser, device.notes, device.isActive]);
            return result;
        },

        async update(device) {
            const passwordSql = device.devicePassword ? ', device_password = ?' : '';
            const parameters = [device.deviceName, device.deviceIp, device.resolvedIp,
                device.devicePort, device.deviceType, device.syncEnabled, device.getUser,
                device.notes, device.isActive];
            if (device.devicePassword) parameters.push(device.devicePassword);
            parameters.push(device.id);
            const [result] = await dbPool.execute(`UPDATE hrm_api_attendance_devices SET
                device_name = ?, device_ip = ?, resolved_ip = ?, device_port = ?, device_type = ?,
                sync_enabled = ?, get_user = ?, notes = ?, is_active = ?${passwordSql}, updated_at = NOW()
                WHERE id = ?`, parameters);
            return result;
        },

        async updateConnection(id, connected) {
            await dbPool.execute(`UPDATE hrm_api_attendance_devices
                SET connection_status = ?, last_seen = CASE WHEN ? = 1 THEN NOW() ELSE last_seen END,
                    updated_at = NOW() WHERE id = ?`, [connected ? 'connected' : 'disconnected', connected ? 1 : 0, id]);
        },

        async countUsage(id) {
            const [profiles] = await dbPool.execute(`SELECT user_id, mcc_device_ids
                FROM hrm_employee_profiles WHERE add_to_mcc_devices = 1 AND mcc_device_ids IS NOT NULL`);
            return profiles.filter(row => parseDeviceIds(row.mcc_device_ids).includes(id)).length;
        },

        async delete(id) {
            const [result] = await dbPool.execute('DELETE FROM hrm_api_attendance_devices WHERE id = ?', [id]);
            return result;
        }
    };
};
