'use strict';

module.exports = function createLeaveManagementModel(dbPool) {
    const baseSelect = `SELECT r.id, r.userid, r.start_date, r.end_date, r.leave_type,
                               r.session, r.title, r.status, r.addtime, r.updatetime,
                               r.admin_userid, r.admin_note, r.history, r.id_classification,
                               r.total_days, u.full_name, u.username,
                               p.employee_code, p.department_id, p.group_id,
                               d.title AS department_title, g.title AS group_title,
                               c.note_c AS classification_note, c.id_symbol AS classification_symbol
                        FROM hrm_leave_request AS r
                        INNER JOIN hrm_users AS u ON u.id = r.userid
                        LEFT JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                        LEFT JOIN hrm_department AS d ON d.id = p.department_id
                        LEFT JOIN hrm_group AS g ON g.id = p.group_id
                        LEFT JOIN hrm_classification AS c ON c.id = r.id_classification`;

    return {
        async list(filters = {}) {
            const conditions = [];
            const params = [];

            if (Number.isInteger(filters.status) && filters.status >= 0) {
                conditions.push('r.status = ?');
                params.push(filters.status);
            }
            if (filters.departmentId > 0) {
                conditions.push('p.department_id = ?');
                params.push(filters.departmentId);
            }
            if (filters.fromDate) {
                conditions.push('r.end_date >= ?');
                params.push(filters.fromDate);
            }
            if (filters.toDate) {
                conditions.push('r.start_date <= ?');
                params.push(filters.toDate);
            }

            const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
            const [rows] = await dbPool.execute(`${baseSelect}${where} ORDER BY r.id DESC`, params);
            return rows;
        },

        async stats(today) {
            const [[statuses]] = await dbPool.execute(
                `SELECT SUM(status = 0) AS pending, SUM(status = 1) AS approved,
                        SUM(status = 3) AS rejected
                 FROM hrm_leave_request`
            );
            const [[todayOff]] = await dbPool.execute(
                `SELECT COUNT(DISTINCT userid) AS total
                 FROM hrm_leave_request
                 WHERE status = 1 AND start_date <= ? AND end_date >= ?`,
                [today, today]
            );
            return {
                pending: Number(statuses.pending || 0),
                approved: Number(statuses.approved || 0),
                rejected: Number(statuses.rejected || 0),
                today: Number(todayOff.total || 0)
            };
        },

        async listToday(today) {
            const [rows] = await dbPool.execute(
                `${baseSelect}
                 WHERE r.status = 1 AND r.start_date <= ? AND r.end_date >= ?
                 ORDER BY d.title, u.full_name`,
                [today, today]
            );
            return rows;
        },

        async options() {
            const [departments] = await dbPool.execute(
                'SELECT id, title FROM hrm_department ORDER BY weight, title'
            );
            const [groups] = await dbPool.execute(
                'SELECT id, title, id_department FROM hrm_group ORDER BY id_department, title'
            );
            const [employees] = await dbPool.execute(
                `SELECT u.id, u.full_name, u.username, p.employee_code,
                        p.department_id, p.group_id
                 FROM hrm_users AS u
                 INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                 WHERE u.is_active = 1
                 ORDER BY u.full_name, u.username`
            );
            const [classifications] = await dbPool.execute(
                `SELECT id, title, note_c, id_symbol, id_department
                 FROM hrm_classification
                 ORDER BY id_department, id DESC`
            );
            return { departments, groups, employees, classifications };
        },

        async find(requestId) {
            const [rows] = await dbPool.execute(`${baseSelect} WHERE r.id = ? LIMIT 1`, [requestId]);
            return rows[0] || null;
        },

        async resolveEmployeeIds(scope, targetId) {
            let sql = '';
            if (scope === 'employee') {
                sql = `SELECT u.id FROM hrm_users AS u
                       INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                       WHERE u.id = ? AND u.is_active = 1`;
            } else if (scope === 'group') {
                sql = `SELECT u.id FROM hrm_users AS u
                       INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                       WHERE p.group_id = ? AND u.is_active = 1`;
            } else {
                sql = `SELECT u.id FROM hrm_users AS u
                       INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                       WHERE p.department_id = ? AND u.is_active = 1`;
            }
            const [rows] = await dbPool.execute(sql, [targetId]);
            return rows.map(row => Number(row.id));
        },

        async classificationIsValid(classificationId, employeeIds) {
            if (!classificationId) return true;
            const placeholders = employeeIds.map(() => '?').join(', ');
            const [[row]] = await dbPool.execute(
                `SELECT COUNT(*) AS total
                 FROM hrm_users AS u
                 INNER JOIN hrm_employee_profiles AS p ON p.user_id = u.id
                 INNER JOIN hrm_classification AS c ON c.id_department = p.department_id
                 WHERE c.id = ? AND u.id IN (${placeholders})`,
                [classificationId, ...employeeIds]
            );
            return Number(row.total) === employeeIds.length;
        },

        async findConflicts(employeeIds, startDate, endDate, session, excludeId = 0) {
            const placeholders = employeeIds.map(() => '?').join(', ');
            const [rows] = await dbPool.execute(
                `SELECT id, userid
                 FROM hrm_leave_request
                 WHERE userid IN (${placeholders}) AND status IN (0, 1)
                   AND start_date <= ? AND end_date >= ?
                   AND (session = 0 OR ? = 0 OR session = ?)
                   AND id <> ?
                 LIMIT 20`,
                [...employeeIds, endDate, startDate, session, session, excludeId]
            );
            return rows;
        },

        async createMany(requestData, employeeIds, dates) {
            const connection = await dbPool.getConnection();
            const ids = [];
            try {
                await connection.beginTransaction();
                for (const employeeId of employeeIds) {
                    const [result] = await connection.execute(
                        `INSERT INTO hrm_leave_request
                         (userid, start_date, end_date, leave_type, session, title, status,
                          addtime, updatetime, admin_userid, admin_note, history,
                          id_classification, total_days)
                         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`,
                        [employeeId, requestData.startDate, requestData.endDate,
                            requestData.leaveType, requestData.session, requestData.title,
                            requestData.timestamp, requestData.timestamp, requestData.adminUserId,
                            requestData.adminNote, requestData.history, requestData.classificationId,
                            dates.length]
                    );
                    ids.push(result.insertId);
                    await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'leave','Bạn có đơn nghỉ phép được tạo và duyệt','/my-leave' FROM hrm_users WHERE id=? AND is_active=1 AND id<>?",[requestData.adminUserId,employeeId,requestData.adminUserId]);
                    for (const date of dates) {
                        await connection.execute(
                            `INSERT INTO hrm_day_off_request
                             (leave_request_id, userid, day, month, year, leave_type, session,
                              title, status, addtime, updatetime, admin_userid, admin_note,
                              history, id_classification)
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
                            [result.insertId, employeeId, date.day, date.month, date.year,
                                requestData.leaveType, requestData.session, requestData.title,
                                requestData.timestamp, requestData.timestamp, requestData.adminUserId,
                                requestData.adminNote, requestData.history, requestData.classificationId]
                        );
                    }
                }
                await connection.commit();
                return ids;
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async update(requestId, requestData, dates) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                await connection.execute(
                    `UPDATE hrm_leave_request
                     SET start_date = ?, end_date = ?, leave_type = ?, session = ?, title = ?,
                         updatetime = ?, admin_userid = ?, admin_note = ?, history = ?,
                         id_classification = ?, total_days = ?
                     WHERE id = ?`,
                    [requestData.startDate, requestData.endDate, requestData.leaveType,
                        requestData.session, requestData.title, requestData.timestamp,
                        requestData.adminUserId, requestData.adminNote, requestData.history,
                        requestData.classificationId, dates.length, requestId]
                );
                await connection.execute('DELETE FROM hrm_day_off_request WHERE leave_request_id = ?', [requestId]);
                for (const date of dates) {
                    await connection.execute(
                        `INSERT INTO hrm_day_off_request
                         (leave_request_id, userid, day, month, year, leave_type, session,
                          title, status, addtime, updatetime, admin_userid, admin_note,
                          history, id_classification)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [requestId, requestData.employeeId, date.day, date.month, date.year,
                            requestData.leaveType, requestData.session, requestData.title,
                            requestData.status, requestData.addtime, requestData.timestamp,
                            requestData.adminUserId, requestData.adminNote, requestData.history,
                            requestData.classificationId]
                    );
                }
                await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'leave','Đơn nghỉ phép của bạn đã được cập nhật','/my-leave' FROM hrm_users WHERE id=? AND is_active=1 AND id<>?",[requestData.adminUserId,requestData.employeeId,requestData.adminUserId]);
                await connection.commit();
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async setStatus(requestId, status, adminUserId, adminNote, history, timestamp) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                await connection.execute(
                    `UPDATE hrm_leave_request
                     SET status = ?, admin_userid = ?, admin_note = ?, history = ?, updatetime = ?
                     WHERE id = ?`,
                    [status, adminUserId, adminNote, history, timestamp, requestId]
                );
                await connection.execute(
                    `UPDATE hrm_day_off_request
                     SET status = ?, admin_userid = ?, admin_note = ?, history = ?, updatetime = ?
                     WHERE leave_request_id = ?`,
                    [status, adminUserId, adminNote, history, timestamp, requestId]
                );
                await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT u.id,?,'leave',?,'/my-leave' FROM hrm_leave_request r JOIN hrm_users u ON u.id=r.userid WHERE r.id=? AND u.is_active=1 AND u.id<>?",[adminUserId,status===1?'Đơn nghỉ phép của bạn đã được duyệt':'Đơn nghỉ phép của bạn đã bị từ chối',requestId,adminUserId]);
                await connection.commit();
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        },

        async delete(requestId, adminUserId) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT u.id,?,'leave','Đơn nghỉ phép của bạn đã bị xóa','/my-leave' FROM hrm_leave_request r JOIN hrm_users u ON u.id=r.userid WHERE r.id=? AND u.is_active=1 AND u.id<>?",[adminUserId,requestId,adminUserId]);
                await connection.execute('DELETE FROM hrm_day_off_request WHERE leave_request_id = ?', [requestId]);
                const [result] = await connection.execute('DELETE FROM hrm_leave_request WHERE id = ?', [requestId]);
                await connection.commit();
                return result;
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        }
    };
};
