-- Thêm mục bảng lương cá nhân cho nhân viên.
INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT NULL, 'my-payroll', 'Bảng lương', '/my-payroll', 'wallet', 'employee', 44, 1
WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'my-payroll');
