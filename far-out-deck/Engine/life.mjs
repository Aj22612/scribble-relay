// Transient visitors. World units are the same as the native sky plates.
// The camera and the game share a continuous clock. Local film loops never reset these tracks.
const {sin,cos,abs,PI,min,max,hypot,atan2,exp}=Math, tau=PI*2
const sat=u=>min(1,max(0,u)), smooth=u=>(u=sat(u),u*u*(3-2*u))
const navy='#101631', bone='#fff8dc', pearl='#cde9fc', coal='#120f23', gold='#ffb84d', ice='#64f3ff'
import {offset as origins} from "./camera.mjs"
// Small flocks and solitary visitors use independent clocks and different routes.
// [everyday, unusual, name on the log, typical duration, route height, altitude change, flock size]
const routes=[null,
 ['tern','heron','Tidewater heron',6.6,270,97,3],
 ['glider','marlin','Saffron sailfish',8.6,312,176,3],
 ['swift','tropic','Twin-tail tropicbird',7.6,285,195,3],
 ['bee','courier','Ninefold courier',9.1,490,126,1],
 ['luna','comet','Aurora swallowtail',10.9,341,126,2],
 ['scout','orrery','Orrery tender',9.5,442,160,1],
 ['ember','sun','Corona beetle',8.7,523,205,2],
 ['miner','geode','Amethyst nautilus',10.7,519,91,1],
 ['squid','nautilus','Cathedral nautilus',10.7,390,148,2],
 ['krill','lion','Caldera lionfish',9.6,330,121,3],
 ['bud','orchid','Orchid glasswing',11.1,494,170,2],
 ['bobtail','angler','Dream angler',11.9,424,94,2],
 ['sunfish','veil','Solstice veiltail',10.9,337,148,2]
]
function generator(seed){
 let n=2166136261
 for(const a of String(seed)) n=Math.imul(n^a.charCodeAt(0),16777619)
 return ()=>{n=n+0x6D2B79F5|0;let k=Math.imul(n^n>>>15,1|n);k^=k+Math.imul(k^k>>>7,61|k);return((k^k>>>14)>>>0)/4294967296}
}

