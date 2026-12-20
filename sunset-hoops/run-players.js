/* Sunset Hoops | Full-figure ink. Court physics drives the construction lines. */
((root)=>{
'use strict';
const {max,min,abs,cos,sin,sqrt,PI,hypot,atan2}=Math, tau=2*PI,
  clamp=(x,a=0,b=1)=>max(a,min(b,x)), mix=(a,b,t)=>a+(b-a)*t,
  smooth=x=>(x=clamp(x),x*x*(3-2*x)), ease=(a,b,v)=>smooth((v-a)/(b-a)),
  v=(x=0,y=0,z=0)=>({x,y,z}), sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z),
  add=(a,b,k=1)=>v(a.x+b.x*k,a.y+b.y*k,a.z+b.z*k),
  mul=(a,k)=>v(a.x*k,a.y*k,a.z*k), blend=(a,b,k)=>add(a,sub(b,a),k),
  dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z, norm=a=>sqrt(dot(a,a)),
  unit=a=>mul(a,1/max(.000001,norm(a))), up=v(0,1,0), side=v(1), forward=v(0,0,1),
  turn=(a,t)=>v(a.x*cos(t)+a.z*sin(t),a.y,a.z*cos(t)-a.x*sin(t));
const conformation=[
 [1.00,.0,33,1,1,1,1.07,.12],     // dog
 [.95,1,32,.91,1.02,.92,1.12,.10], // cat
 [.95,1.5,34,.90,.91,.96,1.15,.13], // fox
 [1.09,-2,35,1.15,1.15,1.2,.78,.28], // panda
 [.94,2.1,34,.95,1.34,.81,1.2,.34], // frog
 [.98,-1.4,33,.96,.91,.95,1.23,.20], // monkey
 [1.1,-.4,36,1.01,1.05,1.27,.88,.15], // lion
 [1.06,.5,34,1,1.14,1.1,1,.14], // tiger
 [1.03,-1.8,35,1.08,.97,1.14,.76,.21], // koala
 [1.02,-1.2,33,1.18,1.03,1.05,.92,.27], // pig
 [.93,-1.1,35,1.06,.87,.82,1.1,.25], // octopus
 [.94,1.65,32,.91,1.14,.84,1.05,.09], // unicorn
 [1,-2.4,34,1.14,.9,.86,.91,.38], // penguin
 [1.04,1.3,34,1.1,1.28,1.14,.87,.31], // dinosaur
 [.95,-1,34,1.05,.87,.9,1.3,.19], // bee
 [.99,-1.78,35,1.08,.86,1.05,.83,.24], // owl
 [.98,1.65,33,.93,1.04,.91,1.22,.11], // cheetah
 [.96,.65,34,.89,.98,.92,1.13,.17], // fox
 [1.02,.42,32,.98,1.11,1.03,1.08,.16], // goat
 [1.055,.85,34,.95,1.1,1.09,1.07,.14], // tiger
 [1.075,-.24,37,1.02,1.06,1.18,.99,.19], // lion
 [.99,.48,29,.91,.94,.91,.92,.115], // giraffe
 [1.01,1.53,31.8,.91,1.16,1.06,1.09,.12], // stag
 [1.035,-.57,35.6,1.05,1,1.13,.99,.23], // polar bear
 [1.126,-3.4,40,1.02,1.00,1.29,.95,.24], // gorilla
 [1.02,-1.6,37,1.09,1.15,1.16,.94,.275], // panda
 [.97,1.71,31.7,.87,1.05,.91,1.01,.11], // unicorn
 [1.05,-2.8,35,1.08,1.04,1.14,1.21,.28], // bulldog
 [.91,1.77,31.4,.91,1.18,.88,1.22,.12], // rabbit
 [1.03,-.08,33,.91,1.12,1.05,1.17,.13], // jaguar
 [1.11,-2.12,34,1.07,1.04,1.24,.98,.275], // bison
 [.97,1.48,34,.89,.84,.91,1.1,.2], // hawk
 [1.04,.58,33,.95,.94,.91,1.02,.24], // eagle
 [.98,1.34,34,.86,1.05,.94,1.19,.08], // panther
 [1.03,1.02,35,.93,.98,1.06,1.03,.12], // lynx
 [1.08,-2.04,37,1.08,1.13,1.19,.86,.29], // elephant
 [1.05,1.4,35,.97,1.14,1.05,1.04,.16], // wolf
 [1.08,-2.67,34,1.11,1.07,1.25,1.02,.28], // boar
 [.94,1.78,30,.87,.81,.76,.99,.17], // crane
 [1.01,.26,34,.97,1.1,1.09,1.08,.12], // leopard
 [.94,2.35,30,.92,.86,.8,1.12,.195] // flamingo
];
// Resolve the body from the same roster identity as the drawing. Old
// profile strings contribute their wardrobe, never the player's species.
const roster=['cheetah','fox','goat','tiger','lion','giraffe','stag','bear','gorilla','panda',
  'unicorn','bulldog','rabbit','jaguar','bison','hawk','eagle','panther','lynx','elephant','wolf','boar','crane','leopard','flamingo'];
function appearance(p){
  const animal=p.build?.animal??p.animal,idx=roster.indexOf(animal),L=root.RunLooks;
  let avatar=p.look;
  if(idx!==-1){
    avatar=L?.forPlayer?L.forPlayer(animal,p.look):
      'sa'+(idx<20?(idx+16).toString(36):String.fromCharCode(65+idx-20)) + (/^sa[0-9a-zA-E][0-9a-s][0-9a-l]{2}$/.test(p.look)?p.look.slice(3):'000');
  }
  const species=idx!==-1?16+idx:L?.species?L.species(avatar):/^sa[0-9a-zA-E]/.test(avatar)?
    (/[A-E]/.test(avatar[2])?36+avatar.charCodeAt(2)-65:parseInt(avatar[2],36)):max(0,['🐶','🐱','🦊','🐼','🐸','🐵','🦁','🐯','🐨','🐷','🐙','🦄','🐧','🦖','🐝','🦉'].indexOf(avatar));
  return {avatar,species};
}
function dimensions(p){
  const r=p.build||{},h=clamp(r.height||76,66,90),muscle=clamp((r.muscle??50)*.01),
    {avatar,species}=appearance(p),silverback=species===24,longNeck=species===21||species===38||species===40,
    [girth,legBias,face,flank,lower,throat,tempo,flare]=conformation[species],
    role=clamp(Math.round(r.role||0),0,4),stature=clamp((h-78)/9,-1,1),
    body=clamp(((r.weight||205)-220)/86,-.9,1.1),mass=clamp(body-stature*.45,-.93,1.08),
    shape=clamp((r.physique??1)-1,-1,1),reach=clamp(((r.wingspan||h+2.5)-h-2.5)/2.5,-1,1),
    // Stature shifts the leg-to-torso ratio. Wingspan affects both elbow
    // height and forearm length. Fat and lean mass widen different areas.
    definition=clamp(muscle+.088*(1-shape*shape)-.14*max(0,mass)-.065*shape),
    width=clamp((1+mass*.104+(muscle-.5)*.172+shape*.102+reach*.022)*girth,.79,silverback?1.47:1.35),
    waist=clamp(flank*(1+mass*.21-(muscle-.5)*.17+shape*.11),.76,1.46),
    pelvis=clamp((.57*width+.43*waist)*(.99+.05*mass),.8,1.37),
    neck=throat*clamp(1+mass*.19+(muscle-.5)*.31+shape*.09,.76,1.44),
    legDelta=stature*2.9+legBias-.64*mass,thigh=20.4+.39*legDelta,shin=21.1+.61*legDelta,
    trunk=25.8-.36*legDelta+.68*stature+.48*shape+(longNeck?-1.94:silverback?1.15:0),
    headWidth=face-2.8*stature+.98*mass,headRise=13.5-.93*stature-.56*shape-.62*mass+(longNeck?(species===21?10.6:7.5):silverback?-1.68:species===22?.22:0),
    arm=clamp(((r.wingspan||h+3)/h*100-24.6*width)/2-4+(silverback?2.88:0),28.3,43),
    humerus=.51-.027*reach+.014*shape+(species===5||silverback?-.03:0),
    bulk=clamp(1+(muscle-.5)*.51+mass*.18+shape*.085+(silverback?.15:0),.67,1.7),
    quad=clamp((1+(muscle-.5)*.29+mass*.21+shape*.115)*(.72+.28*lower),.74,1.46),
    calf=clamp((1+(muscle-.5)*.28+mass*.14+shape*.07)*lower,.74,1.49),
    tempoScale=tempo*(1-.10*stature-.13*mass+.04*(muscle-.5))*(1.13-role*.069),
    scale=h/1200, c=cos(p.yaw||0),s=sin(p.yaw||0);
  const world=q=>v(p.x+scale*(c*q.z-s*q.x),(p.y||0)+q.y*scale,p.z+scale*(s*q.z+c*q.x));
  const relative=q=>v((c*(q.z-p.z)-s*(q.x-p.x))/scale,(q.y-(p.y||0))/scale,
    (c*(q.x-p.x)+s*(q.z-p.z))/scale);
  return {avatar,species,silverback,longNeck,role,stature,reach,definition,waist,pelvis,neck,legDelta,thigh,shin,trunk,
    headWidth,headRise,humerus,quad,calf,tempoScale,flare,muscle,mass,width,bulk,shape,arm,scale,world,relative,c,s};
}

const ink='#1d1532';
let motionCatalog=root.RunMotion;
function catalog(){
  if(root.RunMotion)return root.RunMotion;
  if(!motionCatalog&&typeof module!=='undefined'&&module.exports){
    try{motionCatalog=require('./run-motion')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}
  }
  return motionCatalog;
}
function shotProfile(build){
  if(!build?.animal&&!build?.jumper?.custom)return null;
  const item=catalog()?.shot(build);
  return item&&(item.custom||build.animal)?item:null;
}


// Joint paths live in local space. Pole vectors specify the anatomical side of
// each hinge. The pose controller operates before projection or depth sorting.
function sample(table,time){
  const x=clamp(time)*(table.length-1),i=Math.floor(x),u=x-i,a=table[i],b=table[i+1];
  if(!u||!b)return a.slice();
  const pre=table[i-1]||a,post=table[i+2]||b,out=[];
  for(let n=0;n<a.length;n++){
    const l=a[n]-pre[n],m=b[n]-a[n],h=post[n]-b[n],
      rise=m*l>0?2*m*l/(m+l):0,fall=m*h>0?2*m*h/(m+h):0;
    out.push(a[n]+u*(rise+u*(3*m-2*rise-fall+u*(rise+fall-2*m))));
  }
  return out
}
const across=v(1,0,0),deltaAngle=(x,y)=>atan2(sin(y-x),cos(y-x));
const sideAt=j=>j===1?1:0;
function basis(f){
 const cp=cos(f.pitch),cs=cos(f.tilt),sp=sin(f.pitch),ss=sin(f.tilt),
  axis=v(ss*cp,cs*cp,sp),l=v(cs,-ss,0),z=v(-ss*sp,-cs*sp,cp),
  lateral=add(mul(l,cos(f.yaw)),z,-sin(f.yaw)),
  front=add(mul(z,cos(f.yaw)),l,sin(f.yaw)),top=add(f.hip,axis,f.d.trunk);
 return {axis,lateral,front,top}
}
function body(p,s,t=0){
  const d=dimensions(p),b=s.ball||{},ball=Number.isFinite(b.x+b.y+b.z)?d.relative(b):null,
    held=!!ball&&b.who>=0&&b.who===p.id,
    a=p.act||'idle',q=clamp(p.anim||0),hand=p.hand||1,side=p.side||hand,
    fore=(p.vx||0)*d.c+(p.vz||0)*d.s,lateral=(p.vz||0)*d.c-(p.vx||0)*d.s;
  const f={d,p,s,t,b,a,q,ball,held,hand,side,fore,lateral,air:clamp((p.y||0)/2),speed:hypot(fore,lateral),
    cycle:(((p.stride||0)/tau)%1+1)%1,hip:v(0,43+d.legDelta,0),pitch:.08,tilt:0,yaw:0,twist:0,
    nod:0,look:0,ear:0,roll:0,form:shotProfile(p.build),shoes:[],hands:[],
    shoulder(j){const b=basis(this);return add(b.top,b.lateral,j*11*d.width)},
    foot(j,pos,flex=0,angle=j*.12,weight=1,pole=null){
      const l=this.shoes[sideAt(j)],w=clamp(weight);if(!w)return;
      if(pos)l.pos=blend(l.pos,pos,w);
      l.flex=mix(l.flex,flex,w);l.angle+=deltaAngle(l.angle,angle)*w;
      if(pole)l.pole=blend(l.pole,unit(pole),w);
    },
    arm(j,pos,tip=v(j*.2,-1,.3),open=.75,weight=1,pole=null,pointing=0){
      const h=this.hands[sideAt(j)],w=clamp(weight);if(!w)return;
      if(pos)h.pos=blend(h.pos,pos,w);
      if(tip)h.tip=blend(h.tip,unit(tip),w);
      h.open=mix(h.open,open,w);h.pointing=mix(h.pointing,pointing,w);
      h.grip*=1-w;
      if(pole)h.pole=blend(h.pole,unit(pole),w);
    },
    swing(j,offset,...etc){this.arm(j,add(this.shoulder(j),offset),...etc)},
    grab(j,target,normal,weight=1,open=.83,pole=null){
       if(!target||!weight)return;
       const h=this.hands[sideAt(j)],n=unit(normal),goal=add(target,n,.39/d.scale+2.6);
       this.arm(j,goal,mul(n,-1),open,weight,pole);
       h.grip+=clamp(weight);
    }
  };
  for(const j of [-1,1]){
    f.shoes.push({j,pos:v(j*10,6,2),flex:0,angle:j*.12,pole:v(j*.23,.05,1)});
    f.hands.push({j,pos:v(j*(13+d.width*6),40,7),tip:v(j*.15,-.93,.27),open:.64,pole:v(j*.56,-.7,-.71),grip:0,pointing:0})
  }
  stepMotion(f);handleMotion(f);shotMotion(f);skyMotion(f);teamMotion(f);challenge(f);weightTransfer(f);closeSpace(f);details(f);
  return f;
}
// The pole is projected onto the plane normal to the limb. Around extension,
// retain bend rather than snapping to the opposite side of the plane.
function hinge(a,b,pole,u,l,previous){
 const line=sub(b,a),length=norm(line),dir=length<.0001?v(0,-1,0):mul(line,1/length);
 const along=clamp(length,abs(u-l)+.001,u+l-.002);
 const x=(u*u+along*along-l*l)/2/along;
 let n=add(pole,dir,-dot(pole,dir)),z=norm(n);
 if(z<.03){
    const aux=abs(dir.z)<.91?forward:across;
    n=add(aux,dir,-dot(aux,dir));z=norm(n)
 }
 n=mul(n,1/z);
 if(previous){
   const proj=add(previous,dir,-dot(previous,dir)),m=norm(proj);
   if(m>.05)n=unit(blend(n,mul(proj,1/m),.66))
 }
 return {joint:add(add(a,dir,x),n,sqrt(max(0,u*u-x*x))),normal:n};
}
function resolve(f,prior=null){
 const {d,p,s,b,held,hip,air,form}=f,{axis:spine,lateral:right,front:chest,top:shoulders}=basis(f),
    run=clamp(f.speed/17),beat=2.57*(p.motionTime??f.t*d.tempoScale)+(p.id||0)*1.16,
    rest={look:f.look,roll:f.roll||0,ears:f.ear||0,breath:sin(beat),pulse:clamp(f.pulse||0)},
    yawHip=f.twist,yawChest=f.yaw,tilt=f.tilt,pitch=f.pitch,
    hipRight=turn(across,yawHip),mid=add(hip,spine,d.trunk*.51),
    head=add(shoulders,unit(v(spine.x*.44,1,spine.z*.49+.095+f.nod)),d.headRise),
    leg=[],arms=[];
 for(const j of [-1,1]){
   const k=sideAt(j),l=f.shoes[k],top=add(hip,hipRight,j*6.68*d.pelvis),
     floor=5.85-(p.y||0)/d.scale,range=d.shin+d.thigh-.06;
   let heel=v(l.pos.x,max(floor,l.pos.y),l.pos.z);
   const delta=sub(heel,top);
   if(norm(delta)>range){
     const y=clamp(delta.y,-range+.03,range-.03);
     const w=min(1,sqrt(max(0,range*range-y*y))/max(.001,hypot(delta.x,delta.z)));
     heel=add(top,v(delta.x*w,y,delta.z*w));heel.y=max(floor,heel.y)
   }
   const knee=hinge(top,heel,l.pole,d.thigh,d.shin,prior?.leg[k].normal);
   leg.push({j,top,heel,knee:knee.joint,normal:knee.normal,angle:l.angle,flex:l.flex,front:turn(forward,l.angle)});
   const h=f.hands[k];let shoulder=add(shoulders,right,11*j*d.width);
   const diff=sub(h.pos,shoulder),dist=norm(diff);
   const full=d.arm*(1+.067*h.grip);
   const protract=min(3.7,max(0,dist-full)*.91)*h.grip;
   shoulder=add(shoulder,diff,protract/max(.001,dist));
   const axis=sub(h.pos,shoulder),len=norm(axis),reach=min(full,max(d.arm,len+.12)),
    wrist=add(shoulder,axis,min(1,(reach-.07)/max(.001,len))),
    elbow=hinge(shoulder,wrist,h.pole,reach*d.humerus,reach*(1-d.humerus),prior?.arms[k].normal);
   arms.push({j,lead:j===f.hand,shoulder,elbow:elbow.joint,wrist,tip:unit(h.tip),normal:elbow.normal,open:h.open,pointing:h.pointing,grip:h.grip>.55?h.pos:null});
 }
 return {...d,hip,mid,head,shoulders,hipRight,right,spine,chest,leg,arms,b,held,form,ball:held?f.ball:null,
   rest,yawHip,yawChest,pitch,tilt,air,run,beat,step:sin(f.cycle*tau)};
}
function pose(p,s,t){return resolve(body(p,s,t))}


// A defender gathers to meet the drive before the shoulders collide.
// Reading a live opponent here never changes possession or block odds.
function challenge(f){
 const {p,s,a,d}=f;
 if(!['run','idle','guard','post','box','walk','sprint'].includes(a)||!s.p||p.y>.04)return;
 const attacker=s.p[s.ball.who];
 if(!attacker||p.team===attacker.team||!['dunk','alley'].includes(attacker.act))return;
 const line=d.relative({...attacker,y:0}),distance=hypot(line.x,line.z)*d.scale,
       load=(1-ease(1.68,5.68,distance))*ease(.02,.44,attacker.anim);
 if(load<.001)return;
 const up=ease(.05,.64,attacker.anim),lean=clamp(line.x/24,-1,1);
 f.hip.y+=(-7.2+9.1*up)*load;f.hip.x+=lean*3*load;
 f.pitch-=load*.23*up;f.tilt+=lean*.18*load;
 f.nod-=.31*load;f.look+=lean*.29*load;
 for(const j of [-1,1]){
   const side=.5+j*lean*.5;
   f.swing(j,v(j*(9-6*up)+lean*7,-12+up*(33+6*side),19+6*side-6*up),
     unit(v(j*.26,1,.22)),.95,load,v(j*.98,-.27,-.44));
 }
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

// Delayed weight shift: the hips start against the direction of the
// crossing ball. Forearm and eye then lead the first long step.
function weightTransfer(f){
 const {p,d,a,q,hand:h,s,held,side}=f,row=touchBook[p.build?.animal];if(!row)return;
 const [low,push,width,load,angle,delay,tuck,release,swing,absorb]=row,
       rad=PI/180,tilt=angle*rad,phase=clamp(p.movePhase??q),
       pivot=a==='spin'||a==='dropstep',brake=a==='snatch'||a==='stepback',
       setup=brake||pivot||a==='hesi'||a==='jab'||a==='cross'||a==='sham'||a==='behind'||a==='tween';
 if(held&&setup){
    const n=side,turn=sin(PI*phase)**2,
        gather=ease(0,.27,phase)*(1-ease(.27,delay,phase)),
        shift=ease(.19,.65,phase)*(1-ease(.65,1,phase)),
        lean=shift-gather, check=turn*(1-ease(.22,.78,phase));
    f.hip.y-=load*(.7*gather+.42*shift);
    f.hip.x+=n*load*lean*(pivot?.31:.88);
    f.hip.z-=load*(brake?1.2:.6)*turn;
    f.pitch+=rad*(check*(brake?-3:2)+shift*(brake?-1.5:4.6));
    f.tilt+=n*(pivot?.28:.54)*lean*tilt;
    f.yaw+=n*tilt*(pivot?-.74*turn:.74*lean);
    f.twist+=n*tilt*(pivot?-.48*shift:-.64*check);
    f.look+=n*tilt*(.57*gather-.21*shift);
    f.nod+=rad*(shift*2.1-3.2*gather);
    f.ear-=.19*turn;
    const foot=f.shoes[sideAt(-n)];foot.angle-=n*tilt*.78*check;
    if(!pivot&&!brake){
       const trail=f.shoes[sideAt(n)];
       trail.flex-=.18*shift*ease(6.9,12,trail.pos.y)
    }
 }else if(a==='dunk'||a==='alley'){
    const feed=a==='alley',two=['two','lob'].includes(p.dunkStyle),back=p.dunkStyle==='reverse',
      curl=sin(PI*ease(0,.6,q)),extension=sin(PI*ease(.35,.96,q)),
      rock=sin(PI*q)**2,open=sin(PI*ease(release,.9,q)),plant=feed?0:sin(PI*ease(.015,.34,q));
    f.hip.z-=tuck*3.6*plant;f.hip.y-=tuck*2.1*plant;
    f.pitch+=.116*plant*tuck-.047*extension*swing;f.tilt-=h*tilt*rock*(two?.11:.45);
    f.yaw+=h*(back?-.62:.41)*tilt*rock;
    f.nod-=.117*extension;f.ear+=.34*curl;
    const lead=f.shoes[sideAt(h)],trail=f.shoes[sideAt(-h)];
    lead.pos.z+=swing*extension*(back?-3:4);lead.pos.y+=swing*(two?1:3.3)*extension;
    trail.pos.z-=swing*extension*(back?-5:5);trail.pos.y+=swing*2*open;
    trail.flex-=swing*.19*extension;
    if(!two&&held&&f.ball&&!feed){
       // A real gather brings both hands together. Release the guide
       // hand as the chest opens, then let it trail the driving knee.
       const guide=f.hands[sideAt(-h)],free=ease(release-.035,release+.13,q);
       f.grab(-h,f.ball,v(-h*.86,-.26,-.25),.76*(1-free)*ease(0,.093,q),.84);
       guide.pos.x-=h*open*3.4*swing;
       guide.pos.z-=open*8*swing;
       guide.pos.y-=open*.47*load
    }
 }else if(a==='hang'){
    const arc=sin(PI*ease(.03,.84,q)),back=p.dunkStyle==='reverse'?-1:1; 
    f.pitch-=arc*.092*swing;f.hip.z+=arc*2.4*back*swing;
    for(const l of f.shoes){
        const w=sin(PI*ease(l.j===h?0:.075,l.j===h?.8:.91,q));
        l.pos.z+=back*w*swing*(l.j===h?7:5);l.pos.y+=w*swing*(l.j===h?3:1.2);l.flex-=.167*w*swing
    }
 }else if(a==='land'){
    const w=sin(PI*ease(0,.92,q))**2;
    f.hip.y-=w*absorb*.53;f.hip.z-=w*absorb*.42;
    f.pitch+=w*.022*absorb;f.twist+=w*tilt*.32*h;f.ear-=w*.54;
 }else if(a==='shot'||a==='pullup'||a==='fade'||a==='hook'||a==='layup'||a==='floater'){
    const flex=sin(PI*ease(.03,.38,q)),lift=sin(PI*ease(.22,.93,q));
    f.hip.y-=load*.59*flex;f.hip.z-=load*.48*flex;
    f.look+=tilt*h*lift*.31;f.twist-=h*tilt*.19*lift;f.pitch+=.037*flex;
    f.ear-=.23*flex;f.nod-=.063*lift
 }
}

// Two bodies on one beat. Respond to the ball and lane, leaving the
// simulation's contact, shooting and steal windows completely unchanged.
function closeSpace(f){
 const {p,a,s,b,d,q,held,hand:h}=f;
 if(!s.p||p.y>.09||s.dead||s.ft||p.charging)return;
 const carrier=s.p[b.who];
 if(!carrier)return;
 if(held){
   if(!/^(idle|run|walk|sprint|post|behind|cross|tween|hesi|sham|snatch|stepback)$/.test(a))return;
   let heat=0,sign=0;
   for(let other of s.p){
     if(other.team===p.team||other.y>1.5)continue;
     const n=d.relative(other),space=hypot(n.x,n.z)*d.scale;
     const near=(1-ease(1.92,5.17,space))*ease(-31,10,n.z);
     if(near>heat){heat=near;sign=clamp(n.x/30,-1,1)}
   }
   if(!heat)return;
   const cap=touchBook[p.build?.animal],size=cap?.[6]||.32,
      arm=f.hands[sideAt(-h)],roll=heat*(1-.85*arm.grip),
      step=clamp(f.speed/16),low=clamp(1-b.y/3.55),tight=roll*ease(5,29,h*f.ball.x);
   f.hip.y-=heat*(.75+size+low*.76);
   f.tilt-=heat*sign*(.06+size*.03);
   f.twist+=heat*h*(.054+step*.04);f.yaw-=heat*h*(.08+step*.10);
   f.pitch+=heat*(.038+low*.031);f.nod-=.08*heat;
   arm.pos.x+=h*4.7*tight;arm.pos.y+=tight*(4.8+4*size);
   arm.pos.z+=tight*3.6;arm.open-=tight*.14
 }else if((a==='guard'||a==='run'||a==='idle')&&p.team!==carrier.team){
    if(!/^(sham|stepback|behind|cross|tween|snatch|hesi)$/.test(carrier.act))return;
    const loc=d.relative(carrier),dist=hypot(loc.x,loc.z)*d.scale,
     u=clamp(carrier.movePhase??carrier.anim),near=(1-ease(2.6,6.1,dist))*ease(-10,20,loc.z),
     drag=sin(PI*ease(.05,.8,u)), recover=sin(PI*ease(.58,1,u)),
     brake=carrier.act==='snatch'||carrier.act==='stepback',reach=near*(.8*drag-.31*recover),
     j=clamp(loc.x/24+(carrier.side||1)*.59,-1,1);
    f.hip.x+=j*reach*2.7;f.hip.z+=reach*(brake?3.4:1.2);
    f.pitch+=reach*(brake?.11:.05);f.tilt+=reach*.14*j;
    f.look+=near*j*(.18*drag-.29*recover);
    for(let foot of f.shoes){
       // The foot on the wrong side completes its step before recovery.
       const airborne=ease(6.25,8.9,foot.pos.y);
       foot.pos.x+=reach*j*4.7*airborne;foot.pos.z+=reach*3.1*airborne;
    }
 }else if(a==='ankle'||a==='stumble'){
    const last=sin(PI*ease(0,.26,q)),w=(p.side||1)*last;
    f.hip.x-=w*2.5;f.hip.z+=last*1.9;f.yaw-=w*.159;f.look+=w*.22;
    f.shoes[sideAt(-p.side||-1)].pos.z+=3.2*last;
 }
}


// Secondary motion. These accents leave the ball and both feet on their
// contact paths. A shoulder can check a defender before the feet reverse.
function details(f){
 const {a,p,q,s,b,d,hand:h,side:j,held}=f,id=p.build?.animal;
 if(!id||s.dead&&a!=='hang'&&a!=='land')return;
 const k=clamp(p.movePhase??q),travel=clamp(f.speed/17),stride=sin(PI*f.cycle*2),
    load=sin(PI*ease(.02,.47,k)),exit=sin(PI*ease(.32,1,k)),
    top=sin(PI*ease(.21,.95,q)),dip=sin(PI*ease(0,.35,q)),
    near=held?1-ease(.43,2.77,b.y):0,mid=sin(PI*k)**2,
    push=held&&/^(idle|run|post|sprint|walk)$/.test(a),cut=held&&/^(tween|hesi|sham|cross|behind|spin|jab|stepback|snatch|dropstep)$/.test(a),
    up=a==='dunk'||a==='alley',shot=/^(shot|pullup|fade|layup|reverse|hook|clutch|jelly|floater)$/.test(a),
    lead=f.shoes[sideAt(h)],off=f.shoes[sideAt(-h)],
    wing=f.hands[sideAt(-h)];
 switch(id){
 case 'cheetah':
   if(cut||push){f.pitch+=.046*near*travel;f.look-=.125*h*near;f.nod-=.087*near;
     if(cut){f.yaw-=j*.092*load;f.twist+=j*.058*exit}}
   if(shot){f.nod-=.09*dip;f.hip.z+=.84*dip}
   break;
 case 'fox':
   if(cut||push){f.hip.y-=1.64*near;f.tilt-=.069*h*near;f.pitch+=.047*near;f.look+=j*.09*near}
   if(up){off.pos.y+=3.8*top;f.twist+=.126*h*top}
   break;
 case 'unicorn':
   if(cut||push){f.yaw-=h*.152*travel;f.look+=h*.112*travel;f.tilt+=h*.058*travel;
       wing.pos.z+=(1-wing.grip)*travel*4.9}
   if(a==='pass'||a==='lob')f.look+=h*.34*mid;
   break;
 case 'bulldog':
   if(cut){f.hip.y-=1.08*mid;f.pitch+=.082*mid;f.yaw-=h*.101*load;
    for(let t of f.shoes)t.pos.x+=t.j*3.99*mid*ease(6,9,t.pos.y)}
   break;
 case 'rabbit':
   if(push){f.pitch+=.042*travel;f.nod-=.094*travel}
   if(up||shot){f.hip.y-=1.41*dip;f.yaw+=h*.13*dip;off.flex-=.14*top}
   break;
 case 'goat':
   if(up){f.tilt-=.129*h*top;f.twist-=h*.16*top;lead.pos.z+=4.1*top;off.pos.y+=5.6*top}
   if(a==='fade')f.look-=h*.105*top;
   break;
 case 'tiger':
   if(shot){f.yaw+=h*.149*dip;f.look-=h*.124*dip;f.pitch-=.097*top;off.pos.z-=3*top*f.air}
   if(up)f.twist-=h*.18*top;
   break;
 case 'jaguar':
   if(up||a==='reverse'||a==='layup'){
    f.hip.y-=.9*dip;f.twist+=h*.185*top;lead.pos.y+=4.65*top;off.pos.y-=.9*top;
    f.pitch-=.062*top
   }
   break;
 case 'bison':
   if(a==='stepback'||a==='snatch'){f.pitch+=.109*load-.124*exit;f.hip.z+=2.47*(load-exit);f.yaw+=h*.098*exit}
   break;
 case 'hawk':
   if(shot){f.twist*=1-.37*dip;f.look*=1-.35*dip;f.hip.y+=.89*dip}
   if(a==='run'&&!held&&b.to===p.id)f.yaw*=.75;
   break;
 case 'lion':
   if(push){f.pitch+=.081*travel;f.tilt+=h*near*.063;f.nod-=.066*travel}
   if(up){off.flex-=.174*top;off.pos.z-=3.7*top;f.yaw+=h*.089*top}
   break;
 case 'flamingo':
   if(cut){f.tilt+=j*.116*(load-exit);f.hip.x+=j*2.25*mid;f.pitch+=.045*near;
    for(let t of f.shoes)t.pos.x+=t.j*3.3*mid*ease(6,8,t.pos.y)}
   break;
 case 'eagle':
   if(a==='pass'||a==='lob'){f.nod-=.18*load;f.look+=h*.33*exit;f.pitch-=.146*mid;
      f.twist-=h*.142*mid}
   if(cut)f.look-=.16*j*load;
   break;
 case 'panther':
   if(a==='steal'||a==='rebound'){f.twist+=j*.133*mid;f.look-=j*.102*mid}
   if(cut||push){f.yaw-=h*.105*near;f.tilt+=h*.051*near}
   break;
 case 'lynx':
   if(up){f.yaw-=h*.127*dip;f.hip.x+=2*h*dip;f.pitch+=.104*dip;off.pos.z-=4.2*top}
   if(cut)f.look+=.18*j*exit;
   break;
 case 'stag':
   if(up){lead.pos.z+=4.6*top;off.pos.z-=4.9*top;f.twist-=h*.132*top}
   if(cut)f.tilt+=j*.088*exit;
   break;
 case 'bear':
   if(a==='fade'){lead.pos.y+=7.2*top;lead.pos.z+=5.45*top;off.pos.z-=3.2*top;f.tilt+=h*.073*top}
   break;
 case 'elephant':
   if(shot){f.look-=h*.157*load;f.twist-=.08*h*mid;f.yaw+=.1*h*top}
   if(up){f.hip.y-=1.09*dip;off.pos.x-=1.9*h*dip}
   break;
 case 'wolf':
   if(a==='block'||a==='rebound'||up){f.pitch+=.096*dip;off.pos.y+=3.44*top;off.flex-=.19*top}
   break;
 case 'boar':
   if(up||a==='rebound'){f.hip.y-=1.66*dip;f.pitch+=.108*dip;f.twist-=h*.128*top}
   if(push)f.pitch+=.082*travel;
   break;
 case 'gorilla':
   if(up&&!(p.dunkStyle==='lob'||p.dunkStyle==='two')){wing.pos.x-=h*6*top;wing.pos.y+=3.2*top}if(up){f.hip.z-=1.86*dip;f.pitch+=.11*dip;f.yaw+=h*.079*dip;lead.pos.x+=h*2.1*top;off.pos.x-=h*2.1*top}
   if(cut)f.twist+=h*.149*load;
   break;
 case 'panda':
   if(a==='pass'||a==='lob'||a==='fakepass'){f.look-=h*.36*load;f.yaw+=h*.24*exit;f.tilt+=h*.094*mid}
   if(cut||push)f.look-=.165*h*travel;
   break;
 case 'crane':
   if(a==='hook'){f.yaw+=h*.193*dip;f.twist-=h*.24*top;lead.pos.y+=3.4*top;f.nod-=.106*top}
   break;
 case 'leopard':
   if(cut||a==='post'){f.yaw+=j*.228*(load-exit);f.look-=j*.164*load;f.hip.x+=j*1.87*mid}
   if(up)f.twist-=h*.21*top;
   break;
 case 'giraffe':
   if(a==='block'||a==='rebound'||up){f.twist-=h*.108*top;f.pitch-=.061*top;off.flex-=.126*top;lead.pos.y-=2.51*top}
   if(cut)f.look-=j*.132*load;
   break;
 }
}



// Individual resting actions. Each describes the non-dribbling arm in
// shoulder space: preparation, accent, release, plus gaze and weight cues.
// The mirror for the off hand swaps the sign of the lateral component.
const stepRest={
  //                                    look   nod   shift   pause  finger
  cheetah:[[10,-16,13],[ 17,-3,19],[  5,-7,15], .42, .13, 2.5,.14,.94],  // cut signal
  fox:    [[ 6,-19,17],[ -8,-8,13],[ -3,-9,17],-.53, .17, 1.5,.11,.32],  // brush jersey
  unicorn:[[13, -5, 9],[  1,17,14],[  5,11,16], .21,-.24, 1.6,.14,.48],  // smooth forelock
  bulldog:[[11,-18,10],[  5,-16,5],[  6,-17,7],-.45, .18,-2.2,.24,.18],  // elbow on hip
  rabbit: [[14, -7,13],[  5,14, 8],[  6,11,13], .42, .13, 2.1,.07,.26],  // flick an ear
  goat:   [[ 8,-12,13],[ -3, 6,15],[  7, 3,19], .39, .20, 1.7,.12,.43],  // wipe chin
  tiger:  [[10,-15,13],[ 16, 1,12],[ 11, 4,15], .46,-.10, 1.8,.15,.14],  // fist up
  jaguar: [[14,-16,12],[ 18, 0,16],[ 19,-4,21], .52, .08, 1.5,.16,.93],  // ask for space
  bison:  [[12,-17,12],[ -4,-8,14],[ -2,-9,15],-.31, .22,-1.6,.19,.14],  // adjust collar
  hawk:   [[17,-11,11],[ 23, 1,18],[ 12, 3,16], .61,-.10, 2.2,.14,.94],  // open wing
  lion:   [[11,-16,15],[ -7, 3,16],[ -3, 0,17],-.38,-.22, 1.6,.19,.35],  // sweep mane
  flamingo:[[14,-9,12],[21, 2, 7],[ 15,-5,17],  .56,-.14,-2.6,.24,.78],  // test balance
  eagle:  [[16,-10,12],[ 17,11,15],[ 16,10,18], .63, .06, 2.4,.16,.34],  // call for lob
  panther:[[11,-16,14],[  4,-9,21],[ 10,-4,18], .18, .27,-2.0,.15,.63],  // check claws
  lynx:   [[12,-19,14],[ -5,-4,15],[ -8,-3,15],-.59, .07, 1.8,.16,.82],  // rub shoulder
  stag:   [[14,-10,14],[ 17, 8,18],[ 13, 7,23], .51,-.12, 2.2,.15,.69],  // wave through
  bear:   [[10,-18,15],[ -4,-7,15],[ -3,-3,13], .34,-.18, 1.7,.23,.46],  // straighten vest
  elephant:[[13,-13,14],[-1, 6,18],[ -8, 6,16],-.32,-.19, 1.7,.19,.50],  // move trunk aside
  wolf:   [[10,-10,16],[  7, 1,20],[ 11,-3,17], .40,-.04,-2.3,.11,.19],  // hand signal
  boar:   [[15,-19,14],[ -3,-17,9],[  1,-18,8],-.36, .25, 2.4,.19,.25],  // tuck shirt
  gorilla:[[14,-15,18],[ -7,-7,14],[  2,-4,17], .26,-.16,-2.1,.11,.12],  // chest pat
  panda:  [[15,-14,14],[ -3, 7,17],[  0, 4,18], .49, .15, 2.0,.16,.57],  // rub cheek
  crane:  [[20,-10,11],[ 25, 4, 2],[ 18, 1,15], .55,-.21,-2.8,.22,.75],  // settle wing
  leopard:[[12,-17,12],[ 14, 0,16],[ 15,-8,15], .53, .21, 2.4,.11,.66],  // bounce signal
  giraffe:[[11,-15,15],[ -8, 3,13],[ -5, 5,15],-.44,-.21, 1.6,.23,.42]   // neck stretch
};
function stepMotion(f){
 const {a,d,p,t,cycle,speed,fore,lateral,hand,held}=f;
 const blocking=!!(p.guard||a==='guard'||a==='box'),
    post=p.post||a==='post',screen=p.screen||a==='screen',
    stance=blocking?1:post?.84:screen?.68:0,plant=6.01,
    animal=p.build?.animal??p.animal,stamp=stepRest[animal]||stepRest.cheetah,
    clock=(p.motionTime??t*d.tempoScale)+1.6*(p.id||0),
    inhale=sin(2.26*clock-.7)+.21*sin(4.52*clock+1.18),
    sweep=sin(clock*1.49+.34*d.species),focus=sin(clock*1.11+1.6),
    still=ease(.045,3.2,speed),rest=1-still,
    ready=(a==='idle'||a==='walk'||a==='run')&&!p.charging&&!stance&&!p.flair?rest:0,
    cue=(clock*(.185+.0027*(d.species%8))+.037*(d.species%5)+.044)%1,
    wait=stamp[6],anticip=ease(.05,.158,cue),accent=ease(.13,.253,cue),
    release=ease(.268+wait,.402+wait,cue),settle=ease(.406+wait,.568+wait,cue),
    expression=ready*accent*(1-release),signal=ready*anticip*(1-settle),
    lead=-hand,pace=min(27,speed),walk=ease(2,8,pace),run=ease(5.75,11.4,pace),rush=ease(13,22.5,pace),
    rate=1/max(.001,speed),sx=lateral*rate,sz=fore*rate,back=max(0,-sz),
    shuffle=sx*sx,rear=back*back,forwardRun=run*max(0,sz),
    // Keep this distance law in step with the simulation stride clock.
    length=pace*(6.65+48.7/(pace+1.23))*(1-.273*shuffle-.149*rear)*(p.guard||p.post||p.screen?.932:1),
    travel=length/(1+Math.pow(length/(72-23.5*shuffle-12.6*rear),7))**(1/7),
    // Stance duration falls with speed. A runner has true aerial phases.
    support=max(.084,.598*travel/max(.01,length)),
    ahead=.432+.06*shuffle+.075*rear+.018*rush,
    angle=tau*cycle,pump=cos(angle-.17),bias=sin(angle-.21),
    spring=cos(2*angle-1.39),
    idleHeight=43.38-.55*d.mass+.35*inhale-.15*abs(sweep),
    pushSide=lead*stamp[5]*signal,
    shuffleWidth=11.4+6.21*ease(0,.83,shuffle),
    guardWidth=14.73+3.35*shuffle,
    spread=mix(mix(10.5+1.11*d.pelvis,6.53+.44*d.pelvis,still),max(shuffleWidth*still,guardWidth),stance)
             +shuffle*(1-stance)*10.44*still,
    strideShift=sin(angle+.42)*mix(2.69,1.1,run)*(1-.49*shuffle),
    walkBob=cos(2*angle-3.34)*1.03,
    jogBob=-spring*(1.96+1.13*rush),
    pitch=mix(.111,.326,rush)*max(0,sz)+.043*back,
    driveYaw=-.22*pump*(.51+.49*walk)*(1-shuffle),
    // Heel and pelvis move to the same side. Shoulders counterturn.
    restTilt=(.056*sweep-.031*inhale+pushSide*.024)*rest,
    scan=stamp[3]*lead*ready*ease(.05,.225,cue)*(1-ease(.32+wait,.581+wait,cue));
 f.hip=v((1.63*sweep+.17*inhale+pushSide)*rest+strideShift*still,
    d.legDelta+mix(idleHeight,44.30-2.33*run-.56*rush-4.66*shuffle-2.28*rear+mix(walkBob,jogBob,run)*(1-.49*shuffle),still)
       -stance*(6.36+.56*rest-2.42*shuffle*still)+(post?-.78:0)-.78*signal,
    -.52-stance*2.07+rest*.32*focus);
 f.pitch=mix(.08+.026*inhale+.035*expression,pitch,still)+stance*.148+(held?.051:0);
 f.tilt=restTilt+still*(.039*bias+sx*(.041+.048*rush));
 f.twist=driveYaw*still+(post?hand*.215:0)+.059*sweep*rest;
 f.yaw=still*(.27*pump*(.41+.59*walk)*(1-.71*shuffle)+sx*.152)+
    rest*(.085*focus+scan*.58)+(post?-.33*hand:screen?-.04*hand:0);
 f.nod=rest*(.043*inhale+stamp[4]*expression)-.035*spring*still-.03*rush;
 f.look=.144*focus*rest+scan*.82+.086*sx*still-.118*pump*still;
 f.roll=rest*(-.027*sweep+.086*expression*lead)-.024*bias*still;
 f.ear=.26+.24*inhale+.42*expression+.13*spring*still;
 f.pulse=expression;
 for(const j of [-1,1]){
   const u=(cycle+(j<0?.5:0))%1,ratio=clamp(u/support),
     swing=clamp((u-support)/(1-support)),rise=1-swing,
     normed=travel*.598,
     // An exact backward trace during stance cancels travel in world
     // space. The swing starts and ends at that same velocity.
     airTime=length*(1-support),
     path=u<=support?normed*ahead-length*u:
         normed*(ahead-1+ease(.12*forwardRun,.96,swing))+
         airTime*(rise*swing**(14+17*shuffle)-swing*rise**(11+8*rush+17*shuffle)),
     strike=.125*(1-run)*(1-shuffle)-.103*run-.15*rear,
     finish=-.31-.56*forwardRun-.046*shuffle+.45*rear,
     roll=ease(.61-.13*forwardRun,1,ratio),
     fold=swing/(.492+.508*swing),rebound=16*fold*fold*(1-fold)*(1-fold),
     recovery=sin(PI*swing)**2,
     flex=u<=support?strike*(1-ease(0,.226,ratio))+finish*roll:
        mix(finish,strike,ease(.032,.85,swing))-.34*rebound*(1-shuffle)-.14*rear*recovery,
     // Raising a heel about the toe gives clearance before the knee
     // overtakes the hip and the shin unfolds for the next contact.
     arch=max(0,-flex),heelLift=9.22*sin(arch)-4.01*(1-cos(arch))+max(0,flex)*3.4,
     ascent=heelLift+rebound*(2.84+8.95*forwardRun+3.57*rush*max(0,sz))*(1+.038*d.legDelta)+
               recovery*(1.63+1.33*walk+2.88*rear+1.17*shuffle),
     out=.92*recovery*(1+shuffle),
     stagger=(post?-.7:1)*(hand===j?1:-1)*(2.26+stance*.98)*rest,
     toe=j*mix(.157+.45*d.flare,.076+shuffle*.212,still)+.16*sx*still+stance*.113*j,
     kneeSide=j*(.13+.17*shuffle+.29*stance)+.10*sx*still,
     heel=v(j*(spread+out*still)+path*sx,plant+ascent*still,stagger+path*sz);
   // Soft-limit extension as a trailing foot leaves the court. Without
   // this reserve, an almost straight knee flips from locked to bent in
   // one frame. The world-space support path is left alone.
   const top=add(f.hip,turn(across,f.twist),j*6.68*d.pelvis),
     shaft=sub(heel,top),reach=norm(shaft),raw=reach-(d.thigh+d.shin-2.4),
     cushion=raw>0?raw*raw/(raw+1.95):0,
     ankle=add(heel,shaft,-cushion*ease(6.01,7.47,heel.y)/max(.001,reach));
   f.foot(j,ankle,flex*still,toe,1,v(kneeSide,.11,1));
   const drive=j*pump,
     elbow=unit(v(j*(.5+.09*stance),-.81,-.79)),
     off=j===lead,drift=sin(clock*2.26+j*.85),
     idle=v(j*(6.8+1.29*d.width+.84*drift),-d.arm*.853+.91*drift,8.4+2.65*sweep*j),
     sweepArm=(.52+.48*walk)*(1-.62*shuffle),
     straight=mix(.44,1,run),
     arm=v(j*(6.74+2.53*shuffle+2.27*drive*straight),
           -d.arm*(.75-.26*run+(.155+.085*run)*drive*sweepArm)+.86*bias*j,
           7.18+3.65*run-drive*(14.7+2.92*run)*sweepArm+rear*4.56),
     tip=v(j*.16,-.77+.37*run-drive*.24,.45+.39*run-drive*.23);
   f.swing(j,blend(idle,arm,still),tip,.59-.33*run,1,elbow);
   if(off&&signal){
      const x=stamp[0],y=stamp[1],z=stamp[2],coord=i=>mix(mix(x[i],y[i],accent),z[i],release);
      const target=v(j*coord(0),coord(1),coord(2));
      f.swing(j,target,v(j*(.19+.29*focus),.8*accent-.43*release,.58),stamp[7],signal,v(j*.94,-.74,-.65));
   }
   if(blocking){
     const show=clamp(.38+.32*sweep*j+.27*(1-shuffle)*pump*j*still);
     const x=26.3+.74*drift-.86*show,y=-10.44+18.3*show+1.41*inhale;
     f.swing(j,v(j*x,y,11.8+show*4.3),v(j*.69,.47+.46*show,.53),.96,1,v(j*.55,-.92,-.38));
   }else if(screen){
     f.swing(j,v(-j*(9.4*d.width),-11.92+j*1.75+.54*inhale,14.2+j*1.14),v(-j,-.1,.08),.19,1,v(j*.77,-.93,-.51));
   }else if(post){
     const brace=off===held;
     f.swing(j,brace?v(j*16.5,-4+1.46*sweep,-11.6):v(j*6.7,-14.6,18.2),v(j*.46,.44,.7),.78,1,v(j*.84,-.75,-.26));
   }
 }
}


// The ball is live. Weight starts on the push foot before the receiving
// foot reaches the ground. The shoulders can still lie to the defender.
// Keys are pelvic height, offset to the exit side, fore/aft displacement,
// trunk pitch, trunk bank, chest turn and belt turn (degrees).
const cutLines={
 cross:[
  [39,-1,-1,14,-3,-12,-5],[36,-4,-2,20,-7,-18,-9],[34,-3,-3,26,-4,-14,-8],
  [33,-1,-3,29, 3, -8,-3],[34, 2,-2,28, 9,  1, 4],[35, 4,-2,23,11, 10,10],
  [37, 4,-1,19, 8, 13,12],[39, 2, 0,15, 4, 10, 9],[40, 1, 0,12, 1,  6, 5]],
 double:[
  [40, 1,-1,12, 1,  6, 3],[37,-1,-2,19,-3, 4, 0],[34,-3,-3,26,-8,-6,-6],
  [34,-4,-3,28,-7,-13,-8],[35,-3,-1,22,-2,-11,-5],[34,-1,-2,25,5,-6,0],
  [35, 2,-2,23,10, 5,6],[37, 4,-1,18, 7,12,9],[39, 1,0,14,2,7,4]],
 behind:[
  [39,-1,0,13,-4,-8,-2],[36,-3,0,17,-6,0,5],[34,-3,1,22,-1,12,13],
  [35,-1,2,23,4,22,16],[36,1,2,22,8,21,11],[36,3,1,20,9,12,4],
  [37,4,0,18,7,-2,-1],[38,3,-1,17,4,-9,0],[40,1,0,12,1,-4,3]],
 tween:[
  [39,0,0,13,0,-6,-4],[37,-2,-2,20,-4,-16,-10],[34,-3,-4,26,-5,-22,-17],
  [32,-2,-5,31,-1,-20,-20],[32, 1,-5,32,4,-12,-18],[33,4,-4,29,8,-4,-10],
  [36,4,-2,24,7,6,-2],[38,3,-1,17,4,10,4],[39,2,0,14,1,8,6]],
 hesi:[
  [39,0,-1,13,1, 3,1],[37,1,-2,16,3,-5,-3],[37,3,-1,13,6,-14,-6],
  [40,4,1,7,6,-19,-8],[42,4,1,2,3,-17,-7],[42,4,1,3,1,-14,-5],
  [41,3,0,7,1,-9,-2],[39,2,-1,13,2,-6,1],[39,1,-1,15,2,-4,2]],
 sham:[
  [39, 0,-1,15,0,-7,-3],[36,-2,-1,21,-7,3,-3],[35,-5, 1,26,-12,14,2],
  [34,-6, 2,30,-13,18,4],[33,-5, 1,33,-6,7,1],[32,-2,-1,34,4,-9,-4],
  [34,2,-2,29,11,-18,-1],[37,5,0,22,9,-6,5],[39,3,1,16,4,3,6]],
 stepback:[
  [39,0,-1,16,0,  0,0],[36,1,-2,24,3,-5,-4],[34,2,-4,24,5,-10,-7],
  [37,3,-4,15,4,-14,-7],[41,3,-3,4,1,-13,-3],[42,1,-2,0,-2,-8,2],
  [39,0,-3,4,-4,-4,4],[35,-1,-4,13,-3,-1,2],[37,0,-2,14,0,0,0]],
 snatch:[
  [39,0,0,15,0,-7,-4],[35,-3,-1,26,-5,-13,-7],[33,-4,-2,31,-6,-12,-8],
  [34,-2,-4,24,-2,-4,-4],[39,0,-5,9,3,6,2],[41,3,-4,-3,5,15,9],
  [38,4,-4,0,4,18,11],[34,3,-5,11,2,12,7],[36,1,-3,15,0,6,4]],
 jab:[
  [38,0,-2,14,0, 3,1],[35,-1,-3,19,3,0,0],[34,-2,-4,23,9,-8,-2],
  [33,-2,-4,26,13,-15,-5],[34,-1,-3,22,11,-18,-6],[35,1,-3,18,6,-12,-5],
  [37,2,-2,16,3,-4,0],[38,2,-1,15,2,3,4],[39,1,0,13,0,6,5]],
 spin:[
  [38,0,-1,16,0, 0,0],[35,-3,-2,23,-5,13,6],[35,-2,-2,24,-3,20,11],
  [37,1,0,17,3,18,8],[40,2,1,11,7,7,-4],[39,3,0,13,8,-7,-12],
  [36,2,-2,19,6,-16,-13],[35,0,-3,23,3,-12,-6],[38,1,-1,16,1,-3,1]],
 euro:[
  [38,0,-1,16,0,-3,0],[37,-2,0,18,-6,-8,-6],[34,-4,-1,20,-10,-15,-11],
  [33,-4,-3,21,-7,-18,-13],[35,-1,-1,16,0,-12,-6],[39,1,0,10,8,0,4],
  [40,4,1,7,12,13,11],[37,5,0,12,9,19,12],[36,3,-2,18,4,12,7]],
 hop:[
  [38,0,-1,16,0,1,1],[35,-2,-3,25,-4,-4,-3],[35,-3,-4,26,-2,-7,-7],
  [39,-1,-2,16,3,-5,-5],[44,1,0,8,6,1,-2],[46,2,1,6,7,6,3],
  [43,3,0,9,5,9,7],[36,2,-3,21,2,7,5],[34,1,-4,25,0,4,2]],
 dropstep:[
  [38,0,-2,14,-2,0,0],[36,-3,-3,16,-6,9,8],[34,-4,-5,17,-6,19,17],
  [33,-3,-5,20,-2,24,22],[34,-1,-3,22,3,21,19],[36,2,-2,19,7,10,9],
  [38,4,-1,15,8,-3,0],[36,3,-3,17,5,-11,-5],[35,2,-4,20,2,-6,-4]]
};
// A setup has two beats: what the defender sees and where the weight
// actually goes. These are changes to the body, never to the ball clock,
// escape distance, speed or protected time in the simulation.
// [accented actions, first beat, second beat, show, commit]
// Each key: knee compression, weight toward exit, forward pitch, bank,
// chest turn, gaze across the floor, height of guarding arm. Displacements
// use player units, rotations use degrees; positive sideways = exit side.
const handleSetups={
 // Guards
 cheetah: [['hesi','stepback'],.29,.62,[-.8,-.3,-5, 0, 4,  2, 5],[1.7, .2, 2, 0,-1, 0,-2]], // flash a shot, sit
 fox:     [['cross','tween','sham'],.26,.57,[1.3,-1,-1,-6,-7,-10, 1],[1.8,.7,3,4,5, 1, 3]], // look off the low cross
 unicorn: [['hesi','cross'],.38,.72,[-.4,.4,-4, 1,-6,-15, 6],[.9,.5,2, 1, 2, 4, 1]], // weak-side pass look
 bulldog: [['snatch','hesi'],.32,.69,[1.8,-.6,3,-1,-5, 4, 3],[.8,-.2,-4,-2, 6,-6, 4]], // brake, check the roller
 rabbit:  [['jab','cross'],.24,.52,[-.6,-.3,-3, 1, 1,-4,-1],[2.2,.9,5,3, 1, 0,-4]], // high stutter into split
 // Shooting guards
 goat:    [['jab','tween'],.33,.66,[.7,-.7, 1,-4,-7, 4, 1],[1.6, .5, 3, 2, 6,0, 4]], // turn shoulder across the lane
 tiger:   [['spin','stepback'],.39,.67,[1,.5,2,2,7,-7,3],[.5,-.7,-4,-2,-7,3, 5]], // shoulder check before fade
 jaguar:  [['euro','cross'],.27,.6,[1.2,-1,2,-4,-4,-5,5],[1,1.2,1,4,6,3,1]], // sell first lane, rip through
 bison:   [['snatch','stepback'],.37,.72,[1.6,.6,4,2, 4, 3, 5],[.7,-.8,-3,-3,-5,0, 1]], // hang behind inside shoulder
 hawk:    [['hesi','jab'],.26,.56,[.8,.3,1,1, 3, 2, 0],[-.6,0,-4,0,-2,0, 6]], // square up early
 // Wings
 lion:    [['cross','jab'],.4,.73,[2,.4,3, 3,-3,-5,6],[1.1,.9,4, 2,4,-2, 3]], // brace, look across court
 flamingo:[['hesi','tween'],.41,.74,[-.9,.6,-5, 2, 3,3, 6],[.8,-.4,2,-1,-4,0,2]], // high gather bluff
 eagle:   [['jab','hesi'],.34,.68,[.5,.2,-3,1, 7,14,4],[1,-.3,1,0,-4,-7,2]], // scan across the help
 panther: [['snatch','tween'],.28,.63,[1.8,-.6, 2,-2,-3,1,4],[1,.4,-2,1,1,0,5]], // keep dribble under cover
 lynx:    [['behind','cross'],.31,.66,[.6,-.4,-2,-1,-4,10,2],[1.2,.9,3,2,3,-5,3]], // eyes lead outlet side
 // Power forwards
 stag:    [['euro','jab'],.39,.71,[.8,-.7,1,-3,-4,2,-2],[1.6,1,4,2,5, 0,2]], // reach into long stride
 bear:    [['post','stepback'],.44,.76,[1.2,.4,1,2,6, 4,5],[-.5,-.5,-3,-2,-5,-4,4]], // back down, show fade
 elephant:[['post','dropstep'],.36,.73,[.8,-.6,-1,-1,-5,-12,5],[1.7,.7,1,2, 5,1,3]], // read baseline, bank side
 wolf:    [['jab','hesi'],.3,.65,[1.4,.5,1,2,-6,3,3],[-.4,-.4,-3,-1,5,2,4]], // turn as if screening, square
 boar:    [['hop','dropstep'],.27,.58,[2,-.4,3,-2,-4,2, 1],[1,.6,0,2,3,0,6]], // short hard dip behind forearm
 // Centers
 gorilla: [['post','dropstep'],.43,.72,[1.9,-.6,0,-2,-6,-6,6],[1.5,.8,2,2,4,0,5]], // deep seal, shoulders level
 panda:   [['post','hesi'],.34,.74,[-.3,.3,-3,1, 5,-15,5],[.9,-.4,1,-1,-4,8,1]], // look off the cutter
 crane:   [['post','spin'],.41,.75,[.8,-.7,1,-2,-5,-9,3],[-.6,.4,-3,1,7,3, 6]], // chin to shoulder, hook bluff
 leopard: [['dropstep','spin'],.28,.61,[.9,-.7,0,-2,-9,-9,4],[1.3,.5,1,2,6,2, 1]], // baseline shimmy
 giraffe: [['hesi','jab'],.42,.77,[-.7,.1,-4,0,2,-3,6],[1.2,-.3,3,-1,-3,2,-2]] // show a high catch, fold
};
function handleSetup(f,u,moving,post){
 const {p,a,s,side,hand,speed}=f,animal=p.build?.animal??p.animal;
 if(!Object.hasOwn(handleSetups,animal)||a==='switch'||a==='land'||p.flair?.index)return 0;
 const [moves,show,commit,one,two]=handleSetups[animal],accent=moves.includes(post&&!moving?'post':a);
 // In a live bounce the ball reaches the hand at phase 1 and the
 // floor at 0/2. The same cycle runs on both sides of the wrap.
 const phase=s.ball.phase;
 if(!moving&&!Number.isFinite(phase))return 0;
 const t=moving?u:((phase*.5+.85)%1+1)%1;
 // Use a smaller cue on short actions. Let running mechanics dominate
 // when sprinting. Only a called move gets the full shoulder fake.
 const amount=moving?(accent?1:.32)*clamp((p.span||.3)/.3,.53,1):
   (post&&accent?.58:.33)*(1-.78*ease(1,14,speed));
 // The eyes go first, then shoulders. The knees finish receiving the
 // weight a fraction later. Both poses fade to neutral at the ends.
 const cue=(n,lead=0)=>{
   const q=t+lead*sin(PI*t);
   return amount*(q<show?one[n]*smooth(q/show):
     q<commit?mix(one[n],two[n],ease(show,commit,q)):two[n]*(1-ease(commit,1,q)));
 };
 const k=PI/180,j=moving?side:hand,
   load=cue(0,-.039),turn=j*k*cue(4,.026),lean=k*cue(2);
 f.hip.y-=load;f.hip.x+=j*cue(1,-.026);f.hip.z-=.52*load;
 f.pitch+=lean;f.tilt+=j*k*cue(3);f.yaw+=turn;
 f.twist+=j*k*.4*cue(4,-.038);
 f.look+=j*k*cue(5,.067)-turn*.42;
 f.nod-=.56*lean;
 return cue(6,.014);
}
function handleMotion(f){
 const {a,p,s,d,q,hand,side,ball,held}=f;
 if(a==='ankle'||a==='stumble')return cutRecovery(f);
 const moving=a==='switch'||Object.hasOwn(cutLines,a);
 if(!moving&&(!held||!ball||!['idle','run','walk','guard','post','screen','sprint','land','box'].includes(a)))return;
 if(p.charging||s.dead||s.ft||(!moving&&p.y>.04))return;
 if(!moving&&s.impact?.style==='snatch'&&s.impact.actor===p.id&&s.impact.t<.51)return;
 const triple=p.triple>s.age, name=p.move||'', key=p.handleMotion==='escape'?'escape':'stand';
 const u=moving?clamp(p.movePhase??q):0, ride=sin(PI*u)**2;
 const reach=a==='jab'&&!triple&&name.includes('lide'), toss=a==='switch', train=p.double,
   pivot=p.signature==='pivot',post=!!p.post||a==='post',
   pkg=moving?(catalog()?.move?.(p.build,key)||{side:1,forward:1,low:1,curve:0,seconds:1}):null;
 if(moving){
   const change=side,unfold=pkg.forward-1,width=pkg.side-1,tempo=pkg.seconds-1,
     profile=sample(cutLines[toss?'cross':train&&a==='cross'?'double':a],u),
     [high,shift,depth,pitch,roll,turn,belt]=profile,rad=PI/180,
     load=toss?.34:1, h=ride*load,
     fake=a==='cross'&&change!==hand, reverse=name==='Retreat glide'||name==='Hop back',
     check=(a==='hesi'&&name!=='Hesitation'),burst=key==='escape'&&a!=='stepback',
     fold=clamp(1-pkg.low,-.16,.26);
   f.hip=v(load*change*(shift+(width*4+pkg.curve*1.4)*ride),
     mix(39,high,load)+d.legDelta-h*(1.76+fold*11+1.1*burst+1.3*pivot-.9*check),
     load*depth+h*(unfold*5+4.3*pivot-3*reverse));
   f.pitch=mix(.24,rad*pitch,load)+h*(.52*fold+.05*burst-.08*check+.15*unfold);
   f.tilt=change*(rad*roll*load+h*(width*.31+pkg.curve*.041+.066*fake+.04*reach));
   f.yaw=change*(rad*turn*load+h*(.34*width-.25*tempo+.08*pkg.curve+.17*fake+.32*pivot));
   f.twist=change*(rad*belt*load+h*(.26*width+.093*pkg.curve-.26*pivot+.09*reach));
   f.look=-f.yaw*.55+change*h*(a==='sham'?-.25:a==='spin'?.18:fake?-.16:reach?.1:.058);
   f.nod=-.24*f.pitch+h*(check?-.1:a==='hesi'?-.073:.027);
   cutStep(f,u,ride,pkg,triple,pivot);
 }else if(triple){
   // Straddle the catch and keep both shoes planted for the jab.
   f.pitch=.248;f.tilt=hand*.06;f.yaw=-hand*.15;f.twist=-hand*.089;
   f.hip=v(hand*1.3,37+d.legDelta,-2.5);
   for(const j of [-1,1])f.foot(j,v(j*(14+d.width),6,j*hand*4.5),0,j*.15);
   f.nod=-.045;
 }
 if(held&&ball){
   if(triple){
     for(const j of [-1,1])f.grab(j,ball,v(.92*j,j===hand?.27:-.25,-.51),1,.91);
   }else cutBounce(f,u,ride,moving,post,handleSetup(f,u,moving,post));
 }
}
// Each heel has one transfer phase. Instead of rotating both legs like
// clock hands, subtract the physical displacement over a plant. The toe
// leaves last, then the knee leads the shoe into a controlled heel strike.
function cutStep(f,u,ride,pkg,triple,pivot){
 const {a,d,p,side,hand}=f,
  dx=p.moveX??0,dz=p.moveZ??0,curve=p.moveCurve??0,
  base=.27*u+.73*smooth(u),along=dx/d.scale,across=dz/d.scale,
  bow=curve*sin(PI*u)/d.scale,turning=a==='spin'||(pivot&&a==='dropstep'),
  hop=a==='hop',stagger=a==='tween'||a==='euro',brake=a==='snatch'||a==='stepback',
  grounded=a==='hesi'||a==='switch'||triple,
  size=hypot(along,across),long=clamp((size-10)/45),forward=abs(along)>abs(across),
  first=a==='euro'?-side:forward?(brake?-hand:hand):side,
  spread=12.9+d.width*1.4,flare=.25*ride*(pkg.side-1);
 for(const j of [-1,1]){
   const lead=j===first,
     off=hop?(lead?.12:.22):lead?.004:grounded?.5:mix(.48,.22,long),
     down=hop?(lead?.74:.85):lead?mix(.54,.72,long):.979,
     phase=clamp((u-off)/(down-off)),height=sin(phase*PI)**2,
     drift=smooth(phase), staggered=stagger?(j===hand?1:-1):0;
   let x=j*spread+(drift-base)*across-bow,z=j*hand*3+(drift-base)*along;
   if(a==='euro'){
     // Trail the first lateral move, then reach past the second plant.
     const push=ease(0,.33,u),follow=ease(.41,.93,u);
     x=j*spread+across*((lead?push:follow)-base)-bow*(lead?.44:.82);
     z=j*hand*2+(drift-base)*along+(lead?1:-1)*9*sin(u*PI);
   }
   if(grounded){
     const dart=triple&&a==='jab'&&j===side?ease(.01,.41,u)*(1-ease(.52,.99,u)):0;
     x=j*spread-base*across+(j===side?across*drift:0)+dart*j*5;
     z=j*hand*4.5-base*along+(j===side?along*drift:0)+dart*14;
   }
   if(turning){
     // Rotate around a loaded inside leg and sweep the outside toe.
     x=mix(x,j*(spread-3+10*height),ride);
     z=mix(z,(lead?1:-1)*(8+6*height)*(1-2*smooth(u)),ride);
   }
   if(staggered){z+=staggered*ride*(a==='tween'?13:5);x+=j*ride*1.8}
   if(brake)z+=(j===hand?6:-5)*ride;
   if(a==='dropstep'&&j===side)z-=9*ride;
   const swing=triple?(j===side?3.65:0):grounded?(lead?2.2:0):hop?7.9:
     turning?(lead?5.75:9.2):a==='euro'?11.4:brake?(lead?4.3:7.1):mix(3.6,7.2,long),
     high=height*swing,flex=height*(-.59+.76*smooth(phase))*clamp(swing/6),
     yaw=j*(.139+d.flare*.19+flare)+ride*side*(turning?-.34:pivot?.26:brake?.05:.11);
   const feet=v(j*clamp(j*x,5,28),6+high,clamp(z,-23,23));
   f.foot(j,feet,flex,yaw,1,unit(v(j*.24+(lead?.11:-.08)*side*ride,0,1)));
 }
}

// Wrist, fingertips and elbow are timed independently. The ball goes to
// ground after release; the wrist stops near the knee and waits for it.
function cutElbow(j,shoulder,wrist){
 // Parallel transport from a point on the outside of the shooting cylinder.
 // Unlike a surface projection, this keeps its sign as the ball moves below
 // the shoulder. No joint inversion even when the ball crosses the torso.
 const axis=unit(v(j*.86,-.49,.14)), ray=unit(sub(wrist,shoulder)),
       down=v(j*.17,-.86,-1.17), normal=unit(add(down,axis,-dot(down,axis)));
 return unit(add(normal,add(axis,ray),-dot(normal,ray)/max(.001,1+dot(axis,ray))));
}
function cutBounce(f,u,ride,moving,post,shield){
 const {p,a,d,s,hand,speed,ball:b}=f,phase=Number.isFinite(s.ball.phase)?s.ball.phase:1,
   push=sin(PI*(phase-1)),run=clamp(speed/18),protect=+post,
   wrap=a==='behind',split=a==='tween',carry=a==='dropstep'||a==='euro'||a==='hop',
   handoff=a==='switch'||a==='cross'||a==='snatch'||a==='sham'||split||wrap,
   high=clamp((b.y-25)/29),low=1-ease(16,45,b.y),
   gathered=carry*ease(.12,.45,u)*(1-ease(.78,1,u)),wind=wrap?ride:0,
   bend=.85*ride*(split||wrap||a==='sham'),elbow=ride*(a==='stepback'||a==='snatch'),
   away=clamp((b.x*hand+11)/22),exit=handoff?away:1;
 for(const j of [-1,1]){
   const active=j===hand?exit:1-exit,
     ballSide=ease(-14,15,b.x*j),contactSide=moving?mix(active,ballSide,.37):active,
     room=u*(p.double?2:1), transfer=room<=1?ease(.11,.89,room):1-ease(1.11,1.89,room),
     phaseHand=p.double?j!==hand:j===hand,
     spread=handoff?(phaseHand?transfer:1-transfer):active,
     priority=moving?mix(spread,contactSide,.25):active,
     join=(1-priority)*gathered,
     shoulder=f.shoulder(j),length=d.arm;
   // Outside arm gives space to the ball or guards the cutter's ribs.
   // Close the fist slightly in traffic. Keep the free elbow in front on drives.
   const free=v(j*(11+3*run+5*ride-5*post),
     -12+ride*6-6*wind+3*protect-5*elbow+shield,
     16+5*run+3*ride-8*wind+3*protect);
   const press=clamp(push,0,1),lift=clamp(-push,0,1);
   const hipward=split?6*ride:0,
     ex=j*(20+4.2*run+5*protect+2*ride-hipward),
     ez=12+7*run-wind*30-hipward*.88+ride*3*+(a==='sham');
   let wx=mix(ex,b.x,clamp(.65*high+.3)) + 2.9*j*press,
       wz=mix(ez,b.z,clamp(.6*high+.27))-4.4+2.4*press+wind*1.1;
   // The wrist flexes as a rolling palm. A slight asymmetry makes the
   // downstroke crisp and lets the fingers trail on the recovery.
   const wy=shoulder.y-length*(.75+.10*press-.05*lift-.06*run)+high*5,
     bounce=v(wx,wy,wz),guard=add(shoulder,free),
     ready=blend(guard,bounce,priority),
     goal=blend(ready,add(b,v(j*7,1,-4)),join*.88),
     tip=unit(v(j*(.48-.36*priority),-.13-priority*(.58+.28*press),.91-.55*priority-.59*wind)),
     open=.57+.19*priority+.12*high;
   // Turning a fixed elbow vector through the direction of the wrist
   // in a wrap can flip the forearm. Rotate the elbow pole out first.
   // When the ball rises into a bent shoulder, roll the fingers toward
   // its outside seam. A wrist directly over that ball would cross the
   // shoulder, snapping the elbow through the chest during a deep fake.
   const reach=contactSide*ease(18+2*run,45+2*run,b.y),
     curl=reach*(1-ease(11,27,norm(sub(b,shoulder)))),
     over=v(j*(.24+.17*lift+.25*high+.14*bend),.99-.31*high+.04*press,-.32-.18*high+.46*wind),
     normal=blend(over,v(j*1.25,.27,-.07),curl),
     target=add(b,unit(normal),.39/d.scale+2.6),
     pole=cutElbow(j,shoulder,blend(goal,target,reach));
   const strength=moving?1:priority>0?1:.17+.35*run+.3*protect;
   f.arm(j,goal,tip,open,strength,pole);
   const support=join*ease(32,53,b.y);
   if(reach>.0001)f.grab(j,b,normal,reach,.92,pole);
   if(support>.0001)f.grab(j,b,v(j*.92,-.21,-.38),support,.84,pole);
 }
}
// The planted ankle folds and the rest follows. Hands counter the roll,
// one palm posts, and the outside shoe gets under the pelvis to stand up.
// Height, hip X/Z, pitch/roll/turn, brace wrist XYZ, free wrist XYZ,
// leading heel XYZ, slipping heel XYZ and hand opening.
const cutFall=[
 [37,0,-2,19,1,0, 27,52,16, -29,55,14, 14,6,5,-15,6,-3,.66],
 [36,1,-2,17,-3,-4, 32,52,14, -31,56,15, 16,6,5,-13,6,-2,.79],
 [35,3,-3,13,-7,-8, 36,53,9, -35,59,16, 15,6,3,-10,7,1,.9],
 [33,5,-4,7,-10,-12, 40,55,5, -38,65,17, 13,6,2,-7,8,7,1],
 [31,7,-5,-2,-9,-15, 41,53,-3, -39,70,18, 11,6,4,-7,10,15,1],
 [28,8,-6,-11,-5,-17, 41,48,-12, -38,74,17, 10,6,7,-9,12,21,1],
 [24,9,-7,-19,2,-15, 39,40,-20, -36,75,16, 11,6,10,-12,13,27,.99],
 [20,10,-8,-24,11,-10, 36,28,-26, -32,73,16, 12,6,13,-14,13,30,.99],
 [16,11,-9,-27,18,-6, 34,15,-29, -29,68,15, 14,6,16,-15,12,31,.98],
 [12,11,-10,-26,19,-1, 34,6,-30, -27,63,15, 16,6,17,-16,10,30,.98],
 [10,10,-10,-22,16,3, 34,4,-30, -24,56,16, 17,6,18,-16,8,29,.99],
 [10,9,-10,-17,12,6, 34,4,-30, -23,50,17, 18,6,19,-16,6,28,1],
 [11,8,-10,-12,10,9, 34,4,-30, -22,46,20, 18,6,19,-16,6,28,.98],
 [11,7,-9,-8,9,11, 34,4,-30, -23,42,22, 18,6,19,-16,6,28,.98],
 [12,6,-8,-3,9,12, 34,4,-30, -24,38,23, 18,6,19,-16,6,28,.98],
 [13,5,-7, 2,9,12, 34,4,-30, -25,34,23, 18,6,19,-16,6,27,.98],
 [14,4,-6, 8,8,10, 34,4,-30, -24,32,22, 18,6,19,-17,7,22,.99],
 [16,3,-5,15,6,6, 34,6,-29, -22,31,19, 18,6,19,-18,8,15,.95],
 [18,2,-4,21,4,0, 34,10,-26, -20,31,17, 18,6,19,-18,7,8,.92],
 [21,1,-3,28,2,-7, 33,15,-21, -19,33,18, 18,6,19,-17,6,3,.89],
 [24,0,-2,33,-1,-11, 30,21,-14, -18,36,20, 17,7,15,-17,6,3,.83],
 [28,-1,-2,35,-3,-12, 27,26,-6, -18,40,21, 16,9,10,-17,6,3,.79],
 [32,-1,-2,31,-4,-10, 24,31,1, -19,43,20, 15,8,6,-17,6,3,.72],
 [35,0,-2,24,-3,-7, 22,37,6, -20,46,18, 14,6,3,-17,6,3,.69],
 [37,0,-1,19,-1,-2, 21,42,9, -21,48,15, 14,6,3,-17,6,3,.66]
];
function cutRecovery(f){
 const {p,d,q,side:j}=f;
 if(f.a==='stumble'){
   const k=sample([
     [0,40,15,0,0,0],[1,38,19,-4,-5,1],[3,35,23,-8,-10,4],[5,33,26,-8,-14,7],
     [6,32,27,-3,-10,8],[4,34,23,3,-3,5],[2,36,18,4,3,1],[0,39,12,0,0,0]],q);
   const r=k[5]/8;
   f.hip=v(j*k[0],k[1]+d.legDelta,-2*r);f.pitch=k[2]*PI/180;f.tilt=k[3]*j*PI/180;
   f.yaw=k[4]*j*PI/180;f.twist=f.yaw*.5;
   for(const s of [-1,1]){
     f.foot(s,v(s*(12+7*r),6+(j===s?0:k[5]),(s===j?-1:1)*(4+7*r)),-.16*r,s*.24);
     f.swing(s,v(s*(10+14*r),-17+(s===j?19:25)*r,12+(s===j?-14:5)*r),v(s*.74,-.52,.6),.8,1,v(.36*s,-.53,-1));
   }
   return
 }
 const k=sample(cutFall,q),angle=PI/180,seat=ease(.12,.4,q)*(1-ease(.63,.9,q));
 f.hip=v(k[1]*j,k[0]+d.legDelta*(1-seat),k[2]);
 f.pitch=k[3]*angle;f.tilt=k[4]*angle*j;f.yaw=k[5]*angle*j;f.twist=.49*f.yaw;
 f.nod=.22*seat;f.look=-.18*j*sin(PI*q);
 for(const lead of [true,false]){
   const z=lead?12:15,w=lead?6:9,hand=lead?j:-j;
   const foot=v(k[z]*j,k[z+1],k[z+2]);
   f.foot(hand,foot,seat*(lead?.24:.44),hand*(.19+.32*seat),1,v(hand*(.19+.14*seat),seat*.86,1-seat*.84));
   const palm=lead?ease(.23,.39,q)*(1-ease(.69,.81,q)):0;
   const tip=lead?unit(v(.72*j,-.75,.33-.65*palm)):unit(v(-.54*j,.67*seat-.17,.79));
   const wrist=v(j*k[w],k[w+1],k[w+2]);
   f.arm(hand,wrist,tip,k[18],1,cutElbow(hand,f.shoulder(hand),wrist));
 }
}


// The shooter. Lower-body timing comes from the compression, toe roll and 
// unloading of the launch foot. Shoulder rhythm can run ahead of or behind
// that timing. Coordinates are anatomical, relative to the player's facing.
// Per-player stance half-width, toe stagger, dip depth, shoulder turn (deg),
// brace lead, ankle sweep, free elbow spacing and time of the wrist break.
const shotBalance={
 cheetah: [ 9,4.8, 5.2,13,.038,  8, 9,.090],
 fox:     [10,3.4, 6.4,19,.023,  6,14,.116],
 unicorn: [10,4.6, 4.1,10,.011,  4,12,.151],
 bulldog: [12,3.5, 6.9,11,.028,  5,13,.091],
 rabbit:  [ 9,5.4, 8.5,23,.033, 10,15,.125],
 goat:    [ 9,6.8, 8.0,19,-.015,14,15,.137],
 tiger:   [10,6.1, 7.7,24,-.029,12,19,.107],
 jaguar:  [ 9,4.5, 7.9,15,.024, 13,16,.118],
 bison:   [12,5.4, 6.4,30,.009, 11,12,.113],
 hawk:    [10,3.0, 4.1,10,.044,  5, 9,.077],
 lion:    [12,5.3, 7.0,21,.001, 12,15,.116],
 flamingo:[ 9,6.0, 4.4,19,-.019,10,19,.159],
 eagle:   [11,4.4, 4.7,15,-.022, 5,10,.144],
 panther: [11,4.3, 6.2,17,.003,  7,11,.135],
 lynx:    [10,5.4, 5.8,19,.014,  8,13,.129],
 stag:    [11,6.9, 8.2,24,-.004,13,17,.113],
 bear:    [12,6.6, 5.9,21,-.018,16,16,.161],
 elephant:[13,4.6, 4.5,13,-.027, 3,11,.155],
 wolf:    [10,4.7, 8.1,18,-.009,11,16,.146],
 boar:    [13,3.1, 7.4,14,.032,  9,19,.103],
 gorilla: [14,3.5, 7.1,16,-.025, 3,18,.165],
 panda:   [13,4.6, 4.3,20,-.033, 5,16,.148],
 crane:   [ 9,7.5, 4.4,27,-.028,13,17,.158],
 leopard: [10,6.9, 6.5,25,-.004,11,13,.129],
 giraffe: [10,6.6, 4.0,20,-.023, 9,19,.174],
 neutral: [10,4.3, 6.5,16,    0, 7,12,.124]
};
// Release-relative recovery. The wrist snaps first, then the elbow leads the
// arm down; the opposite hand opens much earlier. A free throw lingers.
const shotSettle=[
 // pitch, bend, forearm extension, finger yaw, guide drop, feet open, coil
 [ 0, 0,   0,  .01,  0,   0,   1],
 [ 0, 0, .58,  .57, .1, .05,   1],
 [ 0, 0, .92,  .95,.24, .15, .99],
 [ 0, 0,   1,    1,.4,  .3,  .95],
 [.01,0, .99, .94, .58, .43, .87],
 [.03,0, .96, .88, .74, .55, .77],
 [.05,0, .92, .82, .86, .68, .66],
 [.07,0, .83, .77, .93, .78, .54],
 [.09,.18,.68,.7,  .97, .84, .41],
 [.11,.49,.5, .65,  1,  .9,  .29],
 [.13,.8, .3, .57,  1, .97,  .16],
 [.14, 1,.11, .41,  1,   1,  .05],
 [.15, 1,  0, .29,  1,   1,    0]
];
function shotMotion(f){
  const {p,s,d,q,a,hand,side,ball,held}=f;
  if(!/^(shot|pullup|fade|free|hook|layup|reverse|floater|clutch|jelly|release|fake)$/.test(a))return;
  const build=p.build||{},balanceCard=shotBalance[build.animal]||shotBalance.neutral,
    [width,stagger,depth,square,early,sweep,flare,snap]=balanceCard,
    released=a==='release'||(!held&&(a==='jelly'||a==='clutch')&&s.ball?.last===p.id),
    kind=a==='release'?p.prevAct||s.ball?.type||'shot':a,
    fake=a==='fake',isFree=p.shotMotion==='free'||kind==='free'||s.ft?.id===p.id&&p.id!=null,
    lay=kind==='layup',jelly=kind==='jelly',tuck=kind==='clutch'||jelly,
    spin=lay&&p.shotMotion==='clutch',reverse=kind==='reverse',floater=kind==='floater',
    hook=kind==='hook',one=lay||reverse||floater||tuck||hook,
    fade=kind==='fade',drift=kind==='pullup',runner=drift&&p.move==='Drifting jumper',
    post=hook||p.move==='Post fade'||p.move==='Spin fade'||p.move==='Fake to fade',
    turn=p.signature==='pivot'||spin||post&&(p.move==='Spin hook'||p.move==='Spin fade'||p.move==='Fake to fade'||p.move==='Fake to hook'),
    leanBack=fade&&p.signature==='fade',sky=hook&&p.signature==='hook',
    pkg=one&&!hook?(build.moves?.[tuck?'clutch':floater?'float':'lay']||0):0,
    profile=f.form;
  const releaseTime=released?q*(p.span||.42):0,
    u=fake?.78*sin(PI*q):released?mix(p.meter||1,1,ease(0,.12,releaseTime)):q,
    handLine=clamp(u+early*sin(PI*u)),
    comeUp=ease(.21,.49,u),reach=ease(.48,.87,handLine),
    height=(p.y||0)/d.scale, free=+isFree,
    absorb=!isFree&&released?ease(.002,.158,releaseTime)*(1-ease(0,31,height)):0,
    airborne=ease(0,17,height),
    drop=released?sample(shotSettle,clamp(releaseTime/(isFree?.59:.41))):shotSettle[0],
    flex=drop[1], unwind=drop[6],kneeTurn=jelly?-hand:hand,
    packageKnee=[0,1.8,-2.4,.82][pkg]||0, packageRise=[0,1.7,-1.4,.54][pkg]||0,
    // The last ankle starts extending before the center of mass actually
    // leaves the court. For a drifter, the pair plants in a short 1–2.
    gather=ease(.04,.22,u)*(1-ease(.216,.403,u)),
    trail=drift?(released&&abs(f.lateral)>.33?Math.sign(f.lateral):side):hand,
    cut=drift?(runner?1:.62):0,
    stride=one&&!hook?1:hook?.72:cut*.65,
    takeoff=(.94+.06*d.tempoScale)*ease(.195,.452,u),
    toe=ease(.245,.384,u)*(1-.58*free),
    lift=airborne*ease(.29,.56,u),
    sway=lift*(1-ease(.26,.419,releaseTime)),
    hang=lift*reach,
    legDrive=ease(.145,.69,u)*(1-ease(.12,.405,releaseTime))*(1-.9*absorb),
    recoil=(1-ease(.05,.268,releaseTime))*ease(.29,.765,u),
    shelter=tuck?sin(PI*clamp((u-.45)/.5)):0,
    twist=turn?sin(PI*u):0,
    lean=one?0:fade?(leanBack?.235:.164):drift?.076:0,
    setWidth=width*(.84+.16*(profile?.stance||1)),
    fold=(depth+max(.0,d.mass*.95)+stride*1.5)*(isFree?.64:1),
    brace=1-ease(.1,.346,u),
    squat=fold*(.52*brace+.8*gather),
    footBase=6+.48*comeUp,rad=PI/180,
    shoulderOpening=rad*(square*(.58+.32*comeUp)+(hook?(-25+26*reach):reverse?-12:0)),
    loadSide=(drift?-trail*2.4:one?-kneeTurn*2:hand*1.2)*gather;
  // Rotate the firing shoulder toward the basket. The rib cage slides up
  // as the elbow reaches, so tall release points come from the whole body.
  const armRaise=reach*(.55+.45*unwind),basePitch=one?.122:.097;
  f.pitch=.184 + (isFree?.04:.105)*gather +stride*.046*brace
       -comeUp*(.184-basePitch)-.081*armRaise-lean*recoil
       +.072*shelter+drop[0]*.7+packageRise*.014*recoil;
  f.tilt=-(hand*(.049+(sky?.207:hook?.143:.097)*armRaise)-trail*.095*cut*recoil)
        +hand*((profile?.elbow||0)*.08*armRaise+.056*twist);
  f.yaw=-hand*shoulderOpening*(.845+.155*unwind)+hand*(.33*twist+.12*shelter)
       +trail*(.112*cut*(1-armRaise))+hand*rad*(11*unwind-7)*(1-comeUp);
  f.twist=-kneeTurn*(rad*square*(.64+.16*lift)+(hook?.25:0))
          +kneeTurn*(.29*twist-.068*legDrive)-trail*.15*cut*recoil;
  const rise=(3.7*takeoff+armRaise*(isFree?1.68:2.99)+.68*lift)*(isFree?.75:1);
  f.hip=v(loadSide+hand*(.98*reach+1.8*one*recoil)+trail*.85*cut*hang,
          42.24+d.legDelta+rise-squat-max(3.82*absorb,2.8*min(flex,1-airborne))-shelter*1.2,
          -1.46-.42*squat+.9*takeoff+lean*14*armRaise+.78*stride*legDrive);
  f.look=-f.yaw*.47;f.nod=-.10-.096*comeUp+.115*drop[4];f.ear=.31+.24*gather-.18*legDrive;
  const single=one?1:0,forwardKnee=(one?(floater?11:hook?13:17):fade?(leanBack?17:8):0),
    gathered=one?legDrive:0;
  for(const j of [-1,1]){
    const lead=j===kneeTurn,
      forward=lead?forwardKnee+packageKnee+(sky?5:0):one?-5:0,
      running=single*(lead?1:-1), stridePush=legDrive*forward,
      stop=clamp(1-.8*ease(.09,.33,u)),
      elevate=lead?(single*(floater?8:14+packageKnee)+(sky?6:0)+(leanBack?12:fade?4:0)):single*4,
      // Swing leg clears the floor while the support leg extends from
      // ankle to hip. On the return the soles open to receive the floor.
      upLift=lift*(3.4+(lead?.31:1.92)+.10*sweep)
          +elevate*legDrive*(lead?1:lift)+.95*toe
          +max(0,-running)*3*shelter,
      zip=sin(PI*clamp((u-.22)/.71))*sway,
      anchor=(lead?stagger:-stagger)*(.93-.4*comeUp),
      z=anchor+stridePush+hang*(leanBack?5:1.2)+sway*(sweep*(lead?.41:.19)-zip*8.7)
          -shelter*(lead?3:1.8)+(leanBack?4:sky&&!lead?-5:0)*recoil,
      x=j*(setWidth*(1-.29*sway+.07*flex)+twist*(lead?4:-2.2))
         -3.5*cut*trail*legDrive+cut*trail*(stop-.15)*6.1
         +j*(lead?1.46:2.48)*shelter+leanBack*j*5.22*recoil,
      plane=v(j*(.211+.11*single)+.12*trail*cut,.038+.26*lead*gathered,1),
      pitch=-.16*toe-.24*lift-.15*zip+(lead?.14:0)*legDrive+flex*.056,
      toeAngle=f.twist*.51+j*(.127+.035*d.mass)+cut*trail*.102*(1-reach);
    f.foot(j,v(x,footBase+upLift,z),pitch,toeAngle,1,plane);
  }

  // Carry the elbow on the same side of the wrist arc throughout the lift.
  // For an underarm scoop the elbow leads back; as the palm comes over eye
  // level that same bend plane turns toward the front of the body.
  function cradle(j,goal,extra=0){
    const ray=sub(goal,f.shoulder(j));
    return unit(v(j*(.24+(one?.09:0)+extra),
      -max(.52,ray.z*.055),ray.y*.054));
  }
  const loaded=ease(.0,.127,u),
    start=held&&ball?ease(18,45,ball.y):0,
    toss=(floater?1.14:hook?1.2:one?.93:1),
    folded=ease(-.011,snap*toss*.82,releaseTime),
    bend=one?drop[2]:Math.max(drop[2],.96*ease(-.039,.05,releaseTime)),
    releaseHeight=profile?.release||0,
    elbow=profile?.elbow||0,
    handWide=one?4.1+(pkg===2?2.3:0):2,
    handed=hand*(hook?1.87:.37+elbow*.2),
    target=v(handed/d.scale,112+(one?packageRise:releaseHeight/d.scale),1.03/d.scale),
    // At the instant the ball leaves the fingertips, the shooting player
    // can still be moving under the rim. Carry the physical departure point
    // into the wrist path even on a very early release or an underhand scoop.
    origin=released&&s.ball?.last===p.id&&s.ball.kind==='shot'&&
        Number.isFinite(s.ball.x0+s.ball.y0+s.ball.z0)&&releaseTime<.114
        ?d.relative(v(s.ball.x0,s.ball.y0,s.ball.z0)):null,
    contact=held&&ball?ball:origin?blend(origin,target,ease(0,.114,releaseTime)):target,
    high=ease(69,109,contact.y),
    retreat=ease(one?.098:isFree?.34:.184,one?.38:.44,releaseTime),
    highPalm=v(hand*(hook?-.31:one?.03:.16+elbow*.22),-.9,one?-.386:-.49),
    lowPalm=v(hand*(.81+elbow*.15),-.31-shelter*.44,-.46),
    normal=unit(blend(lowPalm,highPalm,ease(.05,.91,high))),
    // When a defender forces the ball high and away, extend the shooting
    // arm on its own line instead of shrugging the guide shoulder unnaturally.
    armLength=f.shoulder(hand),
    stretchShot=ease(d.arm+1,d.arm+9,norm(sub(contact,armLength))),
    outside=unit(blend(normal,unit(sub(armLength,contact)),stretchShot*.91)),
    pad=.39/d.scale+2.6,contactWrist=add(contact,outside,pad);
  if(!released){
    const elbowPath=cradle(hand,contactWrist,elbow*.19);
    f.swing(hand,v(hand*(handWide+5),-20+6*loaded,15+loaded*3),
      v(hand*.12,-.61,.83),.85,1,v(hand*.62,-.8,-.67));
    if(held)f.grab(hand,ball,outside,start,.93,elbowPath);
    else f.arm(hand,contactWrist,mul(outside,-1),.93,1,elbowPath);
  }else{
    const between=unit(v(hand*(hook?.27:-.11),hook?.94:one?.84:.9,
         hook?.25:one?.55:.435-.102*(profile?.follow||0))),
      elbowPath=add(armLength,between,d.arm*.982),
      soft=add(armLength,v(hand*(4+handWide),one?-9:-5,one?21:24)),
      glide=unit(blend(v(-hand*.15,.91,.4),
         v(-hand*(hook?.78:.26),one&&!floater?.44:-.86,.72),folded)),
      tip=blend(glide,v(hand*.14,-.88,.48),retreat),
      leadWrist=blend(blend(contactWrist,elbowPath,bend),soft,retreat),
      plane=cradle(hand,leadWrist,.055*retreat);
    f.arm(hand,leadWrist,tip,.86+.09*folded-.24*retreat,1,plane);
  }
  // Guide side. Two hands on the ball through the pickup, followed by
  // separation before the push. Throw a counterweight on single-foot shots.
  const guide=-hand, thumbInside=unit(v(-hand*.95,-.035,-.26)), guideGoal=add(contact,thumbInside,pad),
    peel=one?ease(.268,.583,u):ease(.47,.775,handLine),
    lower=drop[4], counter=hook?.88:reverse?1.2:one?1:.1,
    guideLift=(hook?4:one?-2:17)+(profile?.follow||0)*6+(pkg===1?2:0),
    shield=v(guide*(flare*.55+counter*7+twist*5+cut*2+8*shelter),
        guideLift-4*shelter-3*counter,23-counter*9-9*twist-6*packageRise*.3),
    low=v(guide*(9+2*post),-19,8),
    pickup=v(guide*(flare*.13-2.8-5*ease(.012,.26,u)),-9,18),
    retract=blend(shield,low,lower),
    floatArm=blend(pickup,retract,peel),
    guideOpen=.92-.15*lower,
    guidePole=cradle(guide,add(f.shoulder(guide),floatArm),.23+.45*counter),
    guideContact=(1-peel)*(held?ease(27,56,ball.y):0)*(fake?ease(0,.21,q)*(1-ease(.77,1,q)):ease(.014,.254,u));
  f.swing(guide,floatArm,v(hand*.46,.18+.69*(1-counter)-lower,.53),guideOpen,1,guidePole);
  if(guideContact)f.grab(guide,ball,thumbInside,guideContact,guideOpen,cradle(guide,guideGoal,.22));
}


// Lower-body timing for a single lift, in degrees. Each frame specifies
// pelvis altitude and forward offset, spine pitch/bank, chest/hip yaw,
// lead then trail thigh pitch, knee flexion and ankle extension. The
// last three entries trace the balancing wrist from its own shoulder.
// The planted knee extends as the other knee loads, not in phase.
const skyPages={
  take:[
   [40, -2, 19,  1,  5,-7,  30, 76, 8, 39, 64, 0, -12,-13,12],
   [34, -5, 26, -3, 11,-8,  62,114,25, 49, 94, 7, -10,-11,18],
   [39, -2, 18, -5, 15,-9,  73,125,37, 31, 68,24, -13, -1,22],
   [45,  0,  7, -6, 16,-7,  80,132,39,  5, 32,42, -18,  9,20],
   [46,  1,  1, -7, 13,-3,  80,130,40,-13, 34,48, -22, 10,15],
   [46,  2, -4, -7,  6, 1,  73,120,38,-18, 54,48, -25,  7, 7],
   [46,  2, -7, -6, -1, 5,  60,104,33,-16, 74,44, -26,  2,-3],
   [46,  1, -6, -6, -8, 7,  49, 87,26, -9, 83,38, -24, -5,-9],
   [46,  0, -1, -5,-13, 6,  39, 68,21,  2, 81,32, -21,-12,-12],
   [45,  0,  6, -4,-16, 4,  34, 52,17, 14, 70,26, -17,-17,-11],
   [45,  0, 10, -2,-11, 2,  31, 46,12, 23, 58,17, -14,-20,-8]
  ],
  // Step-close. The first foot brakes a long stride while the other
  // catches up in front. The feet leave close together after extension.
  split:[
   [40,-2,19, 1, 5,-7, 48, 65, 0, 20, 61,14,-12,-13,12],
   [35,-6,24, 2, 4, 8, 63, 96, 0, 37, 91,10, -9,-12,18],
   [35,-4,22,-2,11, 4, 61,101, 7, 48,100,17,-12, -3,21],
   [42, 1,12,-4,17,-6, 44, 68,29, 23, 59,31,-15,  9,20],
   [47, 2, 2,-6,19,-9, 36, 51,44,  4, 38,42,-21, 15,15],
   [47, 3,-5,-7,16,-8, 39, 66,47, -7, 48,46,-23, 12,10],
   [46, 3,-8,-6, 7,-4, 44, 83,39,-15, 62,41,-25,  3, 4],
   [46, 1,-5,-6,-2, 3, 48, 89,28,-10, 73,36,-24, -6,-6],
   [46, 0, 2,-4,-9, 8, 45, 80,20,  1, 73,29,-20,-14,-7],
   [45, 0, 6,-3,-12,6, 39, 59,15, 12, 65,23,-16,-18,-8],
   [45, 0,10,-2,-11,2, 31, 46,12, 23, 58,17,-14,-20,-8]
  ],
  power:[
   [40,-2,19, 1, 5,-7,  36, 71, 4, 31, 74, 5, -12,-13,12],
   [33,-6,25, 1, 4,-4,  55,108, 3, 48,106, 7, -10,-14,14],
   [33,-6,24, 1, 3,-4,  55,105, 5, 46,103, 9,  -9,-10,17],
   [39,-3,14, 0, 1,-3,  41, 76,20, 31, 76,24,  -7, -4,20],
   [45,-1, 4,-1,-1,-2,  22, 43,36, 11, 44,39,  -11,  6,21],
   [47, 0,-1,-1,-2, 0,  10, 28,46, -4, 30,46,  -15, 14,16],
   [47, 1,-5,-1,-3, 2,   5, 41,42,-12, 39,46,  -19, 14,11],
   [47, 1,-5,-1,-3, 3,  11, 59,39, -8, 58,41,  -22,  7, 6],
   [46, 1,-1,-1,-2, 3,  19, 69,33,  1, 66,35,  -21, -5, 1],
   [45, 0, 6,-1,-1, 2,  26, 66,26, 13, 64,31,  -18,-15,-5],
   [45, 0,10,-2,-11,2,  32, 53,19, 23, 59,20, -14,-20,-8]
  ],
  back:[
   [40,-2, 18,-2, 7,-5,  31, 77, 6, 40, 66, 3, -10,-13,12],
   [35,-4, 23,-3,12,-5,  56,112,18, 50, 91, 6, -11,-10,15],
   [39,-2, 17,-5,18,-3,  74,129,28, 38, 77,21, -12, -3,18],
   [43, 0, 10,-6,21, 1,  81,134,35, 18, 57,34, -17,  4,19],
   [45, 1,  4,-6,16, 4,  79,132,39,  8, 48,40, -22,  8,14],
   [46, 1,  1,-6, 8, 5,  70,127,37,  2, 52,42, -26, 10, 6],
   [46, 0, -1,-7, 0, 6,  59,119,35,  4, 67,37, -27,  9,-3],
   [46, 0, -6,-7,-6, 7,  42,106,34, 12, 78,33, -24,  4,-8],
   [46, 0,-11,-6,-9, 7,  28, 90,31, 22, 84,31, -20, -2,-9],
   [45, 1,-12,-4,-9, 4,  24, 72,27, 27, 75,25, -19, -8,-8],
   [45, 1, -9,-3,-6, 3,  27, 55,20, 30, 58,17, -14,-15,-5]
  ],
  // The trail foot first swings under the pelvis, then the elbows
  // unload the rim. Forward momentum persists after the release.
  swing:[
   [45, 0, 10,-2,-11, 2, 31,46,12,23,58,17, -14,-20,-8],
   [45, 2,  7,-3,-11, 3, 34,44,10,25,50,13, -14,-20,-6],
   [44, 4,  1,-4,-10, 4, 40,43, 6,28,42,10, -15,-19,-3],
   [43, 6, -7,-4, -9, 5, 48,46, 1,32,39, 6, -16,-17, 2],
   [43, 7,-13,-4, -7, 5, 54,53,-2,35,38, 5, -17,-14, 7],
   [43, 7,-15,-3, -5, 4, 56,62, 0,36,43, 7, -17,-11,11],
   [43, 6,-12,-2, -3, 2, 53,69, 4,35,51,11, -16, -9,15],
   [44, 4, -7,-1, -2, 1, 48,74, 9,33,60,15, -15, -9,17],
   [44, 1,  1, 0,  0, 0, 42,73,14,29,63,19, -14,-11,17],
   [43,-1,  8, 1,  2,-1, 35,64,15,27,58,17, -13,-14,15],
   [41,-2, 14, 1,  3,-1, 34,58, 9,26,54,11, -11,-17,13]
  ],
  rise:[
   [38,-4, 16, 0,  2, 0, 40, 78, 3,39, 81, 5,-19, -8,13],
   [33,-6, 24,-2,  0,-2, 56,102, 3,49,102, 6,-16, -8,15],
   [40,-2, 13,-5, -6,-3, 43, 77,16,30, 76,19,-12,  4,17],
   [45, 0,  6,-7,-12,-2, 33, 54,32,11, 50,38, -8, 14,16],
   [46, 1,  4,-8,-16, 1, 33, 53,39, 0, 47,45, -6, 19,13],
   [46, 2,  2,-8,-17, 3, 35, 62,40,-4, 61,44, -9, 16, 9],
   [46, 2,  1,-7,-12, 4, 36, 74,37,-1, 74,39,-15, 10, 7],
   [46, 1,  2,-5, -6, 4, 35, 78,32, 6, 78,32,-20,  3, 7],
   [45, 0,  6,-3,  0, 2, 34, 72,24,14, 72,24,-20, -4, 9],
   [44,-1, 10,-1,  3, 1, 31, 59,18,21, 56,18,-17,-11,11],
   [42,-2, 15, 0,  4, 0, 34, 58, 6,28, 60, 9,-13,-15,12]
  ]
};
const skyRad=PI/180;
// Signed angular chains are converted to endpoints for the common solver.
// The knee guide travels with the thigh through the turn, never directly
// below its hip. During loading the ground foot stays at floor height.
function skyLeg(f,j,thigh,flex,ankle,spread,yaw,lock=0,anchor=0){
  const {d,hip}=f, a=thigh*skyRad,b=a-flex*skyRad;
  const x=j*(7.35*d.pelvis+spread),z=sin(a)*d.thigh+sin(b)*d.shin;
  const heel=add(hip,turn(v(x,-cos(a)*d.thigh-cos(b)*d.shin,z),yaw));
  const pole=turn(v(j*(.15+spread*.023),sin((a+b)*.5),cos((a+b)*.5)),yaw);
  heel.y=mix(heel.y,6-anchor,lock);
  f.foot(j,heel,-ankle*skyRad,j*(.12+.022*spread)+yaw,1,pole)
}
function skyChassis(f,r,h,anchor=0){
  f.hip=v(0,r[0]+f.d.legDelta-anchor,r[1]);
  f.pitch=r[2]*skyRad;f.tilt=h*r[3]*skyRad;
  f.yaw=h*r[4]*skyRad;f.twist=h*r[5]*skyRad;
}
function skyPalm(f,j,target,bias,weight=1,open=.9){
  const radial=unit(sub(f.shoulder(j),target));
  const normal=unit(add(radial,bias));
  f.grab(j,target,normal,weight,open)
}
// Approach, timing offset, depth of compression, drive-knee pitch,
// trail-leg curl, arm sweep and rotation. Angles are signed and all
// entries describe the dominant side. Mirror at the point of use.
const skyApproach={
  cheetah: ['stride', .132,-1.6,  3, -8,  2, -6],
  fox:     ['stride', .093,-1.2, 10,  8,  5,  9],
  unicorn: ['stride', .041,-1.7, -9, -3,  8,-11],
  bulldog: ['split',  .084, .52,  3,  9, -3,  6],
  rabbit:  ['split',  .162,1.24, 18, 17,  7, 14],
  goat:    ['stride', .082, .96, 12, 19, 12,  7],
  tiger:   ['split',  .015, .76, 11, 14,  6,-13],
  jaguar:  ['stride', .156, .64,  8, 16, 10, 12],
  bison:   ['split', -.092,1.15, -1,  3, -3, -9],
  hawk:    ['split',  .068,-1.5, -5,  8,  4, -6],
  lion:    ['stride', .049,1.21,  7,  5, 14, -9],
  flamingo:['stride', .087,-1.9,-17, -7,  6, -4],
  eagle:   ['split', -.094, .34, -9, -9, -6,  7],
  panther: ['split',  .064, .45,  8, -7,  3, -6],
  lynx:    ['stride', .104,-.46, -4, 11,  8,-13],
  stag:    ['stride', .065,-.87,  6, 18, 11, 11],
  bear:    ['set',   -.076,1.05, -3, -7,  3,  6],
  elephant:['set',   -.119,1.51, -8, -6, -8,  4],
  wolf:    ['split',  .038,-.78, 12, 13,  4,  9],
  boar:    ['split',  .118,2.21, 15,  9, -9, 13],
  gorilla: ['set',   -.105,2.16, -4,  1, -7, -5],
  panda:   ['set',   -.143, .83,-10, -8, -6,  8],
  crane:   ['stride', .032,-1.8,-12,-11, 10, 12],
  leopard: ['split',  .055,1.12, 13, 16,  4,-14],
  giraffe: ['stride', .042,-2.4,-21,-13, 12, -4]
};
function skyStyle(f){
  const animal=f.p.build?.animal;
  return typeof animal==='string'&&Object.hasOwn(skyApproach,animal)?skyApproach[animal]:
    f.d.role===4?skyApproach.bear:f.d.role>=2?skyApproach.panther:skyApproach.fox;
}
// Retiming is nonlinear. Keep first contact, the timed finish and the
// hand-off to the rim exact even if the gather is a beat early or late.
function skyTiming(q,rate){return q+1.7*rate*q*(1-q)*(1-.74*q)}
function skyDunk(f){
  const {a,p,s,q,d,hand:h,ball,held}=f,alley=a==='alley',
    style=p.dunkStyle||'tomahawk',back=style==='reverse',wheel=style==='windmill',
    [method,rate,dip,liftKnee,curl,sweep,rotate]=skyStyle(f),
    two=style==='two'||style==='lob',power=!alley&&(p.move==='Standing dunk'||method==='set'),
    split=!power&&!alley&&method==='split',highSet=power&&style==='lob',
    curve=power?'power':split?'split':back?'back':'take',
    // A lob recipient is already in flight. Start at the reach rather
    // than replaying a ground plant after meeting the pass.
    u=alley?.31+.69*skyTiming(q,.5*rate):skyTiming(q,highSet?.236:rate),r=sample(skyPages[curve],u),
    lift=Math.max(0,(p.y||0)/d.scale),load=alley?0:1-ease(.048,highSet?.285:power?.383:split?.353:.296,u),
    anchor=min(19,lift)*load,swell=sin(PI*u)**2,
    profile=catalog()?.finishPose?.(p.build)||{wind:0,trail:0,turn:0,tuck:0},
    turnOut=profile.turn*swell,tuck=profile.tuck*swell,wind=profile.wind*swell,trail=profile.trail*swell,
    wheelSweep=wheel?sin(PI*ease(.09,.9,u)):0,
    compress=alley?0:sin(PI*ease(0,power?.375:split?.334:.25,u)),
    punch=ease(.09,.41,u)*(1-ease(.54,.89,u)),
    drift=ease(.193,.58,u)*(1-ease(.62,.96,u)),
    twist=rotate*skyRad*(.49*compress+.83*punch-.33*drift);
  // The hips take the first load, followed by the shoulders. Delay the
  // trail heel, then let it fold behind the body over the crest.
  r[0]-=dip*compress;r[1]-=.73*dip*compress;r[2]+=2.43*dip*compress;
  r[6]+=liftKnee*punch;r[7]+=.61*liftKnee*punch;
  r[9]-=.37*curl*drift;r[10]+=.59*curl*drift;
  r[8]+=curl*.29*punch;r[11]+=curl*.38*punch;
  r[12]-=.54*sweep*punch;r[13]+=sweep*(punch-.64*drift);
  r[14]-=.39*sweep*drift;
  if(back&&split){
    const rotation=ease(.21,.69,u),reverse=sample(skyPages.back,u);
    for(const i of [1,2,3,4,5,12,13,14])r[i]=mix(r[i],reverse[i],rotation)
  }
  skyChassis(f,r,h,anchor);
  // The driving shoulder trails the hip on the wind-up, then catches
  // up as the elbow opens. The opposite arm checks this rotation.
  f.pitch-=wind*.3+wheelSweep*.067;
  f.yaw+=h*(turnOut+.33*wheelSweep+twist);
  f.twist-=h*(turnOut*.64+twist*.46);
  f.tilt-=h*(tuck*.22+wheelSweep*.083);
  f.look=h*(back?-.28*swell:-.54*f.yaw*h);
  f.nod=-.14-.11*swell+.24*ease(.79,1,u);
  f.hip.x+=h*(wind*5-tuck*3);
  const cue=s.impact?.kind==='poster'&&p.id===s.impact.actor?s.impact:null;
  if(cue){
    const reaction=sin(PI*ease(0,.199,cue.t)),other=s.p?.[cue.victim],
      away=other?clamp(-d.relative(other).x/23,-1,1):h;
    f.tilt+=away*.105*reaction;f.hip.x+=away*2.2*reaction;
    f.twist+=away*.116*reaction;
  }
  const common=(power?4.6:split?3.1:1.9)+wheelSweep*1.3+.8*d.mass,
    frontPlant=power?1-ease(.137,.256,u):split?1-ease(.155,.241,u):1-ease(.043,.144,u),
    lastPlant=power?frontPlant:split?1-ease(.125,.204,u):1-ease(.096,.221,u);
  skyLeg(f,h,r[6]+22*tuck,r[7]+18*tuck,r[8],common+3*tuck,f.twist,
    alley?0:frontPlant,anchor);
  skyLeg(f,-h,r[9]-16*trail,r[10]+19*trail,r[11],common+4*trail,f.twist,
    alley?0:lastPlant,anchor);
  // The free arm first protects the gather and then opens across the body.
  const free=v(h*(r[12]-8*wheelSweep-.7*wind),r[13]+wind*39-10*wheelSweep,r[14]-trail*25);
  f.swing(-h,free,unit(add(free,v(-h*4,-5,8))),.77,1,v(-h*.58,-.85,-.32));
  const toward=back?-1:1;
  f.swing(h,v(3*h,2+u*28,16*toward),v(-h*.2,1,toward*.4),.83,1,v(h*.49,-.23,-.81*toward));
  if(!held||!ball)return;
  const above=ease(.42,.83,u),bend=ease(.76,.97,u);
  skyPalm(f,h,ball,v(h*(two?.53:.14),.09-bend*.22,-toward*(.26+above*.12)),1,.83+.15*bend);
  const guide=two?1:alley?(1-ease(.05,.37,q))*.93:(1-ease(.046,wheel?.19:.32,u))*.43;
  if(guide>.001)skyPalm(f,-h,ball,v(-h*.63,.01,-.33*toward),guide,.86);
}
function skyHang(f){
  const {p,d,q,hand:h}=f,[,rate,,liftKnee,curl,sweep]=skyStyle(f),
    u=skyTiming(clamp(q/.88),rate*.68),r=sample(skyPages.swing,u),
    back=p.dunkStyle==='reverse',two=p.dunkStyle==='two'||p.dunkStyle==='lob',
    facing=back?-1:1,unload=ease(.52,.88,u),lift=max(0,(p.y||0)/d.scale);
  skyChassis(f,r,h);
  f.pitch*=facing;f.hip.z*=facing;
  if(two){f.yaw*=.35;f.tilt*=.23}
  f.nod=mix(.13,-.17,unload);f.look=h*.08*(1-unload);
  const swing=sin(PI*u),drive=sin(PI*ease(.04,.93,u));
  r[6]+=.39*liftKnee*drive;r[7]+=.22*liftKnee*swing;
  r[9]+=.22*liftKnee*drive;r[10]+=.44*curl*swing;
  r[12]-=.38*sweep*drive;r[13]+=.7*sweep*swing;
  skyLeg(f,h,r[6]-(back?23:0)*swing,r[7],r[8],2.8,f.twist);
  skyLeg(f,-h,r[9]-(back?24:0)*swing,r[10],r[11],2.6,f.twist);
  // Load the shoulders under the rim, then push away. Leave the wrists
  // located in world space while the shirt and feet swing underneath.
  const pendulum=sin(PI*ease(0,.68,q));
  f.hip.y-=4.2*pendulum;f.hip.z+=facing*(2.94*drive-2.1*unload);
  f.yaw-=h*pendulum*(two?.08:.184);f.tilt+=h*pendulum*(two?.022:.077);
  const rim=d.relative(v(p.team?5.25:88.75,9.94,0)),radius=.784/d.scale;
  for(const j of [-1,1]){
    const lead=j===h;
    if(!lead&&!two){
      const wrist=v(h*r[12],r[13],facing*r[14]);
      f.swing(j,wrist,unit(add(wrist,v(0,-8,3))),.7,1,v(j*.61,-.84,-.38));continue
    }
    const offset=clamp(j*(two?7.6:6.45)-rim.x,-radius*.95,radius*.95);
    const target=v(rim.x+offset,rim.y-2.49,rim.z-facing*sqrt(max(0,radius*radius-offset*offset))),
      end=add(f.shoulder(j),v(j*13,-15,14));
    // Peeling off the bar is a circular sweep rather than a straight
    // collapse. The fingers open before the wrists accelerate downward.
    const w=ease(.52,1,u),arc=sin(w*PI);
    const wrist=blend(target,end,w);
    wrist.x+=j*7*arc;wrist.z+=arc*(back?-3:9);wrist.y+=arc*3;
    f.arm(j,wrist,unit(v(j*.07,1-1.72*w,.45*facing+.71*arc)),.35+.55*ease(.38,.68,u),1,v(j*.62,-.41,-.73*facing));
  }
}

// Defensive jump, catch or deflection. At close range use the current
// body-to-ball vector to place the hand, then allow a separate wrist arc
// to finish the strike. A grab keeps the ball constraint through landing.
function skySecure(f,h,elapsed,weight=1){
  const {held,ball:target}=f;
  if(!held||!target)return;
  const tuck=ease(.06,.26,elapsed),help=ease(.03,.205,elapsed),
    protect=1-ease(.32,.54,elapsed),close=ease(.23,.37,elapsed);
  for(const j of [-1,1]){
    const lead=j===h,near=j*target.x>-4,reach=lead?1:help;
    const seam=unit(v(j*(.61+.26*tuck),.27-.58*tuck,-.65)),
      line=unit(sub(f.shoulder(j),target));
    f.grab(j,target,blend(line,seam,.81*tuck),reach*weight*(near||lead?1:protect),.85-.18*close,v(j*.68,-.81,-.32));
  }
}
function skyJump(f){
  const {p,s,d,a,q,ball,held,b}=f,block=a==='block',
    impact=block&&s.impact?.kind==='block'&&s.impact.actor===p.id?s.impact:null,
    kind=impact?.style,tip=impact?.angle||p.blockStyle,elapsed=impact?.t||0,
    reach=p.blockTarget&&Number.isFinite(p.blockTarget.x+p.blockTarget.y+p.blockTarget.z),
    // The read is sampled before the ball advances. Track its newest
    // position as the arms rise, without chasing an unrelated loose ball.
    readPoint=block&&reach?d.relative(p.blockTarget):ball,
    follow=!impact&&block&&reach&&ball&&b.who!==p.id?
      ease(.055,.219,q)*(1-ease(19,41,norm(sub(ball,readPoint)))):0,
    point=impact?d.relative(impact):follow?blend(readPoint,ball,follow):readPoint,
    h=impact?.strike||p.reachSide||f.side,support=f.hand,
    [,rate,dip,liftKnee,curl,sweep,twist]=skyStyle(f),beat=skyTiming(q,.65*rate),
    chase=p.leap==='chase'||kind==='chase'||tip==='chase',
    snag=p.leap==='snatch'||kind==='snatch',
    lob=!block&&b.kind==='lob'&&b.to===p.id,
    miss=block?ease(.49,.78,q):ease(.58,.83,q),drop=impact?ease(.014,kind==='pin'?.189:.18,elapsed):miss,
    extension=lob?.53+.47*ease(0,.132,q):ease(.008,.261,q),drive=extension*(1-drop),
    read=point?clamp(point.x/31,-1,1):0,
    over=point?clamp((point.z-8)/32,-1,1):0,
    high=point?ease(58,96,point.y):1,
    r=sample(skyPages.rise,beat),lift=max(0,(p.y||0)/d.scale),
    anchor=lob?0:min(15,lift)*(1-ease(.018,.25,q));
  const loadLeg=lob?0:sin(PI*ease(0,.241,beat)),
    jump=ease(.107,.348,beat)*(1-ease(.436,.81,beat));
  r[0]-=.77*dip*loadLeg;r[2]+=1.2*dip*loadLeg;
  r[4]+=twist*.45*jump;r[6]+=liftKnee*.46*jump;r[7]+=liftKnee*.28*jump;
  r[10]+=.54*curl*jump;r[13]+=.53*sweep*jump;
  skyChassis(f,r,support,anchor);
  // Lean from the hips rather than spinning around the blocking arm.
  const contest=ease(.028,.26,q)*(1-ease(.49,.84,q)),rake=impact?sin(PI*ease(.008,.34,elapsed)):0;
  f.hip.x+=read*2.9*drive;f.hip.z+=over*3.25*drive;
  f.pitch+=drive*(over*.23+.13*(1-high))+.17*rake*(kind==='stuff'?1:.5);
  f.tilt+=read*.203*drive;
  f.yaw+=read*.207*drive+h*.2*rake;
  f.nod=-.15*high*extension+.14*drop;
  f.look=.27*read*drive-.45*f.yaw;
  if(!block){f.yaw*=.58;f.tilt*=.61}
  const lateral=chase?3:1,load=lob?0:1-ease(.083,.185,q);
  skyLeg(f,support,r[6]+(chase?25:6)*contest,r[7]+(chase?29:4)*contest,r[8],3.6+contest*lateral,f.twist,load,anchor);
  skyLeg(f,-support,r[9]-(chase?12:0)*contest,r[10]+(chase?13:0)*contest,r[11],3.9,f.twist,load,anchor);
  for(const j of [-1,1]){
    const lead=j===h,dual=snag||!block||tip==='pin',
      // The near arm sweeps from the hip to a soft target around the
      // release. If a jump is mistimed both hands still finish the arc.
      apex=v(j*(dual?2:4),29*high+4,12+14*(1-high)),base=v(j*9,-15,15),
      lifted=blend(base,apex,extension);
    // Both palms lead an undecided read. Transfer the reach gradually
    // across the chest before committing to one arm at the apex.
    const commit=impact?1:ease(.191,.323,q),
      favor=mix(dual?.97:.54+.19*j*read,lead?1:0,commit),
      seek=blend(lifted,v(j*9,-16,12),drop),
      balance=blend(v(-j*r[12],r[13],r[14]),seek,(dual?.91:.16)*(1-ease(.34,.68,q)));
    let swing=blend(balance,seek,favor),contact=mix(dual?.89:.067,1,favor);
    let tipVector=unit(v(.32*j,.98-1.72*drop,.68));
    if(impact&&lead&&kind!=='snatch'){
      const across=kind==='chase'||kind==='left'||kind==='right',
        hit=ease(0,.135,elapsed),recoil=ease(.128,.32,elapsed),
        end=kind==='pin'?v(j*5,18,19):across?v(-j*13,4,26):v(-j*9,-10,26);
      swing=blend(swing,end,hit*(1-recoil));
      tipVector=unit(v(-h*(.25+.6*hit),.78-1.66*hit,.74));
    }
    f.swing(j,swing,tipVector,.72+.28*drive,1,v(j*.62,-.52,-.65));
    if(!point||held)continue;
    // Reaching along a ray prevents discontinuities as a fake crosses
    // the guard's outside shoulder. Preserve the natural arm length.
    const pointWeight=impact?1-ease(.004,kind==='pin'?.118:.096,elapsed):drive*(block?.3+.7*ease(.15,.33,q):1);
    if(pointWeight*contact>.005){
      const target=v(point.x,point.y,point.z);
      if(!impact&&block){target.y-=4.5*(1-ease(.23,.38,q));target.z-=2.8;target.x+=j*3.5}
      if(impact){
        const w=ease(0,.124,elapsed);
        if(kind==='stuff'){target.y-=w*20;target.z+=w*4}
        else if(kind!=='pin'){target.x-=h*w*10;target.y-=w*5;target.z+=w*3}
      }
      if(!block&&q<.24)target.y=max(target.y,99);
      skyPalm(f,j,target,v(j*(dual?.39:.05),.04,-.05),contact*pointWeight,.99);
    }
  }
  if(held){
    const gather=b.gather?.t??.14,catchAge=kind==='snatch'?elapsed:.145+ease(.45,.83,q)*.205;
    f.yaw+=h*ease(.09,.221,catchAge)*.29*(1-ease(.37,.54,catchAge));
    f.pitch+=.107*ease(.15,.28,catchAge);
    skySecure(f,kind==='snatch'?h:f.hand,catchAge,kind==='snatch'?1:ease(-.021,.122,gather));
  }
}
// Ground impact starts with a wide base. The torso keeps descending
// after the toes meet the court, then rises as the next stride starts.
const skyBrake=[
 [43,-1,10, 2,-2,15,-10,17],
 [41,-2,13, 3,-4,16,-13,16],
 [38,-4,18, 4,-6,18,-16,14],
 [35,-5,23, 5,-6,20,-17,10],
 [34,-6,25, 4,-5,21,-16, 7],
 [35,-5,24, 3,-4,21,-15, 5],
 [37,-4,21, 2,-3,19,-15, 5],
 [39,-3,17, 1,-2,16,-16, 7],
 [41,-2,13, 0,-1,13,-17, 8],
 [42,-1,11, 0, 0,10,-18, 9],
 [43, 0, 9, 0, 0, 9,-19,10]
];
function skyLand(f){
  const {p,d,s,q,hand:h,held}=f,hang=p.prevAct==='hang',
    [,rate,dip]=skyStyle(f),u=skyTiming(q,.84*rate),r=sample(skyBrake,u),rise=ease(.46,1,u),
    bend=sin(PI*u),impact=s.impact?.actor===p.id&&s.impact.kind==='block'?s.impact:null,
    weight=1-rise*ease(1.2,5,f.speed),lift=max(0,(p.y||0)/d.scale);
  f.hip=v(h*1.63*bend,r[0]+d.legDelta-((hang?2.6:1.1)+.66*dip)*bend,r[1]);
  f.pitch=(r[2]+d.mass*3*bend)*skyRad;f.tilt=h*r[3]*skyRad;
  f.yaw=h*r[4]*skyRad;f.twist=-f.yaw*.33;f.look=-f.yaw*.66;
  f.nod=-.08*bend+.08*rise;
  for(const j of [-1,1]){
    const lead=j===h,plant=lead?.18:.33;
    f.foot(j,v(j*(11.2+1.5*d.mass+.57*d.role),6+(1-ease(0,plant,u))*(lead?.71:2.3),
      lead?5:-3),-.28*(1-ease(0,plant,u)),j*.23,weight,v(j*.35,0,1));
    const arm=v(j*r[5],r[6]+(lead?2:-1)*bend,r[7]);
    if(!held||j!==h)f.swing(j,arm,unit(v(j*.59,-.83,.53)),.76,weight,v(j*.4,-.83,-.61));
  }
  if(!held&&p.prevAct==='release'){
    f.swing(h,v(-h,19,22),v(-h*.13,-.8,.7),.88,1-ease(.01,.79,u),v(h*.26,-.65,.7));
  }
  if(held&&impact?.style==='snatch'&&impact.t<.54){
    skySecure(f,impact.strike,impact.t,1-ease(.4,.54,impact.t))
  }else if(held&&f.ball&&f.ball.y>25){
    skyPalm(f,h,f.ball,v(h*.3,.54,-.25),1-ease(.72,1,u));
  }
}


// The far leg catches the retreat before the player returns weight to
// both feet. Poster victims go low enough to brace with an open palm.
const skyBuckle=[
 // hip x y z, pitch bank turn, inside shin y,z, outside shin y,z,
 // near wrist xyz, trail wrist xyz
 [ 0,39,-2, 13, 0,-4, 6, 4, 6,-1, 12,  4,18, -13,  5,17],
 [ 1,39,-2,  1, 2,-8, 8, 9, 6,-1, 13,  7,16, -14, 10,16],
 [ 3,38,-1,-12, 6,-9,10,15, 7, 2, 16, 10,13, -17, 14,14],
 [ 5,36,-2,-19,10,-8,10,21, 8, 8, 19, 10, 7, -19, 16,11],
 [ 7,32,-3,-23,14,-4, 8,23, 7,15, 22,  5, 1, -22, 15, 9],
 [ 8,26,-5,-22,19, 2, 6,24, 6,21, 22, -7,-5, -24, 13, 9],
 [ 7,19,-7,-17,24, 9, 6,22, 6,25, 17,-18,-9, -24, 10,11],
 [ 5,13,-8,-10,28,17, 6,19, 6,26, 11,-26,-9, -22,  7,15],
 [ 4,10,-8, -4,29,23, 6,15, 6,25,  7,-29,-8, -19,  4,19],
 [ 3,11,-7,  4,25,25, 6,12, 6,22,  6,-29,-7, -15,  1,21],
 [ 2,14,-6, 16,20,24, 6, 8, 6,18,  7,-28,-5, -10, -2,22],
 [ 1,19,-6, 27,15,21, 6, 4, 6,15,  9,-26,-3,  -7, -4,22],
 [ 0,25,-5, 33,10,16, 6, 0, 6,11, 11,-23, 1,  -7, -7,20],
 [ 0,31,-4, 32, 6,11, 6,-3, 6, 8, 12,-20, 4,  -7,-10,16],
 [ 0,36,-2, 25, 3, 6, 6,-4, 6, 6, 11,-18, 7,  -8,-13,13],
 [ 0,40,-1, 17, 1, 3, 6,-4, 6, 5, 10,-18,10,  -9,-16,11],
 [ 0,42, 0, 10, 0, 1, 6,-3, 6, 4,  9,-18,10,  -9,-18,10]
];
const skyDenied=[
  [45, 0,  4,-5,-11, 3, 44,78,23,  8,68,30, -17,  5,15],
  [45, 0, -2,-3, -8, 2, 48,82,23, 11,67,28, -18,  7,13],
  [44, 0,-10, 1, -3, 1, 51,81,22, 16,65,24, -21,  8,10],
  [43, 0,-15, 4,  5,-2, 53,79,20, 22,61,21, -24,  9, 6],
  [43,-1,-16, 6, 11,-5, 52,74,16, 29,58,18, -26,  7, 3],
  [43,-2,-12, 7, 13,-6, 48,69,12, 32,57,14, -27,  3, 1],
  [42,-3, -6, 6, 11,-6, 43,63, 7, 32,58, 8, -26, -2, 0],
  [38,-5,  5, 4,  7,-4, 45,73, 3, 35,74, 4, -23, -8, 3],
  [33,-6, 18, 3,  3,-2, 56,94, 0, 44,95, 0, -19,-13, 6],
  [34,-6, 24, 2,  1,-1, 54,92, 0, 42,93, 0, -16,-16, 8],
  [37,-4, 22, 1,  0, 0, 48,82, 0, 35,83, 0, -13,-17, 9],
  [40,-2, 16, 0,  0, 0, 40,73, 0, 30,74, 0, -11,-18,10],
  [42, 0, 10, 0,  0, 0, 34,62, 0, 27,63, 0, -10,-19,11]
];
function skyReel(f){
  const {q,s,p,d}=f,e=s.impact?.victim===p.id?s.impact:null,
    poster=e?.kind==='poster'||!e&&(p.span==null||p.span>.68||p.move==='Posterized'),
    h=poster?f.side:e?.palm||f.hand;
  if(poster){
    const r=sample(skyBuckle,q),drop=sin(PI*q)**2,reach=ease(.28,.47,q)*(1-ease(.56,.77,q)),
      hit=p.posterStyle||e?.style,turn=hit==='windmill'?1:hit==='reverse'?-1:0;
    f.hip=v(h*r[0],r[1]+d.legDelta*(1-drop),r[2]);
    f.pitch=r[3]*skyRad-(hit==='two'?.085:0)*drop;
    f.tilt=h*r[4]*skyRad;f.twist=-h*drop*.19;f.yaw=h*(r[5]*skyRad+turn*.19*drop);
    f.nod=.14*drop;f.look=-f.yaw*.68;
    for(const j of [-1,1]){
      const front=j===h,k=front?6:8,w=front?10:13;
      f.foot(j,v(j*(11+drop*(front?6:1)),r[k],r[k+1]),front?.18*drop:.42*drop,j*(.23+drop*.19),1,v(j*.42,drop*.9,.96));
      const swing=v(h*r[w],r[w+1],r[w+2]);
      f.swing(j,swing,unit(v(j*.69,front?-.91:.04,.52)),.92,1,v(j*.61,-.64,-.74));
      if(front)f.arm(j,v(h*30,4.8,-17),unit(v(h*.64,-.42,-.45)),.99,reach,v(h*.62,-.42,-.74))
    }
    return
  }
  const r=sample(skyDenied,q),pull=e?.style==='snatch',wrap=e?.finish==='windmill',twin=e?.finish==='two'||e?.finish==='lob',
    shock=sin(PI*ease(0,.54,q)),land=ease(.37,.67,q);
  skyChassis(f,r,h);
  f.hip.x-=h*shock*(pull?1:2);
  f.pitch+=pull?.25*shock:wrap?-.093*shock:0;
  f.yaw+=h*shock*(wrap?.22:pull?-.19:.02);
  f.look=-.55*f.yaw;f.nod=.14*shock;
  skyLeg(f,h,r[6],r[7],r[8],4.2,f.twist,land);
  skyLeg(f,-h,r[9],r[10],r[11],3.7,f.twist,land);
  const recover=ease(.36,.9,q),w=sin(PI*ease(.04,.52,q));
  for(const j of [-1,1]){
    const strong=j===h;
    let wrist=strong?
      v(h*(6+w*(pull?-11:17)),23-10*w,15+w*(pull?9:-9)):
      v(h*r[12],r[13],r[14]);
    if(twin&&!strong)wrist=blend(v(-h*8,20,17),wrist,ease(0,.32,q));
    if(strong)wrist=blend(wrist,v(j*10,-18,10),recover);
    f.swing(j,wrist,unit(v(j*.44,.92-1.64*recover,.49)),.97-.33*recover,1,v(j*.77,-.71,-.53));
    if(e&&e.t<.097&&(strong||twin)){
      const target=d.relative(e);
      skyPalm(f,j,target,v(j*(twin?.45:.09),.04,-.12),1-ease(.004,pull?.09:.06,e.t),.96)
    }
  }
}
function skyMotion(f){
  switch(f.a){
    case 'dunk':case 'alley':return skyDunk(f);
    case 'hang':return skyHang(f);
    case 'block':case 'rebound':return skyJump(f);
    case 'land':return skyLand(f);
    case 'reel':return skyReel(f);
  }
}


// Distribution. Each track describes an athlete loading a planted back leg,
// transferring pressure as the elbows straighten and rolling the hands off the
// seams. Units are shoulder offsets in right-handed player space. Mirror the
// wrap for a left hand. Keep the actual release clock separate from recovery.
// strong wrist, support wrist, shoulder turn, forward pitch, wrist follow-through
const deliveryBeats={
 chest:[
  [ 1,-17,12, -4,-18,10, .21,.21,.16],
  [ 0,-12,16,  3,-13,13, .16,.26,.38],
  [-2, -5,18,  5, -5,18, .09,.21,.35],
  [-3, -1,26,  5, -2,25,-.02,.16,.21],
  [-4,  2,34,  3,  2,34,-.11,.20,.05],
  [ 0,  1,33, -2,  0,31,-.18,.22,-.36],
  [ 5, -5,29, -7, -8,25,-.20,.23,-.68],
  [ 7,-14,22, -8,-16,19,-.16,.20,-.71],
  [ 8,-20,14, -6,-21,13,-.09,.17,-.80]
 ],
 roof:[
  [ 8,-10,16,  0,-15,17, .23,.26,.44],
  [ 6,  2,19,  6, -1,21, .19,.14,.68],
  [ 3, 15,17,  6, 13,21, .13,.03,.82],
  [ 0, 24,18,  5, 22,19, .06,-.02,.62],
  [-3, 23,25,  4, 23,25,-.05,.07,.24],
  [-3, 16,30,  3, 16,28,-.13,.16,-.28],
  [ 1,  7,31, -1,  5,29,-.17,.22,-.56],
  [ 6, -5,24, -5, -7,23,-.12,.23,-.67],
  [ 8,-15,17, -8,-18,14,-.07,.17,-.75]
 ],
 bounce:[
  [ 9,-18,10, -5,-17,11, .24,.24,.05],
  [ 7,-13,14,  3,-15,15, .33,.28,.18],
  [ 3, -8,17,  9,-11,19, .27,.31,.26],
  [-3,-10,23,  8,-12,23, .08,.32,.0],
  [-6,-19,28,  4,-17,27,-.15,.36,-.45],
  [-5,-24,22, -4,-20,22,-.26,.39,-.84],
  [ 0,-26,17,-10,-19,17,-.27,.36,-1],
  [ 7,-25,12,-11,-19,12,-.19,.28,-.95],
  [ 8,-24, 8, -8,-20, 8,-.10,.19,-.80]
 ],
 hook:[
  [10,-13,11, -9,-11,14, .17,.17,.27],
  [13, -5,10,-10, -2,17, .38,.14,.64],
  [13,  6, 9,-11,  4,22, .52,.09,.96],
  [12, 15,13, -9,  4,21, .33,.03,.92],
  [ 4, 23,22, -7,  1,20,-.08,.04,.59],
  [-5, 25,22, -7, -5,19,-.29,.11,.02],
  [-9, 20,21, -9,-12,16,-.35,.17,-.42],
  [-6,  9,21, -8,-16,12,-.26,.19,-.58],
  [ 1, -8,19, -6,-19, 9,-.16,.15,-.73]
 ],
 swing:[
  [ 4,-18,10, -1,-14,13, .28,.22,.3],
  [10,-10,12,  5, -8,14, .43,.27,.41],
  [18, -3, 9,  9, -1,16, .64,.29,.55],
  [22,  4,13,  7,  3,20, .49,.22,.49],
  [14,  6,29, -1,  0,25, .06,.16,.25],
  [ 0,  4,33, -9, -6,18,-.34,.21,-.16],
  [-13,-3,27,-14,-11,12,-.54,.25,-.4],
  [-15,-9,20,-12,-16, 7,-.43,.24,-.58],
  [-6,-15,17, -8,-20, 6,-.21,.19,-.65]
 ],
 shovel:[
  [ 2,-13,12, -7,-16,15, .09,.28,.23],
  [12,-16, 9, -5, -9,19, .34,.32,.02],
  [15,-22, 1,  0, -3,22, .58,.34,-.1],
  [17,-21, 9,  1,  2,24, .45,.29,-.04],
  [10,-11,29, -6,  3,23, .05,.23,.15],
  [ 3, -1,33,-12, -1,20,-.36,.18,.44],
  [-7,  5,27,-17, -8,13,-.57,.13,.33],
  [-9,  2,21,-16,-13, 9,-.45,.14,-.14],
  [-1,-10,15,-10,-18, 8,-.23,.17,-.45]
 ]
};
function teamMotion(f){
 const {p,s,d,q,a,hand,side,ball,held,speed}=f, b=s.ball||{};
 const live=a==='pass'||a==='lob', feint=a==='fakepass', take=a==='steal',
   plane=a==='rebound'&&b.to===p.id&&b.kind==='lob',
   available=a==='idle'||a==='run'||a==='guard'||a==='walk'||a==='box'||a==='screen'||a==='post';
 if(p.charging)return;
 const soles=1-ease(.3,7,speed);
 const setWeight=(x,y,z,pitch,yaw,tilt,twist,w)=>{
   f.hip=blend(f.hip,v(x,y+d.legDelta,z),w);
   f.pitch=mix(f.pitch,pitch,w);f.yaw=mix(f.yaw,yaw,w);f.tilt=mix(f.tilt,tilt,w);
   f.twist=mix(f.twist,twist,w)
 };
 const hands=(j,point,pct,orientation,open=.88)=>{
   if(!point||pct<.002)return;
   const elbow=sub(f.shoulder(j),point),dist=norm(elbow),
    near=unit(elbow),curl=unit(blend(near,unit(orientation),.84-.67*ease(d.arm-.5,d.arm+9,dist)));
   const wrist=add(point,curl,.39/d.scale+2.6),at=sub(wrist,f.shoulder(j)),axis=unit(at);
   const neutral=unit(v(j*.76,-.81,0));
   const pole=add(neutral,add(axis,v(0,0,1)),-dot(axis,neutral)/max(.07,1+axis.z));
   f.grab(j,point,curl,pct,open,pole)
 };
 if(live){
   const feed=b.last===p.id&&['pass','board','lob'].includes(b.kind),
     label=p.move||'',loop=a==='lob',swing=label==='Swing pass'||label==='Bounce swing',low=label==='Bounce pass'||label==='Bounce swing',
     fake=label==='No look',both=!swing&&!fake&&!loop,high=label==='Overhead pass'||(!label&&!loop),
     handout=swing&&b.swing?Math.sign(b.swing*(p.team?-1:1)):hand,off=handout,
     table=loop?'hook':swing?'swing':low?'bounce':fake?'shovel':high?'roof':'chest',
     seconds=q*(p.span||.34),flight=feed&&Number.isFinite(b.t),lift=p.feedSpan??(b.lift?.t??(flight?Math.max(0,seconds-b.t):.088)),
     // There can be as little as a frame between the final bounce and
     // release. Let the extension continue after the pass has left the hand.
     drive=clamp(lift+(loop?.044:high?.062:.087),.10,.199),flick=clamp((seconds-drive)/max(.087,(p.span||.34)-drive)),
     u=seconds<=drive?.5*seconds/drive:.5+.5*flick,
     k=sample(deliveryBeats[table],u),
     envelope=1-ease(.52,.998,q),
     thrust=ease(.24,.60,u),sink=sin(PI*u),
     sideTilt=swing?.141:fake?.089:loop?.048:.032,
     drop=low&&swing?ease(.29,.58,u)*(1-ease(.67,.99,u)):0;
   setWeight(off*mix(1.8,-2.4,thrust),41.1-2.6*sin(PI*clamp(u*1.8))+1.1*thrust-.8*sink,
     mix(-3.1,2.6,thrust),k[7]+.136*drop,off*k[6],off*sideTilt*sin(PI*u*1.5),off*k[6]*.49,envelope);
   f.look=mix(f.look,off*(fake?-.62*ease(.06,.43,u)*(1-ease(.6,.97,u)):-.63*k[6]),envelope);
   f.nod=mix(f.nod,(low?.08:loop?-.16:0)*sink,envelope);
   // The shoulders follow the recipient while one heel lifts. Preserve
   // running feet for a pass made in stride.
   const aim=feed&&Number.isFinite(b.x1+b.z1)?d.relative({x:b.x1,y:b.y1,z:b.z1}):null,
     aimAngle=aim?atan2(aim.x,max(16,aim.z)):0;
   f.yaw+=clamp(aimAngle,-.42,.42)*sink*.53;
   for(const j of [-1,1]){
    const fire=j===off,i=fire?0:3,push=fire?ease(.21,.58,u):ease(.01,.32,u),
      roll=fire?ease(.33,.67,u)*(1-ease(.77,1,u)):0;
    f.foot(j,v(j*(10.1+1.2*d.pelvis),6+roll*2.9+(fire?0:1.2*sin(PI*push)),fire?-7:mix(.5,10,push)),
      -.28*roll,j*(fire?.33:.13),soles*envelope*.85,unit(v(j*.4,.08,1)));
    const dip=drop*(fire?20:11),pitch=k[8]-(fire?.42*drop:0),
      span=d.arm/34.5,fore=turn(v(off*k[i]*span,(k[i+1]-dip)*span,k[i+2]*span),aimAngle*.57),
      fan=(.45+.48*ease(.06,.47,u))*(1-.43*ease(.62,1,u)),
      tip=turn(unit(v(j*(both?.21:.47),pitch,1-abs(pitch)*.52)),aimAngle*.62);
    f.swing(j,fore,tip,fan,envelope,unit(v(j*(.63+abs(k[i])/28),-.9,-.67)));
    if(feed&&ball){
      const tAfter=seconds-lift,release=ease(-.002,loop?.096:.113,tAfter),
        guide=fire?1:both?.84:loop?.25:.17;
      // As the ball peels off, let the fingertips continue along its
      // tangent. Trying to chase the live ball here would hyperextend
      // the elbow in a frame on a fast chest pass.
      const arc=loop||high,anchor=v(off*(fake?22.6:swing?19.4:loop?15.4:high?7.8:4.2),
        loop?93.8:high?91.5:fake?57.2:low?59:65.5,fake?16.4:swing?19.2:arc?25.3:24.3),
        launch=add(anchor,v(0,arc?1:low?-2.5:0,arc?1.7:4.5),ease(.0,.055,tAfter)),
        point=blend(ball,launch,ease(-.016,.03,tAfter)),
        reach=norm(sub(point,f.shoulder(j))),
        stick=guide*(1-release)*(1-ease(d.arm+14,d.arm+31,reach));
      hands(j,point,stick,v(j*(fire?.56:.88),low?.44:loop?-.69:-.21,-.81))
    }
   }
   return
 }
 if(feint&&held&&ball){
   // Two hands flash out, then turn the far shoulder into a shield.
   const show=ease(.02,.43,q),recover=ease(.5,.92,q),pulse=show-recover,
    weight=1-ease(.76,1,q),cut=side*clamp(.47*show-.73*recover,-.43,.61);
   setWeight(side*(pulse*2.75-1.29),39.4+2.2*pulse,pulse*2.7-.9,.22+.05*pulse,cut,
      side*(.12*pulse-.047),cut*.41,weight);
   f.look=mix(f.look,side*(.18-.22*recover),weight);
   for(const j of [-1,1]){
     f.foot(j,v(j*12.5,6,j===side?8:-6),0,j*.24,soles*weight*.79);
     hands(j,ball,weight,v(j*.79,-.27,-.47),.73+.17*pulse)
   }
   return
 }
 if(take&&!held){
   // Reach with the hand facing the dribble pocket. Do not swap hands as
   // the opponent crosses over half way through a reach.
   const h=-side,commit=ease(.018,.402,q),fail=ease(.36,.67,q),retract=ease(.57,.96,q),
    w=ease(0,.24,q)*(1-ease(.63,1,q)), extension=commit*(1-.78*retract),
    near=ball?clamp(ball.x/33,-1,1):h,low=ball?clamp((56-ball.y)/32):.44;
   setWeight(h*2.92+1.41*near,38.3-4*low,extension*3.82,
      .26+.29*low+.08*fail,-h*.52,h*.077+.081*near,-h*.23,w);
   f.foot(h,v(h*15.8,6.2+2.9*sin(PI*commit),mix(4,14,commit)),0,h*.23,w*soles);
   f.foot(-h,v(-h*11,6+2.1*extension,-8),-.28*extension,-h*.3,w*soles);
   const shoulder=f.shoulder(h),aim=ball?unit(sub(ball,shoulder)):v(h*.1,-.42,.88),
     brush=blend(aim,v(-h*.6,.08,.74),.33*fail),
     wrist=add(shoulder,unit(brush),d.arm*(.74+.25*extension));
   wrist.x-=h*7*fail;
   f.arm(h,wrist,unit(add(aim,v(-h*.72,.44,-.11),fail)),.87+.125*extension,w,unit(v(h*.61,-.62,-.9)));
   if(ball)hands(h,ball,w*commit*(1-fail),v(h*.26,.31,-1));
   f.swing(-h,v(-h*(16+6*extension),-9+13*extension,13-26*extension),v(-h,.19,.31),.84,w);
   return
 }


 // Dead ball and bench motions are optional. Keep the other side of the
 // torso participating, while leaving the live dribble hand available.
 const flare=p.flair,key=flare?.key||'',style=flare?.index||0,
   victory=key==='finish2'||key==='finish3',signal=key==='emote',
   greeting=key==='park'||key==='league',
   stage=available||a==='celebrate'||a==='land'&&q>.22;
 if(stage&&style){
   const u=clamp(flare.t/max(.02,flare.duration||.8)),
     weight=ease(.01,.235,u)*(1-ease(.66,.997,u))*(a==='land'?ease(.19,.61,q):1),
     h=held?-hand:hand,force=victory?1.26:signal?.86:1,alpha=force*(1-.58*ease(3,18,speed)),
     // Shoulder, elbow and palm do not arrive together. On the salute
     // the elbow leads up. On a pump the elbow leads the way back.
     tracks=style===1?[
       [ 6,-21, 9, .26,-.88,.11, 0, .00, .00],
       [14,-12,11, .11, .29,.27, 1, .08, .03],
       [11,  2,14,-.35, .85,.62, 1, .19, .02],
       [ 7, 13,15,-.74, .43,.27, 1, .26,-.01],
       [ 6, 15,14,-.91, .22,.21, 1, .32,-.05],
       [15, 18,17, .11, .63,.46, 1, .36,-.08],
       [20, 14,16, .57, .37,.63, 1, .28,-.06],
       [18,  3,16, .68,-.17,.78, 0, .12, .03],
       [13,-13,15, .51,-.61,.47, 0, .02, .00],
       [ 8,-21,10, .12,-.76,.14, 0, .00, .00]
     ]:style===2?[
       [ 7,-22, 9,.22,-.8,.4,0, .06, .01],
       [ 6,-15,12,.04,-.1,.5,-2,.14,.08],
       [10,  3,15,-.4,.75,.5,-3,.29,.16],
       [13, 19,13,-.2,.99,.4, .5,.31,.03],
       [14, 23,11,0,1,.14,2,.26,-.09],
       [11, 14,18,-.3,.71,.7,1,.08,.00],
       [ 3, -3,16,-.5,.61,.8,-3,-.36,.18],
       [ 0, -9,13,-.5,.38,.7,-4,-.42,.22],
       [ 6,-10,13,-.1,.12,.9,-2,-.12,.1],
       [10,-19,12,.2,-.7,.5,0,.02,.03]
     ]:[
       [ 6,-20,12, .14,-.84,.27,0,0,0],
       [ 3, -8,18,-.09, .39,.7,-1,-.10,.03],
       [ 5, 13,20, .09, .88,.56,0,-.18,-.04],
       [ 7, 27,14, .23,.94,.22, 1,-.21,-.13],
       [ 9, 31, 8, .23,.94,.08, 2,-.21,-.17],
       [10, 31, 6, .27,.93,.09, 2,-.18,-.18],
       [11, 29, 7, .34,.9,.11,1.8,-.14,-.16],
       [12, 19,14, .41,.78,.25, 1,-.09,-.10],
       [ 9, -1,18, .3,-.16,.8,0,-.03,0],
       [ 8,-21,10, .09,-.93,.3,0,0,0]
     ];
   const r=sample(tracks,u),bend=style===2?sin(PI*ease(.4,.79,u)):0;
   f.hip.y+=weight*r[6]*soles*alpha;f.hip.x+=h*weight*soles*(1-2*bend);
   f.yaw+=h*r[7]*weight*alpha;f.twist-=h*r[7]*weight*alpha*.27;
   f.tilt-=weight*h*(style===3?.087:.018+bend*.09)*alpha;
   f.pitch+=r[8]*alpha*weight;
   f.look=mix(f.look,h*(style===1?.42:style===2?-.09:.22)*(greeting?.8:1),weight);
   f.nod+=weight*(style===3?-.24:style===2?-.14+.37*bend:-.045);
   const wind=style===3?ease(.09,.28,u)*(1-ease(.71,.92,u)):0;
   f.swing(h,v(h*r[0],r[1]+(style===1?(d.headRise-12.5)*.46:0),r[2]),
     unit(v(h*r[3],r[4],r[5])),style===1?.67:style===2?.08:.28,weight,unit(v(h*.87,-.51,-.53)),wind);
   if(!held)f.swing(-h,v(-h*(9+6*bend),-20+10*bend,9+10*bend),
     unit(v(h*(.13+.31*bend),-.81+.46*bend,.6)),.43,weight*.87);
   return
 }
 if(a==='celebrate'&&!held){
   // Composed finish. A restrained head nod and exhale through the
   // shoulders, keeping up the run back to defend.
   const w=ease(0,.28,q)*(1-ease(.64,1,q)),nod=sin(PI*ease(.05,.68,q));
   f.nod+=w*(.16*nod-.08);f.yaw-=hand*.18*w;f.look+=hand*.22*w;
   f.swing(hand,v(hand*11,-11,18),unit(v(-hand*.31,-.17,.96)),.69,w*.66);
   return
 }
 if(!available&&!take&&!plane)return;
 if(held&&s.impact?.kind==='block'&&s.impact.style==='snatch'&&s.impact.actor===p.id&&s.impact.t<.62)return;
 const target=b.to===p.id&&!held,
   pending=target&&(b.kind==='pass'||b.kind==='lob'||b.kind==='inbound'),
   grab=held&&b.gather&&['Catch','Rebound','Offensive board','Steal'].includes(p.move),
   pinch=!held&&b.kind==='pass'&&s.pos!==p.team,
   loose=!held&&b.kind==='loose';
 if(ball&&(pending||grab||pinch||loose)){
   const dist=hypot(ball.x,ball.z),
     weight=grab?1-ease(.014,.126,b.gather.t||0):
       pending?1-ease(64,158,dist):1-ease(32,63,dist),
     extent=ease(14,43,dist),bearing=clamp(atan2(ball.x,max(8,ball.z)),-1.36,1.36),
     low=clamp((51-ball.y)/30),up=clamp((ball.y-69)/36),catchSide=clamp(ball.x/21,-1,1),
     scatter=grab&&p.move==='Steal',lob=plane||b.kind==='lob',
     w=weight*(pinch?(1-ease(86,121,ball.y))*.83:1);
   if(w>.001){
      const anchor=ball.y<45?low:0;
      if(!plane){
        f.hip.y-=w*(2+4.7*anchor)*(.5+.5*soles);
        f.hip.z+=w*(.67+2.6*anchor);f.pitch+=w*(.057+.28*anchor-.113*up);
      }
      f.yaw=mix(f.yaw,bearing*(.52+.21*extent),w);
      f.tilt+=w*.11*catchSide;f.look=mix(f.look,.36*bearing,w);
      f.nod+=w*(.15*anchor-.19*up);
      for(const j of [-1,1]){
        const strong=(1+j*catchSide)*.5,aim=turn(v(j*(1+3*extent),clamp((ball.y-67)*.57,-22,28),14+13*extent-8*up),bearing*.87),
          touch=1-ease(d.arm+6,d.arm+20,norm(sub(ball,f.shoulder(j)))),
          desire=lob||scatter?.32+.68*strong:.79+.21*strong;
        f.swing(j,aim,unit(v(-j*.21,.19+up*.63-low*.62,.85)),.96,w*desire,unit(v(j*.71,-1,-.61)));
        hands(j,ball,w*touch*desire,v(j*.85,-.25-.33*anchor,-.56),.90-.22*(1-extent))
      }
      if(grab||weight>.43)return
   }
 }
 if(!held&&available&&p.call>0&&!pending){
   const elapsed=1.13-p.call,offer=ease(.0,.19,elapsed)*(1-ease(.62,1.11,elapsed)),
     wave=sin(tau*ease(.18,.66,elapsed)),h=hand,
     bearing=ball?clamp(atan2(ball.x,max(11,ball.z)),-1.15,1.15):0;
   f.look=mix(f.look,bearing*.54,offer);f.yaw=mix(f.yaw,bearing*.32,offer);
   f.tilt-=h*.05*offer;
   f.swing(h,v(h*(9+5*wave),25.8+2.1*wave,9),unit(v(.58*h*wave,.96,.21)),.99,offer,unit(v(h*.7,-.4,-.72)))
 }
 if(!held&&available&&s.p&&s.p.length>1&&!s.dead&&(a==='guard'||p.guard||p.screen||a==='screen'||p.contact>0)){
   // Anticipate the collision instead of snapping when the hit flag
   // changes. A stationary screener sits back into a wide base. The
   // defender turns one shoulder through the gap with bent elbows.
   const screen=p.screen||a==='screen';
   let pressure=0,normal=null;
   for(const other of s.p){
     if(other.team===p.team||(!screen&&!other.screen)||other.y>1)continue;
     const impact=d.relative(other),dist=hypot(impact.x,impact.z);
     if(dist>74)continue;
     const strain=1-ease(37,68,dist);
     if(strain>pressure){pressure=strain;normal=unit(v(impact.x,0,impact.z))}
   }
   if(pressure>.001){
      const w=pressure*(screen?.52:.79),h=normal.x<0?-1:1;
      f.hip.y-=w*(screen?3:2);
      f.hip.x-=normal.x*2*w;f.pitch-=normal.z*.19*w;f.tilt-=normal.x*.2*w;
      f.yaw+=h*w*(screen?.19:-.54);
      if(!screen){
        f.swing(h,v(-h*1.8,-5,16),unit(v(-h*.42,.83,.23)),.6,w,unit(v(h*.62,-.94,-.47)));
        f.swing(-h,v(h*6,-11,14),unit(v(h*.59,.54,.6)),.64,.71*w)
      }
   }
 }
}



// Carry the momentum of a pose through interruption without holding back
// the game clock. Controls stay in player space until the two foot plants
// and the current point of ball contact have been resolved.
const paths=new WeakMap();
function reset(g){if(g){paths.delete(g);roomClocks.delete(g);paperCache.delete(g)}}
function expose(g,p,s,t){
 const f=body(p,s,t),time=s.age??t;
 if(!g||!Number.isFinite(time)||p.id==null)return resolve(f);
 let table=paths.get(g);
 if(!table){table=[];paths.set(g,table)}
 const m=table[p.id],dt=time-(m?.time??time),sign=p.act+'|'+(p.epoch??'')+'|'+(+!!p.guard)+(+!!p.screen)+(+!!p.post)+'|'+(+f.held),
    fresh=!m||s.replayStart||dt<-.00001||dt>.157||m.animal!==f.d.species||m.name!==p.name||m.team!==p.team||
     hypot(p.x-m.x,p.z-m.z)>5;
 if(!fresh&&dt<.000001&&m.sign===sign)return m.result;
 let tr=null;
 if(!fresh){
   tr=m.fade;
   if(sign!==m.sign||(p.anim||0)<m.phase-.22){
     const fast=/^(hesi|cross|switch|tween|behind|jab|snatch|spin|sham|release|pass|lob)$/.test(f.a),slow=/^(land|ankle|stumble|reel|celebrate|idle)$/.test(f.a);
     tr={start:m.time,src:m.last,pre:m.pre,dt:m.dt,duration:fast?.076:slow?.143:f.a==='alley'?.065:.096};
   }
   if(tr&&time-tr.start>tr.duration)tr=null;
   if(tr){
     const u=clamp((time-tr.start)/tr.duration),lo=smooth(u),pre=tr.pre,src=tr.src,
      advance=tr.dt>.001?min(1.9,(time-tr.start)/tr.dt)*(1-u)**2:0;
     const prop=(key,weight=lo)=>{
       const old=src[key],rate=old-(pre?.[key]??old);
       f[key]=mix(old+advance*rate,f[key],weight)
     };
     for(const key of ['pitch','tilt','twist','yaw','nod','look','roll','ear'])prop(key);
     function arc(a,b,prior,u=lo){
        const vel=prior?sub(a,prior):v();
        return blend(add(a,vel,min(advance,2.1/max(.001,norm(vel)))),b,u)
     }
     f.hip=arc(src.hip,f.hip,pre?.hip);
     for(let j=0;j<=1;j++){
       const a=src.shoes[j],b=f.shoes[j],k=src.hands[j],h=f.hands[j],l=pre?.shoes[j];
       b.pos=arc(a.pos,b.pos,l?.pos);
       b.flex=mix(a.flex,b.flex,lo);b.angle=a.angle+deltaAngle(a.angle,b.angle)*lo;
       b.pole=blend(a.pole,b.pole,lo);
       const throwHand=f.a==='release'&&h.j===f.hand;
       const w=throwHand?ease(0,.39,u):h.grip>.5?ease(0,.7,u):lo;
       h.pos=arc(k.pos,h.pos,pre?.hands[j]?.pos,w);
       h.tip=unit(blend(k.tip,h.tip,w));h.pole=blend(k.pole,h.pole,w);
       h.open=mix(k.open,h.open,w);h.pointing=mix(k.pointing,h.pointing,w);
     }
   }
   const limit=(a,b,r)=>{
     const len=norm(sub(b,a));return len>r?blend(a,b,r/len):b
   };
   f.hip=limit(m.last.hip,f.hip,dt*167);
   for(let k=0;k<2;k++){
     const a=m.last.hands[k],b=f.hands[k],old=m.last.shoes[k],shoe=f.shoes[k];
     b.pos=limit(a.pos,b.pos,dt*(b.grip>.5?740:528));
     b.tip=unit(limit(a.tip,b.tip,dt*38));
     shoe.pos=limit(old.pos,shoe.pos,dt*268);
     // Hold contact through a change of direction until the heel rolls up.
     const grounded=f.speed<26&&p.y<.012&&old.pos.y<6.22&&shoe.pos.y<6.9;
     if(grounded&&hypot(p.x-m.x,p.z-m.z)<.58&&abs(deltaAngle(m.yaw,p.yaw))<.36){
       const at=f.d.relative(m.soles[k]),slip=hypot(at.x-shoe.pos.x,at.z-shoe.pos.z);
       if(slip<5.8){
          const lock=(1-ease(6.1,6.96,shoe.pos.y))*(1-ease(1.1,5.8,slip))*.87;
          shoe.pos.x=mix(shoe.pos.x,at.x,lock);shoe.pos.z=mix(shoe.pos.z,at.z,lock)
       }
     }
   }
 }
 const result=resolve(f,fresh?null:m.result);
 const memo={hip:f.hip,hands:f.hands,shoes:f.shoes};
 for(const k of ['pitch','tilt','twist','yaw','nod','look','roll','ear'])memo[k]=f[k];
 table[p.id]={sign,animal:f.d.species,team:p.team,name:p.name,time,phase:p.anim||0,dt,x:p.x,z:p.z,yaw:p.yaw,
  result,fade:tr,pre:fresh?memo:m.last,last:memo,soles:result.leg.map(l=>result.world(l.heel))};
 return result
}


// Whole-frame illustrator. The construction lines never reach the display.
// At every exposure, profile the moving outline in player space, project it,
// then resolve ALL pigment, occlusion, interior seams and pen weight in one
// image. No stored arm, leg, hand, shoe or shirt images.
const paperCache=new WeakMap(),swatches=new Map();
const cross3=(a,b)=>v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
function canvasFor(g,w,h){
  const a=typeof document!=='undefined'&&document.createElement?document.createElement('canvas'):
      typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):new g.canvas.constructor(w,h);
  a.width=w;a.height=h;return a;
}
const color32=(r,g,b)=>((255<<24)|(b<<16)|(g<<8)|r)>>>0;
function ramp(a,b,c,d){
 const k=a+b+c+d;if(swatches.has(k))return swatches.get(k);
 const stops=[a,b,c,d].map(x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)]);
 const strip=new Uint32Array(256);
 for(let i=0;i<256;i++){
   const key=i<77?0:i<196?1:2,x=stops[key],y=stops[key+1],f=key===0?i/77:key===1?(i-77)/119:(i-196)/59,
   u=.33*f+.67*ease(.32,.68,f);
   strip[i]=color32(...x.map((n,j)=>mix(n,y[j],u)|0))
 }
 swatches.set(k,strip);return strip;
}
const paints=[
 ramp('#420f31','#981736','#f32e22','#ff9a44'),
 ramp('#111938','#183375','#146de2','#5ed9ff'),
 ramp('#7e3e1e','#d87b13','#ffcf49','#fff0a0'),
 ramp('#614860','#bfadab','#fff3d7','#fffde8'),
 ramp('#100e25','#17152d','#261933','#51344b'),
 ramp('#411f2c','#733328','#b55122','#ffa244')
];
const arcs={};
const ringA=[],ringB=[];
function compass(n){
 while(ringA.length<=n){
    ringA.push([0.1,0,0,0,0,0]);ringB.push([0.1,0,0,0,0,0]);
 }
 if(!arcs[n])arcs[n]=Array.from({length:n+1},(_,i)=>[sin(i*tau/n),cos(i*tau/n)]);
 return arcs[n]
}
function formPaper(g,w,h){
 let page=paperCache.get(g);
 if(!page||page.size<w||page.size<h){
    const size=max(w,h,256),cv=canvasFor(g,size,size),pen=cv.getContext('2d',{willReadFrequently:true}),
      sheet=pen.createImageData(size,size),z=new Float32Array(size*size),rgb=new Uint32Array(size*size);
    page={size,cv,pen,sheet,z,rgb,pix:new Uint32Array(sheet.data.buffer),ft:canvasFor(g,256,256).getContext('2d',{willReadFrequently:true})};
    paperCache.set(g,page)
 }
 return page;
}
// All values carried through the scan are continuous across each triangle.
// UVs measure the actual garment on the figure, not its screen rectangle.
const digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function draw(g,P,p,s,t,options={}){
 const r=options.reelPose||expose(g,p,s,t);
 const {world,relative,scale,shoulders,spine,hip,head,hipRight,right,chest,arms,leg,species:i,bulk,mass,waist,
   width:wd,pelvis:pv,beat,step,rest}=r,eye=unit(relative(P.eye||v(p.x-26*(P.dir||1),12,p.z))),
   center=world(r.mid),origin=P(center.x,center.y,center.z),u=scale*origin.k,number=String(p.number??p.build?.number??23).slice(0,2);
 if(!Number.isFinite(u+origin.x+origin.y)||u<=0)return r;
 const detail=options.preview||u>1.56,med=options.preview||s.size<3||options.local,
  res=options.preview?clamp(u*1.55,2,5.3):clamp(u*(med?1.66:1.24),med?1.55:1.04,med?3.25:2.15),
  ratio=res/u,W=Math.ceil(152*res),H=Math.ceil(176*res),cx=W*.5,cy=H*.5,
  edgeX=origin.x-cx/ratio,edgeY=origin.y-cy/ratio;
 if(!options.preview&&(edgeX>1100||edgeX+W/ratio<-80||edgeY>725||edgeY+H/ratio<-90))return r;
 const {size:S,cv,pen,sheet,z,rgb,pix,ft}=formPaper(g,W,H);
 let lo=W-1,hi=1,top=H-1,bottom=1;
 z.fill(-500,0,S*H);
 const tone=root.RunLooks?.palette(r.avatar)||{light:'#ffe37d',mid:'#e7a338',dark:'#9e5113'},
     team=paints[p.team&1],gold=paints[2],cream=paints[3],dark=paints[4],brown=paints[5],
     fur=i===25?dark:ramp('#341d38',tone.dark,tone.mid,tone.light),
     paw=[17,24,25,33].includes(i)?dark:[31,32,38,40].includes(i)?gold:fur,
     spotted=[16,29,39,34].includes(i),stripe=i===19||i===7,patch=i===21,
     face=atan2(eye.x,eye.z),stitch=clamp(1.24/res,.65,1.3);
 function project(q){
   const w=world(q),a=P(w.x,w.y,w.z);
   return [(a.x-edgeX)*ratio,(a.y-edgeY)*ratio,dot(eye,q)];
 }
 const light=unit(add(add(eye,up,.84),unit(cross3(up,eye)),.55));
 function tint(U,V,q,paint,style){
          if(style===1){ // Cloth. Side braid, bent numerals and folds pulled by the opposite shoulder.
            const center=U<.25?U:U<.75?U-.5:U-1,x=abs(center),d=abs(x-.25);
            if(d<.031)paint=d<.008?cream:d<.022?gold:dark;
            else if(V>21.6+4.2*min(1,x*9)){
              const edge=V-21.6-4.2*min(1,x*9);
              paint=edge<.8?gold:edge<1.4?dark:fur;
            }else{
              const dx=(center*75+.12*(V-13))*(-1);
              const A=dx/1.96+(number.length*4-1)*.5,B=(19.32-V)/1.94;
              if(A>=0&&A<number.length*4-1&&B>=0&&B<5&&(A|0)%4<3&&digits[number[(A/4)|0]]?.[(B|0)*3+(A|0)%4]==='1')paint=cream;
              else{
                const fold=V-3.6-8*center*(r.tilt+.24)-.39*abs(dx);
                if(abs(fold)<.47||abs(fold-2.1)<.3&&x>.062)q-=62;
                if(fold<1.14&&fold>.38)q+=37;
                if(x>.122&&x<.147&&V>7)q-=28;
                const pull=V*.079+center*(8.5-2.1*r.tilt);
                if(V<8.3&&pull-Math.trunc(pull)>.84)q-=61;
                if(V>10&&x>.104&&V<18.5&&abs(x-(.194-.0062*(V-10)))<.006)q-=76;
                if(V>19.6&&x<.062)q-=34;
                if(V>=0.6&&V<1.05)paint=V<.48?cream:gold;
              }
            }
          }else if(style===2){ // Side vents and piped hem.
            const d=min(abs(U-.25),abs(U-.75)),vent=V+max(0,.09-d)*38;
            if(d<.035||vent>12)paint=d<.01||vent>13?cream:gold;
            else if(d<.048||vent>11.4)paint=dark;
            else if(V<1.0)paint=team;
            else if(abs(d-.08-.006*V)<.012||V<6&&abs(d-.22+.04*V)<.018)q-=60;
          }else if(style===3){
            if(spotted||patch){
              const k=(U*6+Math.floor((V+33)/4.2)*.41),du=(k-Math.floor(k)-.5),n=(V+33)/4.2+.15*sin(12*U),dv=n-Math.floor(n)-.5,
                dd=du*du+dv*dv;
              if(dd<(patch?.173:.059)&&(!(i===29||i===39)||dd>.007))paint=patch?brown:dark;
            }else if(stripe){
              const d=abs(U-.52),k=(V+.9*sin(9*U)+3*d+100)/6;
              if(k%1<.21*(1-d)&&d>.06)paint=dark;
            }else if(i===25&&V<5)paint=cream;
            if(V>14&&V<15.1&&U>.22&&U<.48)q-=42;
            if(V>5.8&&V<17){
              const t=(V-5.8)/11.2,curve=sin(PI*t),split=U+.064*curve;
              if(abs(split-.214)<.011*curve||abs(split-.632)<.015*curve)q-=98;
              if(abs(split-.29)<.04*curve)q+=28;
            }
            if(V>17.8&&V<26){
              const axis=U-.146+.008*(V-17.8);
              if(abs(axis)<.017)q-=62;
              if(axis>.02&&axis<.058)q+=28
            }
          }else if(style===4){ // high tops, lace bed, woven laces, toe box
            const d=min(U,1-U);
            if(V< -3.65)paint=V< -4.92?dark:cream;
            else if(d<.104&&V> -1.91)paint=abs((V+20)%1.78-.8)<.32?cream:dark;
            else if(abs(d-.212-.044*V)<.034&&V>-2.83&&V<1.1)paint=gold;
            else if(V< -3.11||V>2.32)paint=dark;
          }else if(style===5){
            if(V<.26||V>2.2)paint=gold;
          }else if(style===6){
            if(V>8.6&&V<9.8||V>6.5&&V<7.2)paint=team;
          }
          // Hatching runs with the cloth and grain of the coat.
          if(res>2.52&&(q<133||q>192)){
          const line=V*.863+U*(style===1?39:16)+53,mark=line-Math.trunc(line);
          if(q<133&&mark<.225)q-=32;
          if(q<81){
             const cross=V*.647-U*24+53;
             if(cross-Math.trunc(cross)<.19)q-=25;
          }
          if(q>192&&mark>.91)q+=26
          }
          return paint[max(0,min(255,q|0))];
 }
 function tri(a,b,c,col,style){
   const x=a[0],y=a[1],dx=b[0]-x,dy=b[1]-y,ex=c[0]-x,ey=c[1]-y,det=dx*ey-dy*ex;
   if(abs(det)<.0001)return;
   let x0=max(2,Math.ceil(min(x,b[0],c[0]))),x1=min(W-3,Math.floor(max(x,b[0],c[0]))),
       y0=max(2,Math.ceil(min(y,b[1],c[1]))),y1=min(H-3,Math.floor(max(y,b[1],c[1])));
   if(x0>x1||y0>y1)return;
   lo=min(lo,x0);hi=max(hi,x1);top=min(top,y0);bottom=max(bottom,y1);
   const ix=ey/det,iy=-ex/det,jx=-dy/det,jy=dx/det;
   const l0=ix*(x0-x),m0=jx*(x0-x),dd=x1-x0;
   for(let row=y0;row<=y1;row++){
     let l=l0+iy*(row-y),m=m0+jy*(row-y),o=row*S+x0,end=o+dd;
     for(;o<=end;o++,l+=ix,m+=jx){
       // Stop only when an outside edge can never cross back into the row.
       if(l<-.00001){if(ix<=0)break;continue}
       if(m<-.00001){if(jx<=0)break;continue}
       if(l+m>1.00001){if(ix>=0&&jx>=0)break;continue}
       const h=1-l-m,dp=a[2]*h+b[2]*l+c[2]*m;
       if(z[o]>=dp)continue;
       z[o]=dp;
       let q=a[3]*h+b[3]*l+c[3]*m,paint=col;
       if(style){
          let U=a[4]*h+b[4]*l+c[4]*m,V=a[5]*h+b[5]*l+c[5]*m;
          rgb[o]=tint(U,V,q,paint,style);continue;
       }
       rgb[o]=paint[max(0,min(255,q|0))];
     }
   }
 }
 // Sweep through rings measured on the figure. Each row describes a change
 // in the profile, ink value or fiber direction. Curves close at creases.
 function surface(rows,col,style=0,n=detail?14:10){
    const circ=compass(n);
    let prior=ringA,next=ringB;
    for(let j=0;j<rows.length;j++){
      const row=rows[j],o=row[0],X=row[1],Z=row[2],a=row[3],b=row[4],V=row[5]??0,shade=row[6]??0,
        lx=dot(light,X),lz=dot(light,Z),ex=dot(eye,X),ez=dot(eye,Z);
      for(let h=0;h<=n;h++){
        const u=circ[h],sn=u[0],cs=u[1],point=add(add(o,X,sn*a),Z,cs*b),
          w=world(point),proj=P(w.x,w.y,w.z),lit=sn*lx+cs*lz,rim=abs(sn*ex+cs*ez),q=next[h];
        q[0]=(proj.x-edgeX)*ratio;q[1]=(proj.y-edgeY)*ratio;q[2]=dot(eye,point);
        q[3]=133+lit*114+shade+(rim<.26&&lit>.09?49:0);q[4]=h/n;q[5]=V;
        if(j&&h){
          tri(prior[h-1],prior[h],next[h],col,style);
          tri(prior[h-1],next[h],next[h-1],col,style)
        }
      }
      const swap=prior;prior=next;next=swap;
    }
 }
 function band(a,b,ref,profile,col,style=0,n){
   const axis=unit(sub(b,a)),Z=unit(cross3(axis,ref)),X=unit(cross3(Z,axis));
   surface(profile.map(([t,w,d=w,y=t*34,f=0,bias=0])=>[add(blend(a,b,t),Z,bias),X,Z,w,d,y,f]),col,style,n);
 }
 function line(a,b,w,rad,col,n=6){
   const d=unit(sub(b,a)),X=abs(d.x)<.89?across:up;
   band(a,b,X,[[-.02,.01],[.03,w],[.84,rad],[1,.16]],col,0,n);
 }


 // Hip to neck. The low rib and belt do not turn together. During a
 // crossover the folds trail the ribcage and lean across the numerals.
 const back=turn(forward,r.yawHip),flex=r.pitch,drive=r.run;
 const topCloth=[
  [-5,7.5*pv,4,0,-46],[-1.65,12.7*pv,8.6*pv,0,-36],[1.26,12.4*pv,8.29*pv,1.27,-2],
  [1.85,13.2*pv,8.7*pv,1.82,-28],[4.1,12.6*waist,8.9*waist,3.7,-10],
  [8.2,11.47*waist,7.84*waist,8,4],[15,12.46*wd,8.16*wd,15,1],
  [20.43,13.8*wd,8.73*wd,20.43,2],[25.34,13.5*wd,7.89*wd,25.34,7],
  [27.52,11.7*wd,6.65*wd,27.52,22],[28,6.18*r.neck,5.7*r.neck,28,16],[28.5,.01,.01,28,0]
 ].map(([h,a,b,vv,d])=>{
   const k=clamp(h/26),center=add(blend(hip,shoulders,h/26),chest,.75*sin(k*PI)+.28*flex),
   x=unit(blend(hipRight,right,k)),z=unit(blend(back,chest,k));
   return [center,x,z,a,b,vv,d]
 });
 surface(topCloth,team,1,detail?26:18);
 const neck=5.3*r.neck;
 band(add(shoulders,spine,-2.1),blend(shoulders,head,.65),right,[[0,neck+1.5],[.24,neck+1.1],[.62,neck],[1,neck]],fur,3);
 // Brush follows the sacrum, with the change in direction travelling
 // down its length. Ring marks stay registered as it whips round.
 if(![23,24,25,30,35,37,27,28].includes(i)){
   const brush=i===17||i===36,feather=[31,32,38,40].includes(i),length=brush?31:feather?16:[18,21,22,26].includes(i)?23:34,
   tip=brush||i===11?cream:i===20?brown:dark;
   let last=add(add(hip,spine,-1),back,-6);
   for(let j=1;j<=10;j++){
     const n=j/10,arc=beat*.73-2.13*n,reach=length*n,
      pos=add(add(add(hip,spine,-1+reach*((brush?.1:-.27)+drive*.4+.26*sin(arc)+n*.26)-4.9*sin(PI*n)),back,-6-reach*(.63+.18*drive)),hipRight,reach*(.36*sin(arc*.71)+r.tilt*.6)),
      w=brush||feather?2.23+3.4*sin(PI*n)**.6:1.68-.47*n+Number(i===20&&j>8)*1.6;
     const axis=unit(sub(pos,last));
     band(last,pos,abs(axis.x)<.88?across:up,[[-.23,w],[.97,w*(j===10?.62:1)],[1.13,j===10?.01:w*.84]],j>8||stripe&&j%3===0?tip:fur,spotted?3:0,6);
     last=pos
   }
 }
 for(const {j,top:A,knee:B,heel:C,flex,angle} of leg){
    const Q=r.quad**.83,L=r.calf**.8,ax=turn(across,angle),F=turn(forward,angle),
     thigh=unit(sub(B,A)),calf=unit(sub(C,B)),knee=unit(add(thigh,calf));
    const frame=(center,axis,u,w,d,V,shade=0)=>{
       const Z=unit(cross3(axis,u)),X=unit(cross3(Z,axis));return [center,X,Z,w,d,V,shade]
    };
    surface([
      frame(A,thigh,hipRight,5.3*Q,5.5*Q,0),
      frame(blend(A,B,.54),thigh,hipRight,5.68*Q,6.28*Q,9),
      frame(blend(A,B,.77),thigh,hipRight,4.56*Q,5.5*Q,13),
      frame(B,knee,unit(blend(ax,hipRight,.5)),4.1*L,4.42*L,17,7),
      frame(blend(B,C,.17),calf,ax,3.97*L,4.51*L,22,-30),
      frame(blend(B,C,.32),calf,ax,4.04*L,4.74*L,26),
      frame(blend(B,C,.54),calf,ax,3.69*L,4.0*L,31),
      frame(C,calf,ax,2.42*L,2.73*L,37)
    ],fur,3);
    // Loose shorts get wider at the bottom and lift at the outside seam.
    const Y=unit(blend(thigh,mul(spine,-1),.23)),X=unit(blend(hipRight,ax,.27)),Z=unit(cross3(Y,X));
    const heights=[[-4,5.3,5.34,0,-20],[0,7.06,8.38,1,0],[4,7.44,8.23,4,0],[9.9,7.51,8.14,10,-13],[13.64,7.84,8.16,13.7,1],[14.14,5,5.3,14,-87]];
    surface(heights.map(([h,w,d,u,sh])=>[add(add(A,Y,h),hipRight,j*.33),X,Z,w*sqrt(Q),d*sqrt(Q),u,sh]),team,2);
    band(C,B,ax,[[0,3.1],[.19,3.4*L],[.23,3.2*L],[.31,3.87*L],[.44,4.09*L],[.48,4.24*L],[.5,3.5*L]].map(([t,w])=>[t,w,w+.37,t*20]),cream,6);
    // The foot rolls onto the forefoot. Heel, arch and padded tongue
    // have different cross-sections; the outsole stays above the floor.
    const foot=add(mul(F,cos(flex)),up,sin(flex)),vert=add(mul(up,cos(flex)),F,-sin(flex)),
      floor=-(p.y||0)/scale,offset=max(0,floor-C.y+5.73*vert.y-min(-3.1*foot.y,10.45*foot.y));
    function shoeRow(h,a,b,bias,vh=h,sh=0){
      return [add(add(add(C,up,offset),vert,h),foot,bias),ax,foot,a,b,vh,sh]
    }
    surface([shoeRow(-5.84,.02,.02,3),shoeRow(-5.79,4.71,8.47,3.74),shoeRow(-4.95,4.8,8.48,3.74),shoeRow(-3.32,4.71,8.36,3.68),
      shoeRow(-2.11,4.6,8.05,3.48),shoeRow(-1.34,4.37,6.68,2.27),shoeRow(.12,4.1,5.29,1.21),shoeRow(2.32,4.15,4.39,.13),
      shoeRow(2.94,3.27,3.68,0)],team,4,detail?16:12);
 }
 for(const {j,shoulder:A,elbow:B,wrist:C,tip:T,open,pointing} of arms){
   const h=unit(sub(B,A)),e=unit(sub(C,B)),k=unit(add(h,e)),U=bulk**.69,
    arc=1-dot(h,e),biceps=(4.55+.48*arc)*U,delta=5.43*U,lower=3.98*U,wr=2.64*sqrt(U);
   // Carry the surface normal across the elbow, even in deep flexion.
   let ref=abs(dot(h,right))<.92?right:chest;
   const X=unit(add(ref,h,-dot(h,ref))),N=unit(cross3(h,X)),
      bend=unit(cross3(h,e)),atom=dot(bend,bend)>.1?bend:X;
   function row(o,ax,w,d,V,shade=0){
     const x=add(X,add(ax,h),-dot(X,ax)/max(.002,1+dot(h,ax))),Y=unit(cross3(ax,x));
     return [o,unit(x),Y,w,d,V,shade]
   }
   surface([row(add(A,h,-delta),h,.08,.08,0),
     row(add(A,h,-delta*.68),h,delta*.81,delta*.86,1),
     row(A,h,delta,delta*1.04,4,22),
     row(blend(A,B,.23),h,delta*.95,delta*.91,7,6),
     row(blend(A,B,.35),h,biceps*.89,biceps*.99,8.5,-12),
     row(blend(A,B,.51),h,biceps*.92,biceps*1.05,11,5),
     row(blend(A,B,.77),h,lower*.93,lower,14),
     row(B,k,lower*.87,lower*.95,17,-4),
     row(blend(B,C,.18),e,lower,lower*1.03,20,5),
     row(blend(B,C,.37),e,lower*.95,lower*.99,23,9),
     row(blend(B,C,.67),e,wr*1.14,wr*1.21,28),
     row(C,e,wr,wr,34)
    ],fur,3);
   const bandRows=[[.71,.95],[.74,1.15],[.91,1.11],[.93,1]].map(([k,w])=>[k,w*wr*1.23,w*wr*1.24,(k-.71)*13]);
   band(B,C,atom,bandRows,j<0?cream:team,5);
   // One palm and five digits. Finger lengths and curl change with grip
   // and follow-through. Abduction is outward from the middle finger.
   const D=unit(T),plane=unit(add(right,D,-dot(D,right))),
     tangent=norm(plane)>.02?plane:up,faceN=unit(cross3(D,tangent)),girth=sqrt(wr/2.64),
     palm=add(C,D,3.92*girth);
   band(C,palm,tangent,[[-.45,.17],[.04,wr*.92,wr*.85],[.7,3.07*girth,2.24*girth],[1.12,2.51*girth,1.52*girth],[1.27,.05]],paw,0,8);
   for(let n=-2;n<=2;n++){
     const thumb=n===-2,digit=n===-1,spin=j*(thumb?-2.1:(n-.5)*1.21)*girth,
       o=add(thumb?blend(C,palm,.45):palm,tangent,spin),
       curl=pointing&&!digit?.94:1-open,ln=(thumb?2.9:n===2?2.91:n===0?4.26:3.74)*girth,
       part=add(add(o,D,ln*(1-.61*curl)),tangent,spin*(thumb?.98:.06+.38*open)),
       end=add(part,faceN,ln*curl*.72);
     line(add(o,D,-.93),end,thumb?1.29:1.01,.68,paw,5)
   }
 }


 // The original painted facial likenesses are sampled onto the near
 // contour of the skull. Fingers, ball and brow share the same depth.
 const [hx,hy,hz]=project(head),[sx,sy]=project(shoulders),diam=r.headWidth*res,hd=Math.ceil(min(252,diam*1.98)),
   fx=Math.round(hx-hd*.5),fy=Math.round(hy-hd*.5),
   roll=clamp(atan2(hx-sx,max(1,sy-hy))*.46,-.4,.4);
 ft.clearRect(0,0,hd,hd);
 if(root.RunLooks)root.RunLooks.draw(ft,r.avatar,hx-fx,hy-fy,diam,face-.36*r.yawChest+rest.look,roll+rest.roll,
   {seat:p.id,time:t,move:drive,air:r.air,pulse:rest.pulse,lift:rest.ears,cut:!!s.replayStart});
 else{ft.fillStyle=tone.mid;ft.beginPath();ft.arc(hx-fx,hy-fy,diam*.45,0,tau);ft.fill()}
 const photo=new Uint32Array(ft.getImageData(0,0,hd,hd).data.buffer);
 for(let y=0;y<hd;y++)for(let x=0;x<hd;x++){
   const pixel=photo[y*hd+x],alpha=pixel>>>24;if(alpha<76)continue;
   const a=x+fx,b=y+fy,o=a+b*S;if(a<2||b<2||a>=W-2||b>=H-2)continue;
   const rx=(a-hx)/diam,ry=(b-hy)/diam,dp=hz+4.4+6.3*max(0,1-3.75*(rx*rx+ry*ry));
   if(z[o]>dp)continue;
   z[o]=dp;rgb[o]=pixel|0xff000000;
   lo=min(lo,a);hi=max(hi,a);top=min(top,b);bottom=max(bottom,b)
 }
 if(!Number.isFinite(lo+hi+top+bottom)||hi<=lo||bottom<=top)return r;
 const held=r.held&&options.drawBall&&r.ball,b=held&&project(r.ball),radius=res*.39/scale,rr=radius*radius,
   penWidth=clamp(Math.round(.64*res),1,3),lightInk=color32(33,22,45),inkDeep=color32(21,15,34),
   stride=S*penWidth;
 lo=max(penWidth,lo-penWidth-1);hi=min(W-penWidth-1,hi+penWidth+1);
 top=max(penWidth,top-penWidth-1);bottom=min(H-penWidth-1,bottom+penWidth+1);
 if(held){g.save();options.drawBall();g.restore()}
 // One final ink pass links the complete silhouette. The interior ink
 // only appears at a true drop in depth e.g. triceps against the jersey.
 const fall=max(4.23,6.57/res),fade=max(2.8,4.26/res),bx=held?b[0]:0,by=held?b[1]:0;
 for(let y=top;y<=bottom;y++){
   const inBall=held&&abs(y-by)<radius+2;
   for(let x=lo,o=y*S+lo;x<=hi;x++,o++){
     const d=z[o],near=max(z[o-penWidth],z[o+penWidth],z[o-stride],z[o+stride]);
     if(near< -300&&d< -300){pix[o]=0;continue}
     
     if(inBall&&abs(x-bx)<radius+2){
       const v=rr*1.12-(x-b[0])**2-(y-b[1])**2;
       if(v>0&&max(d,near-1.2)<b[2]+sqrt(v)/res){pix[o]=0;continue}
     }
     const gap=near-d;
     if(d< -300)pix[o]=inkDeep;
     else if(gap>fall)pix[o]=lightInk;
     else{
        let fill=rgb[o];
        if(res>2.18&&gap<=2.8){
          const low=min(z[o-penWidth],z[o+penWidth],z[o-stride],z[o+stride]);
          if(d-low>6.58&&d-low<250)fill=(((fill&0xfcfcfc)>>>2)+0xff18112c)>>>0;
          else if(d-low>250&&z[o-stride]<-300&&d>0)fill=(((fill&0xfefefe)>>>1)+0xff63482d)>>>0;
        }
        if(gap>fade)fill=(((fill&0xfefefe)>>>1)+0xff100b1a)>>>0;
        pix[o]=fill
     }
   }
 }
 const w=hi-lo+1,h=bottom-top+1;
 // A filtered fractional blit may sample beyond the dirty rectangle.
 // Clear the two-pixel edge left by the previous, wider silhouette.
 pen.clearRect(lo-2,top-2,w+4,2);pen.clearRect(lo-2,bottom+1,w+4,2);
 pen.clearRect(lo-2,top,2,h);pen.clearRect(hi+1,top,2,h);
 pen.putImageData(sheet,0,0,lo,top,w,h);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(cv,lo,top,w,h,edgeX+lo/ratio,edgeY+top/ratio,w/ratio,h/ratio);
 g.restore();
 return r;
}

