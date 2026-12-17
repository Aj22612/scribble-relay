// Squad Arcade admin tools. Only accounts with profiles.is_admin = true can use these (checked in the database on every request).
const accounts = require('./accounts');
const { db, q } = accounts;
const err = msg => ({ error: msg });

async function isAdmin(user) {
  if (!user || !accounts.enabled) return false;
  const [row] = await db('profiles?select=is_admin,banned&id=eq.' + q(user.id));
  return !!(row && row.is_admin && !row.banned);
}
const PCOLS = 'id,username,display_name,google_id,avatar_emoji,avatar_v,created_at,banned,is_admin';
const card = r => ({ id: r.id, name: r.display_name, username: r.username, emoji: r.avatar_emoji, avatar: r.avatar_v > 0 ? '/api/avatar/' + r.id + '?v=' + r.avatar_v : null,
  joined: r.created_at, banned: !!r.banned, admin: !!r.is_admin, google: !!r.google_id });

// rooms: { scribble: Map, jokejam: Map, scamhammer: Map } handed in by server.js
async function handle(op, body, user, rooms) {
  if (!(await isAdmin(user))) return err('Admins only.');
  switch (op) {
    case 'check': return { ok: true };

    // ---- players ----
    case 'players': {
      const s = String(body.search || '').trim().toLowerCase().replace(/[^a-z0-9_ ]/g, '');
      const filter = s ? '&or=(username.ilike.*' + q(s) + '*,display_name.ilike.*' + q(s) + '*)' : '';
      const rows = await db('profiles?select=' + PCOLS + filter + '&order=created_at.desc&limit=100');
      const counts = rows.length ? await db('game_results?select=user_id&user_id=in.(' + rows.map(r => q(r.id)).join(',') + ')&limit=20000') : [];
      const n = {}; for (const c of counts) n[c.user_id] = (n[c.user_id] || 0) + 1;
      return { players: rows.map(r => ({ ...card(r), games: n[r.id] || 0 })) };
    }
    case 'player': {
      const id = String(body.id || '');
      const [row] = await db('profiles?select=' + PCOLS + '&id=eq.' + q(id));
      if (!row) return err('Player not found.');
      if (row.is_admin && body.action !== 'removePicture' && body.action !== 'resetName') return err('You can’t ban or delete an admin here.');
      const patch = body2 => db('profiles?id=eq.' + q(id), { method: 'PATCH', prefer: 'return=minimal', body: body2 });
      switch (body.action) {
        case 'removePicture': await patch({ avatar_img: null, avatar_v: -Math.abs(row.avatar_v || 0) }); return { ok: true };
        case 'resetName': await patch({ display_name: row.username || 'Player' }); return { ok: true };
        case 'ban': await patch({ banned: true }); return { ok: true };
        case 'unban': await patch({ banned: false }); return { ok: true };
        case 'delete': {
          // Removes the account and everything tied to it (scores, results, friends, achievements).
          await db('far_out_daily?user_id=eq.' + q(id), { method: 'DELETE', prefer: 'return=minimal' });
          await db('far_out_best?user_id=eq.' + q(id), { method: 'DELETE', prefer: 'return=minimal' });
          await db('profiles?id=eq.' + q(id), { method: 'DELETE', prefer: 'return=minimal' });
          return { ok: true };
        }
      }
      return err('Unknown action.');
    }

    // ---- leaderboards ----
    case 'boards': {
      const day = String(body.day || '').match(/^\d{4}-\d{2}-\d{2}$/) ? body.day : require('./farout').today();
      const [daily, best] = await Promise.all([
        db('far_out_daily?select=day,user_id,name,score,answers&day=eq.' + day + '&order=score.desc&limit=50'),
        db('far_out_best?select=user_id,name,best,updated_at&order=best.desc&limit=50'),
      ]);
      const c = await accounts.cards([...daily, ...best].map(r => r.user_id));
      const add = r => ({ ...r, username: c[r.user_id] && c[r.user_id].username });
      return { day, daily: daily.map(add), best: best.map(add) };
    }
    case 'removeScore': {
      const uid = String(body.user_id || '');
      if (body.board === 'daily' && /^\d{4}-\d{2}-\d{2}$/.test(body.day || '')) await db('far_out_daily?user_id=eq.' + q(uid) + '&day=eq.' + body.day, { method: 'DELETE', prefer: 'return=minimal' });
      else if (body.board === 'best') await db('far_out_best?user_id=eq.' + q(uid), { method: 'DELETE', prefer: 'return=minimal' });
      else return err('Unknown board.');
      return { ok: true };
    }

    // ---- Far Out answers we didn't know ----
    case 'missed': {
      const rows = await db('far_out_missed?select=id,prompt,answer,created_at&order=created_at.desc&limit=2000');
      const groups = new Map();
      for (const r of rows) {
        const k = r.prompt + '\u0000' + String(r.answer).trim().toLowerCase();
        const g = groups.get(k) || { prompt: r.prompt, answer: String(r.answer).trim(), count: 0, last: r.created_at, ids: [] };
        g.count++; g.ids.push(r.id); groups.set(k, g);
      }
      return { total: rows.length, groups: [...groups.values()].sort((a, b) => b.count - a.count || (a.last < b.last ? 1 : -1)) };
    }
    case 'clearMissed': {
      const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter(Number.isFinite).slice(0, 500);
      if (!ids.length) return err('Nothing to clear.');
      await db('far_out_missed?id=in.(' + ids.join(',') + ')', { method: 'DELETE', prefer: 'return=minimal' });
      return { ok: true };
    }

    // ---- live game rooms ----
    case 'rooms': {
      const out = [], t = Date.now();
      for (const [code, g] of rooms.scribble) out.push({ game: 'scribble', name: 'Scribble Relay', code, phase: g.phase,
        players: Object.values(g.players || {}).map(p => p.name), age: t - (g.created || g.touched || t), idle: t - (g.touched || t) });
      for (const [code, g] of rooms.jokejam) out.push({ game: 'jokejam', name: 'Joke Jam', code, phase: g.phase,
        players: Object.values(g.players || {}).filter(p => !p.left && !p.watcher).map(p => p.name), watchers: Object.values(g.players || {}).filter(p => p.watcher && !p.left).length, idle: t - (g.touched || t) });
      for (const [code, g] of rooms.scamhammer) out.push({ game: 'scamhammer', name: 'Scam & Hammer', code, phase: g.phase,
        players: Object.values(g.players || {}).filter(p => !p.left && !p.watcher).map(p => p.name), watchers: Object.values(g.players || {}).filter(p => p.watcher && !p.left).length, idle: t - (g.touched || t) });
      return { rooms: out.sort((a, b) => a.idle - b.idle) };
    }
    case 'closeRoom': {
      const m = rooms[body.game], code = String(body.code || '').toUpperCase();
      if (!m || !m.has(code)) return err('That room is already gone.');
      m.delete(code); return { ok: true };
    }
  }
  return err('Unknown request.');
}

module.exports = { handle, isAdmin };
