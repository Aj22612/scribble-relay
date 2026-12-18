// Keeps game rooms alive through server restarts (deploys, Render's free-tier sleep).
// Every few seconds, rooms that changed are saved to Supabase. When a request comes in for a room this server
// doesn't have in memory, it's loaded back from Supabase first. Drawings are stored once, separately ("blobs").
// Without Supabase settings this does nothing.
const crypto = require('crypto');
const accounts = require('./accounts');
const { db, q } = accounts;
const on = accounts.enabled && process.env.ROOM_SAVE !== 'off';

const maps = {};            // game -> Map(code -> room)
const saved = new Map();    // 'game|code' -> last saved fingerprint
const blobsKnown = new Map(); // 'game|code' -> Set(hash)
const misses = new Map();   // 'game|code' -> time we last found nothing (avoid hammering the database)
const loading = new Map();  // 'game|code' -> Promise
const MAX_AGE = 6 * 3600e3;
// Drawings don't change once made, so remember each one's hash instead of re-hashing every drawing on every save.
// (Re-hashing a 12-player Scribble game's drawings every 2.5 s was eating most of the free server's tiny CPU.)
const hashes = new Map();
const hashOf = v => { let h = hashes.get(v); if (!h) { if (hashes.size > 4000) hashes.clear(); h = crypto.createHash('sha1').update(v).digest('hex'); hashes.set(v, h); } return h; };
let stopping = false;

