-- Script dự phòng. Chỉ chạy nếu cột work_history chưa tồn tại.
ALTER TABLE `hrm_employee_profiles`
    ADD COLUMN `work_history` TEXT DEFAULT NULL AFTER `notes`;
