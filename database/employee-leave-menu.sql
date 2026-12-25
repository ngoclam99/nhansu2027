-- Thêm mục xin nghỉ phép dành cho nhân viên.
-- Chạy một lần sau khi triển khai chức năng /my-leave.

SET NAMES utf8mb4;

INSERT INTO `hrm_menus`
    (`parent_id`, `menu_key`, `label`, `route`, `icon_key`, `permission`, `sort_order`, `is_visible`)
VALUES
    (NULL, 'employee-leave', 'Xin nghỉ phép', '/my-leave', 'calendar', 'employee', 45, 1)
ON DUPLICATE KEY UPDATE
    `label` = VALUES(`label`),
    `route` = VALUES(`route`),
    `icon_key` = VALUES(`icon_key`),
    `permission` = VALUES(`permission`),
    `sort_order` = VALUES(`sort_order`),
    `is_visible` = VALUES(`is_visible`);
