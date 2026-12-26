-- Ẩn menu điều khiển độc lập. Chức năng được mở trực tiếp từ trang quản lý thiết bị.
UPDATE `hrm_menus`
SET `is_visible` = 0
WHERE `menu_key` = 'zkteco-control';
