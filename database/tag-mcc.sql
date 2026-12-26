-- Cấu hình tag check-in/check-out cho booking caddy.
-- Chạy một lần với CSDL HRM đang được chọn nếu không dùng cơ chế khởi tạo của ứng dụng.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `hrm_classification_mcc` (
  `id` int NOT NULL AUTO_INCREMENT,
  `id_department` int NOT NULL DEFAULT 0,
  `id_group` int NOT NULL DEFAULT 0,
  `tag_checkin` int NOT NULL DEFAULT 0,
  `tag_checkout` int NOT NULL DEFAULT 0,
  `target_type` varchar(30) NOT NULL DEFAULT '',
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `list_userid` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_mcc_department` (`id_department`),
  KEY `idx_mcc_group` (`id_group`),
  KEY `idx_mcc_scope_date` (`target_type`,`start_date`,`end_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `hrm_menus`
  (`parent_id`,`menu_key`,`label`,`route`,`icon_key`,`permission`,`sort_order`,`is_visible`)
SELECT NULL,'tag-mcc','Quản lý booking caddy','/tag-mcc','clock','admin',38,1
WHERE NOT EXISTS (SELECT 1 FROM `hrm_menus` WHERE `menu_key`='tag-mcc');
