// Squad Arcade account button + login window. Every page loads this with <script src="/account.js"></script>
// and puts <div id="sa-account"></div> where the button should go.
(function () {
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let cfg = { accounts: false, google: false, supabaseUrl: null }, cfgReady = false;
  const listeners = [];
  let user = null;
  try { user = JSON.parse(ls.get('sa-user') || 'null'); } catch (e) {}
  if (!ls.get('sa-session')) user = null;

  const css = document.createElement('style');
  css.textContent = `
  .sa-btn{font-family:Sniglet,system-ui,sans-serif;font-weight:800;font-size:17px;min-height:44px;padding:6px 16px;border-radius:14px;border:3px solid #16182b;background:#fff;color:#16182b;cursor:pointer;box-shadow:0 4px 0 #16182b;display:inline-flex;align-items:center;gap:8px}
  .sa-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #16182b}
  .sa-btn:focus-visible,.sa-in:focus-visible{outline:3px solid #1d3dff;outline-offset:3px}
  .sa-av{width:28px;height:28px;border-radius:50%;background:#1d3dff;color:#fff;display:inline-grid;place-items:center;font-size:15px;border:2px solid #16182b}
  .sa-ov{position:fixed;inset:0;background:rgba(22,24,43,.6);display:grid;place-items:center;padding:16px;z-index:50}
  .sa-card{background:var(--paper,#fffdf7);color:var(--ink,#16182b);border:3px solid #16182b;border-radius:22px;box-shadow:0 8px 0 #16182b;padding:22px;width:min(400px,100%);display:grid;gap:12px;font:18px/1.4 "Patrick Hand",system-ui,sans-serif;max-height:90vh;overflow:auto}
  .sa-card h2{font-family:Sniglet,system-ui,sans-serif;margin:0;font-size:28px}
  .sa-row{display:flex;gap:8px;justify-content:space-between;align-items:center}
  .sa-tabs{display:flex;gap:6px}
  .sa-tabs button{flex:1;box-shadow:0 3px 0 #16182b}
  .sa-tabs button[aria-pressed=true]{background:#1d3dff;color:#fff}
  .sa-in{font:19px "Patrick Hand",sans-serif;padding:10px 12px;border-radius:12px;border:3px solid currentColor;background:transparent;color:inherit;width:100%;min-height:46px}
  .sa-go{background:#ffd23f;width:100%;justify-content:center}
  .sa-g{width:100%;justify-content:center;background:#fff}
  .sa-g svg{width:20px;height:20px}
  .sa-or{text-align:center;opacity:.7;font-size:16px}
  .sa-err{color:#e63946;min-height:1.2em;margin:0;font-size:17px}
  .sa-note{margin:0;font-size:15px;opacity:.75}
  .sa-menu{position:absolute;right:0;top:calc(100% + 8px);background:var(--paper,#fffdf7);color:var(--ink,#16182b);border:3px solid #16182b;border-radius:16px;box-shadow:0 6px 0 #16182b;padding:8px;display:grid;gap:6px;min-width:200px;z-index:40}
  .sa-menu button{font:800 16px Sniglet,system-ui,sans-serif;text-align:left;background:transparent;border:0;color:inherit;padding:8px 10px;border-radius:10px;cursor:pointer}
  .sa-menu button:hover,.sa-menu button:focus-visible{background:rgba(29,61,255,.12)}
  .sa-wrap{position:relative;display:inline-block}
  img.sa-av{object-fit:cover;background:#fff}
  .sa-menu a{font:800 16px Sniglet,system-ui,sans-serif;color:inherit;text-decoration:none;padding:8px 10px;border-radius:10px}
  .sa-menu a:hover,.sa-menu a:focus-visible{background:rgba(29,61,255,.12)}
  .sa-inv{position:fixed;left:14px;bottom:14px;z-index:60;display:grid;gap:10px;max-width:min(360px,calc(100vw - 28px))}
  .sa-inv>div{background:#fffdf7;color:#16182b;border:3px solid #16182b;border-radius:16px;box-shadow:0 6px 0 #16182b;padding:12px 14px;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center;font:700 16px/1.35 Nunito,system-ui,sans-serif;animation:sa-in .3s ease}
  @keyframes sa-in{from{transform:translateY(20px);opacity:0}}
  .sa-inv b{font-weight:900}.sa-inv .sa-acts{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end}
  .sa-inv .sa-btn,.sa-fr .sa-btn{min-height:36px;font-size:15px;padding:2px 12px;box-shadow:0 3px 0 #16182b}
  .sa-fr{display:grid;gap:8px;margin:0;padding:0;list-style:none;max-height:50vh;overflow:auto}
  .sa-fr li{display:flex;align-items:center;gap:10px;border:2px solid #16182b;border-radius:12px;padding:6px 10px;background:#fff}
  .sa-fr .nm{flex:1;font:800 16px Nunito,system-ui,sans-serif}.sa-fr small{display:block;font-size:13px;opacity:.7}
  .sa-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#2bb24c;margin-right:4px}
  .sa-ann{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:65;display:flex;align-items:center;gap:10px;background:#ffd23f;color:#16182b;border:3px solid #16182b;border-radius:14px;box-shadow:0 5px 0 #16182b;padding:8px 10px 8px 14px;font:800 16px/1.3 Nunito,system-ui,sans-serif;max-width:min(640px,calc(100vw - 20px))}
  .sa-ann button{border:2px solid #16182b;background:#fff;border-radius:8px;font:800 14px system-ui;cursor:pointer;min-width:30px;min-height:30px}
  body.tv .sa-ann{display:none}
  .sa-badge{background:#e63946;color:#fff;border-radius:99px;font-size:12px;padding:0 6px;margin-left:4px}`;
  document.head.appendChild(css);

  // Older game pages can still display a saved outfit without adopting the site header.
  const masthead = document.getElementById('masthead');
  const themed = !!masthead || !!document.querySelector('.party-head');
  function style(name) {
    const href = '/arcade/' + name + '.css';
    if (document.querySelector('link[href^="' + href + '"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
  if (themed) style('membership');
  let loadingWardrobe;
  function wardrobe() {
    if (window.Wardrobe) return Promise.resolve(window.Wardrobe);
    if (loadingWardrobe) return loadingWardrobe;
    style('wardrobe');
    const include = file => new Promise(resolve => {
      const script = document.createElement('script');
      script.src = '/arcade/' + file + '.js';
      script.onload = () => resolve(true);
      script.onerror = () => { script.remove(); resolve(false); };
      document.head.appendChild(script);
    });
    loadingWardrobe = (async () => {
      if (!window.ArcadeCatalog && !(await include('catalog'))) return null;
      if (!window.Wardrobe && !(await include('wardrobe'))) return null;
      return window.Wardrobe;
    })().then(studio => {
      loadingWardrobe = null;
      if (studio) document.querySelectorAll('.sa-av[data-sa-look]').forEach(el => {
        el.innerHTML = studio.html(el.dataset.saLook);
        delete el.dataset.saLook;
      });
      return studio;
    });
    return loadingWardrobe;
  }
  async function openStudio(tab) {
    const studio = await wardrobe();
    if (studio) return tab ? studio.open(null, tab) : studio.open();
    throw new Error('Avatar studio could not load.');
  }

  // Both views of the same wallet share a single request. Opening the studio
  // can return a newer balance while the initial request is still pending.
  let owner, tickets;
  function updateTickets(value) {
    if (!Number.isFinite(value)) return;
    tickets = value;
    document.querySelectorAll('[data-sa-tickets]').forEach(el => {
      el.textContent = tickets.toLocaleString('en-US');
    });
  }
  if (masthead) window.addEventListener('wardrobe:balance', e => {
    if (user) updateTickets(e.detail?.tickets);
  });
  function wallet() {
    if (!masthead) return '';
    if (owner !== user.id) {
      const id = owner = user.id;
      tickets = undefined;
      api('/api/auth/wardrobe', {}).then(d => {
        if (id === owner && tickets == null) updateTickets(d.tickets);
      }).catch(() => {});
    }
    return `<button type="button" class="sa-btn" id="sa-wallet" title="Tickets · Open packs" aria-haspopup="dialog"><img src="/arcade/glyph-ticket.webp" alt=""><span class="sr-only">Tickets </span><span data-sa-tickets>${tickets?.toLocaleString('en-US') ?? '—'}</span><span class="sr-only"> · Open packs</span></button>`;
  }

  const token = () => ls.get('sa-session');
  function setSession(d) {
    if (d && d.token) { ls.set('sa-session', d.token); ls.set('sa-user', JSON.stringify(d.user)); user = d.user; }
    else { ls.set('sa-session', null); ls.set('sa-user', null); user = null; }
    render(); listeners.forEach(f => { try { f(user); } catch (e) {} });
    if (user && user.needsUsername) askUsername();
  }
  async function api(path, body) {
    const h = { 'content-type': 'application/json' };
    if (token()) h.Authorization = 'Bearer ' + token();
    const r = await fetch(path, { method: body === undefined ? 'GET' : 'POST', headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    return r.json();
  }

  function render() {
    const el = document.getElementById('sa-account');
    if (!el) return;
    if (!cfgReady) { el.innerHTML = ''; return; }
    if (!cfg.accounts) { el.innerHTML = ''; return; }
    if (!user) { owner = tickets = undefined; el.innerHTML = '<button class="sa-btn" id="sa-open">Log in</button>'; el.querySelector('#sa-open').onclick = () => openLogin(); return; }
    el.innerHTML = `${wallet()}<span class="sa-wrap"><button class="sa-btn" id="sa-me" aria-haspopup="true" aria-expanded="false">${avatarHtml(user)}<span>${esc(user.name)}</span></button></span>`;
    const b = el.querySelector('#sa-me');
    function openFromHeader(tab) {
      el.querySelector('.sa-menu')?.remove();
      b.setAttribute('aria-expanded', 'false');
      openStudio(tab).catch(() => {
        el.querySelector('.sa-studio-error')?.remove();
        const message = document.createElement('span');
        message.className = 'sa-studio-error';
        message.setAttribute('role', 'alert');
        message.textContent = 'Couldn’t open Avatar studio. Please try again.';
        el.appendChild(message);
        setTimeout(() => message.remove(), 4500);
      });
    }
    if (masthead) el.querySelector('#sa-wallet').onclick = () => openFromHeader('packs');
    b.onclick = () => {
      const open = el.querySelector('.sa-menu');
      if (open) { open.remove(); b.setAttribute('aria-expanded', 'false'); return; }
      const m = document.createElement('div'); m.className = 'sa-menu';
      // Avatar studio lives in the top bar on pages with the site masthead; keep it here elsewhere (game pages).
      const studio = themed && !document.querySelector('#site-nav [data-action=studio]') ? '<button id="sa-wardrobe" aria-haspopup="dialog">Avatar studio</button>' : '';
      m.innerHTML = `<div class="sa-note" style="padding:4px 10px">${user.username ? '@' + esc(user.username) : 'Signed in'}${user.google ? ' · Google' : ''}</div><a href="/profile">👤 My profile</a>${studio}<a href="/profile#friends">🤝 Friends</a>${user.admin ? '<a href="/admin">🛠️ Admin</a>' : ''}${isApp() ? '' : '<button id="sa-app">📲 Get the app</button>'}<button id="sa-rn">✏️ Change display name</button><button id="sa-out">🚪 Log out</button>`;
      el.querySelector('.sa-wrap').appendChild(m); b.setAttribute('aria-expanded', 'true');
      if (m.querySelector('#sa-wardrobe')) m.querySelector('#sa-wardrobe').onclick = () => { b.focus(); openFromHeader(); };
      m.querySelector('#sa-out').onclick = () => setSession(null);
      m.querySelector('#sa-rn').onclick = () => { m.remove(); openRename(); };
      const ga = m.querySelector('#sa-app'); if (ga) ga.onclick = () => { m.remove(); b.setAttribute('aria-expanded', 'false'); getApp(); };
      setTimeout(() => document.addEventListener('click', function away(e) { if (!el.contains(e.target)) { m.remove(); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', away); } }), 0);
    };
  }

  function avatarHtml(u, size) {
    const st = size ? ` style="width:${size}px;height:${size}px;font-size:${Math.round(size * .55)}px"` : '';
    if (u && u.avatar) return `<img class="sa-av" src="${esc(u.avatar)}" alt=""${st}>`;
    const value = u?.emoji || '';
    const outfit = /^sa[0-9a-f][0-9a-s][0-9a-l]{2}$/.test(value);
    const fallback = esc((!outfit && value) || Array.from(u?.name || '?')[0].toUpperCase());
    if (themed || outfit) {
      if (window.Wardrobe) return `<span class="sa-av" aria-hidden="true"${st}>${Wardrobe.html(value)}</span>`;
      wardrobe();
      return `<span class="sa-av" data-sa-look="${esc(value)}" aria-hidden="true"${st}>${fallback}</span>`;
    }
    return `<span class="sa-av" aria-hidden="true"${st}>${fallback}</span>`;
  }
  // Google accounts are made without a username; this asks for one (unique) before anything else.
  function askUsername() {
    if (document.querySelector('#sa-un-ov')) return;
    const { ov } = modal(`<h2>Pick a username</h2>
      <p class="sa-note" style="opacity:1">Friends add you with this, and it’s in your profile link. 3–20 letters, numbers or _. You can’t change it later.</p>
      <form id="sa-f" style="display:grid;gap:10px"><input class="sa-in" id="sa-u" placeholder="Username" maxlength="20" autocapitalize="off" spellcheck="false" autocomplete="username">
      <p class="sa-err" id="sa-e" role="alert"></p><button class="sa-btn sa-go" id="sa-s">Save username</button></form>
      <button class="sa-btn" id="sa-lo" style="justify-content:center">Log out instead</button>`);
    ov.id = 'sa-un-ov'; ov.onclick = null; ov.onkeydown = null; // can't skip this step
    const inp = ov.querySelector('#sa-u'); inp.focus();
    inp.oninput = () => { inp.value = inp.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); };
    ov.querySelector('#sa-lo').onclick = () => { ov.remove(); setSession(null); };
    ov.querySelector('#sa-f').onsubmit = async e => {
      e.preventDefault();
      const s = ov.querySelector('#sa-s'), er = ov.querySelector('#sa-e'); s.disabled = true; er.textContent = '';
      const d = await api('/api/auth/username', { username: inp.value }).catch(() => ({ error: 'Could not reach the server.' }));
      s.disabled = false;
      if (d.error) { er.textContent = d.error; return; }
      ov.remove(); setSession(d);
    };
  }
  function modal(html) {
    const ov = document.createElement('div'); ov.className = 'sa-ov';
    ov.innerHTML = `<div class="sa-card" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.onclick = e => { if (e.target === ov) close(); };
    ov.onkeydown = e => { if (e.key === 'Escape') close(); };
    return { ov, close };
  }

  function openLogin(mode) {
    mode = mode || 'login';
    const g = cfg.google ? `<button class="sa-btn sa-g" id="sa-google"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>Continue with Google</button><div class="sa-or">or use a username</div>` : '';
    const { ov, close } = modal(`
      <div class="sa-row"><h2>${mode === 'login' ? 'Log in' : 'Make an account'}</h2><button class="sa-btn" id="sa-x" aria-label="Close">✕</button></div>
      ${g}
      <div class="sa-tabs"><button class="sa-btn" data-m="login" aria-pressed="${mode === 'login'}">Log in</button><button class="sa-btn" data-m="signup" aria-pressed="${mode === 'signup'}">Sign up</button></div>
      <form id="sa-f" style="display:grid;gap:10px">
        <input class="sa-in" id="sa-u" placeholder="Username" autocomplete="username" maxlength="20" autocapitalize="off" spellcheck="false">
        ${mode === 'signup' ? '<input class="sa-in" id="sa-n" placeholder="Display name (what friends see)" maxlength="20" autocomplete="nickname">' : ''}
        <input class="sa-in" id="sa-p" type="password" placeholder="Password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" maxlength="200">
        <p class="sa-err" id="sa-e" role="alert"></p>
        <button class="sa-btn sa-go" id="sa-s">${mode === 'login' ? 'Log in' : 'Create account'}</button>
      </form>
      ${mode === 'signup' ? '<p class="sa-note">Usernames: 3–20 letters, numbers or _. Passwords: at least 6 characters. Don\'t reuse a password from another site.</p>' : ''}`);
    ov.querySelector('#sa-x').onclick = close;
    ov.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { close(); openLogin(b.dataset.m); });
    const gb = ov.querySelector('#sa-google');
    if (gb) gb.onclick = () => {
      ls.set('sa-return', location.pathname + location.hash);
      // The server picks the route (direct Google, or Supabase as a fallback), so a stale config here can't send people the wrong way.
      location.href = '/auth/google?next=' + encodeURIComponent(location.pathname + location.search);
    };
    ov.querySelector('#sa-u').focus();
    ov.querySelector('#sa-f').onsubmit = async e => {
      e.preventDefault();
      const s = ov.querySelector('#sa-s'), er = ov.querySelector('#sa-e');
      s.disabled = true; er.textContent = '';
      const body = { username: ov.querySelector('#sa-u').value, password: ov.querySelector('#sa-p').value };
      if (mode === 'signup') body.name = ov.querySelector('#sa-n').value;
      try {
        const d = await api('/api/auth/' + mode, body);
        if (d.error) { er.textContent = d.error; s.disabled = false; return; }
        setSession(d); close();
      } catch (x) { er.textContent = 'Could not reach the server. Try again.'; s.disabled = false; }
    };
  }

  // "Get the app": installs Squad Arcade as an app (phone home screen, or its own window on Windows/Mac).
  // Chrome and Edge can install directly. Opera and Firefox on PCs can't install web apps,
  // so on Windows we hand off to Microsoft Edge (on every Windows PC) and offer the install there.
  let installEvt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (wantInstall) offerInstall(); });
  addEventListener('appinstalled', () => { installEvt = null; });
  function isApp() { return !!window.squadArcadeApp || matchMedia('(display-mode: standalone)').matches || navigator.standalone; }
  const UA = navigator.userAgent;
  const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const WINDOWS = /Windows NT/.test(UA);
  const NO_PWA = /OPR\/|OPX\/|Firefox\//.test(UA); // Opera (incl. GX) and Firefox desktop can't install web apps
  const wantInstall = /[?&]install=1/.test(location.search);
  function offerInstall() {
    if (!installEvt || document.querySelector('#sa-inst')) return;
    const { ov, close } = modal(`<div class="sa-row"><h2>Install Squad Arcade</h2><button class="sa-btn" id="sa-x" aria-label="Close">✕</button></div>
      <p style="margin:0">One click and Squad Arcade gets its own app window, plus a Start menu and taskbar icon.</p>
      <button class="sa-btn sa-go" id="sa-inst">📲 Install the app</button>`);
    ov.querySelector('#sa-x').onclick = close;
    ov.querySelector('#sa-inst').onclick = async () => { close(); const p = installEvt; installEvt = null; try { await p.prompt(); } catch (e) {} };
  }
  async function getApp() {
    if (WINDOWS) return windowsApp();
    if (installEvt) { const p = installEvt; installEvt = null; try { await p.prompt(); return; } catch (e) {} }
    let body;
    if (IOS) body = `<ol class="sa-steps"><li>Open this page in <b>Safari</b> and tap <b>Share</b>.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol>
      <p class="sa-note">This only works in Safari.</p>`;
    else if (WINDOWS && NO_PWA) body = `<p style="margin:0">${/Firefox\//.test(UA) ? 'Firefox' : 'Opera'} can’t install apps on PCs, but <b>Microsoft Edge</b> can, and it’s already on every Windows PC.</p>
      <button class="sa-btn sa-go" id="sa-edge">Install with Microsoft Edge</button>
      <p class="sa-note">Edge opens Squad Arcade with an <b>Install</b> button. After that it’s its own app with a Start menu and taskbar icon, and you never need to open Edge again. Google Chrome works too.</p>`;
    else if (NO_PWA) body = `<p style="margin:0">This browser can’t install apps. Open <b>squadarcade.net</b> in <b>Google Chrome</b> or <b>Microsoft Edge</b>, then use <b>Get the app</b> there.</p>`;
    else if (/Android|Mobile/.test(UA)) body = `<ol class="sa-steps"><li>Open your browser menu <span aria-hidden="true">(⋮ in the corner)</span>.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Confirm. Squad Arcade shows up with your other apps.</li></ol>`;
    else body = `<ol class="sa-steps"><li>Look for the <b>install icon</b> <span aria-hidden="true">(a little screen with an arrow)</span> at the right end of the address bar, and click it.</li><li>Or open the browser menu <span aria-hidden="true">(⋮ or …)</span> and choose <b>Cast, save and share → Install page as app</b> (Chrome) or <b>Apps → Install this site as an app</b> (Edge).</li><li>Click <b>Install</b>. Squad Arcade gets its own window and a Start menu icon.</li></ol>
      <p class="sa-note">Already installed? Look for Squad Arcade in your Start menu.</p>`;
    const { ov, close } = modal(`<div class="sa-row"><h2>Get the app</h2><button class="sa-btn" id="sa-x" aria-label="Close">✕</button></div>
      <style>.sa-steps{margin:0;padding-left:22px;display:grid;gap:6px}</style>${body}`);
    ov.querySelector('#sa-x').onclick = close;
    const edge = ov.querySelector('#sa-edge');
    if (edge) edge.onclick = () => { close(); location.href = 'microsoft-edge:' + location.origin + '/?install=1'; };
  }

  // Windows: the real desktop app (installer hosted on GitHub Releases via /download/windows).
  function windowsApp() {
    const { ov, close } = modal(`<div class="sa-row"><h2>Get the app</h2><button class="sa-btn" id="sa-x" aria-label="Close">✕</button></div>
      <p style="margin:0">Squad Arcade for Windows: its own app with a desktop and Start menu icon. You stay logged in, and new games show up automatically.</p>
      <a class="sa-btn sa-go" id="sa-dl" href="/download/windows" style="justify-content:center;text-decoration:none">⬇️ Download for Windows</a>
      <p class="sa-note" style="opacity:.85">Open <b>Squad-Arcade-Setup.exe</b> once it downloads. If Windows says <b>“Windows protected your PC”</b>, click <b>More info → Run anyway</b>. It shows that because the app is new, not because anything is wrong.</p>
      ${installEvt ? '<button class="sa-btn" id="sa-pwa" style="justify-content:center">Or install the lighter version from your browser</button>' : ''}`);
    ov.querySelector('#sa-x').onclick = close;
    ov.querySelector('#sa-dl').onclick = () => setTimeout(close, 400);
    const pw = ov.querySelector('#sa-pwa');
    if (pw) pw.onclick = async () => { close(); const p = installEvt; installEvt = null; try { await p.prompt(); } catch (e) {} };
  }

  function openRename() {
    const { ov, close } = modal(`<div class="sa-row"><h2>Display name</h2><button class="sa-btn" id="sa-x" aria-label="Close">✕</button></div>
      <form id="sa-f" style="display:grid;gap:10px"><input class="sa-in" id="sa-n" maxlength="20" value="${esc(user && user.name)}"><p class="sa-err" id="sa-e" role="alert"></p><button class="sa-btn sa-go">Save</button></form>`);
    ov.querySelector('#sa-x').onclick = close;
    ov.querySelector('#sa-n').select();
    ov.querySelector('#sa-f').onsubmit = async e => {
      e.preventDefault();
      const d = await api('/api/auth/rename', { name: ov.querySelector('#sa-n').value }).catch(() => ({ error: 'Could not reach the server.' }));
      if (d.error) { ov.querySelector('#sa-e').textContent = d.error; return; }
      setSession(d); close();
    };
  }

  // ---- game invites from friends: a card pops up on any page ----
  const shownInv = new Set();
  async function checkInvites(dismiss) {
    if (!user || !cfg.accounts || document.hidden || !ArcadePrefs.get('invites')) return;
    const recipient = user.id;
    let d; try { d = await api('/api/auth/invites', dismiss ? { dismiss } : {}); } catch (e) { return; }
    if (!d || !d.invites || recipient !== user?.id || !ArcadePrefs.get('invites')) return;
    let box = document.querySelector('.sa-inv');
    for (const i of d.invites) {
      if (shownInv.has(i.id)) continue;
      shownInv.add(i.id);
      if (!box) { box = document.createElement('div'); box.className = 'sa-inv'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
      const card = document.createElement('div');
      card.innerHTML = `${avatarHtml(i.from, 40)}<span><b>${esc(i.from.name)}</b> invited you to <b>${esc(i.gameName)}</b><br><small>Room ${esc(i.code)}</small></span>
        <div class="sa-acts"><button class="sa-btn" data-x>Dismiss</button><button class="sa-btn sa-go" style="width:auto" data-j>Join</button></div>`;
      card.querySelector('[data-x]').onclick = () => { card.remove(); checkInvites(i.id); };
      card.querySelector('[data-j]').onclick = () => { api('/api/auth/invites', { dismiss: i.id }).catch(() => {}); location.href = i.url; };
      box.appendChild(card);
      try { ArcadePrefs.get('vibrate') && navigator.vibrate && navigator.vibrate(120); } catch (e) {}
    }
  }
  window.addEventListener('arcade-settings', ({detail}) => {
    if (!detail.account && !detail.changed.includes('invites')) return;
    shownInv.clear();
    document.querySelector('.sa-inv')?.remove();
    if (ArcadePrefs.get('invites') && cfgReady) checkInvites();
  });
  setInterval(() => checkInvites(), 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkInvites(); });

  // Lobbies call SA.inviteFriends('jokejam', 'ABCD') to pick friends to invite.
  async function inviteFriends(game, code) {
    if (!user) { openLogin(); return; }
    const { ov, close } = modal(`<div class="sa-row"><h2>Invite friends</h2><button class="sa-btn" id="sa-x" aria-label="Close">✕</button></div><div id="sa-fl">Loading…</div>`);
    ov.querySelector('#sa-x').onclick = close;
    const d = await api('/api/auth/inviteList', {}).catch(() => ({ error: 'Could not reach the server.' }));
    const fl = ov.querySelector('#sa-fl');
    if (d.error) { fl.textContent = d.error; return; }
    if (!d.friends.length) { fl.innerHTML = `<p style="margin:0">You haven’t added any friends yet. Add them by username on <a href="/profile#friends">your profile</a>.</p>`; return; }
    fl.innerHTML = `<p class="sa-note" style="margin:0 0 8px">They get a pop-up to join room <b>${esc(code)}</b> if they have Squad Arcade open.</p><ul class="sa-fr">${d.friends.map(f => `<li>${avatarHtml(f, 36)}<span class="nm">${esc(f.name)}<small>${f.online ? '<span class="sa-dot"></span>Online now' : '@' + esc(f.username)}</small></span><button class="sa-btn sa-go" style="width:auto" data-u="${esc(f.username)}">Invite</button></li>`).join('')}</ul><p class="sa-err" id="sa-ie" role="alert"></p>`;
    fl.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      const r = await api('/api/auth/invite', { game, code, username: b.dataset.u }).catch(() => ({ error: 'Could not reach the server.' }));
      if (r.error) { fl.querySelector('#sa-ie').textContent = r.error; b.disabled = false; return; }
      b.textContent = 'Sent ✓'; b.classList.remove('sa-go');
    });
  }

  window.SA = {
    inviteFriends,
    user: () => user,
    avatar: avatarHtml,
    tickets: () => tickets,
    openStudio,
    // Pages that change the account (profile page) hand back the fresh user here.
    update: u => { user = u; ls.set('sa-user', JSON.stringify(u)); render(); listeners.forEach(f => { try { f(user); } catch (e) {} }); },
    setSession,
    token,
    api,
    login: openLogin,
    getApp,
    onChange: f => listeners.push(f),
    ready: fetch('/api/config').then(r => r.json()).then(c => { cfg = c; }).catch(() => {}).then(() => {
      cfgReady = true;
      if (!cfg.accounts && user) setSession(null);
      render();
      // Refresh the saved name, and drop a session the server no longer accepts.
      setTimeout(() => checkInvites(), 1500);
      // Site-wide announcement from the admin page. Each one can be closed once.
      const a = cfg.announcement;
      if (a && a.text && ls.get('sa-ann') !== a.id && !document.body.classList.contains('tv')) {
        const b = document.createElement('div'); b.className = 'sa-ann'; b.setAttribute('role', 'status');
        b.innerHTML = `<span>📣 ${esc(a.text)}</span><button aria-label="Close announcement">✕</button>`;
        b.querySelector('button').onclick = () => { ls.set('sa-ann', a.id); b.remove(); };
        document.body.appendChild(b);
      }
      if (cfg.accounts && token()) api('/api/auth/me').then(d => { if (d.error) setSession(null); else { user = d.user; ls.set('sa-user', JSON.stringify(user)); render(); listeners.forEach(f => f(user)); if (user.needsUsername) askUsername(); } }).catch(() => {});
      return cfg;
    }),
    config: () => cfg,
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
  // Installable app: register the service worker (see /sw.js).
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
})();

/* Player choices live in the browser. Keep both existing sound controls in sync. */
(() => {
  'use strict';
  const defaults = Object.freeze({
    seasonal:true, motion:false, large:false, contrast:false, partySound:true, flightSound:false,
    invites:true, vibrate:true, rooms:true, remember:false, updates:true
  });
  const fallback = new Map(), stores = [];
  for (const name of ['localStorage','sessionStorage']) {
    try { if (window[name]) stores.push(window[name]); } catch {}
  }
  const scope = () => window.SA?.user?.()?.id || 'guest';
  const key = name => name === 'partySound' ? 'sa-sound' : name === 'flightSound' ? 'fo-sound' :
    'sa-option:' + name + ':' + scope();
  function read(k) {
    if (fallback.has(k)) return fallback.get(k);
    for (const store of [...stores].reverse()) {
      try { const value = store.getItem(k); if (value != null) return value; } catch {}
    }
    return null;
  }
  function write(k,v) {
    for (const store of stores) {
      try {
        store.setItem(k,v);
        if (store.getItem(k) === v) { fallback.delete(k);
          if (store === stores[0] && stores[1]) {try { stores[1].removeItem(k); } catch {}}
          return true; }
      } catch {}
    }
    fallback.set(k,v);
    return false;
  }
  function get(name) {
    if (!Object.hasOwn(defaults,name)) return false;
    if (name === 'seasonal' && window.ArcadeSeason) return window.ArcadeSeason.enabled();
    const value = read(key(name));
    if (value !== 'on' && value !== 'off' && value !== 'true' && value !== 'false') return defaults[name];
    return value === 'on' || value === 'true';
  }
  function save(name, value) {
    if (name === 'seasonal' && window.ArcadeSeason) return window.ArcadeSeason.set(!!value);
    return write(key(name),name === 'flightSound' ? String(!!value) : value ? 'on' : 'off');
  }
  let prev = {}, viewer;
  function refresh() {
    const next = {}, changed = [];
    for (const name of Object.keys(defaults)) {
      next[name] = get(name);
      if (prev[name] !== next[name]) changed.push(name);
    }
    const account = viewer !== scope();
    if (!account && !changed.length) return;
    viewer = scope();
    prev = next;
    for (const name of ['motion','large','contrast']) {
      document.documentElement.toggleAttribute('data-sa-' + name,next[name]);
    }
    window.dispatchEvent(new CustomEvent('arcade-settings',{detail:{changed,account}}));
  }
  function set(name,value) {
    if (!Object.hasOwn(defaults,name)) return false;
    const saved = save(name,value);
    if (name === 'remember' && !value) write(key('filter'),'all');
    refresh();
    return saved;
  }
  function reset() {
    const saved = Object.entries(defaults).map(([name,value]) => save(name,value));
    write(key('filter'),'all');
    refresh();
    return saved.every(Boolean);
  }
  const valid = ['all','multi','solo'];
  function filter(mode) {
    if (!get('remember')) return 'all';
    if (valid.includes(mode)) write(key('filter'),mode);
    const value = read(key('filter'));
    return valid.includes(value) ? value : 'all';
  }
  window.ArcadePrefs = {get,set,refresh,reset,filter,
    readRelease:()=>read('sa-release-read'), markRelease:id=>write('sa-release-read',id)};
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);
  window.addEventListener('storage',e => {
    if (!e.key || /^(sa-option:|sa-seasonal:|sa-sound$|fo-sound$)/.test(e.key)) {
      if (e.key) fallback.delete(e.key); else fallback.clear();
      refresh();
    }
  });
  window.SA?.onChange?.(refresh);
  refresh();
})();

/* Game menus and the home screen share one launch notice per release. */
(() => {
  const version = new URL(document.currentScript.src).search;
  const prefs = document.createElement('link');
  prefs.rel = 'stylesheet';
  prefs.href = '/arcade/preferences.css' + version;
  document.head.append(prefs);
  if (!/^\/(?:index\.html|hub\.html|scribble-relay|joke-jam|scam-hammer|far-out)?\/?$/.test(location.pathname)) return;
  const button = document.getElementById('changelogs');
  let pending = false;
  function loadHistory() {
    const log = document.createElement('script');
    log.src = '/arcade/changelogs.js' + version;
    if (button) {
      button.onclick = () => {pending = true};
      log.onload = () => {
        button.onclick = null;
        if (pending) button.click();
      };
      log.onerror = () => {
        log.remove();
        button.onclick = () => {pending = true; loadHistory()};
        if (pending) window.Arcade?.modal('<div class="inner"><h2>Changelogs</h2><p>Reconnect to load the update history.</p></div>');
      };
    }
    document.head.append(log);
  }
  loadHistory();
})();
