'use strict';
// The parent route supplies the account identity, if any, and a trusted
// traffic key. A guest holds a random seat secret. An account seat also
// requires its original account on every action. No results are persisted.
const crypto=require('node:crypto');
const zlib=require('node:zlib');
const C=require('./cabinets.js');
const words=require('../wordfilter');
const previous=global.Cabinet;
try {
 global.Cabinet=C;
 require('./stadium.js');
} finally {
 if(previous===undefined)delete global.Cabinet;
 else global.Cabinet=previous;
}
const game=C.games.hoops;
if(!game)throw Error('Sunset Hoops is unavailable');
const rooms=new Map(), byGame={hoops:rooms};
const STREAM_MS=120000, SEAT_MS=60000, ROOM_MS=1200000;
const validUid=uid=>typeof uid==='string'?!!uid.trim():Number.isSafeInteger(uid)&&uid>0;
// These buckets charge HTTP operations, never simulation ticks. Keep the
// network buckets bounded even during a burst of short-lived guest sessions.
const traffic=new Map(), minute=60000;
function take(bank,id,limit,period){
 const now=Date.now();
 let value=bank.get(id);
 if(value===undefined){
  value={tokens:limit,at:now};
  bank.set(id,value);
 }
 value.tokens=Math.min(limit,value.tokens+Math.max(0,now-value.at)*limit/period);
 value.at=now;
 if(value.tokens<1)return false;
 value.tokens--;
 return true;
}
function admit(ip,create){
 if(!ip)return true;
 const id=(create?'host:':'join:')+ip;
 if(traffic.size>=4096&&!traffic.has(id)){
  const now=Date.now();
  for(const [k,v] of traffic)if(now-v.at>=minute)traffic.delete(k);
  if(traffic.size>=4096)return false;
 }
 // Allow a full group of ten to join from the same household or school.
 return take(traffic,id,create?15:90,minute);
}
const keys='left right up down a b c d e f g h i j k l m n p1 p2 p3 p4 o yell'.split(' ');
const cap=(v,hi)=>Math.max(0,Math.min(hi,Number.isFinite(v)?v:0));
const key=()=>crypto.randomBytes(20).toString('hex');
const error=error=>({error});
const phaseError='The round has already started.';
function controls(data={}){
 const a={remote:true,displayTick:Number.isSafeInteger(data.displayTick)?data.displayTick:-1,x:cap(data.x,960),y:cap(data.y,540),held:data.held===true,tap:data.tap===true,press:{},
 text:typeof data.text==='string'&&/^[A-Z]$/.test(data.text)?data.text:''};
 for(const k of ['mx','my'])a[k]=Number.isFinite(data[k])?Math.max(-1,Math.min(1,data[k])):0;
 for(const k of keys){a[k]=data[k]===true;a.press[k]=data.press?.[k]===true}
 return a;
}
function reset(p){
 p.queue=[];p.pad=controls();p.move=0;p.seq=0;p.frames=[];
}
// Measure the same downlink as a game frame and the same uplink as a
// button release. No clock sync or client-supplied latency is needed.
const MAX_GRACE=8, PROBE_MS=2000;
function probe(net){
 net.probe=crypto.randomBytes(12).toString('hex');
 net.sentAt=performance.now();
 return net.probe;
}
function measure(net,echo){
 if(!net.probe||echo!==net.probe)return;
 const elapsed=performance.now()-net.sentAt;
 net.probe=null;
 if(elapsed>PROBE_MS)return;
 const sample=Math.max(1,elapsed);
 net.samples.push(sample);
 if(net.samples.length>5)net.samples.shift();
 const sorted=net.samples.slice().sort((a,b)=>a-b);
 const mid=Math.floor(sorted.length/2);
 const median=(sorted[mid]+sorted[(sorted.length-1)>>1])/2;
 if(net.rtt==null)net.rtt=sample;
 // Smooth out a single delayed packet, with a bounded cushion for jitter.
 net.jitter=.75*net.jitter+.25*Math.min(100,Math.abs(sample-net.rtt));
 net.rtt+=.5*(median-net.rtt);
 const travel=net.rtt+Math.min(45,1.5*net.jitter)+20;
 net.ticks=Math.max(2,Math.min(MAX_GRACE,Math.ceil(travel*30/1000)));
}
function seat(name,uid,g,raw){
 const p={name,uid,secret:key(),seen:Date.now(),profile:{},traffic:new Map(),
   net:{rtt:null,jitter:0,ticks:4,probe:null,sentAt:null,samples:[]}};
 if(g.sanitizeBuild&&raw)p.profile.hoops=g.sanitizeBuild(raw);
 reset(p);return p;
}
function tickInput(p,now){
 const a=p.queue.shift();
 if(a){
  p.pad={...a,text:'',tap:false,press:controls().press};p.move=now;
  return a;
 }
 if(now-p.move>1800&&p.move){p.pad=controls();p.move=0}
 return p.pad;
}
function snapshot(r,p){
 const i=r.players.indexOf(p);
 const out={code:r.code,idx:i,seq:p.seq,game:r.id,phase:r.phase,mode:r.mode,host:p===r.host,round:r.round,tick:r.tick,
  names:r.players.map(x=>x.name),paused:r.paused||false,reason:r.reason||''};
 if(p.net.sentAt===null||performance.now()-p.net.sentAt>=PROBE_MS)out.probe=probe(p.net);
 if(p.net.rtt!==null)out.rtt=Math.round(p.net.rtt);
 if(r.state)out.s=r.game.view?r.game.view(r.state,i):r.state;
 return out;
}
function transmit(r,p,force=false){
 const stream=p.stream;
 if(p.streamEnd&&Date.now()>=p.streamEnd){closeStream(p);return}
 if(!stream||stream.destroyed||stream.writableEnded||stream.writableNeedDrain)return;
 if(!force&&Date.now()-p.lastSend<900&&r.phase!=='play')return;
 const obj=snapshot(r,p);
 if(p.useRoster&&obj.s&&r.game.packRoster)obj.s=r.game.packRoster(obj.s);
 const str=JSON.stringify(obj,(k,v)=>k!=='meter'&&typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v);
 try{stream.write(str+'\n');p.lastSend=Date.now()}catch{closeStream(p)}
}
function push(r){for(const p of r.players)transmit(r,p,true)}
function closeStream(p){
 const stream=p.stream;
 p.stream=null;p.streamEnd=0;
 if(stream&&!stream.destroyed&&!stream.writableEnded)stream.end();
}
function drop(r){
 rooms.delete(r.code);
 for(const p of r.players)closeStream(p);
 if(!rooms.size){clearTimeout(timer);timer=null;due=0}
}
function returnLobby(r,why){
 r.phase='lobby';r.paused=false;r.state=null;r.reason=why;
 r.players.forEach(reset);push(r);
}
function remove(r,p){
 closeStream(p);r.players=r.players.filter(v=>v!==p);
 if(!r.players.length)return drop(r);
 if(p===r.host)r.host=r.players[0];
 returnLobby(r,p.name+' left the room.');
}
function removeUid(uid){
 if(!validUid(uid))return 0;
 let count=0;
 for(const r of rooms.values()){
  const p=r.players.find(player=>player.uid===uid);
  if(p){remove(r,p);count++}
 }
 return count;
}
function step(r,now){
 try{
  if(r.phase!=='play'||r.paused||now<r.starts||now-r.touched>9000)return;
  // Freeze the allowance for each attempt. Only the server knows the
  // meter and contest for the displayed tick. Never rewind the court.
  const inputs=r.players.map((p,i)=>{
   const input=tickInput(p,now),ath=r.state.p[i],attempt=ath.form||ath.slam;
   if(!attempt||!ath.charging){p.frames.length=0;return input}
   attempt.grace??=p.net.ticks;
   const span=ath.form?attempt.secs:attempt.dur*.71;
   const sample={attempt,tick:r.tick,meter:ath.meter,contest:ath.contest,green:ath.green,
     contact:attempt.contact,late:attempt.t>=span+1/30-1e-8};
   p.frames.push(sample);if(p.frames.length>attempt.grace+1)p.frames.shift();
   const button=ath.slam||attempt.finishButton?'b':'a';
   if(input[button])return input;
   const seen=p.frames.find(f=>f.tick===input.displayTick&&f.attempt===attempt);
   return seen?{...input,release:seen}:input
  });
  r.game.step(r.state,inputs,1/30);r.tick++;
  if(r.state.result){r.phase='end';push(r)}
 }catch(err){console.warn('Cabinet step '+r.id,err.message);returnLobby(r,'This round could not continue. Start a new round.')}
}
// With no rooms there is no timer. While in a lobby or paused, only
// heartbeats and cleanup run. Starting a game resumes the 30 Hz clock.
let timer=null,clock=0,due=0,fast=false;
function schedule(play){
 if(!rooms.size)return;
 if(timer){
  if(!play||fast)return;
  clearTimeout(timer);
 }
 if(!fast||!play){due=0;clock=performance.now()}
 fast=play;
 timer=setTimeout(pump,play?Math.max(1,Math.floor(1000/30-due)):900);
 timer.unref();
}
function pump(){
 timer=null;
 const now=Date.now(),next=performance.now();
 due=fast?Math.min(120,due+next-clock):0;clock=next;
 const frames=Math.floor(due/(1000/30));due-=frames*(1000/30);
 let playing=false;
 for(const r of rooms.values()){
  if(now-r.touched>ROOM_MS){drop(r);continue}
  if(r.phase==='lobby'||r.players.length>1){
   for(const p of r.players.slice())if(now-p.seen>SEAT_MS)remove(r,p);
  }
  if(!r.players.length)continue;
  if(r.players.length===1&&r.phase==='play'&&now-r.touched>7000&&!r.paused){
   r.paused=true;push(r)
  }
  const live=r.phase==='play'&&!r.paused&&now-r.touched<=9000;
  if(live){
   playing=true;
   if(!frames)continue;
   for(let i=0;i<frames;i++)step(r,now);
  }
  try{
   for(const p of r.players){
    if(!live&&now-p.lastSend<900)continue;
    transmit(r,p);
   }
  }catch(e){
   console.warn('Sunset Hoops view',e.message);
   returnLobby(r,'Please start another round.');
  }
 }
 schedule(playing);
}
function start(r){
 const g=r.game;
 if(r.players.length<g.min)return error('Waiting for at least '+g.min+' players.');
 r.players.forEach(reset);
 r.state=g.init(r.players.map(p=>p.name),r.mode,r.players.map(p=>p.profile));
 r.tick=0;r.round++;r.phase='play';r.reason='';r.paused=false;r.starts=Date.now()+350;
 push(r);schedule(true);return {ok:true};
}
function action(m,uid,allocate,res,look=null,ip=null){
 if(uid==null)uid=null;
 else if(!validUid(uid))return {expired:true,error:'Invalid account.'};
 if(!m||typeof m!=='object'||Array.isArray(m))return error('Invalid action.');
 if(m.game!==undefined&&m.game!=='hoops')return error('Only Sunset Hoops is available.');
 const code=typeof m.code==='string'?m.code.trim().toUpperCase():'';
 let r=rooms.get(code);
 if(m.t==='create'||m.t==='join'){
  if(m.game!=='hoops')return error('Choose Sunset Hoops.');
  if(!admit(ip,m.t==='create'))return error('Too many room requests. Wait a moment and retry.');
  const g=game;
  let name=typeof m.name==='string'?m.name.replace(/[\u0000-\u001f<>\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,16):'';
  if(!name||words.isBad(name))return error('Choose another player name.');
  if(m.t==='create'){
   if(rooms.size>=250)return error('All cabinets are busy. Try again soon.');
   const next=allocate();
   if(typeof next!=='string'||!/^[A-Z]{4}$/.test(next)||rooms.has(next))return error('Choose a new room code.');
   r={id:m.game,game:g,code:next,phase:'lobby',mode:Math.floor(cap(m.mode,Math.max(0,(g.modes?.length||1)-1))),players:[],round:0,tick:0,touched:Date.now()};
  }else{
   if(!r||m.game!==r.id)return error('Check the game and room code.');
   if(r.phase!=='lobby')return error(phaseError);
   if(r.players.length>=g.max)return error('Room full.');
   if(uid!==null&&r.players.some(v=>v.uid===uid))return error('Already seated. Rejoin on your original tab.');
   if(r.players.some(v=>v.name.toLowerCase()===name.toLowerCase()))return error('That name is taken in this room.');
  }
  const p=seat(name,uid,g,m.build);
  p.profile.look=uid!==null&&look?look:'sa0000';
  if(m.t==='create'){
   r.host=p;rooms.set(r.code,r);schedule(false);
  }
  r.players.push(p);r.touched=p.seen;push(r);
  return {code:r.code,secret:p.secret};
 }
 const p=typeof m.secret==='string'&&m.secret.length===40&&r?.players.find(v=>v.uid===uid&&v.secret===m.secret);
 if(!p)return {expired:true,error:'This seat expired. Open a new room.'};
 // Normal input runs at 30 Hz and a fallback watcher polls at most 25 Hz.
 if(m.t!=='leave'){
  const ok=m.t==='keys'?take(p.traffic,'input',100,1000):
    m.t==='sync'?take(p.traffic,'sync',45,1000):
    m.t==='watch'?take(p.traffic,'watch',6,10000):take(p.traffic,'menu',12,1000);
  if(!ok)return error('Too many requests. Wait a moment and retry.');
 }
 p.seen=r.touched=Date.now();
 if(r.phase==='play'&&!r.paused)schedule(true);
 switch(m.t){
  case 'watch':{
   if(!res||res.destroyed||res.writableEnded||res.headersSent)return error('Stream unavailable.');
   const accepts=String(res.req?.headers?.['accept-encoding']||'').split(',').some(c=>/^\s*gzip\s*(?:;\s*q=(?:1(?:\.0*)?|0?\.\d*[1-9]\d*))?\s*$/i.test(c));
   const encoding=accepts?{'content-encoding':'gzip'}:{};
   res.writeHead(200,{vary:'Accept-Encoding',...encoding,'content-type':'application/x-ndjson; charset=utf-8','cache-control':'no-store, no-transform','x-accel-buffering':'no','x-content-type-options':'nosniff'});
   // Sync flush delivers one frame promptly and retains compression history on this seat only.
   const stream=accepts?zlib.createGzip({level:1,flush:zlib.constants.Z_SYNC_FLUSH}):res;
   if(accepts){stream.on('error',()=>res.destroy());stream.pipe(res)}
   closeStream(p);
   p.useRoster=m.roster===1;
   p.stream=stream;p.streamEnd=Date.now()+STREAM_MS;
   const expires=setTimeout(()=>{if(p.stream===stream)closeStream(p)},STREAM_MS);
   expires.unref();
   const cleanup=()=>{
    clearTimeout(expires);
    if(p.stream===stream){p.stream=null;p.streamEnd=0}
    if(accepts&&!stream.destroyed)stream.destroy();
   };
   res.once('close',cleanup);
   res.once('finish',cleanup);
   transmit(r,p,true);return;
  }
  case 'sync':return snapshot(r,p);
  case 'ping':{
   if(m.echo===undefined)return {ok:true,probe:probe(p.net)};
   measure(p.net,m.echo);
   return {ok:true,rtt:p.net.rtt===null?null:Math.round(p.net.rtt),ticks:p.net.ticks};
  }
  case 'leave':remove(r,p);return {ok:true};
  case 'keys':{
   if(r.phase!=='play'||r.paused||m.round!==r.round)return {ok:false};
   if(!Array.isArray(m.events)||m.events.length>16)return error('Invalid controls.');
   if(m.echo!==undefined)measure(p.net,m.echo);
   for(const ev of m.events){
    if(!ev||!Number.isSafeInteger(ev.seq)||ev.seq<=p.seq)continue;
    p.seq=ev.seq;
    const a=controls(ev),last=p.queue.at(-1),prior=last||p.pad;
    a.released=!!(prior.a&&!a.a||prior.b&&!a.b);
    if(last&&!last.released&&!last.tap&&!last.text&&!Object.values(last.press).some(Boolean)&&last.held===a.held&&keys.every(k=>a[k]===last[k])&&!a.tap&&!a.text&&!Object.values(a.press).some(Boolean))p.queue.pop();
    if(p.queue.length>=18)p.queue.shift();
    p.queue.push(a);
   }return {ack:p.seq};
  }
 }
 if(p!==r.host)return error('Only the host can change this.');
 if(m.t==='mode'&&r.phase==='lobby'){r.mode=Math.floor(cap(m.mode,Math.max(0,(r.game.modes?.length||1)-1)));push(r);return {ok:true}}
 if(m.t==='start'&&r.phase==='lobby')return start(r);
 if(m.t==='pause'&&r.phase==='play'&&r.players.length===1){
  r.paused=!!m.value;if(!r.paused)schedule(true);p.pad=controls();p.queue=[];push(r);return {ok:true};
 }
 if(m.t==='lobby'&&r.phase!=='lobby'){
   for(const pl of r.players){
    const save=snapshot(r,pl).s?.saveBuild;if(save&&r.game.sanitizeBuild)pl.profile.hoops=r.game.sanitizeBuild(save);
   }
   returnLobby(r,'');return {ok:true};
 }
 return error('Wait for the current round to finish.');
}
module.exports={C,rooms,byGame,action,removeUid};
