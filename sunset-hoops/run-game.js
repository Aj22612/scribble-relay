/* Sunset Hoops • authoritative simulation, shared by the cabinet and the server.
   Feet, seconds, radians. Seat parity owns direction. No drawing, DOM or wall clock. */
(() => {
'use strict';
const B = typeof RunBuild !== 'undefined' ? RunBuild : require('./run-build.js');
const M=typeof RunMotion!=='undefined'?RunMotion:require('./run-motion.js');
const {min,max,abs,PI,sin,cos,hypot,atan2,sqrt,round,exp} = Math;
const R = .39, G = 37, TWO_PI = 2*PI;
const clip=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,u)=>a+(b-a)*u;
const smooth=t=>clip(t)**2*(3-2*clip(t)), dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const dir=team=>team===0?1:-1, hoop=team=>team===0?88.75:5.25;
const range=(p,t=p.team)=>hypot(hoop(t)-p.x,p.z);
const front=(p,t=p.team)=>dir(t)*(p.x-47);
const isThree=p=>abs(p.z)>22 || range(p)>23.75;
const toward=(x,z)=>{const n=hypot(x,z)||1;return [x/n,z/n]};
const turn=(a,b,r)=>a+clip(atan2(sin(b-a),cos(b-a)),-.87,.87)*clip(r);
const face=p=>atan2(-p.z,hoop(p.team)-p.x);
const speed=p=>hypot(p.vx,p.vz);
const feet=p=>p.r.height/12;
const badge=(p,k)=>p.r.badges[k]||0;
const boostKeys=(B.boostKeys||['mid three moving ft','dunk close layup post','pass handle dribble','defense interior block steal rebound lateral','speed accel vert strength stam']).map(list=>new Set(Array.isArray(list)?list:list.split(' ')));
const active=(p,id)=>p.boost>0 && p.r.takeover===id;
const teamKeys=new Set(['close','mid','three','moving','layup','handle']);
function attr(p,k){
  const takeover=p.boost>0&&boostKeys[p.r.takeover]?.has(k)?p.r.takeover===16?6:12:0;
  return min(110,p.r[k]+takeover+(p.aura&&teamKeys.has(k)?6:0))
}
function fieldGeneral(s){
  const leaders=s.p.filter(p=>active(p,15));
  for(const p of s.p)p.aura=leaders.some(q=>q!==p&&p.team===q.team&&dist(p,q)<=20)
}
// Passive perks can be evaluated every tick. The callout is restricted to the
// triggering condition, with a short cooldown so a sprint never hides a block.
function proc(p,key,priority=2){
  const level=badge(p,key);
  if(level&&(!p.proc||p.proc.t<.38||priority>p.procPriority)&&
    !(p.cue[key]>p.clock)){
    p.proc={id:key,t:1.4};p.procPriority=priority;p.cue[key]=p.clock+2
  }
  return level
}
const rand=s=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296);
const announce=(s,str,len=1)=>{s.flash=str;s.effect=len};
function select(s,fn,score){
  let best=-Infinity,who=null;
  for(const p of s.p) if(fn(p)){
    const value=score(p);
    if(value>best){best=value;who=p}
  }
  return who;
}
function event(p,name,secs=.75){p.move=name;p.notice=secs}
function action(p,act,duration,name,side=p.hand){
  p.epoch++;p.double=!!p.drift?.double;p.prevAct=p.act;p.act=act;p.anim=0;p.span=duration;p.side=side;
  if(act!=='release')p.signature='';
  if(name)event(p,name);
}
function impact(s,kind,p,q,style,duration){
  const holder=s.p[s.ball.who],b=holder?.slam&&holder.cosmetic?.ball||s.ball;
  s.impact={id:++s.serial,kind,actor:p.id,victim:q.id,x:b.x,y:b.y,z:b.z,t:0,duration,style};
}
// The athlete absorbs the hit along the contact normal, brakes, then plants a
// foot before recovering. A dead-ball reset inherits the unplayed part of it.
function knockdown(p,act,duration,label,dx,dz,side){
  p.fall={x:p.x,z:p.z,tx:clip(p.x+dx,1.3,92.7),tz:clip(p.z+dz,-23.7,23.7),elapsed:0,
    duration,slide:duration*.49,yaw:p.yaw};
  p.stun=duration*.91;p.contact=duration*.73;p.guard=p.screen=p.sprint=false;
  p.reach=0;p.box=0;
  action(p,act,duration,label,side)
}
function fallStep(p,dt){
  const f=p.fall;
  if(!f)return;
  const k=clip((f.elapsed+=dt)/f.slide),u=1-(1-k)**2;
  const x=mix(f.x,f.tx,u),z=mix(f.z,f.tz,u);
  // An impact slides the planted feet instead of driving the running cycle.
  p.x=x;p.z=z;p.yaw=f.yaw;p.vx=p.vz=0;
  if(f.elapsed>=f.duration)p.fall=null
}
function stepAct(p,dt){
  p.anim=clip(p.anim+dt/max(.01,p.span));
  if(p.anim>1-1e-8)p.anim=1;
  if(!p.charging && p.anim===1 && !p.slam && !p.fall) {
    const act=p.screen?'screen':p.post?'post':p.guard?'guard':speed(p)>1?'run':'idle';
    if(p.act!==act)action(p,act,.1)
  }
}
const heat=(p,n)=>{if(!p.boost)p.heat=clip(p.heat+n,0,100)};
// The four non-live gestures are interruptible. They never lock the clock or inputs.
function flair(p,key){
  const index=p.build.moves?.[key]||0;
  if(!index)return;
  const choice=M.move(p.build,key);
  p.flair={key,index,t:0,duration:.8};
  heat(p,choice.heat||0);p.energy=min(100,p.energy+(choice.energy||0))
}
function spend(p,c){
  const amt=c*(1.3-.004*attr(p,'stam')-.034*badge(p,'energy'));
  if(p.energy<amt)return false;
  if(c>=3||p.energy<28)proc(p,'energy',0);
  p.energy=max(0,p.energy-amt);p.recovery=.47;
  return true
}
function player(id,name,profile){
  const team=id%2, role=id>>1;
  const build=B.sanitizeBuild(profile?.hoops || B.defaults(role));
  const r=B.ratings(build);
  const {x,z}=spot(id,0);
  return {
    id,team,name,build,r,number:r.number??null,look:typeof profile?.look==='string'&&profile.look?profile.look:botLooks[id],
    x,z,y:0,vx:0,vz:0,vy:0,yaw:team?PI:0,hand:r.hand,oldHand:r.hand,side:r.hand,
    act:'idle',epoch:0,double:false,dunkStyle:'tomahawk',blockTarget:null,blockStyle:'high',fall:null,anim:1,prevAct:'idle',span:.1,stride:0,post:false,guard:false,screen:false,sprint:false,
    stats:{pts:0,ast:0,reb:0,stl:0,blk:0,to:0,pf:0,fgm:0,fga:0,tpm:0,tpa:0,ftm:0,fta:0,posters:0,ankles:0},
    move:'',notice:0,contact:0,clock:0,proc:null,procPriority:0,cue:{},aura:false,boardUntil:0,energy:100,heat:0,boost:0,recovery:0,
    meter:0,green:.84,contest:0,charging:false,grade:'',feedback:0,
    seq:'',lastKey:-1,lastFake:-1,origin:r.hand,drift:null,air:null,slam:null,form:null,
    catchTime:-1,from:-1,call:0,safe:0,stun:0,reach:0,jumpCD:0,stealCD:0,driveCD:0,
    box:0,chain:0,postTime:0,paint:0,ai:{wait:0,side:id%4<2?1:-1,move:0,think:0,run:0}
  };
}
// Four staggered lanes keep the two corners, cutter and weak-side wing distinct.
function spot(id,offense){
  const offenseSeat=id%2===offense,idx=id>>1,d=dir(offense);
  const [x,z]=[[62,0],[71,19],[70,-19],[85,-21],[82,8]][idx];
  return {x:47+d*(x-47+(offenseSeat?0:[9,4,4,0,2][idx])),z:d*z*(offenseSeat?1:.73)}
}
const botLooks=['sa2000','sa7112','sac009','sa4030','sa1640','sa8110','sae201','sa300b','sad090','sa6203'];
const botNames=['Mica','Lane','Luna','Kite','Ace','Rye','Kit','Boom','Brix','Bear'];
// Human teammates may pick the same animal. Fill the open seats with unused
// animals, pairing opposing roles and bringing a big to smaller lineups.
function botProfile(s,id){
  const own=Array(5).fill(0),opponents=Array(5).fill(0),used=new Set();
  for(const p of s.p){
    (p.team===id%2?own:opponents)[p.r.role]++;
    used.add(p.build.animal)
  }
  const order=s.size<5?[0,4,2,1,3]:[0,1,2,3,4];
  const weight=({animal,role})=>
    1000*Number(used.has(animal))+100*own[role]-10*opponents[role]+order.indexOf(role);
  const best=min(...B.presets.map(weight)),choices=B.presets.filter(card=>weight(card)===best);
  // Vary the opponent by matchup while keeping replays deterministic.
  const lead=B.presets.findIndex(card=>card.animal===s.p[0]?.build.animal);
  const pick=choices[(s.mode+max(0,lead)+id*3)%choices.length];
  return {hoops:pick.build}
}
const modes=['Duel · 1v1','Doubles · 2v2','Open Gym · practice','Triples · 3v3','Fours · 4v4','Club · 5v5','League · 5v5'];
function init(names,mode=0,profiles=[]){
  mode=Number.isInteger(mode)&&modes[mode]?mode:0;
  const n=names.length,practice=mode===2,league=mode===6,size=max(Math.ceil(n/2),[1,2,1,3,4,5,5][mode]);
  const count=practice&&n===1?1:2*size;
  const s={
    mode,practice,league,n,size,names:[...names],age:0,seed:0x73313f4a,defender:false,
    goal:[11,21,0,15,17,21,0][mode],left:[150,210,0,180,190,220,60][mode],period:1,ot:false,
    pos:0,shot:24,score:[0,0],fouls:[0,0],ft:null,dead:0,reset:null,clock:0,half:true,
    p:[],ball:{x:62,y:4,z:1.6,who:0,kind:'hold',last:0,phase:1,to:-1,perfect:false,worth:0},
    flash:'',effect:0,splash:0,bucket:0,rimTeam:0,scorer:-1,result:null,rebound:false,
    made:0,reps:0,touchMakes:0,recap:'',save:null,impact:null,serial:0
  };
  for(let i=0;i<count;i++){
    if(i>=n)s.names[i]=botNames[i];
    const p=player(i,s.names[i],i<n?profiles[i]:botProfile(s,i));
    if(i>1)p.yaw=atan2(-p.z,62-p.x);
    flair(p,league?'league':'park');s.p.push(p)
  }
  s.p[0].safe=.42;
  holdBall(s,s.p[0],0);
  return s
}
function finish(s){
  const team=s.score[0]===s.score[1]?-1:+(s.score[1]>s.score[0]);
  const winners=[],scores=[];
  for(let i=0;i<s.n;i++) {
    const p=s.p[i],st=p.stats;
    if(!s.practice&&team===p.team)winners.push(i);
    scores.push(s.practice?0:round(max(0,st.pts*130+st.ast*96+st.stl*98+st.blk*94+st.reb*53+st.posters*25+st.ankles*15+s.score[p.team]*22-32*st.to)))
  }
  const summary=s.practice?'Open Gym · '+s.made+' made · '+(B.touchOnly(s.p[0].r)?s.touchMakes+' layups & floaters':s.reps+' dunks'):
    (team===-1?'Draw':team?'Tide wins':'Sun wins')+' · '+s.score.join(' – ');
  s.result={winners,scores,practice:s.practice,message:summary}
}
function periodEnd(s){
  if(s.league&&s.period<4){
    const team=+(s.period===1||s.period===2);
    s.period++;s.left=60;s.fouls=[0,0];s.ft=null;
    announce(s,'Quarter '+s.period,1.4);
    restart(s,s.p[team],1.25,'set');return
  }
  if(s.score[0]!==s.score[1]||s.ot)return finish(s);
  s.ot=true;s.period++;s.left=30;s.fouls=[0,0];s.ft=null;
  announce(s,'Overtime · next basket wins',1.5);
  restart(s,s.p[1-s.pos],1.3,'set')
}
function resetClock(s,team,secs=24){
  s.shot=secs;s.pos=team;s.clock=0;s.half=false;s.rebound=false;
  for(const p of s.p){p.postTime=0;p.paint=0;p.emoted=false}
}
function cancel(p){
  p.form=null;p.slam=null;p.charging=false;p.pending=null;p.triple=0;
  p.post=false;p.drift=null;p.plant=null;p.seq='';p.lastFake=-1;p.from=-1;p.catchTime=-1
}
function possess(s,p,why,from=-1){
  const b=s.ball,change=s.pos!==p.team;
  if(change)resetClock(s,p.team);
  else if(why==='rebound'&&b.rimTouch)resetClock(s,p.team,14);
  if(why==='rebound'){
    if(!change)p.boardUntil=s.age+1.65;
    if(p.r.animal==='stag'&&change)p.breakUntil=p.clock+6;
    proc(p,'reb',2);p.stats.reb++;heat(p,12);event(p,change?'Rebound':'Offensive board')
  }
  if(why==='steal'){
    if(p.r.animal==='panther'||p.r.animal==='lynx')p.breakUntil=p.clock+5.4;
    p.stats.stl++;heat(p,19);event(p,'Steal');announce(s,'Stolen!',.64);
    if(from>=0)s.p[from].stats.to++
  }
  p.triple=why==='pass'&&speed(p)<3&&!p.air?s.age+1.12:0;
  if(why==='pass'){p.from=from;p.catchTime=s.age;heat(s.p[from],3)}
  else {p.from=-1;p.catchTime=-1}
  if(s.practice&&s.n===1&&p.team===1&&why!=='snatch'){restart(s,s.p[0],.79,'gym');return}
  p.call=0;p.safe=.25;p.seq='';p.plant=null;p.hand=p.oldHand=p.r.hand;
  p.lastFake=-1;p.reach=0;
  s.rebound=false;s.half=s.half||front(p)>=0;
  s.ball={x:b.x,y:b.y,z:b.z,who:p.id,kind:'hold',last:p.id,phase:1,to:-1,perfect:false,worth:0,
    gather:{x:b.x,y:b.y,z:b.z,t:0}}
}
function restart(s,receiver,seconds,how='inbound'){
  const b=s.ball,team=receiver.team;
  resetClock(s,team);
  s.dead=seconds;s.ball={x:b.x,y:b.y,z:b.z,kind:b.kind==='net'?'net':'inbound',who:-1,last:b.last,to:receiver.id,phase:1,perfect:false,worth:0};
  const places=s.p.map(p=>{
    cancel(p);
    p.stun=p.reach=p.box=p.jumpCD=0;p.guard=p.screen=p.sprint=false;
    const rest=p.fall ? max(0,p.fall.duration-p.fall.elapsed) : 0;
    p.energy=min(100,p.energy+(how==='set'?38:12));p.air=null;
    let tx=clip(p.x+p.vx*.35,3,91),tz=clip(p.z+p.vz*.35,-22,22),d=dir(team);
    if(how==='victory'){tx=p.fall?.tx??p.x;tz=p.fall?.tz??p.z}
    else if(how==='set')({x:tx,z:tz}=spot(p.id,team));
    else if(how==='gym'){
      tx=s.save?.x??62;tz=s.save?.z??0;
      if(p.team){tx=mix(tx,88.75,.32);tz*=.6}
    }else if(how==='ft'){
      const slot=p.id===receiver.id?-1:s.p.filter(q=>q.id!==receiver.id&&q.id<p.id).length;
      const row=slot>>1;
      tx=hoop(team)-d*(slot<0?14.4:row<3?3+row*3.6:20+5*(row-3));
      tz=slot<0?0:(slot%2?1:-1)*(row<3?9.8:12)
    }else if(how==='inbound'){
      if(p===receiver){tx=47-34*d;tz=clip(p.z*.5,-6,6)}
      else {
        tx=clip(tx+d*(p.team===team?6:14),3,91);
        if((tx-47)*d< -26)tx=47+d*(-26+(p.id>>1)*2);
      }
    }
    return {x:p.fall?.tx??p.x,z:p.fall?.tz??p.z,y:p.y,tx,tz,hang:p.act==='hang',rest}
  });
  s.reset={places,how,seconds,x:b.x,y:b.y,z:b.z}
}
function deadBall(s,dt){
  const b=s.ball,k=s.reset,p=s.p[b.to],d=dir(p.team);
  s.dead=max(0,s.dead-dt);
  const t=clip(1-s.dead/k.seconds),u=smooth(t),wait=k.netTime??(k.netTime=b.kind==='net'?.32:.02);
  for(const q of s.p){
    const a=k.places[q.id],elapsed=t*k.seconds,hold=a.hang?.56:min(k.seconds*.77,a.rest);
    if(q.fall&&elapsed<a.rest){
      fallStep(q,dt);q.y=a.y*(1-smooth(elapsed/.3));q.vy=0;continue
    }
    q.fall=null;
    const move=clip((elapsed-hold)/max(.01,k.seconds-hold)),f=6*move*(1-move)/(k.seconds-hold);
    q.vx=(a.tx-a.x)*f;q.vz=(a.tz-a.z)*f;
    q.x=mix(a.x,a.tx,smooth(move));q.z=mix(a.z,a.tz,smooth(move));
    q.y=a.y*(1-smooth(a.hang?(elapsed-.29)/.23:t*2.5));q.vy=0;
    const heading=speed(q)>3 && t<.8?atan2(q.vz,q.vx):q.team===p.team?face(q):atan2(p.z-q.z,p.x-q.x);
    if(!a.hang)q.yaw=turn(q.yaw,heading,dt*11);
    else if(elapsed>.57)q.yaw=turn(q.yaw,atan2(a.tz-a.z,a.tx-a.x),dt*7.5);
    if(q.act==='hang'&&elapsed>.465){
      q.charging=false;q.grade='';q.feedback=q.meter=0;
      action(q,'land',.26)
    }
  }
  if(k.how==='victory'){
    // Let a winning gesture play before the results overlay. The ball drops
    // through the net, then bounces at 53% of the previous impact speed.
    let age=t*k.seconds,flight=sqrt(2*(k.y-R)/G);
    if(age<flight)b.y=k.y-G*age*age*.5;
    else{
      age-=flight;
      const speed=G*flight*.53;
      b.y=R+max(0,age*(speed-.5*G*age))
    }
    if(!s.dead){s.reset=null;finish(s)}
    return
  }
  const v=smooth((t-wait)/(1-wait)),height=mix(k.y,min(k.y,3.1),(1-(1-clip(t/max(.01,wait)))**1.64));
  b.x=mix(k.x,p.x+.85*d,v);b.z=mix(k.z,p.z+1.16*p.hand*d,v);
  b.y=mix(height,feet(p)*.58,v)+4*v*(1-v)*clip(dist(k,p)*.18,1,8);
  if(t>wait)b.kind='inbound';
  if(!s.dead){
    s.reset=null;
    for(const q of s.p){q.vx=q.vz=0;q.air=null;q.guard=false}
    possess(s,p,'check');p.safe=.56
  }
}
function violation(s,label,offender){
  if(offender)offender.stats.to++;
  const r=select(s,p=>p.team!==s.pos,p=>-dist(p,s.ball));
  if(!r)return;
  announce(s,label,1.28);restart(s,r,.79,'sideout')
}

