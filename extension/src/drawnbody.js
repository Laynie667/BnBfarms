/* WHAT'S IN THIS FILE (drawnbody.js)
   THE DRAWN BODY, from the outfit studio. Breasts from DD to R in your own skin, your belly, and everything you wear
   fitted to them: bras and tops grown over the breasts, straps round them, harnesses and belts left where the game puts
   them with the breasts hanging in front, what's on your nipples moved onto your nipples, panties under the belly.

   Live for everyone with the Companion (Laynie, Oct 14: "that should be live for everyone. based on what i set from my
   outfit studio"). Your Companion tells the room your settings (a small hidden message: the cup, the breast sliders, the
   belly, the piece choices), and every other Companion in the room draws you with them, the way yours does. Theirs come
   to you the same way. Players without the Companion see the game's own picture: nothing can change their screens.
   Nothing about your character is changed for anybody. Off until you switch it on (Toggles), and off takes it away,
   for you and for them.

   It is the studio's own drawing (studio/web/body-engine.js), so what the studio shows is what you get. The settings
   are made in the studio. THE FARM'S LOOK comes from the bot (Laynie, Oct 14: "the outfit studio settings should route
   through the bot anyway"): the bot hands every Companion the settings its own Companion has (Laynie's, from her
   studio), so a phone with no studio gets them too. On top of it each player picks their own cup and whether their
   belly shows. Somebody with a studio of their own can fetch theirs from it, or paste its code, and theirs wins until
   they go back to the farm's.

   How it hands its drawings to the game: since R133 the game takes a drawing as itself, and every drawing kept is cut
   to what's on it first (body-engine.js, Nov 20). An older game only took a picture by its name (an address), and a
   drawing handed over as itself broke every character refresh once (Companion 0.16.2, see belly.js): there, every
   drawing is turned into a picture address and handed over by that, and the ones no longer used are taken back out of
   the game's lists after a while.
   Drawing people is timed and spread out, one at a time when a lot comes at once (Nov 20, below hook()): /farmmem shows it.
   In a chat room the fitting's done in the background (Nov 30, FITTING IN THE BACKGROUND): somebody's last picture stays
   up while their new look is fitted a piece or so at a time, and the new picture shows once it's whole.

   THE DRAWN COCK (Nov 18, Laynie: "the balls should scale too, and it should blend better at the base", then "looked
   great"). Where the game would draw its own cock, soft or hard, the studio's is drawn instead (studio/web/cock-drawing.js,
   the human pictures she picked), at the length and ball size the farm has you at, with the pent-up sack when you're
   pent up. Cock and Balls Growth from the Dispensary go on top, the same as the cup. Its pictures come from GitHub
   (cock/v1/), the way the ink's do; till they've loaded it's the game's own picture.
*/
import "../../studio/web/breasts-drawing.js";   // window.FarmBreasts: the breasts themselves
import "../../studio/web/body-engine.js";       // window.FarmBodyEngine: the studio's drawing
import "../../studio/web/cock-drawing.js";      // window.FarmCock: the drawn cock and balls (Nov 18)
import "../../studio/web/fit-store.js";      // window.FarmFitStore: fitted pieces saved for next time (Nov 23, #44)
import { bellyDrawing, bellyTrial } from "./belly.js";
import { makeMsg } from "../../shared/protocol.js";
import { bcrOverBreast } from "./bcr.js";
import FARM_LOOK from "../../shared/farm-look.json";   // the farm's look, built in (tools/farm-look-bake.mjs, Oct 26)
import { BOT_MEMBER } from "./config.js";
import { woFlatBelly } from "./watchover.js";
import { warnSome } from "./warn.js";
import { LS, onAccount } from "./acct.js";   // each account its own (Nov 24)

const W = window;
const KEY = "farmhand-drawn-body", SEE_KEY = "farmhand-drawn-body-see", FARM_KEY = "farmhand-drawn-body-farm";
const CODE_HEAD = "FARMBODY1:";
const STUDIO = "http://localhost:4780";
const DEFAULTS = () => ({ v: 1, on: false, cup: 12, breast: {}, wear: {}, belly: null, auto: true, tuck: true, dress: true, mould: { items: [], mode: {} } });
let S = DEFAULTS(), sdk = null, hooked = false, seeOthers = true;
// the farm's look is BUILT INTO the Companion now and updates with it (Laynie, Oct 26: routin' it from the bot's PC to
// every Companion was "bogging down my connection"). Nothin' about it goes over the room any more.
let farm = null;                                   // { at, body }: the farm's look (S.saved: they brought their own instead)
// the bot's own account draws nobody: its PC has the whole farm to run (Oct 26)
const onBot = () => !!(W.Player && W.Player.MemberNumber === BOT_MEMBER);
const mine = { S: null, E: null };                 // you
const others = new Map();                          // member number → { S, E, at }: what other Companions told us
if (W.__FARMHAND_TEST__) W.__drawnBody = { mine, others };   // (for the tests)

function load() {
  try { const d = JSON.parse(LS.getItem(KEY)); if (d && typeof d === "object") S = Object.assign(DEFAULTS(), d); } catch (e) { /* fresh */ }
  try { seeOthers = LS.getItem(SEE_KEY) !== "0"; } catch (e) { /* on */ }
  { const b = clean(FARM_LOOK && FARM_LOOK.body); if (b) farm = { at: String(FARM_LOOK.id || "built-in"), body: b }; }
  try { LS.removeItem(FARM_KEY); } catch (e) { /* fine */ }   // (the copy the bot used to send)
  mine.S = S;
}
// What you're drawn with: your own studio's settings if you brought them, otherwise the farm's look (plain settings till
// it arrives). On top, your cup and your belly FOLLOW THE FARM unless you pick your own (Laynie, Oct 14: "the belly
// sizes in game need to automatically adjust based on how full or pregnant each player is", "same for tit sizes and
// growth"): the bot says your cup as it counts it (1 AA ... 20 R, the same scale as here) and how big your belly is
// (0 none ... 4 huge), and both change as the farm changes you.
let farmMe = null;                                 // { cup, belly, cock, balls, pent } for you, from the bot (state.drawn)
const BELLY_STAGES = [null, { k: 50 / 92, kr: 54 / 112, sag: 0.16, lift: 0 }, { k: 70 / 92, kr: 80 / 112, sag: 0.22, lift: 5 }, { k: 1, kr: 1, sag: 0.28, lift: 20 }, { k: 1.2, kr: 1.2, sag: 0.32, lift: 30 }];
const bellyMode = () => S.bellyMode || (S.bellyOn ? "on" : "farm");
function bellyAt(base, stage) {
  // the look's standing belly is the large one (stage 3); smaller and bigger are drawn in proportion to it, raised or
  // dropped the way the belly drawing's own sizes are. Other poses only if the look has them switched on.
  const out = {}, s = BELLY_STAGES[stage], ref = BELLY_STAGES[3];
  for (const k of ["std", "AllFours", "Hogtied"]) {
    const b = (base && base[k]) || (k === "std" ? { rx: 92, ry: 112, sag: 0.28, x: 0, y: -20, behind: false, flat: false, cut: 0.74 } : null); if (!b) continue;
    if (!s) { out[k] = Object.assign({}, b, { on: false }); continue; }
    out[k] = Object.assign({}, b, { on: k === "std" ? true : !!b.on, rx: Math.round((b.rx || 92) * s.k), ry: Math.round((b.ry || 112) * s.kr), sag: Math.max(0, Math.min(0.5, (b.sag || 0.28) * s.sag / ref.sag)), y: (b.y || 0) + (k === "std" ? ref.lift - s.lift : 0) });
  }
  return out;
}
function eff() {
  const base = S.saved || !farm ? S : farm.body, e = Object.assign({}, base, { on: S.on });
  if (S.cupSet) e.cup = S.cup; else if (farmMe && farmMe.cup >= 1) e.cup = farmMe.cup;
  const gc = grownCup();
  if (gc) e.cup = Math.max(0, Math.min(20, (Number(e.cup) || 12) + gc));
  const f = fillOut();
  if (f && f.p === "cup") e.cup = cupWithFill(e.cup, f);
  const mode = bellyMode();
  e.belly = mode === "studio" ? base.belly : bellyAt(base.belly, bellyStage());
  e.gen = genOf();
  return e;
}
/* THE COCK'S SIZE: the farm's, if it counts one for you (inches, its ball size 1 to 20, pent up), or the farm's starting
   6 inches and 3; then Cock and Balls Growth off the farm on top (2 inches a size, as the farm's own shots). The longest
   is 36: at the farm's biggest (30) it already stands past the middle of her chest. */