// ---- encode/decode that keeps shared objects shared, plus Map/Set, and pulls out big images ----
function encode(root) {
  const count = new Map();
  (function walk(v) {
    if (!v || typeof v !== 'object') return;
    const n = (count.get(v) || 0) + 1; count.set(v, n); if (n > 1) return;
    if (v instanceof Map) for (const [k, x] of v) { walk(k); walk(x); }
    else if (v instanceof Set) for (const x of v) walk(x);
    else if (Array.isArray(v)) v.forEach(walk);
    else for (const k of Object.keys(v)) walk(v[k]);
  })(root);
  const ids = new Map(), blobs = {};
  let next = 0;
  function enc(v) {
    if (typeof v === 'string' && v.length > 2000 && v.startsWith('data:')) {
      const h = hashOf(v); blobs[h] = v; return { $blob: h };
    }
    if (!v || typeof v !== 'object') return v;
    if (ids.has(v)) return { $ref: ids.get(v) };
    const shared = count.get(v) > 1, id = shared ? ++next : 0;
    if (shared) ids.set(v, id);
    let out;
    if (v instanceof Map) out = { $map: [...v].map(([k, x]) => [enc(k), enc(x)]) };
    else if (v instanceof Set) out = { $set: [...v].map(enc) };
    else if (Array.isArray(v)) out = shared ? { $arr: v.map(enc) } : v.map(enc);
    else { out = {}; for (const k of Object.keys(v)) out[k] = enc(v[k]); }
    if (shared) out.$id = id;
    return out;
  }
  return { data: enc(root), blobs };
}
function decode(data, blobs) {
  const ids = new Map();
  function dec(v) {
    if (!v || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(dec);
    if ('$ref' in v) return ids.get(v.$ref);
    if ('$blob' in v) return blobs[v.$blob] || '';
    let out;
    if ('$map' in v) { out = new Map(); if (v.$id) ids.set(v.$id, out); for (const [k, x] of v.$map) out.set(dec(k), dec(x)); return out; }
    if ('$set' in v) { out = new Set(); if (v.$id) ids.set(v.$id, out); for (const x of v.$set) out.add(dec(x)); return out; }
    if ('$arr' in v) { out = []; if (v.$id) ids.set(v.$id, out); for (const x of v.$arr) out.push(dec(x)); return out; }
    out = {}; if (v.$id) ids.set(v.$id, out);
    for (const k of Object.keys(v)) if (k !== '$id') out[k] = dec(v[k]);
    return out;
  }
  return dec(data);
}

// ---- saving ----
async function saveRoom(game, code, g, fp) {
  const key = game + '|' + code, { data, blobs } = encode(g);
  const known = blobsKnown.get(key) || new Set();
  const fresh = Object.keys(blobs).filter(h => !known.has(h));
  for (const h of fresh) { // one at a time keeps each request small
    await db('room_blobs?on_conflict=game,code,hash', { method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal', body: { game, code, hash: h, data: blobs[h] } });
    known.add(h);
  }
  blobsKnown.set(key, known);
  await db('room_state?on_conflict=game,code', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: { game, code, data, updated_at: new Date().toISOString() } });
  saved.set(key, fp);
}
async function forget(game, code) {
  const key = game + '|' + code;
  saved.delete(key); blobsKnown.delete(key);
  await db('room_state?game=eq.' + q(game) + '&code=eq.' + q(code), { method: 'DELETE', prefer: 'return=minimal' });
  await db('room_blobs?game=eq.' + q(game) + '&code=eq.' + q(code), { method: 'DELETE', prefer: 'return=minimal' });
}
const fingerprint = g => g.v != null ? 'v' + g.v + ':' + (g.phase || '') + ':' + (g.match && g.match.stage || '') : JSON.stringify(encode(g).data);
let busy = false;
async function sweep() {
  if (!on || busy || stopping) return;
  busy = true;
  try {
    for (const [game, map] of Object.entries(maps)) {
      for (const [code, g] of map) {
        const key = game + '|' + code, fp = fingerprint(g);
        if (saved.get(key) === fp) continue;
        try { await saveRoom(game, code, g, fp); } catch (e) { console.error('[rooms] save', game, code, e.message); }
      }
      for (const key of [...saved.keys()]) { // rooms that were closed or expired here
        const [gm, code] = key.split('|');
        if (gm === game && !map.has(code)) await forget(game, code).catch(e => console.error('[rooms] forget', e.message));
      }
    }
  } finally { busy = false; }
}
setInterval(sweep, 2500).unref();
// Old rooms nobody came back to.
async function cleanup() {
  if (!on) return;
  const cut = new Date(Date.now() - MAX_AGE).toISOString();
  try {
    const old = await db('room_state?select=game,code&updated_at=lt.' + cut);
    for (const r of old) await forget(r.game, r.code);
  } catch (e) { console.error('[rooms] cleanup', e.message); }
}
setTimeout(cleanup, 20e3).unref(); setInterval(cleanup, 3600e3).unref();

// ---- loading ----
// Make sure this room is in memory if it was saved by an earlier server. Safe to call on every request.
async function ensure(game, code) {
  const map = maps[game];
  code = String(code || '');
  if (!on || !map || !code || map.has(code)) return;
  const key = game + '|' + code;
  // This server had the room and then closed or expired it: don't bring it back from the backup.
  if (saved.has(key)) { forget(game, code).catch(() => {}); misses.set(key, Date.now()); return; }
  if (Date.now() - (misses.get(key) || 0) < 4000) return;
  if (loading.has(key)) return loading.get(key);
  const p = (async () => {
    try {
      const [row] = await db('room_state?select=data,updated_at&game=eq.' + q(game) + '&code=eq.' + q(code));
      if (!row || Date.now() - Date.parse(row.updated_at) > MAX_AGE) { misses.set(key, Date.now()); return; }
      const rows = await db('room_blobs?select=hash,data&game=eq.' + q(game) + '&code=eq.' + q(code));
      const blobs = {}; for (const b of rows) blobs[b.hash] = b.data;
      if (map.has(code)) return;
      const g = decode(row.data, blobs);
      if (g && typeof g === 'object' && 'touched' in g) g.touched = Date.now(); // it's being used again; don't let idle cleanup drop it right away
      map.set(code, g);
      saved.set(key, fingerprint(g)); blobsKnown.set(key, new Set(Object.keys(blobs)));
      console.log('[rooms] restored', game, code);
    } catch (e) { console.error('[rooms] restore', game, code, e.message); misses.set(key, Date.now()); }
    finally { loading.delete(key); }
  })();
  loading.set(key, p);
  return p;
}

// On shutdown (deploys, sleeping), save everything that changed one last time.
async function flush() { if (!on) return; busy = false; await sweep(); stopping = true; }

module.exports = { register: (game, map) => { maps[game] = map; }, ensure, flush, encode, decode, enabled: on };
