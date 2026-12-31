(function () {
 'use strict';
 window.taskDetailUrl = function (id, title) {
  const slug=String(title||'').toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-+$/,'') || 'cong-viec';
  return '/tasks/'+slug+'-'+encodeURIComponent(id);
 };
 window.taskImageUploadPlugin = function(taskId) {
  return function(editor) {
   editor.plugins.get('FileRepository').createUploadAdapter = loader => {
    let controller, aborted=false, reader;
    return {
     async upload() {
      const file=await loader.file;
      if(!file||!['image/png','image/jpeg','image/gif','image/webp'].includes(file.type))throw new Error('Ảnh phải là PNG, JPEG, GIF hoặc WebP.');
      if(file.size>5*1024*1024)throw new Error('Ảnh không được vượt quá 5 MB.');
      const data=await new Promise((resolve,reject)=>{reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Không thể đọc ảnh.'));reader.onabort=()=>reject(new Error('Đã hủy tải ảnh.'));reader.readAsDataURL(file);});
      if(aborted)throw new Error('Đã hủy tải ảnh.');
      controller=new AbortController();
      const currentId=typeof taskId==='function'?taskId():taskId;
      const url=currentId?'/api/tasks/'+encodeURIComponent(currentId)+'/images':'/api/tasks/draft-images';
      const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data}),signal:controller.signal});
      const result=await response.json();if(!response.ok)throw new Error(result.message||'Không thể tải ảnh.');
      return {default:result.url};
     },
     abort() { aborted=true;reader?.abort();controller?.abort(); }
    };
   };
  };
 };
 window.taskImageSizePlugin = class {
  constructor(editor) { this.editor=editor; }
  afterInit() {
   const sizes=['25','50','80','90','100'],views={};
   sizes.forEach(size=>{views[size]={key:'class',value:'task-image-w'+size};});
   this.editor.model.schema.extend('imageBlock',{allowAttributes:'taskImageWidth'});
   this.editor.conversion.attributeToAttribute({model:{name:'imageBlock',key:'taskImageWidth',values:sizes},view:views});
  }
 };
 window.bindTaskImageSize = function(editor, control) {
  const select=control.querySelector('select');
  const selectedImage=()=>{const element=editor.model.document.selection.getSelectedElement();return element?.is('element','imageBlock')?element:null;};
  const update=()=>{const image=selectedImage();control.hidden=!image;if(image)select.value=image.getAttribute('taskImageWidth')||'80';};
  editor.model.document.selection.on('change:range',update);
  editor.model.document.on('change:data',update);
  select.addEventListener('change',()=>{const image=selectedImage();if(!image||!['25','50','80','90','100'].includes(select.value))return;editor.model.change(writer=>writer.setAttribute('taskImageWidth',select.value,image));editor.editing.view.focus();});
  update();
 };
 window.renderTaskContent = function (value) {
  const source=String(value||''), result=document.createElement('div');
  result.className='task-rich-content';
  if (!/<(?:p|h[1-6]|ul|ol|blockquote|figure|table|pre|div|img)\b/i.test(source)) { result.textContent=source; return result; }
  const parsed=new DOMParser().parseFromString(source,'text/html');
  const allowed=new Set(['P','BR','STRONG','B','EM','I','U','S','UL','OL','LI','BLOCKQUOTE','H2','H3','H4','A','TABLE','TBODY','THEAD','TR','TD','TH','FIGURE','IMG']);
  function copy(parent,target) {
   for(const child of parent.childNodes) {
    if(child.nodeType===Node.TEXT_NODE){target.append(document.createTextNode(child.nodeValue));continue;}
    if(child.nodeType!==Node.ELEMENT_NODE || ['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(child.tagName))continue;
    if(!allowed.has(child.tagName)){copy(child,target);continue;}
    const el=document.createElement(child.tagName.toLowerCase());
    if(child.tagName==='A'){const href=child.getAttribute('href')||'';try{const url=new URL(href,location.origin);if(['http:','https:','mailto:'].includes(url.protocol)){el.setAttribute('href',href);el.setAttribute('rel','noopener noreferrer');}}catch{}}
    if(child.tagName==='IMG'){const src=child.getAttribute('src')||'';if(!/^\/api\/tasks\/\d+\/images\/\d+$/.test(src))continue;el.setAttribute('src',src);el.setAttribute('alt',String(child.getAttribute('alt')||'').slice(0,255));el.setAttribute('loading','lazy');}
    if(child.tagName==='FIGURE'&&child.classList.contains('image')){el.className='image';for(const size of ['25','50','80','90','100'])if(child.classList.contains('task-image-w'+size)){el.classList.add('task-image-w'+size);break;}}
    copy(child,el);target.append(el);
   }
  }
  copy(parsed.body,result);return result;
 };
})();
