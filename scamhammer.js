// Scam & Hammer: a 3–8 player drawing + bluffing + live auction game for Squad Arcade (inspired by Bidiots).
// Plain Node.js, no packages. Rooms live in memory; phones and the TV poll /api/sh/poll about once a second.
// Rules follow Jackbox's Bidiots:
//  • Everyone draws 2 titles: one is secretly high value ($3,000–5,000), one low ($500–2,500). Nobody knows which, not even the artist.
//  • Everyone has a secret list of 3 other players' titles, marked "worth a lot" or "worth very little" (no exact numbers).
//  • Each auction, each bidder gets a different tip: who knows this painting's value, who's leading, who's broke, or useless chatter.
//  • Bids open at $400 and go up $100 or $200 at a time. The artist can't bid and earns 50% of the sale price as commission.
//  • After half the auctions everyone gets one screw: force another player to bid. Loans: $1,000 now, repay $1,500 (max 3).
//  • The true value is revealed right after each sale. Score = cash + value of art you own − loan repayments.
// Flow: Lobby → Draw → Auction (one lot at a time) → Final scores + awards → Play again.
const crypto = require('crypto');
const words = require('./wordfilter');

// ---------------------------------------------------------------- titles and values
// Each subject belongs to a category. Every match, the categories are shuffled into hot / warm / cool / cold,
// which sets each painting's hidden value. Tips talk about categories, so players have to work out what a drawing is.
const CATS = {
  animals: { name: 'ANIMALS', what: 'an animal', items: [['shark', 'a'], ['octopus', 'an'], ['penguin', 'a'], ['giraffe', 'a'], ['frog', 'a'], ['hamster', 'a'], ['crab', 'a'], ['owl', 'an'], ['snail', 'a'], ['flamingo', 'a'], ['goat', 'a'], ['raccoon', 'a'], ['walrus', 'a'], ['cat', 'a'], ['dog', 'a'], ['duck', 'a'], ['snake', 'a'], ['turtle', 'a'], ['bee', 'a'], ['cow', 'a']] },
  food: { name: 'FOOD', what: 'some food', items: [['pizza slice', 'a'], ['taco', 'a'], ['banana', 'a'], ['cupcake', 'a'], ['hot dog', 'a'], ['pineapple', 'a'], ['burrito', 'a'], ['pancake stack', 'a'], ['watermelon', 'a'], ['donut', 'a'], ['bowl of ramen', 'a'], ['cheeseburger', 'a'], ['carrot', 'a'], ['ice cream cone', 'an'], ['pickle', 'a'], ['waffle', 'a'], ['avocado', 'an'], ['egg', 'an'], ['pretzel', 'a'], ['lemon', 'a']] },
  vehicles: { name: 'VEHICLES', what: 'a vehicle', items: [['school bus', 'a'], ['submarine', 'a'], ['hot air balloon', 'a'], ['tractor', 'a'], ['canoe', 'a'], ['rocket', 'a'], ['monster truck', 'a'], ['helicopter', 'a'], ['tugboat', 'a'], ['scooter', 'a'], ['train', 'a'], ['bicycle', 'a'], ['ice cream truck', 'an'], ['pirate ship', 'a'], ['race car', 'a'], ['skateboard', 'a'], ['airplane', 'an'], ['taxi', 'a'], ['garbage truck', 'a'], ['unicycle', 'a']] },
  buildings: { name: 'BUILDINGS', what: 'a building', items: [['castle', 'a'], ['lighthouse', 'a'], ['igloo', 'an'], ['treehouse', 'a'], ['barn', 'a'], ['skyscraper', 'a'], ['pyramid', 'a'], ['windmill', 'a'], ['haunted house', 'a'], ['gas station', 'a'], ['doghouse', 'a'], ['tent', 'a'], ['church', 'a'], ['hospital', 'a'], ['school', 'a'], ['bakery', 'a'], ['tower', 'a'], ['bridge', 'a'], ['log cabin', 'a'], ['outhouse', 'an']] },
  nature: { name: 'NATURE', what: 'something from nature', items: [['volcano', 'a'], ['mountain', 'a'], ['waterfall', 'a'], ['cactus', 'a'], ['rainbow', 'a'], ['tornado', 'a'], ['palm tree', 'a'], ['cloud', 'a'], ['sunflower', 'a'], ['island', 'an'], ['iceberg', 'an'], ['mushroom', 'a'], ['snowman', 'a'], ['moon', 'a'], ['lightning bolt', 'a'], ['rose', 'a'], ['puddle', 'a'], ['pine tree', 'a'], ['sun', 'a'], ['rock', 'a']] },
  monsters: { name: 'MONSTERS', what: 'a monster or creature', items: [['dragon', 'a'], ['ghost', 'a'], ['robot', 'a'], ['alien', 'an'], ['zombie', 'a'], ['vampire', 'a'], ['mermaid', 'a'], ['unicorn', 'a'], ['bigfoot', 'a'], ['wizard', 'a'], ['mummy', 'a'], ['yeti', 'a'], ['sea monster', 'a'], ['goblin', 'a'], ['cyclops', 'a'], ['werewolf', 'a'], ['fairy', 'a'], ['troll', 'a'], ['ninja', 'a'], ['pirate', 'a']] },
  house: { name: 'HOUSEHOLD STUFF', what: 'something from around the house', items: [['toaster', 'a'], ['couch', 'a'], ['lamp', 'a'], ['toilet', 'a'], ['bathtub', 'a'], ['alarm clock', 'an'], ['vacuum', 'a'], ['refrigerator', 'a'], ['umbrella', 'an'], ['teapot', 'a'], ['sock', 'a'], ['toothbrush', 'a'], ['rubber duck', 'a'], ['microwave', 'a'], ['bed', 'a'], ['chair', 'a'], ['television', 'a'], ['washing machine', 'a'], ['backpack', 'a'], ['candle', 'a']] },
  sports: { name: 'SPORTS & GAMES', what: 'something from sports or games', items: [['soccer ball', 'a'], ['trophy', 'a'], ['bowling pin', 'a'], ['basketball hoop', 'a'], ['tennis racket', 'a'], ['boxing glove', 'a'], ['chess piece', 'a'], ['surfboard', 'a'], ['football', 'a'], ['hockey stick', 'a'], ['dice', 'a pair of'], ['baseball bat', 'a'], ['video game controller', 'a'], ['kite', 'a'], ['golf ball', 'a'], ['medal', 'a'], ['jump rope', 'a'], ['dartboard', 'a'], ['skis', 'a pair of'], ['yo-yo', 'a']] },
};
const CAT_KEYS = Object.keys(CATS);
const BEFORE = ['very tired', 'haunted', 'tiny', 'suspicious', 'fancy', 'grumpy', 'sleepy', 'royal', 'nervous', 'melting', 'dancing', 'baby', 'giant', 'sad', 'famous', 'sneaky', 'frozen', 'rich', 'lost', 'brave', 'lonely', 'cursed', 'retired', 'confused', 'proud', 'hungry', 'upside-down', 'flying', 'sparkly', 'angry', 'buff', 'ancient', 'shy', 'evil', 'heroic', 'sweaty', 'elegant', 'jealous', 'sunburned', 'exhausted'];
const AFTER = ['on vacation', 'at the dentist', 'in love', 'wearing a crown', 'lifting weights', 'at its birthday party', 'stuck in traffic', 'at the beach', 'taking a selfie', 'in a snowstorm', 'on the moon', 'playing guitar', 'in jail', 'at a job interview', 'wearing sunglasses', 'on fire', 'in the rain', 'getting married', 'at the gym', 'riding a horse', 'reading a book', 'in a tuxedo', 'doing homework', 'at the disco', 'with a mustache'];
const article = w => /^[aeiou]/i.test(w) ? 'an' : 'a';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function makeTitle(subject) {
  const [word, art] = subject;
  if (Math.random() < 0.5) {
    const adj = pick(BEFORE);
    return cap(art === 'a pair of' ? `a pair of ${adj} ${word}` : `${article(adj)} ${adj} ${word}`);
  }
  return cap(`${art} ${word} ${pick(AFTER)}`);
}
const HIGH = [3000, 5000], LOW = [500, 2500];
const roll = ([a, b]) => Math.round((a + Math.random() * (b - a)) / 100) * 100;