// Poses and the real ball share one path. A transfer crosses the body on the floor beat.
// In a wrap, the ball travels behind the hips before arriving in the opposite hand.
function holdBall(s,p,dt){
  const b=s.ball,h=feet(p),q=p.anim,a=p.act,d=p.drift,run=clip(speed(p)/17);
  const moving=d && d.t<d.total;
  const t=moving?d.t/d.total:1, bend=sin(PI*t);
  const side=moving?mix(p.oldHand,p.hand,smooth((t-.18)/.61)):p.hand;
  let x=(.65+run*.51),z=(1.5+.25*run)*side,y;
  if(moving){
    b.phase=(1+t*(d.double?4:2))%2;
    if(a==='behind'){x-=2.38*bend;z+=.44*side*bend}
    if(a==='tween'||a==='dropstep')x-=.92*bend;
    if(a==='sham'||a==='hesi'||a==='jab')z+=.64*bend*p.side;
    if(a==='spin')x*=.58;
    if(d.double)z=1.69*(p.hand*cos(TWO_PI*t))
  }else b.phase=(b.phase+dt*(3.36+1.67*run+.007*attr(p,'handle')))%2;
  const beat=1-abs(b.phase-1);
  y=mix(R,(.58-.085*run-(p.post?.1:0))*h,beat*(2-beat));
  if(moving&&d.low)y=R+(y-R)*(1+(d.low-1)*bend);
  if(p.post){x=.45;z=p.hand*1.76}
  if(p.charging&&!p.slam||a==='fake'){
    const pct=a==='fake'?.78*sin(PI*q):p.meter;
    const high=smooth((pct-.14)/.73),clutch=(a==='jelly'||a==='clutch')?sin(PI*clip((pct-.45)/.5)):0;
    const form=p.form?.motion;
    y=h*mix(.55,1.12,high)-clutch*2.2+(form?.release||0)*high;
    x=mix(1.46,1.03,high)+clutch*.42+(.27*h-mix(1.46,1.03,high))*smooth((y/h-.5)/.22)*(1-smooth((y/h-.95)/.15));
    z=p.hand*mix(.84,a==='hook'?1.87:.37+(form?.elbow||0)*.2,high)
  }else if(p.slam){
    const w=smooth((q-.035)/.68);
    y=mix(h*.59,10.86-p.y,w)-.47*smooth((q-.84)/.16);
    x=mix(.54,1.12,smooth((q-.58)/.42))-1.35*sin(PI*q);
    z=p.hand*(mix(1.55,.08,smooth((q-.60)/.40))+.34*sin(PI*q));
  }else if(a==='fakepass'){y=h*.66;x=1.23+sin(PI*q);z=.51*p.hand}
  else if(p.triple>s.age){
    y=h*.56;x=1.16;z=.8*p.hand;
    if(moving){z=mix(z,1.69*p.side,bend);x-=bend*.27}
  }else if(p.air||s.ft){y=h*.7;x=1.14;z=.65*p.hand}
  const stop=s.impact;
  if(stop?.style==='snatch'&&stop.actor===p.id&&stop.t<.61&&!moving&&!p.charging&&!p.slam&&a!=='fake'&&a!=='fakepass'){
    // Palm over the ball, tuck beside the head, then bring the loose hand
    // around the other seam. Only return to a bounce after touching down.
    const dip=smooth((stop.t-.048)/.246),inward=smooth((stop.t-.191)/.214),
       back=smooth((stop.t-.387)/.223),swing=sin(PI*dip);
    x=mix(h*(.229+.062*swing-.044*inward),x,back);
    z=mix(h*(stop.strike*(.182+.059*swing)*(1-inward)+.086*p.hand*inward),z,back);
    y=mix(h*(1.006-.322*dip-.099*inward),y,back);
    b.phase=mix(1,b.phase,back)
  }
  let u=p.x+x*cos(p.yaw)-z*sin(p.yaw),v=p.z+x*sin(p.yaw)+z*cos(p.yaw);
  if(p.slam){
    const style=p.dunkStyle;
    if(style==='windmill'){
      const a=smooth(q/.86)*PI;
      x=-1.32*sin(a)+1.26*smooth((q-.56)/.39);
      z=p.hand*(1.25+1.03*sin(a))*(1-smooth((q-.67)/.31));
      y=mix(.55*h,10.83-p.y,(1-cos(a))*.5)-.48*smooth((q-.87)/.13)
    }else if(style==='two'||style==='lob'){
      const a=smooth(q/.63);
      z=p.hand*mix(.75,.03,a);x=1.32-.48*sin(PI*q);
      y=mix((style==='lob'?1.03:.63)*h,10.74-p.y,a)-.4*smooth((q-.87)/.13)
    }else if(style==='reverse'){
      const a=smooth((q-.49)/.5);x=mix(.35,-1.23,a);z=p.hand*mix(1.83,.03,a)
    }
    if(p.slam.evade){
      const tuck=sin(PI*clip((q-p.slam.evade)/(.92-p.slam.evade)));
      y-=tuck*2.02;z+=p.hand*tuck*.54
    }
    u=p.x+x*cos(p.yaw)-z*sin(p.yaw);v=p.z+x*sin(p.yaw)+z*cos(p.yaw)
  }
  if(p.slam){u=mix(u,hoop(p.team),smooth((q-.73)/.27));v=mix(v,0,smooth((q-.73)/.27))}
  // Keep the physical ball continuous even when a later stroke interrupts an
  // earlier one below the knee. Carry its velocity into the next hand path.
  const id=moving||p.slam||p.charging||a==='fake'||a==='fakepass'?p.epoch:p.post?-2:0;
  if(dt>0&&b.pose!==undefined&&id!==b.pose){
    b.gather={x:b.x,y:b.y,z:b.z,t:0,vx:b.vx||0,vy:b.vy||0,vz:b.vz||0,
      duration:moving?.092:p.slam||p.charging?.133:.116}
  }
  b.pose=id;
  if(b.gather){
    const g=b.gather,k=clip((g.t+=dt)/(g.duration||.114)),f=smooth(k),lead=g.t*(1-k)*.59;
    u=mix(g.x+lead*(g.vx||0),u,f);v=mix(g.z+lead*(g.vz||0),v,f);y=mix(g.y+lead*(g.vy||0)-p.y,y,f);
    if(k>=1)b.gather=null
  }
  y=max(R,p.y+y);
  if(dt>0){
    const dx=u-b.x,dy=y-b.y,dz=v-b.z;
    const maxMove=(p.slam||p.air?54:moving?44:39)*dt;
    const ratio=clip(maxMove/max(.001,hypot(dx,dy,dz)));
    b.vx=dx*ratio/dt;b.vy=dy*ratio/dt;b.vz=dz*ratio/dt;
    b.x+=dx*ratio;b.y+=dy*ratio;b.z+=dz*ratio
  }else if(!b.ready){b.x=u;b.y=y;b.z=v}
  b.ready=true
}
function jump(p,height,seconds,type,start=p.y){
  p.air={type,t:0,total:seconds,peak:height,start};p.jumpCD=seconds+.17
}
function airStep(p,dt){
  const a=p.air;
  if(!a)return;
  const q=clip((a.t+=dt)/a.total),u=p.y;
  p.y=max(0,a.start*(1-q)+4*q*(1-q)*a.peak);p.vy=(p.y-u)/dt;
  if(q>=1){
    p.air=null;p.vy=p.y=0;p.signature='';
    if(!p.charging&&!p.slam&&!p.fall)action(p,'land',.18)
  }
}
function footwork(p,act,name,dx,dz,secs,hand,safe=.13,twice=false,curve=0){
  const C=cos(face(p)),S=sin(face(p));
  const pivot=p.r.animal==='leopard'&&(act==='dropstep'||act==='spin'&&name.startsWith('Post'));
  if(pivot){
    // Sell a shoulder fake, then turn around the planted foot into the lane.
    curve-=Math.sign(dz)*.91;dx*=1.16;secs*=.9;safe+=.06
  }
  p.plant={act,until:p.clock+secs+.69};
  p.drift={t:0,total:secs,dx,dz,C,S,double:twice,curve,heading:p.yaw};p.oldHand=p.hand;p.hand=hand;
  p.safe=max(p.safe,safe);p.chain=.27;
  action(p,act,secs,name,Math.sign(dz)||hand)
  if(pivot)p.signature='pivot'
}
// The first stroke is live immediately. For 340 ms a continuation can redirect the
// next plant; the opening hand, not the new hand, determines the mirrored command.
function dribble(s,p,k,u){
  if(p.triple>s.age&&['X','C','Z'].includes(k)&&(s.age-p.lastKey>.34||!p.seq)){
    const side=k==='X'?p.hand:k==='C'?1:-1;
    if(!spend(p,u.d?5:2))return;
    const label=k==='X'?'Pivot':'Jab';
    if(u.d)p.triple=0;
    p.lastKey=s.age;p.origin=p.hand;p.seq=k;
    footwork(p,k==='X'?'spin':'jab',label+(u.d?' exit':''),u.d?3.23:.32,side*(u.d?2.91:.75),u.d?.32:.245,u.d?side:p.hand,.145);
    return
  }
  p.triple=0;
  const last=s.age-p.lastKey<=.34?p.seq:'', h=last?p.origin:p.hand;
  const same=h===1?'C':'Z',other=h===1?'Z':'C',seq=last+k;
  const push=!!u.d, f=u.fwd,l=u.side;
  let result,combo=true;
  // act, label, forward feet, sideways feet, duration, cost, end hand, protected time, double, curve
  if(seq===same+'X'+other)result=['spin','Spin drive',4.85,-2.95*h,.44,7,-h,.29,false,1.7*h];
  else if(seq==='XX')result=['snatch','Snatchback',-4.52,-1.3*h,.28,6,-h,.17];
  else if(seq===same+'X')result=['behind',push&&f>.4?'Forward wrap':push&&f<-.4?'Backward wrap':'Behind the back',f*2.83,-3.65*h,.29,4.5,-h,.23];
  else if(seq==='X'+other)result=['behind','Double wrap',f*2.27+1.05,2.45*h,.35,6,h,.23,true,-h];
  else if(seq===same+same)result=['cross','Double cross',1.54+f,2.48*h,.31,6,h,.15,true,-1.26*h];
  else if(seq===other+other)result=['tween',push&&f>.4?'Forward tween':'Between the legs',.75+f*1.5,-2.62*h,.26,5,-h,.2];
  else if(seq==='VV')result=['sham','Shamgod',2.78,-3.29*h,.35,6,-h,.15,false,2.04*h];
  else if(seq==='V'+other)result=['tween',push?'Double tween':'Wrap to tween',2.71,-2.35*h,.3,5.5,-h,.2,push,h];
  else if(seq==='V'+same)result=['tween','Double tween',1.79+f,3.1*h,.3,4.7,h,.15,true,-1.08*h];
  else {
    combo=false;
    const hand=p.hand;
    if(k==='H')result=['switch','Switch hand',0,-.42*hand,.18,1.6,-hand,.13];
    else if(k==='X')result=['stepback',push&&abs(l)>.4?'Diagonal stepback':'Stepback',push?-4.68:-3.57,l*(push?3.17:1.45),.27,6,hand,.115];
    else if(k==='V')result=['spin','Half spin',1.22*f,1.55*hand,.265,5,hand,.165];
    else if((k==='C'?1:-1)===hand)result=push?
      ['jab',f<-.4?'Retreat glide':f>.4?'Driving glide':'Glide',f<-.4?-2.96:f>.4?3.27:1.2,2.6*hand,.265,6,hand,.12]:
      ['hesi','Hesitation',-.53+f*.82,1.41*hand,.22,3,hand,.09];
    else if(push&&l*hand>.35)result=['cross','Misdirection',f*1.68,2.87*hand,.265,5.55,-hand,.155,false,-1.16*hand];
    else if(push&&l*hand<-.35)result=['cross','Lateral cross',.28,-3.43*hand,.25,5,-hand,.13];
    else if(push&&f>.4)result=['cross','Push cross',3.16,-2.04*hand,.25,5,-hand,.14];
    else result=['cross',push?'Escape cross':'Crossover',push?-1.28:f*1.99,-2.7*hand,.24,5,-hand,.125]
  }
  result=M.handle(p,result,{push,f,l,h,combo,k,seq});
  let [act,label,dx,dz,t,c,end,safe,twice,curve]=result;
  const handle=attr(p,'handle'),chain=p.drift&&!combo;
  // Forward, lateral and timing are independent. Curvature is the extra
  // excursion at mid-stride and returns to zero on the next plant.
  const key=push?'escape':'stand',packageMove=M.move(p.build,key);
  dx*=packageMove.forward; dz*=packageMove.side; t*=packageMove.seconds;
  if(push&&act==='cross'&&p.r.animal==='rabbit'&&f>.45){dx*=1.18;dz*=.84;safe+=.045}
  c*=packageMove.cost;curve=(curve||0)+packageMove.curve*(Math.sign(dz)||h);
  if(push&&act!=='switch'&&act!=='stepback'&&act!=='jab'){dx+=(f||.3)*1.07;dz*=1.17;c+=1.75}
  if(combo)c*=1-.092*proc(p,'handle',1);
  if(act==='stepback'||act==='snatch')dx*=1+.054*proc(p,'space',3);
  if(!spend(p,c*(1.38-.0051*handle)))return event(p,'Low energy',.44);
  const amp=(.76+.00325*handle)*(chain?.71:1);
  t*=1.24-.003*handle-.015*proc(p,'cross');
  p.seq=combo?seq:k;p.origin=combo?h:p.hand;p.lastKey=s.age;
  footwork(p,act,label,dx*amp,dz*amp,t,end,safe+.01*badge(p,'cross'),twice,curve);
  p.handleMotion=key;p.drift.low=packageMove.low;
  if(s.practice)s.recap=p.seq.split('').join(' → ')+' · '+label;
  if(combo&&!result.substitute){
    const {C,S}=p.drift;
    for(const q of s.p){
      if(q.team===p.team||dist(q,p)>5.6||q.air||q.stun||q.fall||q.screen)continue;
      const slide=-q.vx*S+q.vz*C, wrong=-slide*Math.sign(dz);
      const misread=act==='snatch'?max(wrong,-q.vx*C-q.vz*S):wrong;
      const fresh=q.lastBreak==null||s.age-q.lastBreak>3;
      const attack=misread>2?proc(p,'ankles',3):0,defense=misread>2?proc(q,'balance',3):0;
      const committed=misread>=4.4-.41*attack+.91*defense;
      const beatsGuard=!q.guard||misread>11&&handle-attr(q,'defense')>=19;
      if(fresh&&committed&&beatsGuard&&p.energy>8){
        const side=Math.sign(slide)||h,travel=clip(misread*.26,1.8,4);
        q.lastBreak=s.age;
        knockdown(q,'ankle',.95,'Ankles!',C*1.46-S*side*travel,S*1.46+C*side*travel,-side);
        impact(s,'ankle',p,q,label,.95);
        p.stats.ankles++;heat(p,13);announce(s,'Ankle breaker!',.83);
        break
      }
      if(misread>3.4&&!q.guard){
        q.stun=.19;q.contact=.19;action(q,'stumble',.32,'Wrong foot');heat(p,4)
      }
    }
  }
}
function gatherStep(p,...step){
  const post=p.post||step[1].startsWith('Post')||step[1].startsWith('Fake to');
  footwork(p,...M.gather(p,step,post))
}
function gather(s,p,u,double){
  const side=u.side?Math.sign(u.side):-p.hand;
  if(double&&p.post&&M.kit(p).post.includes('dropstep')&&abs(u.side)>.45&&p.spinFake>s.age){
    p.postFake=u.d?'Fake to fade':'Fake to hook';
    gatherStep(p,'dropstep',p.postFake,1.39,1.43*side,.25,side,.19)
  }
  else if(double&&p.post)gatherStep(p,'dropstep','Drop step',2.76,2.02*side,.34,side,.235);
  else if(double&&u.d)gatherStep(p,'euro','Euro step',4.18,2.5*side,.4,side,.28,false,-1.84*side);
  else if(double)gatherStep(p,'spin','Spin gather',2.81,2.29*side,.38,side,.26,false,-.63*side);
  else if(p.post&&abs(u.side)>.45&&side!==p.hand){
    if(M.kit(p).post.includes('spin'))p.spinFake=s.age+.38;
    gatherStep(p,'spin','Post spin gather',1.42,2.47*side,.3,side,.21)
  }
  else if(p.post)gatherStep(p,'hop','Post hop',1.44*u.fwd,2.19*side,.265,side,.13);
  else if(u.d){
    const retreat=u.fwd<-.5;
    if(!retreat&&abs(u.side)>.45&&side!==p.hand)gatherStep(p,'behind','Wrap gather',1.78*u.fwd,3.06*side,.29,side,.21);
    else if(!retreat&&!u.fwd&&!u.side)gatherStep(p,'hesi','Shot hesitation',-.51,.76*p.hand,.25,p.hand,.11);
    else gatherStep(p,'hop',retreat?'Hop back':abs(u.side)>.4?'Side hop':'Hop step',retreat?-3.8:2.1*u.fwd,3.04*u.side,.28,side,.16)
  }else if(abs(u.fwd)+abs(u.side)>.6)gatherStep(p,'hesi','Pull-up hesitation',-.38,1.32*u.side,.22,p.hand,.08);
  else {action(p,'fake',.28,'Pump fake');p.safe=.08}
  if(p.drift){
    p.drift.total*=1-.046*proc(p,'fakes',3);p.span=p.drift.total
  }
  if(double){p.lastFake=-1;p.finisher=s.age+.77}
  else p.lastFake=s.age;
  spend(p,double?5:2)
}
function sticks(u){
  let x=Number.isFinite(u.mx)?clip(u.mx,-1,1):0,y=Number.isFinite(u.my)?clip(-u.my,-1,1):0;
  if(u.left||u.right)x=+!!u.right-+!!u.left;
  if(u.up||u.down)y=+!!u.up-+!!u.down;
  const mag=max(1,hypot(x,y));
  return {...u,side:x/mag,fwd:y/mag,press:u.press||{}}
}
function travel(s,p,u,dt){
  if(p.fall)return fallStep(p,dt);
  const own=s.ball.who===p.id;
  const r=p.r,a=p.ai,d=dir(p.team),charging=p.charging;
  const limits=p.screen||p.slam||s.ft||p.stun>0;
  const move=hypot(u.fwd,u.side)>.06;
  p.sprint=!!(u.d&&move&&!limits&&!p.guard&&!p.post&&!charging&&p.energy>1);
  if(p.sprint&&!spend(p,dt*(own?10:7.4)))p.sprint=false;
  const v=own?attr(p,'dribble'):p.guard?attr(p,'lateral'):attr(p,'speed');
  const transition=p.sprint&&front(p)<0&&s.pos===p.team;
  const chaseBall=move&&s.ball.kind==='loose'&&
    d*((s.ball.x-p.x)*u.fwd+(s.ball.z-p.z)*u.side)>0;
  const outlet=p.r.animal==='lynx'&&p.breakUntil>p.clock&&own&&p.sprint;
  const bonus=1+(transition?.026*proc(p,'pace',1):0)+(chaseBall?.034*proc(p,'motor',1):0)+(outlet?.08:0);
  const speedMax=bonus*(8.25+.089*v)*(p.sprint?1.41:p.post?.46:p.guard?.87:1)*(.73+.27*clip(p.energy/34));
  let tx=d*u.fwd*speedMax,tz=d*u.side*speedMax;
  const burst=move&&!limits&&!charging&&speed(p)<6?1+.055*proc(p,'fast',1):1;
  let acc=clip((7.15+.069*attr(p,'accel'))*burst*dt);
  if(p.stun>0){tx=0;tz=0;acc=.19}
  else if(p.slam){return}
  else if(limits){tx=tz=0;acc=.6}
  else if(p.drift){
    const f=p.drift,t=clip(f.t/f.total),k=clip((f.t+=dt)/f.total);
    const speed=(.73*(smooth(k)-smooth(t))+.27*(k-t))/dt;
    const dx=f.dx*speed,dz=f.dz*speed+f.curve*(sin(PI*k)-sin(PI*t))/dt;
    tx=dx*f.C-dz*f.S+tx*.12;tz=dx*f.S+dz*f.C+tz*.12;acc=.89;
    if(k>=1){p.moveEnd={dx:f.dx,dz:f.dz,curve:f.curve,S:f.S,C:f.C,epoch:p.epoch};p.drift=null}
  }else if(charging&&p.form){
    const form=p.form;
    tx=form.vx;tz=form.vz;acc=.42;
    if(form.finish&&range(p)<1.43){tx*=.17;tz*=.17}
  }else if(p.air){acc=.055;tx*=.54;tz*=.54}
  else if(p.reach){tx*=.48;tz*=.48}
  p.vx=mix(p.vx,tx,acc);p.vz=mix(p.vz,tz,acc);
  p.x+=p.vx*dt;p.z+=p.vz*dt;
  const moving=abs(tx)+abs(tz)>1.45;
  let yaw=face(p);
  if((p.act==='pass'||p.act==='lob')&&s.ball.last===p.id&&Number.isFinite(s.ball.x1+s.ball.z1))yaw=atan2(s.ball.z1-p.z,s.ball.x1-p.x);
  else if(p.post)yaw+=PI;
  else if(!own&&(!moving||p.guard||p.screen||s.ft||p.air))yaw=atan2(s.ball.z-p.z,s.ball.x-p.x);
  else if(!own&&moving)yaw=atan2(tz,tx);
  else if(own&&p.sprint&&!p.drift&&front(p)<12)yaw=atan2(tz,tx);
  if(p.form?.turn!=null){
    yaw+=p.side*TWO_PI*smooth((p.form.t-p.form.turn)/max(.35,p.form.secs-p.form.turn));
    p.yaw=turn(p.yaw,yaw,dt*30)
  }else if((p.act==='spin'||p.act==='dropstep'&&p.r.animal==='leopard')&&p.drift){
    const f=p.drift;
    const delta=atan2(sin(yaw-f.heading),cos(yaw-f.heading));
    const spin=f.dx>2?TWO_PI*p.side:0;
    const target=f.heading+delta*smooth(f.t/f.total)+
      (spin?spin*smooth(f.t/f.total):p.side*2.23*sin(PI*smooth(f.t/f.total)));
    p.yaw=turn(p.yaw,target,dt*30)
  }else p.yaw=turn(p.yaw,yaw,dt*14);
}
function occupy(s){
  const list=s.p;
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const p=list[i],q=list[j],r=dist(p,q);
    if(r>3.6||s.ft||p.slam||q.slam||p.fall||q.fall)continue;
    const reach=1.88+(p.r.weight+q.r.weight-300)*.0015+
      (p.guard||q.guard?.26:0)+(p.screen||q.screen?.55:0)+(p.box||q.box?.3:0);
    const overlap=reach-r;
    if(overlap<=0)continue;
    let [nx,nz]=r<.01?[0,1]:toward(q.x-p.x,q.z-p.z);
    const weight=(w,other)=>{
      const opposing=w.team!==other.team;
      const bonus=!opposing?1:w.screen?1+.18*proc(w,'screen',3):w.post?1+.134*proc(w,'lowpost',3):
        other.post?1+.147*proc(w,'wall',3):other.screen?1+.143*proc(w,'slip',3):1;
      return bonus*(w.screen?6:w.post?1.92:w.box?2.37:w.guard?1.35:1)*(.28+attr(w,'strength')*.0085+w.r.weight*.0011)
    };
    const a=weight(q,p),resistance=a/(a+weight(p,q));
    p.x-=overlap*nx*resistance;p.z-=overlap*nz*resistance;
    q.x+=overlap*nx*(1-resistance);q.z+=overlap*nz*(1-resistance);
    if(p.team!==q.team){
      p.contact=q.contact=.19;
      if(p.screen&&p.r.animal==='wolf')p.screenUntil=p.clock+3.4;
      if(q.screen&&q.r.animal==='wolf')q.screenUntil=q.clock+3.4;
      if(q.screen&&!p.screen&&speed(p)>5)p.stun=.12-.019*badge(p,'slip');
      if(p.screen&&!q.screen&&speed(q)>5)q.stun=.12-.019*badge(q,'slip')
    }
  }
  for(const p of list){p.x=clip(p.x,1.1,92.9);p.z=clip(p.z,-24.16,24.16)}
}

