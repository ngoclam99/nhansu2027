(function () {
 'use strict';
 const $ = s => document.querySelector(s), state = { records: [], editor: null, thumbnail: null, banner: null, imageVersion: { thumbnail: 0, banner: 0 }, pending: { thumbnail: false, banner: false }, attachment: null, removeAttachment: false, permissions: { create: false, edit: false, delete: false } };
 async function request(url, options = {}) { const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }); const data = await response.json(); if (!response.ok) throw new Error(data.message || 'Không thể xử lý yêu cầu.'); return data; }
 function notify(error) { Swal.fire('Thông báo', error.message, 'error'); }
 let table;
 function textCell(value) {
  const span = document.createElement('span');
  span.textContent = value || '';
  return span;
 }
 function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/.exec(value || '');
  return match ? match[3] + '/' + match[2] + '/' + match[1] + ' ' + match[4] : '—';
 }
 function createActions(row) {
  const wrap = document.createElement('div');
  wrap.className = 'news-row-actions';
  [['Sửa', 'edit'], ['Xóa', 'delete']].filter(([, action]) => state.permissions[action]).forEach(([label, action]) => {
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'button-base button-neutral';
   button.textContent = label;
   button.addEventListener('click', async () => {
    if (!state.permissions[action]) return notify(new Error('Bạn không có quyền thực hiện thao tác này.'));
    if (action === 'delete') return remove(row);
    try { const data = await request('/api/admin/news-management/' + row.id); open(data.record); }
    catch (error) { notify(error); }
   });
   wrap.append(button);
  });
  return wrap;
 }
 function initializeTable() {
  if (typeof window.DataTable !== 'function') {
   notify(new Error('Không tải được bảng dữ liệu. Vui lòng tải lại trang.'));
   return;
  }
  table = new window.DataTable('#news-table', {
   serverSide: true, processing: true, searching: false, autoWidth: false,
   order: [[5, 'desc']], pageLength: 10, lengthMenu: [10, 25, 50, 100],
   ajax: async (params, callback) => {
    const query = new URLSearchParams(new FormData($('#news-filter')));
    query.set('start', params.start);
    query.set('length', params.length);
    query.set('sort', params.order?.[0]?.column ?? 5);
    query.set('direction', params.order?.[0]?.dir || 'desc');
    try {
     const data = await request('/api/admin/news-management?' + query);
     callback({ draw: params.draw, recordsTotal: data.total, recordsFiltered: data.filtered, data: data.records });
    } catch (error) {
     callback({ draw: params.draw, recordsTotal: 0, recordsFiltered: 0, data: [] });
     notify(error);
    }
   },
   columns: [
    { data: 'thumbnail', orderable: false, render: (value, type) => {
     if (type !== 'display') return '';
     const image = document.createElement('img');
     image.src = value; image.alt = ''; return image;
    } },
    { data: null, render: (row, type) => {
     if (type !== 'display') return row.title;
     const wrapper = document.createElement('div'), title = document.createElement('a'), description = document.createElement('p');
     title.href = window.HRMNewsUrl(row); title.className = 'news-title-link'; title.textContent = row.title; description.textContent = row.description; wrapper.append(title, description); return wrapper;
    } },
    { data: 'news_type', render: (value, type) => {
     const label = value === 'main' ? 'Tin chính' : 'Tin danh sách';
     return type === 'display' ? textCell(label) : label;
    } },
    { data: 'author', render: (value, type) => type === 'display' ? textCell(value || 'Chưa xác định') : (value || '') },
    { data: 'editor', render: (value, type) => type === 'display' ? textCell(value || 'Chưa cập nhật') : (value || '') },
    { data: 'created_at', render: (value, type) => type === 'display' ? textCell(formatDate(value)) : value },
    { data: null, orderable: false, render: (row, type) => type === 'display' ? createActions(row) : '' }
   ],
   language: {
    emptyTable: 'Chưa có bài viết.', zeroRecords: 'Không tìm thấy bài viết phù hợp.',
    info: 'Hiển thị _START_ đến _END_ trong _TOTAL_ bài viết', infoEmpty: 'Không có bài viết',
    infoFiltered: '(lọc từ _MAX_ bài viết)', lengthMenu: 'Hiển thị _MENU_ dòng',
    loadingRecords: 'Đang tải...', processing: 'Đang tải...',
    paginate: { first: 'Đầu', last: 'Cuối', next: 'Sau', previous: 'Trước' }
   }
  });
 }
 function load() {
  return new Promise(resolve => {
   if (!table) return resolve();
   table.ajax.reload(() => resolve(), true);
  });
 }
 function preview(selector, value) { const image = $(selector); if (value) image.src = value; else image.removeAttribute('src'); $(selector + '-wrap').hidden = !value; }
 function open(row) { state.attachment = row?.attachment || null; state.removeAttachment = false; $('#news-attachment-current').hidden = !state.attachment; $('#news-attachment-name').textContent = state.attachment?.filename || ''; ['thumbnail', 'banner'].forEach(key => { state.imageVersion[key]++; state.pending[key] = false; }); $('#news-form').reset(); $('#news-id').value = row?.id || ''; $('#news-modal-title').textContent = row ? 'Sửa bài viết' : 'Thêm bài viết'; $('#news-title').value = row?.title || ''; $('#news-description').value = row?.description || ''; $('#news-type').value = row?.news_type || 'list'; state.thumbnail = row ? null : ''; state.banner = row ? null : ''; preview('#news-thumbnail-preview', row?.thumbnail); preview('#news-banner-preview', row?.banner); if (state.editor) state.editor.setData(row?.content || ''); $('#news-modal').classList.remove('hidden'); $('#news-title').focus(); }
 function close() { ['thumbnail', 'banner'].forEach(key => { state.imageVersion[key]++; state.pending[key] = false; }); $('#news-modal').classList.add('hidden'); }
 function readFile(input, selector, key, file = input.files[0]) {
  if (!file) return;
  const version = ++state.imageVersion[key]; state.pending[key] = false;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2097152) { input.value = ''; return notify(new Error('Ảnh phải là JPEG, PNG hoặc WebP và không vượt quá 2 MB.')); }
  state.pending[key] = true; const reader = new FileReader();
  reader.onload = () => { if (version !== state.imageVersion[key]) return; state.pending[key] = false; state[key] = reader.result; preview(selector, reader.result); };
  reader.onerror = () => { if (version !== state.imageVersion[key]) return; state.pending[key] = false; notify(new Error('Không thể đọc ảnh.')); };
  reader.readAsDataURL(file);
 }
 async function remove(row) { const result = await Swal.fire({ title: 'Xóa bài viết?', text: row.title, icon: 'warning', showCancelButton: true, confirmButtonText: 'Xóa', cancelButtonText: 'Hủy' }); if (!result.isConfirmed) return; try { await request('/api/admin/news-management/' + row.id, { method: 'DELETE' }); await load(); } catch (error) { notify(error); } }
 $('#news-add').addEventListener('click', () => { if (state.permissions.create) open(null); else notify(new Error('Bạn không có quyền thêm bài viết.')); }); document.querySelectorAll('[data-news-close]').forEach(button => button.addEventListener('click', close));
 $('#news-filter').addEventListener('submit', event => { event.preventDefault(); load(); });
 $('#news-filter-reset').addEventListener('click', () => { $('#news-filter').reset(); load(); });
 $('#news-thumbnail').addEventListener('change', event => readFile(event.target, '#news-thumbnail-preview', 'thumbnail'));
 $('#news-banner').addEventListener('change', event => readFile(event.target, '#news-banner-preview', 'banner'));
 [['thumbnail', '#news-thumbnail-preview'], ['banner', '#news-banner-preview']].forEach(([key, selector]) => {
  const input = $('#news-' + key), zone = input.closest('.news-upload-zone');
  ['dragenter', 'dragover'].forEach(type => zone.addEventListener(type, event => { event.preventDefault(); zone.classList.add('is-dragging'); }));
  zone.addEventListener('dragleave', event => { if (!zone.contains(event.relatedTarget)) zone.classList.remove('is-dragging'); });
  zone.addEventListener('drop', event => { event.preventDefault(); zone.classList.remove('is-dragging'); input.value = ''; readFile(input, selector, key, event.dataTransfer.files[0]); });
  $('#news-' + key + '-remove').addEventListener('click', () => {
   state.imageVersion[key]++; state.pending[key] = false; state[key] = ''; $('#news-' + key).value = ''; preview(selector, '');
  });
 });
 $('#news-attachment-remove').addEventListener('click', () => { $('#news-attachment').value = ''; state.removeAttachment = Boolean(state.attachment); $('#news-attachment-current').hidden = true; });
 $('#news-attachment').addEventListener('change', event => {
  const file = event.target.files[0]; if (!file) return;
  if (!/\.(pdf|docx|xlsx)$/i.test(file.name) || file.size > 50 * 1024 * 1024 || !file.size) { event.target.value = ''; notify(new Error('Tệp phải là PDF, DOCX hoặc XLSX và không quá 50 MB.')); return; }
  state.removeAttachment = false;
  $('#news-attachment-name').textContent = file.name; $('#news-attachment-current').hidden = false;
 });
 $('#news-form').addEventListener('submit', async event => {
  event.preventDefault(); if (state.pending.thumbnail || state.pending.banner) return notify(new Error('Vui lòng đợi ảnh tải xong.')); if (!state.editor) return notify(new Error('CKEditor chưa sẵn sàng.')); if (state.editor.plugins.get('PendingActions').hasAny) return notify(new Error('Vui lòng đợi ảnh tải xong.')); const content = state.editor.getData();
  if (!content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim()) return notify(new Error('Vui lòng nhập nội dung bài viết.'));
  if (state.thumbnail === '') return notify(new Error('Vui lòng chọn ảnh đại diện.'));
  const id = $('#news-id').value, body = { title: $('#news-title').value, description: $('#news-description').value, news_type: $('#news-type').value, content, thumbnail: state.thumbnail, banner: state.banner };
  const file = $('#news-attachment').files[0];
  if (!state.permissions[id ? 'edit' : 'create']) return notify(new Error('Bạn không có quyền lưu bài viết này.'));
  if (file) {
   let prefix;
   try { prefix = new Uint8Array(await file.slice(0, 1024).arrayBuffer()); }
   catch { return notify(new Error('Không thể đọc tệp đính kèm. Vui lòng chọn lại tệp.')); }
   const isPdf = /\.pdf$/i.test(file.name);
   const pdfHeader = [37, 80, 68, 70, 45];
   const valid = isPdf ? prefix.some((_, i) => pdfHeader.every((byte, j) => prefix[i + j] === byte)) : prefix.length >= 4 && prefix[0] === 0x50 && prefix[1] === 0x4b && prefix[2] === 0x03 && prefix[3] === 0x04;
   if (!valid) return notify(new Error('Không nhận diện được nội dung tệp. Vui lòng kiểm tra đúng định dạng PDF, DOCX hoặc XLSX.'));
  }
  $('#news-save').disabled = true;
  let savedId = id;
  try {
   const data = await request('/api/admin/news-management' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
   savedId = data.id; $('#news-id').value = savedId; state.thumbnail = null; state.banner = null;
   if (file) {
    const response = await fetch('/api/admin/news-management/' + savedId + '/attachment', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-News-Filename': encodeURIComponent(file.name) }, body: file });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Không thể tải tệp đính kèm.');
    state.attachment = result.attachment; state.removeAttachment = false; $('#news-attachment').value = '';
   } else if (state.removeAttachment) {
    await request('/api/admin/news-management/' + savedId + '/attachment', { method: 'DELETE' }); state.attachment = null; state.removeAttachment = false;
   }
   close(); await load(); Swal.fire('Thành công', 'Đã lưu bài viết.', 'success');
  } catch (error) {
   if (savedId && (!id || String(savedId) === String(id))) error.message = 'Bài viết có thể đã được lưu. Kiểm tra tệp đính kèm và thử lưu lại. ' + error.message;
   notify(error);
  } finally { $('#news-save').disabled = false; }
 });
 function uploadContentImages(editor) {
  editor.plugins.get('FileRepository').createUploadAdapter = loader => {
   let controller;
   return {
    async upload() {
     const file = await loader.file;
     if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size || file.size > 5 * 1024 * 1024) throw new Error('Ảnh phải là JPEG, PNG hoặc WebP và không vượt quá 5 MB.');
     const data = await new Promise((resolve,reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('Không thể đọc ảnh.')); reader.readAsDataURL(file); });
     controller = new AbortController();
     const result = await request('/api/admin/news-management/content-image', { method: 'POST', body: JSON.stringify({ data }), signal: controller.signal });
     return { default: result.url };
    },
    abort() { controller?.abort(); }
   };
  };
 }
 if (window.ClassicEditor) ClassicEditor.create($('#news-content'), { extraPlugins: [uploadContentImages] }).then(editor => { state.editor = editor; }).catch(() => { $('#news-editor-error').hidden = false; }); else $('#news-editor-error').hidden = false;
 request('/api/admin/news-management/permissions').then(data => {
  state.permissions = data.permissions;
  $('#news-add').hidden = !state.permissions.create;
  initializeTable();
 }).catch(notify);
})();
