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
  // Landmarks are measured on the 224px animal drawings. The temple line,
  // eyes, and jaw can point different ways on the same three-quarter face.
  // crown x,y,span,angle | bridge x,y,lens separation,angle | jaw x,y,span,angle
  const fit=[
    [121,58,139,-8, 132,96,48,-10, 124,182,152,-4], // dog
    [116,69,144,1, 120,112,70,3, 112,193,158,0], // cat
    [119,71,140,-6, 128,126,66,-4, 121,190,149,6], // fox
    [113,69,152,1, 115,103,57,2, 110,199,165,0], // panda
    [111,36,136,1, 120,73,69,1, 114,191,161,-1], // frog
    [117,65,137,5, 118,111,51,4, 117,192,135,1], // monkey
    [111,54,130,6, 128,87,52,4, 122,175,149,3], // lion
    [112,51,145,-3, 119,86,72,-3, 115,189,161,-2], // tiger
    [113,83,124,-4, 125,119,64,-4, 115,196,155,-2], // koala
    [114,66,139,-8, 115,101,61,-9, 118,197,162,-2], // pig
    [102,61,139,-6, 112,95,63,-6, 112,186,159,0], // octopus
    [104,57,139,8, 116,118,66,6, 106,186,138,8], // unicorn
    [114,70,150,-2, 123,119,76,-2, 114,195,168,-1], // penguin
    [91,36,122,10, 114,65,70,7, 108,193,136,10], // dinosaur
    [112,71,117,0, 111,110,60,1, 111,189,135,0], // bee
    [111,63,139,0, 115,113,76,1, 112,195,150,1] // owl
  ];
  // Contact point on each brim and width relative to this animal's temples.
  const brim=[null,[50,82,1.05],[54,85,1.15],[50,90,1.07],[50,81,1.16],[50,53,1.12],
    [50,90,.91],[50,73,1.04],[50,63,1.16],[50,76,1.06],[50,90,.86],[50,87,1.07],
    [50,89,1.18],[50,90,.99],[49,90,1.11],[50,90,1.08],[39,72,1.36],[50,87,1.07],
    [50,85,1.13],[50,90,1.09],[49,22,1.34],[50,87,1.13],[50,87,1.1],[50,56,1.19],[50,82,.95],
    [41,80,1.25],[54,82,1.12],[50,73,1.23],[50,78,1.03]];
  // Lens centres and lens height above the bridge, as fractions of the artwork.
  const frames=[null,[.47,49],[.54,50],[.51,51],[.52,47],[.49,51],[.52,36],[.72,50],
    [.46,52],[.76,50],[.50,54],[.52,52],[.43,58],[.54,52],[.50,50],[.51,50],[.47,50],
    [.54,53],[.43,60],[.48,50],[.40,61],[.43,64]];
  // Width and seam height for each neck piece.
  const collar=[null,[1.05,27],[.88,19],[.67,25],[.85,22],[.84,24],[1.04,20],[.75,21],
    [.73,23],[.69,18],[.75,28],[.82,19],[.89,23],[.92,24],[.85,22],[1.05,30],[.81,24],
    [.81,21],[1.08,21],[1.06,26],[.74,22],[1.06,22]];
  const ratio={"hat":[0,0.8217,0.6472,0.7685,0.6411,0.8721,0.7182,0.4572,0.8515,0.6779,0.6439,0.7333,0.626,0.6749,0.7408,0.7017,0.6733,0.6175,0.657,0.6772,0.82,0.6767,0.6701,1.0643,0.595,0.6101,0.6154,0.6294,0.6119],"specs":[0,0.3937,0.5122,0.5346,0.5149,0.5321,1.2357,0.1008,0.4504,0.1129,0.5018,0.4956,0.4939,0.4519,0.4903,0.4107,0.3969,0.3644,0.4681,0.4429,0.4088,0.5888],"neck":[0,0.4844,0.625,0.563,0.7143,0.3307,0.498,0.7585,0.8458,0.8017,0.5751,0.6208,0.6261,0.5205,0.6447,0.5551,0.5061,0.5738,0.506,0.5697,0.6885,0.4731]};
  // These outlines expose the *original drawing* in front of the equipment.
  // The edge follows the ink contour so an arm can tuck behind an ear, and a
  // nose can sit in front of a frame without a separate skin for each outfit.
  const ears={
    0:['0,0 61,0 84,37 75,51 69,73 65,97 60,119 48,127 0,113'],
    1:['0,0 33,18 51,31 61,42 69,56 54,66 34,90 20,111 0,113','224,0 197,18 183,28 166,48 174,63 194,88 208,114 224,113'],
    2:['0,0 35,8 54,20 70,43 80,63 82,76 63,65 68,79 51,69 61,88 42,83 51,98 35,119 0,101','224,0 199,7 183,17 161,48 175,48 153,62 174,65 184,87 192,106 224,110'],
    8:['0,0 37,22 62,29 79,42 87,68 72,77 65,85 60,86 54,97 57,95 47,114 51,111 38,143 0,132','224,0 178,23 155,34 144,48 139,63 152,70 159,78 166,85 172,96 170,94 184,124 224,134'],
    9:['0,0 65,22 76,27 88,42 82,44 78,61 72,74 64,83 52,93 29,105 0,122'],
    11:['0,0 48,14 63,27 71,43 73,59 68,72 60,84 41,72 28,45','91,47 100,29 116,4 122,3 126,9 120,47 117,65 113,74 105,77 95,73 91,67'],
    14:['25,5 67,5 84,23 96,44 100,69 96,69 90,47 79,29 61,26 53,41 25,42','199,5 157,5 138,23 128,44 124,69 128,69 135,47 146,29 163,26 171,41 199,42'],
    15:['0,0 58,22 81,46 94,66 101,85 88,75 68,67 51,57 25,53 0,76','224,0 166,22 143,46 130,66 123,85 136,75 156,67 173,57 199,53 224,76']
  };
  const snouts={
    0:'134,111 140,106 150,103 162,101 174,104 180,110 183,121 166,136 147,136 136,126',
    1:'116,128 121,125 128,125 135,128 133,134 126,139 118,135',
    2:'154,154 163,150 178,147 185,151 179,165 159,167',
    3:'109,120 111,115 118,113 125,113 132,118 132,129 120,136 110,128',
    6:'124,101 134,97 148,96 159,100 156,111 140,120 129,111',
    7:'111,100 118,95 134,93 145,96 150,103 145,111 128,118 113,110',
    8:'111,129 113,123 116,116 120,109 124,106 128,105 133,106 138,110 142,116 145,125 147,140 146,151 140,159 128,161 117,158 111,152',
    9:'102,129 107,119 115,109 126,101 139,98 148,100 156,105 163,114 168,127 166,137 159,145 144,147 121,151 109,147 103,141',
    12:'88,145 99,137 110,128 119,118 130,116 142,122 154,137 160,143 154,145 130,138 112,146 97,149',
    15:'93,139 101,131 111,117 118,114 125,117 138,139 125,154 112,155'
  };
  function layout([i,h,f,n]){
    const [hx,hy,span,turn,bx,by,gap,angle,nx,ny,nw,tilt]=fit[i];
    let xmin=1,xmax=223,ymin=1,ymax=222;
    const layers=[];
    const art=clip=>layers.push({clip});
    function piece(k,j,width,x,y,ax,ay,a,depth){
      const compression=k==='hat' && j===20 ? .85 : 1;
      const height=width*ratio[k][j]*compression, cos=Math.cos(a*Math.PI/180),sin=Math.sin(a*Math.PI/180);
      for(const xx of [-ax,100-ax])for(const yy of [-ay,100-ay]){
        const px=x+(cos*xx*width-sin*yy*height)/100,py=y+(sin*xx*width+cos*yy*height)/100;
        xmin=Math.min(xmin,px);xmax=Math.max(xmax,px);ymin=Math.min(ymin,py);ymax=Math.max(ymax,py);
      }
      layers.push({k,j,width,height,x,y,ax,ay,a,depth,compression});
    }
    art(null);
    const helmet=[5,8,20,23].includes(h);
    const painted=f===7||f===9;
    const ornate=[12,18,20,21].includes(f);
    // Paint belongs directly on the cheeks, behind ear cups and helmets.
    if(painted){
      const [sx,sy,sw]=({0:[129,143,111],2:[110,149,104],9:[125,142,155]})[i]||[bx,by+(i===13?22:29),gap*1.83];
      piece('specs',f,sw*(helmet ? .87:1),sx,sy+(helmet&&i===9?7:0),50,50,angle,0);
    }
    if(h){
      const [ax,ay,m]=brim[h],full=helmet;
      // Reserve space for high rims and mask crests without lifting a
      // short brim clear of the animal's head.
      const clearance=f===21 ? 13 : ornate ? 7 : f&&[3,5,8,10,11,14,19].includes(f) ? 4 : 0;
      const tight=[4,6,7,8,10,13,14].includes(i);
      const y=hy+(h===7?4:0)+(full?3:0) - (tight?clearance:Math.round(clearance*.68));
      if(h===20){
        // Headphones wrap the head from ear to ear rather than sitting on a brim.
        const [cx,cy,w,a]=[[127,10,210,-5],[113,28,200,1],[126,24,211,-3],[112,23,222,1],
          [112,12,238,0],[111,15,196,3],[123,15,193,2],[115,15,209,-3],
          [120,19,225,-3],[114,26,213,-6],[110,9,188,-5],[116,11,213,6],
          [118,16,235,-1],[85,5,156,11],[112,41,181,0],[112,17,230,0]][i];
        piece('hat',h,w*(f?1.055:1),cx+(f?3:0),cy-(f?3:0),50,0,a,2);
      }else if(full){
        const width=span*m*([5,9,11].includes(i)?1:1.08);
        const x=hx+([0,2,6,7,10,12,13,14,15].includes(i)?7:0);
        piece('hat',h,width,x,y-(h===5?13:6),ax,ay,turn,2);
      }else if(i===11&&[1,4,6,7,9,13,14,15,18,19,21,22,24,28].includes(h)){
        piece('hat',h,span*m*.84,hx+28,y-2,ax,ay,turn+6,2);
      }else piece('hat',h,span*m,hx,y,ax,ay,turn,2);
      if(full&&i===11)art(ears[i][1]);
      if(full&&i===14)for(const clip of ears[i])art(clip);
      // Rigid helmets cover the ears. Soft brims tuck behind them.
      const inFront=[4,9,14,16,18,21,22,24,27,28].includes(h);
      if(!full&&ears[i]&&(!inFront||[11,14].includes(i))){
        for(const [side,clip] of ears[i].entries()){
          if(h===25 && (side===1 && i!==11 || i===8))continue;
          if(h===26 && side===0 && [0,1,2,8,9].includes(i))continue;
          art(clip);
        }
      }
    }
    if(f&&!painted){
      const [fraction,ay]=frames[f];
      const snug=helmet||[4,7,13].includes(i);
      const cap=ornate ? (snug?1.015:1.16) : (helmet ? .96:1.06);
      const z=Math.min(span*cap,Math.max(gap/fraction,span*.76));
      const xx=bx+(i===0?1:i===2?3:0)-(helmet&&[0,2,6,7,9,10,12,13].includes(i)?4:0);
      if(f===4||f===6){
        const side=([0,1,2,9,13].includes(i)||(helmet&&f===6&&i!==5))?-1:1;
        const w=span*(f===4?(helmet ? .65:.76):(helmet ? .37:.43));
        piece('specs',f,w,xx+side*gap*(helmet ? .46:.50),by,f===4?50:44,ay,angle,1);
      }else{
        const low=ornate&&snug?3:0;
        piece('specs',f,z,xx,by+low,50,ay,angle,1);
      }
      if(snouts[i]&&!(i===8&&[1,3,5,8,14].includes(f))&&![4,6,7,9,12,16,18,21].includes(f)){
        // Expose the snout below the bridge, keeping each pair connected.
        const seam=by+(f===15?0:3);
        const pts=snouts[i].split(' ').map(t=>t.split(',').map(Number));
        art(pts.map(([x,y])=>[x,Math.max(y,seam+(i===8?Math.pow((x-130)/9,2)*4:0))].join(',')).join(' '));
      }
    }
    if(n){
      const [m,ay]=collar[n];
      const lift=[0,4,3,0,13,4,0,9,10,2,1,6,7,3,13,3,6,4,0,2,1,1][n];
      const bowOnDog=i===0&&[3,5,9,10,11,16,17,20].includes(n);
      const cy=bowOnDog ? 198 : ny-lift+([7,11,13].includes(i)?6:i===2?2:0)+(n===16?6:0)-(i===5&&[4,14].includes(n)?4:0);
      const ax=n===1?43:n===15?56:n===19?46:50;
      piece('neck',n,nw*m,nx,cy,ax,ay,tilt,1);
      if([1,2,6,13,15,18,19,21].includes(n)||i===0&&!bowOnDog){
        // Curve the near edge around the jaw. Keep the dog's tongue in front.
        const r=nw*(i===0 ? .213 : .37),low=cy+(i===0 ? 33 : 8);
        const path=[];
        for(let j=-12;j<=12;j++){
          const t=j/12;
          path.push((nx+t*r).toFixed(1)+','+(low-(low-cy+36)*t*t+tilt*t*.8).toFixed(1));
        }
        art(path.join(' '));
      }
    }
    const scale=Math.min(.958,214/Math.max(xmax-xmin,ymax-ymin));
    return {left:112-(xmax+xmin)/2*scale,top:112-(ymax+ymin)/2*scale,scale,layers};
  }
  const pct=num=>+(num/2.24).toFixed(3)+'%';
  function html(value){
    const outfit=read(value),i=outfit[0];
    const fit=layout(outfit);
    const pos='background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%;';
    const imgs=fit.layers.map(z=>{
      if(!z.k){
        const shape=z.clip?'polygon('+z.clip.split(' ').map(pt=>pt.split(',').map(pct).join(' ')).join(',')+')':
          (i===10?'inset(5% 1.5% 0)':'inset(0 1.5%)');
        return `<i style="${pos}clip-path:${shape}"></i>`;
      }
      return `<img alt="" draggable="false" class="ac-depth-${z.depth}" src="/arcade/${z.k}-${z.j}.webp" style="width:${pct(z.width)};left:${pct(z.x)};top:${pct(z.y)};transform-origin:${z.ax}% ${z.ay}%;transform:translate(${-z.ax}%,${-z.ay}%) rotate(${z.a}deg) scaleY(${z.compression})">`;
    }).join('');
    return `<span class="ac-face" aria-hidden="true"><span class="ac-layers" style="width:${fit.scale*100}%;top:${pct(fit.top)};left:${pct(fit.left)}">${imgs}</span></span>`;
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
    // Use the membership service's time when available. Keep an already open
    // studio up to date at the cutoff, including after a background tab resumes.
    let offset=0, saleTimer=0, previousSale;
    const now=()=>Date.now()+offset;
    const onSale=p=>C.available(p,now());
    const visibleItem=i=>data.owned.includes(i.key)||onSale(C.packs[i.pack-1]);
    const season=C.packs.find(p=>p.endsAt);
    function syncTime(reply){
      if(Number.isFinite(reply?.serverNow))offset=reply.serverNow-Date.now();
    }
    function checkSeason(){
      if(closing||!data||!season)return;
      clearTimeout(saleTimer);
      const open=onSale(season);
      if(open){
        const delay=Math.max(1,season.endsAt-now());
        saleTimer=setTimeout(checkSeason,Math.min(delay,3600000));
      }
      const changed=previousSale!==undefined&&previousSale!==open;
      previousSale=open;
      if(!changed)return;
      if(view==='pack'&&target===season.id&&!open){
        draw('packs');error('The Christmas pack has ended. Your collected items are still in Outfit.');
      }else if(view==='packs')shop();
      else if(view==='closet')shelf();
      else if(view==='new'&&target===season.id){
        const back=find('[data-do="pack-'+target+'"]');
        if(back){back.dataset.do='packs';back.textContent='All packs'}
      }
    }
    document.addEventListener('visibilitychange',checkSeason);
    window.addEventListener('pageshow',checkSeason);
    window.addEventListener('focus',checkSeason);
    function displayPlayer(){
      const p=find('.ac-portrait');
      if(!p)return;
      p.innerHTML=html(encode(look));find('.ac-name').textContent=animals[look[0]];
      find('[data-do=reset]').disabled=encode(look)===original;
    }
    function shelf(){
      const tabs=['Animal','Hats','Eyewear','Extras'];
      find('.ac-filters').innerHTML=tabs.map((t,i)=>option('slot-'+i,t,i?glyph(styles[i]):glyph('users'),`title="${t}" aria-pressed="${slot===i}"`)).join('');
      const selected=slot?C.items.filter(it=>it.index===slot&&visibleItem(it)):[];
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
    const price=p=>p.id===1&&data.free?0:(data.prices[p.id-1]??p.price);
    const odds=tier=>C.weights[tier]/10+'%';
    const priceTag=n=>`<span class="ac-price">${n?coins(n):'Free'}</span>`;
    function shop(){
      const stock=C.packs.filter(onSale).sort((a,b)=>Number(!!b.endsAt)-Number(!!a.endsAt));
      const total=C.items.filter(visibleItem).length;
      page.innerHTML=`<div class="ac-heading"><h3>Prize counter</h3><span>${data.owned.length} / ${total} collected</span></div>
      <div class="ac-packs${stock.some(p=>p.endsAt)?' has-limited':''}">${stock.map(p=>{
        const n=collected(p),cost=price(p),done=n===10;
        const label=done?'Complete':cost?cost+' tickets':'Free';
        if(p.endsAt)return option('pack-'+p.id,p.name+', '+label+', available through December 31 Eastern time',
          `<span class="ac-ribbon">Limited edition</span>
           <img src="/arcade/pack-${p.id}.webp" alt="">
           <strong>${p.name}</strong>
           <span class="ac-until">Through Dec 31 · ET</span>
           ${done?'<span class="ac-price ac-bought">Complete</span>':priceTag(cost)}
           <small>${n} of 10</small>`,'class="ac-limited"');
        return option('pack-'+p.id,p.name+', '+label,`<img src="/arcade/pack-${p.id}.webp" alt=""><strong>${p.name}</strong>
          ${done?'<span class="ac-price ac-bought">Complete</span>':priceTag(cost)}
          <small>${n} of 10</small>`);
      }).join('')}</div>
      <div class="ac-foot"><span>One item per pack. Choose a pack to see its odds.</span><button class="ac-text" data-do="earn">Earn tickets</button></div>`;
    }
    function pack(justOpened=false){
      if(justOpened)return reveal();
      if(!onSale(C.packs[target-1]))return draw('packs');
      const p=C.packs[target-1],cost=price(p),n=collected(p);
      const buy=n===10?'<button class="ac-solid" data-do="closet">See outfit</button>'
        :cost>data.tickets?`<button class="ac-solid" data-do="earn">${data.guest?'How to earn':qty(cost-data.tickets)+' more tickets needed'}</button>`
        :`<button class="ac-solid" data-do="buy" aria-label="${cost?'Open for '+cost+' tickets':'Open free pack'}">${cost?'Open for '+coins(cost):'Open free pack'}</button>`;
      page.innerHTML=`<div class="ac-heading"><button class="ac-back" data-do="packs">‹ All packs</button><span>${n} / 10 collected</span></div>
        <div class="ac-choice">
          <div class="ac-showcase${p.endsAt?' ac-yule':''}">
            <h3>${p.name}${p.endsAt?'<small>Ends Jan 1 at 12:00 AM ET</small>':''}</h3>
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
          <div class="ac-end"><button class="ac-back" data-do="${onSale(p)?'pack-'+target:'packs'}">${onSale(p)?'Back to pack':'All packs'}</button><button class="ac-solid" data-do="wear">Try it on</button></div>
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
      syncTime(data2);checkSeason();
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
      checkSeason();
      if(!d.contains(b))return;
      if(action==='slot'){slot=i;shelf()}
      else if(action==='pick'){
        const key=styles[slot]+'-'+i;
        if(slot&&i&&!data.owned.includes(key)){
          if(!C.byKey[key]||!visibleItem(C.byKey[key]))return;
          target=C.byKey[key].pack;draw('pack');sample(C.items.indexOf(C.byKey[key]));return
        }
        look[slot]=i;displayPlayer();shelf();
      }
      else if(action==='save')apply({equip:encode(look)});
      else if(action==='pack'){target=i;draw('pack')}
      else if(action==='sample')sample(i);
      else if(action==='buy'){
        if(!onSale(C.packs[target-1]))return draw('packs');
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
      data=info;syncTime(info);
      if(!Array.isArray(data.owned)){
        page.textContent='The prize counter needs an update. Please refresh and try again.';
        return;
      }
      original=base((!session&&initial)||data.look||initial);
      look=read(original);checkSeason();
      if(view==='christmas'){
        target=season?.id||0;
        view=season&&onSale(season)?'pack':'packs';
      }
      draw(view);
    }
    load();
    return new Promise(resolve=>d.addEventListener('close',()=>{closing=true;clearTimeout(saleTimer);
      document.removeEventListener('visibilitychange',checkSeason);
      window.removeEventListener('pageshow',checkSeason);
      window.removeEventListener('focus',checkSeason);
      d.remove();showing=false;resolve(result)},{once:true}));
  }
  window.Wardrobe={html,valid,current,open,request,base,name:value=>animals[read(value)[0]]};
})();
