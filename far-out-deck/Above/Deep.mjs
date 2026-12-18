// Drawn in the same 1,254 unit space as the four illustrated sky strips.
const {cos,sin,PI,min,max,abs,hypot,floor}=Math,T=2*PI
const clamp=x=>min(1,max(0,x)),step=x=>(x=clamp(x),x*x*(3-2*x))
const frac=x=>x-floor(x),sq=x=>x*x
const ink='#090e29', copper='#b85f39', ivory='#fff5c7', brass='#ffbd52', teal='#6bffdc'
function art(c){
  const path=(xy)=>{
    c.beginPath();c.moveTo(xy[0],xy[1])
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
  }
  function line(col,w,...xy){path(xy);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function fill(col,border,w){
    if(col){c.fillStyle=col;c.fill()}
    if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
  }
  function poly(col,stroke,...xy){path(xy);c.closePath();fill(col,stroke,1.7)}
  function oval(col,x,y,rx,ry,border,w=1.5,rot=0){
    c.beginPath();c.ellipse(x,y,rx,ry,rot,0,T);fill(col,border,w)
  }
  function gradient(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y);colors.forEach((h,i)=>g.addColorStop(i/(colors.length-1),h))
    return g
  }
  function light(col,x,y,w,h,k){
    if(k<.004)return
    c.save();c.globalAlpha*=min(1,k);c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,col);g.addColorStop(.25,col+'93');g.addColorStop(.61,col+'2f');g.addColorStop(1,col+'00')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function glint(col,x,y,k,scale=1){
    if(k<.015)return
    let a=min(1,k)
    light(col,x,y,(9+22*a)*scale,(9+22*a)*scale,.8*a)
    c.save();c.globalAlpha*=a;c.fillStyle=col
    const r=(1+6*a)*scale;c.fillRect(x-1,y-r,2,2*r);c.fillRect(x-r*.71,y-.83,1.42*r,1.66)
    c.fillStyle='#ffffff';c.fillRect(x-1.5,y-1.5,3,3);c.restore()
  }
  function pulse(list,t,span,color,scale=1){
    list.forEach(([x,y],i)=>{
      let u=frac((t-i*.28)/span)
      glint(color,x,y,sq(max(0,1-abs(u-.5)*span*1.4)),scale)
    })
  }
  return {c,path,poly,oval,line,gradient,light,glint,pulse}
}

// A travelling front moves along the painted folds, with slower light on
// the far side of each fold. Waypoints trace the bright shelf in each sky.
const rifts={
  10:[[[896,414],[953,376],[999,364],[1027,324],[1022,285],[1048,249],[1111,203],[1160,167],[1184,153],[1256,80]],
      [[725,977],[800,959],[864,941],[922,912],[987,841],[1036,811],[1092,797],[1143,746],[1180,690],[1218,663],[1255,624]]],
  11:[[[68,855],[138,805],[203,767],[278,723],[345,701],[405,644],[475,621],[524,587],[615,560],[716,513],[806,466],[886,393],[949,347],[1014,263],[1050,251]]],
  12:[[[1096,386],[1106,313],[1089,293],[1156,248],[1206,201],[1239,160],[1235,91],[1256,45]],
      [[1121,854],[1150,800],[1114,723],[1107,660],[1141,633],[1219,576],[1259,500]],
      [[1022,1057],[1062,1023],[1122,999],[1179,927],[1255,885]]],
  13:[[[508,351],[573,309],[622,294],[703,272],[757,267],[859,200],[918,191],[970,207],[1048,157],[1114,133],[1165,68],[1255,7]],
      [[132,1081],[194,1058],[266,1023],[294,987],[359,924],[397,903],[454,890]]]
}
function aurora(a,n,t){
 const {c,line,light}=a
 c.save();c.globalCompositeOperation='lighter'
 for(const [j,r] of rifts[n].entries()){
   let p=t*(.74+j*.14)+j*1.72+n
   let x0=r[0][0],y0=r[0][1]
   for(let i=1;i<r.length;i++){
     let [x1,y1]=r[i]
     let glow=sq(.5+.5*sin(i*.68-p)),h=7+14*glow+4*sin(i*1.2+p)
     const x2=(x0+x1)*.5+4*sin(i+p),y2=(y0+y1)*.5+5*cos(i+p)
     c.globalAlpha=.035+glow*.135
     line('#0edb92',2.1,x0,y0,x2,y2,x1,y1)
     c.globalAlpha=.15+glow*.27
     light('#16cb80',x2,y2,78,55,.39*glow)
     c.beginPath()
     for(let k=0;k<13;k++){
       const q=k/13,f=i+q,flutter=.8+.37*cos(f*5-p)
       const x=x0+(x1-x0)*q,y=y0+(y1-y0)*q+4*sin(i+p+q*2)
       const drop=h*flutter*(.7+.3*sin(14*f-p))
       c.moveTo(x,y);c.lineTo(x+drop*.28,y-drop*.55);c.lineTo(x+drop*.64,y-drop)
     }
     c.globalAlpha=.012+.036*glow
     c.strokeStyle='#25f3ae';c.lineWidth=2.8;c.stroke()
     x0=x1;y0=y1
   }
 }
 c.restore()
}

function seedBank(a,t,s){
 const {c,oval,poly,light,line,path,gradient,glint}=a
 const near=step(1-hypot(s.x-230,s.y-456)/320)
 const p=frac(t/8)*8,open=step((p-.9)/1.6)*step((7.4-p)/1.5)
 // The pump pushes a gear past the panes. Each pane masks the gear separately.
 const lamp=.5+.16*sin(t*1.1)+.28*open+.07*cos(1.97*t)
 light('#ffae33',98,465,95,112,lamp*.51)
 c.save()
 c.beginPath()
 for(const pane of [[64,435,68,411,81,390,91,386,100,416,85,440],
  [96,384,114,381,131,392,121,420,104,412],[87,444,103,418,120,425,129,444,118,469,102,467],
  [63,442,85,446,94,464,73,480,66,467],[89,504,101,473,117,475,119,506,108,511],
  [133,445,149,451,142,480,124,467]]){
  c.moveTo(pane[0],pane[1])
  for(let i=2;i<pane.length;i+=2)c.lineTo(pane[i],pane[i+1])
  c.closePath()
 }
 c.clip()
   c.translate(101,440);c.rotate(t*.28+open*.6)
   c.globalAlpha*=.44
   oval(null,0,0,38,38,'#301326',7)
   for(let i=0;i<4;i++){
     line('#371828',5,0,-37,0,37);c.rotate(PI/4)
   }
   for(let i=0;i<16;i++){c.fillStyle='#341422';c.fillRect(-4,-45,8,7);c.rotate(T/16)}
   oval('#48202a',0,0,14,14,'#ab6432')
 c.restore()
 // Twin pins swing the watering head out from under the old pressure tank.
 let X=199,Y=376,angle=-.84+.87*open,elbowX=X+47*cos(angle),elbowY=Y+47*sin(angle)
 let endX=elbowX+44*cos(1.18+.84*open),endY=elbowY+44*sin(1.18+.84*open)
 function arm(x,y,X,Y){
   c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
   const length=hypot(X-x,Y-y),steel=gradient(0,-7,0,7,'#874336','#ffc265','#873134','#371a35')
   poly(steel,ink,0,-7,13,-5,19,-6,length-5,-3,length,3,19,6,12,5,0,7)
   poly('#321d37',null,7,-1,16,-3,length-7,-1,length-7,2,16,3,7,1)
   line('#ffe29e',1.1,6,-5,20,-5,length-8,-3)
   line('#ce934c',1.3,10,1,length-7,.3)
   for(const h of [11,16,length-10]){
     line(ink,3,h,-5,h,5);line('#de8332',1.48,h,-4,h,4)
     line('#fff394',1.25,h,-4,h,-2)
   }
   line(ink,3.6,7,7,16,9,25,9,length-5,5)
   line('#9e756b',1.2,9,7,16,9,25,9,length-5,5)
   c.restore()
 }
 function pin(x,y){
   c.save();c.translate(x,y);c.rotate(angle)
   const rim=gradient(-5,-7,3,9,'#ffb754','#9c4736','#9c6954','#422037')
   poly(rim,ink,-7,-8,3,-10,10,-4,9,5,3,9,-5,8,-9,4,-10,-4)
   oval('#431330',0,0,6,6,'#f7bc6c',1.15)
   oval(brass,-.5,-1,3.9,3.8,ink,1.1)
   line('#742637',1.18,-2,0,2,-2)
   line('#fff196',1,-2,1,2,-1)
   line('#ffdf79',1.1,-7,-7,1,-9,6,-7)
   c.restore()
 }
 c.beginPath();c.moveTo(179,402);c.bezierCurveTo(214,452+50*open,237,355+50*open,endX,endY)
 c.lineWidth=5.7;c.strokeStyle='#0e1129';c.stroke();c.lineWidth=1.3;c.strokeStyle='#957585';c.stroke()
 poly(gradient(170,350,201,376,'#e6963c','#823b35','#34132b'),ink,156,343,183,341,197,358,207,373,190,395,176,378)
 line('#ffae57',1.5,159,343,182,342,197,361)
 oval('#e3a353',178,351,3,3,ink,1)
 line('#e7a454',1.2,190,390,196,386)
 arm(X,Y,elbowX,elbowY);arm(elbowX,elbowY,endX,endY);pin(X,Y);pin(elbowX,elbowY)
 poly(gradient(endX-9,0,endX+10,0,'#943933',ivory,brass,'#691e32'),ink,
     endX-6,endY-3,endX+6,endY-3,endX+6,endY+7,endX+12,endY+15,endX-12,endY+15,endX-6,endY+7)
 c.save();c.translate(endX,endY)
 oval(gradient(-12,0,11,0,'#77303a',ivory,'#e78141','#64233b'),0,12,13,4.1,ink,1.2)
 oval('#2b1e38',0,15,12,3,ink)
 for(let i=-2;i<=2;i++)oval('#d88648',i*4,15,1.1,.85)
 for(let y of [-3,8]){line('#291a30',2,-6,y,6,y);line(brass,1,-5,y-1,3,y-1)}
 c.restore()
 oval(open>.8||near>.5?teal:'#994454',endX,endY+4,2.8,2.8,ink,1)
 glint(teal,endX,endY+4,.25*open+.48*near)
 // Drops accelerate between the nozzle and the leaf. The last ones fall after shutoff.
 for(let i=0;i<7;i++){
   let u=frac(t*1.74+i*.378)
   if(p<2.5+u*.58||p>5.3+u*.58)continue
   const landingX=210+i*4,landingY=518+(landingX-210)*.21
   let f=clamp(u/.77),x=endX+i*2-6+(landingX-endX+6-i*2)*f,y=endY+16+(landingY-endY-16)*f*f
   if(u<.77){
     line('#519edc',2.6,x,y,x+(landingX-227)*.042,y+1+f*4)
     line('#e6fff4',1.1,x-.8,y,x-.8,y+1+f*3)
   }else{
     let g=(u-.77)/.23
     glint('#97edff',x,y,(1-g)*.58,.61)
     for(let d of [-1,1])oval('#c4ffff',x+d*8*g,y-5*sin(g*PI),.8,1.2)
   }
 }
 // Condensation runs out to the tip of the large lower leaf.
 let q=clamp((p-4)/2.2)
 if(q>0&&q<1){
  let f=clamp(q*1.36),r=clamp((q-.735)/.265)
  let x=165+90*f-42*f*f,y=538+34*f+43*f*f+138*r*r
  oval('#4bc3d3',x,y,1.6+f,2+f*1.8,'#174764',.9)
  glint(ivory,x-1,y-1,.57,.7)
 }
}



