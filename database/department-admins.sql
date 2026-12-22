-- Bổ sung danh sách tài khoản admin phụ trách phòng ban.
-- Chạy một lần trên CSDL hiện tại trước khi sử dụng chức năng Thêm admin.
ALTER TABLE hrm_department
ADD COLUMN list_admin JSON NULL AFTER weight;
