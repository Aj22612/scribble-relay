// Squad Arcade accounts: Google login (through Supabase) + username/password.
// Data lives in Supabase. Without the SUPABASE_URL and SUPABASE_SERVICE_KEY settings, accounts are switched off.
const crypto = require('crypto');
const words = require('./wordfilter');

const SB_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SB_KEY = process.env.SUPABASE_SERVICE_KEY || '';
const enabled = !!(SB_URL && SB_KEY);
const SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update('squad-arcade:' + SB_KEY).digest('hex');
const SESSION_DAYS = 60;

// ---- Supabase database (REST) ----
function sbHeaders(extra) {
  const h = { apikey: SB_KEY, 'content-type': 'application/json', ...extra };
  if (!SB_KEY.startsWith('sb_')) h.Authorization = 'Bearer ' + SB_KEY; // older "service_role" keys also need this
  return h;
}
async function db(pathAndQuery, { method = 'GET', body, prefer } = {}) {
  if (!enabled) throw new Error('Accounts are not set up.');
  const r = await fetch(SB_URL + '/rest/v1/' + pathAndQuery, {
    method, body: body === undefined ? undefined : JSON.stringify(body),
    headers: sbHeaders({ Prefer: prefer || 'return=representation' }),
  });
  const text = await r.text();
  if (!r.ok) { const e = new Error('Database error ' + r.status + ': ' + text.slice(0, 200)); e.status = r.status; e.body = text; throw e; }
  return text ? JSON.parse(text) : null;
}
const q = v => encodeURIComponent(String(v));

// ---- sessions (signed tokens, no database lookup needed) ----
const b64 = s => Buffer.from(s).toString('base64url');
const sign = s => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
function makeToken(user) {
  const body = b64(JSON.stringify({ id: user.id, name: user.display_name, exp: Date.now() + SESSION_DAYS * 864e5 }));
  return body + '.' + sign(body);
}
function readToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const good = sign(body);
  if (good.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return null;
  try { const d = JSON.parse(Buffer.from(body, 'base64url').toString()); return d.exp > Date.now() ? d : null; } catch (e) { return null; }
}
function userFromReq(req) {
  const h = req.headers.authorization || '';
  return readToken(h.startsWith('Bearer ') ? h.slice(7) : null);
}

// ---- passwords ----
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return 'scrypt$' + salt + '$' + crypto.scryptSync(pw, salt, 32).toString('hex');
}
function checkPassword(pw, stored) {
  const [kind, salt, hash] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 32);
  const want = Buffer.from(hash, 'hex');
  return want.length === test.length && crypto.timingSafeEqual(test, want);
}

const cleanName = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 20);
// avatar_v > 0 means there is a picture; it goes up on every upload (so browsers fetch the new one) and turns negative on removal.
const avatarUrl = u => u.avatar_v > 0 ? '/api/avatar/' + u.id + '?v=' + u.avatar_v : null;
const publicUser = u => ({ id: u.id, name: u.display_name, username: u.username || null, google: !!(u.google_id || u.google_sub),
  emoji: u.avatar_emoji || null, avatar: avatarUrl(u), needsUsername: !u.username, admin: !!u.is_admin });
// Columns to read for profiles, without pulling the picture itself.
const PCOLS = 'id,username,display_name,google_id,google_sub,avatar_emoji,avatar_v,created_at,is_admin,banned';
const err = msg => ({ error: msg });

// Simple brute-force guard for logins.
const attempts = new Map();
function tooMany(key) {
  const now = Date.now(), a = attempts.get(key) || { n: 0, t: now };
  if (now - a.t > 15 * 60e3) { a.n = 0; a.t = now; }
  a.n++; attempts.set(key, a);
  return a.n > 10;
}

