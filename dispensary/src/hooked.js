/* WHAT'S IN THIS FILE (hooked.js)
   HOOKED ON THEIR SEED (Dec 25, Laynie: "a seed addiction too, so if its addicting, the reciever thinks about the
   seeds source and maybe a few lines the maker sets"). An addictive load (set up in somebody's Deed) leaves you hooked
   on whoever's seed it was: every so often your mind drifts back to them, in the farm's words or in the lines the maker
   wrote, and the more loads, the harder and the oftener. Only you see your own thoughts; deep in it, now and then the
   room notices too.
   It wears off (half a day a load, a week at most; it eases a step every half day without a fresh one), on your clock
   like the rest of your doses. Your safeword clears it, and "Addictive seed can hook me" switched off keeps it out.
*/
import { st, save } from "./store.js";
import { action, nameOf, inRoom, myName, pick } from "./say.js";

const W = window, MIN = 60000, HOUR = 3600000, DAY = 86400000;
export const HOOK_MAX = 5, HOOK_LOAD_H = 12, HOOK_CAP = 7 * DAY, HOOK_EASE = 12 * HOUR, HOOK_LINES = 5;

// the farm's own words for it, by how deep you're in (%s: whose seed · %n: you)
const LINES = {
  first: [
    "Somethin' in %s's seed sinks in deeper than the rest of it. You're goin' to want more of that.",
    "It goes in warm and it stays warm, and a little voice in you is already askin' when you'll get %s's again.",
    "The moment it's in you, you want more. %s's seed has its hooks in you now.",
    "Thick and heavy and somehow sweet: you feel %s's seed settle in you, and you feel the want settle in right after it.",
  ],
  low: [
    "Your mind wanders back to %s's seed: the taste of it, the warmth of it. You catch yourself and look away.",
    "Somethin' about %s's load stays with you. You lick your lips without meanin' to.",
    "You find yourself wonderin' when %s might fill you again.",
    "A warm little flutter low in your belly, and %s's name right behind it.",
    "You can still almost feel %s's seed in you. It's a nice thought. Too nice.",
    "%s. Their seed. You push the thought off, and it drifts right back.",
    "Your thoughts keep slippin' to %s, and to how good it felt when they emptied into you.",
    "You realise you've been starin' at nothin', thinkin' about %s's cum.",
  ],
  mid: [
    "You want %s's seed. Not later. Now. The want sits heavy and warm between your legs.",
    "Every few breaths your mind goes back to %s, and to bein' filled up by them.",
    "You're wet, and you know exactly whose seed you're wet for: %s's.",
    "It's gettin' harder not to think about %s. About beggin' for another load.",
    "Your mouth waters at the thought of %s's seed. You swallow, and it doesn't help.",
    "You'd crawl to %s for another load right now, if they asked. That thought doesn't scare you the way it should.",
    "You catch yourself rubbin' your belly, wishin' %s's seed was still sloshin' in it.",
    "Empty. That's how you feel. Empty, and achin' for %s to fill you back up.",
  ],
  high: [
    "You need %s's seed. Need it. Your whole body aches with it, hot and hollow and desperate.",
    "Nothin' else matters but %s, and their cock, and their load pourin' into you.",
    "You'd beg. You'd do anythin'. Just one more load from %s, please, please.",
    "Your thighs are slick and your head is full of nothin' but %s's seed. Good little addict.",
    "Every thought you try to have melts into %s: fillin' you, breedin' you, keepin' you full.",
    "You're shakin' with it. %s's seed is all you can think about, all you want, all you are.",
    "Your hole clenches on nothin', rememberin' %s. It wants feedin'. You want feedin'.",
    "You'd lick it off the floor if %s spilled it. The thought makes you moan out loud.",
  ],
  room: [
    "%n's eyes go far away, lips parted, plainly thinkin' about %s's seed.",
    "%n squirms where they stand, a needy little whimper slippin' out at the thought of %s.",
    "%n licks their lips and looks round the room for %s like a hungry thing.",
    "%n's hand drifts to their belly, and they murmur %s's name under their breath.",
    "%n presses their thighs together tight, cheeks flushed, mind plainly on %s's load.",
  ],
  fade: [
    "The want for %s's seed finally eases off. Mostly.",
    "Your head clears. %s's seed doesn't call to you any more, not so loud.",
    "Whatever %s's seed did to you, it's worn off. You think. You hope. You're not sure you hope.",
  ],
};

