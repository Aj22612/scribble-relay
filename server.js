// Squad Arcade game server: plain Node.js, no packages needed.
// Uses ordinary HTTP requests (no WebSockets) so it works on strict networks.
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
// Far Out maintenance switch. true = players see the maintenance page and can't start runs;
// admins can still play at /far-out-preview. Set to false to reopen.
const FAR_OUT_MAINTENANCE = false;
// Pages live right next to this file. To add a game: put its .html file here and add a line below.
const PAGES = {
  '/': ['hub.html'],
  '/play/hoops': ['sunset-hoops/index.html'],
  '/scribble-relay': ['scribble.html'],
  '/far-out': FAR_OUT_MAINTENANCE ? ['farout-maint.html'] : ['farout.html'],
  '/far-out-preview': ['farout.html'],
  '/far-out/explore': ['farout-explore.html'],
  '/joke-jam': ['jokejam.html'],
  '/scam-hammer': ['scamhammer.html'],
  '/privacy': ['privacy.html'],
  '/profile': ['profile.html'],
  '/admin': ['admin.html'],
};
const accounts = require('./accounts');
const words = require('./wordfilter');
const farout = require('./farout');
const jokejam = require('./jokejam');
const scamhammer = require('./scamhammer');
const admin = require('./admin');
const invites = require('./invites');
const hoops = require('./sunset-hoops/rooms');
const hoopAssets = new Map();
for (const name of fs.readdirSync(path.join(__dirname, 'sunset-hoops'))) {
  const m = /^(?:run-[a-z0-9-]+|box-hoops(?:-sm)?|cabinets?|cabinet-(?:nav|input|play)|stadium|spotlight)\.(css|js|webp)$/.exec(name);
  if (m) hoopAssets.set('/play/hoops/assets/' + name, { name, ext: m[1] });
}
const persist = require('./persist');
const suggest = require('./suggest');
invites.setRoomCheck((game, code) => (game === 'scribble' ? games : game === 'jokejam' ? jokejam._rooms : game === 'scamhammer' ? scamhammer._rooms : new Map()).has(code));
jokejam.setTakenCheck(c => hoops.rooms.has(c) || games.has(c) || scamhammer.has(c));
// Finished matches report results for players who were logged in (stats + achievements on their profile).
jokejam.setResultHook((rows, publish) => accounts.rewardSeats('jokejam', rows, publish));
scamhammer.setResultHook((rows, publish) => accounts.rewardSeats('scamhammer', rows, publish));
// The logged-in account (if any) behind a game request. Clients can't set this themselves.
const uidOf = req => { const u = accounts.enabled && accounts.userFromReq(req); return u ? u.id : null; };
async function gameAction(req, limit) {
  const m = await readBody(req, limit);
  if (!m || typeof m !== 'object' || typeof m.t !== 'string') throw new Error('Invalid game request.');
  m._uid = uidOf(req);
  if (['create', 'join', 'profile'].includes(m.t) && 'emoji' in m) {
    m.emoji = await accounts.roomAvatar(m._uid, m.emoji);
  }
  return m;
}
scamhammer.setTakenCheck(c => hoops.rooms.has(c) || games.has(c) || jokejam.has(c));
const PWA = {};
for (const [f, type, cache] of [['manifest.webmanifest', 'application/manifest+json', 'no-cache'], ['sw.js', 'text/javascript', 'no-cache'], ['offline.html', 'text/html; charset=utf-8', 'no-cache'],
  ['icon-192.png', 'image/png', 'public, max-age=604800'], ['icon-512.png', 'image/png', 'public, max-age=604800'], ['icon-maskable-512.png', 'image/png', 'public, max-age=604800'], ['apple-touch-icon.png', 'image/png', 'public, max-age=604800']])
  if (fs.existsSync(path.join(__dirname, f))) PWA['/' + f] = { type, cache, body: fs.readFileSync(path.join(__dirname, f)) };
