-- Cấu trúc quản lý nghỉ phép cho các hệ thống đang hoạt động.
-- Chạy một lần trước khi truy cập trang /leave.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `hrm_leave_request` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userid` int NOT NULL DEFAULT 0,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `leave_type` tinyint NOT NULL DEFAULT 1,
  `session` tinyint NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL DEFAULT '',
  `status` tinyint NOT NULL DEFAULT 0,
  `addtime` int NOT NULL DEFAULT 0,
  `updatetime` int NOT NULL DEFAULT 0,
  `admin_userid` int NOT NULL DEFAULT 0,
  `admin_note` text DEFAULT NULL,
  `history` longtext DEFAULT NULL,
  `id_classification` int NOT NULL DEFAULT 0,
  `total_days` smallint unsigned NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_leave_user` (`userid`),
  KEY `idx_leave_status_date` (`status`,`start_date`,`end_date`),
  KEY `idx_leave_classification` (`id_classification`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `hrm_day_off_request`
  ADD COLUMN `leave_request_id` int NOT NULL DEFAULT 0 AFTER `id`,
  ADD KEY `leave_request_id` (`leave_request_id`);

UPDATE `hrm_menus`
SET `label` = 'Quản lý nghỉ phép', `route` = '/leave', `permission` = 'admin'
WHERE `menu_key` = 'leave';