// a thought of yours: only you see it
function think(text) {
  try {
    if (typeof W.ChatRoomSendLocal !== "function" || W.CurrentScreen !== "ChatRoom") return false;
    const d = W.document.createElement("div");
    d.style.cssText = "color:#e8a8cc;font-style:italic;white-space:pre-wrap";
    d.textContent = "💭 " + text;
    W.ChatRoomSendLocal(d.outerHTML);
    return true;
  } catch (e) { return false; }
}
const say = (t, r) => String(t).replace(/%s/g, r.nm || "somebody").replace(/%n/g, myName());
export const cleanLines = (a) => (Array.isArray(a) ? a : []).map((x) => String(x == null ? "" : x).replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 160)).filter(Boolean).slice(0, HOOK_LINES);
const gap = (lv) => (12 + Math.random() * 13) * MIN / (1 + 0.35 * (Math.max(1, lv) - 1));   // (12 to 25 minutes; about 5 to 10 at its deepest)

// an addictive load landed. o: { nm (their name), lines (the maker's), x (how strong), deed (set up in a Deed) }
export function hookOn(sire, o) {
  o = o || {};
  const S = st();
  if (S.noHook || (S.off && S.off.seed) || !(Number(sire) > 0)) return false;
  const H = S.hooked || (S.hooked = {}), k = String(sire), x = Math.max(1, Math.min(3, Math.round(Number(o.x) || 1)));
  const was = H[k], r = was || { nm: "", lines: [], lv: 0, left: 0, ease: 0, next: 0 };
  r.nm = String(o.nm || r.nm || nameOf(Number(sire)) || "somebody").slice(0, 40);
  const ls = cleanLines(o.lines);
  if (ls.length) r.lines = ls;
  r.lv = Math.min(HOOK_MAX, r.lv + x);
  r.left = Math.min(HOOK_CAP, r.left + HOOK_LOAD_H * HOUR * x);
  r.ease = 0; r.next = (3 + Math.random() * 4) * MIN;
  if (o.deed) r.deed = true;
  H[k] = r;
  const ks = Object.keys(H); if (ks.length > 8) delete H[ks.sort((a, b) => H[a].left - H[b].left)[0]];
  save();
  think(say(was ? pick(LINES[tier(r.lv)]) : pick(LINES.first), r));
  return true;
}
const tier = (lv) => (lv >= 4 ? "high" : lv >= 3 ? "mid" : "low");
export const hookedOn = () => Object.entries(st().hooked || {}).map(([k, r]) => ({ by: Number(k), nm: r.nm, lv: r.lv, left: r.left, lines: r.lines.length }));
// your safeword, or the Deed's (only what a Deed set up)
export function unhook(deedOnly) {
  const H = st().hooked || {}; let n = 0;
  for (const k of Object.keys(H)) if (!deedOnly || H[k].deed) { delete H[k]; n++; }
  if (n) save();
  return n;
}

// every few seconds: count it down (online: only time you're here; real: all of it), ease it, and the thoughts
let last = 0, saved = 0;
export function hookTick() {
  const S = st(), H = S.hooked;
  if (!H || !Object.keys(H).length) { last = 0; return; }
  const now = Date.now();
  let dt = last ? now - last : S.clock === "real" && S.hookSeen ? now - S.hookSeen : 0;
  if (S.clock !== "real") dt = Math.min(dt, 30000);
  last = now; S.hookSeen = now;
  let dirty = false;
  for (const [k, r] of Object.entries(H)) {
    r.left -= dt; r.ease += dt; r.next -= dt;
    if (r.left <= 0) { delete H[k]; dirty = true; think(say(pick(LINES.fade), r)); continue; }
    while (r.ease >= HOOK_EASE && r.lv > 1) { r.lv--; r.ease -= HOOK_EASE; dirty = true; }
    if (r.next > 0 || !inRoom()) continue;
    r.next = gap(r.lv); dirty = true;
    think(say(r.lines.length && Math.random() < 0.5 ? pick(r.lines) : pick(LINES[tier(r.lv)]), r));
    if (r.lv >= 4 && Math.random() < 0.25) action(say(pick(LINES.room), r));
  }
  if (dirty || now - saved > 60000) { saved = now; save(); }
}
