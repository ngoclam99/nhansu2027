-- Check-in module schema for nhansu2027.
-- Safe to run repeatedly: existing tables/views are preserved.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `hrm_site_branding` (
  `id` tinyint unsigned NOT NULL PRIMARY KEY,
  `site_name` varchar(100) NOT NULL,
  `logo` longblob DEFAULT NULL,
  `logo_mime` varchar(20) NOT NULL DEFAULT '',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `hrm_face` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `userid` int NOT NULL DEFAULT 0,
  `userid_for` int NOT NULL DEFAULT 0,
  `start_time` int NOT NULL DEFAULT 0,
  `end_time` int NOT NULL DEFAULT 0,
  `recognition_rate` float NOT NULL DEFAULT 0,
  `img_start` varchar(255) NOT NULL DEFAULT '',
  `img_end` varchar(255) NOT NULL DEFAULT '',
  `status` int NOT NULL DEFAULT 0,
  `location` varchar(255) NOT NULL DEFAULT '',
  `address` varchar(255) NOT NULL DEFAULT '',
  `ip` varchar(30) NOT NULL DEFAULT '',
  `checkout_ip` varchar(30) NOT NULL DEFAULT '',
  `checkout_recognition_rate` float NOT NULL DEFAULT 0,
  `checkout_latitude` varchar(20) NOT NULL DEFAULT '',
  `checkout_longitude` varchar(20) NOT NULL DEFAULT '',
  `checkout_address` varchar(255) NOT NULL DEFAULT '',
  `note` varchar(255) NOT NULL DEFAULT '',
  `id_classification_checkin` int NOT NULL DEFAULT 0,
  `id_classification_checkout` int NOT NULL DEFAULT 0,
  `id_device_checkin` int NOT NULL DEFAULT 0,
  `id_device_checkout` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`), KEY `userid_for` (`userid_for`),
  KEY `idx_userid_starttime` (`userid`,`start_time`),
  KEY `idx_starttime_endtime_status` (`start_time`,`end_time`,`status`),
  KEY `idx_userid_date_status` (`userid`,`start_time`,`status`),
  KEY `idx_endtime_status` (`end_time`,`status`),
  KEY `idx_classification_checkin` (`id_classification_checkin`),
  KEY `idx_classification_checkout` (`id_classification_checkout`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_person` (
  `id` int unsigned NOT NULL AUTO_INCREMENT, `foder_img` varchar(255) NOT NULL DEFAULT '',
  `foder_backup` varchar(255) NOT NULL DEFAULT '', `addtime` int NOT NULL DEFAULT 0,
  `fullname` varchar(255) NOT NULL DEFAULT '', `birthday` varchar(20) NOT NULL DEFAULT '',
  `num_img` int NOT NULL DEFAULT 0, `status` int NOT NULL DEFAULT 0,
  `updatetime` int NOT NULL DEFAULT 0, `userid` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`), KEY `idx_person_userid` (`userid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_work_schedule` (
  `id` int unsigned NOT NULL AUTO_INCREMENT, `title` varchar(255) NOT NULL DEFAULT '',
  `addtime` int NOT NULL DEFAULT 0, `finishtime` int NOT NULL DEFAULT 0,
  `workday` varchar(255) NOT NULL DEFAULT '', `day_off` varchar(255) NOT NULL DEFAULT '',
  `total_work` int NOT NULL DEFAULT 0, `morning_addtime` varchar(10) NOT NULL DEFAULT '',
  `morning_endtime` varchar(10) NOT NULL DEFAULT '', `afternoon_addtime` varchar(10) NOT NULL DEFAULT '',
  `afternoon_endtime` varchar(10) NOT NULL DEFAULT '', `morning_work_time` varchar(10) NOT NULL DEFAULT '',
  `afternoon_work_time` varchar(10) NOT NULL DEFAULT '', `month` int NOT NULL DEFAULT 0,
  `year` int NOT NULL DEFAULT 0, `daily_checkin_limit` int unsigned NOT NULL DEFAULT 0,
  `overtime_start` varchar(8) NOT NULL DEFAULT '', `overtime_end` varchar(8) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`), KEY `idx_schedule_month_year` (`year`,`month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_work_calendar_override` (
  `work_date` date NOT NULL, `is_working` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`work_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_day_off` (
  `id` int unsigned NOT NULL AUTO_INCREMENT, `title` varchar(255) NOT NULL DEFAULT '',
  `day` int NOT NULL DEFAULT 0, `month` int NOT NULL DEFAULT 0, `year` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`), KEY `idx_day_off_date` (`year`,`month`,`day`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_leave_request` (
  `id` int NOT NULL AUTO_INCREMENT, `userid` int NOT NULL DEFAULT 0,
  `start_date` date NOT NULL, `end_date` date NOT NULL,
  `leave_type` tinyint NOT NULL DEFAULT 1, `session` tinyint NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL DEFAULT '', `status` tinyint NOT NULL DEFAULT 0,
  `addtime` int NOT NULL DEFAULT 0, `updatetime` int NOT NULL DEFAULT 0,
  `admin_userid` int NOT NULL DEFAULT 0, `admin_note` text DEFAULT NULL,
  `history` longtext DEFAULT NULL, `id_classification` int NOT NULL DEFAULT 0,
  `total_days` smallint unsigned NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`), KEY `idx_leave_user` (`userid`),
  KEY `idx_leave_status_date` (`status`,`start_date`,`end_date`),
  KEY `idx_leave_classification` (`id_classification`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_day_off_request` (
  `id` int NOT NULL AUTO_INCREMENT, `leave_request_id` int NOT NULL DEFAULT 0,
  `userid` int NOT NULL DEFAULT 0, `day` int NOT NULL,
  `month` int NOT NULL, `year` int NOT NULL, `leave_type` tinyint NOT NULL DEFAULT 1,
  `session` tinyint NOT NULL DEFAULT 0, `title` varchar(255) NOT NULL,
  `status` tinyint NOT NULL DEFAULT 0, `addtime` int NOT NULL DEFAULT 0,
  `updatetime` int NOT NULL DEFAULT 0, `admin_userid` int NOT NULL DEFAULT 0,
  `admin_note` text DEFAULT NULL, `history` text DEFAULT NULL,
  `id_classification` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`),
  KEY `leave_request_id` (`leave_request_id`), KEY `userid` (`userid`),
  KEY `day_month_year` (`day`,`month`,`year`), KEY `status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_display_calendar` (
  `id` int unsigned NOT NULL AUTO_INCREMENT, `userid` int NOT NULL DEFAULT 0,
  `calendar_type` varchar(50) NOT NULL DEFAULT '', `title` varchar(255) NOT NULL DEFAULT '',
  `color` varchar(20) NOT NULL DEFAULT '', `is_display` tinyint NOT NULL DEFAULT 1,
  `weight` smallint NOT NULL DEFAULT 0, `addtime` int NOT NULL DEFAULT 0,
  `updatetime` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`), KEY `userid` (`userid`),
  KEY `calendar_type` (`calendar_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_config` (
  `id` int NOT NULL AUTO_INCREMENT, `name` varchar(255) NOT NULL DEFAULT '',
  `value` varchar(255) NOT NULL DEFAULT '', `note` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`), UNIQUE KEY `uniq_config_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_classification` (
  `id` int NOT NULL AUTO_INCREMENT, `title` varchar(50) NOT NULL DEFAULT '',
  `note_c` varchar(50) NOT NULL DEFAULT '', `id_symbol` varchar(30) NOT NULL DEFAULT '',
  `id_department` int unsigned NOT NULL DEFAULT 0, PRIMARY KEY (`id`),
  KEY `id_department` (`id_department`), KEY `idx_department_title` (`id_department`,`title`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_department` (
  `id` int NOT NULL AUTO_INCREMENT, `title` varchar(255) NOT NULL DEFAULT '',
  `alias` varchar(255) NOT NULL DEFAULT '', `addtime` int NOT NULL DEFAULT 0,
  `weight` int NOT NULL DEFAULT 1, `list_admin` json DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_group` (
  `id` int NOT NULL AUTO_INCREMENT, `title` varchar(255) NOT NULL DEFAULT '',
  `id_department` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`), KEY `id_department` (`id_department`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_employee_profiles` (
  `user_id` int unsigned NOT NULL, `employee_code` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL, `gender` char(1) NOT NULL DEFAULT 'N',
  `birthday` date DEFAULT NULL, `department_id` int NOT NULL DEFAULT 0,
  `group_id` int NOT NULL DEFAULT 0, `position` varchar(255) NOT NULL DEFAULT '',
  `phone` varchar(50) NOT NULL DEFAULT '', `mcc_id` varchar(100) NOT NULL DEFAULT '',
  `starting_date` date DEFAULT NULL, `notes` text DEFAULT NULL, `work_history` text DEFAULT NULL,
  `add_to_mcc_devices` tinyint(1) NOT NULL DEFAULT 0, `sync_to_mcc` tinyint(1) NOT NULL DEFAULT 0,
  `mcc_device_ids` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`), UNIQUE KEY `uniq_employee_code` (`employee_code`),
  UNIQUE KEY `uniq_employee_email` (`email`),
  KEY `idx_employee_department_group` (`department_id`,`group_id`),
  KEY `idx_employee_mcc_id` (`mcc_id`),
  CONSTRAINT `fk_employee_profile_user` FOREIGN KEY (`user_id`)
    REFERENCES `hrm_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_history_checkin` (
  `id` int NOT NULL AUTO_INCREMENT, `userid` int NOT NULL DEFAULT 0,
  `id_checkin` int NOT NULL DEFAULT 0, `addtime` int NOT NULL DEFAULT 0,
  `tag` varchar(50) NOT NULL DEFAULT '', `symbol` varchar(50) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`), KEY `userid` (`userid`), KEY `id_checkin` (`id_checkin`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_symbol` (
  `id` int NOT NULL AUTO_INCREMENT, `name` varchar(255) NOT NULL DEFAULT '',
  `note` varchar(255) NOT NULL DEFAULT '', PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_work_report` (
  `id` int NOT NULL AUTO_INCREMENT, `userid` int NOT NULL DEFAULT 0,
  `addtime` int NOT NULL DEFAULT 0, `updattime` int NOT NULL DEFAULT 0,
  `title` varchar(500) NOT NULL DEFAULT '', `content` text DEFAULT NULL,
  `note` text DEFAULT NULL, `link` varchar(255) NOT NULL DEFAULT '',
  `status` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`), KEY `userid` (`userid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_daily_stats` (
  `id` int NOT NULL AUTO_INCREMENT, `date` date NOT NULL,
  `department_id` int DEFAULT 0, `group_id` int DEFAULT 0, `total_staff` int DEFAULT 0,
  `total_checkin` int DEFAULT 0, `total_checkout` int DEFAULT 0,
  `total_not_checkin` int DEFAULT 0,
  `last_updated` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`), UNIQUE KEY `idx_date_dept_group` (`date`,`department_id`,`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_work_schedule_day_off` (
  `id` int NOT NULL AUTO_INCREMENT, `schedule_id` int NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL DEFAULT '', `day` date DEFAULT NULL,
  `month` int NOT NULL DEFAULT 0, `year` int NOT NULL DEFAULT 0,
  `start_date` date DEFAULT NULL, `end_date` date DEFAULT NULL,
  `note` text DEFAULT NULL, PRIMARY KEY (`id`),
  KEY `idx_schedule_date` (`schedule_id`,`year`,`month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_employee_records` (
  `id` int NOT NULL AUTO_INCREMENT, `userid` int NOT NULL DEFAULT 0,
  `category_id` int NOT NULL DEFAULT 0, `title` varchar(500) NOT NULL DEFAULT '',
  `content` text DEFAULT NULL, `note` text DEFAULT NULL, `record_time` int NOT NULL DEFAULT 0,
  `status` tinyint NOT NULL DEFAULT 0, `created_by` int NOT NULL DEFAULT 0,
  `approved_by` int NOT NULL DEFAULT 0, `addtime` int NOT NULL DEFAULT 0,
  `updatetime` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`),
  KEY `idx_record_user_time` (`userid`,`record_time`), KEY `idx_record_category` (`category_id`),
  KEY `idx_record_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_record_categories` (
  `id` int NOT NULL AUTO_INCREMENT, `title` varchar(255) NOT NULL DEFAULT '',
  `description` text DEFAULT NULL, `color` varchar(30) NOT NULL DEFAULT '',
  `icon` varchar(100) NOT NULL DEFAULT '', `weight` int NOT NULL DEFAULT 0,
  `status` tinyint NOT NULL DEFAULT 1, PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `hrm_record_categories` (`title`, `description`, `color`, `icon`, `weight`, `status`)
SELECT 'Khen thưởng', 'Quyết định khen thưởng nhân viên', '#16a34a', 'award', 10, 1
WHERE NOT EXISTS (SELECT 1 FROM `hrm_record_categories` WHERE `title` = 'Khen thưởng');
INSERT INTO `hrm_record_categories` (`title`, `description`, `color`, `icon`, `weight`, `status`)
SELECT 'Kỷ luật', 'Quyết định kỷ luật nhân viên', '#dc2626', 'warning', 20, 1
WHERE NOT EXISTS (SELECT 1 FROM `hrm_record_categories` WHERE `title` = 'Kỷ luật');

CREATE TABLE IF NOT EXISTS `hrm_api_attendance_devices` (
  `id` int NOT NULL AUTO_INCREMENT, `device_name` varchar(255) NOT NULL DEFAULT '',
  `device_ip` varchar(100) NOT NULL DEFAULT '', `resolved_ip` varchar(100) NOT NULL DEFAULT '',
  `device_port` int NOT NULL DEFAULT 4370, `device_password` varchar(100) NOT NULL DEFAULT '',
  `device_type` varchar(50) NOT NULL DEFAULT 'zkteco', `sync_enabled` tinyint NOT NULL DEFAULT 1,
  `get_user` tinyint NOT NULL DEFAULT 0, `notes` text DEFAULT NULL, `status` int NOT NULL DEFAULT 1,
  `is_active` tinyint NOT NULL DEFAULT 1, `connection_status` varchar(30) NOT NULL DEFAULT '',
  `last_seen` datetime DEFAULT NULL, `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`), UNIQUE KEY `uniq_device_endpoint` (`device_ip`,`device_port`),
  KEY `idx_device_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_api_attendance_sessions` (
  `id` bigint NOT NULL AUTO_INCREMENT, `device_id` int NOT NULL DEFAULT 0,
  `user_id` varchar(100) NOT NULL DEFAULT '', `userid_api` int NOT NULL DEFAULT 0,
  `user_name` varchar(100) NOT NULL DEFAULT '', `full_name` varchar(255) NOT NULL DEFAULT '',
  `department_name` varchar(255) NOT NULL DEFAULT '', `group_name` varchar(255) NOT NULL DEFAULT '',
  `session_date` date DEFAULT NULL, `checkin_time` int NOT NULL DEFAULT 0,
  `checkout_time` int NOT NULL DEFAULT 0, `session_duration` int NOT NULL DEFAULT 0,
  `session_status` varchar(30) NOT NULL DEFAULT '', `checkin_device_id` int NOT NULL DEFAULT 0,
  `checkout_device_id` int NOT NULL DEFAULT 0, `checkin_device_name` varchar(255) NOT NULL DEFAULT '',
  `checkout_device_name` varchar(255) NOT NULL DEFAULT '', `device_name` varchar(255) NOT NULL DEFAULT '',
  `id_mcc` varchar(100) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`), KEY `idx_session_user_date` (`user_id`,`session_date`),
  KEY `idx_session_api_date` (`userid_api`,`session_date`), KEY `idx_session_device` (`device_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_api_mcc_data` (
  `id` bigint NOT NULL AUTO_INCREMENT, `user_id` varchar(100) NOT NULL DEFAULT '',
  `userid_api` int NOT NULL DEFAULT 0, `detail_user` varchar(255) NOT NULL DEFAULT '',
  `timestamp` datetime NOT NULL, `time_custom` int NOT NULL DEFAULT 0, `uid` int NOT NULL DEFAULT 0,
  `check_type` int NOT NULL DEFAULT 0, `detail` text DEFAULT NULL,
  `full_name` varchar(255) NOT NULL DEFAULT '', `user_name` varchar(100) NOT NULL DEFAULT '',
  `check_action` enum('Checkin','Checkout') NOT NULL DEFAULT 'Checkin',
  `sync_status` enum('pending','synced','failed','manual') NOT NULL DEFAULT 'pending',
  `sync_response` text DEFAULT NULL, `device_id` int NOT NULL DEFAULT 0,
  `device_name` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`), KEY `idx_mcc_user_time` (`user_id`,`timestamp`),
  KEY `idx_mcc_api_user_time` (`userid_api`,`timestamp`), KEY `idx_mcc_device_time` (`device_id`,`timestamp`),
  KEY `idx_mcc_sync_status` (`sync_status`),
  UNIQUE KEY `uniq_mcc_realtime_event` (`device_id`,`user_id`,`timestamp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fields added by bulk import and MCC management screens.
ALTER TABLE `hrm_api_mcc_data`
  ADD COLUMN IF NOT EXISTS `id_mcc` varchar(100) NOT NULL DEFAULT '' AFTER `id`,
  ADD COLUMN IF NOT EXISTS `check_time` datetime DEFAULT NULL AFTER `timestamp`,
  ADD COLUMN IF NOT EXISTS `status` int NOT NULL DEFAULT 0 AFTER `sync_response`,
  ADD COLUMN IF NOT EXISTS `raw_data` longtext DEFAULT NULL AFTER `status`;

CREATE TABLE IF NOT EXISTS `hrm_classification_mcc` (
  `id` int NOT NULL AUTO_INCREMENT, `id_department` int NOT NULL DEFAULT 0,
  `id_group` int NOT NULL DEFAULT 0, `tag_checkin` int NOT NULL DEFAULT 0,
  `tag_checkout` int NOT NULL DEFAULT 0, `target_type` varchar(30) NOT NULL DEFAULT '',
  `start_date` date DEFAULT NULL, `end_date` date DEFAULT NULL,
  `list_userid` text DEFAULT NULL, `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`), KEY `idx_department` (`id_department`), KEY `idx_group` (`id_group`),
  KEY `idx_department_group` (`id_department`,`id_group`), KEY `idx_target_type` (`target_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Per employee dynamic tag tables are created at runtime by manage-tagmcc.php.
CREATE TABLE IF NOT EXISTS `hrm_menu_roles` (
  `menu_id` int unsigned NOT NULL,
  `role_id` int unsigned NOT NULL,
  PRIMARY KEY (`menu_id`,`role_id`),
  CONSTRAINT `fk_hrm_menu_roles_menu` FOREIGN KEY (`menu_id`) REFERENCES `hrm_menus` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_hrm_menu_roles_role` FOREIGN KEY (`role_id`) REFERENCES `hrm_roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
-- The original module dump's view stub is deliberately omitted; replace DEFINER-bound dump view with this portable view.
CREATE OR REPLACE VIEW `hrm_checkout_summary` AS
SELECT f.userid AS userid, DATE(FROM_UNIXTIME(f.start_time)) AS checkin_date,
       COUNT(f.id) AS total_checkin_checkout, MIN(f.start_time) AS first_checkin_time,
       MAX(f.end_time) AS last_checkout_time
FROM `hrm_face` f
WHERE f.end_time > 0 AND f.status = 2
GROUP BY f.userid, DATE(FROM_UNIXTIME(f.start_time));

CREATE TABLE IF NOT EXISTS `hrm_settings` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`), UNIQUE KEY `uniq_hrm_user_setting` (`user_id`,`setting_key`),
  CONSTRAINT `fk_hrm_setting_user` FOREIGN KEY (`user_id`) REFERENCES `hrm_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hrm_menus` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `parent_id` int unsigned DEFAULT NULL,
  `menu_key` varchar(100) NOT NULL,
  `label` varchar(120) NOT NULL,
  `route` varchar(190) NOT NULL DEFAULT '#',
  `icon_key` varchar(50) NOT NULL DEFAULT 'grid',
  `permission` varchar(50) NOT NULL DEFAULT 'all',
  `sort_order` int NOT NULL DEFAULT 0,
  `is_visible` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`), UNIQUE KEY `uniq_hrm_menu_key` (`menu_key`),
  KEY `idx_hrm_menu_parent_order` (`parent_id`,`sort_order`),
  CONSTRAINT `fk_hrm_menu_parent` FOREIGN KEY (`parent_id`) REFERENCES `hrm_menus` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `hrm_settings` (`user_id`,`setting_key`,`setting_value`,`description`)
SELECT `id`,'menu_orientation','vertical','Kiá»ƒu hiá»ƒn thá»‹ menu: vertical hoáº·c horizontal' FROM `hrm_users`;

INSERT IGNORE INTO `hrm_menus` (`menu_key`,`label`,`route`,`icon_key`,`permission`,`sort_order`) VALUES
('overview','Tá»•ng quan','#home','grid','all',10),
('employees','NhÃ¢n viÃªn','#employees','users','admin',20),
('employee-management','Quản lý nhân viên','/employees/manage','users','admin',25),
('attendance','Cháº¥m cÃ´ng','#attendance','clock','all',30),
('tag-mcc','Quản lý booking caddy','/tag-mcc','clock','admin',38),
('device-management','Quản lý thiết bị MCC','/devices','clock','admin',39),
('employee-leave','Nghỉ phép','/my-leave','calendar','employee',45),
('leave','Quản lý nghỉ phép','/leave','calendar','admin',40),
('payroll','LÆ°Æ¡ng & phÃºc lá»£i','#payroll','wallet','admin',50),
('reports','BÃ¡o cÃ¡o','#reports','chart','admin',60),
('settings','CÃ i Ä‘áº·t','#settings','settings','admin',70);


-- Settings dropdown and its pages.
INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'settings-general','Cáº¥u hÃ¬nh chung','#settings-general','settings','admin',10,1 FROM hrm_menus p WHERE p.menu_key='settings';
INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'menu-management','Quáº£n lÃ½ menu','#menu-management','grid','admin',20,1 FROM hrm_menus p WHERE p.menu_key='settings';INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'settings-menu','Giao diá»‡n menu','#settings-menu','grid','admin',15,1 FROM hrm_menus p WHERE p.menu_key='settings';
INSERT IGNORE INTO hrm_menus (parent_id,menu_key,label,route,icon_key,permission,sort_order,is_visible)
SELECT p.id,'settings-account','Quản lý tài khoản','#settings-account','users','admin',30,1 FROM hrm_menus p WHERE p.menu_key='settings';
