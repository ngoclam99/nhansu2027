(function(){
 'use strict';
 const widget=document.querySelector('#notifications-widget');if(!widget)return;
 const bell=widget.querySelector('.notifications-bell'),panel=widget.querySelector('.notifications-panel'),list=widget.querySelector('.notifications-list'),count=widget.querySelector('.notifications-count');
 const dashboard=document.querySelector('#dashboard-view'),account=dashboard?.querySelector('#user-account');
 if(dashboard&&account){
  const placeholder=document.createComment('notifications position');widget.before(placeholder);
  const desktop=window.matchMedia('(min-width: 801px)');
  const updatePosition=()=>{const inSidebar=desktop.matches&&!dashboard.classList.contains('menu-horizontal');const parent=inSidebar?account:placeholder.parentNode;if(widget.parentNode===parent)return;panel.hidden=true;bell.setAttribute('aria-expanded','false');if(inSidebar)account.append(widget);else placeholder.after(widget);};
  updatePosition();desktop.addEventListener('change',updatePosition);new MutationObserver(updatePosition).observe(dashboard,{attributes:true,attributeFilter:['class']});
 }
 let socket,delay=1000,sequence=0;
 async function request(url,options){const response=await fetch(url,options);if(!response.ok)throw new Error('Không thể tải thông báo.');return response.json();}
 async function refresh(){const seq=++sequence;try{const data=await request('/api/notifications');if(seq!==sequence)return;count.hidden=!data.unread;count.textContent=data.unread>99?'99+':data.unread;list.replaceChildren();if(!data.items.length){const empty=document.createElement('p');empty.className='notifications-empty';empty.textContent='Chưa có thông báo.';list.append(empty);return;}for(const item of data.items){const link=document.createElement('a'),time=document.createElement('time');link.className='notifications-item'+(Number(item.is_read)?'':' is-unread');link.href=/^\/(?:tasks|news)\/\d+$/.test(item.link)||['/my-leave','/leave'].includes(item.link)?item.link:'/home';link.textContent=item.title;time.textContent=item.created_at;link.append(time);link.addEventListener('click',async event=>{event.preventDefault();try{await request('/api/notifications/'+item.id+'/read',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});}catch{}location.assign(link.href);});list.append(link);}}catch{if(!list.childNodes.length){const message=document.createElement('p');message.className='notifications-empty';message.textContent='Không thể tải thông báo.';list.append(message);}}}
 function positionArrow(){if(panel.hidden)return;const b=bell.getBoundingClientRect(),p=panel.getBoundingClientRect();panel.style.setProperty('--notifications-arrow-left',`${Math.max(14,Math.min(p.width-14,b.left+b.width/2-p.left))}px`);}
 function open(value){panel.hidden=!value;bell.setAttribute('aria-expanded',String(value));if(value){positionArrow();refresh();}}
 window.addEventListener('resize',positionArrow);window.addEventListener('scroll',positionArrow,{passive:true});
 bell.addEventListener('click',()=>open(panel.hidden));widget.querySelector('.notifications-close').addEventListener('click',()=>open(false));document.querySelectorAll('[data-notifications-open]').forEach(button=>button.addEventListener('click',()=>open(panel.hidden)));document.addEventListener('click',event=>{if(!widget.contains(event.target)&&!event.target.closest('[data-notifications-open]'))open(false);});document.addEventListener('keydown',event=>{if(event.key==='Escape')open(false);});
 widget.querySelector('.notifications-read-all').addEventListener('click',async()=>{try{await request('/api/notifications/read-all',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});await refresh();}catch{}});
 function connect(){socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/notifications/socket');socket.onopen=()=>{delay=1000;refresh();};socket.onmessage=event=>{try{if(JSON.parse(event.data).type==='notifications')refresh();}catch{}};socket.onclose=()=>{setTimeout(connect,delay);delay=Math.min(delay*2,30000);};socket.onerror=()=>socket.close();}
 refresh();connect();
})();
