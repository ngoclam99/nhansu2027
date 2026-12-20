-- Migration for existing chamcong2027 databases.
-- Run this once in phpMyAdmin while chamcong2027 is selected.

SET @has_user_id = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hrm_settings' AND COLUMN_NAME = 'user_id'
);
SET @ddl = IF(@has_user_id = 0,
  'ALTER TABLE hrm_settings ADD COLUMN user_id INT UNSIGNED NULL AFTER id',
  'SELECT 1');
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

-- The previous schema used a global unique key; replace it with per-user uniqueness.
SET @has_legacy_key = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hrm_settings' AND INDEX_NAME = 'uniq_hrm_setting_key'
);
SET @ddl = IF(@has_legacy_key > 0,
  'ALTER TABLE hrm_settings DROP INDEX uniq_hrm_setting_key',
  'SELECT 1');
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

-- Preserve an existing global orientation as the admin account preference.
UPDATE hrm_settings s
JOIN hrm_users u ON u.username = 'hrm_admin'
SET s.user_id = u.id
WHERE s.setting_key = 'menu_orientation' AND s.user_id IS NULL;

SET @has_user_key = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hrm_settings' AND INDEX_NAME = 'uniq_hrm_user_setting'
);
SET @ddl = IF(@has_user_key = 0,
  'ALTER TABLE hrm_settings ADD UNIQUE KEY uniq_hrm_user_setting (user_id, setting_key)',
  'SELECT 1');
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

-- Give every account an individual default (preserves existing account choices).
INSERT INTO hrm_settings (user_id, setting_key, setting_value, description)
SELECT u.id, 'menu_orientation', 'vertical', 'Menu layout: vertical or horizontal'
FROM hrm_users u
LEFT JOIN hrm_settings s ON s.user_id = u.id AND s.setting_key = 'menu_orientation'
WHERE s.id IS NULL;
-- Settings dropdown and its pages.
INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'settings-general','Cáº¥u hÃ¬nh chung','#settings-general','settings','admin',10,1 FROM hrm_menus p WHERE p.menu_key='settings';
INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'menu-management','Quáº£n lÃ½ menu','#menu-management','grid','admin',20,1 FROM hrm_menus p WHERE p.menu_key='settings';INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'settings-menu','Giao diá»‡n menu','#settings-menu','grid','admin',15,1 FROM hrm_menus p WHERE p.menu_key='settings';
INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'settings-account','Quản lý tài khoản','#settings-account','users','admin',30,1 FROM hrm_menus p WHERE p.menu_key='settings';
