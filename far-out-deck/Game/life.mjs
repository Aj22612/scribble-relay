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

function atelier(){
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
  fill(col,ed,.63)
 }
 function eye(x,y,r,col,look=0,blink=1){
  const h=max(.08,blink)
  dot(x,y,r,col,coal,.9,r*h)
  if(h>.32){
   dot(x+r*.18,y+look*r*.31,r*.68,coal,0,0,r*.68*h)
   dot(x+r*.31,y-r*.31,r*.25,bone)
  }
 }
 // A wing hinges at the shoulder, elbow and wrist. Its primaries trail each
 // downstroke. A flexed return draws them in behind the bird's back.
 function bird(a){
  const {kind:k,beat:p,rare:R,time:t,alert:q}=a
  const blue=k==='heron',swift=k==='swift',silk=k==='tropic'
  const flick=sin(p),bank=.2*sin(t*2)+a.angle*.46
  const rest=(1-smooth((sin(t*1.49+a.phase)-.12)*4))*(1-q)
  const arch=1-(blue?.56:.82)*rest
  function wing(near){
   const tilt=(near?1:-1)*(.36+bank)
   const sweep=sin(p-.19)*arch
   const bent=max(0,cos(p-.4))*arch
   const w=near?1:.88
   const elbowX=-6-5*bent,elbowY=-5-16*(sweep-tilt)*w
   const wristX=elbowX+11-16*bent,wristY=elbowY-13*(sin(p-.43)*arch-tilt)*w
   const y=wristY-(swift?28:32)*(sin(p-.74)*arch-tilt*.81)*w
   const x=wristX-(swift?37:19)-sin(p-.66)*6-14*bent-12*(1-arch)
   const under=smooth((8-wristY)/17)
   const lerp=(lo,hi)=>Math.round(lo+(hi-lo)*under)
   const tone=swift?'#28538c':blue?
     'rgb('+lerp(51,147)+','+lerp(70,171)+','+lerp(117,206)+')':
     'rgb('+lerp(197,255)+','+lerp(214,248)+','+lerp(241,220)+')'
   const upper=swift?'#6584a8':blue?'#7cc6dc':bone
   const g=grad(1,-6,x,y,tone,blue?'#456794':swift?'#14223e':'#8598bb',navy)
   c.beginPath();c.moveTo(12,-4)
   c.quadraticCurveTo(elbowX+6,elbowY,wristX+5,wristY)
   c.quadraticCurveTo(wristX+2,wristY+(y-wristY)*.55,x,y)
   c.lineTo(x-6,y+(wristY-y)*.45)
   c.quadraticCurveTo(elbowX-28,elbowY,-12,-4);fill(g,navy,1.1)
   for(let i=0;i<(R?10:6);i++){
    const j=i/(R?9:5),endX=x-j*(blue?18:9)-sin(j*PI)*6,
      endY=y+(wristY-y)*(blue?j*.64:j*.81)+3.2*sin(p-i*.082)*j+(near?1:-1)*j*3
    const sx=wristX+3-j*13,sy=wristY+(elbowY-wristY)*j*.48
    vane(sx,sy,(sx+endX)*.5+3,(sy+endY)*.5,endX,endY,blue?5.2:4.3,
         j<.44||blue||swift?j<.2?'#1c203f':'#304670':tone,navy,.68)
   }
   for(let j=0;j<=4;j++){
    const u=j/4
    vane(4-12*u,-3,wristX-u*17,(wristY-3)*.75,wristX-u*21-4,wristY+.23*(y-wristY)-u*(wristY-elbowY)*.66,
      6.4,tone,swift?'#233e61':'#485578',.67)
   }
   line(12,-4,elbowX+6,elbowY,wristX+4,wristY,upper,1.4)
   line(wristX+4,wristY,wristX-1,wristY+(y-wristY)*.46,x,y,blue?'#7f9fcd':swift?'#89c2ec':'#ffdda1',1)
  }
  c.save();c.globalAlpha*=.78;wing(false);c.restore()
  const tail=sin(t*3.4)*3+flick*arch*2
  if(blue){
   for(let i=-1;i<=1;i+=2){
    line(-12,1,-25,1,-46,tail+i*1.25,navy,1.9)
    line(-42,tail+i,-48,tail+i,-54,tail+i*2,'#bd7947',.88)
   }
  }
  for(let i=-1;i<=1;i+=2){
   vane(-7,0,-24,tail+.8*i,-(blue?27:38),tail+i*(swift?8:5),6,swift?navy:pearl,navy)
   if(silk)ribbon(-20,0,-78,tail+3*i,t*4.1+.6*i,2.1,bone,'#8094bd',6)
  }
  shape('M-27 -3Q-19 -3 -10 -7Q-1 -11 11 -5Q20 -2 17 2Q14 9 -4 7L-16 3Z',
     grad(0,-9,0,7,swift?'#53698a':blue?'#799eba':'#fff6dd',swift?'#152343':'#e2eafa',swift?'#733935':blue?'#57719c':'#d6957c'),navy,1.4)
  if(blue){
   shape('M6 3Q23 8 17 -4C10 -12 9 -17 23 -15L28 -10Q16 -12 20 -8C30 5 18 15 3 6',grad(12,-12,23,2,'#d0dbff','#746c92',bone),navy,1.2)
   line(19,-10,26,1,14,7,'#6588b5',1.5)
   line(19,-16,7,-18,1,-11,navy,1.6)
   line(22,-15,9,-15,4,-9,navy,.9)
  }
  c.save();c.translate(blue?23:15,blue?-14:-5)
  shape('M-6 2Q-4 -7 3 -5Q9 -4 8 1L2 6L-2 6',swift?'#253551':bone,navy,1.1)
  shape('M-5 1Q-3 -9 6 -4L8 -1L-3 2Z',blue?'#356091':navy)
  vane(6,0,10,0,blue?28:swift?12:19,blue?-1:1,blue?3.1:2.4,gold,coal)
  eye(4,-1,1.45,blue?gold:bone)
  c.restore()
  wing(true)
 }
 // Petal borders, eyespots and fine veins are projected together as pairs of
 // independently beating forewings and hindwings on the thorax.
 function moth(a){
  const {kind:k,beat:p,time:t,rare:R}=a, bug=k==='ember'||k==='sun',
   floral=k==='bud'||k==='orchid',fire=k==='sun'
  const lit=bug?gold:floral?'#ffafcc':'#76fff2',tone=bug?'#df4222':floral?'#bb56c6':'#2e8fda',
   rim=bug?'#ffec98':floral?'#f6ddff':'#e4fffd'
  shine(-4,0,R?68:49,lit,.16)
  for(const side of [-1,1]){
   for(const fore of [0,1]){
    const phi=p-(!fore?.56:0), open=sin(phi)*.63+side*.45+.09*sin(t*1.5)
    const sweep=cos(phi)*.23-(fore?0:.18)
    if(!fore&&R&&!bug){
     const rootY=30*open-side*1.91
     ribbon(-20-sweep*30,rootY,-77,-4+side*21,t*4+side*.6,5,lit,rim,16)
     ribbon(-22-sweep*30,rootY,-82,7+side*20,t*3.3+side*.45,2,tone,lit,10)
    }
    c.save()
    c.transform(fore?1:.87,side*.08,-sweep,open,fore?8:0,0)
    if(side<0)c.globalAlpha*=.85
    const g=grad(0,0,-7,54,tone+'d0',lit+'cf',tone+'d7',navy)
    if(!fore){
     shape(bug?'M0 0Q-6 23 -39 38Q-48 26 -14 6Z':'M0 0C-7 34 -16 43 -29 40Q-39 38 -37 31Q-47 20 -25 14Z',g,rim,1.15)
     for(let i=0;i<5;i++)line(0,0,-6-i*3,16,-14-i*6,36-i*i*.83,'#2f205a9b',.93)
     if(!bug)eye(-24,28,5,lit)
    }else{
     shape(bug?'M0 0C6 17 4 39 -25 54C-40 57 -22 21 0 0Z':floral?
       'M0 0C12 16 19 32 14 48Q7 60 3 53Q-3 59 -6 51Q-14 53 -16 40Q-24 35 -15 26Z':
       'M0 0Q14 12 12 60Q-4 47 -12 45C-28 42 -14 18 0 0Z',g,rim,1.2)
     if(bug){
      for(let i=0;i<4;i++)line(0,2,-12+i*3,27,-28+i*4,53-i*2,'#fffaaba6',.96)
     }else{
      for(let i=0;i<5;i++)line(0,2,-10+i*3,21,-13+i*6,42+i*2,'#302059bc',1)
      line(-15,32,0,49,11,40,navy,3)
      for(let i=0;i<5;i++)dot(-12+i*5.4,37+2.3*sin(i*.7)+i*2.2,1.9,bone)
      dot(-1,26,6.2,tone,navy,1.2,8.8,-.27);dot(-1,26,4,navy,bone,1,5.5,-.27);dot(-.6,24,1.9,lit)
     }
    }
    c.restore()
   }
   line(14,-2,18,side*9,28,side*11+2*sin(t*5),lit,1)
  }
  for(let i=5;i>=0;i--){
   const X=-5*i+5,Y=.115*i*i*sin(t*3.1-i*.33)
   dot(X,Y,5,grad(X,Y-5,X,Y+4,lit,tone,navy),coal,.9,6-i*.62)
  }
  if(bug)for(let i of [-1,1]){
   const u=i*(9+3*sin(p-.4))
   vane(7,0,-9,u*1.7,-25,u,10,grad(1,0,-19,u,fire?bone:gold,tone,'#6e2034'),gold)
   line(6,0,-4,u*1.2,-25,u,lit,.92)
   if(R)for(let j=0;j<3;j++)dot(-5-5*j,u*(.75+j*.09),1.11,navy,lit,.4)
   line(7,2*i,4,i*7,1,i*8,navy,1.5)
   line(1,i*8,-4,i*13,-9,i*14,lit,1.2)
  }
  dot(9,0,8,grad(8,-6,9,6,lit,tone,navy),navy,1.3)
  eye(14,-3,3.6,rim,a.look)
  if(fire){
   vane(10,-4,21,-5,30,-17,4,'#e76e33',lit)
   shine(-24,0,21,'#ff8227',.46)
  }
 }
 // Body contours follow a travelling lateral wave. The tail hinges later and
 // turns farther, while the gill, eye and face stay on the rigid head.
 function fish(a){
  const {kind:k,time:t,rare:R,beat:p}=a, sail=k==='marlin',lion=k==='lion',angler=k==='angler',
    veil=k==='veil'||k==='sunfish',dart=k==='glider'||sail
  const light=angler?'#83ffe1':sail?'#ffcf6d':lion?'#ffb678':veil?'#ffdf82':'#77f9ff',
    mid=angler?'#41578d':lion?'#cd4729':veil?'#de8633':'#2c73ba',
    belly=angler?'#4f90af':lion?'#fee7cb':veil?'#ffffc7':pearl
  const wave=(i)=>sin(p-i*.78)*i*i*.19
  const cy=wave(6), fy=wave(7), scale=dart?.61:angler?1.35:1
  if(veil||angler)shine(-10,0,70,light,.13)
  function fan(x,y,dx,dy,w,n,q,g,offset=0){
   const rib=i=>{const u=i/n,arc=sin(PI*u),s=q-.83*u
    return [x+dx*(.74+.32*arc)-dy*w*(u-.5)+sin(s)*5,y+dy*(.75+.3*arc)+dx*w*(u-.5)+offset*cos(s+u)]}
   c.beginPath();c.moveTo(x,y)
   for(let i=0;i<=n;i++){const [X,Y]=rib(i);c.lineTo(X,Y)}
   c.closePath();fill(g,navy,.84)
   for(let i=0;i<=n;i++){
    const[X,Y]=rib(i)
    line(x,y,(X+x)/2-3*sin(q),(Y+y)/2-5*cos(q),X,Y,light,.9)
    if(R&&i%2===0)dot(X*.85+x*.15,Y*.85+y*.15,1.5,bone,mid,.6)
   }
  }
  const caudal=grad(-33,cy,-76,fy,mid,light+'be',mid+'48')
  if(veil){
   for(let i=-1;i<=1;i++)ribbon(-32,cy,-105-abs(i)*8,i*29,p*.63+i,10+3*i,caudal,light,18)
   fan(-32,cy,-49,fy-cy,1.14,7,p,caudal,9)
  }else{
   for(const d of [-1,1]){
    vane(-34,cy,-46,cy+4*d,-54,fy+d*(dart?18:12),8,caudal,navy)
    line(-36,cy,-43,cy+2*d,-54,fy+d*(dart?18:12),light,.92)
   }
  }
  if(lion||sail||angler||veil){
   const base=grad(0,-10,-4,-46,mid,light+'ad',mid+'22')
   fan(7,0,-14,-(sail?46:lion?42:23),1.14,9,p,base,3)
   if(lion)for(let i=0;i<9;i++){
    const x=16-i*5.3
    vane(x,-2,x-i*.8,-28,x-i*2.2,-37-8*sin(i*.47)+2*cos(p-i*.7),
     1.9,bone,mid,.93)
   }
  }
  c.save();c.scale(1,scale)
  c.beginPath();c.moveTo(35,0)
  c.bezierCurveTo(36,-11,15,-21,-6,-14)
  c.bezierCurveTo(-21,-10+wave(2),-26,-5+wave(4),-39,(cy-4)/scale)
  c.lineTo(-39,(cy+4)/scale)
  c.bezierCurveTo(-22,3+wave(4),-17,13+wave(2),5,14)
  c.bezierCurveTo(20,16,32,8,35,0);c.closePath()
  fill(grad(0,-17,0,16,light,mid,angler?navy:mid,belly,angler?navy:bone),navy,1.5)
  if(lion)for(let i=0;i<6;i++){
   let x=20-i*9,y=wave(i*.7)
   const h=1-i*.104
   vane(x,-13*h+y,x+6*h,y,x-4*h,y+14*h,4.8*h,belly,'#85213f')
  }
  for(let i=0;i<8;i++)dot(10-i*5.6,wave(i*.7)-4+2*cos(i*2.5),i%2?1:1.45,light)
  line(13,-10,-7,0,-36,cy/scale,light,1.07)
  if(R){
   // Herringbone rows turn into a fine pattern of crescent scales near the flank.
   for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const x=9-i*5.1-j%2*2, y=j*3.4-5+wave(i*.52)
    line(x,y,x-3,y+1.25,x-.45,y+2.8,'#ffffff52',.7)
   }
   line(-15,-11,-2,-17,15,-15,light,1.32)
   line(12,12,-3,12,-14,7,'#ffffd86a',.84)
  }
  line(14,-7,7,1,16,11,navy,1.65)
  line(12,-5,7,2,13,8,light,.86)
  c.restore()
  if(angler){
   const end=48+6*sin(t*2.1),top=-29+7*cos(t*2.1)
   c.beginPath();c.moveTo(11,-18);c.bezierCurveTo(16,-49,45,-58,end,top);fill(null,light,1.48)
   shine(end,top,24,light,.83)
   dot(end,top,4.2,bone,light,1.4,5.8)
   c.save();c.translate(0,sin(p*.4)*1.4)
   shape('M16 4Q25 13 40 -2L41 6Q31 21 15 16Z',mid,navy)
   shape('M19 4Q31 6 38 -2Q40 7 29 12Z',coal)
   for(let i=0;i<4;i++){
    vane(24+i*4,4-i*.76,26+i*4,5-i*.76,26+i*4,9-i*.86,1.43,bone)
    vane(30+i*3,13-2*i,30+i*3,9-2*i,28+i*3,8-2*i,1.47,light)
   }
   c.restore()
  }else line(28,1,31,2,35,0,navy,1.4)
  if(sail)vane(27,-1,34,-2,63,-4,3,'#224072',light)
  eye(22,angler?-8:-5,angler?6:dart?3.4:4.7,angler?light:gold,a.look)
  const d=sail?-35:dart?-54:lion?-36:-24,yy=sail?18+sin(p)*14:dart?-20+sin(p)*24:17+sin(p-.56)*8
  fan(8,1,d,yy,dart?.42:lion?1.18:.86,R?8:5,p,grad(8,1,d,yy,mid,light+'bd',belly+'66'),3)
 }
 // The siphon gives a quick kick just after the mantle contracts.
 function swimmer(a){
  const {kind:k,beat:p,rare:R,time:t}=a, shrimp=k==='krill',dark=k==='bobtail',gem=k==='geode'
  const lit=shrimp?'#ffce9e':gem?'#f8adff':dark?'#aef7ff':'#98ffe9',tone=shrimp?'#ff6554':gem?'#9655c1':dark?'#6369b9':'#237eae'
  const pulse=((1+cos(p))*.5)**4
  shine(-4,0,R?62:37,lit,.18)
  for(let i=0;i<(R?9:6);i++){
   const s=i/(R?8:5)-.5
   const origin=shrimp?-5:R?-7:-12
   ribbon(origin,16*s,-52-17*(1-abs(s))+8*sin(p+i*1.9),s*(shrimp?32:(35-18*pulse)),
       p*.83+i*.94,R?5:3.4,i%2?tone:lit,navy,9)
  }
  if(R){
   // The curved shell is wound logarithmically. Each septum runs from the
   // old whorl to the lip and follows the growth axis.
   c.save();c.translate(4,-8);c.rotate(-.12+.15*cos(p*.66))
   const shell=grad(8,-41,-17,33,bone,lit,tone,'#392750')
   dot(1,-2,31.5,shell,coal,1.42,32)
   if(gem)for(let j=-4;j<=4;j++){
    const d=j*.41
    const y=-cos(d),x=sin(d),h=40+5*sin(j*4)
    c.save();c.rotate(d)
    c.beginPath();c.moveTo(-5,-25);c.lineTo(-6,-h+7);c.lineTo(0,-h);c.lineTo(6,-h+6);c.lineTo(5,-28);c.closePath()
    fill(grad(-5,-26,0,-h,tone,'#8754d0',bone),navy,1.1)
    line(0,-h,3,-h+2,2,-h+6,bone,.77)
    line(2,-h+6,1,-35,2,-28,lit,1)
    line(2,-h+6,-2,-h+6,-6,-h+7,bone,.68)
    c.restore()
   }
   for(let j=0;j<15;j++){
    const u=j*.38+.66,d=cos(u),v=sin(u)
    vane(11*d,11*v,19*d-7*v,19*v+7*d,31*d,31*v,j%2?4:6.7,
        j%2?'#532a6c78':gem?'#942781':'#166595',navy,.6)
    dot(27*d,27*v,1.25,bone)
   }
   c.beginPath()
   for(let i=0;i<=76;i++){
    const u=.16*i,r=1.6*exp(.239*u)
    c.lineTo(r*cos(u),r*sin(u))
   }
   fill(null,navy,2)
   dot(-1,0,5.6,tone,navy);dot(-2,-1,2.9,bone)
   c.restore()
   shape('M-22 13C-18 3 -7 6 0 12Q22 24 34 2Q34 22 9 26Q-8 29 -22 13',grad(0,9,0,31,bone,tone,navy),navy,1.4)
   for(let i=0;i<2;i++)ribbon(-6,20,-76-i*15,14+i*12,p-i*.8,3.6,lit,tone,19)
  }else if(shrimp){
   for(let i=7;i>=0;i--){
    const x=16-i*6,y=sin(p-i*.68)*i*.66+(i-3)**2*.53-3
    dot(x,y,7,grad(x,y-7,x,y+6,bone,tone,navy),navy,.8,8-i*.55,-.33)
    vane(x+1,y+3,x+4,y+11,x-5+4*cos(p-i*.7),y+15,2,lit,tone,.5)
   }
   for(let i=-1;i<=1;i+=2)line(16,-3,42,-23+i*6,52,4*i+7*sin(p*.36),lit,.9)
   vane(16,-2,29,-7,43,-8,3,lit,navy)
  }else{
   const radial=10+5*(1-pulse),x=29+6*pulse
   for(const i of [1,-1])vane(9,4*i,24,(24-pulse*6)*i,x,1,11,lit+'9a',tone)
   c.beginPath();c.moveTo(-21,0);c.bezierCurveTo(-19,-radial*1.4,21,-radial,x,0)
   c.bezierCurveTo(21,radial,-19,radial*1.4,-21,0)
   fill(grad(0,-radial,0,radial,lit,tone,navy,tone),coal,1.2)
   for(let i=0;i<6;i++)dot(-2+i*4,-3+sin(p-i*.8)*2,1.25,lit)
  }
  const x=R?-12:shrimp?18:-12,y=R?12:0
  dot(x,y,R?10:7,grad(x,y-8,x,y+7,lit,tone,navy),navy)
  eye(x-1,y-1,R?5.8:4.4,bone,a.look)
 }
 // Articulated brass service insects with working focus rings and hinges.
 function tender(a){
  const {kind:k,time:t,beat:p,rare:R}=a
  const six=k==='orrery', wing=k==='courier'||k==='bee',pick=k==='miner'
  const beam=pick?'#ff9644':six?gold:ice,metal=grad(-1,-16,3,18,bone,gold,'#964221','#7d5c6a',navy)
  for(let d of [-1,1]){
   const h=sin(p+d*.29)
   if(pick){
    // A diamond-headed drilling carriage, jointed forearms and clamps.
    const y=d*(16+3*cos(p)), x=25+5*h
    line(6,0,-7,y,-21,y,navy,6)
    line(6,0,-7,y,-21,y,'#e3904b',3)
    line(-21,y,-2,y+d*5,x,y,navy,7)
    line(-21,y,-2,y+d*5,x,y,'#94a6c2',3)
    dot(-21,y,4,metal,navy)
    dot(x,y,3.6,metal,navy)
    vane(x,y,x+8,y,x+8,y-d*9,5,metal,navy)
    for(let j=0;j<3;j++)line(-6+4*j,y,-8+4*j,y+2*d,-8+4*j,y+5*d,gold,1.4)
   }else if(wing){
    for(let j=0;j<2;j++){
     const y=d*(16+8*j+13*sin(p-j*.97)),x=-(31+15*j)+3*h
     vane(-3*j,0,x*.3,y,x,y,8,grad(-6,0,x,y,beam+'52',pearl+'ae'),beam)
     line(-4,0,x*.71,y-4*d,x,y,bone,.82)
     if(R){
      for(let k=1;k<5;k++)line(-2+x*k*.14,y*k*.17,2+x*k*.15,y*k*.21,x*k*.13,y*k*.2+d*5,beam,.82)
      line(x*.1,y*.33,x*.5,y*1.11,x,y,gold,1.3)
     }
    }
   }else{
    c.save();c.translate(-3,d*12);c.rotate(.2*h)
    const h0=d*(17+5*cos(p*.5))
    dot(0,0,4,metal,navy,1.4)
    c.beginPath();c.rect(-15,0,30,h0);fill('#2c386f',gold,1.4)
    for(let j=-2;j<=2;j++)line(j*5,0,j*5,h0/2,j*5,h0,'#7793de',.87)
    line(-15,h0*.5,0,h0*.5,15,h0*.5,'#c4dfff',.68)
    c.restore()
   }
   if(pick)continue
   const b=10+h*d*4,vy=d*16
   line(1,d*6,b,d*10,b,vy,navy,4)
   line(1,d*6,b,d*10,b,vy,gold,1.7)
   dot(b,vy,2.5,pearl,navy)
   line(b,vy,b+9,d*17,b+16,d*(10+2*cos(p)),gold,2)
  }
  if(six){
   c.save();c.rotate(.44*t)
   for(let i=0;i<3;i++){
    c.rotate(PI/3)
    dot(0,0,44,null,gold,1.5,18)
    const u=t*1.3+i*1.73
    dot(44*cos(u),18*sin(u),4.3,metal,navy)
   }
   c.restore()
  }
  const flame=9+a.alert*15+3*cos(t*31)
  shine(-25,0,23,beam,.32)
  vane(-18,0,-24,0,-25-flame,0,4,beam)
  shape('M-23 -8H-16L-8 -14H8L17 -5V6L7 14H-8L-15 8H-23Z',metal,navy,1.5)
  for(let i=0;i<3;i++)line(-19+i*4,-6,-19+i*4,1,-19+i*4,6,navy,2)
  if(R&&wing){
   shape('M-18 5L-8 11L4 10L4 24L-18 24Z',grad(-19,6,-5,24,'#e5a55f','#723250',navy),navy,1.5)
   shape('M-17 12L-8 19L3 12M-17 24L-10 17M-6 18L3 24',null,gold,1)
   dot(-7,18,2.3,'#d34b21',gold)
   line(-8,-11,-12,-14,-19,-20,pearl,1.33);dot(-19,-20,2.2,'#ffb436',navy)
  }
  dot(2,0,9,navy,gold,1.4)
  dot(2,0,6,metal,coal)
  if(R)for(let j=0;j<6;j++){
   const u=t+j*PI/3
   dot(2+7.6*cos(u),7.6*sin(u),1.2,bone)
  }
  dot(12,-1,12,metal,navy,1.32)
  dot(17,-1,9,navy,pearl,.94)
  const yy=-1+a.look*3
  dot(18,yy,5.3,beam,navy);dot(20,yy-1,2.7,bone)
  dot(16,yy+1.1,2.6,navy)
  line(12,-6,17,-12,22,-6,bone,1.1)
  line(-24,-8,-17,-9,-9,-13,bone,1.5)
  for(let j=0;j<3;j++)dot(-15+j*3,9,1.13,beam,navy,.7)
  shine(20,yy,20,beam,.49)
  if(a.alert>.05){
   let alpha=c.globalAlpha;c.globalAlpha*=a.alert
   c.save();c.translate(21,yy);c.rotate(a.look*.52)
   shape('M0 -2L93 -23V23L0 2Z',grad(0,0,93,0,beam+'7e',beam+'00'))
   c.restore();c.globalAlpha=alpha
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
