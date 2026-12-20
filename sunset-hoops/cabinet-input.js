/* Keep digital edges ordered, even when several touches arrive between frames.
   Movement samples can be coalesced. Trigger / release edges cannot. */
(() => {
'use strict';
const shared='left right up down a b c d e f g h'.split(' ');
const fields=shared.concat('i j k l m n p1 p2 p3 p4 o yell'.split(' ')), actions=fields.slice(4);
const runGuide=[
 ['Move and sprint','Use WASD, the arrows or the left stick. Up attacks your basket. Hold Shift or RT / R2 to sprint. L or LT + View changes camera height.'],
 ['Shot timing','Hold E, Xbox X or PlayStation Square. Release in green or miss. Green covers up to 5% of the meter on threes and free throws, 8% on twos including hooks and floaters. Tap to pump fake. Move sideways to pull up or sprint backward to fade. Outside standing dunk range, Space also shoots unless sprinting.'],
 ['Gather and drive','Tap Shoot twice for a spin gather. Add sprint for a Euro. Drive straight inside 10.5 feet for a floater instead. Sprint and tap once to hop. Aim backward for a step back, sideways for a side step, or across the ball for a wrap gather.'],
 ['Jump and finish','Hold Space or Y / Triangle near the rim. Release in green (20% max for layups and dunks). Wide-open dunks get 20% with an 85+ dunk rating. Cheetah, Fox and Bulldog use a layup within 6.6 ft and a floater out to 10.5 ft. During a layup, Jump spins the finish. Use Q or B / Circle for a jelly and F or LB + B / L1 + Circle for a double clutch.'],
 ['Triple threat','Catch while stationary. Tap C or Z to jab right or left, X to turn around. Add Shift to drive out. Use the same directions on the D-pad with the right trigger for sprint.'],
 ['Dribble pad','Tap Z left, X down, C right and V up. Use the D-pad or flick the right stick in those directions. Return to center between repeated flicks. Switch hands with H or a right-stick click.'],
 ['Read your hand','These strings start in the right hand. Swap Z and C on the left. C hesitates and Z crosses over. X steps back, XX snatches back. CC doubles the cross and ZZ goes between the legs.'],
 ['Wrap and spin','Sweep C → X behind your back and continue to Z for a spin. X → Z double wraps. V half spins. VV throws the ball wide. VC doubles the between-the-legs move and VZ wraps into it.'],
 ['Drive counters','Add sprint to your handles. With the ball on your right, try C moving forward to drive or backward to glide. Move right and tap Z for a misdirection. Add lateral movement to X for a diagonal retreat.'],
 ['Pass or call','Press R or A / Cross. Aim with your movement. Off ball, ask a teammate for it. For a specific receiver press 1–4 or hold RB / R1 and choose the matching face button.'],
 ['Target passes','Tap the receiver for an overhead pass or double-tap for a bounce. Add sprint to change those to chest and flashy passes. Move sideways to swing the pass. Hold Q or click and hold the left stick as you pick a receiver to fake.'],
 ['Lobs and screens','Hold T and pick a receiver, or hold both bumpers and press a face button. T + E or T + R lobs in your movement direction. Use F or LB / L1 + right-stick click for a self lob. Run to the rim and time Space or Y / Triangle with the return. Hold T or B / Circle off ball to screen.'],
 ['Post moves','Hold G or LT / L2. Double tap Post for a gather. Aim and tap Shoot to hop, double-tap to drop step, hold for a hook or add sprint for a fade. Aim across the ball to spin. Release Post while moving sideways to spin out.'],
 ['Defense','Hold G, V or the left trigger to guard and box out. R or A / Cross reaches for the ball. Jump to block or rebound. Guard as you jump near the ball to try a snatch block. Sprint instead for a chase-down.'],
 ['Extra controls','P drops the ball. During a stoppage use Y, tap Emote or click the right stick to celebrate. On a controller hold the left trigger and left bumper, then click the right stick. Press B on the keyboard or View on a gamepad to activate a full boost. Escape or Start opens the game menu.'],
 ['Controller legend','Xbox A, B, X and Y correspond to PlayStation Cross, Circle, Square and Triangle. RB and LB are R1 and L1. RT and LT are R2 and L2. View is Share or Create. Right-stick click is R3.'],
 ['Open Gym','In solo practice R or A / Cross toggles the defender. Finish with Shift + R, View + A, or the Finish button. In group practice the host can tap Finish.'],
 ['Touch controls','Drag Move out past the rim to sprint. Trace dribble sequences on the right pad. Hold Shoot and lift in green. Hold Lob and tap a receiver. Double tap the Move center for camera height. Hold the ball icon still for half a second and lift to drop it.']
];
// Rows are physical keys, action and condition. Keep the two hands separate
// so a search for CC or VC shows every meaning of the same input.
const runTable=[
 ['Movement and shooting',[
  ['W A S D','Move','Up attacks your basket. Arrow keys also work.'],
  ['Y','Celebration','During a stoppage. Set your gesture in Animation packages.'],
  ['Shift','Sprint','Hold while moving. Sprint also modifies shots, handles and passes.'],
  ['Hold E','Shoot','Release in green or miss. Green caps at 5% for threes and free throws, 8% for twos including hooks and floaters.'],
  ['Tap E','Pump fake','Stand still. A brief hold and release works too.'],
  ['Shift + D + hold E','Moving shot right','Run right outside the finishing area.'],
  ['Shift + A + hold E','Moving shot left','Run left outside the finishing area.'],
  ['Shift + S + hold E','Fadeaway','Move away from the rim while sprinting.'],
  ['D + hold E','Off the dribble right','Pull up while moving right without sprint.'],
  ['A + hold E','Off the dribble left','Pull up while moving left without sprint.'],
  ['Shift + tap E','Shot hesitation','Tap while stationary. On a drive this becomes a hop.'],
  ['Move + tap E','Hesi pull','Move in any direction without sprint.']
 ]],
 ['Passing and screens',[
  ['1–4','Overhead pass','Tap the number above your teammate. The number pad works too.'],
  ['Shift + 1–4','Chest pass','Hold sprint through one press.'],
  ['Shift + double tap 1–4','Flashy pass','Tap the same number twice while sprinting.'],
  ['Double tap 1–4','Bounce pass','Tap the same number twice without sprint.'],
  ['D + 1–4','Swing pass right','Move right and tap once.'],
  ['A + 1–4','Swing pass left','Move left and tap once.'],
  ['D + double tap 1–4','Bounce swing right','Move right and tap the same number twice.'],
  ['A + double tap 1–4','Bounce swing left','Move left and tap the same number twice.'],
  ['Hold Q + 1–4','Fake pass','Pick the teammate to sell the fake.'],
  ['T + 1–4','Alley-oop','Hold T and pick a teammate near the rim.'],
  ['F','Self lob','Throw off the glass. Run in and time Space with the return.'],
  ['Hold T','Screen','Off ball, plant in the path of a defender.'],
  ['R','Directional pass or call','Aim at a receiver. Off ball, call for a pass. In solo Open Gym this toggles the defender.'],
  ['T + E or T + R','Directional lob','Face a teammate who can finish at the rim.']
 ]],
 ['Finishing at the rim',[
  ['Drive + hold E','Layup','Run toward the rim. Release in green, up to 20% of the meter even when open.'],
  ['Shift + double tap E','Floater','Drive straight inside 10.5 feet. Hold the second press and release in green (8% max).'],
  ['Q','Jelly layup or dunk','After timing the finish, switch hands in the air.'],
  ['F','Double clutch layup or dunk','After timing the finish, tuck and extend. Before takeoff F throws a self lob.'],
  ['Shift + hold Space','Driving finish','Sprint into dunk range. Release in green (20% max). Wide-open dunks get 20% at an 85+ dunk rating. Cheetah, Fox and Bulldog use a floater or layup.'],
  ['Hold Space','Standing finish','Start close for a dunk. Cheetah, Fox and Bulldog use a layup within 6.6 ft and a floater out to 10.5 ft. Release in green.'],
  ['Space','Spin layup','Press during a layup. Away from the rim, Space can also start a stationary shot.']
 ]],
 ['Gathers and footwork',[
  ['Shift + double tap E','Euro step','Take an angled or lateral drive, or start farther than 10.5 feet out. Follow the gather with a finish.'],
  ['Shift + tap E','Hop step','Drive forward. Standing still gives the shot hesitation.'],
  ['Double tap E','Spin gather','Drive without sprinting.'],
  ['Shift + D + tap E','Side step right','Move toward the ball in your right hand.'],
  ['Shift + A + tap E','Side step left','Move toward the ball in your left hand.'],
  ['Shift + S + tap E','Hop step back','Move backward.'],
  ['Shift + A + tap E','Behind-the-back gather right to left','Ball in your right hand. Move left across your body.'],
  ['Shift + D + tap E','Behind-the-back gather left to right','Ball in your left hand. Move right across your body.']
 ]],
 ['Triple threat',[
  ['C','Jab right','Catch while stationary. Chain into a move before the dribble.'],
  ['Z','Jab left','Catch while stationary.'],
  ['X','Turnaround jab','Before the first dribble. During a dribble X steps back.'],
  ['Shift + C','Jab exit right','Drive right out of a stationary catch.'],
  ['Shift + Z','Jab exit left','Drive left out of a stationary catch.'],
  ['Shift + X','Turnaround jab exit','Pivot and drive out of triple threat.']
 ]],
 ['Standing dribbles',[
  ['C','Hesitation right','Start in the right hand.'],
  ['Z','Hesitation left','Start in the left hand.'],
  ['Z','Crossover right to left','Start in the right hand.'],
  ['C','Crossover left to right','Start in the left hand.'],
  ['CC','Double crossover right','Start in the right hand.'],
  ['ZZ','Double crossover left','Start in the left hand.'],
  ['X','Stepback','Either hand, after starting your dribble.'],
  ['XX','Snatchback','Tap twice within the combo window.'],
  ['CX','Behind the back right to left','Start in the right hand.'],
  ['ZX','Behind the back left to right','Start in the left hand.'],
  ['XZ','Double behind the back right','Start in the right hand.'],
  ['XC','Double behind the back left','Start in the left hand.'],
  ['ZZ','Between the legs right to left','Start in the right hand.'],
  ['CC','Between the legs left to right','Start in the left hand.'],
  ['VC','Double tween right','Start in the right hand.'],
  ['VZ','Double tween left','Start in the left hand.'],
  ['VZ','Behind the back between the legs right','Start in the right hand.'],
  ['VC','Behind the back between the legs left','Start in the left hand.'],
  ['V','Half spin','Either hand.'],
  ['CXZ','Spin right to left','Start in the right hand. Continue the CX wrap to the left.'],
  ['ZXC','Spin left to right','Start in the left hand. Continue the ZX wrap to the right.'],
  ['VV','Shammgod','Either hand.']
 ]],
 ['Sprint dribbles',[
  ['Shift + A + Z','Crossover right to left','Right hand, move left.'],
  ['Shift + D + C','Crossover left to right','Left hand, move right.'],
  ['Shift + W + Z','Push crossover right to left','Right hand, drive forward.'],
  ['Shift + W + C','Push crossover left to right','Left hand, drive forward.'],
  ['Shift + Z','Escape crossover right to left','Right hand, no movement key.'],
  ['Shift + C','Escape crossover left to right','Left hand, no movement key.'],
  ['Shift + CC','Double crossover right','Start in the right hand.'],
  ['Shift + ZZ','Double crossover left','Start in the left hand.'],
  ['Shift + D + X','Diagonal stepback right','Move right.'],
  ['Shift + A + X','Diagonal stepback left','Move left.'],
  ['Shift + W + ZZ','Forward tween right to left','Right hand, drive forward.'],
  ['Shift + W + CC','Forward tween left to right','Left hand, drive forward.'],
  ['Shift + ZZ','Regular tween right to left','Start in the right hand.'],
  ['Shift + CC','Regular tween left to right','Start in the left hand.'],
  ['Shift + VC','Double tween right','Start in the right hand.'],
  ['Shift + VZ','Double tween left','Start in the left hand.'],
  ['Shift + CX','Behind the back right to left','Start in the right hand.'],
  ['Shift + ZX','Behind the back left to right','Start in the left hand.'],
  ['Shift + XZ','Double behind the back right','Start in the right hand.'],
  ['Shift + XC','Double behind the back left','Start in the left hand.'],
  ['Shift + W + CX','Forward behind the back right to left','Right hand, drive forward.'],
  ['Shift + W + ZX','Forward behind the back left to right','Left hand, drive forward.'],
  ['Shift + S + CX','Backward behind the back right to left','Right hand, retreat.'],
  ['Shift + S + ZX','Backward behind the back left to right','Left hand, retreat.'],
  ['Shift + D + Z','Misdirection right','Right hand, move right and cross left.'],
  ['Shift + A + C','Misdirection left','Left hand, move left and cross right.'],
  ['Shift + C','Lateral glide right','Ball in the right hand.'],
  ['Shift + Z','Lateral glide left','Ball in the left hand.'],
  ['Shift + S + C','Backward lateral glide right','Right hand, retreat.'],
  ['Shift + S + Z','Backward lateral glide left','Left hand, retreat.'],
  ['Shift + W + C','Drive right','Right hand, drive forward.'],
  ['Shift + W + Z','Drive left','Left hand, drive forward.']
 ]],
 ['Post game',[
  ['Hold G','Post up','With possession. Release G to exit.'],
  ['Double tap G','Post gather','Tap twice quickly.'],
  ['Release G + A or D','Post spin','Hold a side direction while leaving the post.'],
  ['G + direction + tap E','Post hop or spin gather','Aim across your dribbling hand to spin.'],
  ['G + direction + double tap E','Drop step','Aim forward, backward or to your ball side.'],
  ['G + A or D + hold E','Post hook','Stay close to the rim. Aim across your hand to spin.'],
  ['G + Shift + A, D or S + hold E','Post fade','Aim sideways or backward. Across your hand adds a spin.'],
  ['G + A or D + double tap E','Post fake to hook','Aim across the hand holding the ball and hold the second press.'],
  ['G + Shift + A or D + tap then hold E','Post fake to fade','Aim across the ball and keep sprint held.']
 ]],
 ['Defense and extra controls',[
  ['Hold G or V','Guard or box out','Keep your body between your opponent and the rim.'],
  ['R','Steal','Reach on the ball side.'],
  ['Space','Block or rebound','Jump to contest a shot or retrieve a loose ball.'],
  ['G or V + Space','Snatch block','Hold guard and jump close to the rising ball. On a clean catch you keep possession.'],
  ['Shift + Space','Chase-down block','Sprint at the shooter before jumping.'],
  ['H','Switch hands','Move the ball away from a defender.'],
  ['P','Drop ball','Release a held ball onto the court.'],
  ['B','Boost','Activate at full charge.'],
  ['L','Change camera','Cycle the normal, high and close views.']
 ]],
 ['Practice and session',[
  ['R or Shift + R','Solo Open Gym','Toggle a defender with R. Shift + R finishes solo practice.'],
  ['Tap Finish','End practice','The host can finish a group practice.'],
  ['Tap CPU','Practice defender','Toggle a defender in solo Open Gym.'],
  ['Hold E','Free throw','In League, release in green at the line (5% max).'],
  ['Hold Space','Alternate jump shot','With possession beyond standing dunk range, do not sprint. E also works.'],
  ['Escape','Menu','Pause solo play or open the controls in multiplayer.']
 ]]
];
function cycleView(){Cabinet.runCamera=((Cabinet.runCamera||0)+1)%3}
function finishing(p,ball){
 if(p&&ball?.kind==='shot'&&ball.last===p.id&&ball.t<.15&&['layup','reverse','floater'].includes(ball.type))return true;
 return !!p&&(p.act==='dunk'||p.act==='alley'||p.charging&&['layup','reverse','floater','jelly','clutch'].includes(p.act));
}
// Radial rescaling preserves slow walks and caps diagonal speed. Quantizing after
// that rescaling stops the tiny fluctuations a resting controller can report.
function vector(x,y,inner=.16,outer=.97){
 const length=Math.hypot(x,y);
 if(!Number.isFinite(length)||length<=inner)return {mx:0,my:0};
 const scale=Math.min(1,(length-inner)/(outer-inner))/length;
 const mx=Math.round(x*scale*1000)/1000||0,my=Math.round(y*scale*1000)/1000||0;
 return {mx,my};
}
// A sweep can cross quadrants continuously. Separate engage / release thresholds
// and angular hysteresis avoid accidental double taps along a diagonal.
function handle(x,y,last){
 const radius=Math.hypot(x,y);
 if(radius<(last ? .30 : .54))return '';
 const dot=last==='e'?y:last==='f'?x:last==='g'?-x:last==='h'?-y:0;
 if(dot>radius*.59)return last;
 return Math.abs(x)>Math.abs(y)?(x>0?'f':'g'):(y>0?'e':'h');
}
function hoopsPad(p,state={}){
 const b=i=>!!p.buttons[i]?.pressed||(p.buttons[i]?.value||0)>.5;
 // Digital direction flags would force partial analog travel to full speed.
 const result=vector(p.axes[0],p.axes[1]);
 const rb=b(5),lb=b(4);
 const keys=state.keys||(state.keys={});
 for(const k of actions)result[k]=false;
 result.d=b(7);result.i=b(6);
 state.cycle=b(8)&&!state.view&&b(6);
 if(b(8)&&!state.view)state.view=b(6)?'camera':'boost';
 if(!b(8))state.view='';
 result.n=state.view==='boost';
 // Latch what the player *pressed*. Releasing RB before a receiver button
 // must never turn that pass into a shot or a jump.
 for(const n of [0,1,2,3,11]){
  if(!b(n)){delete keys[n];continue}
  if(!keys[n]){
   if(n===11)keys[n]=lb?(b(6)?'o':'l'):'m';
   else if(rb||b(10))keys[n]='p'+(n+1);
   else if(state.finishing&&n===1)keys[n]=lb?'l':'k';
   else if(state.finishing&&n===2)keys[n]='l';
   else keys[n]=[lb?'k':'c','j','a','b'][n];
  }
  result[keys[n]]=true;
  if(keys[n][0]==='p'){
   result.j||=lb;
   result.k||=b(10);
  }
 }
 // A diagonal flick from neutral is two ordered beats. A D-pad roll or a
 // continuous stick sweep already supplies those beats on consecutive polls.
 const x=(b(15)?1:0)-(b(14)?1:0),y=(b(13)?1:0)-(b(12)?1:0);
 const rx=x||y?x:p.axes[2]||0,ry=x||y?y:p.axes[3]||0;
 const side=rx>0?'f':'g',hand=state.hand<0?'g':'f';
 const diagonal=Math.min(Math.abs(rx),Math.abs(ry))>.74*Math.max(Math.abs(rx),Math.abs(ry));
 const dir=handle(rx,ry,state.dir);
 state.lead='';
 if(!state.dir&&dir&&diagonal){
  if(ry>0&&result.d&&Math.abs(result.mx)>.32)state.dir='e';
  else if(ry>0&&side===hand){state.lead=side;state.dir='e'}
  else {state.lead=ry<0?'h':'e';state.dir=side}
 }else state.dir=dir;
 if(state.dir)result[state.dir]=true;
 return result;
}
function layout(id){
 const basket=id==='hoops';
 return {
  keyboard:basket?['E','Space','R','Shift','X','C','Z','V','G','T','Q','F','H','B','1','2','3','4','P']:['Space','K','L','Shift','X','C','Z','V'],
  get labels(){
   if(!basket)return ['A','B','X','Y','LB','RB','LT','RT'];
   return Cabinet.runPadFace==='✕○□△'
    ?['Square','Triangle','Cross','R2','↓','→','←','↑','L2','Circle','L1+Cross','L1+R3','R3','Create','R1+Cross','R1+Circle','R1+Square','R1+Triangle','L2+L1+R3']
    :['X','Y','A','RT','↓','→','←','↑','LT','B','LB+A','LB+RS','RS','View','RB+A','RB+B','RB+X','RB+Y','LT+LB+RS'];
  },
  key:{ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',
   Space:basket?'b':'a',KeyJ:'a',KeyK:'b',ShiftLeft:'d',ShiftRight:'d',KeyX:'e',KeyC:'f',KeyZ:'g',KeyV:'h',
   ...(basket?{KeyE:'a',KeyR:'c',KeyG:'i',KeyT:'j',KeyQ:'k',KeyF:'l',KeyH:'m',KeyB:'n',KeyP:'o',KeyY:'yell',
     Digit1:'p1',Digit2:'p2',Digit3:'p3',Digit4:'p4',Numpad1:'p1',Numpad2:'p2',Numpad3:'p3',Numpad4:'p4'}:{KeyL:'c'})},
  pad(p,state){
   if(basket)return hoopsPad(p,state);
   const b=i=>!!p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;
   const result={left:x<-.35||b(14),right:x>.35||b(15),up:y<-.35||b(12),down:y>.35||b(13)};
   for(let i=0;i<8;i++)result[actions[i]]=b(i);
   return result;
  }
 };
}

// Dedicated touch controls. The two sticks capture independent pointers, so a
// drive, a stick combo and a timed release can overlap without a stuck button.
function courtControls(pad,button,sources,allowed,emit,actor,game){
 function add(parent,cls,tag='div',caption=''){
  const el=document.createElement(tag);
  el.className=cls;el.textContent=caption;parent.append(el);
  return el;
 }
 pad.className='run-pad';
 pad.setAttribute('aria-label','Court controls');
 pad.oncontextmenu=e=>e.preventDefault();
 const left=add(pad,'run-wing run-left'),right=add(pad,'run-wing run-right');
 const alt=add(left,'run-keys'),passes=add(left,'run-passes');
 const tip=add(passes,'run-hand');tip.hidden=true;
 const hand=add(tip,'','span'),wrap=add(tip,'','strong');
 const main=add(right,'run-keys');
 const refs={},names={};
 function key(parent,k,caption,help,slide=false){
  const b=button(k,caption,parent,slide);
  refs[k]=b;names[k]=caption;
  b.setAttribute('aria-label',help);b.title=help;
 }
 key(alt,'m','Hand','Switch ball hand');
 key(alt,'n','Boost','Activate boost when full');
 key(alt,'i','Post','Post up or guard');
 key(alt,'d','Sprint','Hold to sprint');
 for(let i=1;i<=4;i++)key(passes,'p'+i,String(i),'Pass to teammate '+i);
 key(main,'k','Fake','Fake pass or jelly');
 key(main,'l','Self lob','Self lob or double clutch');
 key(main,'j','Lob','Hold and select a teammate or set a screen');
 key(main,'c','Pass','Pass, call, steal or toggle the practice defender');
 key(main,'b','Finish','Jump, finish at the rim or block');
 key(main,'a','Shoot','Hold to begin a shot and release in the green');
 const move=add(left,'run-stick'),dribble=add(right,'run-cross');
 move.setAttribute('role','group');move.setAttribute('aria-label','Drag to move. Push past the rim to sprint.');
 const knob=add(move,'run-thumb','span','Move');
 dribble.setAttribute('role','group');dribble.setAttribute('aria-label','Tap or sweep in dribble directions');
 const ball=add(dribble,'run-ball','span');
 ball.style.backgroundImage='url("'+(globalThis.pierArt?.['stadium-items']||'/arcade/stadium-items.webp')+'")';
 key(dribble,'g','Z','Dribble left',true);
 key(dribble,'e','X','Step back',true);
 key(dribble,'f','C','Dribble right',true);
 key(dribble,'h','V','Spin or guard',true);
 const recenter=()=>{
  knob.style.transform='';move.classList.remove('running','dragging');
 };
 function gesture(el,isMove){
  let heldBy=null,dir='',running=false,center=false,began=0,previousTap=-Infinity;
  function update(e,start=false){
   if(e.pointerId!==heldBy||!allowed())return;
   const r=el.getBoundingClientRect();
   const x=2*(e.clientX-r.left)/r.width-1,y=2*(e.clientY-r.top)/r.height-1;
   center=(start||center)&&Math.hypot(x,y)<.27;
   if(isMove){
    const v=vector(x,y,.10,.80);
    running=Math.hypot(x,y)>(running ? .82 : .97);
    v.d=running;sources.set(heldBy,v);
    knob.style.transform='translate('+v.mx*63+'%,'+v.my*63+'%)';
    move.classList.toggle('running',running);
   }else{
    const k=start&&e.target?.dataset?.key;
    dir=k||handle(x,y,dir);
    sources.set(heldBy,dir?{[dir]:true}:{});
   }
   emit();
  }
  function release(e){
   if(e?.type==='pointerup'&&center&&allowed()){
    const now=performance.now(),ms=now-began;
    if(isMove&&ms<250){
     if(now-previousTap<=350){cycleView();previousTap=-Infinity}
     else previousTap=now;
    }
    if(!isMove&&ms>=500){sources.set(heldBy,{o:true});emit()}
   }else previousTap=-Infinity;
   const id=heldBy;heldBy=null;dir='';running=false;
   if(isMove)recenter();
   if(sources.delete(id))emit();
  }
  el.onpointerdown=e=>{
   if(!allowed()||heldBy!==null||e.button!==0)return;
   e.preventDefault();el.setPointerCapture(e.pointerId);heldBy=e.pointerId;
   began=performance.now();
   if(isMove)move.classList.add('dragging');
   update(e,true);
  };
  el.onpointermove=e=>update(e);
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===heldBy)release(e)};
  return release;
 }
 const resetMove=gesture(move,true),resetDribble=gesture(dribble,false);
 function label(k,value){
  if(value===names[k])return;
  refs[k].textContent=names[k]=value;
  refs[k].setAttribute('aria-label',value+'. '+refs[k].title);
 }
 let context='';
 function update(){
  const p=actor(),s=game();
  if(!p||!s?.ball)return;
  const mine=s.ball.who===p.id,offense=s.pos===p.team,solo=s.practice&&s.n===1;
  const evading=finishing(p,s.ball),finishButton=p.act==='dunk'||!!p.finishButton||!!p.form?.finishButton;
  const zone=mine&&globalThis.RunBuild?.touchFinish?.(p);
  const finish=zone==='layup'?'Layup':zone==='floater'?'Floater':globalThis.RunBuild?.touchOnly(p.build??p.r)?'Finish':'Dunk';
  const green=!!p.charging&&p.green<1&&p.meter>=p.green;
  const total=mine?Math.max(0,Math.min(4,(s.size||1)-1)):0;
  const next=[mine,offense,solo,evading,finishButton,finish,total,s.defender,p.charging,green,p.boost>0,p.heat>=100,s.ball.kind,p.hand,s.dead>0].join('/');
  if(next===context)return;
  context=next;
  const timing=green?'Release':'Hold';
  label('a',p.charging&&!finishButton?timing:'Shoot');
  refs.a.classList.toggle('green',green&&!finishButton);refs.b.classList.toggle('green',green&&finishButton);
  label('b',p.charging&&finishButton?timing:mine?finish:s.ball.kind==='shot'?'Board':offense?'Jump':'Block');
  label('c',solo?(s.defender?'Drop CPU':'Add CPU'):mine?'Pass':offense?'Call':'Steal');
  label('m',s.dead>0?'Emote':'Hand');
  label('i',s.ball.kind==='shot'?'Box out':offense?'Post':'Guard');label('j',mine?'Lob':'Screen');
  label('k',evading?'Jelly':'Fake');label('l',evading?'Clutch':'Self lob');
  refs.n.classList.toggle('ready',p.boost>0||p.heat>=100);
  tip.hidden=!!total;
  hand.textContent=mine?(p.hand<0?'Left hand':'Right hand'):offense?'Off ball':'Defense';
  wrap.textContent=mine?(p.hand<0?'Z → X  Wrap':'C → X  Wrap'):s.ball.kind==='shot'?'Jump to board':offense?'Hold screen':'Hold guard';
  passes.style.setProperty('--mates',Math.max(1,total));
  for(let n=1;n<=4;n++)refs['p'+n].hidden=n>total;
 }
 return {update,reset(){resetMove();resetDribble();context=''}};
}
function install(g,send,allowed,menu,sound,actor=()=>null,game=()=>null){
 const map=layout(g.id), canvas=document.getElementById('glass'), pad=document.getElementById('pad');
 const basket=g.id==='hoops',buttons=basket?fields:shared;
 let court=null,stickState={},spaceDown=-Infinity;
 const sources=new Map(),binding=new Map(),contact=new Map();
 let previous={},x=480,y=270,held=false,last=0,lastMotion=0,connected=false,gamepadCursor=false,prevTap=false,prevStart=false;
 function emit(now=performance.now(),force=false,tap=false,text=''){
  if(!allowed())return;
  const event={x,y,held,tap,text,press:{}};
  let changed=tap||!!text||held!==previous.held,active=held;
  for(const k of buttons){
   let down=false;
   for(const src of sources.values())if(src[k]){down=true;break}
   event[k]=down;active||=down;
   event.press[k]=down&&!previous[k];
   if(down!==previous[k])changed=true;
   if(binding.has(k))binding.get(k).classList.toggle('held',down);
  }
  if(basket){
   // Prefer explicit movement keys to a drifting stick. Otherwise use the
   // strongest active stick without adding the magnitudes of different devices.
   let mx=0,my=0;
   const dirs={};
   for(const source of sources.values()){
    if(source.mx!=null){
     if(Math.hypot(source.mx,source.my)>Math.hypot(mx,my)){mx=source.mx;my=source.my}
    }else if(source.up||source.down||source.left||source.right)Object.assign(dirs,source);
   }
   if(dirs.up||dirs.down||dirs.left||dirs.right){
    ({mx,my}=vector(+!!dirs.right- +!!dirs.left,+!!dirs.down- +!!dirs.up,0,1));
   }
   event.mx=mx;event.my=my;
   if(game()?.dead>0&&event.press.m)event.press.yell=true;
   // In practice Shift + R ends the session. A sprinting thumb or squeezed
   // trigger must never turn a defender toggle into an accidental exit.
   if(event.press.c&&game()?.practice&&game().n===1){
    event.d=!!(sources.has('KeyR')&&(sources.has('ShiftLeft')||sources.has('ShiftRight'))||
      sources.get('pad')?.c&&sources.get('pad').n);
    event.press.d=event.d&&!previous.d;
   }
   const moving=!!(mx||my);
   active||=moving;
   if(mx!==previous.mx||my!==previous.my)force=true;
   // Always deliver starts and releases, even inside the throttle interval.
   if(moving!==!!(previous.mx||previous.my))changed=true;
  }
  if(!changed&&!force&&(!active||now-last<680))return;
  if(!changed&&force&&now-last<28)return;
  last=now;previous=event;send(event);
  if(tap)sound('pop');else if(event.press.a||event.press.b)sound('tick');
 }
 function reset(){
  previous={};sources.clear();held=false;contact.clear();prevTap=false;
  if(basket){court?.reset();stickState={};Cabinet.runIcons=false}
  for(const b of binding.values())b.classList.remove('held');
  emit();
 }
 function keyboard(e){
  const on=e.type==='keydown';
  if((e.altKey||e.ctrlKey||e.metaKey)&&(on||!sources.has(e.code)))return;
  if(e.code==='Escape'){
    if(!document.querySelector('dialog[open]')&&on&&!e.repeat&&menu())e.preventDefault();
    return
  }
  if(!allowed()){if(!on)sources.delete(e.code);return}
  if(basket&&e.code==='KeyL'){
   if(on&&!e.repeat)cycleView();e.preventDefault();return;
  }
  if(g.letters&&/^Key[A-Z]$/.test(e.code)){
    if(on&&!e.repeat)emit(undefined,false,false,e.code.slice(-1));e.preventDefault();return;
  }
  let key=g.canvasKeys&&e.code==='Enter'?'a':g.canvasKeys&&e.code==='Backspace'?'b':map.key[e.code];if(!key)return;
  e.preventDefault();if(e.repeat)return;
  if(basket&&on&&e.code==='Space'){
   // Decide once, on the initial plant. Running into the lane while holding
   // Space must not turn a timed jumper into a separate dunk or a block.
   const p=actor(),s=game();
   spaceDown=performance.now();
   if(p&&s?.ball?.who===p.id&&!p.charging&&!finishing(p)&&!previous.a&&
      (s.ft?.id===p.id||(!previous.d&&!previous.l&&!globalThis.RunBuild?.touchFinish?.(p)&&globalThis.RunGame?.canSlam?.(p,false)===false)))key='a';
  }
  if(basket&&on&&e.code==='KeyF'&&sources.get('Space')?.a&&performance.now()-spaceDown<115){
   sources.set('Space',{b:true});
  }
  if(on)sources.set(e.code,{[key]:true});else sources.delete(e.code);
  emit();
 }
 addEventListener('keydown',keyboard);addEventListener('keyup',keyboard);addEventListener('blur',reset);
 function button(k,label,area,slide=false){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.key=k;b.setAttribute('aria-label',fields.slice(0,4).includes(k)?k:label);area.append(b);binding.set(k,b);
  if(slide)return b;
  b.onpointerdown=e=>{if(!allowed())return;e.preventDefault();b.setPointerCapture(e.pointerId);
   sources.set(e.pointerId,{[k]:true});emit()};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(sources.delete(e.pointerId))emit()};
  return b;
 }
 if(basket){
  court=courtControls(pad,button,sources,allowed,emit,actor,game);
 }else if(g.letters&&!g.canvasKeys){
  pad.className='letters';
  for(const l of 'QWERTYUIOPASDFGHJKLZXCVBNM'){
    const b=document.createElement('button');b.textContent=l;b.onclick=()=>emit(undefined,false,false,l);pad.append(b);
  }
 }else{
  if(g.dpad){
   const d=document.createElement('div');d.className='move-pad';pad.append(d);
   ['←','→','↑','↓'].forEach((sym,i)=>button(fields[i],sym,d));
   const roll=e=>{
    if(!allowed()||!sources.has(e.pointerId))return;
    const r=d.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5;
    sources.set(e.pointerId,{left:u<-.14,right:u>.14,up:v<-.14,down:v>.14});emit();
   };d.onpointermove=roll;
   d.onpointerdown=e=>{if(e.target===d){d.setPointerCapture(e.pointerId);sources.set(e.pointerId,{});roll(e)}};
   d.onlostpointercapture=e=>{if(sources.delete(e.pointerId))emit()};
  }
  if(g.buttons?.length){
   const a=document.createElement('div');a.className='do-pad';pad.append(a);
   a.style.setProperty('--cols',Math.min(g.buttons.length,4));
   g.buttons.forEach((str,i)=>button(actions[i],str,a));
  }
 }
 const pos=e=>{
  const r=canvas.getBoundingClientRect();x=Math.round(Math.max(0,Math.min(960,(e.clientX-r.left)*960/r.width)));
  y=Math.round(Math.max(0,Math.min(540,(e.clientY-r.top)*540/r.height)));gamepadCursor=false;
 };
 canvas.onpointerdown=e=>{
  if(!allowed()||e.button!==0||contact.size)return;
  canvas.setPointerCapture(e.pointerId);contact.set(e.pointerId,true);pos(e);
  // The corner controls shrink with a 16:9 canvas. Keep the original button
  // centers and give each a fingertip-sized target on small touch screens.
  if(basket&&e.pointerType==='touch'&&game()?.practice){
   const r=canvas.getBoundingClientRect();
   const w=Math.max(113,44*960/r.width),h=Math.max(49,44*540/r.height);
   if(y<=h&&(x>=960-w||x<=w&&game().n===1)){
    x=x>480?897:63;y=30;
   }
  }
  held=true;emit(undefined,true,true);
 };
 canvas.onpointermove=e=>{
  if(!allowed()||contact.size&&!contact.has(e.pointerId))return;
  pos(e);lastMotion=performance.now();emit(lastMotion,true);
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!contact.delete(e.pointerId))return;
  if(e.type==='pointerup')pos(e);held=false;emit();
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 const clampDir=(origin,limit,speed)=>Math.abs(speed)<.001?Infinity:(speed>0?limit-origin:origin)/Math.abs(speed);
 function poll(now,dt){
  let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected)}catch{}
  if(court&&allowed())court.update();
  if(!p&&connected){
   if(basket){Cabinet.runIcons=false;Cabinet.runPadFace='ABXY';stickState={};prevStart=false}
   sources.delete('pad');connected=false;gamepadCursor=false;if(prevTap)held=false;prevTap=false;emit()}
  if(p){
   connected=true;
   if(p.buttons[9]?.pressed&&!prevStart)menu();
   prevStart=!!p.buttons[9]?.pressed;
   if(!allowed())return;
   if(basket){
    const who=actor();
    stickState.finishing=finishing(who,game()?.ball);stickState.hand=who?.hand;
    Cabinet.runPadFace=/dualsense|dualshock|playstation|054c|sony interactive/i.test(p.id||'')?'✕○□△':'ABXY';
   }
   const flags=map.pad(p,stickState);
   if(basket){
    Cabinet.runIcons=!!(p.buttons[5]?.pressed||p.buttons[10]?.pressed);
    if(stickState.cycle)cycleView();
    if(stickState.lead){
     sources.set('pad',{...flags,[stickState.dir]:false,[stickState.lead]:true});emit(now);
    }
    sources.set('pad',flags);emit(now);return;
   }
   const pointing=!g.dpad;
   const u=p.axes[pointing?0:2]||0,v=p.axes[pointing?1:3]||0;
   const player=g.section==='arena'?actor():null, aim=player&&Math.hypot(u,v)>.29;
   if(aim){
    gamepadCursor=true;
    const dx=clampDir(player.x,960,u),dy=clampDir(player.y,540,v);
    const length=Math.min(dx,dy,g.id==='brawl'?360:235);
    x=player.x+u*length;y=player.y+v*length;
   }else if(!player&&Math.hypot(u,v)>.22){
     gamepadCursor=true;
     x=Math.max(0,Math.min(960,x+u*600*dt));y=Math.max(0,Math.min(540,y+v*600*dt));
   }
   const tap=pointing?flags.a:!!(p.buttons[10]?.pressed||p.buttons[11]?.pressed||player&&(flags.h||aim&&flags.a));
   if(player&&!tap&&!aim)gamepadCursor=false;
   if(pointing){flags.a=false;flags.left=!!p.buttons[14]?.pressed;flags.right=!!p.buttons[15]?.pressed;flags.up=!!p.buttons[12]?.pressed;flags.down=!!p.buttons[13]?.pressed;}
   if(tap||prevTap){held=tap;gamepadCursor=true}
   sources.set('pad',flags);
   emit(now,gamepadCursor&&Math.hypot(u,v)>.22,tap&&!prevTap);prevTap=tap;
  }else if(allowed())emit(now,now-lastMotion<45);
 }
 function cursor(c){
  if(!gamepadCursor)return;
  c.save();c.beginPath();c.arc(x,y,9,0,7);c.strokeStyle='#121938';c.lineWidth=6;c.stroke();c.lineWidth=3;c.strokeStyle='#ffdf6d';c.stroke();c.restore();
 }
 return {poll,cursor,reset,map,get connected(){return connected}};
}
Cabinet.input={layout,install,fields,runGuide,runTable};
})();