// ---------------------------------------------------------------- tuning
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const EMOJI = ['🐶', '🐱', '🦊', '🐼', '🐸', '🐵', '🦁', '🐯', '🐨', '🐷', '🐙', '🦄', '🐧', '🦖', '🐝', '🦉'];
const MAX_SEATS = 8, MIN_PLAYERS = 3;
const START_CASH = 3000, LOAN = 1000, LOAN_COST = 1500, MAX_LOANS = 3, STEP = 100, OPEN_BID = 400, COMMISSION = 0.5;
const T = { // seconds
  intro: 5, quiet: 5, going: 2.4, sold: 5, nosale: 3.5, reveal: 5, scores: 0, pauseWait: 45, hostGone: 15, ready: 2,
};
const DRAW_TIMES = [120, 180, 240]; // seconds for both drawings
const SPEED = process.env.SH_FAST ? (+process.env.SH_FAST < 1 ? +process.env.SH_FAST : 0.08) : 1; // test-only: run faster
const MAX_ART = 450000; // bytes of a drawing (data URL)
const UPLOAD_GRACE = 1800; // real ms for the last stroke to reach us after clients freeze
// Only the latest work in progress per canvas. Do not feed every brush change
// into the room's permanent image store. Reconnecting clients can reseed it.
const drafts = new WeakMap();

const rooms = new Map();
const now = () => Date.now();
const clean = (s, n) => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const tok = () => crypto.randomBytes(12).toString('hex');
const nm = (g, id) => (g.players[id] ? g.players[id].name : 'Someone');
const money = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

let resultHook = null; // server.js: saves results for logged-in players
let isTakenElsewhere = () => false;
function newCode() {
  for (let n = 0; n < 500; n++) {
    let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)];
    if (!rooms.has(c) && !isTakenElsewhere(c)) return c;
  }
  return null;
}
const bump = g => { g.v++; g.touched = now(); };
function setPhase(g, phase, secs) { g.phase = phase; g.phaseStart = now(); g.phaseEnd = secs == null ? null : now() + secs * 1000 * SPEED; g.early = null; bump(g); }
const connected = (g, id) => g.players[id] && !g.players[id].left && now() - g.players[id].seen < 7000;
const seated = g => g.seats.filter(id => g.players[id] && !g.players[id].left);
const live = g => seated(g).filter(id => connected(g, id));

