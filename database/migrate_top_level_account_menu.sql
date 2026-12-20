-- Add a dedicated top-level account administration route.
UPDATE hrm_menus
SET parent_id = NULL,
    label = 'Quản lý tài khoản',
    route = '/accounts',
    icon_key = 'users',
    permission = 'admin',
    sort_order = 65,
    is_visible = 1
WHERE menu_key = 'account-management';

INSERT INTO hrm_menus
    (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT NULL, 'account-management', 'Quản lý tài khoản', '/accounts', 'users', 'admin', 65, 1
WHERE NOT EXISTS (
    SELECT 1 FROM hrm_menus WHERE menu_key = 'account-management'
);

-- Keep the previous settings dropdown free of a duplicate account link.
UPDATE hrm_menus
SET is_visible = 0
WHERE menu_key = 'settings-account';
