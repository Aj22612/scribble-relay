// Optional frame-accurate camera for the single ascent. All time inputs in seconds.
import {height} from './joins.mjs'
// The Long Way Up. Seconds are relative to the beginning of each chapter.
// An unwrapped world coordinate is used throughout, even at a scene boundary.
const {PI,sin,cos,max,min}=Math,T=PI*2
const names=['','Dawn Pier','Cloud Sea','High Blue','Relay Nine','Earthrise','The Tether','Red Limb','The Quarry','The Crossing','The Caldera','Drift Gardens','The Sleeper','Last Light']
const starts=[0,0,8,26,44,62,80,98,116,134,152,172,192,212,236]
const title=['','#ffce84','#fff1ab','#89e6ff','#72e3fd','#73ffd0','#ffcc82','#ff995e','#fcb45a','#4cf1e0','#ff9456','#66f4cc','#ffc45f','#ffda80']
const cl=x=>max(0,min(1,x)),sm=x=>cl(x)**2*(3-2*cl(x))
// Cubic Hermite keys with a monotonic limiter at sharp changes in speed.
function curve(A){
 let parts=A[0].slice(1).map((_,n)=>{
  let V=A.map(r=>r[n+1]),X=A.map(r=>r[0]),d=V.slice(1).map((v,i)=>(v-V[i])/(X[i+1]-X[i]))
  let m=V.map((v,i)=>i===0?d[0]:i===V.length-1?d[i-1]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]))
  return {V,m}
 })
 return t=>{
  let j=0;while(j<A.length-2&&t>A[j+1][0])j++
  let h=A[j+1][0]-A[j][0],p=cl((t-A[j][0])/h),v=1-p
  return parts.map(({V,m})=>V[j]*sm(v)+V[j+1]*sm(p)+h*p*v*(v*m[j]-p*m[j+1]))
 }
}
// Anchors in each local plate. The engine never switches between two ships.
const routes=[null,
 [[0,836,546],[7,836,546],[7.55,836,512],[8,833,436],[9.12,820,244]],
 [[3.1,811,786],[5,824,685],[8,889,475],[10.6,914,355],[13.4,890,269],[17,811,187],[18.7,810,137]],
 [[3.5,812,764],[6.4,864,714],[8.6,851,688],[10.3,767,667],[11.45,721,608],[13.2,743,430],[15,712,278],[17.6,608,181],[18.45,567,128],[19.7,622,22]],
 [[3.6,796,784],[6.3,797,697],[9.6,783,534],[13,818,391],[16,842,276],[18,849,173],[18.7,844,135]],
 [[3.6,865,784],[7,853,670],[10.6,790,549],[12.4,805,465],[15.6,876,274],[18,857,176],[18.7,845,131]],
 [[3.5,814,804],[7,762,636],[12.2,735,445],[16.4,782,251],[18.7,834,125]],
 [[3.5,876,791],[7,959,643],[9.6,986,543],[12.35,976,481],[14,946,433],[16.55,882,245],[18.7,853,151]],
 [[3.5,814,831],[6.95,819,702],[9.3,907,601],[11.7,978,497],[13.2,1004,409],[16.5,965,267],[18.7,874,132]],
 [[3.5,797,813],[5.5,811,533],[7,862,449],[9.7,970,405],[12,952,345],[14.1,835,226],[16.15,717,150],[18.8,862,129]],
 [[3.45,821,887],[7,888,719],[9,925,607],[12,948,455],[15,914,296],[19,840,157],[20.6,809,112]],
 [[3.5,746,873],[7,828,705],[12,825,501],[15,798,338],[19,883,187],[20.7,906,131]],
 [[3.5,980,878],[7,918,752],[10,862,571],[12,866,455],[16,847,251],[20,923,135],[20.6,926,97]],
 [[3.6,740,854],[7,833,730],[9,930,619],[11,1013,528],[13,1045,425],[16,1115,321],[18,1210,227],[19.59,1319,153],[20.35,1343,41],[21.45,1359,-171],[24,1364,-412]]]
