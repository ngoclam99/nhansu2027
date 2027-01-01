module.exports = function createEmployeeModel(dbPool) {
  const decodeHtmlEntities = value => String(value || '')
    .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Number(code)))
    .replace(/&(amp|lt|gt|quot|apos);/gi, (match, entity) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[entity.toLowerCase()]);
  const asDate = value => value instanceof Date
    ? value.toISOString().slice(0, 10)
    : (value ? String(value).slice(0, 10) : '');
  const parseDeviceIds = value => {
    try { return value ? JSON.parse(value) : []; } catch { return []; }
  };

  return {
    async list(filters = {}) {
      const conditions = ["r.role_key IN ('employee', 'admin')"];
      const parameters = [];
      const containsFilters = [
        ['keyword', '(u.username LIKE ? OR u.full_name LIKE ? OR p.employee_code LIKE ? OR p.email LIKE ?)'],
        ['phone', 'p.phone LIKE ?'],
        ['position', 'p.position LIKE ?'],
        ['mcc_id', 'p.mcc_id LIKE ?'],
        ['notes', 'p.notes LIKE ?']
      ];

      for (const [key, expression] of containsFilters) {
        const value = String(filters[key] || '').trim();
        if (!value) continue;
        conditions.push(expression);
        for (let index = 0; index < (key === 'keyword' ? 4 : 1); index += 1) {
          parameters.push(`%${value}%`);
        }
      }
      for (const key of ['department_id', 'group_id']) {
        const value = Number(filters[key]);
        if (value > 0) {
          conditions.push(`p.${key} = ?`);
          parameters.push(value);
        }
      }
      if (filters.is_active === '0' || filters.is_active === '1') {
        conditions.push('u.is_active = ?');
        parameters.push(Number(filters.is_active));
      }
      for (const [key, column] of [['birthday', 'p.birthday'], ['starting_date', 'p.starting_date']]) {
        const value = String(filters[key] || '').trim();
        if (!value) continue;
        const type = filters[`${key}_type`] || 'exact';
        if (type === 'month' && /^\d{4}-\d{2}$/.test(value)) {
          conditions.push(`DATE_FORMAT(${column}, '%Y-%m') = ?`);
          parameters.push(value);
        } else if (type === 'year' && /^\d{4}$/.test(value)) {
          conditions.push(`YEAR(${column}) = ?`);
          parameters.push(Number(value));
        } else if (type === 'exact' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
          conditions.push(`${column} = ?`);
          parameters.push(value);
        }
      }

      const whereClause = conditions.join(' AND ');
      const baseQuery = `FROM hrm_users AS u
         INNER JOIN hrm_roles AS r ON r.id = u.role_id
         LEFT JOIN hrm_employee_profiles AS p ON p.user_id = u.id
         LEFT JOIN hrm_department AS d ON d.id = p.department_id
         LEFT JOIN hrm_group AS g ON g.id = p.group_id
         WHERE ${whereClause}`;

      // Tổng số bản ghi
      const [[{ total }]] = await dbPool.execute(
        `SELECT COUNT(*) AS total ${baseQuery}`,
        parameters
      );

      // Phân trang
      const limit = Math.min(Math.max(Number(filters.limit) || 50, 1), 200);
      const page  = Math.max(Number(filters.page) || 1, 1);
      const offset = (page - 1) * limit;

      const [rows] = await dbPool.execute(
        `SELECT u.id AS user_id, u.username, u.full_name, u.is_active, r.role_key,
                p.employee_code, p.email, p.gender, p.birthday,
                p.department_id, d.title AS department_name,
                p.group_id, g.title AS group_name, p.position, p.phone,
                p.mcc_id, p.starting_date, p.notes, p.avatar_url,
                p.add_to_mcc_devices, p.sync_to_mcc, p.mcc_device_ids
         ${baseQuery}
         ORDER BY (r.role_key = 'admin') DESC, u.id DESC
         LIMIT ? OFFSET ?`,
        [...parameters, limit, offset]
      );

      return {
        employees: rows.map(row => ({
          ...row,
          full_name: decodeHtmlEntities(row.full_name),
          birthday: asDate(row.birthday),
          starting_date: asDate(row.starting_date),
          mcc_device_ids: parseDeviceIds(row.mcc_device_ids)
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };
    },

    async find(userId) {
      const [rows] = await dbPool.execute(
        `SELECT u.id AS user_id, u.username, u.full_name, u.is_active, r.role_key,
                p.employee_code, p.email, p.gender, p.birthday,
                p.department_id, p.group_id, p.position, p.phone,
                p.mcc_id, p.starting_date, p.notes,
                p.add_to_mcc_devices, p.sync_to_mcc, p.mcc_device_ids
         FROM hrm_users AS u
         INNER JOIN hrm_roles AS r ON r.id = u.role_id
         LEFT JOIN hrm_employee_profiles AS p ON p.user_id = u.id
         WHERE u.id = ? AND r.role_key IN ('employee', 'admin') LIMIT 1`,
        [userId]
      );
      if (!rows[0]) return null;
      return {
        ...rows[0],
        full_name: decodeHtmlEntities(rows[0].full_name),
        birthday: asDate(rows[0].birthday),
        starting_date: asDate(rows[0].starting_date),
        mcc_device_ids: parseDeviceIds(rows[0].mcc_device_ids)
      };
    },

    async lookups() {
      const [departments] = await dbPool.execute(
        'SELECT id, title FROM hrm_department ORDER BY weight, title'
      );
      const [groups] = await dbPool.execute(
        'SELECT id, title, id_department AS department_id FROM hrm_group ORDER BY id_department, title'
      );
      let devices = [];
      try {
        [devices] = await dbPool.execute(
          `SELECT id, device_name, device_ip, device_port
           FROM hrm_api_attendance_devices WHERE is_active = 1 ORDER BY device_name`
        );
      } catch { /* Device management is optional until the check-in schema is installed. */ }
      return { departments, groups, devices };
    },

    async usernameExists(username, exceptId = null) {
      const [rows] = exceptId === null
        ? await dbPool.execute('SELECT id FROM hrm_users WHERE username = ? LIMIT 1', [username])
        : await dbPool.execute('SELECT id FROM hrm_users WHERE username = ? AND id <> ? LIMIT 1', [username, exceptId]);
      return rows.length > 0;
    },

    async nextMccId() {
      const [rows] = await dbPool.execute(
        "SELECT mcc_id FROM hrm_employee_profiles WHERE mcc_id <> ''"
      );
      let maximum = 0;
      rows.forEach(row => {
        const digits = String(row.mcc_id || '').replace(/\D/g, '');
        maximum = Math.max(maximum, Number(digits) || 0);
      });
      let next = maximum + 1;
      const existing = new Set(rows.map(row => String(row.mcc_id)));
      while (existing.has(String(next))) next += 1;
      return next;
    },

    async create(employee) {
      const connection = await dbPool.getConnection();
      try {
        await connection.beginTransaction();
        const [roles] = await connection.execute(
          "SELECT id FROM hrm_roles WHERE role_key = 'employee' LIMIT 1"
        );
        if (!roles[0]) throw new Error('Chưa cấu hình vai trò nhân viên trong hệ thống.');
        const [userResult] = await connection.execute(
          `INSERT INTO hrm_users
             (username, full_name, password_hash, role_id, is_active)
           VALUES (?, ?, ?, ?, ?)`,
          [employee.username, employee.fullName, employee.passwordHash, roles[0].id, employee.isActive]
        );
        await connection.execute(
          `INSERT INTO hrm_employee_profiles
             (user_id, employee_code, email, gender, birthday, department_id,
              group_id, position, phone, mcc_id, starting_date, notes,
              add_to_mcc_devices, sync_to_mcc, mcc_device_ids)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userResult.insertId, employee.employeeCode, employee.email,
            employee.gender, employee.birthday, employee.departmentId,
            employee.groupId, employee.position, employee.phone, employee.mccId,
            employee.startingDate, employee.notes, employee.addToMccDevices,
            employee.syncToMcc, JSON.stringify(employee.mccDeviceIds)
          ]
        );
        await connection.commit();
        return userResult.insertId;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async update(employee, actorId) {
      const connection = await dbPool.getConnection();
      try {
        await connection.beginTransaction();
        const [accounts] = await connection.execute("SELECT u.id, r.role_key FROM hrm_users u JOIN hrm_roles r ON r.id = u.role_id WHERE u.id = ? AND r.role_key IN ('employee', 'admin') FOR UPDATE", [employee.userId]);
        if (!accounts.length) throw new Error('Không tìm thấy tài khoản.');
        await connection.execute(
          `UPDATE hrm_users AS u
           INNER JOIN hrm_roles AS r ON r.id = u.role_id
           SET u.full_name = ?, u.is_active = CASE WHEN r.role_key = 'admin' THEN u.is_active ELSE ? END
           WHERE u.id = ? AND r.role_key IN ('employee', 'admin')`,
          [employee.fullName, employee.isActive, employee.userId]
        );
        if (employee.passwordHash) {
          await connection.execute(
            `UPDATE hrm_users AS u
             INNER JOIN hrm_roles AS r ON r.id = u.role_id
             SET u.password_hash = ?
             WHERE u.id = ? AND r.role_key IN ('employee', 'admin')`,
            [employee.passwordHash, employee.userId]
          );
        }
        const [profiles] = await connection.execute('SELECT user_id FROM hrm_employee_profiles WHERE user_id = ? FOR UPDATE', [employee.userId]);
        const values = [employee.employeeCode, employee.email, employee.gender, employee.birthday, employee.departmentId, employee.groupId, employee.position, employee.phone, employee.mccId, employee.startingDate, employee.notes, employee.addToMccDevices, employee.syncToMcc, JSON.stringify(employee.mccDeviceIds)];
        if (profiles.length) {
          await connection.execute(`UPDATE hrm_employee_profiles SET employee_code=?, email=?, gender=?, birthday=?, department_id=?, group_id=?, position=?, phone=?, mcc_id=?, starting_date=?, notes=?, add_to_mcc_devices=?, sync_to_mcc=?, mcc_device_ids=? WHERE user_id=?`, [...values, employee.userId]);
        } else {
          await connection.execute(`INSERT INTO hrm_employee_profiles (employee_code, email, gender, birthday, department_id, group_id, position, phone, mcc_id, starting_date, notes, add_to_mcc_devices, sync_to_mcc, mcc_device_ids, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [...values, employee.userId]);
        }
        await connection.execute("INSERT INTO hrm_notifications (user_id,actor_id,kind,title,link) SELECT id,?,'profile','Hồ sơ nhân viên của bạn đã được cập nhật','/home' FROM hrm_users WHERE id=? AND is_active=1 AND id<>?",[actorId,employee.userId,actorId]);
        await connection.commit();
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async deactivate(userId) {
      const [result] = await dbPool.execute(
        `UPDATE hrm_users AS u
         INNER JOIN hrm_roles AS r ON r.id = u.role_id
         SET u.is_active = 0 WHERE u.id = ? AND r.role_key = 'employee'`,
        [userId]
      );
      return result.affectedRows > 0;
    }
  };
};
