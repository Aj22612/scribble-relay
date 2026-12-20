/* Sunset Hoops · the starting lineup.
   The only selection persisted by the caller is a validated roster entry. */
(() => {
'use strict';
const comparison={
  cheetah:'Stephen Curry',fox:'Kyrie Irving',unicorn:'Magic Johnson',bulldog:'Chris Paul',rabbit:'Derrick Rose',
  goat:'Michael Jordan',tiger:'Kobe Bryant',jaguar:'Dwyane Wade',bison:'James Harden',hawk:'Klay Thompson',
  lion:'LeBron James',flamingo:'Kevin Durant',eagle:'Larry Bird',panther:'Kawhi Leonard',lynx:'Scottie Pippen',
  stag:'Giannis Antetokounmpo',bear:'Dirk Nowitzki',elephant:'Tim Duncan',wolf:'Kevin Garnett',boar:'Charles Barkley',
  gorilla:'Shaq',panda:'Nikola Jokić',crane:'Kareem Abdul-Jabbar',leopard:'Hakeem Olajuwon',giraffe:'Victor Wembanyama'
};
const accent=['#ffbf36','#ff8f61','#93e4ca','#a6d8ff','#ffbdc7'];
const cues={
  cheetah:'Tap X and time E for the stepback. Inside 10.5 ft, hold Space or Y / Triangle for a floater. Inside 6.6 ft, the same button gives you a layup.',
  fox:'Tap Z from the right hand or C from the left. Immediately drive inside 10 ft and hold E for a layup.',
  unicorn:'Aim toward the cutter and press T + R, or hold T and tap their number.',
  bulldog:'Stop 11–18 ft out, just off the lane. Hold E to shoot or aim and press R to pass.',
  rabbit:'Hold Shift, cross with Z or C and time Space near the rim.',
  goat:'Hold Shift and move sideways across the rim. Hold Space and release in green.',
  tiger:'Move backward with Shift + S, then hold E and release in green.',
  jaguar:'Get past the front of the rim on the baseline and hold E.',
  bison:'During a drive tap X twice, then hold E and release in green.',
  hawk:'Plant in the corner beyond the arc. Start holding E within a second of the catch, then release in green.',
  lion:'Sprint with Shift. Hold Space to dunk or aim and press R for the kick-out.',
  flamingo:'Plant at least 12 ft out. Hold E and release as the marker reaches the green zone.',
  eagle:'Aim across court and press R or tap a receiver’s number. Look for a pass more than 22 ft across.',
  panther:'Press R as the ball comes out. Stop in mid-range and time E within five seconds.',
  lynx:'Cut across the pass, sprint with Shift, then aim and press R.',
  stag:'Jump with Space for a defensive board. Sprint with Shift and time Space within six seconds.',
  bear:'Hold G to post up. Add Shift and hold E, releasing in green.',
  elephant:'From 6–17 ft out and at least 3 ft to either side of center, hold E. For a post fade, hold G + Shift + E.',
  wolf:'Hold T off the ball. Release to pop out, call with R and time E.',
  boar:'Time Space for the rebound. From inside 10 ft, immediately hold E and release in green.',
  gorilla:'Back down with G, release it, then hold Space without sprinting.',
  panda:'Inside 19 ft, aim R at a teammate closer to the rim. For a floater, drive straight and double-tap E with Shift.',
  crane:'Inside 12 ft, hold G, then hold E without sprinting or backing away. Release in green.',
  leopard:'Post with G. Move sideways and release G for the spin, then time E inside 13 ft.',
  giraffe:'Jump with Space, sprint with Shift, then time Space as the lob arrives.'
};
const moveGroups=[['handles','Dribbles'],['gathers','Gathers'],['finish','Finishes'],['post','Post moves'],['dunks','Dunks']];
const statsTitle='Moves & stats';
let currentDialog=null;
function reportMarkup(B){
  const groups=B.categories.map(([name,list],i)=>'<section style="--tone:'+
    ['#cd501d','#1864bb','#7b4eb1','#007265','#974164'][i]+'"><h4>'+name+'</h4>'+
    list.split(' ').map(key=>'<div class="rp-line" data-stat="'+key+'"><span>'+
      B.labels[B.keys.indexOf(key)]+'</span><div><i></i></div><b></b></div>').join('')+'</section>');
  return [
    '<section class="rp-report" hidden aria-label="'+statsTitle+'">',
      '<div class="rp-scroll" tabindex="0">',
        '<section class="rp-profile">',
          '<div class="rp-cover"><b id="rp-jersey"></b></div>',
          '<div><span id="rp-pos"></span><h3 id="rp-fullname" aria-live="polite"></h3>',
          '<strong id="rp-type"></strong><p id="rp-compare"></p></div>',
          '<dl class="rp-spec">'+['Height','Weight','Wingspan','Hand','Frame','Muscle'].map((v,i)=>'<div><dt>'+v+'</dt><dd id="rp-spec-'+i+'"></dd></div>').join('')+'</dl>',
        '</section>',
        '<section class="rp-package" aria-labelledby="rp-kit-name">',
          '<h4><span>Available moves</span><strong id="rp-kit-name"></strong></h4>',
          '<dl>'+moveGroups.map(([key,label])=>'<div><dt>'+label+'</dt><dd id="rp-moves-'+key+'"></dd></div>').join('')+'</dl>',
          '<p id="rp-open-shot"></p>',
        '</section>',
        '<div class="rp-chart"><div>'+groups.slice(0,3).join('')+'</div><div>'+groups.slice(3).join('')+'</div></div>',
        '<div class="rp-notes"><div><h4>Signature move</h4><strong id="rp-signature"></strong><p id="rp-plan"></p><p id="rp-keys"></p></div>',
        '<div><h4>Takeover</h4><strong id="rp-special"></strong><p id="rp-boost"></p><p>Press B or View with a full meter.</p></div></div>',
      '</div>',
      '<div class="rp-nav">',
        '<button type="button" class="rp-action rp-back">Roster</button>',
        '<button type="button" class="rp-arrow rp-prev" aria-label="Previous player">‹</button>',
        '<span id="rp-count"></span>',
        '<button type="button" class="rp-arrow rp-next" aria-label="Next player">›</button>',
        '<button type="button" class="rp-action rp-confirm">Equip</button>',
      '</div>',
    '</section>'
  ].join('');
}
function markup(B,cards){
  const tiles=cards.map(({animal,name,role},i)=>{
    const [,position]=B.positions[role];
    return '<button type="button" class="rp-tile" data-animal="'+animal+'" data-pick="'+i+'" '+
      'style="--tint:'+accent[role]+'" aria-label="'+name+', '+position+'">'+
      '<span class="rp-photo" aria-hidden="true"></span><strong>'+name+'</strong></button>';
  }).join('');
  return [
    '<header class="rp-banner"><div><span>Sunset Hoops</span><h2 id="rp-title">Choose your player</h2></div>',
      '<p class="rp-rule">Release in <b>green</b> or miss</p>',
      '<p id="rp-playing"></p>',
      '<button type="button" class="rp-action rp-exit" aria-label="Close without changing player">×</button>',
    '</header>',
    '<div class="rp-desk">',
      '<section class="rp-bio" aria-live="polite">',
        '<span id="rp-role"></span><h3 id="rp-hero"></h3>',
        '<strong id="rp-title-type"></strong><p id="rp-like"></p>',
        '<dl class="rp-frame">'+['Height','Weight','Wingspan'].map((v,i)=>'<div><dt>'+v+'</dt><dd id="rp-size-'+i+'"></dd></div>').join('')+'</dl>',
        '<button type="button" class="rp-action rp-full" aria-controls="rp-report">'+statsTitle+'</button>',
      '</section>',
      '<section class="rp-stage" aria-label="Animated player preview">',
        '<canvas id="rp-model" width="768" height="960" aria-label="Drag horizontally to turn your player"></canvas>',
        '<button type="button" class="rp-watch" aria-label="Preview jump shot" aria-keyshortcuts="E">▶ Jump shot</button>',
      '</section>',
      '<div class="rp-sheet">',
        '<section class="rp-paper" aria-live="polite" aria-atomic="true">',
          '<div class="rp-ratings"><h4>Featured skills</h4>'+[0,1,2].map(i=>
            '<div class="rp-skill"><span id="rp-label-'+i+'"></span><b id="rp-rating-'+i+'"></b><div><i id="rp-fill-'+i+'"></i></div></div>').join('')+'</div>',
          '<div class="rp-play"><h4>Signature move</h4><strong id="rp-move"></strong><p id="rp-tip"></p></div>',
          '<div class="rp-summary"><span id="rp-dribbles"></span><span id="rp-gathers"></span><span id="rp-dunks"></span></div>',
          '<p class="rp-power">Takeover <b id="rp-power"></b></p>',
        '</section>',
        '<button type="button" class="rp-action rp-equip">Equip</button>',
      '</div>',
    '</div>',
    '<section class="rp-deck">',
      '<nav class="rp-roles" aria-label="Position">'+B.positions.map(([abbr,position],i)=>
        '<button type="button" data-role="'+i+'" aria-label="'+position+'"><span>'+position+'</span><b>'+abbr+'</b></button>').join('')+'</nav>',
      '<div class="rp-picks" role="group" aria-label="Available players">'+tiles+'</div>',
    '</section>',reportMarkup(B)
  ].join('');
}
function open(current,commit){
  currentDialog?.close();
  const B=window.RunBuild,M=window.RunMotion;
  const cards=B.presets;
  const initial=B.sanitizeBuild(current);
  const active=Math.max(0,cards.findIndex(c=>c.animal===initial.animal));
  const dialog=document.createElement('dialog');
  currentDialog=dialog;
  dialog.className='run-shop';
  dialog.setAttribute('aria-labelledby','rp-title');
  dialog.innerHTML=markup(B,cards);
  document.body.append(dialog);
  const q=selector=>dialog.querySelector(selector);
  const set=(id,value)=>q('#rp-'+id).textContent=value;
  const tiles=Array.from(dialog.querySelectorAll('[data-pick]'));
  const roles=Array.from(dialog.querySelectorAll('[data-role]'));
  const lines=roles.map((_,r)=>cards.map((c,i)=>c.role===r?i:-1).filter(i=>i>=0));
  const selected=lines.map(line=>line[0]);
  const canvas=q('#rp-model'),ctx=canvas.getContext('2d');
  const equip=q('.rp-equip');
  const report=q('.rp-report');
  report.id='rp-report';
  const stats=Array.from(report.querySelectorAll('[data-stat]'));
  function refreshReport(){
    const card=cards[index],power=B.takeovers[player.takeover];
    q('.rp-cover').style.backgroundImage=getComputedStyle(tiles[index].querySelector('.rp-photo')).backgroundImage;
    set('jersey','#'+player.number);
    set('pos',B.positions[card.role][1]);
    set('fullname',card.name);
    set('type',card.title);
    set('compare','Plays like '+comparison[card.animal]);
    set('kit-name',kit.name);
    for(const [group] of moveGroups){
      const names=kit[group].map(id=>M.moveTitle(group,id));
      set('moves-'+group,names.join(' · ')||(group==='dunks'?'No dunks. Use Space for a layup or floater.':'None'));
    }
    const dunkRule=player.dunk>=85
      ?' Your 85+ dunk rating gives wide-open dunks 20%.'
      :' Wide-open dunks need an 85+ rating to reach 20%.';
    set('open-shot','Time every shot. Green caps at 5% for threes and free throws, 8% for twos including hooks and floaters, and 20% for layups'+(kit.dunks.length?' and dunks.'+dunkRule:'.'));
    [...B.measurements(build),player.hand<0?'Left':'Right',B.physique[player.physique],player.muscle].forEach((v,i)=>set('spec-'+i,v));
    for(const line of stats){
      const key=line.dataset.stat,n=player[key],disabled=!kit.dunks.length&&key==='dunk';
      line.querySelector('span').textContent=disabled?'No dunks':B.labels[B.keys.indexOf(key)];
      line.querySelector('i').style.width=(disabled?0:n)+'%';
      const value=line.querySelector('b');
      value.textContent=n;
      value.hidden=disabled;
    }
    set('signature',card.move);set('plan',card.tip);set('keys',cues[card.animal]);
    set('special',power[0]);
    const extra={0:'Wider green window.',10:'Fadeaways refund 5 stamina.',15:'Teammates within 20 ft get +6 to scoring and handles.'};
    set('boost','+'+(player.takeover===16?6:12)+' to '+power[2].toLowerCase()+' for 18 seconds. Restores stamina. '+(extra[player.takeover]||''));
    set('count',(index+1)+' / '+cards.length);
    q('.rp-confirm').textContent='Equip '+card.name;
  }
  function detail(on){
    dialog.classList.toggle('rp-detail',on);
    q('.rp-desk').hidden=q('.rp-deck').hidden=on;
    report.hidden=!on;
    set('title',on?statsTitle:'Choose your player');
    q('.rp-exit').setAttribute('aria-label',on?'Return to roster':'Close without changing player');
    dialog.scrollTop=0;
    if(on){refreshReport();q('.rp-scroll').scrollTop=0}
    q(on?'.rp-next':'.rp-full').focus({preventScroll:true});
  }
  function cycle(step){select((index+step+cards.length)%cards.length)}
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches||
    document.documentElement.hasAttribute('data-sa-motion');
  let index=-1,build,player,kit,animation,last=0,time=0,yaw=0,angle=0,drag=null;
  let byPointer=false,committed=false,shot=-1;
  const watch=q('.rp-watch');
  const previewShot=()=>{
    if(!report.hidden||shot>=0)return;
    shot=0;
    watch.setAttribute('aria-busy','true');
    watch.textContent='Shooting…';
  };
  const endPreview=()=>{
    shot=-1;
    watch.removeAttribute('aria-busy');
    watch.textContent='▶ Jump shot';
  };
  watch.onclick=previewShot;
  function select(i){
    if(index===i)return;
    index=i;endPreview();
    const card=cards[i];
    build=B.sanitizeBuild({animal:card.animal});
    player=B.ratings(build);
    kit=M.kit(card.animal);
    dialog.classList.toggle('rp-touch-only',!kit.dunks.length);
    const count=(moves,label)=>moves.length+' '+label+(moves.length===1?'':'s');
    set('dribbles',count(kit.handles,'dribble'));
    set('gathers',count(kit.gathers,'gather'));
    set('dunks',kit.dunks.length?count(kit.dunks,'dunk'):'No dunks');
    const [,position]=B.positions[card.role];
    selected[card.role]=i;
    roles.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===card.role)));
    tiles.forEach((tile,n)=>{
      tile.hidden=cards[n].role!==card.role;
      tile.setAttribute('aria-pressed',String(n===i));
      tile.dataset.cmd=n===i?'start':'pick';
    });
    dialog.style.setProperty('--tint',accent[card.role]);
    set('role',position);set('hero',card.name);
    set('title-type',card.title);set('like','Plays like '+comparison[card.animal]);
    B.measurements(build).forEach((value,n)=>set('size-'+n,value));
    card.top.slice(0,3).forEach((k,n)=>{
      const rating=player[B.keys[k]];
      set('label-'+n,B.labels[k]);set('rating-'+n,rating);
      q('#rp-fill-'+n).style.width=rating+'%';
    });
    set('move',card.move);set('tip',card.tip);
    set('power',B.takeovers[player.takeover][0]);
    equip.textContent='Equip '+card.name;
    if(!report.hidden)refreshReport();
    angle=yaw=0;
    window.RunPlayers?.reset?.(ctx);
    if(!reduced()&&canvas.animate){
      canvas.getAnimations().forEach(a=>a.cancel());
      canvas.animate([{opacity:.15,transform:'translateX(9px)'},{opacity:1,transform:'translateX(0)'}],
        {duration:170,easing:'cubic-bezier(.22,.8,.3,1)'});
    }
  }
  function frame(now){
    if(!dialog.open)return;
    const dt=Math.min(.065,Math.max(0,(now-last)*.001));last=now;
    const still=reduced();
    if(!still||shot>=0)time+=dt;
    if(shot>=0&&(shot+=dt)>2.24)endPreview();
    yaw+=(angle-yaw)*(still||drag?1:1-Math.exp(-16*dt));
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w&&h&&window.RunPlayers?.preview){
      const scale=Math.min(2.5,Math.max(1.5,window.devicePixelRatio||1));
      const ww=Math.round(w*scale),hh=Math.round(h*scale);
      if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh}
      ctx.save();ctx.clearRect(0,0,ww,hh);ctx.scale(scale,scale);
      const avatar=window.RunLooks.forPlayer(build.animal,window.Cabinet?.look);
      const shoot=shot>=0;
      const shift=shoot?Math.max(0,Math.min(shot/.28,1,(2.24-shot)/.5)):0;
      const height=Math.min(h*(.78-.254*shift*shift*(3-2*shift)),w*1.08);
      window.RunPlayers.preview(ctx,{build:{...build,...player},avatar,x:w*.5,y:h*.874,
        height,yaw,clock:time,shoot,time:shoot?shot:time,number:player.number??23,team:0});
      ctx.restore();
    }
    animation=requestAnimationFrame(frame);
  }
  function choose(){
    if(committed||!dialog.open)return;
    committed=true;
    commit?.(B.sanitizeBuild({animal:build.animal}));
    dialog.close();
  }
  set('playing','Equipped · '+cards[active].name);
  q('.rp-exit').onclick=()=>report.hidden?dialog.close():detail(false);
  q('.rp-full').onclick=()=>detail(true);
  q('.rp-back').onclick=()=>detail(false);
  q('.rp-prev').onclick=()=>cycle(-1);
  q('.rp-next').onclick=()=>cycle(1);
  equip.onclick=q('.rp-confirm').onclick=choose;
  dialog.addEventListener('cancel',e=>{if(!report.hidden){e.preventDefault();detail(false)}});
  roles.forEach((el,n)=>el.onclick=()=>{
    select(selected[n]);
    tiles[index].focus({preventScroll:true});
  });
  tiles.forEach((el,n)=>{
    // The cabinet's gamepad navigator moves focus with the d-pad and sends
    // a native click on A. Pointer users can inspect a card before equipping.
    el.onfocus=()=>{if(!byPointer)select(n)};
    el.onclick=e=>{
      select(n);
      if(e.detail===0)choose();
      byPointer=false;
    };
  });
  dialog.addEventListener('pointerdown',()=>{byPointer=true});
  dialog.addEventListener('pointerup',()=>{byPointer=false});
  dialog.addEventListener('pointercancel',()=>{byPointer=false});
  dialog.addEventListener('keydown',e=>{
    byPointer=false;
    const role=cards[index].role,line=lines[role],column=line.indexOf(index);
    const jump={ArrowRight:1,ArrowLeft:-1}[e.key];
    if(!report.hidden){
      if(jump){e.preventDefault();cycle(jump)}
      else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();q('.rp-scroll').scrollBy({top:e.key==='ArrowUp'?-72:72});
      }
      return;
    }
    if(e.code==='KeyE'&&!e.repeat){e.preventDefault();previewShot();return}
    let next;
    if(jump)next=line[(column+jump+line.length)%line.length];
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      const row=(role+(e.key==='ArrowUp'?-1:1)+lines.length)%lines.length;
      next=lines[row][column]??selected[row];
    }else if(e.key==='Home')next=line[0];
    else if(e.key==='End')next=line[line.length-1];
    else return;
    e.preventDefault();select(next);tiles[next].focus({preventScroll:true});
  });
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,angle,id:e.pointerId};
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag&&drag.id===e.pointerId)angle=drag.angle+(e.clientX-drag.x)*Math.PI*2/canvas.clientWidth;
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null});
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(animation);
    if(currentDialog===dialog)currentDialog=null;
    dialog.remove();
  },{once:true});
  select(active);tiles[active].autofocus=true;
  dialog.showModal();
  window.RunLooks?.preload?.();
  animation=requestAnimationFrame(frame);
}
window.RunShop=window.Scout={open};
})();
