(() => {
'use strict';
const C=Cabinet, $=id=>document.getElementById(id), {collection:group,selection:id}=document.body.dataset;
const [title,lede,ids]=C.shelves[group],g=C.games[id],params=new URLSearchParams(location.search);
const clean=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count=game=>game.max===1?'Solo':game.min+'–'+game.max+' players';
function get(k,fallback=null,store='localStorage'){try{return JSON.parse(window[store].getItem(k))??fallback}catch{return fallback}}
function save(k,v,store='localStorage'){try{window[store].setItem(k,JSON.stringify(v))}catch{}}
const tr=$('trail'), back='/#games';
tr.innerHTML='<a href="/#games">‹ All games</a>';
C.current=id;
for(const asset of 'parquet end stand crest powers allstars allstars2 allstars-turn allstars-turn2 look-faces look-gear look-hats'.split(' ')) C.image('run-'+asset);
const gameKey='sa:cabinet:'+id, buildKey=()=>'sa:hoops:roster:'+ (window.SA?.user()?.username||'guest');
const modes=g.modes?.length?g.modes:['Classic'];
const solo=g.min===1, multi=g.max>1;
const view=$('glass'),ctx=view.getContext('2d',{alpha:false}), machine=$('session');
const memo='sessionStorage';
let local=false;
let snap=null, prev=null, seat=null, channel=null, sendList=[],flights=new Set(),serial=0,wire=0;
let control, priorBuild='', autoStart=false, endShown='', playTime=0, packetAt=0, gap=34;
let busy=false, stand=null, modeSeen='', localState=null, localHold=null, offlineTimer=0;
const keyNames=C.input.layout(id);
const reel=id==='hoops'?C.reel.create(tone):null;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.hasAttribute('data-sa-motion');
const hotkeys=pad=>(g.dpad?[pad?'Left stick':'WASD / ↑↓←→']:pad?['Left stick to point · A to select']:[]).concat(g.buttons.map((b,i)=>(pad?keyNames.labels:keyNames.keyboard)[i]+' · '+b),pad&&group==='arena'?['Right stick + RT · Aim and fire']:pad&&g.dpad&&id!=='hoops'?['Right stick · Aim / click to select']:[]);
const quick=pad=>hotkeys(pad).slice(0,id==='hoops'?8:99).map(x=>'<span>'+clean(x)+'</span>').join('')||'<span>'+(g.letters?'Type a letter or tap the board':pad?'Left stick to point · A to select':'Tap or click to play')+'</span>';
$('welcome').hidden=false;
$('brief').innerHTML=`<span class="kicker">${count(g)} · ${clean(title)}</span><h1>${clean(g.title)}</h1><p>${clean(g.about)}</p><a href="#moves">How to play ↓</a>`;
$('session-name').textContent=g.title;
view.setAttribute('aria-label',g.title+' game. Open Moves for instructions.');
$('alias').value=(window.SA?.user()?.name||get('sa:guest:cabinet','')||'Player '+Math.floor(100+Math.random()*900)).slice(0,16);
const button=(text,key,color='',inactive=false)=>`<button type="button" class="paint ${color}" data-cmd="${key}" ${inactive?'disabled':''}>${text}</button>`;
function pick(mode,lock=false){return modes.length<2?'':`<label>Game mode<select class="pick" ${lock?'disabled':''}>${modes.map((m,i)=>`<option value="${i}" ${mode===i?'selected':''}>${clean(m)}</option>`).join('')}</select></label>`}

// The film room uses the same controls, physics, depth sorting and drawings
// as an active match. A single possession is held at a time. No rewards,
// saved stats or party activity can be triggered by these local views.
function openFilmRoom(){
 if($('run-reel')){$('run-reel').openShow();return}
 const B=RunBuild,G=RunGame,game=G,M=RunMotion,cabinet=C,entries=B.presets;
 const assert=(truth,message)=>{if(!truth)throw Error(message||'Showcase data mismatch')};
 assert.ok=assert;assert.equal=(a,b,msg)=>assert(a===b,msg);assert.notEqual=(a,b,msg)=>assert(a!==b,msg);
 const floorGuards={
   cheetah:{target:'giraffe',finish:'Floater',reach:10.55,lane:2.3},
   fox:{target:'lion',finish:'Jelly',reach:6.47,lane:2.16},
   bulldog:{target:'gorilla',finish:'Floater',reach:9.7,lane:2.75,help:3.75}
 };
 // Use the same visible meter as a player. The first legal sample can move
 // by a tick as the contest closes or the shooter changes hands in the air.
 const holdShot=p=>p.charging&&p.meter<Math.max(.95,p.green);
 const holdDunk=p=>!!(p.slam&&!p.slam.lock&&p.meter<Math.max(.84,p.green));
 const plays=[(()=>{
// 25 live two-seat Sunset Hoops possessions. Only the check-ball coordinates
// are set. A silent lead-in settles the hands, feet, ball and facing. After
// that, everything here is stick, dribble, shoot, jump and guard inputs.
'use strict';
// Start x, z, dribble beats, shot, first gather, defender read, end-of-beat drift.
// Each beat resolves from the live ball hand. + = same side, - = away,
// x = stepback, v = half turn, h = switch. Suffixes are movement modifiers.
const routes={
 cheetah:[65,  9,'++  -l  +x  x','set',61,'late',.12],
 fox:    [63, -6,'--u v+  +x  vv','left',56,'bite',.41],
 unicorn:[61, -9,'+u  -  +x-u','right',55,'early',.38],
 bulldog:[67,  8,'-   +x  +  ++','pull',60,'bite',.29],
 rabbit: [57,  1,'-u  v-  --u','left',58,'bite',.24],
 goat:   [70, -3,'+   -r   +x','fade',53,'early',.19],
 tiger:  [72,  8,'v   +xu -  v','post',56,'early',.18],
 jaguar: [61, -3,'h   -u  --u +x','driftR',57,'late',.47],
 bison:  [69, -5,'+a  -  +x  xx','set',59,'early',.04],
 hawk:   [72, 15,'+   -a  xr','set',61,'early',.15],
 lion:   [59,  4,'-u  ++  +x-','pull',55,'early',.32],
 flamingo:[64,-8,'+xu -r  x','driftL',55,'late',.12],
 eagle:  [63, 11,'h   ++  -   xl','set',56,'early',.08],
 panther:[60, -7,'+u  --  +xu','right',58,'bite',.29],
 lynx:   [65, 10,'vv  --u +l','pull',56,'early',.35],
 stag:   [57,  5,'+u  -u  +x-','right',52,'late',.28],
 bear:   [70, -8,'+   +x  xl','fade',53,'early',.06],
 elephant:[78, 7,'h   v   h','post',55,'early',.11],
 wolf:   [61, -9,'v+  +x  -','pull',53,'late',.13],
 boar:   [69,  6,'--  +u  x','fade',54,'early',.2],
 gorilla:[80, -5,'+   h   +','post',50,'early',.09],
 panda:  [69,  8,'h   +b  +x','fade',55,'early',.05],
 crane:  [73,  7,'v   -   +u','set',54,'late',.13],
 leopard:[72, -4,'--  +   +x-','post',54,'early',.18],
 giraffe:[64,  9,'+r  -l  v+','set',53,'late',.06]
};
const bound=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const dist=(p,q={x:88.75,z:0})=>Math.hypot(p.x-q.x,p.z-q.z);
function guard(animal,index=B.presets.findIndex(a=>a.animal===animal)){
 const [x,z,spelling,finish,shoot,read,advance]=routes[animal];
 const names=[animal,B.presets[(index*7+(index===7?9:8))%25].animal];
 const profiles=names.map(animal=>({hoops:{animal},look:'sa0000'}));
 const s=game.init(names,0,profiles),[p,q]=s.p;
 const frames=[],tags=[],cues=[],reel=globalThis.Cabinet.reel.create(k=>cues.push([frames.length,k]));
 Object.assign(p,{x,z});Object.assign(q,{x:x+4,z:z-Math.sign(z)*1.5});
 for(let t=0;t<18;t++)game.step(s,[{press:{}},{i:true,press:{}}],1/30);
 const beats=spelling.split(/\s+/).map((spec,i,arr)=>{
   const tick=arr.length===3?[0,17,34][i]:[0,15,30,45][i];
   return {tick,combo:spec.replace(/[lurab]/g,''),mod:spec.match(/[lurab]/)?.[0],hand:0};
 });
 const last=beats.at(-1);
 let prior,hit=-1,score=-1,jump=-1,trip=-1;
 for(let t=0;t<=120;t++){
   const beat=beats.findLast(x=>x.tick<=t),age=t-beat.tick;
   if(!age)beat.hand=p.hand;
   const u={press:{}},v={press:{}},tap=age%4===0?beat.combo[age/4]:'';
   if(tap){
     const key={'+':beat.hand>0?'f':'g','-':beat.hand>0?'g':'f',x:'e',v:'h',h:'m'}[tap];
     u[key]=u.press[key]=true;
   }
   if(t<shoot){
     const mod=beat.mod;
     u.my=-advance;u.mx=.135*beat.hand;
     if(mod&&age<beat.combo.length*4+1){
       u.d=true;u.mx=mod==='r'?1:mod==='l'?-1:0;
       u.my=mod==='u'?-1:mod==='b'?1:0;
     }
     if(t>shoot-5&&['set','post'].includes(finish)){u.mx=0;u.my=0}
     if(t>shoot-8&&finish==='post')u.i=true;
   }else if(hit<0){
     u.a=t===shoot||holdShot(p);u.press.a=t===shoot;
     u.d=finish.startsWith('drift')||finish==='post'||finish==='fade';
     if(finish==='post')u.i=true;
     if(finish==='post'||finish==='fade')u.down=true;
     if(finish==='left'||finish==='driftL')u.left=true;
     if(finish==='right'||finish==='driftR'||finish==='pull')u.right=true;
   }
   // Match the shooter from the lane, then sell a wrong read on the last
   // change of direction, bite on the plant, or make a late closeout.
   const dx=88.75-p.x,dz=-p.z,R=dist(p),pad=read==='bite'?3.43:4.4;
   const px=p.x+pad*dx/R,pz=p.z+pad*dz/R;
   const close=t>=shoot+5&&hit<0;
   const slide=t>=shoot?([0,2,9,12,20,5].includes(index)?2.85:1.75)*(index%2?1:-1):0;
   v.i=!close&&hit<0;
   const k=close?.29:.41;
   v.my=bound((px-q.x)*k,-1,1);v.mx=bound((q.z-pz-slide)*k,-1,1);
   const target=last.tick+(last.combo.length-1)*4;
   if(read==='bite'&&t>=target-3&&t<=target+1){
     const h=last.hand||p.hand;
     const wrong=last.combo==='++'||last.combo==='v+'?-h:h;
     v.i=false;v.d=true;
     v.my=last.combo==='xx'?1:dz/R*wrong;
     v.mx=last.combo==='xx'?0:-dx/R*wrong;
   }
   if(t===jump&&!q.fall){v.b=v.press.b=true;v.i=false}
   if(hit>=0){v.i=false;v.mx=v.my=0}
   game.step(s,[u,v],1/30);
   if(t===shoot&&p.form){
     const apex=t+Math.ceil(p.form.secs*30);
     jump=read==='early'?t+4:apex-(read==='late'?2:5);
     tags.push([t,p.form.name]);
   }
   const snap=structuredClone(game.view(s,0));
   const packet={s:snap,idx:0,round:1,tick:t};
   reel.remember(packet,prior);prior=packet;
   if(tap&&age===(beat.combo.length-1)*4)tags.push([beat.tick,p.move]);
   if(trip<0&&q.act==='ankle'){trip=t;tags.push([t+2,'Ankle breaker'])}
   if(hit<0&&s.ball.kind==='shot'){hit=t;tags.push([t,s.ball.perfect?'Perfect release':'Release'])}
   if(score<0&&s.score[0]){score=t;tags.push([t,s.score[0]===3?'Three points':'Two points'])}
   frames.push(snap);
 }
 assert(hit>=0&&frames[hit].ball.perfect&&score>hit,animal+': timed jumper');
 return {frames,cues,tags,hit};
}
return guard;
})(),
(()=>{
/* Run a live second possession for each of the 25 players.
 * Scripted opening marks and gamepad/keyboard inputs only.
 * Snapshots are untouched server views. Timing uses the live meter.
 */
'use strict';
const animals=B.presets.map(p=>p.animal);
const cap=x=>Math.max(-1,Math.min(1,x));
// Coordinates, weak side, first frame of the scoring gather, motion,
// entry description, stick intervals, edge-triggered keys, finish modifier.
// U/D/L/R directions, + turbo, P post, T screen. A is a tap, C Z X V
// are actual dribble buttons. J changes hands, F double-clutches.
const plays={
 cheetah:[66.8,4,1,20,'R','Top of the key',[[0,6,'UL']],{3:'Z',11:'X'}],
 fox:[74,6,-1,22,'U','Right lane',[[0,22,'U'],[1,10,'+']],{8:'Z',14:'Z'},''],
 unicorn:[73,-4,-1,22,'U','Push the pace',[[0,19,'U+']],{4:'V',9:'V'},'B'],
 bulldog:[69,-6,-1,21,'R','Left elbow',[[0,16,'U'],[10,22,'R']],{3:'C',10:'C'}],
 rabbit:[67,-4,1,23,'U','Burst through',[[0,23,'U+']],{5:'Z',15:'C'},'F'],
 goat:[72,5,1,24,'U','Attack the gap',[[0,24,'U']],{2:'C',6:'X',10:'Z'},'J'],
 tiger:[77,-12,-1,19,'D+','Baseline cut',[[0,16,'U+']],{2:'C',7:'X'}],
 jaguar:[79,6,-1,26,'U','Baseline cut',[[0,26,'U+']],{3:'C',7:'X'}],
 bison:[67,-6,-1,19,'','Sell the drive',[[0,7,'U+']],{5:'X',10:'X'}],
 hawk:[80,20,-1,23,'','Give and go',[[2,11,'R+'],[6,12,'U']],{1:'R'}],
 lion:[71,3,1,25,'U','Drive inside',[[0,25,'U+'],[8,10,'L']],{4:'A',8:'A'},'F'],
 flamingo:[68,-5,-1,18,'R+','Go right',[[0,18,'R+'],[0,8,'U']],{3:'V',8:'C'}],
 eagle:[70,-7,-1,19,'D','Read the floor',[[7,12,'D+']],{2:'Q',7:'A'}],
 panther:[70,-2,-1,20,'L','Attack the elbow',[[0,19,'U'],[13,20,'L']],{2:'X',6:'Z'}],
 lynx:[75,5,1,22,'U','Drive inside',[[0,22,'U']],{4:'A',9:'A'},'J'],
 stag:[71,-3,-1,24,'U','Long strides',[[0,24,'U+'],[9,12,'R']],{5:'A',10:'A'}],
 bear:[78,-6,-1,18,'PD+','Back down',[[0,19,'P'],[0,5,'U'],[5,9,'L']],{5:'A'}],
 elephant:[78,7,1,17,'PDL','Off the glass',[[0,18,'P'],[0,6,'U']],{3:'A'}],
 wolf:[74,-5,1,22,'','Pick and pop',[[4,15,'T'],[15,19,'DL+']],{1:'R'}],
 boar:[86,2,-1,29,'U','Attack the glass',[[8,17,'U']],{}],
 gorilla:[82,-3,-1,18,'PR','Back down',[[0,19,'P'],[0,9,'U']],{4:'A',8:'A'}],
 panda:[79.3,3,1,22,'U+','High post',[[0,9,'P'],[9,22,'U']],{11:'C'}],
 crane:[78,-4,-1,18,'P','Low post',[[0,19,'P'],[0,13,'U']],{5:'A'}],
 leopard:[78,4,1,19,'PR','Show baseline',[[0,20,'P'],[3,10,'L']],{3:'A',8:'A'}],
 giraffe:[67,8,1,17,'L','Stretch the floor',[[0,12,'DL+']],{2:'V',7:'Z'}]
};
const buttons={U:'up',D:'down',L:'left',R:'right',P:'i',T:'j','+':'d'};
const edges={A:'a',C:'f',Z:'g',X:'e',V:'h',J:'k',Q:'k',F:'l',B:'b',R:'c'};
function input(stick='',press=''){
 const u={press:{}};
 for(const c of stick)u[buttons[c]]=true;
 if(press){const key=edges[press];u[key]=true;u.press[key]=true}
 return u
}
function touch(animal,index=animals.indexOf(animal)){
 const [x,z,sign,shot,stance,opening,sticks,keys,adjust]=plays[animal];
 const tandem=animal==='hawk'||animal==='wolf',putback=animal==='boar';
 const opponent=animals[(index*7+8)%25];
 const names=[animal,opponent===animal?'tiger':opponent];
 if(tandem)names.push('unicorn','rabbit');
 const s=G.init(names,+tandem,names.map(animal=>({hoops:{animal},look:'sa0000'})));
 const [p,q,r,w]=s.p;
 const place=(actor,x,z,tx,tz)=>Object.assign(actor,{x,z,yaw:Math.atan2(tz-z,tx-x)});
 s.ball.x+=x-p.x;s.ball.z+=z-p.z;
 place(p,x,z,88.75,0);
 place(q,x+3.9,z+sign*3.45,x,z);
 if(tandem){
  place(r,x-6,z-6,x,z);place(w,x-.5,z-10,x,z)
 }
 const frames=[],cues=[],tags=[[0,opening]],reel=globalThis.Cabinet.reel.create(sound=>cues.push([frames.length,sound]));
 let prior,hit=-1,score=-1,altered=false,returned=false,shooter=false,defended=false,move='';
 const debug=false;
 function tag(t,name){if(tags.at(-1)[0]===t)tags.pop();tags.push([t,name])}
 for(let t=0;t<90;t++){
  const windup=putback&&t<6;
  const ready=putback?p.stats.reb>0:t>=shot;
  const trigger=!shooter&&ready&&s.ball.who===0&&!p.air&&!p.charging;
  if(trigger)shooter=true;
  let stick=sticks.filter(([start,end])=>t>=start&&t<end).map(a=>a[2]).join('');
  let press=keys[t]||'';
  if(tandem&&t===1)stick+='+';
  if(windup&&t===0||trigger)press='A';
  if(trigger)stick=stance;
  if(shooter&&adjust&&p.charging&&p.meter>=.35&&!altered){press=adjust;altered=true}
  const u=input(stick,press);
  if(windup||shooter&&holdShot(p))u.a=true;
  const jump=!defended&&shooter&&p.charging&&p.meter>(['fox','rabbit','jaguar','hawk'].includes(animal)?.88:.58);
  if(jump)defended=true;
  const recovering=hit>=0,step=sign*(recovering?2.5:animal==='wolf'&&t<14?.5:animal==='hawk'?6.8:4.1);
  const near=Math.hypot(88.75-p.x,p.z)<8;
  const dx=(Math.min(89.1,p.x+(animal==='wolf'&&t<14?.5:near?1:2.35))-q.x),dz=p.z+step-q.z;
  const v={my:cap(dx/2.5),mx:cap(-dz/2.5),i:!q.air&&!jump&&t>2,b:jump,press:{b:jump}};
  const controls=[u,v];
  if(tandem){
    const feed=!returned&&s.ball.who===2&&t>=(animal==='wolf'?15:10);
    if(feed)returned=true;
    controls.push(input(feed?'+':'',feed?'R':''),input('P'))
  }
  G.step(s,controls,1/30);
  const snap=structuredClone(G.view(s,0));
  const packet={s:snap,idx:0,round:1,tick:t};
  reel.remember(packet,prior);prior=packet;frames.push(snap);
  if(debug)console.log(t,p.move,p.x.toFixed(2),p.z.toFixed(2),p.act,p.meter.toFixed(2),s.ball.who,s.ball.kind,p.stats.reb,s.score[0]);
  if(move!==p.move&&p.move&&score<0&&!(press==='A'&&p.charging&&!trigger&&!windup)&&p.act!=='box'&&p.act!=='release')tag(t,p.move);
  if(p.act==='screen'&&frames.at(-2)?.p[0].act!=='screen')tag(t,'Set the screen');
  if(tandem&&snap.ball.kind==='pass'&&frames.at(-2)?.ball.kind!=='pass')cues.push([t,'whoosh']);
  if(trigger&&animal==='leopard'&&p.act==='hook')tag(t,'Post hook');
  move=p.move;
  if(hit<0&&shooter&&s.ball.kind==='shot'&&s.ball.last===0){
   hit=t;tag(t,s.ball.perfect?'Perfect release':'Release')
  }
  if(score<0&&s.score[0]){
   score=t;tag(t,s.score[0]===3?'Three points':'Two points')
  }
 }
 if(false){
   if(debug)console.log('cues',JSON.stringify(cues));
   const at=frames[hit<0?89:hit],p=at.p[0],q=at.p[1];
   console.log(index,animal,'hit',hit,score,'contest',p.contest,'gap',(p.z-q.z).toFixed(1),p.grade,JSON.stringify(tags));
 }
 if(tandem)assert(s.p[2].stats.ast===1,'give and go');
 if(animal==='wolf')assert(frames[hit].p[0].screenUntil>frames[hit].age,'screen contact');
 if(putback)assert(s.p[0].stats.reb===1,'offensive board');
 assert(hit>=30&&hit<=47&&score>hit&&s.p[0].stats.fgm===1,animal+': scoring sequence');
 assert(frames[hit].p[1].act==='block',animal+': defender in air');
 assert(frames[hit].ball.perfect,animal+': green release');
 return {frames,tags,cues,hit}
}
return touch;
})(),
(()=>{
// One lob possession per athlete. The three small guards feed the cutter from seat 0.
// Rehearsed opening spots and stick inputs only. All catches, contacts,
// scoring, dynamics, wardrobe and the camera's local view are live.
'use strict';
const rim=88.75,dt=1/30;
const finish={two:'Two hands',reverse:'Reverse',lob:'Sky catch',windmill:'Windmill',tomahawk:'Tomahawk'};
// Signed angle of the opening cut in degrees, drive onset, lob tick,
// airborne lead time in seconds, bend at the elbow, help at the rim.
const cuts=[
 [ 29,7,19,.65, 1.5,0],[-38,8,18,.55,-1.4,0],[ 52,8,18,.53, 1.2,1],[-25,7,19,.56,  .7,0],[ 44,8,18,.57,-1.5,1],
 [-40,7,19,.57, 1.3,1],[ 26,7,18,.59, -1.1,0],[-44,10,18,.56, -.8,0],[ 33,8,19,.54,1.5,0],[-22,8,19,.55,-.5,0],
 [ 43,9,18,.58,-1.2,1],[-36,8,19,.51,  .8,0],[ 51,8,18,.52,1.5,0],[-30,8,18,.55, .9,1],[ 39,7,19,.56,-1,1],
 [-48,7,18,.56,1,1],[ 26,7,19,.58,1.1,0],[-32,7,19,.53,-1.2,1],[ 46,7,18,.53,.4,1],[-55,8,18,.54,-.8,1],
 [ 34,7,19,.57,.7,1],[-39,7,19,.51,-.5,0],[ 51,8,18,.55,-1.1,1],[-25,7,19,.57,.9,1],[ 43,7,18,.60,1,1]
];
function stick(p,x,z,run=false,slow=1){
 const dx=x-p.x,dz=z-p.z,d=p.team?-1:1,
       scale=d*slow/Math.max(1.46,Math.hypot(dx,dz));
 return {mx:dz*scale,my:-dx*scale,d:run,press:{}};
}
function lob(animal,index=B.presets.findIndex(card=>card.animal===animal)){
 assert.equal(B.presets[index]?.animal,animal);
 const [angle,cut,feed,lead,bend,help]=cuts[index],side=Math.sign(angle),
       feeder=['unicorn','bulldog','panda','lion','eagle'][index%5],
       guard=animal==='fox'?'jaguar':'fox', chaser=animal==='tiger'?'hawk':'tiger',
       target=floorGuards[animal]?.target,assist=!!target,
       passer=B.presets[index].name,receiver=B.presets.find(p=>p.animal===target)?.name,
       names=assist?[animal,guard,target,chaser]:
         [feeder===animal?'unicorn':feeder,guard,animal,chaser],
       s=game.init(names,1,names.map(animal=>({hoops:{animal},look:'sa0000'}))),
       [point,front,wing,trail]=s.p;
 // Start the assist three feet higher so the cutter's camera can still
 // see the guard's feet and the ball leaving his hands on the same beat.
 const advance=assist?3:0;
 point.x+=advance;s.ball.x+=advance;
 const speed=(8.25+.089*wing.r.speed)*1.41, distance=speed*(feed+18-cut)*dt+5.2,
       theta=angle*Math.PI/180,dx=Math.cos(theta),dz=Math.sin(theta);
 // Fill the wing opposite the point guard's dribble lane.
 wing.x=rim-distance*dx;wing.z=distance*dz;
 wing.yaw=Math.atan2(point.z-wing.z,point.x-wing.x);
 front.x=72+advance;front.z=-side*4.2;
 trail.x=wing.x+3;trail.z=wing.z+side*3.45;
 trail.yaw=Math.atan2(wing.z-trail.z,wing.x-trail.x);
 const frames=[],cues=[],tags=[[0,assist?passer+' brings it up':Math.abs(angle)>45?'Corner cut':'Wing cut']];
 const reel=cabinet.reel.create(sound=>cues.push([frames.length,sound]));
 let prior,hit=-1,catchAt=-1,scoreAt=-1;
 for(let tick=0;tick<90;tick++){
  const flight=s.ball.kind==='lob',call=tick===3,
        leap=hit<0&&flight&&!s.ball.lift&&s.ball.dur-s.ball.t<=lead;
  const sweep=tick>=cut&&hit<0;
  const toss=tick===feed;
  const u=stick(point,71+advance,-side*(assist?2.5:4.6),false,.9);
  if(tick>=feed-1)u.mx=u.my=0;
  if(toss)u.j=u.p1=u.press.p1=true;
  const mark=stick(front,point.x+3.8,point.z-side*1.7,false,.86);mark.h=true;
  const run=sweep?stick(wing,rim-dx*1.1,dz*1.1+(tick<feed?side*bend:0),true):{press:{}};
  if(call)run.c=run.press.c=true;
  if(leap)run.b=run.press.b=true;
  const shadow=help?stick(trail,87.95,side*1.04,true):
    stick(trail,wing.x-1.05,wing.z+side*4,false,.89);
  if(!help)shadow.h=true;
  game.step(s,[u,mark,run,shadow],dt);
  const snap=structuredClone(game.view(s,0));
  const packet={s:snap,idx:0,round:1,tick};
  reel.remember(packet,prior);prior=packet;
  if(call&&wing.call>0)tags.push([tick,assist?'Draw the guard':'Call for it']);
  if(toss&&s.ball.kind==='lob')tags.push([tick,assist?passer+' to '+receiver:'Lead the cutter']);
  if(leap&&wing.air){hit=tick;tags.push([tick,assist?receiver+' rises':'Meet the lob']);}
  if(catchAt<0&&wing.act==='alley'){
    catchAt=tick;tags.push([tick,assist?receiver+' finishes':'Alley-oop · '+finish[snap.p[2].dunkStyle]]);
  }
  if(scoreAt<0&&wing.stats.pts===2){
    scoreAt=tick;tags.push([tick,assist?passer+' assist · +2':wing.stats.posters?'Poster · +2':'Assist · +2']);
  }
  frames.push(snap);
 }
 assert(hit>=23&&hit<=43&&catchAt>hit&&scoreAt>catchAt&&point.stats.ast===1&&wing.stats.pts===2,animal);
 assert.equal(frames[scoreAt].scorer,2);
 assert.equal(frames[catchAt].p[2].grade,'Perfect',animal+': timed catch');
 if(assist){
   assert.equal(point.build.animal,animal);
   assert.equal(point.stats.fga,0);
   assert.equal(wing.build.animal,target);
   assert(frames.every(f=>!['alley','dunk','hang'].includes(f.p[0].act)));
 }
 assert.equal(frames[catchAt].p[2].dunkStyle,M.dunk(wing,'lob'),animal+': lob finish');
 return {frames,cues,tags,hit};
}
return lob;
})(),
(()=>{
'use strict';
// Two controlled seats in Duel. Set the opening lanes before tipoff. All motion,
// contacts, stats, outcomes and follow-ups pass through the shipped simulation.
const sat=(u,a=-1,b=1)=>Math.min(b,Math.max(a,u));
const dist=p=>Math.hypot(p.x-88.75,p.z);
// In roster order. Challenge, ball handler, opening x/z for both players,
// takeoff delay, drive range, defensive stick, slide duration, drive stick,
// dunk approach and optional opening hand switch for the opposite wing.
const routes=[
 ["steal","jaguar",58,0,82,3,.10],
 ["steal","tiger",58,0,82,3,.1],
 ["chase","tiger",71.66,-3.65,83.81,0.62,0,7.71,0.03,5,0.01,1],
 ["steal","fox",57,0,82,2,-.06],
 ["stuff","bear",71.3,0.41,85.51,-2.51,1,7.63,0.07,5,0.06,1,true],
 ["chase","jaguar",70.48,-1.88,84.77,3.39,4,8.3,-0.05,13,0.06,-1],
 ["snatch","unicorn",71.83,0.94,86.09,-2.6,0,7.6,-0.16,8,0.06,0,true],
 ["stuff","wolf",69.88,-3.52,86.04,2.46,0,8.42,-0.08,8,-0.02,0],
 ["chase","lynx",70.13,-3.15,83.21,1.73,1,8.19,0,5,0.11,1],
 ["snatch","flamingo",70.41,-2.33,86.59,1.58,2,7.02,-0.28,5,-0.1,0],
 ["stuff","bear",69.12,-1.29,86.61,2.34,1,7.47,-0.23,13,0.04,1],
 ["chase","goat",71.4,-4.92,84.55,1.59,4,8.14,-0.06,13,0.05,0],
 ["snatch","unicorn",71.22,3.92,86.19,-2.26,2,8.1,0.19,5,-0.17,-1,true],
 ["stuff","giraffe",69.15,-4.18,87.01,2.18,2,7.72,-0.14,15,-0.05,-1],
 ["chase","panther",71.44,-4.61,82.95,0.9,0,7.81,0.19,5,0.13,-1],
 ["snatch","lion",70.09,1.86,86.44,-3.46,3,8.3,0,8,-0.11,-1,true],
 ["stuff","hawk",71.15,-3.44,87.32,2.75,4,7.9,-0.06,5,0.1,0],
 ["chase","jaguar",69.17,-3.86,84.72,1.35,0,8.43,-0.09,13,-0.07,1],
 ["snatch","goat",71.57,-3.34,86.44,3.02,2,7.75,0.11,5,0.11,0],
 ["stuff","goat",70.18,1.57,86.52,-2.64,1,8.33,-0.18,5,-0.03,-1,true],
 ["chase","lion",70.19,-3.31,83.88,1.01,3,8.22,-0.17,5,-0.06,-1],
 ["snatch","flamingo",71.79,-2.83,86.96,3.23,0,7.45,-0.16,8,0.13,-1],
 ["stuff","panther",70.42,-4.23,84.96,0.58,2,7.96,0.23,5,-0.11,-1],
 ["chase","stag",71.32,-2.28,83.03,1.32,1,7.66,-0.05,5,-0.01,0],
 ["snatch","goat",71.46,0.22,86.13,-2.78,1,7.49,-0.26,8,0.03,0,true],
];
// The smaller defenders stay on the floor. Close on the exposed
// dribble, reach during its rise, then turn the other way in transition.
function pickPocket(s,cut){
 const [p,q]=s.p,frames=[],cues=[],reel=C.reel.create(sound=>cues.push([frames.length,sound]));
 // Fixed starting seed for the recorded possession. No changes to the
 // rules, odds, possession or statistics during the play.
 s.seed=0x5910;
 let prior,hit=-1,reach=-1;
 for(let t=0;t<86;t++){
   const drive=hit<0,go=!drive&&t>=hit+2,pursue=!drive&&t>=hit+10,
     steal=drive&&reach<0&&Math.hypot(s.ball.x-q.x,s.ball.z-q.z)<6.2;
   if(steal)reach=t;
   const a={up:drive,down:pursue,d:drive||pursue,mx:pursue?sat((q.z-p.z)/5):0,press:{}};
   const d={my:drive&&t<14?.30:0,mx:drive?cut:go?-.18:0,i:drive,c:steal,up:go,d:go&&t>hit+8,press:{c:steal}};
   G.step(s,[a,d],1/30);
   if(drive&&s.ball.who===1)hit=t;
   const view=structuredClone(G.view(s,0)),packet={s:view,idx:0,round:1,tick:t};
   reel.remember(packet,prior);prior=packet;frames.push(view);
 }
 assert(reach>=0&&hit>reach&&q.stats.stl===1&&p.stats.to===1&&s.ball.who===1);
 const tags=[[0,'Shade the drive'],[hit,'Pickpocket steal'],[hit+13,'Lead the break']];
 return {frames,cues,tags,hit};
}
function stop(animal,index=B.presets.findIndex(card=>card.animal===animal)){
 assert.equal(B.presets[index]?.animal,animal);
 const params=routes[index];
 const [style,other,px,pz,qx,qz,lag,pull,cut,run,angle,turn,switchHand]=params;
 const names=[other,animal],profiles=names.map(animal=>({hoops:{animal},look:'sa0000'}));
 const s=G.init(names,0,profiles),[p,q]=s.p;
 const chase=style==='chase',snatch=style==='snatch';
 Object.assign(s.ball,{x:s.ball.x+px-p.x,z:s.ball.z+pz-p.z});
 Object.assign(p,{x:px,z:pz,yaw:Math.atan2(-pz,88.75-px)});
 Object.assign(q,{x:qx,z:qz,yaw:Math.atan2(pz-qz,px-qx)});
 if(style==='steal')return pickPocket(s,lag);
 const frames=[],cues=[],reel=C.reel.create(sound=>cues.push([frames.length,sound]));
 let prior,hit=-1,leap=-1,secured=-1;
 for(let t=0;t<86;t++){
   const drive=leap===-1,launch=drive&&dist(p)<pull&&G.canSlam(p,true);
   if(launch)leap=t;
   const jump=leap>=0&&t===leap+lag;
   const active=leap<0||t<=leap+lag;
   // Slide down the weak side, then commit once the other player leaves
   // the floor. The trigger coupled with jump decides the type of block.
   const cutback=hit<0&&active&&t<run;
   const a={up:drive,d:drive,mx:launch?turn:drive?angle:0,b:launch||holdDunk(p),m:t===0&&switchHand,press:{b:launch,m:t===0&&switchHand}};
   const d={my:cutback?cut:0,mx:cutback?-.17*Math.sign(pz-qz):0,
     d:jump&&chase,i:snatch&&leap>=0&&active,b:jump,press:{b:jump}};
   if(hit>=0&&t>=hit+10){
     if(s.ball.who===1){
       if(secured<0)secured=t;
       if(!q.air&&t<hit+40){
         d.up=true;d.mx=-.33*Math.sign(q.z||1);
       }
     }else if(s.ball.kind==='loose'&&!q.air){
       d.my=sat((s.ball.x-q.x)/2.6);d.mx=sat((q.z-s.ball.z)/2.6);d.d=true;
     }
   }
   G.step(s,[a,d],1/30);
   if(hit===-1&&s.impact?.kind==='block'&&s.impact.actor===1){
     hit=t;
     assert.equal(s.impact.style,style,animal+' challenge style');
   }
   const view=structuredClone(G.view(s,0)),packet={s:view,idx:0,round:1,tick:t};
   reel.remember(packet,prior);prior=packet;frames.push(view);
 }
 assert(hit>=0,animal+' did not block');
 const tags=[[0,chase?'Recover on the drive':snatch?'Protect the rim':'Challenge the dunk'],
   [hit,({snatch:'Snatch block',stuff:'Stuffed dunk',chase:'Chase-down block'})[style]]];
 if(secured>=0)tags.push([Math.max(hit+17,secured),snatch?'Lead the break':'Defensive rebound']);
 return {frames,cues,tags,hit};
}
return stop;
})(),
(()=>{
/* Seed just the opening positions of the two athletes. Inputs, release,
   defensive contest, scoring and landing all run through the game. */
'use strict';
const titles={windmill:'Windmill',two:'Two-hand slam',reverse:'Reverse',lob:'High finish',tomahawk:'Tomahawk'};
const starts=['Right lane','Left lane','Power drive','Diagonal cut','Inside track'];
const profiles=B.presets.map(q=>q.animal);
function finish(animal,index=profiles.indexOf(animal)){
 const sgn=index%2?-1:1,route=index%5, opponent=profiles[(index*3+8)%25];
 const names=[animal,opponent===animal?'fox':opponent],looks=names.map(animal=>({hoops:{animal},look:'sa0000'}));
 const s=G.init(names,0,looks),[p,q]=s.p;
 const runner=floorGuards[animal];
 const x0=runner?68.7:[69.2,70.2,68.8,70.9,70.2][route]+(92-p.r.dribble)*.111;
 const z0=sgn*[3.8,5.8,3.25,7.45,4.83][route];
 s.ball.x+=x0-p.x;s.ball.z+=z0-p.z;
 Object.assign(p,{x:x0,z:z0,yaw:Math.atan2(-z0,88.75-x0)});
 const qx=runner?87.12:87.08,qz=-sgn*(runner?runner.help??2.38:.36);
 Object.assign(q,{x:qx,z:qz,yaw:Math.atan2(p.z-qz,p.x-qx)});
 const frames=[],cues=[],reel=globalThis.Cabinet.reel.create(sound=>cues.push([frames.length,sound]));
 let prior,hit=-1,score=-1,takeoff=-1,style='';
 const lane=runner?runner.lane:[1.36,1.66,1.54,1.86,1.44][route];
 const reach=runner?runner.reach:[6.85,6.15,7.17,6.45,7.5][route];
 let challenged=false;
 for(let t=0;t<82;t++){
   const distance=Math.hypot(88.75-p.x,p.z),drive=takeoff<0,launch=drive&&distance<reach&&(runner||G.canSlam(p,true));
   const mx=launch&&!runner?(animal==='unicorn'||animal==='goat'||route===4?sgn:0):
      drive?Math.max(-.88,Math.min(.88,(sgn*lane-p.z)/Math.max(3.9,(distance-reach)*.85))):0;
   if(runner){
     // Sprint into the lane, gather with E and release over the late help.
     const a=launch||holdShot(p);
     const b=!challenged&&p.charging&&p.meter>.69;
     const k=animal==='fox'&&p.charging&&p.meter>.35&&p.act==='layup';
     if(b)challenged=true;
     G.step(s,[{up:drive,d:drive,mx,a,k,press:{a:launch,k}},
       {i:!b&&!q.air&&t>6&&hit<0,b,press:{b}}],1/30);
   }else{
     const b=launch||holdDunk(p);
     G.step(s,[{up:drive,d:drive,mx,b,press:{b:launch}},{press:{}}],1/30);
   }
   const snap=structuredClone(G.view(s,0));
   if(runner&&takeoff<0&&p.form?.finish)takeoff=t;
   if(runner&&hit<0&&snap.ball.kind==='shot'&&snap.ball.last===0)hit=t;
   if(takeoff<0&&p.act==='dunk'){takeoff=t;style=snap.p[0].dunkStyle}
   if(s.impact?.kind==='poster'&&hit<0)hit=t;
   if(s.score[0]&&score<0)score=t;
   const pkt={s:snap,idx:0,round:1,tick:t};
   reel.remember(pkt,prior);prior=pkt;frames.push(snap);
 }
 if(runner){
   const tags=[[0,starts[sgn>0?0:1]],[takeoff,runner.finish],[hit,'Over the contest'],[score+3,'Two points']];
   assert.ok(takeoff>0&&hit>takeoff&&score>hit&&score<60&&s.score[0]===2&&p.stats.fgm===1);
   assert.ok(frames[hit].ball.type===runner.finish.toLowerCase()&&frames[hit].ball.perfect&&frames[hit].p[1].act==='block');
   assert.ok(!p.stats.posters&&frames.some(f=>f.p[0].act==='land'));
   assert.ok(frames.every(f=>!['dunk','hang','alley'].includes(f.p[0].act)));
   return {frames,cues,tags,hit};
 }
 const tags=[[0,route<2?starts[sgn>0?0:1]:starts[route]],[takeoff,titles[style]||'Driving dunk'],[hit,'Poster dunk'],[score+3,'Two points']];
 assert.ok(takeoff>0&&hit>takeoff&&score>hit&&s.p[0].stats.posters===1&&s.score[0]===2,animal+' takeoff '+takeoff+' hit '+hit+' score '+score);
 assert.ok(frames.some(f=>f.p[0].grade==='Perfect'),animal+': timed dunk');
 assert.ok(frames.some(f=>f.p[0].act==='land')&&frames.some(f=>f.p[1].act==='reel'));
 return {frames,cues,tags,hit};
}
return finish;
})()];
 const box=document.createElement('dialog');box.id='run-reel';box.setAttribute('aria-label','Sunset Hoops showcase');
 const defaultChoices=['Handles','Scoring','Alley-oop','Defense','Poster'];
 const choicesByAnimal=Object.fromEntries(Object.entries(floorGuards).map(([name,guard])=>
   [name,['Handles','Scoring','Lob assist','Steal',guard.finish]]));
 let choices=defaultChoices;
 const btn=(key,label,extra='')=>'<button type="button" class="paint '+extra+'" data-reel="'+key+'">'+label+'</button>';
 box.innerHTML='<style>'+
 '#run-reel{position:fixed;inset:0;margin:auto;padding:12px 14px 14px;background:#101c37;color:#fff1cf;width:min(1100px,96vw,calc((100dvh - 182px)*1.78));min-width:min(94vw,540px);max-height:98dvh;border:3px solid #e7bc73;border-radius:18px;box-shadow:0 6px 0 #101a34,0 20px 63px #070e26a3;overscroll-behavior:contain}'+
 '#run-reel::backdrop{background:#030d23db;backdrop-filter:blur(5px)}'+
 '#run-reel .show-row{display:flex;align-items:center;gap:7px;justify-content:space-between}'+
 '#run-reel b{font:900 clamp(17px,2.4vw,27px)/1 var(--display);color:#ffd35e;text-transform:uppercase;letter-spacing:.015em}'+
 '#run-reel select{width:auto;color:#fff5d5;background:#152c52;border:1px solid #6083a2;font:800 15px var(--body);cursor:pointer;border-radius:6px;padding:5px;height:37px;min-width:0;max-width:39%;margin:0}'+
 '#run-reel .paint{min-width:0;min-height:38px;height:auto;padding:6px 12px 10px;font:900 18px/1.1 var(--display);letter-spacing:.01em}'+
 '#run-reel [data-reel=resume]{min-width:78px}#run-reel [data-reel=previous],#run-reel [data-reel=next]{width:44px;padding:5px 0 9px}'+
 '#run-reel canvas{margin:9px auto;display:block;width:100%;aspect-ratio:16/9;height:auto;border:1px solid #344466;background:#0d2242;border-radius:9px;cursor:pointer}'+
 '#run-reel .film-tabs{margin-top:8px}#run-reel .film-tabs button{flex:1;white-space:nowrap}'+
 '#run-reel [type=range]{cursor:pointer;flex:1;min-width:0;background:none;box-shadow:none;padding:0;border:0;accent-color:#ffd154;height:32px;margin:0}'+
 '#run-reel output{font:800 14px var(--body);font-variant-numeric:tabular-nums;color:#a7eae5}'+
 '#run-reel .film-stamp{margin-left:auto;font:800 17px var(--body);text-align:right}'+
 '#run-reel .film-time{margin:6px 0 0}#run-reel .film-note{color:#bdd6df;font:700 13px var(--body)}'+
 '@media(max-width:700px){#run-reel{padding:9px;border-radius:12px}#run-reel .show-row{gap:4px}#run-reel .paint{min-height:36px;font-size:15px;padding:5px 6px 9px}#run-reel .film-tabs .paint{font-size:clamp(12px,3.45vw,16px);padding-inline:2px}#run-reel .film-stamp{font-size:14px}#run-reel [data-reel=resume]{min-width:55px}#run-reel .film-time{flex-wrap:wrap}#run-reel [type=range]{flex-basis:100%;order:-1}#run-reel output{font-size:12px}#run-reel select{font-size:13px;padding:3px}#run-reel .film-note{display:none}}'+
 '</style><div class="show-row"><b>Showcase</b><select aria-label="Featured player">'+entries.map((p,i)=>'<option value="'+i+'">'+(i+1)+'. '+p.name+' · '+B.ratings(p.build).position+'</option>').join('')+'</select><span class="film-stamp"></span>'+btn('close','Close','ivory')+'</div>'+
 '<canvas width="1344" height="756" tabindex="0" aria-label="Showcase. Space to pause and arrow keys to step one frame."></canvas>'+
 '<div class="show-row film-tabs">'+choices.map((n,j)=>btn(j,n,'blue')).join('')+'</div>'+
 '<div class="show-row film-time">'+btn('resume','Pause')+btn('previous','−1','ivory')+btn('next','+1','ivory')+
 '<input type="range" min="0" step="1" value="0" aria-label="Frame"><output></output>'+
 '<select aria-label="Speed"><option value="1">1×</option><option value=".5">½×</option><option value=".25">¼×</option></select></div>';
 document.body.append(box);
 const [player,rate]=box.querySelectorAll('select'),label=box.querySelector('.film-stamp'),cv=box.querySelector('canvas'),g2=cv.getContext('2d'),
    bar=box.querySelector('input'),counter=box.querySelector('output'),cmd=k=>box.querySelector('[data-reel="'+k+'"]');
 cmd('previous').setAttribute('aria-label','Previous frame');cmd('next').setAttribute('aria-label','Next frame');
 let i=0,j=0,clip=null,k=0,tm=0,play=false,handle=0,last=-1;
 function setPlay(state){play=state;cmd('resume').textContent=state?'Pause':'Play';tm=performance.now()}
 // Preserve the exact projection of every exposure. A backward step must
 // reveal the picture we just saw, even if the live camera had momentum.
 function compose(){
   const cam={},track=[],bound=(x,a,b)=>Math.max(a,Math.min(b,x)),frames=clip.frames,seat=j===2?2:0;
   clip.ink=[];clip.sheet={};
   const score=frames.findIndex(s=>s.score[0]>0);
   for(let n=0;n<frames.length*2-1;n++){
     const at=n/2,k=Math.floor(at),s=n%2?blend(frames[k],frames[k+1],.5):frames[k];
     const lens=RunCourt.lens(cam,{...s,cinema:true},seat,s.age);
     let left=960,right=0,top=540,bot=0;
     function frame(x,y,z,w,h){
       const q=lens(x,y,z);
       if(q.d<3)return;
       left=Math.min(left,q.x-w*q.k);right=Math.max(right,q.x+w*q.k);
       top=Math.min(top,q.y-h*q.k);bot=Math.max(bot,q.y+h*q.k);
     }
     function pin(idx){
       const p=s.p[idx];if(!p)return;
       frame(p.x,p.y+p.build.height/12+.45,p.z,2.68,1.28);
       frame(p.x,0,p.z,2.56,.95)
     }
     pin(seat);
     if(j!==2)pin(1);
     else if(at<clip.hit-10)pin(0);else pin(3);
     if(!s.dead||score<0||at<score+6)frame(s.ball.x,s.ball.y,s.ball.z,1.45,1.4);
     if(at>=clip.hit-(j<2?7:29))frame(88.75,10.7,0,3.31,2.04);
     track.push({s,lens,cx:(left+right)/2,cy:(top+bot)/2,gain:bound(Math.min(852/(right-left),452/(bot-top)),1,j<2?2.17:1.93)})
   }
   for(let n=0;n<track.length;n++){
      let x=0,y=0,z=0,sum=0;
      for(let h=-30;h<=30;h++){
        const f=track[bound(n+h,0,track.length-1)],w=Math.exp(-h*h/209);
        x+=w*f.cx;y+=w*f.cy;z+=w*f.gain;sum+=w
      }
      z/=sum;
      Object.assign(track[n],{z,x:bound(x/sum,480/z,960-480/z),y:bound(y/sum,270/z,540-270/z)})
   }
   return track;
 }
 function expose(index){
    // Only sample unseen frames in the active possession. Stepping back and
    // forth then needs no simulation or temporal blending.
    for(let n=clip.ink.length;n<=index;n++){
       const s=clip.track[n].s;
       clip.ink.push(s.p.map(p=>RunPlayers.expose(clip.sheet,p,s,s.age)));
    }
    return clip.ink[index]
 }
 function display(frame,cut=false){
    const now=Math.min(+bar.max,Math.max(0,Math.round(frame)));
    if(last===now&&!cut)return;
    const t=now*.5,{s,x,y,z,lens}=clip.track[now];
    const idx=j===2?2:0;
    if(play&&!cut&&last>=0)for(const [tick,name] of clip.cues)if(2*tick>last&&2*tick<=now)tone(name);
    const text=clip.tags.findLast(q=>q[0]<=t)?.[1]||choices[j];
    if(label.textContent!==text)label.textContent=text;
    g2.save();g2.setTransform(1.4*z,0,0,1.4*z,672-1.4*z*x,378-1.4*z*y);
    RunCourt.draw(g2,{...s,cinema:true,replay:true,result:null,replayStart:cut},idx,s.age,{lens,drawings:expose(now)});g2.restore();
    bar.value=now;counter.textContent=(now+1)+' / '+(+bar.max+1);
    last=now;
 }
 function resetSlot(idx,section){
   i=idx;j=section;player.value=i;k=0;last=-1;
   choices=choicesByAnimal[entries[i].animal]||defaultChoices;
   for(let a=0;a<choices.length;a++){
     const tab=cmd(a);
     if(tab.textContent!==choices[a])tab.textContent=choices[a];
     tab.className='paint'+(j===a?'':' blue');tab.setAttribute('aria-pressed',String(j===a))
   }
   clip=plays[j](entries[i].animal,i);
   clip.track=compose();bar.max=(clip.frames.length-1)*2;tm=performance.now();display(0,true);
 }
 function frame(now){
   if(!box.open)return;
   handle=requestAnimationFrame(frame);
   if(!play)return;
   k+=Math.min(90,Math.max(0,now-tm))*.06*Number(rate.value);tm=now;
   if(k>+bar.max+.8){
     if(j===4&&i===entries.length-1){setPlay(false);return}
     resetSlot(j===4?i+1:i,(j+1)%5);return
   }
   display(k)
 }
 function select(idx,n){resetSlot(idx,n);setPlay(!reduce())}
 function seek(to){
    setPlay(false);k=Math.max(0,Math.min(+bar.max,to));display(k,k<last||k>last+3)
 }
 player.onchange=()=>select(+player.value,j);
 for(let n=0;n<5;n++)cmd(n).onclick=()=>select(i,n);
 cmd('resume').onclick=cv.onclick=()=>{if(!play&&k>=+bar.max)resetSlot(i,j);setPlay(!play)};
 cmd('close').onclick=()=>box.close();
 cmd('previous').onclick=()=>seek(last-1);cmd('next').onclick=()=>seek(last+1);
 bar.oninput=()=>seek(Number(bar.value));
 box.onkeydown=e=>{
   if(e.target.tagName==='SELECT')return;
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
     e.preventDefault();e.stopPropagation();seek(last+(e.code==='ArrowRight'?1:-1))
   }else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){
     e.preventDefault();e.stopPropagation();cmd('resume').click()
   }
 };
 box.onclose=()=>{cancelAnimationFrame(handle);clip=null;play=false};
 box.openShow=()=>{
    box.showModal();const slot=entries.findIndex(p=>p.animal===readCard()?.animal);
    select(Math.max(slot,0),0);handle=requestAnimationFrame(frame);
 };
 box.openShow();
}