async function signup({ username, password, name }) {
  const u = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(u)) return err('Usernames are 3–20 letters, numbers or _.');
  if (String(password || '').length < 6) return err('Passwords need at least 6 characters.');
  if (words.isBad(u) || words.isBad(name)) return err(words.MSG);
  if (String(password).length > 200) return err('That password is too long.');
  const taken = await db('profiles?select=id&username=ilike.' + q(u));
  if (taken.length) return err('That username is taken.');
  try {
    const [row] = await db('profiles', { method: 'POST', body: { username: u, display_name: cleanName(name) || u, pass_hash: hashPassword(password) } });
    return { token: makeToken(row), user: publicUser(row) };
  } catch (e) {
    if (e.status === 409) return err('That username is taken.');
    throw e;
  }
}

async function login({ username, password }, ip) {
  const u = String(username || '').trim().toLowerCase();
  if (tooMany(ip + '|' + u)) return err('Too many tries. Wait a few minutes and try again.');
  const [row] = await db('profiles?select=*&username=eq.' + q(u));
  if (!row || !row.pass_hash || !checkPassword(String(password || ''), row.pass_hash)) return err('Wrong username or password.');
  if (row.banned) return err('This account has been banned.');
  return { token: makeToken(row), user: publicUser(row) };
}

// Google sign-in: the page gets a Supabase access token after Google; we check it with Supabase.
async function google({ access_token }) {
  if (!access_token) return err('Google sign-in failed. Try again.');
  const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + access_token } });
  if (!r.ok) return err('Google sign-in failed. Try again.');
  const g = await r.json();
  if (!g || !g.id) return err('Google sign-in failed. Try again.');
  const meta = g.user_metadata || {};
  const gi = (g.identities || []).find(i => i.provider === 'google');
  const sub = gi && (gi.id || (gi.identity_data && gi.identity_data.sub)) || null;
  let [row] = await db('profiles?select=*&google_id=eq.' + q(g.id));
  if (!row) {
    let first = cleanName((meta.full_name || meta.name || g.email || 'Player').split(/[ @]/)[0]);
    if (words.isBad(first)) first = 'Player';
    // New Google accounts get a username picker on their first page load (needsUsername).
    try { [row] = await db('profiles', { method: 'POST', body: { google_id: g.id, google_sub: sub, display_name: first || 'Player' } }); }
    catch (e) { if (e.status === 409) [row] = await db('profiles?select=*&google_id=eq.' + q(g.id)); else throw e; }
  }
  if (row.banned) return err('This account has been banned.');
  return { token: makeToken(row), user: publicUser(row) };
}

// Google sign-in straight from our own site (so Google's screen says "continue to squadarcade.net").
// The server does the OAuth code exchange; accounts are matched by the Google account ID (sub).
const G_ID = process.env.GOOGLE_CLIENT_ID, G_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const googleDirect = () => !!(enabled && G_ID && G_SECRET);
function googleAuthUrl(redirectUri, state) {
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: G_ID, redirect_uri: redirectUri, response_type: 'code',
    scope: 'openid email profile', state, prompt: 'select_account' });
}
async function googleCode({ code, redirectUri }) {
  if (!googleDirect()) return err('Google sign-in isn’t set up.');
  if (!code) return err('Google sign-in didn’t finish. Try again.');
  const tr = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: G_ID, client_secret: G_SECRET, redirect_uri: redirectUri, grant_type: 'authorization_code' }) });
  const t = await tr.json().catch(() => ({}));
  if (!tr.ok || !t.access_token) { console.error('[google] token exchange failed', tr.status, t.error); return err('Google sign-in failed. Try again.'); }
  const ur = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + t.access_token } });
  const gu = await ur.json().catch(() => ({}));
  if (!ur.ok || !gu.sub) return err('Google sign-in failed. Try again.');
  let [row] = await db('profiles?select=*&google_sub=eq.' + q(gu.sub));
  if (!row) {
    let first = cleanName(String(gu.given_name || gu.name || gu.email || 'Player').split(/[ @]/)[0]);
    if (words.isBad(first)) first = 'Player';
    try { [row] = await db('profiles', { method: 'POST', body: { google_sub: gu.sub, display_name: first || 'Player' } }); }
    catch (e) { if (e.status === 409) [row] = await db('profiles?select=*&google_sub=eq.' + q(gu.sub)); else throw e; }
  }
  if (row.banned) return err('This account has been banned.');
  return { token: makeToken(row), user: publicUser(row) };
}

