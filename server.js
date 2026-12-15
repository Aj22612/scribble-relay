// Scribble Relay game server: plain Node.js, no packages needed.
// Uses ordinary HTTP requests (no WebSockets) so it works on strict networks.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
// The game page can be at public/index.html or right next to this file as index.html.
const PAGE_PATH = [path.join(__dirname, 'public', 'index.html'), path.join(__dirname, 'index.html')].find(p => fs.existsSync(p));
if (!PAGE_PATH) { console.error('Could not find index.html. Upload it next to server.js.'); process.exit(1); }
const PAGE = fs.readFileSync(PAGE_PATH);
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const TIMES = ['off', 'short', 'normal', 'long'];
const IDEAS = ['a cat running for mayor', 'a shark at the dentist', 'a robot learning to swim', 'a cow on a trampoline', 'a pizza with a jetpack', 'a ghost who is bad at hiding'];
const MAX_PLAYERS = 12;
const games = new Map();

const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function newCode() { let c; do { c = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); } while (games.has(c)); return c; }
function makeGame(host, time, anon) {
  const g = { code: newCode(), host, phase: 'lobby', time: TIMES.includes(time) ? time : 'normal', drawT: 90, guessT: 45, noTimer: false, anon: !!anon, unmask: false,
    order: [], names: {}, players: {}, entries: {}, log: [], reveal: { c: 0, step: 1 }, next: null, v: 1, touched: Date.now() };
  games.set(g.code, g); return g;
}
const bump = g => { g.v++; g.touched = Date.now(); };
const curTurn = g => { const n = g.order.length; let T = 0; while (T < n && g.order.every((_, c) => g.entries[c + '_' + T])) T++; return T; };
function addEntry(g, key, e) { g.entries[key] = e; g.log.push({ key, e }); bump(g); }
const pub = g => ({ code: g.code, host: g.host, phase: g.phase, time: g.time, anon: g.anon, unmask: g.unmask, order: g.order,
  names: g.names, players: g.players, drawT: g.drawT, guessT: g.guessT, noTimer: g.noTimer, reveal: g.reveal, next: g.next, force: g.force || null, kicked: g.kicked || [], v: g.v, gen: g.gen || 0 });

