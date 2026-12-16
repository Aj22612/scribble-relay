// Far Out creature drawings (made by Ayden).
// All artwork is drawn on an integer pixel grid. Phase runs from 0 to 1.
function drawActor(ctx,name,phase,look=0,variant=0){
const {sin,cos,round:R,PI,sqrt,max,min,abs}=Math,T=phase*2*PI,N=ctx.canvas.width
const d=ctx.createImageData(N,N),p=new Uint32Array(d.data.buffer)
const ink=0x100930,white=0xfff6ff
function px(x,y,col){x=R(x);y=R(y);if(x>=0&&x<N&&y>=0&&y<N)p[y*N+x]=0xff000000|(col&255)<<16|col&65280|col>>16}
function oval(x,y,w,h,k){for(let i=-Math.floor(h);i<=h;i++){let l=Math.floor(w*sqrt(max(0,1-(i/(h+.35))**2)));for(let j=-l;j<=l;j++)px(x+j,y+i,k)}}
function line(x,y,u,v,r,k){let n=max(1,Math.ceil(Math.hypot(u-x,v-y)));for(let i=0;i<=n;i++)oval(x+(u-x)*i/n,y+(v-y)*i/n,r,r,k)}
function gem(x,y,r,k){line(x-r,y,x+r,y,0,k);line(x,y-r,x,y+r,0,k);px(x,y,white)}
function ball(x,y,w,h,a){oval(x,y,w+1,h+1,ink);oval(x,y,w,h,a[0]);oval(x-1,y-1,w-1,h-1,a[1]);oval(x-w*.13,y-h*.25,w*.81,h*.69,a[2]);oval(x-w*.26,y-h*.45,w*.56,h*.41,a[3]);oval(x-w*.35,y-h*.59,w*.22,h*.12,a[4])}
const grape=[0x290851,0x531290,0x8021c0,0xb24cea,0xf1a2ff],pink=[0x5b1049,0xa71d69,0xe53f88,0xff76ad,0xffcbd8],blue=[0x091958,0x1239a3,0x1955e4,0x248eff,0x78faff],lime=[0x175058,0x268742,0x7fe52b,0xbaff43,0xf7ffae],steel=[0x332c64,0x6f6f9e,0xbacef4,0xeef5ff,white]
function lid(x,y,w,h,open,pupil,iris){
oval(x,y,w+1,h+1,ink)
for(let i=-w;i<=w;i++){
let dy=R(h*(1-(i/w)**2)*open)
for(let j=-dy;j<=dy;j++){
let a=i-pupil,b=j-R(look*h*.25),r=Math.hypot(a,b)/h
let k=r<.44?ink:r<.63?iris[0]:r<.89?iris[1]:r<1?iris[2]:j<0?iris[3]:iris[4]
if((a+2)**2+(b+2)**2<2.2)k=white
px(x+i,y+j,dy?k:ink)}
}}
const blink=q=>min(1,(1-cos(q)) * 19)
if(name==='kraken'){
let y=63+R(2*sin(T)),x=64
function arm(j){
let a=j*PI/4+.21+variant*.09,dir=j%2?1:-1,theta=a,pts=[],u=x+cos(a)*14,v=y+sin(a)*14
for(let i=0;i<53;i++){
let f=i/52;theta=a+dir*(.8*sin(T+j*2-f*5)+f**3*(3.8+1.4*sin(T+j)))+.23*sin(2*T+j)
u+=cos(theta)*.86;v+=sin(theta)*.86
pts.push([u,v,7*(1-f)**1.4+.7,theta])}
for(let pass=0;pass<2;pass++)for(let [u,v,r,a] of pts){
if(!pass)oval(u,v,r+1,r+1,ink)
else{oval(u,v,r,r,grape[0]);oval(u-.4,v-.6,r*.85,r*.84,grape[1]);oval(u-.7,v-1,r*.65,r*.56,grape[2]);if(r>1.6)px(u,v-r*.7,grape[4])}}
for(let i=5;i<50;i+=5){let [u,v,r,a]=pts[i];u-=sin(a)*r*.73;v+=cos(a)*r*.73;oval(u,v,r*.33,r*.33,0xff74c2);px(u,v,r>3?0x8a175f:0xffd0ef)}
}
for(let j of [4,5,6,7,0,1,2,3])arm(j)
ball(x,y-9,22,26,grape)
for(let i=0;i<7;i++){let a=3.5+i*.39;oval(x+cos(a)*19,y-9+sin(a)*21,1,2,grape[4])}
for(let j=-2;j<=2;j++){let a=1.57-j*.39;for(let i=0;i<25;i++){let r=5-i*.18,u=x+j*5+i*cos(a)+sin(T*2-i*.28+j)*i*.22,v=y+4+i*sin(a);oval(u,v,r+1,r+1,grape[0]);oval(u,v,r,r,grape[2]);px(u-1,v,grape[4])}}
for(let i of [-1,1,0]){let u=x+i*10,v=y-(i?4:18);ball(u,v,9,8,grape);lid(u,v,i?8:6,i?6:5,blink(T+.4+i*.18),2,[0xf45116,0xff9820,0xffbf00,0xffdd52,0xfffaac])}
}
if(name==='whale'){
let cy=i=>44+sin(T-i*.055)*2+max(0,(i-51)/55)**2*16*sin(T-i*.043)
function fin(x,y,a,l,w){
for(let z=0;z<l;z++){let f=z/l,r=w*sin(PI*(f*.87+.13))*(1-f*.74),u=x+z*cos(a+f*.43),v=y+z*sin(a+f*.43);oval(u,v,r+1,r+1,ink);oval(u,v,r,r,blue[1]);oval(u,v-1,r*.6,r*.6,blue[3]);px(u,v-2,blue[4])}}
let tail=cy(104),a=.55*cos(T-4.4)
fin(102,tail,-1.29+a,21,6);fin(102,tail,.52+a,18,6);fin(58,cy(58)-9,-1,14,6);fin(32,cy(32)+8,1.3+.35*sin(T),21,6)
for(let i=5;i<=105;i++){
let r=i<28?19*sqrt(1-((i-28)/23)**2):3+16*(.5+.5*cos(PI*(i-28)/77)),y=cy(i)
for(let j=-R(r);j<=R(r);j++){let f=j/r;let k=f<-.89?blue[4]:f<-.72?blue[3]:f<-.21?blue[2]:f<.23?blue[1]:f<.42?blue[0]:f<.53?0x6efbff:f<.83?0x329ee9:0x1f56be
if(f>.55&&(i-R(j*.63))%5===0)k=blue[1]
if(f<.23&&(i*43+j*71)%79===0)k=white
px(i,y+j,k)}
px(i,y-r-1,ink);px(i,y+r+1,ink)}
for(let i=7;i<36;i++)px(i,cy(i)+sin((i-7)*.09)*5,ink)
let y=cy(31);oval(31,y,3,3*blink(T+1),ink);if(blink(T+1)>.6)px(30,y-1,white)
fin(43,cy(43)+6,.49+.44*sin(T-.5),30,7)
for(let i=0;i<4;i++)gem(20+i*13,cy(20+i*13)-8+3*sin(i*5),sin(T*2+i)>.25?2:1,0x8dfbff)
for(let j=0;j<5;j++){let f=(phase+j*.2)%1;oval(36+sin(j*9+T)*f*12,25-f*24,1,1,blue[4])}
}
if(name==='iris'){
ball(48,48,42,42,pink)
for(let j=0;j<17;j++){let a=j*2.4+.09*sin(T),u=48+cos(a)*34,v=48+sin(a)*34,r=2+j%4;oval(u,v,r,r,pink[4]);oval(u,v-1,r,r,pink[0]);oval(u,v,r-1,r-1,pink[1])}
for(let i=-1;i<=1;i+=2)for(let j=0;j<3;j++)line(48+i*25,48,48+i*(33+j*2),38+j*10,1,pink[0])
let o=blink(T+2)
oval(48,48,32,22,pink[1]);oval(48,48,31,20,pink[3]);lid(48,48,29,17*o+1,o,-5+4*sin(T),[0x630fa4,0xac39fc,0xef77ff,0xffcbeb,white])
}
if(name==='aliens'){
for(let i=-19;i<=19;i++)line(32+i,43,32+i,45+(19-abs(i))*.55,1,grape[1+(abs(i)%3)])
line(12,42,52,42,2,grape[4])
for(let j of [0,1]){let x=22+j*20,y=28+R(sin(T*2+j)*2)+j*3
for(let k of [-1,1]){
line(x,y+7,x+k*4,40,1,lime[2]);line(x+k*3,40,x+k*6,40,1,lime[3])
let u=x+k*9,v=y+4;line(x,y+7,u,v,1,lime[2]);let q=sin(T*2+j)*4;line(u,v,u+q,v-8,1,lime[3]);for(let l=-1;l<2;l++)line(u+q,v-8,u+q+l*3,v-11,0,lime[4])}
ball(x,y+6,4,5,lime);ball(x,y-5,9,8,lime)
for(let k of [-1,1]){oval(x+k*4,y-4,3,3*blink(T+j),ink);if(blink(T+j)>.6)px(x+k*4-1,y-5,white)}
line(x-1,y,x+1,y,0,ink)}
}
if(name==='cow'||name==='pilot'){
let cow=name==='cow',x=31,y=32
function limb(u,v,a,l){let b=u+cos(a)*l,e=v+sin(a)*l;line(u,v,b,e,3,ink);line(u,v,b,e,2,white);oval(b,e,2,2,cow?ink:steel[2])}
if(cow){
for(let j=0;j<4;j++)limb(18+6*j,35,1.57+.56*sin(2*T+j*2),10)
line(15,30,8,35+7*sin(T*2),1,white);oval(8,35+7*sin(T*2),2,2,ink)
ball(27,31,14,9,steel);oval(21,29,5,4,ink);oval(33,33,3,4,ink)
let h=24+2*sin(T);for(let j of [-1,1])oval(43+j*9,h-4,4,2,ink)
ball(43,h,8,8,steel);for(let j of [-1,1])oval(43+j*4,h,1,2,ink);oval(44,h+6,7,4,pink[3]);for(let j of [-1,1])px(44+j*3,h+5,ink)
}else{
for(let j of [-1,1]){limb(31+j*5,39,1.57+j*.42+.3*sin(T+j),12);limb(31+j*8,31,j>0?-.8+.62*sin(T*2):2.6+.28*cos(T),13)}
ball(31,34,9,10,steel);line(27,35,35,35,2,blue[0]);px(29,35,0xff4532);px(33,35,white)
ball(31,19,13,12,steel);ball(29,19,10,8,blue);oval(29,20,9,6,ink);line(22,18,26,15,1,blue[4]);gem(34,21,sin(T*2)>0?2:1,white)
}}
ctx.putImageData(d,0,0)
}
