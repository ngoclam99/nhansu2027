-- Thêm cột created_at vào hrm_day_off nếu chưa tồn tại
-- Chạy migration này nếu bảng hrm_day_off được tạo trước khi có cột created_at
ALTER TABLE `hrm_day_off`
  ADD COLUMN IF NOT EXISTS `created_at` INT NOT NULL DEFAULT 0;
