-- Thêm menu Quản lý thiết bị MCC vào nhóm Nhân sự.
SET NAMES utf8mb4;

INSERT INTO `hrm_menus`
  (`parent_id`,`menu_key`,`label`,`route`,`icon_key`,`permission`,`sort_order`,`is_visible`)
SELECT NULL,'device-management','Quản lý thiết bị MCC','/devices','clock','admin',39,1
WHERE NOT EXISTS (SELECT 1 FROM `hrm_menus` WHERE `menu_key`='device-management');
