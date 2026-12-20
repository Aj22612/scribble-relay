/* Sunset Hoops · personal motion packages. All controls are rebuilt from
   indices on the server. Upper releases mix in pose space and affect timing. */
((root)=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),id=(v,n,f=0)=>Number.isInteger(v)?clamp(v,0,n):f;
const bases=[
 ['Pier set',1,1,0,1,1],['Springboard',1.086,1.21,.12,.85,.98],['Quick feet',.898,.78,.08,.91,.94],
 ['Wide anchor',1.06,.91,-.04,1.25,1.12],['Glider',.986,1.11,.52,1.03,.96],['High tide',1.115,1.27,-.16,.93,.972],
 ['Kickback',1.024,.96,-.48,1.19,.964],['Slipstream',.947,1.045,.25,.81,1.012]
].map(([name,duration,lift,drift,stance,green])=>({name,duration,lift,drift,stance,green}));
const releases=[
 ['Center line',0,0,0,0,1,1],['High shelf',.42,-.19,.23,.43,1.046,.977],
 ['Sling',-.38,.35,-.24,-.52,.916,.95],['Moonbeam',.55,-.32,.3,.96,1.079,.955],
 ['One motion',-.14,-.1,-.14,-.29,.959,1.041],['Deep pocket',-.32,.19,.21,.14,1.055,1.11],
 ['Catapult',.23,.29,-.31,.75,.98,.967],['Feather',.06,-.27,.43,.26,1.012,1.045]
].map(([name,release,elbow,follow,arc,duration,green])=>({name,release,elbow,follow,arc,duration,green}));
const speeds=[.85,.925,1,1.075,1.15],cues=['Jump','Set point','Push','Release'];
function cleanJumper(v){
 v=v||{};
 return {custom:v.custom===true,base:id(v.base,7),a:id(v.a,7),b:id(v.b,7,1),blend:id(v.blend,100,50),speed:id(v.speed,4,2),cue:id(v.cue,3,2)}
}
function shot(build){
 const j=cleanJumper(build?.jumper),b=bases[j.base],u=releases[j.a],v=releases[j.b],s=speeds[j.speed],mix=k=>u[k]+(v[k]-u[k])*j.blend/100;
 const duration=clamp(b.duration*mix('duration')*[.86,.934,1,1.07][j.cue]/s,.715,1.38),
 release=mix('release'),green=b.green*mix('green')*(1-(s-1)*.62),contest=1-release*.24-(b.lift-1)*.24,
 grade=v=>['D','C−','C','C+','B−','B','B+','A−','A','A+'][clamp(Math.round(v),0,9)];
 return {custom:j.custom,duration,lift:b.lift,release,drift:b.drift,stance:b.stance,elbow:mix('elbow'),follow:mix('follow'),arc:mix('arc'),green,contest,cue:j.cue,
 grades:[grade(5+release*5.2+(b.lift-1)*7),grade(5+(1-duration)*16),grade(5+(1-contest)*21),grade(5+(green-1)*21)]}
}
const animations={};
function dribble(name,items){
 return {name,choices:items.map(([name,effect,forward,side,seconds,cost,low,curve])=>({name,effect,forward,side,seconds,cost,low,curve}))}
}
animations.stand=dribble('Standing dribbles',[
 ['Home court','Balanced dribble and normal recovery.',1,1,1,1,1,0],
 ['Low rider','A lower bounce and tighter, quicker plants. Costs more energy.',.87,.83,.83,1.17,.77,.32],
 ['Compass','Step wider across the defender with a longer return.',.9,1.32,1.13,1.1,.98,.53],
 ['Shore break','Roll forward through a long curved stride.',1.35,.91,1.06,1.14,.96,.86],
 ['Cruise','Conserve energy with slower, compact footwork.',.91,.94,1.17,.71,1.09,-.29],
 ['Counter','Sell the first plant farther before cutting back.',1.05,1.11,1.09,1.06,.88,-1.1]
]);
animations.escape=dribble('Escape dribbles',[
 ['Baseline','Standard sprint transfer and energy cost.',1,1,1,1,1,0],
 ['Slingshot','Burst farther up court with less lateral movement.',1.34,.78,.93,1.26,.9,.36],
 ['Sidestreet','Create extra sideways space on a wider, slower arc.',.74,1.33,1.14,1.13,.94,.72],
 ['Switchback','Cut against your momentum before a rapid exit.',.93,.96,.92,1.2,.83,-1.32],
 ['Tailwind','Save stamina on long possessions. Slower change of pace.',1.06,.88,1.14,.7,1.07,.15],
 ['Slip by','Quick low hands and short, sharp changes of direction.',.78,.86,.78,1.19,.74,-.61]
]);
function finish(name,items){
 return {name,choices:items.map(([name,effect,seconds,green,contest,release,arc])=>({name,effect,seconds,green,contest,release,arc}))}
}
animations.lay=finish('Layups',[
 ['Off glass','Standard extension and release.',1,1,1,0,0],
 ['Finger roll','Take longer to reach higher over defenders.',1.14,.98,.83,.52,.36],
 ['Scoop','Finish underneath the contest, with a quicker, tighter window.',.8,.86,1.07,-.64,-.17],
 ['Soft step','More time in the green with less extension.',1.1,1.19,1.13,-.21,.18]
]);
animations.clutch=finish('Clutch finishes',[
 ['Switch','Normal timing when switching hands or tucking.',1,1,1,0,0],
 ['Freeze','Delay the extension to slip a block.',1.18,.92,.78,.1,.3],
 ['Flash','A quick, low finish with a small timing target.',.84,.92,.96,-.45,-.12],
 ['Ceiling','Reach high on a steeper, slower arc.',1.13,.94,.94,.55,.7]
]);
animations.float=finish('Floaters',[
 ['Teardrop','Standard floater arc and timing.',1,1,1,0,0],
 ['Rainbow','Extra clearance over help defense at the cost of time.',1.11,.94,.85,.31,1.3],
 ['Runner','Quick release on a flatter path.',.82,.92,1.09,-.28,-.55],
 ['Featherbed','Trade speed for a more forgiving release.',1.17,1.16,1.05,.1,.13]
]);
for(const [key,title] of [['drive','Driving dunks'],['dunk','Standing dunks']]){
 animations[key]={name:title,choices:['auto','tomahawk','windmill','reverse','two','lob'].map((style,i)=>({name:['Read the lane','Hammer','Windmill','Reverse','Two hands','Sky catch'][i],effect:['Choose a finish based on your approach.','Cock back before snapping down.','Swing the ball in a wide circle.','Turn your back to the rim.','Power through with both hands.','Reach for a high catch.'][i]+' Cosmetic only.',style}))}
}
for(const [key,name] of Object.entries({two:'Two-point celebrations',three:'Three-point celebrations',finish2:'Lead-changing twos',finish3:'Lead-changing threes',emote:'Dead-ball emotes',park:'Park entrances',league:'League entrances'})){
 const intro=key==='park'||key==='league';
 animations[key]={name,choices:['Composed','Salute','Fist pump','Point skyward'].map((name,i)=>{
  const heat=intro?[0,1,3,2][i]:[0,1,0,2][i],energy=intro?0:[0,1,3,0][i];
  return {name,heat,energy,effect:i===0?'No gesture or bonus.':[(heat?'+'+heat+' takeover':''),(energy?'+'+energy+' stamina':'')].filter(Boolean).join(' and ')+(intro?' at tipoff.':key==='emote'?' once per stoppage.':' on this play.')}
 })}
}
const cleanMoves=raw=>Object.fromEntries(Object.entries(animations).map(([k,v])=>[k,id(raw?.[k],v.choices.length-1)]));
// Each mascot has a distinct off-foot plant and escape rhythm, with a
// separate, cosmetic finish pose. Positive curve cuts around the ball side.
//                       dribble stride / width / tempo / bounce / curve
//                                           slam wind / trail / turn / tuck
const form = {
  cheetah:  [1.02,1.05,.97,.98, .07,   .08,.15,-.12,.09],
  fox:      [ .96,.99,.95,.90,-.17,   -.16,.24,.21,.17],
  unicorn:  [1.09,1.04,1.05,1.12,.11, .18,.08,-.08,.04],
  bulldog:  [ .91,.94,1.02,.92,.12,  -.08,.09,.08,.07],
  rabbit:   [1.12,.97,.93,.93,-.10,   .17,.24,.14,.22],
  goat:     [1.05,1.04,.98,.99,.12,   .22,.26,.19,.21],
  tiger:    [ .98,1.09,1.05,.95,.18, -.14,.20,-.23,.15],
  jaguar:   [1.09,1.12,.95,.96,.21,   .15,.21,.22,.18],
  bison:    [1.04,1.15,1.09,.93,-.22,-.09,-.11,-.16,.12],
  hawk:     [ .94,.98,.96,1.06,-.06, -.12,.07,-.04,-.06],
  lion:     [1.13,1.04,1.01,1.04,.03, .21,.17,-.16,.19],
  flamingo: [1.06,1.08,1.07,1.13,.16, .13,.19,.12,-.15],
  eagle:    [ .98,.96,1.06,1.07,-.12,-.07,-.1,.09,-.04],
  panther:  [1.03,.92,1.01,.91,.06,   .04,-.03,.08,.06],
  lynx:     [1.08,1.02,.97,1.03,-.15, .13,.20,-.14,.12],
  stag:     [1.14,1.15,1.04,1.11,.22, .20,.25,.16,.16],
  bear:     [ .91,1.04,1.10,1.08,-.10,-.07,-.18,.11,-.08],
  elephant: [ .96,.90,1.09,.99,.04,  -.15,-.15,.04,-.11],
  wolf:     [1.05,1.01,1.02,1.06,.15, .18,.14,.17,.05],
  boar:     [1.07,.95,.99,.89,-.08,  -.21,-.18,.20,.20],
  gorilla:  [1.08,.89,1.12,1.01,.09, -.22,-.24,-.06,.09],
  panda:    [ .94,.92,1.14,1.10,.15, -.19,-.21,.14,-.16],
  crane:    [1.01,.94,1.10,1.15,.18,  .07,.04,.23,-.15],
  leopard:  [1.02,1.13,.98,.98,-.21,  .12,.16,-.22,.18],
  giraffe:  [1.10,1.07,1.12,1.17,.13, .19,.23,.07,-.18]
};
const neutral=Object.freeze({wind:0,trail:0,turn:0,tuck:0});
const poses=new Map(),dribbles=new Map();
for(const [animal,[stride,width,tempo,bounce,curve,wind,trail,turn,tuck]] of Object.entries(form)){
 poses.set(animal,Object.freeze({wind,trail,turn,tuck}));
 const pool={};
 for(const cat of ['escape','stand']){
  const cut=cat==='escape'?1:.64,scale=k=>1+(k-1)*cut;
  pool[cat]=animations[cat].choices.map(m=>Object.freeze({...m, forward:m.forward*scale(stride),side:m.side*scale(width),seconds:m.seconds*tempo,low:m.low*bounce,curve:m.curve+curve*cut,
    cost:m.cost*(1+.52*(scale(stride*width)-1)+.4*(1-tempo))}))
 }
 dribbles.set(animal,pool)
}
const finishPose=build=>poses.get(build?.animal)||neutral;
function move(build,key){
 const m=dribbles.get(build?.animal)?.[key]||animations[key].choices;
 return m[id(build?.moves?.[key],m.length-1)]
}
// Court inputs and player cards share this playbook. The first entries in
// each row are the player's preferred moves. A basic switch, jab, jump stop,
// layup and turnaround stay available at every position.
const titles={
 handles:{switch:'Switch hands',jab:'Jab',hesi:'Hesitation',cross:'Crossover',stepback:'Stepback',snatch:'Snatchback',tween:'Between the legs',behind:'Behind the back',spin:'Spin drive',sham:'Shamgod',dropstep:'Power pivot',doubleCross:'Double crossover',doubleTween:'Double tween',doubleWrap:'Double wrap',misdirection:'Misdirection'},
 gathers:{hop:'Hop step',hesi:'Shot hesitation',behind:'Wrap gather',spin:'Spin gather',euro:'Euro step'},
 finish:{layup:'Layup',floater:'Floater',reverse:'Reverse layup',jelly:'Jelly',clutch:'Double clutch'},
 post:{shot:'Turnaround',hook:'Post hook',fade:'Post fade',hop:'Post hop',spin:'Post spin',dropstep:'Drop step'},
 dunks:{two:'Two hands',tomahawk:'Tomahawk',windmill:'Windmill',reverse:'Reverse dunk',lob:'Lob finish'}
};
const moveTitle=(category,key)=>titles[category]?.[key]||key;
const book=new Map();
function register(animal,name,handles,gathers,finish,post,dunks){
 const list=(s,core='')=>Object.freeze([...new Set((s+' '+core).split(' ').filter(Boolean))]);
 book.set(animal,Object.freeze({animal,name,handles:list(handles,'jab switch'),gathers:list(gathers,'hop'),
   finish:list(finish,'layup'),post:list(post,'hop shot'),dunks:list(dunks)}))
}
//                      Handles · gathers · touch finishes · post game · dunks
register('cheetah','Quick retreat',
 'stepback hesi behind cross snatch tween doubleCross doubleWrap misdirection','hesi behind','floater reverse jelly','', '');
