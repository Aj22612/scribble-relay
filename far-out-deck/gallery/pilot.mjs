import {flight,names} from '../Engine/pulse.mjs'
import {offset} from '../Engine/camera.mjs'

const {min,max,sin,cos,abs,exp,hypot,PI}=Math,T=2*PI
const clamp=(v,a,b)=>max(a,min(b,v)),mod=(v,d)=>((v%d)+d)%d
const damp=(a,b,g,t)=>a+(b-a)*(1-exp(-g*t))
const $=id=>document.getElementById(id),label=n=>String(n).padStart(2,'0')
const lastZone=names.length-1
const medal=n=>'/far-out-deck/ui/results/medal-z'+label(n)+'.png'
const query=Number(new URLSearchParams(location.search).get('zone'))
const firstZone=Number.isInteger(query)&&query>0&&query<=lastZone?query:1
const isDialog=()=>$('settings').open||$('log').open
const held=new Set(),seen=new Set(),fx=new RotorSound(),im=new Image()
im.src='/far-out-deck/gallery/kestrel.webp'
const version='farout.deck.landmarks.1'
try{
 for(const id of JSON.parse(localStorage.getItem(version)||'[]'))
  if(Number.isInteger(id)&&id>=1&&id<=lastZone)seen.add(id)
}catch{}
function save(){try{localStorage.setItem(version,JSON.stringify([...seen]))}catch{}}

// All navigation targets share the original 1672 by 941 camera coordinates.
const places=[
 [588,310,'First delivery','The hook hangs empty. A courier drone has the morning’s first parcel.'],
 [1180,445,'Cloud watch','Look between the balloons. The cloud whale only surfaces for a breath.'],
 [1282,485,'Hanging gardens','A ray slips past the island gardens, trailing a scatter of petals.'],
 [542,393,'Repair shift','The astronaut stays on a tether while the repair crew works on the panels.'],
 [397,700,'Eye of the storm','A spiral of clouds closes around the still water at its center.'],
 [1002,611,'Counterweight','Watch the little cabin ride the cable past the station windows.'],
 [534,325,'Firebird','The red planet goes dark behind the station. Watch for the phoenix.'],
 [348,456,'The ore run','Follow the ore drone back to the cut in the rock.'],
 [482,661,'End of the line','The tracks stop at the gap. A nautilus drifts across it.'],
 [997,383,'The broken hull','A scarlet hull hangs open, its cables trailing into the caldera.'],
 [328,410,'Crystal shore','Koi follow the ribbons of light along the crystal cliffs.'],
 [569,419,'The amber eye','The little fish keep working, even when the giant opens its eye.'],
 [1063,513,'The golden ring','A tiny probe follows the whale to the rim of the light.']
].map(([x,y,name,note])=>({x,y,name,note}))
const pads={1:{x:842,y:554,hw:215}}
const skids=39
let drag=null,boostPointer=null,paused=false,sound=false,loading=true
let expires=0,hinted=false,focusZone=0
const h={t:0,rotor:1.06,light:false,zoom:1,dir:1}
function reset(zone){
 Object.assign(h,{x:836,y:zone===1?379:455,zone,
  vx:0,vy:0,dir:1,tilt:0,power:.52,speed:0,air:1,roll:0,landed:false,
  tour:false,waiting:null,scroll:null,pending:null,travel:false,phase:'visit'})
}
reset(firstZone)