// Contest is a cone facing the rim. A body behind the shooter and a closed-out
// defender with both hands up cannot produce the same release window.
function coverage(s,p){
  if(s.ft)return 0;
  const near=range(p)<9;
  const [nx,nz]=toward(hoop(p.team)-p.x,-p.z);
  let strongest=0,total=0;
  for(const q of s.p){
    if(q.team===p.team||q.stun)continue;
    const gap=dist(p,q),span=q.r.wingspan/12;
    const reach=span+.75+(q.guard?.84:0)+.41*q.y;
    if(gap>reach)continue;
    const side=((q.x-p.x)*nx+(q.z-p.z)*nz)/(gap||1);
    const weight=clip((reach-gap)/(reach-1.46))*(.34+.66*clip(side+.4));
    const intensity=(.64+.0038*attr(q,near?'interior':'defense')+badge(q,'clamps')*.025)*
        (q.act==='block'?1.31:q.guard?1:.52);
    if(p.charging&&weight>.16)proc(q,'clamps');
    const presence=gap<4.2?(p.charging?proc(q,'presence',3):badge(q,'presence')):0;
    const pressure=weight*(intensity+.043*presence)*clip(1+.09*(feet(q)+q.y-feet(p)-p.y),.55,1.32);
    total+=pressure;strongest=max(strongest,pressure)
  }
  return clip(strongest*.84+total*.16)
}
// A signature builds on the player's normal timing. It requires the right
// lead-in or location and keeps the same input and release meter.
function specialtyShot(p,f){
  if(f.free)return;
  const last=p.plant?.until>p.clock?p.plant.act:'';
  const step=last==='stepback'||last==='snatch',fade=f.kind==='fade';
  function adjust(seconds,green,contest,reach,arc,drift=0){
    const m=f.motion||{};
    f.motion={...m,green:(m.green||1)*green,contest:(m.contest||1)*contest,
      release:(m.release||0)+reach,arc:(m.arc||0)+arc};
    f.secs*=seconds;
    const [x,z]=toward(hoop(p.team)-p.x,-p.z);
    f.vx+=x*drift/f.secs;f.vz+=z*drift/f.secs
  }
  switch(p.r.animal){
    case 'cheetah':
      if(step&&f.worth===3)adjust(.92,1.03,.92,0,.08);
      break;
    case 'fox':
      if(f.kind==='layup'&&['cross','behind','tween'].includes(last))adjust(.94,1.09,.77,-.17,.28);
      break;
    case 'bulldog':
      if(f.key==='mid'&&f.distance<=18&&abs(p.z)>4&&abs(p.z)<11)adjust(.95,1.09,.97,0,.12);
      break;
    case 'tiger':
      if(fade&&front(p)>32)adjust(.98,1.06,.87,.21,.13,-.28);
      break;
    case 'jaguar':
      if(f.kind==='reverse')adjust(.95,1.08,.8,-.17,.33);
      break;
    case 'bison':
      if(step&&f.worth===3)adjust(1.02,1.13,.85,.14,.31,-.47);
      break;
    case 'hawk':
      if(f.corner&&f.catchShot)adjust(.925,1.09,.89,.13,.06);
      break;
    case 'flamingo':
      if(!f.finish&&!f.post&&f.distance>=12)adjust(1.018,1,.89,.33,.31);
      break;
    case 'panther':
      if(f.key==='mid'&&p.breakUntil>p.clock)adjust(.925,1.15,.91,.07,.1);
      break;
    case 'bear':
      if(fade)adjust(1.024,f.post||step?1.13:1,.91,.39,.51,-.78);
      break;
    case 'elephant':
      if(f.post&&f.turn!=null)adjust(.955,1.12,.83,.18,.18);
      break;
    case 'wolf':
      if(f.catchShot&&f.key==='mid'&&p.screenUntil>p.clock)adjust(.93,1.13,.87,.18,.26);
      break;
    case 'boar':
      if(f.putback)adjust(.875,1.13,.78,.23,.11);
      break;
    case 'crane':
      if(f.kind==='hook')adjust(1.084,1.12,.66,.79,.98,.23);
      break;
    case 'leopard':
      if((last==='dropstep'||last==='spin')&&f.distance<13)adjust(.91,1.1,.78,.19,.2);
      break;
  }
}
function facingGlass(p,distance){
  return distance>=6&&distance<=17&&abs(p.z)>=3&&dir(p.team)*(hoop(p.team)-p.x)>1.2;
}
function shootStart(s,p,u,touch=''){
  const distance=range(p),drive=u.fwd>.38||p.vx*dir(p.team)>6;
  const moving=abs(u.side)>.45||speed(p)>7;
  const three=isThree(p),post=!touch&&p.post,free=!!s.ft;
  const finish=!free&&!post&&distance<10.6&&(!!touch||drive||distance<5.1||p.finisher>s.age);
  const catchShot=p.from>=0&&s.age-p.catchTime<.98;
  let kind='shot',name='Set shot',key=three?'three':'mid';
  if(free){name='Free throw';key='ft'}
  else if(post){
    if(!u.d&&u.fwd>.45&&distance<=12){kind='shot';name='Turnaround'}
    else if(u.d||u.fwd<-.35||distance>12){kind='fade';name='Post fade'}
    else {kind='hook';name='Post hook'}
    kind=M.post(p,kind);
    if(kind==='shot')name='Turnaround';
    else if(abs(u.side)>.45&&Math.sign(u.side)!==p.hand&&M.kit(p).post.includes('spin'))name=kind==='fade'?'Spin fade':'Spin hook';
    if(p.postFake&&p.finisher>s.age){if(p.postFake.endsWith(kind))name=p.postFake;p.postFake=''}
    key=distance>12?(three?'three':'mid'):'post'
  }else if(finish){
    kind=touch||(front(p)>42?'reverse':(p.floatUntil>s.age||u.d&&distance>6.6)?'floater':'layup');
    kind=M.finish(p,kind);
    name=kind==='reverse'?'Reverse':kind==='floater'?'Floater':'Layup';key='layup'
  }else if(u.fwd<-.4){kind='fade';name='Fadeaway'}
  else if(moving){kind='pullup';name=u.d&&abs(u.side)>.4?'Drifting jumper':'Pull-up'}
  else if(distance<11){key='close';name='Close shot'}
  else if(catchShot)name='Catch and shoot';
  const drift=kind==='pullup'||kind==='fade';
  const shotBase=post&&key!=='post'?mix(attr(p,key),attr(p,'post'),.18):attr(p,key);
  const ability=drift?mix(shotBase,attr(p,'moving'),.39):shotBase;
  const dime=catchShot&&p.from!==p.id&&s.p[p.from]?proc(s.p[p.from],'dime',3):0;
  const jumpShot=!finish&&!free&&kind!=='hook';
  p.shotMotion=free?'free':kind==='hook'?'hook':jumpShot?'jump':kind==='floater'?'float':'lay';
  const custom=jumpShot&&p.build.jumper?.custom;
  const motion=custom?M.shot(p.build):finish?M.move(p.build,p.shotMotion):null;
  const style=jumpShot&&!custom?p.r.style||0:0;
  const secs=(finish?.586:free?.82:kind==='hook'?.72:drift?.79:.756)+
    (.0022*(77-ability))+(catchShot&&!drift?-.014*proc(p,'spotup'):0)+.0011*max(0,33-p.energy);
  let [nx,nz]=toward(hoop(p.team)-p.x,-p.z),d=dir(p.team);
  const duration=secs*(custom?motion.duration:finish?motion.seconds:style===1?.92:style===2?1.08:1);
  const velocity=finish?clip((distance-1.36)/duration,0,11.4):(kind==='fade'?-5.6:0)+(custom?motion.drift/duration:0);
  const lateral=drift?(post?4:kind==='pullup'&&u.d?8.86:5.8)*u.side*d:0;
  const vx=nx*velocity+(kind==='pullup'?p.vx*.18:0),vz=nz*velocity+lateral;
  p.form={kind,name,t:0,secs:duration,motion,style,vx,vz,key,free,post,dime,catchShot,drift,finish,ability,started:distance,worth:free?1:three?3:2,
      distance,wind:false,x:p.x,z:p.z,corner:three&&abs(p.z)>22&&front(p)>32,sprint:!!u.d,
    putback:distance<10&&p.boardUntil>s.age};
  if(name.startsWith('Spin ')||name.startsWith('Fake to'))p.form.turn=0;
  specialtyShot(p,p.form);
  if(p.r.animal==='elephant'&&!free&&!finish&&facingGlass(p,distance)){
    p.form.bank=true;
    if(kind!=='hook')p.form.name=name='Bank shot';
  }
  p.meter=0;p.grade='';p.feedback=0;p.charging=true;p.post=false;p.drift=null;p.pending=null;p.triple=0;
  action(p,kind,p.form.secs,name,u.side?Math.sign(u.side):p.hand);
  if(kind==='fade'&&p.r.animal==='bear')p.signature='fade';
  if(kind==='hook'&&p.r.animal==='crane')p.signature='hook';
  if(p.r.animal==='leopard'&&p.plant?.until>p.clock&&['spin','dropstep'].includes(p.plant.act))p.signature='pivot';
  if(p.id===0&&s.practice)s.save={x:p.x,z:p.z};
  timing(s,p)
}
// Scale the whole range of shot quality into each cap. Rating, pressure,
// fatigue and shot bonuses all apply before rounding. The peak sample is
// always reachable, even when a single 30 Hz step exceeds the entire band.
const GREEN_CAP=Object.freeze({three:5,free:5,two:8,rim:20});
function zone(p,quality,cover,limit,beyond=false){
  const pct=beyond?0:clip(round(limit*quality),1,limit);
  p.green=(100-pct)/100;
  p.contest=round(cover*100);
}
function timing(s,p){
  const f=p.form,cover=coverage(s,p);
  const rangeLimit=26.5+1.1*badge(p,'deep')+.075*(attr(p,'three')-70);
  const beyond=max(0,f.distance-rangeLimit);
  if(f.distance>26.5)proc(p,'deep',3);
  if(f.finish&&cover>.05)proc(p,'contact',3);
  const traffic=f.finish&&cover>.08?.066*proc(p,'traffic',3):0;
  const focus=!f.free&&!f.finish&&cover>.16&&cover<.72?.061*proc(p,'focus',3):0;
  const contact=clip(cover*(1-traffic-focus)*(1-(f.finish?.055*badge(p,'contact'):0))*(f.evade?.64:1)*(f.motion?.contest??1));
  const fade=f.drift?.007*proc(p,'fade')-.03:0;
  let skill=.0062*f.dime;
  if(f.free)skill+=.017*proc(p,'stripe',3);
  else {
    if(f.catchShot)skill+=.0105*proc(p,'catch',3);
    if(f.putback)skill+=.017*proc(p,'putback',4);
    if(f.corner)skill+=.013*proc(p,'corner',4);
    if(f.key==='mid'&&!f.drift)skill+=.011*proc(p,'midrange',3);
    if(f.kind==='floater')skill+=.017*proc(p,'float',4);
    if(f.kind==='layup'&&cover<.22)skill+=.012*proc(p,'lay',3);
    if(f.kind==='pullup'&&f.sprint)skill+=.014*proc(p,'offhand',3);
    if(f.evade)skill+=.016*proc(p,'twists',4)
  }
  const fatigue=(100-p.energy)*.00091*(1-(!f.finish&&!f.free&&p.energy<88?.12*proc(p,'calm',1):0));
  const touch=f.finish&&f.kind!=='floater';
  const type=f.free?.045:f.kind==='floater'?.008:f.finish?.058:f.kind==='hook'?.015:
      f.drift?(f.sprint?-.026:-.013):f.key==='three'?-.016:0;
  const skillScale=clip((f.ability-35)/64,0,1.13);
  const open=clip(.077+.185*skillScale**1.42+skill+type+fade+
    (f.catchShot?.014:0)-fatigue+(active(p,0)?.046:0),.052,.405);
  const depth=f.free?1:1+.005*max(0,f.started-12)+.098*beyond;
  const width=open*(f.motion?.green??(f.style===1?.95:1))*(1-contact*.86)/depth;
  const limit=f.free?GREEN_CAP.free:f.worth===3?GREEN_CAP.three:touch?GREEN_CAP.rim:GREEN_CAP.two;
  const benchmark=f.free?.30:f.worth===3?.24:touch?.315:.275;
  zone(p,width/benchmark,cover,limit,!f.free&&f.started>rangeLimit+15);
  p.meter=clip(f.t/f.secs);
  f.contact=contact;f.rangeLimit=rangeLimit
}
function arc(s,kind,who,x,y,z,time,peak,extra={}){
  const b=s.ball;
  s.ball={kind,who:-1,last:who,to:-1,x:b.x,y:b.y,z:b.z,phase:1,perfect:false,worth:0,
    x0:b.x,y0:b.y,z0:b.z,x1:x,y1:y,z1:z,dur:time,t:0,arc:peak,...extra}
}
function jumper(s,p,u,dt){
  const f=p.form;
  if(!f)return;
  if(f.lobCatch)u={...u,a:f.t/f.secs<.89&&p.air&&p.air.t+dt<p.air.total,press:{}};
  else if(f.finishButton)u={...u,a:!!(u.b||u.press.b),press:{...u.press,b:false}};
  // Room inputs can carry a server-recorded meter sample from the frame
  // that was on the shooter's screen. Only the release uses it. Defenders,
  // the ball, and the clock keep moving normally.
  const sample=!u.a&&!f.lobCatch&&!f.released&&u.release;
  if(sample){
    p.meter=sample.meter;p.green=sample.green;p.contest=sample.contest;
    f.contact=sample.contact
  }
  // A quick finish is a shot, not a pump fake. Judge the actual release
  // once, then let the legs and shooting hand finish their natural motion.
  if(f.quick&&!u.a&&!f.released&&f.t<.55*f.secs){
    f.released={meter:p.meter,green:p.green,contest:p.contest,contact:f.contact};
  }
  if(f.released)u={...u,a:f.t<.55*f.secs,press:{}};
  if(!u.a&&f.t<.143&&!f.free){
    p.charging=false;p.form=null;p.meter=0;p.post=f.post;
    gather(s,p,u,s.age-p.lastFake<.355);return
  }
  if(u.a)f.t+=dt;
  const change=f.finish&&!f.evade&&u.a&&(
    u.press.b&&M.kit(p).gathers.includes('spin')?'spin':
    u.press.k||u.press.l?M.finish(p,u.press.k?'jelly':'clutch'):null);
  if(change){
    f.evade=true;f.kind=change;f.name=change==='jelly'?'Jelly':'Double clutch';
    if(change==='spin'){f.name='Spin layup';f.kind='layup';f.turn=f.t}
    if(change==='jelly'){p.oldHand=p.hand;p.hand*=-1}
    p.act=f.kind;p.side=p.hand;event(p,f.name);
    p.shotMotion='clutch';f.motion=M.move(p.build,'clutch');
    // Change only the unplayed part. The timing meter cannot run backward.
    const ratio=clip(f.t/f.secs),remaining=(f.secs-f.t+.048)*f.motion.seconds;
    const scale=remaining/max(.068,1-ratio);
    f.secs=clip(scale,f.secs*.82,f.secs*1.31);f.t=f.secs*ratio;p.span=f.secs;spend(p,3.5)
  }
  // Grade the last visible sample. Do not move the green boundary between
  // the frame the player released on and the simulation's key-up tick.
  if(u.a)timing(s,p);
  p.anim=p.meter;
  if(f.released){
    p.meter=f.released.meter;p.green=f.released.green;p.contest=f.released.contest;
    f.contact=f.released.contact
  }
  if(!f.wind && f.t>=.33*f.secs){
    f.wind=true;
    if(!f.free){
      const lift=(1.4+.016*attr(p,'vert'))*(f.finish?1:.89)*(f.motion?.lift??(f.style===2?1.1:1));
      jump(p,lift,1.14*f.secs,'shot')
    }
  }
  // At 30 Hz, the first frame crossing the peak is the topmost legal
  // sample. A later release has already left green, even if it looks close.
  const late=sample?sample.late:f.t>=f.secs+dt-1e-8;
  if(late&&u.a&&u.remote&&f.t<f.secs+((f.grace??4)+1)*dt-1e-8){
    p.green=1;return
  }
  if(u.a&&!late)return;
  const error=max(0,p.green-p.meter,late?f.t/f.secs-1:0);
  const perfect=!late&&p.meter>=p.green&&p.green<1;
  const beyond=!f.free&&f.started>f.rangeLimit+15;
  let grade=perfect?'Perfect':beyond?'Out of range':late?(error>.135?'Late':'Slightly late'):
    error<.103?'Slightly early':error>.36?'Very early':'Early';
  if(s.league&&!f.free&&f.contact>.18&&badge(p,'whistle')&&!perfect){
    const defender=select(s,q=>q.team!==p.team&&(q.guard||q.air)&&dist(p,q)<4.32,q=>-dist(q,p));
    if(defender&&rand(s)<.049*badge(p,'whistle')){
      proc(p,'whistle',5);return foul(s,defender,p,f.worth)
    }
  }
  const made=perfect;
  const x=hoop(p.team);
  const miss=made?rand(s)*.17:.56+rand(s)*.48+min(3.8,error*3.14);
  const short=late?-1:1;
  const yaw=face(p)+PI+(rand(s)-.5)*2.75,shortfall=max(0,f.distance-f.rangeLimit-13);
  const tx=x+short*cos(yaw)*miss-cos(face(p))*shortfall,tz=sin(yaw)*miss+sin(face(p))*shortfall;
  const time=f.finish?.46+min(.23,f.distance*.025):min(1.75,.65+.017*f.distance);
  const peak=(f.finish?(f.kind==='floater'?3.82:2.08):max(3.08,.125*G*time*time))+(f.motion?.arc||0);
  holdBall(s,p,0);
  p.grade=grade;p.feedback=1.27;p.charging=false;p.form=null;
  action(p,'release',.42,f.name);spend(p,f.finish?5:4);
  if(active(p,10)&&f.kind==='fade')p.energy=min(100,p.energy+5);
  if(f.free)p.stats.fta++;
  else {p.stats.fga++;if(f.worth===3)p.stats.tpa++}
  arc(s,'shot',p.id,tx,10,tz,time,peak,{made,perfect,worth:f.worth,type:f.kind,free:f.free});
  if(f.bank){
    // Hit the actual plane of the glass, allowing for ball radius. The
    // second leg rebounds toward the original make/miss target so banking
    // never converts a miss into a free bucket.
    const b=s.ball;
    const side=clip(.11*b.z0,-1.45,1.45);
    b.bank={x:tx,y:10,z:tz};
    b.x1=x+dir(p.team)*.82;b.z1=side;b.y1=11.48+abs(side)*.17;
    b.dur=time-.055;
    b.arc=peak*.85;
  }
  if(s.practice)s.recap=grade+' · '+round(f.started)+' ft · '+p.contest+'% contest';
  if(perfect)heat(p,4)
}
function foul(s,defender,shooter,attempts=0){
  defender.stats.pf++;s.fouls[defender.team]++;
  defender.reach=0;defender.stealCD=.81;
  const n=attempts||(s.fouls[defender.team]>=4?2:0);
  if(!n){
    announce(s,'Reach-in · side out',1.13);restart(s,shooter,.86,'sideout');
    s.shot=14;return
  }
  s.ft={id:shooter.id,left:n,total:n,clock:7};
  announce(s,(attempts?'Shooting foul':'Bonus')+' · '+n+' free throws',1.23);
  restart(s,shooter,1.18,'ft')
}
function freeThrowEnd(s,p){
  if(--s.ft.left){
    s.ft.clock=7;
    restart(s,p,.94,'ft');return true
  }
  s.ft=null;return false
}
function basket(s,p,points,label,poster=false){
  const b=s.ball,team=p.team;
  const goAhead=s.score[team]<s.score[1-team]&&s.score[team]+points>s.score[1-team];
  s.score[team]+=points;p.stats.pts+=points;
  const last=!s.practice&&(s.ot||s.goal&&s.score[team]>=s.goal||
    s.left<=0&&(!s.league||s.period>=4)&&s.score[team]>s.score[1-team]);
  if(points>=2){
    const special=points===2?'finish2':'finish3',base=points===2?'two':'three';
    flair(p,(last||goAhead)&&p.build.moves?.[special]?special:base)
  }
  if(points===1)p.stats.ftm++;
  else{p.stats.fgm++;if(points===3)p.stats.tpm++}
  if(poster)p.stats.posters++;
  if(s.practice&&p.id<s.n){
    s.made++;
    if(p.slam)s.reps++;
    else if(['layup','floater','reverse','jelly','clutch'].includes(b.type))s.touchMakes++;
  }
  if(p.from!==-1&&p.from!==p.id&&s.age-p.catchTime<3.6){
    const q=s.p[p.from];q.stats.ast++;heat(q,14);event(q,'Assist',1.05)
  }
  heat(p,poster?33:points===3?24:points===2?18:7);
  s.splash=.42;s.bucket=.5;s.scorer=p.id;s.rimTeam=team;
  announce(s,label+'  +'+points,1.24);
  Object.assign(b,{who:-1,x:hoop(team),z:0,y:9.9,kind:'net',last:p.id});
  if(p.slam){p.charging=false;p.slam=null;p.air=null;p.vx=p.vz=0;action(p,'hang',.53,label)}
  else if(!p.air)action(p,'celebrate',.62);
  if(s.ft&&freeThrowEnd(s,p))return;
  if(last&&points>=2&&p.flair)return restart(s,p,p.act==='hang'?1.31:.84,'victory');
  if(!s.practice&&(s.ot||s.goal&&s.score[team]>=s.goal))return finish(s);
  if(!s.practice&&s.left<=0)return periodEnd(s);
  if(s.practice&&s.n===1)return restart(s,s.p[0],poster?1.49:p.act==='hang'?1.34:.89,'gym');
  const inbound=select(s,q=>q.team!==team,q=>-dist(q,b)+(q.id<s.n?23:0)-(q.fall?34:0));
  restart(s,inbound,poster?1.48:p.act==='hang'?1.34:1.12)
}
function loose(s,last,vx,vy,vz,delay=.135,rebound=false,rimTouch=false){
  const b=s.ball;
  const visual=b.who>=0&&s.p[b.who]?.cosmetic;
  if(visual){
    const v=visual.ball;
    visual.offset={x:v.x-b.x,y:v.y-b.y,z:v.z-b.z}
  }
  s.ball={who:-1,x:b.x,y:b.y,z:b.z,kind:'loose',last,to:-1,perfect:false,worth:0,phase:1,
    vx,vy,vz,t:0,delay,rebound,rimTouch};
  s.rebound=rebound
}
function trackBlock(s,q,p,hit=false){
  if(q.blockHit&&!hit)return;
  const b=s.ball,C=cos(q.yaw),S=sin(q.yaw);
  const off=(b.z-q.z)*C-(b.x-q.x)*S;
  const behind=p&&(q.x-p.x)*dir(p.team)<-.6&&q.air?.chase;
  const pin=p&&range(b,p.team)<1.76&&b.y>9;
  q.side=abs(off)>.15?Math.sign(off):q.hand;
  if(q.anim>=.22&&!q.reachSide)q.reachSide=q.side;q.blockStyle=pin?'pin':behind?'chase':b.y<feet(q)*.86+q.y?'low':abs(off)>1.01?(off<0?'left':'right'):'high';
  const target=p?.slam&&p.cosmetic?.ball||b;
  q.blockTarget={x:target.x,y:target.y,z:target.z};
  if(hit)q.blockHit=true
}
function swat(s,q,p){
  trackBlock(s,q,p,true);proc(q,'rim',3);
  const b=s.ball,d=dir(q.team),dunk=!!p.slam,tip=q.blockStyle;
  // The contest has already been won. A catch needs a closer, higher
  // intersection and the guard input taken at the instant of the jump.
  const caught=q.air?.snatch&&q.y>=1.08&&dist(q,b)<1.66+q.r.wingspan/75&&
    b.y>=q.y+.6*feet(q)&&b.y<jumpReach(q)+.12;
  const style=caught?'snatch':dunk&&tip!=='chase'?'stuff':tip;
  impact(s,'block',q,p,style,.86);
  const e=s.impact;
  Object.assign(e,{strike:q.side,palm:p.hand,angle:tip,dunk,
    finish:dunk?p.cosmetic?.style||p.dunkStyle:b.type||'shot'});
  q.stats.blk++;heat(q,22);p.grade='Blocked';p.feedback=1;p.contact=.28;
  const label={snatch:'Snatch block',stuff:'Dunk stuffed',pin:'Pinned!',chase:'Chase-down!',high:'Swat!',left:'Left-hand swat!',right:'Right-hand swat!',low:'Stripped!'}[style];
  event(q,label);announce(s,label,.84);
  cancel(p);if(p.y>0&&!p.air)jump(p,.12,.34,'fall',p.y);
  knockdown(p,'reel',dunk?.55:.48,'Blocked',d*(dunk?1.91:1.3),q.side*(caught?.84:1.16),p.side);
  if(caught){
    possess(s,q,'snatch');
    q.stats.reb++;q.safe=.45;
    // Blend from the exact visible contact including alternate dunk packages.
    Object.assign(s.ball,{x:e.x,y:e.y,z:e.z,gather:{x:e.x,y:e.y,z:e.z,t:0,duration:.119}});
    return
  }
  const pin=tip==='pin',chase=tip==='chase',low=tip==='low';
  if(style==='stuff')loose(s,q.id,d*3.52+q.vx*.21,-14.9,q.side*3.16+q.vz*.26,.215,true);
  else loose(s,q.id,d*(pin?5:chase?4:11)+q.vx*.3,low?3:pin?-7:chase?6:4,q.side*(chase?14:pin?2:9)+q.vz*.38,.2,true);
  if(s.practice&&s.n===1&&style!=='stuff')restart(s,p,1.23,'gym')
}
function jumpReach(p){return feet(p)*.84+p.r.wingspan/24+.21+p.y+(p.r.animal==='giraffe'?.38:0)}
function blocker(s,p,extra=0){
  const b=s.ball;
  return select(s,q=>q.team!==p.team&&q.air?.type==='block'&&q.y>.46&&
    dist(q,b)<1.43+.14*q.r.wingspan/12+.079*badge(q,'rim')+extra&&
    b.y<=jumpReach(q)+.069*badge(q,'rim')+extra,
    q=>jumpReach(q)-dist(q,b)+attr(q,'block')*.021)
}
function dunkRange(p,running){
  if(B.touchOnly(p.r))return -1;
  const extra=running&&p.r.animal==='stag'&&p.breakUntil>p.clock?.88:0;
  return (running?3.66+.32*badge(p,'reach'):.71)+.036*attr(p,'dunk')+.023*attr(p,'vert')+.054*(p.r.height-75)+extra
}
function canSlam(p,running=false){return !!p&&!!p.r&&range(p)<=dunkRange(p,running)}
function startDunk(s,p,running,alley=false,side=0,back=false){
  if(B.touchOnly(p.r))return;
  if(!alley&&(p.jumpCD>0||p.stun))return;
  const distance=range(p),reach=dunkRange(p,running);
  const catchHeight=alley&&p.air?clip(p.y/max(.1,p.air.peak)):0;
  if(!alley&&distance>reach)return event(p,running?'Get closer':'Sprint into the paint',.64);
  if(!alley&&!spend(p,running?15:11))return event(p,'Low energy');
  const putback=p.boardUntil>s.age?proc(p,'putback',4):0;
  if(running&&!alley)proc(p,'reach',2);
  const lob=alley?proc(p,'lob',4):0;
  const dur=alley?.33:clip(.39+.03*distance,.44,.71);
  // Direction selects a permitted finish. Unsupported directions use
  // the animal's preferred takeoff. Reserve lob catches for actual passes.
  const requested=alley?'lob':back||front(p)>42?'reverse':!running?'two':abs(side)>.36?'windmill':'tomahawk';
  p.dunkStyle=M.dunk(p,requested);
  p.cosmetic=null;
  const drive=p.r.animal==='gorilla'&&(p.post||!running||speed(p)>11)?8:
    p.r.animal==='goat'&&running&&abs(side)>.36?5:p.r.animal==='lion'&&running&&speed(p)>13?6:0;
  p.slam={x:p.x,z:p.z,y:p.y,t:0,dur,alley,poster:-1,oldYaw:p.yaw,bonus:0,liftBonus:3.8*putback+4.1*lob+drive,running,distance,lock:false};
  p.meter=0;p.feedback=0;p.grade='';
  if(s.practice&&p.id===0&&!alley)s.save={x:p.x,z:p.z};
  p.safe=dur;p.post=false;p.guard=false;p.drift=null;p.air=null;p.charging=false;p.form=null;
  p.stats.fga++;action(p,alley?'alley':'dunk',dur,alley?'Alley-oop':running?'Driving dunk':'Standing dunk');
  // On lobs it is the receiver's jump that is timed. At the apex, the
  // receiver meets the pass at the top of the timing bar.
  if(alley)dunkTiming(s,p,false,catchHeight);
  else dunkTiming(s,p,true)
}
function dunkTiming(s,p,held,catchHeight=null,sample=null){
  const a=p.slam;
  if(!a||a.lock)return;
  const cover=coverage(s,p),skill=attr(p,'dunk');
  const power=.62*skill+.20*attr(p,'vert')+.18*attr(p,'strength');
  const window=.056+.0036*max(0,power-43)+.0021*a.liftBonus+
    .014*badge(p,'contact')+(a.alley?.066:a.running?-.0027*a.distance:.032);
  const span=a.dur*(a.remote?.71:.796);
  if(held||catchHeight!=null){
    const quality=(window-.00082*(100-p.energy))*(1-.76*cover)/.268;
    const openPower=skill>=85&&cover<=.04;
    zone(p,openPower?1:quality,cover,GREEN_CAP.rim);
    p.meter=clip(catchHeight??a.t/span)
  }
  p.charging=true;
  if(sample){p.meter=sample.meter;p.green=sample.green;p.contest=sample.contest}
  const late=sample?sample.late:catchHeight==null&&a.t>=span+1/30-1e-8;
  if(a.remote&&held&&late&&a.t<span+((a.grace??4)+1)/30-1e-8){
    p.green=1;return
  }
  if(held&&!late)return;
  const perfect=!late&&p.green<1&&p.meter>=p.green;
  p.charging=false;p.feedback=1.14;p.grade=perfect?'Perfect':late?'Late':p.green-p.meter<.14?'Slightly early':'Early';
  a.lock=true;a.perfect=perfect;a.bonus=perfect?13:-12;
  if(perfect)heat(p,10)
}
function dunkStep(s,p,dt){
  const a=p.slam;
  // Short dunks may have less flight left than the measured return trip.
  // After the last legal meter tick, spread just the remaining reach over
  // that trip. Resume normal speed on release. The meter and clock run in
  // real time, and live defenders can still meet the ball before the rim.
  if(a.remote&&!a.lock&&a.t>=a.dur*.71){
    a.reachStep??=min(dt,(a.dur-a.t)/((a.grace??4)+1));
    a.hang=(a.hang||0)+(dt-a.reachStep);
  }
  a.t+=dt;
  const elapsed=a.t-(a.hang||0),u=elapsed>=a.dur-1e-8?1:clip(elapsed/a.dur),v=smooth(u);
  const [dx,dz]=toward(a.x-hoop(p.team),a.z);
  const x=mix(a.x,hoop(p.team)+dx*1.11,v),z=mix(a.z,dz*1.11,v);
  p.vx=(x-p.x)/dt;p.vz=(z-p.z)/dt;p.x=x;p.z=z;
  p.y=mix(a.y,max(2.24,10.77-feet(p)*1.18),1-(1-u)**2)+sin(PI*u)*.55;p.yaw=turn(p.yaw,face(p)+(p.dunkStyle==='reverse'?p.hand*PI*smooth(u/.73):0),.74);
  p.anim=u;
  if(!a.lock)dunkTiming(s,p,true);
  holdBall(s,p,dt);
  // A style can sweep the visible ball behind the athlete. Run the separate
  // hand path through the same acceleration limits, preserving the official
  // ball used to test blocks and contact regardless of the outfit.
  const visual=p.cosmetic;
  if(visual){
    visual.yaw=turn(visual.yaw,face(p)+(visual.style==='reverse'?p.hand*PI*smooth(u/.73):0),.74);
    holdBall({ball:visual.ball},{...p,yaw:visual.yaw,dunkStyle:visual.style},dt)
  }
  if(u>(p.charging?.68:.39)&&u<.98){
    const defender=blocker(s,p,.34);
    if(defender&&a.poster<0){
      const force=.51*attr(defender,'block')+.27*attr(defender,'interior')+.22*attr(defender,'vert')+3*badge(defender,'rim');
      const power=.52*attr(p,'dunk')+.24*attr(p,'strength')+.24*attr(p,'vert')+3*badge(p,'contact');
      if(force+16*defender.y-28>power+(a.evade?11:0)+a.bonus+a.liftBonus)return swat(s,defender,p)
    }
    const q=select(s,v=>v.team!==p.team&&!v.stun&&v.air?.type!=='block'&&range(v,p.team)<4.9&&dist(p,v)<2.43,v=>attr(v,'interior')-dist(p,v)*5);
    if(q&&a.perfect&&a.poster<0){
      proc(p,'contact',3);p.contact=q.contact=.38;
      const margin=attr(p,'strength')*.32+attr(p,'dunk')*.56+attr(p,'vert')*.12+5*badge(p,'contact')-
        attr(q,'strength')*.33-attr(q,'interior')*.49-attr(q,'block')*.18+(q.guard?-8:14)+a.bonus+a.liftBonus;
      if(q.guard&&!q.air&&margin<-24){
        if(s.league&&speed(q)>6)return foul(s,q,p,2);
        p.air=null;p.slam=null;p.charging=false;action(p,'reel',.42,'Rim out');
        jump(p,.15,.36,'fall',p.y);
        return loose(s,p.id,-dir(p.team)*8,4,p.hand*7,.15,true)
      }
      a.poster=q.id;
      const side=Math.sign((q.z-p.z)*dir(p.team))||-p.hand;
      knockdown(q,'reel',.86,'Posterized',dir(p.team)*3.9,dir(p.team)*side*4.16,side);
      q.posterStyle=p.cosmetic?.style||p.dunkStyle;
      impact(s,'poster',p,q,q.posterStyle,1.07)
    }
  }
  if(u>=1){
    if(a.perfect)return basket(s,p,2,a.poster>=0?'Poster!':a.alley?'Alley-oop!':'Slam!',a.poster>=0);
    // A mistimed dunk rebounds off the iron. Never register a poster or a
    // make, even if no one is in position to block the attempt.
    p.slam=null;p.charging=false;p.vx=p.vz=0;
    action(p,'reel',.38,'Rim out');jump(p,.18,.37,'fall',p.y);
    s.splash=.16;s.rimTeam=p.team;s.shot=14;s.clock=0;
    loose(s,p.id,-dir(p.team)*7.15,5.35,p.hand*5.4,.16,true,true)
  }
}