register('fox','Split and scoop',
 'sham cross tween behind spin hesi snatch stepback doubleCross doubleTween doubleWrap misdirection','behind spin euro hesi','jelly reverse clutch floater','spin','');
register('unicorn','Look-off drive',
 'hesi cross spin behind doubleCross','spin hesi','floater clutch reverse','hook spin dropstep','two tomahawk lob');
register('bulldog','Stop at the elbow',
 'snatch hesi cross behind tween stepback doubleCross misdirection','hesi behind','floater jelly','fade','');
register('rabbit','Burst through',
 'cross jab tween spin behind hesi doubleTween doubleCross misdirection','hop spin euro behind','clutch jelly reverse floater','spin','tomahawk reverse windmill two lob');

register('goat','Hang and switch',
 'jab tween spin cross behind hesi stepback doubleCross','spin hop hesi','clutch jelly reverse','fade spin dropstep','windmill reverse tomahawk two lob');
register('tiger','Baseline footwork',
 'spin stepback tween hesi cross behind snatch doubleTween','spin hesi behind','reverse clutch floater','fade spin dropstep','reverse tomahawk windmill two lob');
register('jaguar','Baseline slither',
 'cross behind tween hesi spin doubleCross','euro behind spin','reverse jelly clutch floater','spin fade','tomahawk reverse two lob');
