require("dotenv").config();
const express=require("express");
const http=require("http");
const {Server}=require("socket.io");
const crypto=require("crypto");
const app=express();
const server=http.createServer(app);
const io=new Server(server,{cors:{origin:process.env.CLIENT_ORIGIN||"*",methods:["GET","POST"]}});
app.use(express.json());
app.get("/",(_,res)=>res.json({name:"Velocity Race API",status:"ok",socket:"Socket.IO",version:1}));
app.get("/health",(_,res)=>res.json({ok:true,uptime:Math.round(process.uptime())}));
const rooms=new Map(),playerRoom=new Map();
const CODE_CHARS="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function code(){let s="";for(let i=0;i<5;i++)s+=CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];return s}
function safeName(n){return String(n||"Racer").trim().replace(/[<>]/g,"").slice(0,18)||"Racer"}
function publicPlayers(room){return [...room.players.values()].map(p=>({id:p.id,name:p.name,progress:p.progress,wpm:p.wpm,accuracy:p.accuracy,finished:p.finished,host:p.id===room.hostId}))}
function emitRoom(room,event,data){io.to(room.code).emit(event,data)}
function updateRoom(room){emitRoom(room,"room:update",{code:room.code,players:publicPlayers(room),state:room.state})}
function cleanupRoom(code){const r=rooms.get(code);if(r&&r.players.size===0){clearTimeout(r.startTimer);clearTimeout(r.expireTimer);rooms.delete(code)}}
function createRoom(socket,name){let c;do{c=code()}while(rooms.has(c));const room={code:c,hostId:socket.id,players:new Map(),state:"lobby",startTimer:null,expireTimer:null,createdAt:Date.now(),results:[]};rooms.set(c,room);joinRoom(socket,room,name,true)}
function joinRoom(socket,room,name,isHost=false){if(room.players.size>=5){socket.emit("room:error",{message:"Room is full (maximum five racers)."});return}if(room.state!=="lobby"){socket.emit("room:error",{message:"This race has already started."});return}leaveCurrent(socket);socket.join(room.code);const player={id:socket.id,name:safeName(name),progress:0,wpm:0,accuracy:100,finished:false,finishAt:null};room.players.set(socket.id,player);playerRoom.set(socket.id,room.code);socket.emit(isHost?"room:created":"room:joined",{code:room.code,playerId:socket.id,host:isHost});updateRoom(room)}
function leaveCurrent(socket){const c=playerRoom.get(socket.id);if(!c)return;const room=rooms.get(c);playerRoom.delete(socket.id);if(!room)return;room.players.delete(socket.id);socket.leave(c);if(room.hostId===socket.id){room.hostId=room.players.keys().next().value||null;if(room.hostId)io.to(room.hostId).emit("room:notice",{message:"Host role transferred to you."})}if(room.state==="racing"&&room.players.size<2)room.state="lobby";updateRoom(room);cleanupRoom(c)}
io.on("connection",socket=>{
 socket.emit("server:ready",{id:socket.id});
 socket.on("room:create",d=>{leaveCurrent(socket);createRoom(socket,d?.name)});
 socket.on("room:join",d=>{const c=String(d?.code||"").toUpperCase().trim(),r=rooms.get(c);if(!r){socket.emit("room:error",{message:"Room code not found."});return}joinRoom(socket,r,d?.name)});
 socket.on("race:start",d=>{const c=playerRoom.get(socket.id),r=rooms.get(c);if(!r||r.hostId!==socket.id){socket.emit("room:error",{message:"Only the host can start."});return}if(r.players.size<2){socket.emit("room:error",{message:"Invite at least one friend before starting."});return}if(r.state!=="lobby"){socket.emit("room:error",{message:"Race is not in lobby state."});return}r.state="countdown";r.results=[];for(const p of r.players.values()){p.progress=0;p.finished=false;p.finishAt=null;p.wpm=0;p.accuracy=100}emitRoom(r,"race:countdown",{seconds:3});r.startTimer=setTimeout(()=>{r.state="racing";r.startedAt=Date.now();emitRoom(r,"race:start",{startAt:r.startedAt,difficulty:["easy","medium","hard"].includes(d?.difficulty)?d.difficulty:"medium",players:publicPlayers(r)});updateRoom(r)},3000)});
 socket.on("race:progress",d=>{const c=playerRoom.get(socket.id),r=rooms.get(c),p=r?.players.get(socket.id);if(!r||!p||r.state!=="racing"||p.finished)return;const prog=Math.max(p.progress,Math.min(1,Number(d?.progress)||0));p.progress=prog;p.wpm=Math.max(0,Math.min(250,Math.round(Number(d?.wpm)||0)));p.accuracy=Math.max(0,Math.min(100,Math.round(Number(d?.accuracy)||0)));emitRoom(r,"race:progress",{id:p.id,name:p.name,progress:p.progress,wpm:p.wpm,accuracy:p.accuracy});});
 socket.on("race:finish",d=>{const c=playerRoom.get(socket.id),r=rooms.get(c),p=r?.players.get(socket.id);if(!r||!p||r.state!=="racing"||p.finished)return;p.finished=true;p.progress=1;p.finishAt=Date.now();p.wpm=Math.max(0,Math.min(250,Math.round(Number(d?.wpm)||p.wpm)));p.accuracy=Math.max(0,Math.min(100,Math.round(Number(d?.accuracy)||p.accuracy)));r.results.push({id:p.id,name:p.name,wpm:p.wpm,accuracy:p.accuracy,elapsedMs:Math.max(0,Math.min(3600000,Number(d?.elapsedMs)||p.finishAt-r.startedAt)),finishAt:p.finishAt});r.results.sort((a,b)=>a.finishAt-b.finishAt);emitRoom(r,"race:finish",{id:p.id,name:p.name,wpm:p.wpm,results:r.results});if([...r.players.values()].every(x=>x.finished||!x.id)){r.state="finished";emitRoom(r,"race:ended",{results:r.results})}updateRoom(r)});
 socket.on("race:reset",()=>{const c=playerRoom.get(socket.id),r=rooms.get(c);if(!r||r.hostId!==socket.id)return;clearTimeout(r.startTimer);r.state="lobby";r.results=[];for(const p of r.players.values()){p.progress=0;p.finished=false;p.finishAt=null;p.wpm=0;p.accuracy=100}emitRoom(r,"race:reset",{});updateRoom(r)});
 socket.on("disconnect",()=>{leaveCurrent(socket)});
});
const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log(`Velocity backend listening on http://localhost:${PORT}`));
