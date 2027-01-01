'use strict';

module.exports = function createEmployeePayrollModel(dbPool) {
  return {
    async ensureSchema() {
      await dbPool.execute(`CREATE TABLE IF NOT EXISTS hrm_payroll_grades (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        monthly_salary DECIMAL(15, 2) NOT NULL DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      await dbPool.execute(`CREATE TABLE IF NOT EXISTS hrm_payroll_assignments (
        user_id INT NOT NULL PRIMARY KEY,
        grade_id INT NOT NULL,
        KEY idx_payroll_grade (grade_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      await dbPool.execute(`CREATE TABLE IF NOT EXISTS hrm_payroll_employee_salary (
        user_id INT NOT NULL PRIMARY KEY,
        basic_salary DECIMAL(15,2) NOT NULL,
        details JSON NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      await dbPool.execute(`INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
        SELECT NULL, 'employee-payroll', 'Bảng lương nhân viên', '/employee-payroll', 'wallet', 'admin', 36, 1
        WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'employee-payroll')`);
      await dbPool.execute(`INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
        SELECT NULL, 'my-payroll', 'Bảng lương', '/my-payroll', 'wallet', 'employee', 44, 1
        WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'my-payroll')`);
    },
    async listGrades() {
      const [rows] = await dbPool.execute('SELECT id, title, monthly_salary FROM hrm_payroll_grades ORDER BY title, id');
      return rows;
    },
    async saveGrade(id, title, salary) {
      if (id) {
        const [result] = await dbPool.execute('UPDATE hrm_payroll_grades SET title = ?, monthly_salary = ? WHERE id = ?', [title, salary, id]);
        return result.affectedRows > 0;
      }
      await dbPool.execute('INSERT INTO hrm_payroll_grades (title, monthly_salary) VALUES (?, ?)', [title, salary]);
      return true;
    },
    async importGrades(grades) {
      const connection = await dbPool.getConnection();
      let added = 0;
      let skipped = 0;
      try {
        await connection.beginTransaction();
        for (const grade of grades) {
          const [existing] = await connection.execute('SELECT id FROM hrm_payroll_grades WHERE title = ? LIMIT 1', [grade.title]);
          if (existing.length) { skipped++; continue; }
          await connection.execute('INSERT INTO hrm_payroll_grades (title, monthly_salary) VALUES (?, ?)', [grade.title, grade.salary]);
          added++;
        }
        await connection.commit();
        return { added, skipped };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },
    async assignments() {
      const [rows] = await dbPool.execute('SELECT a.user_id, g.id AS grade_id, g.title, g.monthly_salary FROM hrm_payroll_assignments a JOIN hrm_payroll_grades g ON g.id = a.grade_id');
      return rows;
    },
    async employeeSalaries() {
      const [rows] = await dbPool.execute('SELECT user_id, basic_salary, details FROM hrm_payroll_employee_salary');
      return rows;
    },
    async personalSalary(userId) {
      const [rows] = await dbPool.execute(`SELECT s.basic_salary, s.details, g.title AS grade, g.monthly_salary
        FROM hrm_users u
        LEFT JOIN hrm_payroll_employee_salary s ON s.user_id = u.id
        LEFT JOIN hrm_payroll_assignments a ON a.user_id = u.id
        LEFT JOIN hrm_payroll_grades g ON g.id = a.grade_id
        WHERE u.id = ? LIMIT 1`, [userId]);
      return rows[0] || null;
    },
    async importEmployeeSalaries(items) {
      const connection = await dbPool.getConnection();
      const unmatched = [];
      let imported = 0;
      try {
        await connection.beginTransaction();
        for (const item of items) {
          const [users] = await connection.execute('SELECT user_id FROM hrm_employee_profiles WHERE employee_code = ?', [item.code]);
          if (users.length !== 1) { unmatched.push(item.code); continue; }
          await connection.execute('INSERT INTO hrm_payroll_employee_salary (user_id, basic_salary, details) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE basic_salary = VALUES(basic_salary), details = VALUES(details)', [users[0].user_id, item.salary, JSON.stringify(item.details)]);
          imported++;
        }
        await connection.commit();
        return { imported, unmatched };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },
    async assign(userId, gradeId) {
      const [users] = await dbPool.execute('SELECT id FROM hrm_users WHERE id = ?', [userId]);
      if (!users.length) return false;
      if (!gradeId) {
        await dbPool.execute('DELETE FROM hrm_payroll_assignments WHERE user_id = ?', [userId]);
        return true;
      }
      const [grades] = await dbPool.execute('SELECT id FROM hrm_payroll_grades WHERE id = ?', [gradeId]);
      if (!grades.length) return false;
      await dbPool.execute('INSERT INTO hrm_payroll_assignments (user_id, grade_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE grade_id = VALUES(grade_id)', [userId, gradeId]);
      return true;
    }
  };
};
