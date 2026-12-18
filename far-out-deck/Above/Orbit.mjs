import {cel} from '../Engine/cels.mjs'
// A service drone, crew lift and clockwork model. Coordinates in the local 1254px sky.
const {sin,cos,PI,min,max,hypot,atan2,sqrt,abs}=Math, turn=2*PI
const ink='#110f26',shade='#343055',gold='#ed8f30',brass='#a54c26',sun='#ffe999',ice='#91eaff',snow='#f9fff9'
const clamp=u=>max(0,min(1,u)),sm=u=>(u=clamp(u),u*u*(3-2*u))
const band=(x,l,r,w)=>sm((x-l)/w)*sm((r-x)/w)
const ping=(p,pos,len)=>Math.exp(-(((p-pos)/len)**2))
function dot(c,x,y,r,color,edge=ink,w=1.5){
 c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=color;c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function box(c,x,y,w,h,col){
 c.fillStyle=col;c.fillRect(x,y,w,h)
}
function path(c,q){
 c.beginPath();c.moveTo(q[0],q[1])
 for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
}
function line(c,col,w,...q){
 path(c,q);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function plate(c,col,...q){
 path(c,q);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=1.8;c.strokeStyle=ink;c.stroke()
}
function gradient(c,x,y,u,v,...cols){
 const g=c.createLinearGradient(x,y,u,v)
 cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
}
function glow(c,x,y,r,hue,k){
 if(k<.005)return
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(k)
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,hue);g.addColorStop(.18,hue+'90');g.addColorStop(.56,hue+'25');g.addColorStop(1,hue+'00')
 box(c,x-r,y-r,2*r,2*r,g);c.restore()
}
// Ink drawings are in joint-local coordinates. Their highlights follow the
// mechanism, while the lens reflections below follow the observer.
const ivory='#fff4d9',plum='#412842',grape='#685378',linen='#e2bbb1',glint='#fff7c8',sepia='#783833'
const patterns=new Map()
function draw(c,d,fill,outline=ink,w=1){
 let P=patterns.get(d)
 if(!P){
  if(typeof Path2D!=='undefined')P=new Path2D(d)
  else {
   const words=d.match(/[MLQCZ]|-?(?:\d+\.?\d*|\.\d+)/g),size={M:2,L:2,Q:4,C:6,Z:0}
   P=[]
   for(let i=0,k;i<words.length;){
    if(words[i] in size)k=words[i++]
    const s=size[k]
    if(s===undefined||s===0&&i<words.length&&!(words[i] in size))throw new Error('Invalid contour '+d)
    P.push([k,...words.slice(i,i+s).map(Number)])
    i+=s;if(k==='M')k='L'
   }
  }
  patterns.set(d,P)
 }
 if(Array.isArray(P)){
  c.beginPath()
  for(const [op,a,b,e,f,g,h] of P){
   if(op==='M')c.moveTo(a,b)
   else if(op==='L')c.lineTo(a,b)
   else if(op==='Q')c.quadraticCurveTo(a,b,e,f)
   else if(op==='C')c.bezierCurveTo(a,b,e,f,g,h)
   else c.closePath()
  }
  if(fill){c.fillStyle=fill;c.fill()}
  if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke()}
 }else{
  if(fill){c.fillStyle=fill;c.fill(P)}
  if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke(P)}
 }
}
function touch(c,col,d,w=.8){draw(c,d,null,col,w)}
function wash(c,col,d){draw(c,d,col,null)}
function stud(c,x,y,r=1.5){
 dot(c,x,y,r,ink,null);dot(c,x-.14,y-.24,.68*r,'#ba7046',null)
 box(c,x-r*.58,y-r*.62,r*.76,r*.44,glint)
}
function pin(c,x,y,r){
 c.save();c.translate(x,y)
 dot(c,0,0,r,gradient(c,0,-r,0,r,'#fff5b8','#b6552c','#50324b'),ink,1.4)
 dot(c,0,0,r*.74,'#59293b',null)
 dot(c,-.35,-.32,r*.57,gradient(c,0,-r*.6,0,r*.6,glint,gold,'#aa5238'),null)
 if(r>3){
  line(c,'#552435',.96,-.27*r,.26*r,.29*r,-.31*r)
  line(c,'#ffe5a6',.55,-.19*r,.34*r,.37*r,-.22*r)
 }else box(c,-1.1,-1.1,1,1,sun)
 c.restore()
}
// The helmet has a split enamel shell and a hinged copper visor. Its horizon
// is a miniature of the luminous rim of Earth below the station.
function helm(c,x,y,look,size,angle,blink=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
 const enamel=gradient(c,1,-20,-5,18,ivory,'#ffdea0','#edb57a','#c4a5ad','#75618a','#302648')
 draw(c,'M-18 3 C-20 -10 -12 -18 -3 -19 Q10 -21 16 -9 Q21 -1 17 9 L14 13 Q6 19 -7 15 L-13 13 Q-19 10 -18 3Z',enamel,ink,1.55)
 wash(c,'#866486','M-15 8 Q0 17 15 8 L12 14 Q-6 20 -15 8Z')
 wash(c,ivory,'M-16 -7 Q-10 -19 2 -18 L-3 -16 1 -16 Q-9 -14 -16 -7')
 touch(c,plum,'M-7 -17 Q0 -16 4 -11 M1 -19 Q10 -16 12 -8 M8 -17 L10 -13 M-14 11 Q-4 17 8 14 M5 16 L7 13')
 touch(c,ivory,'M-12 -13 Q-5 -19 3 -18 M4 -18 Q12 -16 15 -9 M-1 13 L4 13')
 touch(c,sepia,'M-1 -16 L3 -14 M1 -16 L4 -14 M3 -16 L6 -14 M11 -12 L14 -8 M13 -11 L15 -8',.6)
 c.save();c.translate(look,-.8)
 const glass=gradient(c,-8,-10,2,12,'#9f5a27','#482036','#1f1628','#141535','#184089')
 draw(c,'M-14 -2 Q-11 -12 1 -12 Q13 -12 14 -3 Q16 8 5 11 Q-5 14 -11 8 Q-15 5 -14 -2Z','#af6a37',ink,1.4)
 draw(c,'M-13 -1 Q-11 -11 1 -11 C14 -11 19 5 5 10 Q-4 13 -10 7 Q-14 4 -13 -1Z',glass,'#431d31',.85)
 wash(c,'#175eae','M-11 5 Q-1 2 11 5 Q6 11 -3 10 L-9 8Z')
 wash(c,'#362855','M-7 8 Q0 5 8 7 L4 9 -1 10Z')
 touch(c,ice,'M-11 5 Q0 1 11 5',1.2)
 touch(c,'#7abff0','M-7 6 L-4 5 -3 6 1 5 M4 6 L7 6 M0 8 L-3 9',.72)
 touch(c,sun,'M-13 -3 Q-7 -13 4 -11 M8 -10 L10 -8 M-11 9 Q-5 14 3 11',1.05)
 touch(c,'#ffb735','M-12 -1 Q-9 -7 -7 -7 M10 -5 Q14 0 11 4',.8)
 const f=-3+.51*look
 glow(c,f,-6,10,'#ff9324',.74)
 ellipse(c,f,-6,3.4,1.7,-.57,'#ffdf83',null)
 ellipse(c,f-.45,-6.5,2.2,1.2,-.52,snow,null)
 wink(c,6,-3,4.1,.48+blink*.48)
 c.restore()
 for(const side of [-1,1]){
 const visible=sm((2.45-look*side)/5.1)
 if(visible<.03)continue
 c.save();c.scale(side,1)
 c.translate(19-4*visible,0);c.scale(.1+.9*visible,1);c.translate(-15,0)
 draw(c,'M11 -6 L16 -8 Q20 -8 20 -1 L19 6 14 9 10 7Z',enamel,ink,1.1)
 ellipse(c,15,.6,5.8,6.8,.07,gradient(c,14,-7,16,8,ivory,'#bf7165','#5b4a77'),ink,1.1)
 ellipse(c,15,.6,3.6,4.8,.03,'#84607e',plum,.92)
 ellipse(c,15,.6,2.2,3.55,.03,linen,ink,.69)
 touch(c,ivory,'M11 -3 L13 -5 16 -5 M19 4 L17 6 M14 -1 L14 1')
 draw(c,'M6 10 L12 8 15 12 9 14Z',grape,ink,.8)
 stud(c,10,11,1.35);c.restore()
 }
 c.restore()
}
// Padded limbs are built from a folded pressure sleeve, overlaid retaining
// rings and a scuffed overlap at the outer cuff.
function sleeve(c,x,y,u,v,r,tone='cream'){
 const L=hypot(u-x,v-y)
 if(L<1)return
 c.save();c.translate(x,y);c.rotate(atan2(v-y,u-x));c.scale(L/19,r/12)
 const base=tone==='cream'?gradient(c,0,-7,2,7,ivory,'#ffdfba','#e3bdb2','#9681a0','#463860'):
       gradient(c,0,-7,0,6,sun,'#e9983e','#9e452d','#5c3245')
 draw(c,'M-3 -4 Q-2 -7 2 -6 L4 -7 8 -5.6 Q11 -8 15 -5 L19 -6 Q23 -1 20 5 L16 6 13 5 Q10 8 6 6 L2 7 -2 5Z',base,ink,1.37)
 wash(c,'#503760b8','M1 5 L6 1 5 4 10 1 8 6 Q10 5 14 1 L13 4 18 2 15 5 10 6 8 5 5 6Z')
 touch(c,plum,'M1 -6 Q5 -4 5 1 M2 6 L7 0 M7 -5 Q11 -2 11 4 M6 5 L9 2 M13 -5 L14 -2 M14 5 Q14 1 17 -2',.82)
 touch(c,ivory,'M0 -4 L3 -3 4 -1 M6 -5 L9 -3 M11 -4 L13 -4 M8 0 L6 2 M14 0 L16 -3',1)
 draw(c,'M15 -6 Q17 -2 15 6 L19 6 Q21 0 19 -6Z',tone==='cream'?brass:shade,ink,.91)
 touch(c,sun,'M16 -5 L18 -5 18 -3 M16 3 L18 3',1.14)
 c.restore()
}
function boot(c,x,y,a){
 c.save();c.translate(x,y);c.rotate(a)
 draw(c,'M-7 -5 L5 -6 8 -1 8 6 4 9 -12 10 Q-17 6 -12 2 L-8 1Z',gradient(c,0,-6,2,10,ivory,linen,'#917797',shade),ink,1.55)
 draw(c,'M-14 6 Q-5 8 8 4 L8 8 3 10 -12 10Z','#514368',ink,1)
 wash(c,ivory,'M-13 4 L-10 2 -6 2 -3 6 -11 6Z')
 touch(c,plum,'M-7 1 L-4 5 M-6 -2 L-1 1 5 -1 M-3 -2 L0 4 M-1 -3 L2 3 M4 0 L4 4',.92)
 touch(c,linen,'M-12 8 L-10 8 M-8 8 L-7 9 M-4 8 L-3 9 M0 7 L1 8 M4 7 L5 7')
 stud(c,4,-2,2)
 c.restore()
}
function glove(c,x,y,a,open){
 c.save();c.translate(x,y);c.rotate(a)
 const leather=gradient(c,-6,-2,5,6,ivory,linen,'#887399','#422f53')
 if(open){
  draw(c,'M-5 4 L-9 0 Q-11 -3 -8 -3 L-5 -1 -7 -7 Q-7 -10 -5 -9 L-2 -4 -3 -10 Q-3 -12 -1 -11 L1 -5 2 -10 Q3 -12 4 -10 L4 -4 6 -7 Q8 -8 8 -5 L6 1 4 5 -3 6Z',leather,ink,1.05)
  touch(c,plum,'M-5 -1 L-2 2 -1 5 M-3 -4 L-1 -2 M1 -4 L1 -2 M4 -4 L3 -1 M-2 1 L4 0',.74)
  touch(c,ivory,'M-9 -2 L-6 0 M-6 -8 L-4 -5 M-2 -10 L0 -5 M3 -9 L3 -5 M7 -6 L5 -3')
 }else{
  draw(c,'M-4 -4 Q-9 -3 -7 0 Q-7 4 -3 5 L4 5 6 2 6 -3 3 -6Z',leather,ink,1.13)
  touch(c,plum,'M-7 -1 L-3 -2 -1 0 M-6 2 L-3 1 M-5 4 L-2 3 M0 -5 L-3 -3 -1 0 3 -1')
  touch(c,ivory,'M-6 -2 L-4 -3 M-6 0 L-3 -1 M-5 2 L-3 2 M-1 -3 L1 -4 4 -3')
 }
 c.restore()
}

