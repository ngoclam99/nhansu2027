-- Lưu lựa chọn ngày cuối tuần theo từng ngày cụ thể.
CREATE TABLE IF NOT EXISTS `hrm_work_calendar_override` (
  `work_date` date NOT NULL,
  `is_working` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`work_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
