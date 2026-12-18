// Far Out: rare-answer trivia (original Squad Arcade game).
const crypto = require('crypto');
const accounts = require('./accounts');
const RAW = require('./farout-data');
let EXTRA = [];
try { EXTRA = require('./farout-extra'); } catch (e) { console.warn('farout-extra.js not found, using base answers only'); }
try { EXTRA = EXTRA.concat(require('./farout-more')); } catch (e) { console.warn('farout-more.js not found'); }
// Your own prompt file (for example one made with ChatGPT): farout-prompts.json, uploaded next to server.js.
// Format: [{"prompt":"Name a bird","answers":{"launchpad":["robin"],"low orbit":[],"moon":[],"mars":[],"deep space":[],"far out":["hoatzin"]}}, ...]
// ("q"/"a" with a list of 6 tiers also works.) Prompts that already exist get the new answers added on.
try {
  const fs = require('fs'), path = require('path'), f = path.join(__dirname, 'farout-prompts.json');
  if (fs.existsSync(f)) {
    const TN = ['launchpad', 'low orbit', 'moon', 'mars', 'deep space', 'far out'];
    let list = JSON.parse(fs.readFileSync(f, 'utf8')); if (!Array.isArray(list)) list = list.prompts || [];
    let n = 0;
    for (const p of list) {
      const q = String(p.prompt || p.q || '').trim(); const A = p.answers || p.a; if (!q || !A) continue;
      const tiers = Array.isArray(A) ? A : TN.map(t => A[t] || A[t.replace(' ', '_')] || A[t.replace(' ', '')] || []);
      const a = [0, 1, 2, 3, 4, 5].map(i => { const t = tiers[i] || []; return (Array.isArray(t) ? t : String(t).split(',')).map(w => String(w).replace(/,/g, ' ').trim().toLowerCase()).filter(Boolean).join(','); });
      EXTRA.push({ q, a }); n++;
    }
    console.log('farout-prompts.json: loaded ' + n + ' prompts');
  }
} catch (e) { console.warn('farout-prompts.json could not be read: ' + e.message); }
// General answers ("spider", "terrier", "lake") count, but only as Launchpad. Naming a specific kind scores more.
const GENERAL = {
  'Name an animal found in Australia': 'spider,snake,lizard,bird,shark,fish,frog,bat,jellyfish,parrot,turtle,whale,dolphin,seal,penguin,octopus,ant,mosquito,fly,rabbit,camel,horse,cow,sheep,fox,mouse,rat,owl,eagle,crab,eel,beetle,butterfly,cricket,scorpion,stingray,squid,starfish,worm,deer,goat,pig',
  'Name an animal that lives in the ocean': 'fish,crab,whale,coral,snail,worm,ray,turtle,seal,starfish,squid,clam,shell/shellfish,sea creature',
  'Name a dog breed': 'terrier,retriever,spaniel,hound,shepherd,mutt/mixed breed/mixed,sheepdog,setter,pointer,mastiff,collie,bulldog,doodle',
  'Name a fruit': 'berry/berries,melon,citrus',
  'Name a vegetable': 'beans/bean,greens,leafy greens,root vegetable,squash,pepper,onion,lettuce',
  'Name a bird': 'songbird,bird of prey,parrot,owl,duck,seabird,hawk,eagle',
  'Name an insect or bug': 'bug,beetle,fly,moth,ant,bee,worm',
  'Name a tree': 'evergreen,fruit tree,pine,palm,oak,maple',
  'Name a flower': 'wildflower,rose,lily,daisy',
  'Name a mammal that is not a pet': 'monkey,bear,deer,whale,ape,primate,rodent,antelope,big cat,cat,dog,mouse,rat,pig,goat,sheep',
  'Name a musical instrument': 'drum kit/drum set,bell,horn,string instrument,pipe,whistle',
  'Name a body of water (ocean, sea, lake or river)': 'ocean,lake,river,sea,pond,creek,stream,bay,gulf,lagoon,waterfall,canal',
  'Name a fish': 'shark,ray,eel,minnow,bass,trout',
  'Name an insect or bug ': '',
  'Name a dinosaur': 'raptor,sauropod,long neck,dino',
  'Name a type of cheese': 'blue cheese,soft cheese,hard cheese,goat cheese',
  'Name a type of sandwich': 'sub,wrap,melt,burger',
  'Name a shape': 'triangle,polygon,line',
  'Name a tree ': '',
};
// Merge extra answers into matching prompts; add brand-new prompts at the end.
for (const x of EXTRA) {
  const base = RAW.find(p => p.q === x.q);
  if (base) x.a.forEach((t, i) => { if (t) base.a[i] = (base.a[i] ? base.a[i] + ',' : '') + t; });
  else RAW.push({ q: x.q, a: x.a.slice() });
}
for (const [q, words] of Object.entries(GENERAL)) { const p = RAW.find(p => p.q === q.trim()); if (p && words) p.a[0] = words + (p.a[0] ? ',' + p.a[0] : ''); }