// The locker room uses exactly the same joints and uniforms as a live game.
const roomClocks=new WeakMap();
function roomPhase(ctx,time,d){
  const prev=roomClocks.get(ctx),dt=prev?time-prev.time:0;
  const phase=prev&&dt>=0&&dt<.19?prev.phase+dt*d.tempoScale:time*d.tempoScale;
  roomClocks.set(ctx,{time,phase});return phase;
}
function preview(g,{build={},avatar='sa7000',x,y,height,yaw=0,time=0,team=0,number=build.number??23,shoot=false,clock=time}){
  const hand=build.hand||1,p={id:team?1:0,team,number,build,look:avatar,x:0,z:0,y:0,
      yaw:PI-yaw,hand,stride:0,act:'idle',anim:0},
    d=dimensions(p),k=height*12/87,tilt=.142,mag=sqrt(1-tilt*tilt),
    P=(x0,y0,z0)=>({x:x+z0*k,y:y-(x0*tilt+y0*mag)*k,k}),
    phase=roomPhase(g,clock,d),rise=1-abs((phase*2.83)%2-1),bounce=1-(1-rise)**2,rad=.39,
    out=24.4+max(0,d.width-1)*16+d.role*.61+d.reach*.78,
    arcHeight=36.1+d.role*2.11+d.stature*1.12+.64*d.mass,
    ball={...d.world(v(hand*(out+(3.7-.43*d.role)*sin(phase*2.1)),
      rad/d.scale+bounce*(arcHeight+2.5*cos(phase*1.62)),10+3*cos(phase*2.6))),who:p.id,phase:(phase*2.83)%2},
    R=k*rad;
  p.motionTime=phase;
  let visibility=1;
  if(shoot){
    const form=shotProfile(build),style=form?0:build.style||0,h=(build.height||76)/12,
      secs=(.756+.0022*(77-(build.mid||76)))*(form?.duration||(style===1?.92:style===2?1.08:1)),
      release=secs*.958,flight=time-release,
      pct=clamp(time/secs),high=ease(.14,.87,pct),
      lift=(1.4+.016*(build.vert||74))*.89*(form?.lift||(style===2?1.10:1)),
      arc=q=>4*q*(1-q)*lift,when=u=>clamp((u-.33*secs)/(1.14*secs));
    p.span=secs;
    p.shotMotion='jump';
    p.y=arc(when(time));
    const displacement=(form?.drift||0)*ease(.33*secs,release,time)*(1-ease(secs*1.51,2.3,time)),
      heightOffset=form?.release||0,lateralOffset=.2*(form?.elbow||0);
    p.x=displacement*d.c;p.z=displacement*d.s;
    if(time<=release){
      p.act='shot';p.charging=true;p.anim=pct;
      const gathered=d.world(v(hand*mix(.84,.37+lateralOffset,high)/d.scale,mix(55,112+heightOffset/d.scale,high),mix(mix(1.46,h*.27,ease(.04,.42,high)),1.03,ease(.79,1,high))/d.scale));
      Object.assign(ball,blend(ball,gathered,ease(0,.16,time)));
    }else{
      const landing=1.47*secs;
      if(flight<.42){
        p.act='release';p.prevAct='shot';p.span=.42;p.anim=flight/.42;
      }else if(time<landing+.18){
        p.act='land';p.span=.18;p.anim=clamp((time-landing)/.18);
      }
      if(flight<.56){
        ball.who=-1;
        const launch=d.world(v(hand*(.37+lateralOffset)/d.scale,0,(1.03+10*flight)/d.scale));
        Object.assign(ball,launch,{y:arc(when(release))+h*1.12+heightOffset+flight*(9+(form?.arc||0)-18*flight)});
        visibility=1-ease(.05,.27,flight);
      }else{
        const returned=ease(.56,.84,flight);
        visibility=returned;
        ball.who=p.id;
      }
    }
  }
  const B=P(ball.x,ball.y,ball.z),S=P(ball.x,0,ball.z);
  P.eye=v(-170,27,0);
  const anchor=P(p.x,0,p.z);
  g.save();g.translate(anchor.x,anchor.y);
  g.scale((height/100)*(.74+.26*d.pelvis),(height/100)*(.95+.14*d.mass));
  const sh=g.createRadialGradient(0,0,1,0,0,23);
  sh.addColorStop(0,'#120c2ca6');sh.addColorStop(1,'#130b2300');
  g.scale(1,.22);g.fillStyle=sh;g.fillRect(-23,-23,46,46);g.restore();
  g.save();
  g.save();g.globalAlpha*=visibility;g.fillStyle='#120b25'+(bounce>.43?'45':'70');
  g.beginPath();g.ellipse(S.x,S.y,R*(.5+.28*bounce),R*.21,0,0,tau);g.fill();
  g.restore();
  const drawBall=()=>{
    g.globalAlpha*=visibility;
    g.translate(B.x,B.y);g.scale(R,R);g.rotate(-clock*1.2);
    const light=g.createRadialGradient(-.34,-.49,.04,-.08,-.13,1);
    for(const [v,c] of [[0,'#ffd280'],[.37,'#ff912e'],[.75,'#e44f1f'],[1,'#872039']])light.addColorStop(v,c);
    g.fillStyle=light;g.strokeStyle=ink;g.lineWidth=.15;
    g.beginPath();g.arc(0,0,1,0,tau);g.fill();g.stroke();
    g.lineWidth=.089;g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(.04,.45,1,0);
    g.moveTo(0,-1);g.quadraticCurveTo(-.31,.11,0,1);
    for(const j of [-1,1]){
      g.moveTo(-.64,j*.7);g.quadraticCurveTo(-.6,j*.18,.3,j*.65);g.quadraticCurveTo(.47,j*.69,.7,j*.6);
    }
    g.stroke();g.strokeStyle='#ffe68cc4';g.lineWidth=.098;
    g.beginPath();g.arc(0,0,.78,-2.52,-1.72);g.stroke();
  };
  const rig=draw(g,P,p,{ball,age:clock},clock,{preview:true,drawBall});
  if(ball.who<0&&visibility>0)drawBall();
  g.restore();return rig;
}

root.RunPlayers={pose,draw,preview,reset,expose}; if(typeof module!=="undefined"&&module.exports)module.exports=root.RunPlayers;})(typeof window==="undefined"?globalThis:window);