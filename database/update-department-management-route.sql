-- Cập nhật route Quản lý phòng ban sang đường dẫn ngắn gọn.
UPDATE hrm_menus
SET route = '/departments'
WHERE menu_key = 'department-management';
