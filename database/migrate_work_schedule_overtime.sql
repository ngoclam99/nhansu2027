-- Lưu khung giờ làm thêm riêng với giờ hành chính.
ALTER TABLE `hrm_work_schedule`
  ADD COLUMN `overtime_start` varchar(8) NOT NULL DEFAULT '',
  ADD COLUMN `overtime_end` varchar(8) NOT NULL DEFAULT '';
