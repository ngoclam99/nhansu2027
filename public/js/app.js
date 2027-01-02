function replayLoginEntrance() {
  loginView?.classList.remove('is-entering');
  void loginView.offsetWidth;
  requestAnimationFrame(() => loginView?.classList.add('is-entering'));
}

const loginView = document.querySelector('#login-view');
const dashboardView = document.querySelector('#dashboard-view');
const employeeDashboard = document.querySelector('#employee-dashboard');
const toast = document.querySelector('#toast');
let toastTimer;
const alertToast = window.Swal?.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 2800, timerProgressBar: true, didOpen: popup => { popup.onmouseenter = window.Swal.stopTimer; popup.onmouseleave = window.Swal.resumeTimer; } });
function showToast(message) {
  if (alertToast) return alertToast.fire({ icon: 'success', titleText: message });
  toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function initials(name) { return name.trim().split(/\s+/).slice(-2).map(part => part[0]).join('').toLocaleUpperCase('vi'); }
let currentUser = null;
function applyMenuOrientation(orientation) {
  const menuOrientation = orientation === 'horizontal' ? 'horizontal' : 'vertical';
  dashboardView?.classList.toggle('menu-horizontal', menuOrientation === 'horizontal');
  const selected = document.querySelector(`input[name="settings-menu-orientation"][value="${menuOrientation}"]`);
  if (selected) selected.checked = true;
}
async function loadMenuSettings(userOrientation) {
  // The server has already selected the matching HTML layout; only sync the settings control here.
  applyMenuOrientation(userOrientation);
  try {
    const response = await fetch('/api/settings/menu-layout');
    if (response.ok) applyMenuOrientation((await response.json()).orientation);
  } catch { /* Keep the orientation supplied with the authenticated user. */ }
}
function setSettingsSection(section) {
  document.querySelectorAll('[data-settings-panel]').forEach(panel => panel.classList.toggle('hidden', panel.dataset.settingsPanel !== section));
  document.querySelectorAll('.settings-nav-link').forEach(button => button.classList.toggle('active', button.dataset.settingsSection === section));
  const sectionSelect = document.querySelector('#settings-section-select');
  if (sectionSelect) sectionSelect.value = section;
}
const settingsRouteBySection = { general: 'general', menu: 'menu', 'menu-management': 'menus', 'menu-editor': 'menus/edit' };
function settingsSectionFromLocation() {
  const hash = window.location.hash.replace(/^#/, '');
  const sections = { general: 'general', menu: 'menu', menus: 'menu-management', 'menus/edit': 'menu-editor', 'settings-general': 'general', 'settings-menu': 'menu', 'menu-management': 'menu-management', 'menu-editor': 'menu-editor' };
  return sections[hash] || 'general';
}
function showSettingsPage(section = 'general', updateRoute = true) {
  document.querySelector('#home')?.classList.add('hidden');
  document.querySelector('#settings-page').classList.remove('hidden');
  setSettingsSection(section);
  const currentPage = document.querySelector('#current-page');
  if (currentPage) currentPage.textContent = ({ menu: 'Giao diện menu', 'menu-management': 'Quản lý menu', 'menu-editor': 'Chỉnh sửa menu' })[section] || 'Cấu hình chung';
  if (updateRoute) {
    const route = settingsRouteBySection[section] || 'general';
    const nextUrl = `/settings${route === 'general' ? '' : `#${route}`}`;
    if (`${window.location.pathname}${window.location.hash}` !== nextUrl) window.history.pushState({ settings: section }, '', nextUrl);
  }
}
function restoreRouteView() {
  if (!currentUser) return;
  if (window.location.pathname === '/settings' && currentUser.role === 'admin') return showSettingsPage(settingsSectionFromLocation(), false);
  if (window.location.pathname === '/settings' && currentUser.role !== 'admin') window.history.replaceState(null, '', '/home');
  document.querySelector('#settings-page').classList.add('hidden');
  if (currentUser.role === 'admin') {
    document.querySelector('#home')?.classList.remove('hidden');
  }
}
async function fetchManagedMenus() {
  const response = await fetch('/api/admin/menus'); const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.message || 'Không tải được danh sách menu.');
  return data.menus;
}
async function renderManagedMenus() {
  const menus = await fetchManagedMenus();
  const tbody = document.querySelector('#menu-manager-rows');
  if (!tbody) throw new Error('Không tìm thấy vùng hiển thị danh sách menu trên trang này.');
  tbody.replaceChildren();
  const count = document.querySelector('#menu-manager-count');
  if (count) count.textContent = `${menus.length} mục menu`;
  menus.forEach((menu, index) => {
    const row = document.createElement('tr'); const position = document.createElement('td'); position.textContent = String(index + 1).padStart(2, '0');
    const name = document.createElement('td'); const iconGlyphs = {grid:'⌂',users:'♙',clock:'◷',calendar:'▣',wallet:'＄',chart:'▤',settings:'⚙'}; const icon = document.createElement('span'); icon.className = 'menu-manager-icon'; icon.setAttribute('aria-hidden','true'); icon.textContent = iconGlyphs[menu.icon_key] || '•'; const text = document.createElement('span'); text.className = 'menu-manager-name'; const strong = document.createElement('strong'); strong.textContent = `${menu.parent_id ? '↳ ' : ''}${menu.label}`; const small = document.createElement('small'); small.textContent = menu.is_visible ? 'Đang hiện' : 'Đang ẩn'; text.append(strong, small); name.append(icon, text);
    const route = document.createElement('td'); route.textContent = menu.route;
    const permission = document.createElement('td'); const roles = menu.permission === 'selected' ? menu.roles : [{ key: menu.permission, name: ({ all: 'Tất cả', admin: 'Quản trị', employee: 'Nhân viên' })[menu.permission] || menu.permission }]; roles.forEach(item => { const badge = document.createElement('span'); const scope = ['all', 'admin', 'employee'].includes(item.key) ? item.key : 'other'; badge.className = `menu-permission-badge menu-permission-${scope}`; badge.textContent = item.name; permission.append(badge, document.createTextNode(' ')); });
    const actions = document.createElement('td'); actions.className = 'menu-row-actions';
    [['↑','up'],['↓','down'],['Sửa','edit'],['Xóa','delete']].forEach(([label, action]) => { const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.dataset.action = action; button.dataset.id = menu.id; button.disabled = (action === 'up' && index === 0) || (action === 'down' && index === menus.length - 1); actions.append(button); });
    row.append(position, name, route, permission, actions); tbody.append(row);
  });
  return menus;
}
function escapeMenuText(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]); }
function createMenuKey(label, menus) {
  const base = String(label || 'menu').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'menu';
  const existing = new Set(menus.map(item => item.menu_key));
  let key = base; let suffix = 2;
  while (existing.has(key)) key = `${base}-${suffix++}`;
  return key;
}
async function showMenuEditor(menu = null, menus = []) {
  const page = document.querySelector('#menu-editor-form');
  const title = document.querySelector('#menu-editor-title');
  const parentSelect = document.querySelector('#menu-edit-parent');
  const eligibleParents = menus.filter(item => !item.parent_id && Number(item.id) !== Number(menu?.id));
  parentSelect.replaceChildren(new Option('Menu cấp cao nhất', ''));
  eligibleParents.forEach(item => parentSelect.add(new Option(item.label, item.id)));
  document.querySelector('#menu-edit-id').value = menu?.id || '';
  document.querySelector('#menu-edit-key').value = menu?.menu_key || '';
  document.querySelector('#menu-edit-label').value = menu?.label || '';
  document.querySelector('#menu-edit-route').value = menu?.route || '#';
  document.querySelector('#menu-edit-icon').value = menu?.icon_key || 'grid';
  document.querySelector('#menu-edit-parent').value = menu?.parent_id || '';
  const roleResponse = await fetch('/api/admin/roles', { cache: 'no-store' });
  const roleData = await roleResponse.json();
  if (!roleResponse.ok || !roleData.ok) throw new Error(roleData.message || 'Không tải được vai trò.');
  const permissionOptions = document.querySelector('#menu-edit-permission');
  permissionOptions.replaceChildren();
  const selected = new Set(menu?.permission === 'selected' ? (menu.roles || []).map(role => role.key) : [menu?.permission || 'all']);
  [{ role_key: 'all', name: 'Tất cả' }, ...roleData.roles].forEach(role => {
    const label = document.createElement('label'); const input = document.createElement('input');
    input.type = 'checkbox'; input.value = role.role_key; input.checked = selected.has(role.role_key);
    input.addEventListener('change', () => {
      if (input.value === 'all' && input.checked) permissionOptions.querySelectorAll('input:not([value="all"])').forEach(other => { other.checked = false; });
      else if (input.value !== 'all' && input.checked) permissionOptions.querySelector('input[value="all"]').checked = false;
    });
    label.append(input, document.createTextNode(role.name)); permissionOptions.append(label);
  });
  document.querySelector('#menu-edit-order').value = menu?.sort_order || (menus.length + 1) * 10;
  document.querySelector('#menu-edit-visible').checked = menu ? Boolean(menu.is_visible) : true;
  title.textContent = menu ? 'Sửa menu' : 'Thêm menu';
  page.dataset.menuKey = menu?.menu_key || '';
  await openMenuManagerModal();
  openMenuEditorModal();
  document.querySelector('#menu-edit-label').focus();
}
async function saveMenuEditor(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  try {
    const menuId = document.querySelector('#menu-edit-id').value;
    const menus = await fetchManagedMenus();
    const label = document.querySelector('#menu-edit-label').value.trim();
    const selectedRoles = [...document.querySelectorAll('#menu-edit-permission input:checked')].map(input => input.value);
    if (!selectedRoles.length) throw new Error('Vui lòng chọn ít nhất một vai trò.');
    const payload = {
      menu_key: document.querySelector('#menu-edit-key').value || createMenuKey(label, menus),
      label,
      route: document.querySelector('#menu-edit-route').value.trim() || '#',
      icon_key: document.querySelector('#menu-edit-icon').value,
      parent_id: document.querySelector('#menu-edit-parent').value || null,
      permission: selectedRoles.includes('all') ? 'all' : 'selected',
      role_keys: selectedRoles.includes('all') ? [] : selectedRoles,
      sort_order: Number(document.querySelector('#menu-edit-order').value) || 10,
      is_visible: document.querySelector('#menu-edit-visible').checked
    };
    const response = await fetch(menuId ? `/api/admin/menus/${menuId}` : '/api/admin/menus', {
      method: menuId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.message || 'Không lưu được menu.');
    showToast(menuId ? 'Đã cập nhật menu.' : 'Đã thêm menu.');
    closeMenuEditorModal();
    await renderManagedMenus();
    await window.HRMMenu?.loadMenus(currentUser.role);
  } catch (error) {
    window.Swal.fire({ showCloseButton: true, icon: 'error', title: 'Không lưu được menu', text: error.message, confirmButtonText: 'Đóng', buttonsStyling: false, customClass: { confirmButton: 'swal-confirm-button' } });
  }
}
async function openMenuManager() {
  showSettingsPage('menu-management');
  try { await renderManagedMenus(); }
  catch (error) { window.Swal.fire({ showCloseButton: true, icon:'error', title:'Không tải được menu', text:error.message, showCloseButton:true, confirmButtonText:'Đóng' }); }
}
function closeMenuManagerModal() {
  const modal = document.querySelector('[data-settings-panel="menu-management"]');
  if (!modal?.classList.contains('menu-manager-modal')) return;
  const wasVisibleBeforeModal = modal.dataset.restoreVisible === 'true';
  modal.classList.remove('menu-manager-modal');
  modal.classList.toggle('hidden', !wasVisibleBeforeModal);
  delete modal.dataset.restoreVisible;
  syncMenuModalLock();
}
function syncMenuModalLock() {
  const open = document.querySelector('.menu-manager-modal:not(.hidden), .menu-editor-modal:not(.hidden)');
  document.body.classList.toggle('modal-open', Boolean(open));
}
function closeMenuEditorModal() {
  const modal = document.querySelector('[data-settings-panel="menu-editor"]');
  if (!modal?.classList.contains('menu-editor-modal')) return;
  modal.classList.add('hidden');
  syncMenuModalLock();
}
function openMenuEditorModal() {
  const modal = document.querySelector('[data-settings-panel="menu-editor"]');
  if (!modal) return;
  let card = modal.querySelector('.menu-editor-card');
  if (!card) {
    card = document.createElement('div');
    card.className = 'menu-editor-card';
    while (modal.firstChild) card.append(modal.firstChild);
    modal.append(card);
  }
  modal.classList.add('menu-editor-modal');
  modal.classList.remove('hidden');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'menu-editor-title');
  syncMenuModalLock();
}
async function openMenuManagerModal() {
  const modal = document.querySelector('[data-settings-panel="menu-management"]');
  if (!modal) return openMenuManager();
  if (!modal.classList.contains('menu-manager-modal')) modal.dataset.restoreVisible = String(!modal.classList.contains('hidden'));
  let card = modal.querySelector('.menu-manager-card');
  if (!card) {
    card = document.createElement('div');
    card.className = 'menu-manager-card';
    while (modal.firstChild) card.append(modal.firstChild);
    modal.append(card);
  }
  const heading = modal.querySelector('.settings-section-heading');
  if (heading && !heading.querySelector('.menu-manager-close')) {
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'menu-manager-close'; close.setAttribute('aria-label', 'Đóng quản lý menu'); close.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    close.addEventListener('click', closeMenuManagerModal);
    heading.append(close);
  }
  modal.classList.add('menu-manager-modal');
  modal.classList.remove('hidden');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Quản lý menu');
  document.body.classList.add('modal-open');
  try { await renderManagedMenus(); }
  catch (error) { closeMenuManagerModal(); window.Swal.fire({ showCloseButton: true, icon:'error', title:'Không tải được menu', text:error.message, confirmButtonText:'Đóng' }); }
}
document.querySelector('#manage-menus-button')?.addEventListener('click', event => { event.preventDefault(); openMenuManagerModal(); });
document.querySelector('[data-settings-panel="general"] [data-open-settings-section="menu"]')?.addEventListener('click', event => { event.preventDefault(); openMenuManagerModal(); });
document.querySelector('[data-settings-panel="menu-management"]')?.addEventListener('click', event => {
  if (event.target === event.currentTarget) closeMenuManagerModal();
});
document.querySelector('[data-settings-panel="menu-editor"]')?.addEventListener('click', event => {
  if (event.target === event.currentTarget) closeMenuEditorModal();
});
let managedAccountsTable = null;

