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
  const select = $(selector), old = select.multiple ? [...select.selectedOptions].map(option=>option.value) : select.value;
  select.replaceChildren();
  if (empty !== null) select.add(new Option(empty, ''));
  items.forEach(row => select.add(new Option(label(row), row.id)));
  if(select.multiple)[...select.options].forEach(option=>{option.selected=old.includes(option.value);});else select.value = old;
 }
 async function options() {
  state.options = await request('/api/tasks/options');
  const { users, departments, taskLabels, isAdmin, grants } = state.options;
  const name = u => u.full_name || u.username || 'Tài khoản';
  fill('#task-filter-owner', users, 'Tất cả', name); fill('#task-filter-department', departments, 'Tất cả'); fill('#task-filter-label', taskLabels, 'Tất cả');
  fill('#task-owner', users, null, name); fill('#task-collaborators', users, null, name); fill('#task-viewers', users, null, name);
  fill('#task-assigned-labels', taskLabels, null);
  if (window.jQuery?.fn.select2) window.jQuery('#task-owner, #task-collaborators, #task-viewers').trigger('change');
  fill('#task-grant-user', users, '-- Chọn --', name);
  const allowed = isAdmin || grants.includes(0) ? departments : departments.filter(d => grants.includes(Number(d.id)));
  fill('#task-department', allowed, '-- Chọn --');
  const grant = $('#task-grant-department'); grant.replaceChildren(new Option('Toàn bộ', '0')); departments.forEach(d => grant.add(new Option(d.title,d.id)));
  $('#task-add').hidden = !isAdmin && grants.length === 0;
  $('#task-labels').hidden = !isAdmin;
  $('#task-label-picker-admin').hidden = !isAdmin;
 }
 function chart(selector, rows) {
  const target = $(selector); target.replaceChildren(); const max = Math.max(1, ...rows.map(row => Number(row.total)));
  if (!rows.length) { target.textContent = 'Chưa có dữ liệu.'; return; }
  rows.forEach(row => {
   const line = node('div',undefined,'task-chart-row'), label = node('span',row.name || 'Chưa xác định'), track = node('span',undefined,'task-chart-bar'), bar = node('i'), value = node('strong',String(row.total));
   bar.style.width = (Number(row.total) * 100 / max) + '%'; if (/^#[0-9a-f]{6}$/i.test(row.color || '')) bar.style.backgroundColor = row.color; track.append(bar); line.append(label,track,value); target.append(line);
  });
 }
 function stats(data) {
  $('#task-total').textContent = data.total; $('#task-done').textContent = data.status.find(x => x.status === 'done')?.total || 0; $('#task-doing').textContent = data.status.find(x => x.status === 'doing')?.total || 0; $('#task-overdue').textContent = data.overdue;
  const colors = { new:'#8192aa', doing:'#397be5', review:'#d9911b', done:'#199568', rework:'#d56b3b', paused:'#d9911b', cancelled:'#9aa5b4' };
  chart('#task-chart-status', data.status.map(x => ({ name: labels[x.status] || x.status, total: x.total, color: colors[x.status] }))); chart('#task-chart-owner',data.owners); chart('#task-chart-label',data.taskLabels || []);
 }
 function badge(row) { const wrap=node('div'), b=node('span',labels[row.status] || row.status,'task-badge'); wrap.append(b); if (row.overdue) wrap.append(' ',node('span','Quá hạn','task-badge overdue')); return wrap; }
 function tags(items) { const wrap=node('div',undefined,'task-tag-list');(items||[]).forEach(item=>{const tag=node('span',undefined,'task-tag'),dot=node('span',undefined,'task-label-swatch');if(/^#[0-9a-f]{6}$/i.test(item.color))dot.style.backgroundColor=item.color;tag.append(dot,document.createTextNode(item.title));wrap.append(tag);});return wrap; }
 const safeContent = value => window.renderTaskContent(value);
 function initTable() {
  if (typeof window.DataTable !== 'function') return error(new Error('Không tải được bảng dữ liệu.'));
  state.table = new window.DataTable('#task-table', {
   serverSide:true,processing:true,searching:true,searchDelay:300,ordering:false,autoWidth:false,pageLength:20,lengthMenu:[10,20,50,100],pagingType:'full_numbers',layout:{topStart:'pageLength',topEnd:null},
   ajax: async (params, callback) => {
    const query=new URLSearchParams(new FormData($('#task-filters')));query.set('start',params.start);query.set('length',params.length);query.set('tableSearch',params.search?.value || '');
    try { const data=await request('/api/tasks?'+query); stats(data);callback({draw:params.draw,recordsTotal:data.total,recordsFiltered:data.total,data:data.rows}); }
    catch(err){callback({draw:params.draw,recordsTotal:0,recordsFiltered:0,data:[]});error(err);}
   },
   columns:[
    {data:null,render:(v,t)=>{if(t!=='display')return v.title;const link=node('a',v.title,'task-title-link');link.href=window.taskDetailUrl(v.id,v.title);return link;}},
    {data:'labels',render:(v,t)=>t==='display'?(v?.length?tags(v):node('span','—','task-label-empty')):(v||[]).map(label=>label.title).join(', ')},
    {data:'owner_name',render:(v,t)=>t==='display'?node('span',v||'Chưa xác định'):v||''},
    {data:'due_at',render:(v,t)=>t==='display'?node('span',v||'—'):v||''},
    {data:'progress',render:(v,t)=>{if(t!=='display')return v;const value=Math.max(0,Math.min(100,Number(v)||0)),wrap=node('div',undefined,'task-progress-cell'),bar=node('progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label','Tiến độ');wrap.append(bar,node('span',value+'%'));return wrap;}},
    {data:null,render:(r,t)=>t==='display'?badge(r):r.status},
    {data:null,render:(r,t)=>{if(t!=='display')return '';const actions=node('div',undefined,'task-row-actions');const {isAdmin,grants,currentUserId}=state.options;const mayEdit=isAdmin||grants.includes(0)||grants.includes(Number(r.department_id))||Number(currentUserId)===Number(r.created_by);if(mayEdit){const edit=node('button','Sửa','button-base button-blue');edit.type='button';edit.onclick=async()=>{try{await editorReady;const detail=await request('/api/tasks/'+r.id);if(!detail.canManage)throw new Error('Bạn không có quyền sửa công việc.');editForm(detail);}catch(err){error(err);}};actions.append(edit);if(!['done','cancelled'].includes(r.status)){const close=node('button','Close','button-base button-red');close.type='button';close.onclick=async()=>{const answer=await Swal.fire({title:'Hủy công việc?',input:'textarea',inputLabel:'Lý do hủy',showCancelButton:true,confirmButtonText:'Hủy công việc',cancelButtonText:'Quay lại',inputValidator:value=>!value.trim()?'Vui lòng nhập lý do hủy.':undefined});if(!answer.isConfirmed)return;close.disabled=true;try{await request('/api/tasks/'+r.id+'/status',{method:'POST',body:JSON.stringify({status:'cancelled',note:answer.value.trim()})});state.table?.ajax.reload(null,false);}catch(err){error(err);}finally{close.disabled=false;}};actions.append(close);}}return actions;}}
   ],
   language:{emptyTable:'Chưa có công việc.',zeroRecords:'Không tìm thấy công việc.',info:'Hiển thị _START_ đến _END_ trong _TOTAL_ công việc',infoEmpty:'Không có công việc',lengthMenu:'Hiển thị _MENU_ dòng',search:'Tìm kiếm:',searchPlaceholder:'Tìm trong bảng...',processing:'Đang tải...',paginate:{first:'«',last:'»',next:'›',previous:'‹'},aria:{paginate:{first:'Trang đầu',last:'Trang cuối',next:'Trang sau',previous:'Trang trước'}}}
  });
 }
 function reload() { state.table?.ajax.reload(null,true); }
 function selected(selector) { return [...$(selector).selectedOptions].map(x=>Number(x.value)); }
 function mark(selector, ids) { [...$(selector).options].forEach(o => { o.selected=ids.includes(Number(o.value)); }); }
 function closeLabelPicker() { $('#task-label-popup').hidden=true;$('#task-label-trigger').setAttribute('aria-expanded','false'); }
 function renderLabelPicker() {
  const chosen=new Set(selected('#task-assigned-labels')),query=$('#task-label-search').value.trim().toLocaleLowerCase('vi');
  const all=state.options?.taskLabels||[],visible=all.filter(label=>label.title.toLocaleLowerCase('vi').includes(query)),list=$('#task-label-options'),selection=$('#task-label-selection');
  list.replaceChildren();selection.replaceChildren();
  const selectedLabels=all.filter(label=>chosen.has(Number(label.id)));
  if(selectedLabels.length)selection.append(tags(selectedLabels));else selection.textContent='Chọn nhãn';
  for(const [heading,items] of [['Đã chọn',visible.filter(label=>chosen.has(Number(label.id)))],['Nhãn khác',visible.filter(label=>!chosen.has(Number(label.id)))]] ) {
   if(!items.length)continue;list.append(node('div',heading,'task-label-popup-group'));
   items.forEach(label=>{const active=chosen.has(Number(label.id)),button=node('button',undefined,'task-label-popup-option'+(active?' is-selected':'')),check=node('span',active?'✓':'','task-label-popup-check'),dot=node('span',undefined,'task-label-popup-dot');button.type='button';button.setAttribute('aria-pressed',String(active));if(/^#[0-9a-f]{6}$/i.test(label.color))dot.style.backgroundColor=label.color;button.append(check,dot,node('span',label.title));button.onclick=()=>{const option=[...$('#task-assigned-labels').options].find(item=>Number(item.value)===Number(label.id));if(option){option.selected=!option.selected;renderLabelPicker();}};list.append(button);});
  }
  if(!visible.length)list.append(node('div',query?'Không tìm thấy nhãn.':'Chưa có nhãn.','task-label-popup-empty'));
  $('#task-label-clear').disabled=!chosen.size;
 }
 $('#task-label-trigger').onclick=()=>{const popup=$('#task-label-popup');if(!popup.hidden){closeLabelPicker();return;}$('#task-label-search').value='';renderLabelPicker();popup.hidden=false;$('#task-label-trigger').setAttribute('aria-expanded','true');$('#task-label-search').focus();};
 $('#task-label-search').oninput=renderLabelPicker;
 $('#task-label-clear').onclick=()=>{mark('#task-assigned-labels',[]);renderLabelPicker();};
 document.addEventListener('pointerdown',event=>{if(!$('#task-editor-label-field').contains(event.target))closeLabelPicker();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('#task-label-popup').hidden){event.stopPropagation();closeLabelPicker();$('#task-label-trigger').focus();}});
 window.addEventListener('focus',()=>{if(state.options&&!$('#task-editor').classList.contains('hidden'))options().then(renderLabelPicker).catch(error);});
 function editForm(detail) {
  const row=detail?.task;
  $('#task-form').reset();
  if(state.editor)state.editor.setData('');
  ['#task-start','#task-due'].forEach(selector => $(selector)._flatpickr?.clear());
  $('#task-id').value=row?.id||'';$('#task-version').value=row?.version||'';$('#task-editor-title').textContent=row?'Sửa công việc':'Thêm công việc';
  if(row) {
   if (![...$('#task-department').options].some(o=>Number(o.value)===Number(row.department_id))) $('#task-department').add(new Option(row.department || 'Phòng ban',row.department_id));
   $('#task-title').value=row.title;$('#task-description').value=row.description; if(state.editor){const safe=safeContent(row.description);state.editor.setData(safe.innerHTML);} $('#task-department').value=row.department_id;$('#task-priority').value=row.priority;
   (detail.assignees||[]).forEach(person=>{if(![...$('#task-owner').options].some(option=>Number(option.value)===Number(person.id)))$('#task-owner').add(new Option((person.full_name||person.username||'Tài khoản')+' (ngừng hoạt động)',person.id));});
   mark('#task-owner',(detail.assignees||[]).map(person=>Number(person.id)));
   detail.members.forEach(person=>{const selector=person.member_role==='viewer'?'#task-viewers':'#task-collaborators',select=$(selector);if(![...select.options].some(option=>Number(option.value)===Number(person.user_id)))select.add(new Option((person.full_name||person.username||'Tài khoản')+' (ngừng hoạt động)',person.user_id));});
   ['#task-start','#task-due'].forEach((selector,index)=>{ const value=(index ? row.due_at : row.start_at) || ''; if ($(selector)._flatpickr) $(selector)._flatpickr.setDate(value.slice(0,16),false,'Y-m-d H:i'); else $(selector).value=value.slice(0,16); });
   mark('#task-collaborators',detail.members.filter(x=>x.member_role==='collaborator').map(x=>Number(x.user_id))); mark('#task-viewers',detail.members.filter(x=>x.member_role==='viewer').map(x=>Number(x.user_id)));
   mark('#task-assigned-labels',(detail.labels||[]).map(x=>Number(x.id)));
  }
  closeLabelPicker();renderLabelPicker();
  closeModals();openModal('#task-editor');
  if (window.jQuery?.fn.select2) window.jQuery('#task-owner, #task-collaborators, #task-viewers').trigger('change');
 }
 async function loadPermissions() {
  const data=await request('/api/tasks/permissions'),list=$('#task-permission-list');list.replaceChildren();
  data.permissions.forEach(p=>{const row=node('div',undefined,'task-grant-row'),label=node('span',(p.full_name||'Không xác định')+' - '+(p.department||'Toàn bộ')),button=node('button','Thu hồi','button-base button-neutral');button.type='button';button.onclick=async()=>{const answer=await Swal.fire({title:'Thu hồi quyền?',showCancelButton:true,confirmButtonText:'Thu hồi',cancelButtonText:'Hủy'});if(!answer.isConfirmed)return;try{await request('/api/tasks/permissions',{method:'POST',body:JSON.stringify({userId:p.user_id,departmentId:p.department_id,enabled:false})});await loadPermissions();}catch(err){error(err);}};row.append(label,button);list.append(row);});
 }
 $('#task-add').onclick=()=>editForm(null);
 document.querySelectorAll('[data-task-close]').forEach(button=>button.onclick=closeModals);
 $('#task-filter-toggle').onclick=e=>{const panel=$('#task-filter-advanced');panel.hidden=!panel.hidden;e.currentTarget.setAttribute('aria-expanded',String(!panel.hidden));};
 $('#task-filters').onsubmit=e=>{e.preventDefault();reload();};$('#task-filter-reset').onclick=()=>{$('#task-filters').reset();document.querySelectorAll('#task-filters input[name=from], #task-filters input[name=to]').forEach(input=>input._flatpickr?.clear());state.table?.search('');reload();};
 document.querySelectorAll('[data-export]').forEach(button=>button.onclick=()=>{const query=new URLSearchParams(new FormData($('#task-filters')));query.set('tableSearch',state.table?.search() || '');window.location.href='/api/tasks/export/'+button.dataset.export+'?'+query;});
 $('#task-form').onsubmit=async e=>{e.preventDefault();if(state.editor?.plugins.get('PendingActions').hasAny)return error(new Error('Vui lòng đợi ảnh tải xong.'));const form=e.currentTarget,button=form.querySelector('[type=submit]'),id=$('#task-id').value,file=$('#task-new-file').files[0],assigneeIds=selected('#task-owner');if(!assigneeIds.length)return error(new Error('Vui lòng chọn ít nhất một Assignee.'));if(file&&file.size>5*1024*1024)return error(new Error('Tệp không được vượt quá 5 MB.'));const members=[...selected('#task-collaborators').map(userId=>({userId,role:'collaborator'})),...selected('#task-viewers').map(userId=>({userId,role:'viewer'}))];const body={title:$('#task-title').value,description:state.editor?state.editor.getData():$('#task-description').value,departmentId:$('#task-department').value,priority:$('#task-priority').value,assigneeIds,startAt:$('#task-start').value,dueAt:$('#task-due').value,version:$('#task-version').value,members,labelIds:selected('#task-assigned-labels')};button.disabled=true;try{if(file){const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Không thể đọc tệp.'));reader.readAsDataURL(file);});body.attachment={name:file.name,data};}await request('/api/tasks'+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify(body)});closeModals();reload();}catch(err){error(err);}finally{button.disabled=false;}};
 $('#task-permission-form').onsubmit=async e=>{e.preventDefault();try{await request('/api/tasks/permissions',{method:'POST',body:JSON.stringify({userId:$('#task-grant-user').value,departmentId:$('#task-grant-department').value,enabled:true})});await loadPermissions();}catch(err){error(err);}};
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
 if (window.jQuery?.fn.select2) { window.jQuery('#task-owner, #task-collaborators, #task-viewers').select2({dropdownParent:window.jQuery('#task-editor'),width:'100%',placeholder:'Tìm và chọn nhân viên',closeOnSelect:false,language:{noResults:()=> 'Không tìm thấy nhân viên',searching:()=> 'Đang tìm...'}}); }
 let editorReady=Promise.resolve();
 if (window.ClassicEditor) editorReady=window.ClassicEditor.create($('#task-description'),{toolbar:['heading','|','bold','italic','link','bulletedList','numberedList','blockQuote','uploadImage','|','undo','redo'],extraPlugins:[window.taskImageUploadPlugin(()=>$('#task-id').value),window.taskImageSizePlugin]}).then(editor=>{state.editor=editor;window.bindTaskImageSize(editor,$('#task-image-size'));}).catch(()=>{$('#task-editor-error').hidden=false;});else $('#task-editor-error').hidden=false;
 if (window.flatpickr) {
  const locale=window.flatpickr.l10ns.vn || 'default';
  window.flatpickr('#task-start, #task-due',{enableTime:true,time_24hr:true,minuteIncrement:1,dateFormat:'Y-m-d H:i',altInput:true,altFormat:'d/m/Y H:i',allowInput:true,locale});
  window.flatpickr('#task-filters input[name=from], #task-filters input[name=to]',{dateFormat:'Y-m-d',altInput:true,altFormat:'d/m/Y',allowInput:true,locale});
 }
 options().then(async()=>{initTable();const params=new URLSearchParams(location.search),editId=params.get('edit');if(editId && /^\d+$/.test(editId)){await editorReady;const detail=await request('/api/tasks/'+editId);if(detail.canManage)editForm(detail);else throw new Error('Bạn không có quyền sửa công việc.');}else if(params.get('labels')==='1'&&state.options.isAdmin){await loadLabels();resetLabelForm();openModal('#task-label-modal');if(params.get('new')==='1')$('#task-label-title').focus();}}).catch(error);
})();
