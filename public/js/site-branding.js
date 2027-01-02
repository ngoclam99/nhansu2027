(function () {
  'use strict';
  const form = document.querySelector('#site-branding-form');
  const nameInput = document.querySelector('#site-branding-name');
  const logoInput = document.querySelector('#site-branding-logo');
  const preview = document.querySelector('#site-branding-preview');
  const message = document.querySelector('#site-branding-message');
  let nameEdited = false;
  let fileError = '';
  function apply(data) {
    document.querySelectorAll('.brand .brand-name strong, .employee-menu-brand .brand-name strong, .admin-mobile-brand > strong').forEach(element => { element.textContent = data.name; });
    document.querySelectorAll('.brand .brand-mark, .employee-menu-brand .brand-mark, .admin-mobile-brand .brand-mark').forEach(element => {
      if (!data.logo) return;
      const image = document.createElement('img'); image.src = data.logo; image.alt = '';
      element.replaceChildren(image); element.classList.add('has-site-logo');
    });
    if (nameInput && !nameEdited) nameInput.value = data.name;
    if (preview && data.logo) { preview.querySelector('img').src = data.logo; preview.hidden = false; }
  }
  async function load() {
    const response = await fetch('/api/site-branding', { cache: 'no-store' });
    if (!response.ok) throw new Error('Không tải được cấu hình website.');
    const data = await response.json(); apply(data); return data;
  }
  load().catch(() => { if (message) message.textContent = 'Không tải được cấu hình website.'; });
  if (!form) return;
  nameInput.addEventListener('input', () => { nameEdited = true; });
  logoInput.addEventListener('change', () => {
    const file = logoInput.files[0];
    fileError = '';
    message.textContent = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024 || !file.size) {
      fileError = 'Logo không hợp lệ. Vui lòng chọn ảnh JPG, PNG hoặc WebP có dung lượng tối đa 2 MB.';
      message.textContent = fileError;
      return;
    }
    const reader = new FileReader(); reader.onload = () => { preview.querySelector('img').src = reader.result; preview.hidden = false; }; reader.onerror = () => { fileError = 'Không đọc được ảnh logo. Vui lòng chọn lại.'; message.textContent = fileError; }; reader.readAsDataURL(file);
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fileError) { message.textContent = fileError; return; }
    const button = form.querySelector('button'); button.disabled = true; message.textContent = '';
    try {
      const file = logoInput.files[0];
      const logo = file ? await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('Không đọc được ảnh.')); reader.readAsDataURL(file); }) : '';
      const response = await fetch('/api/admin/site-branding', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: nameInput.value.trim(), logo }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || 'Không lưu được cấu hình.');
      const saved = await load();
      if (file && !saved.logo) throw new Error('Logo chưa được lưu. Vui lòng thử lại.');
      nameEdited = false; nameInput.value = saved.name; logoInput.value = '';
      message.textContent = file ? 'Đã lưu tên và logo website.' : 'Đã lưu tên website.';
    } catch (error) { message.textContent = error.message; } finally { button.disabled = false; }
  });
})();