function setupPier(){
 const welcome=$('welcome'),hero=welcome.querySelector('.cb-poster'),step=$('modes'),soloButton=entry.elements.namedItem('solo'),
 hostButton=entry.elements.namedItem('host'),scout=$('scout'),alias=$('alias'),kit=entry.querySelector('.run-outfit');
 if(!window.RunPlayers||!window.RunBuild||!kit)return;
 welcome.classList.add('pier');
 hero.innerHTML='<canvas id="run-live" width="800" height="900" aria-label="Equipped player"></canvas><button type="button" id="run-card" aria-label="Change name and appearance"><span class="run-rating"></span><span><b></b><small></small></span><em>Edit</em></button>';
 const logo=document.createElement('h1');logo.setAttribute('aria-label','Sunset Hoops');logo.className='run-logo';
 $('boarding').prepend(logo);
 const mod=document.createElement('dialog');mod.id='run-dress';mod.className='cb-paper';
 mod.innerHTML='<h2>My player</h2><form method="dialog"><button class="paint" value="done">Done</button></form>';
 welcome.after(mod);
 const form=mod.querySelector('form');form.prepend(entry.querySelector('label[for=alias]'),alias,kit);
 const card=$('run-card');card.onclick=()=>{C.refreshKit?.();mod.showModal();alias.focus();alias.select()};
 form.onsubmit=e=>{if(!alias.value.trim()){e.preventDefault();alias.focus();return}alias.value=alias.value.trim();save('sa:guest:cabinet',alias.value)};
 mod.onclose=()=>{if(!alias.value.trim())alias.value=get('sa:guest:cabinet','Rookie')||'Rookie'};
 entry.querySelector('h2').remove();
 soloButton.textContent='Play now';soloButton.className='paint run-play';
 const row=soloButton.parentElement;
 row.before(soloButton);soloButton.after(scout);
 scout.textContent='Choose player';
 const practice=document.createElement('button');practice.type='button';practice.className='paint ivory';practice.textContent='Open Gym';
 practice.onclick=()=>{step.querySelector('select').value='2';entry.requestSubmit(soloButton)};
 const learn=document.createElement('button');learn.type='button';learn.className='paint ivory';learn.textContent='Controls';learn.onclick=()=>$('help').click();
 const quick=document.createElement('div');quick.className='cb-row run-quick';const showButton=document.createElement('button');
 showButton.id='run-showcase';showButton.type='button';showButton.className='paint ivory';showButton.textContent='Showcase';
 showButton.onclick=openFilmRoom;
 quick.append(practice,learn,showButton);
 scout.after(quick);
 const join=document.createElement('button');join.type='button';join.className='paint blue';join.textContent='Join room';row.append(join);
 row.hidden=local;
 const joinRow=$('join-row');joinRow.hidden=local||!$('pin').value;
 join.onclick=()=>{joinRow.hidden=!joinRow.hidden;join.textContent=joinRow.hidden?'Join room':'Cancel';if(!joinRow.hidden)$('pin').focus()};
 const cv=$('run-live'),cc=cv.getContext('2d');
 let previous='',player,lastCheck=-1,changed=true;
 function show(at){
   requestAnimationFrame(show);
   if(document.hidden||!machine.hidden||document.querySelector('dialog.run-shop[open],#run-reel[open]'))return;
   if(at-lastCheck>165||!player||changed){
     const value=readCard(),token=JSON.stringify([value,alias.value,C.look]);lastCheck=at;
     if(token!==previous){
       previous=token;player=RunBuild.ratings(RunBuild.sanitizeBuild(value));
       card.querySelector('.run-rating').textContent='#'+player.number;
       card.querySelector('b').textContent=alias.value||'Rookie';
       card.querySelector('small').textContent=player.position+'  ·  '+player.name;
       changed=true
     }
   }
   if(reduce()&&!changed&&at>3500)return;
   const time=reduce()?0:at*.001;
   cc.clearRect(0,0,800,900);
   RunPlayers.preview(cc,{build:player,avatar:RunLooks.forPlayer(player.animal,C.look),x:399,y:814,height:C.look?.[3]&&C.look[3]!=='0'?710:760,time,yaw:-.36+.165*Math.sin(time*.95)});
   changed=false
 }
 requestAnimationFrame(show);
}
// Profile accessories follow the selected player. The single-file edition
// can also try any outfit locally. It never makes wardrobe requests.
function setupKit(){
 const cat=window.ArcadeCatalog,L=window.RunLooks;
 if(!cat||!L){C.look='sa2000';return}
 const legacy=Array.from('🐶🐱🦊🐼🐸🐵🦁🐯🐨🐷🐙🦄🐧🦖🐝🦉');
 const toCode=s=>cat.valid(s)?s:'sa'+Math.max(0,legacy.indexOf(s)).toString(16)+'000';
 const kitKey='sa:hoops:wardrobe:v2';
 const initial=get(kitKey);
 const code=cat.valid(initial)?initial:'sa0000';
 const wrapper=document.createElement('div');
 wrapper.className='run-outfit';
 const choose=(id,options,selected)=>'<select id="'+id+'" aria-label="'+id.split('-').at(-1)+'">'+options.map(([number,title])=>'<option value="'+number+'" '+(number===selected?'selected':'')+'>'+clean(title)+'</option>').join('')+'</select>';

 const gear=cat.slots.map((slot,j)=>choose('run-'+slot,[[0,['No hat','No glasses','No necklace'][j]],...cat.items.filter(x=>x.slot===slot).map(x=>[x.id,x.name])],parseInt(code[j+3],36))).join('');
 wrapper.innerHTML='<canvas aria-hidden="true" width="200" height="200"></canvas><div><strong></strong><div class="run-options">'+(local?gear:'')+'</div><span></span></div>';
 $('modes').after(wrapper);
 const cv=wrapper.querySelector('canvas'),ct=cv.getContext('2d'),list=wrapper.querySelector('.run-options'),
 text=wrapper.querySelector('span'),title=wrapper.querySelector('strong');
 function draw(){
   const u=window.SA?.user?.();
   list.hidden=!!u||!local;
   C.look=u?toCode(u.emoji):'sa0'+[...list.querySelectorAll('select')].map(sel=>(+sel.value).toString(36)).join('').padEnd(3,'0');
   
   text.textContent=u?'Change accessories in My Profile.':local?'Outfits are saved on this device.':'Sign in to wear your profile accessories.';
   const b=readCard();title.textContent=RunBuild.ratings(b).name+' · '+RunBuild.positions[b.role][0];
   ct.clearRect(0,0,200,200);
   L.draw(ct,L.forPlayer(b.animal,C.look),100,110,112,0,0)
 }
 window.SA?.onChange?.(draw); C.refreshKit=draw;wrapper.onchange=draw;draw();
 L.preload(draw);
 let tries=0;function refresh(){draw();if(++tries<10)setTimeout(refresh,350)}setTimeout(refresh,180);
 window.addEventListener('focus',draw);
}
$('modes').innerHTML=pick(0);$('pin').value=(params.get('join')||'').toUpperCase().slice(0,4);
const entry=$('entry');
entry.elements.namedItem('solo').hidden=!solo;
entry.elements.namedItem('host').hidden=$('join-row').hidden=!multi||local;
function readCard(){return RunBuild.sanitizeBuild(get(buildKey(),{}))}
if(id==='hoops'){setupKit();setupPier()}
if(id==='hoops'&&window.Scout){$('scout').hidden=false;$('scout').onclick=()=>Scout.open(readCard(),v=>{save(buildKey(),{animal:v.animal});C.refreshKit?.();$('scout').textContent='Choose player';tone('gain')})}
const rows=a=>'<dl>'+a.map(([key,note])=>'<div><dt>'+clean(key)+'</dt><dd>'+clean(note)+'</dd></div>').join('')+'</dl>';
const fold=(label,a,expand=false)=>'<details '+(expand?'open':'')+'><summary>'+clean(label)+'</summary>'+rows(a)+'</details>';
function handbook(){
 let entries=g.guide;
 if(id==='hoops')return rows(C.input.runGuide)+fold('On the court',entries);
 if(id==='brawl'){
  const i=entries.findIndex(e=>e[0].includes('Ember ·'));
  if(i>=0){
   let body=fold('Getting started',entries.slice(0,i-g.modes.length),true)+fold('All game modes',entries.slice(i-g.modes.length,i));
   for(let j=i;j<entries.length;j+=5)body+=fold(entries[j][0],entries.slice(j,j+5));
   return body;
  }
 }
 if(id==='ricochet')return rows(entries.slice(0,9))+fold('Draft upgrades',entries.slice(9));
 if(entries.length>14)return rows(entries.slice(0,6))+fold('Advanced play',entries.slice(6));
 return rows(entries)
}
const guide=`<h2>How to play</h2><div class="shortcut">${quick(false)}</div>${g.buttons.length?'<p class="gamepad">Controller · '+hotkeys(true).map(clean).join(' &nbsp; ')+'<br>Menus · Up / down to move, left / right to change settings, A to select, B to return, Start to pause or view moves.</p>':''}
 ${handbook()}`;
