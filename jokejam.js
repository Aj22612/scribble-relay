// Joke Jam: a 3–8 player comedy game for Squad Arcade (inspired by Quiplash).
// Plain Node.js, no packages. Rooms live in memory; players poll /api/jj/poll about once a second.
// Show: Lobby → Sound check → Open Mic (write) → face-offs → standings → Plot Twist (write) → face-offs
//       → standings → Encore callback → Encore (write) → final ballot → awards.
const crypto = require('crypto');
const words = require('./wordfilter');
const fs = require('fs');
const path = require('path');

// ---- built-in prompts: [id, round letter O/T/E, topic, prompt, twist] ----
let BUILTIN = [];
try { BUILTIN = JSON.parse(fs.readFileSync(path.join(__dirname, 'jokejam-prompts.json'), 'utf8')); }
catch (e) { console.warn('jokejam-prompts.json missing: Joke Jam has no built-in prompts'); }
const toCard = (r, src) => ({ id: String(r[0]), round: r[1], topic: r[2] || 'Custom', prompt: r[3], twist: r[4] || '', src });
const BUILT = { O: [], T: [], E: [] };
for (const r of BUILTIN) { const k = r[1] === 'P' ? 'T' : r[1]; if (BUILT[k]) BUILT[k].push(toCard([r[0], k, r[2], r[3], r[4]], 'built')); }

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const EMOJI = ['🐶', '🐱', '🦊', '🐼', '🐸', '🐵', '🦁', '🐯', '🐨', '🐷', '🐙', '🦄', '🐧', '🦖', '🐝', '🦉'];
const MAX_SEATS = 8, MIN_PLAYERS = 3;
const T = { // seconds (relaxed mode doubles the writing and voting windows)
  sound: 8, write1: 75, write2: 90, read: 3, vote: 12, reveal: 5, quick: 4, standings: 8,
  callback: 6, write3: 45, ballot: 25, pauseWait: 45, hostGone: 15, ready: 2,
};
const SPEED = process.env.JJ_FAST ? (+process.env.JJ_FAST < 1 ? +process.env.JJ_FAST : 0.08) : 1; // test-only: run the show faster
const POOLS = { 1: 1000, 2: 1500 }, BONUS = { 1: 150, 2: 225 };
const HOUSE = { prompt: 'The museum’s new sign', answer: 'Please stop feeding the statues.' };

const rooms = new Map();
const now = () => Date.now();
const clean = (s, n) => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const tok = () => crypto.randomBytes(12).toString('hex');
const nm = (g, id) => (g.players[id] ? g.players[id].name : 'Someone');

let resultHook = null; // server.js: saves results for logged-in players
let isTakenElsewhere = () => false; // server.js tells us which codes Scribble Relay is using
function newCode() {
  for (let n = 0; n < 500; n++) {
    let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)];
    if (!rooms.has(c) && !isTakenElsewhere(c)) return c;
  }
  return null;
}
const bump = g => { g.v++; g.touched = now(); };
const relaxed = g => g.settings.relaxed ? 2 : 1;
function setPhase(g, phase, secs) {
  g.phase = phase; g.phaseStart = now(); g.phaseEnd = secs == null ? null : now() + secs * 1000 * SPEED; g.early = null; bump(g);
}
const connected = (g, id) => g.players[id] && !g.players[id].left && now() - g.players[id].seen < 7000;
const seated = g => g.seats.filter(id => g.players[id] && !g.players[id].left);
const live = g => seated(g).filter(id => connected(g, id));

// ---------------------------------------------------------------- lobby
function uniqueName(g, want, exceptId) {
  let base = clean(want, 18) || 'Player', name = base, n = 2;
  const taken = new Set(Object.values(g.players).filter(p => p.id !== exceptId && !p.left).map(p => p.name.toLowerCase()));
  while (taken.has(name.toLowerCase())) name = base.slice(0, 15) + ' ' + n++;
  return name;
}
// server.js checks owned pieces before passing a custom portrait to this game.
const isOutfit = require('./arcade/catalog').valid;
function addPlayer(g, name, emoji, watch) {
  const id = tok().slice(0, 10), t = tok();
  const used = new Set(Object.values(g.players).map(p => p.emoji));
  const em = isOutfit(emoji) || (EMOJI.includes(emoji) && !used.has(emoji)) ? emoji : (EMOJI.find(e => !used.has(e)) || pick(EMOJI));
  const p = { id, token: t, name: uniqueName(g, name), emoji: em, score: 0, consent: false, joined: now(), seen: now(), left: false,
    watcher: !!watch, featured: 0, lastFeatured: -9 };
  g.players[id] = p;
  // a seat if there's room and the show hasn't started; otherwise watch until the next match
  if (!watch && g.phase === 'lobby' && seated(g).length < MAX_SEATS) g.seats.push(id);
  else if (!watch) p.waiting = true;
  if (!g.host || !g.players[g.host] || g.players[g.host].left) g.host = id;
  bump(g);
  return p;
}