function wink(c,x,y,r,k,col=snow){
 if(k<.015)return
 glow(c,x,y,r*1.6,col,.51*k)
 c.save();c.globalAlpha*=k;r*=.28+.72*k
 box(c,x-.72,y-r,1.44,r*2,col);box(c,x-r,y-.7,r*2,1.4,col);box(c,x-1.6,y-1.6,3.2,3.2,col)
 c.restore()
}
function hinge(c,x,y,u,v,w=6){
 const L=hypot(u-x,v-y)
 c.save();c.translate(x,y);c.rotate(atan2(v-y,u-x))
 const g=gradient(c,0,-w*.5,0,w*.5,ivory,'#be846e','#806284',shade)
 line(c,ink,w+3,0,0,L,0)
 line(c,g,w,0,0,L,0)
 line(c,ivory,.88,2,-w*.31,L-1,-w*.31)
 if(L>14){
  for(let j of [.23,.71]){
   let s=L*j
   line(c,ink,3,s,-w*.48,s,w*.48)
   line(c,'#eba450',1.4,s,-w*.48,s,w*.48)
   box(c,s-.6,-w*.48,1.2,1.42,glint)
  }
  line(c,plum,.9,L*.31,1,L*.63,1)
 }
 c.restore()
}

// A reflection moves down a panel and stops at each gold frame.
function mirror(c,t,q){
 c.save();path(c,q);c.closePath();c.clip()
 const x=q[0]+(t*270)-82,y=q[1]
 const g=gradient(c,x-40,y,x,y+30,'#badfff00','#a9dbff10','#e8faff69','#b7efff22','#e0ffff00')
 c.globalCompositeOperation='screen';box(c,0,y-3,155,190,g);c.restore()
}
function relay(c,img,t,s){
 const p=t%12,d=p%6,u=(p<6?1:-1)*(1-2*sm((d-3.35)/2.65))
 const approach=band(d,.05,3.28,.68)
 const proximity=sm((320-hypot(s.x-320,s.y-605))/190)
 const weld=band(d,.75,2.68,.27)
 const hot=weld*(.77+.17*sin(113*t)+.06*cos(81*t))
 const X=286+71*(1-u*u)+5*cos(t*turn/3)+18*proximity,Y=596-112*u+6*sin(t*turn/4)
 const tx=226+8*sm((d-.9)/1.78)+2*sin(t*8.7),ty=600-u*(66-10*sm((d-.95)/1.77))
 const ax=X-18,ay=Y+6
 // Wrist folds during transfers, touches the exact brass seam on arrival.
 const grasp=approach*.999, bx=(X-49)*(1-grasp)+grasp*tx,by=(Y+33)*(1-grasp)+grasp*ty
 const dx=bx-ax,dy=by-ay,len=hypot(dx,dy)||1
 const bend=min(32,sqrt(max(0,49*49-len*len/4)))
 const ex=ax+.48*dx+dy/len*bend,ey=ay+.48*dy-dx/len*bend
 mirror(c,t/8%1,[11,188,91,224,139,350,57,318])
 mirror(c,(t/8+.48)%1,[8,912,79,941,124,1055,52,1032])
 glow(c,194,517,29,'#ff9933',.45+.37*sin(t*PI))
 glow(c,194,683,29,'#ff9933',.46-.4*sin(t*PI))
 for(let j=0;j<6;j++)glow(c,225-(j-2.5)**2,566+13*j,11,'#ffc443',ping((t%2)/2,.18+.12*j,.08))
 // Umbilical with an asymmetric service loop.
 for(const [color,width,off] of [[ink,5,0],['#956273',2,-1],['#ffbe75',.7,-2]]){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  c.moveTo(145,601+off)
  c.bezierCurveTo(204,760+64*max(-u,0),X+35,726+63*max(-u,0),X+20,Y+13+off)
  c.stroke()
 }
 pin(c,145,601,5)
 hinge(c,ax,ay,ex,ey,7);hinge(c,ex,ey,bx,by,4)
 pin(c,ex,ey,7)
 const tool=atan2(by-ey,bx-ex)
 c.save();c.translate(bx,by);c.rotate(tool)
 draw(c,'M-23 -4 L-20 -6 -12 -5 -8 -3 -5 -2 -5 2 -11 5 -15 4 -20 6 -23 4Z',gradient(c,-16,-5,-16,5,sun,gold,brass,grape),ink,1.2)
 touch(c,plum,'M-19 -5 L-19 5 M-16 -5 L-16 4 M-10 -4 L-10 4 M-8 -3 L-8 3')
 touch(c,ivory,'M-21 -4 L-12 -3 M-14 0 L-11 0')
 line(c,ink,3.4,-6,0,0,0);line(c,ice,1.6,-6,0,0,0);c.restore()
 // Opposed articulated nacelles blow gently away from the lens.
 c.save();c.translate(X,Y);c.rotate(-.12*u+.044*sin(t*PI))
 const metal=gradient(c,-18,-18,5,22,'#fff4c3','#fec467','#df792b','#894045','#49375d')
 const shell=gradient(c,-9,-23,6,21,ivory,'#ffdb9e','#e5ab75','#b57b71','#735580','#342a4f')
 for(let k of [-1,1]){
  c.save();c.translate(k*23,0);c.rotate(-k*.25)
  const flame=8+4*sin(103*t*turn/24+k)+8*(1-u*u)
  draw(c,'M-6 -4 Q-4 -10 4 -8 L7 -4 6 4 4 7 7 13 6 16 -7 16 -7 13 -4 7 -6 3Z',gradient(c,-7,0,7,1,shade,linen,'#c4825e','#453054',gold),ink,1.4)
  touch(c,ink,'M-5 6 Q0 8 5 6 M-4 9 Q0 11 4 9 M-6 12 Q0 14 6 12')
  touch(c,sun,'M-5 -5 L-2 -7 1 -7 M-5 11 L-2 11 M-4 3 L-2 4')
  pin(c,0,-1,4.65)
  ellipse(c,0,16,6.2,2.8,0,'#1c5977',ink,1.24)
  ellipse(c,0,16,4.6,1.22,0,ice,null)
  c.save();c.translate(0,16);c.scale(1,flame/17)
  wash(c,gradient(c,0,0,0,16,snow,'#92eaff','#2a94ff00'),'M-4 0 Q-3 10 0 18 Q4 8 4 0Z')
  c.restore()
  glow(c,0,17,19,ice,.59)
  c.restore()
 }
 // Enamel inspection ball. Flexible shutter panels separate the side
 // pods from the optic, matching the maintenance robot in the hangar.
 draw(c,'M-23 -4 Q-21 -15 -11 -19 L3 -20 Q18 -19 22 -9 L24 -2 Q24 13 12 18 L-3 20 -13 17 Q-24 10 -23 -4Z',shell,ink,1.55)
 draw(c,'M-12 -18 L-9 -21 5 -21 8 -18 6 -15 -9 -15Z',metal,sepia,1)
 draw(c,'M-22 -7 L19 -7 22 -4 23 0 -22 0Z',metal,plum,.94)
 wash(c,'#693951','M-19 8 Q0 16 21 6 Q12 19 3 18 L-9 17Z')
 touch(c,plum,'M4 -14 Q16 -11 15 3 Q14 11 8 15 M17 -11 L20 -7 M18 0 L20 6 M0 14 L1 18 M-13 13 L-10 17 M10 -6 L15 0 M15 -6 L20 0',.96)
 touch(c,ivory,'M-20 -9 Q-17 -16 -11 -17 M-9 -20 L3 -20 M9 -17 Q17 -14 19 -10 M7 -4 L13 -4 M12 -7 L17 -7 M18 -4 L21 -1 M6 13 L10 11 M16 6 L17 2')
 draw(c,'M-9 13 L6 13 8 17 5 20 -8 20 -10 17Z',grape,ink,1)
 for(let i=0;i<4;i++)line(c,ink,1,-6+3*i,15,-5+3*i,18)
 for(let i=0;i<3;i++)line(c,plum,1,12+i*2,8,14+i*2,5)
 stud(c,16,-9,1.52);stud(c,19,3,1.5);stud(c,5,15,1.3)
 c.save();c.translate(-4,-1)
 dot(c,0,0,15,gradient(c,0,-15,4,12,ivory,linen,'#836384',plum),ink,1.42)
 dot(c,0,0,12.15,'#44314f',plum,.87)
 dot(c,0,0,10.8,gradient(c,-6,-11,4,9,'#6f8399','#122c51','#0a102b','#1c3954'),ink,.96)
 touch(c,ivory,'M-12 -6 Q-7 -15 3 -14 M7 -12 L9 -10 M12 3 Q11 9 4 12')
 touch(c,'#ab8995','M-11 3 Q-10 9 -3 11 M6 10 L9 7')
 for(let j=0;j<6;j++)stud(c,13.4*cos(j*PI/3),13.4*sin(j*PI/3),1.1)
 const bearing=atan2(s.y-Y,s.x-X)
 const pupilX=-3+(5*cos(bearing)+3)*proximity,pupilY=3*u+(5*sin(bearing)-3*u)*proximity
 dot(c,pupilX,pupilY,5.6,'#145ca0',ink,1)
 dot(c,pupilX-.5,pupilY-.6,3.7,ice,null)
 dot(c,pupilX-1,pupilY-1,2,snow,null)
 glow(c,pupilX,pupilY,11,'#26dcff',.56)
 touch(c,'#e3ffff','M-8 -5 Q-5 -9 -2 -9 M3 -8 L6 -6 M0 9 L3 8',1.36)
 c.restore()
 line(c,ink,3,12,-15,16,-26)
 line(c,sun,.85,12,-17,15,-26)
 pin(c,12,-14,2.5)
 dot(c,16,-26,3,'#fb5724');dot(c,15,-27,1.1,sun,null)
 glow(c,16,-26,12,'#ff5c25',ping(d%1,.18,.13))
 c.restore()

 if(hot>.01){
   glow(c,bx,by,51,'#40baff',hot)
   glow(c,bx,by,19,'#edffff',hot)
   wink(c,bx,by,13,hot)
   for(let j=0;j<8;j++){
     const f=(t*3+j*.381)%1,a=j*2.4+sin(t*3),r=25*f
     c.save();c.globalAlpha*=hot*(1-f)
     line(c,j%3?ice:sun,1.3,bx+r*cos(a),by+r*sin(a),bx+(r+4)*cos(a),by+(r+4)*sin(a));c.restore()
   }
 }
 if(hot<.05)wink(c,1040,88,9,ping(p,4,.5))
}


