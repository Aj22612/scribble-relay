// Ticket payout theatre. This view never changes the player's balance.
(() => {
  'use strict';
  if (window.Dispenser) return;
  // Center of the illustrated slot, paper arc, mascot movement and timing.
  const cabinets={
    scribble:   {x:.5000,y:.8519,arc:.118,lift:.055,turn:8,delay:540,rhythm:1000,
      lights:[[37.8,68.5],[42.2,68.5],[55,66.4,8],[67,66.4,8],[78.7,66.4,8]]},
    jokejam:    {x:.5016,y:.8538,arc:.15,lift:.082,turn:-9,delay:470,rhythm:750,
      lights:[[37.3,69.2],[12.6,18.7],[25,12.2],[37.6,9.6],[50.5,6.9],[63.2,9.6],[76.3,12.1],[88.1,18.7],[42,69.2]]},
    scamhammer: {x:.5058,y:.8447,arc:.10,lift:.036,turn:5,delay:530,rhythm:1060,
      lights:[[38,66.2],[42.6,66.2],[56.3,64.6,8],[67.5,64.6,8],[79.4,64.6,8]]},
    farout:     {x:.5008,y:.8507,arc:.156,lift:.102,turn:-6,delay:430,rhythm:1080,
      lights:[[9.5,45,5],[9.5,41.3,5],[10,37.5,5],[42.1,7.4,8],[50.3,7.2,8],[57.9,7.4,8],[89.3,37.5,5],[90,41.3,5],[90,45,5]]}
  };
  const storageKey='sa:payout-animation:v1';
  const shown=new Set(), hosts=new WeakMap(), active=new Map();
  try {
    const saved=JSON.parse(sessionStorage.getItem(storageKey));
    if(Array.isArray(saved))saved.slice(-64).forEach(k=>shown.add(k));
  } catch {}
  function remember(id){
    if(!id)return;
    shown.add(id);
    if(shown.size>64)shown.delete(shown.values().next().value);
    try{sessionStorage.setItem(storageKey,JSON.stringify(Array.from(shown)))}catch{}
  }
  const clamp=n=>Math.min(1,Math.max(0,n));
  const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
  const amount=n=>Math.min(40,Math.max(0,Math.floor(Number(n)||0)));
  const prefersStill=()=>window.ArcadePrefs?.get('motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ticketArt='/arcade/glyph-ticket.webp';
  function ticket(){
    const el=document.createElement('div');
    el.className='dp-ticket';
    return el;
  }

  function create(game,id,qty){
    const cfg=cabinets[game];
    const root=document.createElement('div');
    root.className='sa-dispenser';
    root.dataset.cabinet=game;
    root.setAttribute('role','group');
    root.setAttribute('aria-label','Tickets');
    const path='/arcade/'+game;
    const poses=[1,2,3].map(i=>'<img alt="" draggable="false" src="'+path+'-react-'+i+'.webp">').join('');
    const lights=cfg.lights.map(([x,y,size=6])=>
      '<i class="dp-lamp" style="left:'+x+'%;top:'+y+'%;width:'+size+'%"></i>').join('');
    const effect='<i class="dp-effect" style="background-image:url(/arcade/fx-'+game+'.webp)"></i>';
    root.innerHTML=`
      <div class="dp-case">
        <div class="dp-stage" aria-hidden="true">
          <div class="dp-set">
            <div class="dp-machine">
              <img alt="" draggable="false" src="${path}-cabinet.webp">
              <div class="dp-screen"><i class="dp-shine"></i>${game==='scribble'?effect:''}</div>
              <i class="dp-glint"></i>${lights}
              <div class="dp-slot" style="left:${cfg.x*100}%;top:${cfg.y*100-1}%"><div class="dp-feed"></div></div>
            </div>
            <div class="dp-mascot">${poses}${game==='scribble'?'':effect}</div>
            <div class="dp-paper"></div>
          </div>
        </div>
        <div class="dp-slip">
          <div class="dp-status"></div>
          <div class="dp-total">
            <img src="${ticketArt}" draggable="false" alt="">
            <b aria-hidden="true"></b>
            <span aria-hidden="true">${qty===1?'Ticket':'Tickets'}</span>
          </div>
          <div class="dp-detail"></div>
          <div class="dp-actions">
            <button type="button" class="dp-packs" hidden>Packs</button>
          </div>
        </div>
      </div>`;
    const $=s=>root.querySelector(s);
    const set=$('.dp-set'),machine=$('.dp-machine'),mascot=$('.dp-mascot');
    const frames=Array.from(mascot.querySelectorAll('img')),paper=$('.dp-paper'),count=$('.dp-total b');
    const foil=$('.dp-feed'), lamps=Array.from(machine.querySelectorAll('.dp-lamp'));
    const fx=$('.dp-effect'),glint=$('.dp-glint'),shine=$('.dp-shine');
    const status=$('.dp-status'),detail=$('.dp-detail'),packs=$('.dp-packs');
    $('.dp-total').setAttribute('aria-label',qty+(qty===1?' ticket':' tickets'));
    $('.dp-total').setAttribute('role','img');
    const sheets=Array.from({length:qty},()=>ticket());
    sheets.forEach(el=>paper.appendChild(el));
    let rendered=-1,pose=-1,frame=0,observer=null,visibility=null,disposed=false,token=0;
    let credited=false;
    const sign=n=>n?'+'+n:'0';
    const showCount=n=>{
      if(rendered===n)return;
      rendered=n;count.textContent=sign(n);
    };
    const showPose=n=>{
      if(pose===n)return;
      pose=n;frames.forEach((img,i)=>img.style.visibility=i===n?'visible':'hidden');
    };
    function update(data){
      credited=!!data.credited&&!data.local;
      status.textContent=data.local?'One screen · Unsaved':!qty?'No tickets earned':
        credited?'Added to balance':window.SA?.user?.()?'Not saved':'Guest · Unsaved';
      detail.textContent=String(data.detail??'');
      detail.hidden=!detail.textContent;
      packs.hidden=!credited||typeof window.Wardrobe?.open!=='function';
      $('.dp-actions').hidden=packs.hidden;
    }
    packs.onclick=()=>{if(credited)window.Wardrobe?.open?.(null,'packs')};

    // Position is relative to the stage, so a settled stack stays aligned after rotation.
    function pile(i){
      return {x:.61+Math.sin(i*2.4)*.018, y:.881-Math.min(6,i)*.006, angle:Math.sin(i*1.91)*7-4};
    }
    const positions=sheets.map((_,i)=>pile(i));
    function land(i,delivered=qty){
      const n=sheets[i];
      const p=positions[i];
      // A growing stack compresses under each new sheet, keeping seven edges visible.
      const depth=i-Math.max(0,delivered-7);
      n.classList.remove('dp-flight');
      n.style.left=(p.x*100)+'%';
      n.style.top=(88.1-depth*.6)+'%';
      n.style.transform='translate(-50%,-50%) rotate('+p.angle+'deg) rotateX(34deg)';
      n.hidden=false;
    }
    function idle(){
      machine.style.transform=mascot.style.transform=count.style.transform='';
      lamps.forEach(el=>el.style.opacity=0);
      fx.style.opacity=glint.style.opacity=shine.style.opacity='0';
      foil.style.transform='translateY(-100%)';
      paper.style.setProperty?.('--dp-sink','0px');
    }
    function stop(){
      token++;
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      observer?.disconnect();observer=null;
      visibility?.disconnect();visibility=null;
      if(id&&active.get(id)===api)active.delete(id);
    }
    function settle(){
      stop();
      idle();
      showCount(qty);showPose(qty?2:0);
      $('.dp-actions').hidden=packs.hidden;
      sheets.forEach((el,i)=>{if(i>=qty-7)land(i);else el.hidden=true});
    }

    // Measure once per size change, including any scale applied by an enclosing game.
    function dimensions(){
      const W=set.clientWidth,H=set.clientHeight;
      const m=machine.offsetWidth, mh=machine.offsetHeight;
      return {W,H,m,mh,x:machine.offsetLeft+m*cfg.x,y:machine.offsetTop+mh*cfg.y};
    }

    function run(){
      if(disposed)return;
      stop();
      remember(id);
      if(!qty||prefersStill()||typeof requestAnimationFrame!=='function'){settle();return}
      if(id)active.set(id,api);
      const power=qty/40;
      const {delay,rhythm}=cfg,spacing=85+158/(1+qty*.25);
      const flight=490+power*56;
      const last=delay+(qty-1)*spacing;
      const finish=last+flight;
      let g=dimensions(),start=null,sounded=false;
      idle();showCount(0);showPose(0);
      sheets.forEach(img=>{img.hidden=true;img.classList.remove('dp-flight')});

      // The first ticket advances slowly enough to see its perforated leading edge.
      // The paper stays anchored to the illustrated slot until the last edge clears.
      function advance(time,through){
        const next=through+1;
        const duration=next===0?254:Math.min(155,spacing*.85);
        const rollout=clamp(1-(delay+spacing*next-time)/duration);
        const feed=next>=qty?0:rollout*.46+smooth(rollout)*.54;
        foil.style.transform='translateY('+((feed-1)*100)+'%)';
      }

      function eject(i,ms,delivered){
        const node=sheets[i],p=positions[i];
        const t=clamp(ms/flight);
        if(ms<0)return;
        const rest=ms-flight;
        if(rest>=184){
          if(node.classList.contains('dp-flight')||node.hidden||rendered<delivered)land(i,delivered);
          return;
        }
        // Match the foreshortened strip exactly at release. The paper bends back
        // as it clears the roller, turns in the air, then rocks twice on landing.
        const glide=smooth(t),lift=4*t*(1-t);
        const turn=i%2===0?1:-1;
        const hop=rest<=0?0:Math.abs(Math.sin(rest*Math.PI/92))*(1-rest/184)**1.75;
        const altitude=g.H*(cfg.arc*(.79+.34*power)+.014*(i%3));
        const x=g.x+(g.W*p.x-g.x)*(t*.81+glide*.19)+turn*g.W*.009*hop;
        const startY=g.y+g.m*.057;
        const y=startY+(g.H*p.y-startY)*t-lift*altitude-hop*g.H*.041;
        const tilt=p.angle*t+turn*(lift*Math.sin(t*5.2)*17+hop*10);
        const yaw=turn*lift*(47+power*19);
        const pitch=60*(1-glide)+34*glide-53*lift+hop*22;
        const scale=(g.m*.38/(g.W*.14))*(1-glide)+glide;
        node.classList.add('dp-flight');node.hidden=false;
        node.style.left='0';node.style.top='0';
        node.style.setProperty?.('--foil-x',(137-173*glide)+'%');
        node.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+tilt+'deg) rotateX('+pitch+'deg) rotateY('+yaw+'deg) scale('+scale+')';
      }

      // Register every lamp against a bulb or control on the cabinet artwork.
      let lit=-1;
      function illuminate(time,kick){
        const active=time<finish,step=Math.floor(time/(115-power*35));
        const head=active?step%lamps.length:-1;
        if(lit!==head){
          lamps.forEach((lamp,i)=>{
            const distance=(head-i+lamps.length)%lamps.length;
            lamp.style.opacity=active?[1,.53,.19][distance]||0:0;
          });
          lit=head;
        }
        const phase=time<last+325?(time%1350)/1350:1;
        const gleam=Math.sin(Math.PI*phase);
        const ping=clamp((time-finish+80)/410);
        const sparkle=Math.max(Math.sin(ping*Math.PI),Math.sin(Math.PI*clamp((time-delay+60)/400)));
        glint.style.opacity=sparkle;
        glint.style.transform='translate(-50%,-50%) scale('+(.4+sparkle*.84)+') rotate('+(sparkle*36)+'deg)';
        shine.style.opacity=Math.min(1,gleam+kick*.33);
        if(game==='jokejam'){
          shine.style.transform='rotate('+(Math.sin(phase*6.28)*17)+'deg)';
        }else if(game==='farout'){
          shine.style.transform='translateY('+(phase*115)+'%)';
        }else{
          shine.style.transform='translateX('+(phase*194-97)+'%)';
        }
        if(game==='scribble'){
          fx.style.clipPath='inset(0 '+(100-100*smooth(phase/.72))+'% 0 0)';
          fx.style.opacity=clamp((1-phase)*5);
        }
      }

      function perform(time,through){
        advance(time,through);
        const since=time-delay-Math.max(0,through)*spacing;
        const kick=since<0?0:Math.sin(since*.044)*Math.exp(-since/66);
        const force=(game==='scamhammer'?3.8:2.3)*(through===0?1.3:1);
        machine.style.transform='translate('+(-.7*kick)+'px,'+(-force*kick)+'px) rotate('+(kick*.63)+'deg)';
        illuminate(time,Math.max(0,kick));
        // Charge, contact and follow-through are tied to the same release clock.
        const rhythmStart=delay-(game==='scamhammer'?35:148);
        const lead=clamp(time/rhythmStart);
        const beat=Math.max(0,time-rhythmStart)%rhythm/rhythm;
        const prep=Math.sin(lead*Math.PI);
        const contact=Math.sin(Math.PI*clamp(beat/.34));
        const rebound=Math.sin(Math.PI*clamp((beat-.26)/.52));
        const ending=time>=last+flight*.31;
        const jump=Math.sin(Math.PI*clamp((time-last-flight*.31)/530));
        const reach=ending?0:contact;
        const rise=(ending?jump:rebound)*(.66+.33*power);
        const charge=time<rhythmStart;
        const fire=game==='farout'?[1,2,1,2,1,0][Math.floor(beat*6)]:beat<.34?1:beat<.77?2:0;
        showPose(charge?0:ending?2:fire);
        let dx=prep*.011-reach*.031-rise*.008;
        let dy=prep*.018+reach*.012-cfg.lift*rise;
        let angle=cfg.turn*(prep*.43-reach*.54+rise*.25);
        if(game==='scamhammer'){
          const impact=charge||ending?0:clamp(beat*22)*(1-smooth((beat-.09)/.21));
          dy+=impact*.031;
          angle=prep*7-impact*5+rise*4;
          fx.style.opacity=impact;
          fx.style.transform='scale('+(.74+beat*1.45)+')';
        }else if(game==='jokejam'){
          const sing=clamp(beat/.15)*(1-smooth((beat-.47)/.3));
          fx.style.opacity=ending?0:sing;
          fx.style.transform='translate('+(-19*beat)+'%,'+(-57*beat)+'%) rotate('+(-13+26*beat)+'deg)';
          angle+=reach*3-rise*4;
        }else if(game==='farout'){
          const burn=(charge?prep*.3:ending?jump:Math.sin(Math.PI*beat));
          dx=-.06*burn;dy=prep*.012-burn*.115;
          angle=-4*burn;
          fx.style.opacity=burn;
          fx.style.transform='scale('+(burn*.48+.68)+')';
        }
        mascot.style.transform='translate('+g.W*dx+'px,'+g.H*dy+'px) rotate('+angle+'deg)';
      }
      const draw=now=>{
        if(disposed||!root.isConnected){stop();return}
        if(prefersStill()){settle();return}
        if(start===null)start=now;
        const time=now-start;
        if(time>=finish+550){settle();return}
        if(g.W!==set.clientWidth||g.H!==set.clientHeight||g.m!==machine.offsetWidth||g.mh!==machine.offsetHeight)g=dimensions();
        const n=Math.min(qty,Math.max(0,1+Math.floor((time-flight-delay)/spacing)));
        const through=Math.min(qty-1,Math.floor((time-delay)/spacing));
        const first=Math.max(0,n-7);
        for(let i=first;i<=through;i++)eject(i,time-delay-i*spacing,n);
        if(rendered<n){
          for(let i=Math.max(0,rendered-7);i<first;i++)sheets[i].hidden=true;
          showCount(n);
        }
        const since=time-delay-flight-(n-1)*spacing;
        const tap=n>0&&since<120?Math.sin(Math.PI*since/120):0;
        paper.style.setProperty?.('--dp-sink',(tap*1.35)+'px');
        count.style.transform='translateY('+(-2*tap)+'px) scale('+(1+.037*tap)+')';
        perform(time,through);
        if(!sounded&&n===qty){
          sounded=true;
          if(credited&&!document.hidden)window.SFX?.play?.('tip');
        }
        frame=requestAnimationFrame(draw);
      };
      frame=requestAnimationFrame(draw);
    }

    function prepare(){
      if(!qty||prefersStill()||(id&&shown.has(id))){remember(id);settle();return}
      showCount(0);showPose(0);sheets.forEach(img=>img.hidden=true);
      const current=++token;
      const begin=()=>{
        if(disposed||token!==current)return;
        observer?.disconnect();observer=null;visibility?.disconnect();visibility=null;
        const ready=Array.from(root.querySelectorAll('.dp-machine img,.dp-mascot img,.dp-total img')).map(img=>img.decode?.().catch(()=>{}));
        Promise.race([Promise.all(ready),new Promise(r=>setTimeout(r,1400))]).then(()=>{
          if(disposed||current!==token||!root.isConnected)return;
          if(id&&shown.has(id))settle();else run();
        });
      };
      if(typeof IntersectionObserver==='function'){
        observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))begin()},{threshold:.08});
        observer.observe(root);
        if(typeof MutationObserver==='function'){
          visibility=new MutationObserver(()=>{if(!root.isConnected)stop()});
          visibility.observe(document.documentElement,{childList:true,subtree:true});
        }
      }else begin();
    }
    function dispose(){disposed=true;stop()}
    const api={root,id,qty,game,update,prepare,dispose};
    return api;
  }

  function show(el,data={}){
    if(!el||!data.key||!Object.prototype.hasOwnProperty.call(cabinets,data.game))return;
    const game=data.game,qty=amount(data.tickets);
    const id=data.key==null||data.key===''?'':game+':'+String(data.key);
    let api=hosts.get(el);
    if(api&&api.root.parentElement===el&&api.id===id&&api.game===game&&api.qty===qty){
      api.update(data);return api.root;
    }
    if(api&&api.root.parentElement===el)api.dispose();
    api=id?active.get(id):null;
    // Move an in-progress performance when a results screen re-renders.
    const reuse=api&&api.qty===qty&&!api.root.isConnected;
    if(!reuse)api=create(game,id,qty);
    hosts.set(el,api);
    el.replaceChildren(api.root);
    api.update(data);
    if(!reuse)api.prepare();
    return api.root;
  }
  window.Dispenser={show};
})();
