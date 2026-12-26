# HRM Quản lý nhân sự

Ứng dụng quản lý nhân sự nội bộ, dùng Node.js, MySQL và các trang HTML tĩnh riêng theo route.

## Yêu cầu

- Node.js phiên bản 18 trở lên (khuyến nghị bản LTS hiện hành)
- MySQL tương thích với `mysql2`
- Cơ sở dữ liệu đã có các bảng HRM mà ứng dụng và migration cần dùng

## Cài đặt và chạy

1. Cài các package:

   ```bash
   npm install
   ```

2. Sao chép `.env.example` thành `.env`, rồi cập nhật kết nối MySQL và khóa phiên đăng nhập. `SESSION_SECRET` cần có ít nhất 32 ký tự.

3. Khởi động chế độ phát triển:

   ```bash
   npm run dev
   ```

   Hoặc chạy thông thường:

   ```bash
   npm start
   ```

Mặc định server chạy cổng `3000`. Có thể đổi bằng biến `PORT` trong `.env`.

## Cấu hình môi trường

| Biến | Mô tả |
| --- | --- |
| `APP_NAME` | Tên ứng dụng |
| `HOST` | Địa chỉ bind; mặc định `0.0.0.0` |
| `PORT` | Cổng HTTP; mặc định `3000` |
| `DB_HOST`, `DB_PORT` | Máy chủ và cổng MySQL |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Cơ sở dữ liệu và thông tin đăng nhập MySQL |
| `DB_CHARSET` | Bộ ký tự kết nối; mặc định `utf8mb4` |
| `SESSION_SECRET` | Khóa ký cookie phiên, tối thiểu 32 ký tự |
| `ZK_CONTROL_PASSWORD` | Mật khẩu xác nhận các thao tác điều khiển, xóa log và đồng bộ thời gian máy ZKTeco |
| `COOKIE_SECURE` | Đặt `true` khi phục vụ qua HTTPS |
| `GOOGLE_CLIENT_ID` | OAuth 2.0 Web Client ID của Google |
| `GOOGLE_CLIENT_SECRET` | OAuth 2.0 Client Secret, chỉ lưu phía server |
| `GOOGLE_CALLBACK_URL` | Authorized redirect URI, ví dụ `http://localhost:3000/api/auth/google/callback` |
| `GOOGLE_ALLOWED_DOMAIN` | Domain Google Workspace được phép đăng nhập; để trống để chấp nhận Gmail và mọi Workspace |

Không đưa `.env` thật lên Git.

## Cấu trúc chính

```text
database/       SQL schema và migration
models/         Truy vấn MySQL theo nhóm dữ liệu
routes/         Cấu hình route và dựng điều hướng từ dữ liệu menu
public/html/    Mỗi trang/route là một file HTML riêng
public/js/      JavaScript dùng chung và chức năng theo trang
public/css/     CSS dùng chung và CSS theo trang
public/img/     Ảnh giao diện
public/font/    Font chữ nội bộ
server.js       HTTP server, session, API và phục vụ trang
```

## Route và giao diện

Các route chính gồm `/login`, `/home`, `/employees`, `/employees/manage`, `/attendance`, `/leave`, `/payroll`, `/reports`, `/settings` và `/accounts`. Chi tiết route được khai báo tại `routes/pages.js`.

Các trang được compose từ master layout phía server: mỗi trang là một fragment tại `public/html/partials/ten-trang.html` (gồm các dòng metadata `layout:`, `title:`, `style:`, `script:` và phần markup riêng của trang), được ghép với `partials/layout-dashboard.html` hoặc `partials/layout-bare.html`. Kiểu menu ngang được áp bằng class `menu-horizontal` do server chèn vào `#dashboard-view` theo cấu hình đã lưu cho tài khoản quản trị.

Các mục điều hướng được lưu trong bảng `hrm_menus`, lọc theo vai trò và tải qua server/API. Khi thêm hoặc thay đổi menu, kiểm tra cấu hình trong model, route API, quyền truy cập và HTML tương ứng.

## Cơ sở dữ liệu

Các file SQL nằm trong `database/`. Một số migration hiện có:

- `migrate_menu_settings_per_user.sql`
- `migrate_top_level_account_menu.sql`
- `migrate_account_management.sql`
- `migrate_employee_management.sql`
- `migrate_google_login.sql`
- `checkin_schema.sql`

Migration không tự chạy khi khởi động ứng dụng. Kiểm tra nội dung và trạng thái schema hiện tại trước khi chạy SQL trên cơ sở dữ liệu.
