'use strict';

module.exports = function createZktecoRealtimeModel(dbPool) {
    function formatDateTime(date) {
        const pad = value => String(value).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} `
            + `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }

    function dateKey(date) {
        return formatDateTime(date).slice(0, 10);
    }

    async function findEmployee(executor, mccId) {
        const [rows] = await executor.execute(
            `SELECT ep.user_id, u.username, u.full_name,
                    COALESCE(dep.title, '') AS department_name,
                    COALESCE(grp.title, '') AS group_name
             FROM hrm_employee_profiles AS ep
             INNER JOIN hrm_users AS u ON u.id = ep.user_id
             LEFT JOIN hrm_department AS dep ON dep.id = ep.department_id
             LEFT JOIN hrm_group AS grp ON grp.id = ep.group_id
             WHERE ep.mcc_id = ? AND u.is_active = 1
             LIMIT 1`,
            [mccId]
        );
        return rows[0] || null;
    }

    async function updateSession(executor, event, employee, action) {
        const day = dateKey(event.occurredAt);
        const timestamp = Math.floor(event.occurredAt.getTime() / 1000);
        const [rows] = await executor.execute(
            `SELECT id, checkin_time, checkout_time
             FROM hrm_api_attendance_sessions
             WHERE userid_api = ? AND session_date = ?
             ORDER BY id LIMIT 1 FOR UPDATE`,
            [employee.user_id, day]
        );
        if (!rows.length) {
            await executor.execute(
                `INSERT INTO hrm_api_attendance_sessions
                    (device_id, user_id, userid_api, user_name, full_name, department_name,
                     group_name, session_date, checkin_time, checkout_time, session_duration,
                     session_status, checkin_device_id, checkout_device_id, checkin_device_name,
                     checkout_device_name, device_name, id_mcc)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'working', ?, 0, ?, '', ?, ?)`,
                [event.deviceId, event.mccId, employee.user_id, employee.username || '',
                    employee.full_name || '', employee.department_name || '', employee.group_name || '',
                    day, timestamp, event.deviceId, event.deviceName, event.deviceName, event.mccId]
            );
            return;
        }

        const checkinTime = Math.min(Number(rows[0].checkin_time) || timestamp, timestamp);
        const checkoutTime = Math.max(Number(rows[0].checkout_time) || 0, timestamp);
        await executor.execute(
            `UPDATE hrm_api_attendance_sessions SET
                checkout_time = ?, session_duration = GREATEST(0, ? - ?),
                session_status = ?, checkout_device_id = ?, checkout_device_name = ?,
                device_id = ?, device_name = ?, updated_at = NOW()
             WHERE id = ?`,
            [checkoutTime, checkoutTime, checkinTime, action === 'Checkout' ? 'completed' : 'working',
                event.deviceId, event.deviceName, event.deviceId, event.deviceName, rows[0].id]
        );
    }

    async function updateFace(executor, event, employee) {
        const timestamp = Math.floor(event.occurredAt.getTime() / 1000);
        const startOfDay = new Date(event.occurredAt);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);
        const marker = `[ZKTeco realtime:${event.deviceId}]`;
        const [rows] = await executor.execute(
            `SELECT id, start_time, end_time FROM hrm_face
             WHERE userid = ? AND start_time >= ? AND start_time < ? AND note LIKE '[ZKTeco realtime:%]'
             ORDER BY id LIMIT 1 FOR UPDATE`,
            [employee.user_id, Math.floor(startOfDay.getTime() / 1000), Math.floor(endOfDay.getTime() / 1000)]
        );
        if (!rows.length) {
            await executor.execute(
                `INSERT INTO hrm_face
                    (userid, userid_for, start_time, end_time, recognition_rate, location,
                     address, ip, note, status, id_classification_checkin, id_classification_checkout)
                 VALUES (?, ?, ?, 0, 0, '', ?, ?, ?, 0, 0, 0)`,
                [employee.user_id, employee.user_id, timestamp,
                    `Máy chấm công ${event.deviceName}`, event.deviceIp, marker]
            );
            return;
        }
        const startTime = Math.min(Number(rows[0].start_time), timestamp);
        const endTime = Math.max(Number(rows[0].end_time) || 0, timestamp);
        await executor.execute(
            `UPDATE hrm_face SET start_time = ?, end_time = ?, status = 2,
                checkout_address = ?, checkout_ip = ? WHERE id = ?`,
            [startTime, endTime, `Máy chấm công ${event.deviceName}`, event.deviceIp, rows[0].id]
        );
    }

    return {
        async listActiveDevices() {
            const [rows] = await dbPool.execute(
                `SELECT id, device_name, device_ip, resolved_ip, device_port, device_password,
                        device_type, sync_enabled, is_active
                 FROM hrm_api_attendance_devices
                 WHERE is_active = 1 AND sync_enabled = 1 AND LOWER(device_type) = 'zkteco'
                 ORDER BY id`
            );
            return rows;
        },

        async saveEvent(event) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                const occurredAt = formatDateTime(event.occurredAt);
                const [duplicates] = await connection.execute(
                    `SELECT id FROM hrm_api_mcc_data
                     WHERE device_id = ? AND user_id = ? AND timestamp = ?
                     LIMIT 1 FOR UPDATE`,
                    [event.deviceId, event.mccId, occurredAt]
                );
                if (duplicates.length) {
                    await connection.rollback();
                    return { duplicate: true, id: duplicates[0].id };
                }

                const employee = await findEmployee(connection, event.mccId);
                const [sameDay] = await connection.execute(
                    `SELECT COUNT(*) AS total FROM hrm_api_mcc_data
                     WHERE device_id = ? AND user_id = ? AND DATE(timestamp) = ?`,
                    [event.deviceId, event.mccId, dateKey(event.occurredAt)]
                );
                const action = Number(sameDay[0]?.total || 0) === 0 ? 'Checkin' : 'Checkout';
                const rawData = JSON.stringify(event.raw || {});
                const syncStatus = employee ? 'synced' : 'pending';
                const [result] = await connection.execute(
                    `INSERT INTO hrm_api_mcc_data
                        (id_mcc, user_id, userid_api, detail_user, timestamp, check_time,
                         time_custom, uid, check_type, detail, full_name, user_name, check_action,
                         sync_status, sync_response, status, raw_data, device_id, device_name)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [event.mccId, event.mccId, employee?.user_id || 0,
                        employee ? `${employee.full_name} (${employee.username})` : 'Chưa ghép nhân viên',
                        occurredAt, occurredAt, Math.floor(event.occurredAt.getTime() / 1000),
                        event.userSn || 0, 'ZKTeco realtime', employee?.full_name || '',
                        employee?.username || '', action, syncStatus,
                        employee ? 'Đã ghép và cập nhật bảng chấm công' : 'Không tìm thấy mcc_id tương ứng',
                        employee ? 1 : 0, rawData, event.deviceId, event.deviceName]
                );

                if (employee) {
                    await updateSession(connection, event, employee, action);
                    await updateFace(connection, event, employee);
                }
                await connection.commit();
                return {
                    duplicate: false,
                    id: result.insertId,
                    action,
                    matched: Boolean(employee),
                    row: {
                        id: result.insertId,
                        deviceUserId: event.mccId,
                        userSn: event.userSn || 0,
                        recordTime: occurredAt,
                        checkAction: action,
                        syncStatus,
                        fullName: employee?.full_name || '',
                        syncMessage: employee ? 'Đã ghép và cập nhật bảng chấm công' : 'Không tìm thấy mcc_id tương ứng',
                        deviceName: event.deviceName
                    }
                };
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async recent(deviceId, limit = 50) {
            const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
            const [rows] = await dbPool.execute(
                `SELECT id, user_id AS deviceUserId, uid AS userSn, timestamp AS recordTime,
                        check_action AS checkAction, sync_status AS syncStatus,
                        full_name AS fullName, sync_response AS syncMessage, device_name AS deviceName
                 FROM hrm_api_mcc_data WHERE device_id = ?
                 ORDER BY timestamp DESC, id DESC LIMIT ${safeLimit}`,
                [deviceId]
            );
            return rows;
        },

        async updateConnection(deviceId, status) {
            await dbPool.execute(
                `UPDATE hrm_api_attendance_devices SET connection_status = ?,
                    last_seen = CASE WHEN ? = 'connected' THEN NOW() ELSE last_seen END,
                    updated_at = NOW() WHERE id = ?`,
                [status, status, deviceId]
            );
        }
    };
};