function relayDish(c,img,a,k){
 // Pivot behind the feed arm, then restore the stationary trunnion in front.
 c.save()
 path(c,[1050,210,1184,210,1186,287,1176,304,1158,303,1148,315,1151,333,1050,333]);c.closePath();c.clip()
 c.drawImage(img,887,207,141,129,1049,207,141,129)
 c.restore()
 c.save();c.translate(1169,309);c.rotate(a);c.translate(-1169,-309)
 path(c,[1058,209,1183,209,1183,274,1174,294,1162,297,1156,314,1147,325,1128,334,1058,334])
 c.closePath();c.clip()
 c.drawImage(img,1057,208,127,127,1057,208,127,127)
 c.restore()
 c.save();c.translate(1169,309);c.rotate(a)
 glow(c,-89,-75,30,ice,k)
 wink(c,-89,-75,9,k)
 c.restore()
 c.save()
 c.beginPath();c.arc(1169,309,12.5,0,turn);c.clip()
 c.drawImage(img,1156,296,27,27,1156,296,27,27)
 c.restore()
}
function liftPod(c,t,p,speed,arrive,k,s){
 // The guides stay square to the rails, the lower cabin has a damped swing.
 const brake=sin(25*max(0,p-4.77))*Math.exp(-max(0,p-4.77)*5)
 for(let side of [-1,1]){
  const x=side*13
  box(c,x-7,-64,14,118,ink);box(c,x-5,-63,10,116,shade)
  box(c,x-6,-62,4,114,'#887180');box(c,x-4,-63,1.5,110,sun)
  for(let y of [-56,49]){
   c.save();c.translate(x,y)
   draw(c,'M-10 4 L-9 -5 Q-6 -11 0 -11 Q8 -10 10 -5 L11 4 6 10 -6 10Z',
    gradient(c,-6,-10,6,8,ivory,gold,brass,grape),ink,1.5)
   dot(c,0,0,8,'#412042',ink,.84)
   c.save();c.rotate((s.y||0)*side/8)
   for(let j=0;j<6;j++){
    c.rotate(turn/6)
    line(c,ink,3,1.5,0,7,0)
    line(c,'#e89642',1.8,1,0,7,0)
    line(c,glint,.68,3,-.51,6,-.51)
   }
   c.restore()
   pin(c,0,0,3.92)
   touch(c,ivory,'M-8 -4 Q-5 -10 3 -9 M5 -9 L7 -7 M-9 3 L-7 6 M7 5 L8 2')
   draw(c,'M-11 4 Q-6 6 0 6 L9 4 11 7 9 10 -10 10Z',gradient(c,-10,4,11,10,gold,'#975249',grape),ink,.85)
   stud(c,-7,7,1.37);stud(c,7,7,1.37)
   c.restore()
  }
 }
 for(let u of [-1,1]){
   const x=u*(25+5*(1-arrive))
   line(c,ink,7,x,-52,x,-29);line(c,'#ad918e',3,x,-52,x,-29)
   box(c,x-5,-55,10,7,ink);box(c,x-3,-54,6,4,arrive>.7?ice:gold)
 }
 hinge(c,-24,-45,24,-45,6)
 c.save();c.rotate(.022*speed*sin(turn*t/8)+.027*brake)
 const face=gradient(c,-43,0,46,0,'#331f37','#9c472e','#dc8935','#ffdc81','#bc5b2b','#472b3f')
 const steel=gradient(c,-3,-38,9,34,'#ffc178','#8f616c','#3f2d52','#2a2546')
 const roof=gradient(c,0,-42,1,-16,glint,'#e59950','#a03d29','#6d2538','#3a2041')
 for(let side of [-1,1]){
   c.save();c.scale(side,1)
   draw(c,'M27 -22 L27 -49 29 -53 32 -49 32 -33 38 -30 38 -23Z',face,ink,1.1)
   touch(c,sun,'M30 -50 L30 -34 M29 -31 L34 -29')
   pin(c,29,-33,3.3)
   draw(c,'M8 30 L21 30 19 46 12 49 6 46Z',steel,ink,1.4)
   touch(c,gold,'M8 44 L9 35 M15 44 L17 36')
   c.restore()
 }
 draw(c,'M-41 -13 Q-45 -34 -27 -38 Q-5 -46 20 -40 Q40 -38 42 -22 L42 14 Q42 30 28 34 Q0 42 -23 35 Q-42 30 -42 16Z',face,ink,1.5)
 draw(c,'M-42 -20 Q-42 -36 -23 -39 Q-2 -44 24 -39 Q40 -36 42 -21 L25 -17 -22 -16Z',roof,ink,1.29)
 // Copper roof shingles. Each slice follows the curvature of the canopy.
 wash(c,'#f2ad4f','M-39 -27 Q-35 -36 -15 -38 L-6 -38 Q-19 -35 -23 -27 L-29 -26 -27 -29 -33 -27Z')
 wash(c,'#722332','M10 -39 Q32 -36 39 -27 L34 -28 39 -24 14 -23 26 -26 22 -27Z')
 touch(c,ink,'M-15 -40 Q-31 -36 -33 -23 M-5 -41 Q-16 -35 -16 -21 M6 -41 Q15 -34 15 -21 M17 -40 Q30 -35 32 -22 M-39 -28 Q-7 -33 39 -28')
 touch(c,sun,'M-38 -30 Q-31 -38 -17 -38 M-28 -34 L-30 -29 M-12 -36 L-14 -31 M-34 -26 Q-13 -31 4 -29 M26 -29 L34 -27 M16 -37 L19 -35')
 touch(c,'#ffca71','M-36 -28 L-35 -30 M-24 -34 L-21 -35 M-26 -26 L-23 -26 M-7 -36 L-4 -37 M-11 -25 L-7 -26 M5 -33 L8 -32 M23 -30 L26 -30 M33 -26 L36 -25',.7)
 draw(c,'M-22 -39 L-18 -46 Q-6 -48 18 -46 L23 -39 17 -36 -19 -36Z',steel,ink,1.25)
 draw(c,'M-21 -40 L-21 -38 21 -38 21 -40Z',gold,ink,.7)
 for(let j=-3;j<=3;j++)line(c,j===0&&k>.4?ice:ink,1.92,j*4,-44,j*4,-42)
 touch(c,ivory,'M-17 -45 L-9 -45 M2 -45 L15 -45 M-18 -38 L9 -38')
 draw(c,'M-44 -24 Q0 -28 44 -24 L46 -20 44 -17 Q1 -21 -44 -17 L-46 -21Z',gradient(c,0,-26,0,-17,ivory,'#b56142','#793d41','#371f3a'),ink,1.1)
 touch(c,glint,'M-42 -23 Q-9 -26 16 -25 M26 -24 L40 -23')
 for(let i=-4;i<=4;i++)stud(c,i*10,-22+.11*i*i,1.32)
 for(let j=-1;j<=1;j++){
   c.save();c.translate(j*23,abs(j)*.8);c.scale(1-abs(j)*.15,1)
   draw(c,'M-12 15 L-12 -10 Q-12 -19 0 -19 Q12 -19 12 -10 L12 15Z',steel,ink,1.2)
   draw(c,'M-10 12 L-10 -9 Q-10 -17 0 -17 Q10 -17 10 -9 L10 12Z',gradient(c,-2,-17,0,14,'#a2421f','#f99a23','#fff098','#f08522','#7e2b2f'),ink,.96)
   touch(c,sun,'M-11 -7 Q-11 -16 -3 -17 M11 -5 L11 7 M-10 13 L9 13')
   c.save();c.beginPath();c.rect(-9,-14,18,26);c.clip()
   const watch=sm((360-hypot(s.x-52,s.playerHeight-s.y))/290)
   const lean=sin(turn*t/12+j)*1.1+watch*2.2
   const h=-4+abs(j)*3+sin(t*PI+j)*.7
   c.save();c.translate(lean,h);c.scale(j===1?-1:1,1)
   draw(c,'M-9 17 L-8 8 Q-7 6 -3 5 L-3 3 Q-7 -1 -4 -4 Q1 -7 4 -3 L4 -1 5 0 4 1 3 3 1 4 2 5 5 7 8 17Z','#40233c','#56202a',.7)
   wash(c,'#682840','M-7 11 L-5 7 -2 6 -1 10 -4 8Z')
   touch(c,'#b56836','M-6 10 L-5 7 -3 6 M2 -3 L3 -1 M0 6 L2 8',.85)
   if(!j){
    const angle=sin(50*turn*t/24)*.48
    line(c,plum,2.65,1,7,5,6,6+sin(angle)*4,-1)
    line(c,'#a32929',2.6,-4,5,3,4)
    line(c,gold,.9,-4,4,1,3)
    dot(c,6+sin(angle)*4,-2,1.8,plum,null)
    draw(c,'M-4 -3 Q-1 -9 4 -5 L5 -3 1 -4Z',brass,sepia,.77)
   }else if(j===1){
    wash(c,ink,'M-7 -3 L-4 -5 -3 -7 4 -6 5 -3 7 -2 0 -3Z')
    touch(c,sun,'M1 -1 L3 -1',1.1)
   }else{
    dot(c,-4,-4,2.7,plum,null)
    touch(c,brass,'M-4 5 L2 5 3 8',1.4)
   }
   c.restore()
   touch(c,sepia,'M-10 -9 L10 -9 M-10 8 L10 8 M-4 -17 L-4 -9 M4 -17 L4 -9',1.2)
   touch(c,'#fff3bb7d','M-11 -2 L-1 -16 M2 -2 L11 -14 M-10 8 L-6 3',1.2)
   c.restore()
   c.restore()
 }
 draw(c,'M-44 15 Q-2 19 44 15 L45 21 41 24 Q0 28 -41 24 L-45 21Z',gradient(c,0,15,0,26,sun,'#ba714f','#6c475c','#322142'),ink,1.3)
 touch(c,glint,'M-43 16 Q-14 19 12 18 M19 18 L40 16')
 touch(c,plum,'M-39 22 Q2 26 39 22 M-34 25 L-29 30 M-23 26 L-18 34 M16 35 L22 26 M33 25 L29 30')
 for(let i=-4;i<=4;i++)stud(c,i*10,21-.16*i*i,1.5)
 draw(c,'M-26 31 Q0 35 26 31 L22 38 15 40 -17 40 -23 37Z',steel,ink,1.5)
 touch(c,sun,'M-20 32 Q-2 35 16 33')
 line(c,ink,5,-14,36,14,36)
 line(c,arrive>.65?'#50d3ad':'#ce651f',2.6,-14,36,14,36)
 for(let j of [-10,-5,0,5,10])line(c,ink,1,j,34,j,39)
 glow(c,0,36,18,'#65fede',arrive*.57)
 for(let x of [-39,39,-11.5,11.5]){
   line(c,plum,3,x,-15,x,13);line(c,gold,1.25,x-.63,-14,x-.63,12)
   for(let y of [-14,-2,10])stud(c,x,y,1.68)
 }
 line(c,ink,4,32,-31,39,-42);line(c,gold,1.2,31,-32,38,-43)
 dot(c,39,-42,3.3,gold);glow(c,39,-42,18,'#ff864a',k)
 wink(c,39,-42,8,k)
 c.restore()
}