export function details(c,img,n,t,s={}){
 const a=art(c), ship={x:s.x??627,y:s.y??620,power:s.power??0}
 c.save();c.lineCap='round';c.lineJoin='round'
 try{
   aurora(a,n,t)
   if(n===10){seedBank(a,t,ship);conservatory(a,t,ship)}
   if(n===11){bellGarden(a,t,ship);brood(a,t,ship)}
   if(n===12){afterglow(a,t,ship);hatchling(a,t,ship)}
   if(n===13){keeper(a,t,ship);whaleAnswer(a,t,ship)}
 }finally{c.restore()}
}

function bellGarden(a,t,s){
 const {c,poly,oval,light,glint,line,gradient}=a
 const u=t*T/12
 // One pollinator retraces a figure-eight in front of its own blossom.
 const sip=step((cos(u-.3)-.29)/.55)
 const alert=step(1-hypot(s.x-1050,s.y-733)/320)
 const rove=1-sip*(1-alert)
 const x=1083-rove*(112+63*cos(u*2.0+.1))-63*alert+5*cos(5*u+.1)
 const y=713+rove*(112*sin(u*2)+11*sin(u*4))+(8-6*sip)*cos(10*u)
 const reach=step((98-hypot(x-1132,y-680))/36)
 const wake=step(1-hypot(s.x-1132,s.y-658)/448)
 const nectar=.32+.21*cos(u*4)+.23*wake+.43*reach
 // A blush runs down the stem, then to the pendant stamens.
 for(const [i,[X,Y]] of [[1145,314],[1132,421],[1149,431],[1129,496],[1144,519],[1128,539],[1133,581],[1133,609]].entries()){
   const k=sq(clamp(cos(u*3-i*.44+.22)))
   light('#56ffc2',X,Y,19,19,.48*k+.14*wake)
   glint('#afffe4',X,Y-1,k*.56,.72)
 }
 light('#ff8964',1132,653,89,88,nectar*.98)
 light('#ffe896',1132,662,38,42,nectar*.94)
 for(let i=-1;i<=1;i++){
   let dx=sin(u*5-i*.4)*(1.4+3.1*reach)
   const Y=i===0?691:683
   line('#ffc85e',1.65,1133+i*7,666,1133+i*9+dx,Y)
   oval(ivory,1133+i*9+dx,Y,1.6,3.1)
 }
 if(reach>.05){
   const f=frac(t*.9)
   glint('#fff9bc',1132-32*f,687+15*f*f,.94*reach*sin(PI*f),.73)
 }
 const flap=u*65+1.25*alert,drift=-.21+.12*sin(2*u)-.14*reach
 c.save();c.translate(x,y);c.rotate(drift)
 const P=pen(c)
 function wing(k){
   const down=sin(flap+k*.65),f=.82+.21*cos(flap+k)
   c.save();c.translate(-5,-4);c.rotate(-.19+down*.8+k*.32)
   c.scale(f*(k===0?1:.88),.67+.36*cos(flap+k*.65)+.07*k)
   c.globalAlpha*=.97-.25*k
   // Deeply scalloped hindwing with a long swallowtail.
   P(gradient(-20,0,-35,-31,'#241837','#305582','#0d99a6'),ink,1.7,
     0,1,[-21,1,-23,-6,-37,-1],[-44,6,-51,4,-58,9],[-55,3,-46,1,-46,-5],
     [-51,-3,-48,-13],[-54,-14,-48,-21],[-53,-26,-43,-31],[-7,-16,0,1])
   P('#67e9c4',null,0,-10,-5,[-30,-3,-42,-12,-40,-17],[-23,-13,-10,-5])
   P(null,'#a4fcec',1,-55,7,[-41,-1,-44,-11,-13,-5])
   for(let j=0;j<4;j++)oval('#ffb96d',-30-j*4,-3-j*2,1.2,.92)
   P(gradient(-38,-39,-8,-5,'#bfffea','#169aba','#1f4272','#552644'),ink,1.8,1,0,
     [-5,-10,-19,-42,-39,-48],[-46,-50,-57,-42,-54,-36],[-55,-26,-41,-15,-33,-14],[-11,-6,1,0])
   P('#21325c',null,0,-6,-7,[-17,-22,-29,-40,-45,-42],[-53,-42,-50,-33,-54,-32],[-56,-47,-42,-49,-40,-47],[-23,-42,-9,-15,-6,-7])
   P('#90f5e3',null,0,-8,-7,[-24,-17,-43,-20,-46,-30],[-27,-29,-20,-15,-8,-7])
   P('#84f7f5',null,0,-14,-16,[-32,-29,-39,-40,-46,-35],[-40,-47,-23,-33,-14,-16])
   for(const [X,Y,tipX,tipY] of [[-21,-9,-47,-23],[-28,-23,-52,-31],[-31,-38,-46,-45],[-16,-27,-26,-40]]){
     P(null,'#112147',1.5,-4,-4,[X,Y,tipX,tipY])
     P(null,'#f3d19c',.63,-5,-4,[X,Y-1,tipX,tipY-1])
   }
   P(null,'#96fbff',1.25,-8,-17,[-18,-37,-46,-59,-53,-42])
   oval(ink,-36,-28,7.4,8.7,'#fab566',1.5,.52)
   oval('#318cba',-36,-28,4.7,6.7,teal,.8,.49)
   oval('#1c1432',-36,-28,3.5,4.8)
   oval(ivory,-34,-30,1.5,1.78)
   for(let j=0;j<5;j++)oval(ivory,-24-j*4.2,-35-1.8*j-2*sin(j*.75),1.4,1.2)
   for(let j=0;j<3;j++)oval('#da895b',-44-j*3.3,-24-j*4.2,1.4,1.2)
   c.restore()
 }
 wing(1)
 const belly=4*sin(flap*.38)
 P(gradient(0,-7,0,9,'#ffe482','#cb683b','#4b1f3c'),ink,1.8,
   10,-5,[-6,-15,-25,-3,-35,belly+3],[-25,9+belly,-10,8,3,7],[10,-5])
 for(let i=0;i<5;i++){
  const X=-9-i*4.8
  const Y=i*i*.056*belly*.6
  P('#331d3c',null,0,X,-6+i*1.82+Y,[X-5,-1+Y,X-4,6+Y,X-1,7+Y],[X+2,6+Y],[X-1,3+Y,X+1,-5+i*1.73+Y])
  line('#fff293',1,X-2,-2+i*1.36+Y,X,1+i*.75+Y)
 }
 P('#40bdbe',ink,1,-29,2,[-37,belly+4,-44,belly,-47,belly+5],[-35,belly+10,-29,2])
 line('#ffc052',1.4,-27,3,-36,belly+10)
 P('#ec8f4c',ink,1.5,-10,-2,[-11,-8,-6,-13,1,-9],[7,-11,9,-5,8,3],[5,8,-2,11,-9,4])
 for(let j=0;j<4;j++)line(j%2?'#ffc66f':'#8f3e3b',1,-8+j*3,3,-10+j*3,8)
 for(let j=0;j<3;j++){
   let y=9+j*2+2*sin(flap*.39+j)
   line(ink,2,-4+j*3,5,3+j*4,y,4+j*4,y+5)
   line(brass,.8,-4+j*3,5,3+j*4,y)
 }
 const toX=1131-x,toY=687-y
 const headX=toX*cos(drift)+toY*sin(drift),headY=toY*cos(drift)-toX*sin(drift)
 const tipX=23+(headX-23)*reach,tipY=3+(headY-3)*reach
 c.beginPath();c.moveTo(12,0);c.quadraticCurveTo(31,6-13*reach,tipX,tipY)
 c.strokeStyle=ink;c.lineWidth=2.8;c.stroke()
 c.strokeStyle=ivory;c.lineWidth=.88;c.stroke()
 P(gradient(0,-11,3,8,'#ffdc74','#ff9f44','#742b3e'),ink,1.6,
   3,4,[1,-5,3,-13,10,-11],[18,-10,19,-2,15,0],[12,8,5,7,3,4])
 line(ivory,1.1,5,-8,9,-10,13,-8)
 oval('#342545',11,-4,5.4,5.9,'#fff893',1);oval('#abf9ee',12,-6,2.1,2.2)
 for(let j=0;j<2;j++){
   const Y=-21+j*6+1.4*sin(10*u+j)
   line('#dda3a5',1,5,-8,8+j*5,Y+3,17+j*5,Y)
   for(let i=0;i<4;i++)line('#efba75',.86,11+j*5+i*1.65,Y+2-i*.65,10+i*1.78+j*5,Y-1-i*.65)
   oval(ivory,17+j*5,Y,1.1,1.3)
 }
 wing(0)
 c.restore()
 a.pulse([[1143,90],[1179,49],[1203,25],[1149,143]],t,7.1,'#9cfff6')
}


// Each exhale lights the crystal veins from the bottom of the pass.
function afterglow(a,t,s){
 const {light,glint}=a
 const points=[[136,1143],[118,1118],[94,1088],[51,954],[26,920],[126,738],[100,711],[93,468],[75,431],[46,208],[30,230]]
 for(const [x,y] of points){
   const wave=sq(max(0,cos(T*(t/6+y/1260))))
   const near=step(1-hypot(s.x-x,s.y-y)/236)
   const k=.65*wave+.35*near
   light('#39f6bc',x,y,55,46,.30*k)
   glint('#baffed',x+3,y-4,k*.84)
 }
}