const TIERS = [
  { name: 'Launchpad', pts: 10 }, { name: 'Low Orbit', pts: 25 }, { name: 'Moon', pts: 45 },
  { name: 'Mars', pts: 65 }, { name: 'Deep Space', pts: 85 }, { name: 'Far Out', pts: 100 },
];
const DAILY_COUNT = 7, SECONDS = 25, GRACE = 4, STRIKES = 3;

// ---- answer matching ----
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/^(the|a|an) /, '');
const single = s => s.length > 3 && s.endsWith('s') && !s.endsWith('ss') ? s.slice(0, -1) : s;
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// Build lookup tables once. The first tier an answer appears in wins.
let PROMPTS = RAW.map(p => {
  const keys = new Map(), list = [];
  p.a.forEach((tierStr, tier) => tierStr.split(',').forEach(entry => {
    const names = entry.split('/').map(x => x.trim()).filter(Boolean);
    if (!names.length) return;
    if (names.some(n => keys.has(norm(n)))) return; // already listed in an earlier (more common) tier
    const ans = { display: names[0], tier, words: [] };
    for (const n of names) {
      for (const k of [norm(n), single(norm(n)), norm(n).replace(/ /g, '')]) if (k && !keys.has(k)) keys.set(k, ans);
      for (const w of norm(n).split(' ')) if (w.length >= 3) ans.words.push(w);
    }
    list.push(ans);
  }));
  // Words that point to exactly one answer, for partial names ("golden" -> golden retriever).
  const wordMap = new Map();
  for (const ans of list) for (const w of new Set(ans.words)) wordMap.set(w, wordMap.has(w) && wordMap.get(w) !== ans ? null : ans);
  return { q: p.q, keys, list, wordMap };
});

function grade(pi, raw) {
  const p = PROMPTS[pi], n = norm(raw);
  if (!n) return null;
  for (const k of [n, single(n), n.replace(/ /g, '')]) if (p.keys.has(k)) return p.keys.get(k);
  if (n.length < 3) return null;
  // Partial name that only fits one answer.
  // One word from inside a longer answer ("spider" in "funnel-web spider") counts as a general answer.
  const w = p.wordMap.get(n) || p.wordMap.get(single(n));
  if (w) return w.tier <= 1 ? w : { display: n, tier: 1 };
  // Short form at the start of exactly one answer ("lab" -> labrador).
  if (n.length >= 3) {
    const hits = new Set();
    for (const [k, ans] of p.keys) if (k.startsWith(n) && n.length >= Math.min(4, k.length - 1)) hits.add(ans);
    if (hits.size === 1) return [...hits][0];
  }
  if (n.length < 4) return null;
  // Forgive small typos: 1 letter for short words, 2 for long ones.
  let best = null, bestD = 9;
  for (const [k, ans] of p.keys) {
    const d = lev(n, k), limit = k.length >= 8 ? 2 : 1;
    if (d <= limit && d < bestD) { best = ans; bestD = d; }
  }
  if (best) return best;
  // Multi-word answers: allow a small typo in each word ("germen shepard").
  const nw = n.split(' ');
  if (nw.length > 1) {
    for (const [k, ans] of p.keys) {
      const kw = k.split(' ');
      if (kw.length !== nw.length) continue;
      let total = 0, ok = true;
      for (let i = 0; i < kw.length && ok; i++) { const d = lev(nw[i], kw[i]); if (d > (kw[i].length >= 6 ? 2 : kw[i].length >= 4 ? 1 : 0)) ok = false; total += d; }
      if (ok && total < bestD + 3) { best = ans; bestD = total - 3; }
    }
  }
  return best;
}
function rarePicks(pi, exclude) {
  const p = PROMPTS[pi];
  const pool = p.list.filter(a => a.tier >= 4 && a !== exclude);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, 3).map(a => a.display);
}

// ---- daily prompts (same for everyone; day changes at midnight New York time) ----
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
function dailyOrder(day) {
  const idx = PROMPTS.map((_, i) => i);
  let seed = crypto.createHash('sha256').update('far-out:' + day).digest().readUInt32LE(0);
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, DAILY_COUNT);
}

