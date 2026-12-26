(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const state = {
    devices: [],
    editing: 0,
    control: { device: null, rows: [], filtered: [], refreshTimer: null }
  };

  async function api(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Không thể xử lý yêu cầu.');
    return data;
  }

  function formatDate(value) {
    if (!value) return '-';
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
  }

  function make(tag, text, className = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function badge(text, className = '') {
    const element = make('span', text, `device-badge ${className}`.trim());
    return element;
  }

  function renderStats() {
    const connected = state.devices.filter(device => device.connection_status === 'connected').length;
    const active = state.devices.filter(device => Number(device.is_active) === 1).length;
    const stats = [[state.devices.length, 'Tổng thiết bị'], [active, 'Đang kích hoạt'], [connected, 'Đang kết nối']];
    const container = $('#device-stats');
    container.replaceChildren(...stats.map(([value, label]) => {
      const card = document.createElement('div'); card.className = 'device-stat';
      card.append(make('strong', value), make('span', label)); return card;
    }));
  }

  function renderDevices() {
    const body = $('#device-body'); body.replaceChildren();
    $('#device-count').textContent = `${state.devices.length} thiết bị`;
    renderStats();
    if (!state.devices.length) {
      const row = document.createElement('tr'), cell = make('td', 'Chưa có thiết bị MCC. Hãy thêm thiết bị đầu tiên.', 'device-empty');
      cell.colSpan = 9; row.append(cell); body.append(row); return;
    }
    state.devices.forEach((device, index) => {
      const row = document.createElement('tr');
      row.append(make('td', index + 1));
      const name = document.createElement('td'); name.className = 'device-name';
      name.append(make('strong', device.device_name));
      if (device.notes) name.append(make('small', device.notes.length > 70 ? `${device.notes.slice(0, 70)}…` : device.notes));
      row.append(name);
      const type = document.createElement('td'); type.append(badge(device.device_type, 'users')); row.append(type);
      const address = document.createElement('td'); address.className = 'device-address'; address.append(make('code', device.device_ip));
      if (device.resolved_ip && device.resolved_ip !== device.device_ip) address.append(make('small', ` → ${device.resolved_ip}`)); row.append(address);
      row.append(make('td', device.device_port));
      const config = document.createElement('td'), badges = document.createElement('div'); badges.className = 'device-badges';
      badges.append(badge(Number(device.is_active) ? 'Kích hoạt' : 'Vô hiệu', Number(device.is_active) ? 'active' : ''));
      if (Number(device.sync_enabled)) badges.append(badge('Tự đồng bộ', 'sync'));
      if (Number(device.get_user)) badges.append(badge('Chờ lấy user', 'users'));
      config.append(badges); row.append(config);
      const connectionCell = document.createElement('td');
      const connection = document.createElement('span');
      const status = device.connection_status || 'unknown';
      connection.className = `device-connection ${status}`;
      connection.append(make('i', '', 'device-dot'), document.createTextNode(status === 'connected' ? 'Kết nối' : status === 'disconnected' ? 'Mất kết nối' : 'Chưa kiểm tra'));
      connectionCell.append(connection); row.append(connectionCell);
      row.append(make('td', formatDate(device.last_seen)));
      const actions = document.createElement('td'); actions.className = 'device-actions';
      const actionButtons = [
        ['Xem thiết bị', 'device-view', 'view', '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'],
        ['Sửa', 'device-edit', 'edit', '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/>'],
        ['Xóa', 'device-delete', 'delete', '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>']
      ];
      actionButtons.forEach(([text, className, action, icon]) => {
        const button = make('button', '', className); button.type = 'button'; button.dataset[action] = device.id;
        button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24">${icon}</svg><span>${text}</span>`;
        button.setAttribute('aria-label', text); button.title = text; actions.append(button);
      });
      row.append(actions); body.append(row);
    });
  }

  async function loadDevices() {
    const data = await api('/api/admin/devices');
    state.devices = data.devices;
    renderDevices();
  }

  function closeModal() {
    $('#device-modal').classList.add('hidden');
  }

  function openModal(device = null) {
    state.editing = Number(device?.id || 0);
    $('#device-form').reset();
    $('#device-id').value = state.editing || '';
    $('#device-modal-title').textContent = state.editing ? 'Sửa thiết bị MCC' : 'Thêm thiết bị MCC';
    $('#device-name').value = device?.device_name || '';
    const type = String(device?.device_type || 'ZKTeco');
    $('#device-type').value = type.toLowerCase() === 'zkteco' ? 'ZKTeco' : type;
    $('#device-host').value = device?.device_ip || '';
    $('#device-port').value = device?.device_port || 4370;
    $('#device-password').value = '';
    $('#device-notes').value = device?.notes || '';
    const resolved = $('#device-resolved');
    resolved.textContent = device?.resolved_ip ? `IP đã phân giải: ${device.resolved_ip}` : '';
    resolved.classList.toggle('success', Boolean(device?.resolved_ip));
    $('#device-modal').classList.remove('hidden');
    $('#device-name').focus();
  }

  function closeControlModal() {
    clearInterval(state.control.refreshTimer);
    state.control = { device: null, rows: [], filtered: [], refreshTimer: null };
    $('#device-control-modal').classList.add('hidden');
  }

  function controlString(value) {
    if (value === null || value === undefined) return '';
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  }

  function controlLabel(key) {
    const labels = { uid: 'UID', userId: 'Mã MCC', userid: 'Mã MCC', deviceUserId: 'Mã MCC', userSn: 'UID', name: 'Họ tên', fullName: 'Họ tên', role: 'Quyền', password: 'Mật khẩu', recordTime: 'Thời gian', timestamp: 'Thời gian', checkAction: 'Lượt chấm', syncStatus: 'Lưu CSDL', syncMessage: 'Kết quả xử lý', deviceName: 'Thiết bị', state: 'Trạng thái', type: 'Loại', ip: 'IP' };
    return labels[key] || key.replaceAll('_', ' ');
  }

  function renderControlRows(title, rows) {
    state.control.rows = Array.isArray(rows) ? rows : [];
    state.control.filtered = state.control.rows;
    $('#device-control-result-title').textContent = title;
    $('#device-control-result-summary').textContent = `${state.control.rows.length} bản ghi`;
    $('#device-control-info').classList.add('hidden');
    renderControlTable();
  }

  function renderControlTable() {
    const head = $('#device-control-table-head'), body = $('#device-control-table-body');
    head.replaceChildren(); body.replaceChildren();
    const rows = state.control.filtered;
    if (!rows.length) {
      const row = document.createElement('tr'), cell = make('td', 'Không có dữ liệu phù hợp.', 'device-empty');
      row.append(cell); body.append(row); return;
    }
    const keys = [...new Set(rows.flatMap(item => Object.keys(item || {})))].slice(0, 14);
    const header = document.createElement('tr');
    keys.forEach(key => header.append(make('th', controlLabel(key)))); head.append(header);
    rows.slice(0, 200).forEach(item => {
      const row = document.createElement('tr');
      keys.forEach(key => row.append(make('td', controlString(item[key])))); body.append(row);
    });
    if (rows.length > 200) $('#device-control-result-summary').textContent = `${rows.length} bản ghi · đang hiển thị 200 bản ghi đầu`;
  }

  function renderControlStatus() {
    $('#device-control-state').textContent = 'Đọc dữ liệu từ CSDL';
    $('#device-control-message').textContent = 'Website không tự kết nối máy chấm công. Dữ liệu do tiến trình quét riêng cập nhật.';
  }

  async function loadControlRecords(showRows = true) {
    const deviceId = Number(state.control.device?.id || 0);
    if (!deviceId) return;
    const data = await api(`/api/admin/zk-control/${deviceId}/records?limit=100`);
    renderControlStatus();
    if (showRows) renderControlRows('Dữ liệu chấm công đã lưu', data.rows);
  }

  function renderControlInfo(result) {
    const info = result.info || {}, connection = result.connection || {}, socket = result.socket;
    const values = [['Giao thức', connection.connectionType], ['IP kết nối', connection.host], ['Số người dùng', info.userCounts], ['Số bản ghi', info.logCounts], ['Dung lượng log', info.logCapacity], ['Trạng thái socket', socket]];
    const grid = $('#device-control-info');
    grid.replaceChildren(...values.map(([label, value]) => {
      const item = document.createElement('div'); item.append(make('small', label), make('strong', controlString(value) || '-')); return item;
    }));
    grid.classList.remove('hidden');
    $('#device-control-table-head').replaceChildren();
    $('#device-control-table-body').innerHTML = '<tr><td class="device-empty">Kết nối thiết bị thành công.</td></tr>';
    $('#device-control-result-title').textContent = 'Thông tin thiết bị';
    $('#device-control-result-summary').textContent = 'Dữ liệu đọc trực tiếp từ máy ZKTeco.';
  }

  function setControlBusy(busy) {
    document.querySelectorAll('[data-control-action]').forEach(button => { button.disabled = busy; });
  }

  async function runControlAction(action, extra = {}) {
    const deviceId = Number(state.control.device?.id || 0);
    if (!deviceId) return;
    setControlBusy(true);
    try {
      const data = await api(`/api/admin/zk-control/${deviceId}/action`, { method: 'POST', body: JSON.stringify({ action, ...extra }) });
      if (action === 'info') renderControlInfo(data.result);
      else if (action === 'users') renderControlRows('Người dùng trên máy', data.result.data);
      else if (action === 'attendances') renderControlRows('Lịch sử chấm công', data.result.data);
      else {
        const title = action === 'sync-time' ? 'Đã đồng bộ thời gian' : 'Đã xóa log chấm công';
        const text = action === 'sync-time' ? `Thời gian đã đặt: ${data.result.deviceTime}` : '';
        Swal.fire({ icon: 'success', title, text, timer: 2200, showConfirmButton: false });
      }
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Thao tác thất bại', text: error.message });
    } finally {
      setControlBusy(false);
    }
  }

  async function runProtectedControlAction(action) {
    const prompt = await Swal.fire({ icon: action === 'clear-attendance' ? 'warning' : 'question', title: action === 'sync-time' ? 'Đồng bộ thời gian' : 'Xóa log chấm công', text: 'Nhập mật khẩu điều khiển được cấu hình trong file .env.', input: 'password', inputAttributes: { autocomplete: 'current-password' }, showCancelButton: true, confirmButtonText: 'Xác nhận', cancelButtonText: 'Hủy', preConfirm: value => String(value || '').trim() || Swal.showValidationMessage('Vui lòng nhập mật khẩu.') });
    if (!prompt.isConfirmed) return;
    const extra = { control_password: prompt.value };
    if (action === 'clear-attendance') {
      const confirmation = await Swal.fire({ icon: 'warning', title: 'Xóa toàn bộ log chấm công?', text: 'Nhập chính xác XOA DU LIEU CHAM CONG. Dữ liệu trên máy không thể phục hồi.', input: 'text', showCancelButton: true, confirmButtonText: 'Xóa dữ liệu', cancelButtonText: 'Hủy', confirmButtonColor: '#dc3545', preConfirm: value => value === 'XOA DU LIEU CHAM CONG' || Swal.showValidationMessage('Nội dung xác nhận chưa chính xác.') });
      if (!confirmation.isConfirmed) return;
      extra.confirm_text = confirmation.value;
    }
    runControlAction(action, extra);
  }

  async function openControlModal(device) {
    if (!device) return;
    if (String(device.device_type || '').toLowerCase() !== 'zkteco') {
      Swal.fire({ icon: 'info', title: 'Chưa hỗ trợ', text: 'Chức năng xem trực tiếp hiện chỉ hỗ trợ thiết bị ZKTeco.' });
      return;
    }
    state.control = { device, rows: [], filtered: [], refreshTimer: null };
    $('#device-control-title').textContent = device.device_name;
    $('#device-control-address').textContent = `${device.device_ip}:${device.device_port}`;
    $('#device-control-search').value = '';
    renderControlStatus();
    renderControlRows('Kết quả', []);
    $('#device-control-modal').classList.remove('hidden');
    try {
      await loadControlRecords(true);
      state.control.refreshTimer = setInterval(() => {
        const showingSavedData = $('#device-control-result-title').textContent === 'Dữ liệu chấm công đã lưu';
        loadControlRecords(showingSavedData).catch(() => {});
      }, 5000);
    } catch (error) {
      $('#device-control-state').textContent = 'Không tải được dữ liệu';
      $('#device-control-message').textContent = error.message;
    }
  }

  async function resolveIp() {
    const host = $('#device-host').value.trim();
    if (!host) return;
    const button = $('#device-resolve'); button.disabled = true; button.textContent = 'Đang kiểm tra...';
    try {
      const data = await api('/api/admin/devices/resolve', { method: 'POST', body: JSON.stringify({ host }) });
      $('#device-host').value = data.host;
      $('#device-resolved').textContent = `IP đã phân giải: ${data.ip}`;
      $('#device-resolved').classList.add('success');
    } catch (error) {
      $('#device-resolved').textContent = error.message;
      $('#device-resolved').classList.remove('success');
    } finally {
      button.disabled = false; button.textContent = 'Resolve IP';
    }
  }

  async function removeDevice(id) {
    const device = state.devices.find(item => Number(item.id) === id);
    const confirmation = await Swal.fire({ icon: 'warning', title: 'Xóa thiết bị?', text: `Bạn có chắc muốn xóa “${device?.device_name || 'thiết bị'}”?`, showCancelButton: true, confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', confirmButtonColor: '#dc3545' });
    if (!confirmation.isConfirmed) return;
    try {
      await api(`/api/admin/devices/${id}`, { method: 'DELETE' });
      await loadDevices();
      Swal.fire({ icon: 'success', title: 'Đã xóa thiết bị', timer: 1300, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Không thể xóa', text: error.message });
    }
  }

  $('#device-add').addEventListener('click', () => openModal());
  $('#device-refresh').addEventListener('click', loadDevices);
  $('#device-resolve').addEventListener('click', resolveIp);
  $('#device-modal').querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', closeModal));
  $('#device-modal').addEventListener('click', event => { if (event.target.id === 'device-modal') closeModal(); });
  $('#device-control-modal').querySelectorAll('[data-control-close]').forEach(button => button.addEventListener('click', closeControlModal));
  $('#device-control-modal').addEventListener('click', event => { if (event.target.id === 'device-control-modal') closeControlModal(); });
  $('#device-control-modal').querySelectorAll('[data-control-action]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.controlAction;
    if (['sync-time', 'clear-attendance'].includes(action)) runProtectedControlAction(action);
    else runControlAction(action);
  }));
  $('#device-control-search').addEventListener('input', event => {
    const term = event.target.value.trim().toLocaleLowerCase('vi');
    state.control.filtered = term ? state.control.rows.filter(row => Object.values(row).some(value => controlString(value).toLocaleLowerCase('vi').includes(term))) : state.control.rows;
    renderControlTable();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeModal(); closeControlModal(); } });
  $('#device-body').addEventListener('click', event => {
    const viewButton = event.target.closest('[data-view]'), editButton = event.target.closest('[data-edit]'), deleteButton = event.target.closest('[data-delete]');
    if (viewButton) openControlModal(state.devices.find(item => Number(item.id) === Number(viewButton.dataset.view)));
    if (editButton) openModal(state.devices.find(item => Number(item.id) === Number(editButton.dataset.edit)));
    if (deleteButton) removeDevice(Number(deleteButton.dataset.delete));
  });
  $('#device-form').addEventListener('submit', async event => {
    event.preventDefault();
    const payload = { device_name: $('#device-name').value, device_type: $('#device-type').value, device_ip: $('#device-host').value, device_port: Number($('#device-port').value), device_password: $('#device-password').value, notes: $('#device-notes').value, is_active: true, sync_enabled: true, get_user: false };
    try {
      await api(state.editing ? `/api/admin/devices/${state.editing}` : '/api/admin/devices', { method: state.editing ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      closeModal(); await loadDevices(); Swal.fire({ icon: 'success', title: 'Lưu thiết bị thành công', timer: 1400, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Không thể lưu thiết bị', text: error.message });
    }
  });
  loadDevices().catch(error => Swal.fire({ icon: 'error', title: 'Không tải được thiết bị', text: error.message }));
})();
