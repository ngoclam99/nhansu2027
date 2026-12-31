-- Tệp mới được lưu ngoài CSDL; giữ bytes để đọc tệp cũ.
ALTER TABLE hrm_news_attachments ADD COLUMN storage_name VARCHAR(32) DEFAULT NULL AFTER size;