// ---------------------------------------------------------------- Ritz the auctioneer
const LINES = {
  open: ['I’d hang this in my office. If I had an office.', 'Feast your eyes, people. Then open your wallets.', 'A rare piece. Possibly the only one. Thankfully.', 'Our next lot comes straight from a very private collection. Their fridge.', 'Bold. Fearless. Slightly smudged.', 'The artist calls this a masterpiece. Legally, I can too.', 'Museums have called about this one. Wrong number, but still.', 'Look at that brushwork. Somebody definitely held a brush.', 'Let’s start the bidding before anyone looks too closely.', 'This one speaks to me. Mostly it says “please buy me.”'],
  bid: ['Now we’re talking!', 'Do I hear more?', 'Ooh, a collector!', 'The room is heating up!', 'Somebody’s feeling rich.', 'Bold move!'],
  sold: ['Sold! Keep the receipt.', 'Sold! No refunds, no regrets. Mostly regrets.', 'Sold! A fine addition to somebody’s garage.', 'Sold! The paint is barely dry.', 'Sold! I’ll let you explain this one.', 'Sold! Wrap it up before it changes its mind.'],
  nosale: ['No takers? Back to the storage closet.', 'Nobody? The artist keeps it. Brave.', 'The silence is deafening. The artist keeps their art.'],
  big: ['I owe that painting an apology.', 'Somebody just got rich off a doodle.', 'I knew it was special. I said nothing, but I knew.', 'Worth every penny. And then some.'],
  bust: ['Oof. That’s going to sting.', 'I hope you like it, because nobody else will.', 'Somebody got scammed. Beautifully.', 'Ah. The paint was the expensive part.'],
  even: ['Fair price. How boring.', 'About right. I’m almost disappointed.'],
  unsold: ['Nobody bought it, so it stays with the artist.'],
};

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
  const p = { id, token: t, name: uniqueName(g, name), emoji: em, joined: now(), seen: now(), left: false, watcher: !!watch, cash: 0, loans: 0 };
  g.players[id] = p;
  if (!watch && g.phase === 'lobby' && seated(g).length < MAX_SEATS) g.seats.push(id);
  else if (!watch) p.waiting = true;
  if (!g.host || !g.players[g.host] || g.players[g.host].left) { if (!watch) g.host = id; }
  bump(g);
  return p;
}

// ---------------------------------------------------------------- match setup
function startMatch(g) {
  const ids = seated(g);
  const usedSubjects = new Set(), lots = [];
  for (const id of ids) {
    const cats = shuffle(CAT_KEYS.slice()).slice(0, 2), highFirst = Math.random() < 0.5;
    cats.forEach((cat, k) => {
      const sub = shuffle(CATS[cat].items.slice()).find(s => !usedSubjects.has(s[0]));
      usedSubjects.add(sub[0]);
      const high = (k === 0) === highFirst;
      lots.push({ id: 'L' + lots.length + tok().slice(0, 4), artist: id, cat, title: makeTitle(sub), high: 0, isHigh: high, value: roll(high ? HIGH : LOW),
        art: null, artV: 0, price: 0, owner: null, leader: null, bids: [], tips: {}, forced: null });
    });
  }
  // Secret lists: 3 titles by other artists, usually 2 valuable + 1 nearly worthless.
  for (const id of ids) {
    const others = shuffle(lots.filter(l => l.artist !== id));
    const hi = others.filter(l => l.isHigh), lo = others.filter(l => !l.isHigh);
    const nHi = Math.random() < 0.7 ? 2 : (Math.random() < 0.5 ? 3 : 1);
    const list = hi.slice(0, nHi).concat(lo.slice(0, 3 - Math.min(nHi, hi.length)));
    g.players[id].intel = shuffle(list.slice(0, 3)).map(l => l.id);
  }
  // auction order: shuffled, never the same artist twice in a row if we can help it
  let order = shuffle(lots.map((_, i) => i));
  for (let k = 0; k < 30; k++) {
    let bad = -1; for (let i = 1; i < order.length; i++) if (lots[order[i]].artist === lots[order[i - 1]].artist) { bad = i; break; }
    if (bad < 0) break;
    const j = Math.floor(Math.random() * order.length); [order[bad], order[j]] = [order[j], order[bad]];
  }
  for (const id of ids) { const p = g.players[id]; p.cash = START_CASH; p.loans = 0; p.notes = []; p.screw = false; }
  g.match = { lots, screwsAt: Math.floor(lots.length / 2), screwsGiven: false, order, idx: -1, stage: null, stageEnd: null, line: '', reveal: -1, awards: null, endNote: null, players: ids.slice() };
  setPhase(g, 'draw', DRAW_TIMES[g.settings.drawTime] || 180);
}
const myLots = (g, id) => g.match.lots.filter(l => l.artist === id);
const doneDrawing = (g, id) => myLots(g, id).every(l => l.art);

function closeStudio(g) {
  for (const L of g.match.lots) {
    const draft = drafts.get(L);
    if (!L.art && draft) { L.art = draft.data; L.artV++; }
    drafts.delete(L);
  }
  nextLot(g);
}

