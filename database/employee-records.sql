-- Script dự phòng cho môi trường không cho phép ứng dụng tự khởi tạo CSDL.
-- Ứng dụng cũng tự động chạy các câu lệnh tương đương khi khởi động.
CREATE TABLE IF NOT EXISTS `hrm_record_categories` (
  `id` int NOT NULL AUTO_INCREMENT, `title` varchar(255) NOT NULL DEFAULT '',
  `description` text DEFAULT NULL, `color` varchar(30) NOT NULL DEFAULT '',
  `icon` varchar(100) NOT NULL DEFAULT '', `weight` int NOT NULL DEFAULT 0,
  `status` tinyint NOT NULL DEFAULT 1, PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `hrm_employee_records` (
  `id` int NOT NULL AUTO_INCREMENT, `userid` int NOT NULL DEFAULT 0,
  `category_id` int NOT NULL DEFAULT 0, `title` varchar(500) NOT NULL DEFAULT '',
  `content` text DEFAULT NULL, `note` text DEFAULT NULL, `record_time` int NOT NULL DEFAULT 0,
  `status` tinyint NOT NULL DEFAULT 1, `created_by` int NOT NULL DEFAULT 0,
  `approved_by` int NOT NULL DEFAULT 0, `addtime` int NOT NULL DEFAULT 0,
  `updatetime` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`),
  KEY `idx_record_user_time` (`userid`,`record_time`), KEY `idx_record_category` (`category_id`),
  KEY `idx_record_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `hrm_record_categories` (`title`,`description`,`color`,`icon`,`weight`,`status`)
SELECT 'Khen thưởng','Quyết định khen thưởng nhân viên','#16a34a','award',10,1
WHERE NOT EXISTS (SELECT 1 FROM `hrm_record_categories` WHERE `title`='Khen thưởng');
INSERT INTO `hrm_record_categories` (`title`,`description`,`color`,`icon`,`weight`,`status`)
SELECT 'Kỷ luật','Quyết định kỷ luật nhân viên','#dc2626','warning',20,1
WHERE NOT EXISTS (SELECT 1 FROM `hrm_record_categories` WHERE `title`='Kỷ luật');
INSERT INTO `hrm_menus` (`parent_id`,`menu_key`,`label`,`route`,`icon_key`,`permission`,`sort_order`,`is_visible`)
SELECT NULL,'employee-records','Khen thưởng - kỷ luật','/employee-records','chart','admin',65,1
WHERE NOT EXISTS (SELECT 1 FROM `hrm_menus` WHERE `menu_key`='employee-records');