$('moves').innerHTML=guide;$('manual-text').innerHTML=guide;
function courtManual(host){
 const parts=C.input.runTable||[];
 const pages=['Keyboard','Gamepad & touch','Rules'];
 host.innerHTML='<div class="rn-nav">'+pages.map((name,i)=>'<button type="button" data-page="'+i+'" class="paint '+(i?'ivory':'')+'" aria-pressed="'+!i+'">'+name+'</button>').join('')+'</div>'+
 '<section><div class="rn-find"><input type="search" aria-label="Find a key or move" placeholder="Find a key or move, like CX or spin"><output aria-live="polite"></output></div>'+
 '<p class="rn-note">Moves vary by player. See Choose player for your move list. Press keys together for +. Play a letter sequence one tap at a time, up to 340 ms apart. Your starting hand matters.</p><div class="rn-book"></div></section>'+
 '<section hidden>'+rows(C.input.runGuide)+'</section><section hidden>'+rows(g.guide)+'</section>';
 const nav=host.querySelector('.rn-nav'),input=host.querySelector('input'),book=host.querySelector('.rn-book'),count=host.querySelector('output');
 const compact=str=>str.toLowerCase().replace(/[^a-z0-9]/g,'');
 function find(){
   const q=input.value.trim().toLowerCase(),code=compact(q);
   let n=0;
   book.innerHTML=parts.map(([name,items],i)=>{
     const set=items.filter(([keys,what,when])=>!q||code&&compact(keys).includes(code)||[name,what,when,keys].join(' ').toLowerCase().includes(q)||code.length>=2&&compact(what).includes(code));
     if(!set.length)return '';
     n+=set.length;
     return '<details '+(q||i===0?'open':'')+'><summary>'+clean(name)+'<small>'+set.length+'</small></summary>'+set.map(([keys,what,when])=>'<div><kbd>'+clean(keys)+'</kbd><span><strong>'+clean(what)+'</strong><small>'+clean(when)+'</small></span></div>').join('')+'</details>'
   }).join('')||'<p>No matching moves. Try a key sequence or another move name.</p>';
   count.textContent=n+' '+(n===1?'move':'moves');
 }
 input.oninput=find;find();
 nav.onclick=e=>{
  const el=e.target.closest('[data-page]');if(!el)return;
  const sel=Number(el.dataset.page);
  nav.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',sel===i);b.classList.toggle('ivory',sel!==i)});
  host.querySelectorAll(':scope>section').forEach((panel,i)=>panel.hidden=i!==sel)
 }
}
if(id==='hoops'&&C.input.runTable){
 for(const el of [$('moves'),$('manual-text')])courtManual(el);
 $('manual').querySelector('form button').textContent='Close';
}
function tone(kind){if(!window.ArcadePrefs||ArcadePrefs.get('partySound'))window.SFX?.play(kind)}
let errTimer;
function notify(text){clearTimeout(errTimer);$('error').hidden=false;$('error').textContent=text;errTimer=setTimeout(()=>$('error').hidden=true,4200)}
function menu(){
 if($('manual').open){$('manual').close();return true}if(!snap||snap.phase!=='play'||document.querySelector('dialog[open]'))return;
 if(snap.names.length===1)command('pause',{value:!snap.paused});else $('help').click();return true;
}
control=C.input.install(g,enqueue,()=>snap?.phase==='play'&&!snap.paused&&!document.querySelector('dialog[open]')&&!document.hidden,menu,tone,()=>{
 const s=snap?.s,p=s?.p?.[snap?.idx];
 return !s?.pick&&!s?.draft&&Number.isFinite(p?.x)&&Number.isFinite(p?.y)?p:null;
},()=>snap?.s);
if(group==='adventure'){
 const c=$('pause-card');c.insertAdjacentHTML('beforeend',button('Save & exit','save-run','blue'));
 c.insertAdjacentHTML('beforeend','<span>'+(local?'Resume on this device':'Resume in this tab for up to six hours, while the server is running.')+'</span>');
}
function enterPlay(){
 $('foyer').hidden=true;machine.hidden=false;document.body.classList.add('in-session');
 $('pause').hidden=snap.names.length!==1;
 $('finish').hidden=true;$('payout').replaceChildren();$('hints').innerHTML=quick(control.connected);
 if(matchMedia('(pointer:coarse) and (orientation:portrait) and (max-width:750px)').matches&&!get('sa:rotation',false,memo)){
    notify('Turn your phone sideways for a wider view and larger controls.');save('sa:rotation',true,memo)
 }
 view.focus({preventScroll:true});window.scrollTo(0,0);tone('open');control.reset();
}
function lobby(){
 machine.hidden=true;document.body.classList.remove('in-session');
 $('foyer').hidden=false;entry.hidden=true;
 const room=$('lounge');room.hidden=false;
 const list=snap.names.map((s,i)=>`<li>${clean(s)}${i===snap.idx?' <b>you</b>':''}</li>`).join('');
 const canInvite=multi&&!local&&snap.names.length<g.max;
 room.innerHTML=`<h2>${multi&&!local?'Room <em>'+snap.code+'</em>':'Ready to play?'}</h2>
 ${snap.reason?'<p>'+clean(snap.reason)+'</p>':''}<ol>${list}</ol>${pick(snap.mode,!snap.host)}
 ${canInvite?'<div class="cb-row">'+button('Copy link','copy','ivory')+'</div>':''}
 ${snap.host?button('Start game','start','',snap.names.length<g.min):'<p>Waiting for the host to start…</p>'}
 ${button('Leave room','exit','blue')}`;
}
function finish(){
 const result=snap.s.result;
 if(!result)return;
 const k=seat.code+':'+snap.round;
 if(endShown!==k){
  endShown=k;
  if(local)save(gameKey+':run',null);
  const win=result.winners.includes(snap.idx);
  const highKey=gameKey+':best:'+snap.mode+':'+(window.SA?.user()?.username||'guest');
  const best=get(highKey),score=result.scores[snap.idx];
  const practice=result.practice||(id==='hoops'&&snap.mode===2);
  if(!practice&&Number.isFinite(score)&&(best==null||score>best))save(highKey,score);
  tone(win?'fanfare':'ding');
  $('outcome').innerHTML=`<div class="seal">${practice?'Practice complete':win?'Victory':'Final score'}</div><h2>${clean(result.message||'Game over')}</h2>
   <p>${practice?'Training sessions do not award tickets.':(best!=null&&score>best?'New personal best! ':'')+'Device best · '+clean(Math.max(best??score,score))+' · '+clean(modes[snap.mode])}</p><ol>${snap.names.map((n,i)=>`<li>${result.winners.includes(i)?'★ ':''}${clean(n)} <strong>${clean(result.scores[i])}</strong></li>`).join('')}</ol>`;
  $('after').innerHTML=`<div class="cb-row">${snap.host?button('Play again','lobby'):'<span>Waiting for host</span>'}${button('Leave','exit','blue')}</div>`;
  reel?.attach($('replay'));
  $('finish').hidden=false;$('finish').scrollTop=0;
 }
 if(snap.payout&&window.Dispenser&&!$('payout').firstChild){
   const reward=Dispenser.show($('payout'),{...snap.payout,game:({arena:'scamhammer',boards:'scribble',retro:'farout',stadium:'jokejam',adventure:'farout',tables:'scamhammer'})[group]});
   const screen=reward?.querySelector('.dp-screen');
   if(screen){screen.classList.add('league-screen');screen.style.backgroundImage='url(/play/hoops/assets/box-'+id+'-sm.webp)'}
 }
}
const pingLabel=$('run-ping');
let lastProbe=-Infinity,previousInput=null,displayTick=-1;
function showPing(ms){
 if(!pingLabel)return;
 if(!Number.isFinite(ms)||local){pingLabel.hidden=true;return}
 const value=ms+' ms';
 if(pingLabel.hidden||pingLabel.textContent!==value){
   pingLabel.textContent=value;
   pingLabel.dataset.quality=ms<90?'good':ms<165?'fair':'poor';
   pingLabel.hidden=false;
 }
}
function echoProbe(probe){
 lastProbe=performance.now();
 // Never block the controls on a latency sample. The server reports its
 // rolling estimate back in the normal stream, including in polling mode.
 post({...seat,t:'ping',echo:probe},AbortSignal.timeout?.(2500)).catch(()=>{});
}
function resetInputs(){
 sendList=[];flights=new Set();previousInput=null;displayTick=-1;
}
function receive(data){
 if(!seat||data.code!==seat.code||data.game!==id)return;
 if(!local&&data.probe)echoProbe(data.probe);
 if(id==='hoops')g.unpackRoster(data.s,data.idx);
 const now=performance.now(), old=snap;
 const changed=!old||data.phase!==old.phase||old.round!==data.round;
 if(old&&(data.round<old.round||!changed&&data.tick<old.tick))return;
 if(changed){resetInputs();serial=data.seq||0;prev=null;modeSeen='';packetAt=now}
 else if(old?.s&&data.tick!==old.tick){prev=old.s;gap=Math.max(16,Math.min(100,1000*(data.tick-old.tick)/30));packetAt=now}
 if(id==='hoops'){
   if(changed||old?.paused!==data.paused){due=0;prev=null}
   if(!local)courtPresentation.push(data,now,changed||old?.paused!==data.paused);
 }
 snap=data;
 if(!local&&sendList.length&&data.seq>=sendList[0].seq)sendList=sendList.filter(e=>e.seq>data.seq);
 showPing(data.phase==='play'?data.rtt:null);
 if(snap.phase==='lobby'){
   if(autoStart&&snap.host){autoStart=false;command('start');return}
   const sig=JSON.stringify([snap.code,snap.names,snap.idx,snap.host,snap.mode,snap.reason]);if(modeSeen!==sig){modeSeen=sig;lobby()}
   return;
 }
 if(changed&&(machine.hidden||snap.phase==='play'))enterPlay();
 reel?.remember(snap,old);
 if(snap.paused&&!old?.paused)control.reset();
 $('pause-card').hidden=!snap.paused;$('pause').textContent=snap.paused?'Resume':'Pause';
 $('state').textContent=snap.names.length>1?'Room '+snap.code+' · '+snap.names[snap.idx]:modes[snap.mode];
 if(snap.s?.saveBuild){const b=snap.s.saveBuild.animal;if(priorBuild!==b){priorBuild=b;save(buildKey(),{animal:snap.s.saveBuild.animal})}}
 if(snap.phase==='end'){if(changed)control.reset();finish()}
}
function clearSeat(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 if(id==='hoops'){courtPresentation.clear();due=0}
 reel?.reset();const last=seat;seat=null;wire++;channel?.abort();snap=prev=localState=null;autoStart=false;endShown='';modeSeen='';
 clearTimeout(offlineTimer);save(gameKey,null,memo);resetInputs();lastProbe=-Infinity;showPing(null);control.reset();
 $('lounge').hidden=machine.hidden=true;entry.hidden=$('foyer').hidden=false;
 document.body.classList.remove('in-session');$('pin').value='';
 history.replaceState(null,'',location.pathname);
 if(local)save(gameKey+':run',null);
 return last;
}
async function post(data,signal,stream=false){
 const headers={'Content-Type':'application/json'};
 const auth=window.SA?.token?.();if(auth)headers.Authorization='Bearer '+auth;
 const r=await fetch('/api/hoops/room',{method:'POST',headers,body:JSON.stringify(data),signal,cache:'no-store'});
 if(!r.ok)throw Error('Unable to reach this room.');
 if(stream&&r.headers.get('content-type')?.includes('ndjson'))return r;
 return r.json();
}
async function command(t,extra={}){
 if(!seat)return;
 if(local)return localCommand(t,extra);
 const marker=seat;
 try{
  const d=await post({...seat,t,...extra});
  if(marker!==seat)return;
  if(d.expired)clearSeat();
  else if(t==='ping'&&d.probe)echoProbe(d.probe);
  if(d.error)notify(d.error);
 }catch{notify('Connection interrupted. Try again.')}
}
async function watch(){
 const w=++wire;channel?.abort();
 let fallback=false,attempt=0;
 while(w===wire&&seat){
  const link=channel=new AbortController();
  // Some intermediaries buffer a streamed response. Switch to short polls
  // if there are no bytes for longer than five lobby heartbeats.
  let timer;
  const deadline=()=>{clearTimeout(timer);timer=setTimeout(()=>{fallback=true;link.abort()},5400)};
  deadline();
  try{
    const stream=await post({...seat,roster:id==='hoops'?1:0,t:fallback?'sync':'watch'},link.signal,!fallback);
    if(w!==wire)return;
    if(stream.expired){clearSeat();notify(stream.error);return}
    if(fallback){clearTimeout(timer);attempt=0;receive(stream);await new Promise(r=>setTimeout(r,g.realtime?40:140));continue}
    if(!stream.body?.getReader){fallback=true;link.abort();continue}
    const reader=stream.body.getReader(), dec=new TextDecoder();let line='';
    while(w===wire){
     const {done,value}=await reader.read();if(done)break;attempt=0;deadline();
     line+=dec.decode(value,{stream:true});
     const lines=line.split('\n');line=lines.pop();for(const v of lines)if(v&&w===wire)receive(JSON.parse(v));
    }
  }catch(e){if(w!==wire)return}finally{clearTimeout(timer);link.abort()}
  if(++attempt>=3)fallback=true;
  if(w===wire){$('state').textContent='Reconnecting…';await new Promise(r=>setTimeout(r,Math.min(350*attempt,2800)))}
 }
}
// Coalesce position-only samples without erasing one-frame presses or release edges.
function enqueue(input){
 if(!seat)return;
 const p=sendList.at(-1);
 const released=!!(previousInput?.a&&!input.a||previousInput?.b&&!input.b);
 previousInput=input;
 if(p&&!p.released&&!p.tap&&!p.text&&!input.tap&&!input.text&&p.held===input.held&&
   C.input.fields.every(k=>!p.press?.[k]&&!input.press?.[k]&&p[k]===input[k]))sendList.pop();
 sendList.push({...input,released,displayTick,seq:++serial});
 if(sendList.length>40)sendList.shift();
 if(!local)flush()
}
async function flush(){
 if(local||!seat||!sendList.length||!snap)return;
 // Send unacknowledged edges in order with every packet. The room ignores
 // duplicate sequence numbers, even if two responses arrive out of order.
 // Reserve a slot for a shot release while continuous stick updates are in flight.
 const active=flights,round=snap.round,marker=seat,events=sendList.slice(0,16);
 const seq=events.at(-1).seq;
 if(active.has(seq)||active.size>=(events.some(e=>e.released)?4:3))return;
 active.add(seq);
 let delay=0;
 try{
   const d=await post({...seat,t:'keys',round,events},AbortSignal.timeout?.(3000));
   if(active===flights&&marker===seat&&snap?.round===round){
    if(d.expired){clearSeat();notify(d.error);return}
    if(d.ack!=null)sendList=sendList.filter(e=>e.seq>d.ack);
    else if(d.ok===false||d.error)sendList=sendList.filter(e=>e.seq>events.at(-1).seq);
    else delay=130;
   }
 }catch{delay=130}
 finally{
   active.delete(seq);
   if(active===flights&&sendList.length)setTimeout(flush,delay)
 }
}
$('pin').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();entry.requestSubmit(entry.querySelector('[value=join]'))}};
entry.onsubmit=async e=>{
 e.preventDefault();if(busy||seat)return;
 const code=$('pin').value.trim().toUpperCase(),name=$('alias').value.trim();
 if(!name)return notify('Enter a player name.');
 const kind=e.submitter?.value||'solo',join=kind==='join'||(code&&document.activeElement===$('pin'));
 if(join&&!/^[A-Z]{4}$/.test(code))return notify('Enter the four letters from your host.');
 const mode=Number($('entry').querySelector('.pick')?.value||0);
 busy=true;
 try{
  save('sa:guest:cabinet',name);
  local=!join&&kind==='solo';
  const d=local?{code:'SOLO'}:await post({game:id,t:join?'join':'create',code,name,mode,build:id==='hoops'?{animal:readCard().animal}:null});
  if(d.error)return notify(d.error);
  seat={code:d.code,secret:d.secret};autoStart=!join&&kind==='solo';
  if(!local){save(gameKey,seat,memo);watch()}
  else {stand={idx:0,names:[name],code:'SOLO',game:id,host:true,mode,phase:'lobby',tick:0,round:0};receive({...stand})}
 }catch(e){console.error(e);notify('Could not open this game. Please retry.')}
 finally{busy=false}
};
function leave(){const s=clearSeat();if(!local&&s)post({...s,t:'leave'}).catch(()=>{});local=false}
$('boarding').onchange=e=>{if(e.target.matches('#lounge select'))command('mode',{mode:+e.target.value})};
$('site-content').addEventListener('click',async e=>{
 const cmd=e.target.closest('[data-cmd]')?.dataset.cmd;if(!cmd)return;
 if(cmd==='exit')return leave();
 if(cmd==='lobby'&&snap.names.length===1)autoStart=true;
 if(cmd==='save-run'){checkpoint();if(!local)await command('pause',{value:true});location.href=local?'#'+group:back;return}
 if(cmd==='copy'){
  const url=location.origin+location.pathname+'?join='+seat.code;
  try{await navigator.clipboard.writeText(url);notify('Invite copied')}catch{prompt('Copy this invite',url)}return;
 }

 command(cmd);
});
setInterval(()=>{if(seat&&!local&&performance.now()-lastProbe>3500)command('ping')},4000);
$('pause').onclick=$('resume').onclick=menu;
function dialog(el){
 if(el.open)return;
 control.reset();
 const pause=snap?.phase==='play'&&snap.names.length===1&&!snap.paused;
 if(pause)command('pause',{value:true});
 el.returnValue='';el.showModal();
 el.onclose=()=>{if(el.returnValue==='leave')leave();else if(pause)command('pause',{value:false});};
}
$('help').onclick=()=>dialog($('manual'));
$('quit').onclick=()=>{if(snap.phase==='end')return leave();$('leave-note').textContent=snap.names.length>1?'Everyone returns to the lobby. Unfinished games earn no tickets.':'This ends the current run.';dialog($('exitbox'))};
function sound(){ $('sound').textContent=window.SFX?.on()?'Sound on':'Sound off' }
$('sound').onclick=()=>{const on=!SFX.on();SFX.set(on);window.ArcadePrefs?.set('partySound',on);sound();tone('ding')};sound();
$('expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{document.body.classList.toggle('wide');notify('Rotate your device for a wider view.')}
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){control.reset();if(snap?.phase==='play'&&snap.names.length===1&&!snap.paused)command('pause',{value:true})}
 else if(seat&&!local)watch();
});
if(local&&group==='adventure'){
 const run=get(gameKey+':run');
 if(run&&run.stand?.game===id&&run.stand?.phase==='play'&&run.localState){
   const b=document.createElement('button');b.type='button';b.className='paint blue';b.textContent='Continue expedition';
   b.onclick=()=>{seat={code:'SOLO'};stand=run.stand;stand.paused=false;localState=run.localState;localFrame();b.remove()};
   entry.appendChild(b);entry.addEventListener('submit',()=>b.remove());
 }
}
function checkpoint(){
 if(local&&group==='adventure'&&stand?.phase==='play'&&localState&&seat)save(gameKey+':run',{stand:{...stand,s:null},localState});
}
addEventListener('pagehide',checkpoint);
setInterval(checkpoint,5000);
if(!local){
 const last=get(gameKey,null,memo);
 if(last?.secret&&(!params.get('join')||last.code===params.get('join').toUpperCase())){seat=last;watch()}
}