// Different pass paths share a swept pickup test. Reads are made on the receiver's
// current line of travel, so a cutter can slip behind a denying defender.
const mates=(s,p)=>s.p.filter(q=>q.team===p.team&&q.id!==p.id);
function freeSpace(s,p){
  let gap=99;
  for(const q of s.p)if(q.team!==p.team)gap=min(gap,dist(q,p));
  return gap
}
function passRead(s,p,u){
  const d=dir(p.team);
  return select(s,q=>q.team===p.team&&q!==p,q=>{
    const n=max(.01,dist(q,p)),angle=d*((q.x-p.x)*u.fwd+(q.z-p.z)*u.side)/n;
    return (q.call?34:0)+angle*13+clip(freeSpace(s,q),0,8)+front(q)*.12-.11*n
  })
}
function fakePass(p,q){
  p.pending=null;p.safe=.22;action(p,'fakepass',.295,'Pass fake',q?Math.sign((q.z-p.z)*dir(p.team))||p.hand:p.hand)
}
function throwBall(s,p,q,kind,swing=0){
  const self=kind==='self',lob=self||kind==='lob',bounce=kind==='bounce'||kind==='swingBounce',chest=kind==='chest';
  p.pending=null;
  if(!q)return event(p,'No teammate');
  if(lob&&range(q)>(self?18:25))return event(p,'Too far for a lob');
  const bailout=p.charging&&p.form?.wind?1-.17*proc(p,'bailout',4):0;
  const feed=p.r.animal==='panda'&&range(p)<19&&range(q)<range(p)||
    p.r.animal==='lion'&&range(p)<12&&abs(q.z)>12||p.r.animal==='eagle'&&abs(q.z-p.z)>22;
  const dist0=dist(p,q),pass=max(12,attr(p,'pass')-35*bailout),speed=(chest?46:bounce?31:kind==='flash'?44:36)+.189*pass+1.65*proc(p,'passer')+(feed?5:0);
  const time=clip(dist0/speed+.075,.183,1.44);
  const lead=clip((pass-15)/75,.31,.96);
  const tx=clip(q.x+q.vx*time*lead,1.22,92.78),tz=clip(q.z+q.vz*time*lead,-23.9,23.9);
  const accuracy=(clip((dist0-13)/20)*(1.23-pass*.0111)+1.72*bailout)*(feed?.42:1);
  const z=tz+(rand(s)-.5)*accuracy*4,x=tx+(rand(s)-.5)*accuracy*4;
  holdBall(s,p,0);p.drift=null;p.post=false;p.seq='';p.call=0;p.charging=false;p.form=null;
  const label=kind==='swing'?'Swing pass':kind==='swingBounce'?'Bounce swing':self?'Self lob':lob?'Lob':bounce?'Bounce pass':chest?'Chest pass':kind==='flash'?'No look':'Overhead pass';
  action(p,lob?'lob':'pass',.34,label);
  const b=s.ball;
  // The first few frames of the pass sweep upward from its current dribble height.
  const rise=max(0,(kind==='high'||lob?1.03:.71)*feet(p)+p.y-b.y);
  if(self){
    if(s.practice&&p.id===0)s.save={x:p.x,z:p.z};
    arc(s,'board',p.id,hoop(p.team)+dir(p.team)*1.1,11.69,0,.51+range(p)*.019,2.91,{to:p.id});
  }else if(lob){
    const [nx,nz]=toward(q.x-hoop(p.team),q.z);
    const high=p.r.animal==='unicorn';
    arc(s,'lob',p.id,hoop(p.team)+nx*2.26,9.36,nz*2.26,clip(.53+dist0*.014,.75,1.58),high?5.67:4.79,{to:q.id,high})
  }else {
    arc(s,'pass',p.id,x,feet(q)*.68,z,time,bounce?0:chest?.46:kind==='flash'?1.11:2.61+time*.55,
      {to:q.id,bounce,flash:kind==='flash',swing:kind.startsWith('swing')?swing*dir(p.team):0})
  }
  const flight=s.ball;
  if(rise>.025){
    flight.lift={start:flight.y,rise,t:clip(.052+rise*.014,.06,.151)};
    flight.y0+=rise
  }
  p.feedSpan=flight.lift?.t||0;spend(p,kind==='flash'||lob?3:1.2)
}
function passKeys(s,p,u){
  let button=-1;
  for(let i=1;i<=4;i++)if(u.press['p'+i])button=i-1;
  if(button>=0){
    const q=mates(s,p)[button];
    if(!q)return event(p,'No receiver');
    if(u.k)return fakePass(p,q);
    if(u.j)return throwBall(s,p,q,'lob');
    if(p.pending&&p.pending.id===q.id&&p.pending.until>=s.age)
      return throwBall(s,p,q,u.d||p.pending.fast?'flash':p.pending.swing?'swingBounce':'bounce',p.pending.swing);
    p.pending={id:q.id,fast:!!u.d,swing:abs(u.side)>.35?Math.sign(u.side):0,until:s.age+.186};return
  }
  if(u.press.c&&!(s.practice&&s.n===1)){
    const q=passRead(s,p,u);
    if(u.k)return fakePass(p,q);
    return throwBall(s,p,q,u.j?'lob':u.i?'bounce':u.d?'chest':'high')
  }
  if(u.press.k&&!p.charging&&!u.a)return fakePass(p,null);
  if(u.press.l&&!p.charging&&!u.a)return throwBall(s,p,p,'self');
  if(p.pending&&s.age>p.pending.until)throwBall(s,p,s.p[p.pending.id],p.pending.fast?'chest':p.pending.swing?'swing':'high',p.pending.swing)
}
function trace(b,dt){
  if(b.lift){
    const g=b.lift;
    b.t+=dt;
    const f=smooth(b.t/g.t);
    b.y=g.start+g.rise*f;
    if(f<1)return false;
    dt=b.t-g.t;b.lift=null;b.t=0
  }
  const u=clip((b.t+=dt)/b.dur),v=b.flash?sin(PI*u):0;
  b.x=mix(b.x0,b.x1,u);b.z=mix(b.z0,b.z1,u)+(b.flash?1.6*v:0)+(b.swing||0)*sin(PI*u)*2.23;
  const bound=.59;
  b.y=b.bounce?
    (u<bound?mix(b.y0,R,(u/bound)**1.23):mix(R,b.y1,1-((1-u)/(1-bound))**1.5)):
    mix(b.y0,b.y1,u)+4*b.arc*u*(1-u);
  if(b.adjust!=null){
    const f=clip((b.t-b.adjust)/max(.04,b.dur-b.adjust));
    b.z+=b.off*(b.type==='jelly'?1.27:.33)*sin(PI*f);
    b.y-=sin(PI*f)*((b.type==='clutch'?1.27:.28)-(b.adjustArc||0)-(b.adjustReach||0))
  }
  if(b.t>b.dur-1e-8)b.t=b.dur;
  b.vx=(b.x1-b.x0)/b.dur;b.vz=(b.z1-b.z0)/b.dur;
  b.vy=(b.y1-b.y0+4*b.arc*(1-2*u))/b.dur;
  return b.t>=b.dur
}
function catchPass(s,b,done){
  if(b.lift)return;
  const lob=b.kind==='lob',p=s.p[b.to],passer=s.p[b.last],target=dist(p,b);
  if(b.kind==='board'){
    if(done)arc(s,'lob',p.id,hoop(p.team)-dir(p.team)*3.13,9.7,0,.43,.92,{to:p.id});
    return
  }
  if(b.t>.065){
    const thief=select(s,q=>q.team!==s.pos&&q.stun<=0&&b.y<jumpReach(q)+.05&&
      b.y>=.65+q.y&&dist(q,b)<.90+.16*badge(q,'intercept')+.112*q.r.wingspan/12+(q.reach?.91:q.guard?.28:0),q=>
      attr(q,'steal')*.012-dist(q,b));
    if(thief){
      proc(thief,'intercept',3);
      const advantage=(thief.reach?.52:thief.guard?.19:.09)+.0032*(attr(thief,'steal')-attr(passer,'pass'));
      if(!b.tried)b.tried={};
      if(!b.tried[thief.id]){
        b.tried[thief.id]=true;
        if(rand(s)<advantage||dist(thief,b)<.77)return possess(s,thief,'steal',passer.id)
      }
    }
  }
  if(lob){
    if(b.t>.3&&b.vy<0&&target<3.07+.218*badge(p,'lob')+(b.high?.46:0)&&p.air&&b.y<=jumpReach(p)+.59+.14*badge(p,'lob')){
      if(B.touchOnly(p.r)){
        // Start where the drawn catch met the ball and keep this jump's remaining airtime.
        const incoming={p:s.p,ball:b};frameLob(s,incoming);s.ball=incoming.ball;
        possess(s,p,'pass',passer.id);
        shootStart(s,p,{fwd:1,side:0,d:false},'layup');
        const f=p.form;
        f.wind=true;f.lobCatch=true;f.name='Lob lay-in';f.t=f.secs*.68;
        timing(s,p);p.anim=p.meter;event(p,f.name);return
      }
      possess(s,p,'pass',passer.id);startDunk(s,p,true,true);return
    }
  }else if(b.t>.065&&b.y>.68&&b.y<=jumpReach(p)+.21&&target<2.59+.008*attr(passer,'pass')){
    possess(s,p,'pass',passer.id);event(p,'Catch');return
  }
  if(done)loose(s,b.last,b.vx*.43,lob?-3:1.22,b.vz*.43,lob?.02:0,false)
}
function shotFlight(s,b,done){
  const p=s.p[b.last];
  if(b.t<.29&&b.vy>0&&!b.free){
    const defender=blocker(s,p,b.adjust==null?0:-.57);
    if(defender)return swat(s,defender,p)
  }
  if(!done)return;
  if(b.bank){
    const dest=b.bank;
    arc(s,'shot',p.id,dest.x,dest.y,dest.z,.148,.093,
      {made:b.made,perfect:b.perfect,worth:b.worth,type:b.type,free:false,glass:true});
    return;
  }
  if(b.made)return basket(s,p,b.worth,b.free?'Free throw':b.glass?'Off the glass':b.perfect?'Nothing but net':b.worth===3?'Deep three':'Bucket');
  if(s.ft&&freeThrowEnd(s,p))return;
  if(!s.practice&&s.left<=0)return periodEnd(s);
  if(s.practice&&s.n===1&& !s.defender&&s.autoReturn!==false){
    // Give a solo player their own rebound when in range, otherwise return to spot.
    if(range(p)>12)return restart(s,p,.86,'gym')
  }
  const distance=range(b,p.team),rim=distance<1.52;
  if(rim){
    s.splash=.16;s.rimTeam=p.team;s.shot=14;
    s.clock=0;s.rebound=true;
    const [nx,nz]=toward(b.x-hoop(p.team),b.z);
    loose(s,p.id,nx*(4+rand(s)*7),4+rand(s)*6,nz*(4+rand(s)*7),.096,true,true)
  }else loose(s,p.id,b.vx*.46,b.vy*.51,b.vz*.46,.06,true)
}
function groundBall(s,b,dt){
  b.t+=dt;
  b.x+=b.vx*dt;b.z+=b.vz*dt;b.vy-=G*dt;b.y+=b.vy*dt;
  if(b.y<R){
    b.y=R;b.vy=abs(b.vy)>.79?-b.vy*.61:0;b.vx*=.77;b.vz*=.77
  }
  if(b.x<.4||b.x>93.6||abs(b.z)>24.66){
    if(s.practice&&s.n===1)return restart(s,s.p[0],.8,'gym');
    const out=s.p[b.last],r=select(s,q=>q.team!==out.team,q=>-dist(q,b));
    if(r){
      announce(s,'Out of bounds',.94);restart(s,r,.73,'sideout');return
    }
  }
  if(b.t<b.delay)return;
  const q=select(s,p=>{
    if(p.stun||p.fall||p.charging||b.y>jumpReach(p)+.05)return false;
    const reach=1.76+.111*p.r.wingspan/12+(b.rebound?.007*attr(p,'rebound')+.095*badge(p,'reb'):0);
    return dist(p,b)<reach+(p.air?.32:0)
  },p=>-dist(p,b)*1.9+p.y*.71+(p.box?1.38:0)+(b.rebound?.021*attr(p,'rebound'):0));
  if(q)return possess(s,q,b.rebound?'rebound':s.pos!==q.team?'steal':'pickup',b.last);
  if(s.practice&&s.n===1&&b.t>1.83)return restart(s,s.p[0],.73,'gym')
}
function defend(s,p,u){
  const onD=s.pos!==p.team;
  const b=s.ball,watch=s.p[b.who];
  p.post=false;p.guard=!!(onD&&(u.i||u.h)&&!p.air);
  p.screen=!!(!onD&&u.j&&!p.air&&b.who>=0);
  p.box=(b.kind==='shot'||b.rebound)&&(u.i||u.j||u.h)?.16:0;
  if(p.box&&p.act!=='box'&&!p.air)action(p,'box',.21,'Box out');
  if(u.press.c&&!(s.practice&&s.n===1)){
    if(!onD&&b.who>=0){p.call=1.13;event(p,'Pass!')}
    else if(onD&&p.stealCD<=0&&!p.air&&spend(p,8.6)){
      p.reach=.235;p.stealCD=.95-.003*attr(p,'steal');
      action(p,'steal',.31,'Reach',watch?watch.hand:p.hand)
    }
  }
  if(u.press.b&&p.jumpCD<=0&&spend(p,10)){
    const block=onD&&!b.rebound&&(b.kind!=='shot'||b.vy>=0);
    const chase=block&&u.d;
    const peak=1.56+.021*attr(p,'vert')+(chase?.24:.07)+(block?.003*attr(p,'block'):0);
    const t=.55+.0019*attr(p,'vert');
    jump(p,peak,t,block?'block':'rebound');
    p.reachSide=0;p.air.chase=chase;p.air.snatch=!!(block&&!chase&&(u.i||u.h));p.blockHit=false;
    p.guard=false;p.screen=false;
    action(p,block?'block':'rebound',t,chase?'Chase-down':block?'Block':'Leap');
    if(chase){p.vx+=dir(p.team)*u.fwd*4;p.vz+=dir(p.team)*u.side*4}
  }
}
function reachForBall(s,q){
  const b=s.ball,p=s.p[b.who];
  if(!p||q.team===p.team||p.safe||p.slam||p.air||q.stun||q.reach<=0)return;
  const gap=dist(q,b),touch=1.13+.235*q.r.wingspan/12+.079*badge(q,'steal');
  if(gap>touch&&dist(q,p)>2.49)return;
  q.reach=0;
  const hand=((q.z-p.z)*cos(p.yaw)-(q.x-p.x)*sin(p.yaw))*p.hand;
  proc(q,'steal',3);
  const gamble=.22-.059*proc(p,'grip',3)+(.006*attr(q,'steal')-.0048*attr(p,'handle'))+.034*badge(q,'steal')+
    .15*clip(hand,-1,1)+.14*clip(2-gap)+.17*clip((25-p.energy)/25)-(p.post?.18:0);
  if(gap<=touch&&rand(s)<clip(gamble,.04,.87)){
    cancel(p);p.stun=.16;action(p,'stumble',.22);
    possess(s,q,'steal',p.id);
    return
  }
  if(s.league&&dist(p,q)<2.86&&(hand<0||gap>touch||rand(s)<.22))
    return foul(s,q,p,p.form?.worth||0);
  q.stun=.23;event(q,'Missed reach')
}

