/* Optional seasonal artwork. A preference belongs to this player on this device. */
(() => {
  'use strict';
  const end = Date.parse('2027-01-01T00:00:00-05:00');
  const root = document.documentElement;
  const tint = document.querySelector('meta[name="theme-color"]');
  const originalTint = tint?.content;
  const game = document.currentScript?.hasAttribute('data-game');
  const flight = game && window.location.pathname.startsWith('/far-out');
  const stores = [], transient = new Map();
  for (const name of ['localStorage','sessionStorage']) {
    try { if (window[name]) stores.push(window[name]); } catch {}
  }
  let lastPlayer;
  try { lastPlayer = stores[0]?.getItem('sa-session') && JSON.parse(stores[0]?.getItem('sa-user') || 'null')?.id; } catch {}
  function key() {
    const id = window.SA?.user ? window.SA.user()?.id : lastPlayer;
    return 'sa-seasonal:' + (id || 'guest');
  }
  function enabled() {
    const k = key();
    if (transient.has(k)) return transient.get(k);
    for (const storage of [...stores].reverse()) {
      try {
        const value = storage.getItem(k);
        if (value !== null) return value !== 'off';
      } catch {}
    }
    return true;
  }
  function set(enable) {
    const k = key();
    let saved = false;
    for (const storage of stores) {
      try {
        storage.setItem(k, enable ? 'on' : 'off');
        if (storage.getItem(k) === (enable ? 'on' : 'off')) { saved = true; if (storage === stores[0] && stores[1]) {try { stores[1].removeItem(k); } catch {}} break; }
      } catch {}
    }
    if (saved) transient.delete(k);
    else transient.set(k,!!enable);
    refresh();
    return saved;
  }

  // Only swap art from the site catalog. Uploaded photos, costumes and user input
  // are left alone. Keep each original URL as the image's built-in fallback.
  const sources = new Map();
  const plain = key => '/arcade/yuletide-' + key + '.webp';
  const responsive = (key, small, large) =>
    plain(key + '-sm') + ' ' + small + 'w, ' + plain(key) + ' ' + large + 'w';
  for (const key of ['scribble','jokejam','scamhammer','farout','fire','oddone','dash']) {
    const wide = ['fire','oddone','dash'].includes(key) ? 1100 : 1120;
    sources.set('/arcade/' + key + '.webp', responsive(key,640,wide));
    sources.set('/arcade/' + key + '-sm.webp', plain(key + '-sm'));
  }
  if (game) for (const key of ['scribble','jokejam','scamhammer']) {
    sources.set('/arcade/' + key + '-hero.webp',plain(key+'-hero'));
  }
  sources.set('/arcade/pad.svg',plain('pad'));
  sources.set('/arcade/join.svg',plain('join'));
  sources.set('/arcade/club.webp',responsive('club',800,1350));
  sources.set('/arcade/desk.webp',plain('desk'));
  sources.set('/arcade/banner.webp',responsive('banner',1050,1983));

  const originals = new WeakMap();
  const selector = 'img[src^="/arcade/"]';
  function restore(img) {
    if (!originals.has(img)) return;
    const saved = originals.get(img);
    originals.delete(img);
    img.removeEventListener('error', fallback);
    if (saved === null) img.removeAttribute('srcset');
    else img.setAttribute('srcset', saved);
  }
  function fallback(e) { restore(e.currentTarget); }
  function dress(img) {
    if (originals.has(img)) return;
    const candidate = img.matches('.identity .frame .pin') ? plain('holly') : sources.get(img.getAttribute('src'));
    if (!candidate) return;
    originals.set(img, img.getAttribute('srcset'));
    img.addEventListener('error', fallback, { once:true });
    img.setAttribute('srcset', candidate);
  }
  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(selector)) dress(node);
    else node.querySelectorAll(selector).forEach(dress);
  }
  // Profile rendering, room cards and help dialogs all insert art after startup.
  const observer = new MutationObserver(changes => {
    for (const change of changes) change.addedNodes.forEach(scan);
  });
  let timer, sheet, failed = false;
  function removeTheme() {
    clearTimeout(timer);
    if (!sheet) return;
    observer.disconnect();
    if (!flight) root.querySelectorAll(selector).forEach(restore);
    root.removeAttribute('data-holiday');
    if (tint) tint.content = originalTint;
    sheet.remove();
    sheet = null;
  }
  function applyTheme() {
    if (sheet || failed) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = game ? '/arcade/yuletide-games.css' : '/arcade/yuletide.css';
    link.setAttribute('blocking','render');
    link.addEventListener('error', () => {
      if (sheet === link) { failed = true; removeTheme(); }
    }, { once:true });
    sheet = link;
    root.setAttribute('data-holiday','christmas');
    if (tint) tint.content = '#07382f';
    // Flight artwork lives entirely in the menu CSS. Never observe the world renderer.
    if (!flight) {
      observer.observe(root, { childList:true, subtree:true });
      scan(root);
    }
    document.head.append(link);
  }
  function refresh() {
    clearTimeout(timer);
    const prefer = enabled(), remaining = end - Date.now();
    if (prefer && remaining > 0) {
      applyTheme();
      timer = setTimeout(refresh, Math.min(remaining,86400000));
    } else removeTheme();
    const toggle = document.getElementById('seasonal-themes');
    if (toggle) toggle.setAttribute('aria-checked',String(prefer));
  }
  window.ArcadeSeason = {enabled,set,refresh};
  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
  window.addEventListener('storage', e => {
    if (!e.key || e.key === key()) { transient.delete(key()); refresh(); }
  });
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('DOMContentLoaded', () => {
    window.SA?.onChange?.(refresh);
    refresh();
  }, {once:true});
  refresh();
})();

