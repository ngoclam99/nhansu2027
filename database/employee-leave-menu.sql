-- Thêm mục nghỉ phép dành cho nhân viên.
-- Chạy một lần khi nâng cấp hệ thống đã có dữ liệu.

SET NAMES utf8mb4;

-- Nếu menu mới đã tồn tại, ẩn menu cũ để tránh hiển thị trùng.
UPDATE `hrm_menus`
SET `is_visible` = 0
WHERE `menu_key` = 'leave-request'
  AND EXISTS (
      SELECT 1
      FROM (
          SELECT `id`
          FROM `hrm_menus`
          WHERE `menu_key` = 'employee-leave'
      ) AS `employee_leave_menu`
  );

-- Chuyển menu nhân viên cũ sang route mới khi chưa có menu mới.
UPDATE `hrm_menus`
SET `menu_key` = 'employee-leave',
    `label` = 'Nghỉ phép',
    `route` = '/my-leave',
    `icon_key` = 'calendar',
    `permission` = 'employee',
    `sort_order` = 45,
    `is_visible` = 1
WHERE `menu_key` = 'leave-request'
  AND NOT EXISTS (
      SELECT 1
      FROM (
          SELECT `id`
          FROM `hrm_menus`
          WHERE `menu_key` = 'employee-leave'
      ) AS `employee_leave_menu`
  );

-- Chuẩn hóa menu mới nếu đã tồn tại.
UPDATE `hrm_menus`
SET `label` = 'Nghỉ phép',
    `route` = '/my-leave',
    `icon_key` = 'calendar',
    `permission` = 'employee',
    `sort_order` = 45,
    `is_visible` = 1
WHERE `menu_key` = 'employee-leave';

-- Thêm menu cho hệ thống không có cả key cũ lẫn key mới.
INSERT INTO `hrm_menus`
    (`parent_id`, `menu_key`, `label`, `route`, `icon_key`, `permission`, `sort_order`, `is_visible`)
SELECT NULL, 'employee-leave', 'Nghỉ phép', '/my-leave', 'calendar', 'employee', 45, 1
WHERE NOT EXISTS (
    SELECT 1
    FROM `hrm_menus`
    WHERE `menu_key` = 'employee-leave'
);
