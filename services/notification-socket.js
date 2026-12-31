'use strict';
const { WebSocketServer, WebSocket } = require('ws');
module.exports = function createNotificationSocket(server,readSession,queryUser) {
 const wss=new WebSocketServer({noServer:true,maxPayload:1024});
 server.on('upgrade',async(req,socket,head)=>{
  socket.on('error',()=>{});
  try {
   if(new URL(req.url,'http://localhost').pathname!=='/api/notifications/socket'){socket.destroy();return;}
   const origin=new URL(req.headers.origin);
   if(origin.host!==req.headers.host || !['http:','https:'].includes(origin.protocol))throw new Error('Invalid origin');
   const session=readSession(req), user=session && await queryUser(session.username);
   if(!user||Number(user.id)!==Number(session.id))throw new Error('Unauthorized');
   wss.handleUpgrade(req,socket,head,ws=>{ws.userId=Number(user.id);ws.session=session;ws.isAlive=true;ws.on('pong',()=>{ws.isAlive=true;});ws.on('error',()=>{});wss.emit('connection',ws,req);});
  } catch { socket.destroy(); }
 });
 const timer=setInterval(()=>{for(const ws of wss.clients){if(!ws.isAlive||ws.session.exp<=Math.floor(Date.now()/1000)){ws.terminate();continue;}ws.isAlive=false;ws.ping();queryUser(ws.session.username).then(user=>{if(!user||Number(user.id)!==ws.userId)ws.terminate();}).catch(()=>ws.terminate());}},30000);
 timer.unref();server.on('close',()=>{clearInterval(timer);for(const ws of wss.clients)ws.terminate();wss.close();});
 return { notify(ids) {const recipients=ids&&new Set(ids.map(Number));for(const ws of wss.clients)if(ws.readyState===WebSocket.OPEN&&(!recipients||recipients.has(ws.userId)))try{ws.send('{"type":"notifications"}');}catch{ws.terminate();}} };
};