// ---- Big question bank (farout-bank.bin). If it's there, it replaces the older built-in prompts. ----
const BANK = require('./farout-bank');
let USE_BANK = false;
try { USE_BANK = BANK.load(); } catch (e) { console.warn('farout-bank.bin could not be read: ' + e.message); }
const isGrocery = c => /grocery/i.test(c);
// Pick 7 from different categories (no two grocery rounds). want = list of difficulties to try for, in order.
function pickSpread(order, want) {
  const out = [], cats = new Set();
  const ok = i => !cats.has(PROMPTS[i].cat) && !(isGrocery(PROMPTS[i].cat) && [...cats].some(isGrocery));
  for (const d of want) { const i = order.find(i => !out.includes(i) && PROMPTS[i].diff === d && ok(i)); if (i !== undefined) { out.push(i); cats.add(PROMPTS[i].cat); } }
  for (const i of order) { if (out.length >= DAILY_COUNT) break; if (!out.includes(i) && ok(i)) { out.push(i); cats.add(PROMPTS[i].cat); } }
  for (const i of order) { if (out.length >= DAILY_COUNT) break; if (!out.includes(i)) out.push(i); }
  return out;
}
let unlimitedOrder = null;
if (USE_BANK) {
  PROMPTS = BANK.info().map(p => ({ q: p.q, hint: p.hint, cat: p.cat, diff: p.diff, id: p.id }));
  grade = (pi, raw) => BANK.grade(pi, raw);
  rarePicks = (pi, exclude) => {
    const pool = BANK.answers(pi).list.filter(a => a.tier >= 4 && a !== exclude);
    const out = []; while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].display);
    return out;
  };
  // Daily: same 7 for everyone (New York date + bank version), 2 easy, 3 medium, 2 hard, all different categories.
  dailyOrder = day => {
    const idx = PROMPTS.map((_, i) => i);
    let seed = crypto.createHash('sha256').update('far-out:fo-bank-3:' + day).digest().readUInt32LE(0);
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return pickSpread(idx, ['Easy', 'Easy', 'Medium', 'Medium', 'Medium', 'Hard', 'Hard']).sort((a, b) => ['Easy', 'Medium', 'Hard'].indexOf(PROMPTS[a].diff) - ['Easy', 'Medium', 'Hard'].indexOf(PROMPTS[b].diff));
  };
  unlimitedOrder = (fresh, old) => pickSpread(fresh.concat(old), []);
  console.log('Far Out: using question bank with ' + PROMPTS.length + ' prompts');
}

// ---- runs (kept in memory while you play) ----
const runs = new Map();
setInterval(() => { const cut = Date.now() - 3600e3; for (const [k, r] of runs) if (r.started < cut) runs.delete(k); }, 600e3);
function nextUnlimited(run) {
  if (!run.bag.length) { run.bag = PROMPTS.map((_, i) => i).filter(i => !run.recent.includes(i)); }
  const j = Math.floor(Math.random() * run.bag.length);
  const pi = run.bag.splice(j, 1)[0];
  run.recent.push(pi); if (run.recent.length > 10) run.recent.shift();
  return pi;
}

async function dailyRow(user, day) {
  const [row] = await accounts.db('far_out_daily?select=score,answers&day=eq.' + day + '&user_id=eq.' + accounts.q(user.id));
  return row || null;
}

