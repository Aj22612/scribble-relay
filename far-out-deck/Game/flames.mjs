// Squad Arcade • Far Out rocket with rarity flames.
// Drop-in replacement for atmosphere.mjs's pioneer(): flight({paintShip: ship.paint}).
// The game calls ship.fire(tier) after each answer (0 common … 5 stellar, -1 for a miss)
// and the engine flame changes colour, length and effects to match.
const {PI,sin,cos,floor,min,max,abs}=Math
const mod=(x,m)=>x-m*floor(x/m)
const rand=i=>mod(sin(i*17.135+9)*38642.347,1)
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)}

// Tier looks. grad = tint from nozzle to tail (null keeps the painted orange flame).
const TIERS=[
 {len:1.00,wide:1.00,grad:null,                                   glow:'ffb347',diamonds:0},                               // common
 {len:1.30,wide:1.08,grad:['#fff6c4','#ffd256','#ff9b2e'],tint:.55,glow:'ffd25a',diamonds:1},                              // uncommon
 {len:1.60,wide:1.16,grad:['#f2fbff','#8fd8ff','#ff9a3c'],tint:.75,glow:'9fdcff',diamonds:2},                              // rare
 {len:1.90,wide:1.26,grad:['#f0fcff','#49b4ff','#2a5dff'],tint:.85,glow:'5ab8ff',diamonds:3,sparks:'8fd4ff'},              // very rare
 {len:2.20,wide:1.36,grad:['#f7eaff','#b277ff','#5b38ff'],tint:.88,glow:'b07bff',diamonds:3,sparks:'d7b5ff',bolts:true},  // ultra rare
 {len:2.55,wide:1.48,grad:['#ffffff','#fff0a8','#ffc94a'],tint:.85,glow:'ffe58a',diamonds:3,sparks:'fff3b8',stars:true,rainbow:true} // stellar
]

function glow(c,x,y,w,h,color,alpha){
 if(alpha<.003)return
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=clamp(alpha)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'#'+color);g.addColorStop(.24,'#'+color+'a4')
 g.addColorStop(.62,'#'+color+'2c');g.addColorStop(1,'#'+color+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}