register('bison','Rock-back three',
 'stepback snatch tween cross hesi behind doubleTween doubleCross misdirection','euro hesi behind','floater reverse clutch','fade dropstep','tomahawk two lob');
register('hawk','Square and shoot',
 'hesi jab cross','hop hesi','layup floater','fade','two lob');

register('lion','Shoulder drive',
 'cross jab spin hesi behind doubleCross','spin euro hop','clutch reverse floater','dropstep spin fade hook','tomahawk two reverse lob');
register('flamingo','High hesitation',
 'hesi tween cross behind stepback doubleTween','hesi hop','floater reverse','fade spin','tomahawk two lob');
register('eagle','Read the help',
 'jab hesi cross stepback','hesi hop','floater reverse','fade hook spin','two lob');
register('panther','Protected pull-up',
 'snatch tween cross jab behind stepback','hop hesi','layup reverse','fade dropstep spin','tomahawk two lob');
register('lynx','Outlet cut',
 'behind cross tween spin hesi','spin euro behind','jelly reverse clutch','spin dropstep','windmill tomahawk reverse two lob');

register('stag','Long stride',
 'jab cross spin behind','euro spin','reverse clutch','dropstep spin hook','tomahawk two windmill reverse lob');
register('bear','One-foot retreat',
 'stepback jab hesi','hop hesi','floater','fade spin hook','two lob');