// Focal point and viewport width. Each zone holds a wide establishing
// view and a closer encounter. All travel between them is continuous.
const shots=[null,
 [[0,836,482,1570],[2.5,836,501,1477],[5.7,831,474,1240],[7,833,437,1150],[8,836,383,1245]],
 [[4,805,548,1363],[7.4,738,490,1379],[9.7,781,437,1232],[13.7,929,428,1399],[18,863,411,1420]],
 [[4,802,537,1422],[7.9,719,512,1387],[11,851,497,1366],[14.55,1053,332,1143],[16.9,879,313,1080],[18,850,351,1218]],
 [[4,807,540,1397],[7.43,784,500,1302],[11.4,775,480,1230],[14.4,724,399,1194],[18,841,412,1427]],
 [[4,802,544,1411],[7,762,493,1386],[10.9,862,457,1545],[14.2,847,404,1415],[18,849,388,1349]],
 [[4,851,544,1411],[9,952,552,1344],[12.42,936,506,1297],[15,812,439,1448],[18,825,389,1354]],
 [[4,840,509,1494],[7.25,714,460,1418],[10.1,821,464,1342],[12.75,715,494,1411],[15.5,784,436,1394],[18,831,376,1322]],
 [[4,836,506,1504],[8.8,799,446,1421],[11.36,852,414,1192],[13.86,935,403,1107],[18,874,390,1371]],
 [[4,852,539,1399],[7,734,515,1444],[9.65,745,451,1328],[12.26,774,409,1090],[14.2,829,379,1168],[18,935,352,1233]],
 [[4,736,523,1414],[7.8,754,465,1452],[10.2,853,407,1299],[12.3,974,344,1210],[15.1,970,366,1285],[20,864,391,1377]],
 [[4,819,522,1458],[7.9,808,477,1516],[11.56,815,463,1440],[14.2,856,422,1444],[17.2,903,396,1391],[20,881,355,1228]],
 [[4,808,509,1496],[7.9,702,479,1329],[10.8,591,428,1084],[12.4,601,414,1047],[15,697,397,1315],[20,800,376,1329]],
 [[4,824,486,1595],[7.92,785,451,1431],[11.77,702,448,1323],[14.4,787,435,1329],[17.65,903,429,1511],[20.24,846,475,1640],[24,858,461,1612]]]
function init(height){
 let offset=[0,0]
 for(let j=1;j<13;j++)offset[j+1]=offset[j]-height(j)
 const path=curve(routes.slice(1).flatMap((r,i)=>r.map(([t,x,y])=>[t+starts[i+1],x,y+offset[i+1]])))
 const view=curve(shots.slice(1).flatMap((r,i)=>r.map(([t,x,y,w])=>[t+starts[i+1],x,y+offset[i+1],w])))
 function frame(z,f){
  let t=f/60,time=starts[z]+t
  let [x,y]=path(time),[cx,cy,w]=view(time),ahead=path(time+.38),back=path(time-.38)
  let pitch=.74*Math.atan2(ahead[0]-back[0],max(77,back[1]-ahead[1]))
  if(z===1&&time<7)pitch=0
  let bottom=offset[z]+941,top=offset[z]
  let joining=t<4&&z>1
  if(joining)bottom=offset[z-1]+941
  let h=w*9/16,ax=max(0,min(1672-w,cx-w*.5)),ay=max(top,min(bottom-h,cy-h*.5))
  const rel=(y-ay)/h,soft=x=>Math.log1p(Math.exp(x*36))/36
  y+=h*(soft(.257-rel)*(1-sm((time-229.4)/2.2))-soft(rel-.797))
  const origin=offset[joining?z-1:z]
  return {time,t,z,f,joining,width:w,x,y:y-origin,pitch,ax,ay:ay-origin,scale:(.85+.08*cl(1-(time-8)/5))*(1-.14*sm((time-229)/4))}
 }
 return {frame,offset}
}

