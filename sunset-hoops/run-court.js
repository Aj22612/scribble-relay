/* Sunset Pier • world coordinates in feet. A pinhole camera follows the home
   attack axis. The court, floor markings, ball, glass and joints share one lens. */
((root)=>{
'use strict';
const C=root.Cabinet,{cos,sin,PI,max,min,abs,sqrt,hypot,round}=Math,TAU=2*PI,clamp=(v,a=0,b=1)=>max(a,min(v,b)),mix=(a,b,u)=>a+(b-a)*u,
 ink='#101d35',cream='#fff5d6',gold='#ffcb42',aqua='#63f8dd',teams=['#f44e2f','#1686cf'],cameras=new WeakMap();
function lens(ctx,s,i,t){
 const p=s.p[i],b=s.ball,dir=p.team?-1:1,X=x=>47+(x-47)*dir,
 q=X(p.x),dist=hypot(q-88.75,p.z),drive=clamp((26-dist)/22),defend=clamp((37-q)/22),wide=clamp((s.size-1)/4),
 rim=clamp((14-dist)/10),high=C.runCamera===1?1:0,close=C.runCamera===2?1:0,
 aimFX=0,
 shoulder=s.cinema?6.2+4.4*drive:(-1.55-5.8*drive-2.3*defend)*(1-.8*wide)*(1-.9*high),
 chase=clamp((X(b.x)-q)*.35,-6.5,5.5),delta=abs(X(b.x)-q),spread=max(0,abs(b.z-p.z)-14),
 aim=clamp(q+mix(8.65,2,drive)-defend*9+clamp(chase,-6,3)*(b.who===p.id?0:.65)+p.vx*dir*.068,7,88),
 lateral=clamp(p.z*(.65-.23*wide)+(b.who===p.id?p.z:b.z)*.105+p.vz*.079,-17,17),
 radius=32.8+high*10-close*3.1-8.3*drive-aimFX*1.8+wide*6.5+defend*6+min(10,max(0,delta-20)*.33+spread*.32),
 height=3.15+rim*1.15+clamp((b.y-10)/5)*.9,
 pitch=.431+high*.205-close*.046+.152*drive+.23*defend+.043*wide,
 now=Number.isFinite(s.age)?s.age:t,goal={aim,lateral,radius,height,pitch,shoulder};
 let cam=cameras.get(ctx);
 if(!cam||cam.dir!==dir||s.replayStart||now<cam.at-.02||now>cam.at+1.6){
   cam={...goal,at:now,dir};cameras.set(ctx,cam)
 }
 const dt=clamp(now-cam.at,0,.09);cam.at=now;
 for(const key in goal)cam[key]=abs(cam[key]-goal[key])<.0001?goal[key]:mix(cam[key],goal[key],1-Math.exp(-(key==='aim'||key==='lateral'?11:6)*dt));
 const r=cam.radius,S=sin(cam.pitch),K=cos(cam.pitch),f=635,cy=274+18*drive,oz=cam.lateral+dir*cam.shoulder,cx=480+cam.shoulder*f/r,
 eye={x:X(cam.aim-r*K),y:cam.height+r*S,z:oz};
 function P(x,y,z){
  const u=dir*(x-eye.x),v=eye.y-y,D=u*K+v*S,k=f/max(.03,D);
  return {x:cx+dir*(z-oz)*k,y:cy+(v*K-u*S)*k,k,d:D}
 }
 P.eye=eye;P.K=K;P.cx=cx;P.dir=dir;P.X=X;P.row=y=>{
   const v=(y-cy)/f,u=eye.y*(K-v*S)/(S+v*K);
   return {x:X(eye.x)+u,k:f/(u*K+eye.y*S)}
 };
 return P
}
function line(c,pts,col,w,fill,close=false){
 c.beginPath();c.moveTo(pts[0].x,pts[0].y);
 for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);
 if(close)c.closePath();
 if(fill){c.fillStyle=fill;c.fill()}
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
}
function oval(c,x,y,a,b,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,max(0,a),max(0,b),0,0,TAU);c.fill()
}
// Cache the high-resolution floor only when the lens has actually settled.
// Players, the glass, shadows, ball and the crowd-facing scoreboard stay live.
const backdrops=new WeakMap();
function backdrop(c,P,s){
 if(typeof document==='undefined'||!c.canvas||!c.getTransform)return environment(c,P,s);
 const {width,height}=c.canvas,t=c.getTransform(),o=P.eye;
 const key=[width,height,t.a,t.d,t.e,t.f,o.x,o.y,o.z,P.K,P.cx,P.dir,P(47,0,0).y].join('|');
 let frame=backdrops.get(c);
 if(!frame){frame={};backdrops.set(c,frame)}
 if(frame.key!==key){
   frame.key=key;frame.ready=false;
   return environment(c,P,s)
 }
 if(!frame.ready){
   if(!C.image('run-end')||!C.image('run-stand')||!C.image('run-parquet'))return environment(c,P,s);
   const base=frame.base||(frame.base=document.createElement('canvas'));
   if(base.width!==width)base.width=width;
   if(base.height!==height)base.height=height;
   const context=base.getContext('2d',{alpha:false});
   context.setTransform(t);environment(context,P,s);frame.ready=true
 }
 c.save();c.resetTransform();c.drawImage(frame.base,0,0);c.restore()
}
function environment(c,P,s){
 const {dir,X}=P,end=C.image('run-end'),wood=C.image('run-parquet'),stands=C.image('run-stand'),top=P(X(100),0,0);
 const left=P(X(100),0,-29*dir),right=P(X(100),0,29*dir);
 c.fillStyle='#152643';c.fillRect(0,0,960,540);
 const y0=max(0,top.y);
 if(end&&y0>0){
   const w=top.k*78,h=w*end.height/end.width;
   c.drawImage(end,top.x-w*.5,top.y-h+1,w,h);
 }
 // Sideline bleachers are perpendicular to the end wall. The bottom of
 // each strip meets the corresponding point on the baseline or sideline.
 if(stands)for(const side of [-1,1]){
   const edge=side===1?right.x:left.x;
   if((side===1&&edge>960)||(side===-1&&edge<0))continue;
   const limit=abs((side===1?960:0)-edge),d=side*29-dir*P.eye.z;
   // The seats slope toward a common vanishing point. Draw sheared spans
   // instead of axis-aligned columns to preserve the rails and fine linework.
   const stride=3.35;
   for(let dx=0;dx<limit;dx+=stride){
     const xx=edge+side*(dx+stride*.5),k=(xx-P.cx)/d,yy=top.y+(k-top.k)*P.eye.y/P.K,
     x=clamp(P.row(yy).x,-6,100),u=(100-x)/106*stands.width,
     iw=clamp(stands.width/106*stride*635/(P.K*abs(d)*k*k),1,stands.width),h=38*k;
     c.save();c.translate(xx,yy);c.transform(side,P.eye.y/P.K/abs(d),0,1,0,0);
     c.drawImage(stands,clamp(u-iw*.5,0,stands.width-iw),0,iw,stands.height,-stride*.5-.45,-h,stride+.9,h+3);
     c.restore()
   }
 }
 if(!wood){c.fillStyle='#d99950';c.fillRect(0,y0,960,540-y0);return}
 // Inverse ground projection. Draw on whole device pixels to avoid seams.
 const dpr=clamp(c.getTransform?.().a||1,1,3),step=Math.max(1,Math.round(dpr*1.33));
 c.save();c.scale(1/dpr,1/dpr);
 let row=P.row(y0);
 for(let a=Math.floor(y0*dpr);a<540*dpr;a+=step){
   const next=P.row((a+step)/dpr);
   if(row.x<=-6)break;
   const k=(row.k+next.k)*.5*dpr,Y=clamp((100-row.x)/106)*wood.height,
    dy=max(.001,clamp((100-next.x)/106)*wood.height-Y);
   c.drawImage(wood,0,Y,wood.width,dy,P.cx*dpr-(29+dir*P.eye.z)*k,a,k*58,step);
   row=next
 }
 c.restore()
}
function basket(c,P,s,team,front){
 const d=team?-1:1,R=team?5.25:88.75,h=P(R,10,0);
 if(h.d<3||h.x< -6*h.k||h.x>960+6*h.k||h.y< -7*h.k||h.y>540+13*h.k)return;
 const pulse=s.rimTeam===team&&s.splash>0?clamp(s.splash/.42):0,
   hung=s.p.some(p=>p.team===team&&p.act==='hang'),
   bend=(hung?.24:0)+pulse*.125*sin((1-pulse)*13),
   at=(x,y,z)=>P(R+d*x,y,z),k=h.k,
   path=(pts,col,w,fill)=>line(c,pts.map(q=>at(...q)),col,w,fill,!!fill),
   board=(x,y,z,w,H,col,border,thick)=>path([[x,y,z],[x,y,z+w],[x,y+H,z+w],[x,y+H,z]],border,thick,col),
   rim=(a,b,col,w,raise=0)=>{
     const pts=[];for(let n=0;n<=22;n++){
       const v=mix(a,b,n/22);
       pts.push(at(.784*cos(v),10+raise-bend*(1-cos(v))*.65,.784*sin(v)))
     }line(c,pts,col,w)
   };
 c.save();c.lineJoin=c.lineCap='round';
 if(P.dir!==d)c.globalAlpha=.28;
 if(!front){
  for(const l of [-1,1]){
   path([[8,0,1.4*l],[8,9,1.4*l],[1.34,11.4,1.4*l]],ink,k*.43);
   path([[8,0,1.4*l],[8,9,1.4*l],[1.34,11.4,1.4*l]],'#637487',k*.23);
   path([[7.8,4.3,1.4*l],[2.15,11,1.4*l]],ink,k*.35);
   path([[7.8,4.3,1.4*l],[2.15,11,1.4*l]],'#8a9ca8',k*.17)
  }
  board(6.45,0,-1.88,3.76,6,'#183b53',ink,.19*k);
  board(6.42,5.45,-1.88,3.76,.28,teams[team],null,0);
  const logo=C.image('run-crest'),loc=at(6.42,3.28,0);
  if(logo)c.drawImage(logo,loc.x-loc.k*1.27,loc.y-loc.k*1.27,loc.k*2.54,loc.k*2.54);
  board(1.21,9,-3,6,3.6,'#84cee4a9',ink,k*.27);
  board(1.2,9,-3,6,3.6,null,cream,k*.088);
  path([[1.18,9.1,-2.88],[1.18,9.1,-2.35],[1.18,12.5,-.39],[1.18,12.5,-1]],null,0,'#fff8e754');
  board(1.17,9.98,-1,2,1.55,null,'#1e263b',k*.23);
  board(1.16,9.98,-1,2,1.55,null,'#fffae4',k*.12);
  board(1.17,8.86,-3.07,6.14,.32,teams[team],ink,k*.072);
  if(!s.practice&&P.dir===d){
   board(1.35,12.64,-1.02,2.04,1.47,ink,'#f6b460',.057*k);
   const timer=at(1.36,13.39,0);
   label(c,Math.ceil(s.shot),timer.x,timer.y,1.22*timer.k,s.shot<=5?'#ff4832':'#ffb730')
  }
  path([[1.27,9.92,0],[.76,9.92,0]],'#da3317',.25*k);
  rim(-PI/2,PI/2,ink,k*.22);rim(-PI/2,PI/2,'#eb4218',k*.13);
 }
 for(let n=0;n<12;n++){
   if((cos(n*PI/6)<0)!==front)continue;
   for(const sign of [-1,1]){
     let pts=[];
     for(let j=0;j<=4;j++){
       const a=n*PI/6+sign*j*PI/12,u=j/4,r=.72-.28*u+pulse*.125*u;
       pts.push(at(cos(a)*r,9.94-bend-u*(1.65+pulse*.5),sin(a)*r+u*u*pulse*sin(pulse*7)*.42))
     }
     line(c,pts,'#142039a5',max(.95,k*.089));line(c,pts,'#fffbe5',max(.63,k*.046))
   }
 }
 if(front){rim(PI*.5,PI*1.5,'#381621',k*.218);rim(PI*.5,PI*1.5,'#ff4f0b',k*.141);rim(PI*.5,PI*1.5,'#ffe288',k*.047,.042)}
 c.restore()
}
function shadow(c,P,p,local){
 const f=P(p.x,0,p.z),k=f.k;
 if(f.d<1||f.y>640||f.x< -100||f.x>1060)return;
 const sy=clamp(P.eye.y/f.d,.2,.97);
 c.save();c.translate(f.x,f.y);c.scale(k,k*sy);
 c.save();c.rotate(-.25);c.globalAlpha=clamp(.96-p.y*.1,.16,.96);
 oval(c,0,.25,1.43,.9,'#41131727');oval(c,0,.21,1.1,.58,'#1b132245');c.restore();
 c.lineCap='round';
 if(local||p.boost>0){
   const arc=(r,a,b,col,w)=>{c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
   arc(1.59,-.38,PI+.38,ink,.34);arc(1.59,-.38,PI+.38,'#fff7de',.204);
   arc(1.59,-.38,-.379+(PI+.76)*clamp(p.energy*.01),p.energy<22?'#ff4a30':p.boost>0?aqua:gold,.16);
   line(c,[{x:-.37,y:-1.47},{x:0,y:-2.03},{x:.37,y:-1.47}],ink,.09,gold,true);
 }
 c.restore()
}
function rock(c,P,b,s){
 const pt=P(b.x,b.y,b.z);
 if(pt.d<2)return;
 const r=.438*pt.k;
 c.save();c.translate(pt.x,pt.y);
 const gradient=c.createRadialGradient(-r*.32,-r*.44,r*.09,0,0,r);
 for(const [a,col] of [[0,'#ffcf4b'],[.34,'#ff9725'],[.73,'#f46117'],[.97,'#a62514']])gradient.addColorStop(a,col);
 oval(c,0,0,r,r,gradient);c.strokeStyle=ink;c.lineWidth=max(1.28,r*.165);c.stroke();
 c.rotate(s.age*(b.who<0?6.4:2.3));c.scale(r,r);c.beginPath();
 c.moveTo(-1,0);c.quadraticCurveTo(0,.25,1,0);c.moveTo(0,-1);c.quadraticCurveTo(-.4,0,0,1);
 for(const j of [-1,1]){c.moveTo(j*.78,-.62);c.quadraticCurveTo(j*.18,-.1,j*.74,.66)}
 c.lineWidth=.121;c.strokeStyle='#411522';c.stroke();c.restore()
}
function label(c,txt,x,y,px,col=cream,align='center',width=300,body=false,outline=0){
 c.textAlign=align;c.textBaseline='middle';c.font='700 '+px+'px '+(body?'Nunito':'"Barlow Condensed"')+', "DejaVu Sans", sans-serif';
 if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.strokeText(String(txt),x,y,width)}
 c.fillStyle=col;c.fillText(String(txt),x,y,width)
}
function plate(c,x,y,w,h,fill=ink,col=null,r=7){
 c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
 c.fillStyle=fill;c.fill();if(col){c.strokeStyle=col;c.lineWidth=1.4;c.stroke()}
}
function releaseMeter(c,a,k,p){
 // The simulation sends the bottom edge of the valid interval. The callout
 // reports its width, including a completely closed window outside range.
 const gate=Number.isFinite(p.green)&&p.grade!=='Out of range'?clamp(p.green):1,
       fraction=1-gate,percent=round(100*fraction),m=clamp(p.meter||0),
       h=clamp(k*6.25,124,156),distance=clamp(k*2.72,52,108),
       side=a.x<distance+28?1:-1,x=clamp(a.x+side*distance,20,940),
       y=clamp(a.y-15,96,458-h),mark=y+h*(1-m),limit=y+h*fraction,
       font=C.touch?23:20,w=C.touch?110:99,flag=clamp(x+side*(w*.5-21),w*.5+7,953-w*.5),
       left=flag-w*.5,right=flag+w*.5,accent=fraction>0?'#76ffb0':'#ffbd7c';
 c.save();c.globalAlpha=p.charging?1:clamp(p.feedback*3);
 // The clipped corners and short pointer keep the number attached to the
 // track even when the flag shifts inward at a sideline.
 line(c,[{x:left+6,y:y-36},{x:right-4,y:y-37},{x:right,y:y-31},
   {x:right-1,y:y-14},{x:right-6,y:y-10},{x:x+5,y:y-10},{x,y:y-5},
   {x:x-5,y:y-10},{x:left+3,y:y-9},{x:left,y:y-15},{x:left+1,y:y-31}],
   cream,1.6,ink,true);
 label(c,percent+'% GREEN',flag,y-23,font,accent,'center',w-12);
 plate(c,x-10,y-4,20,h+8,ink,cream,6);
 plate(c,x-6,y,12,h,'#485b78',null,3);
 c.fillStyle=cream;c.fillRect(x-6,mark,12,h*m);
 if(fraction>0){
   c.fillStyle='#27ed80';c.fillRect(x-6,y,12,limit-y);
   c.fillStyle='#b4ffcf';c.fillRect(x-5,y,10,min(2,limit-y));
   c.fillStyle=ink;c.fillRect(x-6,limit,12,1.25);
 }
 // A thin dark keyline keeps the moving stroke visible over either color.
 const pointer=p.charging?cream:p.grade==='Perfect'?aqua:'#ff9d73';
 plate(c,x-14,mark-2.5,28,5,pointer,ink,2.5);
 c.restore()
}
function playerHUD(c,P,p,s,local){
 const f=P(p.x,0,p.z),a=P(p.x,p.y+6,p.z),k=f.k;
 if(f.d<2||f.x< -35||f.x>995||f.y>597)return;
 if(local&&!s.cinema&&(p.charging||p.feedback>0&&p.grade!=='Blocked'))releaseMeter(c,a,k,p);
 if(!local&&p.icon>0&&!s.cinema){
   const x=clamp(a.x,25,935),y=clamp(a.y-27,45,455);
   plate(c,x-12,y-13,24,26,p.call>0?gold:ink,cream,9);label(c,C.runIcons?(C.runPadFace||'ABXY')[p.icon-1]:p.icon,x,y,20,p.call>0?ink:cream)
 }
 if(local&&!s.cinema){
   const x=clamp(f.x,85,875),y=min(467,f.y+max(32,2.48*k*clamp(P.eye.y/f.d,.25,.9)+7));
   const str=p.feedback>0&&p.grade?p.grade==='Blocked'?'Blocked':p.grade+'  ·  '+round(p.contest)+'% contest':p.notice>0?p.move:p.name;
   label(c,str,x,y,14,p.grade==='Perfect'&&p.feedback>0?'#8fffbd':cream,'center',200,true,4.25)
 }
}
function clock(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function hud(c,P,p,s){
 if(s.cinema)return;
 if(s.practice){
  if(s.n===1){plate(c,13,12,100,37,ink,cream);label(c,s.defender?'CPU  ON':'CPU  OFF',63,30,18,s.defender?aqua:cream)}
  if(!p.id){plate(c,847,12,100,37,gold,ink);label(c,'FINISH',897,30,18,ink)}
 }else{
  plate(c,15,14,154,38,ink,'#ffda8e',8);
  label(c,s.league?(s.period>4?'OT':'Q'+s.period):'TO '+s.goal,28,32,17,gold,'left',47);
  label(c,clock(Math.ceil(s.left)),97,32,21);
  plate(c,128,18,36,30,'#040f24');label(c,Math.ceil(s.shot),146,32,22,s.shot<=5?'#ff6243':aqua);
 }
 if(s.effect>0&&s.flash){
   c.save();c.globalAlpha=clamp(s.effect*4);
   label(c,s.flash,s.practice?480:939,32,24,gold,s.practice?'center':'right',s.practice?480:280,false,5);c.restore()
 }
 const b=P(s.ball.x,s.ball.y,s.ball.z);
 if(b.d<1||b.x<0||b.x>960||b.y>535||b.y<0){
   const dx=(s.ball.z-P.eye.z)*P.dir,dy=b.d<=1?29:(b.y-270)/max(.1,b.k),angle=Math.atan2(dy,dx),a=min(450/max(.01,abs(cos(angle))),205/max(.01,abs(sin(angle))));
   c.save();c.translate(480+a*cos(angle),270+a*sin(angle));c.rotate(angle);
   line(c,[{x:9,y:0},{x:-6,y:-9},{x:-6,y:9}],ink,2,gold,true);c.restore()
 }
 if(s.practice){
  plate(c,381,485,198,44,ink,'#fff5d9');
  label(c,'OPEN GYM',398,506,18,aqua,'left');
  const made=p.stats.fgm,attempts=p.stats.fga;
  label(c,made+' / '+attempts,563,506,23,cream,'right',83);
 }else{
  plate(c,353,482,254,47,ink,'#fff5d9');
  for(let j=0;j<2;j++){
   const x=j?553:407;
   plate(c,x-49,487,98,37,teams[j],null,4);
   label(c,j?'TIDE':'SUN',x-19,505,19,cream,'center',40,false,1.6);
   label(c,s.score[j],x+23,505,27,cream,'center',40,false,1.3);
   if(p.team===j)plate(c,x-23,481,46,4,gold,ink,2)
  }
  const crest=C.image('run-crest');if(crest)c.drawImage(crest,453,478,54,54);
 }
 const license=p.r?.takeover;
 if(Number.isInteger(license)){
   const live=p.boost>0,ready=p.heat>=100,percent=live?clamp(p.boost/18):clamp(p.heat/100);
   const power=root.RunBuild?.takeovers?.[license]?.[0]||'Takeover';
   const art=C.image('run-powers');
   const prompt=live?Math.ceil(p.boost)+'s':ready?(C.usingPad?'VIEW':C.touch?'BOOST':'B'):Math.round(percent*100)+'%';
   const accent=live?aqua:ready?'#fff3a0':gold;
   plate(c,632,485,201,43,ink,ready||live?accent:'#fff5d9',10);
   if(art){
     const W=art.width/6,H=art.height/3;
     c.save();c.beginPath();c.arc(655,506,20,0,TAU);c.clip();
     c.drawImage(art,(license%6)*W,Math.floor(license/6)*H,W,H,634,485,42,42);c.restore()
   }
   label(c,power.toUpperCase(),680,500,16,cream,'left',96);
   label(c,prompt,819,500,15,accent,'right',39);
   plate(c,680,513,140,6,'#445878',null,3);
   if(percent>0)plate(c,680,513,Math.max(4,140*percent),6,accent,null,3);
 }


}
// Trigger these from the shared collision event. An athlete's recovery drives
// the dust. The rim burst waits for actual net contact.
function draw(c,s,i=0,t=s.age,film=null){
 const me=s.p[i]||s.p[0];
 if(!me)return;
 const P=film?.lens||lens(c,s,me.id,t),b=s.ball;
 c.save();c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;
 backdrop(c,P,s);
 const order=s.p.slice().sort((a,b)=>P.dir*(b.x-a.x));
 for(const p of order)shadow(c,P,p,p===me);
 const f=P(b.x,0,b.z);
 if(f.d>2)oval(c,f.x,f.y,f.k*.46,f.k*.22,'#46142f56');

 const busy=[];
 for(const team of [0,1]){
   const pos=team?5.25:88.75;
   busy.push([pos+P.dir*1.05,()=>basket(c,P,s,team,false)],[pos-P.dir*.77,()=>basket(c,P,s,team,true)])
 }
 const drawBall=()=>rock(c,P,b,s);
 if(b.who<0)busy.push([b.x,drawBall]);
 for(const p of order){
   const pt=P(p.x,p.y,p.z);
   if(pt.d<2||pt.x< -pt.k*6||pt.x>960+pt.k*6||pt.y< -130||pt.y>540+pt.k*12)continue;
   busy.push([p.x,()=>root.RunPlayers.draw(c,P,p,s,t,{local:me===p,reelPose:film?.drawings?.[p.id],drawBall:p.id===b.who?drawBall:null})])
 }
 busy.sort((a,b)=>P.dir*(b[0]-a[0])).forEach(el=>el[1]());
 for(const p of order)playerHUD(c,P,p,s,p===me);
 hud(c,P,me,s);c.restore();
}
root.RunCourt={draw,lens};
})(typeof window==='undefined'?globalThis:window);
