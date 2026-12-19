/* Shared game presentation. All room state stays in the original clients. */
(() => {
  const paths = {
    home:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
    arrow:'M3 12h17m-6-6 6 6-6 6',left:'M21 12H4m6-6-6 6 6 6',down:'m6 9 6 6 6-6',close:'M5 5l14 14M5 19 19 5',
    check:'m4 13 5 5L20 6',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
    search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0Zm-2 5 6 6',
    users:'M13 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0ZM2 20c1-8 13-8 14 0m0-16a4 4 0 0 1 0 8m2 3q4 1 4 5',
    user:'M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0ZM4 21c1-9 15-9 16 0',
    game:'M6 6h12c3 0 4 7 4 10 0 5-4 3-7 0H9c-3 3-7 5-7 0 0-3 1-10 4-10ZM6 11h4m-2-2v4m7-1h.1m2.5-2h.1',
    bell:'M4 17h16l-2-4v-3a6 6 0 0 0-12 0v3zM10 20q2 3 4 0M12 4V2',
    edit:'m4 15 12-12 5 5L9 20l-6 1ZM13 6l5 5M4 15l5 5',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4 .4 7m3.6-7-.4 7',
    trophy:'M6 3h12v5c0 10-12 10-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10',
    star:'m12 2 3.1 6.4 7 .9-5 5 1.1 7L12 18l-6.2 3.3 1.1-7-5-5 7-.9z',
    timer:'M20.5 13a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM10 2h4m-2 2V2m0 11 3-4m3-2 2-2',
    chart:'M4 20v-7h3v7zm6 0V9h4v11zm7 0V4h3v16z',
    settings:'m10 2 4 .1 1 3 2 .9 3-1 2 4-2.5 2v2L22 15l-2 4-3-1-2 .9-1 3h-4l-1-3L7 18l-3 1-2-4 2.5-2v-2L2 9l2-4 3 1 2-.9ZM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0Z',
    shield:'m12 2 9 4c0 10-3 13-9 16-6-3-9-6-9-16zm-4 10 3 3 5-6',
    message:'M5 4h14q3 0 3 3v8q0 3-3 3h-8l-6 4v-4q-3 0-3-3V7q0-3 3-3Zm2 6h10M7 14h6',
    help:'M21.7 12a9.7 9.7 0 1 1-19.4 0 9.7 9.7 0 0 1 19.4 0ZM9 9c0-4 7-4 6 0-.4 2-3 2-3 4m0 4h.1',
    mail:'M3 5h18v14H3zM3 6l9 7 9-7',play:'M6 3v18l14-9Z',plus:'M4 12h16M12 4v16',
    bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',download:'M12 3v12l-5-5m5 5 5-5M4 16v4h16v-4',
    copy:'M9 9h12v12H9zM5 16H3V3h13v2',heart:'M12 21C-9 7 8-2 12 8 16-2 33 7 12 21Z',
    logout:'M11 3H3v18h8m-2-9h12l-5-5m5 5-5 5',refresh:'M3 11a9 9 0 0 1 16-5l2 3V3m0 6h-6M21 13a9 9 0 0 1-16 5l-2-3v6m0-6h6',
    ticket:'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6zm13 2v1m0 3v2m0 3v1',
    menu:'M3 6h18M3 12h18M3 18h18',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-10 5v-6h-1m1-4h.01M10 17h4'
  };
  function icon(key){
    const img=({help:'book',edit:'pencil',pen:'pencil',palette:'paint',brush:'paint'})[key]||key;
    if('game book message trophy pencil star gift ticket tv timer mic gavel paint crown masks play users music muted lock copy specs hat neck'.split(' ').includes(img))return '<img class="ico pic-ico" alt="" src="/arcade/glyph-'+img+'.webp">';
    return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+(key==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.15"><path d="'+(paths[key] || paths.star)+'"/></svg>';
  }
  Object.assign(paths, {
    eye:'M2 12q10-15 20 0Q12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    music:'M3 9h4l5-5v16l-5-5H3Zm13 0q3 3 0 6m3-9q6 6 0 12',muted:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
    pen:'M5 20 7 9l9-5 4 5-5 9-10 2zm0 0 6-6m0-1 1 1m3-11 6 6',
    palette:'M12 2a10 10 0 0 0 0 20c4 0 1-4 3-6s7 2 7-4A10 10 0 0 0 12 2ZM7 9h.5m4-3h.5m5 3h.5M7 14h.5',
    brush:'M10 14 18 3q2-2 3 .5t-8 13M9 14c-5 0-2 5-7 6q12 3 11-4Z',
    eraser:'m2 15 12-12 8 8-10 10H8zm8 6h12M8 9l8 8',
    undo:'M8 4 2 10l6 6M3 10h10q9 0 8 10',
    redo:'m16 4 6 6-6 6m5-6H11q-9 0-8 10',
    fill:'M3 13 13 3l8 8-10 10zM5 13h14M5 3l8 8m7 5q-4 6 0 6 4 0 0-6Z',
    dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm2 4h.2m9.8 0h.2M7 17h.2m9.8 0h.2M12 12h.2',
    mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-4 6a7 7 0 0 0 14 0M12 18v4m-4 0h8M9 7h6',
    gavel:'m13 2 8 8-5 5-8-8ZM6 6l8-4M15 16l7-7M12 11l-9 9m10 1h9',
    coin:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM15 8c-8-3-8 4-3 4s5 7-3 4m3-10v12',
    tv:'M2 6h20v13H2zm6 16h8M8 2l4 4 4-4M6 10h2',
    link:'m10 13 4-4m-5 1 5-6c6-5 11 3 6 7l-3 3m-2 0-5 6c-6 5-11-3-6-7l3-3',
    flag:'M5 22V3q4 2 8 0t7 1v10q-3-3-7-1t-8 0',
    pause:'M7 4h2v16H7zm8 0h2v16h-2z',skip:'M4 5v14l11-7zM19 5v14',
    share:'M12 15V2L7 7m5-5 5 5M6 10H3v11h18V10h-3',
    send:'M2 10 22 2l-8 20-3-9Zm9 3L22 2',
    fullscreen:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    book:'M12 6C10 4 5 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2zm0 0v15',
    chevron:'m9 5 7 7-7 7',pencil:paths.edit,
    spark:'M12 1C10 9 10 10 2 12 10 14 10 15 12 23 14 15 14 14 22 12 14 10 14 9 12 1Z'
  });
  const avatar=value=>'<span class="party-avatar custom-look" aria-hidden="true">'+Wardrobe.html(value)+'</span>';
  function payout(r){
    const el=$('#ticket-cabinet');
    if(!r||!el||el.dataset.match===r.key||!window.Dispenser)return;
    Dispenser.show(el,{...r,game:key});
    el.dataset.match=r.key;
  }
  const games={
    scribble:{
      title:'Scribble Relay',count:'2–12 players',length:'Drawing & guessing',row:0,
      steps:[['Write a prompt','Give a friend something ridiculous to draw.'],['Draw it','Sketch the prompt you get, then pass it on.'],['Guess & reveal','Guess the next sketch. See how far each idea traveled.']],
      rules:[
        ['Playing together','Host a room and share the four-letter code or invite link. If you’re sharing one device, select One screen and add everyone’s names.'],
        ['Take turns','Everyone starts a chain with a prompt. Each new player sees only the previous drawing or guess. Alternate sketching and guessing until everyone has contributed.'],
        ['In the studio','Pick a color, set the brush size and draw. With a timer, the drawing on your screen passes to the next player at zero. You can finish early or keep drawing.'],
        ['Reveal the chains','The host steps through every chain from the first prompt to the final turn. In an anonymous game the host decides when to reveal names.']
      ]
    },
    jokejam:{
      title:'Joke Jam',count:'3–8 players',length:'8–15 minutes',row:1,
      steps:[['Write a punchline','Answer your secret prompts before the clock runs out.'],['Win the crowd','Two jokes go head to head. Vote for the funniest.'],['Own the encore','Bring back a favorite line for one last laugh.']],
      rules:[
        ['Set the stage','Invite three to eight players, including the host. Open Watch on a shared screen to show the stage without revealing private prompts.'],
        ['Open Mic','Write two punchlines. The room sees two anonymous answers per prompt and votes for a favorite. You sit out your own matchups.'],
        ['Plot Twist','Read the extra rule on each prompt before writing this round. The host can review submissions and manage prompt packs in the lobby.'],
        ['Encore','Rework a previous line in your final answer. Vote in the last ballot, then check the standings and awards.'],
        ['Audience','Use Watch on a personal device and check the voting box to join the audience when the host allows it. Leave the box unchecked on a TV.']
      ]
    },
    scamhammer:{
      title:'Scam & Hammer',count:'3–8 players',length:'About 15 minutes',row:2,
      steps:[['Paint two lots','Draw two secret titles. One is worth a fortune.'],['Read the room','Check your private tips and bid on the best bargains.'],['Cash out','Earn commission on your art. The richest collector wins.']],
      rules:[
        ['The gallery','Everyone draws two secret titles. One is worth $3,000–5,000 and the other is worth much less. Switch between both canvases as you draw. The clock submits both paintings for you, or you can finish early.'],
        ['Private tips','Each player gets three titles to look for and a tip before each sale. Use Watch on a TV to keep private clues off the shared screen.'],
        ['At auction','Bidding opens at $400 and rises by $100 or $200. You cannot bid on your own work. You earn half of its sale price.'],
        ['Force a bid','Halfway through the sale, everyone gets one chance to force another player to bid.'],
        ['Balance the books','Each loan gives you $1,000 and costs $1,500 at the end. Add the true value of your collection to your cash and subtract loan repayments to find your final score.']
      ]
    }
  };
  const key=document.body.dataset.party, game=games[key], header=document.querySelector('.party-head');
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=q=>document.querySelector(q);
  const art=(n,row=game.row)=>`<span class="guide-art" aria-hidden="true" style="--gx:${n*50}%;--gy:${row*50}%"></span>`;
  const steps=()=>game.steps.map(([label,text],i)=>`<li>${art(i)}<div><h3>${esc(label)}</h3><p>${esc(text)}</p></div></li>`).join('');
  function guide(){
    const dialog=document.createElement('dialog');
    dialog.className='party-help';
    dialog.setAttribute('aria-labelledby','rules-name');
    dialog.innerHTML=`<button class="party-x" aria-label="Close rules">${icon('close')}</button>
      <img class="rules-pic" src="/arcade/${key}.webp" alt="">
      <div class="rulebook"><h2 id="rules-name">How to play ${esc(game.title)}</h2>
      ${game.rules.map(([label,body],i)=>`<section>${i<3?art(i):''}<div><h3>${esc(label)}</h3><p>${esc(body)}</p></div></section>`).join('')}
      <button class="entry-cta">Got it</button></div>`;
    document.body.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.querySelectorAll('button').forEach(b=>b.onclick=()=>dialog.close());
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    };
    dialog.showModal();
  }
  function setupHeader(){
    const help=header.querySelector('.party-book');
    help.innerHTML=icon('book')+'<span>How to play</span>';
    help.onclick=guide;
    const sound=header.querySelector('.sfx-btn');
    if(sound&&window.SFX){
      const update=()=>{
        const on=SFX.on();
        sound.setAttribute('aria-pressed',String(on));
        sound.title=sound.ariaLabel=on?'Mute sounds':'Turn sounds on';
        sound.innerHTML=icon(on?'music':'muted');
      };
      update();
      sound.onclick=()=>{SFX.set(!SFX.on());update();if(SFX.on())SFX.play('ding')};
    }
    const app=$('#app');
    const update=()=>{
      const home=!!app.querySelector('.party-start');
      document.body.classList.toggle('party-menu',home);
      if(key==='scribble')$('#hlogo').hidden=home;
    };
    new MutationObserver(update).observe(app,{childList:true});
    window.addEventListener('wardrobe:look',e=>{
      const entry=$('#wardrobe-entry');
      if(entry){entry.dataset.saved='1';entry.showLook(e.detail.look)}
    });
    window.addEventListener('wardrobe:balance',e=>{
      const balance=$('#game-tickets');
      if(!balance||!window.SA?.user())return;
      balance.hidden=false;balance.innerHTML=icon('ticket')+Number(e.detail.tickets||0).toLocaleString('en-US');
    });
    $('#game-tickets').onclick=()=>Wardrobe.open(null,'packs');
    window.SA?.onChange(user=>{
      const entry=$('#wardrobe-entry');
      if(!user)$('#game-tickets').hidden=true;
      if(entry){entry.showLook(Wardrobe.current());if(user)Wardrobe.request()}
      const input=$('#party-name');
      if(input&&user&&!input.dataset.edited)input.value=user.name.slice(0,18);
    });
  }
  function menu({name='',emoji,code='',last='',message='',enter,local}){
    const sr=key==='scribble', jj=key==='jokejam', section=$('#app');
    const old=section.querySelector('.party-start');
    const prevMode=old?.querySelector('button[aria-pressed=true][data-mode]')?.dataset.mode;
    const selected=code?'join':prevMode||'host';
    let chosen=Wardrobe.current(emoji);
    let pending=false;
    document.body.classList.add('party-menu');
    document.body.classList.remove('tv');
    $('#hlogo').hidden=true;
    $('#hright').replaceChildren();
    section.innerHTML=`<div class="party-start">
      <section class="party-backdrop" aria-label="Play ${esc(game.title)}">
      <div class="party-inner">
        <div class="game-jacket">
          <div class="jacket-art"><img src="/arcade/${key}-hero.webp" width="1248" height="624" alt="" fetchpriority="high"></div>
          <h1><img src="/arcade/${key}-title.webp" alt="${esc(game.title)}" fetchpriority="high"></h1>
          <div class="party-specs"><span>${icon('users')}${game.count}</span><span>${icon(sr?'pencil':'timer')}${game.length}</span></div>
        </div>
        <section class="party-sheet" aria-label="Game setup">
          <div class="mode-strip" role="group" aria-label="Play mode">
            <button data-mode="host">${icon('crown')}Host</button>
            <button data-mode="join">${icon('ticket')}Join</button>
            <button data-mode="extra">${icon(sr?'game':'tv')}${sr?'One screen':'Watch'}</button>
          </div>
          <form id="party-enter" novalidate>
            <div class="entry-player">
              <label for="party-name">Your name</label>
              <input id="party-name" type="text" placeholder="Enter a nickname" autocomplete="off" maxlength="18" value="${esc(String(name).slice(0,18))}">
            </div>
            <div class="entry-faces">
              <button type="button" id="wardrobe-entry" aria-haspopup="dialog"></button>
              <button type="button" id="prize-entry" aria-haspopup="dialog">${icon('gift')}<span>Packs</span></button>
            </div>
            <div class="entry-extra" hidden>${art(sr?1:0)}<h2>${sr?'Pass & play':jj?'Watch the show':'Watch the auction'}</h2>
            <p>${sr?'Share a phone, tablet or computer. Pass it to the next player between turns.':'Put the game on a shared screen. Private '+(jj?'prompts and answers':'paintings and tips')+' stay on the players’ devices.'}</p>
            ${jj?'<label class="audience"><input type="checkbox" id="wv">I’m on my own device and want to vote if the host allows it.</label>':''}</div>
            <div class="entry-code" hidden><label for="party-code">Room code</label>
            <input id="party-code" placeholder="ABCD" value="${esc(code.toUpperCase())}" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false"></div>
            <p class="entry-notice" role="status">${esc(message)}</p>
            <button class="entry-cta" id="party-submit" type="submit"></button>
            ${last?`<button class="quick-return" type="button">${icon('refresh')} Rejoin room ${esc(last)}</button>`:''}
          </form>
        </section>
      </div></section>
      <section class="field-guide" aria-labelledby="guide-name">
        <div class="guide-line"><h2 id="guide-name">How it works</h2><button type="button" id="show-rules" aria-haspopup="dialog">${icon('book')} Full rules</button></div>
        <ol>${steps()}</ol>
      </section>
    </div>`;
    const form=$('#party-enter'),nameField=$('#party-name'),room=$('#party-code'),notice=form.querySelector('.entry-notice'),submit=$('#party-submit');
    const buttons=section.querySelectorAll('[data-mode]');
    const cta={host:'Create room',join:'Join room',extra:sr?'Set up players':jj?'Watch show':'Watch auction'};
    function select(mode,focus){
      if(pending)return;
      const extra=mode==='extra';
      form.dataset.mode=mode;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
      for(const el of form.querySelectorAll('.entry-player,.entry-faces'))el.hidden=extra;
      form.querySelector('.entry-extra').hidden=!extra;
      form.querySelector('.entry-code').hidden=mode==='host'||(sr&&extra);

      submit.innerHTML=icon(mode==='host'?'play':extra?'game':'ticket')+cta[mode];
      if(focus){
        notice.textContent='';
        if(extra&&sr)submit.focus();
        else (mode==='host'||(mode==='join'&&!nameField.value)?nameField:room).focus({preventScroll:true});
      }
    }
    buttons.forEach(b=>b.onclick=()=>select(b.dataset.mode,true));
    nameField.oninput=()=>{nameField.dataset.edited='1';notice.textContent=''};
    room.oninput=()=>{notice.textContent='';room.value=room.value.toUpperCase()};
    const studio=$('#wardrobe-entry');
    const showLook=look=>{
      chosen=look;studio.innerHTML=avatar(look)+'<span><b>'+Wardrobe.name(look)+'</b>Customize</span>';
    };
    studio.onclick=()=>Wardrobe.open(chosen);
    $('#prize-entry').onclick=()=>Wardrobe.open(chosen,'packs');
    showLook(chosen);
    studio.showLook=showLook;
    if(window.SA?.user())Wardrobe.request().then(d=>{if(studio.isConnected&&d.look&&!studio.dataset.saved)showLook(d.look)});
    const resume=form.querySelector('.quick-return');
    if(resume)resume.onclick=()=>{if(!pending){select('join');room.value=last;form.requestSubmit()}};
    form.onsubmit=async e=>{
      e.preventDefault();
      if(pending)return;
      const mode=form.dataset.mode,watch=mode==='extra';
      if(sr&&watch){local();return}
      const n=nameField.value.trim(),c=room.value.trim().toUpperCase();
      if(!watch&&!n){notice.textContent='Enter a name to play.';nameField.focus();return}
      if(mode!=='host'&&!/^[A-Z]{4}$/.test(c)){notice.textContent='Enter the four letters from your host.';room.focus();return}
      pending=true;submit.disabled=true;notice.textContent='';
      submit.textContent=mode==='host'?'Creating room…':'Joining…';
      try{
        await enter({mode,name:n,code:c,emoji:chosen,vote:!!$('#wv')?.checked});
      }catch(err){
        notice.textContent=(typeof err==='string'?err:'')||'Can’t connect to the game. Please try again.';
        pending=false;submit.disabled=false;select(mode,false);
      }
    };
    $('#show-rules').onclick=guide;
    select(selected,false);
    if(code){
      if(nameField.value.trim())form.requestSubmit();
      else{notice.textContent='You’re invited to room '+code.toUpperCase()+'.';nameField.focus({preventScroll:true})}
    }
  }
  window.Party={icon,avatar,menu,guide,payout};
  window.Arcade={icon};
  setupHeader();
})();
