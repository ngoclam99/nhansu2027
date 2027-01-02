'use strict';

module.exports = function createRoleModel(dbPool) {
  return {
    async list() {
      const [rows] = await dbPool.execute('SELECT id, role_key, name FROM hrm_roles ORDER BY id');
      return rows;
    },
    async create(name) {
      const base = name.toLowerCase().replace(/đ/g, 'd').normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '').slice(0, 40) || 'vai_tro';
      for (let suffix = 1; suffix <= 1000; suffix++) {
        const key = suffix === 1 ? base : `${base}_${suffix}`;
        try {
          const [result] = await dbPool.execute('INSERT INTO hrm_roles (role_key, name) VALUES (?, ?)', [key, name]);
          return { id: result.insertId, key };
        } catch (error) {
          if (error.code !== 'ER_DUP_ENTRY') throw error;
        }
      }
      throw new Error('Không thể tạo mã vai trò duy nhất.');
    },
    async remove(id) {
      const connection = await dbPool.getConnection();
      try {
        await connection.beginTransaction();
        const [roles] = await connection.execute('SELECT role_key FROM hrm_roles WHERE id = ? FOR UPDATE', [id]);
        if (!roles.length) { await connection.rollback(); return 'not_found'; }
        if (['admin', 'employee'].includes(roles[0].role_key)) { await connection.rollback(); return 'protected'; }
        const [users] = await connection.execute('SELECT id FROM hrm_users WHERE role_id = ? LIMIT 1 FOR UPDATE', [id]);
        if (users.length) { await connection.rollback(); return 'in_use'; }
        await connection.execute('DELETE FROM hrm_roles WHERE id = ?', [id]);
        await connection.commit();
        return 'ok';
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally { connection.release(); }
    }
  };
};
