(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const state = { devices: [], editing: 0 };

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
      [['Kiểm tra', 'device-test', 'test'], ['Sửa', 'device-edit', 'edit'], ['Xóa', 'device-delete', 'delete']].forEach(([text, className, action]) => {
        const button = make('button', text, className); button.type = 'button'; button.dataset[action] = device.id; actions.append(button);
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
    $('#device-active').checked = device ? Boolean(Number(device.is_active)) : true;
    $('#device-sync').checked = device ? Boolean(Number(device.sync_enabled)) : true;
    $('#device-users').checked = Boolean(Number(device?.get_user || 0));
    const resolved = $('#device-resolved');
    resolved.textContent = device?.resolved_ip ? `IP đã phân giải: ${device.resolved_ip}` : '';
    resolved.classList.toggle('success', Boolean(device?.resolved_ip));
    $('#device-modal').classList.remove('hidden');
    $('#device-name').focus();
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

  async function testDevice(id, button) {
    button.disabled = true; const previous = button.textContent; button.textContent = 'Đang thử...';
    try {
      const result = await api(`/api/admin/devices/${id}/test`, { method: 'POST' });
      await loadDevices();
      Swal.fire({ icon: result.connected ? 'success' : 'error', title: result.connected ? 'Kết nối thành công' : 'Không thể kết nối', text: `${result.ip || 'Thiết bị'}:${state.devices.find(item => Number(item.id) === id)?.device_port || ''}` });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Không thể kiểm tra', text: error.message });
    } finally {
      button.disabled = false; button.textContent = previous;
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
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
  $('#device-body').addEventListener('click', event => {
    const testButton = event.target.closest('[data-test]'), editButton = event.target.closest('[data-edit]'), deleteButton = event.target.closest('[data-delete]');
    if (testButton) testDevice(Number(testButton.dataset.test), testButton);
    if (editButton) openModal(state.devices.find(item => Number(item.id) === Number(editButton.dataset.edit)));
    if (deleteButton) removeDevice(Number(deleteButton.dataset.delete));
  });
  $('#device-form').addEventListener('submit', async event => {
    event.preventDefault();
    const payload = { device_name: $('#device-name').value, device_type: $('#device-type').value, device_ip: $('#device-host').value, device_port: Number($('#device-port').value), device_password: $('#device-password').value, notes: $('#device-notes').value, is_active: $('#device-active').checked, sync_enabled: $('#device-sync').checked, get_user: $('#device-users').checked };
    try {
      await api(state.editing ? `/api/admin/devices/${state.editing}` : '/api/admin/devices', { method: state.editing ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      closeModal(); await loadDevices(); Swal.fire({ icon: 'success', title: 'Lưu thiết bị thành công', timer: 1400, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Không thể lưu thiết bị', text: error.message });
    }
  });
  loadDevices().catch(error => Swal.fire({ icon: 'error', title: 'Không tải được thiết bị', text: error.message }));
})();