// ---------------------------------------------------------------- prompt dealing
// Builds the deck for one match from the selected source (built-in / mix / custom only).
function validCustom(list) {
  const out = { O: [], T: [], E: [] }, seen = new Set();
  if (!Array.isArray(list)) return out;
  for (const r of list.slice(0, 3000)) {
    const round = { 'Open Mic': 'O', 'Plot Twist': 'T', Encore: 'E', O: 'O', T: 'T', E: 'E' }[String(r && r.round || '')];
    const prompt = clean(r && r.prompt, 160), twist = clean(r && r.twist, 100);
    if (!round || !prompt) continue;
    if (round === 'T' && !twist) continue;
    const tokens = (prompt.match(/\{player\}/g) || []).length;
    if (tokens > 1 || (tokens && round === 'E') || /\{(?!player\})[^}]*\}/.test(prompt) || /\{/.test(twist)) continue;
    const key = round + norm(prompt) + '|' + norm(twist);
    if (seen.has(key)) continue; seen.add(key);
    out[round].push({ id: 'c' + out[round].length, round, topic: clean(r.topic, 30) || 'Custom', prompt, twist: round === 'T' ? twist : '', src: 'custom' });
  }
  return out;
}
// Least-recently-used first, unseen cards before seen ones, random within ties.
function orderByHistory(g, cards) {
  return shuffle(cards.slice()).sort((a, b) => (g.history.get(norm(a.prompt)) || 0) - (g.history.get(norm(b.prompt)) || 0));
}
function slotQuota(g, n) {
  const mode = g.settings.names;
  if (mode === 'off') return 0;
  return mode === 'often' ? Math.ceil(n / 3) : 1;
}
// Choose prompts + featured names for the matchups of a regular round.
function dealRound(g, round, pairs) {
  const R = round === 1 ? 'O' : 'T', deck = g.deck, n = pairs.length;
  const used = g.usedThisMatch;
  const consenting = seated(g).filter(id => g.players[id].consent);
  // which slots are named
  let quota = slotQuota(g, n);
  const slots = shuffle(pairs.map((p, i) => i));
  const namedSlots = [], subjectFor = {}, usedSubjects = new Set();
  for (const i of slots) {
    if (namedSlots.length >= quota) break;
    const pair = pairs[i];
    const cands = consenting.filter(id => !pair.includes(id) && !usedSubjects.has(id));
    if (!cands.length) continue;
    cands.sort((a, b) => (g.players[a].featured - g.players[b].featured) || (g.players[a].lastFeatured - g.players[b].lastFeatured) || (Math.random() - .5));
    // avoid featuring last round's subject again if possible
    let sub = cands.find(id => g.players[id].lastFeatured !== round - 1) || cands[0];
    subjectFor[i] = sub; usedSubjects.add(sub); namedSlots.push(i);
  }
  // how many slots come from the custom banks
  const customShare = g.settings.mode === 'custom' ? 1 : g.settings.mode === 'mix' ? g.settings.mix / 100 : 0;
  const customSlots = new Set(shuffle(pairs.map((p, i) => i)).slice(0, Math.floor(n * customShare + 0.5)));
  const take = (src, named, topicAvoid) => {
    const pool = (src === 'custom' ? deck.custom[R] : deck.built[R]).filter(c => !used.has(norm(c.prompt)) && (named ? c.prompt.includes('{player}') : !c.prompt.includes('{player}')));
    if (!pool.length) return null;
    const ord = orderByHistory(g, pool);
    return ord.find(c => c.topic !== topicAvoid) || ord[0];
  };
  const cards = [];
  let lastTopic = null;
  for (let i = 0; i < n; i++) {
    const named = namedSlots.includes(i);
    let src = customSlots.has(i) ? 'custom' : 'built';
    let c = take(src, named, lastTopic);
    if (!c && g.settings.mode === 'mix') c = take(src === 'custom' ? 'built' : 'custom', named, lastTopic);
    if (!c && named) { delete subjectFor[i]; c = take(src, false, lastTopic) || (g.settings.mode === 'mix' ? take('built', false, lastTopic) : null); }
    if (!c) return null; // custom only and not enough prompts (checked before starting)
    used.add(norm(c.prompt)); g.history.set(norm(c.prompt), ++g.histN);
    lastTopic = c.topic; cards.push(c);
  }
  for (const [i, sub] of Object.entries(subjectFor)) {
    const p = g.players[sub]; if (!p || !cards[i].prompt.includes('{player}')) continue;
    p.featured++; p.lastFeatured = round;
  }
  return pairs.map((pair, i) => ({
    id: 'm' + round + '-' + i, round, writers: pair, card: cards[i], subject: cards[i].prompt.includes('{player}') ? subjectFor[i] : null,
    subjectName: cards[i].prompt.includes('{player}') ? nm(g, subjectFor[i]) : null,
    answers: {}, locked: {}, passed: {}, votes: {}, aud: {}, removed: {}, side: Math.random() < .5 ? 0 : 1, result: null,
  }));
}
// What a matchup's setup says right now ("someone here" if the featured player opted out).
function setupText(g, m) {
  if (!m.card.prompt.includes('{player}')) return m.card.prompt;
  const p = g.players[m.subject];
  const who = p && p.consent ? m.subjectName : 'someone here';
  return m.card.prompt.replace('{player}', who);
}
// Round 1: a shuffled circle. Round 2: the circle with the fewest repeated pairs.
function circlePairs(ids) { const out = []; for (let i = 0; i < ids.length; i++) out.push([ids[i], ids[(i + 1) % ids.length]]); return out; }
const pairKey = (a, b) => [a, b].sort().join('|');
function makePairs(g, round) {
  const ids = seated(g);
  if (round === 1) return circlePairs(shuffle(ids.slice()));
  const before = new Set((g.match.rounds[1] || []).map(m => pairKey(m.writers[0], m.writers[1])));
  let best = null, bestScore = 1e9;
  for (let t = 0; t < 400; t++) {
    const c = circlePairs(shuffle(ids.slice()));
    const score = c.filter(p => before.has(pairKey(p[0], p[1]))).length;
    if (score < bestScore) { best = c; bestScore = score; if (!score) break; }
  }
  return best;
}
// Reveal order: shuffled, trying not to show the same writer twice in a row.
function revealOrder(ms) {
  let best = ms.slice(), bestBad = 1e9;
  for (let t = 0; t < 60; t++) {
    const o = shuffle(ms.slice());
    let bad = 0; for (let i = 1; i < o.length; i++) if (o[i].writers.some(w => o[i - 1].writers.includes(w))) bad++;
    if (bad < bestBad) { best = o; bestBad = bad; if (!bad) break; }
  }
  return best;
}