async function me(user) {
  const [row] = await db('profiles?select=' + PCOLS + '&id=eq.' + q(user.id));
  if (!row) return err('Account not found.');
  if (row.banned) return err('This account has been banned.');
  return { user: publicUser(row) };
}

async function rename(user, { name }) {
  const n = cleanName(name);
  if (!n) return err('Type a name.');
  if (words.isBad(n)) return err(words.MSG);
  const [row] = await db('profiles?id=eq.' + q(user.id) + '&select=' + PCOLS, { method: 'PATCH', body: { display_name: n } });
  return { token: makeToken(row), user: publicUser(row) };
}



// ======================================================================= profiles, pictures, stats, friends, achievements
const GAMES = { farout: 'Far Out', scribble: 'Scribble Relay', jokejam: 'Joke Jam', scamhammer: 'Scam & Hammer' };
const EMOJIS = ['🐶','🐱','🦊','🐼','🐸','🐵','🦁','🐯','🐨','🐷','🐙','🦄','🐧','🦖','🐝','🦉','🐻','🐰','🦈','🐢','👾','🤖','👻','🎃','🍕','🌮','🚀','⭐','🔥','🎸','⚽','🎨'];

async function setUsername(user, { username }) {
  const u = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(u)) return err('Usernames are 3–20 letters, numbers or _.');
  if (words.isBad(u)) return err('That username isn’t allowed. Pick a different one.');
  const [row] = await db('profiles?select=' + PCOLS + '&id=eq.' + q(user.id));
  if (!row) return err('Account not found.');
  if (row.username) return err('You already have a username.');
  const taken = await db('profiles?select=id&username=ilike.' + q(u));
  if (taken.length) return err('That username is taken. Try another.');
  try {
    const [r2] = await db('profiles?id=eq.' + q(user.id) + '&select=' + PCOLS, { method: 'PATCH', body: { username: u } });
    return { token: makeToken(r2), user: publicUser(r2) };
  } catch (e) { if (e.status === 409) return err('That username is taken. Try another.'); throw e; }
}
async function setEmoji(user, { emoji }) {
  const e = emoji === null || emoji === '' ? null : String(emoji);
  if (e !== null && !EMOJIS.includes(e)) return err('Pick one of the listed emoji.');
  const [row] = await db('profiles?id=eq.' + q(user.id) + '&select=' + PCOLS, { method: 'PATCH', body: { avatar_emoji: e } });
  return { user: publicUser(row) };
}