const GEN_IN = [3, 36], GEN_BALLS = [1, 20];
const clampTo = (v, r) => Math.max(r[0], Math.min(r[1], Math.round(Number(v) || 0)));
function genOf() {
  const f = farmMe && farmMe.cock > 0 ? farmMe : null, g = grownAll();
  return { inches: clampTo((f ? f.cock : 6) + 2 * g.cock, GEN_IN), balls: clampTo((f && f.balls > 0 ? f.balls : 3) + g.balls, GEN_BALLS), pent: !!(f && f.pent), style: clampTo(S.genStyle, [0, 2]) };
}
/* FILL-OUT (The Farmhand's Dispensary, Laynie Nov 17: "a temporary swell of cup, belly or ass over the dose, drawn by
   the engine, then it shrinks back"). While it's in you your drawn tits (two cups a dose, up to six) or belly (a stage or
   two) swell, half as much in its last three minutes, then back to you. It goes out with your cup and belly, so every
   Companion in the room draws it. Only when your drawn body's on, and your belly's not switched off or the studio's. */
const FILL_EASE_MS = 3 * 60000;
function fillOut() {
  try {
    const D = W.FarmhandDispensary, d = D && typeof D.dose === "function" ? D.dose("fillout") : null;
    if (!d) return null;
    return { p: d.p === "belly" || d.p === "ass" ? d.p : "cup", x: Math.max(1, Math.min(5, Math.round(Number(d.x) || 1))), half: Number(d.left) < FILL_EASE_MS };
  } catch (e) { return null; }
}
/* GROWTH OFF THE FARM (The Farmhand's Dispensary, Nov 18): Udder Growth taken anywhere but the farm stays, cup by cup,
   in the Dispensary's own book (on the farm it's the farm girl's, in the farm's cup above). It goes on top of whatever
   cup you'd have, yours or the farm's, and goes out with it like any cup, so every Companion draws it. */
function grownAll() {
  const out = { cup: 0, cock: 0, balls: 0 };
  try { const D = W.FarmhandDispensary, g = D && typeof D.grow === "function" ? D.grow() : null; if (g) for (const k of Object.keys(out)) out[k] = Math.round(Number(g[k]) || 0); } catch (e) { /* none */ }
  return out;
}
const grownCup = () => grownAll().cup;
/* SEED OFF THE FARM (The Farmhand's Dispensary, Nov 19): what's in you, by your Dispensary's count, rounds your belly
   out (0 flat to 4 huge, the farm's own sum) wherever you are. On the farm her books already have it in your belly. */
function seedBelly() {
  try { const D = W.FarmhandDispensary, n = D && typeof D.seedBelly === "function" ? Number(D.seedBelly()) : 0; return Math.max(0, Math.min(4, Math.round(n) || 0)); } catch (e) { return 0; }
}
function cupWithFill(cup, f) { const add = Math.min(6, 2 * f.x); return Math.min(20, (Number(cup) || 12) + (f.half ? Math.ceil(add / 2) : add)); }
function bellyWithFill(stage, f) {
  if (f.half) return Math.min(4, Math.max(stage + 1, 1));
  return Math.min(4, Math.max(stage + (f.x >= 2 ? 2 : 1), f.x >= 2 ? 3 : 2));
}
let fillSig = "";
// every few seconds (index.js), and when the Dispensary says Fill-Out started or ended: redraw if it changed
// somebody's nipples opened or closed (the Dispensary says): them drawn again
export function drawnBodyRedrawFor(mn) { if (W.Player && Number(mn) === W.Player.MemberNumber) redraw(60); else if (others.has(Number(mn))) redrawMn(Number(mn), 60); }
export const drawnBodyOn = () => !!S.on;   // (the setup check, setup.js)
export function drawnBodyFillCheck() {
  const f = fillOut(), g = grownAll(), sig = (f ? f.p + f.x + (f.half ? "h" : "") : "") + "|" + g.cup + "|" + g.cock + "|" + g.balls + "|" + seedBelly();   // (and growth off the farm, and seed)
  if (sig === fillSig) return false;
  fillSig = sig;
  if (!S.on) return false;
  if (mine.E) apply(mine.E, eff()); redraw(60); tell(true);
  return true;
}
// the bot's word on your size (index.js hands over state.drawn)
export function drawnBodyFarmState(d) {
  if (!d || typeof d !== "object") return;
  const cup = Math.max(0, Math.min(20, Math.round(Number(d.cup) || 0))), belly = Math.max(0, Math.min(4, Math.round(Number(d.belly) || 0)));
  const cock = Math.max(0, Math.min(60, Math.round(Number(d.cock) || 0))), balls = Math.max(0, Math.min(20, Math.round(Number(d.balls) || 0))), pent = !!d.pent;   // (Nov 18: and the cock)
  if (farmMe && farmMe.cup === cup && farmMe.belly === belly && farmMe.cock === cock && farmMe.balls === balls && farmMe.pent === pent) return;
  farmMe = { cup, belly, cock, balls, pent };
  if (!S.on) return;
  if (mine.E) apply(mine.E, eff()); redraw(60); tell(true);
}
function save() { try { LS.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: fine */ } }