export function atelier(){
 // Static contour paths are cached. Joints, feathers, appendages, fin rays and
 // projecting membranes are redrawn directly at the current instant.
 let c
 const ink=new Map()
 function fill(fill,stroke,width=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function shape(d,col,edge,width=1){
  let p=ink.get(d)
  if(!p){ink.set(d,p=new Path2D(d))}
  if(col){c.fillStyle=col;c.fill(p)}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
 }
 function dot(x,y,r,col,edge,w=1,h=r,a=0){
  c.beginPath();c.ellipse(x,y,r,h,a,0,tau);fill(col,edge,w)
 }
 function grad(x,y,X,Y,...colors){
  let g=c.createLinearGradient(x,y,X,Y)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function shine(x,y,r,col,alpha){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(.36,col+'65');g.addColorStop(1,col+'00')
  let a=c.globalAlpha;c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=a
 }
 function line(x,y,u,v,X,Y,col,w=1){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);fill(null,col,w)
 }
 function vane(x,y,u,v,X,Y,f,col,edge,w=.85){
  const d=f/(hypot(Y-y,X-x)||1),a=(Y-y)*d,b=(x-X)*d
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u+a,v+b,X,Y);c.quadraticCurveTo(u-a,v-b,x,y)
  fill(col,edge,w)
 }
 // Third-degree ribbon with a fine, tapered tip. Both edges inherit the
 // tension of the root, then bend through two progressively delayed pivots.
 function ribbon(x,y,X,Y,p,w,col,ed,amp=16){
  const dy=amp*.61*sin(p),ey=amp*sin(p-1.4),fy=amp*sin(p-2.67)
  const a=x+(X-x)*.39,b=x+(X-x)*.71,h=y+(Y-y)*.32+dy,k=y+(Y-y)*.83+ey
  c.beginPath();c.moveTo(x,y-w/2)
  c.bezierCurveTo(a,h-w*.71,b,k-w*.43,X,Y+fy)
  c.bezierCurveTo(b,k+w*.57,a,h+w*.47,x,y+w/2)
  fill(col,ed,.78)
  c.beginPath();c.moveTo(x,y+w*.17)
  c.bezierCurveTo(a,h-w*.05,b,k+w*.44,X,Y+fy)
  c.bezierCurveTo(b,k+w*.54,a,h+w*.52,x,y+w*.47)
  fill('#190b426a')
  c.beginPath();c.moveTo(x,y-w*.35)
  c.bezierCurveTo(a,h-w*.54,b,k-w*.2,X,Y+fy)
  fill(null,'#fffce9af',.71)
 }
 function eye(x,y,r,col,look=0,blink=1){
  const h=max(.07,blink)
  c.save();c.translate(x,y);c.scale(1,h)
  dot(0,.08*r,1.1*r,coal,coal,.64)
  if(h>.26){
   dot(0,0,.99*r,grad(0,-r,0,r,'#1d2049',col,bone))
   dot(.09*r,look*.24*r,r*.66,'#0a0b22')
   if(r>3){
    line(-r*.87,-r*.36,-r*.24,-r*1.38,r*.61,-r*.69,'#fff4c4',.74)
    line(-r*.35,r*.78,r*.65,r*.91,r*.8,0,col,.75)
    dot(.35*r,.36*r,r*.16,'#e5ffeb')
   }
   dot(-r*.24,-r*.37,r*.237,'#fffef7')
  }
  c.restore()
 }
 // A cut of light bounded by two quadratics. Short chips stay attached to
 // the parent piece, never to screen coordinates or to the animation clock.
 function cut(x,y,v,w,X,Y,col,b=1.5){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(v,w,X,Y)
  c.quadraticCurveTo(v,w+b,x,y);fill(col)
 }
 function hatch(x,y,w,h,n,dx,dy,ink,lw=.72){
  c.beginPath()
  for(let i=0;i<n;i++){
   const X=x+i*dx,Y=y+i*dy
   c.moveTo(X,Y);c.lineTo(X+w*(i%3===0?.66:1),Y+h)
  }
  fill(null,ink,lw)
 }
 // A frame bound to a moving bone. Ink the asymmetric contours and their
 // engraved markings in the same frame so a turn never detaches the detail.
 function joint(x,y,X,Y,length,width=1){
  c.save();c.translate(x,y);c.rotate(atan2(Y-y,X-x))
  c.scale(max(.01,hypot(Y-y,X-x)/length),width)
 }
 function chip(x,y,l,col){
  c.fillStyle=col;c.fillRect(x,y,l,.89)
 }

 // The primaries fold back at the wrist on the return. Split webs and
 // overlapping coverts break the outer scallop into individual feathers.
 function bird(a){
  const {kind:k,beat:p,time:t,alert:q}=a
  const blue=k==='heron',swift=k==='swift',silk=k==='tropic'
  const bank=.2*sin(t*2)+a.angle*.46
  const rest=(1-smooth((sin(t*1.49+a.phase)-.12)*4))*(1-q)
  const arch=1-(blue?.56:.82)*rest, tail=sin(t*3.4)*3+sin(p)*arch*2
  const white=blue?'#cef3ff':swift?'#91cfe9':'#fffbe3'
  const coat=blue?'#7bb3cc':swift?'#415d91':'#e3eff8'
  const shade=blue?'#3a5783':swift?'#27345a':'#9baacd'
  const dark=swift?'#161830':blue?'#1e3053':'#485478'
  const warm=swift?'#e69a6d':blue?'#a5adec':'#ffdbaf'
  function plume(sx,sy,ex,ey,width,base,edge,flip){
   joint(sx,sy,ex,ey,24,width*flip)
   shape('M-1 0C1 -2 6 -3 13 -2.4L12 -1.6L15 -2.3Q22 -1.7 24 -.7Q21 1.2 14 1.7L13 1L12 1.9Q6 3 -1 0Z',base,navy,.62)
   shape('M0 0Q13 -1.6 24 -.7L14 1.5L13 .7L12 1.8Q5 2 0 0Z','#11173463')
   cut(2,-1,10,-2.45,23,-.75,edge,1.45)
   line(2,0,11,-.5,21,-.64,swift?'#97c7ffbc':'#ffefc97a',.44)
   hatch(9,.1,2,1,3,2.5,-.17,'#17234089',.43)
   chip(12,-1.6,1.7,edge);chip(5,-1.2,1.46,'#ffffcf94')
   c.restore()
  }
  function wing(near){
   const side=near?1:-1
   const tilt=side*(.34+bank)
   const sweep=sin(p-.19)*arch,bent=max(0,cos(p-.4))*arch
   const f=near?1:.91
   const ex=-5-6*bent,ey=-5-16*(sweep-tilt)*f
   const wx=ex+12-16*bent,wy=ey-13*(sin(p-.43)*arch-tilt)*f
   const y=wy-(swift?27:blue?35:31)*(sin(p-.74)*arch-tilt*.84)*f
   const x=wx-(swift?38:blue?24:19)-sin(p-.66)*6-14*bent-12*(1-arch)
   const dir=wy<0?1:-1, tips=blue?9:swift?6:7
   const light=near?white:coat,mid=near?coat:shade,shadow=near?shade:dark
   const base=grad(1,-3,x,y,mid,shadow,dark,navy)
   c.beginPath();c.moveTo(9,-4)
   c.quadraticCurveTo(ex+6,ey,wx+4,wy)
   c.quadraticCurveTo(wx+3,wy+(y-wy)*.58,x,y)
   c.lineTo(x-6,y+(wy-y)*.44)
   c.quadraticCurveTo(ex-29,ey,-14,-2);fill(base,navy,1.4)
   for(let i=0;i<tips;i++){
    const r=i/(tips-1),cx=x-r*(blue?14:swift?5:10)-sin(r*PI)*(blue?10:5),
      cy=y+(wy-y)*(blue?r*.67:r*.84)+4.1*sin(p-i*.087)*r+side*r*3
    plume(wx+4-r*16,wy+(ey-wy)*r*.5,cx,cy,(blue?1.43:1.18)-.18*r,
      i<2?dark:swift?shade:blue?shadow:i<4?shade:mid,swift?white:i<2?shade:mid,dir)
   }
   for(let j=0;j<=6;j++){
    const u=j/6
    plume(5-16*u,-3,wx-22*u-3,wy+.35*(y-wy)-u*(wy-ey)*.76,1.35,mid,j===0?warm:light,dir)
   }
   // A continuous leading edge over the moving coverts.
   c.beginPath();c.moveTo(11,-4);c.quadraticCurveTo(ex+7,ey,wx+4,wy)
   c.quadraticCurveTo(wx+.5,wy+(y-wy)*.56,x,y)
   c.quadraticCurveTo(wx,wy+(y-wy)*.42,wx-5,wy)
   c.lineTo(wx-9,wy-(wy-ey)*.3)
   c.quadraticCurveTo(ex-6,ey,-12,-3)
   fill(grad(8,-4,wx,wy,shadow,mid,light),navy,.72)
   line(11,-4,ex+7,ey,wx+4,wy,light,1.35)
   line(wx+4,wy,wx+2,wy+(y-wy)*.56,x,y,swift?'#68acd7':warm,1.04)
   for(let i=0;i<4;i++){
    const u=.2*i
    cut(5-i*3,-4,ex-i*2,ey,wx-i*3-3,wy-(wy-ey)*u,shadow,dir*2.1)
   }
  }
  wing(false)
  if(blue)for(const i of [-1,1]){
   line(-12,1,-25,1,-46,tail+i*1.4,navy,2.25)
   line(-24,1,-37,tail-.35,-46,tail+i*1.4,'#96afc4',.68)
   line(-42,tail+i,-48,tail+i,-54,tail+i*2,'#ffad63',1.05)
   line(-46,tail+i,-49,tail+i,-51,tail+i*3,'#ffcf88',.7)
  }
  for(const i of [-1,1]){
   if(silk)ribbon(-19,0,-78,tail+4*i,t*4.1+.6*i,2.5,white,shade,6)
   plume(-10,0,-(blue?28:swift?42:39),tail+i*(swift?10:5),1.45,coat,white,i)
   plume(-9,0,-29,tail+i*2,1.18,shade,coat,i)
  }
  shape('M-30 -2L-22 -4L-24 -5L-15 -5Q-3 -12 9 -6L16 -6L20 -1C16 9 2 12 -13 5L-18 3L-17 2Z',
     grad(0,-10,0,9,white,coat,shade,warm),navy,1.5)
  shape('M-22 -2L-12 -5Q-5 -6 6 -3L12 -5L17 -3Q14 4 9 5L10 4Q5 8 -7 5L-3 4L-13 3L-9 2Z',swift?'#283857':white)
  shape('M-14 0L-2 -2L6 -2L0 0L4 1L-2 1L0 3L-8 1L-12 2Z',shade)
  cut(-10,4,1,9,14,3,warm,2.8)
  hatch(-4,3,2.1,1.6,4,2,.2,dark,.58)
  if(blue){
   shape('M5 3Q23 8 16 -3C9 -11 10 -19 24 -15L28 -10Q15 -12 20 -8C29 4 20 14 4 8L9 7L2 6Z',grad(13,-12,23,2,'#d0dbff','#597ba6',bone),navy,1.25)
   shape('M14 -10C12 -5 28 3 12 7Q17 7 20 4Q23 1 14 -10',shade)
   shape('M19 -16C8 -22 7 -11 -4 -9L4 -9L1 -6Q11 -8 18 -14Z',dark)
   cut(6,-11,14,-19,23,-16,white,1.6)
   hatch(16,-6,3,2,3,1.3,2.3,dark)
  }
  c.save();c.translate(blue?23:15,blue?-14:-5);c.rotate(.12*a.look)
  shape('M-9 2L-6 -2C-2 -9 8 -6 9 0L7 3L1 6L-3 7L-1 5L-6 5L-3 4Z',swift?'#dee7ef':white,navy,1.1)
  shape('M-8 2L-5 -1Q-2 -9 6 -4L8 -1L5 1L4 .4L-1 2L-4 1Z',blue?shade:silk?coat:navy)
  shape('M-7 1L1 -1L4 -3L7 -1L3 1Z',navy)
  cut(-4,-2,1,-7,6,-3,swift?'#4c6689':silk?bone:'#7892b9',2.1)
  const beak=blue?29:swift?13:silk?21:19
  joint(6,0,beak,blue?-1:1,13,blue?1.29:1)
  shape('M0 -1.8Q6 -1.8 13 0Q9 1 2 2L.3 1Z',silk?'#f24d38':'#f09a38',coal,.96)
  shape('M0 -1.4L9 -.5L1 0Z','#ffe78a')
  line(1,.3,5,.64,12,0,'#8a3529',.61)
  c.restore()
  eye(4,-.9,1.76,blue?gold:bone,a.look)
  c.restore()
  wing(true)
 }

 // Two independently flexing pairs of wings. The black vein network carries
 // thin pools of nacre, a broken painted border and asymmetric scale patches.
 function moth(a){
  const {kind:k,beat:p,time:t}=a, bug=k==='ember'||k==='sun'
  const floral=k==='bud'||k==='orchid',fire=k==='sun',train=k==='comet'||k==='orchid'
  const lit=bug?'#ffba46':floral?'#ffb3cd':'#64fbea'
  const mid=bug?'#e74c24':floral?'#d14e94':'#238fbe'
  const deep=bug?'#841f30':floral?'#6f2f88':'#33408d'
  const rim=bug?'#fff099':floral?'#ffe5ea':'#dafff4'
  const accent=fire?'#ffed76':bug?'#ff6833':floral?'#ffdb7a':'#c9f694'
  const ink=bug?'#42152d':'#201439'
  shine(-4,0,train||fire?59:44,lit,.13)
  function stigma(x,y,r,tilt){
   c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r)
   shape('M0 -10C9 -5 7 6 0 9C-6 8 -10 -2 0 -10Z',ink,accent,1.35)
   shape('M0 -7C4 -4 8 2 .2 7C-6 5 -6 -3 0 -7Z',grad(0,-5,3,7,lit,deep,mid),lit,.84)
   shape('M0 -5C4 -3 3 4 -1 4Q-4 2 0 -5Z',ink)
   shape('M-2 3L1 .5L2 -2L3 2L1 4Z',rim)
   dot(-2,-3,.87,bone)
   c.restore()
  }
  function wing(fore,side){
   const phi=p-(!fore?.56:0)
   const open=sin(phi)*.61+side*.51+.09*sin(t*1.5)
   const sweep=cos(phi)*.23-(fore?0:.18)
   if(!fore&&train){
    const rootY=31*open-side*1.9
    ribbon(-20-sweep*31,rootY,-77,-4+side*21,t*4+side*.6,5.7,grad(-20,0,-78,0,mid,lit,deep),rim,16)
    ribbon(-22-sweep*31,rootY,-82,7+side*20,t*3.3+side*.45,2.1,mid,lit,10)
   }
   c.save()
   c.transform(fore?1:.87,side*.08,-sweep,open,fore?8:0,0)
   if(side<0)c.globalAlpha*=.93
   const enamel=grad(-14,3,1,48,ink,deep,mid,lit,deep)
   const face=grad(0,6,-15,49,mid,lit,rim,mid,deep)
   const pearlwork=grad(-4,13,-1,42,rim,mid,deep)
   if(!fore){
    if(bug){
     shape('M2 -1C0 14 -13 32 -35 39L-33 35L-44 37L-41 29Q-46 19 -28 12L-29 15Q-15 5 2 -1Z',enamel,ink,1.42)
     shape('M-1 1L-24 16L-40 26L-34 26L-39 33L-20 26L-24 31Q-9 23 -1 1Z',face,lit,.9)
     shape('M0 2Q-15 21 -35 34M-26 29L-28 19L-40 25M-17 22L-17 14L-10 17M-12 17L-22 23',null,deep,.98)
     hatch(-37,34,3,-4,4,4,-2,rim)
    }else{
     shape(floral?'M2 1Q-2 20 -16 37Q-25 50 -30 40Q-43 46 -40 32Q-51 28 -43 21Q-49 17 -38 13Q-21 5 2 1Z':
      'M1 0Q0 20 -11 32L-11 36Q-15 41 -23 39L-34 49L-34 39Q-41 39 -40 31Q-51 19 -33 13L-22 9Z',enamel,ink,1.35)
     shape('M0 1Q-12 17 -24 17Q-32 17 -39 24Q-37 14 -22 12L-14 8L-18 12Z',face,rim,.72)
     shape('M-3 6Q-13 24 -32 29L-35 35L-24 33L-26 38L-17 33L-15 36Q-5 24 -3 6Z',grad(-3,9,-26,36,deep,mid,lit),ink,.85)
     shape('M-2 5L-19 20L-34 23M-18 20L-24 32L-31 37M-15 18L-20 27L-17 33M-22 14L-33 14L-42 19',null,deep,.9)
     shape('M-40 23Q-38 37 -25 38L-32 42L-33 37L-38 36Z',ink)
     stigma(-24,26,.78,.63)
     for(let j=0;j<5;j++)dot(-38+j*5,29+7*sin(.58*j),j===2?1.6:1.1,accent,ink,.46)
     cut(-8,6,-32,9,-41,22,rim,2.8)
    }
   }else if(bug){
    shape('M1 -1Q10 18 1 36L-1 34Q-3 42 -11 45L-10 42Q-21 53 -32 54L-34 49Q-32 19 1 -1Z',enamel,ink,1.62)
    shape('M-1 2C6 11 2 32 -4 34L-4 29L-13 41L-12 38L-29 51C-23 32 -19 20 -1 2Z',
     grad(-4,8,-17,45,lit,mid,'#ffba38',rim),accent,.9)
    shape('M0 5C-5 22 -10 33 -28 49M-3 16L-15 22L-23 37M-11 32L-10 22L-5 29L-1 17M-19 41L-20 33L-15 23M-5 14L1 17',null,deep,1.09)
    shape('M-32 52Q-34 29 -2 1Q-21 20 -24 30L-30 48Z',lit,mid,.71)
    cut(-28,40,-24,21,1,0,rim,2.8)
    shape('M-6 19L-8 22L-5 27L-4 23ZM-15 28L-18 33L-15 36L-13 33ZM-23 36L-27 42L-22 39Z',rim)
    shape('M-23 43L-19 40L-18 43L-23 46L-26 46ZM-10 38L-6 31L-6 36Z',deep)
    for(let j=0;j<4;j++)dot(-26+6*j,47-5*j,1.35,rim,deep,.66)
    hatch(-30,48,1,-3,4,4,-3,ink,.82)
    hatch(-24,32,1,-3,4,3,-4,rim,.78)
   }else{
    shape(floral?'M0 -1C13 10 22 28 18 43Q22 51 14 50Q11 60 4 54Q-4 62 -7 53Q-16 56 -15 45Q-23 42 -19 34L-21 31Q-16 13 0 -1Z':
     'M0 -1Q16 12 16 39L20 58L11 53L8 55L1 50L-3 51L-8 46Q-18 46 -18 36L-22 34C-23 22 -11 11 0 -1Z',
     enamel,ink,1.53)
    shape('M0 2Q11 14 13 36L8 31L9 36L3 31L1 12L-3 25L-7 28L-16 27Q-9 9 0 2Z',face,rim,.83)
    shape('M1 3Q16 15 16 44L12 39L13 31L10 27L9 19Z',lit,deep,.78)
    shape('M-1 6Q-3 17 -3 21L-9 30L-15 32L-16 27L-10 20Z',pearlwork,ink,.86)
    shape('M-17 30Q-8 25 -5 31L-4 36Q4 38 8 34L13 42Q4 50 -8 42L-14 42Z',ink)
    shape('M-16 33L-8 31L-10 38L-13 37ZM-8 35L-4 38L-5 41L-9 39ZM-3 39L1 39L0 44L-3 42ZM3 39L7 37L10 42L6 44Z',lit)
    shape('M0 3L1 17L9 24L9 32L12 37M-2 9L-12 22L-15 20M-8 19L-5 28L-11 35M5 12L4 18L13 24M7 33L11 28L16 36',null,deep,1.02)
    shape(floral?'M-15 44Q-15 53 -7 49Q-4 59 4 51Q11 57 13 49L16 45Q7 52 -2 46L-7 47Z':'M-15 40Q-5 50 12 45L18 54L9 50L7 52L0 47L-3 48Z',deep,rim,.78)
    for(let i=0;i<6;i++){
     const x=-12+5.05*i,y=43+5.03*sin(i*.45)+1.02*i-(floral?0:5)
     dot(x,y,1.28,bone,deep,.58,1.82,.32)
    }
    stigma(-.7,26,1.07,-.24)
    cut(0,0,17,18,15,45,rim,2.7)
    hatch(6,17,2,1.5,4,1.2,3,lit,.84)
    hatch(-11,18,2.2,1.45,5,1.28,-1.15,rim,.73)
    shape('M-5 11L-1 9L-4 16L-7 18ZM3 15L5 20L3 19ZM-15 25L-12 26L-14 29Z',bone)
    if(train){
      cut(-10,15,2,6,10,20,accent,1.95)
      hatch(-11,17,1.74,1.4,4,2.4,-1.18,deep,.76)
    }
   }
   c.restore()
  }
  for(const side of [-1,1])for(const fore of [0,1])wing(fore,side)
  // The velvety thorax covers the wing roots. Each abdominal plate carries
  // a separate band of reflected colour on its rounded leading edge.
  for(let i=5;i>=0;i--){
   const X=-4.65*i+4,Y=.12*i*i*sin(t*3.1-i*.33)
   c.save();c.translate(X,Y);c.scale(1,1-i*.093)
   shape('M-6 0L-3 -5L3 -6L6 -3L5 4L-2 6L-5 4Z',grad(0,-6,0,6,lit,mid,deep,ink,mid),coal,.91)
   shape('M-4 -3L0 -5L3 -4L1 -3L2 -1L-2 -1Z',lit)
   cut(-3,-5,-.5,-7,3,-5,rim,2.7)
   chip(-2,2.6,1.5,accent)
   c.restore()
  }
  for(const i of [-1,1]){
   const u=i*(9+3*sin(p-.4))
   if(bug){
    joint(6,0,-25,u,32,i)
    shape('M0 0Q5 11 17 12L22 11L21 10Q29 8 33 1L26 3L29 0Q21 4 14 2L5 -2Z',
     grad(0,0,0,12,ink,deep,mid,lit),ink,1.07)
    shape('M3 1L10 6L19 7L26 5L19 9L14 10L8 8Z',fire?rim:gold)
    hatch(10,4,3,4,3,5,0,ink,.89)
    cut(2,1,13,19,31,3,lit,1.9)
    c.restore()
   }
   const j=6+1.7*sin(p*.42+i)
   line(6,i*3,j,i*9,-3,i*10,ink,2.25)
   line(6,i*3,j,i*9,-3,i*10,accent,.95)
   line(-3,i*10,-5,i*13,-13,i*13+sin(p*.61),lit,.9)
   const wx=28+sin(t*3+i)*3,wy=i*11+sin(t*4+i)*3
   line(11,-1,18,i*10,wx,wy,ink,2)
   line(11,-1,18,i*10,wx,wy,rim,.82)
   vane(wx-4,wy-i,wx,wy,wx+2,wy+i,1.86,accent,ink,.56)
  }
  shape('M-1 -1L2 -4L1 -6L6 -6L7 -8L11 -6Q18 -6 17 1Q16 6 10 6L7 8L6 5L1 5L3 3Z',
    grad(8,-7,9,7,rim,mid,deep,ink),ink,1.24)
  shape('M2 -2L6 -6L10 -5L7 -2L8 2L5 0L5 3Z',lit)
  hatch(3,-3,1,1.6,3,2,-.8,rim)
  if(fire){
   shape('M10 -4Q23 -8 29 -19L29 -14L33 -15Q23 -3 14 -2Z',mid,lit,1)
   shine(-24,0,19,'#ff8227',.39)
  }
  eye(13,-1.9,3.55,accent,a.look)
  cut(10,3,13,6,17,.4,lit,1.75)
 }

 function fish(a){
  const {kind:k,beat:p,time:t}=a
  const sail=k==='marlin',flier=k==='glider',lion=k==='lion',angler=k==='angler',
    veil=k==='veil',sun=k==='sunfish',day=veil||sun,dart=sail||flier
  // Dorsum, shadow, body, ventral reflection, backlight, fins and edge.
  const [ink0,shade,coat,belly,flash,fin,rim]=sail?
   ['#121d4c','#163673','#348eb5','#e3ebf3','#95f7ff','#d66b26','#ffdf6f']:flier?
   ['#151939','#193874','#297ead','#c7f7fd','#80f6ff','#3daed9','#bbefff']:lion?
   ['#340f28','#7e2035','#da4a29','#ffe4ab','#ffeabe','#e65025','#ffcb84']:angler?
   ['#070c23','#26204b','#345782','#5184a7','#80fff4','#265676','#94ffdc']:veil?
   ['#461432','#ac2627','#ec692d','#ffed9e','#fffad0','#fc862c','#ffe68d']:
   ['#341930','#9c3c28','#e49b45','#ffeed0','#fffcc9','#ee7036','#ffcb72']
  const wave=i=>sin(p-i*.78)*i*i*.19,cy=wave(6),fy=wave(7),pulse=.5+.5*sin(p-.56)
  if(day||angler)shine(-10,0,70,rim,.14)
  // The drawings below give each ray its own insertion, tip and curvature.
  // The web grows between the rays. Their tips drag behind their roots,
  // folding the thin outer margin into a row of cupped, translucent bays.
  function web(rays,phase,breathe,hue,depth=1,mark=0){
   const count=rays.length
   const ribs=rays.map(([x,y,u,v,curl=0],i)=>{
    const lag=phase-i*.39
    const X=u+breathe*sin(lag)*.53,Y=v+breathe*cos(lag)
    const r=hypot(X-x,Y-y)||1,f=(curl+breathe*sin(lag-.9)*.32)/r
    const mx=(x+X)*.5+(Y-y)*f,my=(y+Y)*.5-(X-x)*f
    return [x,y,mx,my,X,Y]
   })
   const near=ribs[0],far=ribs[count-1]
   c.beginPath();c.moveTo(near[0],near[1]);c.quadraticCurveTo(...near.slice(2))
   for(let i=1;i<count;i++){
    const [, , , ,X,Y]=ribs[i-1],[x,y,,,U,V]=ribs[i]
    const pull=mark===2?(i%2?.36:.49):.08+.09*(i%3)
    c.quadraticCurveTo((X+U)*.5*(1-pull)+pull*x,(Y+V)*.5*(1-pull)+pull*y,U,V)
   }
   c.quadraticCurveTo(far[2],far[3],far[0],far[1])
   for(let i=count-2;i>=0;i--)c.lineTo(ribs[i][0],ribs[i][1])
   c.closePath();fill(hue,ink0,1.08)
   c.save();c.clip()
   for(let i=0;i<count;i++){
    const [x,y,m,n,X,Y]=ribs[i]
    // The per-ray dark half and bright half move together.
    const [,,, ,U,V]=ribs[(i+1)%count]
    if(i+1<count){
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,X,Y)
     c.lineTo((X*2+U)/3,(Y*2+V)/3);c.quadraticCurveTo(m+(U-X)*.24,n+(V-Y)*.24,x,y)
     fill(i%2?'#110a314d':'#2a0c3638')
    }
    line(x,y,m,n,X,Y,shade+'d0',depth*2.25)
    line(x,y,m+.3,n+.32,X,Y,i%3===0?bone:rim,depth*(i===0?1.5:.82))
    const at=u=>[x*(1-u)**2+m*2*u*(1-u)+X*u*u,y*(1-u)**2+n*2*u*(1-u)+Y*u*u]
    if(i<count-1&&mark!==2){
     // A reflected glint across each fold, broken at the ray. The
     // travelling highlight tightens when the fin turns edge on.
     const v=.48+.12*sin(phase*.7-i*.33)
     const [ax,ay]=at(v),[ex,ey]=at(v+.14),[fx,fy]=at(v+.23)
     const wx=(U-X)*v,wy=(V-Y)*v
     c.beginPath()
     c.moveTo(ax+wx*.12,ay+wy*.12);c.lineTo(ex+wx*.61,ey+wy*.61)
     c.lineTo(fx+wx*.35,fy+wy*.35);c.lineTo(ex+wx*.3,ey+wy*.3)
     fill(rim+'9d')
     if(i%2===0&&mark)line(ax+wx*.24,ay+wy*.24,ax+wx*.35,ay+wy*.35,ax+wx*.52,ay+wy*.52,bone,.76)
    }
    if(i<count-1&&mark){
     const [h,j]=at(.57),[bx,by]=at(.82)
     line(h,j,m*.27+X*.73+(U-X)*.15,n*.27+Y*.73+(V-Y)*.15,X+(U-X)*.43,Y+(V-Y)*.43,rim+'bc',.58)
     if(mark===2){
      for(const z of [.44,.68,.86]){
       const [qx,qy]=at(z)
       dot(qx,qy,1.06,ink0+'f0',0,0,3.4,atan2(Y-y,X-x))
       dot(qx+.8,qy-.45,.65,flash)
      }
     }else{
      const u=bx+(U-X)*.33,v=by+(V-Y)*.33
      dot(u,v,i%2?1.32:1.7,ink0,rim,.67,1.12,atan2(Y-y,X-x))
      if(i%2===0)dot(u+.32,v-.35,.72,flash)
     }
    }
   }
   c.restore()
   for(const i of (mark===2?ribs.keys():[0,count-1])){
    const [x,y,m,n,X,Y]=ribs[i]
    line(x,y,m,n,X,Y,ink0,mark===2?2.3:1.65)
    line(x,y,m,n-.45,X,Y-.24,i?rim:bone,mark===2?1.25:.91)
   }
  }
  // Caudal joint. The fork and the paired silken trains share a peduncle.
  c.save();c.translate(-35,cy);c.rotate((cy-fy)*.021)
  const tailTint=grad(0,0,-28,3,ink0,fin,rim+'ae',shade+'c3')
  if(veil){
   for(const d of [-1,1]){
    c.save();c.scale(1,d)
    web([[1,2,-72,28,13],[1,1,-63,23,9],[1,1,-59,17,8],[1,.4,-52,15,4],[0,0,-48,7,2],[0,-1,-39,-2,-2]],p*.63+d,5.4,
     grad(-2,0,-68,14,shade,'#ea5133','#ffae46ee','#fff994a0','#b34540b7'),1,1)
    c.restore()
   }
   for(let i=-1;i<=1;i++)ribbon(0,0,-70-abs(i)*8,i*29-cy,p*.63+i,2+.6*i,fin,rim,18)
  }else if(dart){
   for(const d of [-1,1]){
    c.save();c.scale(1,d*(sail?1:d===1?1.08:.71))
    web([[2,2,-20,23,-1],[1,2,-20,17,-3],[0,1,-18,12,-4],[0,0,-16,6,-2],[0,-1,-12,-.4,-1]],p-d,1.05,tailTint,.75)
    c.restore()
   }
  }else if(sun){
   // A short clavus of interlocking rays instead of a fork.
   web([[8,-5,-8,-15,3],[4,-3,-10,-10,1],[1,-2,-12,-5,-1],[1,1,-10,0,-2],[1,2,-11,5,2],[4,3,-8,10,-1],[8,5,-7,14,-3]],
     p-1,2,grad(5,1,-12,0,shade,fin,rim,shade),.9)
  }else{
   web([[2,-1,-21,-18,6],[0,-2,-26,-11,3],[0,-1,-24,-4,0],[0,1,-26,2,-3],[0,2,-24,9,-6],[2,2,-17,17,-6]],
     p-1.1,3.4,tailTint,.92,lion?2:1)
  }
  c.restore()
  const sailcloth=grad(5,-8,-2,-45,ink0,shade,fin,rim+'e8',shade)
  if(sail){
   web([[15,-6,13,-46,10],[10,-6,5,-43,8],[6,-6,-3,-45,7],[3,-7,-12,-39,6],
    [-1,-7,-20,-40,5],[-5,-5,-27,-36,4],[-9,-5,-32,-30,3],[-13,-3,-34,-21,4],[-20,-2,-34,-10,2],[-26,0,-34,-5,1]],
    p,2.7,sailcloth,1,1)
   vane(-20,2+wave(3),-25,9+wave(4),-30,10+wave(5),4,fin,ink0)
  }else if(lion){
   web([[19,-8,16,-32,-1],[14,-8,8,-41,2],[9,-8,1,-45,3],[6,-9,-5,-47,3],[2,-8,-14,-43,5],[-2,-9,-23,-44,5],[-8,-8,-31,-38,5],[-12,-6,-38,-31,3],[-18,-4,-40,-23,4],[-23,-2,-37,-13,4]],
    p,2.8,sailcloth,1.08,2)
  }else if(angler){
   web([[8,-13,0,-29,6],[5,-10,-8,-27,5],[0,-11,-16,-29,4],[-6,-8,-22,-22,2],[-11,-5,-30,-16,2],[-19,-4,-34,-9,3]],
    p,2,sailcloth,.95,1)
  }else if(day){
   for(const d of [-1,1]){
    c.save();c.scale(1,d===1?-1:veil?.78:.96)
    const end=sun?-17:-49
    web([[14,-7,-2,sun?-35:-28,9],[9,-8,-12,sun?-44:-35,7],[5,-9,end,sun?-39:-37,7],[0,-8,end-1,-27,3],[-4,-6,end-6,-20,4],
      [-10,-4,sun?-29:-38,-15,5],[-15,-2,-34,-6,3]],p+d,3.2,
      grad(-2,-7,-16,-35,ink0,shade,fin,rim+'df',fin+'75'),.89,1)
    c.restore()
   }
  }else{
   web([[2,-4,-12,-17,3],[-3,-5,-15,-14,2],[-9,-3,-21,-11,1],[-15,-2,-24,-6,1]],p,1.7,sailcloth,.88)
   web([[5,0,-28,17,-7],[3,0,-38,17,-5],[2,0,-31,11,-4],[0,0,-23,5,0]],p-.36,4,tailTint,.88)
  }

  // Head, back and belly are a single unbroken line. Only the spine
  // behind the gill cover follows the travelling caudal flexion.
  const back=angler?21:dart?10:sun?20:15
  c.beginPath();c.moveTo(-37,cy-3)
  c.bezierCurveTo(-27,cy-3,sun?-28:-21,-back*.47+wave(3),-13,-back*.69+wave(1))
  if(angler){
   c.bezierCurveTo(-5,-21,6,-23,16,-19)
   c.quadraticCurveTo(22,-23,27,-17)
   c.lineTo(28,-13);c.lineTo(34,-10);c.lineTo(33,-7)
   c.lineTo(40,-4);c.lineTo(36,3);c.lineTo(32,14)
   c.bezierCurveTo(26,21,10,24,-2,18)
   c.lineTo(-6,18);c.lineTo(-10,14);c.lineTo(-14,13)
  }else if(dart){
   c.bezierCurveTo(-2,-10,13,-12,23,-8)
   c.quadraticCurveTo(32,-4,36,-1)
   c.lineTo(38,1);c.lineTo(33,2);c.lineTo(32,4)
   c.bezierCurveTo(22,10,5,12,-14,6)
  }else if(lion){
   c.quadraticCurveTo(-1,-18,17,-15);c.lineTo(23,-17)
   c.lineTo(27,-14);c.lineTo(28,-10);c.lineTo(37,-5);c.lineTo(35,-2)
   c.quadraticCurveTo(44,2,32,7)
   c.bezierCurveTo(26,14,5,19,-14,10)
  }else{
   c.bezierCurveTo(2,-back*1.32,18,-back*1.11,25,-back*.68)
   c.quadraticCurveTo(32,-5,32,-2)
   c.lineTo(36,-1);c.lineTo(33,1);c.lineTo(35,3)
   c.bezierCurveTo(25,back*.93,8,back*1.49,-14,back*.64)
  }
  c.bezierCurveTo(sun?-28:-23,back*.33+wave(3),-30,cy+3,-37,cy+3)
  c.quadraticCurveTo(-39,cy,-37,cy-3);c.closePath()
  fill(grad(2,-back,0,back,flash,coat,shade,ink0,coat,belly,angler?shade:bone),ink0,1.66)
  c.save();c.clip()
  // Deep blue crescent beneath the ridge, then a broken rim of reflected sky.
  shape('M-35 -12L-17 -16L8 -23L18 -21L14 -14L9 -13L12 -12L2 -10L6 -10L-4 -7L-3 -6L-9 -5L-7 -4L-27 -1Z',shade+'c7')
  if(angler){
   shape('M-25 6Q-7 -12 11 -11L7 -7L13 -9L8 -3L10 -2L2 7L-2 6L-1 11L-8 7L-10 9Z','#171535')
   shape('M-9 8Q6 17 11 5Q16 16 29 12L24 19L10 20L2 18Z','#1d2452')
  }else if(dart){
   shape('M-13 -6Q2 -10 17 -8L12 -6L15 -4L3 -5L6 -3L1 -4L-7 -2L-3 -4L-17 -2Z',ink0+'bf')
   shape('M-23 2L0 -1L-6 2L14 -2L13 2L5 3L9 4L-2 5L1 6L-15 6Z','#c6fbff95')
  }else{
   shape('M-20 3Q-1 -1 14 -9L9 -2L16 -5L9 8L0 12L-7 7L-12 8Z',fin+'b4')
   shape('M-11 7L8 3L4 7L12 4L5 11L2 11L1 14L-7 10Z',rim+'91')
  }
  if(day){
   shape('M-15 -4Q-5 -9 1 -13L-2 -9L3 -11L0 -7L5 -8L2 -6L11 -9L8 -5L-5 1Z',fin+'ca')
   shape('M-9 -5L-5 -7L-8 -3L-2 -7L-4 -4L1 -5L-5 -1L-7 -2L-13 0Z',rim)
   if(sun){
    shape('M-8 -17Q-4 -13 -5 -10L-1 -12L-2 -8L3 -13L3 -6L7 -10L8 -8L14 -15L11 -22Z',shade)
    shape('M-2 -14L1 -16L1 -12L6 -16L6 -13L10 -17L4 -12L0 -10L1 -13Z',flash)
   }
   for(const [x,y,r] of [[-18,-1,.74],[-13,-4,1.2],[-10,-3,.63],[-6,-8,.91],[0,-9,1.12],[4,-7,.92],[10,-11,.64]]){
    dot(x,y,r,flash,ink0,.65)
   }
  }
  if(lion){
   // Serrated bands step across the spine and narrow under the chin.
   shape('M-32 -7L-26 -8L-28 -2L-24 6L-27 8L-31 -1ZM-21 -12L-15 -13L-16 -8L-11 -6L-14 -5L-10 2L-13 3L-10 11L-15 9L-16 3L-20 -1L-18 -2ZM-7 -17L-1 -20L0 -11L4 -7L2 -6L4 -3L1 -1L1 12L-4 13L-4 6L-7 2L-5 0L-9 -7L-6 -6ZM6 -17L12 -16L15 -11L12 -8L14 -4L10 3L9 11L6 10L6 2L8 0L6 -4L8 -7ZM17 -18L24 -19L26 -15L19 -11L18 -6L15 -3L18 -11Z',
    grad(0,-13,0,15,bone,'#ffca82','#d9826a',bone),ink0,.92)
  }
  if(dart){
   for(let i=0;i<6;i++){
    const x=11-5.6*i,y=-8+i*.71
    vane(x,y,x-1,y+2,x-4,y+5,1.7,sail?'#3596d7':'#83f9ff')
   }
  }
  // Overlapping scales grow smaller towards the tail. The crescent
  // on each lower edge is lit by the same source as the gill.
  for(let row=-1;row<=(dart?1:2);row++){
   for(let i=0;i<9;i++){
    const x=8-i*4.55+1.9*(row&1),q=(11-i)/11
    const y=wave(i*.53)+q*(row*(dart?2.8:4.35)-1.2)-i*.05
    c.save();c.translate(x,y);c.scale(.82+.17*q,q*(dart?.83:1.21))
    shape('M1 -1.3Q-2.4 -.4 -2.4 .7L-.4 1.95L1.4 1L-.3 .8L-1.1 .2Z',ink0+'9a')
    shape('M-1.9 .5L-.7 .9L1.5 .3L.6 1.5L-1 1.65Z',(i+row)%3?flash+'91':bone+'df')
    c.restore()
   }
  }
  if(angler){
   shape('M-19 -6L-11 -13L-10 -9L-5 -13L-6 -10L-2 -15L1 -13L6 -17L9 -12L6 -12L4 -7L2 -12L-1 -10L-5 -6L-6 -9L-10 -5L-11 -7Z','#385c89')
   shape('M-9 -14L-4 -15L-7 -11L-5 -12L-6 -9L-4 -14L3 -17L1 -14L4 -16L2 -12L8 -18Q-2 -21 -9 -14Z',coat)
   for(const [x,y,r] of [[-4,-14,1.38],[1,-15,.66],[6,-14,1.12],[-12,-9,.96],[-18,-7,.84]]){
    dot(x,y,r,coat,ink0,.81)
    dot(x+.33,y-.4,r*.56,flash)
   }
   for(let i=0;i<6;i++){
    const x=6-6.5*i,y=wave(i*.82)+4*sin(.89*i)-3
    dot(x,y,2.5,ink0,coat,.62,1.97)
    dot(x+.15,y-.1,.85+.42*(1+cos(p-i*.95)),flash)
    dot(x+.35,y-.65,.45,bone)
   }
  }else{
   c.beginPath();c.moveTo(-37,cy-.4)
   c.bezierCurveTo(-30,cy-.8,-16,1,13,dart?-4:-6)
   fill(null,ink0,2.45);fill(null,sail||day?rim:flash,1.07)
   if(sail)line(-17,1,-1,5,14,-1,'#eea23b',1.16)
   c.save();c.translate(-34,cy)
   shape('M-2 -1L8 0L2 1L3 2L-1 1Z',coat)
   line(-1,0,3,.62,8,0,flash,.79)
   c.restore()
  }
  if(!sun)line(-18,-back*.57,-3,-back*1.12,16,-back*.87,flash,1.14)
  else line(-18,-11,-3,-23,16,-18,flash,1.23)
  if(dart)line(-16,-back*.42,-9,-back*.67,-5,-back*.68,bone,.8)
  c.restore()

  if(sail){
   for(let i=0;i<3;i++){
    const u=-22-4*i,v=wave(3.05+i*.81)
    vane(u+1,v+1.5,u-1,v+5,u-3,v+5.5,2,fin,ink0,.64)
   }
  }
  // Operculum and cheek. Movement is confined to the gill slits.
  c.save();c.translate(14,0);c.scale(1,back/15)
  shape('M6 -12Q-6 -9 -7 -1L-8 3L-6 2Q-6 9 3 12L9 8L8 0Z',grad(-6,-10,4,11,coat,shade,ink0,coat,belly),ink0,1.02)
  shape('M4 -10Q-4 -3 -4 2L-1 1L-3 4L1 4L-1 6L6 8L9 4L10 -11Z',coat)
  shape('M-1 -7Q-7 -1 -3 4L-1 8L-4 7L-6 1L-5 -4Z',rim)
  shape('M-2 7L2 8L7 5L4 9L.8 10Z',flash)
  for(let i=0;i<3;i++)line(-3+i*1.7,-4,-4+i*1.6+sin(p*1.24)*.56,0,-1+i*1.7,4,ink0,.99)
  c.restore()
  if(angler){
   const end=48+6*sin(t*2.1),top=-29+7*cos(t*2.1)
   // Flexible illicium supporting a translucent pearl, ringed with two barbs.
   shape('M5 -18Q11 -22 13 -28L17 -22L15 -16L8 -13Z',coat,ink0)
   c.beginPath();c.moveTo(11,-18);c.bezierCurveTo(16,-49,45,-58,end,top)
   fill(null,ink0,4.4);fill(null,coat,2.8);fill(null,flash,.87)
   shine(end,top,24,flash,.72+.18*sin(t*2.1))
   c.save();c.translate(end,top);c.rotate(.22*sin(t*2.1))
   shape('M-1 -9Q-5 -5 -7 -4L-3 -4Q-6 4 -2 6L0 8L2 5Q8 4 4 -5L7 -6L2 -7Z',
    grad(0,-9,0,8,ink0,coat,flash,bone,flash),shade,1.05)
   shape('M-3 -3Q2 -6 3 -1L1 5L-2 4Z',bone)
   line(-3,-5,-5,-2,-5,1,flash,.89);dot(2,-6,1.2,flash)
   c.restore()
   shape('M11 -12L15 -19Q21 -23 27 -17L29 -12L36 -8L33 -7L38 -4L26 3L13 1Z',
    grad(22,-20,24,1,flash,coat,ink0,shade),ink0,1.1)
   shape('M11 -12L14 -16L13 -18L19 -16L24 -19L28 -14L23 -15L18 -13L15 -8Z',shade)
   shape('M13 1L19 3L26 1L38 -5L37 10L25 16L18 13Z','#150f27',ink0,1.3)
   shape('M20 8Q28 7 32 4L30 10L24 13Z','#7c3356')
   for(const [x,y,l] of [[16,2,4],[19,2.6,6],[22,2.5,5],[25,1.6,6.5],[28,.3,4.3],[31,-1.2,6],[34,-3,7.4],[37,-4,4]]){
    vane(x,y,x+.14*l,y+.57*l,x+.4*l,y+l,1.8,bone,shade,.34)
   }
   c.save();c.translate(0,sin(p*.4)*1.4)
   shape('M13 4Q21 15 31 8L40 -1L43 0L40 6L38 8L37 12L33 12L31 16L27 16L24 19L21 18L19 20L13 16L8 9Z',
     grad(25,2,28,19,flash,coat,shade,ink0,coat),ink0,1.5)
   shape('M14 6Q22 14 32 7L39 0L38 4L35 6L34 9L31 9L27 13L21 12Z','#85ced9')
   for(const [x,y,l] of [[21,10,4.4],[24,10,4],[27,9,5.4],[30,8,4],[33,6,6.8],[36,4,4.5],[39,2,8]]){
    vane(x,y,x-.14*l,y-.56*l,x-.37*l,y-l,1.65,flash,shade,.36)
   }
   line(19,15,23,17,31,13,coat,1.4)
   c.restore()
   shape('M10 -5Q9 1 17 2L13 3L17 5L10 4L8 1Z',coat)
   shape('M28 -12L33 -8L31 -6L36 -5L29 -4L26 -6L28 -7Z',coat)
   dot(32,-6.7,1,ink0)
   dot(29,-3,.81,flash)
   dot(17,1,.96,flash)
   eye(21.7,-8.6,6,flash,a.look)
   line(16,-6,19,.7,25,-2,coat,1.1)
   line(17,-5,20,-1,23,-2,flash,.84)
   shape('M14 -10L17 -16L20 -14L26 -15L29 -12L25 -13L20 -12Z',coat,ink0,.88)
   line(17,-15,24,-14,26,-15,flash,.88)
  }else{
   if(sail){
    shape('M24 -5L32 -4L64 -5L63 -4L35 .5L28 -.3Z',grad(37,-6,38,0,flash,coat,shade,ink0),ink0,1.09)
    shape('M25 -4L37 -3.9L64 -5L48 -3L34 -2.6Z',rim)
    shape('M28 .1L47 -1L37 2L31 3Z',belly,ink0,.77)
   }else if(flier){
    shape('M15 -8L22 -9L29 -6L23 -7L22 -6L14 -4Z',flash)
    shape('M27 -3L33 -2L36 1L30 3L28 5L23 6L18 3L23 2L26 4L30 1Z',grad(29,-2,25,6,coat,flash,belly))
    line(19,3,23,7,28,4,shade,.9)
    dot(20,2,.82,bone)
   }else if(lion){
    for(const d of [0,1]){
     c.save();c.translate(20+7*d,-12+3*d);c.rotate(.12*sin(p+d))
     shape('M-1 1L-4 -7L-2 -6L-1 -14L1 -7L4 -9L2 -4L3 -3L1 1Z',grad(0,-12,0,0,rim,shade,fin),ink0,.94)
     line(-1,-10,0,-5,1,-2,bone,.84)
     c.restore()
    }
    shape('M22 -1L30 -8L33 -6L27 0L34 -2L36 0L30 2L26 7L20 10L24 4Z',belly,ink0,.85)
    vane(26,5,29,11,25,14+2*cos(p),2.7,fin,rim,.8)
    vane(31,5,32,8,31,11+1.3*sin(p),1.65,shade,rim,.58)
    dot(30,-6,1,ink0);dot(19,3,.73,bone)
   }else if(day){
    shape('M16 -12L22 -10L19 -8L27 -7L29 -4L26 -3L22 -1L17 6L13 4L17 -3Z',grad(18,-12,23,4,flash,fin,shade))
    shape('M19 1L26 0L29 4L24 7L18 6L22 4Z',rim)
    for(let i=0;i<3;i++)dot(17+i*2.5,3+.6*i,.73,shade)
    line(29,0,30,1,34,1,ink0,1.43)
   }
   const ex=dart?23:lion?23:22,ey=dart?-3.65:lion?-6.8:-5
   line(ex-5,ey-1,ex,ey-9,ex+6,ey-.3,ink0,1.72)
   line(ex-4,ey-3,ex,ey-7,ex+4,ey-3,flash,.94)
   eye(ex,ey,dart?3.48:4.64,day?'#ffcc64':gold,a.look)
   line(27,1,31,2,lion?37:35,0,ink0,1.36)
   line(29,2.7,31,3,33,2,flash,.86)
   dot(30,-2,.77,ink0)
  }

  // The free leading edge sweeps through a larger arc than the trailing
  // rays. The short axillary ridge covers the moving fin insertion.
  c.save();c.translate(8,2)
  const wing=sail?18+sin(p)*14:flier?-20+sin(p)*24:9+16*pulse
  const g=grad(1,0,sail?-37:flier?-56:-30,wing,ink0,coat,fin+'db',rim+'e9',shade+'e8')
  if(lion){
   c.rotate(-.15*sin(p-.56))
   web([[0,0,-46,4,-6],[-1,0,-48,10,-7],[-1,1,-50,17,-5],[-1,1,-41,21,-4],[0,2,-38,29,-2],[0,2,-30,34,0],[1,2,-21,36,2],[1,2,-13,34,4],[2,2,-6,27,3]],
    p,2.76,g,1.12,2)
  }else if(sail){
   web([[0,0,-41,wing-5,-6],[-2,1,-34,wing,-3],[-3,1,-28,wing+2,-2],[-2,1,-22,wing+1,-2],[-1,2,-14,wing*.81+3,0],[0,2,-7,wing*.6+5,1]],p,1.6,g,1)
  }else if(flier){
   web([[1,-1,-57,wing-12,-12],[0,-1,-56,wing-5,-10],[-2,0,-50,wing+1,-8],[-3,0,-45,wing+5,-7],[-4,0,-41,wing+9,-5],[-5,1,-32,wing+11,-3],[-3,1,-24,wing*.8+11,-2],[-2,2,-18,wing*.5+11,0],[-1,2,-9,wing*.24+8,0]],
    p,2.1,g,1,1)
  }else if(angler){
   c.rotate(-.15*sin(p-.56))
   web([[1,0,-30,7,-4],[0,0,-33,14,-3],[-2,1,-31,21,0],[-1,1,-21,23,2],[0,1,-15,27,4],[1,3,-7,24,4],[1,2,-3,15,2]],
    p,2.7,g,.86,1)
  }else{
   if(sun)c.scale(.78,.83)
   web([[1,-1,-29,wing*.54,-5],[1,0,-27,wing*.72+3,-4],[0,0,-26,wing+3,-3],[-1,1,-19,wing+5,0],[0,2,-13,wing+4,2],[1,2,-9,wing,1],[1,3,-2,wing*.78,2]],p,2,g,1,1)
   if(veil)ribbon(-1,3,-45,29,p-.46,2.76,fin,rim,8)
  }
  shape('M-9 2L-5 -1Q-2 -5 2 -3L5 0L4 3L0 5L1 2L-4 3L-2 1Z',grad(2,-3,1,4,flash,coat,shade,ink0),ink0,.86)
  line(-4,-1,1,-4,3,0,flash,.82)
  c.restore()
 }


 // The shell rocks around its centre of buoyancy. The wake runs from
 // the siphon into the curled arms, with a later, stronger kick at the tip.
 function swimmer(a){
  const {kind:k,beat:p,time:t}=a
  const shrimp=k==='krill',dark=k==='bobtail',gem=k==='geode',armour=gem||k==='nautilus'
  const lit=shrimp?'#ffb279':gem?'#ffb4f5':dark?'#8bdcff':'#65f6db'
  const pale=shrimp?'#fff4c2':gem?'#ffebeb':dark?'#c9fff9':'#bcfff5'
  const tone=shrimp?'#e95343':gem?'#b354ca':dark?'#6a67bf':'#21809b'
  const shade=shrimp?'#8e2a42':gem?'#511e87':dark?'#392973':'#253970'
  const ink=shrimp?'#41152c':'#151335'
  const pulse=((1+cos(p))*.5)**4
  shine(-4,0,armour?51:34,lit,.16)
  if(shrimp){
   const curl=i=>sin(p-i*.68)*i*.66+(i-3)**2*.53-3
   const X=i=>16-i*6
   // The blunt swimmerets move in sequence under the tail. The broad
   // transparent uropods hinge around a narrow, serrated central telson.
   for(const side of [-1,1]){
    const ex=-57+5*sin(p+side),ey=side*13+12*sin(p-1.6)
    joint(-25,curl(7),ex,ey,31,side)
    shape('M0 -3C8 -7 21 -7 31 -2L29 0L31 2L24 3L25 5L11 4L3 2Z',
      grad(0,0,28,0,shade,tone+'be',lit+'be'),ink,1.14)
    shape('M1 -1Q15 -5 30 -2L14 -1L23 1L8 1L17 3L5 2Z',tone)
    shape('M2 -2Q18 -5 29 -2M4 0L22 1M5 1L17 3',null,pale,.67)
    hatch(26,-3,-2,1,4,-.7,1.48,ink,.65)
    c.restore()
   }
   ribbon(-22,curl(7),-68,0,p*.84,5,grad(-24,0,-68,0,tone,lit,shade),lit,11)
   for(let i=7;i>=0;i--){
    const x=X(i),y=curl(i),h=1-i*.056
    c.save();c.translate(x,y);c.rotate(.08*(3-i)+.16*sin(p-i*.68));c.scale(1,h)
    const swing=4*cos(p-i*.7)
    joint(-2,2,-6+swing,18-h*i,16,1)
    shape('M0 -2L6 -3L7 -1L11 -1L16 4L11 2L6 2L6 1L0 1Z',grad(0,0,16,0,tone,lit,pale),ink,.8)
    shape('M4 -2L9 0L16 1L12 2L6 0Z',bone)
    hatch(10,-.5,2,1.1,3,1,.8,lit)
    c.restore()
    shape('M-9 -3L-7 -7L-2 -10L4 -9L7 -5L6 3L1 8L-7 7L-5 3Z',grad(0,-9,0,9,pale,tone,shade,ink,tone),ink,.88)
    shape('M-8 -4L-2 -9L4 -8L0 -5L-3 -5L-1 -3L-4 2L-5 -3Z',lit)
    shape('M2 -6Q-2 -2 -1 5L-4 4L-5 0L-4 6L0 7Z',shade)
    cut(-6,-7,0,-11,4,-7,pale,2.7)
    chip(-2,-4,2.8,bone);chip(-2,3,2.2,lit)
    c.restore()
   }
   for(const s of [-1,1]){
    const h=-8+10*s+7*sin(p*.36+s)
    line(21,-2,40,-27+s*5,54,h,ink,1.86)
    line(21,-2,40,-27+s*5,54,h,lit,.94)
    line(26,1,40,-7,48,h+6,tone,.72)
    const y=13+s*4+4*sin(p*.8+s)
    line(15,2,20,18,29,y,ink,3.2)
    line(15,2,20,18,29,y,lit,1.38)
    vane(26,y,30,y+2,35,y-6,3,tone,pale,.66)
   }
   shape('M2 -7Q9 -13 20 -9L24 -10L23 -7L39 -9L31 -6L33 -5L26 -3Q31 4 22 7L19 10L13 7L9 9L8 6L2 4L4 0Z',
    grad(7,-11,9,9,pale,lit,tone,shade,ink),ink,1.28)
   shape('M3 -7L12 -9L9 -6L18 -7L13 -4L9 -4Q7 0 10 4L4 2L6 -1Z',tone)
   shape('M7 -7Q14 -11 23 -7L33 -8L24 -6L16 -6Z',pale)
   shape('M23 3L27 3L21 6L13 5L15 3Z',lit)
   hatch(6,-4,1,4,3,2,-.65,shade)
   eye(19,-2,5.26,gold,a.look)
   dot(11,3,1.3,pale,tone,.49)
   return
  }
  const roots=armour?13:0
  function arm(i,n,front){
   const s=i/(n-1)-.5,u=p*.83+i*.94,ry=roots+14*s
   const end=-53-(armour?21:13)*(1-abs(s))+8*sin(p+i*1.9)
   const ey=roots*.44+s*(armour?53:36-18*pulse)
   const x=armour?-11:-13,w=front?5.4:4.4
   const g=grad(x,ry,end,ey,shade,tone,front?lit:midTone(),tone)
   ribbon(x,ry,end,ey,u,w,g,front?lit:ink,11)
   if(!front)return
   // Suckers hug the moving cubic, shrinking with the last arm segment.
   for(let j=1;j<=6;j++){
    const v=.24+j*.092,r=1-v
    const X=x+(end-x)*(v*v*v+1.17*v*r*r+2.13*v*v*r)
    const Y=ry+(ey-ry)*(.96*v*r*r+2.49*v*v*r+v*v*v)+11*(1.83*v*r*r*sin(u)+3*v*v*r*sin(u-1.4)+v*v*v*sin(u-2.67))
    dot(X,Y+1.5,1.22-v*.71,pale,shade,.48,.92-v*.54,.18)
   }
  }
  function midTone(){return dark?'#7267b1':gem?'#ad82c8':'#46a4b4'}
  for(let i=0;i<(armour?7:5);i++)arm(i,armour?7:5,false)
  if(armour){
   c.save();c.translate(4,-8);c.rotate(-.12+.15*cos(p*.66))
   // Faceted amethyst spines grow from the keel instead of floating
   // around the body. Each crystal is split along its long prism faces.
   if(gem)for(let j=-4;j<=4;j++){
    c.save();c.rotate(j*.411);c.scale(.86+.2*cos(j),1+.085*sin(j*4));c.translate(0,-1)
    shape('M-6 -24L-6 -38L-2 -44L4 -42L7 -37L6 -23Z',shade,ink,1.34)
    shape('M-6 -38L-2 -44L1 -37L-3 -34Z',pale)
    shape('M-2 -44L4 -42L7 -37L1 -37Z',lit)
    shape('M1 -37L7 -37L4 -34L4 -27L1 -24Z',tone)
    shape('M-3 -34L1 -37L-1 -23L-4 -29Z',grad(0,-37,0,-26,lit,tone,shade))
    shape('M-2 -42L2 -37L-1 -29M7 -37L1 -37L-4 -34',null,bone,.64)
    c.restore()
   }
   const shell=grad(8,-39,-14,29,bone,lit,tone,shade,ink)
   shape('M-25 20C-42 0 -28 -29 -8 -34L-4 -33Q3 -38 12 -33L16 -32C35 -26 41 5 24 21Q9 36 -9 27Z',shell,ink,1.8)
   shape('M-23 17C-36 5 -29 -16 -13 -28Q-25 -12 -14 -3L17 7L32 -2Q30 20 12 24L0 25Z',shade)
   for(let j=0;j<17;j++){
    const u=j*.334+.41,r=1+.057*cos(j*.43)
    c.save();c.rotate(u);c.scale(r,1)
    shape('M10 -1C18 9 22 6 31 0L31 7Q25 13 17 8Z',j%3===1?tone:midTone(),ink,.8)
    shape('M14 3Q21 9 31 1L30 4L26 6L27 7L21 8L23 6L17 6Z',j%3===0?pale:lit)
    shape('M21 9L27 7L31 4L30 7L25 10Z',shade)
    cut(12,1,21,12,31,1,pale,1.48)
    shape('M15 3L17 6L19 6L18 4ZM22 6L23 8L25 6L24 6L26 5Z',ink)
    hatch(17,4,1.7,-1.6,4,1.9,.21,'#faffcebb',.55)
    dot(28,6,1.3,bone,shade,.57,1.7,.64)
    c.restore()
   }
   // Logarithmic inner whorl, divided by curved septa and nacre striations.
   dot(0,-1,15.4,grad(-7,-11,8,13,lit,tone,shade),ink,1.36)
   for(let i=0;i<11;i++){
    c.save();c.rotate(.58*i)
    shape('M3 0L8 1L14 -1L13 2Q8 5 3 0Z',i%2===0?lit:shade)
    cut(4,-.2,9,4,14,-1,pale,1.55)
    dot(11,3,.74,lit,shade,.53)
    c.restore()
   }
   for(let k=0;k<3;k++){
    c.beginPath()
    for(let i=0;i<=68;i++){
     const u=.16*i,r=1.65*exp(.249*u)+k*.69
     c.lineTo(r*cos(u),r*sin(u)-1)
    }
    fill(null,[ink,shade,pale][k],[2.3,1.51,.73][k])
   }
   dot(-1,-1,3.4,tone,ink);dot(-2,-2,1.4,pale)
   shape('M-31 1Q-29 -22 -10 -31L-4 -31L-9 -29L-7 -29Q-26 -20 -31 1Z',pale)
   cut(-17,-24,2,-45,24,-25,bone,2.4)
   shape('M-12 7C11 22 22 14 34 -1Q35 27 10 32L8 30Q-6 33 -23 19Z',
    grad(0,9,0,32,ink,shade,tone,pale),ink,1.3)
   shape('M-19 14C-2 30 27 20 34 2C27 22 16 25 1 26L4 24L-10 23Z',lit)
   hatch(0,20,-1,3,6,3.2,-.91,ink,1.12)
   shape('M-14 21Q8 37 30 12L25 20L19 23L22 22L16 26L11 27L13 26L9 27L1 28L4 27L-2 27Z',shade)
   cut(-4,26,17,34,29,11,pale,2.67)
   cut(-7,24,12,29,24,17,lit,1.74)
   hatch(7,26,1.8,1.8,4,3,-1,ink,.68)
   hatch(-4,25,1.1,1.7,4,2.1,.13,pale,.82)
   shape('M29 12L33 4L30 8L26 11L28 8L23 13L19 17Z',tone)
   c.restore()
   for(let i=0;i<2;i++)ribbon(-6,20,-76-i*15,14+i*12,p-i*.8,4.4,grad(-6,20,-81,30,shade,tone,lit),lit,19)
  }else{
   const radial=(dark?16:10)+5*(1-pulse),x=(dark?24:31)+6*pulse
   for(const i of [1,-1]){
    c.save();c.scale(1,i);c.rotate(.11*cos(p+i))
    shape('M5 1Q14 19 28 20L26 15L32 16L30 10L34 9L31 1Z',grad(15,0,15,21,tone,lit+'a0',shade),ink,1.22)
    shape('M8 2Q14 14 30 14L26 12L31 12L22 5L29 8L25 4Z',tone)
    shape('M10 2L23 16M13 2L28 14M16 2L32 10M17 2L31 6',null,pale,.76)
    c.restore()
   }
   c.save();c.scale(x/33,radial/14)
   shape('M-20 2Q-21 -11 -8 -13L-9 -15C0 -13 21 -17 33 -1L27 -1Q18 13 2 11L-1 14L-12 9L-12 12Z',
     grad(0,-14,0,14,lit,tone,shade,ink,tone),coal,1.32)
   shape('M-10 -9L-2 -12L-5 -9Q6 -16 23 -7L13 -9L16 -7L5 -7L10 -5L-1 -6L-7 -2Z',lit)
   shape('M-5 2Q12 6 29 -1L21 6L12 6L13 4L5 8L-5 6Z',shade)
   cut(-4,-10,13,-16,30,-3,pale,2.7)
   hatch(5,-10,2,3,5,3.2,.7,shade)
   if(dark){
    shape('M-9 -10L-8 -15L-4 -11L0 -14L3 -10L9 -13L12 -8L6 -6L4 -9L-1 -7L-2 -10L-6 -6Z',shade,ink,.73)
    shape('M-7 -14L-6 -11L-4 -10L-6 -9ZM-1 -12L2 -10L0 -8ZM8 -11L9 -8L7 -8Z',pale)
    hatch(1,5,3,2,4,3,-.58,tone,.92)
   }
   for(let i=0;i<6;i++){
    const y=-2+sin(p-i*.8)*2
    dot(-1+i*4.2,y,1.73,lit,ink,.75)
    dot(-1.35+i*4.2,y-.3,.84,pale)
   }
   c.restore()
  }
  arm(1,5,true);arm(3,5,true)
  c.save();c.translate(-12,roots);c.rotate(.07*sin(p-.6))
  shape('M-12 2L-8 -2L-10 -6Q0 -14 9 -7L7 -4L13 -1L9 4L12 8L4 7L1 11L-6 7Z',
   grad(0,-9,0,10,pale,lit,tone,shade),ink,1.3)
  shape('M3 -7L10 -5L6 -4L9 0L4 -1L5 4L0 7L2 1Z',shade)
  cut(-8,-4,-2,-11,8,-6,pale,2.7)
  eye(-2,-1,armour?5.92:4.75,lit,a.look)
  hatch(5,1,3,1,3,-.37,1.6,pale)
  c.restore()
 }

 // Servicing machines share brass fittings from the Relay Nine workshop.
 // Every tool has a moving mounting pin, a sliding rod and a definite load.
 function tender(a){
  const {kind:k,time:t,beat:p}=a
  const six=k==='orrery',letter=k==='courier',wing=letter||k==='bee',pick=k==='miner'
  const beam=pick?'#ff9c42':six?'#ffd36d':ice
  const ink='#151228',umber='#883934',copper='#e47b3a',brass='#ffbe56',steel='#6384a4'
  const enamel=pick?'#d95827':six?'#8446a9':letter?'#ad3444':wing?'#dda137':'#397e9c'
  const metal=grad(0,-14,0,14,bone,brass,copper,umber,'#372446',steel)
  const burnish=grad(0,-6,0,6,pearl,steel,navy,'#392a4d','#7590a9')
  function pin(x,y,r,phase){
   c.save();c.translate(x,y);c.scale(r/4,r/4)
   dot(0,0,4.4,grad(0,-4,1,4,bone,copper,umber),ink,1.15)
   dot(0,0,2.83,navy,brass,.61)
   c.rotate(phase)
   shape('M-2 -1L0 -2L2 -1V1L0 2L-2 1Z',pearl,ink,.5)
   chip(-1.5,-.5,3,navy)
   c.restore()
  }
  function rod(x,y,X,Y,h){
   joint(x,y,X,Y,28,h)
   shape('M0 -3H12L14 -2H28V2H14L12 3H0Z',
    grad(0,-3,0,3,pearl,steel,navy,steel),ink,1.23)
   shape('M1 -3H11L13 -2V2L11 3H1Z',grad(0,-3,0,3,bone,brass,copper,umber),ink,.73)
   shape('M10 -3V3M13 -2H27',null,ink,.88)
   hatch(4,-2,-1.6,4,3,2.6,0,ink,.97)
   chip(15,-1.15,9,pearl)
   c.restore()
  }
  function vanes(d,j,h){
   const y=d*(16+8*j+13*sin(p-j*.97)),x=-(31+15*j)+3*h
   joint(-3*j,0,x,y,45,d)
   shape('M0 -2Q9 -7 21 -8L33 -6L45 -1L43 1L36 3L30 2L27 4L15 3L9 6L1 3Z',
    grad(0,-8,3,5,'#e4fff9','#43d6f6d1','#286499bd','#171f53'),ink,1.06)
   shape('M3 -1L11 -3L19 -7L31 -5L24 -3L20 0L18 -3L8 3Z','#a8edffb5')
   shape('M0 -1L17 -4L22 -7M9 -2L17 2L19 0L29 3M16 -4L19 0L26 -4L35 -4L31 2M23 1L26 -4M7 3L13 0M35 -3L38 1',null,'#11325c',.93)
   shape('M2 -3Q21 -13 44 -1L35 -4L24 -6L18 -6L5 0Z',letter?brass:pearl,ink,.53)
   shape('M7 -1L10 -3L12 -2L16 -3M19 -5L21 -6L32 -5M26 0L33 1L40 0',null,bone,.7)
   chip(18,-4,2.5,bone);chip(26,-4,4,ice)
   pin(3,0,2.83,p)
   c.restore()
  }
  function panels(d,h){
   c.save();c.translate(-4,d*11);c.rotate(.2*h);c.scale(1,d)
   const h0=17+5*cos(p*.5)
   rod(0,0,0,10,.83)
   c.translate(0,5);c.scale(1,h0/18)
   shape('M-18 1L-16 -1H15L18 2V17L15 19H-15L-18 16Z',
    grad(0,-1,0,20,bone,copper,umber,brass),ink,1.3)
   for(let u=0;u<2;u++){
    c.save();c.translate(-15+16*u,1)
    shape('M0 0H14V16H0Z',grad(0,0,4,16,'#22428f','#7564af','#193c81','#132355'),ink,1)
    shape('M0 10L8 0H13L1 14ZM7 16L14 5V9L9 16Z','#86d1fd6c')
    shape('M4 0V16M9 0V16M0 5H14M0 10H14',null,'#abcfff',.56)
    shape('M0 1H14M0 15H14',null,ink,1.08)
    chip(1,2,3,bone);chip(10,11,2,ice)
    c.restore()
   }
   shape('M-18 2H-15V15H-18ZM15 2H18V15H15Z',burnish,ink,.81)
   pin(0,0,3.12,p*.5)
   c.restore()
  }
  if(six){
   c.save();c.rotate(.44*t)
   for(let i=0;i<3;i++){
    c.rotate(PI/3)
    dot(0,0,44,null,ink,3.64,18)
    dot(0,0,44,null,copper,2,18)
    dot(0,-.46,44,null,bone,.71,18)
    const u=t*1.3+i*1.73,x=44*cos(u),y=18*sin(u)
    dot(x,y,5,grad(x,y-5,x,y+5,bone,[brass,'#fc7462',ice][i],umber,ink),ink,1.14)
    cut(x-4,y-1,x,y+2,x+5,y-1,bone,2)
    chip(x-3,y-3,2,bone)
   }
   c.restore()
  }
  for(const d of [-1,1]){
   const h=sin(p+d*.29)
   if(pick){
    const y=d*(20+3*cos(p)), x=26+5*h
    rod(4,0,-22,y,1)
    rod(-22,y,x,y,1.21)
    pin(-22,y,4.84,p*.37*d)
    c.save();c.translate(x,y);c.scale(1,d);c.rotate(.15*sin(p-.5))
    shape('M-2 3L5 5L11 0L10 -6L6 -10V-4L3 -2L-3 -4Z',
     grad(0,-7,2,5,bone,steel,navy,steel),ink,1.21)
    shape('M1 2L7 0L9 -4L9 0L6 3Z',brass)
    shape('M7 -8L9 -4L7 -1L5 -3Z',pearl)
    c.restore()
    pin(x,y,4.16,p*.43*d)
    continue
   }
   if(wing)for(let j=1;j>=0;j--)vanes(d,j,h)
   else panels(d,h)
   const b=9+h*d*4,vy=d*18
   rod(1,d*6,b,vy,.68)
   rod(b,vy,b+16,d*(10+2*cos(p)),.57)
   pin(b,vy,2.93,h)
   c.save();c.translate(b+16,d*(10+2*cos(p)));c.scale(1,d)
   shape('M-2 -2L1 -4L4 -5L3 -2L1 0L3 1L5 1L3 3L-1 2Z',brass,ink,.83)
   c.restore()
  }
  if(pick){
   // Spring behind the translating diamond head.
   c.save();c.translate(-4,0)
   for(let i=0;i<3;i++)dot(-14+5*i,-13,1.65,i===1?beam:gold,ink,.86)
   shape('M-23 -5L-30 -11L-23 -12L-19 -8Z',metal,ink,1)
   shape('M-23 5L-30 11L-23 12L-19 8Z',metal,ink,1)
   c.restore()
  }
  const flame=9+a.alert*15+3*cos(t*31)
  shine(-25,0,22,beam,.32)
  c.save();c.translate(-22,0);c.scale(flame/14,1)
  shape('M1 -4L-11 -3L-8 -2L-18 0L-8 2L-10 3L1 4Z',
    grad(1,0,-18,0,bone,beam,beam+'18'))
  shape('M0 -2L-8 -.5L-13 0L0 2Z',bone)
  c.restore()
  // Ribbed nozzle, enamel fairings and a suspended spring gear.
  shape('M-27 -6H-23V-9H-15L-10 -14H9L17 -7V9L8 14H-8L-15 10H-23V6H-27Z',metal,ink,1.56)
  shape('M-19 -7L-8 -12H9L16 -5L14 5L5 11H-10L-16 7Z',grad(0,-12,0,11,brass,enamel,umber,navy),ink,.99)
  shape('M-16 -6L-6 -11H4L1 -8L-8 -7L-12 -4ZM-11 4L0 8L-10 8Z',brass)
  shape('M-27 -6L-22 -8L-20 -5V5L-24 7L-27 5Z',burnish,ink,1.06)
  for(let i=0;i<3;i++){
   const u=-23+3.74*i
   line(u,-7,u+2,0,u,7,ink,2.47)
   line(u-.5,-6,u+1,-2,u,5,brass,.93)
   chip(u-.5,-4,1.7,bone)
  }
  shape('M-14 0L-8 -4H-3V4L-8 6L-15 4Z',navy,ink,.94)
  hatch(-12,2,2,-3,3,2.54,0,beam,1.13)
  shape('M-16 -8L-12 -13L-3 -15H5L9 -12L1 -12L-7 -11Z',metal,ink,1.12)
  chip(-8,-13,8,bone)
  if(letter){
   c.save();c.translate(-7,16);c.rotate(.08*sin(p*.24))
   shape('M-12 -7H10L12 -5V8L10 10H-12Z',grad(-3,-7,1,10,bone,brass,'#b06641',umber),ink,1.5)
   shape('M-11 -5L-1 4L10 -5L7 -5L-1 1L-10 -6ZM-11 9L-4 1L-2 3ZM10 9L2 2L4 1Z',umber,ink,.61)
   shape('M-11 -5L-1 2L10 -5Z',bone)
   dot(-1,2,3.1,'#a22134',ink,.82);chip(-2,.5,2.3,'#ff9a62')
   chip(-10,6,3,brass)
   c.restore()
   rod(-6,-11,-19,-20,.48);pin(-19,-20,2.66,t)
  }
  if(k==='scout'){
   // The little receiver slews with the focus ring.
   const rx=-24,ry=-18+1.4*sin(p)
   rod(-8,-8,rx,ry,.64)
   c.save();c.translate(rx,ry);c.rotate(-.47+.31*a.look)
   shape('M-11 -5Q-9 9 2 7Q11 6 12 -5Q3 -8 -11 -5Z',metal,ink,1.13)
   shape('M-8 -4Q-4 3 1 4L0 6L5 3L8 -3Z',enamel,ink,.76)
   shape('M-11 -5Q0 -11 12 -5Q4 0 -11 -5Z',navy,brass,1.03)
   shape('M-8 -4L0 -12L9 -5M0 -13V-3',null,bone,.92)
   dot(0,-12,2.14,beam,ink,.9);chip(-1,-13,1.8,bone)
   c.restore()
  }else if(k==='bee'){
   for(let d of [-1,1]){
    const y=d*22+2*sin(p-.38)
    line(9,0,17,d*17,23,y,ink,2.7)
    line(9,0,17,d*17,23,y,gold,.91)
    dot(23,y,2.68,gold,navy,.95);chip(22,y-1,2,bone)
   }
  }
  pin(1,0,8.33,t*.51)
  c.save();c.translate(1,0);c.rotate(p*.13)
  for(let j=0;j<9;j++){
   c.rotate(tau/9);shape('M-1 -7L-1 -5L1 -5L1 -7Z',brass,ink,.4)
  }
  c.restore()
  // Rotating lens barrel and parallax-shifted iris. A bright sector of
  // glass reflects the horizon even with the inspection lamp switched off.
  shape('M3 -8L7 -12L17 -13L23 -9L24 6L18 10H7L2 6Z',metal,ink,1.22)
  shape('M4 -8L8 -10L16 -11L10 -6L6 -5ZM5 4L14 6L15 9L7 8Z',enamel)
  hatch(5,-4,2,-4,3,2,-.4,bone)
  dot(17,-1,10.5,grad(0,-11,0,10,bone,brass,umber,steel,brass),ink,1.31,11)
  dot(17.7,-1,8.55,navy,ink,.93,9)
  const yy=-1+a.look*2.8
  dot(18,yy,6.55,grad(17,yy-6,20,yy+6,pearl,beam,'#2471ac',navy),ink,.91)
  dot(19,yy,4.35,coal,beam,.9)
  dot(18.2,yy-.5,2.67,beam)
  dot(19.4,yy-.5,1.66,bone)
  shape('M11 -4Q16 -13 24 -5L19 -7L15 -5L13 -2Z','#f9ffffcd')
  chip(18,5.2,3.6,ice)
  chip(12,4.5,2.2,bone)
  if(pick){
   shape('M5 -8L7 -13L10 -13L11 -16L18 -16L21 -12L26 -11L29 -7L19 -8L12 -8Z',grad(0,-16,0,-8,bone,brass,copper,umber),ink,1.15)
   hatch(11,-14,-2,4,3,3.14,0,ink,1.37)
   chip(8,-10,17,gold);chip(15,-9,6,bone)
  }else if(letter){
   shape('M5 -9L3 -16L12 -19L20 -17L21 -12L27 -10L17 -8Z',grad(0,-17,0,-10,'#fc8661',enamel,umber),ink,1.08)
   shape('M3 -15L-2 -18L7 -17L-1 -23L10 -19L5 -25L15 -19L9 -17Z',pearl,ink,.87)
   shape('M6 -12L20 -14L26 -11L21 -9Z',brass,ink,.82)
   chip(10,-16,6,bone)
  }
  for(let j=0;j<3;j++)dot(-14+j*3.32,8,.99,beam,ink,.68)
  if(pick){
   c.save();c.translate(24,0);c.rotate(-.13*a.look)
   shape('M0 -5L6 -6L23 0L5 6L0 4Z',burnish,ink,1.34)
   shape('M5 -5L23 0L7 -1L2 4ZM2 -4H5L0 0Z',pearl)
   for(let j=0;j<4;j++){
    const x=4*j+3+1.6*sin(3*p),h=4.75-j*.91
    line(x+2,-h,x,-1,x-2,h,ink,1.84)
    line(x+3,-h,x+1,-1,x-1,h,brass,.93)
   }
   c.restore()
  }
  shine(20,yy,16,beam,.31)
  if(a.alert>.05){
   c.save();c.globalAlpha*=a.alert
   c.translate(21,yy);c.rotate(a.look*.52)
   shape('M0 -2L93 -23V23L0 2Z',grad(0,0,93,0,beam+'7e',beam+'00'))
   c.restore()
  }
 }

 function paint(ctx,a){
  c=ctx
  c.save()
  c.translate(a.x,a.y);c.scale(a.dir*a.scale,a.scale);c.rotate(a.angle)
  c.globalAlpha*=a.opacity
  c.lineJoin='round';c.lineCap='round'
  switch(a.kind){
   case 'swift':case 'tropic':case 'tern':case 'heron':bird(a);break
   case 'ember':case 'sun':case 'bud':case 'comet':case 'orchid':case 'luna':moth(a);break
   case 'squid':case 'nautilus':case 'geode':case 'bobtail':case 'krill':swimmer(a);break
   case 'miner':case 'bee':case 'courier':case 'scout':case 'orrery':tender(a);break
   default:fish(a)
  }
  c.restore();c=null
 }
 return {paint,clear:()=>ink.clear()}
}

