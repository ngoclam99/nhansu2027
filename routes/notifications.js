'use strict';
async function handleNotifications({model,notifications,readSession,queryUser,sendJson,req,res,url}) {
 const session=readSession(req);
 if(!session)return sendJson(res,401,{ok:false,message:'Vui lòng đăng nhập.'});
 const user=await queryUser(session.username);
 if(!user||Number(user.id)!==Number(session.id))return sendJson(res,401,{ok:false,message:'Phiên đăng nhập không còn hợp lệ.'});
 if(req.method==='GET'&&url.pathname==='/api/notifications')return sendJson(res,200,{ok:true,...await model.list(user.id)});
 if(req.method==='POST') {
  let origin;try{origin=new URL(req.headers.origin);}catch{return sendJson(res,403,{ok:false,message:'Yêu cầu không hợp lệ.'});}
  if(origin.host!==req.headers.host || !String(req.headers['content-type']||'').startsWith('application/json'))return sendJson(res,403,{ok:false,message:'Yêu cầu không hợp lệ.'});
  if(url.pathname==='/api/notifications/read-all'){await model.markAllRead(user.id);notifications.notify([user.id]);return sendJson(res,200,{ok:true});}
  const match=url.pathname.match(/^\/api\/notifications\/(\d+)\/read$/);
  if(match){await model.markRead(user.id,match[1]);notifications.notify([user.id]);return sendJson(res,200,{ok:true});}
 }
 return sendJson(res,404,{ok:false,message:'Không tìm thấy thao tác.'});
}
module.exports={handleNotifications};
