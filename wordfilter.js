// Blocks bad words in names (accounts and in-game names). Catches common tricks like f4ck, s.h.i.t, shiiiit.
// "anywhere" words are blocked even inside other words; "whole" words only when they stand alone
// (so "class", "grape", "peacock" and "Dickens" are fine).
const ANYWHERE = ['fuck', 'fuk', 'fck', 'shit', 'bitch', 'cunt', 'whore', 'slut', 'nigger', 'nigga', 'niger', 'faggot', 'fagot', 'retard', 'porn', 'penis', 'vagina', 'pussy',
  'hitler', 'nazi', 'kkk', 'rapist', 'molest', 'pedo', 'jizz', 'cum', 'dildo', 'boob', 'tits', 'chink', 'spic', 'kike', 'tranny', 'wetback', 'beaner', 'gook', 'coon', 'bastard', 'asshole', 'motherf'];
const WHOLE = ['ass', 'cock', 'dick', 'fag', 'rape', 'sex', 'sexy', 'nude', 'nudes', 'hoe', 'hoes', 'piss', 'twat', 'wank', 'damn', 'crap', 'anal', 'kys', 'killyourself'];
// Words that contain a blocked piece but are fine.
const OK = ['cumulus', 'cucumber', 'circumstance', 'document', 'scumble', 'accumulate', 'spice', 'spicy', 'niger', 'nigeria', 'cocoon', 'raccoon', 'tycoon', 'cocoa'];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', '$': 's', '!': 'i', '|': 'i', '+': 't' };
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[0-9@$!|+]/g, c => LEET[c] || c);
function isBad(text) {
  const words = norm(text).split(/[^a-z]+/).filter(Boolean);
  const squashed = words.join('').replace(/(.)\1+/g, '$1');      // "s h i i t" -> "shit"
  const joined = words.join('');
  for (const w of words) {
    const w1 = w.replace(/(.)\1+/g, '$1');
    if (WHOLE.includes(w) || WHOLE.includes(w1)) return true;
  }
  const strip = t => { for (const ok of OK) t = t.split(ok).join('_'); return t; };
  for (const t of [strip(joined), strip(squashed)]) for (const bad of ANYWHERE) if (bad !== 'niger' && t.includes(bad)) return true;
  // whole words spaced out letter by letter: "s h i t"
  if (words.length >= 3 && words.every(w => w.length === 1) && (WHOLE.includes(joined) || ANYWHERE.some(b => joined.includes(b)))) return true;
  return false;
}
module.exports = { isBad, MSG: 'That name isn’t allowed. Pick a different one.' };
