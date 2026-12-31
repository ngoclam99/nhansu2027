(function () {
 'use strict';
 const $ = s => document.querySelector(s), state = { records: [], editor: null, thumbnail: null, banner: null };
 async function request(url, options = {}) { const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }); const data = await response.json(); if (!response.ok) throw new Error(data.message || 'Không thể xử lý yêu cầu.'); return data; }
 function notify(error) { Swal.fire('Thông báo', error.message, 'error'); }
 async function load() {
  try {
   const data = await request('/api/admin/news-management?' + new URLSearchParams(new FormData($('#news-filter')))); state.records = data.records;
   $('#news-count').textContent = data.records.length + ' bài viết (hiển thị tối đa 50)'; const list = $('#news-list'); list.replaceChildren();
   data.records.forEach(row => {
    const tr = document.createElement('tr'), imageCell = document.createElement('td'), img = document.createElement('img'); img.src = row.thumbnail; img.alt = ''; imageCell.append(img);
    const text = document.createElement('td'), title = document.createElement('strong'), description = document.createElement('p'); title.textContent = row.title; description.textContent = row.description; text.append(title, description);
    const type = document.createElement('td'); type.textContent = row.news_type === 'main' ? 'Tin chính' : 'Tin danh sách'; const actions = document.createElement('td'); actions.className = 'news-row-actions';
    [['Sửa', 'edit'], ['Xóa', 'delete']].forEach(([label, action]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'button-base button-neutral'; b.textContent = label; b.addEventListener('click', async () => { if (action !== 'edit') return remove(row); try { const data = await request('/api/admin/news-management/' + row.id); open(data.record); } catch (error) { notify(error); } }); actions.append(b); }); tr.append(imageCell, text, type, actions); list.append(tr);
   });
   if (!data.records.length) { const row = document.createElement('tr'), cell = document.createElement('td'); cell.colSpan = 4; cell.textContent = 'Chưa có bài viết phù hợp.'; row.append(cell); list.append(row); }
  } catch (error) { notify(error); }
 }
 function preview(selector, value) { if (value) $(selector).src = value; else $(selector).removeAttribute('src'); }
 function open(row) { $('#news-form').reset(); $('#news-id').value = row?.id || ''; $('#news-modal-title').textContent = row ? 'Sửa bài viết' : 'Thêm bài viết'; $('#news-title').value = row?.title || ''; $('#news-description').value = row?.description || ''; $('#news-type').value = row?.news_type || 'list'; state.currentBanner = row?.banner || ''; state.thumbnail = row ? null : ''; state.banner = row ? null : ''; preview('#news-thumbnail-preview', row?.thumbnail); preview('#news-banner-preview', row?.banner); if (state.editor) state.editor.setData(row?.content || ''); $('#news-modal').classList.remove('hidden'); $('#news-title').focus(); }
 function close() { $('#news-modal').classList.add('hidden'); }
 function readFile(input, selector, key) { const file = input.files[0]; if (!file) return; if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2097152) { input.value = ''; return notify(new Error('Ảnh phải là JPEG, PNG hoặc WebP và không vượt quá 2 MB.')); } const reader = new FileReader(); reader.onload = () => { state[key] = reader.result; preview(selector, reader.result); }; reader.onerror = () => notify(new Error('Không thể đọc ảnh.')); reader.readAsDataURL(file); }
 async function remove(row) { const result = await Swal.fire({ title: 'Xóa bài viết?', text: row.title, icon: 'warning', showCancelButton: true, confirmButtonText: 'Xóa', cancelButtonText: 'Hủy' }); if (!result.isConfirmed) return; try { await request('/api/admin/news-management/' + row.id, { method: 'DELETE' }); await load(); } catch (error) { notify(error); } }
 $('#news-add').addEventListener('click', () => open(null)); document.querySelectorAll('[data-news-close]').forEach(button => button.addEventListener('click', close));
 $('#news-filter').addEventListener('submit', event => { event.preventDefault(); load(); });
 $('#news-thumbnail').addEventListener('change', event => readFile(event.target, '#news-thumbnail-preview', 'thumbnail'));
 $('#news-banner').addEventListener('change', event => { $('#news-banner-remove').checked = false; readFile(event.target, '#news-banner-preview', 'banner'); });
 $('#news-banner-remove').addEventListener('change', event => { if (event.target.checked) { state.banner = ''; $('#news-banner').value = ''; preview('#news-banner-preview', ''); } else { state.banner = null; preview('#news-banner-preview', state.currentBanner); } });
 $('#news-form').addEventListener('submit', async event => {
  event.preventDefault(); if (!state.editor) return notify(new Error('CKEditor chưa sẵn sàng.')); const content = state.editor.getData();
  if (!content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim()) return notify(new Error('Vui lòng nhập nội dung bài viết.'));
  if (state.thumbnail === '') return notify(new Error('Vui lòng chọn ảnh đại diện.'));
  const id = $('#news-id').value, body = { title: $('#news-title').value, description: $('#news-description').value, news_type: $('#news-type').value, content, thumbnail: state.thumbnail, banner: state.banner };
  $('#news-save').disabled = true; try { await request('/api/admin/news-management' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) }); close(); await load(); Swal.fire('Thành công', 'Đã lưu bài viết.', 'success'); } catch (error) { notify(error); } finally { $('#news-save').disabled = false; }
 });
 if (window.ClassicEditor) ClassicEditor.create($('#news-content')).then(editor => { state.editor = editor; }).catch(() => { $('#news-editor-error').hidden = false; }); else $('#news-editor-error').hidden = false;
 load();
})();
