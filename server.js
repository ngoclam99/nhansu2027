const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const createUserModel = require('./models/users');
const createSettingsModel = require('./models/settings');
const createAccountModel = require('./models/accounts');
const createSiteBrandingModel = require('./models/site-branding');
const { handleSiteBranding } = require('./routes/site-branding');
const createRoleModel = require('./models/roles');
const { handleRoles } = require('./routes/roles');
const createMenuModel = require('./models/menus');
const createEmployeeModel = require('./models/employees');
const createCheckinModel = require('./models/checkin');
const createWorkScheduleModel = require('./models/work-schedule');
const createCheckinAdminModel = require('./models/checkin-admin');
const createGroupManagementModel = require('./models/group-management');
const createDepartmentManagementModel = require('./models/department-management');
const createClassificationManagementModel = require('./models/classification-management');
const createLeaveManagementModel = require('./models/leave-management');
const createTimesheetModel = require('./models/timesheet');
const createEmployeePayrollModel = require('./models/employee-payroll');
const createEmployeeLeaveModel = require('./models/employee-leave');
const createDashboardModel = require('./models/dashboard');
const createEmployeeRecordsModel = require('./models/employee-records');
const createNewsManagementModel = require('./models/news-management');
const createTaskManagementModel = require('./models/task-management');
const createNotificationModel = require('./models/notifications');
const createNotificationSocket = require('./services/notification-socket');
const { handleNotifications } = require('./routes/notifications');
const createEmployeeProfileModel = require('./models/employee-profile');
const createTagMccModel = require('./models/tag-mcc');
const createDeviceManagementModel = require('./models/device-management');
const createZktecoRealtimeModel = require('./models/zkteco-realtime');
const createZktecoService = require('./services/zkteco-service');
const { handleCheckinAdmin } = require('./routes/checkin-admin');
const { handleGroupManagement } = require('./routes/group-management');
const { handleDepartmentManagement } = require('./routes/department-management');
const { handleClassificationManagement } = require('./routes/classification-management');
const { handleLeaveManagement } = require('./routes/leave-management');
const { handleTimesheet } = require('./routes/timesheet');
const { handleEmployeePayroll } = require('./routes/employee-payroll');
const { handleEmployeeLeave } = require('./routes/employee-leave');
const { handleDashboard } = require('./routes/dashboard');
const { handleEmployeeRecords } = require('./routes/employee-records');
const { handleNewsManagement } = require('./routes/news-management');
const { handleNews } = require('./routes/news');
const { handleTaskManagement } = require('./routes/task-management');
const { handleEmployeeProfile } = require('./routes/employee-profile');
const { handleTagMcc } = require('./routes/tag-mcc');
const { handleDeviceManagement } = require('./routes/device-management');
const { handleZktecoControl } = require('./routes/zkteco-control');
const { routePages, taskDetailPage } = require('./routes/pages');
const { renderMenuNavigation, renderEmployeeNavigation } = require('./routes/menuNavigation');
const root = __dirname;
const publicRoot = path.join(root, 'public');
const htmlRoot = path.join(publicRoot, 'html');
const partialsRoot = path.join(htmlRoot, 'partials');
const appHtmlPath = path.join(htmlRoot, 'index.html');
const vendorAssets = {
  '/vendor/jquery/jquery.min.js': path.join(root, 'node_modules', 'jquery', 'dist', 'jquery.min.js'),
  '/vendor/datatables/dataTables.min.js': path.join(root, 'node_modules', 'datatables.net', 'js', 'dataTables.min.js'),
  '/vendor/datatables/dataTables.dataTables.min.js': path.join(root, 'node_modules', 'datatables.net-dt', 'js', 'dataTables.dataTables.min.js'),
  '/vendor/select2/select2.min.js': path.join(root, 'node_modules', 'select2', 'dist', 'js', 'select2.min.js'),
  '/vendor/select2/select2.min.css': path.join(root, 'node_modules', 'select2', 'dist', 'css', 'select2.min.css'),
  '/vendor/flatpickr/flatpickr.min.js': path.join(root, 'node_modules', 'flatpickr', 'dist', 'flatpickr.min.js'),
  '/vendor/flatpickr/flatpickr.min.css': path.join(root, 'node_modules', 'flatpickr', 'dist', 'flatpickr.min.css'),
  '/vendor/flatpickr/vn.js': path.join(root, 'node_modules', 'flatpickr', 'dist', 'l10n', 'vn.js'),
  '/vendor/datatables/dataTables.dataTables.min.css': path.join(root, 'node_modules', 'datatables.net-dt', 'css', 'dataTables.dataTables.min.css')
};
const routeFragments = {
  employees: 'employees',
  'employee-management': 'employee-management',
  attendance: 'attendance',
  timesheet: 'timesheet',
  'employee-payroll': 'employee-payroll',
  'my-payroll': 'my-payroll',
  'employee-leave': 'employee-leave',
  leave: 'leave-management',
  payroll: 'payroll',
  reports: 'reports',
  'settings-general': 'setting',
  'settings-menu': 'settings-menu',
  'settings-account': 'accounts',
  'account-management': 'accounts',
  'account-editor': 'account-editor',
  'menu-management': 'menu',
  'profile-settings': 'profile-settings',
  'work-schedule': 'work-schedule',
  'checkin-admin': 'checkin-admin',
  'group-management': 'group-management',
  'department-management': 'department-management',
  'classification-management': 'classification-management',
  'employee-records': 'employee-records',
  'news-management': 'news-management',
  'task-management': 'task-management',
  'task-detail': 'task-detail',
  'news-list': 'news-list',
  'news-detail': 'news-detail',
  'employee-profile': 'employee-profile',
  'tag-mcc': 'tag-mcc',
  'device-management': 'device-management',
  'zkteco-control': 'zkteco-control'
};
function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const entry = line.trim();
    if (!entry || entry.startsWith('#')) continue;
    const separator = entry.indexOf('=');
    if (separator < 1) continue;
    const key = entry.slice(0, separator).trim();
    let value = entry.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = value;
  }
}
loadEnv(path.join(root, '.env'));

const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT) || 3000;
const appName = process.env.APP_NAME || 'Nhân Sự 2027';
const dbPool = mysql.createPool({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT) || 3306, database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD || '', charset: process.env.DB_CHARSET || 'utf8mb4', waitForConnections: true, connectionLimit: 10, queueLimit: 0 });
const userModel = createUserModel(dbPool);
const settingsModel = createSettingsModel(dbPool);
const accountModel = createAccountModel(dbPool);
const siteBrandingModel = createSiteBrandingModel(dbPool);
const roleModel = createRoleModel(dbPool);
const menuModel = createMenuModel(dbPool);
const employeeModel = createEmployeeModel(dbPool);
const checkinModel = createCheckinModel(dbPool);
const workScheduleModel = createWorkScheduleModel(dbPool);
const checkinAdminModel = createCheckinAdminModel(dbPool);
const groupManagementModel = createGroupManagementModel(dbPool);
const departmentManagementModel = createDepartmentManagementModel(dbPool);
const classificationManagementModel = createClassificationManagementModel(dbPool);
const leaveManagementModel = createLeaveManagementModel(dbPool);
const timesheetModel = createTimesheetModel(dbPool);
const employeePayrollModel = createEmployeePayrollModel(dbPool);
const employeeLeaveModel = createEmployeeLeaveModel(dbPool);
const dashboardModel = createDashboardModel(dbPool);
const employeeRecordsModel = createEmployeeRecordsModel(dbPool);
const newsManagementModel = createNewsManagementModel(dbPool);
const taskManagementModel = createTaskManagementModel(dbPool);
const notificationModel = createNotificationModel(dbPool);
const employeeProfileModel = createEmployeeProfileModel(dbPool);
const tagMccModel = createTagMccModel(dbPool);
const deviceManagementModel = createDeviceManagementModel(dbPool);
const zktecoRealtimeModel = createZktecoRealtimeModel(dbPool);
const zktecoService = createZktecoService();
const zktecoControlPassword = String(process.env.ZK_CONTROL_PASSWORD || '');
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret || sessionSecret.length < 32) throw new Error('SESSION_SECRET must contain at least 32 characters.');
const googleClientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
const googleClientSecret = String(process.env.GOOGLE_CLIENT_SECRET || '').trim();
const googleCallbackUrl = String(process.env.GOOGLE_CALLBACK_URL || '').trim();
const googleAllowedDomain = String(process.env.GOOGLE_ALLOWED_DOMAIN || '').trim().toLowerCase();
const googleConfigured = Boolean(googleClientId && googleClientSecret && googleCallbackUrl);
const googleClient = googleConfigured ? new OAuth2Client(googleClientId, googleClientSecret, googleCallbackUrl) : null;

const mimeTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const cookieName = 'hrm_session';
const sessionMaxAge = 8 * 60 * 60;

function sendJson(res, status, payload, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(JSON.stringify(payload));
}
function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map(part => part.trim().split(/=(.*)/s).slice(0, 2)).filter(([key, value]) => key && value !== undefined).map(([key, value]) => [key, decodeURIComponent(value)]));
}
function sign(value) { return crypto.createHmac('sha256', sessionSecret).update(value).digest('base64url'); }
function createSession(user) {
  const payload = Buffer.from(JSON.stringify({ id: user.id, username: user.username, full_name: user.full_name, role: user.role, exp: Math.floor(Date.now() / 1000) + sessionMaxAge })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}
function readSession(req) {
  const token = parseCookies(req.headers.cookie)[cookieName];
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) return null;
  try {
    const user = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return user.exp > Math.floor(Date.now() / 1000) ? user : null;
  } catch { return null; }
}
function sessionCookie(value, maxAge = sessionMaxAge) {
  return `${cookieName}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${process.env.COOKIE_SECURE === 'true' ? '; Secure' : ''}`;
}
function googleStateCookie(value, maxAge = 600) {
  return `google_oauth_state=${encodeURIComponent(value)}; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${process.env.COOKIE_SECURE === 'true' ? '; Secure' : ''}`;
}
function redirectGoogleError(res, message) {
  res.writeHead(302, {
    Location: `/login?google_error=${encodeURIComponent(message)}`,
    'Cache-Control': 'no-store',
    'Set-Cookie': googleStateCookie('', 0)
  });
  res.end();
}
async function readBody(req, maxBytes = 16_384) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > maxBytes) throw new Error('Body too large');
  }
  return body ? JSON.parse(body) : {};
}
async function saveCheckinImage(imageData, userId, type) {
  const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(imageData || ''));
  if (!match) throw Object.assign(new Error('Ảnh chấm công không hợp lệ.'), { statusCode: 400 });
  const buffer = Buffer.from(match[1], 'base64');
  if (buffer.length < 4 || buffer.length > 1_200_000
      || buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
    throw Object.assign(new Error('Ảnh chấm công không hợp lệ hoặc vượt quá 1,2 MB.'), { statusCode: 400 });
  }
  const now = new Date();
  const dateFolder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const directory = path.join(publicRoot, 'uploads', 'checkin', String(Number(userId)), dateFolder);
  const filename = `${type}_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.jpg`;
  const absolutePath = path.join(directory, filename);
  await fs.promises.mkdir(directory, { recursive: true });
  await fs.promises.writeFile(absolutePath, buffer, { flag: 'wx' });
  return {
    absolutePath,
    publicPath: `/uploads/checkin/${Number(userId)}/${dateFolder}/${filename}`
  };
}
async function removeSavedImage(savedImage) {
  if (!savedImage?.absolutePath) return;
  try { await fs.promises.unlink(savedImage.absolutePath); } catch { /* File đã mất hoặc không thể xóa. */ }
}
async function queryUser(username) {
  return userModel.findActiveByUsername(username);
}
function publicUser(row) {
  return { id: Number(row.id), username: row.username, full_name: row.full_name, role: row.role, role_key: row.role_key || row.role, avatar_url: row.avatar_url || '', menu_orientation: row.menu_orientation === 'horizontal' ? 'horizontal' : 'vertical' };
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
function userInitials(value) {
  return String(value || '').trim().split(/\s+/).slice(-2).map(part => part[0] || '').join('').toLocaleUpperCase('vi');
}
function normalizeEmployeeInput(body, userId = null) {
  const dateValue = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? String(value) : null;
  const deviceIds = Array.isArray(body.mcc_device_ids)
    ? body.mcc_device_ids.map(Number).filter(id => Number.isInteger(id) && id > 0)
    : [];
  return {
    userId,
    employeeCode: String(body.employee_code || '').trim(),
    fullName: String(body.full_name || '').trim(),
    username: String(body.username || '').trim(),
    email: String(body.email || '').trim().toLowerCase(),
    passwordHash: body.password ? bcrypt.hashSync(String(body.password), 12) : '',
    gender: ['M', 'F', 'N'].includes(body.gender) ? body.gender : 'N',
    birthday: dateValue(body.birthday),
    departmentId: Number(body.department_id) || 0,
    groupId: Number(body.group_id) || 0,
    position: String(body.position || '').trim(),
    phone: String(body.phone || '').trim(),
    mccId: String(body.mcc_id || '').trim(),
    startingDate: dateValue(body.starting_date),
    notes: String(body.notes || '').trim(),
    addToMccDevices: body.add_to_mcc_devices ? 1 : 0,
    syncToMcc: body.sync_to_mcc ? 1 : 0,
    mccDeviceIds: body.add_to_mcc_devices ? deviceIds : [],
    isActive: body.is_active === false ? 0 : 1
  };
}
const partialCache = new Map();
function readPartialFile(relativeName) {
  const filePath = path.join(partialsRoot, relativeName);
  const stats = fs.statSync(filePath);
  const cached = partialCache.get(filePath);
  if (cached && cached.mtimeMs === stats.mtimeMs) return cached.content;
  const content = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  partialCache.set(filePath, { mtimeMs: stats.mtimeMs, content });
  return content;
}
function parsePageFragment(source) {
  const fragment = { layout: 'dashboard', title: '', styles: [], scripts: [], content: '' };
  let rest = source;
  const metaLine = /^<!--(layout|title|style|script):(.*)-->\r?\n?/;
  let match;
  while ((match = rest.match(metaLine))) {
    const [, field, value] = match;
    if (field === 'style') fragment.styles.push(value);
    else if (field === 'script') fragment.scripts.push(value);
    else fragment[field] = value;
    rest = rest.slice(match[0].length);
  }
  fragment.content = rest.trim();
  if (!fragment.title || !fragment.content) throw new Error(`Fragment metadata is incomplete: ${source.slice(0, 80)}`);
  return fragment;
}
function resolveIncludes(source) {
  return source.replace(/<!--include:([^-]+?)-->/g, (_, name) => resolveIncludes(readPartialFile(name.trim())));
}
function renderPage(fragmentName, orientationClass = '', userRole = '') {
  const fragment = parsePageFragment(readPartialFile(`${fragmentName}.html`));
  const layoutFile = fragment.layout === 'bare'
    ? 'layout-bare.html'
    : (fragment.layout !== 'dashboard' ? 'layout-bare.html'
      : (userRole === 'employee' ? 'layout-employee.html' : 'layout-dashboard.html'));
  const layoutSource = readPartialFile(layoutFile);
  const layout = resolveIncludes(layoutSource);
  const employeeLayout = layoutFile === 'layout-employee.html';
  const adminLayout = layoutFile === 'layout-dashboard.html';
  const styles = employeeLayout ? [...fragment.styles, '/css/mobile-home.css?v=12'] : adminLayout ? [...fragment.styles, '/css/admin-mobile-home.css?v=14'] : fragment.styles;
  const scripts = employeeLayout ? [...fragment.scripts, '/js/mobile-home.js?v=6'] : adminLayout ? [...fragment.scripts, '/js/admin-mobile-home.js?v=4'] : fragment.scripts;
  if (employeeLayout || adminLayout) { styles.push('/css/notifications.css?v=7'); scripts.push('/js/notifications.js?v=3'); }
  const styleLines = styles.map(href => `  <link href="${href}" rel="stylesheet"/>`).join('\n');
  const scriptLines = scripts.map(src => `  <script src="${src.startsWith('/js/menu.js?') ? '/js/menu.js?v=8' : src}">\n  </script>`).join('\n');
  return layout
    .split('{{TITLE}}').join(fragment.title)
    .split('{{STYLES}}').join(styleLines)
    .split('{{SCRIPTS}}').join(scriptLines)
    .split('{{ORIENTATION}}').join(orientationClass)
    .split('{{CONTENT}}').join(resolveIncludes(fragment.content));
}
async function personalizeHtml(html, routeUser, page, pathname) {
  const displayName = escapeHtml(routeUser.full_name);
  const initials = escapeHtml(userInitials(routeUser.full_name));
  const avatarUrl = String(routeUser.avatar_url || '');
  const adminAvatar = /^\/uploads\/avatars\/[a-f0-9]{40}\.(?:png|jpg|webp)$/.test(avatarUrl) ? `<img src="${escapeHtml(avatarUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">` : initials;
  html = html.replace('id="dashboard-view"', `id="dashboard-view" data-current-user-id="${Number(routeUser.id)}"`);
  html = html.replace(/(<span class="user-meta"><strong>)[\s\S]*?(<\/strong>)/, `$1${displayName}$2`);
  html = html.replace(/(<span class="avatar avatar-admin">)[\s\S]*?(<\/span>)/g, (match, start, end) => `${start}${adminAvatar}${end}`);
  html = html.replace(/(<span class="admin-mobile-name">)[\s\S]*?(<\/span>)/, `$1${displayName}$2`);
  html = html.replace(/(<main class="dashboard-content" id="home">[\s\S]*?<h1>)[\s\S]*?(<\/h1>)/, (match, start, end) => `${start}<span class="welcome-greeting">Chào mừng, ${displayName}</span> <span class="wave">✦</span>${end}`);
  try {
    const menus = await menuModel.listVisibleForRole(routeUser.role_key || routeUser.role);
    if (menus.length) {
      html = html.replace(/(<nav[^>]*class="main-nav"[^>]*>)[\s\S]*?(<\/nav>)/, (match, start, end) => `${start}${renderMenuNavigation(menus, pathname)}${end}`);
      html = html.replace(/(<nav[^>]*class="employee-nav"[^>]*>)[\s\S]*?(<\/nav>)/, (match, start, end) => `${start}${renderEmployeeNavigation(menus, pathname)}${end}`);
    }
  } catch { /* Keep the static navigation if the menu query is unavailable. */ }
  html = html.replace('id="login-view" class="login-view"', 'id="login-view" class="login-view hidden"');
  if (routeUser.role === 'admin') {
    html = html.replace(/id="dashboard-view" class="dashboard-view( menu-horizontal)? hidden"/, 'id="dashboard-view" class="dashboard-view$1"');
    if (page?.settingsSection) {
      html = html.replace('id="home" class="dashboard-content"', 'id="home" class="dashboard-content hidden"');
      html = html.replace('id="settings-page" class="settings-page hidden"', 'id="settings-page" class="settings-page"');
      html = html.replace(/(<section class="settings-section)( hidden)?(" data-settings-panel="[^"]+")/g, (match, start, hidden, end) => {
        const section = end.match(/data-settings-panel="([^"]+)"/)?.[1];
        const showInSummary = pathname === '/settings' && ['general', 'menu', 'account'].includes(section);
        const selected = section === page.settingsSection;
        return `${start}${showInSummary || selected ? '' : ' hidden'}${end}`;
      });
    }
  } else {
    // Thay tên và avatar trong layout-employee (trang con employee)
    html = html.replace(/(<span class="employee-name">)[\s\S]*?(<\/span>)/, `$1${displayName}$2`);
    html = html.replace(/(<span class="avatar employee-avatar">)[\s\S]*?(<\/span>)/, (match, start, end) => `${start}${adminAvatar}${end}`);
    // Checkin page: avatar + tên trong sidebar
    html = html.replace(/(<div class="ci-avatar"[^>]*>)[\s\S]*?(<\/div>)/, (match, start, end) => `${start}${adminAvatar}${end}`);
    html = html.replace(/(<strong class="ci-username"[^>]*>)[\s\S]*?(<\/strong>)/, `$1${displayName}$2`);
    // home-user.html SPA: bỏ hidden
    html = html.replace('id="employee-dashboard" class="employee-dashboard hidden"', 'id="employee-dashboard" class="employee-dashboard"');
    if (page?.key === 'profile-settings') {
      html = html.replace('id="profile-settings-page" class="profile-settings-page hidden"', 'id="profile-settings-page" class="profile-settings-page"');
    }
  }
  return html;
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  try {
    if (pathname.startsWith('/api/')) {
      if (['/api/site-branding', '/api/site-branding/logo', '/api/admin/site-branding'].includes(pathname)) return await handleSiteBranding({ model: siteBrandingModel, readSession, readBody, sendJson, req, res, url });
      if (pathname === '/api/admin/roles' || /^\/api\/admin\/roles\/\d+$/.test(pathname)) return await handleRoles({ model: roleModel, readSession, readBody, sendJson, req, res, url });
      if (pathname === '/api/notifications' || pathname.startsWith('/api/notifications/')) return await handleNotifications({model:notificationModel,notifications,readSession,queryUser,sendJson,req,res,url});
      if (req.method === 'POST' && pathname === '/api/login') {
        const body = await readBody(req);
        if (typeof body.username !== 'string' || typeof body.password !== 'string' || !body.username.trim() || !body.password) return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
        const account = await queryUser(body.username.trim());
        const hash = account?.password_hash ? String(account.password_hash).replace(/^\$2y\$/, '$2b$') : '';
        if (!account || !bcrypt.compareSync(body.password, hash)) return sendJson(res, 401, { ok: false, message: 'Tên đăng nhập hoặc mật khẩu không chính xác.' });
        const user = publicUser(account);
        return sendJson(res, 200, { ok: true, user }, { 'Set-Cookie': sessionCookie(createSession(user)) });
      }
      if (req.method === 'GET' && pathname === '/api/auth/google/config') {
        return sendJson(res, 200, { ok: true, enabled: googleConfigured });
      }
      if (req.method === 'GET' && pathname === '/api/auth/google/start') {
        if (!googleClient) return redirectGoogleError(res, 'Đăng nhập Google chưa được cấu hình đầy đủ.');
        const state = crypto.randomBytes(32).toString('base64url');
        const authorizationUrl = googleClient.generateAuthUrl({
          access_type: 'online',
          scope: ['openid', 'email', 'profile'],
          prompt: 'select_account',
          state
        });
        res.writeHead(302, {
          Location: authorizationUrl,
          'Cache-Control': 'no-store',
          'Set-Cookie': googleStateCookie(state)
        });
        return res.end();
      }
      if (req.method === 'GET' && pathname === '/api/auth/google/callback') {
        if (!googleClient) return redirectGoogleError(res, 'Đăng nhập Google chưa được cấu hình đầy đủ.');
        const expectedState = String(parseCookies(req.headers.cookie).google_oauth_state || '');
        const receivedState = String(url.searchParams.get('state') || '');
        const stateMatches = expectedState && receivedState
          && expectedState.length === receivedState.length
          && crypto.timingSafeEqual(Buffer.from(expectedState), Buffer.from(receivedState));
        if (!stateMatches) return redirectGoogleError(res, 'Phiên đăng nhập Google không hợp lệ hoặc đã hết hạn.');
        if (url.searchParams.get('error')) return redirectGoogleError(res, 'Bạn đã hủy hoặc Google từ chối yêu cầu đăng nhập.');
        const code = String(url.searchParams.get('code') || '');
        if (!code) return redirectGoogleError(res, 'Google không trả về mã xác thực.');

        let payload;
        try {
          const { tokens } = await googleClient.getToken(code);
          if (!tokens.id_token) throw new Error('Missing Google ID token');
          const ticket = await googleClient.verifyIdToken({ idToken: tokens.id_token, audience: googleClientId });
          payload = ticket.getPayload();
        } catch {
          return redirectGoogleError(res, 'Không thể xác minh tài khoản Google.');
        }
        const email = String(payload?.email || '').trim().toLowerCase();
        if (!payload?.sub || !payload?.email_verified || !email) {
          return redirectGoogleError(res, 'Email Google chưa được xác minh.');
        }
        if (!email.endsWith('@gmail.com') && !payload.hd) {
          return redirectGoogleError(res, 'Tài khoản Google cần sử dụng Gmail hoặc Google Workspace.');
        }
        if (googleAllowedDomain && String(payload.hd || '').toLowerCase() !== googleAllowedDomain) {
          return redirectGoogleError(res, `Chỉ chấp nhận tài khoản Google thuộc ${googleAllowedDomain}.`);
        }

        try {
          const account = await userModel.signInWithGoogle({
            googleSub: String(payload.sub),
            email,
            fullName: String(payload.name || email.split('@')[0]).trim().slice(0, 255)
          }, () => bcrypt.hashSync(crypto.randomBytes(32).toString('base64url'), 12));
          if (!account) throw new Error('Không thể tạo phiên đăng nhập Google.');
          const user = publicUser(account);
          res.writeHead(302, {
            Location: '/home?login_success=google',
            'Cache-Control': 'no-store',
            'Set-Cookie': [sessionCookie(createSession(user)), googleStateCookie('', 0)]
          });
          return res.end();
        } catch (error) {
          const message = error.code === 'GOOGLE_ACCOUNT_DISABLED' ? error.message : 'Không thể hoàn tất đăng nhập Google.';
          return redirectGoogleError(res, message);
        }
      }
      if (req.method === 'GET' && pathname === '/api/settings/menu-layout') {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        const orientation = await settingsModel.getMenuOrientation(user.id);
        return sendJson(res, 200, { ok: true, orientation });
      }
      if (req.method === 'POST' && pathname === '/api/settings/menu-layout') {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        const body = await readBody(req);
        if (!['vertical', 'horizontal'].includes(body.orientation)) return sendJson(res, 400, { ok: false, message: 'Kiểu menu không hợp lệ.' });
        await settingsModel.saveMenuOrientation(user.id, body.orientation);
        const updatedUser = { ...user, menu_orientation: body.orientation };
        return sendJson(
          res,
          200,
          { ok: true, orientation: body.orientation },
          { 'Set-Cookie': sessionCookie(createSession(updatedUser)) }
        );
      }
      if (pathname.startsWith('/api/admin/accounts')) {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý tài khoản.' });
        const accountIdMatch = pathname.match(/^\/api\/admin\/accounts\/(\d+)$/);
        if (req.method === 'GET' && pathname === '/api/admin/accounts') {
          const accounts = await accountModel.list();
          const roles = await accountModel.listRoles();
          return sendJson(res, 200, { ok: true, accounts, roles });
        }
        if (req.method === 'POST' && pathname === '/api/admin/accounts') {
          const body = await readBody(req);
          const username = String(body.username || '').trim();
          const fullName = String(body.full_name || '').trim();
          const password = String(body.password || '');
          const roleId = Number(body.role_id);
          if (!/^[a-zA-Z0-9_.-]{3,80}$/.test(username) || !fullName || password.length < 8 || !Number.isInteger(roleId)) return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập tên đăng nhập hợp lệ, họ tên, vai trò và mật khẩu từ 8 ký tự.' });
          if (!await accountModel.roleExists(roleId)) return sendJson(res, 400, { ok: false, message: 'Vai trò không hợp lệ.' });
          if (await accountModel.usernameExists(username)) return sendJson(res, 409, { ok: false, message: 'Tên đăng nhập đã được sử dụng.' });
          const passwordHash = bcrypt.hashSync(password, 12);
          const result = await accountModel.create({ username, fullName, passwordHash, roleId, isActive: body.is_active === false ? 0 : 1 });
          return sendJson(res, 201, { ok: true, id: result.insertId });
        }
        if (req.method === 'PUT' && accountIdMatch) {
          const accountId = Number(accountIdMatch[1]);
          const body = await readBody(req);
          const username = String(body.username || '').trim();
          const fullName = String(body.full_name || '').trim();
          const password = String(body.password || '');
          const roleId = Number(body.role_id);
          if (!/^[a-zA-Z0-9_.-]{3,80}$/.test(username) || !fullName || !Number.isInteger(roleId) || (password && password.length < 8)) return sendJson(res, 400, { ok: false, message: 'Thông tin tài khoản không hợp lệ. Mật khẩu mới cần ít nhất 8 ký tự.' });
          const currentAccount = await accountModel.findForUpdate(accountId);
          if (!currentAccount) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tài khoản.' });
          if (accountId === Number(user.id) && (username !== currentAccount.username || body.is_active === false || roleId !== Number(currentAccount.role_id))) return sendJson(res, 400, { ok: false, message: 'Không thể đổi tên đăng nhập, khóa hoặc đổi vai trò của tài khoản đang đăng nhập.' });
          if (currentAccount.role === 'admin' && Number(currentAccount.is_active) && (body.is_active === false || roleId !== Number(currentAccount.role_id))) {
            if (await accountModel.countActiveAdmins() <= 1) return sendJson(res, 400, { ok: false, message: 'Cần giữ lại ít nhất một tài khoản quản trị đang hoạt động.' });
          }
          if (!await accountModel.roleExists(roleId)) return sendJson(res, 400, { ok: false, message: 'Vai trò không hợp lệ.' });
          if (await accountModel.usernameExists(username, accountId)) return sendJson(res, 409, { ok: false, message: 'Tên đăng nhập đã được sử dụng.' });
          await accountModel.update({ accountId, username, fullName, passwordHash: password ? bcrypt.hashSync(password, 12) : null, roleId, isActive: body.is_active === false ? 0 : 1, actorId: Number(user.id) });
          notifications.notify([accountId]);
          return sendJson(res, 200, { ok: true });
        }
        if (req.method === 'DELETE' && accountIdMatch) {
          const accountId = Number(accountIdMatch[1]);
          if (accountId === Number(user.id)) return sendJson(res, 400, { ok: false, message: 'Không thể xóa tài khoản đang đăng nhập.' });
          const targetAccount = await accountModel.findForDeactivation(accountId);
          if (!targetAccount) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tài khoản.' });
          if (targetAccount.role === 'admin' && Number(targetAccount.is_active)) {
            if (await accountModel.countActiveAdmins() <= 1) return sendJson(res, 400, { ok: false, message: 'Cần giữ lại ít nhất một tài khoản quản trị đang hoạt động.' });
          }
          const result = await accountModel.deactivate(accountId);
          if (!result.affectedRows && Number(targetAccount.is_active)) return sendJson(res, 404, { ok: false, message: 'Không xóa được tài khoản.' });
          return sendJson(res, 200, { ok: true });
        }
        return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác tài khoản.' });
      }
      if (req.method === 'GET' && pathname === '/api/menus') {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        const account = await queryUser(user.username);
        if (!account || Number(account.id) !== Number(user.id)) return sendJson(res, 401, { ok: false });
        const menus = await menuModel.listVisibleForRole(account.role_key || account.role);
        return sendJson(res, 200, { ok: true, menus });
      }
      if (pathname.startsWith('/api/admin/menus')) {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý menu.' });
        const menuIdMatch = pathname.match(/^[\/]api[\/]admin[\/]menus[\/]([0-9]+)[\/]?$/);
        if (req.method === 'GET' && pathname === '/api/admin/menus') {
          const menus = await menuModel.listAll();
          return sendJson(res, 200, { ok: true, menus });
        }
        if (req.method === 'POST' && pathname === '/api/admin/menus/reorder') {
          const body = await readBody(req);
          if (!Array.isArray(body.ids) || body.ids.some(id => !Number.isInteger(Number(id)))) return sendJson(res, 400, { ok: false, message: 'Danh sách thứ tự menu không hợp lệ.' });
          await menuModel.reorder(body.ids);
          return sendJson(res, 200, { ok: true });
        }
        if (req.method === 'POST' && pathname === '/api/admin/menus') {
          const body = await readBody(req);
          const key = String(body.menu_key || '').trim().toLowerCase();
          const label = String(body.label || '').trim();
          const roleKeys = Array.isArray(body.role_keys) ? [...new Set(body.role_keys)] : [];
          const permission = body.permission === 'all' ? 'all' : 'selected';
          if (permission !== 'all' && (!roleKeys.length || roleKeys.some(key => typeof key !== 'string' || key.length > 50))) return sendJson(res, 400, { ok: false, message: 'Vui lòng chọn ít nhất một vai trò.' });
          if (!/^[a-z0-9_-]{2,100}$/.test(key) || !label) return sendJson(res, 400, { ok: false, message: 'Mã menu chỉ gồm chữ thường, số, gạch ngang; tên menu không được để trống.' });
          let id;
          try { id = await menuModel.saveMenu({ parentId: body.parent_id ? Number(body.parent_id) : null, key, label, route: String(body.route || '#').trim(), iconKey: String(body.icon_key || 'grid').trim(), permission, roleKeys, sortOrder: Number(body.sort_order) || 10, isVisible: body.is_visible === false ? 0 : 1 }); }
          catch (error) { if (error.code === 'INVALID_ROLES') return sendJson(res, 400, { ok: false, message: error.message }); throw error; }
          return sendJson(res, 201, { ok: true, id });
        }
        if (req.method === 'PUT' && menuIdMatch) {
          const body = await readBody(req);
          const key = String(body.menu_key || '').trim().toLowerCase();
          const label = String(body.label || '').trim();
          const roleKeys = Array.isArray(body.role_keys) ? [...new Set(body.role_keys)] : [];
          const permission = body.permission === 'all' ? 'all' : 'selected';
          if (permission !== 'all' && (!roleKeys.length || roleKeys.some(key => typeof key !== 'string' || key.length > 50))) return sendJson(res, 400, { ok: false, message: 'Vui lòng chọn ít nhất một vai trò.' });
          if (!/^[a-z0-9_-]{2,100}$/.test(key) || !label) return sendJson(res, 400, { ok: false, message: 'Mã menu hoặc tên menu không hợp lệ.' });
          if (Number(body.parent_id) === Number(menuIdMatch[1])) return sendJson(res, 400, { ok: false, message: 'Menu không thể là menu cha của chính nó.' });
          try { await menuModel.saveMenu({ parentId: body.parent_id ? Number(body.parent_id) : null, key, label, route: String(body.route || '#').trim(), iconKey: String(body.icon_key || 'grid').trim(), permission, roleKeys, sortOrder: Number(body.sort_order) || 10, isVisible: body.is_visible === false ? 0 : 1 }, Number(menuIdMatch[1])); }
          catch (error) { if (error.code === 'INVALID_ROLES') return sendJson(res, 400, { ok: false, message: error.message }); if (error.code === 'MENU_NOT_FOUND') return sendJson(res, 404, { ok: false, message: error.message }); throw error; }
          return sendJson(res, 200, { ok: true });
        }
        if (req.method === 'DELETE' && menuIdMatch) {
          if (await menuModel.countChildren(Number(menuIdMatch[1]))) return sendJson(res, 409, { ok: false, message: 'Hãy xóa hoặc chuyển các menu con trước.' });
          await menuModel.delete(Number(menuIdMatch[1]));
          return sendJson(res, 200, { ok: true });
        }
        return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác menu.' });
      }
      if (pathname.startsWith('/api/admin/employees')) {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Bạn không có quyền quản lý nhân viên.' });
        const employeeIdMatch = pathname.match(/^\/api\/admin\/employees\/(\d+)$/);
        if (req.method === 'GET' && pathname === '/api/admin/employees') {
          const filters = Object.fromEntries(url.searchParams.entries());
          const [employees, lookups] = await Promise.all([
            employeeModel.list(filters),
            employeeModel.lookups()
          ]);
          const { employees: list, total, page, limit, totalPages } = employees;
          return sendJson(res, 200, { ok: true, employees: list, total, page, limit, totalPages, ...lookups });
        }
        if (req.method === 'GET' && pathname === '/api/admin/employees/next-mcc-id') {
          return sendJson(res, 200, { ok: true, next_id: await employeeModel.nextMccId() });
        }
        if (req.method === 'POST' && pathname === '/api/admin/employees') {
          const body = await readBody(req);
          const employee = normalizeEmployeeInput(body);
          if (!employee.employeeCode || !employee.fullName || !employee.username || !employee.email || !employee.passwordHash) {
            return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập mã, họ tên, tài khoản, email và mật khẩu nhân viên.' });
          }
          if (!/^[a-zA-Z0-9_.-]{3,80}$/.test(employee.username)) return sendJson(res, 400, { ok: false, message: 'Tên đăng nhập cần từ 3 đến 80 ký tự gồm chữ, số, dấu chấm, gạch dưới hoặc gạch ngang.' });
          if (String(body.password || '').length < 8) return sendJson(res, 400, { ok: false, message: 'Mật khẩu nhân viên cần có ít nhất 8 ký tự.' });
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employee.email)) return sendJson(res, 400, { ok: false, message: 'Email không hợp lệ.' });
          if (await employeeModel.usernameExists(employee.username)) return sendJson(res, 409, { ok: false, message: 'Tên đăng nhập đã tồn tại.' });
          try {
            const id = await employeeModel.create(employee);
            return sendJson(res, 201, { ok: true, id });
          } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') return sendJson(res, 409, { ok: false, message: 'Mã nhân viên hoặc email đã được sử dụng.' });
            throw error;
          }
        }
        if (req.method === 'PUT' && employeeIdMatch) {
          const body = await readBody(req);
          const employee = normalizeEmployeeInput(body, Number(employeeIdMatch[1]));
          if (body.password && String(body.password).length < 8) return sendJson(res, 400, { ok: false, message: 'Mật khẩu cần có ít nhất 8 ký tự.' });
          if (!employee.employeeCode || !employee.fullName || !employee.email) return sendJson(res, 400, { ok: false, message: 'Vui lòng nhập mã nhân viên, họ tên và email.' });
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employee.email)) return sendJson(res, 400, { ok: false, message: 'Email không hợp lệ.' });
          if (employee.username && await employeeModel.usernameExists(employee.username, employee.userId)) return sendJson(res, 409, { ok: false, message: 'Tên đăng nhập đã tồn tại.' });
          if (!await employeeModel.find(employee.userId)) return sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
          try {
            await employeeModel.update(employee, Number(user.id));
            notifications.notify([employee.userId]);
            return sendJson(res, 200, { ok: true });
          } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') return sendJson(res, 409, { ok: false, message: 'Mã nhân viên hoặc email đã được sử dụng.' });
            throw error;
          }
        }
        if (req.method === 'DELETE' && employeeIdMatch) {
          const deactivated = await employeeModel.deactivate(Number(employeeIdMatch[1]));
          return deactivated
            ? sendJson(res, 200, { ok: true })
            : sendJson(res, 404, { ok: false, message: 'Không tìm thấy nhân viên.' });
        }
        return sendJson(res, 404, { ok: false, message: 'Không tìm thấy thao tác nhân viên.' });
      }
      if (pathname.startsWith('/api/admin/groups')) {
        return handleGroupManagement({
          model: groupManagementModel,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }
      if (pathname.startsWith('/api/admin/departments')) {
        return await handleDepartmentManagement({
          model: departmentManagementModel,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }
      if (pathname.startsWith('/api/admin/classifications')) {
        return await handleClassificationManagement({
          model: classificationManagementModel,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname === '/api/admin/news-management' || pathname.startsWith('/api/admin/news-management/')) {
        return await handleNewsManagement({ model: newsManagementModel, notifications, readSession, queryUser, sendJson, readBody, url, req, res });
      }

      if (pathname.startsWith('/api/admin/employee-records')) {
        return await handleEmployeeRecords({
          model: employeeRecordsModel,
          notifications,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname.startsWith('/api/admin/tag-mcc')) {
        return await handleTagMcc({
          model: tagMccModel,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname.startsWith('/api/admin/devices')) {
        return await handleDeviceManagement({
          model: deviceManagementModel,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname.startsWith('/api/admin/zk-control')) {
        return await handleZktecoControl({
          model: deviceManagementModel,
          service: zktecoService,
          realtimeModel: zktecoRealtimeModel,
          controlPassword: zktecoControlPassword,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname.startsWith('/api/admin/employee-profiles')) {
        return await handleEmployeeProfile({
          model: employeeProfileModel,
          recordsModel: employeeRecordsModel,
          notifications,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname.startsWith('/api/admin/leave-requests')) {
        return await handleLeaveManagement({
          model: leaveManagementModel,
          notifications,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname.startsWith('/api/employee/leave-requests')) {
        return await handleEmployeeLeave({
          model: employeeLeaveModel,
          notifications,
          readSession,
          sendJson,
          readBody,
          url,
          req,
          res
        });
      }

      if (pathname === '/api/employee-payroll' || pathname.startsWith('/api/employee-payroll/')) {
        return await handleEmployeePayroll({ model: employeePayrollModel, timesheetModel, workScheduleModel, readSession, readBody, sendJson, url, req, res });
      }
      if (pathname.startsWith('/api/timesheet')) {
        return await handleTimesheet({
          model: timesheetModel,
          readSession,
          sendJson,
          url,
          req,
          res
        });
      }
      // ── Checkin APIs ───────────────────────────────────────────────
      if (pathname.startsWith('/api/checkin')) {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });

        if (req.method === 'GET' && pathname === '/api/checkin/status') {
          const [status, schedule, stats, attendanceContext, dailyUsage] = await Promise.all([
            checkinModel.getStatus(user.id),
            checkinModel.getWorkSchedule(),
            checkinModel.getMonthStats(user.id),
            checkinModel.getAttendanceContext(user.id),
            checkinModel.getDailyCheckinUsage(user.id)
          ]);
          return sendJson(res, 200, { ok: true, status, schedule, stats, attendanceContext, dailyUsage });
        }

        if (req.method === 'GET' && pathname === '/api/checkin/history') {
          const history = await checkinModel.getHistory(user.id, 30);
          return sendJson(res, 200, { ok: true, history });
        }

        if (req.method === 'GET' && pathname === '/api/checkin/departments') {
          const departments = await checkinModel.getWorkingDepartments();
          return sendJson(res, 200, { ok: true, departments });
        }

        if (req.method === 'POST' && pathname === '/api/checkin/in') {
          const existing = await checkinModel.getStatus(user.id);
          if (existing.checkedIn) return sendJson(res, 409, { ok: false, message: 'Bạn đang trong ca làm việc, chưa checkout.' });
          const body = await readBody(req, 2_000_000);
          const attendanceContext = await checkinModel.getAttendanceContext(user.id);
          if (attendanceContext.requireConfirm && body.confirm_outside_hours !== true) {
            return sendJson(res, 409, {
              ok: false,
              code: 'CONFIRM_OUTSIDE_HOURS',
              message: attendanceContext.message
            });
          }
          const classificationId = Number(body.classification_id) || 0;
          if (attendanceContext.classifications.length > 0
              && !(classificationId > 0 && await checkinModel.classificationIsValid(user.id, classificationId))) {
            return sendJson(res, 400, { ok: false, message: 'Vui lòng chọn phân loại checkin hợp lệ.' });
          }
          const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || '';
          let savedImage;
          let result;
          try {
            savedImage = await saveCheckinImage(body.image_data, user.id, 'checkin');
            result = await checkinModel.checkin({
              userId: user.id,
              latitude: body.latitude || '',
              longitude: body.longitude || '',
              address: String(body.address || '').slice(0, 255),
              ip,
              note: String(body.note || '').slice(0, 255),
              classificationId,
              imagePath: savedImage.publicPath
            });
          } catch (error) {
            await removeSavedImage(savedImage);
            if (error.code === 'ALREADY_CHECKED_IN' || error.code === 'DAILY_CHECKIN_LIMIT') {
              return sendJson(res, 409, { ok: false, code: error.code, message: error.message });
            }
            if (error.statusCode === 400) return sendJson(res, 400, { ok: false, message: error.message });
            throw error;
          }
          return sendJson(res, 200, { ok: true, record: result });
        }

        if (req.method === 'POST' && pathname === '/api/checkin/out') {
          const existing = await checkinModel.getStatus(user.id);
          if (!existing.checkedIn) return sendJson(res, 409, { ok: false, message: 'Bạn chưa checkin hoặc đã checkout rồi.' });
          const body = await readBody(req, 2_000_000);
          const attendanceContext = await checkinModel.getAttendanceContext(user.id);
          const classificationId = Number(body.classification_id) || 0;
          if (attendanceContext.classifications.length > 0
              && !(classificationId > 0 && await checkinModel.classificationIsValid(user.id, classificationId))) {
            return sendJson(res, 400, { ok: false, message: 'Vui lòng chọn phân loại checkout hợp lệ.' });
          }
          const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || '';
          let savedImage;
          let result;
          try {
            savedImage = await saveCheckinImage(body.image_data, user.id, 'checkout');
            result = await checkinModel.checkout({
              userId: user.id,
              latitude: body.latitude || '',
              longitude: body.longitude || '',
              address: String(body.address || '').slice(0, 255),
              ip,
              classificationId,
              imagePath: savedImage.publicPath
            });
          } catch (error) {
            await removeSavedImage(savedImage);
            if (error.statusCode === 400) return sendJson(res, 400, { ok: false, message: error.message });
            throw error;
          }
          if (!result) await removeSavedImage(savedImage);
          if (!result) return sendJson(res, 409, { ok: false, message: 'Phiên làm việc đã được checkout trước đó.' });
          return sendJson(res, 200, { ok: true, record: result });
        }

        return sendJson(res, 404, { ok: false, message: 'Không tìm thấy API checkin.' });
      }
      // ── End Checkin APIs ────────────────────────────────────────────

      // ── Geocode proxy (BigDataCloud, free, no key) ───────────────────
      if (req.method === 'GET' && pathname === '/api/geocode') {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        const lat = url.searchParams.get('lat');
        const lon = url.searchParams.get('lon');
        if (!lat || !lon || isNaN(Number(lat)) || isNaN(Number(lon))) {
          return sendJson(res, 400, { ok: false, message: 'Thiếu lat/lon.' });
        }
        try {
          const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=vi`;
          const https = require('node:https');
          function httpsGet(targetUrl) {
            return new Promise((resolve, reject) => {
              const r = https.get(targetUrl, { headers: { 'User-Agent': 'nhansu2027-hrm/1.0' } }, response => {
                if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                  return resolve(httpsGet(response.headers.location));
                }
                let data = '';
                response.on('data', chunk => { data += chunk; });
                response.on('end', () => { try { resolve(JSON.parse(data)); } catch { reject(new Error('Parse error')); } });
              });
              r.on('error', reject);
              r.setTimeout(7000, () => { r.destroy(); reject(new Error('Timeout')); });
            });
          }
          const result = await httpsGet(geoUrl);
          const locality = result.locality || result.city || '';
          const subdivision = result.principalSubdivision || '';
          const parts = [locality, subdivision].filter(Boolean);
          const address = parts.length ? parts.join(', ') : (lat + ', ' + lon);
          return sendJson(res, 200, { ok: true, address });
        } catch {
          return sendJson(res, 200, { ok: true, address: lat + ', ' + lon });
        }
      }
      // ── End Geocode proxy ────────────────────────────────────────────
      // ── Work Schedule APIs ───────────────────────────────────────────
      if (pathname.startsWith('/api/admin/work-schedule')) {
        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        if (user.role !== 'admin') return sendJson(res, 403, { ok: false, message: 'Chi quan tri vien.' });
        const dayOffIdMatch = pathname.match(/^\/api\/admin\/work-schedule\/dayoff\/(\d+)$/);

        if (req.method === 'GET' && pathname.match(/^\/api\/admin\/work-schedule$/)) {
          const year  = Number(url.searchParams.get('year'))  || new Date().getFullYear();
          const month = Number(url.searchParams.get('month')) || (new Date().getMonth() + 1);
          if (!Number.isInteger(year) || year < 2020 || year > 2099 || !Number.isInteger(month) || month < 1 || month > 12) {
            return sendJson(res, 400, { ok: false, message: 'Lịch tháng không hợp lệ.' });
          }
          const [dayOffs, calendar] = await Promise.all([
            workScheduleModel.listDayOff(year, month),
            workScheduleModel.getCalendar(year, month)
          ]);
          return sendJson(res, 200, { ok: true, dayOffs, stats: calendar.stats, days: calendar.days, weekend: calendar.weekend });
        }

        if (req.method === 'GET' && pathname === '/api/admin/work-schedule/config') {
          const config = await workScheduleModel.getConfig();
          return sendJson(res, 200, { ok: true, config });
        }

        if (req.method === 'POST' && pathname.match(/^\/api\/admin\/work-schedule$/)) {
          const body = await readBody(req);
          if (!Number.isInteger(body.dailyCheckinLimit) || body.dailyCheckinLimit < 0 || body.dailyCheckinLimit > 100) {
            return sendJson(res, 400, { ok: false, message: 'Số lượt check-in phải từ 0 đến 100.' });
          }
          const overtimeStart = String(body.overtimeStart || '');
          const overtimeEnd = String(body.overtimeEnd || '');
          const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
          if ((overtimeStart || overtimeEnd) && (!validTime(overtimeStart) || !validTime(overtimeEnd) || overtimeStart === overtimeEnd)) {
            return sendJson(res, 400, { ok: false, message: 'Nhập đầy đủ giờ bắt đầu và kết thúc làm thêm khác nhau.' });
          }
          const year = Number(body.year), month = Number(body.month);
          if (!Number.isInteger(year) || year < 2020 || year > 2099 || !Number.isInteger(month) || month < 1 || month > 12 || !Array.isArray(body.weekend)) {
            return sendJson(res, 400, { ok: false, message: 'Lịch tháng không hợp lệ.' });
          }
          const expected = [];
          for (let day = 1; day <= new Date(year, month, 0).getDate(); day++) {
            const dow = new Date(year, month - 1, day).getDay();
            if (dow === 0 || dow === 6) expected.push(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
          }
          const dates = new Set(body.weekend.map(item => item?.date));
          if (body.weekend.length !== expected.length || dates.size !== expected.length || !expected.every(date => dates.has(date)) || body.weekend.some(item => typeof item.working !== 'boolean')) {
            return sendJson(res, 400, { ok: false, message: 'Danh sách ngày cuối tuần không hợp lệ.' });
          }
          await workScheduleModel.saveSchedule({
            title:            String(body.title            || '').slice(0, 100),
            morningAddtime:   String(body.morningAddtime   || '').slice(0, 8),
            morningEndtime:   String(body.morningEndtime   || '').slice(0, 8),
            afternoonAddtime: String(body.afternoonAddtime || '').slice(0, 8),
            afternoonEndtime: String(body.afternoonEndtime || '').slice(0, 8),
            shiftType:        String(body.shiftType        || 'HC'),
            applyDays:        String(body.applyDays        || 'mon-fri'),
            customDays:       String(body.customDays       || '[]').slice(0, 50),
            lateAllowMin:     body.lateAllowMin,
            breakMin:         body.breakMin,
            workCoeff:        body.workCoeff,
            otMode:           String(body.otMode           || 'manual'),
            overnight:        body.overnight ? 1 : 0,
            dailyCheckinLimit: body.dailyCheckinLimit,
            overtimeStart, overtimeEnd
          }, body.weekend, Number(user.id));
          notifications.notify();
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'POST' && pathname === '/api/admin/work-schedule/dayoff') {
          const body = await readBody(req);
          const day = Number(body.day), month = Number(body.month), year = Number(body.year);
          if (!day || !month || !year || day < 1 || day > 31 || month < 1 || month > 12) {
            return sendJson(res, 400, { ok: false, message: 'Ngay thang nam khong hop le.' });
          }
          const id = await workScheduleModel.addDayOff({ day, month, year, title: String(body.title || '').slice(0, 100) }, Number(user.id));
          notifications.notify();
          return sendJson(res, 201, { ok: true, id });
        }

        if (req.method === 'PUT' && dayOffIdMatch) {
          const body = await readBody(req);
          const day = Number(body.day), month = Number(body.month), year = Number(body.year);
          await workScheduleModel.updateDayOff({ id: Number(dayOffIdMatch[1]), day, month, year, title: String(body.title || '').slice(0, 100) }, Number(user.id));
          notifications.notify();
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'DELETE' && dayOffIdMatch) {
          await workScheduleModel.deleteDayOff(Number(dayOffIdMatch[1]), Number(user.id));
          notifications.notify();
          return sendJson(res, 200, { ok: true });
        }

        return sendJson(res, 404, { ok: false, message: 'Khong tim thay API.' });
      }
      // ── End Work Schedule APIs ───────────────────────────────────────

      // ── Checkin Admin APIs ───────────────────────────────────────────
      if (pathname.startsWith('/api/admin/checkin')) {
        return handleCheckinAdmin({ model: checkinAdminModel, readSession, sendJson, readBody, url, req, res });
      }
      // ── End Checkin Admin APIs ───────────────────────────────────────

      if (pathname === '/api/tasks' || pathname.startsWith('/api/tasks/')) {
        return await handleTaskManagement({ model: taskManagementModel, notifications, notificationModel, readSession, queryUser, sendJson, readBody, req, res, url });
      }

      if (pathname === '/api/news' || pathname.startsWith('/api/news/')) {
        return await handleNews({ model: newsManagementModel, readSession, sendJson, req, res, url });
      }

      if (pathname === '/api/dashboard') {
        return handleDashboard({ model: dashboardModel, readSession, sendJson, req, res });
      }

      if (req.method === 'GET' && pathname === '/api/me') {        const user = readSession(req);
        if (!user) return sendJson(res, 401, { ok: false });
        let account;
        try { account = await queryUser(user.username); } catch { /* DB lỗi thoáng qua: trả về dữ liệu từ cookie, không xóa session */ }
        if (account === undefined) {
          // Lỗi DB khi query — dùng lại thông tin từ token (không phá session)
          return sendJson(res, 200, { ok: true, user: { id: user.id, username: user.username, full_name: user.full_name, role: user.role, menu_orientation: user.menu_orientation || 'vertical' } });
        }
        if (!account) return sendJson(res, 401, { ok: false }, { 'Set-Cookie': sessionCookie('', 0) });
        const refreshed = publicUser(account);
        return sendJson(res, 200, { ok: true, user: refreshed }, { 'Set-Cookie': sessionCookie(createSession(refreshed)) });
      }
      if (req.method === 'POST' && pathname === '/api/logout') {
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) });
      }
      return sendJson(res, 404, { ok: false, message: 'Không tìm thấy API.' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end('Method not allowed');
    if (pathname === '/departments/manage') {
      res.writeHead(301, { Location: '/departments', 'Cache-Control': 'no-store' });
      return res.end();
    }
    if (pathname === '/employees/manage') {
      res.writeHead(301, { Location: '/employees', 'Cache-Control': 'no-store' });
      return res.end();
    }
    const accountEditMatch = pathname.match(/^\/(?:settings\/)?accounts\/(\d+)\/edit$/);
    const employeeProfileMatch = pathname.match(/^\/employees\/(\d+)$/);
    const newsDetailMatch = pathname.match(/^\/news\/(?:[a-z0-9]+(?:-[a-z0-9]+)*-)?(\d+)$/);
    const page = routePages[pathname]
      || taskDetailPage(pathname)
      || (newsDetailMatch ? { key: 'news-detail', title: 'Chi tiết tin tức', description: 'Nội dung bài viết.' } : null)
      || (accountEditMatch ? { key: 'account-editor', title: 'Sửa tài khoản', description: 'Cập nhật thông tin và quyền truy cập.', role: 'admin', settingsSection: 'account-editor' } : null)
      || (employeeProfileMatch ? { key: 'employee-profile', title: 'Hồ sơ nhân viên', description: 'Thông tin và quá trình làm việc của nhân viên.', role: 'admin' } : null);
    const isAppRoute = pathname === '/' || pathname === '/login' || Boolean(page);
    let routeUser = null;
    if (isAppRoute) {
      const sessionUser = readSession(req);
      if (sessionUser) {
        try { routeUser = await queryUser(sessionUser.username); } catch { routeUser = sessionUser; }
        // queryUser trả null = tài khoản bị xóa/vô hiệu hóa; giữ nguyên null để redirect /login
      }
      if (pathname === '/') {
        res.writeHead(302, { Location: routeUser ? '/home' : '/login', 'Cache-Control': 'no-store' });
        return res.end();
      }
      if (page && !routeUser) {
        res.writeHead(302, { Location: '/login', 'Cache-Control': 'no-store' });
        return res.end();
      }
      if (page?.role && routeUser.role !== page.role) {
        res.writeHead(302, { Location: '/home', 'Cache-Control': 'no-store' });
        return res.end();
      }
      if (pathname === '/login' && routeUser) {
        res.writeHead(302, { Location: '/home', 'Cache-Control': 'no-store' });
        return res.end();
      }
      if (page?.key === 'account-editor') {
        const editMatch = pathname.match(/^\/(?:settings\/)?accounts\/(\d+)\/edit$/);
        const destination = editMatch
          ? `/accounts?accountModal=edit&accountId=${editMatch[1]}`
          : '/accounts?accountModal=add';
        res.writeHead(302, { Location: destination, 'Cache-Control': 'no-store' });
        return res.end();
      }
    }
    const fragmentName = pathname === '/login'
      ? 'login'
      : page?.key === 'attendance' && routeUser?.role === 'employee'
        ? 'attendance-employee'
      : page?.key === 'timesheet' && routeUser?.role === 'employee'
        ? 'timesheet-employee'
      : page && routeFragments[page.key]
        ? routeFragments[page.key]
        : page?.key === 'overview' && routeUser?.role === 'admin'
          ? 'home-admin'
          : page?.key === 'overview' && routeUser
            ? 'home-user'
            : null;
    const vendorFilePath = vendorAssets[pathname] || null;
    let filePath = fragmentName
      ? null
      : vendorFilePath
        ? vendorFilePath
      : isAppRoute
        ? appHtmlPath
        : path.resolve(publicRoot, `.${decodeURIComponent(pathname)}`);
    if (pathname.toLowerCase().startsWith('/html/')) return res.writeHead(404).end('Not found');
    if (filePath && !vendorFilePath && !filePath.startsWith(publicRoot + path.sep)) return res.writeHead(403).end('Forbidden');
    const responseHeaders = { 'Cache-Control': 'no-store, no-cache, must-revalidate', 'Pragma': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
    if (fragmentName) {
      let html = renderPage(fragmentName, routeUser?.role === 'admin' && routeUser.menu_orientation === 'horizontal' ? ' menu-horizontal' : '', routeUser?.role || '');
      if (routeUser) html = await personalizeHtml(html, routeUser, page, pathname);
      res.writeHead(200, { 'Content-Type': mimeTypes['.html'], ...responseHeaders });
      return res.end(req.method === 'HEAD' ? undefined : html);
    }
    fs.readFile(filePath, async (error, originalContent) => {
      if (error) {
        res.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end(error.code === 'ENOENT' ? 'Not found' : 'Server error');
      }
      let content = originalContent;
      if (path.dirname(filePath) === htmlRoot && path.extname(filePath).toLowerCase() === '.html' && routeUser) {
        content = Buffer.from(await personalizeHtml(content.toString('utf8'), routeUser, page, pathname), 'utf8');
      }
      res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream', ...responseHeaders });
      res.end(req.method === 'HEAD' ? undefined : content);
    });
  } catch (error) {
    if (pathname.startsWith('/api/')) {
      console.error('[API error]', req.method, pathname + ':', error.message, error.stack?.split('\n')[1] || '');
      if (res.headersSent) return;
      return sendJson(res, 500, { ok: false, message: 'Không thể kết nối cơ sở dữ liệu. Kiểm tra MySQL và các biến DB_* trong .env.' });
    }
    if (!res.headersSent) res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bad request');
  }
});

const notifications = createNotificationSocket(server, readSession, queryUser);
Promise.all([
  notificationModel.ensureSchema(),
  taskManagementModel.ensureLabelsSchema(),
  employeeRecordsModel.ensureSchema(),
  employeeProfileModel.ensureSchema(),
  tagMccModel.ensureSchema(),
  deviceManagementModel.ensureMenu(),
  employeePayrollModel.ensureSchema()
])
  .then(() => server.listen(port, host, () => {
    console.log(`${appName} đang chạy tại http://${host}:${port}`);
  }))
  .catch(error => {
    console.error('[Database initialization error]', error);
    process.exitCode = 1;
  });

async function shutdown() {
  server.close(() => dbPool.end().finally(() => process.exit(0)));
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