// Coaches share the same inputs and action pipeline as humans. A handler reads
// defenders and passing angles on a slower cadence than the locomotion loop.
function cpu(s,p){
  const d=dir(p.team),b=s.ball,a=p.ai,r=range(p),onD=s.pos!==p.team;
  const u={press:{},fwd:0,side:0},h=s.p[b.who];
  function go(x,z,run=false,scale=1){
    const mag=max(1.61,hypot(x-p.x,z-p.z));
    u.fwd=scale*d*(x-p.x)/mag;u.side=scale*d*(z-p.z)/mag;u.d=run&&p.energy>22
  }
  const tap=k=>{u.press[k]=u[k]=true};
  if(p.heat>=100)tap('n');
  if(p.slam&&!p.slam.lock){
    const a=p.slam;
    if(!a.target)a.target=.90+(.5-rand(s))*(.56-.0036*attr(p,'dunk'))-.072*p.contest/100;
    u.b=a.t/(a.dur*.796)<a.target;return u
  }
  if(p.charging&&p.form){
    const f=p.form;
    // Aim varies by player skill, pressure and balance. Decisions stay fixed after takeoff.
    if(!a.aim)a.aim=.916+(.5-rand(s))*(.46-.00248*f.ability)+.017*(rand(s)-.5)-f.contact*.056;
    u[f.finishButton?'b':'a']=p.meter<a.aim;
    if(f.finish&&p.meter>.48&&f.contact>.44&&!f.evade&&rand(s)<.31)tap('k');
    return u
  }
  a.aim=0;
  if(s.ft){if(s.ft.id===p.id&&s.ft.clock<6.68&&b.who===p.id)tap('a');return u}
  if(p.slam||p.stun)return u;
  if(b.kind==='loose'){
    const lands=clip((b.vy+sqrt(b.vy*b.vy+2*G*b.y))/G,0,.62);
    const target={x:b.x+lands*b.vx,z:b.z+lands*b.vz};
    const closest=select(s,q=>q.team===p.team,q=>-dist(q,target));
    if(closest===p||dist(p,b)<12)go(target.x,target.z,true);
    else go(47+d*6,p.z*.98);
    if(b.y>7.1&&dist(p,b)<4.19&&b.vy<3&&p.energy>16)tap('b');
    return u
  }
  if(b.kind==='shot'){
    const x=hoop(s.pos),gap=range(p,s.pos);
    if(onD&&b.t<.12&&dist(p,b)<3.67&&!p.air&&p.energy>26)tap('b');
    if(gap<18||p.id>>1===3)go(x+dir(s.pos)*-3.57,(p.id%4<2?-1:1)*2.4);
    else go(47+d*12,p.z*.6);
    u.i=gap<9;return u
  }
  if(b.kind==='pass'||b.kind==='board'||b.kind==='lob'){
    if(p.id===b.to){
      go(b.x1,b.z1,b.kind!=='pass');
      if(b.kind==='lob'&&b.dur-b.t<.36&&dist(p,{x:b.x1,z:b.z1})<5.52)tap('b')
    }else if(onD&&dist(p,b)<10){go(b.x1,b.z1,false,.82);if(dist(p,b)<2.59&&rand(s)<.22)tap('c')}
    return u
  }
  if(p===h){
    const gap=freeSpace(s,p),canDrive=r>12&&front(p)>4,animal=p.r.animal;
    const cover=coverage(s,p);
    const next=select(s,q=>q!==p&&q.team===p.team,q=>min(freeSpace(s,q),9)-range(q)*.4-.11*dist(q,p)+(q.call?72:0)+(q.id<s.n?3:0));
    if(next&&next.call>0&&p.safe<.12){tap('c');return u}
    if(p.safe>.18||p.pending)return u;
    if(a.think<=s.age){
      a.think=s.age+.19+rand(s)*.145;
      // Play to the roster's strengths. Each read uses actual movement and
      // button input, including the extra plant before a stepback jumper.
      if(!p.air&&!p.drift&&s.shot>1.2&&s.left>1.2){
        const last=p.plant?.until>p.clock?p.plant.act:'';
        if((animal==='cheetah'||animal==='bison')&&r>19&&r<31){
          if(last==='stepback'||last==='snatch'){tap('a');return u}
          if(gap<6.8&&p.energy>20&&r<26&&s.shot>3.5&&rand(s)<.54){tap('e');return u}
        }
        if(r<11&&r>4.6&&['bear','crane','leopard','elephant'].includes(animal)){
          u.i=true;
          if(animal==='leopard'&&last!=='spin'&&p.energy>9&&s.shot>2.5){
            if(!p.post){a.think=s.age+1/60;return u}
            u.i=false;u.side=a.side;return u
          }
          if(animal==='bear'){u.d=true;u.fwd=-1}
          if(animal==='elephant')u.side=-p.hand;
          tap('a');return u
        }
        if(animal==='tiger'&&front(p)>32&&r>6&&r<18){u.fwd=-1;u.d=true;tap('a');return u}
        if(animal==='hawk'&&abs(p.z)>22&&front(p)>32&&p.from>=0&&s.age-p.catchTime<.87){tap('a');return u}
        if(animal==='bulldog'&&abs(p.z)>4&&abs(p.z)<11&&r<18&&r>11&&cover<.45){tap('a');return u}
        if(next&&s.age-p.catchTime>.65&&freeSpace(s,next)>3.7){
          const lob=animal==='unicorn'&&range(next)<9&&r>14&&r<44;
          const feed=animal==='panda'&&r<19&&range(next)+3<r||
            animal==='eagle'&&abs(next.z-p.z)>22&&gap<5.4;
          if(lob||feed){
            u.j=lob;tap('p'+(mates(s,p).indexOf(next)+1));return u
          }
        }
      }
      if(B.touchFinish(p)&&p.jumpCD<=0&&p.energy>5&&cover<.5){tap('b');return u}
      if(r<dunkRange(p,true)-.1&&p.energy>18&&p.jumpCD<=0&&rand(s)<.52){
        tap('b');u.d=animal!=='gorilla'||r>dunkRange(p,false);
        if(animal==='goat')u.side=a.side*.61;
        return u
      }
      if(r<30&&(s.shot<2.5||s.left<1.16||r<4.5||r<13&&cover<.34||
          cover<.28&&p.r.three>69&&rand(s)<.59||r<20&&rand(s)<.18)){
        if(r<8)u.fwd=1;
        tap('a');return u
      }
      if(next&&p.safe<=0&&s.age-p.catchTime>.85&&
          (range(next)+9<r||gap<4.42&&freeSpace(s,next)>gap+1.33||rand(s)<.086)){
        const [x,z]=toward(next.x-p.x,next.z-p.z);u.fwd=x*d;u.side=z*d;
        if(range(next)<7.2&&p.r.pass>67&&rand(s)<.37)u.j=true;
        tap('c');return u
      }
      if(gap<5.86&&a.move<s.age&&p.energy>17){
        a.move=s.age+.79+rand(s)*.52;a.side*=-1;
        if(animal==='rabbit'||animal==='fox'){
          tap(p.hand===1?'g':'f');
          go(hoop(p.team),0,animal==='rabbit');return u
        }
        tap(canDrive&&rand(s)<.25?'h':a.side===1?'f':'g');
        if(p.hand===a.side&&rand(s)<.6)a.wrap=s.age+.114
      }
    }
    if(a.wrap&&a.wrap<s.age){a.wrap=0;tap('e')}
    if(!s.practice&&(s.shot<1.42||s.left<.93)){tap('a');return u}
    const angle=gap<6&&r>7?a.side*(r>18?13:7):0;
    go(hoop(p.team)-d,angle,r>18||gap<4.6||r<7);
    if(r<9&&gap<2.9&&p.r.post>84&&s.shot>6)u.i=true;
    return u
  }
  if(onD){
    const ownMark=s.p[p.id^1]||h;
    const lastDefender=select(s,q=>q.team===p.team,q=>-dist(q,h));
    const guard=ownMark===h||lastDefender===p&&dist(h,p)<10||s.size===1;
    const mark=guard?h:ownMark;
    const [x,z]=toward(hoop(s.pos)-mark.x,-mark.z);
    const gap=dist(p,mark),target=guard?(mark.charging?1.78:range(mark)<11?2.36:3.45):5.74;
    const help=guard?0:clip((16-range(h))/20)*.57;
    go(mix(mark.x+x*target,h.x,help),mix(mark.z+z*target,h.z,help),gap>9);
    u.i=gap<6.64;
    if(guard&&gap<5.4&&p.energy>12&&a.wait<s.age){
      if(h.slam&&h.anim>.18||h.charging&&h.meter>.49&&h.meter<.78){
        a.wait=s.age+.73;
        if(rand(s)<.23+.0039*attr(p,'block'))tap('b')
      }else if(!h.safe&&gap<3.85&&!h.charging&&dist(p,b)<2.96&&rand(s)<.017){
        tap('c');a.wait=s.age+1.01
      }else if(h.act==='fake'&&h.anim<.4&&rand(s)<.083){tap('b');a.wait=s.age+.92}
    }
    return u
  }
  // Spread on transition, then alternate a screen and a baseline cut. Off-ball
  // movement never requires an artificial random teleport into the passing lane.
  const role=p.id>>1,side=role%2?-1:1;
  const cutting=(Math.floor(s.age/4.4)%s.size===role&&range(h)<31&&s.shot>3);
  const baseline=role>=3;
  let tx=hoop(p.team)-d*(baseline?5:role?15.5:24.5),tz=d*side*(baseline?19:role?16:8);
  if(p.r.animal==='hawk'){tx=hoop(p.team)-d*4;tz=side*d*23}
  else if(p.r.animal==='wolf'&&p.screenUntil>p.clock){tx=hoop(p.team)-d*14;tz=side*d*8}
  else if(cutting){
    const stage=(s.age%4.4)/4.4;
    if(stage<.38&&role>1){
      const [x,z]=toward(hoop(p.team)-h.x,-h.z);
      tx=h.x+3.95*x;tz=h.z+3.95*z+side;
      if(hypot(p.x-tx,p.z-tz)<1.56)u.j=true
    }else{tx=hoop(p.team)-d*3.91;tz=side*d*3.99}
  }else if(dist(p,h)<6.5){tz=clip(h.z+side*8,-22,22)}
  if(front(h)<-2){tx=mix(tx,h.x+d*15,.47);tz*=.83}
  go(tx,tz,dist(p,h)>25||cutting);return u
}
function tickPlayer(s,p,dt){
  p.clock+=dt;
  if(p.flair&&p.act!=='hang'&&(p.flair.t+=dt)>=p.flair.duration)p.flair=null;
  if(p.cosmetic&&!p.slam&&p.act!=='hang'){
    // A reverse finish may leave the model facing away from the official
    // direction. Let it turn back naturally after dropping off the rim.
    const visual=p.cosmetic;
    visual.exit=(visual.exit||0)+dt;
    visual.yaw=turn(visual.yaw,p.yaw,dt*(visual.exit<.105?1.5:10));
    if(visual.exit>=.14)visual.offset=null;
    if(visual.exit>.34)p.cosmetic=null
  }
  if(p.posterStyle&&!p.fall)p.posterStyle='';
  if(!p.drift&&p.handleMotion)p.handleMotion='';
  if(!p.form&&p.act!=='release'&&p.act!=='jelly'&&p.act!=='clutch'&&p.shotMotion)p.shotMotion='';
  if(p.proc&&(p.proc.t-=dt)<=0)p.proc=null;
  for(const key of ['notice','contact','safe','call','chain','feedback','stun','reach','box','jumpCD','driveCD','stealCD','recovery','boost'])
    if(p[key]>0)p[key]=max(0,p[key]-dt);
  const economy=p.guard&&p.energy<98?proc(p,'stopper',1):0;
  if(p.recovery<=0&&!p.sprint)p.energy=min(100,p.energy+dt*((speed(p)<1.4?16:8.2)+1.68*economy));
  if(!p.notice)p.move='';
  if(!p.feedback&&!p.charging&&p.grade){p.grade='';p.meter=0}
  if(!p.drift&&p.act!=='spin')p.oldHand=p.hand;
  stepAct(p,dt);airStep(p,dt)
}
function control(s,p,u,dt){
  if(s.impact?.style==='snatch'&&s.impact.actor===p.id&&s.ball.who===p.id&&
      (s.impact.t<.233||s.practice&&s.n===1&&p.team===1&&s.impact.t<.61))return;
  if(p.flair&&(u.side||u.fwd||u.a||u.b||Object.values(u.press).some(Boolean)))p.flair=null;
  if(u.press.n&&p.heat>=100&&!p.boost){
    p.heat=0;p.boost=18;p.energy=100;if(p.r.takeover===15)fieldGeneral(s);event(p,'Takeover',1.16);
    announce(s,'Takeover · '+B.takeovers[p.r.takeover][0],1.04)
  }
  if(p.slam&&!u.b)dunkTiming(s,p,false,null,u.release);
  const changeHand=(u.press.k||u.press.l)&&M.finish(p,u.press.k?'jelly':'clutch');
  if(p.slam&&!p.slam.evade&&p.anim<.9&&changeHand&&spend(p,4)){
    p.slam.liftBonus+=3.72*proc(p,'twists',4);
    p.slam.evade=max(.04,p.anim-.063);
    if(changeHand==='jelly'){p.oldHand=p.hand;p.hand=-p.hand}
    event(p,changeHand==='jelly'?'Jelly slam':'Clutch slam')
  }
  if(p.stun||p.slam||p.fall||s.ft&&s.ft.id!==p.id)return;
  // Corral a late change of hand just after letting go of a layup. The wrist
  // follows through on the new side and the final takeoff path curves into it.
  const shot=s.ball;
  if(shot.kind==='shot'&&shot.last===p.id&&shot.t<.15&&['layup','reverse','floater'].includes(shot.type)&&
      changeHand&&spend(p,3)){
    const jelly=changeHand==='jelly';
    if(jelly){p.oldHand=p.hand;p.hand=-p.hand}
    p.shotMotion='clutch';
    const motion=M.move(p.build,'clutch');
    // Curvature tapers at both endpoints, so a late tuck never teleports the ball.
    shot.adjustArc=motion.arc;shot.adjustReach=motion.release;
    proc(p,'twists',4);
    shot.type=jelly?'jelly':'clutch';shot.adjust=shot.t;shot.off=p.hand*dir(p.team);
    action(p,shot.type,.27,jelly?'Jelly':'Double clutch')
  }
  if(s.ball.who!==p.id){
    if(!s.ft)defend(s,p,u);
    return
  }
  p.guard=p.screen=false;
  if(p.charging&&p.form&&!s.ft&&s.size>1){
    const target=[1,2,3,4].find(i=>u.press['p'+i]);
    const receiver=target?mates(s,p)[target-1]:u.press.c?passRead(s,p,u):null;
    if(receiver){throwBall(s,p,receiver,u.j?'lob':u.d?'chest':'high');return}
  }
  if(p.charging&&!p.form?.finishButton&&p.form?.t<.115&&!s.ft&&u.press.l&&u.b&&range(p)<=18){
    throwBall(s,p,p,'self');return
  }
  if(p.charging){jumper(s,p,u,dt);return}
  if(p.air)return;
  if(!s.ft){
    if(p.triple>s.age&&(u.fwd||u.side)&&!p.drift&&!u.press.e&&!u.press.f&&!u.press.g)p.triple=0;
    if(u.press.o){
      cancel(p);event(p,'Drop');loose(s,p.id,p.vx*.73,p.vy-2,p.vz*.73,.37,false);return
    }
    if(u.j&&u.press.a&&s.size>1){
      throwBall(s,p,passRead(s,p,u),'lob');return
    }
    if(u.press.i){
      if(p.lastPost&&s.age-p.lastPost<.35&&spend(p,3))gatherStep(p,'dropstep','Post gather',1.48,1.75*p.hand,.3,p.hand,.14);
      p.lastPost=s.age
    }
    const leaving=p.post&&!u.i;
    p.post=!!u.i;
    if(leaving&&abs(u.side)>.51&&spend(p,4))gatherStep(p,'spin','Post spin',2.53,2.61*u.side,.335*(1-.046*proc(p,'fakes',3)),Math.sign(u.side),.23);
    passKeys(s,p,u);
    if(s.ball.who!==p.id)return;
    if(u.press.b){
      if(B.touchOnly(p.r)){
        if(p.jumpCD>0||p.stun)return;
        const touch=B.touchFinish(p);
        if(!touch)return event(p,'Get closer',.64);
        shootStart(s,p,u,touch);
        p.form.finishButton=true;p.form.quick=true;
        jumper(s,p,u,dt);return
      }
      startDunk(s,p,!!u.d,false,u.side,u.fwd<-.36);if(p.slam){if(u.remote)p.slam.remote=true;return}
    }
    if(u.press.a&&s.age-p.lastFake<.355){
      if(!p.post&&u.d&&u.fwd>.45&&abs(u.side)<.4&&range(p)<10.5){
        p.lastFake=-1;p.floatUntil=s.age+.55;shootStart(s,p,u,'floater');p.form.quick=true;jumper(s,p,u,dt)
      }else gather(s,p,u,true);
      return
    }
    for(const key of ['e','f','g','h','m'])if(u.press[key])dribble(s,p,({e:'X',f:'C',g:'Z',h:'V',m:'H'})[key],u)
  }
  if(u.press.a||u.a&&!p.drift&&p.act!=='fake'||s.ft&&s.ft.clock<=.87){
    shootStart(s,p,u);
    jumper(s,p,u,dt)
  }
}
function rules(s,p,dt){
  if(!s.league||!p||p.slam||s.ft)return;
  if(!s.half){
    if(front(p)>=.64)s.half=true;
    else if(s.clock>=8)return violation(s,'Eight seconds',p)
  }else if(front(p)<-.72)return violation(s,'Backcourt',p);
  p.postTime=p.post&&front(p)>19?p.postTime+dt:0;
  if(p.postTime>=5)return violation(s,'Five seconds backing down',p);
  for(const q of s.p){
    const lane=q.team===s.pos&&front(q)>28&&abs(q.z)<8&&s.half;
    q.paint=lane&&!p.charging?q.paint+dt:0;
    if(q.paint>=3.18)return violation(s,'Three seconds in the lane',q)
  }
}
function gymKeys(s,u){
  const area=u.tap&&u.y>=12&&u.y<=49,pass=!!u.press.c;
  if(area&&u.x>=847&&u.x<=947||s.n===1&&pass&&u.d){finish(s);return true}
  if(s.n!==1||!(area&&u.x>=13&&u.x<=113||pass))return false;
  s.defender=!s.defender;
  const p=s.p[0];
  if(s.defender){
    const q=player(1,botNames[1],botProfile(s,1));s.p.push(q);s.names.push(q.name);
    q.x=mix(p.x,hoop(0),.42);q.z=p.z*.58;
    if(s.dead)s.reset.places.push({x:q.x,y:0,z:q.z,tx:q.x,tz:q.z})
  }else {
    s.p.pop();s.names.pop();
    if(s.ball.who===1||s.ball.last===1||s.ball.to===1){s.dead=0;s.reset=null;possess(s,p,'check')}
  }
  announce(s,s.defender?'Defender on':'Defender off',.75);return true
}
function step(s,inputs=[],dt=1/30){
  if(s.result)return;
  dt=clip(Number.isFinite(dt)?dt:1/30,0,1/15);
  s.age+=dt;
  if(s.impact&&(s.impact.t+=dt)>s.impact.duration)s.impact=null;
  for(const key of ['effect','splash','bucket'])s[key]=max(0,s[key]-dt);
  if(!s.effect)s.flash='';
  if(s.practice&&s.n===1&&!s.dead&&s.impact?.kind==='block'){
    const e=s.impact;
    if(e.style==='snatch'&&e.t>.58&&s.ball.who===e.actor||e.style==='stuff'&&e.t>.47&&s.ball.kind==='loose')
      restart(s,s.p[0],.72,'gym')
  }
  const user=sticks(inputs[0]||{});
  if(s.practice&&gymKeys(s,user))return;
  for(const p of s.p)tickPlayer(s,p,dt);
  fieldGeneral(s);
  if(s.dead){
    if(s.reset.how==='victory')return deadBall(s,dt);
    for(const p of s.p){
      const press=inputs[p.id]?.press;
      if((press?.yell||press?.o)&&!p.emoted&&!p.fall){
        flair(p,'emote');p.emoted=true
      }
    }
    return deadBall(s,dt)
  }
  if(s.ft){
    if(s.ball.kind==='hold')s.ft.clock=max(0,s.ft.clock-dt)
  }else if(!s.practice){
    s.left=max(0,s.left-dt);
    if(s.ball.kind!=='shot'&&!s.ball.rimTouch){s.shot=max(0,s.shot-dt);s.clock+=dt}
  }
  const acts=s.p.map(p=>p.id<s.n?p.id===0?user:sticks(inputs[p.id]||{}):cpu(s,p));
  for(const p of s.p){
    control(s,p,acts[p.id],dt);
    if(s.dead||s.result)return
  }
  for(const p of s.p)travel(s,p,acts[p.id],dt);
  occupy(s);
  for(const p of s.p)  // A stride is two steps. Its travel distance depends on actual speed, not
  // sprint input. A jump or deflection never burns through a run cycle.
  {
    const gaitSpeed=speed(p);
    if(gaitSpeed>.046&&!p.air&&!p.slam&&!p.fall){
      const pace=min(27,gaitSpeed),c=cos(p.yaw),z=sin(p.yaw),
        lateral=(c*p.vz-z*p.vx)/gaitSpeed,back=max(0,-c*p.vx-z*p.vz)/gaitSpeed,
        stride=pace*(6.65+48.7/(pace+1.23))*(1-.273*lateral*lateral-.149*back*back)
               *(p.guard||p.post||p.screen?.932:1);
      p.stride=(p.stride+TWO_PI*dt*gaitSpeed*1200/(p.r.height*stride))%TWO_PI;
    }
  }

  for(const defender of s.p){
    if(defender.act==='block')trackBlock(s,defender,s.p[s.ball.who]||s.p[s.ball.last]);
    else defender.blockTarget=null
  }
  const b=s.ball,p=s.p[b.who];
  if(p){
    if(p.slam)dunkStep(s,p,dt);
    else {
      holdBall(s,p,dt);
      for(const q of s.p)if(q.reach){
        reachForBall(s,q);
        if(s.dead||s.ball!==b)break
      }
    }
  }else if(b.kind==='loose')groundBall(s,b,dt);
  else if(b.kind==='shot')shotFlight(s,b,trace(b,dt));
  else catchPass(s,b,trace(b,dt));
  if(s.result||s.dead||s.practice||s.ft)return;
  const holder=s.p[s.ball.who];
  if(s.left<=0&&s.ball.kind!=='shot'&&!holder?.slam)return periodEnd(s);
  if(s.shot<=0&&!s.ball.rimTouch&&s.ball.kind!=='shot'&&!holder?.slam)return violation(s,'Shot clock',holder||s.p[s.ball.last]);
  rules(s,holder,dt)
}


