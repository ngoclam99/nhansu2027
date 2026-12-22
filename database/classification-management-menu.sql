-- Thêm Quản lý phân loại vào dropdown Nhân sự.
-- Dropdown này được tạo từ các menu cấp 1 thuộc nhóm nhân sự.
INSERT INTO hrm_menus
    (parent_id, menu_key, label, route, icon_key, permission, sort_order, is_visible)
SELECT NULL, 'classification-management', 'Quản lý phân loại', '/classifications/manage', 'clock', 'admin', 28, 1
WHERE NOT EXISTS (
    SELECT 1 FROM hrm_menus WHERE menu_key = 'classification-management'
);
