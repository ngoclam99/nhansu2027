SET NAMES utf8mb4;

INSERT INTO hrm_menus
    (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT NULL, 'timesheet', 'Bảng chấm công', '/timesheet', 'calendar', 'all', 35, 1
WHERE NOT EXISTS (
    SELECT 1 FROM hrm_menus WHERE menu_key = 'timesheet'
);
