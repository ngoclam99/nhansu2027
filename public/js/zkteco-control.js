(() => {
  'use strict';
  const query = new URLSearchParams(window.location.search);
  const embedded = query.get('embedded') === '1';
  if (embedded) document.body.classList.add('zk-embedded');
  const $ = selector => document.querySelector(selector);
  const state = { devices: [], rows: [], filtered: [], page: 1, pageSize: 25, type: '' };

  async function api(path, options = {}) {
    const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Không thể xử lý yêu cầu.');
    return data;
  }

  function currentId() { return Number($('#zk-device').value) || 0; }
  function stringify(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }
  function label(key) {
    const labels = { uid: 'UID', userId: 'Mã MCC', userid: 'Mã MCC', deviceUserId: 'Mã MCC', userSn: 'UID', name: 'Họ tên', fullName: 'Họ tên', role: 'Quyền', password: 'Mật khẩu', recordTime: 'Thời gian', timestamp: 'Thời gian', checkAction: 'Lượt chấm', syncStatus: 'Lưu CSDL', syncMessage: 'Kết quả xử lý', deviceName: 'Thiết bị', state: 'Trạng thái', type: 'Loại', ip: 'IP' };
    return labels[key] || key.replaceAll('_', ' ');
  }
  function columns() { return [...new Set(state.filtered.flatMap(row => Object.keys(row || {})))].slice(0, 14); }

  function renderTable() {
    const head = $('#zk-head'), body = $('#zk-body'); head.replaceChildren(); body.replaceChildren();
    if (!state.filtered.length) { const row = document.createElement('tr'), cell = document.createElement('td'); cell.className = 'zk-empty'; cell.textContent = 'Không có dữ liệu phù hợp.'; row.append(cell); body.append(row); $('#zk-pagination').replaceChildren(); return; }
    const keys = columns(), headerRow = document.createElement('tr');
    keys.forEach(key => { const th = document.createElement('th'); th.textContent = label(key); headerRow.append(th); }); head.append(headerRow);
    const pages = Math.ceil(state.filtered.length / state.pageSize); state.page = Math.min(Math.max(state.page, 1), pages);
    state.filtered.slice((state.page - 1) * state.pageSize, state.page * state.pageSize).forEach(item => {
      const row = document.createElement('tr');
      keys.forEach(key => { const cell = document.createElement('td'); cell.textContent = stringify(item[key]); row.append(cell); }); body.append(row);
    });
    const pagination = $('#zk-pagination'); pagination.replaceChildren();
    const start = Math.max(1, state.page - 2), end = Math.min(pages, state.page + 2);
    for (let page = start; page <= end; page += 1) { const button = document.createElement('button'); button.type = 'button'; button.textContent = page; button.classList.toggle('active', page === state.page); button.addEventListener('click', () => { state.page = page; renderTable(); }); pagination.append(button); }
  }

  function setRows(type, rows, title) {
    state.type = type; state.rows = Array.isArray(rows) ? rows : []; state.filtered = state.rows; state.page = 1;
    $('#zk-result-title').textContent = title; $('#zk-result-summary').textContent = `${state.rows.length} bản ghi`;
    $('#zk-info-grid').classList.add('hidden');
    $('#zk-export-users').classList.toggle('hidden', type !== 'users');
    $('#zk-export-attendance').classList.toggle('hidden', type !== 'attendances');
    renderTable();
  }

  function renderInfo(result) {
    const info = result.info || {}, connection = result.connection || {}, socket = result.socket;
    const values = [['Giao thức', connection.connectionType], ['IP kết nối', connection.host], ['Số người dùng', info.userCounts], ['Số bản ghi', info.logCounts], ['Dung lượng log', info.logCapacity], ['Trạng thái socket', typeof socket === 'object' ? JSON.stringify(socket) : socket]];
    const grid = $('#zk-info-grid'); grid.replaceChildren(...values.map(([name, value]) => { const item = document.createElement('div'); item.className = 'zk-info-item'; const small = document.createElement('small'), strong = document.createElement('strong'); small.textContent = name; strong.textContent = stringify(value) || '-'; item.append(small, strong); return item; }));
    grid.classList.remove('hidden'); $('#zk-head').replaceChildren(); $('#zk-body').innerHTML = '<tr><td class="zk-empty">Kết nối thiết bị thành công.</td></tr>'; $('#zk-pagination').replaceChildren();
    $('#zk-result-title').textContent = 'Thông tin thiết bị'; $('#zk-result-summary').textContent = 'Dữ liệu được đọc trực tiếp từ máy ZKTeco.';
  }

  async function run(action, button, extra = {}) {
    const id = currentId(); if (!id) return Swal.fire({ icon: 'warning', title: 'Chưa chọn thiết bị' });
    const previous = button?.innerHTML; document.querySelectorAll('.zk-actions button,#zk-info').forEach(item => { item.disabled = true; }); if (button) button.textContent = 'Đang xử lý...';
    try {
      const data = await api(`/api/admin/zk-control/${id}/action`, { method: 'POST', body: JSON.stringify({ action, ...extra }) });
      if (action === 'info') renderInfo(data.result);
      else if (action === 'users') setRows('users', data.result.data, 'Người dùng trên máy');
      else if (action === 'attendances') setRows('attendances', data.result.data, 'Lịch sử chấm công');
      else {
        const title = action === 'enable'
          ? 'Đã bật thiết bị'
          : action === 'disable'
            ? 'Đã tạm khóa thiết bị'
            : action === 'sync-time'
              ? 'Đã đồng bộ thời gian'
              : 'Đã xóa log chấm công';
        const text = action === 'sync-time' ? `Thời gian đã đặt: ${data.result.deviceTime}` : '';
        Swal.fire({ icon: 'success', title, text, timer: 2200, showConfirmButton: false });
      }
    } catch (error) { Swal.fire({ icon: 'error', title: 'Thao tác thất bại', text: error.message }); }
    finally { document.querySelectorAll('.zk-actions button,#zk-info').forEach(item => { item.disabled = false; }); if (button && previous !== undefined) button.innerHTML = previous; }
  }

  async function protectedAction(action, button) {
    const names = {
      enable: 'Bật thiết bị',
      disable: 'Tạm khóa thiết bị',
      'clear-attendance': 'Xóa log chấm công',
      'sync-time': 'Đồng bộ thời gian'
    };
    const passwordPrompt = await Swal.fire({
      icon: action === 'clear-attendance' ? 'warning' : 'question',
      title: names[action],
      text: 'Nhập mật khẩu điều khiển được cấu hình trong file .env.',
      input: 'password',
      inputAttributes: { autocomplete: 'current-password' },
      showCancelButton: true,
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
      preConfirm: value => String(value || '').trim() || Swal.showValidationMessage('Vui lòng nhập mật khẩu.')
    });
    if (!passwordPrompt.isConfirmed) return;
    const extra = { control_password: passwordPrompt.value };
    if (action === 'disable') extra.confirm = true;
    if (action === 'clear-attendance') {
      const confirmation = await Swal.fire({
        icon: 'warning',
        title: 'Xóa toàn bộ log chấm công?',
        text: 'Nhập chính xác XOA DU LIEU CHAM CONG. Dữ liệu trên máy không thể phục hồi.',
        input: 'text',
        showCancelButton: true,
        confirmButtonText: 'Xóa dữ liệu',
        cancelButtonText: 'Hủy',
        confirmButtonColor: '#dc3545',
        preConfirm: value => value === 'XOA DU LIEU CHAM CONG' || Swal.showValidationMessage('Nội dung xác nhận chưa chính xác.')
      });
      if (!confirmation.isConfirmed) return;
      extra.confirm_text = confirmation.value;
    }
    run(action, button, extra);
  }

  async function loadDevices() {
    const data = await api('/api/admin/zk-control/devices'); state.devices = data.devices;
    const select = $('#zk-device'); select.replaceChildren(new Option('Chọn thiết bị', ''));
    state.devices.forEach(device => select.append(new Option(`${device.device_name} (${device.device_ip}:${device.device_port})`, device.id)));
    const requestedId = Number(query.get('device')) || 0;
    if (requestedId && state.devices.some(device => Number(device.id) === requestedId)) {
      select.value = String(requestedId);
      select.dispatchEvent(new Event('change'));
      if (embedded) $('#zk-info').click();
    }
  }
  $('#zk-device').addEventListener('change', () => {
    const device = state.devices.find(item => Number(item.id) === currentId());
    $('#zk-device-detail').textContent = device ? `${device.device_type} · ${device.device_ip}:${device.device_port} · ${Number(device.is_active) ? 'Đang kích hoạt' : 'Đã vô hiệu'}` : 'Chưa chọn thiết bị';
  });
  $('#zk-info').addEventListener('click', event => run('info', event.currentTarget));
  document.querySelectorAll('.zk-actions [data-action]').forEach(button => button.addEventListener('click', () => {
    if (['enable', 'disable', 'clear-attendance', 'sync-time'].includes(button.dataset.action)) protectedAction(button.dataset.action, button);
    else run(button.dataset.action, button);
  }));
  $('#zk-search').addEventListener('input', event => { const term = event.target.value.trim().toLocaleLowerCase('vi'); state.filtered = term ? state.rows.filter(row => Object.values(row).some(value => stringify(value).toLocaleLowerCase('vi').includes(term))) : state.rows; state.page = 1; renderTable(); });
  $('#zk-export-users').addEventListener('click', () => { if (currentId()) window.location.assign(`/api/admin/zk-control/${currentId()}/export?type=users`); });
  $('#zk-export-attendance').addEventListener('click', () => { if (currentId()) window.location.assign(`/api/admin/zk-control/${currentId()}/export?type=attendances`); });
  loadDevices().catch(error => Swal.fire({ icon: 'error', title: 'Không tải được thiết bị', text: error.message }));
})();