// ── handing drawings to the game by name ──
const made = new WeakMap();            // canvas → { src, dx, dy }
const used = new Map();                // src → when last handed over
let fresh = false;                     // a new picture went out on this drawing: draw again once it has loaded
const gone = new Set();                // taken out of the game's lists: if it's wanted again it loads again, so draw again then too
function picture(cv) {
  let p = made.get(cv); if (p) { if (!p.src) return null; if (gone.delete(p.src)) fresh = true; used.set(p.src, Date.now()); return p; }
  const w = cv.width, h = cv.height; if (!w || !h) return null;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  try {
    const d = cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) { const o = y * w * 4; for (let x = 0; x < w; x++) if (d[o + x * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  } catch (e) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  if (x1 < 0) { p = { src: null, dx: 0, dy: 0 }; made.set(cv, p); return null; }   // nothing on it
  const c = W.document.createElement("canvas"); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext("2d").drawImage(cv, -x0, -y0);
  p = { src: c.toDataURL("image/png"), dx: x0, dy: y0 }; made.set(cv, p);
  if (!used.has(p.src)) fresh = true;   // (a new drawing with the very same picture as before is no reason to draw again: that went round and round)
  used.set(p.src, Date.now());
  return p;
}
// pictures not handed over for a while come out of the game's lists (and the drawing card's memory)
function prune() {
  const old = Date.now() - 30000; let n = 0;
  for (const [src, t] of used) {
    if (t > old) continue; used.delete(src); gone.add(src); n++;
    try { const m = W.GLDrawImageCache; if (m && typeof m.delete === "function") m.delete(src); } catch (e) { /* fine */ }
    try { const m = W.DrawImageCache; if (m && typeof m.delete === "function") m.delete(src); } catch (e) { /* fine */ }
    try { const gl = W.GLDrawCanvas && W.GLDrawCanvas.GL, tc = gl && gl.textureCache; const t2 = tc && tc.get(src); if (t2) { if (t2.texture) gl.deleteTexture(t2.texture); tc.delete(src); } } catch (e) { /* fine */ }
  }
  if (gone.size > 400) gone.clear();
  for (const [mn, t] of drewAt) if (!t.length || Date.now() - t[t.length - 1] > AGAIN_MS) drewAt.delete(mn);
  // and anybody who's left the room and not been seen for an hour
  for (const [mn, o] of others) if (Date.now() - o.at > 3600000 && !charOf(mn)) others.delete(mn);
  // somebody who's left the room: their drawings go (they're big); what they look like stays, and is drawn fresh if they're back
  for (const [mn, o] of others) if (o.E && Date.now() - o.at > 120000 && !charOf(mn)) o.E = null;
  return n;
}

// ── whose character is whose ──
const charOf = (mn) => (W.Player && W.Player.MemberNumber === mn ? W.Player : (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn) || null);
const itemOf = (C, g) => (C && Array.isArray(C.Appearance) ? C.Appearance.find((a) => a && a.Asset && a.Asset.Group && a.Asset.Group.Name === g) : undefined);

// ── drawing somebody again ──
// Nobody is drawn again more than twice in 3 seconds (Nov 16). A size change, a new picture loading and a message from
// their Companion each asked for a drawing or two of their own, and they came on top of each other. One asked for inside
// the window waits for it to open, so the last drawing still comes and shows them as they are now.
const againT = new Map(), drewAt = new Map();   // member number → the times we drew them again, the last 3 seconds
const AGAIN_MAX = 2, AGAIN_MS = 3000;
function redrawMn(mn, soon) {
  clearTimeout(againT.get(mn));
  const go = () => {
    const now = Date.now(), t = (drewAt.get(mn) || []).filter((x) => now - x < AGAIN_MS);
    if (t.length >= AGAIN_MAX) { drewAt.set(mn, t); againT.set(mn, setTimeout(go, AGAIN_MS - (now - t[0]) + 20)); return; }
    t.push(now); drewAt.set(mn, t);
    try { const C = charOf(mn); if (C && typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(C); } catch (e) { warnSome("[Farmhand Companion] drawn body redraw:", e); }
  };
  againT.set(mn, setTimeout(go, soon || 60));
}
const redraw = (soon) => { if (W.Player) redrawMn(W.Player.MemberNumber, soon); };

// ── THE FITS, SAVED (Nov 23, the suggestion box's #44; Laynie: "keeping saved might help alot") ──
// Every fitted piece used to be fitted again after every reload: that's the freeze, every time the page opened. Now
// they're saved in this browser's own space (fit-store.js; nothin' leaves the computer) and the engines find them there.
// The stamp is a fingerprint of the drawing code itself (built in, build.mjs) and the game's version: when either
// changes, what was saved is thrown away and fitted fresh, so nothin' is ever drawn from an old fit.
// eslint-disable-next-line no-undef
const DRAWING_STAMP = typeof __DRAWING_HASH__ !== "undefined" ? __DRAWING_HASH__ : "dev";
let fits = null;   // the store (null: not made yet; false: none in this browser)
function fitStore() {
  if (fits !== null) return fits || null;
  if (!W.GameVersion) return null;   // (not yet: the game's version is part of the stamp)
  // (in the BC Client the client keeps them, shared by every account: fit-store.js)
  try { fits = typeof W.FarmFitStore === "function" && (W.indexedDB || (W.__bccAgent && W.__bccAgent.fits)) ? W.FarmFitStore({ stamp: DRAWING_STAMP + "|" + W.GameVersion }) : false; } catch (e) { fits = false; }
  return fits || null;
}
// what each body's engine has learned about its pieces, saved now and then (and brought back into a new engine)
const learnedAt = new WeakMap();
function bodyId(mn) { const m = mn == null ? (W.Player && W.Player.MemberNumber) : mn; return m ? "m" + m : ""; }
function learnInto(E, mn) {
  const st = fitStore(), id = bodyId(mn); if (!st || !E || !id) return;
  st.whenReady(() => { try { const o = st.learnedFor(id); if (o && E.learn(o)) (mn == null ? redraw(80) : redrawMn(mn, 80)); learnedAt.set(E, E.learnedSig()); } catch (e) { warnSome("[Farmhand Companion] saved fits:", e); } });
}
function saveLearned() {
  const st = fitStore(); if (!st || !st.ready()) return;
  const each = [[null, mine.E], ...Array.from(others.entries()).map(([mn, o]) => [mn, o.E])];
  for (const [mn, E] of each) {
    if (!E || typeof E.learnedSig !== "function") continue;
    try { const sig = E.learnedSig(), id = bodyId(mn); if (!id || learnedAt.get(E) === sig) continue; learnedAt.set(E, sig); st.saveLearned(id, E.learned()); } catch (e) { warnSome("[Farmhand Companion] saved fits:", e); }
  }
}
export function fitStoreStats() { const st = fitStore(); return st ? st.stats() : { on: false, why: fits === false ? "none in this browser" : "not started" }; }
export function fitStoreClear() { const st = fitStore(); return st ? st.clear() : Promise.resolve(); }

// ── an engine per body, set up from its settings ──
// (yours follows the game's Player itself: it was made by member number, and made before the game knew yours, so it
// looked for nobody and never drew you, while everyone else's worked. Laynie, Oct 14: "i can see changes on others,
// but not on myself", on her phone and on the bot.)
function makeEngine(mn) {
  if (!W.FarmBelly) W.FarmBelly = bellyDrawing;
  if (typeof W.FarmBodyEngine !== "function" || !W.FarmBreasts) return null;
  loadCock();   // (the cock's pictures, the first time anybody's drawn)
  const who = mn == null ? () => W.Player || null : () => charOf(mn);
  const E = W.FarmBodyEngine({
    S: { get C() { return who(); } },
    bodyItem: (g) => itemOf(who(), g),
    setBody: () => {},          // never: their body items are theirs
    redraw: () => (mn == null ? redraw(60) : redrawMn(mn, 60)),
    picture,
    overBreast: bcrOverBreast,   // BCR's marks on the drawn breasts (bcr.js)
    // how open their nipples are (The Farmhand's Dispensary: the Nipple Dilator, its leeches, a trained stretch; Nov 18)
    nipOpen: () => { try { const D = W.FarmhandDispensary; return D && typeof D.nipples === "function" ? D.nipples(mn == null ? (W.Player && W.Player.MemberNumber) : mn) : 0; } catch (e) { return 0; } },
    budget: mn == null ? 192e6 : 96e6,   // how much of its drawings it keeps between drawings (body-engine.js): yours more, everybody else's less
    store: fitStore() || undefined,      // fitted pieces saved for next time, and found again (THE FITS, SAVED, above)
    lazy: (C) => (lazyNow && lazyNow === C ? LAZY_MS : 0),   // fitting put off while this drawing's in the background (FITTING IN THE BACKGROUND, below)
  });
  learnInto(E, mn);
  return E;
}
function engine() { if (!mine.E && W.Player) mine.E = makeEngine(null); if (mine.E) apply(mine.E, eff()); return mine.E; }
// What an engine's kept drawings were fitted to, besides the belly. A new belly alone keeps them (Nov 16): every fitted
// piece the belly touches has the belly's shape in its own name already, so it's fitted fresh by itself, and the rest
// (straps on the breasts, the breasts, the nipples) stay as they were. A belly going back to the size before finds its
// drawings still there. It used to throw the lot away and fit everything again, in every Companion in the room.
const keptFor = new WeakMap();   // engine → what its kept drawings were fitted to
function apply(E, s) {
  if (!E) return;
  const B = E.BREAST, b = s.breast || {};
  B.cup = Math.max(0, Math.min(W.FarmBreasts.CUPS.length - 1, Math.round(Number(s.cup) || 0)));
  for (const k of ["full", "hang", "apart", "x", "y", "nip", "nipY", "nipX"]) if (typeof b[k] === "number" && isFinite(b[k])) B[k] = b[k];
  B.wear = s.wear && typeof s.wear === "object" ? Object.assign({}, s.wear) : {};
  const kept = JSON.stringify([B.cup, b, B.wear, s.auto !== false, s.tuck !== false, s.dress !== false, s.mould || {}]);
  const refit = keptFor.get(E) !== kept; keptFor.set(E, kept);
  if (refit) { B.out.clear(); B.cover.clear(); B.cvKey = ""; B.holdSig = ""; }
  const fits = s.belly && typeof s.belly === "object" ? s.belly : null;
  for (const k of Object.keys(E.BELLY.fits)) { const f = E.BELLY.fits[k]; Object.assign(f, E.FIT0(), k === "std" ? {} : { behind: true, y: k === "AllFours" ? -60 : -75 }); if (fits && fits[k]) Object.assign(f, fits[k]); }
  E.BELLY.auto = s.auto !== false; B.tuck = s.tuck !== false; B.dress = s.dress !== false;
  E.MOULD.items.clear(); E.MOULD.mode.clear(); if (refit) E.MOULD.out.clear();
  for (const it of (s.mould && s.mould.items) || []) E.MOULD.items.add(String(it));
  for (const [k, m] of Object.entries((s.mould && s.mould.mode) || {})) if (E.MOULD.items.has(k)) E.MOULD.mode.set(k, String(m));
  // the drawn cock, once its pictures are here (till then, and for a kind with none, the game's own)
  const g = s.gen || {};
  E.GEN.drawn = !!(W.FarmCock && W.FarmCock.hasStamps("human")); E.GEN.kind = "human"; E.GEN.knot = false; E.GEN.girth = 1;
  E.GEN.inches = clampTo(g.inches || 6, GEN_IN); E.GEN.balls = clampTo(g.balls || 3, GEN_BALLS); E.GEN.pent = !!g.pent; E.GEN.style = clampTo(g.style, [0, 2]);
}
// the cock's pictures, from GitHub (as the ink's are), once; everybody drawn again when they're in
export const COCK_HOST = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/cock/v1/";
let cockAsked = false;
function loadCock() {
  if (cockAsked || !W.FarmCock || typeof W.FarmCock.loadStamps !== "function") return; cockAsked = true;
  try {
    W.FarmCock.loadStamps(COCK_HOST, () => {
      if (mine.E) apply(mine.E, eff()); if (S.on) redraw(60);
      for (const [mn, o] of others) if (o.E) { apply(o.E, o.S); redrawMn(mn, 60); }
    });
  } catch (e) { warnSome("[Farmhand Companion] drawn cock:", e); }
}

// settings from anywhere (the studio's code, the studio itself, another Companion): only what's expected, in range
function clean(d) {
  if (!d || typeof d !== "object") return null;
  const num = (v, lo, hi, def) => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : def);
  const s = DEFAULTS();
  s.cup = Math.round(num(d.cup, 0, 20, 12));
  for (const k of ["full", "hang", "apart", "x", "y", "nip", "nipY", "nipX"]) { const v = d.breast && d.breast[k]; if (typeof v === "number" && isFinite(v)) s.breast[k] = num(v, -100, 100, 0); }
  let n = 0; for (const [k, v] of Object.entries(d.wear || {})) if (n < 80 && /^[\w/ -]{1,80}$/.test(k) && ["behind", "plain", "nipple", ""].includes(v)) { s.wear[k] = v; n++; }
  s.belly = {}; for (const k of ["std", "AllFours", "Hogtied"]) { const f = d.belly && d.belly[k]; if (!f || typeof f !== "object") continue; s.belly[k] = { on: !!f.on, behind: !!f.behind, flat: !!f.flat, rx: num(f.rx, 20, 170, 70), ry: num(f.ry, 20, 190, 80), sag: num(f.sag, 0, 0.5, 0.22), x: num(f.x, -120, 120, 0), y: num(f.y, -200, 200, 0), cut: num(f.cut, 0.2, 1, 0.74) }; }
  s.auto = d.auto !== false; s.tuck = d.tuck !== false; s.dress = d.dress !== false;
  if (d.gen && typeof d.gen === "object") s.gen = { inches: Math.round(num(d.gen.inches, GEN_IN[0], GEN_IN[1], 6)), balls: Math.round(num(d.gen.balls, GEN_BALLS[0], GEN_BALLS[1], 3)), pent: !!d.gen.pent, style: Math.round(num(d.gen.style, 0, 2, 0)) };
  s.mould = { items: (Array.isArray(d.mould && d.mould.items) ? d.mould.items : []).filter((k) => typeof k === "string" && /^[\w/ -]{1,80}$/.test(k)).slice(0, 60), mode: {} };
  for (const [k, m] of Object.entries((d.mould && d.mould.mode) || {})) if (s.mould.items.includes(k) && ["wide", "over", "under"].includes(m)) s.mould.mode[k] = m;
  // the farm's brand, as the studio placed it (on the bot's account this becomes the farm's: 10y9e-farm-look.js, 10uq-brand.js)
  if (d.brand && typeof d.brand === "object") {
    const b = d.brand, places = {};
    for (const [k, p] of Object.entries(b.places || {})) if (/^(hip|thigh|chest|shoulder)[LR]$|^(mons|tummy)$/.test(k) && p && typeof p === "object") places[k] = { size: num(p.size, 16, 200, 46), angle: num(p.angle, -180, 180, 0), dx: num(p.dx, -80, 80, 0), dy: num(p.dy, -80, 80, 0) };
    s.brand = { art: b.art === "full" ? "full" : "mark", look: ["seared", "healed", "ink"].includes(b.look) ? b.look : "seared", size: num(b.size, 16, 200, 46), places };
  }
  return s;
}
// what's shared with the room: the settings, no more
const shareOf = (s) => ({ cup: s.cup, breast: s.breast, wear: s.wear, belly: s.belly, auto: s.auto, tuck: s.tuck, dress: s.dress, mould: s.mould, gen: s.gen });

// ── telling the room, and hearing from it ──
const send = (type, data) => { try { if (W.ServerSend && W.ServerPlayerIsInChatRoom && W.ServerPlayerIsInChatRoom()) W.ServerSend("ChatRoomChat", makeMsg(type, data)); } catch (e) { /* not in a room */ } };
let toldAt = 0, askedAt = 0;
// On the farm's look (nearly everybody) only your cup and belly go out: everybody's Companion has the look itself.
// Only somebody who brought their own studio settings sends them whole.
const bellyStage = () => {
  const m = bellyMode(); if (m === "off") return 0;
  const s = m === "on" ? 3 : Math.max(0, Math.min(4, Math.round(Number(farmMe && farmMe.belly) || 0)), seedBelly());   // (the farm's, or your seed off the farm)
  const f = m === "studio" ? null : fillOut();   // (Fill-Out swells it for now)
  return f && f.p === "belly" ? bellyWithFill(s, f) : s;
};
let lastTold = "";
function tell(force) {
  if (onBot()) return;
  if (!force && Date.now() - toldAt < 8000) return;
  const e = S.on ? eff() : null, gn = e && e.gen;
  const msg = !S.on ? { on: false } : S.saved || !farm ? { on: true, body: shareOf(e) } : { on: true, farm: farm.at, cup: e.cup, bm: bellyMode(), bs: bellyStage(), ck: gn.inches, bl: gn.balls, pt: gn.pent ? 1 : 0, sy: gn.style };
  const sig = JSON.stringify(msg); if (!force && sig === lastTold) return;
  toldAt = Date.now(); lastTold = sig;
  send("body", msg);
}
// somebody on the farm's look, from the little they sent: our own copy of the look, their cup and belly
function fromFarm(m) {
  if (!farm) return null;
  const s = clean(farm.body); if (!s) return null;
  s.cup = Math.round(Math.max(0, Math.min(20, Number(m.cup) || 0)));
  // (Dec 8) somebody you watch over, with "Their belly as it was before they caught": the farm's belly for them flat on
  // your screen (a belly they picked themselves stays as they picked it). watchover.js
  const bs = woFlatBelly(m.from) && m.bm !== "on" ? 0 : Math.max(0, Math.min(4, Math.round(Number(m.bs) || 0)));
  s.belly = m.bm === "studio" ? farm.body.belly : bellyAt(farm.body.belly, bs);
  s.gen = { inches: clampTo(m.ck || 6, GEN_IN), balls: clampTo(m.bl || 3, GEN_BALLS), pent: !!m.pt, style: clampTo(m.sy, [0, 2]) };   // (an older Companion sends none: the farm's starting one)
  return s;
}
function ask() { if (onBot() || Date.now() - askedAt < 8000) return; askedAt = Date.now(); send("bodyAsk", {}); }
// (Dec 8) drawn again from what they last sent: a switch on your side changed how they're drawn (watchover.js)
export function drawnBodyRecheck(mn) { const o = others.get(Number(mn)); if (o && o.m) onBodyMsg(o.m); }
// a message from another Companion (index.js hands these over)
export function onBodyMsg(m) {
  const mn = m.from; if (!mn || (W.Player && mn === W.Player.MemberNumber) || onBot()) return;
  if (m.type === "bodyAsk") { if (S.on) setTimeout(() => tell(true), 300 + Math.random() * 1500); return; }
  if (m.type !== "body") return;
  if (!m.on) { if (others.delete(mn)) redrawMn(mn, 60); return; }
  const s = m.farm ? fromFarm(m) : clean(m.body); if (!s) return;
  let o = others.get(mn);
  if (o && JSON.stringify(o.S) === JSON.stringify(s)) { o.at = Date.now(); o.m = m; return; }   // nothin' changed: no drawin' again
  if (!o) { o = { S: s, E: makeEngine(mn), at: Date.now() }; others.set(mn, o); } else { o.S = s; o.at = Date.now(); }
  o.m = m;   // (what they sent, for drawnBodyRecheck)
  if (o.E) apply(o.E, s);
  hook(); redrawMn(mn, 120); setTimeout(() => redrawMn(mn, 0), 1500);
}

// ── one at a time (Nov 20, Laynie: "Is there any way to improve the drawing engine per browser? so its faster and not
// laggy?") ──
// The game draws somebody again the moment anything about them changes, right then. A room full of changes at once
// (walking in, several people changing) was all drawn in one go, and a fitted body takes a good part of a second the
// first time it's drawn at a new size or in new clothes, so the page froze till every one of them was done. Now once a
// frame has spent SPREAD_MS drawing people, anybody else with a drawn body waits for the next frame, showing their last
// picture meanwhile: they're marked "must draw" (the game's own mark), and the game draws them itself the next time it
// shows them. Somebody with no picture yet is drawn at once, and so are you: your own drawing never waits.
const SPREAD_MS = 40;
let frame = 0, frameAt = -1, spent = 0, putOff = 0, framesOk = false;
const builds = [];                                 // the last drawings of people: { who, ms, made, drawn, at }
const nowMs = () => (W.performance && typeof W.performance.now === "function" ? W.performance.now() : Date.now());
function frameTick() { frame++; try { W.requestAnimationFrame(frameTick); } catch (e) { framesOk = false; } }
function drawNow(C) {
  if (!framesOk) return true;
  if (frameAt !== frame) { frameAt = frame; spent = 0; }
  return spent < SPREAD_MS || C === W.Player || !C.Canvas || !seeOthers || typeof C.MemberNumber !== "number" || !others.has(C.MemberNumber);
}
function later(C) { putOff++; try { W.requestAnimationFrame(() => { C.MustDraw = true; }); } catch (e) { C.MustDraw = true; } }
const nameOf = (C) => (C === W.Player ? "you" : String((C && (C.Nickname || C.Name)) || "somebody") + (C && C.MemberNumber ? " (" + C.MemberNumber + ")" : ""));
function engineOf(C) { if (C === W.Player) return mine.E; const o = C && typeof C.MemberNumber === "number" ? others.get(C.MemberNumber) : null; return o ? o.E : null; }
function noteBuild(C, ms, since) {
  const E = engineOf(C); let made = 0, drawn = false;
  let saved = 0;
  try { const p = E && E.perf ? E.perf().last : null; if (p && p.at >= since) { drawn = true; made = p.made; saved = p.saved || 0; } } catch (e) { /* fine */ }
  builds.push({ who: nameOf(C), ms: Math.round(ms), made, saved, drawn, at: Date.now() }); if (builds.length > 40) builds.shift();
}
// what /farmmem shows (memlog.js): the last drawings, the slowest pieces, how often somebody waited a frame
export function drawnBodyPerf() {
  const slow = [], kept = [];
  const each = [["you", mine.E], ...Array.from(others.entries()).map(([mn, o]) => [nameOf(charOf(mn) || { MemberNumber: mn }), o.E])];
  for (const [who, E] of each) if (E && E.perf) { try { const p = E.perf(); for (const s of p.slow) slow.push(Object.assign({ who }, s)); kept.push([who, p.keptMB]); } catch (e) { /* fine */ } }
  slow.sort((a, b) => b.ms - a.ms);
  const recent = builds.filter((b) => Date.now() - b.at < 900000);
  return { recent: recent.slice(-8), worst: recent.slice().sort((a, b) => b.ms - a.ms).slice(0, 3), slow: slow.slice(0, 6), putOff, kept };
}
export function drawnBodyPerfText() {
  const p = drawnBodyPerf(), b = (x) => x.who + " " + x.ms + " ms" + (x.made || x.saved ? " (" + [x.made ? x.made + " drawn fresh" : "", x.saved ? x.saved + " from saved" : ""].filter(Boolean).join(", ") + ")" : "");
  const lines = ["Drawin' people (the last quarter hour):"];
  lines.push("  the last few: " + (p.recent.length ? p.recent.map(b).join(" · ") : "none yet"));
  if (p.worst.length) lines.push("  the slowest: " + p.worst.map(b).join(" · "));
  if (p.slow.length) lines.push("  the slowest pieces: " + p.slow.map((s) => s.label + " on " + s.who + " " + s.ms + " ms" + (s.made ? ", drawn fresh" : "")).join(" · "));
  lines.push("  waited a frame: " + p.putOff + " times" + (p.kept.length ? " · keepin': " + p.kept.map(([who, mb]) => who + " " + mb + " MB").join(", ") : ""));
  const fs = fitStoreStats();
  lines.push("  fittin' in the background: " + (bgOn ? "on" + (W.CurrentScreen === "ChatRoom" ? "" : " (not on this screen)") + " · last picture kept up " + BG.held + " times, drawn again " + BG.rounds + " times, shown part-done " + BG.part + ", let through after " + (HOLD_MS / 1000) + " s " + BG.let + (BG.gaveUp ? ", never finished so fitted all at once " + BG.gaveUp : "") : "off (/farmfits bg on)"));
  lines.push("  saved fits: " + (fs.on ? fs.count + " saved (" + fs.mb + " MB), " + fs.taken + " used this time, " + fs.kept + " saved this time" + (fs.waiting ? ", " + fs.waiting + " waitin' to save" : "") + (fs.shared ? " · kept by the BC Client for all your accounts, " + (fs.pulled || 0) + " brought in from the others this time" : "") : "off" + (fs.why ? ", " + fs.why : "")) + " · /farmfits clear starts them over" + (fs.shared ? " (for every account)" : ""));
  return lines.join("\n");
}
// for the memory log's half-minute line: the slowest drawing since the last one, and how many
let perfSeen = 0;
export function drawnBodyPerfTick() { const n = builds.filter((x) => x.at > perfSeen), max = n.reduce((m, x) => Math.max(m, x.ms), 0); perfSeen = Date.now(); return { n: n.length, max, off: putOff }; }

// ── FITTING IN THE BACKGROUND (Nov 30, Laynie: "The fitting bodies in the background", then "let's do the background
// fitting as planned, and see how it works out") ──
// The first drawing of somebody in a new look fitted every piece on them there and then, and the page stood still till
// it was done. Now, in a chat room, a drawing fits what it can in LAZY_MS (always one piece at least) and puts the rest
// off (body-engine.js). It's drawn on a spare sheet: if anything was put off, or a picture it needs is still on its way,
// the person's last picture goes back up, and they're drawn again in the page's next quiet moment, a piece or so each
// time, till nothin's left to fit. Only then does the new picture show, whole, everything on it fitted once.
// Somebody with no picture yet shows what's done so far (the game's own clothes for the pieces still to come) and more
// of it each time. A picture held back past HOLD_MS goes through as it is. In the wardrobe, or anywhere that isn't a
// chat room, it's all fitted at once, as before, so what you change there shows straight away.
// /farmfits bg off turns it off on this computer, /farmfits bg on back on.
// (Dec 1, Laynie: "with it on, the clothes render for her normal body, instead of our modified one". Alexia, an R cup:
// her look never finished fitting, so the game's clothes showed on her, and she was drawn again and again for nothin'.
// The engine keeps what her look uses now. And whatever else might ever keep somebody from finishing: past STUCK_MS
// still unfinished, they're fitted all at once instead, for GIVE_UP_MS.)
const LAZY_MS = 24, HOLD_MS = 5000, STUCK_MS = 30000, GIVE_UP_MS = 300000, BG_KEY = "farmhand-fit-background";
let lazyNow = null, spare = null, bgOn = true;
try { bgOn = LS.getItem(BG_KEY) !== "0"; } catch (e) { /* on */ }   // (the computer's, not an account's: acct.js DEVICE)
const fullShown = new WeakMap(), heldSince = new WeakMap(), stuckSince = new WeakMap(), noLazy = new WeakMap(), rounds = new Set();
const BG = { held: 0, rounds: 0, part: 0, let: 0, gaveUp: 0 };
const sheet = (c) => !!c && typeof c.getContext === "function" && c.width > 0 && c.height > 0;
function lazyFor(C) {
  if (!bgOn || W.CurrentScreen !== "ChatRoom") return null;
  if ((noLazy.get(C) || 0) > Date.now()) return null;
  const E = engineOf(C); return E && typeof E.lazyTally === "function" ? E : null;
}
// one spare pair of sheets, the size of the game's, passed back and forth
function spareLike(cv) {
  const fits = (c) => sheet(c) && c.width === cv.width && c.height === cv.height;
  let s = spare; spare = null;
  if (!s || !fits(s[0]) || !fits(s[1])) { const mk = () => { const c = W.document.createElement("canvas"); c.width = cv.width; c.height = cv.height; return c; }; s = [mk(), mk()]; }
  return s;
}
function bgStart(C, E) {
  try { E.lazyTally(); } catch (e) { /* fresh anyway */ }
  const long = heldSince.has(C) && Date.now() - heldSince.get(C) > HOLD_MS;
  if (long) { heldSince.delete(C); BG.let++; }
  let old = null;
  if (!long && fullShown.get(C) !== false && sheet(C.Canvas) && sheet(C.CanvasBlink)) {
    old = [C.Canvas, C.CanvasBlink]; const s = spareLike(C.Canvas); C.Canvas = s[0]; C.CanvasBlink = s[1];
  }
  lazyNow = C;
  return { E, old, da: C.DrawnAssets };
}
function bgEnd(C, bg) {
  lazyNow = null;
  let t = null; try { t = bg.E.lazyTally(); } catch (e) { t = null; }
  const drew = !!(t && t.drew), ran = drew || bg.da === undefined || C.DrawnAssets !== bg.da;   // (the game starts each drawing with a fresh list of what it drew)
  const unfinished = drew && (t.put > 0 || t.waiting > 0);
  if (bg.old) {
    if (!ran || unfinished) {   // the last picture, back up; the new sheet's the spare again
      spare = [C.Canvas, C.CanvasBlink]; C.Canvas = bg.old[0]; C.CanvasBlink = bg.old[1];
      if (unfinished) { BG.held++; if (!heldSince.has(C)) heldSince.set(C, Date.now()); }
    } else spare = bg.old;
  }
  if (ran && !unfinished) { fullShown.set(C, true); heldSince.delete(C); stuckSince.delete(C); }
  else if (ran && unfinished && !bg.old) { fullShown.set(C, false); BG.part++; }   // (what's done so far shows: no picture to keep up)
  if (unfinished && !stuckSince.has(C)) stuckSince.set(C, Date.now());
  if (unfinished && Date.now() - stuckSince.get(C) > STUCK_MS) {   // never finishin': all at once for a while, and right now
    stuckSince.delete(C); heldSince.delete(C); noLazy.set(C, Date.now() + GIVE_UP_MS); BG.gaveUp++;
    warnSome("[Farmhand Companion] fitting in the background never finished, fitted all at once for a while:", nameOf(C));
    roundSoon(C, 0); return;
  }
  // (only waitin' on a picture: its loading brings them round, and this, while their last picture's held up, in case it
  // doesn't. Not past that: a picture that never comes would have them drawn again every moment for nothin'.)
  if (unfinished && t.put > 0) roundSoon(C, 0);
  else if (unfinished && heldSince.has(C)) roundSoon(C, 400);
}
// drawn again in the page's next quiet moment, or after ms (the game draws them itself once they're marked)
function roundSoon(C, ms) {
  if (rounds.has(C)) return; rounds.add(C);
  const go = () => { rounds.delete(C); if (C === W.Player || (W.ChatRoomCharacter || []).includes(C)) { BG.rounds++; C.MustDraw = true; } };
  if (!ms) { try { if (typeof W.requestIdleCallback === "function") { W.requestIdleCallback(go, { timeout: 250 }); return; } } catch (e) { /* not this browser */ } }
  setTimeout(go, ms || 30);
}
export function fitBackground(on) {
  if (on != null) { bgOn = !!on; try { LS.setItem(BG_KEY, bgOn ? "1" : "0"); } catch (e) { /* fine */ } }
  return Object.assign({ on: bgOn }, BG);
}
if (W.__FARMHAND_TEST__) W.__fitBackground = { BG, fullShown, heldSince, stuckSince, noLazy, get spare() { return spare; } };

// every drawing of a person, timed, and spread out (above), and fitted in the background (just above). Its own guard:
// hook() below tries again if any of its hooks fails, and this one must only ever go in once.
let spreadHooked = false;
let shadowAgain = 0;   // (ECHS's stand-in of you, last redrawn: once a second at most)
function hookSpread() {
  if (spreadHooked || !sdk) return;
  try {
    sdk.hookFunction("CharacterAppearanceBuildCanvas", 1, (args, next) => {
      const C = args[0]; if (!C || onBot()) return next(args);
      if (!drawNow(C)) { later(C); return undefined; }
      const t0 = nowMs(), since = Date.now();
      let bg = null; try { const E = lazyFor(C); if (E) bg = bgStart(C, E); } catch (e) { bg = null; lazyNow = null; warnSome("[Farmhand Companion] fitting in the background:", e); }
      try { return next(args); } finally {
        if (bg) { try { bgEnd(C, bg); } catch (e) { lazyNow = null; warnSome("[Farmhand Companion] fitting in the background:", e); } }
        const ms = nowMs() - t0; spent += ms; try { noteBuild(C, ms, since); } catch (e) { /* only the clock */ }
      }
    });
    spreadHooked = true;
  } catch (e) { console.warn("[Farmhand Companion] drawin' people one at a time unavailable:", e); spreadHooked = true; }   // (not there in this game: no tryin' again)
}

function hook() {
  hookSpread();
  if (hooked || !sdk) return; hooked = true;
  try {
    sdk.hookFunction("CommonDrawAppearanceBuild", 2, (args, next) => {
      const C = args[0]; if (!C || onBot()) return next(args);
      let E = null;
      // (Dec 2: ECHS's illusions draw you on your own screen as a stand-in of its own, wearin' what it shows you: your body all the same)
      if (C === W.Player || C.CharacterID === "HypnosisAddonIllusion") { if (S.on) E = mine.E || engine(); }
      else if (seeOthers && typeof C.MemberNumber === "number") { const o = others.get(C.MemberNumber); if (o) { o.at = Date.now(); if (!o.E) { o.E = makeEngine(C.MemberNumber); if (o.E) apply(o.E, o.S); } E = o.E; } }
      if (!E) return next(args);
      fresh = false;
      let out;
      try { out = E.draw(C, args[1], (cb2) => { args[1] = cb2; return next(args); }); }
      catch (e) { warnSome("[Farmhand Companion] drawn body:", e); return next(args); }
      if (fresh) {   // (a new picture takes a moment to load)
        if (typeof C.MemberNumber === "number") { const mn = C.MemberNumber; redrawMn(mn, 250); setTimeout(() => redrawMn(mn, 0), 1200); }
        else if (Date.now() - shadowAgain > 1000) { shadowAgain = Date.now(); setTimeout(() => { try { if (typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(C); } catch (e) { /* ECHS's own, gone */ } }, 1200); }
      }
      return out;
    });
    // into a room: say what you look like, and ask what everybody else does
    sdk.hookFunction("ChatRoomSync", 0, (args, next) => { const r = next(args); setTimeout(() => { if (S.on) tell(true); if (seeOthers) ask(); }, 2500); return r; });
  } catch (e) { console.warn("[Farmhand Companion] drawn body unavailable:", e); hooked = false; }
}

export function initDrawnBody(mod) {
  sdk = mod; load();
  // (each account its own drawn body, Nov 24: its own settings, and nothin' of the last account's farm sizes)
  onAccount(() => { load(); farmMe = null; mine.E = null; try { if (S.on) redraw(300); } catch (e) { /* not up yet */ } });
  setInterval(prune, 20000);
  setInterval(saveLearned, 30000);   // (what each body's learned about its pieces, saved for next time)
  if (typeof W.requestAnimationFrame === "function") { framesOk = true; frameTick(); }   // (the frames, counted: one at a time, above)
  // the saved fits, opened as soon as the game says which version it is, so they're ready before anybody's drawn
  const openFits = (n) => { if (fitStore() || fits === false || n > 40) return; setTimeout(() => openFits(n + 1), 500); }; openFits(0);
  setTimeout(() => {
    if (S.on && engine()) { W.__farmDrawnBody = true; redraw(500); }   // (switched on last time: back on once the game is up)
    hook(); if (S.on) tell(true); if (seeOthers) ask();
  }, 3000);
}

// ── what the Toggles screen shows and does ──
export function drawnBodyState() {
  const up = itemOf(W.Player, "BodyUpper"), cups = (W.FarmBreasts && W.FarmBreasts.CUPS) || [], e = eff();
  return { on: !!S.on, cup: e.cup, cupName: cups[e.cup] || "?", cups, cupSet: !!S.cupSet, farmCup: farmMe && farmMe.cup >= 1 ? farmMe.cup : 0, farmBelly: farmMe ? farmMe.belly : 0, bellyMode: bellyMode(),
           chest: up && up.Asset ? up.Asset.Name : "", fromStudio: !!S.saved, fromFarm: !S.saved && !!farm,
           belly: !!(e.belly && e.belly.std && e.belly.std.on), seeOthers, othersHere: Array.from(others.keys()).filter((mn) => charOf(mn)).length };
}
// ── the farm's look, from the bot (index.js hands these over) ──
// the bot's welcome says which look it has: the "at" to ask with, or null when this one's already here
// (built in since Oct 26: nothin' is asked for or taken from the bot any more)
export function farmLookWanted() { return null; }
export function onFarmLook() { /* an older bot still sendin' it: the built-in look wins */ }
// your belly: "farm" (as full or pregnant as the farm has you, the default), "on" (always, the large one), "off", or
// "studio" (as your own studio has it)
export function drawnBodyBelly(mode, say) {
  S.bellyMode = ["farm", "on", "off", "studio"].includes(mode) ? mode : "farm"; delete S.bellyOn; save(); if (mine.E) apply(mine.E, eff()); redraw(60); tell(true);
  if (say) say({ farm: "Your belly follows the farm: it shows, and grows, as you fill up or get bred.", on: "Belly always on.", off: "Belly off.", studio: "Your belly is the one your own studio has." }[S.bellyMode]);
}
// back to the farm's look, from settings of your own
export function drawnBodyUseFarm(say) {
  delete S.saved; S.cupSet = false; save(); if (mine.E) apply(mine.E, eff()); redraw(60); tell(true);
  if (say) say("Back to the farm's look.");
}
export function drawnBodySet(on, say) {
  S.on = !!on; save();
  if (S.on) {
    if (!engine()) { S.on = false; save(); return say && say("The drawn body didn't load. Reload the page and try again."); }
    bellyTrial(0);                // (the old belly test would be a second belly)
    W.__farmDrawnBody = true; hook();
  } else W.__farmDrawnBody = false;
  tell(true);
  redraw(60); setTimeout(() => redraw(0), 800);
  if (say) {
    const st = drawnBodyState();
    if (!S.on) say("Drawn body off. You're the game's own picture again, for you and everybody else.");
    else if (S.cup >= 6 && st.chest !== "XLarge") say("Drawn body on, " + st.cupName + " cup. Your chest needs to be the game's biggest size (wardrobe, body, upper body: the largest) for the drawn breasts to show; the belly and fitting work already.");
    else say("Drawn body on: " + st.cupName + " cup" + (st.belly ? " with your belly" : "") + ". Everyone here with the Companion sees it too.");
  }
}
export function drawnBodySeeOthers(on, say) {
  seeOthers = !!on; try { LS.setItem(SEE_KEY, on ? "1" : "0"); } catch (e) { /* fine */ }
  for (const mn of others.keys()) redrawMn(mn, 60);
  if (on) { hook(); ask(); }
  if (say) say(on ? "You'll see other people's drawn bodies." : "Other people are drawn the game's own way on your screen.");
}
export function drawnBodyCup(i, say) {
  const n = W.FarmBreasts ? W.FarmBreasts.CUPS.length : 21;
  if (i === "auto") { S.cupSet = false; save(); if (mine.E) apply(mine.E, eff()); redraw(60); tell(true); if (say) say("Your cup follows the farm: " + drawnBodyState().cupName + " now, and it changes as you grow."); return; }
  S.cup = Math.max(6, Math.min(n - 1, Math.round(Number(i) || 0))); S.cupSet = true; save(); if (mine.E) apply(mine.E, eff()); redraw(60); tell(true);
  if (say) say("Cup: " + drawnBodyState().cupName + ", whatever the farm does. Pick Follow the farm to have it grow with you again.");
}
function take(d, say, from) {
  const s = clean(d); if (!s) throw new Error("the settings are damaged");
  s.on = S.on; s.bellyMode = S.bellyMode; s.bellyOn = S.bellyOn; s.cupSet = S.cupSet; s.cup = S.cupSet ? S.cup : s.cup; s.saved = typeof d.saved === "string" ? d.saved.slice(0, 40) : new Date().toISOString();
  S = s; mine.S = S; save(); if (mine.E) apply(mine.E, eff()); redraw(60); tell(true);
  if (say) say("Settings " + from + " put in: " + drawnBodyState().cupName + " cup" + (S.belly.std && S.belly.std.on ? ", your belly" : "") + ", " + Object.keys(S.wear).length + " piece choices. " + (S.on ? "" : "Switch the drawn body on to see it."));
  return true;
}
// the code from the studio's "Copy for the Companion" button
export function drawnBodyPaste(text, say) {
  try {
    const t = String(text || "").trim(); if (!t.startsWith(CODE_HEAD)) throw new Error("that isn't a code from the studio (it starts with " + CODE_HEAD + ")");
    const raw = W.LZString && typeof W.LZString.decompressFromBase64 === "function" ? W.LZString.decompressFromBase64(t.slice(CODE_HEAD.length)) : null;
    const d = raw && JSON.parse(raw); if (!d || typeof d !== "object" || d.v !== 1) throw new Error("the code is damaged or from a newer studio");
    return take(d, say, "from the code");
  } catch (e) { if (say) say("I couldn't read that code: " + (e && e.message || e)); return false; }
}
// straight from the studio, while it's running on this computer: what its Save buttons last saved
export async function drawnBodyFromStudio(say) {
  try {
    const get = async (f) => { const r = await fetch(STUDIO + "/__studio/fits/" + f, { cache: "no-store" }); if (!r.ok) throw new Error(f + ": " + r.status); return r.json(); };
    const [br, be, it, bd] = await Promise.all([get("breasts.json"), get("belly.json").catch(() => null), get("items.json").catch(() => null), get("brand.json").catch(() => null)]);
    if (!br) throw new Error("the studio hasn't saved any breasts yet (Save the breasts)");
    return take({ cup: br.cup, breast: br, wear: br.wear, belly: be && be.fits, tuck: br.tuck, dress: br.dress, mould: it ? { items: it.mould || [], mode: it.mouldMode || {} } : null, brand: bd || null, saved: br.saved }, say, "from your studio");
  } catch (e) { if (say) say("I couldn't reach your studio (" + (e && e.message || e) + "). Is it running? Start the studio.bat, then try again. Or use its Copy for the Companion button and paste the code here."); return false; }
}

// ── how much it's holding (memlog.js writes this down every half minute, for chasing the page running out of room) ──
export function drawnBodyMemory() {
  let kept = 0, engines = 0;
  for (const E of [mine.E, ...Array.from(others.values()).map((o) => o.E)]) if (E) { engines++; try { kept += E.keptBytes ? E.keptBytes() : 0; } catch (e) { /* fine */ } }
  return { engines, others: others.size, pictures: used.size, keptMB: Math.round(kept / 1e6) };
}
