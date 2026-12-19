/* Newest first. Give each new release a unique id. Only the last five are shown. */
(() => {
  'use strict';
  const christmasEnds = Date.parse('2027-01-01T00:00:00-05:00');
  const updates = [
    {
      id:'2026-12-holiday-arcade', date:'2026-12-18', art:'holiday', title:'Christmas at the arcade',
      alt:'A cat and raccoon unwrap a Christmas pack beside a glowing arcade cabinet.',
      lines:[
        '<b>Deck the halls.</b> Look for Christmas art in all four games, on profiles and across the arcade.',
        '<span data-season-offer></span>',
        '<b>Prefer the usual look?</b> Turn off <b>Seasonal Themes</b> in <a href="/profile#settings">My profile → Settings</a>. You can still open packs.',
        '<b>Keep drawing.</b> At zero, Scribble Relay and Scam &amp; Hammer submit your drawings. You can now switch between both paintings.',
        '<b>Game night.</b> Try Joke Jam’s new writing cards and room controls or Scam &amp; Hammer’s new guest list, palette and auction guide.',
        '<b>11 settings</b> cover sound, text size, contrast, invites, motion and more. Turn off this popup and reopen <b>Changelogs</b> from the home page footer.'
      ]
    },
    {
      id:'2026-12-outfits', date:'2026-12-18', art:'outfit', title:'A better fit for every animal',
      alt:'A koala models the jeweled crown and a royal collar in Avatar studio.',
      lines:[
        '<b>Avatar studio</b> now sits in the top bar beside Suggestions. Pick an animal, try on gear and save your look.',
        '<b>All 16 animals</b> have their own fit. Hats sit around ears, glasses follow the eyes and collars tuck under the chin.',
        '<b>The Christmas collection</b> includes a Santa hat, candy cane frames, a winter scarf and seven more pieces. The Epic Frost mask drops at 5% and the Legendary North Star crown at 0.5%. A duplicate returns 12 Tickets.'
      ]
    },
    {
      id:'2026-12-desktop', date:'2026-12-18', art:'desktop', title:'The arcade on Windows',
      alt:'A raccoon playing at a desktop computer.',
      lines:[
        '<b>Get the app</b> from the account menu to install Squad Arcade on Windows. Version 1.0.1 opens Google sign-in in your regular browser.',
        '<b>Automatic updates</b> keep the desktop app current. If an update fails to start, the app can fall back to the previous version.',
        '<b>Better support.</b> Staff can correct Ticket balances, restore missing gear and reset a free pack. Shared links now show the new arcade artwork.'
      ]
    },
    {
      id:'2026-12-tickets', date:'2026-12-18', art:'tickets', title:'Tickets, packs & prizes',
      alt:'A mascot collects a strip of Tickets at the arcade.',
      lines:[
        '<b>Finish a game</b> to see its Ticket machine pay out. Scribble Relay counts turns, Joke Jam rewards points and placement, and Scam &amp; Hammer rewards cash and placement. Far Out pays for points, with a Daily bonus.',
        '<b>Your first Varsity pack is free.</b> Six regular packs hold 60 items. Each draw gives you one piece, from Common to Legendary. Duplicates return half the cost.',
        '<b>Game night got a new look.</b> Browse the illustrated shelves, invite friends from the redesigned lobbies and check your results, stats and achievements after a round.'
      ]
    },
    {
      id:'2026-12-far-out', date:'2026-12-18', art:'explore', title:'Far Out takes flight',
      alt:'The yellow exploration helicopter and the red-tipped rocket climb above the clouds.',
      lines:[
        '<b>Climb through 13 stops</b> from Dawn Pier to Last Light. Follow the harbor lights up through the clouds and into deep space.',
        '<b>Daily and Unlimited</b> use the rocket. Rarer answers send you farther and change the color of your flame. Everyone starts Daily with the same seven prompts.',
        '<b>Explore</b> puts you in the helicopter. Fly up or down and linger at any stop. There’s no timer, score or Ticket payout.'
      ]
    }
  ].slice(0,5);
  const prefs=window.ArcadePrefs;
  const latest=updates[0].id;
  const path=location.pathname.replace(/\/+$/,'');
  const resumeKey={'/scam-hammer':'sh-session','/joke-jam':'jj-session'}[path];
  let interrupted=false;
  // Never put a launch notice on top of an invite, a sign-in flow or a game in progress.
  function canShow() {
    if(interrupted||document.hidden||!prefs.get('updates')||prefs.readRelease()===latest)return false;
    if((new URLSearchParams(location.search)).has('join') || /(?:^|[?&])(?:room|code|tv|watch|deleted|auth)(?:[=&]|$)/i.test(location.search) || (location.hash && location.hash!=='#games'))return false;
    if(window.SA?.user()?.needsUsername || document.querySelector('dialog[open],.sa-ov,.sa-inv,.sa-menu'))return false;
    if(resumeKey)try{ if(JSON.parse(localStorage.getItem(resumeKey)||'null'))return false; }catch{}
    return !!document.getElementById('changelogs') || document.body.matches('.home-mode:not(.flying),.party-menu:not(.tv)');
  }
  const style=new URL('/arcade/changelogs.css',location.href);
  style.search=new URL(document.currentScript.src).search;
  let styles,opening=false;
  function loadStyle(){
    if(!styles)styles=new Promise((resolve,reject)=>{
      const sheet=document.createElement('link');
      sheet.rel='stylesheet'; sheet.href=style.href;
      sheet.onload=resolve;
      sheet.onerror=()=>{sheet.remove();styles=null;reject(new Error('Changelogs unavailable'))};
      document.head.append(sheet);
    });
    return styles;
  }
  function article(u,i){
    return '<article class="log-page" aria-labelledby="release-'+i+'">'+
      '<img class="log-ill" src="/arcade/notes-'+u.art+'.webp" alt="'+u.alt+'" width="840" height="420" '+(i?'loading="lazy"':'fetchpriority="high"')+'>'+
      '<div class="note-body"><div class="log-kicker">'+(i?'Earlier update':'Latest update')+' <span aria-hidden="true"> · </span> <time datetime="'+u.date+'">'+
      new Date(u.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})+'</time><span class="log-count">'+(i+1)+' / '+updates.length+'</span></div>'+
      '<h2 id="release-'+i+'">'+u.title+'</h2><ol>'+u.lines.map(line=>'<li><span>'+line+'</span></li>').join('')+'</ol></div></article>';
  }
  async function open(manual=false) {
    if(opening||document.getElementById('sa-log')||(!manual&&!canShow()))return;
    opening=true;
    try { await loadStyle(); }
    catch {
      if(manual)window.Arcade?.modal('<div class="inner"><h2>Changelogs</h2><p>Couldn’t load the updates. Close this window and try again.</p></div>');
      return;
    } finally {opening=false}
    if(!manual&&!canShow())return;
    const box=document.createElement('dialog');
    box.id='sa-log';
    box.setAttribute('aria-label','Changelogs');
    box.innerHTML='<button class="log-x" type="button" aria-label="Close changelogs">×</button>'+
        '<div class="log-reader" tabindex="0" autofocus role="region" aria-label="Last five updates">'+updates.map(article).join('')+'</div>'+
        '<div class="log-actions"><button class="log-jump" type="button"><img alt="" src="/arcade/glyph-book.webp" width="26" height="26"><span>Earlier updates ↓</span></button>'+
        '<button type="button" class="log-ok">Got it</button></div>';
    const find=s=>box.querySelector(s);
    const reader=find('.log-reader'), pages=reader.querySelectorAll('.log-page');
    const jump=find('.log-jump'), offer=find('[data-season-offer]');
    let timer;
    function updateOffer(){
      if(!offer)return;
      clearTimeout(timer);
      const left=christmasEnds-Date.now();
      if(left<=0){
        offer.innerHTML='<b>The Christmas pack has retired.</b> Its last day was December 31, 2026. Everything you unlocked is still yours to wear.';
        return;
      }
      if(!offer.firstChild)offer.innerHTML='<button type="button" class="log-pack">Christmas pack</button> · <b>24 Tickets</b> for one of 10 items. Ends <b>Jan 1 at 12:00 AM ET</b>. Keep every item you unlock.';
      timer=setTimeout(updateOffer,Math.min(left,86400000));
    }
    updateOffer();
    const pageStart=i=>pages[i].offsetTop-pages[0].offsetTop;
    let nextY=0;
    function progress() {
      const y=reader.scrollTop, h=reader.clientHeight;
      const max=reader.scrollHeight-h;
      const index=Array.from(pages).findIndex((_,i)=>i>0 && pageStart(i)>y+16);
      const boundary=index<0?reader.scrollHeight:pageStart(index);
      const more=boundary>y+h+3;
      const end=y>=max-3;
      const label=end?'Latest update ↑':more?'Keep reading ↓':index===1?'Earlier updates ↓':'Next update ↓';
      nextY=end?0:more?Math.min(max,y+h*.75):boundary;
      if(jump.lastChild.textContent!==label)jump.lastChild.textContent=label;
    }
    window.addEventListener('resize',progress);
    reader.onscroll=progress;
    jump.onclick=()=>{
      const animate=!prefs.get('motion')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      reader.focus({preventScroll:true});
      progress();
      reader.scrollTo({top:nextY,behavior:animate?'smooth':'instant'});
    };
    find('.log-x').onclick=find('.log-ok').onclick=()=>box.close();
    box.addEventListener('click',async e=>{
      if(e.target===box){
        const r=box.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
      } else if(e.target.closest('.log-pack')){
        if(Date.now()>=christmasEnds){updateOffer();return}
        box.close();
        try {await window.SA.openStudio('christmas')} catch {location.href='/profile'}
      }
    });
    box.addEventListener('close',()=>{
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',updateOffer);
      window.removeEventListener('resize',progress);
      box.remove();
    },{once:true});
    document.addEventListener('visibilitychange',updateOffer);
    document.body.append(box);
    try {box.showModal()} catch {box.dispatchEvent(new Event('close'));return}
    reader.scrollTop=0;
    prefs.markRelease(latest);
    progress();
  }
  const stop=()=>{interrupted=true};
  for(const event of ['keydown','pointerdown'])document.addEventListener(event,stop,{capture:true,once:true});
  document.addEventListener('click',e=>{if(e.target.closest('#changelogs'))open(true)});
  const dom=document.readyState==='loading'?new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true})):Promise.resolve();
  Promise.all([dom,window.SA.ready]).then(()=>{
    if(document.hidden)document.addEventListener('visibilitychange',()=>open(),{once:true});
    else open();
  });
})();