// ---------------------------------------------------------------- auction
function lot(g) { return g.match.lots[g.match.order[g.match.idx]]; }
function stage(g, s, secs) { const M = g.match; M.stage = s; M.stageStart = now(); M.stageEnd = secs == null ? null : now() + secs * 1000 * SPEED; bump(g); }
function nextLot(g) {
  const M = g.match;
  M.idx++;
  if (M.idx >= M.order.length) return finishMatch(g);
  if (!M.screwsGiven && M.idx >= M.screwsAt) { // halfway: everyone gets one screw
    M.screwsGiven = true;
    for (const id of M.players) if (g.players[id]) g.players[id].screw = true;
  }
  const L = lot(g);
  L.high = 0; L.leader = null; L.bids = []; L.forced = null;
  dealTips(g, L);
  M.line = pick(LINES.open);
  if (g.phase !== 'auction') setPhase(g, 'auction', null);
  stage(g, 'intro', T.intro);
}
// Rough net worth so far (cash + value of art bought − loan repayments); only used for tips.
const worth = (g, id) => { const p = g.players[id]; return p.cash + g.match.lots.filter(l => l.owner === id).reduce((s, l) => s + l.value, 0) - p.loans * LOAN_COST; };
const CHATTER = [
  'Ritz had a big lunch. He wants this auction over quickly.',
  'The frame on this one is worth more than the frame on the last one. Probably.',
  'Somebody in this room sneezed on a painting earlier. Nobody saw who.',
  'Ritz’s cousin once paid $9,000 for a drawing of a sandwich. He regrets nothing.',
  'Art critics agree this painting exists.',
  'There’s a rumor going around. It’s not about this painting.',
  'Ritz says trust your gut. Ritz’s gut is mostly snacks.',
  'Paintings with frames sell for more than paintings without frames. This one has a frame.',
  'Nobody has ever regretted buying art. That’s not true, but it sounds nice.',
  'The artist was very focused while drawing this. Or very confused.',
];
function tipFor(g, L, me) {
  const M = g.match, ids = M.players.filter(id => g.players[id] && !g.players[id].left && id !== me);
  const knowers = ids.filter(id => id !== L.artist && (g.players[id].intel || []).includes(L.id));
  const r = Math.random();
  if (r < 0.45) {
    if (knowers.length) return `Psst… ${nm(g, pick(knowers))} knows what this painting is worth.`;
    if (Math.random() < 0.5) return 'Psst… nobody else here has inside info on this one.';
  }
  if (r < 0.62 && ids.length) {
    const lead = M.players.filter(id => g.players[id]).sort((a, b) => worth(g, b) - worth(g, a))[0];
    return lead === me ? 'Word is you’re in the lead right now. Careful.' : `${nm(g, lead)} is in the lead right now.`;
  }
  if (r < 0.8 && ids.length) {
    const byCash = ids.slice().sort((a, b) => g.players[a].cash - g.players[b].cash);
    return Math.random() < 0.5 ? `${nm(g, byCash[0])} is running low on cash.` : `${nm(g, byCash[byCash.length - 1])} has the most cash to spend.`;
  }
  return pick(CHATTER);
}
function dealTips(g, L) {
  for (const id of live(g).filter(id => id !== L.artist && g.match.players.includes(id))) {
    const text = tipFor(g, L, id);
    L.tips[id] = text;
    const p = g.players[id]; p.notes = (p.notes || []).concat([{ lot: g.match.idx + 1, text }]).slice(-30);
  }
}
// Countdown is measured from the last bid (or from when bidding opened).
function countdown(g) {
  const M = g.match, L = lot(g), from = L.bids.length ? L.bids[L.bids.length - 1].at : M.stageStart;
  const el = (now() - from) / 1000 / SPEED;
  if (el < T.quiet) return { step: 0, el };
  if (el < T.quiet + T.going) return { step: 1, el };
  if (el < T.quiet + 2 * T.going) return { step: 2, el };
  return { step: 3, el };
}
function closeLot(g) {
  const L = lot(g), M = g.match;
  if (L.leader && g.players[L.leader]) {
    const buyer = g.players[L.leader], artist = g.players[L.artist];
    buyer.cash -= L.high; if (artist) artist.cash += Math.round(L.high * COMMISSION / 50) * 50;
    L.owner = L.leader; L.price = L.high;
    M.line = pick(LINES.sold);
    stage(g, 'sold', T.sold);
  } else {
    L.owner = null; L.price = 0; L.unsold = true;
    M.line = pick(LINES.nosale);
    stage(g, 'nosale', T.nosale);
  }
}
function placeBid(g, me, amount) {
  const M = g.match;
  if (g.phase !== 'auction' || M.stage !== 'bid') return { error: 'Bidding isn’t open right now.' };
  const L = lot(g);
  if (L.artist === me.id) return { error: 'You can’t bid on your own painting.' };
  amount = Math.round(+amount / STEP) * STEP;
  const allowed = bidOptions(L);
  if (!allowed.includes(amount)) return { error: amount <= L.high ? 'Someone already bid that. Try higher.' : 'Bids go up $100 or $200 at a time.', high: L.high };
  if (amount > me.cash) return { error: `You only have ${money(me.cash)}. Take a loan for more cash.`, need: amount - me.cash };
  if (L.leader === me.id) return { error: 'You’re already the high bidder.' };
  L.high = amount; L.leader = me.id; L.forced = null; L.bids.push({ id: me.id, amount, at: now() });
  if (Math.random() < 0.35) M.line = pick(LINES.bid);
  bump(g);
  return { ok: true };
}