// A pass can legally reach the receiver as much as half a wingspan
// above their head. Keep its visible approach inside the drawn hands.
// Only the snapshot is adjusted, never the collision or scoring ball.
function frameLob(s,out){
  const b=out.ball,feed=b.kind==='lob',id=feed?b.to:b.who,p=out.p[id];
  if(!p)return;
  const r=s.p[id],scale=feet(r),co=cos(p.yaw),si=sin(p.yaw);
  if(feed){
    if(b.lift||!b.dur)return;
    const t=clip(b.t/b.dur),d=dist(p,b),offset=jumpReach(r)-p.y+.59+.14*badge(r,'lob')-scale*1.087,
          intercept=3.07+.218*badge(r,'lob')+(b.high?.46:0),
          possible=r.air&&d<intercept+1.7,
          set=smooth((t-.169)/.587)*(possible?1:1-smooth((t-.792)/.208)),
          guide=set*smooth(1-(d-intercept)/6),toward=.137*scale/max(.13,d),
          low=b.y-set*offset,receive=p.y+scale*1.087;
    out.ball={...b,x:mix(b.x,p.x+(b.x-p.x)*toward,guide),z:mix(b.z,p.z+(b.z-p.z)*toward,guide),
      y:r.air?mix(low,max(low,receive),guide):low};
    return
  }
  if(p.act!=='alley'||!r.slam)return;
  // Hands absorb the incoming velocity, cradle outside the shooting
  // shoulder and finish up through the hoop. A reverse stays on the
  // trailing side of the turn. Meet the moving rim path before release.
  const u=p.anim,style=p.dunkStyle,two=style==='two'||style==='lob',
        load=sin(PI*smooth(u/.827)),turn=style==='reverse'?1-2*smooth(u/.55):1,
        wind=style==='windmill',h=p.hand||1,
        side=scale*h*(two?.052:wind?.344:.251)*load,
        front=scale*(.137*turn+load*(two?.061:wind?-.123:-.163)),
        height=scale*(1.087-(two?.06:wind?.154:.095)*load-.052*sin(PI*min(1,u/.328))),
        aim=smooth((u-.461)/.422);
  out.ball={...b,x:mix(p.x+co*front-si*side,b.x,aim),y:mix(p.y+height,b.y,aim),
    z:mix(p.z+si*front+co*side,b.z,aim)}
}