// Solo play runs on the device to avoid network delay. It cannot report scores.
function localCommand(t,opts={}){
 if(t==='start'){
  stand.phase='play';stand.tick=0;stand.round++;stand.paused=false;stand.payout=null;
  localState=g.init(stand.names,stand.mode,[{hoops:id==='hoops'?readCard():null,look:C.look}]);localHold=null;
  localFrame();return;
 }
 if(t==='mode')stand.mode=opts.mode;
 if(t==='lobby'){stand.phase='lobby';stand.s=null;localState=null}
 if(t==='pause'){stand.paused=opts.value;localHold=null;sendList=[]}
 receive({...stand});
}
function localFrame(){
 const pose=g.view?g.view(localState,0):localState;
 stand.s=JSON.parse(JSON.stringify(g.packRoster?g.packRoster(pose):pose));receive({...stand});
}
function tick(){
 const input=sendList.shift()||localHold||{x:480,y:270,text:'',tap:false,held:false};
 const held={...input,text:'',tap:false,press:{}};
 for(const key of C.input.fields){held[key]=!!input[key];held.press[key]=false}
 localHold=held;
 g.step(localState,[{...held,...input}],1/30);stand.tick++;
 if(localState.result)stand.phase='end';
 localFrame();
}
// Blend only continuous fields. Never blend discrete board positions or teleport respawns.
const runKeys=new Set(['movePhase','age','anim','stride','yaw','vz','meter','green','phase','contact','energy','splash','feedback','effect','notice','heat']);
const animKeys=new Set(['x','y','angle','a','z','vx','vy','cart','cx','cy','camX','camY','cam','scroll','heightPx','camera','jumpY','elev','alt','wind','flow','handSpeed','fade','swat','land','slam','splash','lift','sx','sy']);
function blend(old,b,f,key='',depth=0){
 if(old===b)return b;
 if(id==='hoops'&&f<=1e-8)return depth===0?{...old}:old;
 if(key==='flair'&&(old?.key!==b?.key||old?.index!==b?.index))return b;
 if(!b||typeof b!=='object'||!old||depth>5||old.id!==b.id||old.uid!==b.uid||(old.kind!==b.kind&&!(id==='hoops'&&key==='ball'))||old.u!==b.u||old.v!==b.v)return b;
 if(Array.isArray(b)){
   if(old.length!==b.length||b.length>120||typeof b[0]!=='object')return b;
   return b.map((item,i)=>blend(old[i],item,f,key,depth+1));
 }
 if(Math.abs(b.x-old.x)>105||Math.abs(b.y-old.y)>105)return b;
 if(id==='hoops'&&Number.isFinite(b.z)&&Math.hypot(b.x-old.x,b.z-old.z)>10)return b;
 const out={...b};
 if(id==='hoops'&&Number.isFinite(b.movePhase)&&!Number.isFinite(old.movePhase))out.movePhase=b.movePhase*f;
 const athlete=id==='hoops'&&Number.isInteger(b.id)&&typeof b.act==='string';
 const change=athlete&&(b.epoch!==old.epoch||b.act!==old.act&&!(b.charging&&old.charging));
 if(id==='hoops'&&(key==='saveBuild'||key==='r'||key==='build'))return b;
 for(const name in b){
  const v=b[name],u=old[name];
  if(id==='hoops'&&(runKeys.has(name)||['impact','proc','flair'].includes(key)&&name==='t')&&Number.isFinite(v)&&Number.isFinite(u)){
   if((name==='anim'||name==='movePhase')&&(change||u>v+.15)){
     // A new move has no exposure before the first tick. Begin at zero
     // instead of showing its first sample for two consecutive frames.
     if(v<.6)out[name]=v*f;
     continue
   }
   if(name==='meter'&&old.charging!==b.charging)continue;
   if(name==='phase'&&key==='ball'&&(old.kind!==b.kind||old.who!==b.who))continue;
   const delta=name==='yaw'||name==='stride'?Math.atan2(Math.sin(v-u),Math.cos(v-u)):name==='phase'&&v<u?v-u+2:v-u;
   out[name]=u+delta*f;
  }else if(v&&typeof v==='object'&&name!=='saveBuild'&&name!=='result')out[name]=blend(u,v,f,name,depth+1);
  else if(typeof u==='number'&&typeof v==='number'&&v!==u&&
   (animKeys.has(name)||id==='turbo'&&key==='p'&&(name==='d'||name==='l')||id==='crossing'&&name==='age')){
   if((name==='angle'||name==='a')&&Math.abs(v-u)>Math.PI)continue;
   if(Math.abs(v-u)<110)out[name]=u+(v-u)*f;
  }
 }
 // Sample both sides of a dribble's physical floor contact, even when it
 // falls between two packets. A linear mix alone cuts off the bottom.
 if(id==='hoops'&&key==='ball'&&b.floorBeat&&old.floorBeat&&b.who===old.who
    &&old.phase>1.18&&b.phase<.82&&b.phase+2-old.phase<.95){
    const k=(2-old.phase)/(b.phase+2-old.phase||1),before=f<k;
    const amount=before?(k-f)/Math.max(k,.0001):(f-k)/Math.max(1-k,.0001);
    out.y=.39+Math.max(0,(before?old.y:b.y)-.39)*amount;
    out.phase%=2
 }
 return out;
}