// The opening bid is $400; after that you can raise by $100 or $200 (on the opening bid you can also jump to $500 or $600).
function bidOptions(L) { return L.high ? [L.high + STEP, L.high + 2 * STEP] : [OPEN_BID, OPEN_BID + STEP, OPEN_BID + 2 * STEP]; }
// Screw: force another player to bid the next step. Wasted if they can't afford it.
function screw(g, me, targetId) {
  const M = g.match;
  if (g.phase !== 'auction' || M.stage !== 'bid') return { error: 'You can only use your screw while bidding is open.' };
  if (!M.players.includes(me.id)) return { error: 'You’re not in this auction.' };
  if (!me.screw) return { error: M.screwsGiven ? 'You already used your screw.' : 'Screws unlock halfway through the auction.' };
  const L = lot(g);
  if (L.forced === me.id && L.leader === me.id) return { error: 'You got screwed! You can’t screw anyone until someone else bids.' };
  const t = g.players[targetId];
  if (!t || !M.players.includes(targetId) || t.left) return { error: 'Pick another player.' };
  if (targetId === me.id) return { error: 'You can’t screw yourself. Well, not like this.' };
  if (targetId === L.artist) return { error: 'The artist can’t bid on their own painting.' };
  if (targetId === L.leader) return { error: `${t.name} is already the high bidder.` };
  me.screw = false;
  const amount = bidOptions(L)[0];
  if (t.cash < amount) { M.line = `${me.name} tried to screw ${t.name}, but ${t.name} can’t afford it! Screw wasted.`; bump(g); return { ok: true, wasted: true }; }
  L.high = amount; L.leader = targetId; L.forced = targetId; L.bids.push({ id: targetId, amount, at: now(), screwedBy: me.id });
  M.line = `🔩 ${me.name} screwed ${t.name} into bidding ${money(amount)}!`;
  bump(g);
  return { ok: true };
}

// ---------------------------------------------------------------- reveal + scores
function beginReveal(g) {
  const M = g.match;
  M.reveal = 0; M.revealOrder = M.order.slice();
  setPhase(g, 'reveal', null);
  revealLine(g);
  stage(g, 'reveal', T.reveal);
}
function revealLine(g) {
  const M = g.match, L = M.lots[M.revealOrder[M.reveal]];
  if (!L) return;
  if (L.unsold) M.line = pick(LINES.unsold);
  else { const d = L.value - L.price; M.line = d >= 1000 ? pick(LINES.big) : d <= -1000 ? pick(LINES.bust) : pick(LINES.even); }
}
function totals(g) {
  const M = g.match;
  return M.players.filter(id => g.players[id]).map(id => {
    const p = g.players[id], owned = M.lots.filter(l => l.owner === id);
    const art = owned.reduce((s, l) => s + l.value, 0);
    return { id, name: p.name, emoji: p.emoji, cash: p.cash, art, loans: p.loans, debt: p.loans * LOAN_COST, score: p.cash + art - p.loans * LOAN_COST, owned: owned.length };
  }).sort((a, b) => b.score - a.score);
}
function finishMatch(g, why) {
  const M = g.match;
  if (M.reveal < 0) { M.reveal = M.order.length; M.revealOrder = M.order.slice(); }
  const sold = M.lots.filter(l => !l.unsold && l.owner && l.price);
  const scam = sold.map(l => ({ l, d: l.price - l.value })).filter(x => x.d > 0).sort((a, b) => b.d - a.d)[0];
  const worst = sold.map(l => ({ l, d: l.value - l.price })).filter(x => x.d < 0).sort((a, b) => a.d - b.d)[0];
  const steal = sold.map(l => ({ l, d: l.value - l.price })).filter(x => x.d > 0).sort((a, b) => b.d - a.d)[0];
  const tot = totals(g);
  const debtor = tot.filter(x => x.loans > 0).sort((a, b) => b.loans - a.loans)[0];
  const A = [];
  if (scam) A.push({ key: 'scam', title: 'Biggest Scam', who: nm(g, scam.l.artist), text: `Sold “${scam.l.title}” for ${money(scam.l.price)}. It was worth ${money(scam.l.value)}.`, lot: scam.l.id });
  if (worst) A.push({ key: 'worst', title: 'Worst Investment', who: nm(g, worst.l.owner), text: `Paid ${money(worst.l.price)} for “${worst.l.title}”, worth ${money(worst.l.value)}.`, lot: worst.l.id });
  if (steal) A.push({ key: 'steal', title: 'Steal of the Night', who: nm(g, steal.l.owner), text: `Got “${steal.l.title}” for ${money(steal.l.price)}. It was worth ${money(steal.l.value)}.`, lot: steal.l.id });
  if (debtor) A.push({ key: 'loan', title: 'Loan Shark Bait', who: debtor.name, text: `Took ${debtor.loans} loan${debtor.loans > 1 ? 's' : ''} and owes ${money(debtor.debt)}.` });
  if (resultHook && !why && !M.resultsStarted) {
    M.resultsStarted = true;
    const rows = tot.map((x, i) => {
      const p = g.players[x.id];
      const scams = M.lots.filter(l => l.artist === x.id && !l.unsold && l.price).map(l => l.price - l.value);
      const steals = M.lots.filter(l => l.owner === x.id && !l.unsold && l.price).map(l => l.value - l.price);
      return { seat: x.id, uid: p && p.uid, place: 1 + tot.filter(y => y.score > x.score).length, players: tot.length, score: x.score, won: i === 0 || x.score === tot[0].score,
        detail: { bestScam: Math.max(0, ...scams), bestSteal: Math.max(0, ...steals), loans: x.loans } };
    }).filter(row => !g.players[row.seat].left);
    resultHook(rows, payouts => {
      if (g.match === M) { M.payouts = payouts; bump(g); }
    }).catch(() => {});
  }
  M.awards = A; M.final = tot; M.endNote = why || null; M.line = tot[0] ? `${tot[0].name} leaves the richest. Congratulations, you magnificent swindler.` : '';
  setPhase(g, 'final', null);
}
function resetToLobby(g) {
  for (const p of Object.values(g.players)) { p.cash = 0; p.loans = 0; p.notes = []; if (p.waiting && !p.left && !p.watcher && seated(g).length < MAX_SEATS) { g.seats.push(p.id); p.waiting = false; } }
  g.seats = g.seats.filter(id => g.players[id] && !g.players[id].left);
  g.match = null; g.paused = null;
  setPhase(g, 'lobby', null);
}

