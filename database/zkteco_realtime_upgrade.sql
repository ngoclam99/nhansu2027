-- Chạy một lần sau khi kiểm tra dữ liệu trùng hiện có.
-- Khóa này bảo vệ chống ghi trùng nếu ứng dụng chạy nhiều tiến trình.
ALTER TABLE `hrm_api_mcc_data`
  ADD UNIQUE KEY `uniq_mcc_realtime_event` (`device_id`, `user_id`, `timestamp`);