// Beats authored for each animal's athletic role. Values are not
// measurements of any person. Pocket: bounce depth (cm), push in front,
// outside reach, hip load, shoulder fake (degrees), follow after the bounce.
// Finish: radius pulled in on the plant, off-hand release, swing and settle.
const touchBook={
 cheetah: [ -5, 13,  4,1.2, 6,.50, .24,.21, .91,3.7],
 fox:     [-12,  4, 11,3.2,13,.70, .34,.23,1.07,4.8],
 unicorn: [  4, 18,  3,1.5, 5,.44, .27,.33, .78,3.6],
 bulldog: [ -9, -2, -4,2.4,10,.62, .28,.35, .71,4.2],
 rabbit:  [-10, 20,  1,3.0, 7,.52, .49,.27,1.28,6.7],
 goat:    [ -6, 15,  5,2.5, 9,.64, .34,.20,1.33,5.0],
 tiger:   [ -4,  3,  8,2.2,11,.69, .32,.34,1.16,5.1],
 jaguar:  [-11, 17,  7,3.2, 9,.48, .45,.38,1.13,5.7],
 bison:   [ -4, -7, 13,2.8,12,.78, .41,.42, .94,5.3],
 hawk:    [  1,  9, -4,1.4, 4,.38, .29,.28, .75,3.4],
 lion:    [ -7, 22, -3,2.4, 8,.55, .54,.32,1.48,6.3],
 flamingo:[  3, 10, 11,1.8, 7,.67, .15,.18,1.08,3.2],
 eagle:   [ -1,  2,  2,1.7,10,.59, .25,.30, .63,4.1],
 panther: [-10,  6, -7,2.6, 5,.61, .48,.26, .94,4.9],
 lynx:    [ -4, 16,  9,2.1, 8,.53, .29,.29,1.32,5.3],
 stag:    [  2, 24, 12,1.9,10,.62, .38,.36,1.49,4.6],
 bear:    [  1, -7,  3,1.6, 8,.72, .25,.37, .61,4.3],
 elephant:[ -5,-10, -5,2.2, 5,.60, .37,.46, .69,4.8],
 wolf:    [ -3, 14, -1,2.1, 7,.50, .29,.27,1.18,5.4],
 boar:    [-14,  2, -6,3.6,11,.43, .56,.39,1.21,6.4],
 gorilla: [-12,-12, -8,3.0, 6,.70, .61,.52,1.14,7.6],
 panda:   [  2,-14,  6,1.4,14,.79, .43,.54, .51,4.3],
 crane:   [  4, -3,  8,1.2, 9,.76, .21,.26, .71,3.2],
 leopard: [ -9, -8,  4,2.8,15,.67, .39,.40, .87,5.6],
 giraffe: [  5, 20, 10,1.8, 6,.66, .12,.15,1.09,3.9]
};
function pocketView(s,out){
 const b=out.ball,p=out.p[b.who],ath=s.p[b.who];
 if(!p||!ath||b.who<0)return;
 const profile=touchBook[p.build?.animal||ath.r?.animal];if(!profile)return;
 const [low,push,width,, ,follow,tuck]=profile,u=clip(p.anim||0),
   z=sin(p.yaw),x=cos(p.yaw),toWorld=(side,front,raise)=>{
      out.ball={...b,x:b.x+front*x-side*z,z:b.z+front*z+side*x,y:b.y+raise}
   };
 if(p.act==='dunk'||p.act==='alley'){
    const hoopward=p.team?-1:1,feed=p.act==='alley',
       scale=feet(ath),turn=p.dunkStyle==='reverse',wheel=p.dunkStyle==='windmill',
       pair=p.dunkStyle==='two'||p.dunkStyle==='lob',
       dip=feed?0:smooth((u-.05)/.21)*(1-smooth((u-.31)/.25)),
       stretch=sin(PI*smooth((u-.37)/.46)),
       half=p.hand*(pair?.13:wheel?.58:.46),
       forward=(turn?-.76:1)*(.11+scale*.124),
       forwardNow=(b.x-p.x)*x+(b.z-p.z)*z,
       widthNow=-(b.x-p.x)*z+(b.z-p.z)*x;
    // Keep the pocket close across the penultimate step, then open it
    // on the way up. The flush travels through the ring, the hands stay.
    const w=dip*tuck*(wheel?.59:1);
    toWorld(w*(half-widthNow)+p.hand*.08*stretch*(pair?0:1),
       w*(forward-forwardNow),-.45*dip*tuck+(feed?0:.04*stretch));
    const a=out.ball,flush=smooth((u-.82)/.18);
    out.ball={...a,x:mix(a.x,hoop(p.team),flush),z:mix(a.z,0,flush),y:mix(a.y,9.87,flush)};
    return
 }
 if(ath.air||p.charging||p.triple>s.age||s.ft||s.dead||!Number.isFinite(b.phase)||
   p.act==='pass'||p.act==='fake'||p.act==='fakepass'||p.act==='reel'||p.act==='block')return;
 const t=clip(b.phase/2),floor=4*t*(1-t),weight=sin(PI*t)**2,
    moving=ath.drift,drive=clip(hypot(p.vx,p.vz)/17),inside=p.act==='tween'||p.act==='behind',
    shade=clip(1-(b.y-.39)/3),handed=clip((-(b.x-p.x)*z+(b.z-p.z)*x)*1.12,-1,1),
    hold=ath.post?.43:inside?.22:1;
 // The lead bounce reaches the ground ahead of the runner. The position
 // stays continuous at the seam between two successive pound dribbles.
 const ride=clip(.36+.64*drive+(moving?.34:0)),d=.0328084,
   grip=1-clip((b.gather?.duration-b.gather?.t||0)/.13);
 toWorld(width*d*handed*hold*ride*(.23+.77*weight)*grip,
   push*d*hold*ride*(.21+.79*shade)*grip,
   max(.39-b.y,low*d*floor*ride*grip*(.5+.5*weight)));
 // Smoothing across a change of dribble may otherwise reverse the ball
 // a foot off the hardwood. Keep the contact while easing the side change.
 const beat=min(b.phase,2-b.phase),arc=.39+(feet(ath)*(.58-.085*drive-(ath.post?.1:0))-.39)*beat*(2-beat),
     dt=moving?clip((moving.double?4:2)/max(1,30*moving.total),.08,.75):.129+.054*drive,
     shoulder=clip(beat/dt),guard=ath.r?.animal==='bulldog'||ath.r?.animal==='fox',
     press=guard?.81:.90,roll=moving?press:1,
     bounded=.39+(arc-.39)*roll*smooth(shoulder*1.38);
 if((s.impact?.style==='snatch'&&s.impact?.actor===p.id&&s.impact?.t<.6)||p.y>.1||p.act==='land'||b.y>feet(ath)*.645)return;
 const ball=out.ball;
 ball.floorBeat=true;
 ball.y=max(.39,mix(min(ball.y,bounded),ball.y,smooth((beat-.15)/.58)));
 if(beat<.205*dt)ball.y=.39;
}