// ---- profile pictures, checked automatically before they're saved ----
const OPENAI_KEY = process.env.OPENAI_API_KEY || '';
const SE_USER = process.env.SIGHTENGINE_USER || '', SE_SECRET = process.env.SIGHTENGINE_SECRET || '';
const picturesOn = () => enabled && !!(OPENAI_KEY || (SE_USER && SE_SECRET));
async function moderate(dataUrl) {
  if (OPENAI_KEY) {
    const r = await fetch(process.env.MODERATION_URL || 'https://api.openai.com/v1/moderations', {
      method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + OPENAI_KEY },
      body: JSON.stringify({ model: 'omni-moderation-latest', input: [{ type: 'image_url', image_url: { url: dataUrl } }] }),
    });
    if (!r.ok) throw new Error('moderation ' + r.status + ' ' + (await r.text()).slice(0, 200));
    const d = await r.json(), res = d.results && d.results[0];
    if (!res) throw new Error('moderation: no result');
    const sc = res.category_scores || {};
    // Stricter than the default: this is a site for teens.
    const strict = (sc.sexual || 0) > 0.15 || (sc['sexual/minors'] || 0) > 0.05 || (sc['violence/graphic'] || 0) > 0.3 || (sc['self-harm'] || 0) > 0.3 || (sc.violence || 0) > 0.6;
    return !(res.flagged || strict);
  }
  const m = dataUrl.match(/^data:(image\/[a-z]+);base64,(.*)$/);
  const fd = new FormData();
  fd.append('media', new Blob([Buffer.from(m[2], 'base64')], { type: m[1] }), 'avatar.' + m[1].split('/')[1]);
  fd.append('models', 'nudity-2.1,gore-2.0,offensive-2.0,weapon,recreational_drug,self-harm');
  fd.append('api_user', SE_USER); fd.append('api_secret', SE_SECRET);
  const r = await fetch('https://api.sightengine.com/1.0/check.json', { method: 'POST', body: fd });
  const d = await r.json();
  if (d.status !== 'success') throw new Error('sightengine: ' + JSON.stringify(d.error || d).slice(0, 200));
  const n = d.nudity || {}, maxOf = o => Math.max(0, ...Object.values(o || {}).filter(v => typeof v === 'number'));
  if ((n.sexual_activity || 0) > 0.2 || (n.sexual_display || 0) > 0.2 || (n.erotica || 0) > 0.2 || (n.very_suggestive || 0) > 0.4) return false;
  if (d.gore && d.gore.prob > 0.3) return false;
  if (d.offensive && maxOf(d.offensive) > 0.5) return false;
  if (d.weapon && d.weapon.classes && maxOf(d.weapon.classes) > 0.6) return false;
  if (d.recreational_drug && d.recreational_drug.prob > 0.6) return false;
  if (d['self-harm'] && d['self-harm'].prob > 0.3) return false;
  return true;
}
const picTries = new Map();
async function uploadAvatar(user, { data }) {
  if (!picturesOn()) return err('Picture uploads aren’t turned on yet.');
  const d = String(data || '');
  if (!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(d) || d.length > 120000) return err('That picture couldn’t be used. Try a different one.');
  const now = Date.now(), t = (picTries.get(user.id) || []).filter(x => now - x < 3600e3);
  if (t.length >= 8) return err('Too many uploads. Try again in a while.');
  t.push(now); picTries.set(user.id, t);
  let ok;
  try { ok = await moderate(d); } catch (e) { console.error('[avatar check]', e.message); return err('The picture checker isn’t working right now. Try again later.'); }
  if (!ok) return err('That picture didn’t pass the safety check. Pick a different one.');
  const [cur] = await db('profiles?select=avatar_v&id=eq.' + q(user.id));
  const v = Math.abs((cur && cur.avatar_v) || 0) + 1;
  const [row] = await db('profiles?id=eq.' + q(user.id) + '&select=' + PCOLS, { method: 'PATCH', body: { avatar_img: d, avatar_v: v } });
  return { user: publicUser(row) };
}
async function removeAvatar(user) {
  const [cur] = await db('profiles?select=avatar_v&id=eq.' + q(user.id));
  const [row] = await db('profiles?id=eq.' + q(user.id) + '&select=' + PCOLS, { method: 'PATCH', body: { avatar_img: null, avatar_v: -Math.abs((cur && cur.avatar_v) || 0) } });
  return { user: publicUser(row) };
}
async function avatarImage(id) {
  if (!enabled || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const [row] = await db('profiles?select=avatar_img&id=eq.' + q(id));
  const m = row && row.avatar_img && row.avatar_img.match(/^data:(image\/[a-z]+);base64,(.*)$/);
  return m ? { type: m[1], body: Buffer.from(m[2], 'base64') } : null;
}

// ---- small public cards for lists (leaderboards, friends) ----
async function cards(ids) {
  ids = [...new Set(ids.filter(Boolean))];
  if (!ids.length) return {};
  const rows = await db('profiles?select=' + PCOLS + '&id=in.(' + ids.map(q).join(',') + ')');
  const out = {}; for (const r of rows) { const u = publicUser(r); out[r.id] = { name: u.name, username: u.username, emoji: u.emoji, avatar: u.avatar }; }
  return out;
}

// ---- achievements ----
const ACH = [
  { key: 'welcome', icon: '🎟️', name: 'Welcome to the Arcade', desc: 'Finish your first game.' },
  { key: 'explorer', icon: '🗺️', name: 'Full Arcade', desc: 'Finish a game of all four games.' },
  { key: 'regular', icon: '🎮', name: 'Regular', desc: 'Finish 25 games.' },
  { key: 'squad_up', icon: '🤝', name: 'Squad Up', desc: 'Add your first friend.' },
  { key: 'fo_first', icon: '🚀', name: 'Liftoff', desc: 'Finish a Far Out flight.' },
  { key: 'fo_300', icon: '☁️', name: 'High Flyer', desc: 'Score 300+ in one Far Out flight.' },
  { key: 'fo_500', icon: '🪐', name: 'Deep Space', desc: 'Score 500+ in one Far Out flight.' },
  { key: 'fo_stellar', icon: '⭐', name: 'Stellar', desc: 'Give a Stellar (100 point) answer in Far Out.' },
  { key: 'fo_hipster', icon: '🕶️', name: 'Hipster', desc: 'Get Rare or better on all 7 Far Out questions.' },
  { key: 'fo_streak', icon: '📅', name: 'Daily Driver', desc: 'Play the Far Out Daily 3 days in a row.' },
  { key: 'sr_first', icon: '✏️', name: 'Telephone', desc: 'Finish a Scribble Relay game.' },
  { key: 'sr_10', icon: '⛓️', name: 'Chain Gang', desc: 'Finish 10 Scribble Relay games.' },
  { key: 'jj_win', icon: '🎤', name: 'Headliner', desc: 'Win a Joke Jam.' },
  { key: 'jj_3', icon: '🏆', name: 'Comedy Legend', desc: 'Win 3 Joke Jams.' },
  { key: 'sh_win', icon: '💰', name: 'Tycoon', desc: 'Leave Scam & Hammer the richest.' },
  { key: 'sh_scam', icon: '🎨', name: 'Master Scammer', desc: 'Sell a painting for $3,000+ more than it’s worth.' },
  { key: 'sh_steal', icon: '🔍', name: 'Eye for Art', desc: 'Buy a painting worth $2,000+ more than you paid.' },
  { key: 'sh_debt', icon: '💸', name: 'In Too Deep', desc: 'Take all 3 loans in one auction.' },
];
async function grant(uid, keys) {
  if (!keys.length) return [];
  const have = new Set((await db('achievements?select=key&user_id=eq.' + q(uid))).map(r => r.key));
  const fresh = [...new Set(keys)].filter(k => !have.has(k));
  if (fresh.length) await db('achievements?on_conflict=user_id,key', { method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal', body: fresh.map(key => ({ user_id: uid, key })) });
  return fresh.map(k => ACH.find(a => a.key === k));
}
// Called by the games when a match ends. rows: [{ uid, place, players, score, won, detail }]
// Returns { uid: [newly unlocked achievements] }.
async function recordResults(game, rows) {
  if (!enabled) return {};
  rows = rows.filter(r => r.uid);
  if (!rows.length) return {};
  try {
    await db('game_results', { method: 'POST', prefer: 'return=minimal', body: rows.map(r => ({ user_id: r.uid, game, place: r.place ?? null, players: r.players ?? null, score: r.score ?? null, won: !!r.won, detail: r.detail || null })) });
  } catch (e) { console.error('[results]', e.message); return {}; }
  const out = {};
  for (const r of rows) {
    try {
      const hist = await db('game_results?select=game,won&user_id=eq.' + q(r.uid) + '&limit=5000');
      const n = g => hist.filter(h => h.game === g).length, w = g => hist.filter(h => h.game === g && h.won).length;
      const k = ['welcome'];
      if (Object.keys(GAMES).every(g => n(g) > 0)) k.push('explorer');
      if (hist.length >= 25) k.push('regular');
      const d = r.detail || {};
      if (game === 'farout') {
        k.push('fo_first');
        if (r.score >= 300) k.push('fo_300');
        if (r.score >= 500) k.push('fo_500');
        if ((d.tiers || []).some(t => t === 5)) k.push('fo_stellar');
        if ((d.tiers || []).length >= 7 && d.tiers.every(t => t >= 2)) k.push('fo_hipster');
        if (d.mode === 'daily') {
          const days = (await db('far_out_daily?select=day&user_id=eq.' + q(r.uid) + '&order=day.desc&limit=3')).map(x => Date.parse(x.day + 'T12:00:00Z'));
          if (days.length === 3 && days[0] - days[1] === 864e5 && days[1] - days[2] === 864e5) k.push('fo_streak');
        }
      }
      if (game === 'scribble') { k.push('sr_first'); if (n('scribble') >= 10) k.push('sr_10'); }
      if (game === 'jokejam') { if (w('jokejam') >= 1) k.push('jj_win'); if (w('jokejam') >= 3) k.push('jj_3'); }
      if (game === 'scamhammer') {
        if (r.won) k.push('sh_win');
        if ((d.bestScam || 0) >= 3000) k.push('sh_scam');
        if ((d.bestSteal || 0) >= 2000) k.push('sh_steal');
        if ((d.loans || 0) >= 3) k.push('sh_debt');
      }
      out[r.uid] = await grant(r.uid, k);
    } catch (e) { console.error('[achievements]', e.message); }
  }
  return out;
}

// ---- friends ----
async function friendRows(uid) {
  const [mine, theirs] = await Promise.all([db('friends?select=friend_id,status&user_id=eq.' + q(uid)), db('friends?select=user_id,status&friend_id=eq.' + q(uid))]);
  return {
    friends: mine.filter(r => r.status === 'accepted').map(r => r.friend_id),
    outgoing: mine.filter(r => r.status === 'pending').map(r => r.friend_id),
    incoming: theirs.filter(r => r.status === 'pending').map(r => r.user_id),
  };
}
async function friendIds(uid) { return enabled && uid ? (await friendRows(uid)).friends : []; }
async function makeFriends(a, b) {
  const pair = (x, y) => 'friends?user_id=eq.' + q(x) + '&friend_id=eq.' + q(y);
  await db(pair(b, a), { method: 'PATCH', prefer: 'return=minimal', body: { status: 'accepted' } });
  await db('friends?on_conflict=user_id,friend_id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: { user_id: a, friend_id: b, status: 'accepted' } });
  await grant(a, ['squad_up']); await grant(b, ['squad_up']);
}
async function friendsAction(user, { op, username }) {
  const me = user.id;
  if (op === 'list') {
    const f = await friendRows(me), c = await cards([...f.friends, ...f.outgoing, ...f.incoming]);
    const L = ids => ids.map(id => c[id]).filter(Boolean);
    return { friends: L(f.friends), outgoing: L(f.outgoing), incoming: L(f.incoming) };
  }
  const u = String(username || '').trim().toLowerCase().replace(/^@/, '');
  if (!/^[a-z0-9_]{3,20}$/.test(u)) return err('Type their username (3–20 letters, numbers or _).');
  const [them] = await db('profiles?select=id,username&username=ilike.' + q(u));
  if (!them) return err('No one has the username “' + u + '”.');
  if (them.id === me) return err('That’s you!');
  const pair = (a, b) => 'friends?user_id=eq.' + q(a) + '&friend_id=eq.' + q(b);
  if (op === 'request') {
    const [back] = await db(pair(them.id, me) + '&select=status');
    if (back) { await makeFriends(me, them.id); return { ok: true, accepted: true }; } // they already asked me
    await db('friends?on_conflict=user_id,friend_id', { method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal', body: { user_id: me, friend_id: them.id, status: 'pending' } });
    return { ok: true };
  }
  if (op === 'accept') {
    const [back] = await db(pair(them.id, me) + '&select=status');
    if (!back) return err('That friend request is gone.');
    await makeFriends(me, them.id); return { ok: true };
  }
  if (op === 'remove') { // unfriend, cancel, or decline
    await db(pair(me, them.id), { method: 'DELETE', prefer: 'return=minimal' });
    await db(pair(them.id, me), { method: 'DELETE', prefer: 'return=minimal' });
    return { ok: true };
  }
  return err('Unknown request.');
}

// ---- a public profile page ----
async function profile(viewer, { username }) {
  let row;
  if (username) [row] = await db('profiles?select=' + PCOLS + '&username=ilike.' + q(String(username).toLowerCase().replace(/[^a-z0-9_]/g, '')));
  else if (viewer) [row] = await db('profiles?select=' + PCOLS + '&id=eq.' + q(viewer.id));
  if (!row || (row.banned && !(viewer && viewer.id === row.id))) return err(username ? 'No one has that username.' : 'Log in to see your profile.');
  const id = row.id;
  const [hist, ach, best, daily] = await Promise.all([
    db('game_results?select=game,place,players,score,won,at&user_id=eq.' + q(id) + '&order=at.desc&limit=5000'),
    db('achievements?select=key,at&user_id=eq.' + q(id)),
    db('far_out_best?select=best&user_id=eq.' + q(id)),
    db('far_out_daily?select=day,score&user_id=eq.' + q(id) + '&order=day.desc&limit=14'),
  ]);
  const stats = {};
  for (const g of Object.keys(GAMES)) {
    const h = hist.filter(x => x.game === g), scores = h.map(x => x.score).filter(x => x != null);
    stats[g] = { name: GAMES[g], played: h.length, wins: h.filter(x => x.won).length,
      best: scores.length ? Math.max(...scores) : null, avg: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null };
  }
  stats.farout.best = Math.max(stats.farout.best || 0, (best[0] && best[0].best) || 0) || null;
  const got = Object.fromEntries(ach.map(a => [a.key, a.at]));
  let relation = 'none';
  if (viewer && viewer.id === id) relation = 'self';
  else if (viewer) {
    const f = await friendRows(viewer.id);
    relation = f.friends.includes(id) ? 'friends' : f.outgoing.includes(id) ? 'outgoing' : f.incoming.includes(id) ? 'incoming' : 'none';
  }
  const pu = publicUser(row);
  return {
    user: { name: pu.name, username: pu.username, emoji: pu.emoji, avatar: pu.avatar, joined: row.created_at }, relation,
    total: hist.length, stats, daily,
    recent: hist.slice(0, 12).map(h => ({ game: h.game, gameName: GAMES[h.game], place: h.place, players: h.players, score: h.score, won: h.won, at: h.at })),
    achievements: ACH.map(a => ({ ...a, at: got[a.key] || null })),
  };
}

// Delete your own account (and everything tied to it). The player types their username to confirm.
async function deleteSelf(user, { confirm }) {
  const [row] = await db('profiles?select=id,username,google_id,is_admin&id=eq.' + q(user.id));
  if (!row) return err('Account not found.');
  const want = row.username || 'delete';
  if (String(confirm || '').trim().toLowerCase() !== want) return err('Type ' + want + ' to confirm.');
  await db('far_out_daily?user_id=eq.' + q(row.id), { method: 'DELETE', prefer: 'return=minimal' });
  await db('far_out_best?user_id=eq.' + q(row.id), { method: 'DELETE', prefer: 'return=minimal' });
  await db('profiles?id=eq.' + q(row.id), { method: 'DELETE', prefer: 'return=minimal' }); // stats, friends, achievements go with it
  if (row.google_id) { // also remove the Google sign-in record from Supabase Auth
    await fetch(SB_URL + '/auth/v1/admin/users/' + encodeURIComponent(row.google_id), { method: 'DELETE', headers: sbHeaders() }).catch(() => {});
  }
  return { ok: true };
}

// Is this session's account still allowed (exists, not banned)? Checked before anything that saves.
async function active(user) {
  if (!user || !enabled) return false;
  const [row] = await db('profiles?select=banned&id=eq.' + q(user.id));
  return !!(row && !row.banned);
}

module.exports = { enabled, SB_URL, db, q, userFromReq, active, deleteSelf, signup, login, google, googleDirect, googleAuthUrl, googleCode, me, rename,
  setUsername, setEmoji, uploadAvatar, removeAvatar, avatarImage, picturesOn, cards, recordResults, friendIds, friendsAction, profile, EMOJIS, GAMES };