// The lift attendant waits behind the brass rail, waves the hand lamp then goes back inside.
function attendant(c,img,t,p,arrive){
 const gate=band(p,3.5,8.73,.44)
 if(!gate)return
 c.save();c.globalAlpha*=gate
 const u=sm((p-3.5)/1.32)-sm((p-7.45)/1.34)
 const x=1131-u*53,stepping=sin(u*PI*8),wave=band(p,4.87,7.56,.42)
 c.translate(x,458-1.7*abs(stepping))
 for(let j of [-1,1]){
  const ax=j*3,ux=ax-j*stepping*5.5
  sleeve(c,ax,10,ux,21,5.6,'gold')
  c.save();c.translate(ux,22);c.scale(.43,.43);boot(c,0,0,0);c.restore()
 }
 draw(c,'M-7 -5 L6 -6 9 0 6 7 8 13 -8 14 -6 7 -9 2Z',gradient(c,-7,-4,6,14,glint,gold,brass,shade),ink,1.25)
 draw(c,'M6 -6 L10 -7 13 -4 13 7 6 8Z',gradient(c,8,0,12,0,linen,grape,plum),ink,.97)
 touch(c,ink,'M-7 7 L7 7 M-3 -1 L-2 11 M7 4 L10 4 M8 1 L12 1')
 touch(c,ivory,'M-5 0 L-5 4 M0 2 L3 2 M-5 9 L-4 11 M4 11 L5 9')
 stud(c,0,7,1.7)
 sleeve(c,6,-2,7,6,4.8)
 const tip=-.16-wave*(.93+.41*sin(9*t)),x1=-11+10*cos(PI-tip),y1=4+16*sin(tip)
 sleeve(c,-6,-1,-11,4,4.7,'gold');sleeve(c,-11,4,x1,y1,4.6)
 helm(c,-1,-10,-5,.51,-.07-.15*wave,wave)
 c.save();c.translate(x1,y1);c.rotate(tip*.23)
 draw(c,'M-6 -4 L-7 -10 -4 -13 0 -12 1 -5 -2 -3Z',arrive>.42?ice:gold,ink,1.26)
 touch(c,shade,'M-3 -4 L-2 0 M-6 -10 L0 -10 M-6 -6 L0 -6',1.45)
 touch(c,ivory,'M-5 -9 L-4 -7 M-3 -9 L-3 -7')
 glow(c,-3,-8,17,arrive>.42?ice:gold,.57+.36*wave)
 c.scale(.47,.47);glove(c,0,0,.4,false);c.restore();c.restore()

 // Draw the actual rail over the suit and leave the far depth visible.
 for(const [x,y,w,h] of [[1057,457,75,5],[1058,472,71,2],[1073,463,5,21],[1097,463,5,21],[1117,467,4,16],[1048,483,99,6]])c.drawImage(img,x,y,w,h,x,y,w,h)
}
function tether(c,img,t,s){
 const p=(t+1.52)%12
 const q=sm(p/4.81)-sm((p-7.55)/4.45)
 const y=53+500*q+1.5*sin(turn*t/3)*sin(PI*q)
 const speed=sin(PI*q)*Math.sign(6-p),arrive=band(p,4.6,7.69,.29)
 const blink=ping(p,4.83,.19)+ping(p,5.31,.18)
 const answer=ping(p,5.91,.15)+ping(p,6.39,.15)
 const angle=-.05-.47*sm((y-113)/405)+.024*sin(5*PI*t/12)+.011*sin(PI*t/3)
 relayDish(c,img,angle,blink+answer*.58)
 glow(c,1048,425,35,'#ff924a',.14+.79*answer)
 wink(c,1048,425,10,answer)
 glow(c,1207,461,47,'#ff9734',.08+.2*arrive)
 glow(c,1137,763,55,'#ff8121',.07+.16*band(p,5.8,10,.72))
 // The amber reflection follows the dish across the two glazed quarters.
 const orbit=t*turn/24
 for(const [x0,y0,offset] of [[1204,459,sin(orbit)],[1137,762,cos(orbit)]]){
  c.save()
  c.beginPath();c.arc(x0,y0,27,0,turn);c.clip()
  const q=x0+21*offset
  box(c,x0-31,y0-31,62,62,gradient(c,q-9,y0-2,q+9,y0+2,'#fff8df00','#fff4b64a','#fff8df00'))
  c.restore()
 }
 attendant(c,img,t,p,arrive)
 c.save();c.translate(52,y)
 liftPod(c,t,p,speed,arrive,blink+answer*.5,{x:s.x,playerHeight:s.y,y})
 c.restore()
 glow(c,51,623,19,ice,arrive*.38)
 wink(c,155,1084,8,ping(p,8.71,.39))
}