function destroyManagedAccountsTable() {
  if (!managedAccountsTable) return;
  managedAccountsTable.destroy();
  managedAccountsTable = null;
}

function initializeManagedAccountsTable(totalAccounts) {
  const table = document.querySelector('.account-manager-table');
  if (!table || !totalAccounts || typeof window.DataTable !== 'function') return;
  managedAccountsTable = new window.DataTable(table, {
    order: [[0, 'asc']],
    pageLength: 10,
    lengthMenu: [10, 25, 50, 100],
    autoWidth: false,
    columnDefs: [{ targets: 4, orderable: false, searchable: false }],
    language: {
      decimal: ',',
      emptyTable: 'Chưa có tài khoản.',
      info: 'Hiển thị _START_ đến _END_ trong tổng số _TOTAL_ tài khoản',
      infoEmpty: 'Không có tài khoản',
      infoFiltered: '(lọc từ _MAX_ tài khoản)',
      lengthMenu: 'Hiển thị _MENU_ dòng',
      loadingRecords: 'Đang tải...',
      processing: 'Đang xử lý...',
      search: 'Tìm kiếm:',
      searchPlaceholder: 'Họ tên, tài khoản, vai trò...',
      zeroRecords: 'Không tìm thấy tài khoản phù hợp',
      paginate: { first: 'Đầu', last: 'Cuối', next: 'Sau', previous: 'Trước' }
    }
  });
  const updateCount = () => {
    const info = managedAccountsTable?.page.info();
    const count = document.querySelector('#account-manager-count');
    if (!count || !info) return;
    count.textContent = info.recordsDisplay === info.recordsTotal
      ? `${info.recordsTotal} tài khoản`
      : `${info.recordsDisplay} / ${info.recordsTotal} tài khoản`;
  };
  managedAccountsTable.on('draw', updateCount);
  updateCount();
}