// ---------------------------------------------------------------- clock
function tick() {
  const t = now();
  for (const [code, g] of rooms) {
    if (t - g.touched > 3 * 3600e3) { rooms.delete(code); continue; }
    const h = g.players[g.host];
    if (!h || h.left || t - h.seen > T.hostGone * 1000) {
      const next = Object.values(g.players).filter(p => !p.left && !p.watcher && t - p.seen < 7000).sort((a, b) => a.joined - b.joined)[0];
      if (next && next.id !== g.host) { g.host = next.id; bump(g); }
    }
    if (g.phase === 'lobby' || g.phase === 'final' || !g.match) continue;
    if (live(g).length < MIN_PLAYERS) {
      if (!g.paused) { g.paused = { at: t, left: g.phaseEnd ? g.phaseEnd - t : null, stageLeft: g.match.stageEnd ? g.match.stageEnd - t : null }; bump(g); }
      continue;
    } else if (g.paused) {
      const gap = t - g.paused.at;
      if (g.paused.left != null) g.phaseEnd = t + g.paused.left;
      if (g.paused.stageLeft != null) g.match.stageEnd = t + g.paused.stageLeft;
      if (g.phase === 'auction' && g.match.stage === 'bid') { const L = lot(g); if (L.bids.length) L.bids[L.bids.length - 1].at += gap; else g.match.stageStart += gap; }
      g.paused = null; bump(g);
    }
    advance(g, t);
  }
}
function advance(g, t) {
  const M = g.match;
  if (g.phase === 'draw') {
    const all = live(g).every(id => doneDrawing(g, id));
    if (all) { if (!g.early) { g.early = t + T.ready * 1000 * SPEED; bump(g); } if (t >= g.early) return closeStudio(g); }
    else if (g.early) { g.early = null; bump(g); }
    if (g.phaseEnd && t >= g.phaseEnd + UPLOAD_GRACE) return closeStudio(g);
    return;
  }
  if (g.phase === 'auction') {
    const over = M.stageEnd && t >= M.stageEnd;
    if (M.stage === 'intro' && over) { stage(g, 'bid', null); return; }
    if (M.stage === 'bid') {
      const c = countdown(g);
      if (c.step !== M.step) { M.step = c.step; bump(g); }
      if (c.step >= 3) closeLot(g);
      return;
    }
    if ((M.stage === 'sold' || M.stage === 'nosale') && over) return nextLot(g);
    return;
  }
  if (g.phase === 'reveal' && M.stageEnd && t >= M.stageEnd) {
    M.reveal++;
    if (M.reveal >= M.revealOrder.length) return finishMatch(g);
    revealLine(g); stage(g, 'reveal', T.reveal);
  }
}
setInterval(tick, 200).unref();