// Replace the two occupied slots with short, matched sections of brass rail.
function rail(c,img){
 for(let [x,y,r] of [[944.7,542.6,15.3],[932.4,635.6,15.2]]){
  c.save();c.beginPath();c.arc(x,y,r,0,turn);c.clip()
  c.drawImage(img,x-180,y-120,60,52,x-30,y-26,60,52)
  c.lineCap='round'
  const curve=(col,w,dx,dy)=>{
   c.beginPath();c.strokeStyle=col;c.lineWidth=w
   if(y<590){
    c.moveTo(920+dx,549+dy);c.quadraticCurveTo(944+dx,542.2+dy,965+dx,536.3+dy)
    c.moveTo(923+dx,578+dy);c.quadraticCurveTo(926+dx,557+dy,972+dx,546.9+dy)
   }else{c.moveTo(911+dx,634+dy);c.quadraticCurveTo(933+dx,637+dy,955+dx,637.6+dy)}
   c.stroke()
  }
  curve(ink,4.2,0,.2);curve('#953e24',2.55,0,0);curve(y<590?'#f79943':'#ffcb76',1.3,0,-.6)
  c.restore()
 }
}
function marble(c,img,blue,x,y,a){
 const r=blue?13.5:13.25,sx=blue?932.35:944.95,sy=blue?635.55:542.45
 c.save();c.translate(x,y)
 dot(c,0,3.6,4.3,gold)
 const alpha=.94+.17*sin(a)
 c.scale(alpha,alpha)
 dot(c,0,0,r+.32,'#1a153c',ink,1)
 c.save();c.beginPath();c.arc(0,0,r,0,turn);c.clip()
 c.drawImage(img,sx-r,sy-r,r*2,r*2,-r,-r,r*2,r*2)
 const rx=1013-x,ry=577-y,ray=max(1,hypot(rx,ry))
 const illuminance=gradient(c,0,0,rx/ray*r,ry/ray*r,'#ffaa1800','#ffb74430','#ffcb6f9e')
 c.globalCompositeOperation='lighter';box(c,-r,-r,r*2,r*2,illuminance)
 c.restore()
 c.restore()
}
function orrery(c,img,t,s){
 const a=turn*t/12
 const near=sm((420-hypot(s.x-985,s.y-580))/300)
 // Sweep two planets around the original tilted hoops at a 2:3 ratio.
 const outer=a+2.02,inner=a*1.5+4.07
 const wheels=[
  [true,980+123.6*cos(outer),583-16*cos(outer)+52.2*sin(outer),outer],
  [false,1008+87*cos(inner),575.1-7*cos(inner)+36.1*sin(inner),inner]
 ].sort((a,b)=>sin(a[3])-sin(b[3]))
 rail(c,img)
 const masks=[[986,549,55,53],[1069,569,44,58]]
 for(const [blue,x,y,p] of wheels){
   if(x>1107)continue
   marble(c,img,blue,x,y,p)
   if(sin(p)<0){
    for(let [mx,my,w,h] of masks)c.drawImage(img,mx,my,w,h,mx,my,w,h)
   }
   if(x>1060){
    c.save()
    c.beginPath();c.moveTo(1101,533);c.lineTo(1130,530);c.lineTo(1130,645)
    c.lineTo(1081,645);c.lineTo(1080,594);c.lineTo(1089,553);c.closePath();c.clip()
    c.drawImage(img,1077,529,55,118,1077,529,55,118);c.restore()
   }
 }
 const align=(.5+.5*cos(outer-inner))**18
 const hand=sm(.5+.5*cos(outer-.7))
 observer(c,img,t,1008+87*cos(inner),575.1-7*cos(inner)+36.1*sin(inner),align,near)
 glow(c,1008,572,43,'#ff9e37',.17+.35*align+.14*near)
 wink(c,1002,566,7,(.5+.5*sin(3*a))**6)
 glow(c,1059,677,23,'#ff9035',.29+.45*hand)
 glow(c,1114,416,23,'#ff9035',.29+.45*(1-hand))
 const aperture=cos(a)*42
 c.save();c.beginPath();c.arc(1192,586,48,0,turn);c.clip()
 const g=gradient(c,1171+aperture,550,1214+aperture,581,'#fde9c600','#fff5c680','#fca35700')
 box(c,1136,529,107,111,g)
 c.restore()
 const surge=.5+.5*sin(2*a)
 // Warm glints skim the right-hand shoulder of the impact basin.
 c.save();c.translate(410,1013)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<11;i++){
   c.save();c.rotate(-1.43+.15*i+.014*cos(2*a+i*3))
   const extent=92+32*sin(i*11.23)+16*cos(3*a+i)
   c.globalAlpha=.24+.07*sin(i*7+3*a)
   path(c,[7,-5,extent,0,7,4]);c.fillStyle=gradient(c,6,0,extent,0,'#ffbf4d','#ff6d0100');c.fill()
   c.restore()
 }
 c.restore()
 glow(c,410,1013,61,'#ff732b',.11+.22*surge)
 glow(c,410,1013,14,sun,.23+.33*surge)
 wink(c,696,94,5,(.5+.5*cos(2*a))**13)
 wink(c,721,415,5,(.5+.5*sin(3*a))**12)
 wink(c,788,756,5,(.5+.5*cos(3*a))**20)
}
export function details(c,img,n,t,s={}){
 c.save();c.lineCap='round';c.lineJoin='round'
 const ship={x:s?.x??627,y:s?.y??627}
 if(n===4){relay(c,img,t,ship);rigger(c,t,ship)}
 if(n===5){tether(c,img,t,ship);ferry(c,t,ship)}
 if(n===6){orrery(c,img,t,ship);updraft(c,t,ship)}
 c.restore()
}

// A watchkeeper checks the inner planet with a short brass transit telescope.
// The tripod feet and observer stay behind the original balcony rail.
function observer(c,img,t,px,py,align,dock){
 const focus=band(t%12,.7,7.77,.81)+band(t%12,8.1,11.75,.65)
 const aim=atan2(666-py,1112-px)
 const ax=1112,ay=666
 c.save();c.translate(ax,ay)
 for(const side of [-1,1]){
   line(c,ink,4,0,0,side*9,49)
   line(c,gold,1.4,0,0,side*9,49)
 }
 hinge(c,0,1,0,21,3)
 const a=aim*focus+.14*(1-focus)
 const headX=6+21*cos(a)+4*(1-focus),headY=3+21*sin(a)
 for(let side of [-1,1]){
  const ax=25+side*5,bx=23+side*8
  sleeve(c,ax,30,bx,44,7)
  c.save();c.translate(bx,44);c.scale(.62,.62);boot(c,0,0,.13);c.restore()
 }
 draw(c,'M29 14 L35 13 41 17 41 29 37 34 30 33Z',gradient(c,32,16,37,31,linen,grape,shade),ink,1.18)
 touch(c,ink,'M36 16 L35 31 M36 19 L41 19 M36 26 L41 26')
 line(c,brass,1.62,39,21,39,25)
 sleeve(c,headX,headY+4,27,31,16)
 draw(c,'M17 27 Q24 30 35 26 L34 34 Q28 38 17 33Z',gradient(c,16,28,35,35,ivory,linen,grape),ink,1)
 touch(c,shade,'M18 29 Q25 32 34 28 M26 31 L26 34 M30 30 L30 33',1.3)
 pin(c,21,31,2.53)
 helm(c,headX,headY,-5,.58,a*.58,focus)
 const hx=6*cos(a),hy=6*sin(a)+4+2*sin(11*turn*t/24)
 sleeve(c,headX+4,headY+8,13,22,6);sleeve(c,13,22,hx,hy,5)
 c.save();c.rotate(a)
 if(!cel(c,'lens',-28,-9.1,50,18.25)){
   line(c,ink,6,-1,0,18,0);line(c,gold,3,0,0,16,0)
   draw(c,'M-23 -6 L6 -4 6 4 -23 6Z',gradient(c,0,-6,0,6,sun,gold,brass,shade),ink,1.1)
   touch(c,shade,'M-17 -5 L-17 5 M-14 -4 L-14 4 M-8 -4 L-8 4')
   ellipse(c,-24,0,3,7,0,ice,ink,1.46)
 }
 pin(c,0,3,3.68)
 c.restore()
 c.save();c.translate(hx,hy);c.scale(.54,.54);glove(c,0,0,a,false);c.restore()

 glow(c,-25*cos(a),-25*sin(a),15,ice,align*.84+focus*.24+dock*.31)
 c.restore()
 c.save()
 path(c,[1090,701,1125,696,1170,692,1170,696,1125,700,1090,705])
 c.closePath();c.clip();c.drawImage(img,1088,688,93,22,1088,688,93,22)
 c.restore()
 for(const [x,y,h] of [[1091,704,15],[1111,703,13],[1130,700,16],[1151,699,12]])c.drawImage(img,x,y,5,h,x,y,5,h)
 c.save();path(c,[1090,719,1138,715,1168,712,1168,730,1090,730]);c.closePath();c.clip()
 c.drawImage(img,1089,710,82,23,1089,710,82,23);c.restore()
}


