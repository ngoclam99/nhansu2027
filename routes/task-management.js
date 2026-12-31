'use strict';

const ExcelJS = require('exceljs');
const JSZip = require('jszip');
const path = require('node:path');

const statuses = ['new','doing','review','done','rework','paused','cancelled'];
const priorities = ['low','normal','high','urgent'];
const labels = { new: 'Chưa thực hiện', doing: 'Đang thực hiện', review: 'Chờ duyệt', done: 'Hoàn thành', rework: 'Yêu cầu làm lại', paused: 'Tạm dừng', cancelled: 'Đã hủy' };
const bad = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode });
function date(value) {
    if (!value) return null;
    const text = String(value);
    if (!/^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?$/.test(text)) throw bad('Ngày không hợp lệ.');
    const full = text.slice(0,10) + 'T' + (text.length > 10 ? text.slice(11,16) : '00:00') + ':00Z';
    const parsed = new Date(full);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0,16) !== full.slice(0,16)) throw bad('Ngày không hợp lệ.');
    return text.slice(0,10) + ' ' + (text.length > 10 ? text.slice(11,16) : '00:00') + ':00';
}
function integer(value) { const n = Number(value); return Number.isSafeInteger(n) && n > 0 ? n : 0; }
function taskFields(body) {
    const version=integer(body.version), changes=body.changes;
    if (!version || !changes || typeof changes!=='object' || Array.isArray(changes)) throw bad('Dữ liệu cập nhật không hợp lệ.');
    const fields=Object.keys(changes), allowed=['title','description','ownerId','assigneeIds','labelIds','startAt','dueAt','progress','attachment'];
    if (!fields.length || fields.some(key=>!allowed.includes(key))) throw bad('Trường cập nhật không hợp lệ.');
    const result={};
    if ('title' in changes) {result.title=String(changes.title||'').trim();if(!result.title||result.title.length>255)throw bad('Tên công việc không hợp lệ.');}
    if ('description' in changes) {result.description=String(changes.description||'').trim();if(result.description.length>20000)throw bad('Nội dung quá dài.');}
    if ('ownerId' in changes) {result.ownerId=integer(changes.ownerId);if(!result.ownerId)throw bad('Người chủ trì không hợp lệ.');}
    if ('assigneeIds' in changes) {if(!Array.isArray(changes.assigneeIds)||!changes.assigneeIds.length||changes.assigneeIds.length>100)throw bad('Vui lòng chọn ít nhất một Assignee.');result.assigneeIds=changes.assigneeIds.map(integer);if(result.assigneeIds.some(id=>!id)||new Set(result.assigneeIds).size!==result.assigneeIds.length||'ownerId' in changes)throw bad('Danh sách Assignee không hợp lệ.');}
    if ('labelIds' in changes) {if(!Array.isArray(changes.labelIds)||changes.labelIds.length>100)throw bad('Danh sách nhãn không hợp lệ.');result.labelIds=changes.labelIds.map(integer);if(result.labelIds.some(id=>!id)||new Set(result.labelIds).size!==result.labelIds.length)throw bad('Danh sách nhãn không hợp lệ.');}
    if ('progress' in changes) {if(typeof changes.progress!=='number'||!Number.isInteger(changes.progress)||changes.progress<0||changes.progress>100)throw bad('Tiến độ không hợp lệ.');result.progress=changes.progress;}
    if ('attachment' in changes) result.attachment=decodeFile(changes.attachment);
    for(const field of ['startAt','dueAt'])if(field in changes)result[field]=date(changes[field]);
    return {version,changes:result};
}
function filters(url) {
    const s = url.searchParams;
    const status = String(s.get('status') || ''), priority = String(s.get('priority') || '');
    if (status && ![...statuses,'overdue'].includes(status)) throw bad('Trạng thái không hợp lệ.');
    if (priority && !priorities.includes(priority)) throw bad('Mức ưu tiên không hợp lệ.');
    const from = s.get('from') || '', to = s.get('to') || '';
    if (from && (from.length !== 10 || !date(from))) throw bad('Ngày không hợp lệ.');
    if (to && (to.length !== 10 || !date(to))) throw bad('Ngày không hợp lệ.');
    if (from && to && from > to) throw bad('Khoảng ngày không hợp lệ.');
    return { keyword: String(s.get('keyword') || '').trim().slice(0,200), tableSearch: String(s.get('tableSearch') || '').trim().slice(0,200), status, priority, ownerId: integer(s.get('owner')), categoryId: integer(s.get('category')), departmentId: integer(s.get('department')), labelId: integer(s.get('label')), from, to };
}
function normalize(body) {
    const task = {
        title: String(body.title || '').trim(), description: String(body.description || '').trim(),
        documentNumber: body.documentNumber == null ? null : String(body.documentNumber).trim(), priority: String(body.priority || 'normal'),
        departmentId: integer(body.departmentId), categoryId: 'categoryId' in body ? integer(body.categoryId) || null : undefined,
        ownerId: integer(body.ownerId), startAt: date(body.startAt), dueAt: date(body.dueAt),
        version: integer(body.version), members: [], labelIds: [], assigneeIds: null, attachment: body.attachment ? decodeFile(body.attachment) : null
    };
    if ('assigneeIds' in body) {if(!Array.isArray(body.assigneeIds)||!body.assigneeIds.length||body.assigneeIds.length>100)throw bad('Vui lòng chọn ít nhất một Assignee.');task.assigneeIds=body.assigneeIds.map(integer);if(task.assigneeIds.some(id=>!id)||new Set(task.assigneeIds).size!==task.assigneeIds.length)throw bad('Danh sách Assignee không hợp lệ.');task.ownerId=task.assigneeIds[0];}
    if (!task.title || task.title.length > 255 || task.description.length > 20000 || (task.documentNumber && task.documentNumber.length > 100) || !priorities.includes(task.priority) || !task.departmentId || !task.ownerId) throw bad('Vui lòng nhập đầy đủ thông tin hợp lệ.');
    if (!Array.isArray(body.labelIds) || body.labelIds.length > 100) throw bad('Danh sách nhãn không hợp lệ.');
    task.labelIds = body.labelIds.map(integer);
    if (task.labelIds.some(id => !id) || new Set(task.labelIds).size !== task.labelIds.length) throw bad('Danh sách nhãn không hợp lệ.');
    if (task.startAt && task.dueAt && task.startAt > task.dueAt) throw bad('Thời hạn phải sau thời gian bắt đầu.');
    if (!Array.isArray(body.members) || body.members.length > 100) throw bad('Danh sách người tham gia không hợp lệ.');
    if (body.members.some(m => !m || typeof m !== 'object')) throw bad('Người tham gia không hợp lệ.');
    task.members = body.members.map(m => ({ userId: integer(m.userId), role: m.role }));
    if (task.members.some(m => !m.userId || !['viewer','collaborator'].includes(m.role)) || new Set(task.members.map(m => m.userId)).size !== task.members.length) throw bad('Người tham gia không hợp lệ.');
    return task;
}
function decodeFile(body) {
    const name = path.basename(String(body.name || '').replace(/\\/g,'/')).replace(/[\x00-\x1f\x7f]/g,'').slice(0,180);
    const ext = path.extname(name).toLowerCase();
    const match = /^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(body.data || ''));
    if (!name || !match || !['.pdf','.png','.jpg','.jpeg','.docx','.xlsx'].includes(ext)) throw bad('Tệp phải là PDF, PNG, JPEG, DOCX hoặc XLSX.');
    const bytes = Buffer.from(match[2],'base64');
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw bad('Tệp không hợp lệ hoặc lớn hơn 5 MB.');
    const valid = ext === '.pdf' ? bytes.subarray(0,5).toString() === '%PDF-' :
        ext === '.png' ? bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) :
        ['.jpg','.jpeg'].includes(ext) ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 :
        bytes[0] === 80 && bytes[1] === 75 && bytes[2] === 3 && bytes[3] === 4;
    if (!valid) throw bad('Nội dung tệp không khớp định dạng.');
    return { name, bytes, mime: 'application/octet-stream' };
}
function decodeImage(body) {
    const match=/^data:image\/(png|jpeg|gif|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(body.data||''));
    if(!match)throw bad('Ảnh phải là PNG, JPEG, GIF hoặc WebP.');
    const bytes=Buffer.from(match[2],'base64'), type=match[1];
    if(!bytes.length||bytes.length>5*1024*1024)throw bad('Ảnh không hợp lệ hoặc lớn hơn 5 MB.');
    const valid=type==='png'?bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')):type==='jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:type==='gif'?['GIF87a','GIF89a'].includes(bytes.subarray(0,6).toString('ascii')):bytes.length>=12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
    if(!valid)throw bad('Nội dung ảnh không khớp định dạng.');
    return {bytes,mime:'image/'+type};
}
function xml(value) { return String(value ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[<>&"']/g,c=>({ '<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;' })[c]); }
async function word(rows) {
    const zip = new JSZip();
    zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    const para = text => '<w:p><w:r><w:t xml:space="preserve">' + xml(text) + '</w:t></w:r></w:p>';
    const cells = values => '<w:tr>' + values.map(v => '<w:tc><w:tcPr><w:tcW w:w="2400" w:type="dxa"/></w:tcPr>' + para(v) + '</w:tc>').join('') + '</w:tr>';
    const table = '<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/><w:insideH w:val="single" w:sz="4"/><w:insideV w:val="single" w:sz="4"/></w:tblBorders></w:tblPr>' + cells(['Công việc','Nhãn','Assignee','Hạn','Trạng thái']) + rows.map(r=>cells([r.title,(r.labels||[]).map(label=>label.title).join(', '),r.owner_name||'',r.due_at||'',labels[r.status]])).join('') + '</w:tbl>';
    zip.file('word/document.xml','<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+para('Danh sách công việc')+table+'<w:sectPr/></w:body></w:document>');
    return zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'});
}
async function handleTaskManagement({ model, notifications, notificationModel, readSession, queryUser, sendJson, readBody, req, res, url }) {
    try {
        const session = readSession(req);
        if (!session) return sendJson(res,401,{ok:false,message:'Vui lòng đăng nhập.'});
        const current = await queryUser(session.username);
        if (!current || Number(current.id) !== Number(session.id)) return sendJson(res,401,{ok:false,message:'Phiên đăng nhập không còn hợp lệ.'});
        const user = { id: Number(current.id), role: current.role };
        if (!['admin','employee'].includes(user.role)) throw bad('Không có quyền truy cập.',403);
        const pathname = url.pathname;
        const signalTask = async id => { try { notifications.notify(await notificationModel.taskRecipients(id)); } catch (error) { console.error('[Notification delivery]',error.message); } };
        if (['POST','PUT','PATCH','DELETE'].includes(req.method)) {
            const origin = req.headers.origin;
            if (!origin || new URL(origin).host !== req.headers.host || !String(req.headers['content-type']||'').startsWith('application/json')) throw bad('Yêu cầu không hợp lệ.',403);
        }
        if (req.method === 'GET' && pathname === '/api/tasks/options') return sendJson(res,200,{ok:true,...await model.options(user)});
        if (req.method === 'GET' && pathname === '/api/tasks') {
            const start = Math.min(Math.max(parseInt(url.searchParams.get('start'),10)||0,0),1000000);
            const limit = Math.min(Math.max(parseInt(url.searchParams.get('length'),10)||10,1),100);
            return sendJson(res,200,{ok:true,...await model.list(user,filters(url),start,limit)});
        }
        if (req.method === 'GET' && ['/api/tasks/export/excel','/api/tasks/export/word'].includes(pathname)) {
            const data=await model.list(user,filters(url),0,10000);
            if (data.total > 10000) throw bad('Vui lòng lọc để xuất tối đa 10.000 công việc.');
            let buffer, type, name;
            if (pathname.endsWith('/word')) { buffer=await word(data.rows); type='application/vnd.openxmlformats-officedocument.wordprocessingml.document'; name='cong-viec.docx'; }
            else {
                const workbook=new ExcelJS.Workbook(), sheet=workbook.addWorksheet('Công việc');
                sheet.columns=[{header:'Công việc',key:'title',width:40},{header:'Nhãn',key:'tags',width:22},{header:'Assignee',key:'owner',width:25},{header:'Hạn',key:'due',width:22},{header:'Trạng thái',key:'status',width:20},{header:'Tiến độ (%)',key:'progress',width:16}];
                data.rows.forEach(r=>sheet.addRow({title:r.title,tags:(r.labels||[]).map(label=>label.title).join(', '),owner:r.owner_name||'',due:r.due_at||'',status:labels[r.status],progress:r.progress}));
                buffer=Buffer.from(await workbook.xlsx.writeBuffer());type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';name='cong-viec.xlsx';
            }
            res.writeHead(200,{'Content-Type':type,'Content-Disposition':'attachment; filename="'+name+'"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});return res.end(buffer);
        }
        if (pathname === '/api/tasks/labels' || /^\/api\/tasks\/labels\/\d+$/.test(pathname)) {
            if (user.role !== 'admin') throw bad('Chỉ quản trị viên được quản lý nhãn.',403);
            const match = pathname.match(/^\/api\/tasks\/labels\/(\d+)$/);
            if (!match && req.method === 'GET') return sendJson(res,200,{ok:true,labels:await model.labels()});
            if (match && req.method === 'DELETE') { await model.deleteLabel(Number(match[1])); return sendJson(res,200,{ok:true}); }
            if ((!match && req.method === 'POST') || (match && req.method === 'PUT')) {
                const body = await readBody(req), title = String(body.title || '').trim(), color = String(body.color || '').toLowerCase();
                if (!title || title.length > 150 || (color && !/^#[0-9a-f]{6}$/.test(color)) || (match && !color)) throw bad('Tên hoặc màu nhãn không hợp lệ.');
                if (match) await model.editLabel(Number(match[1]),title,color); else await model.addLabel(title,color);
                return sendJson(res,match ? 200 : 201,{ok:true});
            }
        }
        if (pathname === '/api/tasks/categories' && req.method === 'GET') return sendJson(res,200,{ok:true,categories:await model.categories()});
        if (pathname === '/api/tasks/categories' && req.method === 'POST') {
            if(user.role!=='admin')throw bad('Chỉ quản trị viên được quản lý lĩnh vực.',403);
            const body=await readBody(req), title=String(body.title||'').trim();if(!title||title.length>150)throw bad('Tên lĩnh vực không hợp lệ.');
            await model.addCategory(title);return sendJson(res,201,{ok:true});
        }
        const categoryMatch=pathname.match(/^\/api\/tasks\/categories\/(\d+)$/);
        if(categoryMatch && req.method==='PUT') {
            if(user.role!=='admin')throw bad('Chỉ quản trị viên được quản lý lĩnh vực.',403);
            const b=await readBody(req),title=String(b.title||'').trim();
            if(!title||title.length>150||typeof b.active!=='boolean')throw bad('Dữ liệu lĩnh vực không hợp lệ.');
            await model.editCategory(Number(categoryMatch[1]),title,b.active);return sendJson(res,200,{ok:true});
        }
        if (pathname === '/api/tasks/permissions' && req.method === 'GET') {
            if(user.role!=='admin')throw bad('Chỉ quản trị viên được phân quyền.',403);
            return sendJson(res,200,{ok:true,permissions:await model.permissions()});
        }
        if (pathname === '/api/tasks/permissions' && req.method === 'POST') {
            if(user.role!=='admin')throw bad('Chỉ quản trị viên được phân quyền.',403);
            const b=await readBody(req), userId=integer(b.userId), dept=Number(b.departmentId);
            if(!userId||!Number.isSafeInteger(dept)||dept<0||typeof b.enabled!=='boolean')throw bad('Dữ liệu phân quyền không hợp lệ.');
            await model.setPermission(user,userId,dept,b.enabled);return sendJson(res,200,{ok:true});
        }
        if (pathname === '/api/tasks' && req.method === 'POST') {
            const id=await model.save(user,normalize(await readBody(req,7500000)),0);await signalTask(id);return sendJson(res,201,{ok:true,id});
        }
        const fileMatch=pathname.match(/^\/api\/tasks\/(\d+)\/attachments\/(\d+)$/);
        if(fileMatch && req.method==='GET') {
            const file=await model.attachment(user,Number(fileMatch[1]),Number(fileMatch[2]));
            res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename=\"download\"; filename*=UTF-8''"+encodeURIComponent(file.filename),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});return res.end(file.bytes);
        }
        const draftImageMatch=pathname.match(/^\/api\/tasks\/draft-images(?:\/([a-f0-9]{32}))?$/);
        if(draftImageMatch && req.method==='POST' && !draftImageMatch[1]) {
            const token=await model.addDraftImage(user,decodeImage(await readBody(req,7500000)));
            return sendJson(res,201,{ok:true,url:'/api/tasks/draft-images/'+token});
        }
        if(draftImageMatch && req.method==='GET' && draftImageMatch[1]) {
            const image=await model.draftImage(user,draftImageMatch[1]);
            res.writeHead(200,{'Content-Type':image.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"});return res.end(image.bytes);
        }
        const imageMatch=pathname.match(/^\/api\/tasks\/(\d+)\/images(?:\/(\d+))?$/);
        if(imageMatch && req.method==='POST' && !imageMatch[2]) {
            const taskId=Number(imageMatch[1]),imageId=await model.addImage(user,taskId,decodeImage(await readBody(req,7500000)));
            return sendJson(res,201,{ok:true,url:'/api/tasks/'+taskId+'/images/'+imageId});
        }
        if(imageMatch && req.method==='GET' && imageMatch[2]) {
            const image=await model.image(user,Number(imageMatch[1]),Number(imageMatch[2]));
            res.writeHead(200,{'Content-Type':image.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"});return res.end(image.bytes);
        }
        const commentMatch=pathname.match(/^\/api\/tasks\/(\d+)\/updates\/(\d+)$/);
        if(commentMatch&&req.method==='DELETE'){await model.deleteComment(user,Number(commentMatch[1]),Number(commentMatch[2]));await signalTask(Number(commentMatch[1]));return sendJson(res,200,{ok:true});}
        const match=pathname.match(/^\/api\/tasks\/(\d+)(?:\/(updates|status|attachments|views|fields))?$/);
        if(match) {
            const id=Number(match[1]),action=match[2]||'';
            if(req.method==='PATCH'&&action==='fields'){const update=taskFields(await readBody(req,7500000));const before=await notificationModel.taskRecipients(id);await model.updateFields(user,id,update);notifications.notify(before);await signalTask(id);return sendJson(res,200,{ok:true});}
            if(req.method==='POST'&&action==='views'){await model.recordView(user,id);return sendJson(res,200,{ok:true});}
            if(req.method==='GET'&&!action)return sendJson(res,200,{ok:true,...await model.detail(user,id)});
            if(req.method==='PUT'&&!action){const body=normalize(await readBody(req,7500000)),before=await notificationModel.taskRecipients(id);await model.save(user,body,id);notifications.notify(before);await signalTask(id);return sendJson(res,200,{ok:true});}
            if(req.method==='POST'&&action==='updates') {
                const b=await readBody(req),message=String(b.message||'').trim(),progress=b.progress==null||b.progress===''?null:Number(b.progress),parentId=b.parentId==null?null:integer(b.parentId);
                if(!message||message.length>5000||(b.parentId!=null&&!parentId)||(progress!==null&&(!Number.isInteger(progress)||progress<0||progress>100)))throw bad('Nội dung hoặc tiến độ không hợp lệ.');
                await model.update(user,id,{message,progress,parentId});await signalTask(id);return sendJson(res,201,{ok:true});
            }
            if(req.method==='POST'&&action==='status') {
                const b=await readBody(req),target=String(b.status||''),note=String(b.note||'').trim();
                if(!statuses.includes(target)||note.length>1000)throw bad('Trạng thái hoặc ghi chú không hợp lệ.');
                await model.transition(user,id,target,note);await signalTask(id);return sendJson(res,200,{ok:true});
            }
            if(req.method==='POST'&&action==='attachments') {
                const b=await readBody(req,7500000);await model.addAttachment(user,id,decodeFile(b));await signalTask(id);return sendJson(res,201,{ok:true});
            }
        }
        return sendJson(res,404,{ok:false,message:'Không tìm thấy thao tác.'});
    } catch(error) {
        if(error.code === 'ER_DUP_ENTRY') return sendJson(res,400,{ok:false,message:'Dữ liệu đã tồn tại.'});
        if(error.statusCode) return sendJson(res,error.statusCode,{ok:false,message:error.message});
        console.error('[Task API]',error.code || error.name);
        return sendJson(res,500,{ok:false,message:'Không thể xử lý công việc. Vui lòng kiểm tra cấu hình hoặc liên hệ quản trị viên.'});
    }
}
module.exports = { handleTaskManagement };
