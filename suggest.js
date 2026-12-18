// Suggestion box: anyone can send an idea, bug report or game idea from the hub. Admins read them in /admin.
const accounts = require('./accounts');
const { db, q } = accounts;
const GAMES = { site: 'Whole site', scribble: 'Scribble Relay', farout: 'Far Out', jokejam: 'Joke Jam', scamhammer: 'Scam & Hammer', new: 'New game idea' };
const KINDS = { idea: 'Idea', bug: 'Bug', game: 'New game' };
const clean = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const recent = new Map(); // ip -> [times]  (max 5 per 10 minutes)
async function send(body, user, ip) {
  if (!accounts.enabled) return { error: 'Suggestions aren’t set up on this site yet.' };
  const text = String(body.text == null ? '' : body.text).replace(/\r/g, '').trim().slice(0, 1000);
  if (text.length < 3) return { error: 'Write a little more first.' };
  const t = Date.now(), list = (recent.get(ip) || []).filter(x => t - x < 600e3);
  if (list.length >= 5) return { error: 'Thanks! That’s a lot of ideas. Try again in a few minutes.' };
  list.push(t); recent.set(ip, list);
  if (recent.size > 5000) recent.clear();
  let name = clean(body.name, 30) || null, uid = null;
  if (user && await accounts.active(user)) {
    uid = user.id;
    try { const [p] = await db('profiles?select=display_name,username&id=eq.' + q(user.id)); if (p) name = p.username ? '@' + p.username : p.display_name; } catch (e) {}
  }
  const game = GAMES[body.game] ? body.game : 'site', kind = KINDS[body.kind] ? body.kind : 'idea';
  await db('suggestions', { method: 'POST', body: { user_id: uid, name, game, kind, body: text } });
  return { ok: true };
}
module.exports = { send, GAMES, KINDS };