const hz={
 tern:2.86,heron:1.75,swift:4.32,tropic:2.31,glider:1.71,marlin:.98,
 bee:5.55,courier:4.84,luna:2.05,comet:1.27,scout:.55,orrery:.32,
 ember:4.57,sun:2.3,miner:.89,geode:.42,squid:.88,nautilus:.51,
 krill:1.22,lion:.72,bud:2.11,orchid:1.25,bobtail:.78,angler:.48,
 sunfish:.86,veil:.52
}
const giant={heron:1.35,marlin:1.67,tropic:1.53,courier:1.5,comet:1.38,orrery:1.56,
 sun:1.31,geode:1.34,nautilus:1.57,lion:1.66,orchid:1.56,angler:1.71,veil:1.37}

export function wildlife(seed=19){
 const random=generator(seed),art=atelier(),live=[]
 let zone=0,due=0,rareDue=0,request=0,closed=false,seen=0,passes=0,previousTime=-1
 let response={proximity:0,rare:0,pan:0}
 function summon(z=zone){
  if(closed||!Number.isInteger(z)||!routes[z])return null
  if(!live.some(a=>a.z===z&&a.rare))request=z
  return routes[z][2]
 }
 function spawn(z,rare,t){
  const [regular,exception,,length,band,range,n]=routes[z],kind=rare?exception:regular
  const dir=random()>.5?1:-1
  const phase=random()*tau,altitude=band+(random()-.5)*(rare?160:231)
  const duration=length*(.91+random()*.17)*(rare?1.17:1)
  const arc=range*(random()<.53?1:-1)*(.48+.5*random())
  const members=rare?1:n,front=rare?random()<.4:random()<.22
  const baseScale=rare?giant[kind]:z<=3?.69:z===4||z===6||z===8?.96:.69
  if(rare)seen++
  passes++
  for(let i=0;i<members;i++){
   const fraction=i/(members+1)
   const scale=baseScale*(1-fraction*.31)*(.95+random()*.1)
   const depth=(front?1.12:.91)-fraction*.2
   live.push({z,kind,rare,dir,front,depth,scale,order:i,formation:phase,phase:phase+i*2.43,
    start:t+i*.33, duration:duration+i*.11,altitude:altitude+(i===0?0:i===1?-43:46),
    arc,react:0,deflect:0,dy:0,alert:0,look:0,angle:0,x:0,y:0,
    sign:0,beat:phase+i*1.51,time:0,visible:false,opacity:1})
  }
 }
 function update(s){
  const {t,z,x=836,y=470,scroll=origins[z],drift=0,power=0,velocity=0}=s
  const dt=min(.08,max(0,s.dt??t-previousTime))
  if(t<previousTime-.01){zone=0;live.length=0}
  previousTime=t
  if(zone!==z){
   if(zone!==s.previous)live.length=0
   zone=z
   due=t+.18+random()*.59
   rareDue=t+(random()<.21?4+random()*4:22+random()*40)
  }
  const mix=s.previous?sat(s.mix??1):1
  if(mix>.18&&(request===z||t>=rareDue)&&!live.some(a=>a.z===z&&a.rare)){
   request=0
   spawn(z,true,t)
   rareDue=t+49+random()*43
   due=max(due,t+routes[z][3]*.9)
  }else if(mix>.34&&t>=due&&!live.some(a=>a.z===z&&!a.rare)){
   spawn(z,false,t);due=t+routes[z][3]+1.6+random()*4.7
  }
  let proximity=0,rare=0,pan=0,best=0
  for(let i=live.length-1;i>=0;i--){
   const a=live[i],phase=a.phase
   const h=t-a.start,u=h/a.duration
   const leaving=a.z!==z
   if(u>=1||(leaving&&(s.previous!==a.z||mix>=1))){live.splice(i,1);continue}
   a.visible=false
   if(u<0)continue
   const rawPhase=h*tau*hz[a.kind]+a.phase
   const flutter=a.z===5||a.z===7||a.z===11
   const glide=a.z===1||a.z===3
   const flutterArc=flutter?31*sin(6.5*PI*u+phase):0
   const travel=u+.014*(sin(2*PI*u+a.formation)-sin(a.formation))
   const X=836+a.dir*((travel-.5)*2120)-drift*53*a.depth
   const Y=a.altitude+a.arc*sin(tau*u-.93)+flutterArc
    +13*cos(PI*4*u+phase)+(origins[a.z]-scroll)*a.depth
   const dx=X-x,dy=Y-y-28*power,dist=hypot(dx,dy)
   const encounter=smooth(1-dist/(274+76*power+58*velocity))
   const observer=a.kind==='bee'||a.kind==='courier'||a.kind==='scout'||a.kind==='miner'||a.kind==='orrery'
   const seenAhead=sat((a.dir*-dx+220)/170)
   if(encounter>.042&&!a.sign)a.sign=abs(dy)<12?(a.order===1?1:-1):Math.sign(dy)
   if(encounter<.005&&!leaving)a.sign=0
   // A quick startle and longer recovery, followed by a damped course change.
   const hazard=encounter*(.73+.27*seenAhead)
   a.alert+=(hazard-a.alert)*(1-exp(-dt*(hazard>a.alert?10:3.8)))
   const dodge=(observer?43:(a.rare?117:156))*a.alert*a.sign
   a.dy+=(dodge-a.deflect)*dt*49
   a.dy*=exp(-10*dt)
   a.deflect+=a.dy*dt
   a.look+=(-dy/max(34,dist)-a.look)*(1-exp(-dt*6))
   a.react+=dt*a.alert*(observer?.35:.85)
   a.beat=rawPhase+a.react*tau
   a.time=h+phase
   const lag=glide?-3.3*cos(a.beat):flutter?3*sin(a.beat):0
   const kick=a.z===9||a.z===12?6*sin(a.beat-.43):0
   a.x=X+a.dir*kick
   a.y=Y+a.deflect+lag
   const slope=(a.arc*tau*cos(tau*u-.93)+(flutter?31*6.5*PI*cos(6.5*PI*u+phase):0)-52*PI*sin(PI*4*u+phase))/a.duration
   const speed=2120/a.duration*(1+.088*cos(tau*u+a.formation))
   const heading=atan2(slope+a.dy,speed)*(glide?.63:.8)
   a.angle+=(heading-a.angle)*(1-exp(-dt*8))
   a.opacity=(a.front||a.rare?.99:.92)*(leaving?1-smooth((mix-.74)/.26):smooth(mix/.65))
   a.visible=a.x>=-196&&a.x<=1868&&a.y>=-176&&a.y<=1117&&a.opacity>.002
   if(!a.visible)continue
   const presence=smooth(min(a.x+53,1725-a.x)/333)*smooth(min(a.y+58,999-a.y)/174)*a.opacity
   proximity=max(proximity,a.alert*presence)
   if(a.rare)rare=max(rare,presence)
   const relevance=presence*(a.rare?.58+.42*a.alert:a.alert)
   if(relevance>best){best=relevance;pan=max(-1,min(1,(a.x-836)/836))}
  }
  response={proximity,rare,pan}
 }
 function draw(c,s,front=false){
  if(closed)return response
  if(!front)update(s)
  for(const a of live)if(a.visible&&a.front===front)art.paint(c,a)
  return response
 }
 function stats(){
  return {zone,active:live.length,visible:live.filter(a=>a.visible).length,passes,encounters:seen,
   species:live.filter(a=>a.visible).map(a=>a.kind),rareName:live.some(a=>a.rare&&a.z===zone)?routes[zone][2]:null,
   ...response,disposed:closed}
 }
 function dispose(){
  closed=true;live.length=0;request=0;art.clear()
  response={proximity:0,rare:0,pan:0}
 }
 return {draw,summon,dispose,stats}
}