const {frame,offset}=init(height)
const abs=Math.abs,sinF=Math.sin,frac=x=>x-Math.floor(x),hash=x=>frac(7426.798*sinF(x*89.7+7.525))
const stamp=(g,k)=>{for(let j=0;j<k.length;j++)g.addColorStop(j/(k.length-1),k[j]);return g}
function ink(c){
 const fill=(a,k,w)=>{if(a)c.fillStyle=a,c.fill();if(k)c.lineWidth=w,c.strokeStyle=k,c.stroke()}
 function shape(P,a,k,w=.64,closed=true){
  c.beginPath();c.moveTo(...P[0])
  for(let i=1;i<P.length;i++){let q=P[i];if(q.length===2)c.lineTo(...q);else if(q.length===4)c.quadraticCurveTo(...q);else c.bezierCurveTo(...q)}
  if(closed)c.closePath();fill(a,k,w)
 }
 function oval(x,y,r,s,a,k,w=.6,ang=0){c.beginPath();c.ellipse(x,y,abs(r),abs(s),ang,0,T);fill(a,k,w)}
 const line=(k,w,...P)=>shape(P,null,k,w,false)
 const grad=(x,y,u,v,...K)=>stamp(c.createLinearGradient(x,y,u,v),K)
 function glow(x,y,r,col,v,s=r){
  if(v<.002)return
  c.save();c.translate(x,y);c.scale(1,s/r);c.globalAlpha*=min(1,v)
  let g=stamp(c.createRadialGradient(0,0,0,0,0,r),[col,col+'71',col+'29',col+'0b',col+'00'])
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 const star=(x,y,r,col,s=r)=>shape([[x-r,y],[x-.12*r,y-s*.12],[x,y-s],[x+.12*r,y-s*.12],[x+r,y],[x+r*.12,y+s*.12],[x,y+s],[x-.12*r,y+s*.12]],col)
 return {shape,oval,line,grad,glow,star}
}

export {names,starts,offset}
export function at(seconds){
 const t=max(0,min(236-1/60,seconds))
 let z=1
 while(z<13 && t>=starts[z+1])z++
 return frame(z,Math.floor(60*(t-starts[z])+1e-7))
}
// 16:9 canvas. 'sections' is keyed by zone number and contains openSky objects.
// Keep the current sky and its immediate neighbour. Supply decoded hull and plume.
export function paintFlight(c,map,sections,seconds,hull,exhaust){
 const r=at(seconds),{z,f}=r,zone=sections[z],prev=sections[z-1]
 if(!zone || ((r.joining || z===12 && f<409) && !prev))return false
 if(z===12 && f>=240 && f<409 && prev.ready && !prev.ready(1439,f))return false
 const zoom=c.canvas.width/r.width
 function ship(ctx){
   if(z===12 && f>=240 && f<409) {
     ctx.save();ctx.translate(0,height(11));prev.crossing(ctx,f);ctx.restore()
   }
   if(z===1)smoke(r.time)
   rocket(r)
 }
 c.save()
 try{
   c.setTransform(zoom,0,0,zoom,-zoom*r.ax,-zoom*r.ay)
   if(r.joining)return map.rise(c,prev,zone,f/240,ship,z===12?f:undefined)
   return map.single(c,zone,ship)
 }finally{c.restore()}
function smoke(t){
 if(t<7||t>9.4)return
 let {glow,shape,oval}=ink(c)
 c.save()
 c.beginPath();c.rect(580,377,524,176);c.clip()
 let p=t-7
 glow(836,537,136,'#feae3a',.75*sm(p/.1)*(1-sm((p-.35)/.45)),22)
 for(let j=0;j<54;j++){
  let i=j%2?1:-1,u=(p-.48*hash(j))/(1.29+.52*hash(52+j))
  if(u<=0||u>=1)continue
  let r=6+(7+19*hash(j+310))*Math.sqrt(u),x=836+i*(13+(67+107*hash(70+j))*sm(Math.sqrt(u))),y=547-6*hash(j*.2)-u*(21+60*hash(j+.5))
  c.save();c.translate(x,y);c.globalAlpha=.75*sm(u/.1)*(1-sm((u-.35)/.65))
  let g=c.createRadialGradient(-i*.37*r,-.61*r,0,0,0,r*1.08)
  g.addColorStop(0,u<.3?'#ffefcc':'#fff4e0');g.addColorStop(.56,'#ffc9a8');g.addColorStop(.93,'#b683a4ce');g.addColorStop(1,'#b28ca400')
  oval(0,0,r*1.06,r*.91,g);c.restore()
 }
 c.restore()
}
function rocket(r){
 let {time,x,y,pitch,scale}=r
 let power=sm((time-7)/.19)
 c.save()
 if(time>=7&&time<7.5)x+=1.16*sin(time*121)*sin((time-7)*2*PI)
 c.translate(x,y);c.rotate(pitch);c.scale(scale,scale)
 if(power>0){
  let boost=sm((r.t+.29)/.92)*sm((4-r.t)/1.11)
  let length=power*(.93+.32*boost+.45*sm((time-230)/1.62)+.38*cl((8-time)/.6))
  let {glow}=ink(c)
  glow(0,6,29,'#ff9d32',.25*power,14)
  c.save();c.rotate(-.22*pitch)
  c.drawImage(exhaust,128*(r.f%60),0,128,256,-46,-15*length,92,184*length)
  c.restore()
 }
 c.drawImage(hull,0,41,856,1655,-39,-151,78,151)
 c.restore()
}
} 