// ---------------------------------------------------------------- the show
function startMatch(g, custom) {
  // seat anyone who was waiting (up to 8), freeze the roster
  for (const p of Object.values(g.players)) if (p.waiting && !p.left && !p.watcher && g.seats.length < MAX_SEATS) { g.seats.push(p.id); p.waiting = false; }
  g.seats = g.seats.filter(id => g.players[id] && !g.players[id].left);
  for (const id of g.seats) g.players[id].score = 0;
  g.deck = { built: BUILT, custom: validCustom(custom) };
  g.usedThisMatch = new Set();
  g.match = { rounds: {}, order: [], idx: 0, stage: null, encore: null, startScores: {}, preEncoreRank: {} };
  g.lastScores = {};
  setPhase(g, 'sound', T.sound);
}
// Checks a custom-only deck has enough prompts for this many players.
function shortage(g, custom) {
  if (g.settings.mode !== 'custom') return null;
  const d = validCustom(custom), n = seated(g).length, need = [];
  const gen = r => d[r].filter(c => !c.prompt.includes('{player}')).length;
  if (gen('O') < n) need.push(`${n - gen('O')} more general Open Mic prompt${n - gen('O') > 1 ? 's' : ''}`);
  if (gen('T') < n) need.push(`${n - gen('T')} more general Plot Twist prompt${n - gen('T') > 1 ? 's' : ''}`);
  if (!d.E.length) need.push('1 Encore prompt');
  return need.length ? `You need ${need.join(', ')} for ${n} players. Add them or switch to Mix.` : null;
}
function beginWriting(g, round) {
  const ms = dealRound(g, round, makePairs(g, round));
  if (!ms) { endShow(g, 'Ran out of prompts.'); return; }
  g.match.rounds[round] = ms;
  g.match.lockedRound = {};
  setPhase(g, 'write' + round, (round === 1 ? T.write1 : T.write2) * relaxed(g));
}
function myTasks(g, id, round) { return (g.match.rounds[round] || []).filter(m => m.writers.includes(id)); }
function allLocked(g, round) {
  const ids = live(g);
  return ids.length > 0 && ids.every(id => myTasks(g, id, round).every(m => m.locked[id]));
}
function finishWriting(g, round) {
  // at zero: use the last saved nonempty draft; never invent an answer
  for (const m of g.match.rounds[round]) for (const w of m.writers) {
    if (m.passed[w]) m.answers[w] = '';
    m.answers[w] = clean(m.answers[w], 90);
  }
  if (g.settings.moderation) { setPhase(g, 'review' + round, null); return; }
  startFaceoffs(g, round);
}
function startFaceoffs(g, round) {
  const ms = g.match.rounds[round].filter(m => m.writers.some(w => valid(m, w)));
  g.match.order = revealOrder(ms); g.match.idx = 0; g.match.fround = round;
  for (const m of g.match.rounds[round]) if (!ms.includes(m)) m.result = { skipped: true, pts: {} };
  if (!ms.length) { showStandings(g, round); return; }
  g.match.stage = null; setPhase(g, 'face' + round, null); nextMatchup(g);
}
const valid = (m, w) => !!(m.answers[w] && m.answers[w].trim() && !m.removed[w]);
function cur(g) { return g.match.order[g.match.idx]; }
function stage(g, s, secs) { g.match.stage = s; g.match.stageEnd = now() + secs * 1000 * SPEED; g.match.stageStart = now(); bump(g); }
function nextMatchup(g) {
  const m = cur(g);
  if (!m) { showStandings(g, g.match.fround); return; }
  const [a, b] = m.writers, va = valid(m, a), vb = valid(m, b);
  if (va && vb && norm(m.answers[a]) === norm(m.answers[b])) { score(g, m, 'same'); stage(g, 'quick', T.quick); return; }
  if (va !== vb) { score(g, m, 'solo'); stage(g, 'quick', T.quick); return; }
  stage(g, 'read', T.read);
}
function eligibleVoters(g, m) { return seated(g).filter(id => !m.writers.includes(id)); }
function audienceVoters(g) { return Object.values(g.players).filter(p => !p.left && p.watcher && p.voter && now() - p.seen < 7000).map(p => p.id); }
function score(g, m, kind) {
  const r = m.round, P = POOLS[r], [a, b] = m.writers, res = { kind, pts: { [a]: 0, [b]: 0 }, votes: { [a]: 0, [b]: 0 }, aud: null, jar: false, winner: [] };
  if (kind === 'same') { res.pts[a] = res.pts[b] = Math.floor(P / 2); res.winner = [a, b]; }
  else if (kind === 'solo') { const w = valid(m, a) ? a : b; res.pts[w] = Math.floor(P / 2); res.winner = [w]; res.only = w; }
  else {
    for (const [v, side] of Object.entries(m.votes)) if (eligibleVoters(g, m).includes(v)) res.votes[side]++;
    const pa = res.votes[a], pb = res.votes[b];
    // audience: a strict majority adds one vote
    let ac = { [a]: 0, [b]: 0 };
    for (const side of Object.values(m.aud)) if (side === a || side === b) ac[side]++;
    if (g.settings.audience && ac[a] !== ac[b]) res.aud = ac[a] > ac[b] ? a : b;
    const ea = pa + (res.aud === a ? 1 : 0), eb = pb + (res.aud === b ? 1 : 0), tot = ea + eb;
    if (tot > 0) {
      const fa = P * ea / tot, fb = P * eb / tot;
      res.pts[a] = Math.floor(fa); res.pts[b] = Math.floor(fb);
      const left = P - res.pts[a] - res.pts[b];
      if (left > 0) { if (fa - Math.floor(fa) >= fb - Math.floor(fb)) res.pts[a] += left; else res.pts[b] += left; }
      // the spec rounds both down and gives the remaining point to the larger remainder
      res.share = { [a]: ea / tot, [b]: eb / tot };
      res.winner = ea === eb ? [a, b] : [ea > eb ? a : b];
      // Jar Drop: every eligible player voted the same way (2+ ballots), and the audience didn't disagree
      const elig = eligibleVoters(g, m), cast = elig.filter(v => m.votes[v]);
      const all = cast.length === elig.length && cast.length >= 2 && (pa === 0 || pb === 0);
      const sweepSide = pa > 0 ? a : b;
      if (all && (!res.aud || res.aud === sweepSide)) { res.jar = true; res.pts[sweepSide] += BONUS[r]; }
      res.outright = ea !== eb;
    }
  }
  for (const id of [a, b]) if (g.players[id]) g.players[id].score += res.pts[id];
  m.result = res;
}
function closeVote(g) { const m = cur(g); score(g, m, 'vote'); stage(g, 'reveal', T.reveal); }
function showStandings(g, round) {
  g.match.stage = null;
  setPhase(g, 'stand' + round, T.standings);
}
// Encore: the best contested, outright win across both rounds comes back.
function chooseSeed(g) {
  const all = [...(g.match.rounds[1] || []), ...(g.match.rounds[2] || [])].filter(m => m.result && m.result.kind === 'vote' && m.result.outright);
  const ok = all.filter(m => { const w = m.result.winner[0]; if (!valid(m, w)) return false; if (m.subject && !(g.players[m.subject] || {}).consent) return false; return true; });
  ok.sort((x, y) => (y.result.share[y.result.winner[0]] - x.result.share[x.result.winner[0]]) || (y.result.votes[y.result.winner[0]] - x.result.votes[x.result.winner[0]]) || (Math.random() - .5));
  const m = ok[0];
  if (!m) return { prompt: HOUSE.prompt, answer: HOUSE.answer, author: null, house: true };
  return { prompt: setupText(g, m), twist: m.card.twist, answer: m.answers[m.result.winner[0]], author: m.result.winner[0], mid: m.id };
}
function beginCallback(g) {
  const ranks = rankMap(g); g.match.preEncoreRank = ranks;
  const seed = chooseSeed(g);
  // follow-up: from the custom Encore bank with the mix probability, otherwise built-in
  const share = g.settings.mode === 'custom' ? 1 : g.settings.mode === 'mix' ? g.settings.mix / 100 : 0;
  const useCustom = g.deck.custom.E.length && Math.random() < share;
  const pool = (useCustom ? g.deck.custom.E : g.deck.built.E).filter(c => !g.usedThisMatch.has(norm(c.prompt)));
  const card = orderByHistory(g, pool.length ? pool : g.deck.built.E)[0] || { prompt: 'What does the group decide to call this incident?' };
  g.history.set(norm(card.prompt), ++g.histN);
  g.match.encore = { seed, follow: card.prompt, answers: {}, locked: {}, choices: null, ballots: {}, fan: {}, result: null };
  setPhase(g, 'callback', T.callback);
}
function encoreLockedAll(g) { const e = g.match.encore; return live(g).every(id => e.locked[id]); }
function finishEncore(g) {
  const e = g.match.encore;
  for (const id of seated(g)) e.answers[id] = clean(e.answers[id], 100);
  if (g.settings.moderation) { setPhase(g, 'review3', null); return; }
  buildBallot(g);
}
function buildBallot(g) {
  const e = g.match.encore, groups = new Map();
  for (const id of seated(g)) {
    const t = e.answers[id]; if (!t || e.removed && e.removed[id]) continue;
    const k = norm(t); if (!k) continue;
    if (!groups.has(k)) groups.set(k, { text: t, authors: [] });
    groups.get(k).authors.push(id);
  }
  const choices = shuffle([...groups.values()]).map((c, i) => ({ n: i + 1, text: c.text, authors: c.authors }));
  e.choices = choices;
  if (!choices.length) { e.result = { none: true, pts: {} }; return toAwards(g); }
  if (choices.length === 1) { // only one distinct ending: split 1,000 and skip voting
    const c = choices[0], each = Math.floor(1000 / c.authors.length), pts = {};
    for (const a of c.authors) { pts[a] = each; g.players[a].score += each; }
    e.result = { single: true, pts, stars: {} }; return toAwards(g);
  }
  setPhase(g, 'ballot', T.ballot * relaxed(g));
}
function scoreBallot(g) {
  const e = g.match.encore, n = seated(g).length, stars = {}, pts = {};
  for (const c of e.choices) stars[c.n] = 0;
  for (const [v, b] of Object.entries(e.ballots)) {
    if (!seated(g).includes(v)) continue;
    const okc = n => { const c = e.choices.find(c => c.n === n); return c && !c.authors.includes(v); };
    if (b.first && okc(b.first)) stars[b.first] += 2;
    if (b.second && b.second !== b.first && okc(b.second)) stars[b.second] += 1;
  }
  for (const c of e.choices) {
    const award = Math.round(stars[c.n] / (2 * (n - 1)) * 2000), each = Math.floor(award / c.authors.length);
    for (const a of c.authors) { pts[a] = (pts[a] || 0) + each; g.players[a].score += each; }
  }
  // Fan Favorite (spectators, bragging rights only)
  const fanCount = {}; for (const f of Object.values(e.fan)) fanCount[f] = (fanCount[f] || 0) + 1;
  const fanTop = Object.entries(fanCount).sort((a, b) => b[1] - a[1]);
  e.result = { stars, pts, fan: fanTop.length && (fanTop.length === 1 || fanTop[0][1] > fanTop[1][1]) ? +fanTop[0][0] : null };
  toAwards(g);
}
function rankMap(g) {
  const ids = seated(g).slice().sort((a, b) => g.players[b].score - g.players[a].score), out = {};
  ids.forEach(id => { out[id] = 1 + ids.filter(x => g.players[x].score > g.players[id].score).length; });
  return out;
}
function toAwards(g) {
  const ids = seated(g), top = Math.max(...ids.map(id => g.players[id].score));
  const after = rankMap(g), before = g.match.preEncoreRank || {};
  let comeback = null, climb = 0;
  for (const id of ids) { const c = (before[id] || after[id]) - after[id]; if (c > climb) { climb = c; comeback = id; } }
  // strongest joke: the best outright winner of the regular rounds
  const best = [...(g.match.rounds[1] || []), ...(g.match.rounds[2] || [])].filter(m => m.result && m.result.outright && valid(m, m.result.winner[0]))
    .sort((x, y) => y.result.share[y.result.winner[0]] - x.result.share[x.result.winner[0]] || y.result.votes[y.result.winner[0]] - x.result.votes[x.result.winner[0]])[0];
  g.match.awards = { winners: ids.filter(id => g.players[id].score === top && top > 0), comeback: climb > 0 ? { id: comeback, climb } : null,
    best: best ? { prompt: setupText(g, best), twist: best.card.twist, text: best.answers[best.result.winner[0]], author: best.result.winner[0] } : null };
  setPhase(g, 'awards', null);
  if (resultHook && !g.match.endNote && !g.match.resultsStarted) {
    const match = g.match, rank = rankMap(g), w = match.awards.winners;
    match.resultsStarted = true;
    const rows = ids.map(id => ({ seat: id, uid: g.players[id].uid, place: rank[id], players: ids.length, score: g.players[id].score, won: w.includes(id) }));
    resultHook(rows, payouts => {
      if (g.match === match) { match.payouts = payouts; bump(g); }
    }).catch(() => {});
  }
}
function endShow(g, why) { g.match.endNote = why; toAwards(g); }
function resetToLobby(g) {
  for (const p of Object.values(g.players)) { p.score = 0; if (p.waiting && !p.left && !p.watcher && seated(g).length < MAX_SEATS) { g.seats.push(p.id); p.waiting = false; } }
  g.seats = g.seats.filter(id => g.players[id] && !g.players[id].left);
  g.match = null; g.paused = null;
  setPhase(g, 'lobby', null);
}

