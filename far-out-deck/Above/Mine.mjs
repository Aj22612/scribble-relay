import {cel,mounted} from '../Engine/cels.mjs'
// Red Limb, The Quarry, and The Crossing. Drawn in the 1254-square atlas
// coordinate system. The three machines have independent 24 second cycles.
const {sin,cos,PI,atan2,hypot,min,max,abs,exp,pow}=Math, TAU=PI*2
const clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
const smooth=(t,a,b)=>ease((t-a)/(b-a)),near=(s,x,y,r)=>ease(1-hypot(s.x-x,s.y-y)/r)||0
const ink='#0b0c22',dark='#292038',metal='#71516a',rim='#eaa068',flame='#ffc04b',sun='#fff8bb',aqua='#8dfffa'
const mod=(x,y)=>x-y*Math.floor(x/y)
function dot(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()
}
function line(c,x,y,u,v,w,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function poly(c,q,color,edge=ink,w=1.5){
 c.beginPath();c.moveTo(q[0],q[1])
 for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
 c.closePath();c.fillStyle=color;c.fill()
 if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
}
function bloom(c,x,y,w,h,color,a){
 if(a<.01)return
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(a)
 c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,.02,0,0,1)
 g.addColorStop(0,color);g.addColorStop(.23,color+'87');g.addColorStop(.58,color+'26');g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
// Small atlas of original contours. Keep the pen strokes in object space
// so the paint, engraved seams and chipped edges move with the mechanisms.
const contours=new Map()
function pen(c,d,col,outline=null,width=1.4){
 let path=contours.get(d)
 if(!path){path=new Path2D(d);contours.set(d,path)}
 if(col){c.fillStyle=col;c.fill(path)}
 if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke(path)}
}
function trace(c,d,col,w=1){pen(c,d,null,col,w)}
function wash(c,x,y,X,Y,...tones){
 const g=c.createLinearGradient(x,y,X,Y)
 tones.forEach((tone,i)=>g.addColorStop(i/(tones.length-1),tone));return g
}
function brass(c,y,Y){return wash(c,0,y,0,Y,'#f6ad4e','#ffe8a0','#bf6935','#693044','#381d33','#b3633f')}
function bolt(c,x,y,r=1.6){
 dot(c,x,y,r+.5,ink);dot(c,x-.2,y-.28,r,'#915041')
 dot(c,x-.49,y-.64,r*.6,'#fee4a1')
}
// Three hand-inked scuffs for battered plate, drawn at the scale of the
// surface. Highlights always sit on the lower lip of the cut.
function scuff(c,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 trace(c,'M-9 -1 L-6 -2 L-3 -1 M-4 -1 L-5 1 L-2 0 M-1 2 L1 1 M5 0 L6 -2 M7 -1 L9 -1','#3a1028a0',.91)
 trace(c,'M-8 0 L-6 -1 M-4 2 L-2 1 M0 3 L2 2 M6 1 L7 0','#ffd294ae',.75)
 c.restore()
}
function bearing(c,x,y,r,a){
 c.save();c.translate(x,y);c.scale(r*.1,r*.1)
 dot(c,.4,1,11.5,ink);dot(c,0,0,10,wash(c,-3,-10,2,10,'#fff0ad','#c17a49','#743839','#2b1831','#b76d47'))
 trace(c,'M-9 2 Q-11 -3 -6 -7 L-2 -9 M5 8 L8 5','#fac574',1.1)
 dot(c,0,0,7.6,ink);dot(c,.25,.65,6,'#5c3e57')
 trace(c,'M-6 0 Q-6 -5 -1 -6 L2 -6 M5 3 L3 5','#b48976',1.25)
 c.rotate(a)
 pen(c,'M-4 -1 L-2 -4 L3 -4 L5 0 L2 4 L-3 4 L-5 1Z','#c08868',ink,1.3)
 trace(c,'M-3 -1 L2 1',ink,1.55)
 if(r>6)for(let i=0;i<4;i++){c.rotate(PI/2);bolt(c,0,-8.65,.74)}
 c.restore()
}
function strut(c,x,y,X,Y,w){
 const l=hypot(X-x,Y-y),r=w*.5
 c.save();c.translate(x,y);c.rotate(atan2(Y-y,X-x))
 const top=cos(atan2(Y-y,X-x))>=0?-r:r
 const color=wash(c,0,top,0,-top,'#f4b571','#987276','#47344f','#251933','#664452')
 poly(c,[0,-r,l,-r,l,r,0,r],color,ink,w<6?1.7:2.2)
 if(w>=6){
  line(c,1,top+.2,l-1,top+.2,.84,'#f8c98a')
  line(c,3,-.44*top,l-3,-.44*top,.85,'#181125')
  const sleeve=min(l*.25,17),h=r+1
  if(l>31){
   poly(c,[0,-h,sleeve-3,-h,sleeve,-r,sleeve,r,1,r+1],brass(c,h*top/r,-h*top/r),ink,1.25)
   line(c,sleeve-4,-r,sleeve-4,r,1.1,ink)
   bolt(c,4,0,1.1)
   line(c,l-9,-r,l-9,r,1,ink)
   line(c,l-8,top,l-8,0,.95,rim)
  }
  if(l>35&&w>7)scuff(c,l*.57,.16*top,.79)
  if(l>78){
   for(let i=47;i<l-18;i+=68){
    scuff(c,i,0,.82)
    line(c,i+11,top,i+14,-top,1,ink)
    line(c,i+12,top,i+13,0,.9,rim)
   }
  }
  if(l>45){
   for(let j=23;j<l-19;j+=39){
    line(c,j,top,j+3,top*.38,.86,'#421e2a')
    line(c,j+6,top*.97,j+11,top*.94,.86,'#ffdf97')
    bolt(c,j+4,.2,1)
   }
  }
 }
 c.restore()
}