async function fetchManagedAccounts() {
  const response = await fetch('/api/admin/accounts');
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.message || 'Không tải được danh sách tài khoản.');
  return result;
}
async function loadManagedAccounts() {
  try {
    const { accounts } = await fetchManagedAccounts();
    const tbody = document.querySelector('#account-manager-rows');
    if (!tbody) return;
    destroyManagedAccountsTable();
    tbody.replaceChildren();
    const count = document.querySelector('#account-manager-count');
    if (count) count.textContent = `${accounts.length} tài khoản`;
    accounts.forEach(account => {
      const row = document.createElement('tr');
      const name = document.createElement('td'); name.textContent = account.full_name;
      const username = document.createElement('td'); username.textContent = account.username;
      const role = document.createElement('td'); const roleBadge = document.createElement('span'); roleBadge.className = `account-label ${account.role === 'admin' ? 'account-label-admin' : account.role === 'employee' ? 'account-label-employee' : 'account-label-custom'}`; roleBadge.textContent = account.role_name || account.role; role.append(roleBadge);
      const status = document.createElement('td'); const statusBadge = document.createElement('span'); statusBadge.className = `account-label ${Number(account.is_active) ? 'account-label-active' : 'account-label-inactive'}`; statusBadge.textContent = Number(account.is_active) ? 'Đang hoạt động' : 'Đã khóa'; status.append(statusBadge);
      const actions = document.createElement('td'); actions.className = 'account-row-actions';
      const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'button-base button-blue button-small account-action-button account-edit-button'; edit.dataset.accountId = account.id; edit.setAttribute('aria-label', 'Sửa tài khoản'); edit.title = 'Sửa tài khoản';
      edit.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg><span>Sửa</span>';
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'button-base button-red button-small account-action-button account-delete-button'; remove.dataset.accountId = account.id; remove.setAttribute('aria-label', 'Xóa tài khoản'); remove.title = 'Xóa tài khoản'; remove.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg><span>Xóa</span>'; remove.disabled = Number(account.id) === Number(currentUser?.id) || !Number(account.is_active);
      actions.append(edit, remove); row.append(name, username, role, status, actions); tbody.append(row);
    });
    initializeManagedAccountsTable(accounts.length);
  } catch (error) {
    const count = document.querySelector('#account-manager-count');
    if (count) count.textContent = 'Không tải được danh sách tài khoản';
    window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Không tải được tài khoản', text: error.message, confirmButtonText: 'Đóng' });
  }
}
async function loadAccountEditor(accountId = null) {
  try {
    const { accounts, roles } = await fetchManagedAccounts();
    const roleSelect = document.querySelector('#account-edit-role');
    roleSelect.replaceChildren(...roles.map(role => new Option(role.name || role.role_key, role.id)));
    const account = accountId ? accounts.find(item => Number(item.id) === Number(accountId)) : null;
    if (accountId && !account) throw new Error('Không tìm thấy tài khoản cần sửa.');
    document.querySelector('#account-editor-title').textContent = account ? 'Sửa tài khoản' : 'Thêm tài khoản';
    document.querySelector('#account-edit-id').value = account?.id || '';
    document.querySelector('#account-edit-name').value = account?.full_name || '';
    document.querySelector('#account-edit-username').value = account?.username || '';
    document.querySelector('#account-edit-password').value = '';
    document.querySelector('#account-edit-password').required = !account;
    document.querySelector('#account-password-hint').textContent = account ? 'Để trống nếu không muốn đổi mật khẩu.' : 'Tối thiểu 8 ký tự.';
    document.querySelector('#account-edit-role').value = account?.role_id || roles[0]?.id || '';
    document.querySelector('#account-edit-active').checked = account ? Boolean(Number(account.is_active)) : true;
    return true;
  } catch (error) {
    window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Không tải được tài khoản', text: error.message, confirmButtonText: 'Đóng' });
    return false;
  }
}
async function openAccountEditorModal(accountId = null) {
  const modal = document.querySelector('#account-editor-modal');
  if (!modal || !await loadAccountEditor(accountId)) return;
  modal.showModal();
  document.querySelector('#account-edit-name')?.focus();
}
function closeAccountEditorModal() {
  const modal = document.querySelector('#account-editor-modal');
  if (!modal?.open) return;
  modal.close();
  document.querySelector('#account-editor-form')?.reset();
}
async function saveAccountEditor(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const id = document.querySelector('#account-edit-id').value;
  const payload = {
    full_name: document.querySelector('#account-edit-name').value.trim(),
    username: document.querySelector('#account-edit-username').value.trim(),
    password: document.querySelector('#account-edit-password').value,
    role_id: Number(document.querySelector('#account-edit-role').value),
    is_active: document.querySelector('#account-edit-active').checked
  };
  try {
    const response = await fetch(id ? `/api/admin/accounts/${id}` : '/api/admin/accounts', { method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.message || 'Không lưu được tài khoản.');
    closeAccountEditorModal();
    showToast(id ? 'Đã cập nhật tài khoản.' : 'Đã tạo tài khoản.');
    await loadManagedAccounts();
  } catch (error) {
    window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Không lưu được tài khoản', text: error.message, confirmButtonText: 'Đóng' });
  }
}
async function deleteManagedAccount(accountId) {
  const { accounts } = await fetchManagedAccounts();
  const account = accounts.find(item => Number(item.id) === Number(accountId));
  if (!account) return;
  const confirmation = await window.Swal.fire({ showCloseButton: true, icon: 'warning', title: 'Xóa tài khoản?', text: `Tài khoản “${account.username}” sẽ bị khóa và không thể đăng nhập.`, showCancelButton: true, confirmButtonText: 'Xóa tài khoản', cancelButtonText: 'Hủy', buttonsStyling: false, customClass: { confirmButton: 'swal-confirm-button', cancelButton: 'swal-cancel-button' } });
  if (!confirmation.isConfirmed) return;
  const response = await fetch(`/api/admin/accounts/${accountId}`, { method: 'DELETE' });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.message || 'Không xóa được tài khoản.');
  await loadManagedAccounts();
}
const iconPaths = {
  grid: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/>',
  chart: '<path d="M3 3v18h18M7 14l4-4 4 3 6-7"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19 13 2 1-2 4-2-1-2 1v2h-5v-2l-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1V4h5v2l2 1 2-1 2 4-2 1z"/>'
};
async function renderEmployeeNav() {
  const nav = document.querySelector('#employee-nav');
  if (!nav) return;
  try {
    const response = await fetch('/api/menus');
    if (!response.ok) return;
    const { menus } = await response.json();
    if (!Array.isArray(menus) || !menus.length) return;
    const pathname = window.location.pathname;
    nav.replaceChildren();
    menus.forEach(menu => {
      const route = String(menu.route || '').startsWith('/') ? menu.route : '/home';
      const a = document.createElement('a');
      a.className = 'employee-nav-link' + (pathname === route ? ' active' : '');
      a.href = route;
      a.dataset.menuKey = menu.menu_key;
      const iconWrap = document.createElement('span');
      iconWrap.className = 'employee-nav-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[menu.icon_key] || iconPaths.grid}</svg>`;
      const label = document.createElement('span');
      label.className = 'employee-nav-label';
      label.textContent = menu.label;
      a.append(iconWrap, label);
      nav.append(a);
    });
    const quickNav = document.querySelector('#mobile-quick-nav');
    if (quickNav) {
      const shortcuts = [...nav.querySelectorAll('a.employee-nav-link')]
        .filter(link => new URL(link.href).pathname !== '/home')
        .slice(0, 4)
        .map(link => link.cloneNode(true));
      quickNav.replaceChildren(...shortcuts);
    }
  } catch { /* Bỏ qua lỗi mạng */ }
}
function enterDashboard(user) {
  currentUser = user;
  const pathname = window.location.pathname.replace(/\/$/, '') || '/';
  const accountEditMatch = pathname.match(/^\/(?:settings\/)?accounts\/(\d+)\/edit$/);
  const isSettingsRoute = pathname.startsWith('/settings')
    || pathname === '/accounts'
    || pathname === '/accounts/new'
    || Boolean(accountEditMatch);
  if (window.location.pathname === '/' || window.location.pathname === '/login') window.history.replaceState(null, '', '/home');
  loadMenuSettings(user.menu_orientation);
  const permissions = window.HRMPermissions;
  if (!permissions.canAccessRoute(pathname, user.role)) {
    window.location.replace('/home');
    return;
  }
  const isAdmin = permissions.canAccessRole('admin', user.role);
  loginView?.classList.add('hidden');
  // Each server route now serves its own page shell; only retain the legacy toggle
  // when both dashboards are present in the same document.
  if (dashboardView && employeeDashboard) {
    dashboardView.classList.toggle('hidden', !isAdmin);
    employeeDashboard.classList.toggle('hidden', isAdmin);
  }
  if (isAdmin) {
    const userMetaName = document.querySelector('.user-meta strong');
    if (userMetaName) userMetaName.textContent = user.full_name;
    const accountDropdownName = document.querySelector('.account-dropdown-name'); if (accountDropdownName) accountDropdownName.textContent = user.full_name;
    const accountDropdownRole = document.querySelector('.account-dropdown-role'); if (accountDropdownRole) accountDropdownRole.textContent = 'Quản trị viên';
    const profileName = document.querySelector('.profile-copy strong');
    if (profileName) profileName.textContent = user.full_name;
    document.querySelectorAll('.avatar-admin').forEach(element => { if (!element.querySelector('img')) element.textContent = initials(user.full_name); });
    document.querySelector('.user-meta small').textContent = 'Quản trị viên';
    const welcomeGreeting = document.querySelector('#home .welcome-greeting');
    if (welcomeGreeting) welcomeGreeting.textContent = `Chào mừng, ${user.full_name}`;
  } else {
    const employeeName = document.querySelector('.employee-name');
    if (employeeName) employeeName.textContent = user.full_name;
    const employeeAvatar = document.querySelector('.employee-avatar');
    if (employeeAvatar && !employeeAvatar.querySelector('img')) employeeAvatar.textContent = initials(user.full_name);
    const welcomeH1 = document.querySelector('.employee-welcome h1');
    if (welcomeH1) welcomeH1.innerHTML = `Xin chào, ${user.full_name} <span>✦</span>`;
    renderEmployeeNav();
    if (pathname === '/profile/settings') {
      const profileSettingsPage = document.querySelector('#profile-settings-page');
      if (profileSettingsPage) {
        profileSettingsPage.classList.remove('hidden');
        loadMenuSettings(user.menu_orientation);
      }
      document.title = 'Cài đặt cá nhân — HRM Quản lý nhân sự';
    }
  }
  const pageHeading = document.querySelector('#route-page h1')?.textContent;
  const routeTitle = pageHeading && pageHeading !== 'Đang tải...' ? pageHeading : (document.querySelector('[data-settings-panel]:not(.hidden) .settings-section-heading h2')?.textContent || (document.querySelector('#profile-name') ? 'Hồ sơ nhân viên' : 'Tổng quan'));
  document.title = `${routeTitle} — HRM Quản lý nhân sự`;
  window.HRMMenu?.loadMenus(user.role);
  const homePage = document.querySelector('#home');
  const settingsPage = document.querySelector('#settings-page');
  const routePage = document.querySelector('#route-page');
  if (isAdmin && isSettingsRoute) {
    homePage?.classList.add('hidden');
    settingsPage?.classList.remove('hidden');
    const routeSections = {
      '/settings/menu': ['menu'],
      '/settings/menus': ['menu-management'],
      '/settings/menus/edit': ['menu-editor'],
      '/settings/accounts': ['account-management'],
      '/settings/accounts/new': ['account-editor'],
      '/accounts': ['account-management'],
      '/accounts/new': ['account-editor']
    };
    const visibleSections = accountEditMatch ? ['account-editor'] : routeSections[pathname] || ['general', 'menu'];
    document.querySelectorAll('[data-settings-panel]').forEach(panel => {
      panel.classList.toggle('hidden', !visibleSections.includes(panel.dataset.settingsPanel));
    });
    document.querySelectorAll('.settings-nav-link').forEach(link => {
      link.classList.toggle('active', visibleSections.includes(link.dataset.settingsSection));
    });
    const sectionSelect = document.querySelector('#settings-section-select');
    if (sectionSelect) sectionSelect.value = visibleSections[0] || 'general';
    const sectionTitle = accountEditMatch ? 'Sửa tài khoản' : ({
      '/settings/menu': 'Giao diện menu',
      '/settings/menus': 'Quản lý menu',
      '/settings/menus/edit': 'Chỉnh sửa menu',
      '/settings/accounts': 'Quản lý tài khoản',
      '/settings/accounts/new': 'Thêm tài khoản',
      '/accounts': 'Quản lý tài khoản',
      '/accounts/new': 'Thêm tài khoản'
    })[pathname] || 'Cấu hình';
    const currentPage = document.querySelector('#current-page');
    if (currentPage) currentPage.textContent = sectionTitle;
    document.title = `${sectionTitle} — HRM Quản lý nhân sự`;
    if (pathname === '/settings/menus') {
      renderManagedMenus().catch(error => window.Swal?.fire({
        showCloseButton: true, icon: 'error', title: 'Không tải được menu',
        text: error.message, confirmButtonText: 'Đóng'
      }));
    }
    if (pathname === '/settings/accounts' || pathname === '/accounts') {
      loadManagedAccounts().then(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('accountModal') === 'add') openAccountEditorModal();
        if (params.get('accountModal') === 'edit') openAccountEditorModal(params.get('accountId'));
      });
    }
  } else if (routePage) {
    homePage?.classList.add('hidden');
    settingsPage?.classList.add('hidden');
  } else {
    settingsPage?.classList.add('hidden');
    if (isAdmin) homePage?.classList.remove('hidden');
  }
  window.scrollTo(0, 0);
}
document.querySelector('#login-form')?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('.login-button');
  const username = document.querySelector('#username').value.trim();
  const password = document.querySelector('#password').value;
  if (!username || !password) {
    if (window.Swal) return window.Swal.fire({ showCloseButton: true, icon: 'warning', title: 'Thiếu thông tin đăng nhập', text: 'Vui lòng nhập tên đăng nhập và mật khẩu.', confirmButtonText: 'Đã hiểu', buttonsStyling: false, customClass: { confirmButton: 'swal-confirm-button' } });
    return showToast('Vui lòng nhập tên đăng nhập và mật khẩu.');
  }
  button.disabled = true;
  try {
    const response = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Không thể đăng nhập.');
    const _name = result.user?.full_name || username;
    await window.Swal?.fire({
      toast: true, position: 'top-end', icon: 'success',
      title: 'Đăng nhập thành công!',
      html: '<span style="font-size:13px;color:#3d5a73">Chào mừng, <strong>' + escapeMenuText(_name) + '</strong></span>',
      showConfirmButton: false, timer: 1800, timerProgressBar: true
    });
    window.location.assign('/home');
  } catch (error) {
    if (window.Swal) await window.Swal.fire({ showCloseButton: true, icon: 'error', title: 'Đăng nhập thất bại', text: error.message || 'Không thể kết nối máy chủ.', confirmButtonText: 'Thử lại', buttonsStyling: false, customClass: { confirmButton: 'swal-confirm-button' } });
    else showToast(error.message || 'Không thể kết nối máy chủ.');
  } finally { button.disabled = false; }
});
async function initializeGoogleLogin() {
  const container = document.querySelector('#google-login');
  if (!container) return;
  try {
    const response = await fetch('/api/auth/google/config');
    const config = await response.json();
    if (!config.enabled) {
      container.innerHTML = '<span class="google-login-status">Đăng nhập Google chưa được cấu hình.</span>';
      return;
    }
    const button = container.matches('button') ? container : document.createElement('button');
    button.type = 'button';
    button.className = 'google-login';
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 48 48">'
      + '<path d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" fill="#EA4335"></path>'
      + '<path d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.89c-.58 2.96-2.26 5.48-4.73 7.18l7.63 5.91c4.45-4.11 7.19-10.17 7.19-17.56Z" fill="#4285F4"></path>'
      + '<path d="M10.53 28.59A14.43 14.43 0 0 1 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.91 23.91 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" fill="#FBBC05"></path>'
      + '<path d="M24 48c6.48 0 11.94-2.13 15.92-5.89l-7.63-5.91c-2.12 1.42-4.84 2.26-8.29 2.26-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" fill="#34A853"></path>'
      + '</svg><span>Đăng nhập bằng Google</span>';
    button.addEventListener('click', () => window.location.assign('/api/auth/google/start'));
    if (button !== container) container.replaceChildren(button);
  } catch (error) {
    const status = document.createElement('span');
    status.className = 'google-login-status';
    status.textContent = error.message;
    container.replaceChildren(status);
  }
}
initializeGoogleLogin();
const loginSuccess = new URLSearchParams(window.location.search).get('login_success');
if (loginSuccess === 'google') {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete('login_success');
  window.history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
  window.Swal?.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: 'Đăng nhập thành công!',
    html: '<span style="font-size:13px;color:#3d5a73">Bạn đã đăng nhập bằng Google.</span>',
    showConfirmButton: false,
    timer: 1800,
    timerProgressBar: true
  });
}
const googleError = new URLSearchParams(window.location.search).get('google_error');
if (googleError) {
  window.history.replaceState(null, '', '/login');
  window.Swal?.fire({
    showCloseButton: true,
    icon: 'error',
    title: 'Đăng nhập Google thất bại',
    text: googleError,
    confirmButtonText: 'Đóng',
    buttonsStyling: false,
    customClass: { confirmButton: 'swal-confirm-button' }
  });
}
document.querySelector('.toggle-password')?.addEventListener('click', event => { const input = document.querySelector('#password'); const visible = input.type === 'password'; input.type = visible ? 'text' : 'password'; event.currentTarget.setAttribute('aria-label', visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); event.currentTarget.classList.toggle('is-visible', visible); });
document.querySelector('#forgot-link')?.addEventListener('click', event => { event.preventDefault(); showToast('Vui lòng liên hệ quản trị viên để đặt lại mật khẩu.'); });
document.addEventListener('click', event => {
  const managerModal = document.querySelector('[data-settings-panel="menu-management"].menu-manager-modal');
  if (managerModal && !managerModal.classList.contains('hidden') && event.target === managerModal) closeMenuManagerModal();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const editorModal = document.querySelector('.menu-editor-modal:not(.hidden)');
  if (editorModal) closeMenuEditorModal();
  else closeMenuManagerModal();
});
document.querySelector('#add-menu-button')?.addEventListener('click', async () => { try { const menus=await fetchManagedMenus(); await showMenuEditor(null,menus); } catch(error) { window.Swal.fire({ showCloseButton: true,icon:'error',title:'Không thể thêm menu',text:error.message,confirmButtonText:'Đóng'}); } });
document.querySelector('#menu-editor-form')?.addEventListener('submit', saveMenuEditor);
const cancelMenuEditor = () => closeMenuEditorModal();
document.querySelector('#cancel-menu-editor')?.addEventListener('click', cancelMenuEditor);
document.querySelector('#cancel-menu-editor-top')?.addEventListener('click', cancelMenuEditor);
document.querySelector('#menu-manager-rows')?.addEventListener('click', async event => {
  const button=event.target.closest('button[data-action]'); if(!button) return;
  try {
    const menus=await fetchManagedMenus(); const menu=menus.find(item=>Number(item.id)===Number(button.dataset.id));
    if(button.dataset.action==='edit') return await showMenuEditor(menu,menus);
    if(button.dataset.action==='up'||button.dataset.action==='down') { const index=menus.indexOf(menu); const next=index+(button.dataset.action==='up'?-1:1); if(next<0||next>=menus.length)return; [menus[index],menus[next]]=[menus[next],menus[index]]; const response=await fetch('/api/admin/menus/reorder',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ids:menus.map(item=>Number(item.id))})}); const result=await response.json(); if(!response.ok||!result.ok)throw new Error(result.message||'Không đổi được vị trí menu.'); await renderManagedMenus(); await window.HRMMenu?.loadMenus(currentUser.role); return; }
    if(button.dataset.action==='delete') { const confirm=await window.Swal.fire({ showCloseButton: true,icon:'warning',title:'Xóa mục menu?',text:`Bạn có chắc muốn xóa “${menu.label}”?`,showCancelButton:true,confirmButtonText:'Xóa menu',cancelButtonText:'Hủy',buttonsStyling:false,customClass:{confirmButton:'swal-confirm-button',cancelButton:'swal-cancel-button'}}); if(!confirm.isConfirmed)return; const response=await fetch(`/api/admin/menus/${menu.id}`,{method:'DELETE'}); const result=await response.json(); if(!response.ok||!result.ok)throw new Error(result.message||'Không xóa được menu.'); showToast('Đã xóa menu.'); await renderManagedMenus(); await window.HRMMenu?.loadMenus(currentUser.role); }
  } catch(error) { window.Swal.fire({ showCloseButton: true,icon:'error',title:'Không thể cập nhật menu',text:error.message}); }
});
document.querySelector('#account-editor-form')?.addEventListener('submit', saveAccountEditor);
document.querySelector('#add-account-button')?.addEventListener('click', () => openAccountEditorModal());
document.querySelector('#account-manager-rows')?.addEventListener('click', event => {
  const button = event.target.closest('.account-edit-button');
  if (button) openAccountEditorModal(button.dataset.accountId);
});
document.querySelector('#account-editor-close')?.addEventListener('click', closeAccountEditorModal);
document.querySelector('#account-editor-cancel')?.addEventListener('click', closeAccountEditorModal);
document.querySelector('#account-editor-modal')?.addEventListener('click', event => {
  if (event.target === event.currentTarget) closeAccountEditorModal();
});
document.querySelector('#account-manager-rows')?.addEventListener('click', async event => {
  const button = event.target.closest('.account-delete-button');
  if (!button) return;
  try { await deleteManagedAccount(button.dataset.accountId); }
  catch (error) { window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Không xóa được tài khoản', text: error.message, confirmButtonText: 'Đóng' }); }
});
document.querySelector('#save-menu-orientation')?.addEventListener('click', async () => {
  const orientation=document.querySelector('input[name="settings-menu-orientation"]:checked')?.value;
  if(!orientation) return;
  try { const response=await fetch('/api/settings/menu-layout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orientation})}); const result=await response.json(); if(!response.ok||!result.ok)throw new Error(result.message||'Không lưu được cấu hình.'); applyMenuOrientation(result.orientation); document.querySelector('#settings-save-status').textContent='Đã lưu cấu hình. Đang tải bố cục menu mới…'; window.location.reload(); }
  catch(error) { window.Swal.fire({ showCloseButton: true,icon:'error',title:'Lưu cấu hình thất bại',text:error.message}); }
});
document.querySelector('#save-profile-menu-orientation')?.addEventListener('click', async () => {
  const orientation = document.querySelector('input[name="settings-menu-orientation"]:checked')?.value;
  if (!orientation) return;
  const statusEl = document.querySelector('#profile-settings-save-status');
  try {
    const response = await fetch('/api/settings/menu-layout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orientation }) });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.message || 'Không lưu được cấu hình.');
    if (statusEl) statusEl.textContent = 'Đã lưu cài đặt. Đang tải lại…';
    window.location.reload();
  } catch (error) {
    window.Swal?.fire({ showCloseButton: true, icon: 'error', title: 'Lưu cài đặt thất bại', text: error.message, confirmButtonText: 'Đóng' });
  }
});
document.querySelectorAll('.approve-button').forEach(button => button.addEventListener('click', () => { const person = button.closest('.leave-row').querySelector('.leave-person strong').textContent; button.closest('.leave-row').remove(); showToast(`Đã duyệt đơn nghỉ phép của ${person}. (Bản xem trước)`); }));
document.querySelector('#add-employee')?.addEventListener('click', () => showToast('Chức năng thêm nhân viên sẽ kết nối với hệ thống dữ liệu.'));
document.querySelector('#attendance-period')?.addEventListener('click', () => showToast('Đang xem dữ liệu chấm công hôm nay.'));
fetch('/api/me').then(response => response.ok ? response.json() : null).then(result => {
  if (result?.ok) return enterDashboard(result.user);
  requestAnimationFrame(() => loginView?.classList.add('is-entering'));
}).catch(() => requestAnimationFrame(() => loginView?.classList.add('is-entering')));


document.querySelector('#google-login')?.addEventListener('click', event => event.preventDefault());


const liveClock = document.querySelector('#live-clock');
const employeeDate = document.querySelector('#employee-date');
const clockDate = document.querySelector('#clock-date');
function updateEmployeeClock() {
  const now = new Date();
  if (!liveClock || !employeeDate || !clockDate) return;
  liveClock.textContent = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now);
  employeeDate.textContent = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }).format(now);
  clockDate.textContent = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(now);
}
if (liveClock && employeeDate && clockDate) {
  updateEmployeeClock();
  setInterval(updateEmployeeClock, 1000);
}

let employeeClockedIn = false;
let employeeClockedOut = false;
document.querySelector('#clock-action')?.addEventListener('click', () => {
  const now = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(new Date());
  const button = document.querySelector('#clock-action');
  const status = document.querySelector('#clock-status');
  if (!employeeClockedIn) {
    employeeClockedIn = true;
    document.querySelector('#checkin-time').textContent = now;
    status.innerHTML = '<i></i> Đang trong ca';
    status.classList.add('working');
    button.querySelector('span').textContent = 'Chấm công ra';
    document.querySelector('#clock-helper').textContent = 'Chúc bạn có một ngày làm việc hiệu quả.';
    showToast(`Đã ghi nhận giờ vào ${now} (dữ liệu mẫu).`);
    return;
  }
  if (!employeeClockedOut) {
    employeeClockedOut = true;
    document.querySelector('#checkout-time').textContent = now;
    status.innerHTML = '<i></i> Đã kết thúc ca';
    status.classList.remove('working');
    status.classList.add('finished');
    button.querySelector('span').textContent = 'Đã chấm công đủ';
    button.disabled = true;
    document.querySelector('#clock-helper').textContent = 'Ca làm hôm nay đã hoàn tất.';
    showToast(`Đã ghi nhận giờ ra ${now} (dữ liệu mẫu).`);
  }
});

document.querySelector('#request-leave')?.addEventListener('click', () => showToast('Mẫu đơn nghỉ phép đã sẵn sàng kết nối với hệ thống.'));

