// ---------------------------------------------------------------- clock
function tick() {
  const t = now();
  for (const [code, g] of rooms) {
    if (t - g.touched > 3 * 3600e3) { rooms.delete(code); continue; }
    // host left for 15s → longest-connected active player takes over
    const h = g.players[g.host];
    if (!h || h.left || t - h.seen > T.hostGone * 1000) {
      const next = Object.values(g.players).filter(p => !p.left && !p.watcher && t - p.seen < 7000).sort((a, b) => a.joined - b.joined)[0];
      if (next && next.id !== g.host) { g.host = next.id; bump(g); }
    }
    if (g.phase === 'lobby' || g.phase === 'awards' || !g.match) continue;
    // fewer than 3 connected: pause (timers frozen), host can end after 45s
    if (live(g).length < MIN_PLAYERS) {
      if (!g.paused) { g.paused = { at: t, left: g.phaseEnd ? g.phaseEnd - t : null, stageLeft: g.match.stageEnd ? g.match.stageEnd - t : null }; bump(g); }
      continue;
    } else if (g.paused) {
      if (g.paused.left != null) g.phaseEnd = t + g.paused.left;
      if (g.paused.stageLeft != null) g.match.stageEnd = t + g.paused.stageLeft;
      g.paused = null; bump(g);
    }
    advance(g, t);
  }
}
function advance(g, t) {
  const ph = g.phase, over = g.phaseEnd && t >= g.phaseEnd;
  if (ph === 'sound' && over) return beginWriting(g, 1);
  for (const r of [1, 2]) {
    if (ph === 'write' + r) {
      if (allLocked(g, r)) { if (!g.early) { g.early = t + T.ready * 1000 * SPEED; bump(g); } if (t >= g.early) return finishWriting(g, r); }
      else if (g.early) { g.early = null; bump(g); }
      if (over) return finishWriting(g, r);
    }
    if (ph === 'face' + r) {
      const st = g.match.stage, m = cur(g), sOver = t >= g.match.stageEnd;
      if (st === 'read' && sOver) { stage(g, 'vote', T.vote * relaxed(g)); return; }
      if (st === 'vote') {
        const elig = eligibleVoters(g, m).filter(id => connected(g, id));
        const early = !g.settings.audience && t - g.match.stageStart >= 4000 * SPEED && elig.every(v => m.votes[v]);
        if (sOver || early) return closeVote(g);
      }
      if ((st === 'reveal' || st === 'quick') && sOver) { g.match.idx++; return nextMatchup(g); }
    }
    if (ph === 'stand' + r && over) return r === 1 ? beginWriting(g, 2) : beginCallback(g);
  }
  if (ph === 'callback' && over) { g.match.encore.locked = {}; return setPhase(g, 'write3', T.write3 * relaxed(g)); }
  if (ph === 'write3') {
    if (encoreLockedAll(g)) { if (!g.early) { g.early = t + T.ready * 1000 * SPEED; bump(g); } if (t >= g.early) return finishEncore(g); }
    if (over) return finishEncore(g);
  }
  if (ph === 'ballot') {
    const e = g.match.encore, voters = live(g).filter(id => e.choices.some(c => !c.authors.includes(id)));
    if (over || (voters.length && voters.every(v => e.ballots[v] && e.ballots[v].done))) return scoreBallot(g);
  }
}
setInterval(tick, 250).unref();