/* The arcade shell is only loaded on non-game pages. */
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
    return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+(key==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.15"><path d="'+(paths[key] || paths.star)+'"/></svg>';
  }
  function modal(content){
    const box = document.createElement('dialog');
    box.className='arc-modal';
    box.innerHTML='<button type="button" class="btn close-art" aria-label="Close">'+icon('close')+'</button>'+content;
    const heading=box.querySelector('h2');
    if(heading){heading.id='arc-title';box.setAttribute('aria-labelledby','arc-title')}
    document.body.append(box);
    box.querySelector('.close-art').onclick=()=>box.close();
    box.addEventListener('click',e=>{
      if(e.target!==box)return;
      const r=box.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)box.close();
    });
    box.addEventListener('close',()=>box.remove(),{once:true});
    box.showModal();
    return box;
  }
  window.Arcade={icon,modal};
  const brand='<a class="site-brand" href="/" aria-label="Squad Arcade home"><img width="58" src="/arcade/pad.svg" alt=""><span>Squad <b>Arcade</b></span></a>';
  const home=['/','/index.html','/hub.html'].includes(location.pathname);
  function mount(){
    const head=document.getElementById('masthead'),foot=document.getElementById('site-foot');
    if(head&&!head.firstElementChild){
      head.innerHTML=`<a class="skip-link btn" href="#site-content">Skip to content</a><div class="mast-inner site-width">${brand}
        <button aria-label="Menu" id="nav-toggle" aria-controls="site-nav" aria-expanded="false">${icon('menu')}</button>
        <nav aria-label="Main" id="site-nav">
          <a href="${home?'':'/'}#games" ${home?'aria-current="page"':''}>${icon('game')} Games</a>
          <button data-action="how">${icon('help')} How to play</button>
          <button data-action="suggest">${icon('message')} Suggestions</button>
          <button data-action="studio" aria-haspopup="dialog">${icon('star')} Avatar studio</button>
        </nav>
        <div id="sa-account"></div></div>`;
      const toggle=head.querySelector('#nav-toggle'),nav=head.querySelector('nav');
      function open(value){
        nav.toggleAttribute('data-open',value);
        toggle.setAttribute('aria-expanded',String(value));
        toggle.innerHTML=icon(value?'close':'menu');
      }
      toggle.onclick=()=>open(!nav.hasAttribute('data-open'));
      document.addEventListener('click',e=>{
        if(nav.hasAttribute('data-open')&&!toggle.contains(e.target)){
          if(nav.contains(e.target))toggle.focus();
          open(false);
        }
      });
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.hasAttribute('data-open')){open(false);toggle.focus()}});
      head.addEventListener('focusout',()=>queueMicrotask(()=>{if(nav.hasAttribute('data-open')&&!head.contains(document.activeElement))open(false)}));
    }
    if(foot&&!foot.firstElementChild){
      foot.innerHTML=`<div class="site-width">${brand}<div class="foot-links">
        <button data-action="install" id="getapp" hidden>${icon('download')} Get the app</button>
        <button data-action="how">How to play</button><button data-action="suggest">Suggestions</button><a href="/privacy">Privacy</a>${home?'<button id="changelogs" type="button" aria-haspopup="dialog">Changelogs</button>':''}
        </div><p>Squad Arcade is a just-for-fun project for friends. We’re independent of the games that inspired us. Far Out uses prompts and answer lists from <a href="https://krillion.io" target="_blank" rel="noopener">Krillion</a>, credited on its game page.</p></div>`;
      installButton(foot.querySelector('#getapp'));
    }
    const main=document.querySelector('main');
    if(main&&!document.getElementById('site-content')){
      if(!main.id) main.id='site-content';
      else head.querySelector('.skip-link').href='#'+main.id;
    }
    if(head&&foot)observer.disconnect();
  }
  const observer=new MutationObserver(mount);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',()=>{mount();observer.disconnect()});
  function how(){
    const box=modal(`<img class="ill" src="/arcade/club.webp" alt=""><div class="inner"><h2>How to play</h2>
      <ol class="instructions"><li><span><b>Pick a game.</b> Open Far Out for a solo round, or choose a multiplayer game with your friends.</span></li>
      <li><span><b>Hosting?</b> Start a lobby in the game and share its four-letter code or invite link.</span></li>
      <li><span><b>Joining?</b> Use the link or type the code on the home page. Everyone plays on their own device.</span></li></ol>
      <p>Log in to save scores, earn achievements and invite friends. You can also play as a guest.</p>
      <div class="actions"><a href="/#games" class="btn go">Browse games</a></div></div>`);
    box.querySelector('a').onclick=()=>box.close();
  }
  function suggestions(){
    const user=window.SA?.user();
    const box=modal(`<form class="inner"><h2>Suggestions</h2>
      <p>Found a bug or thought of a game? Send a note to the arcade team.</p>
      <div class="form-cols">
        <label>Type<select class="field" name="kind"><option value="idea">Idea</option><option value="bug">Bug report</option><option value="game">New game</option></select></label>
        <label>About<select class="field" name="game"><option value="site">Whole site</option><option value="scribble">Scribble Relay</option><option value="jokejam">Joke Jam</option><option value="scamhammer">Scam &amp; Hammer</option><option value="farout">Far Out</option><option value="new">A new game</option></select></label>
      </div>
      <label>Your suggestion<textarea autofocus class="field" name="text" rows="4" required maxlength="1000" placeholder="What would you change?"></textarea></label>
      <div class="count">0 / 1,000</div>
      ${user?'<p class="sender"></p>':'<label>Your name (optional)<input class="field" name="name" maxlength="30" autocomplete="off" placeholder="Anonymous"></label>'}
      <p class="problem" role="alert"></p>
      <div class="actions"><button type="submit" class="btn go">Send suggestion</button></div></form>`);
    const f=box.querySelector('form'),fields=f.elements,button=f.querySelector('button');
    if(user)f.querySelector('.sender').textContent='Sending as '+(user.username?'@'+user.username:user.name);
    fields.text.oninput=()=>f.querySelector('.count').textContent=fields.text.value.length+' / 1,000';
    fields.kind.onchange=()=>{if(fields.kind.value==='game')fields.game.value='new'};
    f.onsubmit=async e=>{
      e.preventDefault();
      const error=f.querySelector('.problem');
      error.textContent='';
      if(fields.text.value.trim().length<3){error.textContent='Please write a little more.';fields.text.focus();return}
      button.disabled=true;button.textContent='Sending…';
      const body=Object.fromEntries(new FormData(f));
      const response=await SA.api('/api/suggest',{name:'',...body}).catch(()=>({error:'Can’t reach the server. Try again.'}));
      if(!box.open)return;
      if(response.error){error.textContent=response.error;button.disabled=false;button.textContent='Send suggestion';return}
      f.innerHTML='<h2 id="arc-title">Thanks!</h2><p>Your suggestion was sent.</p><button type="button" class="btn go">Done</button>';
      const done=f.querySelector('button');done.onclick=()=>box.close();done.focus();
    };
  }
  let promptEvent;
  addEventListener('beforeinstallprompt',e=>{
    if(isApp())return;
    e.preventDefault();promptEvent=e;
    const btn=document.getElementById('getapp');if(btn)btn.hidden=false;
  });
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  const isApp=()=>!!window.squadArcadeApp||matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  function installButton(btn){
    btn.hidden=!!isApp()||!(promptEvent||ios||/Android|CrOS|Mobile|Windows NT|Macintosh/.test(navigator.userAgent));
    addEventListener('appinstalled',()=>{btn.hidden=true;promptEvent=null});
  }
  async function install(){
    if(window.SA&&SA.getApp)return SA.getApp();
    if(promptEvent){
      const p=promptEvent;promptEvent=null;
      try{await p.prompt();if((await p.userChoice).outcome==='accepted')document.getElementById('getapp').hidden=true;return}catch{}
    }
    const steps=ios?['Open this page in Safari and tap Share.','Choose Add to Home Screen.','Tap Add.']:['Open your browser menu.','Choose Install app or Add to Home screen.','Confirm to add Squad Arcade to your device.'];
    modal('<div class="inner"><h2>Get the app</h2><ol class="instructions">'+steps.map(step=>'<li><span>'+step+'</span></li>').join('')+'</ol></div>');
  }
  document.addEventListener('click',e=>{
    const action=e.target.closest('button[data-action]')?.dataset.action;
    if(action==='how')how();
    if(action==='suggest')suggestions();
    if(action==='install')install();
    if(action==='studio'){
      // Logged out: log in first. Logged in: open the studio from any page with the masthead.
      if(!window.SA||!SA.user||!SA.user())return window.SA&&SA.login&&SA.login();
      (SA.openStudio?SA.openStudio():Promise.reject()).catch(()=>{});
    }
  });
})();
