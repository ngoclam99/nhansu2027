-- Chạy một lần trên cơ sở dữ liệu hiện có. Giá trị 0 giữ nguyên chế độ không giới hạn.
ALTER TABLE `hrm_work_schedule`
  ADD COLUMN `daily_checkin_limit` int unsigned NOT NULL DEFAULT 0;