// ---------------------------------------------------------------- actions
function act(m) {
  const type = String(m.t || '');
  if ((type === 'create' || type === 'join' || type === 'profile') && m.name && words.isBad(m.name)) return { error: words.MSG };
  if (type === 'create') {
    if (!clean(m.name, 18)) return { error: 'Type your name first.' };
    const code = newCode(); if (!code) return { error: 'Server is busy. Try again.' };
    const g = { code, v: 1, touched: now(), players: {}, seats: [], host: null, phase: 'lobby', phaseEnd: null, match: null, paused: null, settings: { drawTime: 1 } };
    rooms.set(code, g);
    const p = addPlayer(g, m.name, m.emoji, false);
    if (m._uid) p.uid = m._uid;
    return { code, id: p.id, token: p.token };
  }
  const g = rooms.get(String(m.code || '').toUpperCase());
  if (!g) return { error: 'That lobby doesn’t exist anymore. Check the code.' };
  if (type === 'join') {
    if (m.token) { const p = Object.values(g.players).find(p => p.token === m.token); if (p && !p.kicked) { p.left = false; p.seen = now(); if (m._uid && !p.watcher) p.uid = m._uid; bump(g); return { code: g.code, id: p.id, token: p.token }; } }
    if (!m.watch && !clean(m.name, 18)) return { error: 'Type your name first.' };
    if (Object.keys(g.players).length > 60) return { error: 'This room is full.' };
    const p = addPlayer(g, m.watch ? (clean(m.name, 18) || 'TV') : m.name, m.emoji, !!m.watch);
    if (m._uid && !m.watch) p.uid = m._uid;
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
    case 'profile': {
      if (ph === 'lobby' || ph === 'final') {
        if (m.name) me.name = uniqueName(g, m.name, me.id);
        if (isOutfit(m.emoji) || (EMOJI.includes(m.emoji) && !Object.values(g.players).some(p => p.id !== me.id && p.emoji === m.emoji))) me.emoji = m.emoji;
      }
      bump(g); return {};
    }
    case 'settings': {
      if (!host || ph !== 'lobby') return {};
      if ([0, 1, 2].includes(m.drawTime)) g.settings.drawTime = m.drawTime;
      bump(g); return {};
    }
    case 'kick': {
      if (!host || ph !== 'lobby') return {};
      const p = g.players[m.id]; if (!p || p.id === me.id) return {};
      p.kicked = true; p.left = true; g.seats = g.seats.filter(id => id !== p.id); bump(g); return {};
    }
    case 'start': {
      if (!host || ph !== 'lobby') return {};
      if (live(g).length < MIN_PLAYERS) return { error: `You need at least ${MIN_PLAYERS} players.` };
      g.seats = live(g).slice(0, MAX_SEATS);
      startMatch(g); return {};
    }
    case 'restore':
    case 'draft':
    case 'art': {
      if (ph !== 'draw' || (g.paused?.at ?? now()) >= g.phaseEnd + UPLOAD_GRACE) return { error: 'Drawing time is over.' };
      const L = g.match.lots.find(l => l.id === m.lot && l.artist === me.id);
      if (!L || me.left) return { error: 'That isn’t your painting.' };
      if (L.art) return { error: 'That painting is already finished.' };
      const prior = drafts.get(L);
      if (type === 'restore') return { ok: true, rev: prior?.rev || 0, data: prior?.data || null };
      // Older clients sent an unversioned finish action. Preserve that shortcut.
      const rev = type === 'art' && m.rev == null ? (prior?.rev || 0) + 1 : m.rev;
      if (!Number.isSafeInteger(rev) || rev < 1) return { error: 'Invalid painting revision.' };
      if (prior && rev <= prior.rev) return { ok: true, stale: true, rev: prior.rev };
      const data = m.data;
      if (typeof data !== 'string' || data.length > MAX_ART || !/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(data)) return { error: 'That drawing could not be saved. Try again.' };
      if (type === 'draft') drafts.set(L, { rev, data });
      else { drafts.delete(L); L.art = data; L.artV++; bump(g); }
      return { ok: true, rev };
    }
    case 'bid': return placeBid(g, me, m.amount);
    case 'screw': return screw(g, me, String(m.target || ''));
    case 'loan': {
      if (!g.match || !g.match.players.includes(me.id) || !['draw', 'auction'].includes(ph)) return { error: 'Loans are only open during the auction.' };
      if (me.loans >= MAX_LOANS) return { error: `The bank says no. ${MAX_LOANS} loans is the limit.` };
      me.loans++; me.cash += LOAN; bump(g); return { ok: true };
    }
    case 'skip': { // host: move the reveal along
      if (host && ph === 'reveal') { g.match.stageEnd = now(); } return {};
    }
    case 'end': { if (host && g.match && g.paused && now() - g.paused.at >= T.pauseWait * 1000) finishMatch(g, 'The game ended early.'); return {}; }
    case 'again': { if (host && ph === 'final') resetToLobby(g); return {}; }
  }
  return { error: 'Unknown action.' };
}

