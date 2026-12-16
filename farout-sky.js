// Far Out living sky (made by Ayden). Draws the map + animated creatures for a given altitude.
function farOutSky(sky,im){
const c=sky.getContext('2d'),{sin,cos,PI}=Math,sprites={}
let W,H,X,Y,t
function horizon(g,phase){
 const {sin,cos,hypot,atan2,exp,abs,max,min,PI,floor}=Math
 const image=g.createImageData(160,96),p=image.data,t=phase*2*PI
 const pal=[[33,7,69],[89,15,135],[169,24,146],[238,40,93],[255,82,41],[255,143,42],[255,203,75],[255,240,147],[255,255,239]]
 for(let j=0;j<96;j++)for(let i=0;i<160;i++){
 let u=i-79.5,v=j-47.5,x=.976*u-.218*v,y=.218*u+.976*v,r=hypot(x,y),a=atan2(y,x)
 let k=4*(j*160+i),light=0,alpha=0
 function add(b,o){if(b>light)light=b;alpha=max(alpha,min(1,o))}
 let ring=r-18,noise=sin(3*a+.42*r-t)+.53*cos(7*a+.9*r-2*t)+.28*sin(13*a+.75*r-3*t)
 if(r<17.6){p[k]=2;p[k+1]=1;p[k+2]=12;p[k+3]=255}
 else{
 let h=exp(-ring*.086)
 add(1.3+1.4*h+noise*.33,h*1.45*min(1,(48-abs(v))/10))
 if(ring<13){
 let rim=exp(-abs(ring-1)*.26)
 add(1.8+5*rim+noise*.65+.7*cos(r*3-a*2+t)-.85*sin(a),.95-r /100)
 }
 if(ring<1.1)add(7.8+.3*sin(a*4-t),1)
 }
 // The back of the disk arcs over the shadow, with a fainter lower image.
 let d=hypot(x,y/(y<0?.84:.69))
 if(r>17.6&&d<43){
 let f=exp(-abs(d-24)*.2)
 add(f*5.9+1.2+noise*.65+.73*sin(2.4*d+3*a-2*t)-sin(a),f)
 }
 // Inclined Keplerian bands, with the near edge crossing the silhouette.
 let q=(y+1.3)/.244,R=hypot(x,q),b=atan2(q,x)
 if(R>20 && R<76 && (q>=0&&(r>17.6||y<8)||r>20)){
 let z=(R-20)/56
 let w=sin(.7*R+2*b-2*t)+.65*sin(1.63*R+4*b-3*t)+.44*sin(2.45*R+8*b-5*t)+.25*cos(3*R+17*b-7*t)
 let strength=(1-z)*7.6+.64+1.07*w-.68*cos(b)
 add(strength,(1-z)*2.1+w*.17)
 }
 let near=y-4.6+.00098*x*x+.52*sin(x*.1+t)
 if(abs(near)<7&&abs(x)<68){
 let s=exp(-abs(near)*.65)*max(0,1-(x/70)**4)
 add(1+8.5*s+.35*sin(.39*x-5*t),s*1.95)
 }
 if(alpha>0){let color=pal[min(8,max(0,floor(light+.4)))];p[k]=color[0];p[k+1]=color[1];p[k+2]=color[2];p[k+3]=max(p[k+3],255*alpha)}
 }
 g.putImageData(image,0,0)
}

const disks=[];
function cut(k,x,y,w,h,poly){
let a=document.createElement('canvas');a.width=w;a.height=h;let g=a.getContext('2d')
if(poly){g.beginPath();for(let i=0;i<poly.length;i+=2)g.lineTo(poly[i]-x,poly[i+1]-y);g.closePath();g.clip()}
g.drawImage(im,-x,-y)
let d=g.getImageData(0,0,w,h),p=d.data
for(let i=0;i<p.length;i+=4)if(p[i]<22&&p[i+1]<24&&p[i+2]<86&&p[i+2]>p[i]+12)p[i+3]=0
// Far Out fix: also clear the dark space background that touches the edges, so sprites don't show a box.
{const dark=i=>p[i+3]===0||(p[i]+p[i+1]+p[i+2]<170&&p[i+2]>=p[i]-4&&p[i+2]>=p[i+1]-10),seen=new Uint8Array(w*h),st=[]
for(let x=0;x<w;x++)st.push(x,(h-1)*w+x);for(let y=0;y<h;y++)st.push(y*w,y*w+w-1)
while(st.length){const q=st.pop();if(seen[q])continue;seen[q]=1;const i=q*4;if(!dark(i))continue;p[i+3]=0;const x=q%w,y=(q/w)|0
if(x>0)st.push(q-1);if(x<w-1)st.push(q+1);if(y>0)st.push(q-w);if(y<h-1)st.push(q+w)}}
g.putImageData(d,0,0);sprites[k]=a}
function show(k,x,y,w,r=0,hue=0){let a=sprites[k],h=w*a.height/a.width;c.save();c.translate(x|0,y|0);c.rotate(r);if(hue)c.filter='hue-rotate('+hue+'deg)';c.drawImage(a,-w/2,-h/2,w,h);c.restore()}
function dot(x,y,r,col){c.fillStyle=col;c.fillRect(Math.round(x-r),Math.round(y-r),r*2,r*2)}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function rnd(i){let a=sin(i*132.73)*43758.54;return a-Math.floor(a)}

const cache={},sizes={"kraken":128,"whale":128,"iris":96,"aliens":64,"pilot":64,"cow":64}
function actor(k,x,y,w,mirror=false,hue=0,variant=0){
let entry=cache[k+variant]??={canvas:document.createElement('canvas')},a=entry.canvas
if(!entry.ctx){a.width=a.height=sizes[k];entry.ctx=a.getContext('2d')}
let tick=Math.floor(t*12+variant*7)%48,look=Math.round(Math.tanh((Y-y)/95)*6)/6
if(tick!==entry.tick||look!==entry.look){drawActor(entry.ctx,k,tick/48,look,variant);entry.tick=tick;entry.look=look}
c.save();c.translate(Math.round(x),Math.round(y));if(mirror)c.scale(-1,1)
if(hue)c.filter='hue-rotate('+hue+'deg)'
c.drawImage(a,-w/2,-w/2,w,w);c.restore()
}
const tiles=new Map(),field=Float32Array.from({length:65536},(_,i)=>rnd(i+23))
function noise(x,y){
let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
u*=u*(3-2*u);v*=v*(3-2*v)
let k=i+j*257
return ((1-u)*field[k&65535]+u*field[(k+1)&65535])*(1-v)+v*((1-u)*field[(k+257)&65535]+u*field[(k+258)&65535])}
function dust(x,y){let z=0;for(let i=0,a=.51;i<6;i++,a*=.53){z+=a*noise(x,y);let h=x*1.78-y; y=x+y*1.78;x=h}return z}
function mist(idx){
let key=W+'_'+idx
if(tiles.has(key))return tiles.get(key)
let a=document.createElement('canvas');a.width=Math.ceil(W/2);a.height=128
let g=a.getContext('2d'),d=g.createImageData(a.width,128),p=d.data
for(let j=0;j<128;j++){
let h=idx*256-j*2,m=sin((h-590)*.0071)*181+44*sin(h*.016),q=.5+.5*sin(h*.005+1),heat=Math.exp(-(((h-1470)/220)**2)),fade=Math.min(1,Math.max(0,(h-115)/620))
for(let i=0;i<a.width;i++){
let x=i*2-X,k=4*(j*a.width+i),u=x/122,v=h/119
let f=dust(u,v),l=dust(u+3*f,v+2*f)
let dist=Math.abs(x-m+240*(f-.5)+90*(l-.5)),r=Math.exp(-dist/105)
let z=fade*(.26+r*1.6)*Math.max(0,1.8*l+.9*f-.88)**2
let ridge=Math.exp(-dist/19)*fade*Math.max(0,l-.38)
let hot=heat*.9+(1-heat)*q
p[k]=5+fade*3+z*(21+147*hot)+ridge*145
p[k+1]=6+z*(28+45*(1-q))+ridge*92
p[k+2]=32+fade*6+z*(167-120*heat)+ridge*173
p[k+3]=255
}}
g.putImageData(d,0,0)
if(tiles.size>23)tiles.delete(tiles.keys().next().value)
tiles.set(key,a);return a}
function render(score,time,rocket=false){
t=time;W=sky.width;H=sky.height;X=W/2;Y=Math.round(H*(window.FAR_OUT_ROCKET_Y||.5));c.imageSmoothingEnabled=false
let s=score,base=Math.round(Y+s),L=Math.min(X*.65,280),b=sin(t*1.6)*5
for(let i=Math.ceil((base-H)/256);i<=Math.ceil(base/256);i++)c.drawImage(mist(i),0,base-i*256,Math.ceil(W/2)*2,256)
if(base-560<H){let g=c.createLinearGradient(0,base-550,0,base+165)
for(let [a,col] of [[0,'#06134800'],[.45,'#084392af'],[.8,'#1764cb'],[1,'#1887ed']])g.addColorStop(a,col)
c.fillStyle=g;c.fillRect(0,base-550,W,900)}
for(let i=0;i<W*H/275;i++){
let x=rnd(i+315)*W,y=(rnd(i+71)*H+s*(.38+i%4*.13)+t*(i%3))%H
c.globalAlpha=(.63+.34*sin(t*2+i))*Math.min(1,Math.max(0,(base-y+60)/360))
dot(x,y,i%14?.6:1,i%3?'#b9dfff':'#ffb6fc')
if(i%46===0){glow(x,y,11,'#678dffac');dot(x,y,1.45,'#fff');c.fillRect(x|0,y-4|0,1,9);c.fillRect(x-3|0,y|0,7,1)}
}c.globalAlpha=1
// Drift Atlas creatures, ships and worlds placed along the whole map (drift.js). A new lineup of designs each day.
if(window.FODrift)window.FODrift.map(c,base,t,Math.floor(Date.now()/86400000)%3)
// Small asteroids drifting through the gaps (same spots every game; they drift one way and spin the way they roll).
{const B=260
for(let i=Math.floor((base-H-120)/B);i<=Math.ceil((base+120)/B);i++){let d=i*B;if(d<760)continue
let j=i*13,vx=(rnd(j+6)-.5)*10,x=(((rnd(j+1)*.86+.07)*W+vx*t)%W+W)%W,y=base-d-rnd(j+2)*B+sin(t*.6+j)*4,w=(14+rnd(j+4)*16)
if(sprites.rock)show('rock',x,y,w,t*(.2+rnd(j+8)*.4)*(vx>0?1:-1)+j)}}
function belt(x,y,rx,ry,tilt,start,end,count,size,seed){
for(let i=0;i<count;i++){
let a=start+(end-start)*(i+.6*sin(t*.45+i))/count,u=rx*cos(a),v=ry*sin(a),j=seed+i*7
let dx=x+u*cos(tilt)-v*sin(tilt)+16*rnd(j),dy=y+u*sin(tilt)+v*cos(tilt)+26*(rnd(j+2)-.5)
let w=(.08+rnd(j+6)**4)*size
if(w>7)show('rock',dx,dy,w,i+t*.13)
else dot(dx,dy,.6+w*.12,i%2?'#dd998c':'#8794cb')
}}
function world(k,x,y,r,col){
glow(x,y,r*1.65,col)
c.save();c.beginPath();c.arc(x,y,r,0,PI*2);c.clip()
show(k,x,y,r*2.14)
let g=c.createRadialGradient(x-r*.29,y-r*.45,r*.33,x-r*.29,y-r*.45,r*1.47)
g.addColorStop(0,'#20165700');g.addColorStop(.52,'#240c4d44');g.addColorStop(1,'#070836ee')
c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
if(base-350<H){
for(let j=0;j<9;j++){let x=(j*194+t*(4+j))%(W+300)-150;c.globalAlpha=.38+j*.057;cloud(x,base-245+j*49,96+24*j)}
c.globalAlpha=1
for(let i=-1;i<W/520+1;i++)c.drawImage(im,0,1952,724,220,i*520,base+149,521,158)
let g=c.createLinearGradient(0,base+126,0,base+207);g.addColorStop(0,'#167be700');g.addColorStop(.3,'#187de7');g.addColorStop(1,'#167be700');c.fillStyle=g;c.fillRect(0,base+126,W,81)
c.fillStyle='#050631';c.fillRect(0,base+307,W,H)
tower(X-L,base+74);glow(X-L,base-23,14,'rgba(255,50,50,'+(.55+.45*sin(t*4))+')')
for(let j=0;j<W/3;j++)if(sin(t*3+j*38)>.78)dot(j*3,base+199+rnd(j)*50,1,'#fff392')}
if(base-2460<H&&base>570){
let u=X+L*.82,v=base-1536+b
glow(u,v,158,'#3398ff60')
show('station',u,v,213,.14+.03*sin(t))
c.beginPath();c.moveTo(u-42,v+15);c.quadraticCurveTo(u-96,v+51,u-60,v+94-b);c.strokeStyle='#aec5eb';c.lineWidth=1.5;c.stroke()
actor('pilot',u-56,v+99-b,78)
show('sat',X-L*.91,base-322+b,66,-.35+.2*sin(t))
show('sat',X+L*.32,base-2106+b,39,.6)
}
if(base-3960<H&&base>1980){
let u=X-L-18,v=base-2913,r=134
world('moon',u,v,r,'#96c9ffc4')
show('lander',u-8,v-r-24,79)
c.fillStyle='white';c.fillRect(u+39,v-r-32,2,42)
for(let j=0;j<28;j++){c.fillStyle=j<5?'#b4083b':'#ff3844';c.fillRect(u+40+j,v-r-31+sin(j*.25-t*5)*2,1,14)}
show('sat',u+107,v+132+b,48,.52)
{let f=(t*.09)%1;c.globalAlpha=Math.min(1,Math.sin(Math.PI*f)*2.2);show('comet',X+L*.78+130-260*f,v-97-85+170*f,113);c.globalAlpha=1}
}
if(base-5520<H&&base>3240){
let u=X+L+18,v=base-4320,r=133
belt(u,v,254,68,-.54,2.02,4.52,88,22,317)
world('mars',u,v,r,'#ff4324c0')
for(let j=0;j<2;j++){let a=t*.32+j*3.14,dx=cos(a)*177,dy=sin(a)*169;show('rock',u+dx,v+dy,27+14*j,a)}
// rover drives back and forth over the hill: it turns to face the way it's going, and the wheels roll with the ground
let a=.25*sin(t*.5)-.22,goingRight=cos(t*.5)>0;c.save();c.translate(u,v);c.rotate(a);c.save();if(goingRight)c.scale(-1,1);show('rover',0,-r-14,80);c.restore()
for(let j=-1;j<=1;j++){dot(j*23,-r-6,5,'#31294a');lineWheel(j*23,-r-6,a*(r+6)/5)}c.restore()
}
if(base-7080<H&&base>4470){
let x=X-L-27,y=base-5610
glow(x,y,230,'#2afee891')
belt(x,y,313,136,-.37,-1.8,.28,85,21,179)
c.save();c.translate(x,y);c.rotate(-.03);c.scale(294/386,294/386);c.translate(-193,-195);c.beginPath();c.moveTo(0,4);c.bezierCurveTo(92,-4,177,36,222,109);c.bezierCurveTo(406,86,447,143,250,228);c.quadraticCurveTo(242,328,125,390);c.lineTo(0,313);c.closePath();c.clip();c.drawImage(sprites.gas,0,0);c.restore()
belt(x,y,312,136,-.37,.28,2.3,100,37,12)
let u=X+L*.91,v=base-6480+b
let g=c.createLinearGradient(0,v,0,v+162);g.addColorStop(0,'#ccff74c9');g.addColorStop(1,'#5bff6200')
c.fillStyle=g;c.beginPath();c.moveTo(u-11,v);c.lineTo(u+11,v);c.lineTo(u+62,v+163);c.lineTo(u-62,v+163);c.fill()
glow(u,v+120,81,'#77ff6838')
actor('cow',u,v+86+26*sin(t*1.7),60);show('ufo',u,v,137)
for(let j=-2;j<=2;j++)dot(u+21*j,v+17-1.3*j*j,2,sin(t*6+j*2)>0?'#fff590':'#39fccc')
}
if(base-9150<H&&base>6120){
let x=X-L*.82,y=base-6690
glow(x,y,170,'#00aaff60')
actor('whale',x,y+b*1.4,235)
for(let j=0;j<2;j++)actor('whale',x+86+j*43,y+57+j*35-b,91-j*25,false,8,j+1)
let u=X+L*.96,v=base-7350
glow(u,v,150,'#ffa4dd65')
actor('iris',u,v,175)
belt(u,v,128,37,-.46,.12,2.99,42,15,460)
let h=base-7890
glow(X-L,h,186,'#bf22ff9e')
actor('kraken',X-L*.91,h+b,249)
belt(X-L,h+46,155,66,-.45,.36,2.74,36,24,71)
let tick=Math.floor(t*12)%48
if(!disks[tick]){let a=document.createElement('canvas');a.width=160;a.height=96;horizon(a.getContext('2d'),tick/48);disks[tick]=a}
let cx=X+L*.83,cy=base-8445
glow(cx,cy,177,'#ff478e70')
c.drawImage(disks[tick],cx-127,cy-77,256,154)
}
// repeating deep-space creatures start after the last hand-placed scene (the map was spread out 3x)
for(let n=Math.max(6,6+Math.floor((s-Y-300-9800)/800));n<=6+(s+Y+300-9800)/800;n++){
let y=base-9800-(n-6)*800,side=n%2?1:-1
if(n===6){
let u=X-L*.88,v=y+5
glow(u,v,138,'#a152ff98')
belt(u,v+5,187,44,.31,-1.4,1.9,60,24,336)
actor('aliens',u,v,155)
for(let j=0;j<3;j++)show('ufo',X+L-j*46,v-178+j*29+b,72-j*16,.24)
}else{
let u=X+side*L,v=y-52
glow(u,v,167,'#9b53ff80')
belt(u,v,204,99,side*.46,.4,3.89,70,25,n*91)
actor(n%3===0?'iris':n%3===1?'kraken':'whale',u,v,225,side>0,n*47,n%9)
actor(n%2?'aliens':'pilot',X-side*L*.74,y+145+b,110,false,n*37)
}}
if(rocket){glow(X,Y+42,38,'#ff6f1488');for(let j=0;j<38;j++){let f=(t*2.8+j/38)%1;dot(X+(rnd(j)-.5)*13*(1-f),Y+29+f*47,3-2*f,f<.35?'#ffffa3':f<.7?'#ff9513':'#ff4422')}
show('rocket',X,Y,32)}
}
function lineWheel(x,y,a){for(let i=-4;i<=4;i++)dot(x+cos(a)*i,y+sin(a)*i,1,"#b5bdde")}
function cloud(x,y,w){
c.save();c.translate(x|0,y|0);c.scale(w/165,w/165)
for(let j=0;j<12;j++){
let r=10+Math.round(19*Math.sin(j*.282)**2+5*Math.sin(j*7)),u=j*12-66
for(let i=-r;i<=r;i+=2){let v=Math.round(Math.sqrt(r*r-i*i)/2)*2
c.fillStyle=i< -r*.78?'#ffbfde':i< -r*.48?'#adbafa':i< -r*.1?'#758fea':i<r*.32?'#495ccd':'#2c429e'
c.fillRect(u-v,Math.round((i-r)*.37)*2,v*2,2)}}
c.restore()}
function tower(x,y){
let draw=(a,b,u,v,k)=>{let n=Math.max(Math.abs(a-u),Math.abs(b-v));for(let i=0;i<=n;i++)dot(x+a+(u-a)*i/n,y+b+(v-b)*i/n,1,k)}
for(let j=0;j<7;j++){let v=-69+j*28;draw(-18,v,18,v+28,'#ed4c34');draw(18,v,-18,v+28,'#942137');for(let i of [-20,20]){draw(i,v,i,v+28,'#51143c');draw(i+2,v,i+2,v+28,'#ff7239')}draw(-24,v,24,v,'#ffba5a');for(let k=-18;k<=18;k+=6)dot(x+k,y+v-2,1,'#fff695')}
draw(0,-95,0,-70,'#ffd392');dot(x,y-95,3,'#ff3030');draw(-19,-45,60,-45,'#ffd453');draw(-19,-43,60,-43,'#bb1834');draw(20,-25,54,-45,'#f94731')
}

cut('rocket',330,1015,60,106);cut('tower',0,1760,182,321,[0,2081,0,1814,78,1809,80,1760,100,1760,109,1860,181,1878,181,1910,119,1910,116,2081])
cut('cloud',165,1757,225,80);cut('station',169,1516,318,198,[169,1610,185,1603,192,1540,276,1540,293,1592,309,1516,353,1516,362,1588,421,1537,486,1559,486,1695,350,1714,208,1714])
;cut('sat',48,1628,104,96);cut('moon',-5,1237,298,310,[0,1237,178,1237,293,1296,293,1502,193,1546,182,1583,0,1583])
cut('lander',24,1123,142,118);cut('mars',459,1137,296,316);cut('rover',575,1078,106,68);cut('gas',0,623,386,390,[0,623,246,623,385,710,385,827,253,884,239,967,116,1011,0,955])
cut('rock',345,843,57,41);;cut('ufo',487,719,216,98);cut('comet',469,574,169,119,[469,676,638,574,638,616,504,693,469,693])

;;

return render
}