(function buildStudio(){
  'use strict';
  if(window.Wardrobe)return;
  const faces=['🐶','🐱','🦊','🐼','🐸','🐵','🦁','🐯','🐨','🐷','🐙','🦄','🐧','🦖','🐝','🦉'];
  const animals=['Dog','Cat','Fox','Panda','Frog','Monkey','Lion','Tiger','Koala','Pig','Octopus','Unicorn','Penguin','Dinosaur','Bee','Owl'];
  const C=window.ArcadeCatalog;
  const styles=['base',...C.slots];
  const games={farout:'Far Out',scribble:'Scribble Relay',jokejam:'Joke Jam',scamhammer:'Scam & Hammer'};
  const valid=C.valid;
  const base=v=>valid(v)?v:'sa'+Math.max(0,faces.indexOf(v)).toString(16)+'000';
  const read=v=>[...base(v).slice(2)].map(c=>parseInt(c,36));
  const encode=arr=>'sa'+arr.map(i=>i.toString(36)).join('');
  const eyes=[[60,42,60],[55,49,74],[58,55,69],[52,48,67],[54,34,87],[55,49,56],[57,38,57],[54,37,68],[56,55,71],[55,45,66],[51,42,71],[52,52,70],[53,50,84],[48,28,65],[50,47,74],[51,50,82]];
  const brow=[[120,56],[112,64],[120,65],[113,69],[104,33],[111,66],[114,58],[113,61],[110,72],[112,66],[111,55],[112,68],[113,71],[118,32],[110,66],[115,62]];
  const brim=[null,[50,81,74],[54,85,84],[50,89,81],[50,81,89],[50,54,79],[50,90,68],[50,73,82],[50,64,91],[50,77,89],[50,90,58],[50,87,79],[50,90,85],[50,90,73],[49,90,77],[50,91,80],[39,72,97],[50,87,79],[50,86,87],[50,90,81],[48,36,110],[50,87,88],[50,89,87],[50,56,87],[50,83,68]];
  const scarf=[88,87,88,91,91,86,93,92,89,86,88,92,89,89,90,87];
  function html(value){
    const [i,h,f,n]=read(value);
    const [cx,cy,w]=eyes[i];
    const [x,y]=brow[i];
    const width=h?(n?64:70):n?80:95, top=h?(n?24:27):n?5:2.5;
    const gear=(k,j,z,a,b,ax=50,ay=50)=>`<img alt="" draggable="false" src="/arcade/${k}-${j}.webp" style="width:${z}%;left:${a}%;top:${b}%;transform:translate(${-ax}%,${-ay}%)">`;
    let layers=`<i style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%;${i===10?'clip-path:inset(5% 1.5% 0)':'clip-path:inset(0 1.5%)'}"></i>`;
    if(h){const [ax,ay,z]=h===20&&i===4?[46,33,114]:brim[h];layers+=gear('hat',h,z,x/2.24,y/2.24,ax,ay)}
    if(f){
      if(f===4||f===6){
        const xx=[1,13].includes(i)?cx-w*.2:cx+w*.205;
        layers+=gear('specs',f,f===4?55:28,xx,cy, f===4?50:44,f===4?46:38);
       }else if(f===7||f===9)layers+=gear('specs',f,Math.max(w,61)*.84,cx,cy+14);
      else layers+=gear('specs',f,Math.max(w,61)*(f===18?1.06:1),cx,cy,50,f===12?57:f===18?60:f===17?55:50);
    }
    if(n)layers+=gear('neck',n,[0,79,60,47,70,65,76,53,49,52,55,61,59,68,64,78,62,58,76][n],n===1?56:n===15?44:50,scarf[i],50,[0,28,17,28,18,26,21,29,30,28,37,24,35,24,28,28,25,22,28][n]);
    return `<span class="ac-face" aria-hidden="true"><span class="ac-layers" style="width:${width}%;top:${top}%;left:${(100-width)/2}%">${layers}</span></span>`;
  }
  const guestKey='sa-club-kit';
  const guest=()=>{try{return JSON.parse(localStorage.getItem(guestKey))||{}}catch{return {}}};
  function current(fallback){
    const user=window.SA?.user?.();
    return base(user?.emoji||(!user&&guest().look)||fallback);
  }
  const glyph=(name)=>`<img class="ac-icon" alt="" src="/arcade/glyph-${name}.webp">`;
  const qty=n=>Number(n||0).toLocaleString('en-US');
  const coins=n=>`${glyph('ticket')}<b>${qty(n)}</b>`;
  const broadcast=d=>window.dispatchEvent(new CustomEvent('wardrobe:balance',{detail:d}));
  async function request(body={}){
    if(window.SA?.user?.()){
      try{
        const data=await SA.api('/api/auth/wardrobe',body);
        if(!data.error)broadcast(data);
        return data;
      }catch{return {error:'The ticket booth is offline. Please try again.'}}
    }
    const g=guest(),old=C.legacy(g.opened?.includes(1)?[1]:[]);
    let data={look:base(g.look),owned:g.owned||old.owned,free:g.free??old.free,prices:C.prices,tickets:0,earned:0,spent:0,played:0,recent:[],guest:true};
    if('open' in body){
      if(body.open!==1||!data.free)return {error:'Sign in to earn tickets and collect more packs.'};
      data={...data,...C.roll(data,1,n=>Math.floor(Math.random()*n))};
    }
    if(body.equip){
      if(!C.canWear(body.equip,data.owned))return {error:'Collect that item first.'};
      data.look=body.equip;
    }
    if(body.equip||body.open)try{localStorage.setItem(guestKey,JSON.stringify({look:data.look,owned:data.owned,free:data.free}))}catch{}
    return data;
  }
  function drawId(){
    return Array.from(crypto.getRandomValues(new Uint8Array(8)),i=>i.toString(16).padStart(2,'0')).join('');
  }

  let showing=false;
  function open(initial,view='closet'){
    if(showing)return Promise.resolve(null);
    showing=true;
    const d=document.createElement('dialog');
    d.className='ac-studio';d.setAttribute('aria-labelledby','ac-title');
    const find=s=>d.querySelector(s);
    const session=window.SA?.user?.()?.id;
    const same=()=>session===window.SA?.user?.()?.id;
    const pending=new Map();
    let data,look=read(initial||current()),original=encode(look),slot=0,target=0,busy=false,result=null,closing=false;
    const option=(action,label,body,extra='')=>`<button type="button" data-do="${action}" aria-label="${label}" ${extra}>${body}</button>`;
    d.innerHTML=`<div class="ac-wrap"><header class="ac-top"><h2 id="ac-title">Avatar studio</h2><button type="button" data-do="earn" class="ac-count" aria-label="How to earn tickets" hidden></button><button type="button" class="ac-exit" data-do="close" aria-label="Close studio">×</button></header>
    <nav class="ac-nav" aria-label="Avatar studio"><button type="button" data-do="closet">${glyph('hat')}Outfit</button><button type="button" data-do="packs">${glyph('gift')}Packs</button><button type="button" data-do="earn">${glyph('ticket')}Tickets</button></nav>
    <div class="ac-page" aria-live="polite">Opening the studio…</div><div class="ac-status" role="alert"></div></div>`;
    document.body.appendChild(d);d.showModal();
    const page=find('.ac-page'), status=find('.ac-status');
    function displayPlayer(){
      const p=find('.ac-portrait');
      if(!p)return;
      p.innerHTML=html(encode(look));find('.ac-name').textContent=animals[look[0]];
      find('[data-do=reset]').disabled=encode(look)===original;
    }
    function shelf(){
      const tabs=['Animal','Hats','Eyewear','Extras'];
      find('.ac-filters').innerHTML=tabs.map((t,i)=>option('slot-'+i,t,i?glyph(styles[i]):glyph('users'),`title="${t}" aria-pressed="${slot===i}"`)).join('');
      const selected=slot?C.items.filter(it=>it.index===slot):[];
      const available=selected.filter(it=>data.owned.includes(it.key));
      const list=slot?[null,...available,...selected.filter(it=>!data.owned.includes(it.key))]:animals;
      find('.ac-inventory').innerHTML=`<h3>${tabs[slot]}<small>${slot?available.length+' / '+selected.length+' collected':'16 available'}</small></h3>
      <div class="ac-grid ${slot?'ac-things':''}">${list.map((it,j)=>{
        const id=slot?(it?.id||0):j, name=slot?(it?.name||'None'):it;
        const locked=slot&&it&&!data.owned.includes(it.key);
        const desc=locked?name+' in '+C.packs[it.pack-1].name+' pack':name;
        const layer=slot?(it?`<img class="ac-item" alt="" loading="lazy" src="/arcade/${it.key}.webp"><span>${name}</span>`:'<span class="ac-none">None</span>'):html(encode([id,0,0,0]));
        return option('pick-'+id,desc,layer+(locked?glyph('lock'):''),`class="${locked?'ac-locked':''}" title="${desc}" aria-pressed="${look[slot]===id}"`);
      }).join('')}</div>`;
    }

    function closet(){
      page.innerHTML=`<div class="ac-closet"><div class="ac-fit"><div class="ac-portrait"></div><h3 class="ac-name"></h3><button data-do="reset">Reset</button></div>
        <div class="ac-picks"><div class="ac-filters" role="group" aria-label="Choose a layer"></div><div class="ac-inventory"></div></div></div>
        <div class="ac-foot"><span>${data.guest?'Guest outfit on this device':data.user?.avatar?'Your photo stays on your profile. This outfit shows in games.':'Used on your profile and in games.'}</span><button data-do="save" class="ac-solid">Save outfit</button></div>`;
      displayPlayer();shelf();
    }
    const collected=p=>p.items.filter(i=>data.owned.includes(i.key)).length;
    const price=p=>p.id===1&&data.free?0:data.prices[p.id-1];
    const odds=tier=>C.weights[tier]/10+'%';
    const priceTag=n=>`<span class="ac-price">${n?coins(n):'Free'}</span>`;
    function shop(){
      page.innerHTML=`<div class="ac-heading"><h3>Prize counter</h3><span>${data.owned.length} / 60 collected</span></div>
      <div class="ac-packs">${C.packs.map(p=>{
        const n=collected(p),cost=price(p),done=n===10;
        const label=done?'Complete':cost?cost+' tickets':'Free';
        return option('pack-'+p.id,p.name+', '+label,`<img src="/arcade/pack-${p.id}.webp" alt=""><strong>${p.name}</strong>
          ${done?'<span class="ac-price ac-bought">Complete</span>':priceTag(cost)}
          <small>${n} of 10</small>`);
      }).join('')}</div>
      <div class="ac-foot"><span>One item per pack. Choose a pack to see its odds.</span><button class="ac-text" data-do="earn">Earn tickets</button></div>`;
    }
    function pack(justOpened=false){
      if(justOpened)return reveal();
      const p=C.packs[target-1],cost=price(p),n=collected(p);
      const buy=n===10?'<button class="ac-solid" data-do="closet">See outfit</button>'
        :cost>data.tickets?`<button class="ac-solid" data-do="earn">${data.guest?'How to earn':qty(cost-data.tickets)+' more tickets needed'}</button>`
        :`<button class="ac-solid" data-do="buy" aria-label="${cost?'Open for '+cost+' tickets':'Open free pack'}">${cost?'Open for '+coins(cost):'Open free pack'}</button>`;
      page.innerHTML=`<div class="ac-heading"><button class="ac-back" data-do="packs">‹ All packs</button><span>${n} / 10 collected</span></div>
        <div class="ac-choice">
          <div class="ac-showcase">
            <h3>${p.name}</h3>
            <div class="ac-sample"><img src="/arcade/pack-${target}.webp" alt="${p.name} pack"></div>
            <div class="ac-caption" aria-live="polite">Tap an item to try it on</div>
          </div>
          <div class="ac-sheet">
            <h3>Inside the pack <small>One item per draw</small></h3>
            ${C.tiers.map((tier,t)=>`<div class="ac-odds" data-tier="${t}">
              <span>${tier}</span><b>${odds(t)}</b>
              <div>${p.items.filter(i=>i.tier===t).map(i=>{
                const owned=data.owned.includes(i.key);
                return option('sample-'+C.items.indexOf(i),i.name+', '+tier+(owned?', owned':''),`<img alt="" src="/arcade/${i.key}.webp">${owned?'<i aria-hidden="true">✓</i>':''}`,`title="${i.name}" aria-pressed="false"`);
              }).join('')}</div></div>`).join('')}
          </div>
        </div><div class="ac-foot ac-purchase"><span>${n===10?'Collection complete.':cost>data.tickets&&data.guest?'Sign in to earn tickets and open more packs.':'A new item from the rolled rarity, if available. Duplicates return half the price.'}</span>${buy}</div>`;
    }
    function sample(id){
      const piece=C.items[id],button=find('[data-do="sample-'+id+'"]');
      if(!piece||!button||piece.pack!==target)return;
      const active=button.getAttribute('aria-pressed')!=='true';
      for(const b of page.querySelectorAll('.ac-odds button'))b.setAttribute('aria-pressed',String(b===button&&active));
      const sampleLook=look.slice();sampleLook[piece.index]=piece.id;
      find('.ac-sample').innerHTML=active?html(encode(sampleLook)):`<img src="/arcade/pack-${target}.webp" alt="${C.packs[target-1].name} pack">`;
      find('.ac-caption').textContent=active?piece.name+(data.owned.includes(piece.key)?' · Owned':''):'Tap an item to try it on';
    }
    function reveal(){
      const drop=data.drop,it=C.byKey[drop.key],p=C.packs[drop.pack-1];
      page.innerHTML=`<div class="ac-heading"><button class="ac-back" data-do="packs">‹ All packs</button><span>${p.name} · ${collected(p)} / 10</span></div>
        <div class="ac-prize" data-tier="${it.tier}">
          <div class="ac-unseal">
            <img class="ac-wrapper" src="/arcade/pack-${p.id}.webp" alt="">
            <div class="ac-win"><img alt="" src="/arcade/${it.key}.webp"></div>
          </div>
          <div class="ac-prize-label">
            <strong>${C.tiers[it.tier]} · ${odds(it.tier)}</strong><h3>${it.name}</h3>
            <p>${drop.duplicate?'Already in your collection. '+drop.refund+' tickets returned.':'Added to your collection'}</p>
          </div>
          <div class="ac-end"><button class="ac-back" data-do="pack-${target}">Back to pack</button><button class="ac-solid" data-do="wear">Try it on</button></div>
        </div>`;
    }

    function ledger(){
      const rules=[
        ['farout','1 per 20 points, up to 30. Any positive score earns at least 1. Daily adds 5 on a scoring run.'],
        ['scribble','4 per completed turn, up to 32. Skipped turns don’t count.'],
        ['jokejam','8 for finishing plus 1 per 250 points, up to 24 extra. First adds 6, second adds 3.'],
        ['scamhammer','10 for finishing plus 1 per $500 above $3,000, up to 20 extra. First adds 6, second adds 3. A steal or scam of $1,500 or more adds 4.']
      ];
      page.innerHTML=`<div class="ac-heading"><h3>Tickets</h3><span>${qty(data.earned)} earned · ${qty(data.spent)} spent${data.bonus?` · ${data.bonus>0?'+':''}${qty(data.bonus)} bonus`:''}</span></div>
      <div class="ac-ledger"><div>${rules.map(([id,s])=>`<section><img alt="" src="/arcade/${id}${id==='farout'?'-sm':''}.webp"><div><b>${games[id]}</b><p>${s}</p></div></section>`).join('')}</div>
      <div class="ac-receipt"><h3>Last games</h3>${(data.recent||[]).map(r=>`<div><span>${games[r.game]||'Arcade'}<small>${r.game==='scribble'?qty(r.players)+' players':(r.game==='scamhammer'?'$':'')+qty(r.score)+(r.game==='scamhammer'?'':' pts')}</small></span><b>+${qty(r.tickets)}</b></div>`).join('')||'<p>Finish a game while signed in to collect tickets.</p>'}</div></div>
      <div class="ac-foot"><span>${data.guest?'Sign in to collect tickets.':'Only saved games earn tickets.'}</span><button class="ac-solid" data-do="packs">See packs</button></div>`;
    }
    function draw(action){
      status.textContent='';view=action;
      find('.ac-count').hidden=false;find('.ac-count').innerHTML=coins(data.tickets);
      find('.ac-count').setAttribute('aria-label',qty(data.tickets)+' tickets · How to earn tickets');
      for(const el of d.querySelectorAll('.ac-nav button'))el.setAttribute('aria-pressed',String(el.dataset.do===(action==='pack'||action==='new'?'packs':action)));
      if(view==='packs')shop();else if(view==='earn')ledger();else if(view==='pack'||view==='new')pack(view==='new');else closet();
      d.scrollTop=0;
      if(action==='new')find('[data-do=wear]')?.focus({preventScroll:true});
    }
    function error(msg){status.textContent=msg;status.scrollIntoView({block:'nearest'})}
    async function apply(body){
      if(!same())return error('Your account changed. Reopen the studio.');
      busy=true;page.inert=true;d.setAttribute('aria-busy','true');
      const data2=await request(body);
      page.inert=false;busy=false;d.removeAttribute('aria-busy');
      if(closing||!same()){d.close();return}
      if(data2.error){error(data2.error);return}
      if(body.open&&(!data2.drop||!C.byKey[data2.drop.key])){error('Please reopen the studio to check your collection.');return}
      data=data2;
      if(body.equip){
        result=data.look;
        if(data.user)SA.update(data.user);
        window.dispatchEvent(new CustomEvent('wardrobe:look',{detail:{look:result}}));
        d.close();
      }else{
        pending.delete(body.open);draw('new');
      }
    }
    d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
    d.onclick=e=>{
      const b=e.target.closest('[data-do]');if(!b||busy)return;
      const [action,num]=b.dataset.do.split('-'),i=Number(num);
      if(action==='close'){d.close();return}
      if(action==='reload'){load();return}
      if(!data)return;
      if(action==='slot'){slot=i;shelf()}
      else if(action==='pick'){
        const key=styles[slot]+'-'+i;
        if(slot&&i&&!data.owned.includes(key)){
          target=C.byKey[key].pack;draw('pack');sample(C.items.indexOf(C.byKey[key]));return
        }
        look[slot]=i;displayPlayer();shelf();
      }
      else if(action==='save')apply({equip:encode(look)});
      else if(action==='pack'){target=i;draw('pack')}
      else if(action==='sample')sample(i);
      else if(action==='buy'){
        if(!pending.has(target))pending.set(target,drawId());
        apply({open:target,nonce:pending.get(target)});
      }
      else if(action==='wear'){
        const piece=C.byKey[data.drop.key];
        slot=piece.index;look[slot]=piece.id;draw('closet');
      }
      else if(action==='reset'){look=read(original);draw('closet')}
      else draw(action);
      if(e.detail===0)find(`[data-do="${b.dataset.do}"]`)?.focus({preventScroll:true});
    };
    async function load(){
      const info=await request();
      if(closing)return;
      if(info.error){page.innerHTML='<button data-do="reload">Try again</button>';error(info.error);return}
      data=info;
      if(!Array.isArray(data.owned)){
        page.textContent='The prize counter needs an update. Please refresh and try again.';
        return;
      }
      original=base((!session&&initial)||data.look||initial);
      look=read(original);draw(view);
    }
    load();
    return new Promise(resolve=>d.addEventListener('close',()=>{closing=true;d.remove();showing=false;resolve(result)},{once:true}));
  }
  window.Wardrobe={html,valid,current,open,request,base,name:value=>animals[read(value)[0]]};
})();