// In the upper berth a rigger unfolds a replacement solar blanket while
// the machine below closes the final weld on the receiving ring.
function ellipse(c,x,y,r,h,a,col,edge=ink,w=1.5){
 c.beginPath();c.ellipse(x,y,r,h,a,0,turn);c.fillStyle=col;c.fill()
 if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
}
function curve(c,col,w,x,y,...pts){
 c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y)
 for(let i=0;i<pts.length;i+=6)c.bezierCurveTo(...pts.slice(i,i+6))
 c.stroke()
}
function rigger(c,t,s){
 const a=turn*t/12,p=t%12
 const pull=.5+.5*cos(a+PI/2)
 const close=sm(1-hypot(s.x-396,s.y-350)/310)
 const x=292+157*pull+31*close,y=382-53*pull+sin(2*a+1)*14-21*close
 // Single cable belongs to the safety reel, lower line follows the suit.
 const loop=y+146-57*pull
 // Copper braid and sheathed strain relief at both ends, with the necks
 // of the ferrules kept tangent to the live cable.
 for(const [col,w,off] of [[ink,5.3,0],['#844039',3.65,-.56],['#e2945b',2,-1],[sun,.75,-1.4]]){
  curve(c,col,w,88,235+off,185,431+off,x-164,loop+off,x+9,y+13+off)
 }
 for(let u of [.09,.12,.44,.455,.82,.86]){
  const v=1-u
  const ox=v*v*v*88+3*v*v*u*185+3*v*u*u*(x-164)+u*u*u*(x+9)
  const oy=v*v*v*235+3*v*v*u*431+3*v*u*u*loop+u*u*u*(y+13)
  const a=atan2(v*v*196+2*v*u*(loop-431)+u*u*(y+13-loop),v*v*97+2*v*u*(x-349)+u*u*173)
  c.save();c.translate(ox,oy);c.rotate(a)
  draw(c,'M-2 -3 L2 -3 2 3 -2 3Z',gradient(c,0,-3,0,3,glint,grape,'#282341'),ink,.8)
  c.restore()
 }
 c.save();c.translate(88,235);c.rotate(1.102)
 draw(c,'M0 -8 L10 -7 15 -5 24 -4 24 4 14 5 9 8 0 8Z',gradient(c,1,-7,2,7,sun,brass,grape),ink,1.16)
 touch(c,ink,'M11 -6 L11 5 M16 -4 L16 5 M20 -4 L20 4')
 touch(c,ivory,'M12 -5 L18 -3 M21 -3 L23 -3')
 c.restore()
 dot(c,89,236,8,brass);pin(c,89,236,6)
 const end=x-43,ey=y-8
 const reach=hypot(end-124,ey-315)
 const seg=reach/7
 c.save();c.translate(124,315);c.rotate(atan2(ey-315,end-124))
 for(let i=0;i<7;i++){
  const L=i*seg,fold=(i%2?1:-1)*sqrt(max(0,49**2-seg*seg))*.28,cy=14+11*pull
  c.save()
  c.transform(seg/40,2*fold/40,0,cy/20,L,-fold)
  const bed=gradient(c,1,-16,38,18,i%2?'#261e5d':'#40368b','#5941a2','#342664','#181e4c')
  draw(c,'M0 -20 L40 -20 40 21 0 21Z',bed,ink,1.6)
  for(let ix=0;ix<4;ix++)for(let j=0;j<3;j++){
   c.save();c.translate(2+ix*9.35,-17+j*11.6)
   draw(c,'M0 1 L2 0 8 0 8 10 1 10 0 8Z',null,'#9883ce',.64)
   touch(c,'#7762ba','M1 3 L7 3 M1 5 L7 5 M1 7 L7 7',.5)
   if((ix+j+i)%3===1)touch(c,'#bda3ee','M2 1 L4 1 M0 5 L0 7 M5 9 L7 9',.84)
   c.restore()
  }
  wash(c,'#8ad8ff26','M5 17 L23 -17 32 -17 15 17Z M17 17 L34 -17 36 -17 19 17Z')
  const g=5+35*sm((cos(a*3-i*.37)+1)*.5)
  box(c,1,-17.3,38,34,gradient(c,g-12,-2,g+13,6,'#aeeeff00','#e2ebff44','#aeeeff00'))
  draw(c,'M0 18 L40 18 40 23 0 23Z',gradient(c,0,18,0,23,sun,brass,plum),ink,.93)
  draw(c,'M0 -21 L40 -21 40 -18 0 -18Z',gold,ink,.86)
  touch(c,glint,'M3 -21 L15 -21 M19 -21 L34 -21 M7 18 L21 18 M32 18 L38 18')
  touch(c,'#a985da','M0 -16 L0 16 M38 -17 L38 16')
  for(let k of [6,23,33])stud(c,k,20,1.32)
  c.restore()
  pin(c,L,-cy-fold,2.8);pin(c,L,cy-fold,2.8)
  const flash=ping(p,6.46+i*.25,.36)+ping(p,1.4+i*.21,.28)
  wink(c,L+seg*.5,-cy,8,flash,ice)
 }
 pin(c,0,0,6);pin(c,reach,0,6)
 c.restore()
 c.save();c.translate(x,y);c.rotate(-.17+.16*sin(2*a)+.12*close)
 const pearl=gradient(c,-12,-10,8,23,ivory,'#e3c3b1','#a38ca5','#6e547d','#43395b')
 for(let j of [-1,1]){
  const step=sin(a*3+j*1.57)
  const kx=13*j+6*step,ky=31+5*step
  const fx=23*j+11+9*step,fy=ky+15-3*j
  sleeve(c,7*j,13,kx,ky,14)
  sleeve(c,kx,ky+3,fx,fy,12)
  boot(c,fx,fy,.25+.33*step)
  c.save();c.translate(kx,ky);c.rotate(.26*j)
  draw(c,'M-7 -2 L-4 -6 3 -7 7 -3 7 3 4 7 -4 7 -8 2Z',gradient(c,0,-6,2,7,ivory,linen,grape),ink,1.2)
  draw(c,'M-6 -1 L-3 -5 3 -5 5 -1 4 3 -3 4Z',linen,sepia,.78)
  touch(c,ivory,'M-6 0 L-3 -4 2 -4 M-4 1 L-2 -2 M4 4 L6 1')
  stud(c,5,1,1.35);c.restore()
 }
 draw(c,'M8 -20 L20 -24 25 -21 28 -15 28 10 24 15 15 17 11 8Z',pearl,ink,1.7)
 draw(c,'M21 -18 L26 -16 26 10 22 12Z',gradient(c,21,0,26,0,brass,sun,brass),ink,.9)
 touch(c,ink,'M22 -11 L26 -11 M22 -9 L26 -9 M22 3 L26 3 M22 6 L26 6')
 touch(c,ivory,'M22 -13 L22 -15 25 -14 M23 -6 L23 0')
 line(c,ink,2.7,23,-18,25,-37);line(c,ivory,.9,22,-20,24,-35)
 dot(c,25,-37,2.1,'#ff634d');wink(c,25,-37,6,.5+.5*cos(6*a),'#ff6430')
 draw(c,'M-13 -15 L10 -17 16 -11 18 -6 14 3 16 9 13 17 8 20 1 19 -5 21 -14 19 -16 12 -14 6 -19 1Z',pearl,ink,1.75)
 draw(c,'M-13 -8 L-7 -4 5 -4 12 -8 16 -5 10 0 8 11 -10 11 -12 1Z',grape,ink,.96)
 touch(c,plum,'M-14 6 L-10 10 M-13 4 L-9 6 M9 9 L14 4 M10 6 L14 2 M-13 15 L-9 18 -7 16 M4 19 L8 16 M10 18 L12 15')
 touch(c,ivory,'M-13 2 L-11 4 M12 3 L9 6 M-12 16 L-9 17 M3 17 L6 16')
 draw(c,'M-16 8 Q0 13 14 7 L15 14 Q0 20 -16 14Z',gradient(c,-12,7,12,12,gold,sun,brass),ink,1)
 draw(c,'M-6 10 L2 10 3 16 -6 16Z','#624960',ink,1)
 touch(c,gold,'M-4 11 L1 11 1 14 -4 14Z M5 11 L8 10')
 for(let j of [-11,12])pin(c,j,12,3.7)
 draw(c,'M-15 -6 L2 -7 6 -3 6 6 -11 8 -15 4Z',gradient(c,0,-4,1,7,ivory,linen,'#786188'),ink,1.3)
 draw(c,'M-12 -4 L-4 -5 -4 0 -12 1Z','#19365a',ink,.85)
 touch(c,ice,'M-11 -1 L-10 -2 -9 -1 -7 -3 -6 -2')
 pin(c,1,-1,2.7)
 for(let k=0;k<4;k++)box(c,-10+k*3,3,1.7,1.7,k===1?ice:plum)
 // The left glove remains on the moving latch, even as the suit pitches.
 const ang=.17-.16*sin(2*a)-.12*close
 const lx=-43*cos(ang)+8*sin(ang),ly=-43*sin(ang)-8*cos(ang)
 sleeve(c,-14,-7,-27,4,11);sleeve(c,-27,4,lx+3,ly+1,9)
 glove(c,lx,ly,.3,false)
 const wave=band(p,7.3,10.83,.42)*(1-close)+close
 const ex=23+6*wave,ew=7-8*wave
 const hx=ex+7+9*sin(7*t)*wave,hy=ew+12-31*wave
 sleeve(c,11,-8,ex,ew,12);sleeve(c,ex,ew,hx,hy,10)
 glove(c,hx,hy,atan2(hy-ew,hx-ex)+PI/2,wave>.4)
 c.save();c.translate(13,-6);c.rotate(-.25)
 draw(c,'M-4 -5 L3 -7 7 -3 7 3 1 6 -5 2Z',pearl,ink,1.05)
 draw(c,'M-1 -3 L5 -3 5 1 -1 3Z','#842635',plum,.75)
 touch(c,sun,'M0 0 L2 -2 4 -1')
 c.restore()
 draw(c,'M-17 -12 Q0 -7 13 -12 L14 -6 Q2 0 -17 -5Z',gradient(c,-15,-8,14,-8,shade,gold,linen,grape),ink,1.4)
 touch(c,ivory,'M-15 -7 Q0 -3 11 -8')
 helm(c,-5+5*wave,-23+1.4*cos(3*a),-5+8*wave,1.04,.05*cos(3*a),wave)
 c.restore()

 // The solar bus reports power back to the reel as each fold opens.
 wink(c,90,236,9,ping(p,8.35,.48),ice)
}