async function handle(route, body, user) {
  switch (route) {
    case 'status': {
      const day = today(), out = { day, accounts: accounts.enabled, count: DAILY_COUNT, seconds: SECONDS };
      if (accounts.enabled) {
        const fids = user ? await accounts.friendIds(user.id) : [];
        const circle = user ? [user.id, ...fids] : [];
        const inList = '&user_id=in.(' + circle.map(accounts.q).join(',') + ')';
        const [daily, best, fDaily, fBest] = await Promise.all([
          accounts.db('far_out_daily?select=user_id,name,score&day=eq.' + day + '&order=score.desc&limit=10'),
          accounts.db('far_out_best?select=user_id,name,best&order=best.desc&limit=10'),
          fids.length ? accounts.db('far_out_daily?select=user_id,name,score&day=eq.' + day + inList + '&order=score.desc&limit=20') : [],
          fids.length ? accounts.db('far_out_best?select=user_id,name,best' + inList + '&order=best.desc&limit=20') : [],
        ]);
        // Add each player's current name, username and avatar so boards can show pictures and link to profiles.
        const c = await accounts.cards([...daily, ...best, ...fDaily, ...fBest].map(r => r.user_id));
        const dress = rows => rows.map(r => ({ ...(c[r.user_id] || { name: r.name }), score: r.score, best: r.best, me: !!(user && r.user_id === user.id) }));
        out.dailyBoard = dress(daily); out.bestBoard = dress(best);
        if (fids.length) { out.friendsDaily = dress(fDaily); out.friendsBest = dress(fBest); }
        if (user) {
          const [mine, myBest] = await Promise.all([dailyRow(user, day), accounts.db('far_out_best?select=best&user_id=eq.' + accounts.q(user.id))]);
          out.played = mine ? { score: mine.score, answers: mine.answers } : null;
          // Daily streak: days in a row ending today (or yesterday, if today isn't played yet).
          const days = (await accounts.db('far_out_daily?select=day&user_id=eq.' + accounts.q(user.id) + '&order=day.desc&limit=400')).map(r => r.day);
          out.streak = streakOf(days, day);
          out.best = myBest[0] ? myBest[0].best : 0;
        }
      }
      return out;
    }
    case 'start': {
      const mode = body.mode === 'unlimited' ? 'unlimited' : 'daily', day = today();
      if (mode === 'daily' && user && accounts.enabled && await dailyRow(user, day)) return { error: 'You already played today\'s Daily. Come back tomorrow!' };
      const run = { id: crypto.randomBytes(12).toString('hex'), mode, day, user, started: Date.now(), score: 0, strikes: 0, results: [], bag: [], recent: [] };
      // Unlimited = same as the Daily (7 prompts) but random every time, and you can replay as much as you want.
      if (mode === 'daily') run.order = dailyOrder(day);
      else {
        // Skip prompts this player saw recently; if they've seen almost everything, allow repeats again.
        const seen = new Set(Array.isArray(body.recent) ? body.recent.slice(-80).map(String) : []);
        const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
        const fresh = shuffle(PROMPTS.map((_, i) => i).filter(i => !seen.has(PROMPTS[i].q)));
        const old = shuffle(PROMPTS.map((_, i) => i).filter(i => seen.has(PROMPTS[i].q)));
        run.order = unlimitedOrder ? unlimitedOrder(fresh, old) : fresh.concat(old).slice(0, DAILY_COUNT);
      }
      run.i = 0;
      run.cur = run.order[0];
      run.promptAt = Date.now();
      runs.set(run.id, run);
      return { run: run.id, mode, prompt: PROMPTS[run.cur].q, hint: PROMPTS[run.cur].hint || '', cat: PROMPTS[run.cur].cat || '', i: 0, total: DAILY_COUNT, seconds: SECONDS, strikes: STRIKES };
    }
    case 'ready': {
      // The rocket flight and result screen sit between questions; start this question's clock now.
      const run = runs.get(String(body.run || ''));
      if (run && !run.done && run.waiting && (body.i | 0) === run.i) { run.waiting = false; run.promptAt = Date.now(); }
      return { ok: true };
    }
    case 'answer': {
      const run = runs.get(String(body.run || ''));
      if (!run || run.done) return { error: 'That game ended. Start a new one.' };
      if ((body.i | 0) !== run.i) return { error: 'Out of sync. Start a new game.' };
      const late = Date.now() - run.promptAt > (SECONDS + GRACE) * 1000;
      const timedOut = late || !!body.timeout;
      const typed = String(body.answer || '').slice(0, 60);
      const ans = late ? null : (grade(run.cur, typed) || extraMatch(PROMPTS[run.cur].q, typed));
      // A typo match: don't score it yet. Put the corrected answer back in the box so they can confirm or change it.
      if (ans && ans.fuzzy && !timedOut) return { retry: true, reason: 'confirm', suggest: ans.display, i: run.i, score: run.score };
      // Not on the list (or blank) and time is left: just say no and let them try again.
      if (!ans && !timedOut) {
        if (typed.trim()) logMissed(PROMPTS[run.cur].q, typed);
        return { retry: true, reason: typed.trim() ? 'unknown' : 'blank', i: run.i, score: run.score };
      }
      const used = false;
      const tier = ans && !used ? ans.tier : -1;
      const pts = tier >= 0 ? TIERS[tier].pts : 0;
      run.score += pts;
      if (tier < 0) run.strikes++;
      run.results.push({ pi: run.cur, prompt: PROMPTS[run.cur].q, typed, answer: ans ? ans.display : null, tier, pts });
      const res = { tier, tierName: tier >= 0 ? TIERS[tier].name : null, pts, score: run.score, matched: ans ? ans.display : null,
        reason: ans ? null : 'time', strikes: run.strikes };
      run.i++;
      const over = run.i >= DAILY_COUNT;
      if (over) { run.done = true; res.done = true; res.summary = await finish(run); }
      else {
        run.cur = run.order[run.i];
        run.promptAt = Date.now();
        res.next = { prompt: PROMPTS[run.cur].q, hint: PROMPTS[run.cur].hint || '', cat: PROMPTS[run.cur].cat || '', i: run.i };
        run.waiting = true; // the clock restarts when the player actually sees the question (see 'ready')
      }
      return res;
    }
  }
  return { error: 'Unknown request.' };
}

