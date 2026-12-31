'use strict';

module.exports = function createEmployeeLeaveModel(dbPool) {
    const selectColumns = `SELECT r.id, r.start_date, r.end_date, r.leave_type,
                                  r.session, r.title, r.status, r.addtime,
                                  r.updatetime, r.admin_note, r.total_days
                           FROM hrm_leave_request AS r`;

    async function findOwned(requestId, userId) {
        const [rows] = await dbPool.execute(
            `${selectColumns} WHERE r.id = ? AND r.userid = ? LIMIT 1`,
            [requestId, userId]
        );
        return rows[0] || null;
    }

    async function findConflicts(userId, startDate, endDate, session, excludeId = 0) {
        const [rows] = await dbPool.execute(
            `SELECT id
             FROM hrm_leave_request
             WHERE userid = ? AND status IN (0, 1)
               AND start_date <= ? AND end_date >= ?
               AND (session = 0 OR ? = 0 OR session = ?)
               AND id <> ?
             LIMIT 1`,
            [userId, endDate, startDate, session, session, excludeId]
        );
        return rows.length > 0;
    }

    async function insertDays(connection, requestId, userId, data, dates, status, addtime) {
        for (const date of dates) {
            await connection.execute(
                `INSERT INTO hrm_day_off_request
                 (leave_request_id, userid, day, month, year, leave_type, session,
                  title, status, addtime, updatetime, admin_userid, admin_note,
                  history, id_classification)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, '', ?, 0)`,
                [requestId, userId, date.day, date.month, date.year, data.leaveType,
                    data.session, data.title, status, addtime, data.timestamp, data.history]
            );
        }
    }

    return {
        async list(userId) {
            const [rows] = await dbPool.execute(
                `${selectColumns} WHERE r.userid = ? ORDER BY r.id DESC`,
                [userId]
            );
            return rows;
        },

        async stats(userId) {
            const [[row]] = await dbPool.execute(
                `SELECT SUM(status = 0) AS pending,
                        SUM(status = 1) AS approved,
                        SUM(status = 3) AS rejected
                 FROM hrm_leave_request
                 WHERE userid = ?`,
                [userId]
            );
            return {
                pending: Number(row.pending || 0),
                approved: Number(row.approved || 0),
                rejected: Number(row.rejected || 0)
            };
        },

        findOwned,
        findConflicts,

        async create(userId, data, dates) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                const [result] = await connection.execute(
                    `INSERT INTO hrm_leave_request
                     (userid, start_date, end_date, leave_type, session, title, status,
                      addtime, updatetime, admin_userid, admin_note, history,
                      id_classification, total_days)
                     VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, 0, '', ?, 0, ?)`,
                    [userId, data.startDate, data.endDate, data.leaveType, data.session,
                        data.title, data.timestamp, data.timestamp, data.history,
                        data.totalDays]
                );
                await insertDays(connection, result.insertId, userId, data, dates, 0, data.timestamp);
                await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT u.id,?,'leave','Có đơn xin nghỉ phép mới cần duyệt','/leave' FROM hrm_users u JOIN hrm_roles r ON r.id=u.role_id WHERE r.role_key='admin' AND u.is_active=1 AND u.id<>?",[userId,userId]);
                await connection.commit();
                return Number(result.insertId);
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async update(requestId, userId, data, dates, addtime) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                const [result] = await connection.execute(
                    `UPDATE hrm_leave_request
                     SET start_date = ?, end_date = ?, leave_type = ?, session = ?,
                         title = ?, updatetime = ?, history = ?, total_days = ?
                     WHERE id = ? AND userid = ? AND status = 0`,
                    [data.startDate, data.endDate, data.leaveType, data.session,
                        data.title, data.timestamp, data.history, data.totalDays,
                        requestId, userId]
                );
                if (!result.affectedRows) {
                    await connection.rollback();
                    return false;
                }
                await connection.execute(
                    'DELETE FROM hrm_day_off_request WHERE leave_request_id = ? AND userid = ?',
                    [requestId, userId]
                );
                await insertDays(connection, requestId, userId, data, dates, 0, addtime);
                await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT u.id,?,'leave','Đơn xin nghỉ phép đã được nhân viên cập nhật','/leave' FROM hrm_users u JOIN hrm_roles r ON r.id=u.role_id WHERE r.role_key='admin' AND u.is_active=1 AND u.id<>?",[userId,userId]);
                await connection.commit();
                return true;
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async deletePending(requestId, userId) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                const [ownedRows] = await connection.execute(
                    'SELECT id FROM hrm_leave_request WHERE id = ? AND userid = ? AND status = 0 FOR UPDATE',
                    [requestId, userId]
                );
                if (!ownedRows.length) {
                    await connection.rollback();
                    return false;
                }
                await connection.execute(
                    'DELETE FROM hrm_day_off_request WHERE leave_request_id = ? AND userid = ?',
                    [requestId, userId]
                );
                await connection.execute(
                    'DELETE FROM hrm_leave_request WHERE id = ? AND userid = ? AND status = 0',
                    [requestId, userId]
                );
                await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT u.id,?,'leave','Nhân viên đã hủy đơn nghỉ phép đang chờ','/leave' FROM hrm_users u JOIN hrm_roles r ON r.id=u.role_id WHERE r.role_key='admin' AND u.is_active=1 AND u.id<>?",[userId,userId]);
                await connection.commit();
                return true;
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        }
    };
};
