(function () {
  'use strict';
  const dialog = document.querySelector('#roles-dialog');
  if (!dialog) return;
  const list = dialog.querySelector('#roles-list');
  const form = dialog.querySelector('#roles-form');
  const error = dialog.querySelector('#roles-error');
  async function request(options, suffix = '') {
    const response = await fetch('/api/admin/roles' + suffix, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Không thể tải vai trò.');
    return data;
  }
  async function load() {
    const data = await request({ cache: 'no-store' });
    list.replaceChildren();
    data.roles.forEach(role => {
      const row = document.createElement('tr');
      const name = document.createElement('td'); name.textContent = role.name;
      const key = document.createElement('td'); key.textContent = role.role_key;
      const active = ['admin', 'employee'].includes(role.role_key);
      const actions = document.createElement('td');
      if (!active) {
        const remove = document.createElement('button');
        remove.type = 'button'; remove.className = 'button-base button-neutral'; remove.textContent = 'Xóa';
        remove.addEventListener('click', async () => {
          if (!window.confirm('Xóa vai trò "' + role.name + '" khỏi danh sách?')) return;
          remove.disabled = true;
          try { await request({ method: 'DELETE', headers: { 'Content-Type': 'application/json' } }, '/' + encodeURIComponent(role.id)); await load(); }
          catch (err) { showError(err.message); remove.disabled = false; }
        });
        actions.append(remove);
      }
      row.append(name, key, actions); list.append(row);
    });
  }
  function showError(message) { error.textContent = message; error.hidden = !message; }
  document.querySelector('#roles-open').addEventListener('click', async () => {
    showError(''); dialog.showModal();
    try { await load(); } catch (err) { showError(err.message); }
  });
  dialog.querySelector('#roles-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  form.addEventListener('submit', async event => {
    event.preventDefault(); showError('');
    const button = form.querySelector('[type="submit"]'); button.disabled = true;
    try {
      await request({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.querySelector('#roles-name').value }) });
      form.reset(); await load();
    } catch (err) { showError(err.message); } finally { button.disabled = false; }
  });
})();
