// Depth is expressed in scene coordinates. Distant tracers barely follow the lens.
// Foreground flecks overtake it, track exhaust heat, then drift back to the wind.
import {clamp,smooth} from './instruments.mjs'
import {offset} from './camera.mjs'
const {PI,sin,cos,exp,abs}=Math
const mod=(x,m)=>x-m*Math.floor(x/m)
const rand=i=>mod(sin(i*17.135+9)*38642.347,1)
const colors=['','ffd297','ffdeb3','d6f7ff','89dcff','83f5c5','ffc58e','ffa968','ffbd71','77f6ff','ff9355','72ffdb','78eecc','ffd392']
// Reflective features. Coordinates refer to fixed fixtures in the film.
const glints=[[],
[[655,541,97,4],[834,547,99,5],[1024,542,107,4],[833,673,66,12],[587,560,23,3],[1100,560,23,3]],
[[410,858,149,76],[1174,831,206,88],[285,581,93,68],[1386,493,134,81]],
[[493,734,217,92],[1330,742,164,78],[1290,841,97,34]],
[[440,890,101,18],[1190,480,110,8],[1221,574,106,6],[387,765,83,3]],
[[224,551,122,7],[1401,722,137,6]],[[471,685,80,11],[1297,729,190,13],[1104,714,94,6]],
[[419,602,131,54],[1483,506,136,7],[1297,784,60,7]],[[423,482,124,5],[606,437,98,4],[1155,486,83,6],[1328,529,89,13]],
[[447,847,95,45],[339,706,55,115],[1415,689,108,17]],[[453,740,23,78],[934,397,159,9],[1208,257,110,12]],
[[409,742,82,34],[310,317,45,91],[1444,490,54,104]],[[464,527,82,37],[328,673,38,65],[1399,765,42,93]],
[[325,506,83,40],[1519,434,54,91]]]
function glow(c,x,y,w,h,color,alpha){
 if(alpha<.003)return
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=clamp(alpha)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'#'+color);g.addColorStop(.24,'#'+color+'a4')
 g.addColorStop(.62,'#'+color+'2c');g.addColorStop(1,'#'+color+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
export function atmosphere(seed=18){
 const dust=Array.from({length:96},(_,i)=>{
   const n=seed*.03+i*23,depth=.14+1.34*rand(n+20)
   return {x:rand(n)*1890,y:rand(n+1)*1090,d:depth,j:rand(n+2),v:rand(n+3),dx:0,dy:0}
 })
 // A separate foreground under tension at each industrial sky.
 const tether=[null,[0,69,183,-21],[1,42,112,-13],null,[1,63,215,-9],[0,42,142,-8],
   [1,88,258,-10],[1,54,178,-5],[0,63,211,-9],[0,54,123,-8],[1,64,187,-8]]
 function tick(c,s,front){
  const {z,x,y,t,power,scroll,drift,dt,velocity}=s
  const lamp=colors[z]
  const amount=s.previous?smooth((s.mix-.25)/.6):1
  const air=z<=3
  c.save()
  for(const it of dust){
   if((it.d>1)!==front)continue
   const speed=(air?30:9)*(it.v+.8)*it.d
   let u=mod(it.x+t*speed+sin(t*.39+it.x)*it.d*10-42*drift*it.d,1890)-109
   let v=mod(it.y-scroll*it.d-t*speed*.31+cos(t*.64+it.y)*6,1090)-74
   if(front){
    const q=(v-y),k=power*clamp(1-abs(u-x)/64)*clamp(1-abs(q-58)/98)
    it.dy=it.dy*exp(-dt*3)+dt*k*265
    it.dx=it.dx*exp(-dt*2)+dt*k*(u<x?-70:70)
    u+=it.dx;v+=it.dy
   }
   if(u< -13||u>1685||v< -14||v>958)continue
   const wind=sin(t*(.71+it.j)+it.x)
   const w=(.45+.89*it.v)*it.d
   const near=power*clamp(1-Math.hypot(u-x,v-y-44)/116)
   c.globalAlpha=clamp((air?.14:.22)+.12*wind+.22*it.j+.5*near)
   c.fillStyle=near>.18?'#ffce77':it.j>.35?'#'+lamp:'#eeffff'
   const h=w*(1+.42*it.v+velocity*it.d*2)
   c.fillRect(u-w/2,v-h/2,w,h)
   if(it.j>.87&&wind>.15){
     c.globalAlpha*=wind*.67;c.fillRect(u-w*1.7,v-w*.18,w*3.4,w*.36);c.fillRect(u-w*.16,v-h*1.86,w*.32,h*3.72)
   }
  }
  c.restore()
  if(!front){
    if(power>.001){
      const pulse=(.89+.07*sin(44*t)+.04*cos(83*t))*power
      const r=60+65*power
      glow(c,x,y+19,r,r*1.23,'ff9e53',pulse*.20)
      glow(c,x,y+21,36,54,'fff1aa',pulse*.36)
      // Light spills onto nearby mapped ledges, banks and glazing.
      for(const id of [s.previous,z]){
        if(!id)continue
        const shift=offset[id]-scroll
        for(const [ax,ay,w,h] of glints[id]){
          const A=ay+shift
          const f=clamp(1-Math.hypot(ax-x,A-y-40)/(249+w*.62))
          if(f<.02)continue
          glow(c,ax,A,w,h,'ffbc61',.85*pulse*f*f)
          glow(c,ax,A,w*1.24,h+22,'ff9848',.32*pulse*f*f)
        }
      }
    }
    return
  }
  // Low foreground hardware travels more than the distant fixtures. Each
  // cable enters anchored to the outer edge and leaves before the next dock.
  for(const id of [s.previous,z]){
    const rack=tether[id];if(!rack)continue
    const [side,width,start,anchor]=rack
    const shift=(offset[id]-scroll)*1.19
    if(shift< -365||shift>995)continue
    c.save();c.translate(side?1672:0,shift);c.scale(side?-1:1,1)
    const dx=drift*(side?22:-22)+sin(.74*t+id)*1.52
    const hook=width+dx,ends=start+37+sin(t*.65+id)*2
    const line=(a,b,clr,n)=>{
      c.beginPath();c.moveTo(-12,start-50+b)
      c.quadraticCurveTo(hook+11+a,ends+64+b,hook+a,ends+b);c.lineTo(hook-19+a,anchor)
      c.strokeStyle=clr;c.lineWidth=n;c.stroke()
    }
    line(12,-9,'#161326',3.8);line(13,-9,'#69607b',1)
    line(0,0,'#080d21',7);line(2,-1,'#564763',2)
    c.translate(hook,ends);c.rotate(-.13+sin(t*.65)*.03)
    for(const [u,v,w,h,col] of [[-9,-16,18,29,'#100e24'],[-6,-12,12,19,'#312b45'],[-11,-11,22,4,'#1d1c36'],[-10,-11,20,1,'#aa7a74'],[-9,3,18,4,'#080c21'],[-9,6,18,1,'#58405c'],[5,-8,1,8,'#8d626c']]){
      c.fillStyle=col;c.fillRect(u,v,w,h)
    }
    const led=clamp((sin(t*2.28+id)-.29)*2)
    c.fillStyle=led>.1?'#ffbd76':'#884849';c.fillRect(-3,-4,6,4)
    glow(c,0,-2,20,17,'ff723d',led*.62);c.restore()
  }
 }
 return {draw:tick}
}

// The nozzle is the ship's origin. Hull and the 60 cel jet are the shipped PNGs.
export function pioneer(c,s,hull,jet){
 const {x,y,power,angle,t,scale}=s
 const k=Math.floor(t*60+1e-6)%60
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
 if(power>0){
   c.save();c.rotate(-.22*angle)
   const r=.38+.66*power
   c.globalAlpha*=smooth(power*3)
   c.drawImage(jet,k*128,0,128,256,-46,-15*r,92,184*r)
   c.restore()
 }
 c.drawImage(hull,0,41,856,1655,-39,-151,78,151)
 if(power>.08)glow(c,0,1,23,9,'ffed96',power*.77)
 c.restore()
 if(s.z!==1&&s.previous!==1)return
 // Steam vents are tied to the platform, never to the rising engine.
 const pad=546-s.scroll
 if(pad>1020)return
 c.save()
 for(let i=0;i<36;i++){
   const f=mod(t/(1.08+rand(i)*.8)+rand(i+10),1)
   const r=(6+rand(i+66)*7)*(1+2*f)
   const u=836+(i%2?-1:1)*(29+f*(46+49*rand(9+i)))
   const a=sin(PI*f)**1.1*(.10+.28*power)
   glow(c,u,pad-2-f*(13+rand(i+31)*27),r,r*.65,'ffeed5',a)
 }
 c.restore()
}
