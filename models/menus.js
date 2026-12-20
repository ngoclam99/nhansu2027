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
                 WHERE is_visible = 1 AND permission IN ('all', ?)
                 ORDER BY sort_order, id`,
                [role]
            );

            return rows;
        },

        async listAll() {
            const [rows] = await dbPool.execute(
                `SELECT ${columns}
                 FROM hrm_menus
                 ORDER BY sort_order, id`
            );

            return rows;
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
