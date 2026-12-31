(function () {
 'use strict';
 window.taskDetailUrl = function (id, title) {
  const slug=String(title||'').toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-+$/,'') || 'cong-viec';
  return '/tasks/'+slug+'-'+encodeURIComponent(id);
 };
 window.renderTaskContent = function (value) {
  const source=String(value||''), result=document.createElement('div');
  result.className='task-rich-content';
  if (!/<(?:p|h[1-6]|ul|ol|blockquote|figure|table|pre|div)\b/i.test(source)) { result.textContent=source; return result; }
  const parsed=new DOMParser().parseFromString(source,'text/html');
  const allowed=new Set(['P','BR','STRONG','B','EM','I','U','S','UL','OL','LI','BLOCKQUOTE','H2','H3','H4','A','TABLE','TBODY','THEAD','TR','TD','TH','FIGURE']);
  function copy(parent,target) {
   for(const child of parent.childNodes) {
    if(child.nodeType===Node.TEXT_NODE){target.append(document.createTextNode(child.nodeValue));continue;}
    if(child.nodeType!==Node.ELEMENT_NODE || ['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(child.tagName))continue;
    if(!allowed.has(child.tagName)){copy(child,target);continue;}
    const el=document.createElement(child.tagName.toLowerCase());
    if(child.tagName==='A'){const href=child.getAttribute('href')||'';try{const url=new URL(href,location.origin);if(['http:','https:','mailto:'].includes(url.protocol)){el.setAttribute('href',href);el.setAttribute('rel','noopener noreferrer');}}catch{}}
    copy(child,el);target.append(el);
   }
  }
  copy(parsed.body,result);return result;
 };
})();
