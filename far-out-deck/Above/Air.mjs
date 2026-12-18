import {cel} from '../Engine/cels.mjs'
// Upper atmosphere. All joints and their fixed points are in source-art pixels.
const {sin,cos,PI,max,min,abs,hypot}=Math, tau=2*PI
const clip=u=>max(0,min(u,1)), sm=q=>(q=clip(q),q*q*(3-2*q))
const fract=x=>x-Math.floor(x), hash=k=>fract(sin(k*17.57+1.8)*19101.913)
const dark='#171438',light='#ffffd9',gold='#ffbc49',ink=new Map()
function path(d){
 if(!ink.has(d))ink.set(d,new Path2D(d))
 return ink.get(d)
}
function pen(c){
 function finish(p,fill,edge,w=1.4){
  if(fill){c.fillStyle=fill;if(p)c.fill(p);else c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;if(p)c.stroke(p);else c.stroke()}
 }
 function draw(d,...v){finish(path(d),...v)}
 function line(x,y,a,b,col,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);finish(null,null,col,w)
 }
 function dot(x,y,w,h,...v){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);finish(null,...v)}
 function grad(x,y,a,b,...colors){
  const g=c.createLinearGradient(x,y,a,b)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function glow(x,y,r,col,a){
  if(a<.004)return
  c.save();c.globalAlpha*=a
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(.33,col+'80');g.addColorStop(1,col+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function flash(x,y,p,col='#ff5020'){
  glow(x,y,42,col,p*.55)
  glow(x,y,18,col,p)
  dot(x,y,4.7,6,grad(x-4,y,x+4,y,col,p>.08?light:'#d96649',col),dark,.8)
  glow(x,y,11,'#ffb932',p)
  if(p>.3)dot(x,y,2+p,2.3+p,light)
 }
 return {draw,line,dot,grad,glow,flash}
}
// A white-and-russet windsock. Its five stitched panels bow on the same
// wind field that drives the anemometer and the survey kite above the pier.
function weather(c,img,t,s,p){
 const {line,grad,draw,dot,glow,flash}=p
 const a=t*tau/24, idler=.63*sin(a*4)+.28*sin(a*9+.4)+.09*cos(a*17)
 const wash=clip(1-hypot(s.x-221,s.y-928)/246)*s.power
 const gust=clip(.5+.46*idler+.3*wash)
 draw('M64 861L67 852L69 849L74 849L78 859L77 864H64Z',grad(65,856,76,856,light,gold,'#ad4b29','#452039'),dark,1.5)
 line(66,856,76,856,dark,1.7);line(66,857,74,857,'#dd823c',1.1)
 flash(71,846,sm((cos(a*16)-.60)/.34))
 // Enameled cup rotor with a brass spindle
 line(36,897,36,873,dark,5);line(36,897,36,873,gold,1.6)
 const spin=a*77-4*cos(a*4)-.78*cos(a*9+.4)+.131*sin(a*17)
 for(const k of [0,1,2]){
  const q=spin+k*tau/3,x=36+21*cos(q),y=874+4*sin(q)
  line(36,873,x,y,dark,3);line(36,872,x,y,'#ffe8b0',1)
  dot(x,y,5,5,grad(x,y-4,x,y+4,'#fff7bf','#cf5837','#592055'),dark,1.4)
  line(x-3,y-2,x,y-3.3,light,1)
  line(x-2,y+3,x+1,y+3.8,'#ff985e',.84)
  if(cos(q)>.03)dot(x+2.3*sin(q),y,3.4*cos(q),3.4,'#472842','#ff9757',.8)
 }
 dot(36,872,3.7,4.6,grad(34,868,36,876,light,gold,'#aa4242'),dark)
 line(33,876,39,876,dark,2.8);line(34,875.5,37,875.5,light,.76)
 line(33,886,39,886,dark,3);line(33,885.5,38,885.5,gold,1)
 dot(35,871,1.2,1.2,light)
 // The original hoop is the cloth anchor.
 c.save();c.beginPath();c.rect(174,997,79,47);c.clip()
 c.drawImage(img,262,997,79,47,174,997,79,47);c.restore()
 const spine=[],width=70+5*gust
 for(let k=0;k<=30;k++){
  const u=k/30
  const y=1017+u*u*(24-21*gust+wash*16)+u*(5*sin(a*23-6*u)+2.8*sin(a*38-9*u))
  spine.push([179+u*width,y,(17-10*u)*(1+.06*sin(4*u-a*19))])
 }
 function ribbon(j,k,top,bot,fill,stroke){
  c.beginPath()
  for(let i=j;i<=k;i++){const [x,y,r]=spine[i];c.lineTo(x,y+top*r)}
  for(let i=k;i>=j;i--){const [x,y,r]=spine[i];c.lineTo(x,y+bot*r)}
  c.closePath();if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke()}
 }
 ribbon(0,30,-1,1,null,dark)
 for(let j=0;j<30;j+=6){
  const stripe=j%12===0
  const [x,y,r]=spine[j+3]
  ribbon(j,j+6,-1,1,stripe?grad(x,y-r,x,y+r,'#ffd260','#ff8030','#ff4219','#ce200a','#721236'):grad(x,y-r,x,y+r,light,'#ffe9ab','#fff7d3','#ffbd94','#9c5c88'))
  ribbon(j,j+6,-.94,-.85,stripe?'#f7822b':'#fdeaae')
  ribbon(j,j+6,-.82,-.64,stripe?'#fff1a1':'#fffadf')
  ribbon(j+1,j+4,-.58,-.51,'#fffed887')
  ribbon(j,j+6,.16,.48,stripe?'#c3241d8f':'#ffbf6a58')
  ribbon(j,j+6,.54,.79,stripe?'#80173175':'#b75e5463')
  ribbon(j,j+1,-.98,.99,'#55132340')
  for(let m=0;m<3;m++){
    const [xx,yy,rr]=spine[j+1+2*m]
    line(xx-.85,yy+rr*.65,xx+.65,yy+rr*.65,stripe?'#ff9a45':'#fff3b2',.84)
  }
 }
 const [tx,ty,rr]=spine[30]
 dot(tx,ty,2.1,rr,'#6c223b','#ec8134',1)
 line(tx,ty-rr*.52,tx,ty+rr*.49,dark,1.3)
 // Three lengths of twisted rope join the mouth to the original hoop.
 for(let offset of [-1,0,1]){
   line(167,1017+offset*6,177,1017+offset*14,dark,2)
   line(168,1016.8+offset*6,177,1016.8+offset*14,'#ffd391',.8)
 }
 dot(179,1017,5.5,17,grad(179,1000,179,1034,light,gold,'#cc3925','#511b43'),dark,2)
 dot(179,1017,3.5,15,'#621735','#ff9857',1)
 for(let i=-1;i<2;i++)dot(176,1017+10*i,1.3,1.3,gold,dark,.87)
 // The tether has one position for every load. A brass spool sits on the rail.
 const surge=clip(1-hypot(s.x-323,s.y-569)/275)*s.power
 let x=331+55*idler+19*sin(a*2)+32*surge
 let y=579+39*idler+14*cos(a*5)-14*surge
 const ang=-.23+.17*gust+.12*sin(a*7)
 for(let j=0;j<2;j++){
  c.beginPath();c.moveTo(105,948+j)
  c.quadraticCurveTo(148-18*gust,701+32*idler,x,y+j)
  c.lineWidth=j?1:2;c.strokeStyle=j?'#fff6cdbe':'#552546bb';c.stroke()
 }
 dot(105,948,9,9,grad(103,939,108,956,light,gold,'#b15b36','#4b1b3b'),dark,1.9)
 dot(105,948,7,7,'#632845',dark,1.4)
 for(let i=0;i<6;i++){
   const q=tau*i/6+idler*3
   line(105+2*cos(q),948+2*sin(q),105+7*cos(q),948+7*sin(q),gold,1.22)
 }
 dot(105,948,4,4,'#ff9a2c',dark,1.2)
 dot(104,947,1.5,1.5,light)
 c.save();c.translate(x,y);c.rotate(ang)
 // Twin silk streamers twist into knife edges after the gust leaves the spar.
 for(const side of [-1,1]){
   const rows=[]
   for(let i=0;i<=30;i++){
     const f=i/30,q=a*15-f*7.5+side*.36
     const y=side*(15+5*f)+f*(15*sin(q)+5*sin(a*25-10*f))+15*f*f*(1-gust)-surge*14*f
     const r=(.56+1.96*abs(cos(1.5*q)))*(1-.67*f)
     rows.push([29+i*2.83,y,r])
   }
   function silk(i,j,lo,hi,col,edge){
     c.beginPath()
     for(let k=i;k<=j;k++){let [x,y,r]=rows[k];c.lineTo(x,y+r*lo)}
     for(let k=j;k>=i;k--){let [x,y,r]=rows[k];c.lineTo(x,y+r*hi)}
     c.closePath();c.fillStyle=col;c.fill()
     if(edge){c.lineWidth=1.55;c.strokeStyle=edge;c.stroke()}
   }
   silk(0,30,-1,1,side<0?'#e49743':'#a12c37',dark)
   silk(0,30,-1,.4,side<0?'#fff9b3':'#ff6844')
   for(let k=1;k<28;k+=6)silk(k,k+2,-1,1,side<0?'#fd641c':'#ffea99')
   for(let k=5;k<29;k+=4)silk(k,k+1,-1,.4,light)
   const [tx,ty]=rows[28]
   c.save();c.translate(tx,ty);c.rotate(.51*cos(a*15-7.5+side*.36))
   draw('M-1 -1L4 -3L9 -2L5 -1L10 1L3 2L-1 0Z',side<0?light:gold,dark,.93)
   dot(-1,0,1.5,1.6,'#ea5032',dark,.86);c.restore()
 }
 // A swallow painted in cinnabar and gold leaf. Both wings follow one
 // bent bamboo spar, with a narrow strip of light beneath the binding.
 const spar='M-45 0Q-28 -20 6 -23L27 -25L45 -29L39 -20L36 -17L33 -9L28 -6L25 0Q2 -1 -19 2L-39 3Z'
 for(let side of [1,-1]){
   c.save();c.scale(1,side*(1+.13*sin(a*9)*side))
   draw(spar,grad(-3,-22,4,1,side<0?'#e09131':light,'#e4542c','#bb3331','#74233c','#371e3a'),dark,1.95)
   draw('M-42 0Q-25 -19 13 -22L29 -24L19 -20L-3 -14L-1 -15L-20 -10Z',side<0?'#ffb743':light)
   draw('M-32 -2Q-13 -14 7 -16L19 -17L35 -23L24 -15L32 -18L25 -10L31 -12L21 -2L11 -2L22 -8L11 -5L11 -10L-4 -5L-15 -5Z',grad(10,-22,13,-3,'#90ffed','#1e7497','#15305f'),dark,1.26)
   draw('M-13 -7L1 -12L-3 -9L7 -11L2 -8L16 -13L12 -13L21 -17L10 -14L12 -16L-1 -12Z','#83e9e2')
   draw('M-37 -1Q-28 -7 -18 -7L-6 -6L1 -8L7 -11L7 -7L16 -10L9 -4L13 -3L-4 -1L-14 -3L-17 -1Z',grad(0,-9,0,-1,light,'#fff7b3','#e28c35'),dark,1)
   draw('M-24 -3L-17 -5L-6 -4L-12 -3L-4 -2L-19 -2M17 -10L27 -15L22 -9L19 -8L23 -13Z','#ba422c')
   draw('M21 -3L32 -14L31 -10L26 -4ZM26 -21L39 -25L35 -22Z','#ffce64')
   draw('M-30 -9L-13 -16L2 -20M17 -22L25 -23M-21 -8L-10 -12M-8 -13L-4 -14',null,light,.91)
   draw('M26 -4L33 -9L37 -17L43 -27M-38 -3L-27 -10L-16 -14',null,'#8a2830',1)
   for(let j=0;j<6;j++)line(-13+j*6,-15-j,-11+j*6,-16-j,'#ffdb78',1)
   dot(32,-16,1.9,1.5,gold,dark,.9)
   c.restore()
 }
 draw('M-46 0L-40 -4L-30 -2L-24 0L-31 2L-40 3Z',gold,dark,1.3)
 line(-38,0,26,0,dark,2.7);line(-38,-.4,26,-.4,'#ffd387',.94)
 draw('M6 -22Q-6 2 5 22',null,dark,2.2)
 draw('M6 -22Q-6 2 5 22',null,'#df9951',1.1)
 draw('M2 -13L3 -17M1 8L3 16',null,light,.9)
 for(let [x,y] of [[0,0],[6,-22],[5,22],[24,0]]){
   dot(x,y,y?1.8:2.5,2.1,'#ec6734',dark,.95)
   dot(x-.6,y-.7,1,.88,light)
 }
 draw('M-33 1L-15 13L0 1',null,'#ffd984',.95)
 c.restore()
}


// Fast hovering kingfisher. Fold the wrist before flexing the primaries,
// so the underside flashes for a small part of every return stroke.
function kingfisher(c,p,a,meet,alert,drink){
 const {draw,dot,line,grad}=p
 const flap=a*126+.6*sin(a*9)+.84*alert
 const ocean='#172854',wingtip='#81e9e6',peach='#ffe2a6',burnt='#bc4628',orange='#ff9439'
 // The downstroke spreads the primaries. At the top, the longest feathers
 // lead the wrist. An offset places the second, darkened wing behind it.
 function wing(far){
  const phase=flap+(far?-.54:0),f=sin(phase),bend=cos(phase)
  c.save()
  c.translate(-5,-3+(far?-1.8:0))
  c.rotate(-.42+1.04*f+.09*alert+(far?-.28:0))
  const flex=.25+.57*bend-.31*f
  const u=far?-.4:.05
  c.scale(far?.86:1,.72+.28*abs(f))
  draw('M-5 0Q-3 -9 5 -11L12 -12L18 -11L26 -6L25 2L19 5L15 4L14 7L5 6L1 3Z',far?ocean:grad(3,-11,6,7,wingtip,'#1475bb','#1a375f','#22234b'),dark,1.45)
  c.save();c.translate(18,-6);c.rotate(flex)
  for(let j=6;j>=0;j--){
   const rel=j/6
   c.save();c.rotate(-.31+1.19*rel+.18*bend*rel+u)
   c.scale([1,1.04,1.01,.94,.83,.69,.55][j],.82+.22*f)
   const pen=j<3?'M-5 -3Q6 -8 17 -7L22 -6Q30 -7 41 -8L39 -6L34 -3L32 -3L31 -2L20 1L14 1L12 3L1 4L-5 2Z':'M-7 -3L4 -6L16 -5Q26 -4 38 -7Q37 -3 32 -1L21 2L16 2L13 4L0 4Z'
   draw(pen,far?'#17335c':grad(20,-7,20,3,j===0?light:'#8bb9ce',bend<-.2?'#4a73a1':'#1c75b7','#14234b'),dark,1.2)
   draw('M1 -4L13 -6L19 -5L9 -3L27 -5L21 -3L13 -2L16 -1L6 0Z',far?'#25486e':j%2?'#40a8d0':'#66e9df')
   draw('M8 1L25 -3L32 -4L22 -1L16 -1L13 1Z',ocean)
   line(7,-1.2,32,-5,far?'#367899':wingtip,.87)
   if(!far)draw('M21 -5L25 -5L22 -4L19 -4M30 -6L35 -6L31 -5L28 -5Z',j%2?'#91cfde':light)
   c.restore()
  }
  draw('M-13 -2Q-3 -11 9 -10L20 -9L16 -7L22 -6L17 -3L19 -2L13 0L17 1L9 3L12 5L4 7L1 6L-3 7L-9 4Z',far?'#173760':grad(2,-9,0,6,'#adfcdd','#2ad4da','#285392','#16214c'),dark,1.2)
  draw('M1 -6L15 -8L8 -5L12 -4L4 -2L10 -2L4 1L8 2L-1 4L-4 2L2 -1L-4 0L5 -4L0 -3Z',far?'#194874':'#196da6')
  draw('M4 -3L16 -5L11 -3L14 -2L5 -1L10 0L4 2L1 1Z',far?'#16254d':ocean)
  if(!far){
   draw('M-7 -4L1 -8L9 -9L6 -7L-2 -5L3 -5L-6 -2Z',wingtip)
   for(let [x,y,w] of [[2,-6,2.1],[6,-5,1.8],[10,-4,1.2],[4,-2,1.4],[8,0,.9],[1,0,1.1],[-3,3,.9]])dot(x,y,w,.74,light)
  }
  c.restore()
  draw('M-5 -3Q1 -13 15 -12L9 -9L14 -9L10 -7L13 -6L8 -4L11 -3L5 -1L6 1L1 2L-4 0Z',far?'#24486c':grad(1,-11,3,1,light,'#27cbd2','#1666aa','#1c2d5e'))
  if(!far){
   draw('M-3 -5L2 -10L8 -11L4 -9L7 -9L0 -5L2 -5L-1 -2Z','#70f3e3')
   draw('M1 -5L6 -6L3 -4L8 -5L5 -3L1 -2Z','#145888')
   line(1,-8,4,-9,light,1)
  }
  c.restore()
 }
 wing(true)
 for(let j=0;j<4;j++){
  c.save();c.translate(11,4+j*.8);c.rotate(.25+j*.178+.09*cos(flap*.5-j*.35)+.09*sin(a*5))
  c.scale(1-.11*j,1)
  draw('M0 -3L12 -5L29 -4L32 -5L31 -2L28 1L22 2L21 3L12 3L6 1Z',grad(13,-5,13,3,'#67ebda','#146a90','#153467','#281d42'),dark,1.2)
  draw('M11 -3L23 -3L19 -1L6 -1M21 -1L30 -4L25 0Z',j%2?'#51add0':'#93ffe6')
  line(8,0,26,-2,ocean,.76)
  c.restore()
 }
 // Blue scapulars over the rust flank, and a warm underbelly in reflected
 // light. The feet tuck up, hiding the long rear claw behind the curled toes.
 draw('M-19 -7C-12 -13 4 -14 13 -5L21 1L25 6L18 7L20 11L13 12L14 14L5 15L7 16L-2 15Q-16 11 -19 -7Z',grad(3,-8,-1,15,'#1686ba','#115683','#713749','#e15523','#ff9a30','#ffd992'),dark,1.7)
 draw('M-15 -3Q-10 8 1 11L-4 11L2 13L-4 13Q-13 10 -15 -3Z',peach)
 draw('M-9 -3L-2 3L-5 2L3 7L0 7L6 9L4 10L12 12L5 12L-1 10L-7 7Z','#fb8528')
 draw('M-8 0L3 3L1 4L8 5L6 6L15 8L11 9L1 6L-4 4Z',burnt)
 draw('M-2 -9Q7 -11 13 -5L20 -1L14 -1L22 3L13 2L17 4L6 2Z','#209ec3')
 draw('M-2 -9L6 -8L13 -5L8 -6L14 -3L5 -5Z',wingtip)
 for(let k=1;k>=0;k--){
  c.save();c.translate(3+k*5,12);c.rotate(.06+.18*sin(flap*.5))
  draw('M-1 0L1 -1L4 2L7 2L8 4L7 5L7 4L5 4L4 6L2 6L3 5L2 4L0 5L1 3Z',k?burnt:orange,dark,1.1)
  line(2,2.5,5,3,k?orange:peach,.8)
  c.restore()
 }
 c.save();c.translate(-14,-6)
 c.rotate(-.1-.21*drink+.27*sin(a*5)*alert+.05*cos(a*16))
 draw('M-12 -1Q-12 -9 -6 -11L-2 -13L2 -13L9 -15L8 -13L16 -14L13 -11L18 -11L11 -7L15 -6L10 -3L12 -1L8 2L10 4L5 5Q0 11 -6 8Q-13 6 -12 -1Z',grad(-4,-14,-3,7,'#85feea','#1d9ab1','#165485','#14294c','#1e192f'),dark,1.65)
 draw('M-11 -5Q-8 -12 2 -11L10 -13L6 -10L12 -11L4 -8L8 -8L3 -6L-2 -8Z','#14659a')
 for(let [x,y,w] of [[-8,-7,1.1],[-6,-9,1.5],[-3,-10,1.1],[0,-11,1.2],[2,-9,1.4],[5,-11,1.25],[8,-10,.9],[-2,-7,1.4],[5,-7,1.35]])dot(x,y,w,.78,wingtip)
 draw('M-10 -4L-7 -7L-3 -6L-6 -5M7 -4L12 -6L9 -3L6 -1L5 2L2 3Z',peach)
 draw('M-9 1L-4 4L2 4L6 3Q1 10 -5 8L-8 6Z',light)
 draw('M-9 .5Q-3 2 2 -3L7 -5L5 -2L7 -2L2 3L-2 5L-6 4Z',grad(-1,-3,1,5,'#9b3629','#ff8629','#ffb24a'))
 draw('M-8 -2L-40 3L-24 4L-12 4L-6 2Z','#24314c',dark,1.15)
 draw('M-35 3L-11 1L-9 2L-13 3L-25 3Z',orange)
 line(-26,1,-11,-1,'#99d1ce',.75)
 dot(-13,-.5,1,.44,dark)
 const eye=max(.08,sm((1-cos(a*8+.4))/.037))
 dot(-5,-2,3.6,3.55*eye,'#0d1532','#99dacf',.93)
 if(eye>.42){dot(-6.3,-3.3,1.12,1.11,light);dot(-4,-.7,.75,.52,'#3873a1')}
 if(meet>.85)dot(-39,5.2,1.36,1.96,'#adf8ff',light,.64)
 c.restore()
 wing(false)
}
function cloudSea(c,img,t,s,p){
 const {draw,dot,line,glow}=p,a=t*tau/24
 const alert=sm(1-hypot(s.x-310,s.y-425)/241)
 const cycle=a*3
 const meet=sm((.66-cos(cycle))/.91)*(1-alert)
 const drink=sm((cos(cycle*3+.7)+.2)*1.22)*meet
 const bx=370-69*meet+15*sin(a*7)*(1-meet)-12*drink+63*alert
 const by=412+39*cos(cycle-.22)+4*sin(a*11)+3*sin(a*126-.4)-42*alert
 // Water accelerates away from the lip, then breaks into a moving mist.
 const wash=sm(1-hypot(s.x-241,s.y-405)/285)*s.power
 const swing=(u,j)=>u*(1.3*sin(a*9-u*9+j*.35)+1.1*cos(a*17-u*20+j*.7)+wash*26*Math.tanh((241-s.x)*.018)*u)
 for(let i=0;i<25;i++){
  const q=fract(hash(i)*.97+a*(32+i%6)/tau),u=q*q
  const x=231+18*hash(293+i)+swing(u,i),y=278+281*u
  const w=.78+2*hash(i+81)
  c.globalAlpha=.84*(1-sm((u-.53)/.42))
  line(x,y,x+swing(.06,i),y+8+19*q,i%4?'#dcfaff':'#0989f7',w)
  line(x+2,y,x+2,y+4+6*q,'#f9ffff',.95)
 }
 // Spray starts wide near the wing tips, just where the beak hits.
 for(let i=0;i<69;i++){
  const f=fract(hash(i+132)+t*(19+i%10)/24),dir=i%2?1:-1
  const splash=i<22
  const x=(splash?250:241)+dir*(splash?f*44:4+f*(14+13*hash(i+43)))+swing(f,i)
  const y=splash?by+8-72*f*hash(i+17)+147*f*f:327+84*hash(98+i)+351*f*f
  c.globalAlpha=sin(PI*f)*(splash?drink:.91)
  const w=.78+1.18*hash(i+71)
  line(x,y,x+dir*1.1,y+(splash?f:3*f),i%3?'#ecffff':'#81daff',w)
 }
 c.globalAlpha=1
 for(let i=0;i<4;i++){
  const u=fract(t*3+i*.25)
  line(224+17*u,251+25*u*u,225+17*u,252+26*u*u,'#f4fcff',2.3)
 }
 glow(241,375,29,'#64eaff',.22+.1*cos(a*12))
 // Close the distance, then tip the bill down into the stream.
 c.save(); c.translate(bx,by);c.rotate(.04*cos(a*7)-.21*drink-.15*alert)
 kingfisher(c,p,a,meet,alert,drink)
 c.restore()
 // A gold shine moves down the end cap with each surge.
 const angle=-1.25+.82*sin(5*a)
 const x=224+19*cos(angle),y=248+24*sin(angle)
 glow(x,y,11,'#ffdc76',.44);dot(x,y,2.5,1.45,light)
}


// The observatory follows one warm grazing bolide. In quiet intervals the
// gimbal hunts near the local ship position. Its travel is physically bounded.
function telescope(c,img,a,el,p){
 const {draw,grad,dot,line,glow}=p
 // Preserve the cast-iron foot and the original balcony.
 c.save()
 c.clip(path('M1009 320H1066L1129 378V413L1097 411L1096 401L1086 395L1079 410L1057 409L1054 390L1009 374Z'))
 c.drawImage(img,942,318,20,98,1008,318,125,98);c.restore()
 draw('M1063 411L1066 384L1087 378L1097 382L1082 410Z',grad(1063,392,1091,398,'#ffbf58','#994728','#4b1d37'),dark,2)
 line(1068,402,1071,386,'#ffd369',2)
 c.save();c.translate(1093,384);c.rotate(el)
 // Draw the tube in lens space. The polished band between the brass rings
 // slides only at the end of a track.
 const focus=4+3.5*cos(a*4+.83)
 if(cel(c,'lens',-77-focus,-22,124,45)){
   const gleam=.6+.4*sin(a*13)
   const q=-69-focus
   glow(q,0,18,'#65f9ff',gleam*.46)
   c.save();c.beginPath();c.ellipse(q,0,5.2,15.2,0,0,tau);c.clip()
   const shift=8*sin(a*5.5+el)
   line(q-5,shift+8,q+5,shift-8,'#8eeffe9c',1.6)
   line(q-5,shift+3,q+5,shift-13,'#ddfffbcf',.8)
   c.restore()
   draw('M-4 -13L-3 -15L10 -15L12 -11L10 -9H-4Z',grad(0,-15,0,-9,light,gold,'#723543','#2d1a39'),dark,1.1)
   for(let x=0;x<10;x+=2)line(x,-14,x+.5,-11,x<6?'#8e4133':'#392038',.9)
 }else{
  draw('M-6 -8L30 -8L30 9L-6 9Z',grad(1,-8,1,9,'#ffe088','#ca6326','#4d2146','#37173d','#bc5252'),dark,2)
  for(let j=0;j<3;j++){
   const x=20+j*5
   dot(x,0,2.76,8.7-j*.72,grad(x,-7,x,7,gold,'#a5543e',dark),dark,1.1)
  }
  c.save();c.translate(-focus,0)
  draw('M-51 -17L3 -14Q10 -9 6 14L-51 17Z',grad(-17,-16,-17,16,'#ffcf67','#b64c29','#71323b','#311940','#421b2c'),dark,2)
  draw('M-50 -13L0 -11L-4 -8L-46 -8Z','#ffe08e')
  draw('M-48 7L0 9L2 11L-48 11Z','#f0653d')
  for(const j of [-45,-21,-12,0]){
   c.save();c.translate(j,0)
   draw('M0 -16Q6 -15 6 1Q6 14 0 16H6Q11 13 11 0Q11 -13 6 -16Z',grad(6,-16,6,16,'#fff99b','#ffb22e','#5d2337','#ea8641'),dark,1.1)
   line(4,-13,6,-9,light,1.5)
   dot(8,1,1.34,1.7,gold,dark,1)
   c.restore()
  }
  draw('M-64 -23L-44 -22C-32 -22 -32 22 -44 22L-64 23Z',grad(-53,-23,-53,23,'#ffef8b','#de752f','#8c302a','#491938','#ff9b5b'),dark,2)
  for(let k=0;k<2;k++){
   dot(-62+k*6,0,12.3,24.4,grad(-66,-25,-54,25,'#fff0ab','#ffaf38','#883229','#451b44'),dark,1.4)
  }
  dot(-64,0,10,22,'#17214a',dark,1.4)
  dot(-65,0,8.4,19.7,grad(-70,2,-60,1,'#78ffff','#2273cb','#2047a7','#0e2a78'),'#ffe49c',1.3)
  const shimmer=.6+.4*sin(a*13)
  dot(-66,-7,3.11,7.52,'#a3f4ff')
  dot(-66,-10,1.84,4.64,'#f8ffff')
  line(-69,7,-62,-3,'#84e1ff',1.6)
  glow(-64,0,22,'#7cfcff',shimmer*.52)
  c.restore()
 }
 c.restore()
 draw('M1070 409L1082 384Q1084 371 1095 371Q1108 372 1106 385L1090 410Z',grad(1076,379,1099,406,'#ffb63e','#a54432','#532540'),dark,2)
 line(1074,406,1084,381,'#ffde81',2)
 draw('M1068 408L1078 391L1082 386L1088 393L1079 409Z',grad(1074,399,1085,403,'#ffe584','#9e3738','#3c2345'),dark,1.3)
 draw('M1082 407L1087 397L1098 393L1092 405Z','#723547',dark,1.6)
 draw('M1061 411L1067 404L1093 404L1095 411Z',grad(1063,408,1093,409,light,gold,'#a54827','#51334a'),dark,1.3)
 line(1068,406,1074,406,light,1.2)
 dot(1086,407,1.4,1.5,gold,dark,.98)
 line(1071,407,1080,393,'#ffc05b',1.5)
 for(let i=0;i<12;i++){
   const u=i*tau/12+el
   const x=1093+12*cos(u),y=384+12*sin(u)
   line(x,y,1093+14*cos(u),384+14*sin(u),dark,4.4)
   line(x,y,1093+14*cos(u),384+14*sin(u),sin(u)<0?gold:'#a55444',2.2)
 }
 dot(1093,384,12.2,12.2,grad(1088,374,1095,396,light,gold,'#cc6a31','#573151'),dark,2)
 dot(1093,384,9.1,9.1,'#4d2446',dark,1)
 for(let k=0;k<5;k++){
  const r=k*tau/5+el
  line(1093,384,1093+9*cos(r),384+9*sin(r),gold,1.6)
 }
 dot(1093,384,5.5,5.5,grad(1093,378,1093,389,light,'#b86836','#65314a'),dark,1.3)
 line(1093-3*cos(2*el),384-3*sin(2*el),1093+3*cos(2*el),384+3*sin(2*el),'#331b39',1.7)
}
function scanner(c,img,t,s,p){
 const {line,dot,grad,glow,flash,draw}=p,a=t*tau/24
 const f=fract(t/12+.165)
 const v=clip((f-.15)/.30)
 const X=87+830*v,Y=111+233*v-91*sin(PI*v)
 const locked=sm((f-.03)/.11)*sm((.64-f)/.18)
 const track=max(-.28,min(1.0,Math.atan2(384-Y,1093-X)))
 const look=max(-.20,min(.98,Math.atan2(384-s.y,max(155,1093-s.x))))
 const bias=sm(1-hypot(s.x-847,s.y-425)/572)
 const scan=.512+.19*sin(a*3)+.086*cos(a*7)+.024*sin(a*15)
 const el=scan*(1-locked)*(1-bias)+look*bias*(1-locked)+track*locked
 // Observe the falling star through a thin heated shell.
 if(v>0&&v<1){
  const amount=sm(v*5)*(1-sm((v-.65)/.35))
  for(let j=0;j<27;j++){
   const p0=v-j*.008,p1=p0-.008
   const x=87+830*p0, y=111+233*p0-91*sin(PI*p0)
   const x1=87+830*p1,y1=111+233*p1-91*sin(PI*p1)
   const fade=(1-j/27)**2*amount
   c.globalAlpha=fade
   line(x,y,x1,y1,'#ff952e46',11*fade+1)
   line(x,y,x1,y1,'#ffb34c',4.2*fade+.5)
   line(x,y,x1,y1,'#fffec7',2.11*fade+.23)
  }
  c.globalAlpha=amount;glow(X,Y,28,'#ff945b',.7)
  dot(X,Y,4,3.4,light)
  c.globalAlpha=1
 }
 telescope(c,img,a,el,p)
 flash(985,428,sm((cos(a*16)-.53)/.35))
 // A soft reflection traces the moving receiver under the original radome.
 const q=.5+.5*sin(a*6)
 glow(1162+q*38,209,32,'#fff0ac',.15+.09*locked)
 glow(1177,265,20,'#ffb746',locked*.54)
 c.save();c.clip(path('M1129 247Q1180 231 1224 246L1223 264Q1175 252 1129 271Z'))
 line(1131+90*q,241,1135+90*q,273,'#ffbc49',2);c.restore()
 for(let i=0;i<5;i++){
  const [x,y]=[[299,41],[422,46],[568,32],[843,142],[1038,42]][i]
  const z=sm((cos(a*(7+i)+i*3.151)-.83)/.17)
  glow(x,y,14,'#c7ffff',z*.52)
  if(z>.01){c.globalAlpha=z;line(x-7,y,x+7,y,light,.79);line(x,y-8,x,y+8,light,.79);c.globalAlpha=1}
 }
 // The small brass ladder carriage takes the lift up to the observation
 // platform, triggers the lamps, then lowers its empty tray.
 const carriage=sm((.48-cos(2*a))/.96)
 const y=578-92*carriage
 c.save();c.translate(1238,y)
 line(0,466-y,0,0,'#19102c',2);line(1,466-y,1,0,'#ce835a',1)
 // Two clamping shoes wrap around the rails. A pilot light on the right
 // flashes just before the carriage reaches the top landing.
 draw('M-13 -19L-15 -23L-11 -29L-5 -31L-3 -34H3L5 -30L10 -29L14 -23L12 -18Z',grad(-11,-30,12,-21,light,gold,'#b85629','#52203c','#a0623e'),dark,1.4)
 draw('M-7 -22L-5 -29M-1 -22V-31M6 -22L4 -30',null,'#461f36',1.2)
 draw('M-14 -23H14L16 -20V-18H-16V-20ZM-15 -8H15L14 1L7 6H-8L-15 0Z',grad(-12,0,13,0,'#ffdc83','#b7472b','#86373a','#371c3b','#b7583b'),dark,1.6)
 draw('M-14 -18H14V-5H-14Z',grad(0,-18,0,-5,'#151638','#204774','#338da3','#40d7ce'),dark,1.9)
 draw('M-13 -16L-5 -16L-10 -12L-8 -12L-13 -8M1 -17L8 -17L3 -12L5 -12L1 -9Z','#b9ffdf')
 for(let j of [-1,1]){
   let x=13*j
   line(x,-17,x,-6,dark,3);line(x,-17,x,-6,gold,1.3)
   dot(x,-5,2.5,2.5,'#cf7942',dark,1.1);dot(x-.4,-5.6,.9,.9,light)
   dot((x-1)*.6,-1,2.1,2.1,'#e59146',dark,1.1)
   dot((x-1)*.6,-1.5,1.2,1.1,light)
 }
 line(0,-17,0,-6,dark,3.2);line(-.4,-17,-.4,-6,'#b35332',1.26)
 line(-13,-21,13,-21,gold,1.6);line(-13,-22,-4,-22,light,1.24)
 line(-10,-4,11,-4,'#6c2837',1.7);line(-13,-5,13,-5,gold,1)
 line(-8,4,7,4,'#bd6433',1)
 for(let j=-1;j<=1;j++)line(j*2,0,j*2,2,dark,1.2)
 dot(10,-24,2.5,2.6,'#ce261e',dark,1.1)
 dot(9.4,-25,1.6,1.7,light)
 glow(10,-24,13,'#ff8028',.32+.44*cos(a*22))
 c.restore()
 if(carriage>.92)glow(1197,421,37,'#ffdc8a',.3*sm((carriage-.92)/.08))
}
// Wispy sheared cloud tops. Their illuminated rims travel out from a cloud
// bank before cooling and sinking. Each filament has an independent phase.
function vapor(c,n,t,s){
 const p=t*tau/24
 function curl(x,y,k,tilt,seed,dir){
  const phase=p*3+seed
  const wake=sm(1-hypot(x-s.x,y-s.y)/270)*s.power
  c.save()
  c.translate(x,y)
  c.rotate(tilt)
  c.scale(k*dir,k)
  const pts=[]
  const swell=.64+.21*sin(phase)+.08*cos(4*phase)+.11*wake
  const reach=144+19*cos(4*p+seed)+11*sin(phase)+37*wake
  for(let i=0;i<=62;i++){
   const u=i/62
   const v=sin(PI*u)
   const h=(1-u)*swell*(14+4.2*cos(23*u-phase)+4*sin(12*u-phase)+2.5*cos(32*u-2*phase)+1.6*sin(72*u-3*phase)+sin(118*u+phase))
   const b=1.4*sin(20*u-phase)+u*(5*cos(7*u-phase)+19*wake)
   pts.push([u*reach,b,h*v**.45])
  }
  function rim(top,foot,col){
   c.beginPath()
   for(const [u,v,h] of pts)c.lineTo(u,v-top*h)
   for(let i=pts.length-1;i>=0;i--){
    const [u,v,h]=pts[i]
    c.lineTo(u,v-foot*h)
   }
   c.closePath();c.fillStyle=col;c.fill()
  }
  c.globalAlpha=.54+.14*sin(phase)
  rim(.91,-.5,'#833f963a')
  rim(.88,-.33,'#825acfbd')
  rim(.98,-.26,'#bb75db')
  rim(1.1,.15,'#fa89b2')
  rim(.4,.33,'#f779a3')
  rim(.78,.68,'#ffba92')
  rim(1.1,.92,'#ffe3a0')
  c.restore()
 }
 if(n===1){
  curl(146,310,1.02,.096,1,1)
  curl(200,735,.95,.01,3.12,1)
  curl(1196,438,1.12,-.06,5.21,-1)
  curl(1168,733,1.14,-.07,2,-1)
 }else if(n===2){
  curl(1198,335,.86,-.26,2.1,-1)
  curl(1150,383,1.47,-.31,.32,-1)
  curl(1011,792,1.32,-.275,4.37,-1)
 }else{
  curl(209,914,1.27,.18,4.62,1)
  curl(347,955,1.52,.11,1.5,1)
 }
}
export function details(c,img,n,t,s={}){
 const p=pen(c)
 const craft={x:s.x??627,y:s.y??627,power:s.power??0}
 c.save();c.lineCap='round';c.lineJoin='round'
 c.save();vapor(c,n,t,craft);c.restore()
 if(n===1)surveyBoat(c,t,craft,p)
 if(n===2)nursery(c,t,craft,p)
 if(n===3)gyroscope(c,t,craft,p)
 if(n===1)weather(c,img,t,craft,p)
 if(n===2)cloudSea(c,img,t,craft,p)
 if(n===3)scanner(c,img,t,craft,p)
 c.restore()
}


// The pier's second weather crew. Two outriggers hold the boat into the
// wind, and the engineer pays out the sounding line between gusts.
function surveyBoat(c,t,s,p){
 const {draw,dot,grad,line,glow}=p
 const a=t*tau/24,wind=.63*sin(a*4)+.28*sin(a*9+.4)+.09*cos(a*17)
 const close=sm(1-hypot(s.x-894,s.y-536)/421)
 const x=863-105*sin(a)+27*wind+69*close
 const y=475+117*cos(a*2-1.75)+12*sin(5*a)-44*close
 const pitch=.041*sin(a*4-.4)+.031*cos(a*2)+.065*close
 const blimp='#a92d37',bronze='#a05227',cream='#ffdc8d'
 const motor=a*107-3*sin(4*a)+close
 c.save();c.translate(x,y);c.rotate(pitch)
 // Crossed shrouds emerge from four leather belts around the envelope.
 for(const [x,y,b,h] of [[-97,6,-54,72],[-70,0,-63,73],[-43,4,-32,61],[12,4,14,62],[56,3,32,63],[87,5,47,75]]){
   line(x,y,b,h,dark,2.8)
   line(x-.26,y,b-.26,h,'#fdd594',1.05)
   const u=x*.39+b*.61,v=y*.39+h*.61
   dot(u,v,1.8,2.7,gold,dark,.9)
 }
 if(!cel(c,'balloon',-138,-72,271,115)){
  // Ventral fairing and far rudder.
  draw('M58 -19L99 -55L126 -54L108 -19L84 8Z',grad(80,-47,99,-9,'#ffa744','#d52d30','#4d173d'),dark,2)
  draw('M80 -36L92 -46L120 -45L117 -39Z',cream,dark,1)
  draw('M69 10L109 1L126 26L101 26Z',blimp,dark,2)
  line(105,14,119,15,gold,3)
  // Stitched gores of waxed sky silk follow the curvature of the gas cell.
  const shape='M-119 -4C-121 -39 -78 -64 -12 -60C58 -57 82 -29 113 -12L113 0C81 11 60 34 -19 37C-69 38 -114 25 -119 -4Z'
  draw(shape,grad(-28,-59,-28,36,'#fff2ac','#ffc363','#ff8251','#ec4530','#91243e','#371f47'),dark,3)
  c.save();c.clip(path(shape))
  draw('M-120 -2Q-62 -40 114 -7Q-77 -23 -119 1','#ff6539')
  draw('M-122 1Q-67 28 113 -4C52 48 -102 55 -122 1','#35234586')
  draw('M-119 -5Q-78 11 113 -5Q-46 37 -119 -5',grad(0,-6,0,10,cream,'#ce6745','#6e2847'))
  for(const [i,xx] of [-96,-64,-26,17,55,88].entries()){
   c.save();c.translate(xx,0);c.scale(1-(i-2)**2*.022,1);c.transform(1,0,-.0012*xx,1,0,0)
   draw('M7 -66Q-37 -15 3 42L13 42Q-22 -12 20 -65Z',grad(0,-60,0,36,light,'#ffedb3','#ffcf6e','#ab4b44','#63264c'),dark,1.6)
   draw('M10 -65Q-32 -13 6 42',null,'#ffea9b',1)
   for(let k=0;k<6;k++)dot(-4.5+.007*(k*11-28)**2,-42+k*11,1.04,1.2,bronze)
   c.restore()
  }
  draw('M-116 -17C-92 -54 15 -77 90 -25C46 -49 -78 -58 -116 -17','#fffbab')
  draw('M-102 -28Q-69 -60 -15 -57L-55 -51Q-76 -47 -102 -28','#fff9d8')
  c.restore()
  // Brass nose cone and wind vane.
  dot(-116,-4,6.4,11,grad(-120,-12,-117,6,light,gold,'#9b4938'),dark,2)
  line(-132,-5,-115,-5,dark,4);line(-132,-5,-115,-5,cream,1)
  dot(-133,-5,2.3,3,light,dark)
  dot(-11,-15,15,15,grad(-26,-28,-4,1,'#9fdfed','#1966a1','#182451'),dark,2.1)
  dot(-11,-15,12,12,null,cream,1.4)
  draw('M-21 -13L-13 -17L-10 -26L-8 -17L-2 -15L-10 -12L-13 -5L-14 -12Z',light,dark,1)
  draw('M87 -10L124 -17L132 -12L118 -4L81 -2Z',blimp,dark,2)
  line(91,-8,125,-14,cream,2)
 }
 // Old leather darkens near the anchor. The brass shoe is crimped shut.
 for(let [u,v] of [[-88,19],[-67,30],[-38,38],[13,41],[42,33],[70,31]]){
   line(u-1,v-1,u+2,v+2,dark,3)
   line(u-1,v-1,u+1,v+1,cream,1)
 }
 function prop(xx,yy,g,q){
  c.save();c.translate(xx,yy);c.scale(g,g)
  draw('M-11 -7H4L11 -5L11 4L7 6H-11Z',grad(0,-7,0,6,light,gold,'#bf5734','#56203c','#32132f','#c57847'),dark,1.6)
  draw('M-8 -7L-4 -7L-3 6L-7 6Z',grad(0,-6,0,6,light,bronze,dark),dark,1.3)
  draw('M-1 -3H7V2H-1Z','#402239',dark,.8)
  for(let i=0;i<3;i++)line(i*2.5,-2,i*2.5,1,cream,.75)
  line(10,0,17,0,dark,5);line(10,-.7,17,-.7,gold,1.5)
  for(let i=0;i<3;i++){
   const rot=q+tau*i/3
   c.save();c.translate(16,0);c.scale(.32,1);c.rotate(rot)
   draw('M0 1C-1 -3 -9 -7 -7 -19Q-7 -23 1 -23L5 -20L5 -13L2 -1Z',grad(-7,0,5,0,'#82d5d6','#246084','#191433'),dark,2.6)
   draw('M-7 -16V-20L-2 -22L5 -21V-16Z',gold,dark,.9)
   draw('M-4 -20L0 -22L3 -20L-4 -19Z',light)
   line(-4,-15,1,-4,'#99cfc8',1.2)
   c.restore()
  }
  dot(17,0,4.2,5.3,grad(14,-4,21,4,light,gold,bronze,'#522740'),dark,1.5)
  dot(19,0,1.9,2.5,bronze,dark,.9)
  c.restore()
 }
 prop(126,-13,.88,motor)
 // Gondola rails rock with the hull. The instrument hangs true to gravity.
 const lower=sm((.2+cos(2*a-1.62))/.92)*(1-close)
 const cable=26+74*lower,pend=.075*sin(6*a-.5)+wind*.135+.23*close
 c.save();c.translate(-23,101);c.rotate(-pitch-pend)
 for(const j of [-1,1]){
   line(j*4,0,j*2,cable,dark,2)
   line(j*4-.3,0,j*2-.3,cable,'#edaa69',.62)
 }
 c.translate(0,cable)
 const ping=sm((sin(15*a)-.41)*2)
 // Aneroid case, rolled brass caps and the iris of the sampling lamp.
 draw('M-4 -10H4V-6L11 -3V9L7 14L4 15L1 21H-1L-4 15L-8 14L-12 9V-3L-4 -6Z',grad(-11,0,12,0,light,'#e88b44',bronze,'#732f34','#271d3f','#846375'),dark,1.8)
 draw('M-11 -3H11V10H-11Z',grad(0,-3,0,10,'#38315a','#14233d','#194968'),dark,1.1)
 draw('M-12 -4L-9 -6H9L12 -4V-1H-12ZM-11 9H11V12H-11Z',grad(-12,0,12,0,light,gold,'#c26430','#623149',gold),dark,1.1)
 dot(-1,4,6.4,6.3,'#bd7138',dark,1.3)
 dot(-1,4,4.9,4.8,grad(0,0,0,8,'#14456a','#08b3cc',ping>.45?'#c9ffed':'#068990'),dark,1)
 dot(-2,2,1.8,1.3,light);line(-4,6,-2,7,'#82ffff',1)
 for(let x of [-9,8])for(let y of [1,6])dot(x,y,1,1,cream)
 glow(-1,4,22,'#71fff9',ping*.73)
 c.restore()
 c.save();c.translate(-9,72);c.rotate(-.06*sin(a*4))
 // Open bow platform. Her scarf and glove are separate joints so the hand
 // always leads the salute. The pilot is framed between the cabin and prow.
 c.save();c.translate(-56,3)
 c.save();c.translate(3,-9);c.rotate(.19*sin(a*17))
 draw('M-1 -1Q5 -5 10 -3L17 -6L15 -3L19 -2L10 0L6 -1L0 2Z','#d84434',dark,1)
 line(4,-2,9,-2,gold,1);c.restore()
 draw('M-7 6L-6 -6L-3 -10L3 -9L7 -4L8 5Z',grad(-6,-8,4,5,'#8be0cd','#3287a9','#253660','#1c1c39'),dark,1.6)
 draw('M-6 -8L-3 -11L6 -10L4 -6Z','#af3332',dark,.9)
 line(-2,-8,3,-7,'#ffa74f',1.5)
 line(-3,-5,-2,3,cream,.9)
 draw('M-7 -15L-2 -19L4 -17L5 -13L3 -10L-1 -9L-6 -10L-8 -13Z',grad(-2,-16,-1,-9,'#ae563b','#ffe292','#ee995d'),dark,1.1)
 draw('M-8 -15Q-7 -22 0 -22Q6 -22 7 -17L6 -11L3 -11L2 -15L-6 -16Z',grad(0,-22,0,-12,'#ffb84c','#bf4d31','#492336'),dark,1.4)
 draw('M-5 -20L0 -21L3 -19L-1 -20L-4 -18Z',cream)
 line(-6,-16,5,-16,dark,3)
 dot(-5,-15.3,3.5,3.1,'#81f8ff',dark,1.1)
 dot(-4.2,-15,1.5,1.9,'#11436a');dot(-6,-16.4,.9,1,light)
 dot(4,-14,2.5,3,bronze,dark,.95);dot(4,-14,1.15,1.4,gold)
 line(-5,-11,-3,-11,'#a65341',.9)
 c.save();c.translate(-3,-5);c.rotate(-.1+close*(.88+.47*sin(a*26)))
 draw('M2 -1L-2 -2L-6 -1L-8 -5L-12 -3L-9 2L-4 3L1 2Z',grad(-8,-2,-8,3,'#91e5cf','#327996','#25355b'),dark,1.4)
 draw('M-11 -3L-13 -7L-12 -9L-10 -8L-9 -6L-8 -7L-8 -4Z',cream,dark,1.15)
 line(-11,-2,-8,-3,gold,1.4)
 c.restore();c.restore()
 if(!cel(c,'boat',-79,-34,149,71)){
  draw('M-64 -9L-34 -8L-21 -20H20L30 -8L50 -8L38 11L8 19L-41 16L-55 9Z',grad(0,-17,0,18,'#fed267','#cb6126','#7a2e27','#381637'),dark,2)
  draw('M-33 -8L-22 -21H19L30 -8Z',grad(0,-21,0,-8,'#cbfedf','#3599a8','#15375d'),dark,2)
  for(let i=-16;i<=18;i+=15)line(i,-8,i-.7,-21,dark,2)
  line(-64,-8,48,-8,light,2);line(-48,8,38,8,bronze,2)
  for(let j=0;j<4;j++)dot(-37+15*j,0,3.55,3.7,'#09437c',gold,1.45)
 }
 // Pulley turns as the weather instrument pays out and reels back in.
 c.save();c.translate(-14,32)
 draw('M-15 -4H15L11 5L5 7H-8L-13 4Z',grad(0,-4,0,7,cream,'#ba6031','#44203a'),dark,1.6)
 dot(0,1,8,8,grad(0,-7,0,9,cream,bronze,'#211737'),dark,1.5)
 dot(0,1,5.8,5.9,'#292449',dark,.8)
 for(let j=0;j<5;j++){
  const w=j*tau/5+lower*18
  line(0,1,5.6*cos(w),1+5.6*sin(w),gold,1.45)
 }
 dot(0,1,2.6,2.6,bronze,dark,.8);dot(-1,0,1,1,light)
 c.restore()
 prop(63,9,.94,-motor)
 glow(63,-23,13,'#ff9d37',.33+.31*cos(a*13))
 c.restore();c.restore()
}


// Two little cloud whales take turns exhaling. The second follows the
// other's wake with a delay, pitches up and opens its flukes to brake.
function nursery(c,t,s,p){
 const {draw,dot,line,grad,glow}=p
 const phase=t*tau/18,u=phase-33*tau/18
 const dodge=sm(1-hypot(s.x-540,s.y-728)/391)
 const x=520-173*cos(u)+68*dodge
 const y=721-54*cos(2*u-.5)+22*sin(4*u)-68*dodge
 const cycle=fract((t-31.92)/8)
 function calf(k,X,Y,a,g){
  const wave=sin(5*a)
  const close=sm(1-hypot(s.x-X,s.y-Y)/306)
  const breathe=fract(cycle-.129*k)
  const lift=sm(breathe*16)*(1-sm((breathe-.15)*6))
  c.save();c.translate(X,Y);c.scale(g,g)
  c.rotate(.08+.08*sin(2*a)+.05*wave+.16*lift+.14*close)
  // Each long pectoral fin has a broken cutting edge. The folded return
  // stroke shows the cream underside before the dark side comes into view.
  function flipper(far){
   c.save();c.translate(-12,12);c.rotate(.61+.31*sin(5*a+.5)+(far?.78:0)+.25*lift)
   c.scale(far?.78:1,far?.82:1)
   const edge='M-7 -6C-4 -11 4 -10 10 -8L15 -8L16 -6L23 -6L24 -4L32 -3L35 -1L40 -1L45 2Q57 5 63 10Q57 14 50 12L45 13L43 12Q30 15 14 11L7 10L5 8Q-5 6 -7 -6Z'
   draw(edge,grad(21,-8,19,13,far?'#557a9f':'#baffdf','#328aaa','#1b4882','#152453','#2a183f'),dark,2.3)
   draw('M-5 -5L3 -8L9 -7L12 -4L14 -5L20 -4L25 -1L17 -2L25 1L14 -1L9 -4Z',far?'#80baca':'#85ffe9')
   draw('M1 2Q12 7 24 6L19 4L30 6L36 5L30 3L45 6L56 9L51 10L43 9L42 11L27 12L14 10L8 8Z',grad(15,4,16,13,'#3785a6','#a9e4e0','#f1edd0','#7b95ac'))
   draw('M2 -4L10 0L19 2L7 1M11 5L23 8L33 8L19 9M27 -2L44 3L36 2Z','#4388aa')
   draw('M3 -6L7 -7L10 -6L6 -5M20 -4L23 -4L25 -2L21 -2M32 -1L35 0L32 1M46 5L53 7L48 7Z',light)
   draw('M-3 -4Q3 3 17 4M16 5L29 7M28 9L39 10M22 -2L34 1M39 4L44 6',null,'#15224e',1)
   for(const [x,y,w] of [[4,-3,1.7],[15,1,1],[26,2,2],[33,4,.8],[38,7,1.5],[48,10,.9]])dot(x,y,w,.8,'#88f6dc')
   if(far)draw(edge,'#18204d72')
   c.restore()
  }
  flipper(true)
  // A recurved dorsal fin. The calf's fin has a pale unscarred tip.
  draw('M2 -19Q14 -25 20 -28Q30 -34 46 -31Q35 -24 42 -14L51 -9L21 -6Z',grad(20,-31,23,-12,'#78dacc','#2f7397','#233864','#1d173a'),dark,2.2)
  draw('M14 -23Q27 -33 42 -30L35 -27L39 -28Q26 -27 21 -22Z',k?light:'#87ffe7')
  draw('M24 -20Q28 -26 37 -27L32 -22L33 -20L36 -24L38 -17Z','#142759')
  draw('M14 -21L24 -25M29 -25L33 -26M37 -21L41 -15',null,'#4689ab',1)
  // Fluke roots and the tip of the peduncle share one moving anchor.
  c.save();c.translate(34,-1)
  const local=[]
  let tx=0,ty=0,rot=0
  for(let j=0;j<=24;j++){
   const h=j/24
   rot=-.085+(.35+.52*h)*sin(5*a-1.8*h-.5)-.31*close
   if(j){tx+=cos(rot)*2.76;ty+=sin(rot)*2.76}
   const radius=15.8-11.7*sm(h*1.21)
   local.push([tx,ty,-sin(rot)*radius,cos(rot)*radius])
  }
  c.save();c.translate(tx,ty);c.rotate(rot+.68*cos(5*a-2.45))
  const span=.57+.31*abs(wave)+.31*close
  c.scale(1,span)
  draw('M-5 -2C-3 -21 16 -29 32 -36L29 -29L30 -26L27 -24L26 -19L22 -17L21 -13L16 -11L15 -7Q13 -3 9 -2L7 0Q16 0 19 5L20 8L25 11L24 14L28 16Q29 23 34 28Q14 30 3 17Q-3 10 -5 -2Z',grad(5,-34,2,29,'#affddf','#2688a3','#1d4080','#142350','#1f3873','#448ca4'),dark,2)
  draw('M-3 -1Q-1 -21 29 -33L17 -25L19 -25Q4 -18 2 -9L9 -15L2 -4Z','#9ffde7')
  draw('M4 -7Q18 -19 26 -28L25 -23L23 -21L20 -19L22 -21L11 -8L8 -6Z','#4484b0')
  draw('M-2 5Q9 23 30 26Q9 19 2 1M7 4L17 12L14 7L24 16L17 13Z','#7ebebf')
  draw('M7 -5L15 -13L13 -9M21 -17L24 -23L21 -20M13 20L26 25L21 25M21 14L25 17L22 17Z','#e7ffe1')
  draw('M0 0L10 -12M1 5Q7 15 20 19M16 18L24 21M13 -17L15 -20',null,'#15224c',1)
  c.restore()
  function flesh(lo,hi,col,w){
   c.beginPath()
   for(const [x,y,n,m] of local)c.lineTo(x+n*lo,y+m*lo)
   for(let j=24;j>=0;j--){const [x,y,n,m]=local[j];c.lineTo(x+n*hi,y+m*hi)}
   c.closePath();c.fillStyle=col;c.fill()
   if(w){c.lineWidth=w;c.strokeStyle=dark;c.stroke()}
  }
  // Striated ridges down the tail follow its curvature without stretching.
  flesh(-1,1,grad(5,-17,8,14,'#367fad','#25558e','#172b56','#241d46'),1.9)
  flesh(-.93,-.72,'#70dacf');flesh(-.68,-.56,'#3377a0')
  flesh(-.45,-.18,'#2f6396');flesh(.12,.54,'#191f4c')
  flesh(.58,.79,'#768da2');flesh(.79,.95,'#c2bca8')
  for(const [i,g,r] of [[4,.3,1.2],[6,-.49,.9],[6,.13,1.5],[8,.25,1],[11,.38,.94],[12,-.14,1.26],[16,-.34,.8],[17,-.15,.73],[20,.33,.6]]){
    const [x,y,n,m]=local[i]
    dot(x+g*n,y+g*m,r*1.3,r*.73,'#80dfd8')
  }
  c.restore()
  // Moonlight breaks across the back in three planes. A humpback's jaw is
  // covered with small tubercles, the throat with longitudinal pleats.
  const back='M-83 5Q-85 2 -81 -2L-79 -7L-75 -9L-73 -13L-69 -13L-64 -17L-59 -18L-54 -21L-49 -21Q-39 -27 -29 -27L-24 -29L-20 -27Q-5 -31 11 -26Q26 -24 40 -17L41 13Q20 28 -12 29Q-42 34 -64 22Q-82 14 -83 5Z'
  const skin=grad(-10,-28,-13,23,'#7ad7d5','#357fb3','#234884','#152353','#1e183e','#59436b')
  draw(back,skin)
  draw('M-83 5Q-85 2 -81 -2L-79 -7L-75 -9L-73 -13L-69 -13L-64 -17L-59 -18L-54 -21L-49 -21Q-39 -27 -29 -27L-24 -29L-20 -27Q-5 -31 11 -26Q26 -24 40 -17M37 16Q17 29 -12 29Q-42 34 -64 22Q-82 14 -83 5',null,dark,2.5)
  // Broken light leaves a very thin, warm edge on the far shoulder.
  draw('M-77 -7L-69 -11L-64 -15L-53 -18L-48 -20L-37 -24L-26 -25L-20 -26L-3 -27L15 -24L21 -21L10 -22L13 -21L-10 -23L-17 -21L-26 -23L-41 -20L-33 -20L-52 -16L-59 -12L-64 -13L-66 -10Z',grad(-73,-6,11,-25,'#82b5c8','#ddfddd','#a8fff0','#7ed5d6'))
  draw('M-40 -23L-31 -26L-26 -25L-31 -24M-19 -26L-2 -27L5 -25L-8 -25L-11 -26L-15 -25M-58 -16L-52 -19L-47 -18L-51 -17Z',light)
  draw('M-81 0Q-74 -4 -67 -5L-64 -8L-62 -7L-49 -13L-40 -14L-48 -9L-57 -5L-50 -6L-55 -2L-69 1L-62 0L-67 3L-78 4Z','#203c72')
  draw('M-48 -6L-33 -12L-24 -11L-31 -9L-21 -10L-41 -5L-38 -8Z','#34759e')
  draw('M-76 3L-69 0L-63 1L-52 -2L-56 1Q-47 -3 -43 -2L-46 0L-32 -5L-28 -4L-5 -9L-9 -4L20 -6L15 -1L37 -3L28 8L40 13L17 19L-21 10L-49 11Z','#101c42')
  draw('M-25 -11L-17 -16L-19 -14Q2 -21 19 -17L9 -16L25 -15Q14 -13 9 -11L15 -11L-3 -5L-6 -7L-20 -5L-11 -10Z','#419cae')
  draw('M-18 -12Q-10 -17 2 -16L-3 -14L8 -14L3 -10L-8 -8L-6 -10L-13 -9Z',k?'#ffda89':'#a9efdf')
  draw('M-12 -13L-3 -15L0 -13L-10 -11M11 -19L22 -19L18 -18M24 -17L31 -15L29 -14Z',light)
  draw('M5 1L23 -6L20 -2L32 -2L25 3L23 2L16 5L13 4Z','#265988')
  draw('M-76 6Q-64 9 -54 7L-41 4L-31 4L-21 7L-6 5L13 9L22 14L39 13L32 20L4 26L-32 29L-58 23Z','#371b42')
  // Warm lower lip and crescent of ivory on the baleen.
  const throat='M-82 5Q-71 8 -51 6L-37 4Q-32 6 -26 6L-20 8Q-13 7 -10 10Q8 16 18 14L25 17L38 15Q20 27 -13 29Q-48 33 -66 20Q-78 14 -82 5Z'
  draw(throat,grad(-20,7,-21,31,'#d18e6d','#ffecb9','#eedab0','#bea995','#667ba0'),dark,1.5)
  c.save();c.clip(path(throat))
  draw('M-83 5Q-62 12 -34 6L-20 9L-5 11L-4 14L-28 11L-57 13L-76 11Z','#fff7d2')
  draw('M-14 7Q-5 24 36 14L11 27L-5 31L-25 32L-21 27L-12 25L-24 21L-12 22L-20 18Z','#6d779a')
  draw('M-33 31L-9 25L-14 30L-3 26L21 18L13 27Z','#425881')
  draw('M-80 8C-59 19 -45 7 -20 11M-80 9Q-67 17 -32 14L-20 14M-77 12Q-62 20 -21 17L-13 18M-76 13Q-58 23 -32 21L-18 21M-70 16Q-51 27 -22 24M-64 18Q-44 31 -27 27M-18 16L-5 19M-15 25L-5 24',null,'#724a60',1.05)
  draw('M-63 14L-50 14M-44 13L-30 12M-53 16L-39 16M-46 20L-36 19M-59 19L-51 21',null,'#fff8ce',1.1)
  c.restore()
  // The brow and cheek taper into a long smile, the eye closes under a lid.
  draw('M-80 4Q-61 8 -38 2L-42 5Q-60 10 -80 4M-30 3Q-22 5 -13 -1L-19 5L-29 6Z','#79bdbe')
  draw('M-73 0Q-55 5 -43 -1M-42 2L-36 -2L-27 -3L-22 -1L-17 -3M-28 6L-21 5',null,'#4f88aa',1.1)
  draw('M-41 2Q-29 -6 -19 0L-25 3L-27 7L-35 6Z','#15132f')
  for(const [x,y,r] of [[-78,0,2],[-73,-6,2],[-67,-9,1.6],[-61,-13,2],[-55,-14,1.4],[-68,-3,1.7],[-63,-6,1.4],[-57,-9,1.7],[-48,-10,1.3]]){
    dot(x,y,r,r*.86,'#1c315f');dot(x-.48,y-.83,r*.76,r*.42,'#96e3db')
  }
  for(const [x,y,w] of [[-43,-14,1.2],[-39,-15,1.7],[-35,-16,.7],[-30,-13,1.3],[-26,-18,2.4],[-21,-17,1.3],[-16,-15,.85],[-10,-5,1.8],[-5,-4,1.1],[-4,-1,1.5],[0,-3,2],[3,0,1.3],[5,-6,1.1],[8,-3,1.5],[10,-7,2.2],[12,-2,.9],[16,-10,.75],[17,-7,1.2],[20,-13,2.1],[23,-9,1],[24,-14,.7],[27,-5,1.5],[29,-9,2],[32,-7,.9],[34,-13,1],[39,-8,.8]]){
    dot(x,y,w,w*.61,k?'#ffc578':'#76d1d1')
  }
  if(!k)draw('M-48 -17L-43 -6L-47 -12M-44 -17L-41 -11L-43 -13M14 -15L20 -4L15 -9M17 -14L22 -8L19 -10Z','#a7c4cb')
  const blink=.09+.91*sm((1-cos(a*6+.21))/.048)
  c.save();c.translate(-31,1);c.scale(1,blink)
  dot(0,0,4.7,4.2,grad(-2,-4,1,4,'#f19448','#fff2af','#bc674f'),dark,1.4)
  dot(-.7,.1,3.1,3.4,'#141431')
  dot(-1.9,-1.3,1.16,1.27,light);dot(.6,1.5,.74,.7,'#80fbff')
  c.restore()
  flipper(false)
  // A short spout rises as a twin jet, then fans apart. The calf leans into
  // its mother's wake so that the second jet leaves on a different bearing.
  const pulse=sm(breathe*26)*(1-sm((breathe-.178)*9))
  draw('M-35 -25Q-31 -30 -25 -28L-20 -24L-26 -25L-29 -24Z','#193052','#94ddd8',1.2)
  line(-30,-26,-26,-26,dark,1.53)
  if(breathe<.32){
   c.save()
   if(pulse>.01){
     c.save();c.translate(-28,-26)
     c.rotate((k?-.13:.08)+.032*cos(18*a))
     c.scale(.48+.47*pulse,.12+.88*sm(breathe*10))
     c.globalAlpha=pulse*.89
     const fan=grad(-5,-67,-7,3,'#afedff00','#7bd9f392','#d2f7ffad','#d8ffffce')
     draw('M-2 1Q-1 -30 -7 -46L-6 -39Q-13 -58 -28 -58L-22 -62L-30 -63Q-13 -68 -4 -46Q-13 -69 -19 -68Q-6 -71 0 -52L2 -47Q3 -62 15 -71L11 -64Q22 -70 27 -65Q13 -65 10 -53L14 -57Q6 -46 6 -31L4 -37L3 1Z',fan)
     draw('M-2 -1Q0 -39 -12 -59L-6 -49L-7 -53L-3 -45L0 -24L2 -42L5 -52L4 -44L8 -51L4 -32L2 -1Z','#c9fcffbc')
     draw('M-1 -7L-1 -26L-5 -40M2 -5L3 -27M-14 -59L-19 -61M7 -51L11 -58',null,light,1.28)
     c.restore()
   }
   for(let j=0;j<38;j++){
    const q=(breathe-hash(j+130)*.092)*4.53
    if(q<=0||q>=1)continue
    const xx=-28+(j%2?1:-1)*(5+hash(98+j)*53)*q*q+9*q
    const yy=-25-222*q*(1.22-q)*(.65+hash(401+j)*.55)
    const r=.63+q*(j%3?1:2.15)*hash(j+228)
    c.globalAlpha=sin(q*PI)**.73
    line(xx,yy,xx+(j%2?1:-1)*r*q,yy+(.56-q)*r*3.4,j%3?'#b6e4fe':'#60c7ef',r*1.7)
    dot(xx-.22,yy-.33,r*.64,r*.9,light)
   }
   c.restore();glow(-28,-41,30,'#beffff',.42*pulse)
  }
  c.restore()
 }
 const trail=.97+.07*cos(4*u)
 calf(1,x+181*trail+31*dodge,y+73+21*sin(3*u)-55*dodge,u-.65,.66)
 calf(0,x,y,u,1.07)
}


// High Blue. The survey gyroscope rolls its three brass cages around a
// glass star globe. The vanes feather shut in the pilot's downwash.
function gyroscope(c,t,s,p){
 const {draw,dot,grad,line,glow}=p
 const u=t*tau/24,a=u*2+.75
 const near=sm(1-hypot(s.x-337,s.y-587)/393)
 const x=323+58*cos(a)-51*near,y=589+125*sin(a+.82)+18*cos(a*3)+61*near
 const brass='#f19539',shade='#6e3044',blue='#84f4ff'
 const phase=fract((t-50.7)/7)
 const send=sm(phase*14)*(1-sm((phase-.08)*15))
 const reply=sm((phase-.18)*15)*(1-sm((phase-.24)*14))
 glow(985,428,61,'#ffbb5d',.64*reply)
 if(reply>.2)dot(985,427,2,3,light)
 c.save();c.translate(x,y)
 c.rotate(.08*cos(a*2)-.12*near)
 // Gilded bobs run between the rods supporting the escapement. The tiny
 // brass vane inside indexes a notch every time the lower jewel pulses.
 const pale='#ffe998',rib='#462038',umber='#9a4430'
 function metal(x,y,X,Y){return grad(x,y,X,Y,'#fb9e40','#fff5b3','#efab4e','#a04a2a','#56213c','#321339','#a85c45')}
 function stud(x,y,k=1){
  dot(x,y,1.72*k,1.84*k,'#995139',dark,1.05)
  dot(x-.29*k,y-.62*k,.96*k,.87*k,pale)
 }
 for(let side of [-1,1]){
  line(15*side,35,9*side,80,dark,4.9)
  line(15*side,35,9*side,80,'#ae542d',2.8)
  line(15*side-1,35,9*side-1,80,pale,.83)
  for(let j=0;j<2;j++){
    let x=(12-j*1.5)*side,y=52+j*11
    dot(x,y,3.5,1.8,brass,dark,1.1);line(x-2,y-.6,x+1,y-.7,pale,.8)
  }
 }
 draw('M-11 30Q-11 44 -7 47L-9 51L-4 55L-5 66L-9 72H9L5 66L4 55L9 51L7 47Q11 46 11 30Z',metal(-10,38,10,37),dark,1.8)
 for(let [w,y] of [[12,43],[9,49],[6,55],[6,63],[8,66]]){
  line(-w,y,w,y,dark,3.5);line(-w+1,y-1,w-1,y-1,brass,1.2)
  line(-w+1,y-1,-1,y-1,light,1)
 }
 draw('M-12 71L-16 74L-14 82L-10 84L-9 88L-3 92L-2 97L0 99L3 96L3 92L9 89L10 85L14 81L16 74L12 71Z',metal(-11,85,13,85),dark,1.9)
 draw('M-15 74Q0 71 15 74L14 77Q0 74 -14 77ZM-10 84L9 84L8 87L-9 87Z',metal(-12,77,11,79),dark,1.1)
 draw('M-11 77Q1 75 12 77L10 83H-10Z','#172245',dark,1.1)
 for(let j=0;j<7;j++){
   const q=a*5+j*tau/7
   if(sin(q)>0)line(10*cos(q),78,10*cos(q)-1,82,cos(q)<0?light:'#5fdae5',1.5)
 }
 stud(-11,75,.64);stud(11,75,.61)
 dot(0,91,4,4.6,'#3387a8',dark,1.45)
 dot(-1,89.6,1.7,1.6,light)
 glow(0,92,14,blue,.52+.21*cos(7*a))
 // Each vane consists of seven individually hinged glass feathers.
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  c.translate(47,-6)
  const fold=.36+.31*sin(3*a+.27*side)+near*.97
  c.rotate(-.44+.43*fold)
  for(let j=6;j>=0;j--){
    c.save();c.translate(8+j*.61,1+j*.92)
    c.rotate(-.55+j*(.226-.068*fold)+.63*fold+.065*sin(5*a-.5*j+.26*side))
    c.scale(1-.051*j,1)
    // Broad primaries are rolled metal with a curved brass spar. Their
    // backs go to violet in shadow as they fold against the hub.
    const blade=j<2?'M-3 -6L19 -10L43 -12L70 -11L86 -9L96 -5L89 -3L85 0L62 5L51 4L44 8L26 9L-2 4Z':
       'M-3 -7Q19 -11 39 -10L62 -8L78 -9L91 -7L84 0L69 4L63 4L60 6Q41 11 26 9L19 7L10 8Z'
    draw(blade,grad(47,-11,48,8,'#ffe88d','#a0eaff','#498ab9','#2a4d94','#1d2458','#391c40'),dark,2)
    c.save();c.clip(path(blade))
    draw('M11 -7L55 -11L78 -9L45 -6L59 -6L20 -2L29 -5L12 -4Z',j%2?'#a5ede6':'#b7f1ff')
    draw('M19 3L27 2L35 -3L28 3L43 1L58 -5L55 -1L83 -5L67 3L75 3L52 9L10 13Z','#203869')
    draw('M24 -2L41 -4L34 -1L36 -3L27 0L44 -2L37 1L22 2ZM48 -4L62 -5L55 -3L45 -2Z','#4faec8')
    draw('M23 3Q58 3 82 -5M13 8L39 7L60 5M32 -10L73 -9',null,'#141635',1.6)
    draw('M25 4Q61 4 82 -4M29 -8L48 -9M47 -7L59 -7M63 -7L69 -7',null,j===0?light:'#7bd6e4',1)
    draw('M15 -11L23 -11L31 -4L25 6L24 10H8Z',metal(17,-10,21,11),dark,1.7)
    for(let x of [35,54,67]){
      const dx=j%2?-1:1
      c.save();c.translate(x,0);c.scale(dx,1)
      draw('M-6 -13L-3 -13L3 -2L1 5L2 8L-1 8L-2 6L0 -2Z',metal(-1,-9,2,7),dark,1)
      line(-3,-9,1,-3,light,.8);stud(1,0,.67)
      c.restore()
    }
    draw('M70 -12L94 -11L99 -4L77 6L68 6L76 -3Z',metal(85,-10,83,2),dark,1.35)
    draw('M76 -6L91 -6L77 -4L82 -5L76 -3Z','#fff4a8')
    draw('M76 -2L90 -5L80 -1L79 -1L72 4Z','#773742')
    stud(76,-5,.7)
    if(j>1)draw(blade,grad(10,-9,10,8,'#1a285ba9','#1d194715','#0a174540'))
    if(side===1&&j<3)glow(21+42*fract(a*1.5-.05*j),-4,15,blue,.19+.39*send)
    c.restore()
    c.restore()
  }
  // Scalloped cheeks cover the universal joint. Behind each one, three
  // graduated secondary plates turn on a little blued-steel barrel.
  draw('M-18 -12L-7 -17L4 -14L18 -18L30 -17L42 -9L34 -5L41 -3L29 3L36 6L24 11L28 13L12 19L2 17L-8 21L-18 13Z',metal(14,-16,14,19),dark,2.3)
  draw('M-14 -10L-5 -14L5 -12L19 -15L27 -14L34 -10L24 -12L13 -10L-7 -9ZM-7 16L1 10L4 13L-3 15Z',light)
  draw('M23 -9L37 -10L27 -6L24 -5M25 -3L37 -3L29 1L25 0M26 3H31L26 5L23 6M24 8L17 13L24 12L12 16Z',rib)
  draw('M-16 -9Q-7 -12 5 -6L3 -2L-15 4ZM-16 10L1 5L6 10L-14 15Z',metal(-6,-9,-5,9),dark,1.25)
  stud(-1,-11,.86);stud(-6,11,.95);stud(28,-8,.82)
  dot(12,1,13.6,13.8,metal(7,-12,17,15),dark,1.81)
  dot(12,1,10.8,10.9,'#42223e',dark,1.3)
  for(let j=0;j<8;j++){
    const q=4*a+j*tau/8
    line(12+8*cos(q),1+8*sin(q),12+10*cos(q),1+10*sin(q),j%2?gold:light,1.6)
  }
  dot(12,1,7.8,7.9,metal(7,-7,17,9),dark,1.32)
  dot(12,1,5.3,5.6,grad(10,-4,13,5,'#66e8ef','#2160a9','#181436','#60c3db'),dark,1.3)
  dot(10,-1,1.7,1.7,light);line(13,4,15,2,blue,1)
  if(side===1){
    glow(12,1,32,blue,send*.9)
    if(send>.3)dot(12,1,3.7,4,light)
  }
  c.restore()
 }
 function orbit(i,face){
  const r=51+i*9,h=12+i+5*sin(2*a+1.71*i)
  const start=face?0:PI
  c.save();c.rotate((i===0?.52:i===1?-.61:1.50)+.45*sin(a+.9*i)+.15*cos(2*a-i))
  // Front and rear halves are laid either side of the opaque center.
  for(const [width,col] of [[6,dark],[3.8,face?'#ce6937':'#99464b'],[1.55,face?gold:'#da8050']]){
    c.beginPath();c.ellipse(0,0,r,h,0,start,start+PI)
    c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  for(let j=0;j<18;j++){
    const q=j*PI/18+start
    line((r-1)*cos(q),(h-1)*sin(q),(r+1)*cos(q),(h+1)*sin(q),j%3?shade:light,1.14)
  }
  const q=(i+2)*a+i*4.4
  if((sin(q)>0)===face){
    c.save();c.translate(r*cos(q),h*sin(q))
    const color=i===0?'#fffdb8':i===1?'#fa8948':blue
    dot(0,0,6.3,6.3,grad(-5,-4,4,7,light,color,shade,dark),dark,1.5)
    dot(-2,-1.8,1.9,1.9,light);glow(-2,-2,11,color,.36)
    c.restore()
  }
  c.restore()
 }
 for(let i=2;i>=0;i--)orbit(i,false)
 dot(0,0,40,40,metal(-20,-34,19,35),dark,2.25)
 dot(0,0,37,37,'#672c36',dark,1.6)
 for(let i=0;i<24;i++){
   const w=i*tau/24+.41*sin(a*.73)
   if(i%3===0)stud(36.6*cos(w),36.6*sin(w),.87)
   else line(35*cos(w),35*sin(w),37*cos(w),37*sin(w),sin(w)<0?pale:brass,1)
 }
 dot(0,0,34.5,34.5,grad(-20,-28,6,32,'#55cdd9','#186194','#142858','#1a153b','#1e4572','#2da9cc'),dark,1.7)
 c.save();c.beginPath();c.arc(0,0,33,0,tau);c.clip();c.rotate(-.31)
 // Blown glass and the flowing coastlines of a tiny painted star atlas.
 c.save();c.translate(8*sin(1.26*a),0)
 draw('M-38 -23L-24 -22L-20 -18L-18 -21L-14 -20L-11 -16L-6 -16L-4 -12L-8 -6L-14 -5L-14 1L-9 -2L-7 3L-14 8L-6 9L-4 15L-8 19L-11 25L-15 24L-14 20L-17 18L-18 11L-21 6L-25 3L-27 -3L-34 -3Z',grad(-19,-22,-14,25,'#a7e7c5','#4f9da5','#315a94','#2a336e'),'#163565',1.4)
 draw('M4 -29L20 -25L22 -20L33 -17L31 -11L26 -12L23 -7L29 -2L30 5L23 2L25 11L14 13L17 6L15 4L10 5L11 -2L7 -6L4 -12L8 -14L3 -19L7 -21L1 -24ZM12 20L16 17L18 20L15 25Z','#377baa','#232050',1.05)
 draw('M-26 -16L-19 -13L-16 -8L-21 -9M-18 -18L-14 -17L-10 -13L-13 -12M7 -11L14 -17L21 -15L17 -12L13 -12L14 -9Z','#a5dcb8')
 c.restore()
 for(let i=0;i<6;i++){
   const q=1.26*a+i*tau/6
   if(sin(q)<0)continue
   c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(46*cos(q),-19,46*cos(q),19,0,34)
   c.lineWidth=1.15;c.strokeStyle='#81f1feaf';c.stroke()
 }
 for(let y=-24;y<=24;y+=12)line(-35,y,35,y,'#7cddff81',1)
 const cx=16*sin(a*1.26),cy=6*cos(2*a)
 c.translate(cx,cy);glow(0,0,22,blue,.84)
 draw('M-15 1L-4 -3L0 -18L4 -4L15 0L4 3L0 14L-3 4Z',light,'#5df9ff',1.65)
 c.restore()
 draw('M-27 -5Q-24 -23 -8 -28L-13 -23L-9 -24L-17 -17L-20 -17L-20 -12Z','#e9ffffc7')
 draw('M-26 -6L-23 -10L-24 -4M-16 -22L-10 -26L-12 -23M13 25L20 17L24 16L21 21Z','#c4f8ec')
 draw('M-17 25Q4 37 24 17M-24 -20Q-16 -31 -5 -31',null,'#66cff5',1.3)
 for(let i=0;i<3;i++)orbit(i,true)
 // Jewel-studded crown and the high frequency receiver.
 draw('M-10 -41L-6 -47L-7 -50L-4 -54L-4 -61H4V-54L7 -50L6 -47L10 -41Z',metal(-8,-52,8,-52),dark,1.6)
 line(-8,-45,8,-45,dark,3);line(-7,-46,6,-46,brass,1)
 dot(0,-52,6.8,6.8,metal(-3,-56,4,-45),dark,1.6)
 dot(0,-52,3.4,3.6,'#12628e',dark,1.2);dot(-1,-53,1.6,1.6,blue)
 line(0,-59,0,-77,dark,4);line(-.5,-60,-.5,-77,gold,1.55)
 line(-3,-66,3,-66,dark,3);line(-3,-67,2,-67,gold,1.2)
 glow(0,-77,18,blue,.44+.37*sin(10*a))
 dot(0,-77,4.3,4.5,grad(0,-81,0,-73,light,blue,'#15619d'),dark,1.4)
 dot(-1,-78,1.4,1.4,light)
 c.restore()
}