// ---------------------------------------------------------------- what each person sees
const artUrl = (g, L) => L && L.art ? `/api/sh/art?code=${g.code}&lot=${L.id}&v=${L.artV}` : null;
function view(g, me) {
  const t = now(), ph = g.phase, isSeat = seated(g).includes(me.id), isHost = g.host === me.id, M = g.match;
  const inMatch = !!(M && M.players.includes(me.id));
  const players = Object.values(g.players).filter(p => !p.left && !p.watcher).map(p => ({
    id: p.id, name: p.name, emoji: p.emoji, host: p.id === g.host, online: t - p.seen < 7000, seated: g.seats.includes(p.id), waiting: !!p.waiting,
    done: ph === 'draw' && M && M.players.includes(p.id) ? doneDrawing(g, p.id) : undefined,
  }));
  const out = { code: g.code, v: g.v, phase: ph, now: t, end: g.phaseEnd, early: g.early, speed: SPEED,
    paused: g.paused ? { since: g.paused.at, canEnd: isHost && t - g.paused.at >= T.pauseWait * 1000 } : null,
    me: { id: me.id, name: me.name, emoji: me.emoji, host: isHost, seated: isSeat, watcher: me.watcher, waiting: !!me.waiting, inMatch },
    players, settings: g.settings, drawTimes: DRAW_TIMES, min: MIN_PLAYERS, max: MAX_SEATS,
    rules: { start: START_CASH, loan: LOAN, loanCost: LOAN_COST, maxLoans: MAX_LOANS, step: STEP, open: OPEN_BID, commission: COMMISSION },
    watchers: Object.values(g.players).filter(p => p.watcher && !p.left && t - p.seen < 7000).length };
  if (!M) return out;
  out.line = M.line;
  out.lotsTotal = M.order.length;
  if (inMatch) {
    out.wallet = { cash: me.cash, loans: me.loans, debt: me.loans * LOAN_COST, notes: me.notes || [], screw: !!me.screw, screwsAt: M.screwsAt + 1, screwsGiven: M.screwsGiven };
    // your secret list (titles only; whether each is valuable; what happened to it so far)
    out.intel = (me.intel || []).map(lid => { const L = M.lots.find(l => l.id === lid); if (!L) return null;
      const pos = M.order.indexOf(M.lots.indexOf(L)), done = ph === 'final' || pos < M.idx || (pos === M.idx && ['sold', 'nosale'].includes(M.stage));
      return { title: L.title, high: L.isHigh, up: ph === 'auction' && pos === M.idx, done, owner: done && L.owner ? nm(g, L.owner) : null, ownerMe: done && L.owner === me.id }; }).filter(Boolean);
  }
  if (ph === 'draw') {
    out.ready = live(g).filter(id => doneDrawing(g, id)).length; out.total = live(g).length;
    if (inMatch) out.mine = myLots(g, me.id).map(l => ({ lot: l.id, title: l.title, done: !!l.art, rev: drafts.get(l)?.rev || 0 }));
  }
  if (ph === 'auction') {
    const L = lot(g);
    const c = M.stage === 'bid' ? countdown(g) : null;
    out.lot = { n: M.idx + 1, of: M.order.length, art: artUrl(g, L), stage: M.stage, step: c ? c.step : M.stage === 'intro' ? -1 : 3,
      stageEnd: M.stageEnd, high: L.high, leader: L.leader ? nm(g, L.leader) : null, leaderEmoji: L.leader ? (g.players[L.leader] || {}).emoji : null,
      leaderMe: L.leader === me.id, artist: nm(g, L.artist), artistMe: L.artist === me.id, bids: L.bids.length,
      lastBidAt: L.bids.length ? L.bids[L.bids.length - 1].at : null,
      tip: L.tips[me.id] || null, opts: bidOptions(L), screwed: L.forced ? nm(g, L.forced) : null, forcedMe: L.forced === me.id && L.leader === me.id };
    if (L.artist === me.id) out.lot.title = L.title;
    if (M.stage === 'bid' && me.screw && inMatch) out.lot.screwTargets = M.players.filter(id => id !== me.id && id !== L.artist && id !== L.leader && g.players[id] && !g.players[id].left)
      .map(id => ({ id, name: g.players[id].name, emoji: g.players[id].emoji }));
    if (M.stage === 'sold' || M.stage === 'nosale') { out.lot.price = L.price; out.lot.owner = L.owner ? nm(g, L.owner) : null; out.lot.ownerMe = L.owner === me.id; out.lot.unsold = !!L.unsold;
      out.lot.title = L.title; out.lot.value = L.value; out.lot.commission = L.unsold ? 0 : Math.round(L.price * COMMISSION / 50) * 50; }
  }
  if (ph === 'reveal' || ph === 'final') {
    const upto = ph === 'final' ? M.revealOrder.length : M.reveal + 1;
    const show = idx => { const L = M.lots[idx]; return { id: L.id, art: artUrl(g, L), title: L.title, value: L.value, price: L.price, unsold: !!L.unsold,
      artist: nm(g, L.artist), owner: L.owner ? nm(g, L.owner) : null, ownerMe: L.owner === me.id, artistMe: L.artist === me.id, high: L.isHigh }; };
    if (ph === 'reveal') { out.reveal = { n: M.reveal + 1, of: M.revealOrder.length, cur: show(M.revealOrder[M.reveal]), stageEnd: M.stageEnd }; }
    out.revealed = M.revealOrder.slice(0, upto).map(show);
  }
  if (ph === 'final') {
    if (inMatch && M.payouts?.[me.id]) out.payout = M.payouts[me.id];
    out.final = M.final; out.awards = M.awards; out.note = M.endNote;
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
// Drawings are served separately so polls stay small.
function art(q) {
  const g = rooms.get(String(q.get('code') || '').toUpperCase());
  if (!g || !g.match) return null;
  const L = g.match.lots.find(l => l.id === q.get('lot'));
  if (!L || !L.art) return null;
  // Only show a painting once it's up for auction (or later), or to its artist.
  const me = Object.values(g.players).find(p => p.token === q.get('tok'));
  const pos = g.match.order.indexOf(g.match.lots.indexOf(L));
  const visible = g.phase === 'reveal' || g.phase === 'final' || (g.phase === 'auction' && pos <= g.match.idx) || (me && me.id === L.artist);
  if (!visible) return null;
  const mm = L.art.match(/^data:(image\/[a-z]+);base64,(.*)$/);
  return mm ? { type: mm[1], body: Buffer.from(mm[2], 'base64') } : null;
}

module.exports = {
  setResultHook: fn => { resultHook = fn; },
  act, poll, art, has: code => rooms.has(String(code || '').toUpperCase()),
  setTakenCheck: fn => { isTakenElsewhere = fn; },
  _rooms: rooms, _cats: CATS, _makeTitle: makeTitle,
};
