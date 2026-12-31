-- Cột người cập nhật cuối; created_by đã lưu ID người tạo.
ALTER TABLE hrm_news ADD COLUMN updated_by INT DEFAULT NULL AFTER created_by;