// The orange light in the outer window marks a pressure-locked ferry berth.
// It cycles in step with the real cable car and the keeper's signal lamp.
function ferry(c,t,s){
 const p=(t+1.52)%12,a=t*turn/12
 const q=p<4.48?1-sm((p+.76)/4.11):sm((p-4.48)/2.58)-sm((p-11.24)/4.11)
 const outbound=band(p,4.45,7.08,.68),inbound=band((p+.76)%12,.0,4.11,.97)
 const underway=max(outbound,inbound),dock=band(p,7.02,11.27,.45)
 const u=clamp(q)
 const x=193+750*u
 const avoid=sm(1-hypot(x-s.x,496-s.y)/235)*underway
 const y=550-98*u+sin(PI*u)*(99+227*inbound+14*sin(a*3))+74*avoid
 const lean=.076*sin(turn*u)+.016*sin(5*a)+.13*inbound
 const lockFlash=ping(p,7.29,.16)+ping(p,8,.16)
 const pulse=.34+.27*sin(4*PI*t)
 const brasscoat=gradient(c,1030,433,1035,483,'#fff1b9','#ee8f38','#8d3a2b','#643250')
 // Accordion gangway, opened bellows, travelling pressure band.
 const port=1037-29*dock
 for(let i=0;i<7;i++){
   const dx=port+(1050-port)*i/7
   c.save();c.translate(dx,451)
   draw(c,'M0 -9 L3 -12 7 -10 9 -5 9 6 7 11 3 13 0 10Z',gradient(c,0,-11,1,12,ivory,'#bd733a',shade,'#74353f',brass,ink),ink,.9)
   wash(c,'#24587a','M1 -4 L6 -5 7 -1 6 3 1 4Z')
   touch(c,dock>.81?ice:'#ef6d29','M1 -3 L5 -4 6 -2 M1 3 L4 3',1.1)
   touch(c,sun,'M1 -9 L3 -11 6 -10 M2 8 L5 7')
   c.restore()
 }
 for(let y of [442,461]){
   line(c,ink,2.8,port,y,1051,y)
   line(c,brasscoat,1.23,port,y,1051,y)
 }
 c.save();c.translate(port-1,452)
 draw(c,'M-2 -14 L3 -16 6 -10 6 12 3 15 -2 13 -4 7 -4 -9Z',gradient(c,-5,0,6,0,sepia,'#bd704c',sun,brass,shade),ink,1.1)
 touch(c,shade,'M-3 -9 L5 -9 M-4 -7 L5 -7 M-3 6 L5 6 M-3 8 L5 8')
 touch(c,ivory,'M0 -6 L0 4 M-2 -12 L1 -14 M-2 11 L2 12')
 pin(c,1,-9,2.4);pin(c,1,8,2.4)
 c.restore()
 wink(c,1048,425,10,lockFlash,ice)
 if(dock>.02)glow(c,1040,448,35,ice,.34*dock)
 c.save();c.translate(x,y);c.rotate(lean)
 // This is a reversible passenger launch. Its bow always points to the
 // lift. Underslung retro-rockets push it astern into the outpost mooring.
 const w=158,scale=w/590
 c.scale(scale,scale)
 c.translate(-317,-647)
 for(const side of [-1,1]){
  const jet=side===1?inbound:outbound
  for(const j of [-1,1]){
   const X=side===1?598:40,Y=side===1?646+j*33:688+j*13
   c.save();c.translate(X,Y);c.scale(side,1)
   if(side<0){
    c.rotate(.21)
    draw(c,'M-49 -12 L-45 13 -9 12 -1 9 2 -9 -12 -14Z',gradient(c,0,-12,0,12,ivory,gold,brass,shade),ink,3)
    touch(c,ink,'M-13 -8 L-14 9 M-8 -9 L-9 10',2.25)
   }
   if(jet>.004){
    const L=(88+11*sin(45*t+j)+6*cos(27*t+j))*jet
    c.save();c.scale(max(.006,L/88),side===1?1:.57)
    wash(c,gradient(c,0,0,89,0,snow,ice,'#128aff7f','#4261ff00'),'M-4 -17 C21 -13 47 -8 67 -9 L55 -5 95 -3 70 1 77 4 Q34 4 -2 18Z')
    wash(c,'#ebffffd0','M-5 -9 Q25 -3 52 -4 L34 0 46 1 3 10Z')
    touch(c,'#93e8ff','M4 -13 Q24 -9 33 -10 M3 14 L47 7 M37 0 L63 -1',1.3)
    c.restore()
    glow(c,0,0,67,'#70dbff',jet*.7)
   }
   c.restore()
  }
 }
 if(!cel(c,'ferry',22,465,590,294)){
  // A compact painted copy is available offline while the sheet loads.
  draw(c,'M26 687 L56 611 Q61 575 112 561 Q202 553 513 564 L561 598 566 698 535 729 110 732 Q41 729 26 687Z',gradient(c,200,550,200,732,glint,'#206b83','#af4733','#592542'),ink,7)
  for(let h of [614,678]){
   ellipse(c,555,h,53,27,0,gradient(c,0,h-26,0,h+26,sun,gold,brass,shade),ink,5)
   ellipse(c,520,h,20,26,0,sepia,ink,4)
  }
  draw(c,'M53 618 L132 618 116 668 38 668Z','#317298',ink,5)
  touch(c,sun,'M64 604 L481 604 M40 681 L491 681 M135 615 L118 665 M151 613 L150 669',6)
  for(let j=0;j<5;j++){
   const u=186+j*65
   box(c,u-27,619,54,53,ink);box(c,u-23,624,46,43,gradient(c,0,622,0,668,brass,sun,gold))
  }
  line(c,brass,7,209,553,209,488);dot(c,209,484,12,gold,ink,3)
 }
 // Every passenger sits behind the mullions. A child moves up to the
 // middle pane and waves just as the pressure lock changes to blue.
 for(let i=0;i<5;i++){
  const x=[185,252,317,381,444][i],amplitude=sin(a*2+i*1.63),lean=amplitude*2+3*dock
  c.save();c.beginPath();c.rect(x-21,626,42,41);c.clip()
  if(i!==3){
   c.save();c.translate(x-3+lean,645+(i===2?11-10*dock:i===0?1:-1)+1.2*cos(4*a+i))
   c.scale(i%2===0?-1:1,1)
   draw(c,'M-18 27 L-15 16 Q-13 12 -6 11 L-4 6 Q-10 -2 -6 -6 Q-4 -10 3 -8 L7 -6 7 -2 9 0 7 1 6 5 3 6 3 10 Q14 12 15 18 L17 28Z','#4b2537','#762f20',1.1)
   if(i===1)draw(c,'M-9 -4 L-6 -11 5 -12 7 -7 13 -6 Q6 -3 -9 -4Z',ink,plum,.7)
   else if(i===0)ellipse(c,-7,-5,5,5,0,plum,null)
   else if(i===4)touch(c,plum,'M-10 -1 Q-10 -12 3 -9 L9 -3 M-9 1 L-9 6',4)
   touch(c,'#cd6e39','M-11 16 L-6 13 2 13 M-6 11 L3 10 M5 -5 L6 -2',1.6)
   if(i===2){
    const arm=sm((dock+underway-.34)*2)
    const hx=13+3*sin(t*8)*arm,hy=15-19*arm
    line(c,plum,4,6,14,10,16,hx,hy)
    line(c,plum,2.3,hx-2,hy-3,hx,hy,hx+2,hy-3)
   }
   c.restore()
  }
  for(let y of [639,653])line(c,'#7c310d',2,x-24,y,x+24,y)
  for(let u of [x-7,x+7])line(c,'#742b0a',2,u,623,u,668)
  line(c,'#fff3ba4f',4,x-22,649,x-1+amplitude*5,625)
  line(c,'#fff3ba72',1.8,x-19,653,x+3+amplitude*5,625)
  c.restore()
 }
 const lit=dock>.82?ice:'#ff7b28'
 glow(c,213,482,54,lit,pulse+.23+lockFlash)
 dot(c,213,482,8,dock>.82?ice:glint,null)
 wink(c,213,481,28,pulse+lockFlash,lit)
 wink(c,93,580,29,ping(p,4.97,.31),ice)
 wink(c,281,545,23,ping(p,6.85,.3))
 glow(c,87,695,44,'#ff992c',.15+inbound*.6)
 c.restore()
}