function view(s,i=0){
  const {seed,reset,save,...out}=s;
  const others=mates(s,s.p[i]||s.p[0]);
  out.p=s.p.map(p=>{
    const {ai,cue,procPriority,clock,cosmetic,emoted,plant,breakUntil,pending,drift,form,air,slam,origin,lastKey,lastFake,postTime,finisher,seq,chain,driveCD,box,reach,safe,from,
      catchTime,recovery,stealCD,jumpCD,stun,...v}=p;
    if(cosmetic){
      v.dunkStyle=cosmetic.style;v.yaw=cosmetic.yaw;
      if(p.slam&&s.ball.who===p.id)out.ball=cosmetic.ball;
      if(cosmetic.offset&&s.ball.kind==='loose'&&s.ball.t<.14){
        // The ball is uncatchable for the first .15s of a rim-out. Use
        // that interval to ease the visible deflection into the live ball.
        const k=1-smooth(s.ball.t/.14);
        out.ball={...s.ball};
        for(const axis of ['x','y','z'])out.ball[axis]+=cosmetic.offset[axis]*k
      }
    }
    if(form?.finishButton)v.finishButton=true;
    if(air)v.leap=air.snatch?'snatch':air.chase?'chase':air.type;
    const path=drift||(p.moveEnd?.epoch===p.epoch?p.moveEnd:null);
    if(path){v.movePhase=drift?clip(path.t/path.total):1;v.moveX=path.dx;v.moveZ=path.dz;v.moveCurve=path.curve;v.moveYaw=atan2(path.S,path.C)}
    delete v.moveEnd;
    v.icon=s.ball.who===i?others.indexOf(p)+1:0;
    return v
  });
  // Presentational only. Gather through the pocket instead of hoisting
  // the ball vertically beside a turning jersey. The official and visible
  // balls rejoin by the start of the interception window.
  {
    const b=s.ball,ath=s.p[b.last];
    if(ath&&(ath.act==='pass'||ath.act==='lob')&&
       (b.kind==='pass'||b.kind==='lob'||b.kind==='board')&&(b.lift||b.t<.065)){
      const span=ath.feedSpan||b.lift?.t||0;
      if(span>.002){
        const h=feet(ath),lob=ath.act==='lob',high=lob||ath.move==='Overhead pass',
          lead=b.swing?Math.sign(b.swing*dir(ath.team)):ath.hand,
          forward=h*(b.flash?.164:b.swing?.192:high?.253:.243),
          offset=lead*h*(b.flash?.226:b.swing?.194:lob?.154:high?.078:.042),
          x=ath.x+cos(ath.yaw)*forward-sin(ath.yaw)*offset,
          z=ath.z+sin(ath.yaw)*forward+cos(ath.yaw)*offset,
          y=ath.y+h*(lob?.938:high?.915:b.flash?.572:b.bounce?.59:.655),
          dx=x-b.x0,dz=z-b.z0,grad=b.lift?smooth(b.t/span):1-smooth(b.t/.065),
          weight=grad*min(1,1.72/max(.01,hypot(dx,dz)));
        out.ball={...b,x:b.x+dx*weight,z:b.z+dz*weight,y:b.y+clip(y-b.y0,-.86,.4)*grad};
      }
    }
  }

  frameLob(s,out);
  pocketView(s,out);
  out.saveBuild=s.p[i]?.build;
  return out
}
const buttons=['Shoot','Jump','Pass','Sprint','Back','Right','Left','Spin','Post','Screen','Fake','Self lob','Hand','Takeover','1','2','3','4','Drop'];
const guide=[
 ['The run','Sun and Tide attack opposite baskets. Up always runs toward yours. Score two inside the arc or three outside. Duel ends at 11, Triples at 15, Fours at 17, Doubles and Club at 21. Highest score at time wins. Ties go to sudden death.'],
 ['Open Gym','Drill without a timer or rewards. R toggles a defender in solo practice. With friends it becomes a scrimmage. Finish with Shift + R in solo practice or the Finish button as host.'],
 ['League','Play four one-minute quarters with fouls and free throws. Advance over halfway in eight seconds and stay across. Avoid camping in the paint for three seconds or backing down for five. The fourth team foul in a quarter starts the bonus.'],
 ['Shot clock','Get a shot away in 24 seconds. A shot in flight beats the horn. An offensive rebound starts a new 14 seconds.'],
 ['Movement','WASD, arrows or left stick to move. Shift or RT sprints. Stop sprinting and pause between moves to refill energy. Wingspan helps reach, mass helps on contact and vertical increases leap height.'],
 ['Timed shot','Hold E or Xbox X and release in green. Every other release misses. Threes and free throws top out at 5% green. Two-point jumpers, hooks and floaters top out at 8%. Ratings, range, stamina and pressure change the window. Tap E to pump fake.'],
 ['Shot package','Move sideways to pull up or away to fade. Drive toward the rim to lay it in, sprint from the lane to float it, or take off past the rim for a reverse. Tap Q or F during a layup for a jelly or double clutch.'],
 ['Gather','Double tap E for a spin gather. Add Shift for a Euro step. Drive straight inside 10.5 feet for a floater instead. Hold the second E to time it. Shift plus a single tap hops in your chosen direction. Follow your gather with a shot or dunk.'],
 ['Post game','Hold G to back down. Turn across your hand with A or D to spin into a shot. Double tap there to fake, then hold E. Hold E for a hook or add Shift for a post fade. Tap E to hop, double tap for a drop step or release G with a side direction to spin off the defender.'],
 ['Rim finishes','Cheetah, Fox and Bulldog use Space for a layup within 6.6 feet or a floater out to 10.5 feet. They finish lobs with a lay-in. Layups get up to 20% green. Release in the green even on an open drive.'],
 ['Dunk','With a dunk rating of 60 or higher, use Space near the rim for a standing slam or Shift + Space for a longer launch. An 85+ dunk rating gives you 20% green on a wide-open dunk. Release Space in green. Drive through contact to earn a poster. A strong planted defender can stonewall the drive.'],
 ['Handling','Tap C right or Z left to cross. The same hand hesitates. H switches hands. Add Shift for explosive exits. Chain within 0.34 seconds. Right stick flicks or D-pad match C right, Z left, X down, V up.'],
 ['Stepback','X creates space. XX snatches the ball into your opposite hand and retreats farther.'],
 ['Wrap','With the right hand, CX goes behind the back and CXZ spins through. Mirror with ZX and ZXC from the left. XZ from the right or XC from the left double wraps.'],
 ['Doubles','With the ball on the right, CC crosses out and back and ZZ goes between the legs. Mirror the keys from the left. V half spins, VV throws wide then pulls back. V into the opposite hand splits a gap.'],
 ['Passing','R hits a teammate in the direction you move. Call with R off ball. Numbers 1–4 target a specific teammate. Tap a number for an overhead pass or double tap to bounce it. Shift changes those to chest and no-look passes. Q fakes.'],
 ['Alley-oops','T and a teammate number lobs toward the rim. F banks a lob off the glass to yourself. Run to the rim and press Space just before the catch. Hold T off ball to screen a defender.'],
 ['Contact','Attack an overcommitted defender with a combo to break their ankles. A planted guard can stay upright. Sprint sideways into a windmill, move backward to reverse, or dunk from a standstill with both hands. Q and F change hands or tuck in flight.'],
 ['Footwork','Double tap G for a post gather. Tap E while moving for a hesitation. Add Shift and step opposite your dribbling hand to wrap. Shift and double tap E near the rim gathers for a floater. Jump during a layup to spin.'],
 ['Triple threat','Catch while standing still. Jab with C or Z, or turn with X. Hold Shift to drive out of the jab. Once you move, the same inputs become dribbles again.'],
 ['Pass variety','Hold A or D with a number for a swing pass. Double tap for a bounce swing. Use T + E to lob to a receiver in your direction. P drops the ball.'],
 ['Defense','Hold G or V to guard. R reaches for a steal. Aim at the ball side. Jump with Space to meet a rising shot. Hold G or V as you jump close to the ball to try a snatch block. Add sprint instead for a chase-down. Run into a passing lane to intercept. Hold guard to box out and jump to board.'],
 ['Roster','Pick one of '+B.presets.length+' animals before tipoff. Each has a dominant hand, a shooting rhythm and a signature move. Try them in Open Gym to learn the timing.'],
 ['Celebrations','During a dead ball, press Y or use Drop to perform your emote once. On a controller, hold LT + LB and click the right stick. Lead changes and winning shots can trigger your animal’s celebration.'],
 ['Takeover','Score, assist, block, steal or rebound to build charge. At 100, press B to refill stamina and boost your animal’s specialty for 18 seconds.']
];
// A person's ratings and animation assets are immutable for a whole game.
// Only the roster key needs to travel with their changing pose and box score.
const known=new Map(B.presets.map(({animal,build})=>[animal,{build,r:B.ratings(build)}]));
function packRoster(view){
  const {saveBuild,...snapshot}=view;
  snapshot.p=view.p.map(({build,r,...actor})=>({...actor,rosterKey:build.animal}));
  return snapshot;
}
function unpackRoster(view,idx){
  if(!view?.p?.[0]?.rosterKey)return;
  for(const actor of view.p){
    const entry=known.get(actor.rosterKey);
    if(!entry)throw new Error('Refresh to load the current roster.');
    actor.build=entry.build;actor.r=entry.r;
    delete actor.rosterKey;
  }
  view.saveBuild=view.p[idx].build
}
const api={init,step,view,modes,buttons,guide,canSlam,packRoster,unpackRoster};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.RunGame=api;
})();