// A keeper descends from the arch, pauses to signal, then climbs back.
// Every foot plant is keyed to one of the actual carved treads.
const stairs=[[70,537],[92,550],[106,561],[122,573],[140,585],[153,597],[156,609]]
function keeper(a,t,s){
 const {c,oval,line,light,poly,gradient,glint}=a
 const p=frac(t/15)*15
 let travel=p<1?0:p<5?(p-1)/4:p<10?1:p<14?(14-p)/4:0
 let dir=p<9.7?1:-1
 const near=step(1-hypot(s.x-184,s.y-563)/400)
 const q=6*travel,k=min(5,floor(q)),u=q-k
 const [x0,y0]=stairs[k],[x1,y1]=stairs[k+1]
 const X=x0+(x1-x0)*u,Y=y0+(y1-y0)*step(u)
 let stride=sin(PI*u)
 const walk=travel>0&&travel<1?stride:0
 const sign=step((p-4.94)/.57)*step((9.72-p)/.45)
 const wave=sign*(.71+.23*sin(t*6)+.1*near)
 const signal=sq(step(1-abs(6.4-p)*3))+sq(step(1-abs(7.47-p)*3))
 const warmth=.50+.09*sin(5*t)+.04*sin(15*t)+.09*near
 const hue='#ffb554'
 c.save()
 c.translate(X,Y);c.scale(dir,1)
 const waist=-21-2.4*walk+sin(t*3.3)*.9
 const sway=.115*sin(PI*q)+.036*cos(t*2)
 // The trailing foot lifts, then lands on the next stone before the
 // standing leg leaves its tread. Knees solve for two small linked bones.
 for(let j of [-1,1]){
   const advancing=(j<0)===(k%2===0)
   const f=advancing?step(min(1,u*2)):step(max(0,2*u-1))
   const ankleX=dir*((x1-x0)*(f-u)+j*5.7)
   const ankleY=(y1-y0)*(f-step(u))-3-6*sin(f*PI)
   const hipX=j*4
   const d=hypot(ankleX-hipX,ankleY-waist)
   const bend=Math.sqrt(max(0,11*11-(d/2)**2))
   const kneeX=.5*(ankleX+hipX)+bend*(ankleY-waist)/d
   const kneeY=.5*(ankleY+waist)-bend*(ankleX-hipX)/d
   line(ink,9,hipX,waist,kneeX,kneeY,ankleX,ankleY)
   line(j<0?'#21335b':'#49608a',5.7,hipX,waist,kneeX,kneeY,ankleX,ankleY)
   line('#c78651',1.7,kneeX+2,kneeY-1,ankleX+3,ankleY-3)
   line('#c98342',2.4,kneeX-2,kneeY+3,kneeX+3,kneeY+2)
   line(ink,1,kneeX-2,kneeY+4,kneeX+3,kneeY+3)
   poly('#472535',ink,ankleX-4,ankleY-5,ankleX+2,ankleY-6,ankleX+5,ankleY-2,ankleX+8,ankleY,ankleX+7,ankleY+3,ankleX-4,ankleY+3)
   line('#d88945',1.2,ankleX-3,ankleY+1,ankleX+6,ankleY+1)
   line('#e6b375',1.1,ankleX+3,ankleY-1,ankleX+6,ankleY)
 }
 c.translate(0,waist)
 // The pressure suit, oilskin and old brass diving bonnet were made
 // from the same fittings as the glasshouses down in the gardens.
 const P=pen(c),sun='#ffe492',silver='#c5f5ef'
 const copperPlate=gradient(-13,-10,8,1,'#572836','#d9733f','#fff3a8','#bf4e27','#632639')
 P(copperPlate,ink,1.8,-18,-1,[-20,-17],[-17,-21],[-10,-23],[-6,-18],[-6,0],[-18,-1])
 line('#6b3447',3,-17,-18,-17,-3)
 for(let y of [-17,-7,-4]){
    line(ink,2.2,-19,y,-10,y-1)
    line(brass,1.2,-18,y,-12,y-.6)
 }
 P(null,'#24263d',3,-17,-18,[-18,-26,-12,-24,-11,-29])
 P(null,sun,.84,-17,-18,[-18,-26,-12,-24,-11,-29])
 // Folded forked scarf. The lowest corner catches a little lamp light.
 const end=5*sin(t*4)+2.3*cos(t*6.77)
 P(gradient(-32,-25,-32,-11,'#ffb34d','#d33131','#671d44'),ink,1.5,
   -6,-21,[-15,-17,-25,-26,-32,-21+end],[-40,-19+end],[-34,-15+end],
   [-41,-11+end],[-34,-10+end,-26,-19,-23,-15],[-14,-12,-10,-13,-5,-18])
 P('#691331',null,0,-35,-13+end,[-28,-20,-26,-21,-21,-18],[-29,-17,-26,-14,-35,-13+end])
 P(null,'#ffc34f',1.35,-9,-19,[-17,-17,-25,-26,-33,-20+end],[-38,-19+end])
 line('#ffa546',1,-31,-21+end,-30,-16+end)
 P(gradient(-4,-23,6,3,'#331832','#b36871','#3a3d77','#1a1d41'),ink,1.9,
   -10,-19,[-3,-23],[7,-20],[10,-12],[9,-7],[15,3],[3,1],[-3,3],[-15,6],[-11,-5],[-12,-12])
 P('#8085b1',null,0,-7,-16,[-9,-10,-7,-6,-9,-1],[-4,-4,-5,-10,-1,-12])
 P('#36233f',null,0,-4,-14,[-3,-4,-1,-1],[-8,5],[3,1],[9,1],[3,-14])
 line('#df9c63',1.5,-13,3,-4,0,0,-5,4,-1,12,1)
 line('#c55837',2.6,4,-17,-6,-6)
 line(sun,.9,3,-17,-7,-6)
 line(ink,4.6,-11,-3,9,-6)
 line('#8f4a39',2.45,-11,-4,9,-7)
 poly(brass,ink,0,-7,5,-8,6,-4,1,-3)
 line(ivory,1,1,-6,4,-7)
 poly('#763948',ink,-14,-6,-7,-7,-6,-1,-13,0)
 line('#f2ae63',1,-13,-5,-9,-5)
 // Bolted collar around a faceted underwater helmet.
 oval(copperPlate,0,-18,12.8,4.9,ink)
 P(null,ivory,1,-10,-16,[-3,-13,7,-14,10,-17])
 const turn=clamp((9.9-p)*5)+clamp((p-10)*6)
 c.save()
 c.translate(sway*16,-30+sin(t*3)*.78);c.rotate(-.22*near+.1*sin(t*1.37))
 c.scale(.9+.1*turn,1)
 P(gradient(-11,-10,7,9,'#fffaca','#ffb856','#a44632','#442236'),ink,1.8,
    -13,3,[-18,-10,-7,-16,1,-15],[15,-14,15,-5,15,1],[11,11,8,12,-3,12],[-10,10,-13,3])
 P('#af4d34',null,0,-9,-10,[-5,-13,2,-14,9,-11],[-5,-11,-6,-6,-9,-2])
 P(null,ivory,1.2,-13,-7,[-10,-14,-1,-16,7,-13])
 line('#78343e',1.6,-2,-15,-8,-8,-11,2)
 P(gradient(-6,-9,9,8,'#d98541','#fff6aa','#8d412d','#e7ae54'),ink,1.45,
     -7,-1,[-6,-13,6,-14,13,-9],[18,-5,16,4,12,8],[4,13,-8,10,-7,-1])
 P(gradient(0,-9,5,9,'#1e3461','#113255','#081735','#23809d','#70ebda'),ink,1.5,
    -5,-1,[-3,-10,5,-11,11,-7],[15,-4,14,4,10,6],[4,10,-5,8,-5,-1])
 P('#214983',null,0,-4,0,[-1,-4,1,-7,9,-8],[6,-5,10,-3,8,1],[3,0,-2,3,-4,0])
 P('#9adbf7',null,0,-4,-2,[-3,-8,6,-10,9,-7],[4,-7,1,-5,0,-3])
 P(null,sun,1,3,6,[11,6,14,1,11,-6])
 oval(silver,1,-5,1.4,1.3)
 line('#ffdc9b',1,7,4,10,2)
 for(let [x,y] of [[-6,-4],[4,-11],[11,-9],[11,8],[2,10]])oval('#fee595',x,y,.87,.87,ink,.55)
 oval(copperPlate,-10,-.5,5.6,6.1,ink,1.6)
 oval('#252544',-10,0,3.8,4,'#fbcb66',.93)
 line('#93ccdc',1,-11,-2,-10,2);line('#93ccdc',1,-9,-2,-8,2)
 line(ink,2.2,-12,-5,-15,-18)
 line('#bebacb',1,-12,-5,-15,-18)
 oval('#ffc75b',-15,-18,1.9,1.9,ink,.8)
 c.restore()
 const handX=18+12*wave+3*sin(PI*q)
 const handY=-8-24*wave-3*walk
 const elbow=-8-6*wave
 line(ink,10,-5,-14,6,elbow,handX,handY)
 line('#934238',6.65,-5,-14,6,elbow,handX,handY)
 line('#ec9e50',3.8,-5,-15,6,elbow-1,handX,handY-1)
 P(copperPlate,ink,1.45,-10,-12,[-10,-19,-5,-22,1,-17],[4,-14],[1,-9],[-8,-11])
 line(sun,1.1,-8,-16,-5,-18,-1,-17)
 oval('#682b34',6,elbow,4.1,4.2,ink,1)
 oval('#f0ad5e',6,elbow,2.2,2.4)
 line('#642935',1.05,5,elbow+1,7,elbow-1)
 c.save();c.translate(handX,handY);c.rotate(Math.atan2(handY-elbow,handX-6))
 for(let x of [-9,-6]){line(ink,2.7,x,-3.5,x,3.6);line(sun,1.03,x,-3,x,2.1)}
 P('#433c5a',ink,1.3,-4,-2,[-1,-6,3,-4,4,-2],[6,-2,6,1,4,2],[4,4,0,4,-3,3],[-4,-2])
 line('#ffce88',1.25,-2,2,1,2,3,1);line('#e89c4c',1.1,-2,-3,2,-3)
 c.restore()
 c.translate(handX,handY+1);c.rotate(.12*sin(PI*q)+.086*sin(5*t))
 P(null,ink,2.9,-5,10,[-8,0,8,0,5,10])
 P(null,brass,1.1,-5,10,[-8,0,8,0,5,10])
 P(gradient(-7,17,6,17,'#cf6737','#ffcf6a','#fffbc0','#ff9937','#8e3547'),ink,1.3,
   -7,11,[-5,8],[-2,7],[0,4],[3,7],[5,8],[7,11],[5,13],[5,21],[7,24],[-7,24],[-5,21],[-5,13])
 for(let x of [-4,4])line('#683345',1.45,x,11,x,22)
 for(let y of [11,21,23])line('#592335',1.35,-6,y,5,y)
 P(null,ivory,.9,-4,10,[0,9,5,10])
 P(ivory,null,0,0,20,[-4,19,-2,16,1,12],[0,15,5,20,0,20])
 light(hue,0,16,37,35,warmth+.43*sign)
 light(ivory,0,16,24,24,.26+.68*signal)
 glint(ivory,0,15,signal,1.52)
 c.restore()
 // A reflected answer reaches the crystals after the lamp has dipped.
 const answer=sq(step(1-abs(8.09-p)*2))+sq(step(1-abs(9.13-p)*2))
 for(let [i,[x,y]] of [[53,393],[74,424],[84,36],[34,42],[69,851],[102,895]].entries()){
   const k=.12+.35*sq(sin(1.37*t+i*.42))+.66*answer
   light(teal,x,y+13,35,53,k*.87);glint(ivory,x,y,k)
 }
 // The pulse follows the new bend in the green rift under the stair.
 const current=[[813,1095],[868,1073],[923,1059],[967,1068],[1030,1096],[1102,1107],[1160,1132],[1254,1147]]
 const q1=frac(t*.26)*(current.length-1),j=floor(q1),f=q1-j
 const [x,y]=current[j],[x2,y2]=current[j+1]
 light('#42f09a',x+(x2-x)*f,y+(y2-y)*f,115,42,.17*sin(PI*q1/(current.length-1)))
}