// The near leg of a magnetic loop has independent filament velocities. Both
// footpoints stay on the visible limb as plasma drains back to the surface.
function corona(c,t,a,span,H,p,visible=1){
 const strength=(.16+.84*pow(.5+.5*cos(2*p),2))*visible
 function pos(q,i){
   const k=sin(q*PI)
   const A=a+span*(q-.5)+k*(.024*sin(q*TAU+p*3)+.015*sin(i*1.6+q*5+p*2))
   const r=821+H*pow(max(0,k),.71)*(.31+.69*strength)*(.91+.09*cos(3*i+q*4+p*2))+
      k*(6*sin(q*31+t*TAU/3+i)+3.3*sin(q*47-i+t*TAU/2))
   // The shot above Red Limb is anchored to the original sunrise.
   const j=a<-.45?0:1
   const foot=(j?75:6)+q*(j?68:63)
   const arc=1104+.72*foot+.00172*foot*foot
   const height=(r-821)*.91
   return [foot+.6*height,arc-.78*height+sin(q*3.14)*i*.33]
 }
 const [x,y]=pos(.5,3)
 c.save();c.globalCompositeOperation='lighter'
 bloom(c,x,y,H*.8,H*.92,'#de2908',strength*.32)
 for(let k=0;k<2;k++){
   const [x,y]=pos(k,2)
   bloom(c,x,y,96,117,'#ff510e',strength*.59)
   bloom(c,x,y,32,34,'#ffe248',strength*.83)
 }
 for(let j=0;j<8;j++){
   c.beginPath()
   for(let i=0;i<=68;i++){
    let [x,y]=pos(i/68,j)
    if(!i)c.moveTo(x,y);else c.lineTo(x,y)
   }
   for(const [w,a,col] of [[18,.036,'#ff2903'],[4,.135,'#ff3700'],[j%3===0?1.48:.8,.37,'#ff7726']]){
    c.globalAlpha=a*strength;c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   const t1=mod((j+4)*t/24+j*.317,1),[u,v]=pos(t1,j)
   bloom(c,u,v,20,18,'#ff4007',.76*visible)
   c.globalAlpha=strength*.9;dot(c,u,v,j%2?1:1.7,'#ffdf82')
 }
 c.restore()
}
function limb(c,img,t,s){
 const p=t*TAU/24
 corona(c,t,-.575,.283,154,p,s.reveal)
 corona(c,t,-.242,.148,89,p+1.8,s.reveal)
 const power=.45+.55*cos(2*p)
 bloom(c,69,1086,166,165,'#ff4307',.1+.11*power)
 bloom(c,1148,181,58,62,'#ffa92a',.12+.21*power)
 for(let [i,x,y] of [[0,920,234],[1,1064,197],[2,1184,58]])bloom(c,x,y,26,26,'#ff8730',pow(max(0,cos(10*p-i*.8)),8))
 // An articulated solar telescope dips beneath the observation deck. A
 // passing aircraft is briefly tracked by the eyepiece.
 const look=near(s,905,455,340)
 const a=1.93+.18*sin(p*2-.2)+.21*look,b=1.14+.23*sin(p*2-1)+.16*cos(4*p)
 const x0=936,y0=271,x1=x0+84*cos(a),y1=y0+84*sin(a)
 const x=x1+68*cos(b),y=y1+68*sin(b)
 c.save()
 for(const [width,col] of [[5,ink],[1.4,'#95655c']]){
  c.beginPath();c.moveTo(966,273);c.bezierCurveTo(968,393,926,318+55*look,x+11,y-3)
  c.lineWidth=width;c.strokeStyle=col;c.stroke()
 }
 strut(c,x0,y0,x1,y1,12);strut(c,x1,y1,x,y,9)
 strut(c,956,274,x1+8,y1-14,4)
 bearing(c,x0,y0,9,a);bearing(c,x1,y1,8,b)
 const [gx,gy]=orbit(2*p-1.48,s)
 const theta=atan2(gy-y,gx-x)
 const heading=atan2((s.y??766)-y,(s.x??291)-x)
 const angle=theta+look*.85*sin(heading-theta)+.04*sin(3*p)
 c.translate(x,y);c.rotate(angle)
 // Cold-steel cradle and a leather cable clip beneath the objective.
 pen(c,'M-26 -5 L-22 -20 L-18 -23 L9 -23 L14 -19 L20 -19 L24 -16 L23 -8Z',brass(c,-8,-23),ink,1.6)
 trace(c,'M-19 -20 L-9 -20 M-16 -17 L6 -17 M20 -16 L21 -11','#ffd17b')
 for(let i=-12;i<12;i+=6)line(c,i,-18,i-3,-22,1.4,dark)
 bolt(c,-19,-17);bolt(c,15,-16)
 c.save();c.scale(-1,-1)
 if(!cel(c,'lens',-70,-25,137,50)){
  pen(c,'M-67 -7 Q-65 -24 -55 -22 L-8 -16 L-6 -13 L18 -12 L23 -9 L42 -8 L44 -6 L62 -6 L64 7 L41 7 L38 10 L21 11 L17 14 L-8 16 L-56 22 Q-67 21 -67 -7',brass(c,-20,20),ink,2)
  for(const [k,h] of [[-54,22],[-17,17],[15,13],[42,9],[60,8]]){
   c.save();c.translate(k,0);c.scale(1,h/20)
   pen(c,'M-4 -20 L2 -20 Q7 -11 7 -1 Q7 12 3 20 L-4 20 Q4 13 2 -2 Q2 -17 -4 -20Z',brass(c,-16,22),ink,1.5)
   bolt(c,3,3);c.restore()
  }
  c.save();c.scale(.36,1);dot(c,-163,0,21,ink);dot(c,-163,0,17,wash(c,0,-13,0,18,'#9affff','#125b70','#081d39','#58deed'));c.restore()
 }
 c.restore()
 // Counter-rotating focus ring. Reflections move over the convex surface.
 pen(c,'M-10 -21 Q-5 -26 1 -25 L5 -24 Q1 -6 6 18 L3 20 L-6 21 Q-11 9 -10 -21Z',brass(c,15,-22),ink,1.5)
 trace(c,'M-6 -19 L-8 -12 M1 10 L2 18','#ffde8c',1.3)
 bearing(c,-3,-1,12,2*p)
 for(const d of [-1,1])bolt(c,-3,d*16)
 const beam=pow(max(0,cos(p*4-.4)),4)+.5*look
 const yglint=sin(2*p)*4
 line(c,60,yglint+11,62,yglint+7,1.8,'#edffff')
 dot(c,61,-6+yglint,1.4,aqua)
 bloom(c,59,0,55,44,'#5de5ff',beam*.74)
 c.restore()
}

// The car runs downhill to the stop. Retain the artist's original bucket and
// both rims. Restore the two short spans of rail directly underneath it.
function cart(c,img,dx,bounce,aboard,lit){
 c.save()
 if(!mounted(c))c.drawImage(img,829,310,136,83,1023,310,136,83)
 // The two rails follow the perspective of the old spur, converging
 // in the cave. A staggered line of sleepers carries the wheel shadows.
 pen(c,'M978 402L1191 368L1218 386L1016 421Z','#171021',ink,1.5)
 for(let x=983;x<1188;x+=27){
  const y=399-(x-983)*.141
  c.save();c.translate(x,y)
  pen(c,'M0 2L13 0L46 15L44 24L34 26L-1 10Z','#613847',ink,1.2)
  pen(c,'M0 2L12 0L45 15L34 17Z','#987056',ink,1)
  trace(c,'M2 2L9 1M14 2L42 15M34 19L43 18','#f7c47a',1.15)
  trace(c,'M31 19L25 16L18 14M39 24L42 22','#301834',1.35)
  bolt(c,39,21,1.3);c.restore()
 }
 for(const [x,y,a,b] of [[977,399,1191,369],[1012,415,1218,386]]){
  line(c,x,y+4,a,b+4,9,ink)
  line(c,x,y+4,a,b+4,6,'#694257')
  line(c,x,y+6,a,b+6,2,'#372641')
  line(c,x,y+1,a,b+1,3.6,'#bc9390')
  line(c,x,y,a,b,1.3,sun)
  for(let j=x+5;j<a;j+=17)bolt(c,j,y+4.2+(b-y)*(j-x)/(a-x),.92)
 }
 if(dx>56){const f=ease((dx-56)/112);c.globalAlpha*=1-.73*f}
 c.translate(dx,-dx*.141)
 for(const [x,y,r] of [[1047,383,10],[1087,391,11],[1131,385,11]]){
   bearing(c,x,y,r,dx/11)
   dot(c,x,y,2.3,sun)
 }
 c.translate(0,bounce)
 c.save()
 const outline=[1024,330,1113,313,1156,324,1154,339,1148,340,1142,369,1134,374,1102,382,1086,379,1074,387,1044,376,1036,369,1030,345,1024,343]
 poly(c,outline,ink,null);c.clip();c.drawImage(img,1022,311,136,81,1022,311,136,81);c.restore()
 // Rolled lip and custom enamel lining on the original tub.
 trace(c,'M1025 330L1112 314L1156 324L1069 342L1026 332M1070 342L1073 352L1152 337','#362139',2.25)
 trace(c,'M1027 330L1112 314L1154 324L1070 340L1027 331M1070 342L1072 347','#ffc176',1.4)
 trace(c,'M1036 346L1040 363L1073 378L1081 378L1140 367L1146 343M1083 354L1087 371M1130 344L1128 365','#391f37',2.3)
 trace(c,'M1040 347L1043 362L1070 374M1085 355L1089 370M1132 345L1130 357M1143 344L1140 357','#ad5a37',1.8)
 for(const x of [1083,1100,1117,1134,1148])bolt(c,x,344-.197*(x-1083),1.5)
 for(const x of [1031,1042,1053,1064])bolt(c,x,338+.23*(x-1031),1.45)
 scuff(c,1102,361,.8);scuff(c,1057,356,.48)
 if(aboard){
  c.save()
  c.beginPath();c.moveTo(1029,290);c.lineTo(1150,290);c.lineTo(1150,326);c.lineTo(1066,342);c.lineTo(1029,332);c.closePath();c.clip()
  ore(c,1088,326,.2)
  c.restore()
  bloom(c,1080,326,61,41,'#63fff9',.23+lit*.34)
 }
 c.restore()
}
// Quartz splinters are cut at different angles. The broken inclusions and
// highlights are embedded in the stone and turn with it as the claw rolls.
function ore(c,x,y,a){
 c.save();c.translate(x,y);c.rotate(a)
 const sea=wash(c,0,-31,0,15,'#bdffe4','#62f9cb','#0cbfaf','#076377','#09354c')
 pen(c,'M-25 -5 L-24 -17 L-20 -19 L-10 -16 L-2 -4 L4 -8 L12 -16 L17 -21 L24 -16 L25 -10 L19 4 L11 10 L6 8 L1 14 L-14 9Z',sea,ink,1.45)
 pen(c,'M-24 -16 L-18 -13 L-15 -14 L-8 -4 L-5 6 L-16 5Z M12 -10 L18 -14 L25 -10 L20 -2 L16 -1 L9 8Z','#026d7f')
 pen(c,'M-24 -16 L-19 -18 L-11 -15 L-14 -10Z M14 -14 L17 -20 L22 -17 L18 -12Z','#92ffd5')
 trace(c,'M-24 -16 L-15 -10 L-8 2 M18 -13 L12 -1 L8 5 M17 -19 L22 -17 L25 -10','#b4ffec',1.14)
 pen(c,'M-10 5 L-13 -13 L-11 -17 L-4 -22 L3 -34 L12 -21 L10 -18 L12 -15 L11 6 L1 14Z',sea,'#06223b',1.6)
 pen(c,'M-11 -15 L-3 -22 L3 -33 L9 -21 L4 -15 L0 -12Z','#93ffe0')
 pen(c,'M-3 -22 L3 -33 L-1 -14 L-11 -15Z','#2ed3ac')
 pen(c,'M2 -12 L8 -18 L10 -16 L8 -10 L11 -12 L10 5 L2 12Z',wash(c,1,-4,12,8,'#09b2a9','#087085','#24c6b3'))
 pen(c,'M-9 -11 L-2 -10 L0 -6 L-6 -7 L-7 -3 L-10 -5Z M-5 6 L-1 1 L1 3 L1 9Z','#0c8884')
 pen(c,'M-11 -14 L-7 -12 L-6 1 L-9 -5Z M4 -19 L9 -21 L6 -26Z M7 -1 L10 -5 L9 -2 L8 3Z','#98ffd2')
 trace(c,'M-10 -16 L1 -12 L9 -20 L3 -33 L-2 -24 M0 -11 L1 -5 L1 10 M-11 -11 L-10 -4 M7 -3 L9 -5 M4 -7 L7 -10','#eeffde',1.12)
 trace(c,'M-7 1 L-4 -1 L-2 0 M-6 4 L-3 2 M3 6 L5 2 M5 -17 L9 -20','#79fdd7',.86)
 dot(c,-1,-12,1.1,'#f3ffe1')
 c.restore()
}

// Recover a facet from the lower cutting bed. The double drum arrests the
// winch before trolley travel, keeping the loaded stone clear of the rail.
// The running cable connects the upper rail to the actual hook below.
// A small service trolley hauls raw amethyst up the left of the shaft.
function hoist(c,t,s){
 const a=t*TAU/12,u=.5-.5*cos(a),lift=228+772*u
 const x=365.25,signal=.2+.8*pow(.5+.5*cos(5*a),6),reaction=near(s,x,lift,215)
 c.save();c.translate(x,lift)
 for(const j of [-1,1]){
   strut(c,-14,j*24,13,j*24,7);bearing(c,-7,j*24,6,a*20*j)
   bearing(c,6,j*24,6,-a*20*j)
 }
 strut(c,-13,-28,-13,26,8);strut(c,13,-28,13,26,8)
 const wave=.053*sin(a*2)+reaction*.092
 c.rotate(wave)
 // Swinging loading shoe on the open side of the lift line. The two
 // wheel chocks and retaining strap travel with the amethyst load.
 strut(c,89,29,14,-17,6);strut(c,114,29,14,22,6)
 strut(c,19,31,136,31,9)
 pen(c,'M13 -16 Q40 -7 60 -7 L103 -7 L135 -17',null,ink,4)
 trace(c,'M13 -17 Q40 -8 60 -8 L103 -8 L135 -18',rim,1.3)
 if(!cel(c,'cart',20,-39,114,67)){
   pen(c,'M23 -15 L28 -22 L39 -32 L48 -33 L52 -21 L62 -28 L70 -23 L85 -36 L97 -29 L98 -24 L115 -33 L122 -23 L130 1 L30 1Z',wash(c,60,-33,60,0,'#efb4ff','#a157cd','#68216f',ink),ink,2)
   trace(c,'M27 -16 L40 -30 L47 -31 M54 -19 L62 -26 M75 -25 L85 -34 L90 -31 M108 -26 L114 -31','#f3cafe',2)
   pen(c,'M23 -15 L131 -15 L126 9 L122 13 L29 13Z',wash(c,55,-15,55,12,rim,'#d37a3d','#632f43',dark),ink,2)
   strut(c,25,-12,130,-12,7)
   bearing(c,54,17,9,a);bearing(c,103,17,9,a)
 }
 for(const X of [39,116]){
  poly(c,[X-5,27,X+4,21,X+7,27,X+5,32,X-4,32],brass(c,20,32))
  bolt(c,X+1,28)
 }
 bloom(c,77,-22,47,26,'#d665ff',.12+.24*reaction)
 scuff(c,58,32,.74);scuff(c,112,32,.69)
 // Articulated brake casing, radiator fins and the traffic lamp.
 pen(c,'M-18 -9 Q-15 -15 -10 -17 L9 -17 L15 -12 L17 -4 L16 15 L13 20 L-9 20 L-17 16Z',wash(c,-13,-18,4,20,'#ffbd53','#ca5d2e','#863948','#341e36'),ink,2)
 pen(c,'M-17 -10 L-12 -15 L-3 -16 L-9 -11 L-13 -6 L-15 3Z M4 -14 L10 -14 L13 -9 L10 -5Z','#f79a4b')
 trace(c,'M-15 -10 L-11 -15 L0 -16 M3 -16 L9 -16',sun,1.5)
 bearing(c,1,-3,10,a*6)
 dot(c,1,-3,4.8,'#163e62');dot(c,1,-3,3,'#76daeb');dot(c,0,-4,1.4,sun)
 for(const y of [10,13,16])line(c,-8,y,7,y,1.8,ink)
 bolt(c,-12,8);bolt(c,12,8)
 strut(c,-15,0,-24,0,4)
 pen(c,'M-30 1 L-30 -9 Q-26 -15 -21 -10 L-20 1Z',brass(c,-11,2),ink)
 dot(c,-25,-6,3.7,'#fa7b15');dot(c,-26,-7,2.2,sun)
 bloom(c,-25,-6,19,19,'#ff8231',signal+.5*reaction)
 c.restore()
}

function quarry(c,img,t,s){
 hoist(c,t,s)
 const T=t%12
 const span=(a,b)=>smooth(T,a,b)
 const carried=T>=2.01&&T<6.18,aboard=T>=6.18&&T<10.2
 const down=span(.12,1.63)-span(2.03,4.2),place=span(5.58,6.05)-span(6.46,7.32)
 const slide=span(4.21,5.63)-span(7.4,9.23),advance=span(6.99,8.99)-span(9.53,11.76)
 const swing=sin(T*TAU/12*6)*1.9+4.5*sin(T*TAU/12*5)*(1-down)*(1-place)*sin(slide*PI)
 const jib=915+173*slide,reach=216+399*down+48*place,side=jib+swing
 const closing=span(1.62,2.02)-span(6.04,6.48)
 const out=243*advance
 const lit=pow(max(0,cos(T*TAU/3)),3)
 // Crystal facets answer the magnetic pickup, including a shorter response
 // to a close flyby. Keep their reflections inside the rocky shelves.
 for(const [x,y,phase] of [[48,179,0],[81,780,3],[1179,879,1],[1229,710,2]]){
  const light=.08+.58*pow(max(0,cos(T*TAU/6-.55*phase-1.6)),10)+.54*near(s,x,y,235)
  const col=phase>1?'#b154ff':'#2cecd9'
  bloom(c,x,y,82,106,col,light*.68)
  bloom(c,x-3,y-6,26,7,'#d0faff',light);bloom(c,x-3,y-6,6,28,'#acfffd',light)
 }
 // Lower backing truss and the pit conveyor, cantilevered off the cliff.
 strut(c,1106,565,969,679,9);strut(c,1106,565,1080,678,7)
 strut(c,1098,600,1016,677,6)
 strut(c,1088,642,1150,674,5)
 bearing(c,1106,565,8,.61)
 strut(c,1201,672,874,687,15)
 for(let j=0;j<12;j++){
  const x=886+j*23
  bearing(c,x,687-(x-874)*.046,5,span(8.5,11.36)*TAU*6)
 }
 for(let x of [889]){
  line(c,x+12,682,x,664,6,ink);line(c,x+12,681,x,664,3,flame)
 }
 if(!carried){
  const load=span(8.74,11.36)
  if(T<2.01||T>=8.74){
   const x=915+(T<2.01?0:(1-load)*270)
   c.save();c.beginPath();c.rect(830,570,319,140);c.clip()
   ore(c,x,671-(x-915)*.046,-.1)
   bloom(c,x,664,54,47,'#22dac7',.28);c.restore()
  }
 }
 scuff(c,931,682,.82);scuff(c,1032,676,.86)
 // Folded copper hood over the discharge tunnel. Feed wheels pull ore
 // through the black rubber flap. Ribs turn away in perspective.
 pen(c,'M1139 669 L1138 632 Q1142 621 1151 617 L1186 615 L1202 622 L1209 635 L1211 673 L1151 678Z',wash(c,1150,623,1207,662,'#fb9548','#a04630','#572542','#2e1c34','#754258'),ink,2.3)
 pen(c,'M1139 666 L1139 637 Q1144 622 1156 631 L1164 644 L1164 670Z','#151125',ink,2)
 pen(c,'M1140 635 L1144 631 L1147 635 L1144 639 L1144 664 L1140 667Z M1152 632 L1160 637 L1163 663 L1159 663 L1156 640Z','#633449')
 trace(c,'M1140 634 L1145 631 M1155 634 L1160 639 L1162 657','#dc7c3c',1.4)
 pen(c,'M1135 629 L1137 622 L1150 611 L1179 607 L1193 610 L1207 620 L1207 625 L1160 631 L1146 627 L1142 631Z',brass(c,611,630),ink,1.7)
 trace(c,'M1138 623 L1151 612 L1179 608 L1190 610 M1157 627 L1175 624 L1195 622',sun,1.5)
 trace(c,'M1148 618 L1159 626 M1166 611 L1178 622 M1185 611 L1197 619 M1139 626 L1147 624 L1159 627 L1205 621','#732c30',1.3)
 pen(c,'M1166 635 L1181 633 L1184 652 L1182 663 L1168 665Z','#49263b',ink,1.1)
 for(const x of [1164,1184,1199]){
  strut(c,x,628,x+3,667,4.8);bolt(c,x,628,1.6);bolt(c,x+3,667,1.6)
 }
 for(const y of [636,640,644,648,652,656]){
  line(c,1189,y,1195,y-1,2.2,ink);line(c,1190,y-1,1195,y-2,.8,'#ea8c49')
 }
 strut(c,1149,675,1211,672,8)
 const light2=smooth(T,8,8.7)-smooth(T,9.35,10.3)
 scuff(c,1173,620,.81);scuff(c,1175,660,.71);scuff(c,1193,616,.57)
 bearing(c,1175,645,7,1.1)
 dot(c,1175,645,4.8,ink);dot(c,1175,645,3.5,light2>.35?aqua:flame)
 dot(c,1174,644,1.7,sun)
 bloom(c,1175,645,32,33,light2>.35?aqua:flame,.36+.49*light2)

 cart(c,img,out,1.8*sin(T*TAU)*sin(advance*PI)+3*sin((T-6.18)*20)*span(6.18,6.24)*(1-span(6.26,6.7)),aboard,lit)
 // Overhead rail with an open lattice, brackets and brass roller car.
 for(let i=0;i<8;i++){
  const x=894+i*37
  strut(c,x,166,x+18,142,4);strut(c,x+18,142,x+37,166,4)
 }
 strut(c,894,142,1197,142,7);strut(c,892,166,1194,166,11)
 // Scab plates on the travelling rail and a twin guard below it.
 for(let j=0;j<8;j++){
  const x=912+j*37
  poly(c,[x-6,140,x+6,140,x+3,146,x-3,146],brass(c,140,146),ink,1)
  bolt(c,x,143,1.1)
  line(c,x-8,168,x+3,168,.88,'#b67756')
 }
 trace(c,'M915 160 L955 160 M963 160 L995 160 M1002 160 L1070 160 M1075 160 L1133 160','#efb46b',1.1)
 trace(c,'M931 136 L931 133 L998 133 L1034 137 M931 132 L927 140 M951 133 L951 140 M975 133 L975 140 M1001 134 L1001 140',ink,2.6)
 trace(c,'M931 132 L998 132 L1034 136 M931 133 L929 139 M951 133 L951 139 M975 133 L975 139 M1001 133 L1001 139','#c68456',1)
 strut(c,1130,166,1200,93,9);strut(c,1155,166,1218,234,8)
 bearing(c,1200,93,7,1.2);bearing(c,1218,234,7,.43)
 strut(c,894,166,894,142,8);bearing(c,894,143,5,.12)
 line(c,894,140,894,130,4,ink);line(c,893,140,893,130,1.4,rim);dot(c,894,130,4,ink);dot(c,894,130,2.5,flame);bloom(c,894,130,26,28,flame,.21+.65*lit)
 bearing(c,1130,166,7,.33);bearing(c,1155,166,7,.96)
 for(let d of [-1,1]){
   const x=jib+11*d
   bearing(c,x,171,7,jib*.15)
   line(c,x,179,side+7*d,reach+11,3.8,ink)
   line(c,x-.7,179,side+7*d-.7,reach+11,1.4,rim)
 }
 strut(c,jib-21,182,jib+21,182,12)
 bearing(c,jib,182,9,reach/9)
 // Two elbow joints follow the closing jaw and tilt on the loaded return.
 c.save();c.translate(side,reach);c.rotate(.012*swing)
 if(carried){
   const fall=span(6.04,6.18)
   ore(c,0,56+fall*6,.13*slide-.1*(1-slide))
   bloom(c,0,51,47,52,'#60fbd2',.23)
 }
 for(const dir of [-1,1]){
   c.save();c.scale(dir,1)
   const dx=43-15*closing,knee=37+3*closing
   strut(c,9,16,dx,knee,7)
   strut(c,7,23,dx-6,knee+3,3)
   c.save();c.translate(dx,knee)
   c.rotate(Math.atan2(11*closing-3,62-knee))
   pen(c,'M-5 1 L-1 -3 L5 2 L6 16 L4 26 L-2 31 L-10 31 L-12 28 L-6 24 L-3 18Z',wash(c,-6,0,6,0,'#4b2c43','#a25b3b','#df8035','#80402d','#462b46'),ink,1.55)
   trace(c,'M4 5 L4 15 L2 22 L-3 28 L-9 29 M-3 21 L-2 10',rim,1.4)
   trace(c,'M-1 6 L2 7 M-1 11 L2 12 M-1 16 L2 17 M-5 26 L-2 26',dark,1.4)
   bolt(c,0,21,1.3)
   c.restore()
   bearing(c,dx,knee,6,closing*2.1)
   c.restore()
 }
 pen(c,'M-19 12 L-16 5 L-11 3 L12 3 L19 9 L20 15 L13 23 L-13 23 L-20 15Z',brass(c,3,23),ink,1.7)
 pen(c,'M-12 21 L-8 24 L7 24 L12 21Z','#361839',ink)
 for(const j of [-1,1]){bolt(c,j*14,11);bolt(c,j*11,18,1.12)}
 bearing(c,0,14,9,-reach/11)
 const lamp=carried?aqua:flame
 dot(c,0,13,3,lamp);bloom(c,0,13,21,21,lamp,.51+lit*.28)
 c.restore()
}

// Each painted chain link is sampled independently at its actual joint,
// allowing a wave of rotation to travel down the hanging tip.
function pendulum(c,img,t,s,x,joints,width,phase,sign){
 const y=joints[0],h=joints.at(-1)-y,start=x-width*.5
 c.drawImage(img,start+width*sign,y,width,h,start,y,width,h)
 const nearby=near(s,x,y+h*.6,302)
 const pressure=nearby*(.75+.25*clamp(s.power||0))
 const drift=sin(t*TAU/6+phase)
 c.save();c.translate(x,y)
 let prior=0
 for(let j=1;j<joints.length;j++){
   const a=joints[j-1],len=joints[j]-a
   const q=(j-.5)/(joints.length-1)
   const angle=.148*sin(t*TAU/6+phase-q*.7)+.037*cos(t*TAU/4-q*1.7)-pressure*sign*(.21+.064*sin(t*TAU-q*4))+.044*q*drift
   c.rotate(angle-prior);prior=angle
   c.drawImage(img,start,a-.5,width,len+1,-width*.5,-.5,width,len+1)
   c.translate(0,len)
 }
 c.restore()
}
// A stitched bellows spans two moving joints. The reinforced side follows
// the bend of the knee or elbow rather than stretching around it.
function sleeve(c,x,y,X,Y,r,canvas){
 const d=hypot(X-x,Y-y)
 if(d<1)return
 c.save();c.translate(x,y);c.rotate(atan2(Y-y,X-x))
 const paint=canvas?wash(c,0,-r,0,r,'#ffc35d','#ed7b24','#bb4822','#672438'):wash(c,0,-r,0,r,'#ac8790','#5f526a','#3e354f','#201b34')
 poly(c,[0,-r,d*.2,-r-1,d*.53,-r+.4,d*.67,-r-.5,d,-r,d+1,r-1,d*.63,r,d*.34,r+.6,0,r],paint,ink,1.5)
 line(c,d*.18,-r+.1,d*.42,-r+.75,1,canvas?sun:'#d3b397')
 line(c,d*.48,-r+.1,d*.53,r-.9,1.05,canvas?'#732c2b':'#24152d')
 if(d>7){
  line(c,d*.63,-r+.2,d*.7,r-.9,1.15,canvas?'#f9a143':'#a37d78')
  line(c,d*.77,-r,d*.86,r,1.3,ink)
 }
 c.restore()
}
function mitt(c,x,y,x1,y1,x2,y2){
 sleeve(c,x,y,x1,y1,5,true);sleeve(c,x1,y1,x2,y2,4.45,true)
 bearing(c,x1,y1,4.1,.9)
 c.save();c.translate(x,y)
 pen(c,'M-6 -2 Q-4 -7 2 -6 L5 -5 L6 1 L4 4 L-4 4Z',brass(c,-6,4),ink,1.4)
 trace(c,'M-5 -2 L-2 -4 L2 -4 M-4 1 L4 2','#ffc068',1.2)
 c.restore()
 c.save();c.translate(x2,y2);c.rotate(atan2(y2-y1,x2-x1))
 pen(c,'M-5 -4 L0 -6 L4 -5 L6 -2 L5 3 L1 5 L-5 4Z',wash(c,-1,-5,1,5,'#efd09c','#927083','#49344b'),ink,1.5)
 trace(c,'M-3 -3 L0 -2 L2 1 M4 0 L1 2 M4 2 L1 4',ink,1)
 c.restore()
}

function keeper(c,t,s){
 const walk=smooth(t,1.39,5.28)-smooth(t,17.7,21.58)
 const X=59+141*walk
 const inspect=smooth(t,6,6.87)-smooth(t,14.73,15.7)
 const turn=smooth(t,16.77,17.64)-smooth(t,22.43,23.53)
 const dir=cos(PI*turn)
 const n=near(s,X,385,245),phase=TAU*4*walk,moving=smooth(walk,0,.1)*(1-smooth(walk,.94,1))
 const step=sin(phase)*moving,hop=abs(cos(phase))*moving
 const Y=389-hop*3+inspect*10+sin(TAU*t/3)*.66
 const wave=max(n,smooth(t,5.1,5.6)-smooth(t,5.9,6.2))*(1-inspect)
 let welding=0
 for(const [a,b] of [[7,8.1],[8.89,10.46],[12.32,14.03]])
   welding+=smooth(t,a,a+.09)*(1-smooth(t,b-.1,b))
 const arc=welding*(.67+.33*sin(TAU*31*t/3)*sin(TAU*37*t/2))
 // Safety tether from the door to the backpack. Its slack varies with reach.
 const tied=X-13*dir
 c.save()
 for(const [w,col] of [[4.6,ink],[1.8,'#db935c']]){
   c.beginPath();c.moveTo(35,331);c.bezierCurveTo(35,393,56+32*walk,412,tied,Y-4)
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 // Walk cycle with boot contact and a planted knee during repairs.
 const stride=step*dir
 for(const d of [-1,1]){
   const x=X+d*5+stride*d*11+inspect*d*5
   const y=411-max(0,cos(phase)*d)*moving*8
   const knee=X+dir*(4+inspect*11)+d*4+stride*d*5
   const ky=(Y+y)*.5+3
   sleeve(c,X+3*d,Y+2,knee,ky,5,d>0)
   sleeve(c,knee,ky,x,y,4.2,false)
   bearing(c,knee,ky,4.5,phase)
   c.save();c.translate(x,y);c.scale(dir<0?-1:1,1)
   pen(c,'M-5 -6 L2 -6 L4 -3 L8 -2 L9 2 L6 4 L-6 4 L-6 0Z',wash(c,0,-6,0,4,'#c2997b','#775363','#312039','#0d0b22'),ink,1.45)
   trace(c,'M-4 -4 L1 -4 M4 -2 L7 -1 M-4 1 L6 1','#bf8970',1.15)
   c.restore()
 }

 c.translate(X,Y)
 c.scale(dir<0?-1:1,1)
 const DX=1-.32*(1-abs(dir))
 c.scale(DX,1)
 c.rotate(inspect*.27-.06*step)
 // Riveted oxygen can, canvas belt and the braided supply hose.
 pen(c,'M-20 -17 L-16 -21 L-11 -20 L-6 -13 L-7 5 L-12 8 L-20 6 L-22 2Z',wash(c,-22,0,-6,0,'#635874','#b5a89a','#644f60','#30253f'),ink,1.7)
 pen(c,'M-21 -13 Q-18 -19 -15 -13 L-15 2 L-21 2Z',wash(c,-21,0,-15,0,'#86798c','#f2d49d','#83575a'),ink,1.15)
 trace(c,'M-21 -9 L-14 -9 M-21 0 L-15 0 M-18 -15 L-18 -19',ink,1.6)
 trace(c,'M-19 -12 L-19 -10 M-19 -6 L-19 -3',sun,1)
 bolt(c,-17,-16,1.6)
 const backX=10-8*step+10*wave
 mitt(c,5,-9,14-step*4,-2-wave*17,backX,6-29*wave-wave*6*sin(t*TAU))
 pen(c,'M-11 -13 L-4 -17 L6 -16 L11 -10 L12 -4 L8 1 L10 6 L5 10 L-8 9 L-12 6 L-12 2 L-14 -5Z',wash(c,-3,-14,1,10,'#ffbf52','#ea7326','#c44b22','#9c382f','#442036'),ink,1.85)
 pen(c,'M-2 -11 L7 -10 L10 -4 L4 -3 L7 0 L0 0Z','#ff9b32')
 trace(c,'M2 -12 L4 -3 M-9 1 L7 2 L9 0 M-10 5 L6 6 L10 3',ink,1.8)
 trace(c,'M-9 3 L8 4 M5 -9 L7 -6','#f1b56b',1.2)
 bolt(c,4,4,2)
 c.save();c.translate(0,-23);c.rotate(.36*inspect+.13*sin(TAU*t/6)-.25*wave)
 // Compression collar and copper diving helmet. The face shield takes
 // on a second, colder reflection with each pulse of the welding arc.
 pen(c,'M-11 5 L8 6 L12 12 L5 15 L-10 14 L-14 10Z',brass(c,5,16),ink,1.7)
 pen(c,'M-16 -4 Q-14 -14 -5 -16 Q3 -19 11 -12 L14 -7 L15 5 L11 11 L2 13 L-9 10 L-16 5Z',wash(c,-6,-16,7,11,'#fff1a6','#ffba3c','#de6123','#a33b2d','#6a3141'),ink,1.7)
 pen(c,'M-15 -4 Q-9 -16 -1 -14 L-7 -10 L-10 -3 L-9 7 L-14 3Z','#f9ac44')
 trace(c,'M-15 -2 Q-12 -14 0 -15 M-10 -8 L-6 -11 M3 -14 L7 -12',sun,1.5)
 trace(c,'M-10 -1 Q-10 -11 1 -13 M-13 5 L-8 9 L-1 10','#783533',1.2)
 pen(c,'M-7 -6 Q-1 -12 9 -10 L15 -6 L16 3 L12 9 L7 10 L-3 7 L-8 2Z',wash(c,3,-8,4,10,'#4686a2','#144967','#0c1c40','#165977'),ink,2)
 pen(c,'M-6 -4 L1 -8 L8 -8 L4 -5 L-5 -1Z M3 2 L8 -1 L14 -1 L11 4 L7 5Z','#3297a9')
 trace(c,'M-4 -4 L0 -7 L6 -8 M6 7 L10 7 M10 -7 L12 -5','#bffff3',1.3)
 bearing(c,-11,1,4.6,phase)
 dot(c,9,2,1.6,sun)
 if(arc)bloom(c,8,3,19,18,'#1cdfff',arc*.85)
 c.restore()

 // The front arm swings down and extends to the broken seam.
 const toolX=4+step*10+inspect*24,toolY=5+inspect*12
 mitt(c,-6,-8,-7+step*4+inspect*14,1+inspect*10,toolX,toolY)
 c.save();c.translate(toolX,toolY);c.rotate(.33*inspect+.35*step)
 poly(c,[0,-3,12,-2,12,3,9,3,7,0,0,1],'#bea5a3')
 line(c,10,1,18,3,2.8,ink);line(c,13,1,18,3,1.3,rim)
 c.restore();c.restore()
 if(welding>.005){
   const x=235+cos(t*TAU)*1.1,y=432+2*sin(t*6*TAU/24)
   bloom(c,x,y,62,63,'#50b0ff',arc*.92);bloom(c,x,y,19,9,'#affaff',arc)
   dot(c,x,y,2+arc*1.9,'#e8ffff')
   for(let j=0;j<10;j++){
    const u=mod(t*(65+j)/24+j*.717,1)
    const a=sin(j*85.11),b=sin(j*16.21),v=6+17*b
    const dx=x+(26+15*a)*u,dy=y-u*v+57*u*u
    c.save();c.globalAlpha*=welding*(1-u)
    line(c,dx,dy,dx-1.3-a,dy+(.6-4.5*u),j%3?1.3:2,j%2?sun:flame);c.restore()
   }
 }
 return arc
}
function crossing(c,img,t,s){
 pendulum(c,img,t,s,132,[512,546,570,594,619,658],14,0,-1)
 pendulum(c,img,t,s,207,[453,477,507,530,574],14,.42,1)
 pendulum(c,img,t,s,1057,[671,692,711,732,755,778,801,827,844],14,2.57,-1)
 tender(c,t,s)
 const arc=keeper(c,t,s)
 const p=t*TAU/24
 const send=pow(max(0,cos(8*p)),13),reply=pow(max(0,cos(8*p-1.57)),13)
 bloom(c,90,149,46,46,'#ff7910',.74*send)
 bloom(c,107,376,57,57,'#ff900f',.62*send+.12*arc)
 bloom(c,1164,499,71,70,'#ff8924',reply*.73)
 bloom(c,1227,80,63,74,'#ff6b16',.25+.11*sin(7*p)+.05*sin(23*p))
 bloom(c,72,765,71,81,'#48ffc7',.16+.5*near(s,72,765,280))
 bloom(c,1190,962,70,82,'#48ffc7',.18+.5*near(s,1190,962,280))
}
export function details(c,img,n,t,s={}){
 c.save()
 try{
  c.lineCap='round';c.lineJoin='round'
  const at=mod(t,24)
  if(n===7){limb(c,img,at,s);glider(c,at,s)}
  else if(n===8){quarry(c,img,at,s);sampler(c,at,s)}
  else if(n===9)crossing(c,img,at,s)
 }finally{c.restore()}
}


// The scope follows this coronal glider through a banked orbit. Sample the
// same curve behind it so both streamers lag through the turns.
function orbit(a,s){
 const x=413+139*sin(a),y=678-194*cos(a),alert=near(s,x,y,245)
 return [x+alert*49*(x-(s.x??x))/160,y+alert*60*(y-(s.y??y))/160,alert]
}
// Each flight feather has a shaft, a torn vane and an incandescent edge.
// The outside three are swept, separated primaries; the inner secondaries
// are broader and interlock when the wrist closes.
const quills=[
 'M-3 0 Q-10 7 -7 23 L-5 19 Q-6 32 -2 47 Q4 31 4 22 L6 25 Q10 10 3 0Z',
 'M-4 -2 Q-9 9 -6 21 L-5 17 L-4 34 L-2 29 Q-2 39 2 46 Q8 27 7 12 Q7 2 3 -2Z',
 'M-3 -2 Q-9 4 -8 19 L-6 16 L-6 24 L-2 37 L0 33 L2 43 Q8 28 8 14 Q7 4 3 -1Z',
 'M-4 -2 Q-11 7 -6 25 L-4 23 L-3 30 L1 40 Q7 32 8 20 L6 23 Q11 1 4 -2Z',
 'M-5 -2 Q-11 9 -6 21 L-4 18 L-4 27 L2 37 Q10 30 8 18 L6 20 Q10 4 3 -2Z'
]
function fan(c,beat,a,side){
 c.save();c.scale(1,side*(.86+.14*side*sin(a)))
 const span=39+16*sin(beat),sweep=10*cos(beat-.6)
 const shoulder='#591029'
 poly(c,[-27,2,-34,span*.49,-10+sweep,span,8+sweep,span+2,18,19,14,2],'#912434',shoulder,2)
 const rays=[[9,1,10,49],[2,.96,-2,58],[-6,.89,-17,60],[-11,.80,-29,53],[-16,.69,-38,47],[-19,.55,-45,39],[-20,.42,-48,31],[-20,.27,-49,22],[-18,.16,-47,15]]
 for(let i=8;i>=0;i--){
  const [x,q,tx,ty]=rays[i],b=beat-.07*i
  const X=x+sweep*q,Y=span*q
  const dx=tx+12*cos(b)*q-14*(1-q)-X,dy=ty*.66+sin(b-.8)*11*q
  c.save();c.translate(X,Y);c.rotate(-atan2(dx,dy))
  c.scale(.93+q*.16,hypot(dx,dy)/(i===0?47:i<3?44:39))
  const d=quills[min(i,4)]
  pen(c,d,wash(c,-6,6,3,41,'#812335','#db3024','#ff6922','#ffbd27','#fff2ae'),shoulder,1.45)
  c.clip(contours.get(d))
  pen(c,'M-7 6 Q-2 10 0 24 L-2 21 L2 44 L-3 46 L-6 30 L-4 30 L-9 16Z','#ac2133')
  pen(c,'M0 0 Q7 11 6 27 L4 24 Q3 36 1 41 Q3 20 0 13 L3 17Z','#ff9a26')
  trace(c,'M0 3 Q2 14 0 22 Q-1 26 1 37','#ffdf68',1.15)
  trace(c,'M1 18 L5 14 M0 22 L4 18 M0 27 L3 24 M-3 13 L-1 17 M-4 22 L-1 26','#ffcb54',.74)
  trace(c,'M5 19 Q5 31 1 43','#fff4a8',1.7)
  trace(c,'M-7 7 L-2 14 M-7 11 L-5 13 M-7 14 L-3 18 M-5 17 L-3 20 M-4 21 L-2 23 M-5 26 L-2 28 M-3 29 L-2 31','#801a2f',.68)
  trace(c,'M6 6 L3 9 M6 9 L4 11 M4 15 L2 16 M5 22 L3 23 M3 31 L1 33 M2 35 L1 37','#fff27d',.74)
  c.restore()
 }
 // Scalloped coverts follow the elbow, overlapping the bases of the
 // long remiges. The leading edge gathers light as it turns into the sun.
 c.save();c.transform(1,0,sweep/44,span/44,0,0)
 pen(c,'M-24 2 L-34 8 L-28 11 L-37 15 L-25 15 L-33 23 L-20 20 L-29 31 L-16 26 L-20 37 L-8 32 L-12 43 L-4 39 L-3 48 L5 42 L10 48 Q15 39 14 31 L17 33 Q19 20 16 11 L11 3Z',wash(c,-21,22,15,25,'#891735','#d93124','#f57923','#ffbf22','#ffed93'),shoulder,1.65)
 pen(c,'M-18 3 L-28 9 L-17 10 L-30 13 L-18 14 L-27 21 L-14 17 L-23 25 L-8 20 L-16 30 L-4 25 L-9 36 L-1 31 L0 41 L4 33 L8 42 Q12 33 9 26 L11 28 Q12 14 7 10Z','#ff8020')
 pen(c,'M-12 4 Q5 11 8 23 L5 21 L6 29 L2 26 L0 32 L-2 24 L-12 27 L-7 20 L-20 22 L-13 15 L-24 15 L-18 10Z','#b4212c')
 trace(c,'M14 15 Q17 24 15 29 M12 30 Q13 37 10 42 M-10 10 L-18 11 M-3 15 L-13 18 M0 20 L-7 23 M4 25 L1 29','#ffde57',1.45)
 trace(c,'M12 10 Q14 15 13 18 M10 22 L11 27 M7 32 L8 36 M-1 35 L-3 40',sun,1.45)
 trace(c,'M-11 3 L-21 7 L-16 7 M-4 7 L-12 11 L-9 11 M-3 11 L-7 14 M-3 19 L-6 20 M2 20 L1 23 M5 21 L4 23','#f6a328',.87)
 trace(c,'M-6 5 L1 4 L-2 7 M3 10 L1 13 M5 13 L5 17 M10 17 L10 20 M12 23 L14 26 M10 29 L12 32 M5 34 L6 36','#ffed88',1)
 trace(c,'M-27 17 L-22 15 M-21 23 L-18 19 M-14 29 L-10 24 M-6 35 L-2 27 M2 38 L4 33','#a22126',1.05)
 c.restore();c.restore()
}
function glider(c,t,s){
 const p=TAU*t/12,a=p-1.48,[x,y,alert]=orbit(a,s)
 const point=orbit(a+.04,s),h=atan2(point[1]-y,point[0]-x)
 const beat=p*7+.9*sin(p*3)+alert*1.5
 bloom(c,x,y,124,111,'#f74e12',.23+.12*sin(beat))
 for(const side of [-1,1,0]){
  const l=[],r=[],stripe=[],rimLight=[]
  for(let i=0;i<=35;i++){
   const u=i/35,b=a-.095-u*(side ? .76 : 1.03),[X,Y]=orbit(b,s)
   const d=atan2(194*sin(b),139*cos(b)),off=side*(4+u*24+6*sin(beat-7*u))+u*10*sin(beat-9*u)
   const w=(1-u)*4+sin(PI*u)**4*1.8+pow(max(0,sin(PI*(u-.66)*3.1)),3)*2.6*min(1,u*2)
   l.push(X-(off+w)*sin(d),Y+(off+w)*cos(d))
   r.unshift(X-(off-w)*sin(d),Y+(off-w)*cos(d))
   stripe.push(X-off*sin(d),Y+off*cos(d))
   rimLight.push(X-(off+w*.84)*sin(d),Y+(off+w*.84)*cos(d))
  }
  const at=stripe.length-2
  poly(c,l.concat(r),wash(c,x,y,stripe[at],stripe[at+1],'#891633','#e9381f','#f6801d','#dc381d','#fff0a3'),'#791726',1.3)
  for(const [q,w,col] of [[stripe,1.5,side?flame:sun],[rimLight,.97,'#ffc743']]){
   c.beginPath();for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
 }
 c.save();c.translate(x,y);c.rotate(h)
 fan(c,beat,a,-1);fan(c,beat,a,1)
 // Narrow waist, raised mantle and a scalloped tail fan.
 pen(c,'M-45 -10 L-25 -8 L-36 -16 Q-22 -10 -10 -12 L6 -13 Q20 -14 27 -10 L34 -5 L30 7 Q12 17 -13 12 L-33 15 L-23 9 L-44 12 L-34 5 L-46 4 L-36 -1Z',wash(c,-5,-13,-5,16,'#fff193','#faab22','#e04a1d','#9c1734','#5d102d'),'#581326',1.85)
 pen(c,'M-38 -6 Q-20 1 -6 -9 L11 -11 L5 -7 L19 -8 L5 1 L10 3 L-6 4 L-20 9 L-15 4 L-34 7 L-25 1Z','#f87b1c')
 pen(c,'M-27 -4 L-14 -3 L4 -8 L16 -6 L4 -3 L7 0 L-3 0 L-13 5 L-10 1 L-27 3 L-20 0Z','#ffdb49')
 trace(c,'M-28 -10 L-13 -7 L-17 -10 M-31 9 L-19 6 M-12 9 Q4 8 9 4','#ffab3d',1.5)
 trace(c,'M-27 -6 L-23 -5 M-19 -3 L-9 -4 M-16 -1 L-11 -2 M-10 0 L-2 -2 M-12 2 L-7 1 M-8 5 L-1 2 M-15 7 L-9 6 M-31 0 L-25 0 M-24 4 L-15 3','#ffed8a',.95)
 // Recurved beak, layered ruff, nictitating eyelid and trailing crest.
 c.save();c.translate(17,-1);c.rotate(.045*sin(beat-.2))
 pen(c,'M-20 -17 L-8 -14 L-14 -20 Q-1 -17 5 -13 L12 -13 Q19 -14 24 -6 L24 3 L17 9 L9 12 L13 14 L0 13 L2 16 L-11 13 L-18 16 L-13 9 L-22 11 L-13 3 L-21 1 L-13 -4 L-24 -10 L-12 -9Z',wash(c,6,-16,4,14,'#fff1a2','#ffb622','#fb8c1b','#bf3225','#8c1830'),'#641332',1.7)
 pen(c,'M-16 -14 Q4 -9 12 -11 L19 -9 L10 -6 L14 -3 L4 -3 L-11 0 L-5 -4 L-17 -8 L-2 -7Z','#ffee73')
 pen(c,'M-14 7 L-3 0 L14 -3 L21 3 L13 4 L14 7 L3 7 L5 10 L-6 10 L-5 7Z','#aa2028')
 pen(c,'M19 -5 Q30 -4 31 3 L29 8 L26 4 L19 4 L15 0Z',wash(c,20,-4,22,7,'#fffbea','#e9a345','#733936'),'#611e2b',1.4)
 trace(c,'M19 1 L25 1 L28 3 M21 -3 L23 -2','#81212a',1.15)
 pen(c,'M0 -2 L17 -6 L15 -1 L11 2 L5 1Z','#481634',ink,.95)
 const eye=1-.91*pow(max(0,cos(3*p+.3)),64)
 c.save();c.translate(11,-2);c.scale(1,eye)
 dot(c,0,0,2.9,aqua);dot(c,.85,0,1.6,'#201535');dot(c,.2,-1.2,.85,'#fff')
 c.restore()
 trace(c,'M1 -4 L14 -7 L19 -6 M0 3 L8 4 M-6 6 L-3 5 M-8 -15 L-1 -12',sun,1.4)
 trace(c,'M-7 9 L1 7 M-1 11 L3 10 M7 9 L9 8 M-17 -11 L-11 -10 M-8 -9 L-5 -8 M-6 -2 L1 -4 M2 -9 L5 -9','#ffdb55',.96)
 trace(c,'M-8 3 L-5 2 M-11 5 L-9 4 M0 8 L5 6 M-1 -10 L2 -10 M-4 -8 L-1 -7','#8e1c2c',.8)
 c.restore();bloom(c,-8,0,47,24,'#ff8d24',.18)
 c.restore()
}

// Opposite the cart, a twin-drum sampling winch lowers a brass grab.
// The hooks close around the loose crystal on the lower sill, then index
// over the upper sill before the spring-loaded jaws release.
function sampler(c,t,s){
 const p=TAU*t/24
 const up=smooth(t,17.35,23.94)+1-smooth(t,6.3,13.65)
 const reach=smooth(t,13.67,15.7)-smooth(t,16.5,17.3)
 const grip=smooth(t,15.62,16.23)-smooth(t,3.29,3.98)
 const open=-grip
 const unload=(1-smooth(t,4.18,6))*smooth(t,0,2.4)
 const x=259-108*reach-46*unload+sin(5*p)*6*(1-reach-unload)
 const dock=smooth(t,2.1,2.95)-smooth(t,3.96,4.54)
 const y=712-up*432+reach*41+dock*45
 const proximity=near(s,x,y,280)
 const pull=sin(PI*up)
 // Triangulated hoist and a return spring at the head.
 strut(c,154,249,193,210,10);strut(c,175,247,249,212,7)
 strut(c,142,213,271,213,11)
 for(let j=0;j<5;j++){
  const X=150+j*24
  poly(c,[X,209,X+6,209,X+12,217,X+6,217],ink,null)
  poly(c,[X+6,209,X+11,209,X+17,217,X+12,217],wash(c,0,209,0,217,'#ffc252','#a45532'),null)
  line(c,X+7,210,X+10,210,.85,sun)
 }
 strut(c,167,236,176,248,7)
 bearing(c,175,247,5,.6)
 // Counter-wound capstans seat on the existing shaft beam. Only the
 // spokes turn. The forked bearing housings stay fixed over the wheels.
 if(cel(c,'winch',166,140,110,71.4)){
  for(const [cx,sign] of [[197.1,-1],[244.6,1]]){
   const cy=166.9
   c.save();c.translate(cx,cy);c.beginPath();c.arc(0,0,16.4,0,TAU)
   c.moveTo(1,1);c.lineTo(-7,19);c.lineTo(7,19);c.closePath()
   c.clip('evenodd')
   dot(c,0,0,17.2,'#271d32')
   c.rotate(sign*(y-280)/17)
   cel(c,'winch',166-cx,140-cy,110,71.4)
   c.restore()
   bolt(c,cx,cy,1.4)
  }
 }
 bearing(c,154,248,8,.5)

 bearing(c,193,212,9,.4)
 for(let d of [-1,1]){
  const X=259+11*d,Y=220
  const X2=x+11*d,Y2=y-22
  line(c,X,Y,X2,Y2,4.4,ink);line(c,X,Y,X2,Y2,1.25,'#99869a')
  for(let i=23;i<Y2-Y;i+=42){
   const k=Y2-i,X3=X2+(X-X2)*i/(Y2-Y)
   line(c,X3-1,k,X3+1,k,2,rim)
  }
 }
 for(let r of [0,1]){
  const u=r?y-22:217,v=r?x:259,ang=y/12
  bearing(c,v,u,13,ang)
  for(let i=0;i<6;i++){
   const a=ang+i*TAU/6
   line(c,v+7*cos(a),u+7*sin(a),v+10*cos(a),u+10*sin(a),1.6,rim)
  }
 }
 // Open basket on the lower ledge, and its matching receiver above.
 const lower=(t<16.03?1:0)+smooth(t,21,23)
 const upper=(t<3.41?0:1)-smooth(t,7.3,9.6)
 const tray=smooth(t,.3,1.98)-smooth(t,4.7,6.21)
 for(const [bx,by,r] of [[151,851,lower],[110+103*tray,423,upper]]){
  if(by<500){
   strut(c,110,292,bx-19,428,8)
   strut(c,133,286,bx+18,428,6)
   bearing(c,110,292,7,tray)
   bearing(c,133,286,6,tray)
  }
  if(r>0){
   c.save();c.translate(bx,by);c.scale(.95,r);ore(c,0,-3,.12);c.restore()
   bloom(c,bx,by-15,54,47,'#23e3e7',r*.29)
  }
  c.save();c.translate(bx,by)
  pen(c,'M-34 -6 L31 -6 L30 1 L25 10 L18 14 L-22 14 L-28 10 L-33 1Z',wash(c,0,-6,0,15,'#c6753b','#713645','#2f1d35','#633d53'),ink,2)
  pen(c,'M-33 -6 L31 -6 L31 -1 L-34 -1Z',brass(c,-6,-1),ink,1.2)
  for(let i=-2;i<=2;i++){
   const p=i*9
   poly(c,[p-4,1,p+1,1,p+5,9,p+1,9],wash(c,0,0,0,10,'#ffc45c','#ab552f'),null)
  }
  for(const x of [-28,-16,15,27])bolt(c,x,-3.5,1.15)
  trace(c,'M-20 11 L16 11 M-28 2 L-26 6 M27 3 L24 8',rim,1.15)
  c.restore()
 }
 c.save();c.translate(x,y)
 c.rotate((.065*sin(p*7)+.035*proximity)*pull)
 if(t<3.41||t>=16.03){
  ore(c,0,95,.12)
  bloom(c,0,83,49,44,'#54ffee',.29)
 }
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  const X=44+open*12,Y=47-open*6,W=27+open*20,V=88-8*open
  // Each arm has a polished ram, a sprung recoil hose, and a split
  // tooth whose two pads bracket the base of the stone.
  c.beginPath();c.moveTo(30,0);c.bezierCurveTo(51,12,X+17,Y-13,X+3,Y)
  c.strokeStyle=ink;c.lineWidth=4;c.stroke()
  c.strokeStyle='#8b6574';c.lineWidth=1.5;c.stroke()
  strut(c,19,9,X,Y,11)
  strut(c,7,21,X-9,Y+4,5)
  c.save();c.translate(X,Y);c.rotate(atan2(X-W,V-Y))
  pen(c,'M-7 5 L-4 -1 L7 1 L11 9 L8 18 L7 36 L2 44 L-5 42 L-6 33 L-4 15Z',wash(c,-8,12,10,12,'#533047','#ffa348','#d67234','#703544','#391934','#a76149'),ink,1.9)
  pen(c,'M-4 12 L1 11 L2 26 L0 33 L-4 36Z','#673245',ink,1.2)
  trace(c,'M2 12 L3 27 L1 33 M7 11 L6 16 M-4 36 L-2 39','#f3be72',1.25)
  trace(c,'M-3 18 L0 17 M-3 22 L0 21 M-3 26 L0 25','#bb856a',1.2)
  c.restore()
  c.save();c.translate(W,V)
  pen(c,'M-4 -10 L5 -9 L9 -4 L8 8 L4 14 L-12 19 L-22 17 L-20 12 L-12 9 L-9 6Z',wash(c,-5,-7,1,18,'#e88837','#ad4931','#55243b','#341a33','#a35735'),ink,1.8)
  pen(c,'M-20 12 L-13 10 L-8 6 L-5 6 L-4 12 L-14 16 L-21 16Z','#975e5f',ink,1.1)
  trace(c,'M7 -2 L6 7 L3 12 L-10 16 M-19 12 L-13 11','#ffba50',1.5)
  trace(c,'M-17 12 L-16 15 M-12 11 L-11 14 M-7 8 L-6 12',ink,1.2)
  bolt(c,1,9)
  c.restore()
  bearing(c,X,Y,9,1+open);bearing(c,W,V,6,open)
  pen(c,'M17 -16 L31 -12 L37 -5 L39 5 L34 14 L25 20 L12 15 L15 3Z',brass(c,-14,19),ink,2)
  trace(c,'M26 -10 L32 -6 L35 2 M27 15 L31 12','#ffe0a1',1.3)
  bearing(c,27,6,7,p*3)
  c.restore()
 }
 // Hammered clamshell, brass pressure seal and a swivelling glass optic.
 pen(c,'M-29 0 Q-32 -8 -23 -17 L-17 -23 L-9 -22 L-5 -25 L11 -24 L15 -21 L20 -20 Q30 -13 30 -4 L25 10 L20 21 L14 24 L11 28 L-12 28 L-17 22 L-22 21Z',wash(c,-12,-22,14,26,'#ffc057','#d96c2d','#a74a31','#692e3f','#391b36','#935042'),ink,2.3)
 pen(c,'M-26 -7 L-22 -15 L-13 -21 L4 -21 L-5 -17 L-17 -12 L-23 2Z M15 -16 L21 -14 L26 -9 L23 -4 L20 -12Z','#f29b3c')
 trace(c,'M-26 -8 L-22 -15 L-16 -21 L-9 -20 M-8 -21 L2 -22 M16 -19 L23 -14',sun,1.4)
 trace(c,'M-27 -6 L-21 0 L-15 19 L-11 22 M13 21 L19 16 L23 -3 L27 -7 M-14 -18 L-11 -13 M15 -19 L10 -13','#491c34',1.5)
 for(let i=-2;i<=2;i++){
  line(c,i*4-1,20,i*4,24,2.6,ink);line(c,i*4+1,20,i*4+2,23,.8,'#b77354')
 }
 for(const x of [-1,1]){bolt(c,21*x,-8,1.45);bolt(c,18*x,11,1.45)}
 const a=atan2((s.y??y+160)-y,(s.x??x)-x)
 const eye=proximity*a+(1-proximity)*(1.57+.45*sin(p*6))
 scuff(c,-17,-14,.65);scuff(c,15,-14,.65);scuff(c,11,17,.57)
 bearing(c,0,-2,18,eye)
 dot(c,0,-2,14,ink)
 dot(c,0,-2,12.4,wash(c,0,-14,0,10,'#18436b','#061b3a','#1d7e86'))
 const tx=4*cos(eye),ty=-2+4*sin(eye)
 dot(c,tx,ty,7.5,'#147585');dot(c,tx,ty,5.8,aqua);dot(c,tx,ty,3.5,'#0e3957');dot(c,tx-2,ty-2,1.9,sun)
 trace(c,'M-10 -5 Q-9 -11 -3 -12 M6 7 L9 4','#a1f4fb',1.5)
 bloom(c,tx,ty,31,28,'#21cafa',.21+.48*proximity)
 c.restore()
}

// A twin-jet tender from the far platform carries a length of damaged
// truss to the keeper. Hold the sheared end under his torch for all three
// welds, then ease out with the repaired joint still glowing.
function tender(c,t,s){
 const p=TAU*t/24,out=smooth(t,.42,6.4),home=smooth(t,14.78,21.47),q=out-home
 const flight=sin(PI*q)
 const left=smooth(t,0,1.31)-smooth(t,20.7,22.3)
 const hover=1-smooth(t,5.8,6.4)+smooth(t,14.78,15.7)
 const x=1128-796*q
 const y=531-201*q-47*(left-q)+4*left*hover*sin(p*6)
 const signal=near(s,x,y,265)
 const roll=(.078*sin(p*6)+(home>0 ? .07 : -.07))*flight
 const glow=(smooth(t,6.98,7.07)-smooth(t,8.12,9.81))+(smooth(t,8.87,9)-smooth(t,10.45,12.55))+(smooth(t,12.3,12.41)-smooth(t,14.1,18.55))
 c.save();c.translate(x,y)
 c.save();c.rotate(roll)
 for(let d of [-1,1]){
  line(c,d*9,12,d*43,83,4.5,ink)
  line(c,d*9,12,d*43,83,1.7,'#d89b67')
  line(c,d*10,12,d*46,83,1,'#614453')
 }
 // Riveted Pratt truss. Dark steel behind a copper top chord.
 for(let i=0;i<6;i++){
  const X=-96+i*27
  strut(c,X,83,X,102,3.4)
  strut(c,X,83+19*(i%2),X+27,102-19*(i%2),3)
 }
 strut(c,-96,83,66,83,6.5)
 strut(c,-96,102,66,102,6)
 strut(c,66,83,66,102,5)
 for(let i=0;i<=6;i++){
  const X=-96+i*27
  dot(c,X,83,2.3,ink);dot(c,X,82,1.2,rim)
  dot(c,X,102,2.3,ink);dot(c,X,101,1.2,rim)
 }
 trace(c,'M-93 81 L-84 82 M-75 80 L-68 81 M-23 81 L-7 80 M0 81 L18 81 M32 81 L40 81 M44 81 L60 81','#ffbf68',1.2)
 trace(c,'M-92 104 L-78 104 M-55 103 L-53 103 M-18 103 L-9 104 M11 103 L33 104 M49 104 L63 104','#97604d',.95)
 for(const X of [-43,43]){
  poly(c,[X-6,81,X-5,75,X+5,75,X+6,86,X+3,90,X-4,90],'#ba5a2e')
  bearing(c,X,80,4,roll*2)
 }
 line(c,-97,102,-88,102,3,glow>.12?flame:'#b4a4a0')
 bloom(c,-94,102,33,14,'#ff620d',glow*.89)
 c.restore()
 c.rotate(flight*(out<1?-.064:.064)+sin(p*4)*.025*left)
 // Jet throats are independently gimballed. The exposed cooling loops
 // follow the thrust vector while the mounting arms move with the cabin.
 for(const d of [-1,1]){
  c.save();c.translate(46*d,3)
  c.rotate(.15*d+.46*flight*(home>0?1:-1))
  const thrust=(.16+.84*left)*(.77+.13*sin(44*p+d)+.1*cos(65*p+d))
  c.save();c.translate(0,13);c.scale(1,thrust)
  pen(c,'M-10 -1 L9 -1 Q11 7 6 20 L5 17 L2 35 L1 28 L-1 43 L-5 18 L-7 26 L-8 12 L-9 16Z',wash(c,0,0,0,40,'#ecffff','#46ecea','#038cd1','#273ba0','#14357400'))
  pen(c,'M-8 -1 L8 -1 L4 15 L4 8 L1 27 L-2 15 L-3 21 L-5 9 L-6 14Z',wash(c,0,2,0,26,'#ffffef','#a9fffa','#36f0fa'))
  trace(c,'M-7 2 L-6 7 M-4 5 L-3 12 M1 14 L0 19 M4 11 L5 7','#fffdeb',1.1)
  c.restore()
  bloom(c,0,21,30,44,'#32e3ff',thrust*.55)
  pen(c,'M-11 1 Q-18 -21 -6 -20 L3 -21 Q14 -20 13 -3',null,ink,4)
  trace(c,'M-11 -4 Q-15 -20 -6 -20 L1 -20 Q12 -21 13 -5','#c47b54',1.7)
  pen(c,'M-10 -9 Q-10 -18 -5 -22 L4 -22 Q9 -20 11 -9 L11 0 L8 4 L9 8 L13 12 L12 16 L-13 16 L-13 12 L-8 7 L-8 2 L-11 -2Z',wash(c,-12,0,12,-5,'#3d2541','#b7442d','#f38b2e','#aa4028','#672843','#24182e'),ink,2)
  pen(c,'M-5 -19 L-1 -20 L1 -11 L-4 -7 L-8 -8Z M4 -21 L7 -17 L8 -11 L6 -13Z','#fbab41')
  trace(c,'M-8 -13 L-5 -20 L0 -21 M-10 -8 L-1 -9 L7 -9 M-7 6 L4 6','#ffe7a1',1.2)
  pen(c,'M-12 -8 Q-3 -11 13 -8 L12 -1 Q1 -3 -12 -1Z',brass(c,-9,-1),ink,1.1)
  pen(c,'M-7 3 L8 3 L11 13 L-11 13Z',wash(c,-9,0,8,0,'#514457','#d68a64','#725462','#2d2944'),ink,1.4)
  trace(c,'M-6 5 L-8 11 M-3 6 L-4 11 M0 6 L0 11 M3 6 L4 11 M6 5 L8 11','#24152d',1.25)
  pen(c,'M-13 11 L13 11 L14 15 L-14 15Z',brass(c,11,16),ink,1.35)
  trace(c,'M-10 16 L-4 16 M0 16 L10 16',aqua,1.2)
  bearing(c,0,-2,5.6,flight*4)
  bolt(c,-8,-5,1.15);bolt(c,9,-5,1.15)
  c.restore()
 }
 strut(c,-43,-2,42,-2,8)
 // Rudder, pressure hull and dark glass are painted from back to front.
 pen(c,'M11 -11 L16 -22 L28 -32 L43 -32 L36 -17 L39 -9Z',wash(c,18,-31,24,-11,'#f2ac4e','#ce492b','#7a2b35','#442039'),ink,1.9)
 pen(c,'M25 -29 L40 -29 L37 -24 L22 -24Z','#eaa374')
 trace(c,'M27 -31 L40 -31 M33 -21 L30 -15 M25 -19 L24 -16','#fff1aa',1.15)
 pen(c,'M-39 -1 Q-37 -17 -26 -25 Q-15 -34 5 -31 Q18 -30 25 -20 L35 -6 L32 9 L-29 7Z',wash(c,0,-31,0,4,'#147583','#366480','#0b304e','#08172e'),ink,2.3)
 pen(c,'M-34 -9 Q-29 -24 -14 -27 L3 -29 L11 -25 Q-22 -26 -31 -9Z M14 -24 Q23 -19 25 -13 L17 -17Z','#4ba1a2')
 pen(c,'M-31 -11 L-25 -15 L-20 -13 L-23 -9 L-27 -7Z M7 -27 L13 -25 L19 -11 L16 -9Z','#21868e')
 trace(c,'M-29 -17 L-19 -22 M-18 -23 L-15 -25 M-33 -11 L-29 -15 M19 -22 L23 -20','#93ece9',.83)
 // The pilot leans over the instrument shelf to see a passing visitor.
 c.save();c.translate(-8+signal*5,-13);c.rotate(.13*sin(4*p)-signal*.21)
 pen(c,'M-13 8 L-10 5 L-10 -3 Q-10 -9 -2 -11 Q9 -12 10 -2 L9 6 L14 10 L-8 10Z',wash(c,-3,-11,3,9,'#ffe485','#f27226','#89343b','#38203a'),ink,1.7)
 pen(c,'M-10 -4 Q-5 -8 3 -4 L3 3 L-3 6 L-10 4Z',wash(c,-7,-5,-4,4,'#57b8c5','#163f62','#141936'),ink,1.4)
 trace(c,'M-8 -3 L-4 -4 M-5 -8 L-2 -9 L2 -9','#fffad9',1.2)
 bearing(c,5,0,3.9,p)
 trace(c,'M7 4 L11 5 L13 9',rim,1.6)
 c.restore()
 // Reflected sky over the cabin and curved windscreen frame.
 pen(c,'M-24 -22 L-18 -25 L-9 -6 L-16 -5Z M-15 -25 L-12 -26 L-3 -7 L-6 -5Z','#a5fcff29')
 trace(c,'M-36 -8 Q-30 -26 -11 -29 Q7 -32 17 -25 M7 -28 Q16 -20 15 -8',ink,4.5)
 trace(c,'M-36 -8 Q-31 -26 -10 -29 Q8 -32 18 -24 M7 -28 Q15 -20 15 -8','#dd9657',2)
 trace(c,'M-30 -18 Q-23 -26 -13 -28 M-7 -29 L3 -29 M-28 -14 L-25 -18 M21 -18 L23 -15',sun,1.35)
 pen(c,'M-37 -10 L-27 -12 L-21 -9 L-20 -3 L-31 0Z','#442943',ink)
 trace(c,'M-33 -10 L-29 -10 M-25 -8 L-23 -7',aqua,1.2)
 // A stepped bow, lowered keel and exterior ballast tanks.
 pen(c,'M-38 -7 Q-10 -1 16 -8 L30 -11 L38 -7 L41 1 L39 9 L31 14 L22 14 L18 19 L-13 21 L-18 18 L-27 17 L-36 12 L-42 6 L-43 -1Z',wash(c,-2,-8,1,20,'#ffbe54','#e77c2e','#a53327','#663047','#33213d','#563246'),ink,2)
 pen(c,'M-40 3 L-36 -4 L-21 -3 L-7 -4 L-11 2 L-26 4 L-23 7 L-31 7Z M-5 -2 L12 -5 L5 -2 L3 3 L-5 3Z','#f39539')
 pen(c,'M-18 15 L-9 9 L23 8 L18 17 L-12 20Z M27 0 L34 -2 L34 7 L28 11 L23 10Z','#421f37')
 trace(c,'M-37 -5 Q-8 0 29 -9 M-39 4 L-32 9 L-27 10','#ffdf8e',1.45)
 trace(c,'M-21 1 L-14 2 M-33 1 L-30 2 M-4 1 L2 1 M-1 8 L13 7 M29 10 L33 8','#ffac5b',1.18)
 trace(c,'M-25 -4 L-27 3 L-23 11 L-13 15 L19 13 L24 8 L22 -5 M-19 15 L-9 18 L13 17','#2c1427',1.45)
 for(let i=0;i<4;i++){
  const x=3+i*4.5
  line(c,x,-1,x-3,5,2.8,ink);line(c,x+1.4,-1,x-1,4,1,'#ffb15a')
 }
 scuff(c,-22,5,.73);scuff(c,15,10,.62);scuff(c,32,-2,.58)
 trace(c,'M-32 8 L-28 9 M-19 11 L-16 11 M-7 14 L-2 14 M12 14 L15 14 M24 4 L23 7 M29 -6 L32 -6','#e78a4b',.89)
 bearing(c,-11,6,7.4,roll*7)
 for(const x of [-34,-21,-1,26,34])bolt(c,x,x===34?1:6,1.2)
 pen(c,'M-39 0 L-31 1 L-30 6 L-37 5Z','#fbbe51',ink,1.2)
 trace(c,'M-37 2 L-33 3',sun,1.4)
 bloom(c,-36,3,19,10,'#ff9a3d',.28+signal*.34)
 line(c,20,-24,25,-39,3.6,ink);line(c,20,-24,24,-38,1.3,rim)
 dot(c,25,-39,4.2,ink);dot(c,25,-39,2.8,signal>.3?aqua:flame);dot(c,24,-40,1.1,sun)
 bloom(c,25,-39,26,21,signal>.3?'#38fcff':'#ff7f1b',.27+.57*pow(max(0,cos(8*p)),9))
 c.restore()
}

