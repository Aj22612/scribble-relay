// Detail plates for the climb. All coordinates stay on the same grid as the
// paint. The contact points are the rim braces, left hoist, upper pit rail,
// seed-bank return pipes, bell shelf and lower lip of the broken stair.
const {sin,cos,abs,max,min,hypot,PI}=Math
const T=PI*2,ink='#0c0c23'
const spec={
 4:[6,47,608,339,985,745,.502,1],
 5:[650,24,596,373,-23,598,.433,1],
 8:[8,425,595,390,1318,278,.519,-1],
 10:[635,407,618,408,-46,798,.514,1],
 11:[7,827,606,409,-64,758,.54,1],
 13:[639,820,613,421,-71,832,.54,1]
}
export const hasRelief=n=>!!spec[n]
const ramp=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function frame(c,n){
 const [x,y,w,h,left,top,k,dir]=spec[n]
 c.save();c.translate(left,top);c.scale(k*dir,k)
 c.translate(-x,-y)
 c.lineCap='round';c.lineJoin='round'
 return [x,y,w,h]
}
const paths=new Map()
function pen(c){
 function line(d,edge,width=1,color){
   let p=paths.get(d)
   if(!p){p=new Path2D(d);paths.set(d,p)}
   if(color){c.fillStyle=color;c.fill(p)}
   if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
 }
 function glint(x,y,w,h,co,a){
   if(a<=0)return
   c.save()
   c.translate(x,y);c.scale(w,h)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,co);g.addColorStop(.23,co+'97');g.addColorStop(.57,co+'38');g.addColorStop(1,co+'00')
   c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a)
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function head(x,y,r,a){
   c.save();c.translate(x,y);c.scale(r,r);c.rotate(a)
   line('M-1 .29L-.9 -.6L-.45 -1L.53 -.89L1 -.22L.88 .59L0 1Z',ink,.28,'#aa5c3f')
   line('M-.86 -.56L-.44 -.88L.54 -.78','#ffdc8a',.22)
   line('M-.46 .25L.48 -.29','#361e3b',.26)
   c.restore()
 }
 function brace(x,y,a,b,w){
   c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x))
   const L=hypot(a-x,b-y)
   for(let [i,h,col] of [[-.63,1.26,ink],[-.48,.92,'#694855'],[-.45,.15,'#daa263'],[-.3,.48,'#412e49'],[-.28,.09,'#825558'],[.37,.06,'#89728a']]){
     c.fillStyle=col;c.fillRect(0,w*i,L,w*h)
   }
   for(let t=12;t<L-6;t+=32)head(t,w*.02,w*.15,t)
   for(let t of [3,L-3])head(t,.5,w*.46,t)
   c.restore()
 }
 function cord(d){
   line(d,ink,8);line(d,'#633e50',4);line(d,'#bf8661',1.4)
 }
 return {line,glint,head,brace,cord}
}
// Static shadows and riveted mounts are drawn once, when the adjoining
// section is queued. The new buildings sit below the foreground actors.
export function proof(c,n,sheet){
 const p=pen(c)
 if(n===4){
   p.brace(1039,859,1211,952,12);p.brace(1135,870,1211,951,8)
   p.brace(1141,914,1157,894,6)
   p.cord('M1161 884C1162 950 1202 965 1201 998Q1201 1026 1225 1021')
 }else if(n===5){
   p.brace(12,697,9,1094,13);p.brace(11,833,187,699,16)
   p.brace(12,794,113,703,7);p.brace(9,771,47,805,6)
   p.cord('M36 684C17 810 93 900 16 992')
   p.cord('M88 685C90 815 120 893 14 945')
   // Access ladder and its stand-offs share the main column.
   p.brace(11,771,30,771,6);p.brace(10,865,30,865,6)
   p.brace(10,970,30,970,6);p.brace(9,1065,30,1065,6)
   for(let u=0;u<2;u++){
     p.line('M18 713L14 1067M30 713L26 1067',u?'#bf7244':ink,u?1.8:4)
     c.save()
     for(let j=0;j<35;j++){
       c.translate(-.111,10)
       p.line('M18 706L30 706',u?'#d89554':ink,u?1.65:4.8)
     }
     c.restore()
   }
   p.brace(6,1050,28,1073,6)
   for(let a=0;a<4;a++){
     c.save();c.translate(11-a*.8,761+81*a)
     p.line('M-7 -3L-5 -6H5L9 -3V5L6 9H-5L-8 6Z',ink,1.3,'#705167')
     p.line('M-6 -3L-4 -4H4L7 -2','#edbb6c',1)
     p.head(0,1,4.6,a+.4);c.restore()
   }
 }else if(n===10){
   p.brace(76,981,160,911,9)
   p.cord('M106 945Q120 995 143 995Q179 995 179 1029')
   p.cord('M106 920Q115 984 155 983Q232 982 232 988')
 }
 if(n===10){
   for(let [x,y] of [[179,1026],[232,985]]){
     c.save();c.translate(x,y)
     p.line('M-7 -8L-2 -9L6 -8V2L9 4L7 7H-7L-8 5L-7 3Z',ink,2,'#7e4b44')
     p.line('M-4 -7V3M-7 4H6','#f6ba66',1.4)
     p.line('M2 -7V2','#341e39',3)
     c.restore()
   }
 }
 const r=frame(c,n)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(sheet,...r,...r)
 c.restore()
}
function grass(c,p,x,y,t,g,k){
 // A flexible strand rooted among the rock blades. A counterturn in
 // the tip takes its cue from the last half of each sweep.
 c.save();c.translate(x,y);c.scale(k,k)
 let wind=.17*sin(t*1.79+x*.1)+.31*g
 c.rotate(wind)
 p.line('M0 0Q-10 -13 -4 -32T-8 -61','#093e4b',3.7)
 p.line('M1 -2Q-9 -16 -3 -31T-7 -60','#74e4b7',1.64)
 c.save();c.translate(-8,-61);c.rotate(.22*cos(t*2.16+y)-.7*wind)
 p.line('M1 1Q-9 -4 -12 -18Q-3 -15 2 -6L7 -24Q13 -17 8 -6Q11 -13 18 -11Q16 -4 6 1Z','#205975',2.3,'#63e6b4')
 p.line('M-6 -9L2 0L7 -13L4 -1L12 -7','#fff6b9',2.8)
 p.glint(3,-4,20,20,'#5effd9',.22+.47*g)
 c.restore();c.restore()
}
export function lightPass(c,n,t,s,front,plate){
 if(!spec[n])return
 if(front){
   if(n===8){
     const r=frame(c,n)
     // The loaded wagon passes behind the arch and down the tunnel.
     c.clip(new Path2D('M-4 410H277L287 460L278 491L263 501L227 513L192 516L155 521L162 534L156 555L157 587L155 630L165 647L130 666L138 814H-4Z'))
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
     c.drawImage(plate,...r,...r)
     c.restore()
   }
   return
 }
 const [x,y,w,h,left,top,k,dir]=spec[n]
 const near=ramp(1-hypot(s.x-left-k*dir*w*.53,s.y-top-k*h*.55)/396)
 frame(c,n)
 const p=pen(c)
 const glow=p.glint,gleam=(a,b)=>max(0,cos(a))**b
 if(n===4){
   const roll=t*T/10
   const q=.45+.55*sin(roll*3-.6)
   for(const [x,y,f] of [[46,216,2],[138,207,1],[525,72,0]]){
     const r=gleam(roll*5-f*.73,9)+.43*near
     glow(x,y,51,51,'#ff7721',.08+.82*r)
     glow(x,y,14,10,'#ffefa5',r)
   }
   // A reflection climbs across the tessellated glass of each panel.
   for(let j=0;j<2;j++){
    c.save();c.translate(j*94,0)
    c.clip(new Path2D('M243 185L287 131L362 128L318 183Z'))
    c.translate(215+201*q,0)
    c.globalAlpha=.52
    p.line('M46 119L-16 194L5 194L68 119Z',null,0,'#a0e1ff')
    p.line('M41 117L-21 194','#fffdd2',3)
    c.restore()
   }
   glow(454,231,105,38,'#ff9d33',.17+.11*near+.07*cos(roll))
 }else if(n===5){
   // The light inside the far terminus follows the arrival of the car.
   const trip=(t+1.52)%12,dock=ramp((trip-3.04)/.65)*ramp((5.43-trip)/.81)
   glow(912,216,115,104,'#ff9b40',.13+dock*.53+near*.17)
   for(const [j,x] of [1205,1123,1051].entries()){
    const amp=gleam((trip-3.24)*T*1.48-j,7)*dock+.1*near
    glow(x,j===0?176:225,57,57,'#ff8b39',.17+amp)
    glow(x,j===0?176:225,11,10,'#fff3b5',amp)
   }
   for(let j=0;j<3;j++){
     glow(887+16*j,78,21,25,'#ffab46',.22+.42*gleam(T*t/6+1.2*j,3))
   }
 }else if(n===8){
   const run=t%12,inward=ramp((run-7.34)/1.34),outward=ramp((11.55-run)/1.29)
   const train=inward*outward
   glow(275,591,80,58,'#ff832a',.24+train*.54)
   glow(207,557,41,46,'#ff993e',.38+.16*sin(7*t)+.13*cos(t*4)+near*.3)
   glow(433,594,52,81,'#20ffd6',.08+near*.28)
 }else if(n===10){
   // The pressure wheel on the collapsed return line turns with the
   // seed bank's watering arm. Light moves down the five bell anthers.
   const u=t%8,valve=ramp((u-.9)/1.6)*ramp((7.4-u)/1.5)
   c.save();c.translate(749,590);c.rotate(valve*2.6)
   p.line('M-20 0L20 0M0 -20L0 20','#51263b',7)
   p.line('M-20 -1L20 -1M-1 -20L-1 20','#ffbd64',2)
   p.head(0,0,7,-valve)
   c.restore()
   const bells=[[1073,658],[1081,688],[1100,637],[1117,601],[1145,620],[1160,666]]
   for(let j=0;j<bells.length;j++){
     const q=.20+.43*gleam(t*T/4-1.9-j*.46,3)+near*.2
     glow(...bells[j],28,32,'#ff9836',q)
   }
   glow(811,594,50,67,'#00ffc4',.13+valve*.32)
 }else if(n===11){
   const sweep=.2+.6*gleam(t*T/12-2,2)
   glow(144,942,73,113,'#2be3bd',.28*near+sweep*.39)
   for(const [j,x] of [249,289,313,407].entries()){
     const pulse=near*.4+.52*gleam(t*T/6-1.45-j*.62,5)
     glow(x,[926,918,960,995][j],31,31,'#86ffbb',.21+pulse)
   }
   grass(c,p,322,1027,t,near,.71);grass(c,p,345,1026,t+1.5,near,.52)
   grass(c,p,475,1016,t+1,near,.76)
 }else if(n===13){
   // The keeper signals at 6.4 and 7.47 s, the lower crystal answers.
   const phase=t%15,reply=ramp(1-abs(phase-6.98)*3.2)+ramp(1-abs(phase-8.05)*3.2)
   glow(1037,1005,85,102,'#38ffa8',.15+near*.29+.71*reply)
   glow(1049,979,31,6,'#eeffe6',.8*reply)
   glow(1049,979,6,28,'#d2ffec',.88*reply)
   glow(870,855,105,40,'#ffa347',.06+.11*sin(t*.88)**2+.25*reply)
 }
 c.restore()
}