function act(m) {
  const id = clean(m.id, 40);
  if (!id) return { error: 'Missing player id.' };
  const name = clean(m.name, 18);
  if (m.t === 'create') {
    if (!name) return { error: 'Type your name first.' };
    const g = makeGame(id, m.time, m.anon);
    g.players[id] = { name, t: Date.now() };
    return { code: g.code };
  }
  const g = games.get(clean(m.code, 4).toUpperCase());
  if (!g) return { error: 'No lobby with that code.' };
  if (m.t === 'join') {
    if ((g.kicked || []).includes(id)) return { error: 'The host removed you from that game.' };
    if (g.phase !== 'lobby' && !g.order.includes(id)) return { error: 'That game already started. Ask the host for a new lobby.' };
    if (!g.players[id] && Object.keys(g.players).length >= MAX_PLAYERS) return { error: 'That lobby is full.' };
    if (!name && !g.players[id]) return { error: 'Type your name first.' };
    if (!g.players[id]) g.players[id] = { name, t: Date.now() };
    else if (g.phase === 'lobby' && name) g.players[id].name = name;
    bump(g); return { code: g.code };
  }
  if (!g.players[id]) return { error: 'You are not in this lobby.' };
  const host = g.host === id, n = g.order.length;
  switch (m.t) {
    case 'leave':
      if (g.phase === 'lobby') { delete g.players[id]; if (host) g.host = Object.keys(g.players)[0] || g.host; bump(g); }
      return {};
    case 'submit': {
      if (g.phase !== 'play') return { error: 'Not your turn.' };
      const T = curTurn(g), pos = g.order.indexOf(id);
      if (pos < 0 || T >= n) return { error: 'Not your turn.' };
      const key = ((pos + T) % n) + '_' + T;
      if (g.entries[key]) return {};
      const type = m.e && m.e.type === 'img' ? 'img' : 'text';
      let v = type === 'img' ? String(m.e.v || '') : clean(m.e && m.e.v, 90);
      if (type === 'img' && (v.length > 1_500_000 || !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v))) return { error: 'Drawing was too big.' };
      addEntry(g, key, { by: id, name: g.names[id], type, v });
      fillKicked(g);
      if (curTurn(g) >= n) { g.phase = 'reveal'; bump(g); }
      return {};
    }
  }
  if (!host) return { error: 'Only the host can do that.' };
  switch (m.t) {
    case 'set': {
      // Timer settings can change any time, even mid-match.
      const secs = v => Math.max(10, Math.min(300, Math.round(+v / 5) * 5 || 10));
      if ('drawT' in m) g.drawT = secs(m.drawT);
      if ('guessT' in m) g.guessT = secs(m.guessT);
      if ('noTimer' in m) g.noTimer = !!m.noTimer;
      if (g.phase === 'lobby' && 'anon' in m) g.anon = !!m.anon;
      bump(g); return {};
    }
    case 'kick': {
      const pid = clean(m.pid, 40);
      if (!pid || pid === id) return {};
      if (g.phase === 'lobby') { delete g.players[pid]; bump(g); return {}; }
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
      // Give everyone a few seconds to auto-send what they have, then skip anyone still missing.
      setTimeout(() => { if (g.phase === 'play' && curTurn(g) === T) skipMissing(g); }, 7000);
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
      for (const p of g.order) if (g.players[p]) ng.players[p] = { ...g.players[p] };
      g.next = ng.code; bump(g); return { code: ng.code };
    }
  }
  return { error: 'Unknown action.' };
}

function skipMissing(g) {
  if (g.phase !== 'play') return;
  const n = g.order.length, T = curTurn(g); if (T >= n) return;
  g.order.forEach((p, pos) => {
    const c = (pos + T) % n, key = c + '_' + T; if (g.entries[key]) return;
    const prev = g.entries[c + '_' + (T - 1)];
    const v = T === 0 ? IDEAS[Math.floor(Math.random() * IDEAS.length)] : prev && prev.type === 'text' ? prev.v : '(skipped)';
    addEntry(g, key, { by: p, name: g.names[p], type: 'text', v, skip: true });
  });
  fillKicked(g);
  if (curTurn(g) >= n) { g.phase = 'reveal'; bump(g); }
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
  if (curTurn(g) >= n) { g.phase = 'reveal'; bump(g); }
}

function poll(q) {
  const g = games.get(clean(q.get('code'), 4).toUpperCase());
  if (!g) return { gone: true };
  const id = clean(q.get('id'), 40);
  if (g.players[id]) g.players[id].seen = Date.now();
  const since = Math.max(0, parseInt(q.get('e'), 10) || 0);
  const out = { e: g.log.length, entries: g.log.slice(since) };
  if ((parseInt(q.get('v'), 10) || 0) !== g.v) out.game = pub(g);
  return out;
}

const json = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/poll' && req.method === 'GET') return json(res, 200, poll(url.searchParams));
  if (url.pathname === '/api/act' && req.method === 'POST') {
    let body = '', size = 0;
    req.on('data', c => { size += c.length; if (size > 2_000_000) { req.destroy(); return; } body += c; });
    req.on('end', () => { let m; try { m = JSON.parse(body); } catch (e) { return json(res, 400, { error: 'Bad request.' }); } json(res, 200, act(m)); });
    return;
  }
  if (url.pathname === '/healthz') { res.end('ok'); return; }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
  res.end(PAGE);
}).listen(PORT, () => console.log('Scribble Relay running on port ' + PORT));

// Forget games nobody has touched for 6 hours.
setInterval(() => { const cut = Date.now() - 6 * 3600e3; for (const [c, g] of games) if (g.touched < cut) games.delete(c); }, 600e3);
