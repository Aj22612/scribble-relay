// Squad Arcade accounts: Google login (through Supabase) + username/password.
// Data lives in Supabase. Without the SUPABASE_URL and SUPABASE_SERVICE_KEY settings, accounts are switched off.
const crypto = require('crypto');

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
const publicUser = u => ({ id: u.id, name: u.display_name, username: u.username || null, google: !!u.google_id });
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
  if (String(password).length > 200) return err('That password is too long.');
  const taken = await db('profiles?select=id&username=eq.' + q(u));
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
  if (!row || !checkPassword(String(password || ''), row.pass_hash)) return err('Wrong username or password.');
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
  let [row] = await db('profiles?select=*&google_id=eq.' + q(g.id));
  if (!row) {
    const first = cleanName((meta.full_name || meta.name || g.email || 'Player').split(/[ @]/)[0]);
    try { [row] = await db('profiles', { method: 'POST', body: { google_id: g.id, display_name: first || 'Player' } }); }
    catch (e) { if (e.status === 409) [row] = await db('profiles?select=*&google_id=eq.' + q(g.id)); else throw e; }
  }
  return { token: makeToken(row), user: publicUser(row) };
}

async function me(user) {
  const [row] = await db('profiles?select=*&id=eq.' + q(user.id));
  if (!row) return err('Account not found.');
  return { user: publicUser(row) };
}

async function rename(user, { name }) {
  const n = cleanName(name);
  if (!n) return err('Type a name.');
  const [row] = await db('profiles?id=eq.' + q(user.id), { method: 'PATCH', body: { display_name: n } });
  return { token: makeToken(row), user: publicUser(row) };
}

module.exports = { enabled, SB_URL, db, q, userFromReq, signup, login, google, me, rename };
