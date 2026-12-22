-- Chuyển dữ liệu phân loại chấm công từ hệ thống chamcong2026.
-- Phòng ban được ánh xạ theo tên để không phụ thuộc ID giữa hai CSDL.
-- Câu lệnh có thể chạy lại: các ID đã tồn tại sẽ được bỏ qua.

START TRANSACTION;

INSERT INTO hrm_classification
    (id, title, note_c, id_symbol, id_department)
SELECT
    source_classification.id,
    source_classification.title,
    source_classification.note_c,
    source_classification.id_symbol,
    target_department.id
FROM chamcong2026.nv5_vi_checkin_classification AS source_classification
INNER JOIN chamcong2026.nv5_vi_checkin_department AS source_department
    ON source_department.id = source_classification.id_department
INNER JOIN hrm_department AS target_department
    ON target_department.title = source_department.title
WHERE NOT EXISTS (
    SELECT 1
    FROM hrm_classification AS existing_classification
    WHERE existing_classification.id = source_classification.id
)
ORDER BY source_classification.id;

COMMIT;
