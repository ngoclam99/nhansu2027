const routePages = {
    '/home': {
        key: 'overview',
        title: 'Tổng quan',
        description: 'Tổng quan hoạt động nhân sự của doanh nghiệp.'
    },
    '/tasks': {
        key: 'task-management',
        title: 'Quản lý công việc',
        description: 'Theo dõi và xử lý công việc.'
    },
    '/news': {
        key: 'news-list',
        title: 'Tin tức',
        description: 'Danh sách tin tức.'
    },
    '/news-management': {
        key: 'news-management',
        title: 'Quản lý tin tức',
        description: 'Quản lý tin tức và bài viết.',
        role: 'admin'
    },
    '/employees': {
        key: 'employee-management',
        title: 'Quản lý nhân viên',
        description: 'Danh sách và hồ sơ nhân viên.',
        role: 'admin'
    },
    '/employee-records': {
        key: 'employee-records',
        title: 'Khen thưởng - kỷ luật',
        description: 'Quản lý quyết định khen thưởng và kỷ luật nhân viên.',
        role: 'admin'
    },
    '/tag-mcc': {
        key: 'tag-mcc',
        title: 'Quản lý booking caddy',
        description: 'Thiết lập tag check-in và check-out theo phòng ban, tổ nhóm hoặc nhân viên.',
        role: 'admin'
    },
    '/devices': {
        key: 'device-management',
        title: 'Quản lý thiết bị MCC',
        description: 'Quản lý máy chấm công, kết nối và cấu hình đồng bộ dữ liệu.',
        role: 'admin'
    },
    '/devices/zk-control': {
        key: 'zkteco-control',
        title: 'Điều khiển máy ZKTeco',
        description: 'Đọc dữ liệu và điều khiển trực tiếp thiết bị bằng node-zklib.',
        role: 'admin'
    },
    '/groups/manage': {
        key: 'group-management',
        title: 'Quản lý tổ nhóm',
        description: 'Quản lý tổ nhóm theo phòng ban.',
        role: 'admin'
    },
    '/departments': {
        key: 'department-management',
        title: 'Quản lý phòng ban',
        description: 'Quản lý phòng ban và thứ tự hiển thị.',
        role: 'admin'
    },
    '/classifications/manage': {
        key: 'classification-management',
        title: 'Quản lý phân loại',
        description: 'Quản lý phân loại Checkin và Checkout theo phòng ban.',
        role: 'admin'
    },
    '/attendance': {
        key: 'attendance',
        title: 'Chấm công',
        description: 'Theo dõi thời gian làm việc và tình trạng chấm công.'
    },
    '/timesheet': {
        key: 'timesheet',
        title: 'Bảng chấm công',
        description: 'Theo dõi bảng công, số giờ làm và phân loại chấm công theo tháng.'
    },
    '/employee-payroll': {
        key: 'employee-payroll',
        title: 'Bảng lương nhân viên',
        description: 'Tổng hợp công và lương nhân viên theo tháng.',
        role: 'admin'
    },
    '/my-payroll': {
        key: 'my-payroll',
        title: 'Bảng lương cá nhân',
        description: 'Theo dõi lương và ngày công của bạn.',
        role: 'employee'
    },
    '/my-leave': {
        key: 'employee-leave',
        title: 'Xin nghỉ phép',
        description: 'Tạo và theo dõi đơn xin nghỉ phép cá nhân.',
        role: 'employee'
    },
    '/leave': {
        key: 'leave',
        title: 'Nghỉ phép',
        description: 'Quản lý đơn nghỉ phép và ngày nghỉ của nhân viên.',
        role: 'admin'
    },
    '/payroll': {
        key: 'payroll',
        title: 'Lương & phúc lợi',
        description: 'Quản lý bảng lương, phụ cấp và phúc lợi.'
    },
    '/reports': {
        key: 'reports',
        title: 'Báo cáo',
        description: 'Tổng hợp báo cáo hoạt động nhân sự.'
    },
    '/settings': {
        key: 'settings-general',
        title: 'Cấu hình',
        description: 'Thiết lập giao diện và điều hướng.',
        role: 'admin',
        settingsSection: 'general'
    },
    '/settings/menu': {
        key: 'settings-menu',
        title: 'Giao diện menu',
        description: 'Chọn kiểu hiển thị thanh điều hướng.',
        role: 'admin',
        settingsSection: 'menu'
    },
    '/settings/menus': {
        key: 'menu-management',
        title: 'Quản lý menu',
        description: 'Thêm, sắp xếp và cập nhật các mục điều hướng.',
        role: 'admin',
        settingsSection: 'menu-management'
    },
    '/settings/accounts': {
        key: 'settings-account',
        title: 'Quản lý tài khoản',
        description: 'Danh sách và quyền truy cập tài khoản.',
        role: 'admin',
        settingsSection: 'account-management'
    },
    '/accounts': {
        key: 'account-management',
        title: 'Quản lý tài khoản',
        description: 'Danh sách và quyền truy cập tài khoản.',
        role: 'admin',
        settingsSection: 'account-management'
    },
    '/accounts/new': {
        key: 'account-editor',
        title: 'Thêm tài khoản',
        description: 'Tạo tài khoản đăng nhập mới.',
        role: 'admin',
        settingsSection: 'account-editor'
    },
    '/settings/accounts/new': {
        key: 'account-editor',
        title: 'Thêm tài khoản',
        description: 'Tạo tài khoản đăng nhập mới.',
        role: 'admin',
        settingsSection: 'account-editor'
    },
    '/work-schedule': {
        key: 'work-schedule',
        title: 'Lich lam viec',
        description: 'Quan ly ca lam viec va ngay nghi cua nhan vien.',
        role: 'admin'
    },
    '/checkin-admin': {
        key: 'checkin-admin',
        title: 'Quản lý chấm công',
        description: 'Theo dõi, checkin/checkout và thống kê chấm công nhân viên theo ngày.',
        role: 'admin'
    },
    '/profile/settings': {
        key: 'profile-settings',
        title: 'Cài đặt cá nhân',
        description: 'Tùy chỉnh giao diện và hiển thị menu cá nhân.'
    }
};

function taskDetailPage(pathname) {
    return /^\/tasks\/(?:[a-z0-9]+(?:-[a-z0-9]+)*-)?\d+$/.test(pathname)
        ? { key: 'task-detail', title: 'Chi tiết công việc', description: 'Thông tin công việc.' }
        : null;
}

module.exports = { routePages, taskDetailPage };