// A stream may deliver several 30 Hz states together. Estimate the small
// clock offset from the packets, but advance from the display timestamp.
// This keeps two displays of a movement evenly spaced even if the socket
// writes arrive at 24 ms, then 36 ms. Never extrapolate a steal or a score.
function basketballClock(){
 const frames=[];
 let offset=0,spread=4,shown=-1,previous=0;
 function clear(){
   frames.length=0;offset=0;spread=4;shown=-1;previous=0;
 }
 function push(packet,at,cut=false){
   const s=packet.s;
   if(cut||packet.phase!=='play'||packet.paused)clear();
   if(packet.phase!=='play'||packet.paused||!Number.isFinite(s?.age))return;
   const time=s.age*1000;
   const tail=frames[frames.length-1];
   if(tail&&time<=tail.time)return;
   const sample=at-time;
   // Resuming a tab or rejoining a room discards the stale trail.
   if(tail&&(time-tail.time>230||at-tail.at>300||s.p?.length!==tail.s.p?.length))clear();
   if(!frames.length)offset=sample;
   else{
     const error=sample-offset;
     offset+=.078*Math.max(-23,Math.min(23,error));
     spread+=.14*(Math.min(31,Math.abs(error))-spread);
   }
   frames.push({time,s,at});
   if(frames.length>11)frames.shift();
 }
 function read(now,fallback){
   if(!frames.length)return fallback;
   const bottom=frames[0],top=frames.at(-1);
   const delay=38+Math.min(43,2.3*spread);
   const target=now-offset-delay;
   if(shown<0||now-previous>260)shown=Math.min(top.time,Math.max(bottom.time,target));
   else{
     const dt=Math.max(0,now-previous);
     const pred=shown+dt;
     // Tiny rate changes correct drift without stepping time backwards.
     const error=target-pred;
     const advance=dt*(1+Math.max(-.11,Math.min(.14,error*.007)));
     shown=Math.max(bottom.time,Math.min(top.time,shown+advance));
   }
   previous=now;
   while(frames.length>2&&frames[1].time<=shown)frames.shift();
   if(frames.length===1||shown>=top.time)return top.s;
   const a=frames[0],b=frames[1];
   if(shown<=a.time)return a.s;
   return blend(a.s,b.s,(shown-a.time)/(b.time-a.time));
 }
 return {read,push,clear};
}
const courtPresentation=basketballClock();
let lastTime=0,due=0,padSeen=false,faulted=false;
function frame(now){
 const dt=Math.min(.09,Math.max(0,(now-lastTime)/1000));lastTime=now;
 requestAnimationFrame(frame);
 if(!snap||!snap.s||machine.hidden||document.hidden)return;
 if(reel&&snap.phase==='end'){reel.render(now,g,snap.idx,blend,reduce());return}
 if(snap.phase==='play')control.poll(now,dt);
 if(control.connected!==padSeen){C.usingPad=padSeen=control.connected;$('hints').innerHTML=quick(padSeen)}
 if(!snap.paused&&snap.phase==='play'){
   playTime+=dt;
   if(local){
    due+=dt;
    while(due>=1/30&&snap.phase==='play'){tick();due-=1/30}
   }
 }
 const {s,idx}=snap;
 ctx.save();ctx.setTransform(view.width/960,0,0,view.height/540,0,0);
 try{
  const f=Math.min(1,Math.max(0,id==='hoops'&&local?due*30:(now-packetAt)/gap));
  const render=id==='hoops'&&!local&&snap.phase==='play'&&!snap.paused?
   courtPresentation.read(now,s):g.realtime&&prev&&f<1?blend(prev,s,f):s;
  ctx.fillStyle='#111830';ctx.fillRect(0,0,960,540);
  if(id==='hoops'){C.reduced=reduce();C.touch=matchMedia('(pointer:coarse)').matches}
  // Keep input feedback on the latest tick even while interpolating poses.
  if(render!==s&&render.p?.[idx]&&s.p[idx]){
    const last=s.p[idx],copy={...render,p:render.p.slice()};
    copy.p[idx]={...copy.p[idx],meter:last.meter,green:last.green,charging:last.charging,contest:last.contest,grade:last.grade,feedback:last.feedback};
    g.draw(ctx,copy,idx,Number.isFinite(render.age)?render.age:playTime);
  }else g.draw(ctx,render,idx,id==='hoops'&&Number.isFinite(render.age)?render.age:playTime);
  displayTick=snap.tick;
  if(control.connected)control.cursor(ctx);
 }catch(e){if(!faulted){faulted=true;console.error(e);notify('Could not draw this frame. Try reopening the game.')}}
 finally{ctx.restore()}
}
C.navigation(()=>snap?.phase==='play'&&!snap.paused,()=>{
 if(snap?.paused)menu();
 else if(snap?.phase==='end')$('quit').click();
 else if(!seat)tr.querySelector('a:last-child')?.click();
 else if(snap?.phase==='lobby')leave();
});
requestAnimationFrame(frame);
})();