// A parent and fledgling bank together in the updraft from the solar rim.
// Lift travels from shoulder to wrist and then through the separate primaries.
function sunbird(c,t,x,y,dir,tilt,size,beat,young,bank){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(dir*size,size*(.11+.89*sm((1-abs(bank))/.034)))
 const flame='#ff8a23',red='#c54128',ruby='#7a2342',pearl='#fff3b4',down=young?'#ffd680':'#fc9936'
 glow(c,-15,-3,82,'#fc581f',.2)
 function feather(ox,oy,tipX,tipY,width,bend,lit,detail){
  const dx=tipX-ox,dy=tipY-oy
  c.save();c.translate(ox,oy);c.rotate(atan2(dy,dx))
  const len=hypot(dx,dy),w=width
  if(len<1.8){c.restore();return}
  const b=bend*.79
  // Small breaks in each leading edge expose a darker neighbouring vane.
  c.beginPath();c.moveTo(0,1)
  c.bezierCurveTo(w*.34,-w*.79,len*.36,b-w*.93,len*.54,b*.7-w*.62)
  c.lineTo(len*.5,b*.76-w*.32)
  c.quadraticCurveTo(len*.72,b*.44-w*.55,len,0)
  c.bezierCurveTo(len*.74,b*.43+w*.6,len*.64,b*.63+w*.73,len*.54,b*.72+w*.69)
  c.lineTo(len*.58,b*.67+w*.35)
  c.quadraticCurveTo(len*.24,b*.6+w*.96,0,1)
  c.fillStyle=lit?gradient(c,0,0,len,0,'#561b42','#ab2733','#ee4a1f','#ff9829','#ffdc67',pearl):
     gradient(c,0,0,len,0,'#29163a','#652146','#b12d38','#ef5523','#ffab2d')
  c.fill();c.strokeStyle=lit?'#491429':'#38172f';c.lineWidth=1.04;c.stroke()
  if(detail){
   c.beginPath();c.moveTo(1,1)
   c.quadraticCurveTo(len*.5,b*1.4,len*.93,.14)
   c.quadraticCurveTo(len*.5,b*1.4+w*.82,1,1)
   c.fillStyle=lit?'#a62c228c':'#57172d94';c.fill()
   c.strokeStyle=lit?'#fff49a':'#ff9f46';c.lineWidth=lit?1:.83
   c.beginPath();c.moveTo(w*.48,.54);c.quadraticCurveTo(len*.5,b*1.41-.68,len*.89,-.45);c.stroke()
   if(len>29){
    line(c,lit?'#ffe889':'#ed6633',.8,len*.49,b*.68-w*.4,len*.65,b*.58-w*.37,len*.74,b*.42-w*.33)
    for(let i=0;i<3;i++){
     const p=.32+.093*i,yy=2.7*p*(1-p)*b
     line(c,lit?'#ffba55':'#c7433a',.72,len*p,yy+.83,len*p+2.7,yy+w*.44)
    }
    line(c,'#681d34',.68,len*.73,b*.42+w*.43,len*.78,b*.38+w*.2)
   }
  }
  c.restore()
 }

 function wing(far){
  c.save()
  c.translate(far?3:-3,-6)
  const f=beat-(far?.31:0),stroke=sin(f),push=cos(f)
  const k=(far?.72:1.03)*(1-(far?-.21:.17)*bank)
  const ex=11+8*push,ey=(-13-18*stroke)*k
  const wx=2+20*push+(far?14:-1),wy=(-19-34*sin(f-.56))*k
  const rise=sin(f-.94)
  const shift=.5+.5*rise
  const base=far?ruby:red
  plate(c,base,-12,-1,ex-6,ey-5,wx,wy-3,wx+6,wy+3,ex+7,ey+4,9,4)
  const n=9
  for(let i=0;i<n;i++){
   const j=i/(n-1),phase=f-.64-.52*j
   const lift=sin(phase)
   const rootX=wx*j+(1-j)*ex,rootY=wy*j+(1-j)*ey
   const tx=rootX-36-20*sin(j*PI)+7*cos(phase)+35*j*j-(far?-5:3)
   const ty=rootY-(14+30*j)*lift*k+14*cos(j*PI)-j*5*k
   feather(rootX+4,rootY,tx,ty,8.7-2*j,5-9*shift,!far&&i%3!==0,true)
  }
  for(let i=0;i<6;i++){
   const j=i/5,ox=ex*j,oy=ey*j
   feather(ox,oy,ox-23-8*j,oy+9-j*15*stroke,7.5,3-5*j,!far&&i%2===0,true)
  }
  curve(c,far?'#832432':'#cb2d21',7,3,0,ex+6,ey+1,ex,ey,wx,wy)
  curve(c,far?'#ff8a31':'#fff49a',2,4,-4,ex+6,ey-4,ex,ey-4,wx,wy-2)
  for(let i=0;i<6;i++){
   const j=i/5,ox=ex*(1-j)+wx*j,oy=ey*(1-j)+wy*j
   c.save();c.translate(ox,oy);c.rotate(.32*stroke-j*.43*rise)
   c.scale(1-.2*j,far?.81:.94)
   draw(c,'M2 -4 Q7 -1 2 1 Q-4 2 -8 6 L-7 3 -14 4 -10 1 -13 0 -6 0 Q-2 -3 2 -4Z',
    far?'#a72839':gradient(c,4,-4,-8,4,pearl,'#ffca3e',flame,red),'#721431',.74)
   touch(c,far?'#f98742':sun,'M3 -2 Q-3 -1 -6 2 M-8 1 L-10 2',.8)
   c.restore()
  }
  c.restore()
 }

 wing(true)
 for(let i=0;i<3;i++){
   const phase=beat*.49+i*.87
   const flex=sin(phase)*12,tip=sin(phase-1)*21+(i-1)*15
   const reach=young?55:102+i*12
   // A fluid train of bright tail coverts. A long shaft with a dark
   // underside turns into a leaf at its trailing end.
   if(!young){
    const tx=-reach,ty=tip,base=9+5*i,mid=flex*.84+i*1.88,wind=tip*.82
    const first=[-9,3+i,-37,mid,-42,mid+19,-67,base+wind*.34]
    const second=[-82,base+wind*.25,-reach*.83,wind*1.43,tx,ty]
    c.beginPath();c.moveTo(-9,3+i)
    c.bezierCurveTo(-33,mid-6,-42,mid+12,-67,base+wind*.34-3)
    c.bezierCurveTo(-84,base+wind*.25-2,-reach*.83,wind*1.43-4,tx,ty-2)
    c.bezierCurveTo(-reach*.83,wind*1.43+3,-84,base+wind*.25+1,-67,base+wind*.34+3)
    c.bezierCurveTo(-42,mid+24,-36,mid+6,-9,6+i)
    c.fillStyle=gradient(c,-29,0,tx,0,ruby,'#e13229','#ff7521',sun)
    c.fill();c.strokeStyle='#410f36';c.lineWidth=1.27;c.stroke()
    curve(c,i===1?'#ad2242':'#ffcd4c',2.45,...first,...second)
    curve(c,'#fff0a9',.76,...first,...second)
    c.save();c.translate(tx,ty);c.rotate(atan2(ty-wind*1.43,-reach*.17))
    draw(c,'M-7 -1 Q-2 -6 3 -4 L9 -5 6 -3 16 -1 Q8 1 5 4 Q-3 6 -7 -1Z',gradient(c,-5,3,13,-2,ruby,red,flame,sun),ruby,.93)
    wash(c,'#69183a','M-5 -1 Q0 -5 5 -1 Q-1 4 -5 -1Z')
    touch(c,sun,'M-3 -1 L1 -1 M0 3 L6 1 10 0')
    touch(c,pearl,'M4 -3 L10 -3 M-5 -2 L-2 -3')
    c.restore();glow(c,tx,ty,17,'#ff7924',.33)
   }

   feather(-9,2,-47-i*6,8+flex+(i-1)*7,7,5-i*3,i!==1,true)
 }
 // Tucked feet, a deep breast and a long S curve into the ruff.
 c.save();c.translate(-6,6)
 for(let k=0;k<2;k++){
  c.save();c.translate(-k*6,k*1.5);c.rotate(-.11*k+.08*cos(beat-.3*k))
  draw(c,'M-3 -1 L3 0 -6 8 -11 8 -16 11 -15 8 -19 9 -17 6 -12 5Z',gold,'#451636',1.2)
  touch(c,sun,'M0 1 L-7 6 -11 6 M-13 7 L-16 7')
  touch(c,ruby,'M-3 3 L-2 4 M-5 4 L-4 6 M-8 6 L-8 8')
  c.restore()
 }
 c.restore()
 draw(c,'M-39 6 Q-28 2 -19 -8 L-6 -14 Q2 -15 10 -12 L20 -17 34 -15 Q27 -9 27 -5 Q24 9 9 13 Q-1 16 -16 11 L-19 12 -28 9 -25 11Z',
  gradient(c,-3,-12,3,15,'#641238','#b52631','#e95020','#ffb034','#ffea95'),'#47132c',1.6)
 wash(c,ruby,'M-33 6 L-26 4 -16 -5 -3 -6 4 1 -4 0 2 5 -7 3 -4 7 -14 4 -11 8 -20 6 -17 9Z')
 wash(c,flame,'M0 11 Q13 11 26 -9 L28 -8 Q25 5 13 11 L14 9 9 12 9 10 3 13Z')
 wash(c,'#ffdd81','M6 13 Q21 7 24 -4 L28 -10 Q26 4 18 8 L19 5 15 10 12 10 10 13Z')
 touch(c,pearl,'M-5 12 Q7 16 19 7 M18 6 L23 1 M21 0 L25 -6',1.25)
 touch(c,'#83263a','M-23 7 L-20 9 -17 8 M-14 8 L-11 10 -7 9 M-6 7 L-1 10 4 7 M6 5 L9 6 13 3 M12 0 L17 -4 M7 1 L9 -1 M17 2 L20 -2')
 touch(c,'#ffbc48','M-28 6 L-23 7 M-17 6 L-15 7 M-12 4 L-9 6 M-7 7 L-4 8 M2 6 L5 4 M7 8 L11 7 M9 2 L14 -2 M1 11 L5 10')
 for(let i=0;i<4;i++)feather(25,-9,7-3*i,-5-i*4.5+sin(beat-.55*i)*3,6,2,true,true)
 wing(false)
 c.save();c.translate(28,-14+1.6*sin(beat-.6));c.rotate(.075*sin(beat-.61))
 // A broken crest, hooked upper beak, long swept auxiliary plumes,
 // and a dark lash that blinks independently of the wingbeat.
 for(let j=0;j<3;j++)feather(-1,-6,-21-j*4,-11+4*j+3*sin(beat-j*.65),5,-4,j!==1,true)
 draw(c,'M-16 -6 L-11 -6 -15 -10 -6 -8 Q3 -13 10 -6 L13 -2 11 3 5 6 Q1 12 -7 14 L-4 9 -13 11 -9 6 -18 7 -12 3 -18 1 -11 -1Z',
    gradient(c,2,-10,-3,13,'#fff48c','#ffb72e','#df3b24','#842339','#4b163d'),'#431632',1.2)
 wash(c,ruby,'M-15 6 L-8 1 0 2 -6 4 -3 5 -10 9 -7 6Z')
 wash(c,pearl,'M-8 -7 Q2 -11 9 -6 L9 -5 4 -6 0 -5 2 -7 -5 -5Z')
 wash(c,'#ffde61','M11 1 L9 4 5 5 2 9 2 6 -3 9 -1 5 -6 6 0 2Z')
 touch(c,'#ff9444','M-10 -5 L-5 -3 M-10 -3 L-6 -2 M-9 1 L-6 0 M-11 4 L-7 2 M-7 7 L-5 5 M-6 10 L-2 7')
 touch(c,sun,'M-5 -8 Q3 -11 9 -6 M0 7 L5 4 M-1 2 L-5 4 M-2 -1 L-10 -2')
 draw(c,'M9 -2 Q21 -4 22 6 L17 3 11 4 8 2Z',gradient(c,11,-1,17,5,sun,gold,brass),ink,1)
 touch(c,ink,'M10 1 Q13 0 17 2 L19 2 M12 -1 L13 -1',.85)
 touch(c,ivory,'M15 -1 L18 0 20 2 M10 3 L14 3')
 draw(c,'M-9 -4 L-2 -4 2 -3 8 -5 11 -2 7 0 Q5 3 1 1 L-3 -1Z','#56132c','#41182b',.75)
 const eye=1-.94*ping((t+(young?.53:0))%4,1.9,.075)
 if(eye>.17){
  ellipse(c,4.5,-1.6,3.5,2.46*eye,-.22,pearl,null)
  ellipse(c,5.2,-1.6,2.22,2.35*eye,-.2,ink,null)
  dot(c,5.8,-1.9,.9,snow,null)
 }
 touch(c,ivory,'M-2 -5 L2 -4 8 -6 10 -4',1.1)
 touch(c,sun,'M-8 -2 L-5 -2 M2 3 L6 2 M0 5 L3 4 M-4 10 L-2 9',.83)
 c.restore();c.restore()
}

function updraft(c,t,s){
 for(let j=1;j>=0;j--){
  const a=turn*(t-106.1-j*.78)/14
  const vx=252*cos(a),vy=-185*sin(a)
  const x=450+252*sin(a)-j*34,y=569+185*cos(a)+j*70
  const proximity=sm(1-hypot(s.x-x,s.y-y)/275)
  const beat=turn*t*(j?1.84:1.24)+.64*sin(2*a)+j*.4
  const rising=sm((cos(a)+.64)/1.45)
  // Tuck at each turn. The projected body foreshortens during the bank.
  const facing=vx>0?1:-1,bank=sin(a)
  const dive=atan2(vy,abs(vx)+2)
  const tilt=dive*facing
  const bob=4*cos(beat-.4)
  const size=(j?.52:.94)*(.77+.23*rising)
  sunbird(c,t,x-39*proximity,y+bob+38*proximity,facing,tilt,size,beat,j,bank)
 }
}