// Lines, quadratic and cubic brush strokes share the same ink.
function pen(c){
 return (fill,edge,w,x,y,...points)=>{
  c.beginPath();c.moveTo(x,y)
  for(const v of points){
    if(v.length===2)c.lineTo(...v)
    else if(v.length===4)c.quadraticCurveTo(...v)
    else c.bezierCurveTo(...v)
  }
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
}

// A suspended cutting from the seed bank. The winch winds in exactly the
// length of its fall. The light inside the bell grows as the buds open.
function conservatory(a,t,s){
 const {c,oval,line,light,poly,gradient,glint}=a,P=pen(c)
 const u=(t-.5)*T/10,drop=254+126*cos(u)
 const gold=gradient(0,231,0,280,ivory,'#ed8d33','#64223a',ink)
 const sun='#ffcb72',shade='#341833'
 for(const [x,y,X,Y,w] of [[1178,280,976,245,18],[1173,288,1065,243,10],[1193,263,1102,265,12],[1198,230,970,233,9]]){
   for(const [col,k] of [[ink,4],[shade,0],[copper,-4],[sun,1-w]])line(col,w+k,x,y-k*.3,X,Y-k*.3)
 }
 for(let y of [226,230,234])line(y===226?'#f9c064':'#41203a',1.2,1087,y,1154,y-1)
 for(let i=0;i<6;i++){
    const x=985+i*30,y=246+i*5
    line('#301430',8,x,y,x+15,233,x+30,y+5)
    line(copper,4,x,y,x+15,233,x+30,y+5)
    line(sun,1,x,y-2,x+15,231,x+30,y+3)
    poly('#78233b',ink,x-6,y-4,x+7,y-4,x+5,y+7,x-4,y+6)
    line(gold,1.2,x-4,y-4,x+5,y-4)
    oval(brass,x,y,2.6,2.6,ink)
    line('#ffdd8e',1,x+6,y+1,x+23,y+4)
    poly('#953a32',null,x+10,y-2,x+12,y+3,x+19,y+4,x+18,y+2)
    line('#452439',2.1,x+8,y+3,x+16,y+4)
    line('#c68e60',1,x+9,y+1,x+14,y+2)
    for(let j=0;j<3;j++)oval(ink,x+8+j*7,231,1.25,1.25)
    line('#f78942',1.4,x+6,228,x+26,228)
 }
 poly(gold,ink,1152,246,1192,222,1219,237,1203,281,1170,296)
 line(sun,2,1169,292,1196,277,1211,238)
 const sway=.055*sin(1.9*t)+.048*sin(u),dx=Math.sin(sway)*drop,dy=Math.cos(sway)*drop
 c.save();c.translate(965,247);c.rotate(-sway)
 for(let f of [-1,1]){
   line(ink,5,16*f,0,0,drop)
   line('#96725c',2,16*f,0,0,drop)
   for(let y=frac(drop/24)*24;y<drop;y+=24){
     const x=f*16*(1-y/drop);line('#f5c683',1.6,x-1,y,x+1,y+2)
   }
 }
 c.restore()
 function drum(x,y,r,ang){
  c.save();c.translate(x,y);c.rotate(ang)
  for(let i=0;i<12;i++){
    c.rotate(T/12);poly(copper,ink,-4,r-2,-3,r+3,3,r+3,5,r-2)
    line(sun,1,-2,r+2,2,r+2)
  }
  oval(gradient(-r,-r,r,r,'#ffbf49','#793037','#35132c','#b15837','#ffac56'),0,0,r,r,ink,2.1);oval('#271a36',0,0,r-4,r-4,'#d28543',3)
  for(let i=0;i<6;i++){c.rotate(T/6);line(copper,4,0,0,0,r-6);line(brass,1,-2,0,-2,r-6);oval(ivory,0,r-3,1,1)}
  oval(copper,0,0,r*.47,r*.47,ink);oval(brass,0,0,r*.32,r*.32,shade);oval(ink,0,0,3,3)
  line(sun,1.5,-2,1,2,-1)
  c.restore()
 } 
 drum(1178,253,23,drop/24);drum(965,247,21,-drop/17)
 c.save();c.translate(965+dx,247+dy);c.rotate(-sway+.032*sin(t*2.1))
 const near=step(1-hypot(s.x-965-dx,s.y-362-dy)/548)
 const bloom=.08+.92*step(.43+.36*cos(u*2)+near)
 const metal=gradient(-66,0,66,0,'#33132d','#906233','#f7c45d','#fff7b2','#b45032','#763042','#210f27','#935031','#fca341','#40162d')
 const gem='#72ffff'
 light('#3bffce',0,111,133,146,.12+.16*bloom)
 oval(copper,0,4,9,12,ink,2);oval(ink,0,4,5,7,brass)
 P(null,ivory,1.2,-7,8,[-10,-6,2,-8,6,-3])
 // The rear braces and dark lower sill are visible through thick bottle glass.
 for(const f of [-1,1]){
   line('#6e3440',5,0,8,f*67,153)
   line('#9f4f48',1.5,0,8,f*67,153)
 }
 P(gradient(-64,0,64,0,'#27849e','#16455aae','#0f183ae6','#082e3ede','#1b667c','#4ad9de'),ink,3,-61,157,[-61,88],[-60,7,60,7,61,88],[61,157])
 P('#030f2588',null,0,-56,65,[-40,32,24,25,51,71],[16,43,-28,45,-56,65])
 P(null,'#3f7d77',2,-51,144,[-41,47,35,47,53,144])
 P(null,'#6bfeef38',1,-53,144,[-50,46,38,38,52,143])
 oval('#0b2232',0,147,61,13,ink)
 for(const [x,y,w] of [[-48,144,14],[-32,145,18],[22,143,28],[33,148,22],[-3,142,25]]){
   poly('#173640',ink,x-w/2,y+5,x-w*.6,y,x-w*.12,y-6,x+w*.39,y-5,x+w*.55,y,x+w*.45,y+5)
   line('#8eb550',1.4,x-w*.43,y-2,x-w*.17,y-5,x+w*.26,y-4)
 }
 const z=5*sin(2*t)
 P(null,ink,7,0,149,[-19,125,11,117,z,88])
 P(null,'#357452',4.8,0,149,[-19,125,11,117,z,88])
 P(null,'#bcf47b',1.3,1,149,[-18,125,12,117,z+1,88])
 for(const [i,[x,y,angle,l,w]] of [[-2,144,-1.92,39,10],[-5,141,1.61,45,12],[-1,139,-1.16,48,13],[-5,123,.84,46,11],[1,113,-.86,32,8],[1,132,.51,26,6],[-7,143,1.9,28,9]].entries()){
   c.save();c.translate(x,y);c.rotate(angle+.11*sin(t*2+i*.9));c.scale(w/12,l/43)
   P(gradient(-9,-13,9,-28,'#061e2b','#076546','#75c735','#dafa63'),ink,1.4,0,0,
     [-12,-6,-13,-13,-10,-19],[-8,-17],[-10,-22,-5,-28],[-6,-26],[-3,-34,7,-38,8,-44],
     [12,-34,12,-21,8,-17],[10,-17],[9,-8,3,-3,0,0])
   P('#0c4c43',null,0,0,-1,[-11,-8,-10,-14,-9,-16],[-4,-13,-3,-11],[-7,-17,-5,-26,4,-33],[-2,-10,1,-8,0,-1])
   for(let j=0;j<3;j++){
     let h=-8-7*j
     P(null,'#264e3c',1,0,h,[8,h-4,8,h-10])
     P(null,'#91bf4e',1,0,h,[-6,h-4,-7+j,h-9])
   }
   P(null,'#dcff71',1.1,0,-2,[-2,-16,2,-33,8,-43])
   P(null,'#d9ff7c',1.15,4,-7,[11,-19,11,-34,8,-43])
   c.restore()
 }
 // A fire orchid. Its recurved lip and paired sepals fold inward at rest.
 c.save();c.translate(z,87);light('#ff7720',0,-10,58,64,.41+.37*bloom)
 for(let i of [-3,3,0,-2,2,-1,1]){
   const a=abs(i)
   c.save();c.rotate(i*(.08+.47*bloom));c.scale(i<0?-1:1,a===2?1:.93-.066*a)
   P(gradient(1,-42,-6,-2,ivory,'#ffa940','#ff5c2a','#af1552','#57123a'),'#6e1438',1.25,1,3,
     [-16,-10,-18,-24,-9,-30],[-9,-27],[-6,-36,5,-36,9,-42],[11,-38,9,-30,11,-27],
     [14,-29],[14,-18,9,-11,1,3])
   P('#ba194ca3',null,0,0,1,[-13,-12,-12,-22,-6,-24],[-5,-16,-2,-14,-1,-12],[-1,-30,4,-23,6,-36],[5,-19,5,-9,0,1])
   P(null,'#ffd452',1,-2,-4,[-7,-17,-5,-25,5,-36])
   P(null,ivory,1,-12,-24,[-9,-31,-2,-32,9,-42])
   line('#ffb139',1.2,0,-3,5,-17,8,-25)
   for(let j=0;j<3;j++)oval('#81174e',-2+j*3,-16-4*j,1,1.45)
   c.restore()
 }
 P(gradient(0,-6,0,13,ivory,brass,'#f24929','#a3184a'),shade,1.6,-15,-6,[-11,-1,9,-1,15,-8],[11,1,9,3,12,7],[6,7,5,14,-3,11],[-16,10,-5,2,-15,-6])
 for(let f of [-1,1]){
   P(null,'#ffe275',1.4,0,1,[f*8,2,f*10,-16,f*15,-13])
   oval(ivory,f*15,-13,2,1.45)
 }
 glint(ivory,0,-3,bloom,1.41);c.restore()
 // Reflections cross the contents, stopping at the brass mullions.
 P('#b8ffff2e',null,0,-57,77,[-32,54,7,40],[30,47],[-20,86,-58,129])
 P('#d5ffff18',null,0,-60,135,[39,54],[44,58],[-50,143])
 for(let f of [-1,1]){
   c.save();c.scale(f,1)
   P(null,'#b0f7e9',1.45,0,30,[50,33,61,69,61,92],[61,151])
   P(null,ink,6,9,29,[53,50,45,88],[45,151])
   P(null,copper,4,9,29,[53,50,45,88],[45,151])
   P(null,'#ffcb73',1.15,10,29,[55,50,46,88],[46,151])
   P(null,'#9fdde796',1.2,25,37,[52,47,57,71,57,92],[57,137])
   for(let y of [76,82,126,138]){
     poly(metal,ink,41,y,49,y-1,49,y+3,41,y+4)
     line(sun,1,42,y+1,47,y)
   }
   P(metal,ink,1.4,71,150,[72,135,59,131,53,136],[51,142,55,143,58,143],[65,143,63,154,63,158],[70,158])
   oval('#472336',59,139,4,4,brass,1)
   oval(gem,58,138,1.5,1.5);c.restore()
 }
 P('#d8fffa94',null,0,-54,84,[-53,55,-30,46],[-43,64,-49,90])
 line('#99ffff7d',3,-54,93,-54,134);line('#99ffff7d',1,55,87,55,126)
 for(const [x,y,r] of [[53,97,1.1],[49,92,.9],[-50,96,1.7],[-36,72,.9],[-33,109,1.6],[51,123,2.2]]){
   oval('#77b2c577',x,y,r,r*1.55,'#8df7ffae',.63)
   oval(ivory,x-.38*r,y-.79*r,.54,.58)
 }
 // Brass fitting, scalloped ventilator and a single level indicator.
 P(metal,ink,2,-66,146,[-65,156],[-54,165],[-50,171],[-31,175],[-23,181],[23,181],[31,175],[50,171],[54,165],[65,156],[66,146])
 for(let y of [154,157,165,171]){
   const w=63-.57*(y-154)
   P(null,shade,2.6,-w,y,[-w*.45,y+11,w*.4,y+11,w,y])
   P(null,'#ffcf7b',1.2,-w,y-2,[-w*.45,y+9,w*.4,y+9,w,y-2])
 }
 for(let i=-6;i<=6;i++){
   const x=10*i,y=153-.002*x*x
   oval('#521b32',x,y,2.1,2.2,ink,1);oval(sun,x-.45,y-.6,1,1)
   if(abs(i)<5)line(ink,2,x-1,y+13,x+2,y+16)
 }
 for(const [y,w,h] of [[144,67,4],[34,28,5],[24,20,7],[16,9,5]]){
   oval(metal,0,y,w,h,ink,1.6);P(null,'#ffdb7a',1,-w+3,y,[-w*.45,y+h*1.2,w*.38,y+h*1.15,w-3,y])
 }
 for(let i=-2;i<=2;i++)line(shade,2,i*7,27,i*8,32)
 for(let i of [-1,1]){
   P(metal,ink,1.3,0,32,[i*32,31,i*40,41,i*44,52],[i*32,41,i*20,45,i*10,37],[0,41])
   line(sun,1.3,10*i,33,25*i,36,35*i,42)
 }
 oval(metal,0,155,12,13,ink,2);oval('#0d3647',0,155,8.8,9.5,shade)
 for(let i=0;i<7;i++)line('#dfc580',1,6*cos(i*.51),155-6*sin(i*.51),8*cos(i*.51),155-8*sin(i*.51))
 const level=-3+.4+2*bloom
 line('#ff6341',1.4,0,157,6*cos(level),155+6*sin(level));oval(ivory,0,157,1.3,1.3)
 P(null,gem,.96,-7,148,[-3,145,2,146,4,147])
 glint(ivory,-44,54,.48+.29*sin(u*4));c.restore()
}

// The juveniles copy the mother's turns with a delay. Each stroke travels
// down the body and into the translucent lobes of the caudal fin.
function brood(a,t,s){
 const {c,oval,light,gradient,glint}=a,P=pen(c)
 for(let j=2;j>=0;j--){
  const u=(t-195-.56*j)*T/14,r=t*3.4-j*1.66
  const x=418+105*sin(u)-j*64,y=610-114*sin(u+.46)+(j===1?99:j===2?-89:0)
  const near=step(1-hypot(s.x-x,s.y-y)/315),flee=Math.tanh((y-s.y)/66)
  const k=[1,.58,.41][j]
  c.save();c.translate(x-72*near,y+near*93*flee);c.rotate(-.31+.22*sin(u*2)+.12*sin(r)+.5*near*flee);c.scale(k,k)
  light('#39f4b8',-25,0,164,82,.22)
  const {line,poly}=a,q=12*sin(r),tail=29*sin(r-.81),cream='#fff3d2'
  const paint=j===0?['#ffe47e','#fd7c25','#dc3f21','#8d1d29']:j===1?['#ffe893','#fda443','#d36121','#a3382e']:['#fdd7aa','#fc6f47','#c33239','#812749']
  const pale=gradient(0,-32,0,30,'#b8ebee','#fffbee','#f8dfba','#8297b0','#274961')
  // The translucent trailing edge folds between the flexible rays.
  function ribbon(x,y,w,h,angle,caudal){
    c.save();c.translate(x,y);c.scale(w,h);c.rotate(angle)
    const flick=caudal?7*sin(r-1.21):3*cos(r+1),bend=caudal?tail*.41:0
    P(gradient(-4,4,-42,40,'#a95e3a','#ffbe83','#c1ccd7dc','#8ebdd6c7','#90fff4bb'),'#102035',1.65,
      1,-5,[-12,-9,-40,-5,-46,7+flick],[-53,14,-54,35,-69,46+bend],
      [-64,45+bend,-48,41,-41,42],[-35,41,-33,39],[-30,40,-25,39],[-21,36],[-18,37],[-11,34,-9,30],[-6,30,-5,26],[-1,24],[4,12,1,-5])
    c.save();c.clip()
    P('#1c4f6c82',null,0,-4,0,[-40,3,-43,32,-69,46+bend],[-40,20,-32,11,-20,4],[-4,0])
    P('#fcfff178',null,0,-5,1,[-17,15,-22,30,-32,39],[-11,25,-8,6,-5,1])
    const rays=[[-66,46+bend],[-54,43+bend*.42],[-44,42],[-37,41],[-30,40],[-23,39],[-17,37],[-11,34],[-7,30],[-1,25]]
    for(const [i,[X,Y]] of rays.entries()){
      let c1=X*.42,c2=X*.72
      let y1=4+flick*(1-i*.11)
      P(null,'#142848a6',1.72,-6+i*.7,-2,[c1,y1,c2,Y-9,X,Y])
      P(null,i%3?'#fffcd6b6':'#faffff',.87,-6+i*.7,-1,[c1-1,y1,c2-1,Y-9,X-1,Y])
      P(null,'#c6f6ffa1',.65,c2+1,Y-11,[c2-1,Y-5,X+2,Y+2])
    }
    P('#213b6138',null,0,-66,36,[-47,34,-19,33,0,15],[7,40,-51,53,-66,36])
    c.restore()
    P(null,'#ffe6bd',1.3,1,-5,[-12,-9,-40,-5,-46,7+flick],[-53,14,-54,35,-69,46+bend])
    P(null,'#b9ffeb',1.18,-69,46+bend,[-64,45+bend,-48,41,-41,42],[-34,39,-33,39],[-30,40,-25,39])
    P(null,'#8c3042',1.1,0,-3,[-10,-1,-23,6,-28,14])
    c.restore()
  }
  c.save();c.translate(-63,q);c.rotate(.015*tail)
  P('#94c8cab3','#72b9cd',1,0,0,[-31,-44,-45,-25,-39,0],[-38,33,-20,24,0,0])
  for(let i=-2;i<=2;i++)line('#e0efe3a7',1,-1,i,-18,i*4,-39,i*5)
  ribbon(0,-2,.94,-.95,.09+.21*sin(r-1.3),true)
  ribbon(0,2,.89,.89,.13-.22*sin(r-1.5),true);c.restore()
  ribbon(21,-22,1.08,-.76,.27+.14*sin(r),false)
  ribbon(-21,19,.61,.57,.23+.12*sin(r-.45),false)
  ribbon(-49,q+6,.45,.42,.12+.11*cos(r),false)
  // Flank underpainting. The red saddles, dark sumi and white dorsal
  // breaks differ on each of the three fish, as do their fin proportions.
  P(pale,ink,2.4,73,2,[71,-4,69,-13,59,-16],[54,-25,47,-24,41,-27],
    [19,-37,-1,-32,-24,-22],[-40,-15,-53,q-5,-70,q-9],
    [-66,q,-70,q+10],[-53,q+8,-51,q+7,-40,15],[2,35,28,37,51,21],
    [68,19,76,9,73,5],[73,2])
  c.save();c.clip()
  const vermilion=gradient(0,-29,0,31,...paint)
  const sumi=gradient(0,-30,0,23,'#3c6584','#172d4a','#080e25','#10162e')
  P(j===1?sumi:vermilion,null,0,-75,q-3,[-49,q-8,-58,0,-46,-8],[-49,-1],[-31,-20,-20,-26,-1,-32],
    [-17,-16,-4,-14,-18,-5],[-16,-1],[-26,3,-20,17,-37,23],[-41,7,-61,q+4,-69,q+9])
  P(j===2?vermilion:sumi,null,0,-59,q-8,[-45,-6,-35,-6,-32,1],[-27,1],[-26,9,-30,12,-39,15],
    [-49,10,-41,3,-51,q+4],[-54,q+2])
  P(j===2?sumi:vermilion,null,0,-18,-27,[-4,-30,7,-36,19,-24],[29,-31,38,-25,45,-23],
    [45,-12,31,-13,28,2],[28,6],[14,8,15,19,0,22],[-12,26,-24,8,-17,-3],[-25,-19,-5,-13,-18,-27])
  P(j===2?vermilion:sumi,null,0,-10,-32,[2,-24,7,-23,5,-18],[13,-15,2,-11,7,-3],
    [10,2,-2,8,-6,3],[-10,4],[-21,-3,-12,-6,-24,-10],[-24,-16,-24,-25,-10,-32])
  P(j===1?vermilion:sumi,null,0,23,-36,[55,-35,37,-7,35,0],[33,20,21,15,23,25],
    [11,30,8,24,5,24],[11,8,23,12,16,-5],[10,-9,21,-21,23,-36])
  if(j===1)P(pale,null,0,-46,-18,[-20,-26,-9,-9,-31,9],[-28,16,-9,17,-17,24],[-8,29,0,19,1,11],[-4,0,-5,-31,18,-34],[-52,-32])
  if(j===2)P(pale,null,0,-16,-25,[4,-21,-1,5,-7,11],[7,9,11,16,24,13],[32,6,13,-5,22,-19],[-13,-33])
  const rows=j===0?11:8
  // White scale edges catch the dorsal light, dark granules veil the belly.
  for(let i=0;i<rows;i++){
    const v=i-(rows-1)*.5,L=33/rows
    for(let m=0;m<14;m++){
      const X=-54+m*6.7+i%2*3-abs(v)*.7
      const Y=v*(L+.88)*(1.66-.017*abs(X-11))+(X<0?q*sq(X/63):0)+1.8*cos(.07*X)
      const col=v<0?'#f1fffc8a':'#4a142f63',h=2.48-.012*abs(X)
      P(null,col,.72,X,Y-h,[X-5.3,Y-1,X-4.5,Y+h,X,Y+h])
      P(null,'#220b3263',.58,X,Y-h-.9,[X-3.8,Y-1.52,X-4.2,Y,X-3.5,Y+.75])
      if(v<2&&j===0)line((m+2*i)%5?'#ffeecd69':'#fffedd',.88,X-1,Y-h+.42,X-2,Y-h+1.1)
    }
  }
  P('#fef9ab4a',null,0,-42,-9,[-15,-30,10,-36,40,-27],[21,-19,24,-21,15,-18],[4,-22,-5,-17,-12,-18],[-7,-18])
  c.restore()
  P(null,cream,1.42,-60,q-8,[-43,q-7,-26,-21,-6,-26],[11,-33,28,-33,43,-26])
  P(null,'#65bccc',1.1,-39,15,[2,35,28,37,51,21])
  P(pale,'#813243',1.3,35,-24,[58,-25,68,-12,72,-1],[77,2,72,4,68,6],
    [75,8,62,19,53,19],[45,25,31,15,30,3],[29,-7,35,-13,35,-24])
  P(vermilion,null,0,38,-21,[47,-27,58,-18,65,-11],[58,-16,49,-12,54,-3],
    [59,0,60,7,55,10],[49,17,38,10,36,7],[42,-6,32,-11,38,-21])
  P('#862335',null,0,38,-17,[36,-5,45,1,44,10],[39,10,31,9,31,1],[31,-9,37,-12,38,-17])
  P(null,'#ffc884',1.18,37,-18,[32,-5,32,13,47,17])
  P(null,cream,1.2,65,-10,[60,-19,48,-24,41,-23])
  P(null,ink,1.35,70,4,[66,6,62,5,60,3])
  oval('#713039',67,-4,1.2,1.2)
  P(null,'#eaac75',1.14,63,5,[75,8,69,20,57,21+sin(r)*3])
  P(null,cream,1.15,68,5,[84,23,55,27,41,28+6*sin(r)])
  oval('#172039',53,-9,7,7,cream,1.2)
  oval('#ef9928',54,-9,5.1,5.2)
  oval('#070d23',54.4,-9.3,3.9,4.3)
  oval(cream,55,-11.5,1.5,1.5)
  P(null,'#ffd79a',1.06,48,-3,[56,0,62,-4,60,-11])
  ribbon(25,6,.77,.79+.32*sin(r+.36),.33+.20*cos(r),false)
  glint(cream,37,-23,.54+.35*cos(r),.83)
  c.restore()
 }
}

// The young guardian's plates use the same split, violet schist and copper
// edges as its parent. Each plate is hung on a line between two joint anchors.
function vane(a,x,y,X,Y,width,tint=0,chip=1){
 const {c,poly,line}=a,d=hypot(X-x,Y-y)
 const warm=tint===1,cold=tint===-1
 const dark=cold?'#10203a':warm?'#30132d':'#17142e'
 const base=cold?'#233f59':warm?'#6c2741':'#40234c'
 const mid=cold?'#356a83':warm?'#be4541':'#794575'
 const shine=cold?'#5cb8b5':warm?'#ff9c45':'#c97891'
 const peak=cold?'#9ef8cc':warm?'#fff5bb':'#ffcc84'
 c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));c.scale(d/40,width/14)
 poly(dark,'#07091d',-2,0,2,-5,10,-8,19,-7,29,-5,40,0,32,1,18,6,8,6,0,3)
 poly(base,null,0,-1,4,-5,10,-7,18,-6,29,-5,39,0,29,-1,10,4,5,2)
 poly(mid,null,1,-2,5,-6,13,-7,25,-5,37,-1,25,-3,16,-2,19,-1,7,0,12,-2)
 poly(shine,null,2,-3,6,-6,12,-7,23,-5,15,-5,11,-4,13,-5,7,-5)
 poly('#0d0b26a8',null,11,2,19,0,16,2,26,-1,36,0,18,5,9,5)
 if(chip>0){
   poly(dark,null,16,-7,20,-3,18,-2,25,3,21,-2,22,-3,18,-7)
   line(shine,.83,20,-6,23,-5,26,-4)
   line(peak,1.25,5,-6,11,-7,14,-7)
 }else{
   line(peak,1,26,-5,32,-3,39,-.5)
   poly(shine,null,6,-2,13,-2,10,-1)
 }
 c.restore()
}
function hatchling(a,t,s){
 const {c,oval,line,poly,light,gradient,glint}=a,P=pen(c)
 const u=T*(t/6+738/1260),near=step(1-hypot(s.x-320,s.y-605)/460)
 const wake=step(.36+.42*cos(u)+.76*near)
 const fire='#ff8a31',sun='#ffdf82',black='#06071b',gold='#fda453',amethyst='#9f5581'
 c.save();c.translate(117,740)
 const Y=-44-56*wake+4*sin(2*u),X=100-19*wake+2*sin(u)
 const tipX=114+29*sin(u),tipY=98+18*cos(2*u)
 // The belly of the tail rolls over the spur. Ribs follow the same
 // cubic as the silhouette so the scale rows never slip off the skin.
 function caudal(k){
   const b=1-k
   return [24*b*b*b+306*k*b*b+223*k*k*b+tipX*k*k*k,
      -19*b*b*b-69*k*b*b+291*k*k*b+tipY*k*k*k]
 }
 P(gradient(52,-42,105,63,'#110e26','#201437','#100e2a','#362049'),black,3,
   18,-46,[138,-35,66,82,tipX,tipY],[67,105,75,10,16,4],[18,-46])
 P(null,'#e47745',1.35,39,-43,[137,-26,68,82,tipX,tipY])
 for(let i=9;i>=0;i--){
   const f=i/11,[x,y]=caudal(f),[px,py]=caudal(f+.12)
   const k=1-.8*f
   vane(a,x+9*k,y-7*k,px+13*k,py+10*k,23*k,i%3===0?1:0,i%2)
   vane(a,x-2*k,y-6*k,px+2*k,py+11*k,18*k,0,(i+1)%2)
   if(i<7)vane(a,x-14*k,y-4*k,px-9*k,py+6*k,16*k,-1,i%2)
 }
 P(null,'#6f436c',1.22,49,4,[80,19,70,91,tipX,tipY])
 P(null,'#50bbc7',.93,66,39,[72,66,77,89,tipX-4,tipY])
 const last=caudal(.81)
 vane(a,...last,tipX+5,tipY-4,11,1,0)
 line(gold,1.1,tipX-14,tipY,tipX+4,tipY-3)
 // The folded far wing is silhouetted behind the illuminated near wing.
 const far=.24*sin(u*1.75)
 c.save();c.translate(11,-43);c.rotate(far+.38*wake)
 P('#140f2b',black,2,-18,8,[-74,-82],[-59,-80,-25,-55,-2,-27],[10,7])
 P(null,'#ed874f',1.3,-74,-82,[-46,-77,-12,-42,0,-25])
 c.restore()
 // Loin, chest and a dark hollow under the shoulder blade.
 P(gradient(-10,-80,9,16,'#ab5982','#492954','#241437','#090a22'),black,3,
  -75,-15,[-72,-31,-56,-39,-44,-49],[-15,-66,16,-57,41,Y+6],
  [46,Y-14,X-19,Y-25,X+13,Y-17],[X+27,Y+17],
  [X+6,Y+59,69,21,21,11],[-19,8,-41,-4,-73,-9],[-75,-15])
 for(let i=0;i<4;i++)vane(a,-61+18*i,-27-7*sin(i),-31+i*19,-13+5*i,21,0,i%2)
 // The nape turns first, the throat plates fan apart when the jaw lifts.
 for(let j=0;j<5;j++){
   const k=j/5,x=24+36*k,y=-40+(Y+27)*k
   vane(a,x+12,y+8,x-14-9*k,y-18-11*k,16,j===4?1:0,j%2)
 }
 P(gradient(40,-10,78,Y,black,'#232445','#592948','#b14439','#140b1c'),black,2,
     18,4,[53,1,60,Y+23,X-7,Y-7],[X+26,Y+14],[X+5,Y+55,60,28,18,4])
 for(let i=0;i<5;i++){
   const f=i/5,x=50+47*f,y=9+(Y+8)*f
   P(null,'#883f47',1.55,x-14,y+2,[x+7,y+5,x+26,y-11])
   P(null,'#feb05c',.85,x+9,y-3,[x+22,y-7,x+26,y-12])
 }
 const length=14-Y
 for(let j=0;j<7;j++){
   const f=j/7
   const x=46+65*f-25*f*f,y=4-length*f
   const w=15+5*sin(f*3)
   vane(a,x-w,y-13,x+w+7,y-5,w*.83,j<2?-1:1,j%2)
   vane(a,x-31,y-11,x-4,y-1,17,0,j%2)
 }
 // Two-part patagium, held between the shoulder and the hooked carpal spur.
 c.save();c.translate(14,-33);c.rotate(.39*wake+.056*sin(u*2))
 const flex=5*sin(u*2.15)
 const tips=[[-116,-34+flex],[-90,-23+flex],[-61,-14+flex*.71],[-37,0],[-12,6]]
 for(let i=0;i<4;i++){
   const [x,y]=tips[i],[ex,ey]=tips[i+1],S=-48+i*3
   P(gradient(x,y,S,-107,'#23102c','#68263f','#b64445','#f79a58'),black,2,
      S,-113,[x+13,-86,x,y],[x+6,y-14,ex-4,ey-15,ex,ey],[ex+6,-84,S,-113])
   P('#2a0f2ea6',null,0,x,y,[x+3,y-22,x+19,y-41],[x+10,y-16,ex-6,ey-25,ex,ey],[ex-4,ey-15,x+6,y-14,x,y])
   P('#ffa76263',null,0,S,-106,[x+14,-69,x+17,y-22],[x+21,-63,S+3,-88,S,-106])
   for(let h=1;h<=3;h++){
     const X=x+(ex-x)*h/4
     P(null,h===2?'#e588566e':'#45133185',.88,S+1,-108,[X+12,-78,X,y-10])
   }
   P(null,black,4,S,-113,[x+13,-86,x,y],[x-2,y+5])
   P(null,'#b15660',1.8,S,-113,[x+13,-86,x,y])
   P(null,sun,.9,S,-113,[x+16,-86,x+4,y-11])
   line(gold,1.4,x+2,y-7,x-1,y+2)
 }
 P('#521b3b',black,2,-107,-63,[-71,-112,-46,-119],[-37,-119,-27,-127,-22,-125],[-30,-121,-29,-111,-29,-101],[3,-39,13,-12],[-3,7],[-38,-51,-47,-103],[-107,-63])
 P(null,sun,1.55,-102,-68,[-63,-119,-38,-117,-22,-125],[-32,-118,-29,-105,-23,-89])
 for(let i=0;i<5;i++)vane(a,-44+9*i,-106+19*i,-34+10*i,-77+20*i,12+i*2,i<2?1:0,i%2)
 vane(a,-51,-108,-21,-126,11,1,0);vane(a,-39,-109,-81,-87,10,1,0)
 c.restore()
 // Lean haunch and folded foreleg, both braced into rock.
 P('#1a1431',black,2,-72,-12,[-60,-52,-35,-60,-14,-21],[-28,-10,-39,-6,-51,-2])
 for(const [x,y,X,Y,w,q,i] of [
   [-44,-45,-70,-23,18,0,0],[-25,-42,-63,-18,20,0,1],[-26,-30,-52,-11,16,-1,0],
   [-11,-36,-38,-24,15,0,1],[17,-53,-18,-38,18,0,1],[28,-44,-11,-26,21,0,0],
   [37,-38,2,-16,22,0,1],[24,-21,-9,-8,19,-1,1],[29,-9,11,10,17,-1,0]
 ])vane(a,x,y,X,Y,w,q,i)
 for(const [x,y,rot] of [[-53,-18,.17],[9,0,.24]]){
   c.save();c.translate(x,y);c.rotate(rot)
   P('#170f26',black,2,-17,7,[-15,-11,-6,-14,9,-10],[19,-12,24,2,18,8],[4,5,-17,7])
   for(let i=0;i<3;i++){
     const X=i*11-13,Y=2+(i===1?-3:0),hook=17+i*2
     vane(a,X+7,-9,X+4,6,14,i===1?0:-1,i%2)
     P(gradient(X,Y,X+7,Y+hook,'#4b2343','#d17b60','#ffd68e','#fff1cf'),black,1.5,
       X,Y,[X+7,Y-4,X+15,Y+6,X+10,Y+hook],[X+8,Y+6,X+1,Y+10,X,Y+6],[X,Y])
     P(null,'#ffe796',1,X+3,Y,[X+12,Y+3,X+10,Y+hook-2])
     line('#633049',1,X+1,Y+4,X+6,Y+5)
   }
   c.restore()
 }
 light('#1af5d3',4,1,40,27,.11+.13*sq(cos(u)))
 // A heavy angular brow, ventral jaw, swept cheek spines and a hooked
 // beak give the juvenile the same profile as the Sleeper beyond the pass.
 c.save();c.translate(X,Y);c.rotate(.12-.22*wake+.25*wake*Math.atan2(s.y-660,max(130,s.x-215)))
 const blink=wake*(1-step((cos(u*2+.9)-.979)*48))
 const breath=2.4+2.3*sin(u*2.1)+3.8*near
 for(let j=0;j<4;j++){
   c.save();c.translate(-19,-13+9*j);c.rotate(.25*wake-j*.21+.03*sin(u*3+j))
   const r=79-8*j
   P(gradient(-r,-51,0,8,sun,'#bc4741','#4b1a36','#120c29'),black,2,
     9,-10,[-27,-12,-58,-36,-r,-55+7*j],[-r+5,-35,-54,-2,5,12],[9,-10])
   P(null,gold,1.6,1,-11,[-35,-15,-r,-55+7*j])
   for(let i=0;i<4;i++){
     const f=i/4,dx=-r*f,dy=(-52+7*j)*f*f-8
     vane(a,dx+6,dy+6,dx-r*.27,dy-9-f*10,14-8*f,1,i%2)
   }
   c.restore()
 }
 c.save();c.translate(7,10);c.rotate(breath*.021)
 P('#29162f',black,2,-16,5,[19,9,43,4,62,6],[54,16,33,19,8,15],[-16,5])
 P(null,fire,1.4,5,15,[37,21,55,12,60,7])
 for(let i=0;i<7;i++){
   const x=5+7*i
   poly(i%2?'#e1794a':sun,black,x,11,x+4,4-i%3,x+5,10)
 }
 c.restore()
 P(gradient(-6,-32,16,29,'#fd8e4c','#72355c','#311735','#0b0921','#341431'),black,3,
  -46,-8,[-21,-29,-3,-39,25,-19],[42,-15,57,-8,68,1],[76,8,74,20,66,28],
  [65,9,43,7,33,12],[19,16,-5,8,-16,20],[-30,26,-39,21,-55,27],[-45,8,-35,6,-46,-8])
 // Bite and nose slits
 for(let i=0;i<6;i++){
   const x=19+7*i,y=11+2*sin(i)
   P(i%2?'#df9259':'#ffeda5',black,.85,x,y,[x+5,y+1],[x+6,y+7+i%3*2],[x+2,y+5,x,y])
 }
 P('#0d091c',gold,1,47,-3,[57,-2,61,3],[55,0,47,1,47,-3])
 P(null,sun,1.8,-3,-29,[22,-24,33,-14,43,-13],[61,-6,74,-2,72,15])
 P('#e07342',null,0,41,-12,[59,-8,69,3],[59,-3,53,-3,51,-4],[44,-6])
 for(const args of [
   [-13,-22,-54,-45,21,1,0],[1,-25,-27,-55,17,1,1],[7,-26,-23,-39,16,0,1],
   [-13,-16,-55,-31,23,0,1],[-21,-6,-61,-19,21,0,0],[-22,6,-62,14,17,0,0],
   [-19,14,-55,31,15,1,0],[-10,9,-42,24,12,0,1],[-1,10,-29,22,10,0,0],
   [2,-21,31,-17,12,1,1],[15,-19,45,-10,8,0,0],[28,-11,50,-4,8,1,1],
   [36,3,58,5,7,0,1],[23,7,41,9,6,1,0]
 ])vane(a,...args)
 // Eye socket recedes into the shadow under the supraorbital plate.
 P('#08071d',black,2,-25,-14,[-9,-20,16,-13,29,2],[9,11,-10,9,-25,-14])
 c.save();c.scale(1,.08+.92*blink)
 P(gradient(0,-10,0,8,'#b02a12','#ff8b20','#ffda37','#fffcc4'),'#bb5029',1.3,
   -10,-9,[2,-10,14,-5,22,3],[9,8,-2,6,-10,-9])
 const look=3*Math.tanh((s.x-225)/210)
 P('#170912','#9e3e1c',.8,5+look,-8,[9+look,-5,9+look,2,6+look,6],[2+look,1,3+look,-5,5+look,-8])
 oval(ivory,10+look,-3,1.5,1.5)
 c.restore()
 light('#ff610f',5,-1,35,21,.54*blink)
 glint('#ffdf51',10+look,-3,.49*blink,.83)
 P(null,'#bd4b30',1.35,-17,-9,[1,11,10,7,24,4])
 P(null,'#ff9041',1,-10,-1,[-3,9,5,10,12,8])
 vane(a,5,-17,-43,-34,13,0,0)
 P(null,'#df6b39',1.35,-20,-16,[4,-15,16,-8,26,-1])
 P('#673355',black,1.1,-22,-13,[1,-22,13,-17,26,-4],[7,-15,-4,-10,-22,-13])
 P(null,'#ffa15d',1,-19,-14,[-1,-18,16,-14,26,-4])
 for(let i=0;i<4;i++)line(i===1?fire:'#97394a',1.2,-24+6*i,1+i,-28+6*i,8+i)
 c.restore();c.restore()
}

