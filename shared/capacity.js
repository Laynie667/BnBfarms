/* WHAT'S IN THIS FILE (shared/capacity.js)
   HOW MUCH A BELLY HOLDS, read the same by the farm girl and the Dispensary (Dec 2; Laynie: "add some more cum
   capacity boosting items in the dispensary, following the ml, l, or gallons and dosing multipliers").
   • CAPACITY SERUM ("capacity" on a needle, a drink, an injector or a trigger): room for good, as much as it says
     ("Capacity Serum 2 L", "stretches her belly half a gallon"), 250 mL if it doesn't say. x2 to x5 multiplies it.
   • STRETCH TONIC ("stretch tonic", "stretching draught", "belly tonic", "bloat potion"): room for an hour, as much as
     it says, a litre if it doesn't, times its x. Another while it's in adds on and starts the hour again.
   • WORN CAPACITY (plain gear that says "capacity", not a needle or a drip): room while it's on, as much as it says,
     100 mL if it doesn't, times its x.
   • A BELLY TRAINER (worn gear: "belly trainer", "womb trainer", "capacity trainer", "stomach stretcher"): room for
     good every 12 hours it's worn, as much as it says, 250 mL if it doesn't, times its x.
   Up to 50 L from any one of them; a belly never holds more than 100 L all told.
   THE AMOUNT is the one written nearest the capacity words, so seed on the same item stays seed: "Capacity Serum 2 L,
   300 ml of my seed in her pussy" is 2 L of room and 300 mL in her pussy.
*/
import { loosen, everyOf, DOSE_WORDS } from "./dose-words.js";
import { amountsIn, holesIn, CLAUSE } from "./seed.js";

export const CAP_PERM_ML = 250, CAP_TONIC_ML = 1000, CAP_WORN_ML = 100, CAP_TRAIN_ML = 250;
export const CAP_MAX = 50000;          // the most room any one of them gives (50 L, about 13 gallons)
export const CAP_CEIL = 100000;        // a belly never holds more than this, all told
export const TONIC_MIN = 60;           // a Stretch Tonic lasts an hour a dose
export const TRAIN_H = 12;             // a belly trainer gives its room every 12 hours worn
export const TRAINER_WORDS = loosen(/\b((?:belly|womb|stomach|tummy|cum|capacity|inflation) trainer|(?:belly|womb|stomach|tummy) stretcher)\b/);
// a hole's own stretchin' ("pussy stretching") is a hole size, not room in the belly
const HOLE_STRETCH = /\b(?:pussy|vulva|vaginal|cunt|ass|anal|anus|butt|butthole|throat|nipples?|teats?)[\s_-]*stretch\w*/g;

// what kind of room a text gives: perm (capacity, for good) · tonic (an hour) · trainer (worn, every 12 hours)
export function capKinds(text) {
  const t = String(text || "").toLowerCase().replace(/_+/g, " ");
  const tonic = DOSE_WORDS.stretch.test(t), trainer = TRAINER_WORDS.test(t);
  const rest = t.replace(everyOf(DOSE_WORDS.stretch), " ").replace(everyOf(TRAINER_WORDS), " ").replace(HOLE_STRETCH, " ");
  const perm = DOSE_WORDS.capacity.test(rest) || /\bstretching\b/.test(rest);   // (the farm's own word: a "Stretching Plug" makes room too)
  return { perm, tonic, trainer };
}
// where the capacity words sit in a bit of text
function wordsAt(c) {
  const at = [];
  for (const re of [DOSE_WORDS.capacity, DOSE_WORDS.stretch, TRAINER_WORDS, /\bstretching\b/]) {
    const g = everyOf(re); let m; while ((m = g.exec(c))) { at.push(m.index); if (!m[0].length) g.lastIndex++; }
  }
  return at;
}
// how much room, in mL: the amount nearest the capacity words, or def. (Not multiplied: the caller's x does that.)
export function capAmount(text, def) {
  const t = String(text || "").toLowerCase().replace(/_+/g, " ");
  if (!wordsAt(t).length) return def;
  const clauses = t.split(CLAUSE);
  // the words and an amount in the same bit: the amount closest to them
  for (const c of clauses) {
    const W = wordsAt(c); if (!W.length) continue;
    const A = amountsIn(c, CAP_MAX); if (!A.length) continue;
    let best = null;
    for (const a of A) for (const w of W) { const d = Math.abs(a.at - w); if (!best || d < best.d) best = { ml: a.ml, d }; }
    return best.ml;
  }
  // otherwise an amount on its own, so long as it isn't seed (a hole named, or seed words)
  for (const c of clauses) {
    if (holesIn(c).length || DOSE_WORDS.seed.test(c)) continue;
    const A = amountsIn(c, CAP_MAX); if (A.length) return A[0].ml;
  }
  return def;
}
// the room from worn gear: { worn: mL while it's on, trainers: [{ key, ml, name, by }] } · textOf: that side's crafted
// text reader · xOf: its x · skip(it, text): gear that doses instead (a needle, a drip, an injector, a trigger)
export function capWorn(appearance, textOf, xOf, skip) {
  let worn = 0; const trainers = [];
  for (const it of Array.isArray(appearance) ? appearance : []) {
    if (!it || !it.Craft || !it.Asset) continue;
    const text = String(textOf(it) || ""); if (!text) continue;
    const k = capKinds(text); if (!k.trainer && !k.perm) continue;
    if (skip && skip(it, text)) continue;
    const x = Math.max(1, Math.min(5, Number(xOf(text)) || 1));
    if (k.trainer) trainers.push({ key: ((it.Asset.Group && it.Asset.Group.Name) || "") + ":" + String(it.Craft.Name || it.Asset.Name || ""), ml: Math.min(CAP_MAX, capAmount(text, CAP_TRAIN_ML) * x),
      name: String(it.Craft.Name || it.Asset.Description || it.Asset.Name || "belly trainer").slice(0, 40), by: Number(it.Craft.MemberNumber) || 0 });
    else worn += capAmount(text, CAP_WORN_ML) * x;
  }
  return { worn: Math.min(CAP_MAX, worn), trainers };
}
