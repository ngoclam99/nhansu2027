-- Tạo bảng ngày nghỉ
CREATE TABLE IF NOT EXISTS `hrm_day_off` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `day` TINYINT NOT NULL,
  `month` TINYINT NOT NULL,
  `year` SMALLINT NOT NULL,
  `title` VARCHAR(255) NOT NULL DEFAULT '',
  `created_at` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_year_month` (`year`, `month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Thêm menu Lịch làm việc dưới Chấm công nếu chưa có
INSERT INTO hrm_menus (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT
  (SELECT id FROM hrm_menus WHERE menu_key = 'attendance' LIMIT 1),
  'work-schedule', 'Lịch làm việc', '/work-schedule', 'calendar', 'admin', 50, 1
WHERE NOT EXISTS (SELECT 1 FROM hrm_menus WHERE menu_key = 'work-schedule');