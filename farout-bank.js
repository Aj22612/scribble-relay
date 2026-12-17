// Far Out question bank loader (farout-bank.bin). Most answer lists come from the Krillion Answers dataset (credited; see farout-credits.tsv and KRILLION-DATA-NOTICE.md).
// The file stays compressed in memory; a prompt's answer list is unpacked the first time it's played
// and kept in a small cache, so the free Render server doesn't run out of memory.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const FILE = path.join(__dirname, 'farout-bank.bin');
const TIER_OF = { 10: 0, 25: 1, 45: 2, 65: 3, 85: 4, 100: 5 };

// Matching rules from the bank's README: case-fold, & -> and, NFKD, keep only letters and numbers.
const key = s => String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/&/g, 'and').replace(/[^\p{L}\p{N}]+/gu, '');
const lead = s => String(s || '').trim().replace(/^(the|a|an)\s+/i, '');

let buf = null, info = [];
function load() {
  if (!fs.existsSync(FILE)) return false;
  buf = fs.readFileSync(FILE);
  const hl = buf.readUInt32LE(0);
  info = JSON.parse(buf.slice(4, 4 + hl).toString('utf8')).prompts;
  const base = 4 + hl;
  info.forEach(p => { p.o += base; });
  return true;
}

let cached = 0;
const cache = new Map(); // prompt index -> { keys: Map(key -> answer), list: [answers] }
function answers(pi) {
  let c = cache.get(pi);
  if (c) { cache.delete(pi); cache.set(pi, c); return c; }
  const p = info[pi];
  const text = zlib.gunzipSync(buf.slice(p.o, p.o + p.l)).toString('utf8');
  const keys = new Map(), list = [];
  for (const line of text.split('\n')) {
    const [label, pts, al] = line.split('\t');
    if (!label) continue;
    const ans = { display: label, tier: TIER_OF[pts] ?? 2 };
    list.push(ans);
    for (const n of [label, ...(al ? al.split('|') : [])]) {
      for (const k of [key(n), key(lead(n))]) if (k && !keys.has(k)) keys.set(k, ans);
    }
  }
  c = { keys, list };
  cache.set(pi, c); cached += list.length;
  // Keep at most ~300k answers unpacked (some prompts have 100k+), so the free server stays within memory.
  while (cached > 300000 && cache.size > 1) { const [k, old] = cache.entries().next().value; cache.delete(k); cached -= old.list.length; }
  return c;
}

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let rowMin = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < rowMin) rowMin = cur[j]; }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function grade(pi, raw) {
  const { keys } = answers(pi);
  const n = key(raw), nl = key(lead(raw));
  if (!n) return null;
  for (const k of [n, nl]) if (keys.has(k)) return keys.get(k);
  // Plurals: "tacos" -> "taco", "cheeses" -> "cheese"
  for (const k of [n.replace(/es$/, ''), n.replace(/s$/, ''), n + 's']) if (k.length >= 3 && keys.has(k)) return keys.get(k);
  if (n.length < 4) return null; // short codes must be exact
  // Short form that starts exactly one answer: "washington" -> "Washington, D.C.", "halo" -> "Halo: Reach" only if it's the only one
  // Anything that isn't an exact match is only a guess: it comes back marked "fuzzy", and the game asks the player
  // "Did you mean …?" instead of scoring it. (So "fridge" can't quietly become "Fridge bin".)
  const guess = a => ({ ...a, fuzzy: true });
  const hits = new Set();
  // Typed the start of exactly one answer, and nearly all of it ("washington" -> "Washington, D.C.").
  for (const [k, ans] of keys) if (k.startsWith(n) && (k.length - n.length <= 2 || n.length / k.length >= 0.75)) hits.add(ans);
  if (hits.size === 1) return guess([...hits][0]);
  // Several answers start with what you typed as whole words ("spyro" -> Spyro the Dragon, Spyro 2...):
  // count it as the most common one. Not for recipe rounds, where one keyword alone doesn't count.
  if (!/food names|cookbook|regional dishes|specialties/i.test(info[pi].cat)) {
    const words = String(raw).toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    let pick = null, series = 0;
    for (const ans of answers(pi).list) {
      const lw = ans.display.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
      if (lw.startsWith(words + ' ') || lead(lw).startsWith(words + ' ')) { series++; if (!pick || ans.tier < pick.tier) pick = ans; }
    }
    // Only a real series (2+ answers start this way, like the Spyro games). One answer that merely starts with
    // the word ("Fridge bin" for "fridge") is a different thing, not a match.
    if (pick && series >= 2) return guess(pick);
    // One word that's the first word of exactly one short answer ("labrador" -> Labrador Retriever): ask, don't score.
    if (pick && series === 1 && !/\s/.test(words) && words.length >= 4 && pick.display.trim().split(/\s+/).length <= 2) return guess(pick);
  }
  // All the words you typed appear in one answer ("lionel messi" -> Lionel Andrés Messi Cuccittini). Most common one wins.
  if (!/food names|cookbook|regional dishes|specialties/i.test(info[pi].cat)) {
    const tw = String(raw).toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').split(/[^\p{L}\p{N}]+/u).filter(w => w.length >= 2);
    if (tw.length >= 2) {
      let pick = null;
      for (const ans of answers(pi).list) {
        if (pick && ans.tier >= pick.tier) continue;
        const lw = new Set(ans.display.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').split(/[^\p{L}\p{N}]+/u));
        if (tw.every(w => lw.has(w))) pick = ans;
      }
      if (pick) return guess(pick);
    }
  }
  if (n.length < 6) return null;
  // One typo (two for long names), only when exactly one answer is that close.
  const max = n.length >= 12 ? 2 : 1;
  let best = null, count = 0;
  for (const [k, ans] of keys) {
    if (Math.abs(k.length - n.length) > max) continue;
    if (lev(n, k, max) <= max) { if (best !== ans) { count++; best = ans; } if (count > 1) return null; }
  }
  // Marked as a guess: the game asks the player to confirm it instead of scoring it right away.
  return count === 1 ? { ...best, fuzzy: true } : null;
}

module.exports = { load, info: () => info, answers, grade };
