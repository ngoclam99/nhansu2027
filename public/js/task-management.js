(function () {
 'use strict';
 const $ = selector => document.querySelector(selector);
 const state = { options: null, table: null, detail: null, editor: null };
 const labels = { new: 'Chưa thực hiện', doing: 'Đang thực hiện', review: 'Chờ duyệt', done: 'Hoàn thành', rework: 'Yêu cầu làm lại', paused: 'Tạm dừng', cancelled: 'Đã hủy' };
 async function request(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Không thể xử lý yêu cầu.');
  return data;
 }
 function error(err) { Swal.fire('Thông báo', err.message, 'error'); }
 function node(tag, text, className) { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (className) el.className = className; return el; }
 function openModal(selector) { $(selector).classList.remove('hidden'); }
 function closeModals() { document.querySelectorAll('.task-modal').forEach(el => el.classList.add('hidden')); }
 function fill(selector, items, empty, label = row => row.title) {
  const select = $(selector), old = select.value;
  select.replaceChildren();
  if (empty !== null) select.add(new Option(empty, ''));
  items.forEach(row => select.add(new Option(label(row), row.id)));
  select.value = old;
 }
 async function options() {
  state.options = await request('/api/tasks/options');
  const { users, departments, categories, taskLabels, isAdmin, grants } = state.options;
  const name = u => u.full_name || u.username || 'Tài khoản';
  fill('#task-filter-owner', users, 'Tất cả', name); fill('#task-filter-category', categories, 'Tất cả'); fill('#task-filter-department', departments, 'Tất cả');
  fill('#task-owner', users, '-- Chọn --', name); fill('#task-collaborators', users, null, name); fill('#task-viewers', users, null, name);
  fill('#task-assigned-labels', taskLabels, null);
  if (window.jQuery?.fn.select2) window.jQuery('#task-collaborators, #task-viewers, #task-assigned-labels').trigger('change');
  fill('#task-category', categories, 'Không phân loại'); fill('#task-grant-user', users, '-- Chọn --', name);
  const allowed = isAdmin || grants.includes(0) ? departments : departments.filter(d => grants.includes(Number(d.id)));
  fill('#task-department', allowed, '-- Chọn --');
  const grant = $('#task-grant-department'); grant.replaceChildren(new Option('Toàn bộ', '0')); departments.forEach(d => grant.add(new Option(d.title,d.id)));
  $('#task-add').hidden = !isAdmin && grants.length === 0;
  $('#task-permissions').hidden = !isAdmin;
  $('#task-categories').hidden = !isAdmin;
  $('#task-labels').hidden = !isAdmin;
 }
 function chart(selector, rows) {
  const target = $(selector); target.replaceChildren(); const max = Math.max(1, ...rows.map(row => Number(row.total)));
  if (!rows.length) { target.textContent = 'Chưa có dữ liệu.'; return; }
  rows.forEach(row => {
   const line = node('div',undefined,'task-chart-row'), label = node('span',row.name || 'Chưa xác định'), track = node('span',undefined,'task-chart-bar'), bar = node('i'), value = node('strong',String(row.total));
   bar.style.width = (Number(row.total) * 100 / max) + '%'; track.append(bar); line.append(label,track,value); target.append(line);
  });
 }
 function stats(data) {
  $('#task-total').textContent = data.total; $('#task-done').textContent = data.status.find(x => x.status === 'done')?.total || 0; $('#task-doing').textContent = data.status.find(x => x.status === 'doing')?.total || 0; $('#task-overdue').textContent = data.overdue;
  chart('#task-chart-status', data.status.map(x => ({ name: labels[x.status] || x.status, total: x.total }))); chart('#task-chart-owner',data.owners); chart('#task-chart-category',data.categories);
 }
 function badge(row) { const wrap=node('div'), b=node('span',labels[row.status] || row.status,'task-badge'); wrap.append(b); if (row.overdue) wrap.append(' ',node('span','Quá hạn','task-badge overdue')); return wrap; }
 function tags(items) { const wrap=node('div',undefined,'task-tag-list');(items||[]).forEach(item=>{const tag=node('span',undefined,'task-tag'),dot=node('span',undefined,'task-label-swatch');if(/^#[0-9a-f]{6}$/i.test(item.color))dot.style.backgroundColor=item.color;tag.append(dot,document.createTextNode(item.title));wrap.append(tag);});return wrap; }
 function safeContent(value) {
  const source=String(value||''), result=node('div',undefined,'task-rich-content');
  if (!/<(?:p|h[1-6]|ul|ol|blockquote|figure|table|pre|div)\b/i.test(source)) { result.textContent=source; return result; }
  const parsed=new DOMParser().parseFromString(source,'text/html'), allowed=new Set(['P','BR','STRONG','B','EM','I','U','S','UL','OL','LI','BLOCKQUOTE','H2','H3','H4','A','TABLE','TBODY','THEAD','TR','TD','TH','FIGURE']);
  function copy(parent, target) { for(const child of parent.childNodes) { if(child.nodeType===Node.TEXT_NODE){target.append(document.createTextNode(child.nodeValue));continue;} if(child.nodeType!==Node.ELEMENT_NODE)continue; if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(child.tagName))continue; if(!allowed.has(child.tagName)){copy(child,target);continue;} const el=document.createElement(child.tagName.toLowerCase());if(child.tagName==='A'){const href=child.getAttribute('href')||'';try{const url=new URL(href,location.origin);if(['http:','https:','mailto:'].includes(url.protocol)){el.setAttribute('href',href);el.setAttribute('rel','noopener noreferrer');}}catch{}} copy(child,el);target.append(el); } }
  copy(parsed.body,result);return result;
 }
 function initTable() {
  if (typeof window.DataTable !== 'function') return error(new Error('Không tải được bảng dữ liệu.'));
  state.table = new window.DataTable('#task-table', {
   serverSide:true,processing:true,searching:false,ordering:false,autoWidth:false,pageLength:10,lengthMenu:[10,25,50,100],
   ajax: async (params, callback) => {
    const query=new URLSearchParams(new FormData($('#task-filters')));query.set('start',params.start);query.set('length',params.length);
    try { const data=await request('/api/tasks?'+query); stats(data);callback({draw:params.draw,recordsTotal:data.total,recordsFiltered:data.total,data:data.rows}); }
    catch(err){callback({draw:params.draw,recordsTotal:0,recordsFiltered:0,data:[]});error(err);}
   },
   columns:[
    {data:'category',render:(v,t)=>t==='display'?node('span',v||'Chưa phân loại'):v||''},
    {data:'document_number',render:(v,t)=>t==='display'?node('span',v||'—'):v},
    {data:null,render:(v,t)=>{if(t!=='display')return v.title;const wrap=node('div');wrap.append(node('strong',v.title),tags(v.labels));return wrap;}},
    {data:'owner_name',render:(v,t)=>t==='display'?node('span',v||'Chưa xác định'):v||''},
    {data:'due_at',render:(v,t)=>t==='display'?node('span',v||'—'):v||''},
    {data:null,render:(r,t)=>t==='display'?badge(r):r.status},
    {data:null,render:(r,t)=>{if(t!=='display')return '';const button=node('button','Xem','button-base button-neutral');button.type='button';button.addEventListener('click',()=>showDetail(r.id));return button;}}
   ],
   language:{emptyTable:'Chưa có công việc.',zeroRecords:'Không tìm thấy công việc.',info:'Hiển thị _START_ đến _END_ trong _TOTAL_ công việc',infoEmpty:'Không có công việc',lengthMenu:'Hiển thị _MENU_ dòng',processing:'Đang tải...',paginate:{first:'Đầu',last:'Cuối',next:'Sau',previous:'Trước'}}
  });
 }
 function reload() { state.table?.ajax.reload(null,true); }
 function selected(selector) { return [...$(selector).selectedOptions].map(x=>Number(x.value)); }
 function mark(selector, ids) { [...$(selector).options].forEach(o => { o.selected=ids.includes(Number(o.value)); }); }
 function editForm(detail) {
  const row=detail?.task;
  $('#task-form').reset();
  if(state.editor)state.editor.setData('');
  ['#task-start','#task-due'].forEach(selector => $(selector)._flatpickr?.clear());
  $('#task-id').value=row?.id||'';$('#task-version').value=row?.version||'';$('#task-editor-title').textContent=row?'Sửa công việc':'Thêm công việc';
  if(row) {
   if (![...$('#task-department').options].some(o=>Number(o.value)===Number(row.department_id))) $('#task-department').add(new Option(row.department || 'Phòng ban',row.department_id));
   if (row.category_id && ![...$('#task-category').options].some(o=>Number(o.value)===Number(row.category_id))) $('#task-category').add(new Option((row.category || 'Lĩnh vực') + ' (ngừng sử dụng)',row.category_id));
   $('#task-title').value=row.title;$('#task-description').value=row.description; if(state.editor){const safe=safeContent(row.description);state.editor.setData(safe.innerHTML);} $('#task-department').value=row.department_id;$('#task-category').value=row.category_id||'';$('#task-priority').value=row.priority;$('#task-owner').value=row.owner_id;
   ['#task-start','#task-due'].forEach((selector,index)=>{ const value=(index ? row.due_at : row.start_at) || ''; if ($(selector)._flatpickr) $(selector)._flatpickr.setDate(value.slice(0,16),false,'Y-m-d H:i'); else $(selector).value=value.slice(0,16); });
   mark('#task-collaborators',detail.members.filter(x=>x.member_role==='collaborator').map(x=>Number(x.user_id))); mark('#task-viewers',detail.members.filter(x=>x.member_role==='viewer').map(x=>Number(x.user_id)));
   mark('#task-assigned-labels',(detail.labels||[]).map(x=>Number(x.id)));
  }
  closeModals();openModal('#task-editor');
  if (window.jQuery?.fn.select2) window.jQuery('#task-collaborators, #task-viewers, #task-assigned-labels').trigger('change');
 }
 function detailLine(container,label,value,wide) { const p=node('p',undefined,wide?'wide':'');p.append(node('strong',label+': '),document.createTextNode(String(value||'—')));container.append(p); }
 function statusButton(parent,label,status,needsNote) {
  const button=node('button',label,'button-base button-neutral');button.type='button';
  button.addEventListener('click',async()=>{
   let note='';
   if(needsNote){const answer=await Swal.fire({title:label,input:'textarea',inputLabel:'Lý do',showCancelButton:true,confirmButtonText:'Xác nhận',cancelButtonText:'Hủy',inputValidator:value=>!value.trim()?'Vui lòng nhập lý do.':undefined});if(!answer.isConfirmed)return;note=answer.value;}
   else {const answer=await Swal.fire({title:label+'?',icon:'question',showCancelButton:true,confirmButtonText:'Xác nhận',cancelButtonText:'Hủy'});if(!answer.isConfirmed)return;}
   try {await request('/api/tasks/'+state.detail.task.id+'/status',{method:'POST',body:JSON.stringify({status,note})});await showDetail(state.detail.task.id);reload();}catch(err){error(err);}
  });parent.append(button);
 }
 async function showDetail(id) {
  try {
   const data=await request('/api/tasks/'+id);state.detail=data;const t=data.task;
   $('#task-detail-title').textContent=t.title;
   const info=$('#task-detail-info');info.className='task-detail-grid';info.replaceChildren();
   const creator=state.options.users.find(u=>Number(u.id)===Number(t.created_by));
   detailLine(info,'Người giao',creator?.full_name||creator?.username||'Không xác định');
   const content=node('div',undefined,'wide');content.append(node('strong','Nội dung: '),safeContent(t.description));info.append(content);const tagLine=node('div',undefined,'wide');tagLine.append(node('strong','Nhãn: '),tags(data.labels));info.append(tagLine);detailLine(info,'Phòng ban',t.department);detailLine(info,'Lĩnh vực',t.category);if(t.document_number)detailLine(info,'Số văn bản',t.document_number);detailLine(info,'Người chủ trì',t.owner_name);detailLine(info,'Bắt đầu',t.start_at);detailLine(info,'Hạn hoàn thành',t.due_at);detailLine(info,'Trạng thái',(labels[t.status]||t.status)+(t.overdue?' · Quá hạn':''));detailLine(info,'Tiến độ',t.progress+'%');
   const members=data.members.map(m=>{const u=state.options.users.find(x=>Number(x.id)===Number(m.user_id));return (u?.full_name||u?.username||'Không xác định')+' ('+(m.member_role==='viewer'?'theo dõi':'phối hợp')+')';});
   detailLine(info,'Người tham gia',members.join(', '),true);
   const actions=$('#task-status-actions');actions.replaceChildren();
   if(data.canManage){const edit=node('button','Sửa công việc','button-base button-neutral');edit.type='button';edit.onclick=()=>editForm(data);actions.append(edit);}
   if(['new','rework','paused'].includes(t.status)&&(data.canManage||data.canSubmit))statusButton(actions,'Bắt đầu hoặc tiếp tục','doing',false);
   if(['doing','rework'].includes(t.status)&&data.canSubmit)statusButton(actions,'Gửi chờ duyệt','review',false);
   if(t.status==='review'&&data.canManage){statusButton(actions,'Duyệt hoàn thành','done',false);statusButton(actions,'Yêu cầu làm lại','rework',true);}
   if(['new','doing','rework'].includes(t.status)&&data.canManage)statusButton(actions,'Tạm dừng','paused',true);
   if(!['done','cancelled'].includes(t.status)&&data.canManage)statusButton(actions,'Hủy công việc','cancelled',true);
   $('#task-update-form').hidden=['done','cancelled'].includes(t.status);$('#task-progress-wrap').hidden=!data.canUpdate;
   $('#task-file-form').hidden=!data.canUpdate||['done','cancelled'].includes(t.status);
   const updates=$('#task-updates');updates.replaceChildren();
   data.updates.forEach(x=>{const div=node('div',undefined,'task-update');div.append(node('strong',x.full_name||'Không xác định'),document.createTextNode(' · '+x.message+(x.progress===null?'':' ('+x.progress+'%)')),node('small',String(x.created_at||'')));updates.append(div);});
   const files=$('#task-files');files.replaceChildren();
   data.files.forEach(f=>{const div=node('div',undefined,'task-file-row'),a=node('a',f.filename);a.href='/api/tasks/'+t.id+'/attachments/'+f.id;a.download='';div.append(a,node('small',Math.ceil(f.size/1024)+' KB'));files.append(div);});
   const history=$('#task-history');history.replaceChildren();data.history.forEach(h=>{const div=node('div',undefined,'task-update');div.append(node('strong',h.full_name||'Không xác định'),document.createTextNode(' · '+h.detail),node('small',String(h.created_at||'')));history.append(div);});
   $('#task-update-form').reset();$('#task-file-form').reset();closeModals();openModal('#task-detail');
  } catch(err){error(err);}
 }
 async function loadPermissions() {
  const data=await request('/api/tasks/permissions'),list=$('#task-permission-list');list.replaceChildren();
  data.permissions.forEach(p=>{const row=node('div',undefined,'task-grant-row'),label=node('span',(p.full_name||'Không xác định')+' - '+(p.department||'Toàn bộ')),button=node('button','Thu hồi','button-base button-neutral');button.type='button';button.onclick=async()=>{const answer=await Swal.fire({title:'Thu hồi quyền?',showCancelButton:true,confirmButtonText:'Thu hồi',cancelButtonText:'Hủy'});if(!answer.isConfirmed)return;try{await request('/api/tasks/permissions',{method:'POST',body:JSON.stringify({userId:p.user_id,departmentId:p.department_id,enabled:false})});await loadPermissions();}catch(err){error(err);}};row.append(label,button);list.append(row);});
 }
 async function loadCategories() {
  const data=await request('/api/tasks/categories'),list=$('#task-category-list');list.replaceChildren();
  data.categories.forEach(c=>{
   const row=node('div',undefined,'task-grant-row'),label=node('span',c.title+(c.active?'':' (ngừng sử dụng)')),actions=node('div',undefined,'task-action-row');
   const edit=node('button','Sửa','button-base button-neutral');edit.type='button';
   edit.onclick=async()=>{const result=await Swal.fire({title:'Sửa lĩnh vực',input:'text',inputValue:c.title,showCancelButton:true,confirmButtonText:'Lưu',cancelButtonText:'Hủy',inputValidator:v=>!v.trim()?'Vui lòng nhập tên.':undefined});if(!result.isConfirmed)return;try{await request('/api/tasks/categories/'+c.id,{method:'PUT',body:JSON.stringify({title:result.value,active:Boolean(c.active)})});await options();await loadCategories();reload();}catch(err){error(err);}};
   const toggle=node('button',c.active?'Ngừng sử dụng':'Kích hoạt','button-base button-neutral');toggle.type='button';
   toggle.onclick=async()=>{try{await request('/api/tasks/categories/'+c.id,{method:'PUT',body:JSON.stringify({title:c.title,active:!c.active})});await options();await loadCategories();reload();}catch(err){error(err);}};
   actions.append(edit,toggle);row.append(label,actions);list.append(row);
  });
 }
 $('#task-add').onclick=()=>editForm(null);
 document.querySelectorAll('[data-task-close]').forEach(button=>button.onclick=closeModals);
 $('#task-filters').onsubmit=e=>{e.preventDefault();reload();};$('#task-filter-reset').onclick=()=>{$('#task-filters').reset();document.querySelectorAll('#task-filters input[name=from], #task-filters input[name=to]').forEach(input=>input._flatpickr?.clear());reload();};
 document.querySelectorAll('[data-export]').forEach(button=>button.onclick=()=>{const query=new URLSearchParams(new FormData($('#task-filters')));window.location.href='/api/tasks/export/'+button.dataset.export+'?'+query;});
 $('#task-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type=submit]'),id=$('#task-id').value,file=$('#task-new-file').files[0];if(file&&file.size>5*1024*1024)return error(new Error('Tệp không được vượt quá 5 MB.'));const members=[...selected('#task-collaborators').map(userId=>({userId,role:'collaborator'})),...selected('#task-viewers').map(userId=>({userId,role:'viewer'}))];const body={title:$('#task-title').value,description:state.editor?state.editor.getData():$('#task-description').value,departmentId:$('#task-department').value,categoryId:$('#task-category').value,priority:$('#task-priority').value,ownerId:$('#task-owner').value,startAt:$('#task-start').value,dueAt:$('#task-due').value,version:$('#task-version').value,members,labelIds:selected('#task-assigned-labels')};button.disabled=true;try{if(file){const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Không thể đọc tệp.'));reader.readAsDataURL(file);});body.attachment={name:file.name,data};}await request('/api/tasks'+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify(body)});closeModals();reload();}catch(err){error(err);}finally{button.disabled=false;}};
 $('#task-update-form').onsubmit=async e=>{e.preventDefault();try{await request('/api/tasks/'+state.detail.task.id+'/updates',{method:'POST',body:JSON.stringify({message:$('#task-update-message').value,progress:$('#task-progress-wrap').hidden?'':$('#task-progress').value})});await showDetail(state.detail.task.id);reload();}catch(err){error(err);}};
 $('#task-file-form').onsubmit=async e=>{e.preventDefault();const file=$('#task-file').files[0];if(!file)return;if(file.size>5*1024*1024)return error(new Error('Tệp không được vượt quá 5 MB.'));const reader=new FileReader();reader.onerror=()=>error(new Error('Không thể đọc tệp.'));reader.onload=async()=>{try{await request('/api/tasks/'+state.detail.task.id+'/attachments',{method:'POST',body:JSON.stringify({name:file.name,data:reader.result})});await showDetail(state.detail.task.id);}catch(err){error(err);}};reader.readAsDataURL(file);};
 $('#task-permissions').onclick=async()=>{try{await loadPermissions();openModal('#task-permission-modal');}catch(err){error(err);}};
 $('#task-permission-form').onsubmit=async e=>{e.preventDefault();try{await request('/api/tasks/permissions',{method:'POST',body:JSON.stringify({userId:$('#task-grant-user').value,departmentId:$('#task-grant-department').value,enabled:true})});await loadPermissions();}catch(err){error(err);}};
 $('#task-categories').onclick=async()=>{try{await loadCategories();openModal('#task-category-modal');}catch(err){error(err);}};
 function resetLabelForm() { $('#task-label-form').reset(); $('#task-label-id').value=''; $('#task-label-custom-color').disabled=false; $('#task-label-color').disabled=true; $('#task-label-cancel').hidden=true; }
 async function loadLabels() {
  const data=await request('/api/tasks/labels'),list=$('#task-label-list');list.replaceChildren();
  if(!data.labels.length){list.append(node('p','Chưa có nhãn nào.'));return;}
  data.labels.forEach(item=>{
   const row=node('div',undefined,'task-grant-row'),name=node('span',undefined,'task-label-name'),swatch=node('span',undefined,'task-label-swatch'),actions=node('div',undefined,'task-label-actions');
   swatch.style.backgroundColor=item.color;name.append(swatch,document.createTextNode(item.title));
   const edit=node('button','Sửa','button-base button-neutral'),remove=node('button','Xóa','button-base button-neutral');edit.type=remove.type='button';
   edit.onclick=()=>{$('#task-label-id').value=item.id;$('#task-label-title').value=item.title;$('#task-label-custom-color').checked=true;$('#task-label-custom-color').disabled=true;$('#task-label-color').disabled=false;$('#task-label-color').value=item.color;$('#task-label-cancel').hidden=false;$('#task-label-title').focus();};
   remove.onclick=async()=>{const result=await Swal.fire({title:'Xóa nhãn?',text:'Nhãn “'+item.title+'” cũng sẽ được bỏ khỏi các công việc.',icon:'warning',showCancelButton:true,confirmButtonText:'Xóa',cancelButtonText:'Hủy'});if(!result.isConfirmed)return;try{await request('/api/tasks/labels/'+item.id,{method:'DELETE'});resetLabelForm();await loadLabels();await options();reload();}catch(err){error(err);}};
   actions.append(edit,remove);row.append(name,actions);list.append(row);
  });
 }
 $('#task-labels').onclick=async()=>{try{resetLabelForm();await loadLabels();openModal('#task-label-modal');}catch(err){error(err);}};
 $('#task-label-custom-color').onchange=e=>{$('#task-label-color').disabled=!e.target.checked;};
 $('#task-label-cancel').onclick=resetLabelForm;
 $('#task-label-form').onsubmit=async e=>{e.preventDefault();const id=$('#task-label-id').value;try{await request('/api/tasks/labels'+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify({title:$('#task-label-title').value,color:$('#task-label-custom-color').checked?$('#task-label-color').value:''})});resetLabelForm();await loadLabels();await options();reload();}catch(err){error(err);}};
 $('#task-category-form').onsubmit=async e=>{e.preventDefault();try{await request('/api/tasks/categories',{method:'POST',body:JSON.stringify({title:$('#task-category-title').value})});$('#task-category-form').reset();await options();await loadCategories();}catch(err){error(err);}};
 if (window.jQuery?.fn.select2) { window.jQuery('#task-collaborators, #task-viewers').select2({dropdownParent:window.jQuery('#task-editor'),width:'100%',placeholder:'Tìm và chọn nhân viên',closeOnSelect:false,language:{noResults:()=> 'Không tìm thấy nhân viên',searching:()=> 'Đang tìm...'}});window.jQuery('#task-assigned-labels').select2({dropdownParent:window.jQuery('#task-editor'),width:'100%',placeholder:'Chọn nhãn',closeOnSelect:false,language:{noResults:()=> 'Không tìm thấy nhãn'}}); }
 if (window.ClassicEditor) window.ClassicEditor.create($('#task-description'),{toolbar:['heading','|','bold','italic','link','bulletedList','numberedList','blockQuote','|','undo','redo']}).then(editor=>{state.editor=editor;}).catch(()=>{$('#task-editor-error').hidden=false;});else $('#task-editor-error').hidden=false;
 if (window.flatpickr) {
  const locale=window.flatpickr.l10ns.vn || 'default';
  window.flatpickr('#task-start, #task-due',{enableTime:true,time_24hr:true,minuteIncrement:1,dateFormat:'Y-m-d H:i',altInput:true,altFormat:'d/m/Y H:i',allowInput:true,locale});
  window.flatpickr('#task-filters input[name=from], #task-filters input[name=to]',{dateFormat:'Y-m-d',altInput:true,altFormat:'d/m/Y',allowInput:true,locale});
 }
 options().then(initTable).catch(error);
})();