function glow(c,x,y,r,rgb,a,wide=1){
 c.save();c.translate(x,y);c.scale(wide,1);let g=c.createRadialGradient(0,0,0,0,0,r)
 for(let [q,m] of [[0,1],[.23,.65],[.67,.12],[1,0]])g.addColorStop(q,'rgba('+rgb+','+(a*m)+')')
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function line(c,x,y,X,Y,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill()}
function paintKestrel(c,s){
 if(!im.naturalWidth)return
 const t=h.t,air=h.air,pad=pads[h.zone]
 if(!h.travel&&pad&&abs(h.x-pad.x)<pad.hw+45){
   const d=pad.y-h.y-skids
   if(d>=0&&d<270)glow(c,h.x,pad.y,9+d*.045,'7,10,34',.87*(1-d/270),7.4)
 }
 c.save();c.translate(s.x,s.y+air*(3*sin(t*2.44)+.75*cos(t*3.4)))
 c.rotate(h.tilt);c.scale(.86*h.dir,.86)
 if(h.light){
  c.save();c.translate(42,22);c.rotate(.69+sin(t*.51)*.17)
  let g=c.createLinearGradient(0,0,525,0);g.addColorStop(0,'#ffffdca8');g.addColorStop(.37,'#fff6ba47');g.addColorStop(1,'#ffe58e00')
  c.fillStyle=g;c.beginPath();c.moveTo(0,-4);c.lineTo(525,-110);c.lineTo(525,110);c.lineTo(0,4);c.fill()
  glow(c,332,0,85,'255,238,182',.21,1.8)
  c.restore()
 }
 c.drawImage(im,-154.44,-49.2,220.56,102.72)
 // Three-bladed rotor projected onto the canted rotor disc. Sampled trails retain rotation at speed.
 function rotor(x,y,r,phase,tip,tail){
   c.save();c.translate(x,y);if(!tail)c.scale(1,.074)
   let width=tail?3.8:18
   for(let i=0;i<3;i++){
    const p=phase+i*T/3
    for(let j=5;j>0;j--){let a=p-j*.14
     line(c,0,0,cos(a)*r,sin(a)*r,width*1.45,'rgba(186,211,233,'+(.15-j*.02)+')')
     line(c,cos(a)*r*.89,sin(a)*r*.89,cos(a)*r,sin(a)*r,width*1.2,'#ffdc8530')}
    let dx=cos(p)*r,dy=sin(p)*r
    line(c,0,0,dx,dy,width*1.5,'#0a122c');line(c,0,0,dx,dy,width*.77,'#767b99')
    line(c,dx*.83,dy*.83,dx*.96,dy*.96,width*.83,tip)
    line(c,dx*.98,dy*.98,dx,dy,width*.85,'#ffefe1')
   }
   c.restore()
   circle(c,x,y,tail?4.8:5.3,'#0c1330');circle(c,x,y,3.5,'#6b6f91');circle(c,x-.45,y-.6,1.9,'#fff3dd')
 }
 rotor(-136,-2,25,-h.rotor*1.6,'#ff4734',true)
 rotor(0,-39,119,h.rotor,'#ffba17',false)
 if(h.light){glow(c,42,22,25,'255,251,185',1);circle(c,42,22,3.7,'#ffffee')}
 let flash=Math.pow(max(0,cos(t*6.1)),12);glow(c,-140,-35,18,'255,37,25',.38+flash*.62)
 circle(c,-140,-35,2.6+flash,'#fff8c6')
 if(h.roll>0)glow(c,38,3,27,'175,247,255',h.roll*1.8)
 c.restore()
}

// During a crossing, the map owns vertical motion. Horizontal steering and
// blade motion stay live when the pilot releases the climb control to hover.
const down=(a,b)=>Number(held.has(a)||held.has(b))
const boosted=()=>!!down('ShiftLeft','ShiftRight')||boostPointer!==null
function axes(){
 let x=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')+(drag?.ax||0)
 let y=down('ArrowDown','KeyS')-down('ArrowUp','KeyW')+(drag?.ay||0)
 let length=max(1,hypot(x,y))
 return [x/length,y/length]
}
function takeControl(){
 if(!h.tour)return
 h.tour=false;h.phase='visit';h.waiting=null
 if(h.pending){engine.go(h.zone);h.pending=null}
 $('status').classList.remove('on')
}
function scrollInput(){
 if(h.tour)return null
 return -axes()[1]*(boosted()?2:1)
}
function cruiseAxes(pass){
 if(pass){
  // Fly the gap between the curved horizon and the orrery. This is
  // cruise steering only. Manual pilots can still skim the surface.
  const arc=min(pass.from,pass.to)===6
  const aim=arc?943+60*sin(PI*pass.mix):836
  return [clamp((aim-h.x)/186,-1,1),0]
 }
 const spot=places[h.zone-1]
 let x=spot.x,y=spot.y
 if(h.phase==='visit'){
  if(hypot(h.x-x,h.y-y)<82){
   // Give each encounter time to play, with the helicopter off to one side.
   h.waiting??=h.t+(h.zone===1?6:10)
   h.phase='observe'
  }
 }
 if(h.phase==='observe'){
  if(h.zone===lastZone){
   // Drift into open sky, then turn to watch the whale and the ring.
   x=h.waiting-h.t>5?542:675;y=254
   if(h.t>=h.waiting){
    h.tour=false;h.vx=h.vy=0
    say('Last Light · Holding position',2.8)
    return [0,0]
   }
  }else{
   x+=spot.x<836?154:-154;y-=62
   if(h.t>=h.waiting)h.phase='climb'
  }
 }
 if(h.phase==='climb'){x=h.zone===6?943:836;y=60}
 return [clamp((x-h.x)/186,-1,1),clamp((y-h.y)/152,-1,1)]
}
function planCrossing(ay){
 const direction=ay<-.065?1:ay>.065?-1:0
 if(h.pending&&direction===Math.sign(h.zone-h.pending)){
  engine.go(h.zone);h.pending=null
 }
 if(!direction||h.pending||h.landed)return
 const dest=h.zone+direction
 if(dest<1||dest>lastZone)return
 const left=direction>0?h.y-185:756-h.y
 if(left<=0){
  h.pending=dest;engine.go(dest)
 }else if(left<300){
  engine.predict(dest,left/max(90,abs(h.vy)))
 }
}
function move(s,dt,pass,ax,ay){
 const fast=boosted()
 if(h.landed&&(abs(ax)>.045||ay<-.04))h.landed=false
 h.vx=damp(h.vx,h.landed?0:ax*(fast?812:414),6.8,dt)
 h.vy=damp(h.vy,h.landed?0:ay*(fast?558:300),7.7,dt)
 h.x=clamp(h.x+h.vx*dt,156,1516)
 if(h.x<=156||h.x>=1516)h.vx=0
 if(pass){
  if(!h.travel){
   h.crossY=h.y;h.landed=false;h.waiting=null;h.pending=null
   h.phase='visit';h.travel=true
  }
  const amount=clamp((s.scroll-offset[pass.from])/(offset[pass.to]-offset[pass.from]),0,1)
  h.y=h.crossY+(pass.to>pass.from?731-h.crossY:209-h.crossY)*amount
  h.vy=h.scroll!==null?clamp((s.scroll-h.scroll)/max(dt,.005),-560,560):0
 }else{
  if(h.travel){
   h.travel=false;h.vy=0;h.waiting=null;h.phase='visit'
  }
  const prevY=h.y
  const floor=h.zone===1?637:834
  h.y=clamp(h.y+h.vy*dt,107,floor)
  if(h.y<=107||h.y>=floor)h.vy=0
  const pad=pads[h.zone]
  if(pad&&abs(h.x-pad.x)<=pad.hw&&h.y>=pad.y-skids&&prevY<=pad.y-skids&&ay>=0){
   h.y=pad.y-skids
   if(!h.landed&&abs(ax)<.045){
    h.landed=true;h.vx=h.vy=0;fx.land()
    say('Landed at Dawn Pier',2.9)
   }
  }
  planCrossing(ay)
 }
 h.scroll=s.scroll
 if(abs(h.vx)>33&&Math.sign(h.vx)!==h.dir){h.dir=Math.sign(h.vx);h.roll=.23}
 h.roll=max(0,h.roll-dt)
 h.tilt=damp(h.tilt,h.landed?0:clamp(h.vx*.00039,-.225,.225)+sin(h.t*2.1)*.012,7,dt)
 h.speed=clamp(hypot(h.vx,h.vy)/930,0,1)
 h.air=damp(h.air,h.landed?0:1,9,dt)
 h.power=damp(h.power,h.landed?.12:.52+.28*h.speed+clamp(-h.vy/1850,-.18,.2),4.5,dt)
 h.rotor=mod(h.rotor+dt*T*(3.6+3.7*h.power),T)
}
function pilot(s,dt,pass){
 h.t=s.t
 h.zone=pass&&s.mix<.5?pass.from:s.z
 const [ax,ay]=h.tour?cruiseAxes(pass):axes()
 move(s,dt,pass,ax,ay)
 // Give the original local visitors the actual cockpit location and speed.
 Object.assign(s,{lamp:h.light,facing:h.dir,x:h.x,y:h.y,power:h.landed?0:.08+.13*h.speed,
   velocity:h.speed,drift:h.vx/812,angle:h.tilt,scale:.86})
 if(h.zoom>1)$('sky').style.transformOrigin=(h.x/16.72)+'% '+(h.y/9.41)+'%'
 fx.update(dt,{power:h.power,speed:h.speed,x:h.x/1672,zone:h.zone,paused:paused||loading||!document.hasFocus()})
 instruments()
}
function fail(error){
 console.error(error)
 loading=true;silence()
 const box=$('loading')
 box.classList.remove('done')
 box.querySelector('span').textContent='The sky could not load.'
 if(!box.querySelector('a')){
   const a=document.createElement('a')
   a.href='/far-out/explore?zone='+h.zone;a.textContent='Try again';box.append(a)
 }
}
function onEvent(e){
 if(e.type==='retry')say('Reconnecting to '+names[e.zone]+'…')
 if(e.type==='error')fail(e.message)
}
function say(msg,seconds=2,note=''){
 const box=$('status');box.replaceChildren(document.createTextNode(msg))
 if(note){let small=document.createElement('span');small.textContent=note;box.appendChild(small)}
 box.classList.add('on');expires=h.t+seconds
}
function clearKeys(){
 held.clear();drag=null;boostPointer=null;$('stick').style.display='none';$('boost').setAttribute('aria-pressed','false')
}
function silence(){
 fx.update(.02,{power:0,speed:0,x:.5,zone:h.zone,paused:true})
}
function pause(id){
 if(loading||isDialog())return
 clearKeys();silence();paused=true;engine.pause(true)
 if(id==='log'){
  $('count').textContent=seen.size+' / '+lastZone+' LANDMARKS'
  for(let [j,btn] of [...$('routes').children].entries()){
    btn.setAttribute('aria-current',String(j+1===h.zone));btn.classList.toggle('got',seen.has(j+1))
    btn.querySelector('span').textContent=(seen.has(j+1)?'✓ ':'')+places[j].name
    btn.querySelector('small').textContent=seen.has(j+1)?places[j].note:''
  }
 }
 if($('rocket'))$('rocket').href='/far-out?zone='+h.zone
 $('tour').firstChild.nodeValue=(h.tour?'Stop cruise ':'Cruise to Last Light ')
 $('zoom').firstChild.nodeValue=h.zoom>1?'Wide view ':'Close view '
 $(id).showModal()
 if(id==='log')$('routes').children[h.zone-1].scrollIntoView({block:'nearest'})
}
function close(){
 if($('settings').open)$('settings').close()
 if($('log').open)$('log').close()
 paused=false;clearKeys();document.activeElement?.blur?.();engine.pause(false)
}
async function skip(n){
 if(loading)return
 loading=true
 if(isDialog())close()
 clearKeys();silence()
 $('loading').querySelector('span').textContent=names[n]
 $('loading').classList.remove('done')
 $('status').classList.remove('on')
 hinted=true;reset(n)
 try{
  await engine.jump(n)
  loading=false;$('loading').classList.add('done')
 }catch(err){fail(err)}
}
function ui(){
 $('deck').classList.toggle('cinematic');if(isDialog())close()
}
function lamp(){
 h.light=!h.light;$('lamp').setAttribute('aria-pressed',String(h.light))
}
function audio(){
 const on=!sound
 sound=fx.enable(on)
 engine.sound(sound).catch(()=>{})
 if(on&&!sound)say('Sound unavailable in this browser')
 $('audio').setAttribute('aria-pressed',String(sound));$('audio').firstElementChild.style.setProperty('--i',sound?'0':'1')
}
function tour(){
 if(isDialog())close()
 clearKeys();hinted=true
 if(h.tour){takeControl();say('Hovering');return}
 if(h.pending){engine.go(h.zone);h.pending=null}
 h.tour=true;h.phase='visit';h.waiting=null
 say('Cruising to Last Light',2,'Steer to take over')
}
function zoom(){
 h.zoom=h.zoom>1?1:1.47
 $('sky').style.transform='scale('+h.zoom+')'
 if(isDialog())close()
}
function setZone(){
 const n=h.zone
 document.documentElement.dataset.act=min(5,Math.ceil(n/3))
 $('medal').src=medal(n)
 $('zoneNo').textContent='ZONE '+label(n);$('zoneName').textContent=names[n]
 $('find').textContent=places[n-1].name
 if(h.t>.3)fx.chime(n)
 focusZone=n
}
function updateText(id,value){let n=$(id);if(n.textContent!==value)n.textContent=value}
function instruments(){
 if(focusZone!==h.zone)setZone()
 const spot=places[h.zone-1],dx=spot.x-h.x,dy=spot.y+offset[h.zone]-h.scroll-h.y
 const dist=hypot(dx,dy)
 if(!seen.has(h.zone)&&dist<138&&!h.travel){
  seen.add(h.zone);save();fx.chime(h.zone)
  say(spot.note,4.4,seen.size===lastZone?'All '+lastZone+' landmarks logged':'')
 }
 const logged=seen.has(h.zone)
 $('needle').style.transform=logged?'none':'rotate('+Math.atan2(dx,-dy)+'rad)'
 $('tracker').classList.toggle('found',logged)
 updateText('record',logged?'LOGGED '+seen.size+'/'+lastZone:(Math.round(dist/10)*10).toLocaleString('en-US')+' m')
 updateText('meter',Math.round(max(0,pads[1].y-skids-h.scroll-h.y)).toLocaleString('en-US')+' m')
 $('boost').setAttribute('aria-pressed',String(boosted()))
 if(h.t>expires)$('status').classList.remove('on')
 if(hinted||h.t>5||expires>0)$('hint').style.opacity=0
}
for(let n=1;n<=lastZone;n++){
 const b=document.createElement('button'),m=document.createElement('img'),wrap=document.createElement('div')
 const name=document.createElement('b'),target=document.createElement('span')
 m.alt='';m.src=medal(n)
 name.textContent=label(n)+'  '+names[n];target.textContent=places[n-1].name
 wrap.append(name,target,document.createElement('small'));b.append(m,wrap);b.onclick=()=>skip(n)
 b.title=places[n-1].name;$('routes').append(b)
}
$('summon').onclick=()=>{
 close()
 const name=engine.summon()
 say(name?'Listening for '+name:'The air is still')
}
for(let id of ['where','tracker','map'])$(id).onclick=()=>pause('log')
$('pause').onclick=()=>pause('settings');$('lamp').onclick=lamp;$('audio').onclick=audio
$('goMap').onclick=()=>{close();pause('log')};$('tour').onclick=tour;$('hide').onclick=ui;$('zoom').onclick=zoom;$('restart').onclick=()=>skip(1)
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=close)
document.querySelectorAll('dialog').forEach(d=>{
 d.oncancel=e=>{e.preventDefault();close()}
 d.onclick=e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
})
$('boost').onpointerdown=e=>{e.preventDefault();$('boost').setPointerCapture(e.pointerId);boostPointer=e.pointerId;hinted=true}
$('boost').onlostpointercapture=$('boost').onpointercancel=$('boost').onpointerup=e=>{if(e.pointerId===boostPointer){boostPointer=null}}
const canvas=$('steer')
canvas.onpointerdown=e=>{
 if(loading||paused||drag||(e.button!==0&&e.pointerType==='mouse'))return
 e.preventDefault();canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,ax:0,ay:0,moved:false}
 const s=$('stick');s.style.left=drag.x+'px';s.style.top=drag.y+'px';s.firstElementChild.style.transform='none'
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y,r=Math.hypot(dx,dy)
 if(r>6){takeControl();hinted=true;drag.moved=true;$('stick').style.display='block'}
 let v=clamp((r-5)/55,0,1)/Math.max(1,r)
 drag.ax=dx*v;drag.ay=dy*v
 $('stick').firstElementChild.style.transform='translate('+drag.ax*34+'px,'+(drag.ay*34)+'px)'
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(drag&&drag.id===e.pointerId){
   if(!drag.moved&&e.type==='pointerup'&&$('deck').classList.contains('cinematic'))ui()
  drag=null;$('stick').style.display='none'
 }
}
canvas.oncontextmenu=e=>e.preventDefault()
const keys=new Set(['KeyW','KeyS','KeyD','KeyA','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'])
const hot={KeyL:lamp,KeyV:audio,KeyM:()=>pause('log'),KeyP:()=>pause('settings'),KeyH:ui,KeyZ:zoom,KeyR:()=>skip(1),Space:tour,Escape:()=>pause('settings')}
window.addEventListener('keydown',e=>{
 if(loading||e.ctrlKey||e.metaKey||e.altKey)return
 if(isDialog()){if(['KeyM','KeyP'].includes(e.code)&&!e.repeat)close();return}
 if(e.code==='Space'&&document.activeElement?.matches('button:focus-visible'))return
 if(keys.has(e.code)){e.preventDefault();if(!e.code.startsWith('Shift'))takeControl();held.add(e.code);hinted=true}
 else if(hot[e.code]&&!e.repeat){e.preventDefault();hot[e.code]()}
})
window.addEventListener('keyup',e=>{if(held.has(e.code)){held.delete(e.code)}})
window.addEventListener('blur',()=>{clearKeys();silence()})
document.addEventListener('visibilitychange',()=>{clearKeys();if(document.hidden){silence();if(h.tour)pause('settings')}})

const engine=flight($('sky'),{zone:firstZone,keyboard:false,pilot,paintShip:paintKestrel,scrollInput,onEvent})
Promise.all([im.decode(),engine.ready]).then(()=>{
 loading=false;$('loading').classList.add('done')
}).catch(fail)