const DECK_DIR = path.join(__dirname, 'far-out-deck');
const DECK_TYPES = { '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.webp': 'image/webp', '.png': 'image/png', '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.csv': 'text/csv; charset=utf-8', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.css': 'text/css; charset=utf-8' };
function serveDeck(req, res, pathname) {
  let rel; try { rel = decodeURIComponent(pathname.slice('/far-out-deck/'.length)); } catch (e) { res.writeHead(400); return res.end(); }
  const file = path.join(DECK_DIR, rel), type = DECK_TYPES[path.extname(file).toLowerCase()];
  if (!type || !file.startsWith(DECK_DIR + path.sep) || !/^(Engine|Above|Game|Art|view|ui|gallery)[\\/]/.test(rel)) { res.writeHead(404); return res.end('Not found'); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const tag = '"' + st.size.toString(36) + '-' + st.mtimeMs.toString(36) + '"';
    const head = { 'content-type': type, 'accept-ranges': 'bytes', etag: tag,
      'cache-control': /\.(mjs|js|csv)$/.test(file) ? 'no-cache' : 'public, max-age=86400' };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      let start = m[1] ? +m[1] : st.size - +m[2], end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      if (start >= st.size || start > end) { res.writeHead(416, { 'content-range': 'bytes */' + st.size }); return res.end(); }
      res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${st.size}`, 'content-length': end - start + 1 });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...head, 'content-length': st.size });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
const FAVICON = fs.existsSync(path.join(__dirname, 'favicon.svg')) ? fs.readFileSync(path.join(__dirname, 'favicon.svg')) : null;
// Static files served as-is (scripts and images next to this file).
const STATIC = { '/art-scribble.webp': 'image/webp', '/art-farout.webp': 'image/webp', '/art-fire.webp': 'image/webp', '/art-oddone.webp': 'image/webp', '/art-dash.webp': 'image/webp', '/sr-mascot.webp': 'image/webp', '/farout-credits.tsv': 'text/plain; charset=utf-8', '/KRILLION-DATA-NOTICE.md': 'text/plain; charset=utf-8' };
const STATIC_CACHE = {};
// Non-game pages only. Serve files in this directory through the same static cache.
const siteTypes = { css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
for (const f of fs.readdirSync(path.join(__dirname, 'arcade'))) {
  const m = f.match(/^[a-zA-Z0-9_-]+\.(css|js|svg|png|webp|woff2)$/);
  if (m) STATIC['/arcade/' + f] = siteTypes[m[1]];
}
STATIC['/sfx.js'] = 'text/javascript';
// SEO: robots.txt, sitemap.xml and link-preview images (og-*.jpg)
STATIC['/robots.txt'] = 'text/plain; charset=utf-8';
for (const n of [48, 96, 144]) STATIC['/favicon-' + n + '.png'] = 'image/png'; // search-engine favicons (multiples of 48px)
STATIC['/favicon.ico'] = 'image/x-icon';
STATIC['/sitemap.xml'] = 'application/xml; charset=utf-8';
STATIC['/app-version.json'] = 'application/json; charset=utf-8'; // desktop app update check
for (const f of ['og-hub.jpg', 'og-scribble.jpg', 'og-jokejam.jpg', 'og-scamhammer.jpg', 'og-farout.jpg']) STATIC['/' + f] = 'image/jpeg';
// Joke Jam art and the example prompt bank
for (const f of ['art-scamhammer.webp', 'art-jokejam.webp', 'jj-logo.webp', 'jj-berry.webp', 'jj-stage.webp']) STATIC['/' + f] = 'image/webp';
STATIC['/jokejam-example-bank.csv'] = 'text/csv; charset=utf-8';
// Far Out pixel font (fo-*) and Scam & Hammer art (sh-*.png/webp)
const TYPES = { webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', json: 'application/json' };
for (const f of fs.readdirSync(__dirname)) { const m = f.match(/^(?:fo|sh)-[a-z0-9-]+\.(webp|png|woff2|json)$/); if (m) STATIC['/' + f] = TYPES[m[1]]; }
for (const [route, type] of Object.entries(STATIC)) { const f = path.join(__dirname, route.slice(1)); if (fs.existsSync(f)) STATIC_CACHE[route] = { type, body: fs.readFileSync(f) }; else console.warn('Missing ' + route.slice(1)); }
const ACCOUNT_JS = fs.existsSync(path.join(__dirname, 'account.js')) ? fs.readFileSync(path.join(__dirname, 'account.js')) : Buffer.from('');
// Shared presentation for the brief hand-off during both kinds of Google sign-in.
const AUTH_STYLE = '<link rel="stylesheet" href="/arcade/base.css"><style>body{display:grid;place-content:center;padding:24px;text-align:center}p{max-width:430px;background:var(--paper);border:var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;font-size:1.15rem}p:before{content:"";display:block;margin:0 auto 16px;width:78px;height:64px;background:url(/arcade/pad.svg) center/contain no-repeat}</style>';
// After Google sign-in, Supabase sends people here with a token in the address; this page trades it for a Squad Arcade login.
const CALLBACK_PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Signing in…</title><meta name="viewport" content="width=device-width,initial-scale=1">${AUTH_STYLE}</head>
<body><p id="m">Signing you in…</p>
<script>
(async()=>{const h=new URLSearchParams(location.hash.slice(1)),q=new URLSearchParams(location.search);
const back=(()=>{try{return localStorage.getItem('sa-return')||'/'}catch(e){return '/'}})();
const tok=h.get('access_token');
if(!tok){document.getElementById('m').textContent='Google sign-in did not finish ('+(h.get('error_description')||q.get('error_description')||'no token')+'). Taking you back…';setTimeout(()=>location.replace(back),3000);return}
try{const r=await fetch('/api/auth/google',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({access_token:tok})});const d=await r.json();
if(d.error)throw d.error;localStorage.setItem('sa-session',d.token);localStorage.setItem('sa-user',JSON.stringify(d.user));location.replace(back)}
catch(e){document.getElementById('m').textContent=(typeof e==='string'?e:'Sign-in failed.')+' Taking you back…';setTimeout(()=>location.replace(back),3000)}})();
</script></body></html>`;
// Direct Google sign-in: /auth/google → Google → /auth/google/callback → signed in, back where you were.
const G_DONE = (token, user, back) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Signing in…</title><meta name="viewport" content="width=device-width,initial-scale=1">${AUTH_STYLE}</head>
<body><p>Signing you in…</p>
<script>try{localStorage.setItem('sa-session',${JSON.stringify(token).replace(/</g, '\\u003c')});localStorage.setItem('sa-user',${JSON.stringify(JSON.stringify(user)).replace(/</g, '\\u003c')})}catch(e){}
location.replace(${JSON.stringify(back).replace(/</g, '\\u003c')});</script></body></html>`;
const G_FAIL = (msg, back) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Sign-in failed</title><meta name="viewport" content="width=device-width,initial-scale=1">${AUTH_STYLE}</head>
<body><p>${String(msg).replace(/[<>&]/g, '')}<br>Taking you back…</p>
<script>setTimeout(()=>location.replace(${JSON.stringify(back).replace(/</g, '\\u003c')}),3000)</script></body></html>`;
const cookieOf = (req, name) => { const m = String(req.headers.cookie || '').match(new RegExp('(?:^|; )' + name + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; };

// Desktop-app Google sign-in. Google refuses to sign in inside app windows, so the app
// opens the normal browser: the app holds a secret poll key, the browser carries only a
// public id, and the player confirms a matching 4-letter code before the app is signed in.
const APP_LOGINS = new Map(); // id -> { keyHash, code, exp, confirm, token, user, ready }
const sha = v => crypto.createHash('sha256').update(String(v)).digest('hex');
const appLoginSweep = () => { const now = Date.now(); for (const [k, v] of APP_LOGINS) if (v.exp < now) APP_LOGINS.delete(k); };
const appLogin = id => { appLoginSweep(); return /^[0-9a-f]{32}$/.test(id || '') ? APP_LOGINS.get(id) : null; };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const APP_PAGE = (title, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} · Squad Arcade</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">${AUTH_STYLE}
<style>p{line-height:1.45}.code{display:block;font:900 2.6rem/1.1 "Barlow Condensed",sans-serif;letter-spacing:.18em;margin:12px 0 4px}button,.btn{font:800 1.05rem Nunito,sans-serif;padding:10px 20px;border:2px solid #141d38;border-radius:12px;background:#ffcb38;color:#141d38;box-shadow:3px 4px 0 #141d38;cursor:pointer;text-decoration:none;display:inline-block;margin:14px 6px 0}.ghost{background:#fffcf2}</style></head><body><p>${body}</p></body></html>`;
const safeBack = p => (typeof p === 'string' && /^\/(?!\/)[^\s]*$/.test(p) && !p.startsWith('/auth/')) ? p.slice(0, 300) : '/';
function googleRedirectUri(req) {
  const host = process.env.PRIMARY_HOST || String(req.headers.host || '').split(':')[0];
  return (host === 'localhost' || host === '127.0.0.1' ? 'http://' + req.headers.host : 'https://' + host) + '/auth/google/callback';
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let body = '', size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { req.destroy(); reject(new Error('too big')); return; } body += c; });
    req.on('end', () => { try { resolve(body ? JSON.parse(body) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
// Every deploy gets a new version tag on the site's own scripts (/account.js?v=…), so no browser can keep running an old copy.
const ASSET_V = String(process.env.RENDER_GIT_COMMIT || Date.now().toString(36)).slice(0, 10);
function loadPage(names) {
  const found = names.map(n => path.join(__dirname, n)).find(p => fs.existsSync(p));
  if (!found) return null;
  return Buffer.from(fs.readFileSync(found, 'utf8').replace(/(<script[^>]*\ssrc=")(\/[\w.-]+\.js)(")/g, '$1$2?v=' + ASSET_V + '$3'));
}
const PAGE_CACHE = {};
for (const [route, names] of Object.entries(PAGES)) {
  PAGE_CACHE[route] = loadPage(names);
  if (!PAGE_CACHE[route]) console.warn('Missing page for ' + route + ' (looked for ' + names.join(', ') + ')');
}
if (!PAGE_CACHE['/'] && PAGE_CACHE['/scribble-relay']) PAGE_CACHE['/'] = PAGE_CACHE['/scribble-relay'];
if (!PAGE_CACHE['/']) { console.error('No pages found. Upload hub.html and scribble.html next to server.js.'); process.exit(1); }
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const TIMES = ['off', 'short', 'normal', 'long'];
const IDEAS = ['a cat running for mayor', 'a shark at the dentist', 'a robot learning to swim', 'a cow on a trampoline', 'a pizza with a jetpack', 'a ghost who is bad at hiding'];
const MAX_PLAYERS = 12;
const games = new Map();
persist.register('scribble', games);
persist.register('jokejam', jokejam._rooms);
persist.register('scamhammer', scamhammer._rooms);
persist.register('farout', farout._runs);
invites.setRooms({ scribble: games, jokejam: jokejam._rooms, scamhammer: scamhammer._rooms });
// Render stops the old server on every deploy (and when the free plan sleeps): save the rooms first.
let shuttingDown = false;
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => {
  if (shuttingDown) return; shuttingDown = true;
  const bye = setTimeout(() => process.exit(0), 20000);
  persist.flush().catch(e => console.error('[rooms] flush', e.message)).finally(() => { clearTimeout(bye); process.exit(0); });
});

const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function newCode() { let c; do { c = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); } while (hoops.rooms.has(c) || games.has(c) || jokejam.has(c) || scamhammer.has(c)); return c; }
function makeGame(host, time, anon) {
  const g = { code: newCode(), host, phase: 'lobby', time: TIMES.includes(time) ? time : 'normal', drawT: 90, guessT: 45, noTimer: false, anon: !!anon, unmask: false,
    order: [], names: {}, players: {}, looks: {}, uids: {}, entries: {}, log: [], reveal: { c: 0, step: 1 }, next: null, v: 1, touched: Date.now() };
  games.set(g.code, g); return g;
}
const bump = g => { g.v++; g.touched = Date.now(); };
const curTurn = g => { const n = g.order.length; let T = 0; while (T < n && g.order.every((_, c) => g.entries[c + '_' + T])) T++; return T; };
// In-progress sketches never go in public player data, polls, or the room
// archive. Keep only one snapshot per unfinished seat. Final submissions
// always win, including a deliberate clear during the last stroke.
const pendingSketches = new WeakMap();
const drawingTimers = new WeakMap();
const validSketch = v => typeof v === 'string' && v.length <= 1_500_000 && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v);
const DRAW_GRACE = 2500; // Allow the final frame to finish uploading.
function addEntry(g, key, e) {
  pendingSketches.get(g)?.delete(e.by);
  g.entries[key] = e; g.log.push({ key, e }); bump(g);
  if (curTurn(g) !== Number(key.split('_')[1])) drawClock(g);
}
function drawClock(g, adjust = false) {
  if (g.phase !== 'play') return;
  const T = curTurn(g);
  if (g.drawTurn !== T) {
    g.drawTurn = T;
    g.drawStarted = Date.now();
    pendingSketches.delete(g);
    adjust = true;
  }
  if (adjust) {
    const timed = T < g.order.length && T % 2 === 1 && !g.noTimer;
    g.drawEnd = timed ? Math.max(Date.now() + 5000, g.drawStarted + (g.drawT || 90) * 1000) : 0;
  }
  const expiry = Math.min(g.drawEnd ? g.drawEnd + DRAW_GRACE : Infinity,
    g.force?.T === T ? g.force.at + 7000 : Infinity);
  const timer = drawingTimers.get(g);
  if (timer && (timer.expiry !== expiry || timer.turn !== T)) {
    clearTimeout(timer.handle);
    drawingTimers.delete(g);
  }
  if (!Number.isFinite(expiry)) return;
  if (expiry <= Date.now()) {
    skipMissing(g, true);
  } else if (!drawingTimers.has(g)) {
    const handle = setTimeout(() => {
      drawingTimers.delete(g);
      if (games.get(g.code) === g && g.phase === 'play' && curTurn(g) === T) drawClock(g);
    }, expiry - Date.now());
    handle?.unref?.();
    drawingTimers.set(g, { handle, expiry, turn: T });
  }
}
const pub = g => ({ code: g.code, host: g.host, phase: g.phase, time: g.time, anon: g.anon, unmask: g.unmask, order: g.order,
  looks: g.anon && !(g.phase === 'reveal' && g.unmask) ? {} : g.looks || {},
  names: g.names, players: g.players, drawT: g.drawT, guessT: g.guessT, noTimer: g.noTimer, drawEnd: g.drawEnd || 0, drawStarted: g.drawStarted || 0, reveal: g.reveal, next: g.next, force: g.force || null, kicked: g.kicked || [], v: g.v, gen: g.gen || 0 });

// A player only earns credit for turns they actually submitted. Kicked seats,
// timer placeholders and the host's forced skips can never add turns.
function recordScribble(g) {
  const key = g.order.join() + '|' + (g.gen || 0);
  if (g.recorded === key) return; g.recorded = key;
  const n = g.order.length;
  const turns = new Map();
  for (const [key, e] of Object.entries(g.entries)) {
    if (!e || e.skip || !e.v || g.uncredited?.[key]) continue;
    turns.set(e.by, (turns.get(e.by) || 0) + 1);
  }
  const participants = g.order.filter(p => g.players[p] && turns.has(p));
  const rows = participants.map(p => ({ seat: p, uid: g.uids?.[p], players: n, detail: { turns: turns.get(p) } }));
  accounts.rewardSeats('scribble', rows, payouts => {
    if (g.recorded === key && g.phase === 'reveal') { g.payouts = payouts; bump(g); }
  }).catch(() => {});
}

function act(m) {
  const id = clean(m.id, 40);
  if (!id || Object.prototype.hasOwnProperty.call(Object.prototype, id)) return { error: 'Missing player id.' };
  const name = clean(m.name, 18);
  if (name && words.isBad(name)) return { error: words.MSG };
  if (m.t === 'create') {
    if (!name) return { error: 'Type your name first.' };
    const g = makeGame(id, m.time, m.anon);
    g.players[id] = { name, t: Date.now() };
    if (m._uid) g.uids[id] = m._uid;
    if (m.emoji) g.looks[id] = m.emoji;
    return { code: g.code };
  }
  const g = games.get(clean(m.code, 4).toUpperCase());
  if (!g) return { error: 'No lobby with that code.' };
  drawClock(g); // Re-arm after a restart, or finish an elapsed drawing before accepting new work.
  if (m.t === 'join') {
    if ((g.kicked || []).includes(id)) return { error: 'The host removed you from that game.' };
    if (g.phase !== 'lobby' && !g.order.includes(id)) return { error: 'That game already started. Ask the host for a new lobby.' };
    if (!g.players[id] && Object.keys(g.players).length >= MAX_PLAYERS) return { error: 'That lobby is full.' };
    if (!name && !g.players[id]) return { error: 'Type your name first.' };
    if (!g.players[id]) g.players[id] = { name, t: Date.now() };
    else if (g.phase === 'lobby' && name) g.players[id].name = name;
    if (m._uid && g.phase === 'lobby') { g.uids = g.uids || {}; g.uids[id] = m._uid; }
    if (m.emoji && g.phase === 'lobby') { g.looks = g.looks || {}; g.looks[id] = m.emoji; }
    bump(g); return { code: g.code };
  }
  if (!g.players[id]) return { error: 'You are not in this lobby.' };
  const host = g.host === id, n = g.order.length;
  switch (m.t) {
    case 'leave':
      if (g.phase === 'lobby') {
        delete g.players[id]; delete g.looks?.[id]; delete g.uids?.[id];
        if (host) g.host = Object.keys(g.players)[0] || g.host;
        bump(g);
      }
      return {};
    case 'draft': {
      const T = curTurn(g), pos = g.order.indexOf(id);
      if (g.phase !== 'play' || pos < 0 || T >= n || T !== m.turn || T % 2 !== 1 ||
          g.entries[((pos + T) % n) + '_' + T]) return { stale: true };
      if ((g.uids?.[id] && g.uids[id] !== m._uid) || !Number.isSafeInteger(m.seq) || m.seq < 1 ||
          m.e?.type !== 'img' || !validSketch(m.e.v)) return { error: 'Invalid drawing backup.' };
      let drafts = pendingSketches.get(g);
      if (!drafts) pendingSketches.set(g, drafts = new Map());
      if ((drafts.get(id)?.seq || 0) < m.seq) {
        drafts.set(id, { seq: m.seq, v: m.e.v, skip: !!m.e.skip });
      }
      return {};
    }
    case 'submit': {
      if (m.turn != null && (g.phase !== 'play' || m.turn !== curTurn(g))) return { stale: true };
      if (g.phase !== 'play') return { error: 'Not your turn.' };
      const T = curTurn(g), pos = g.order.indexOf(id);
      if (pos < 0 || T >= n) return { error: 'Not your turn.' };
      const key = ((pos + T) % n) + '_' + T;
      if (g.entries[key]) return {};
      const type = m.e && m.e.type === 'img' ? 'img' : 'text';
      let v = type === 'img' ? String(m.e.v || '') : clean(m.e && m.e.v, 90);
      if (type === 'img' && !validSketch(v)) return { error: 'Drawing was too big.' };
      const entry = { by: id, name: g.names[id], type, v };
      if (m.e?.skip || !v || v === '(no guess…)' || v === '(skipped)') entry.skip = true;
      if (g.uids?.[id] && g.uids[id] !== m._uid) {
        g.uncredited = g.uncredited || {};
        g.uncredited[key] = true;
      }
      addEntry(g, key, entry);
      fillKicked(g);
      if (curTurn(g) >= n) { g.phase = 'reveal'; bump(g); recordScribble(g); }
      return {};
    }
  }
  if (!host) return { error: 'Only the host can do that.' };
  switch (m.t) {
    case 'set': {
      // Timer settings can change any time, even mid-match.
      const secs = v => Math.max(10, Math.min(300, Math.round(+v / 5) * 5 || 10));
      const before = g.noTimer ? 0 : g.drawT;
      if ('drawT' in m) g.drawT = secs(m.drawT);
      if ('guessT' in m) g.guessT = secs(m.guessT);
      if ('noTimer' in m) g.noTimer = !!m.noTimer;
      if ((g.noTimer ? 0 : g.drawT) !== before) drawClock(g, true);
      if (g.phase === 'lobby' && 'anon' in m) g.anon = !!m.anon;
      bump(g); return {};
    }
    case 'kick': {
      const pid = clean(m.pid, 40);
      if (!pid || pid === id) return {};
      if (g.phase === 'lobby') { delete g.players[pid]; delete g.looks?.[pid]; delete g.uids?.[pid]; bump(g); return {}; }
      if (!g.order.includes(pid)) return {};
      g.kicked = g.kicked || [];
      if (!g.kicked.includes(pid)) g.kicked.push(pid);
      delete g.players[pid];
      fillKicked(g); bump(g);
      return {};
    }
    case 'start': {
      if (g.phase !== 'lobby') return {};
      const ids = Object.keys(g.players);
      if (ids.length < 2) return { error: 'Need at least 2 players.' };
      g.order = shuffle(ids).slice(0, MAX_PLAYERS);
      g.names = {}; g.order.forEach(p => g.names[p] = g.players[p].name);
      g.phase = 'play'; g.reveal = { c: 0, step: 1 }; bump(g); return {};
    }
    case 'skip': skipMissing(g); return {};
    case 'force': {
      if (g.phase !== 'play') return {};
      const T = curTurn(g); if (T >= n) return {};
      g.force = { T, at: Date.now() }; bump(g);
      drawClock(g);
      return {};
    }
    case 'reveal':
      if (g.phase !== 'reveal') return {};
      g.reveal = { c: Math.max(0, Math.min(n - 1, m.c | 0)), step: Math.max(1, Math.min(n, m.step | 0)) };
      bump(g); return {};
    case 'unmask': g.unmask = !!m.on; bump(g); return {};
    case 'again': {
      if (g.phase !== 'reveal') return {};
      const ng = makeGame(id, g.time, g.anon);
      ng.drawT = g.drawT; ng.guessT = g.guessT; ng.noTimer = g.noTimer;
      for (const p of g.order) if (g.players[p]) {
        ng.players[p] = { ...g.players[p] };
        if (g.looks?.[p]) ng.looks[p] = g.looks[p];
        if (g.uids?.[p]) ng.uids[p] = g.uids[p];
      }
      g.next = ng.code; bump(g); return { code: ng.code };
    }
  }
  return { error: 'Unknown action.' };
}

function skipMissing(g, keepDrawings = false) {
  if (g.phase !== 'play') return;
  const n = g.order.length, T = curTurn(g); if (T >= n) return;
  g.order.forEach((p, pos) => {
    const c = (pos + T) % n, key = c + '_' + T; if (g.entries[key]) return;
    const draft = keepDrawings && g.players[p] && pendingSketches.get(g)?.get(p);
    if (draft) {
      addEntry(g, key, { by: p, name: g.names[p], type: 'img', v: draft.v, skip: draft.skip });
      return;
    }
    const prev = g.entries[c + '_' + (T - 1)];
    const v = T === 0 ? IDEAS[Math.floor(Math.random() * IDEAS.length)] : prev && prev.type === 'text' ? prev.v : '(skipped)';
    addEntry(g, key, { by: p, name: g.names[p], type: 'text', v, skip: true });
  });
  fillKicked(g);
  if (curTurn(g) >= n) { g.phase = 'reveal'; bump(g); recordScribble(g); }
}

// Kicked players keep their seat so chains stay intact; their turns are filled in automatically.
function fillKicked(g) {
  if (g.phase !== 'play' || !(g.kicked || []).length) return;
  const n = g.order.length;
  for (let guard = 0; guard < n + 1; guard++) {
    const T = curTurn(g); if (T >= n) break;
    let added = false;
    g.order.forEach((p, pos) => {
      if (!g.kicked.includes(p)) return;
      const c = (pos + T) % n, key = c + '_' + T; if (g.entries[key]) return;
      const prev = g.entries[c + '_' + (T - 1)];
      const v = T === 0 ? IDEAS[Math.floor(Math.random() * IDEAS.length)] : prev && prev.type === 'text' ? prev.v : '(skipped)';
      addEntry(g, key, { by: p, name: g.names[p], type: 'text', v, skip: true }); added = true;
    });
    if (!added || curTurn(g) === T) break;
  }
  if (curTurn(g) >= n) { g.phase = 'reveal'; bump(g); recordScribble(g); }
}

function poll(q) {
  const g = games.get(clean(q.get('code'), 4).toUpperCase());
  if (!g) return { gone: true };
  const id = clean(q.get('id'), 40);
  if (g.players[id]) g.players[id].seen = Date.now();
  const since = Math.max(0, parseInt(q.get('e'), 10) || 0);
  drawClock(g);
  const out = { e: g.log.length, entries: g.log.slice(since), serverNow: Date.now() };
  if ((parseInt(q.get('v'), 10) || 0) !== g.v) out.game = pub(g);
  if (g.phase === 'reveal' && g.order.includes(id) && g.payouts?.[id]) {
    out.payout = g.payouts[id];
    if (out.game) out.game.payout = out.payout;
  }
  return out;
}

const json = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  // Real-time basketball uses short-lived rooms. Only inputs travel back to
  // the server. Stats, allowed moves and release grades come from the engine.
  if (url.pathname === '/api/hoops/room') {
    if (req.method !== 'POST') return json(res, 405, { error: 'Use POST.' });
    if (req.headers['sec-fetch-site'] === 'cross-site' || !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || ''))
      return json(res, 403, { error: 'Open the game on Squad Arcade.' });
    readBody(req, 18000).then(async m => {
      const uid = uidOf(req);
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim().slice(0, 80);
      let look = null;
      if (uid && (m?.t === 'create' || m?.t === 'join')) {
        const [player] = await accounts.db('profiles?select=avatar_emoji,banned&id=eq.' + accounts.q(uid) + '&limit=1');
        if (!player || player.banned) return json(res, 200, { error: 'This account cannot enter a room.' });
        look = player.avatar_emoji;
      }
      const result = hoops.action(m, uid, newCode, res, look, ip);
      if (result !== undefined) json(res, 200, result);
    }).catch(() => {
      if (res.headersSent) res.end();
      else json(res, 400, { error: 'Could not open that room.' });
    });
    return;
  }
  // Rooms survive restarts: if this server doesn't have the room yet, load it from the database first (persist.js).
  const C = v => String(v || '').trim().toUpperCase().slice(0, 4);
  const fail = () => json(res, 400, { error: 'Bad request.' });
  if (url.pathname === '/api/poll' && req.method === 'GET') { persist.ensure('scribble', C(url.searchParams.get('code'))).then(() => json(res, 200, poll(url.searchParams))); return; }
  if (url.pathname === '/api/act' && req.method === 'POST') {
    gameAction(req, 2_000_000).then(async m => { await persist.ensure('scribble', C(m.code)); json(res, 200, act(m)); }).catch(fail);
    return;
  }
  // Joke Jam
  if (url.pathname === '/api/jj/poll' && req.method === 'GET') { persist.ensure('jokejam', C(url.searchParams.get('code'))).then(() => json(res, 200, jokejam.poll(url.searchParams))); return; }
  if (url.pathname === '/api/jj/act' && req.method === 'POST') {
    gameAction(req, 400000).then(async m => { await persist.ensure('jokejam', C(m.code)); json(res, 200, jokejam.act(m)); }).catch(fail);
    return;
  }
  // Scam & Hammer
  if (url.pathname === '/api/sh/poll' && req.method === 'GET') { persist.ensure('scamhammer', C(url.searchParams.get('code'))).then(() => json(res, 200, scamhammer.poll(url.searchParams))); return; }
  if (url.pathname === '/api/sh/act' && req.method === 'POST') {
    gameAction(req, 600000).then(async m => { await persist.ensure('scamhammer', C(m.code)); json(res, 200, scamhammer.act(m)); }).catch(fail);
    return;
  }
  if (url.pathname === '/api/sh/art' && req.method === 'GET') {
    persist.ensure('scamhammer', C(url.searchParams.get('code'))).then(() => {
      const a = scamhammer.art(url.searchParams);
      if (!a) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); return; }
      res.writeHead(200, { 'content-type': a.type, 'cache-control': 'private, max-age=86400' }); res.end(a.body);
    });
    return;
  }
  // Hub "Join a lobby": which game owns this code?
  if (url.pathname === '/api/lookup') {
    const c = C(url.searchParams.get('code'));
    Promise.all(['scribble', 'jokejam', 'scamhammer'].map(g => persist.ensure(g, c))).then(() =>
      json(res, 200, { game: games.has(c) ? 'scribble-relay' : jokejam.has(c) ? 'joke-jam' : scamhammer.has(c) ? 'scam-hammer' : hoops.rooms.has(c) ? 'play/hoops' : null }));
    return;
  }
  if (url.pathname === '/healthz') { res.end('ok'); return; }
  // Move visitors from the old onrender.com address to the main domain (set PRIMARY_HOST=squadarcade.net in Render once
  // the domain works). Only page loads are redirected; API calls keep working so games in progress don't break.
  if (process.env.PRIMARY_HOST && req.method === 'GET' && !url.pathname.startsWith('/api/')) {
    const host = String(req.headers.host || '').toLowerCase().split(':')[0];
    if (host && host !== process.env.PRIMARY_HOST && (host.endsWith('.onrender.com') || host === 'www.' + process.env.PRIMARY_HOST)) {
      res.writeHead(301, { location: 'https://' + process.env.PRIMARY_HOST + req.url, 'cache-control': 'public, max-age=3600' }); res.end(); return;
    }
  }
  // Only these client assets are public. Stream from disk so the atlases
  // do not occupy permanent memory in the main arcade process.
  if (url.pathname.startsWith('/play/hoops/assets/')) {
    const asset = hoopAssets.get(url.pathname);
    if (!asset || !['HEAD', 'GET'].includes(req.method)) { res.writeHead(404); return res.end(); }
    const tag = '"' + ASSET_V + '-' + asset.name + '"';
    const headers = { 'content-type': siteTypes[asset.ext], 'x-content-type-options': 'nosniff', etag: tag,
      'cache-control': asset.ext === 'webp' ? 'public, max-age=86400' : 'no-cache' };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, headers); return res.end(); }
    if (req.method === 'HEAD') { res.writeHead(200, headers); return res.end(); }
    const file = fs.createReadStream(path.join(__dirname, 'sunset-hoops', asset.name));
    file.on('error', () => { if (!res.headersSent) res.writeHead(404); res.end(); });
    res.on('close', () => file.destroy());
    file.once('open', () => { res.writeHead(200, headers); file.pipe(res); });
    return;
  }
  // Far Out Flight Deck: films, sprite strips and modules streamed from disk (far-out-deck/), with byte ranges for video.
  if (url.pathname.startsWith('/far-out-deck/')) return serveDeck(req, res, url.pathname);
  // Installable app (PWA) files
  if (PWA[url.pathname]) { const f = PWA[url.pathname]; res.writeHead(200, { 'content-type': f.type, 'cache-control': f.cache, ...(url.pathname === '/sw.js' ? { 'service-worker-allowed': '/' } : {}) }); res.end(f.body); return; }
  if (url.pathname === '/favicon.svg' && FAVICON) { res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400' }); res.end(FAVICON); return; }
  if (STATIC_CACHE[url.pathname]) { const f = STATIC_CACHE[url.pathname]; res.writeHead(200, { 'content-type': f.type, 'cache-control': f.type.startsWith('image') || f.type.startsWith('font') ? 'public, max-age=604800' : 'no-cache' }); res.end(f.body); return; }
  if (url.pathname === '/account.js') { res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' }); res.end(ACCOUNT_JS); return; }
  // Desktop app code updates (small files the installed app downloads and verifies by SHA-256).
  const dum = url.pathname.match(/^\/desktop\/update\/(manifest\.json|main\.js|preload\.js|signin\.html|offline\.html|version\.json|icon\.ico)$/);
  if (dum && req.method === 'GET') {
    fs.readFile(path.join(__dirname, 'desktop', 'update', dum[1]), (err, buf) => {
      if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); return; }
      res.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(buf);
    });
    return;
  }
  // Desktop app download: always the newest installer on the GitHub release.
  if (url.pathname === '/download/windows') {
    res.writeHead(302, { location: 'https://github.com/Aj22612/scribble-relay/releases/latest/download/Squad-Arcade-Setup.exe', 'cache-control': 'no-store' });
    res.end(); return;
  }
  if (url.pathname === '/api/app-login/start' && req.method === 'POST') {
    readBody(req, 2000).then(m => {
      if (!accounts.enabled) return json(res, 200, { error: 'Accounts are off.' });
      if (!m || typeof m.key !== 'string' || !/^[0-9a-f]{64}$/.test(m.key)) return json(res, 400, { error: 'Bad request.' });
      appLoginSweep();
      if (APP_LOGINS.size > 500) return json(res, 429, { error: 'Too many sign-ins right now. Try again in a minute.' });
      const id = crypto.randomBytes(16).toString('hex');
      const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[crypto.randomInt(24)]).join('');
      APP_LOGINS.set(id, { keyHash: sha(m.key), code, exp: Date.now() + 10 * 60 * 1000 });
      json(res, 200, { id, code, url: 'https://' + (process.env.PRIMARY_HOST || req.headers.host) + '/auth/app?n=' + id });
    }).catch(() => json(res, 400, { error: 'Bad request.' }));
    return;
  }
  if (url.pathname === '/api/app-login/poll' && req.method === 'POST') {
    readBody(req, 2000).then(m => {
      const e = appLogin(m && m.id);
      if (!e || typeof m.key !== 'string' || sha(m.key) !== e.keyHash) return json(res, 200, { error: 'expired' });
      if (!e.ready) return json(res, 200, { pending: true });
      APP_LOGINS.delete(m.id);
      json(res, 200, { token: e.token, user: e.user });
    }).catch(() => json(res, 400, { error: 'Bad request.' }));
    return;
  }
  if (url.pathname === '/auth/app' && req.method === 'GET') {
    const id = url.searchParams.get('n'), e = appLogin(id);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(!e ? APP_PAGE('Sign-in expired', 'This sign-in link has expired.<br>Click <b>Continue with Google</b> in the Squad Arcade app again.')
      : APP_PAGE('Sign in the app', 'Signing in to the <b>Squad Arcade app</b>.<br>Your app should be showing this code:<span class="code">' + esc(e.code) + '</span><a class="btn" href="/auth/google?app=' + id + '">Continue with Google</a>'));
    return;
  }
  if (url.pathname === '/auth/app/confirm' && req.method === 'POST') {
    let raw = '';
    req.on('data', c => { raw += c; if (raw.length > 2000) req.destroy(); });
    req.on('end', () => {
      const f = new URLSearchParams(raw), e = appLogin(f.get('n'));
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      if (!e || !e.confirm || f.get('c') !== e.confirm) return res.end(APP_PAGE('Sign-in expired', 'This sign-in has expired.<br>Click <b>Continue with Google</b> in the Squad Arcade app again.'));
      if (f.get('ok') !== '1') { APP_LOGINS.delete(f.get('n')); return res.end(APP_PAGE('Cancelled', 'Cancelled. The app was <b>not</b> signed in. You can close this tab.')); }
      e.ready = true; e.confirm = null;
      res.end(APP_PAGE('Signed in', '<b>Done!</b> Go back to the Squad Arcade app. You’re signed in there.<br>You can close this tab.'));
    });
    return;
  }
  if (url.pathname === '/auth/google' && req.method === 'GET') {
    if (!accounts.googleDirect()) {
      const host = process.env.PRIMARY_HOST || String(req.headers.host || '');
      res.writeHead(302, { location: accounts.enabled ? accounts.SB_URL + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent('https://' + host + '/auth/callback') : '/', 'cache-control': 'no-store' });
      res.end(); return;
    }
    const state = crypto.randomBytes(16).toString('hex'), back = safeBack(url.searchParams.get('next'));
    const appId = appLogin(url.searchParams.get('app')) ? url.searchParams.get('app') : '';
    console.log('[google] start', String(req.headers['user-agent'] || '').slice(0, 80));
    const secure = !/^http:/.test(googleRedirectUri(req)) ? '; Secure' : '';
    res.writeHead(302, { location: accounts.googleAuthUrl(googleRedirectUri(req), state), 'cache-control': 'no-store',
      'set-cookie': ['sa_gs=' + state + '; Path=/auth/google; Max-Age=600; HttpOnly; SameSite=Lax' + secure, 'sa_gb=' + encodeURIComponent(back) + '; Path=/auth/google; Max-Age=600; HttpOnly; SameSite=Lax' + secure, 'sa_ga=' + appId + '; Path=/auth/google; Max-Age=' + (appId ? 600 : 0) + '; HttpOnly; SameSite=Lax' + secure] });
    res.end(); return;
  }
  if (url.pathname === '/auth/google/callback' && req.method === 'GET') {
    const back = safeBack(cookieOf(req, 'sa_gb')), html = b => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store',
      'set-cookie': ['sa_gs=; Path=/auth/google; Max-Age=0', 'sa_gb=; Path=/auth/google; Max-Age=0', 'sa_ga=; Path=/auth/google; Max-Age=0'] }); res.end(b); };
    const appId = cookieOf(req, 'sa_ga'), appEntry = appLogin(appId);
    const state = cookieOf(req, 'sa_gs');
    console.log('[google] callback', JSON.stringify({ hasState: !!state, stateOk: !!state && state === url.searchParams.get('state'), error: url.searchParams.get('error') || null, hasCode: !!url.searchParams.get('code'), ua: String(req.headers['user-agent'] || '').slice(0, 80) }));
    if (url.searchParams.get('error')) return html(G_FAIL('Google sign-in was cancelled.', back));
    if (!state || state !== url.searchParams.get('state')) return html(G_FAIL('Google sign-in expired. Please try again.', back));
    accounts.googleCode({ code: url.searchParams.get('code'), redirectUri: googleRedirectUri(req) })
      .then(r => {
        if (r.error) console.log('[google] refused:', r.error); else console.log('[google] signed in', r.user && r.user.username, appEntry ? '(desktop app)' : '');
        if (r.error) return html(G_FAIL(r.error, back));
        if (!appEntry) return html(G_DONE(r.token, r.user, back));
        appEntry.token = r.token; appEntry.user = r.user; appEntry.confirm = crypto.randomBytes(16).toString('hex');
        const who = r.user && r.user.username ? '@' + r.user.username : (r.user && r.user.name) || 'your account';
        html(APP_PAGE('Sign in the app', 'Sign in to the <b>Squad Arcade app</b> as <b>' + esc(who) + '</b>?<br>Only continue if your app shows this code:<span class="code">' + esc(appEntry.code) + '</span>'
          + '<form method="post" action="/auth/app/confirm" style="margin:0"><input type="hidden" name="n" value="' + appId + '"><input type="hidden" name="c" value="' + appEntry.confirm + '">'
          + '<button name="ok" value="1">Yes, sign in the app</button><button class="ghost" name="ok" value="0">Cancel</button></form>'));
      })
      .catch(e => { console.error('[google]', e.message); html(G_FAIL('Google sign-in failed. Try again.', back)); });
    return;
  }
  if (url.pathname === '/auth/callback') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(CALLBACK_PAGE); return; }
  if (url.pathname === '/api/config') { admin.announcement().then(a => json(res, 200, { announcement: a, accounts: accounts.enabled, google: accounts.enabled && process.env.GOOGLE_LOGIN !== 'off', googleDirect: accounts.googleDirect(), supabaseUrl: accounts.enabled ? accounts.SB_URL : null, pictures: accounts.picturesOn(), emojis: accounts.EMOJIS }), () => json(res, 200, { accounts: accounts.enabled })); return; }
  const avm = url.pathname.match(/^\/api\/avatar\/([0-9a-f-]{36})$/);
  if (avm) {
    accounts.avatarImage(avm[1]).then(a => {
      if (!a) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); return; }
      res.writeHead(200, { 'content-type': a.type, 'cache-control': 'public, max-age=31536000, immutable' }); res.end(a.body);
    }).catch(() => { res.writeHead(500); res.end(); });
    return;
  }
  if (url.pathname === '/api/suggest' && req.method === 'POST') {
    (async () => {
      const body = await readBody(req, 8000);
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0];
      json(res, 200, await suggest.send(body, accounts.userFromReq(req), ip));
    })().catch(() => json(res, 200, { error: 'Couldn’t send that. Try again.' }));
    return;
  }
  const am = url.pathname.match(/^\/api\/(auth|farout|admin)\/([a-zA-Z]+)$/);
  if (am) {
    (async () => {
      let user = accounts.userFromReq(req);
      // Banned or deleted accounts act like guests (checked where something gets saved).
      const saving = am[1] === 'admin' || (am[1] === 'farout' && am[2] === 'start') || (am[1] === 'auth' && !['signup', 'login', 'google', 'me', 'profile', 'invites', 'friendRooms'].includes(am[2]));
      if (user && saving && !(await accounts.active(user))) user = null;
      const body = req.method === 'POST' ? await readBody(req, am[2] === 'avatar' ? 150000 : 20000) : {};
      if (am[1] === 'farout' && FAR_OUT_MAINTENANCE && am[2] === 'start' && !(await admin.isAdmin(user)))
        return json(res, 200, { error: 'Far Out is under maintenance. It will be back soon!' });
      if (am[1] === 'farout') { if (body.run) await persist.ensure('farout', String(body.run)); return json(res, 200, await farout.handle(am[2], body, user)); }
      if (am[1] === 'admin') return json(res, 200, await admin.handle(am[2], body, user, { scribble: games, jokejam: jokejam._rooms, scamhammer: scamhammer._rooms }));
      if (!accounts.enabled) return json(res, 200, { error: 'Accounts aren\'t set up on this site yet.' });
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0];
      switch (am[2]) {
        case 'signup': return json(res, 200, await accounts.signup(body));
        case 'login': return json(res, 200, await accounts.login(body, ip));
        case 'google': return json(res, 200, await accounts.google(body));
        case 'me': return json(res, 200, user ? await accounts.me(user) : { error: 'Not logged in.' });
        case 'rename': return json(res, 200, user ? await accounts.rename(user, body) : { error: 'Not logged in.' });
        case 'username': return json(res, 200, user ? await accounts.setUsername(user, body) : { error: 'Not logged in.' });
        case 'emoji': return json(res, 200, user ? await accounts.setEmoji(user, body) : { error: 'Not logged in.' });
        case 'wardrobe':
          if (req.method !== 'POST') return json(res, 405, { error: 'Use POST for the wardrobe.' });
          return json(res, 200, user ? await accounts.wardrobe(user, body) : { error: 'Not logged in.' });
        case 'avatar': return json(res, 200, user ? await accounts.uploadAvatar(user, body) : { error: 'Not logged in.' });
        case 'deleteme': return json(res, 200, user ? await accounts.deleteSelf(user, body) : { error: 'Not logged in.' });
        case 'noavatar': return json(res, 200, user ? await accounts.removeAvatar(user) : { error: 'Not logged in.' });
        case 'friends': return json(res, 200, user ? await accounts.friendsAction(user, body) : { error: 'Log in to add friends.' });
        case 'invites': case 'inviteList': case 'invite': case 'friendRooms': return json(res, 200, await invites.handle(am[2], body, user));
        case 'profile': return json(res, 200, await accounts.profile(user, req.method === 'GET' ? { username: url.searchParams.get('u') } : body));
      }
      json(res, 404, { error: 'Unknown request.' });
    })().catch(e => { console.error(e); json(res, 500, { error: 'Something went wrong on the server. Try again.' }); });
    return;
  }
  let route = url.pathname.replace(/\/+$/, '') || '/';
  if (/^\/u\/[A-Za-z0-9_]{3,20}$/.test(route)) route = '/profile';
  const page = PAGE_CACHE[route];
  if (!page) { res.writeHead(302, { location: '/' }); res.end(); return; }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
  res.end(page);
}).listen(PORT, () => console.log('Squad Arcade running on port ' + PORT));

// Stay awake: Render's free plan puts the site to sleep after 15 minutes without visitors, and waking it back up
// sometimes fails with a 502. Pinging our own public address every 10 minutes keeps it running.
// (One free service running all month fits inside Render's free 750 hours.)
const SELF_URL = process.env.PRIMARY_HOST ? 'https://' + process.env.PRIMARY_HOST : process.env.RENDER_EXTERNAL_URL;
if (SELF_URL && typeof fetch === 'function') {
  const ping = () => fetch(SELF_URL + '/healthz', { signal: AbortSignal.timeout(20000) }).catch(() => {});
  setInterval(ping, 10 * 60 * 1000).unref();
  setTimeout(ping, 60 * 1000).unref();
}

// Forget games nobody has touched for 6 hours.
setInterval(() => { const cut = Date.now() - 6 * 3600e3; for (const [c, g] of games) if (g.touched < cut) games.delete(c); }, 600e3);
