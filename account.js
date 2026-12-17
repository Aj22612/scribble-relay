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
  .sa-badge{background:#e63946;color:#fff;border-radius:99px;font-size:12px;padding:0 6px;margin-left:4px}`;
  document.head.appendChild(css);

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
    if (!user) { el.innerHTML = '<button class="sa-btn" id="sa-open">Log in</button>'; el.querySelector('#sa-open').onclick = () => openLogin(); return; }
    el.innerHTML = `<span class="sa-wrap"><button class="sa-btn" id="sa-me" aria-haspopup="true" aria-expanded="false">${avatarHtml(user)}<span>${esc(user.name)}</span></button></span>`;
    const b = el.querySelector('#sa-me');
    b.onclick = () => {
      const open = el.querySelector('.sa-menu');
      if (open) { open.remove(); b.setAttribute('aria-expanded', 'false'); return; }
      const m = document.createElement('div'); m.className = 'sa-menu';
      m.innerHTML = `<div class="sa-note" style="padding:4px 10px">${user.username ? '@' + esc(user.username) : 'Signed in'}${user.google ? ' · Google' : ''}</div><a href="/profile">👤 My profile</a><a href="/profile#friends">🤝 Friends</a>${user.admin ? '<a href="/admin">🛠️ Admin</a>' : ''}<button id="sa-rn">✏️ Change display name</button><button id="sa-out">🚪 Log out</button>`;
      el.querySelector('.sa-wrap').appendChild(m); b.setAttribute('aria-expanded', 'true');
      m.querySelector('#sa-out').onclick = () => setSession(null);
      m.querySelector('#sa-rn').onclick = () => { m.remove(); openRename(); };
      setTimeout(() => document.addEventListener('click', function away(e) { if (!el.contains(e.target)) { m.remove(); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', away); } }), 0);
    };
  }

  function avatarHtml(u, size) {
    const st = size ? ` style="width:${size}px;height:${size}px;font-size:${Math.round(size * .55)}px"` : '';
    if (u && u.avatar) return `<img class="sa-av" src="${esc(u.avatar)}" alt=""${st}>`;
    return `<span class="sa-av" aria-hidden="true"${st}>${esc((u && u.emoji) || ((u && u.name) || '?')[0].toUpperCase())}</span>`;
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
      location.href = cfg.supabaseUrl + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(location.origin + '/auth/callback');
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

  window.SA = {
    user: () => user,
    avatar: avatarHtml,
    // Pages that change the account (profile page) hand back the fresh user here.
    update: u => { user = u; ls.set('sa-user', JSON.stringify(u)); render(); listeners.forEach(f => { try { f(user); } catch (e) {} }); },
    setSession,
    token,
    api,
    login: openLogin,
    onChange: f => listeners.push(f),
    ready: fetch('/api/config').then(r => r.json()).then(c => { cfg = c; }).catch(() => {}).then(() => {
      cfgReady = true;
      if (!cfg.accounts && user) setSession(null);
      render();
      // Refresh the saved name, and drop a session the server no longer accepts.
      if (cfg.accounts && token()) api('/api/auth/me').then(d => { if (d.error) setSession(null); else { user = d.user; ls.set('sa-user', JSON.stringify(user)); render(); listeners.forEach(f => f(user)); if (user.needsUsername) askUsername(); } }).catch(() => {});
      return cfg;
    }),
    config: () => cfg,
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
  // Installable app: register the service worker (see /sw.js).
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
})();
