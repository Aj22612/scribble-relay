// Game invites between friends. Kept in memory: they only matter while a room is open (rooms are in memory too).
// Also tracks who's online (anyone logged in with a Squad Arcade page open checks in every ~10 seconds).
const accounts = require('./accounts');
const GAMES = { scribble: { name: 'Scribble Relay', path: '/scribble-relay' }, jokejam: { name: 'Joke Jam', path: '/joke-jam' }, scamhammer: { name: 'Scam & Hammer', path: '/scam-hammer' } };
const TTL = 15 * 60e3, ONLINE = 25e3;
const inbox = new Map();   // user id -> [{ id, from, game, code, at }]
const seen = new Map();    // user id -> last check-in time
let roomOpen = () => false;
let roomMaps = {};
let n = 0;

function prune(uid) {
  const t = Date.now(), list = (inbox.get(uid) || []).filter(i => t - i.at < TTL && roomOpen(i.game, i.code));
  if (list.length) inbox.set(uid, list); else inbox.delete(uid);
  return list;
}
setInterval(() => { for (const uid of inbox.keys()) prune(uid); const t = Date.now(); for (const [u, s] of seen) if (t - s > 3600e3) seen.delete(u); }, 60e3).unref();

async function handle(op, body, user) {
  if (!user) return { error: 'Log in to invite friends.' };
  const me = user.id;
  if (op === 'invites') { // check in + get my invites
    seen.set(me, Date.now());
    if (body.dismiss) inbox.set(me, (inbox.get(me) || []).filter(i => i.id !== body.dismiss));
    return { invites: prune(me).map(i => ({ id: i.id, from: { name: i.from.name, username: i.from.username, emoji: i.from.emoji, avatar: i.from.avatar }, game: i.game, gameName: GAMES[i.game].name, code: i.code, url: GAMES[i.game].path + '?join=' + i.code.toLowerCase(), at: i.at })) };
  }
  if (op === 'inviteList') { // my friends + who's online
    const ids = await accounts.friendIds(me), c = await accounts.cards(ids), t = Date.now();
    return { friends: ids.filter(id => c[id]).map(id => ({ ...c[id], online: t - (seen.get(id) || 0) < ONLINE }))
      .sort((a, b) => b.online - a.online || a.name.localeCompare(b.name)) };
  }
  if (op === 'friendRooms') { // open rooms my friends are in (for the hub)
    seen.set(me, Date.now());
    const ids = new Set(await accounts.friendIds(me));
    if (!ids.size) return { rooms: [] };
    const found = [];
    for (const [game, map] of Object.entries(roomMaps)) for (const [code, g] of map) {
      let uids = [], count = 0, lobby = g.phase === 'lobby';
      if (game === 'scribble') { const live = Object.keys(g.players || {}); count = live.length; uids = live.map(p => g.uids && g.uids[p]).filter(Boolean); }
      else { const ps = Object.values(g.players || {}).filter(p => !p.left && !p.watcher && Date.now() - (p.seen || 0) < 60e3); count = ps.length; uids = ps.map(p => p.uid).filter(Boolean); }
      if (Date.now() - (g.touched || 0) > 30 * 60e3) continue; // stale rooms
      const mine = uids.includes(me), fr = [...new Set(uids.filter(u => ids.has(u)))];
      if (!fr.length || mine) continue;
      found.push({ game, gameName: GAMES[game].name, code, lobby, players: count, url: GAMES[game].path + '?join=' + code.toLowerCase(),
        canJoin: lobby || game !== 'scribble', friendIds: fr });
    }
    const c = await accounts.cards(found.flatMap(r => r.friendIds));
    return { rooms: found.map(({ friendIds, ...r }) => ({ ...r, friends: friendIds.map(id => c[id]).filter(Boolean) })) };
  }
  if (op === 'invite') {
    const game = String(body.game || ''), code = String(body.code || '').toUpperCase();
    if (!GAMES[game] || !/^[A-Z]{4}$/.test(code) || !roomOpen(game, code)) return { error: 'That room isn’t open anymore.' };
    const ids = await accounts.friendIds(me);
    const [them] = await accounts.db('profiles?select=id&username=ilike.' + accounts.q(String(body.username || '').toLowerCase()));
    if (!them || !ids.includes(them.id)) return { error: 'You can only invite friends.' };
    const list = prune(them.id).filter(i => !(i.from.id === me && i.game === game && i.code === code)); // no duplicates
    if (list.filter(i => i.from.id === me).length >= 5) return { error: 'Slow down! They already have a few invites from you.' };
    const card = (await accounts.cards([me]))[me] || { name: user.name };
    list.push({ id: 'i' + (++n) + Date.now().toString(36), from: { id: me, ...card }, game, code, at: Date.now() });
    inbox.set(them.id, list.slice(-10));
    return { ok: true };
  }
  return { error: 'Unknown request.' };
}
module.exports = { handle, setRoomCheck: fn => { roomOpen = fn; }, setRooms: m => { roomMaps = m; } };