// ---------------------------------------------------------------- actions
function act(m) {
  const type = String(m.t || '');
  if ((type === 'create' || type === 'join' || type === 'profile') && m.name && words.isBad(m.name)) return { error: words.MSG };
  if (type === 'create') {
    const code = newCode(); if (!code) return { error: 'Server is busy. Try again.' };
    const g = { code, v: 1, touched: now(), players: {}, seats: [], host: null, phase: 'lobby', phaseEnd: null, match: null, paused: null,
      history: new Map(), histN: 0,
      settings: { audience: false, relaxed: false, moderation: false, names: 'sometimes', lastNames: 'sometimes', mode: 'builtin', mix: 50 } };
    rooms.set(code, g);
    const p = addPlayer(g, m.name, m.emoji, false);
    if (m._uid) p.uid = m._uid;
    return { code, id: p.id, token: p.token };
  }
  const g = rooms.get(String(m.code || '').toUpperCase());
  if (!g) return { error: 'That lobby doesn’t exist anymore. Check the code.' };
  if (type === 'join') {
    // rejoin with an existing seat
    if (m.token) { const p = Object.values(g.players).find(p => p.token === m.token); if (p && !p.kicked) { p.left = false; p.seen = now(); if (m._uid && !p.watcher) p.uid = m._uid; bump(g); return { code: g.code, id: p.id, token: p.token }; } }
    if (!m.watch && !clean(m.name, 18)) return { error: 'Type your name first.' };
    if (Object.keys(g.players).length > 60) return { error: 'This room is full.' };
    const p = addPlayer(g, m.watch ? (clean(m.name, 18) || 'Viewer') : m.name, m.emoji, !!m.watch);
    if (m._uid && !m.watch) p.uid = m._uid;
    if (m.watch) p.voter = !!m.vote;
    return { code: g.code, id: p.id, token: p.token };
  }
  const me = Object.values(g.players).find(p => p.token === m.token);
  if (!me || me.kicked) return { error: 'You’re not in this room. Join again.' };
  me.seen = now();
  const host = g.host === me.id, ph = g.phase;
  switch (type) {
    case 'leave': {
      me.left = true;
      if (ph === 'lobby') { g.seats = g.seats.filter(id => id !== me.id); delete g.players[me.id]; }
      bump(g); return {};
    }
    case 'profile': { // name, avatar, consent (consent can change anytime)
      if ('consent' in m) me.consent = !!m.consent;
      if (ph === 'lobby' || ph === 'awards') {
        if (m.name) me.name = uniqueName(g, m.name, me.id);
        if (isOutfit(m.emoji) || (EMOJI.includes(m.emoji) && !Object.values(g.players).some(p => p.id !== me.id && p.emoji === m.emoji))) me.emoji = m.emoji;
      }
      bump(g); return {};
    }
    case 'settings': {
      if (!host || ph !== 'lobby') return { error: 'Only the host can change settings in the lobby.' };
      const s = g.settings;
      if ('audience' in m) s.audience = !!m.audience;
      if ('relaxed' in m) s.relaxed = !!m.relaxed;
      if ('moderation' in m) s.moderation = !!m.moderation;
      if (['off', 'sometimes', 'often'].includes(m.names)) { s.names = m.names; if (m.names !== 'off') s.lastNames = m.names; }
      if (m.namesOn === true) s.names = s.lastNames || 'sometimes';
      if (m.namesOn === false) s.names = 'off';
      if (['builtin', 'mix', 'custom'].includes(m.mode)) s.mode = m.mode;
      if ([25, 50, 75].includes(+m.mix)) s.mix = +m.mix;
      bump(g); return {};
    }
    case 'kick': {
      if (!host) return { error: 'Only the host can remove players.' };
      const p = g.players[String(m.pid || '')]; if (!p || p.id === me.id) return {};
      p.left = true; p.kicked = true;
      if (ph === 'lobby') { g.seats = g.seats.filter(id => id !== p.id); delete g.players[p.id]; }
      bump(g); return {};
    }
    case 'start': {
      if (!host) return { error: 'Only the host can start the show.' };
      if (ph !== 'lobby') return {};
      const ids = seated(g);
      if (ids.length < MIN_PLAYERS) return { error: `You need at least ${MIN_PLAYERS} players to start.` };
      if (live(g).length < MIN_PLAYERS) return { error: `Waiting for players to reconnect. ${MIN_PLAYERS} need to be online.` };
      const short = shortage(g, m.custom);
      if (short) return { error: short };
      startMatch(g, m.custom); return {};
    }
    case 'skip': { if (host && ph === 'sound') { beginWriting(g, 1); } return {}; }
    case 'draft': case 'lock': case 'pass': {
      const r = ph === 'write1' ? 1 : ph === 'write2' ? 2 : 0;
      if (r) {
        const mt = (g.match.rounds[r] || []).find(x => x.id === m.mid && x.writers.includes(me.id));
        if (!mt || mt.locked[me.id]) return {};
        if (type === 'pass') { mt.passed[me.id] = true; mt.answers[me.id] = ''; mt.locked[me.id] = true; bump(g); return {}; }
        mt.answers[me.id] = clean(m.text, 90);
        if (type === 'lock') { if (!mt.answers[me.id]) return { error: 'Write something first, or pass this prompt.' }; mt.locked[me.id] = true; bump(g); }
        return {};
      }
      if (ph === 'write3' && seated(g).includes(me.id)) {
        const e = g.match.encore; if (e.locked[me.id]) return {};
        const text = clean(m.text, 100);
        if (type === 'pass') { e.answers[me.id] = ''; e.locked[me.id] = true; bump(g); return {}; }
        e.answers[me.id] = text;
        if (type === 'lock') {
          if (!text) return { error: 'Write something first, or pass.' };
          if (norm(text) === norm(e.seed.answer)) return { error: 'That’s the original joke. Write a new line!' };
          e.locked[me.id] = true; bump(g);
        }
      }
      return {};
    }
    case 'vote': {
      if (!/^face[12]$/.test(ph) || g.match.stage !== 'vote') return {};
      const mt = cur(g), [L, R] = mt.side ? [mt.writers[1], mt.writers[0]] : mt.writers;
      const side = m.side === 'A' ? L : m.side === 'B' ? R : null; // the page sends A (left) or B (right)
      if (!side) return {};
      if (eligibleVoters(g, mt).includes(me.id)) { mt.votes[me.id] = side; bump(g); return {}; }
      // spectators who arrived after this ballot opened can't join it
      if (me.watcher && me.voter && g.settings.audience && me.joined < g.match.stageStart) { mt.aud[me.id] = side; bump(g); }
      return {};
    }
    case 'ballot': {
      if (ph !== 'ballot') return {};
      const e = g.match.encore, okc = n => e.choices.some(c => c.n === n && !c.authors.includes(me.id));
      if (seated(g).includes(me.id)) {
        const first = okc(+m.first) ? +m.first : null, second = okc(+m.second) && +m.second !== first ? +m.second : null;
        e.ballots[me.id] = { first, second, done: !!m.done && !!first };
        bump(g);
      } else if (me.watcher && me.voter && g.settings.audience && okc(+m.fan)) { e.fan[me.id] = +m.fan; bump(g); }
      return {};
    }
    case 'hide': { // host moderation: hide a line (no names shown)
      if (!host || !g.match) return {};
      const [kind, mid, w] = [String(m.kind || ''), String(m.mid || ''), String(m.w || '')];
      if (kind === 'enc') { const e = g.match.encore; if (e) { e.removed = e.removed || {}; e.removed[w] = true; } }
      else { const mt = [...(g.match.rounds[1] || []), ...(g.match.rounds[2] || [])].find(x => x.id === mid); if (mt) mt.removed[w] = true; }
      bump(g); return {};
    }
    case 'publish': {
      if (!host) return {};
      if (ph === 'review1') startFaceoffs(g, 1); else if (ph === 'review2') startFaceoffs(g, 2); else if (ph === 'review3') buildBallot(g);
      return {};
    }
    case 'end': { if (host && g.match && g.paused && now() - g.paused.at >= T.pauseWait * 1000) endShow(g, 'The show ended early.'); return {}; }
    case 'again': { if (host && ph === 'awards') resetToLobby(g); return {}; }
  }
  return { error: 'Unknown action.' };
}