function streakOf(days, today) {
  const set = new Set(days), d = new Date(today + 'T12:00:00Z');
  if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0; while (set.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}

// Extra answers added from the admin page (far_out_extra), checked when the main list doesn't know an answer.
let extras = new Map(), extrasAt = 0;
async function loadExtras(force) {
  if (!accounts.enabled || (!force && Date.now() - extrasAt < 60e3)) return;
  extrasAt = Date.now();
  try {
    const rows = await accounts.db('far_out_extra?select=prompt,answer,tier&limit=10000');
    const m = new Map();
    for (const r of rows) { const k = r.prompt; if (!m.has(k)) m.set(k, []); m.get(k).push({ key: norm(r.answer), display: r.answer, tier: r.tier }); }
    extras = m;
  } catch (e) { console.error('[Far Out] extras', e.message); }
}
setTimeout(() => loadExtras(true), 3000); setInterval(() => loadExtras(), 60e3).unref();
function extraMatch(prompt, typed) {
  const list = extras.get(prompt); if (!list) return null;
  const t = norm(typed); if (!t) return null;
  const hit = list.find(a => a.key === t || a.key === t.replace(/s$/, '') || a.key + 's' === t);
  return hit ? { display: hit.display, tier: hit.tier } : null;
}

// Answers we didn't recognize get saved so they can be reviewed and added to the lists.
const missedSeen = new Set();
function logMissed(prompt, typed) {
  const t = norm(typed).slice(0, 60), key = prompt + '|' + t;
  if (!t || missedSeen.has(key)) return;
  missedSeen.add(key); if (missedSeen.size > 5000) missedSeen.clear();
  if (!accounts.enabled) { console.log('[Far Out] not on list:', prompt, '->', t); return; }
  accounts.db('far_out_missed', { method: 'POST', prefer: 'return=minimal', body: { prompt, answer: t } }).catch(() => {});
}

async function finish(run) {
  const out = { score: run.score, mode: run.mode, results: run.results.map(r => ({ prompt: r.prompt, typed: r.typed, answer: r.answer, tier: r.tier, pts: r.pts })), saved: false };
  const result = { uid: run.user?.id, score: run.score, detail: { mode: run.mode, tiers: out.results.map(r => r.tier) } };
  out.payout = accounts.ticketReceipt('farout', result, 'farout-' + run.id);
  if (!run.user || !accounts.enabled) return out;
  const name = run.user.name || 'Player';
  try {
    if (run.mode === 'daily') {
      await accounts.db('far_out_daily', { method: 'POST', prefer: 'return=minimal',
        body: { day: run.day, user_id: run.user.id, name, score: run.score, answers: out.results.map(r => [r.answer, r.tier]) } });
      out.saved = true;
    }
    const [cur] = await accounts.db('far_out_best?select=best&user_id=eq.' + accounts.q(run.user.id));
    if (run.mode === 'unlimited' && (!cur || run.score > cur.best)) {
      await accounts.db('far_out_best?on_conflict=user_id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
        body: { user_id: run.user.id, name, best: run.score, updated_at: new Date().toISOString() } });
      out.newBest = true; out.saved = true;
    }
    out.best = Math.max(cur ? cur.best : 0, run.mode === 'unlimited' ? run.score : 0);
  } catch (e) {
    if (e.status === 409) out.already = true; else { console.error('Far Out save failed', e.message); out.saveError = true; }
  }
  if (!out.already) {
    const got = await accounts.recordResults('farout', [result], () => {
      out.payout.credited = out.payout.tickets > 0;
    }).catch(() => ({}));
    out.unlocked = got[run.user.id] || [];
  }
  return out;
}

module.exports = { handle, TIERS, PROMPTS, grade, today, _runs: runs, reloadExtras: () => loadExtras(true) };