export function tieredShip(){
 let tier=0,shown=0,fade=1,firedAt=-99,miss=-99,now=0
 const fc=document.createElement('canvas');fc.width=128;fc.height=256
 const fx=fc.getContext('2d')
 // One flame frame, recoloured for the current tier.
 function frameOf(jet,k,look){
   fx.globalCompositeOperation='source-over';fx.clearRect(0,0,128,256)
   fx.drawImage(jet,k*128,0,128,256,0,0,128,256)
   if(!look.grad)return fc
   fx.globalCompositeOperation='source-atop';fx.globalAlpha=look.tint
   const g=fx.createLinearGradient(0,10,0,250)
   g.addColorStop(0,look.grad[0]);g.addColorStop(.42,look.grad[1]);g.addColorStop(1,look.grad[2])
   fx.fillStyle=g;fx.fillRect(0,0,128,256)
   fx.globalAlpha=1;fx.globalCompositeOperation='source-over'
   return fc
 }
 function paint(c,s,hull,jet){
   const {x,y,power,angle,t,scale}=s
   now=t
   // Cross-fade between the previous and new tier over half a second.
   fade=clamp((t-firedAt)/.5)
   const look=TIERS[fade<.5?shown:tier]
   const k=floor(t*60+1e-6)%60
   const kick=smooth(1-(t-firedAt)/4.2)*(t>=firedAt?1:0)           // extra burst right after an answer
   const sputter=t-miss<1.6?.55+.25*sin((t-miss)*38):1               // a miss makes the engine cough
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
   if(power>0&&jet){
     const r=(.38+.66*power)*(1+(look.len-1)*clamp(power*1.4))*(1+.45*kick)*sputter
     const a=smooth(power*3)
     c.save();c.rotate(-.22*angle);c.globalAlpha*=a
     const W=look.wide*(1+.12*kick)
     glow(c,0,40*r,30*W,90*r,look.glow,.3*power*(1+kick))
     if(look.rainbow){ // thin prismatic ribbons along both edges of the stellar lance
       for(const side of[-1,1]){
         const g=c.createLinearGradient(0,0,0,150*r),h0=mod(t*120,360)
         for(let i=0;i<=6;i++)g.addColorStop(i/6,`hsla(${mod(h0+i*60,360)} 100% 70% / ${(1-i/6)*.8})`)
         c.save();c.globalCompositeOperation='lighter';c.strokeStyle=g;c.lineWidth=3;c.lineCap='round'
         c.beginPath();c.moveTo(side*10,0);c.quadraticCurveTo(side*(24+3*sin(t*9)),60*r,side*4,150*r);c.stroke();c.restore()
       }
     }
     c.drawImage(frameOf(jet,k,look),-46*W,-15*r,92*W,184*r)
     if(look.grad){ // hot white core on top of the tint
       c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.35
       c.drawImage(jet,k*128,0,128,256,-26*W,-12*r,52*W,120*r);c.restore()
     }
     // Shock diamonds down the plume.
     for(let i=0;i<look.diamonds;i++){
       const yy=(26+i*24)*r,w=(9-i*1.6)*W*(1+.15*sin(t*24+i)),h=(11-i*1.5)
       c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.75-i*.15
       c.fillStyle='#ffffff';c.beginPath()
       c.moveTo(0,yy-h);c.lineTo(w,yy);c.lineTo(0,yy+h);c.lineTo(-w,yy);c.closePath();c.fill();c.restore()
       glow(c,0,yy,w*2.2,h*2,look.glow,.6)
     }
     // Sparks shedding off the flame.
     if(look.sparks){
       const n=look.stars?26:16
       for(let i=0;i<n;i++){
         const life=.55+.5*rand(i+3),u=mod(t/life+rand(i),1),side=rand(i+40)<.5?-1:1
         const px=side*(6+u*(18+40*rand(i+9)))*(1+.3*kick),py=(20+u*(120+60*rand(i+19)))*r*.8
         const alpha=(1-u)*.9
         if(look.stars){ // four-point twinkles
           const sz=(2.5+4*rand(i+70))*(1-u*.5)
           c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;c.fillStyle='#fffbe6'
           c.beginPath();c.moveTo(px,py-sz*2);c.lineTo(px+sz*.4,py-sz*.4);c.lineTo(px+sz*2,py);c.lineTo(px+sz*.4,py+sz*.4)
           c.lineTo(px,py+sz*2);c.lineTo(px-sz*.4,py+sz*.4);c.lineTo(px-sz*2,py);c.lineTo(px-sz*.4,py-sz*.4);c.closePath();c.fill();c.restore()
         }else glow(c,px,py,3.2,3.2,look.sparks,alpha)
       }
     }
     // Crackling lightning around the ultra-rare plasma.
     if(look.bolts){
       const beat=floor(t*14)
       for(let b=0;b<3;b++){
         if(rand(beat*3+b)<.35)continue
         c.save();c.globalCompositeOperation='lighter';c.strokeStyle=b%2?'#e7d6ff':'#9fd2ff'
         c.lineWidth=2.2;c.shadowColor='#b48cff';c.shadowBlur=8;c.globalAlpha*=.9;c.beginPath()
         let bx=0,by=12*r;c.moveTo(bx,by)
         const dir=rand(beat+b*7)<.5?-1:1
         for(let j=1;j<7;j++){bx=dir*(j*6+12*(rand(beat*11+b*5+j)-.3));by+=(14+10*rand(beat+j+b))*r;c.lineTo(bx,by)}
         c.stroke();c.restore()
       }
     }
     c.restore()
   }
   if(hull)c.drawImage(hull,0,41,856,1655,-39,-151,78,151)
   if(power>.08)glow(c,0,1,23,9,TIERS[tier].glow,power*.77*(1+.4*kick))
   c.restore()
   // Steam vents on the Dawn Pier launch pad (same as the stock ship).
   if(s.z!==1&&s.previous!==1)return
   const pad=546-s.scroll
   if(pad>1020)return
   c.save()
   for(let i=0;i<36;i++){
     const f=mod(t/(1.08+rand(i)*.8)+rand(i+10),1)
     const rr=(6+rand(i+66)*7)*(1+2*f)
     const u=836+(i%2?-1:1)*(29+f*(46+49*rand(9+i)))
     const al=sin(PI*f)**1.1*(.10+.28*power)
     glow(c,u,pad-2-f*(13+rand(i+31)*27),rr,rr*.65,'ffeed5',al)
   }
   c.restore()
 }
 return {
   paint,
   fire(t){ // t: rarity tier 0–5 of the last answer, or -1 for a miss/pass
     if(t>=0&&t<=5){shown=tier;tier=t;firedAt=now}
     else miss=now
   },
   get tier(){return tier}
 }
}
