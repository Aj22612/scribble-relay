(function(root){
// Far Out "Long Signal" map renderer (from the Far Out Wildlife art pack), plus Ayden's bestiary creatures.
const files=['long-signal','foreground','pioneer','exhaust','swifts','satellite','migration','medusa','manta','visitors','bestiary'].map(k=>'fo-'+k+'.webp')
const {cos,sin,PI,abs,max,min,floor:F}=Math,TAU=2*PI
const frac=a=>a-F(a),unit=x=>min(1,max(0,x)),smooth=x=>unit(x)**2*(3-2*unit(x)),rnd=n=>frac(sin(n*816.15)*94216)
const stops=[[0,'Dawn Pier'],[610,'Cloud Sea'],[1100,'High Blue'],[1650,'Relay Nine'],[2050,'Earthrise'],[2560,'The Tether'],[2920,'Red Limb'],[3450,'The Quarry'],[3850,'The Crossing'],[4280,'The Caldera'],[4750,'Drift Gardens'],[5200,'The Sleeper'],[5600,'Last Light']]
function create(canvas,P,make){
 const c=canvas.getContext('2d',{alpha:false}),glints={}
 P=[P[0],P[1],null,...P.slice(2)]
 const W=724,H=408
 for(let col of ['#ffb34f','#ff7751','#89eeff','#46ffbd','#d1e6ff']){
 let a=make(96,96),b=a.getContext('2d'),g=b.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,col);g.addColorStop(.27,col+'72');g.addColorStop(1,col+'00');b.fillStyle=g;b.fillRect(0,0,96,96);glints[col]=a
 }
 let t,top,dx
 function glow(x,y,size,col,opacity){
 if(y<top-size||y>top+H+size)return
 c.globalAlpha=unit(opacity);c.drawImage(glints[col],x-size,y-size,size*2,size*2);c.globalAlpha=1
 }
 function actor(id,cols,rows,n,x,y,width,flip=1,alpha=1,angle=0){
 let im=P[id],w=im.width/cols,h=im.height/rows,a=width*h/w
 if(y+a<top||y-a>top+H)return
 c.save();c.globalAlpha=unit(alpha);c.translate(x,y);c.rotate(angle);c.scale(flip,1)
 c.drawImage(im,(n%cols)*w,F(n/cols)*h,w,h,-width/2,-a/2,width,a);c.restore()
 }
 function nearPlane(){
 // One continuous transparent horizon. Project the near layer about the camera.
 let scale=1.20,mid=top+204
 c.save();c.translate(362+sin(t*.196)*3.5,mid+sin(t*.23)*2)
 c.scale(1.027,scale)
 let y=F(mid-181)
 c.drawImage(P[1],0,y,724,362,-362,y-mid,724,362)
 c.restore()
 }
 function terrainLight(){
 c.globalCompositeOperation='screen'
 // Reflections are redrawn around the fixed lights at the quay.
 if(top>5500){
 for(let j=0;j<84;j++){
 let y=6076+j*1.11
 let v=sin(j*5.4+t*2)+.45*sin(t*5-j)
 c.globalAlpha=.24*(1+sin(t*2.6-j*.89))*.5
 c.fillStyle='#ffb476';c.fillRect(356+v*13,y,8+9*sin(j*.74+t),1.2)
 }
 c.globalAlpha=1
 glow(362,5924,118,'#ffb34f',.28+.07*cos(t))
 for(let [x,y] of [[205,5747],[173,5761],[259,5945],[469,5945]])glow(x,y,12,'#ff7751',.9*max(0,cos(t*3.6+x))**6)
 }
 if(top>4180){
 for(let j=0;j<6;j++){
 let x=342+22*cos(t*.12+j),y=5786
 c.fillStyle='#ffe19b';c.globalAlpha=(.034+.018*cos(t*.61+j))*smooth((top-4180)/600)
 let z=x-980+j*375+51*sin(t*.13+j)
 c.beginPath();c.moveTo(x,y);c.lineTo(z,4140);c.lineTo(z+100+j*21,4140);c.fill()
 }
 c.globalAlpha=1
 }
 for(let [x,y] of [[454,4296],[675,4140],[21,4606],[534,3306],[609,2311],[207,2324],[440,3620],[543,1638],[643,1552],[308,1692]]){
 let a=max(0,cos(t*(1.4+rnd(x))+y))**10
 glow(x,y,12,'#ff7751',a*.93)
 }
 glow(153,2960,120,'#ffb34f',.24+.11*cos(t*.77))
 glow(596,2532,87,'#ffb34f',.12+.09*sin(t*.98))
 if(top<1840){
 for(let j=0;j<9;j++)glow(540+112*cos(.23*t+j),870+j*41+52*sin(t*.26+j),112,'#46ffbd',.055*(1+sin(.82*t+j)))
 for(let j=0;j<7;j++)glow(25+j*11,173+j*.77,21,'#46ffbd',.12+.12*sin(t*2-j*.59))
 }
 if(top<560){
 // Differential rotation. Arcs brighten and trail off as they orbit into the far side.
 c.save();c.translate(689,344);c.rotate(-.17);c.scale(1,.09)
 for(let j=0;j<56;j++){
 let r=92+j*8.2,ph=TAU*rnd(j)-t*1.24*(161/r)**1.5
 c.lineWidth=1.2+2*rnd(j+35);c.strokeStyle=j%3?'#ffbe58':'#ffe6af'
 c.globalAlpha=.17+.24*rnd(j+15)
 c.beginPath();c.arc(0,0,r,ph,ph+.36+.26*sin(j));c.stroke()
 }
 c.restore();glow(541,360,97,'#ffb34f',.28+.09*cos(t*2.7))
 }
 c.globalCompositeOperation='source-over'
 }
 function creature(){
 if(top<220||top>853)return
 let p=frac(t/6.6),a=p<.024?smooth(p/.024):1-smooth((p-.024)/.048)
 glow(210,725,43,'#ffb34f',(.28+.16*sin(1.51*t))*(1-a))
 if(a>0){
 c.save();c.translate(210,725);c.rotate(.627)
 for(let x=-30;x<=30;x++){
 let h=9*(1-x*x/900),d=h*a
 c.fillStyle='#080915';c.fillRect(x,-h,1.25,d*1.23);c.fillRect(x,h-d*.84,1.25,d*.89)
 c.fillStyle='#784226';c.fillRect(x,-h+d*1.23,1,1)
 }c.restore()}
 }
 // Seven residents per landmark, from high lanes to low lanes.
 const populations=[
 [0,0,1,0,2,2,0],
 [1,0,3,0,2,3,0],
 [3,2,7,3,1,0,2],
 [7,4,2,9,4,7,2],
 [5,7,4,2,9,5,4],
 [9,2,7,6,4,6,2],
 [8,6,13,7,6,9,8],
 [6,7,6,2,8,6,4],
 [5,10,11,5,9,11,8],
 [11,8,12,10,5,8,11],
 [10,11,5,10,8,14,10],
 [12,11,14,12,10,11,5],
 [13,10,14,8,13,5,14]]
 const sizes=[30,79,39,100,43,76,44,69,56,44,33,57,92,82,115]
 const speeds=[52,19,24,46,10,40,31,57,35,43,26,22,24,61,38]
 const cycles=['01232321','1232','0000112321','01233210','001232321000000','012321','001232321','01232231','012321','0012321000','0121','0123','333332100123','012321','0123']
 const hz=[12,16,4,7,4,5,10,8,6,5,9,5,4,8,5]
 function visitors(front){
 populations.forEach((group,z)=>{
 let center=5942-stops[z][0]
 if(abs(center-top-204)>475)return
 group.forEach((id,j)=>{
 let close=j===4||j===5
 if(close!==front)return
 let seed=z*19+j+1,b=rnd(seed),side=(j+z)%2?-1:1
 let w=sizes[id]*(z?1.23:1.08)*[.64,.84,1.14,.69,.97,1,.74][j]
 let base=center+(z?[-149,-105,-63,-12,30,84,141]:[-136,-119,-89,-58,-28,6,-74])[j]
 let r=t*(.87+.29*rnd(seed+83)),phase=b*TAU
 let speed=speeds[id],v=r*speed,amp=14,tilt=0
 if(id===1||id===7)amp=5
 if(id===3||id===13)amp=24
 if(id===11||id===8||id===14)v+=4*sin(r*2+phase)
 if(id===9)v+=23*sin(r*1.25)
 let p=frac((v+64)/(744+w)+ (z?rnd(seed+33):[.23,.81,.57,.68,.28,.19,.29][j]))
 let x=362+side*((744+w)*(p-.5)),y=base+amp*sin(phase+v*.015)
 tilt=side*.012*amp*cos(phase+v*.015)
 if(id===4||id===2||id===6||id===10){
 let a=r*(id===4?.31:id===10?.78:.54)+phase
 x=362-side*(162+86*cos(a)+19*sin(2*a))
 y=base+sin(a)*(id===4?42:26)+6*cos(3*a)
 tilt=id===4?.38*sin(a):.12*cos(2*a)
 if(id===10)y+=8*sin(5*a)
 }
 if(id===12){x+=side*13*sin(1.5*r+phase);tilt+=.07*cos(r)}
 if(id===14)y+=9*sin(r*1.9+phase)
 let seq=cycles[id],n=Number(seq[F(r*hz[id]+b*17)%seq.length])
 if((id===0||id===3||id===13)&&sin(r*1.8+phase)>.66)n=id===13?1:2
 let a=close?.97:j===2?.94:.81
 let d=Math.hypot(x-362,(y-top-192)*.85)
 a*=.22+.78*smooth((d-22)/(w*.56+12))
 actor(10,4,15,id*4+n,x,y,w,side,a,tilt)
 })
 })
 }
 function wildlife(){
 if(top>4380)for(let i=0;i<7;i++){
 let p=frac(t/23+i*.041+.13)
 actor(5,4,3,F(t*12+i*3)%12,854*p-65,5669-i*21+19*sin(t*.68+i*.78),22+i%3*4,1,.92)
 }
 if(top>3090&&top<4600){
 let f=F(t*1.38)%16
 actor(6,3,3,f<=8?f:16-f,1110*frac(t/43+.27)-190,4119+86*cos(.14*t),146,1,1,-.28)
 }
 if(top>1210&&top<2480){
 for(let i=0;i<4;i++){
 let k=F(t*5+i*2)%16,p=frac(t/(24+i*3)+i*.067+.83)
 actor(9,3,3,k<=8?k:16-k,p*1080-180,2008+62*i+58*sin(5*p+i*.15),[164,91,73,55][i],1,.84,-.23)
 }}
 if(top<1730){
 for(let i=0;i<6;i++){
 let p=frac(t/(29+i*2)+i*.161)
 actor(8,3,3,F(t*4+i)%9,100+91*i+32*sin(t*.37+i),1550-p*650,34+9*(i%3),1,.7*sin(p*PI),-.2)
 }
 for(let i=0;i<3;i++){
 let p=frac(t/(i===0?36:39)+[.15,.18,.12][i]),w=[428,216,123][i]
 actor(7,2,4,F(t*(3.6+.22*i)+i)%8,724+w*.5-(724+w)*p,1160+113*i+31*sin(6*p+i),w,-1,[.87,.62,.5][i],.08*cos(6*p))
 }}
 }

 // Bestiary pack: 16 creatures (6 frames each, all facing right). Each lives near one landmark.
 // [row, landmark height, y offset, width, seconds to cross, direction, bob, frames per second]
 const bestiary=[
 [8,0,-150,40,26,1,10,9],      // pelican over the harbor
 [9,610,-110,44,31,-1,12,8],   // winged ram above the clouds
 [3,610,70,52,22,1,4,14],      // rescue helicopter
 [6,1100,-120,36,24,-1,14,10], // blossom fairy
 [11,1100,60,40,28,1,10,9],    // orrery owl
 [10,1650,-90,66,20,-1,18,8],  // frost dragon
 [13,1650,110,42,46,1,6,7],    // spider bot drifting past the relay
 [12,2050,-60,78,60,1,8,5],    // island turtle swimming past Earth
 [1,2050,120,40,34,-1,12,7],   // axolotl
 [4,2560,-40,58,38,1,10,7],    // sea slug along the tether
 [0,2920,-120,58,18,1,6,12],   // fire lion racing past the red planet
 [14,2920,90,44,40,-1,5,8],    // ember scorpion
 [15,3450,40,46,52,1,5,6],     // geode crab in the quarry
 [2,3850,-80,52,21,-1,16,10],  // void bat
 [5,4280,70,50,30,1,6,9],      // lava lizard by the caldera
 [7,5200,-30,58,44,-1,14,6]]   // eye kraken near the sleeper
 function creatures(){
 for(let k=0;k<bestiary.length;k++){
 let [row,stop,dy,w,secs,dir,bob,fps]=bestiary[k]
 let base=5942-stop+dy
 if(base<top-80||base>top+H+80)continue
 let p=frac(t/secs+rnd(k+7)),x=dir>0?-w+(724+2*w)*p:724+w-(724+2*w)*p
 let y=base+bob*sin(t*.9+k)
 let a=1,d=Math.hypot(x-362,(y-top-192)*.85)
 a*=.25+.75*smooth((d-20)/(w*.6+12))
 actor(11,6,16,row*6+F(t*fps+k)%6,x,y,w,dir,a,.04*dir*cos(t*.9+k))
 }
 }
 return function draw(height,time,burn=1,boost=0,ship=true){
 t=time
 let z=unit(height/5600)*5600,off=smooth(z/237)
 let S=canvas.width/W,T=canvas.height/H
 top=5738-z+off*3*sin(t*.37);dx=off*4*sin(t*.245)
 c.setTransform(S,0,0,T,0,0);c.imageSmoothingEnabled=true
 c.fillStyle='#030915';c.fillRect(0,0,W,H)
 c.translate(W/2,H/2);c.scale(1.018,1.018);c.translate(-W/2+dx,-H/2-top)
 let row=F(top)-6;c.drawImage(P[0],0,row,724,420,0,row,724,420)
 terrainLight();creature();wildlife();visitors(false);creatures()
 nearPlane();visitors(true)
 if(ship){
 let x=W/2+off*(2*sin(t*.71)-dx),y=5979-z-31*off+off*1.4*cos(t*1.24)
 let w=33-12*off,h=w*P[3].height/P[3].width
 let l=(9+6*boost)*burn
 if(l>1)c.drawImage(P[4],F(t*15)%8*11,0,11,18,x-w*.157,y-1,w*.314,l)
 c.drawImage(P[3],x-w/2,y-h,w,h)
 }
 c.setTransform(1,0,0,1,0,0)
 }
}
root.Skylane={files,stops,create,async attach(canvas,path='/'){
 let images=await Promise.all(files.map(src=>new Promise((ok,bad)=>{let i=new Image;i.onload=()=>ok(i);i.onerror=bad;i.src=path+src})))
 return create(canvas,images,(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}))
}}
})(globalThis)