// ---------------------------------------------------------------- what each person sees
function view(g, me) {
  const t = now(), ph = g.phase, isSeat = seated(g).includes(me.id), isHost = g.host === me.id;
  const players = Object.values(g.players).filter(p => !p.left && (!p.watcher || p.id === me.id)).map(p => ({
    id: p.id, name: p.name, emoji: p.emoji, score: p.score, host: p.id === g.host, online: t - p.seen < 7000,
    seated: g.seats.includes(p.id), waiting: !!p.waiting,
  }));
  const out = { code: g.code, v: g.v, phase: ph, now: t, end: g.phaseEnd, paused: g.paused ? { since: g.paused.at, canEnd: isHost && t - g.paused.at >= T.pauseWait * 1000 } : null,
    me: { id: me.id, name: me.name, emoji: me.emoji, host: isHost, seated: isSeat, watcher: me.watcher, voter: !!me.voter, consent: me.consent, waiting: !!me.waiting },
    players, settings: g.settings, audienceCount: Object.values(g.players).filter(p => p.watcher && !p.left && t - p.seen < 7000).length,
    min: MIN_PLAYERS, max: MAX_SEATS, early: g.early };
  if (!g.match) return out;
  const M = g.match;
  if (/^write[12]$/.test(ph)) {
    const r = +ph[5], ms = M.rounds[r];
    out.ready = live(g).filter(id => myTasks(g, id, r).every(m => m.locked[id])).length; out.total = live(g).length;
    if (isSeat) out.tasks = myTasks(g, me.id, r).map(m => ({ mid: m.id, prompt: setupText(g, m), twist: m.card.twist, topic: m.card.topic, draft: m.answers[me.id] || '', locked: !!m.locked[me.id], passed: !!m.passed[me.id] }));
    out.round = r;
  }
  if (/^review[123]$/.test(ph) && isHost) {
    const r = +ph[6];
    out.review = r === 3 ? seated(g).filter(id => M.encore.answers[id]).map(id => ({ kind: 'enc', w: id, text: M.encore.answers[id], hidden: !!(M.encore.removed || {})[id] }))
      : shuffle(M.rounds[r].flatMap(m => m.writers.filter(w => m.answers[w]).map(w => ({ kind: 'm', mid: m.id, w, prompt: setupText(g, m), text: m.answers[w], hidden: !!m.removed[w] }))));
  }
  if (/^face[12]$/.test(ph)) {
    const m = cur(g); if (m) {
      const [a, b] = m.side ? [m.writers[1], m.writers[0]] : m.writers; // fixed left/right for everyone
      const st = M.stage, showAns = st !== 'read';
      const elig = eligibleVoters(g, m);
      const f = { prompt: setupText(g, m), twist: m.card.twist, stage: st, end: M.stageEnd, round: m.round, idx: M.idx + 1, of: M.order.length,
        A: showAns && valid(m, a) ? m.answers[a] : null, B: showAns && valid(m, b) ? m.answers[b] : null,
        role: m.writers.includes(me.id) ? 'writer' : elig.includes(me.id) ? 'voter' : (me.watcher && me.voter && g.settings.audience) ? 'audience' : 'watch',
        my: m.votes[me.id] === a ? 'A' : m.votes[me.id] === b ? 'B' : (m.aud[me.id] === a ? 'A' : m.aud[me.id] === b ? 'B' : null),
        ballots: Object.keys(m.votes).filter(v => elig.includes(v)).length, eligible: elig.length };
      if ((st === 'reveal' || st === 'quick') && m.result) {
        const r = m.result;
        f.result = { kind: r.kind, jar: r.jar, aud: r.aud === a ? 'A' : r.aud === b ? 'B' : null,
          A: { name: nm(g, a), emoji: (g.players[a] || {}).emoji, votes: r.votes[a] || 0, pts: r.pts[a] || 0, win: r.winner.includes(a) },
          B: { name: nm(g, b), emoji: (g.players[b] || {}).emoji, votes: r.votes[b] || 0, pts: r.pts[b] || 0, win: r.winner.includes(b) } };
        if (r.kind === 'same') { f.A = m.answers[a]; f.B = m.answers[b]; }
        if (r.kind === 'solo') { f.A = valid(m, a) ? m.answers[a] : null; f.B = valid(m, b) ? m.answers[b] : null; }
      }
      out.face = f;
    }
  }
  if (/^stand[12]|callback|awards/.test(ph) || ph === 'ballot') {
    out.standings = seated(g).map(id => ({ id, name: nm(g, id), emoji: g.players[id].emoji, score: g.players[id].score }))
      .sort((x, y) => y.score - x.score);
    if (/^stand[12]$/.test(ph)) {
      const r = +ph[5];
      out.gained = {}; for (const m of M.rounds[r]) if (m.result) for (const [id, p] of Object.entries(m.result.pts || {})) out.gained[id] = (out.gained[id] || 0) + p;
      out.round = r;
    }
  }
  if (M.encore && /callback|write3|review3|ballot|awards/.test(ph)) {
    const e = M.encore;
    out.encore = { seed: { prompt: e.seed.prompt, twist: e.seed.twist || '', answer: e.seed.answer, author: e.seed.author ? nm(g, e.seed.author) : null, house: !!e.seed.house }, follow: e.follow };
    if (ph === 'write3') {
      out.ready = live(g).filter(id => e.locked[id]).length; out.total = live(g).length;
      if (isSeat) out.encore.mine = { draft: e.answers[me.id] || '', locked: !!e.locked[me.id] };
    }
    if (ph === 'ballot' || ph === 'awards') {
      out.encore.choices = (e.choices || []).map(c => ({ n: c.n, text: c.text, mine: c.authors.includes(me.id),
        authors: ph === 'awards' ? c.authors.map(a => nm(g, a)) : undefined,
        stars: ph === 'awards' && e.result && e.result.stars ? e.result.stars[c.n] || 0 : undefined }));
      out.encore.ballot = e.ballots[me.id] || null; out.encore.fanPick = e.fan[me.id] || null;
      if (ph === 'ballot') { const voters = live(g).filter(id => e.choices.some(c => !c.authors.includes(id))); out.encore.done = voters.filter(v => e.ballots[v] && e.ballots[v].done).length; out.encore.voters = voters.length; }
      if (ph === 'awards' && e.result) out.encore.result = { pts: Object.fromEntries(Object.entries(e.result.pts || {}).map(([id, p]) => [nm(g, id), p])), single: !!e.result.single, fan: e.result.fan };
    }
  }
  if (ph === 'awards' && M.awards) {
    if (isSeat && M.payouts?.[me.id]) out.payout = M.payouts[me.id];
    const A = M.awards;
    out.awards = { winners: A.winners.map(id => ({ name: nm(g, id), emoji: g.players[id].emoji, score: g.players[id].score })),
      best: A.best ? { ...A.best, author: nm(g, A.best.author) } : null,
      comeback: A.comeback ? { name: nm(g, A.comeback.id), climb: A.comeback.climb } : null, note: M.endNote || null };
    // recap: every approved joke, authors revealed
    out.recap = [...(M.rounds[1] || []), ...(M.rounds[2] || [])].map(m => ({ mid: m.id, round: m.round, prompt: setupText(g, m), twist: m.card.twist,
      lines: m.writers.filter(w => valid(m, w) && !(m.reported || {})[w]).map(w => ({ w, name: nm(g, w), text: m.answers[w], pts: m.result && m.result.pts ? m.result.pts[w] || 0 : 0, win: !!(m.result && m.result.winner && m.result.winner.includes(w) && m.result.outright) })) }))
      .filter(x => x.lines.length);
  }
  return out;
}

function poll(q) {
  const g = rooms.get(String(q.get('code') || '').toUpperCase());
  if (!g) return { gone: true };
  const me = Object.values(g.players).find(p => p.token === q.get('tok'));
  if (!me || me.kicked) return { kicked: !!(me && me.kicked), gone: !me };
  me.seen = now(); if (me.left && !me.kicked) { me.left = false; bump(g); }
  return view(g, me);
}

module.exports = {
  setResultHook: fn => { resultHook = fn; },
  act, poll, has: code => rooms.has(String(code || '').toUpperCase()),
  setTakenCheck: fn => { isTakenElsewhere = fn; },
  _rooms: rooms, _builtCounts: () => ({ O: BUILT.O.length, T: BUILT.T.length, E: BUILT.E.length }),
};