register('elephant','Bank-side pivot',
 'dropstep jab','hop','layup','dropstep hook fade spin','two lob');
register('wolf','Face-up jab',
 'jab hesi cross spin','hop hesi','layup reverse','fade spin hook dropstep','two tomahawk lob');
register('boar','Low power hop',
 'dropstep spin jab cross','hop spin','reverse clutch','dropstep spin hook','two tomahawk lob');

register('gorilla','Deep seal',
 'dropstep jab','hop','layup','dropstep hook spin','two lob');
register('panda','High-post pause',
 'hesi jab dropstep cross','hesi hop','floater reverse','hook fade dropstep spin','two lob');
register('crane','Hook pivot',
 'spin jab dropstep','spin hop','layup floater','hook spin dropstep','two lob');
register('leopard','Counter pivot',
 'spin dropstep cross hesi','spin hesi','reverse clutch','spin dropstep fade hook','reverse two tomahawk lob');
register('giraffe','High sweep',
 'hesi jab cross tween stepback','hop euro','floater reverse','hook fade spin','lob two tomahawk');

function kit(player){
 const key=typeof player==='string'?player:player?.build?.animal??player?.r?.animal??player?.animal;
 return book.get(key)||book.get('cheetah')
}
// Keep the opening hand through a multi-key command. A rejected command
// still plants the feet, but cannot inherit a trick's two bounces, safe
// time, or distance. These alternatives use the normal ball paths.
function handle(p,result,context={}){
 const {animal,handles}=kit(p);
 const {f=0,l=0,h=p.hand||1,push=false,combo=false}=context;
 let [act,label,dx,dz,time,cost,end,safe,twice=false,curve=0]=result;
 const key=twice?({cross:'doubleCross',tween:'doubleTween',behind:'doubleWrap'}[act]||act)
          :label==='Misdirection'?'misdirection':act;
 const side=Math.sign(dz)||Math.sign(l)||end||h;
 if(!handles.includes(key)){
   const hand=p.hand||h;
   let r;
   if(act==='snatch'||act==='stepback'){
     // Take one short retreat without borrowing a shooter's separation.
     r=['jab','Retreat step',-1.32,.63*l,.29,3,hand,.09]
   }else if(handles.includes('dropstep')&&(combo||act==='spin'||!handles.includes('cross'))){
     const power=animal==='gorilla',bank=animal==='elephant';
     r=['dropstep',power?'Power pivot':bank?'Bank-side pivot':'Inside pivot',
       (power?1.41:bank?.78:1.06)+.41*f,side*(power?.91:bank?1.22:1.04),
       power?.36:bank?.31:.29,4,hand,.18,false,-.34*side]
   }else if(handles.includes('cross')&&end!==hand){
     r=['cross','Short cross',.34+.83*f,-1.66*hand,.25,3.7,-hand,.12]
   }else if(handles.includes('hesi')){
     r=['hesi','Check dribble',.62*f-.19,.83*hand,.235,2.8,hand,.085]
   }else{
     r=['jab','Protect the ball',.46*f,side*.81,.255,2.4,hand,.115]
   }
   r.substitute=true;
   return r
 }
 if(act==='switch')return result;
 // Personal plants modify the lane, pace and ball protection of one
 // particular read, on top of the player's normal stride and bounce.
 switch(animal){
 case 'cheetah':
   if(act==='stepback'){time*=.88;dx*=.96;dz+=.43*(Math.sign(l)||h);curve+=.28*h}
   break;
 case 'fox':
   if(act==='sham'){curve+=.52*h;time*=.92;dx+=.32;safe+=.022}
   else if(key==='doubleTween'){dz*=.88;time*=.91}
   break;
 case 'unicorn':
   if(act==='hesi'){dx+=.54;curve-=.41*h;time*=1.11}
   break;
 case 'bulldog':
   if(act==='snatch'){dx*=.77;dz*=.66;time*=.87;safe+=.025}
   break;
 case 'rabbit':
   if(act==='cross'&&!push){dx+=.31;time*=.94;dz*=.84}
   break;
 case 'goat':
   if(act==='tween'){dx+=.63;curve+=.56*h;time*=1.07}
   break;
 case 'tiger':
   if(act==='spin'){curve+=.46*h;dz*=1.12;time*=1.07}
   break;
 case 'jaguar':
   if(act==='behind'){dx+=.45;dz*=.93;safe+=.027}
   break;
 case 'bison':
   if(act==='stepback'||act==='snatch'){dx*=1.09;time*=1.08;curve-=.51*h;cost+=.48}
   break;
 case 'hawk':
   if(act==='hesi'){time*=.85;dz*=.58;dx*=.45}
   break;
 case 'lion':
   if(act==='cross'&&f>.35){dx+=.51;dz*=.77;safe+=.029;cost+=.42}
   break;
 case 'flamingo':
   if(act==='hesi'){time*=1.13;dx-=.34;dz*=1.19}
   break;
 case 'eagle':
   if(act==='jab'){dx*=.71;time*=1.09;curve-=.43*h}
   break;
 case 'panther':
   if(act==='tween'){dz*=.82;safe+=.037;time*=1.04}
   break;
 case 'lynx':
   if(act==='behind'){dx+=.64;curve+=.39*h;time*=.98}
   break;
 case 'bear':
   if(act==='stepback'){time*=1.12;dz+=.65*(Math.sign(l)||h);curve+=.45*h}
   break;
 case 'wolf':
   if(act==='jab'){dx*=.85;dz*=1.15;time*=.93}
   break;
 case 'panda':
   if(act==='hesi'){time*=1.21;dz*=.72;safe+=.024}
   break;
 case 'crane':
   if(act==='spin'){dx*=.76;dz*=.87;time*=1.13;curve-=.38*h}
   break;
 case 'giraffe':
   if(act==='tween'){time*=1.13;dz*=1.18;curve+=.34*h}
   break;
 }
 return [act,label,dx,dz,time,cost,end,safe,twice,curve]
}
function gather(p,result,isPost=false){
 const {animal,post,gathers}=kit(p);
 let [act,label,dx,dz,time,hand,safe=.13,twice=false,curve=0]=result;
 const side=Math.sign(dz)||hand||p.hand||1;
 if(!(isPost?post:gathers).includes(act)){
   const retreat=dx<0;
   if(!isPost&&act==='hesi')return ['hop','Jump stop',.18,.22*side,.23,p.hand,.095];
   // The stop stays on the requested side. A denied fake or Euro step
   // cannot silently retain the old move's spin or side-to-side excursion.
   return ['hop',isPost?'Post hop':retreat?'Retreat hop':'Jump stop',
     retreat?-1.23:Math.min(dx,isPost?.87:1.46),side*Math.min(Math.abs(dz),isPost?1.06:1.34),
     isPost?.28:.255,hand,.13,false,0]
 }
 if(isPost&&act==='dropstep'){
   if(animal==='gorilla'){dx*=1.14;dz*=.78;time*=1.11;safe+=.036}
   if(animal==='elephant'){dx*=.91;dz*=1.17;curve-=.42*side}
   if(animal==='boar'){time*=.88;dx*=1.05;safe+=.01}
 }else if(isPost&&act==='spin'&&animal==='leopard'){
   // The game's pivot logic adds the second, baseline-facing plant.
   dz*=1.09;time*=.97
 }else if(act==='euro'){
   if(animal==='stag'){dx+=.86;dz+=.4*side;time+=.041;curve-=.46*side}
   if(animal==='jaguar'){dx*=.94;time*=.93;curve-=.57*side}
   if(animal==='bison'){dx*=.89;time*=1.08;dz*=1.16}
 }else if(act==='hop'){
   if(animal==='boar'){time*=.89;dx*=1.12;dz*=.83}
   if(animal==='hawk'){time*=.91;dz*=.79}
 }
 return [act,label,dx,dz,time,hand,safe,twice,curve]
}
function touch(p,kind){
 const {finish}=kit(p);
 if(finish.includes(kind))return kind;
 if(kind==='jelly'||kind==='clutch')return finish.includes('clutch')?'clutch':null;
 return 'layup'
}
function post(p,kind){
 return kit(p).post.includes(kind)?kind:'shot'
}
function dunk(p,style){
 const {dunks}=kit(p);
 if(dunks.includes(style))return style;
 return dunks.find(id=>id!=='lob')||null
}
const api={bases,releases,cues,speeds,cleanJumper,shot,animations,cleanMoves,move,finishPose,kit,moveTitle,handle,gather,finish:touch,post,dunk};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RunMotion=api
})(typeof globalThis!=='undefined'?globalThis:window);
