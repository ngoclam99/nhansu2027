-- Run once with the HRM database selected.
-- Employee accounts continue to live in hrm_users; this table stores staff details.
CREATE TABLE IF NOT EXISTS `hrm_employee_profiles` (
  `user_id` int unsigned NOT NULL,
  `employee_code` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `gender` char(1) NOT NULL DEFAULT 'N',
  `birthday` date DEFAULT NULL,
  `department_id` int NOT NULL DEFAULT 0,
  `group_id` int NOT NULL DEFAULT 0,
  `position` varchar(255) NOT NULL DEFAULT '',
  `phone` varchar(50) NOT NULL DEFAULT '',
  `mcc_id` varchar(100) NOT NULL DEFAULT '',
  `starting_date` date DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `add_to_mcc_devices` tinyint(1) NOT NULL DEFAULT 0,
  `sync_to_mcc` tinyint(1) NOT NULL DEFAULT 0,
  `mcc_device_ids` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uniq_employee_code` (`employee_code`),
  UNIQUE KEY `uniq_employee_email` (`email`),
  KEY `idx_employee_department_group` (`department_id`,`group_id`),
  KEY `idx_employee_mcc_id` (`mcc_id`),
  CONSTRAINT `fk_employee_profile_user` FOREIGN KEY (`user_id`)
    REFERENCES `hrm_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `hrm_employee_profiles`
  ADD COLUMN IF NOT EXISTS `sync_to_mcc` tinyint(1) NOT NULL DEFAULT 0 AFTER `add_to_mcc_devices`;

INSERT IGNORE INTO `hrm_menus`
  (`parent_id`,`menu_key`,`label`,`route`,`icon_key`,`permission`,`sort_order`,`is_visible`)
VALUES
  (NULL,'employee-management','Quản lý nhân viên','/employees/manage','users','admin',25,1);