// The keeper's twin flashes travel along the calf's lateral line, then
// come back to the keeper's crystals. Its markings are laid out by hand
// along the shoulder, the arch of the back and the tailstock.
function whaleAnswer(a,t,s){
 const {c,oval,line,poly,light,gradient,glint}=a,P=pen(c)
 const p=frac(t/15)*15,u=(p-8)*T/15,r=t*1.73
 const x=1003-87*cos(u),y=606-67*sin(u)+20*sin(r-.6)
 const near=step(1-hypot(s.x-x,s.y-y)/390)
 const reply=d=>step(1-abs(p-7.86+d)*2.65)+step(1-abs(p-8.92+d)*2.65)
 const flame='#ffbd66',blue='#98dcfa',rose='#ff9983',dark='#070c26',wine='#493563',star='#f8e7b9'
 c.save();c.translate(x+54*near,y+62*Math.tanh((y-s.y)/82)*near);c.rotate(.13*cos(u)+.11*sin(r));c.scale(1.17,1.17)
 const tail=31*sin(r-1.08),h=tail*.42
 const gleam=gradient(-126,-36,64,-24,ivory,'#feb494','#ae80b4','#ffc69b','#d9e3fe')
 function splinters(col,marks){
    for(const [x,y,w,H] of marks)poly(col,null,x,y,x+w*.42,y-H*.52,x+w,y+H*.31,x+w*.27,y+H*.51)
 }
 // Long, scalloped pectorals. The leading-edge tubercles are part of
 // the contour. The lighter underside rolls into view on the upstroke.
 function flipper(x,y,angle,k,back){
    const f=sin(r-.72+back*.8),ax=41+9*cos(r-.54),ay=89+4*f
    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k*(.95+.10*f))
    P(gradient(-17,27,26,42,'#c5ceff','#3b448c','#121435','#11132e','#4e3770'),dark,1.85,
      -11,-3,[-19,4,-17,13,-17,18],[-21,23,-16,26],[-18,32,-14,34],[-15,40,-10,43],
      [-11,51,-6,53],[-6,57,-2,59],[8,75,29,86,ax,ay],
      [26,73,20,57,17,42],[18,39,16,35],[16,27,11,12,16,5],[10,-8,-3,-9,-11,-3])
    P(gradient(-11,51,7,42,star,'#c4d2fc','#777ab5','#404583'),null,0,-16,11,
      [-9,18,-7,44,2,47],[0,48],[4,52,4,54],[7,52],[15,75,ax,ay],
      [13,80,1,67,-5,56],[-8,53],[-7,50],[-12,42,-11,36],[-16,33,-16,11])
    P('#394282',null,0,-12,2,[1,-8,11,-1,12,3],[3,4,4,12,2,17],[-2,18],[-2,10,-7,7,-12,8])
    P('#8f83b6',null,0,-12,3,[-7,-1,0,-4,10,0],[4,-1,-3,0,-5,3])
    P('#221c47',null,0,6,20,[15,40,12,60,ax,ay],[15,76,5,42,6,20])
    P('#6c578c',null,0,12,26,[20,61,22,68,ax,ay],[33,86,17,68,12,26])
    P(null,'#84accf',1,-13,18,[-12,37,0,62,16,72])
    P(null,'#f3d9c0',1.2,-16,25,[-8,65,27,86,ax,ay])
    splinters('#919fc5',[[-9,12,5,2],[-7,15,3,2],[-10,21,3,3],[-1,24,4,2],[4,18,2,2],[3,30,3,3],[-2,34,5,3],[1,36,3,2],[5,44,4,2],[6,48,1,1],[9,52,4,3],[8,55,2,1],[12,61,4,2]])
    for(let j=0;j<6;j++){
      let X=-16+j*j*.59,Y=17+j*8
      line('#493d69',.74,X,Y+2,X+3,Y+3,X+5,Y+2)
      oval(j%2?star:'#d7e5ff',X,Y,1.55,1.03,null,0,.6)
    }
    if(!back)glint(blue,-10,14,.3+.2*f,.54)
    c.restore()
 }
 light('#5363d7',-16,-10,203,98,.21)
 flipper(-55,19,.43+.42*sin(r+.6),.85,1)
 // Opposed lobes twist around the moving tailstock. The near lobe
 // briefly hides the edge of the far one at the end of the downbeat.
 c.save();c.translate(117,tail);c.rotate(.49*sin(r-1.57))
 for(const f of [-1,1]){
    c.save();c.scale(f>0?1:.89,f*(1+.23*cos(r-1.27)*f));c.rotate(f<0?.32:-.12)
    P(gradient(-8,11,26,20,'#78618e','#282464','#121a46','#504b88','#9783a7'),dark,2,
      -10,-6,[-2,-12,14,-11,20,-5],[20,7,28,11,27,19],[33,27,36,33,40,45],
      [28,36,9,36,2,26],[-6,21,-12,6,-10,-6])
    P('#8793c2',null,0,-7,5,[-4,22,2,30,17,33],[11,25,15,28],[11,26,2,17,0,10],[1,16],[-6,5])
    P('#24234a',null,0,3,5,[23,10,19,27,39,44],[14,34,11,21,3,5])
    P(null,'#9181b8',1,10,4,[20,11,19,27,32,36])
    P(null,f>0?rose:blue,1.4,-5,-7,[6,-11,17,-6,20,-5],[20,9,30,14,27,19],[35,29,35,35,40,45])
    P(null,'#fee3ce',1.1,3,27,[15,36,29,35,40,45])
    splinters('#c3c4df',[[6,21,4,3],[5,14,3,3],[1,9,4,2],[13,25,3,1.8],[12,17,2,2],[14,6,3,2],[17,21,1.5,1]])
    c.restore()
 }
 c.restore()
 // Dorsal contour, elbow of the jaw, shoulder, tailstock and raised blowholes.
 const indigo=gradient(0,-43,-5,24,'#9f7598','#433b80','#172858','#0c1234','#060b20','#252454')
 P(indigo,dark,2.4,-141,-8,[-143,-14,-136,-17,-128,-19],[-103,-26,-78,-28,-58,-36],
  [-54,-41,-49,-39,-46,-38],[-42,-40,-37,-39,-35,-38],[-12,-44,4,-40,22,-36],
  [38,-35,45,-35+h*.12,51,-44+h*.12],[58,-44+h*.12,56,-39+h*.12,53,-34+h*.12],
  [58,-28+h,101,tail-7,120,tail-8],[125,tail-1,120,tail+8],
  [82,tail+10,61,h+15,32,31],[7,42,-25,47,-46,40],[-91,34,-117,21,-139,0],[-141,-8])
 c.save();c.clip()
 // A shallow layer of indigo watercolour, then broken violet and
 // vermilion cloudbanks. Their points follow the curve of the entire back.
 P('#2d2564',null,0,-131,-17,[-84,-23,-62,-12,-12,-31],[19,-42,82,h-6,119,tail-7],
    [96,tail+7,71,h-4,51,h+6],[13,13,26,-17,-23,-7],[-62,9,-74,-8,-131,-17])
 P('#535295',null,0,-138,-11,[-128,-25,-93,-22,-85,-33],[-83,-26],[-57,-29,-45,-40,-14,-32],
    [13,-29,45,h-22,63,h-29],[55,h-15,34,-16,14,-20],[-19,-28,-42,-11,-66,-20],[-61,-15],
    [-81,-21,-100,-11,-111,-17],[-116,-14],[-125,-13])
 P('#313775',null,0,-123,-15,[-90,-21,-87,-29,-57,-27],[-63,-24],[-34,-24,-14,-37,15,-27],
    [3,-26],[-9,-18,8,-16,24,-14],[-34,-21,-18,-6,-57,-17],[-87,-10,-91,-22,-123,-15])
 P('#695399',null,0,-85,-12,[-55,-8,-14,-27,12,-19],[4,-17],[-22,-18,-34,-4,-59,-9],
    [-51,-6],[-78,-8,-85,-12])
 P('#ae7295',null,0,-60,-8,[-42,-15,-18,-19,-9,-16],[-17,-14],[-10,-14,-39,-10,-45,-9],[-35,-11])
 P('#644e94',null,0,-8,-20,[12,-17,30,-4,55,h-10],[81,h-15,90,tail-7,114,tail],
    [86,tail-2,86,h-4,68,h-5],[78,h-1],[58,h-6,29,11,7,-6],[14,-6],[-2,-14])
 P('#9284bf',null,0,18,-17,[43,-9,67,h-15,90,tail-5],[69,h-10,66,h-7,62,h-9],[66,h-7],
   [51,h-9,39,-3,18,-17])
 P('#110d2b',null,0,-123,-8,[-103,2,-75,-11,-50,-2],[-57,0],[-49,4,-30,-3,-3,7],
   [21,17,64,h-6,125,tail+2],[100,tail+28,7,36,-54,26],[-112,22,-123,-8])
 P('#322258',null,0,-80,3,[-51,-3,-36,1,-24,5],[-36,4],[-63,14,-80,3])
 P('#55396c',null,0,23,11,[41,6,59,h+6,83,tail+6],[68,h+9,56,h+11,23,11])
 splinters('#8973af',[[-128,-12,12,3],[-109,-20,10,3],[-88,-18,8,2],[-76,-17,8,4],[-70,-26,6,2],[-52,-24,12,2],[-34,-28,15,2],[-27,-25,8,2],[-8,-29,7,3],[8,-20,18,3],[0,-14,8,3],[7,-6,12,3],[21,-3,12,4],[33,-5,7,2],[57,h-4,17,2],[69,h-11,13,3],[89,tail-7,11,2]])
 splinters('#c0a0bf',[[-119,-21,12,1.6],[-91,-25,8,2],[-70,-32,12,1],[-53,-10,6,1.5],[-34,-14,5,2],[-19,-14,8,2],[-21,-10,4,2],[1,-22,11,2],[4,-13,6,1],[34,-11,12,1],[65,h-8,12,2]])
 for(const [x,y,w,H,col] of [[-104,-17,25,12,'#1ba5fe'],[-56,-18,21,15,'#5793ff'],[-24,-13,42,15,'#ff9f71'],[-2,-22,22,14,'#9559ff'],[30,-8,26,14,'#b984ef'],[68,h-10,24,10,'#59b5fb']]){
   light(col,x,y,w,H,.46)
 }
 // Several deliberate clusters of pinpricks pick up the colour of the
 // passing nebula. No scintillation on the dark side of the jaw.
 for(const [X,Y,k] of [[-111,-12,1],[-91,-22,.72],[-63,-18,.7],[-39,-12,1.05],[-24,-22,.71],[-9,-13,.86],[8,-21,.77],[21,-5,.87],[42,-10,.76],[61,h-9,.62],[88,tail-6,.53]]){
   for(const [j,[dx,dy,r]] of [[-9,-3,.76],[-7,3,.67],[-5,-1,1.15],[0,1,.85],[3,-3,.47],[7,2,.7],[10,3,.5],[9,6,.65],[-4,5,.46],[4,6,1.2],[8,8,.55],[9,11,.44]].entries()){
      const dx1=dx*k,dy1=dy*k
      oval([blue,star,'#d2b1ff','#fbf7d4'][j%4],X+dx1*cos(X)-dy1*sin(X),Y+dy1*cos(X)+dx1*sin(X),r*k,.94*r*k)
   }
 }
 c.restore()
 P(null,gleam,1.4,-140,-12,[-136,-21,-97,-20,-57,-36],[-50,-40,-49,-39,-46,-38],[-43,-40,-38,-39,-35,-38],[-12,-44,3,-40,22,-36],
   [38,-35,45,-35+h*.12,51,-44+h*.12],[58,-44+h*.12,56,-39+h*.12,53,-34+h*.12],
   [58,-28+h,101,tail-7,120,tail-8])
 P(null,'#51639a',1,45,-30+h*.15,[58,-25+h,102,tail-2,113,tail-4])
 P(null,'#fab99b',1,-121,-18,[-102,-21,-73,-25,-55,-34])
 P(null,'#24224c',1.5,-57,-34,[-51,-37,-48,-35,-43,-35])
 // Rounded chin, ventral pleats and short mottled scars under the lip.
 P(gradient(-76,0,-84,37,'#110e2a','#564772','#beb1bd','#ffcc9a'),dark,1.6,
  -141,-6,[-122,0,-102,4,-78,5],[-51,17,-7,13,20,14],[49,13,65,h+10,92,tail+7],
  [60,h+15,45,24,26,33],[-2,47,-33,47,-57,38],[-101,27,-126,17,-141,-6])
 c.save();c.clip()
 for(let j=0;j<11;j++){
   const f=j/11,X=-136+14*f,Y=-2+13*f
   const endX=42-58*f
   P(null,j<5?'#251738':'#594977',1.18,X,Y,[-87,11+20*f,-16,26+28*f,endX,15+27*f])
   P(null,j<5?'#a58eb2':'#ecd6c8',.72,X,Y+1.18,[-87,12+20*f,-16,27+28*f,endX,16+27*f])
 }
 c.restore()
 P(gradient(0,10,40,h+24,'#17112d00','#161333ba','#111328'),null,0,1,12,
   [30,13,50,10,77,tail+6],[51,h+14,37,29,20,36],[15,31,9,23,1,12])
 P(null,'#eec99c',1.5,-134,3,[-112,26,-69,32,-49,40],[-27,45,-11,45,8,41])
 P(null,'#110e25',2.8,-141,-6,[-110,2,-100,1,-81,4],[-66,5,-55,10,-46,9])
 P(null,rose,.9,-141,-7,[-111,-1,-102,1,-79,3],[-59,7,-52,8,-44,8])
 // A finely rimmed, hooded eye below the temple.
 const blink=1-step((cos(2*u-.88)-.978)*50)
 P('#0c0a20',null,0,-82,2,[-70,-12,-56,-5,-43,-2],[-54,-2,-68,12,-82,2])
 P(null,'#977aaa',1,-82,0,[-74,-8,-62,-8,-53,-4])
 c.save();c.translate(-68,0);c.scale(1,.12+blink*.88)
 P('#db924c','#452346',1,-8,1,[-3,-6,6,-5,9,0],[3,5,-3,6,-8,1])
 oval('#090c26',-1,0,4.2,4.1);oval(blue,-3,-1,1.4,1.5);oval(star,1,1,.62,.62)
 c.restore()
 P(null,'#d28e83',.97,-76,3,[-67,9,-56,1,-54,1])
 P(null,'#95608c',.86,-66,7,[-60,6,-55,3,-51,3])
 flipper(-30,12,-.62+.48*sin(r-.72),1,0)
 for(const [j,[X,Y]] of [[-111,-15],[-79,-18],[-46,-12],[-18,-17],[7,-9],[29,-15],[55,h-8],[82,tail-5]].entries()){
   const k=reply(j*.04)
   oval('#ffd7ae',X,Y,1.36,1.36)
   light(flame,X,Y,31,22,k*.83)
   glint(ivory,X,Y,.19+.16*near+.14*sin(r+4*j)+k*.69,j%3===0?1.4:.76)
 }
 glint(flame,-67,1,.43*reply(0))
 c.restore()
}

