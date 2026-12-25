/* WHAT'S IN THIS FILE (deeddose.js)
   THE DEED'S DOSE PUNISHMENTS (Dec 25, Laynie: "a punishment dose should be capable of multiple effects, including IV
   and auto inject on a timer"). The Deed says which dose, how strong, who's givin' it, and how:
     once     a dose now (LSCG's own drug, if it's one of those and LSCG's loaded)
     later    a time-release capsule: it goes off 5 to 40 minutes on (later.js)
     drip     an IV drip: kept in you the whole time the punishment runs, topped up like a drip on worn gear (worn.js),
              and it wears off soon after; LSCG's own drugs get a fresh dose every ten minutes instead
   The Deed's own clock gives an auto-injector's shots (each one a "once" here).
   Always only from somebody on your "who can dose you" list, and never a dose you've switched off.
*/
import { st } from "./store.js";
import { BOOK, give, active, leftMs, TENDER_SPOTS, STATUE_MATS, TONGUE_NOUN } from "./doses.js";
import { queue } from "./later.js";
import { lscgDose, lscgPresent } from "./lscg.js";
import { allowed } from "./ladder.js";
import { DRIP_MINS } from "./worn.js";

// what can be picked for a dose, the way a bottle's words would say it (doses.js partFor): its part, spot, stuff or animal
const STATUE_WORDS = { stone: "stone", porcelain: "porcelain", gold: "gold", latex: "black latex", marble: "marble", bronze: "bronze" };
// (built when first asked: doses.js may not have finished loadin' when this file does)
let CH = null;
const CHOICES_OF = () => CH || (CH = {
  fillout: [["cup", "tits"], ["belly", "belly"], ["ass", "ass"]],
  reducing: [["cup", "tits"], ["ass", "ass"], ["cock", "cock"], ["balls", "balls"]],
  statue: Object.keys(STATUE_MATS).map((k) => [k, STATUE_WORDS[k] || k]),
  tongue: [["", "their own animal"]].concat(Object.keys(TONGUE_NOUN).map((k) => [k, TONGUE_NOUN[k]])),
  tender: Object.keys(TENDER_SPOTS).map((k) => [k, TENDER_SPOTS[k].word]),
  gape: [["butt", "ass"], ["vulva", "pussy"]],
  balm: [["holes", "every hole"], ["vulva", "pussy"], ["butt", "ass"], ["throat", "throat"], ["nholes", "every hole and the nipples"]],
  capacity: [["100", "100 mL more"], ["250", "250 mL more"], ["500", "500 mL more"], ["1000", "a litre more"]],
  stretch: [["250", "250 mL more"], ["500", "500 mL more"], ["1000", "a litre more"], ["2000", "two litres more"]],
});
export const choicesOf = (id) => (CHOICES_OF()[id] || []).map(([v, label]) => ({ v, label }));
// a load (the Seed dose): where, how much, and whether it's an ovipositor's (it leaves eggs) · as "vulva=500,ovi=1"
export const LOAD = {
  holes: [["vulva", "pussy"], ["butt", "ass"], ["mouth", "throat"], ["both", "pussy and ass"], ["every", "every hole"]].map(([v, label]) => ({ v, label })),
  amounts: [[50, "a thick load (50 mL)"], [250, "250 mL"], [500, "half a litre"], [1000, "a litre"], [2000, "two litres"], [5000, "five litres"]].map(([v, label]) => ({ v: String(v), label })),
};
export const LOAD_RE = /^(vulva|butt|mouth|both|every)=(\d{1,5})(,ovi=1)?$/;
const loadOk = (p) => { const m = LOAD_RE.exec(String(p || "")); return !!m && Number(m[2]) >= 1 && Number(m[2]) <= 20000; };
const STRONG = { half: 1, whole: 1, double: 2, triple: 3 };

const MIN = 60000, lastLscg = {};
// o: { p (one of its choices), mins (how long it lasts, 1 to 600; not on a drip), hook (a load: addictive, with the
// maker's lines, hooked.js) }
export function deedDose(id, strength, by, also, how, o) {
  o = o || {};
  const B = BOOK[id];
  if (!B) return { ok: false, why: "unknown" };
  const giver = [by, also].map(Number).filter((m) => m > 0).find((m) => allowed(m));
  if (!giver) return { ok: false, why: "who" };
  if (st().off[id]) return { ok: false, why: "off" };
  const s = STRONG[strength] ? strength : "whole", x = STRONG[s], lscg = !!(B.lscg && lscgPresent());
  // (a load with no where or how much: a good thick one, where a load goes)
  const p = (id === "seed" ? loadOk(o.p) : choicesOf(id).some((c) => c.v && c.v === o.p)) ? String(o.p) : id === "seed" ? "any=50" : undefined;
  const len = Number(o.mins) >= 1 ? Math.min(600, Math.round(Number(o.mins))) : 0;
  const mins = len || (s === "half" && B.mins ? Math.max(1, Math.round(B.mins / 2)) : undefined);
  const viaLscg = () => (lscgDose(B.lscg, { by: giver, x: s === "half" ? 0.5 : x }) ? { ok: true, id } : { ok: false, why: "lscg" });
  if (how === "later" && !lscg && !B.instant) return queue(id, { by: giver, x, p }) ? { ok: true, id } : { ok: false, why: "full" };   // (a load's all at once: never a capsule)
  if (how === "drip") {
    if (B.instant) return { ok: false, why: "instant" };
    if (lscg) {
      if (Date.now() - (lastLscg[id] || 0) < DRIP_MINS * MIN) return { ok: true, id, kept: true };
      lastLscg[id] = Date.now();
      return viaLscg();
    }
    const was = active(id);
    if (was && leftMs(id) > (DRIP_MINS - 2) * MIN) return { ok: true, id, kept: true };
    return Object.assign({ id, kept: was }, give(id, { by: giver, x, p, mins: DRIP_MINS, upto: true, quiet: was }));
  }
  if (lscg) return viaLscg();
  const hook = id === "seed" && Array.isArray(o.hook) ? o.hook.slice(0, 5) : undefined;
  return Object.assign({ id }, give(id, { by: giver, x, p, mins, hook, deed: true }));
}
