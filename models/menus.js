module.exports = function createMenuModel(dbPool) {
    const columns = [
        'id',
        'parent_id',
        'menu_key',
        'label',
        'route',
        'icon_key',
        'permission',
        'sort_order',
        'is_visible'
    ].join(', ');

    return {
        async listVisibleForRole(role) {
            const [rows] = await dbPool.execute(
                `SELECT ${columns}
                 FROM hrm_menus
                 WHERE is_visible = 1 AND (permission IN ('all', ?) OR
                   (permission = 'selected' AND EXISTS (SELECT 1 FROM hrm_menu_roles mr JOIN hrm_roles r ON r.id = mr.role_id WHERE mr.menu_id = hrm_menus.id AND r.role_key = ?)))
                 ORDER BY sort_order, id`,
                [role, role]
            );

            return rows;
        },

        async listAll() {
            const [rows] = await dbPool.execute(
                `SELECT ${columns}
                 FROM hrm_menus
                 ORDER BY sort_order, id`
            );

            const [assignments] = await dbPool.execute('SELECT mr.menu_id, r.role_key, r.name FROM hrm_menu_roles mr JOIN hrm_roles r ON r.id = mr.role_id ORDER BY r.id');
            const grouped = new Map();
            for (const item of assignments) {
                if (!grouped.has(Number(item.menu_id))) grouped.set(Number(item.menu_id), []);
                grouped.get(Number(item.menu_id)).push({ key: item.role_key, name: item.name });
            }
            return rows.map(row => ({ ...row, roles: grouped.get(Number(row.id)) || [] }));
        },

        async saveMenu(menu, id = null) {
            const connection = await dbPool.getConnection();
            try {
                await connection.beginTransaction();
                let ids = [];
                if (menu.permission !== 'all') {
                    const placeholders = menu.roleKeys.map(() => '?').join(',');
                    const [roles] = await connection.execute(`SELECT id FROM hrm_roles WHERE role_key IN (${placeholders})`, menu.roleKeys);
                    if (roles.length !== menu.roleKeys.length) throw Object.assign(new Error('Vai trò không hợp lệ.'), { code: 'INVALID_ROLES' });
                    ids = roles.map(role => role.id);
                }
                const values = [menu.parentId, menu.key, menu.label, menu.route, menu.iconKey, menu.permission, menu.sortOrder, menu.isVisible];
                if (id) {
                    const [result] = await connection.execute('UPDATE hrm_menus SET parent_id=?, menu_key=?, label=?, route=?, icon_key=?, permission=?, sort_order=?, is_visible=? WHERE id=?', [...values, id]);
                    if (!result.affectedRows) throw Object.assign(new Error('Không tìm thấy menu.'), { code: 'MENU_NOT_FOUND' });
                } else {
                    const [result] = await connection.execute('INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', values);
                    id = result.insertId;
                }
                await connection.execute('DELETE FROM hrm_menu_roles WHERE menu_id=?', [id]);
                for (const roleId of ids) await connection.execute('INSERT INTO hrm_menu_roles (menu_id, role_id) VALUES (?, ?)', [id, roleId]);
                await connection.commit();
                return id;
            } catch (error) { await connection.rollback(); throw error; }
            finally { connection.release(); }
        },

        async create(menu) {
            const [result] = await dbPool.execute(
                `INSERT INTO hrm_menus
                    (parent_id, menu_key, label, route, icon_key, permission,
                     sort_order, is_visible)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    menu.parentId,
                    menu.key,
                    menu.label,
                    menu.route,
                    menu.iconKey,
                    menu.permission,
                    menu.sortOrder,
                    menu.isVisible
                ]
            );

            return result;
        },

        async update(menu) {
            await dbPool.execute(
                `UPDATE hrm_menus
                 SET parent_id = ?, menu_key = ?, label = ?, route = ?,
                     icon_key = ?, permission = ?, sort_order = ?, is_visible = ?
                 WHERE id = ?`,
                [
                    menu.parentId,
                    menu.key,
                    menu.label,
                    menu.route,
                    menu.iconKey,
                    menu.permission,
                    menu.sortOrder,
                    menu.isVisible,
                    menu.id
                ]
            );
        },

        async countChildren(menuId) {
            const [rows] = await dbPool.execute(
                'SELECT COUNT(*) AS total FROM hrm_menus WHERE parent_id = ?',
                [menuId]
            );

            return Number(rows[0]?.total || 0);
        },

        async delete(menuId) {
            const [result] = await dbPool.execute(
                'DELETE FROM hrm_menus WHERE id = ?',
                [menuId]
            );

            return result;
        },

        async reorder(ids) {
            const connection = await dbPool.getConnection();

            try {
                await connection.beginTransaction();

                for (let index = 0; index < ids.length; index += 1) {
                    await connection.execute(
                        'UPDATE hrm_menus SET sort_order = ? WHERE id = ?',
                        [(index + 1) * 10, Number(ids[index])]
                    );
                }

                await connection.commit();
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        }
    };
};
