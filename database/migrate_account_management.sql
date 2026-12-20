-- Place account administration inside the Settings dropdown.
-- Run once with the HRM database selected in phpMyAdmin.

UPDATE hrm_menus AS account_menu
JOIN hrm_menus AS settings_menu ON settings_menu.menu_key = 'settings'
SET account_menu.parent_id = settings_menu.id,
    account_menu.label = 'Quản lý tài khoản',
    account_menu.route = '/settings/accounts',
    account_menu.icon_key = 'users',
    account_menu.permission = 'admin',
    account_menu.sort_order = 30,
    account_menu.is_visible = 1
WHERE account_menu.menu_key = 'settings-account';

INSERT IGNORE INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT settings_menu.id, 'settings-account', 'Quản lý tài khoản', '/settings/accounts', 'users', 'admin', 30, 1
FROM hrm_menus AS settings_menu
WHERE settings_menu.menu_key = 'settings';