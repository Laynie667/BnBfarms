/* WHAT'S IN THIS FILE (messes.js)
   THE FARM'S OWN MESSES on players, drawn by the Companion (Laynie, Oct 15: "i love it and it needs to be integrated").
   The look is the studio's (studio/web/splatters.js, window.FarmMess): the game's own splatter strands, stamped where it
   landed, flipped and turned and narrowed, tinted and textured for each substance (cum, piss, milk, honey, maple,
   chocolate, strawberry, slime), smears for the thick ones (cream, cake, mud, mash), blended and smudged at the edges,
   layered as deep as it gets.

   • When the farm marks you (a load, a trap's mess: the "mark" the bot sends your Companion, with "Farm can mark my
     body" on), your Companion keeps a list of what landed where, and draws it on you. ?wash clears it.
   • It tells the room your list (a small hidden message), and every other Companion draws your messes on you the same
     way; theirs come to you. Players without the Companion see the game's own splatters, which still go on as before.
   • It follows your body: each mess is kept to where your skin is (the game's own body pictures, as it draws them), and
     moves with you when you kneel or go on all fours.
*/
import "../../studio/web/splatters.js";
import "../../studio/web/brand-drawing.js";
import FARM_LOOK from "../../shared/farm-look.json";   // window.FarmBrand: the farm's brand
const cleanBrand = (b) => W.FarmBrand.clean(b), brandReady = (b) => W.FarmBrand.ready(b), paintBrand = (...a) => W.FarmBrand.paint(...a);
import { makeMsg } from "../../shared/protocol.js";
import { BOT_MEMBER } from "./config.js";
import { LS, onAccount } from "./acct.js";   // each account its own (Nov 24)
import { woNoMess } from "./watchover.js";
import { rosyNow, rosyAdd } from "../../shared/training.js";

const W = window, KEY = "farmhand-messes", MAX = 60, ROSY_KEY = "farmhand-rosy";
// THE ROSY REAR (Dec 8, drones step 5 batch 2): a trainer's corrections warm it, pink to red, fadin' over an hour. No welts,
// no bruises. Drawn on the skin like a mess (under clothes), and told to the room with the messes, so everybody's Companion
// shows it. { v: 0 to 1, at: when it was that }: it fades from there.
let myRosy = null;
function loadRosy() { try { const v = JSON.parse(LS.getItem(ROSY_KEY)); myRosy = v && Number(v.v) > 0 ? { v: Math.min(1, +v.v), at: +v.at || 0 } : null; } catch (e) { myRosy = null; } }
const rosyLevel = (r) => rosyNow(r, Date.now());
export function messRosy(add) {
  if (!(Number(add) > 0)) return false;
  myRosy = rosyAdd(myRosy, Math.min(0.6, Number(add)));
  try { LS.setItem(ROSY_KEY, JSON.stringify(myRosy)); } catch (e) { /* fine */ }
  tell(true); redrawMe(); return true;
}
export function messRosyClear() { if (!myRosy) return; myRosy = null; try { LS.removeItem(ROSY_KEY); } catch (e) { /* fine */ } tell(true); redrawMe(); }
export const messRosyNow = () => rosyLevel(myRosy);
// the bot's own account never draws anybody's messes, so it never asks for them or keeps them (Oct 27: every ask made
// every Companion in the room send its whole list, all of it downloaded on the bot's connection)
const onBot = () => !!(W.Player && W.Player.MemberNumber === BOT_MEMBER);
let sdk = null, hooked = false;
let mine = [];
// THE FARM'S BRAND (Laynie, Oct 29): the logo, seared on where the farm put it (?brand <who> logo), drawn with the messes
// (under them, on the skin, under clothes) for everybody with a Companion. myBrand comes from the farm; others tell us theirs.
let myBrand = null;
// the bot says where; the look (art, seared or healed, size, each spot's nudge) is the farm's, baked in from the studio
// (tools/farm-look-bake.mjs → shared/farm-look.json "brand")
function brandLook(b) {
  const look = (FARM_LOOK && FARM_LOOK.brand) || {}, per = (look.places || {})[b.place] || {};
  return Object.assign({ art: look.art || "mark", look: look.look || "seared", size: per.size || look.size || 46, angle: per.angle || 0, dx: per.dx || 0, dy: per.dy || 0 }, b);
}
export function messBrand(b) {
  const nb = b && b.place ? cleanBrand(brandLook(b)) : null;
  if (JSON.stringify(nb) === JSON.stringify(myBrand)) return;
  myBrand = nb; tell(true); redrawMe();
  if (nb && !brandReady(nb)) setTimeout(redrawMe, 600);   // (the picture takes a moment the first time)
}
// what happened last, for /farmmess (Laynie, Oct 20: a mess drawn on everybody but her)
const DIAG = { marks: [], draw: null, draws: 0, lastErr: "", got: 0 };                                  // [{ k: kind, a: [areas], s: seed, t: when }]
const others = new Map();                       // member → { list, at }
// the bot's colours for its messes (10u7-traps-3.js MESS, CFG.PISS_COLOR), back to the kind of mess
const BY_COLOR = { "#fff4dc": "cream", "#e0a030": "honey", "#8b4a1c": "maple", "#4a2a18": "chocolate", "#e04a6a": "strawberry", "#f7f7f0": "milk",
  "#5fae3a": "slime", "#6b4a2b": "mud", "#d8c08a": "mash", "#d9c13a": "piss", "#ffd8e6": "cake",
  "#e07a1f": "pumpkin", "#b8702a": "caramel", "#7fead0": "ecto", "#d9902e": "cider", "#7a3fb0": "brew", "#15121c": "ink",
  "#fffdf8": "icing", "#6e4128": "cocoa", "#f1e0aa": "eggnog", "#e23a52": "peppermint", "#a3162b": "wax",
  "#e7a3c8": "dye", "#f2c230": "pollen", "#fce6ef": "marshmallow", "#5b2245": "grape" };
const AREA_OF = { face: "face", forehead: "forehead", chest: "chest", tummy: "tummy", hair: "hair", thighs: "thighL", back: "back" };

function load() { try { const v = JSON.parse(LS.getItem(KEY)); if (Array.isArray(v)) mine = v.filter(ok).slice(-MAX); } catch (e) { mine = []; } }
function save() { try { LS.setItem(KEY, JSON.stringify(mine)); } catch (e) { /* fine */ } }
const ok = (e) => e && typeof e.k === "string" && W.FarmMess && W.FarmMess.KINDS[e.k] && Array.isArray(e.a) && Number.isFinite(e.s);
const clean = (list) => (Array.isArray(list) ? list.filter(ok).slice(-MAX).map((e) => ({ k: e.k, a: e.a.filter((x) => typeof x === "string" && W.FarmMess.AREAS[x]).slice(0, 6), s: e.s | 0, t: +e.t || 0, m: Math.max(0.5, Math.min(3, Number(e.m) || 1)) })) : []);

// ── the farm marked you: what landed, and where ──
export function messFromMark(m) {
  DIAG.marks.push({ at: Date.now(), mess: m && m.mess, splat: m && m.splat, farmMess: !!W.FarmMess }); if (DIAG.marks.length > 5) DIAG.marks.shift();
  if (!m || !Array.isArray(m.splat) || !m.splat.length || !W.FarmMess) return false;
  const kind = (typeof m.mess === "string" && W.FarmMess.KINDS[m.mess]) ? m.mess : (typeof m.color === "string" ? BY_COLOR[m.color.toLowerCase()] : null) || "cum";
  const a = [];
  for (const x of m.splat) { const k = AREA_OF[x]; if (k && !a.includes(k)) a.push(k); }
  // a wet mess runs: from the belly onto the thighs, now and then
  if (a.includes("tummy") && ["cum", "piss", "milk", "honey", "maple", "chocolate", "strawberry", "slime", "caramel", "ecto", "cider", "brew", "ink", "cocoa", "eggnog", "peppermint", "dye", "grape"].includes(kind) && Math.random() < 0.4) a.push(Math.random() < 0.5 ? "thighL" : "thighR");
  if (!a.length) a.push("chest");
  const amt = Number(m.amount) > 0 ? Math.max(0.5, Math.min(3, Number(m.amount))) : 1;   // a bigger load, a bigger mess
  mine.push({ k: kind, a, s: (Math.random() * 1e9) | 0, t: Date.now(), m: Math.round(amt * 10) / 10 });
  if (mine.length > MAX) mine = mine.slice(-MAX);
  save(); tell(true); redrawMe();
  return true;
}
export function messWash() { if (!mine.length) return false; mine = []; save(); tell(true); redrawMe(); return true; }
export function messCount() { return mine.length; }
// a rinse at the water (Oct 26): about a third of the messes come off, the oldest first
export function messRinse() { if (!mine.length) return false; mine = mine.slice(Math.max(1, Math.ceil(mine.length / 3))); save(); tell(true); redrawMe(); return true; }

// ── telling the room, and hearing from it ──
const send = (type, data) => { try { if (W.ServerSend && W.ServerPlayerIsInChatRoom && W.ServerPlayerIsInChatRoom()) W.ServerSend("ChatRoomChat", makeMsg(type, data)); } catch (e) { /* not in a room */ } };
let toldAt = 0, askedAt = 0;
function tell(force) {
  if (!force && Date.now() - toldAt < 8000) return; toldAt = Date.now();
  const o = { list: mine }, rv = rosyLevel(myRosy);
  if (myBrand) o.brand = myBrand;
  if (rv > 0.01) o.rosy = Math.round(rv * 1000) / 1000;   // (how warm it is now: theirs fades it from when they heard)
  send("mess", o);
}
function ask() { if (onBot() || Date.now() - askedAt < 8000) return; askedAt = Date.now(); send("messAsk", {}); }
export function onMessMsg(m) {
  const mn = m.from; if (!mn || (W.Player && mn === W.Player.MemberNumber) || onBot()) return;
  if (m.type === "messAsk") { if (mine.length || myBrand || rosyLevel(myRosy) > 0.01) setTimeout(() => tell(), 300 + Math.random() * 1500); return; }
  if (m.type !== "mess") return;
  const list = clean(m.list), brand = m.brand ? cleanBrand(m.brand) : null, rv = Math.max(0, Math.min(1, Number(m.rosy) || 0));
  const rosy = rv > 0.01 ? { v: rv, at: Date.now() } : null;
  if (!list.length && !brand && !rosy) { if (others.delete(mn)) redrawMn(mn); return; }
  others.set(mn, { list, brand, rosy, at: Date.now() }); hook(); redrawMn(mn);
  if (brand && !brandReady(brand)) setTimeout(() => redrawMn(mn), 600);
}

// ── drawing ──
const charOf = (mn) => (W.Player && W.Player.MemberNumber === mn ? W.Player : (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn) || null);
const againT = new Map();
function redrawMn(mn, soon) { clearTimeout(againT.get(mn)); againT.set(mn, setTimeout(() => { try { const C = charOf(mn); if (C && typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(C); } catch (e) { /* fine */ } }, soon || 80)); }
const redrawMe = () => { if (W.Player) redrawMn(W.Player.MemberNumber); };
// (Dec 8: somebody you watch over, with "No messes drawn on them": none on your screen. watchover.js)
const listFor = (C) => (C === W.Player ? mine : woNoMess(C.MemberNumber) ? [] : (others.get(C.MemberNumber) || {}).list || []);
const brandFor = (C) => (C === W.Player ? myBrand : (others.get(C.MemberNumber) || {}).brand || null);
// how warm their rear is, in 20 steps (0: none), for the drawing and its key (somebody you watch over with "No messes
// drawn on them": none on your screen either)
const rosyFor = (C) => { const r = C === W.Player ? myRosy : woNoMess(C.MemberNumber) ? null : (others.get(C.MemberNumber) || {}).rosy; return Math.round(rosyLevel(r) * 20) / 20; };
const rosyStep = new Map();   // member → the step last drawn (a fresh drawing only when it's changed)
// the body's own pictures, loaded once each (for keeping a mess on the skin)
const imgs = new Map();
function img(src, mn) {
  let i = imgs.get(src); if (i) return i.complete && i.naturalWidth ? i : null;
  i = new Image(); i.onload = () => redrawMn(mn, 100); i.src = src; imgs.set(src, i); return null;
}
if (W.FarmMess && W.FarmMess.loadStamps) W.FarmMess.loadStamps("").then((n) => { if (n) { redrawMe(); for (const mn of others.keys()) redrawMn(mn); } });
const BODY = /(?:^|\/)(?:BodyUpper|BodyLower|Head|Arms|ArmsLeft|ArmsRight|Hands|HandsLeft|HandsRight|Pussy)\/[^?#]*\.(?:png|webp|jpe?g)/i;
// one picture per character, made again only when their list or their body changes
const made = new Map();   // member → { key, src, dx, dy }
// every skin picture of their last whole drawing: some bodies (Echo's, EchoV2) draw the skin late, after what's worn,
// so this drawing's skin isn't all there yet when the mess goes on (Laynie, Oct 20: only her kneeling legs were seen)
const skinOf = new Map();   // member → [[src, x, y]]
// an old picture comes out of the game's lists once the new one has had time to load: the game keeps every picture it's
// handed (and a copy on the graphics card) for good, so without this every pose, every new mess and every minute of a
// fresh one running piled up another picture till the page ran out of room and crashed
function forget(src) {
  if (!src || typeof src !== "string") return;   // (a drawing handed over as itself, R133 on: nothing was kept)
  setTimeout(() => {
    for (const p of made.values()) if (p.src === src) return;   // somebody's wearing that very picture again
    try { const m = W.GLDrawImageCache; if (m && typeof m.delete === "function") m.delete(src); } catch (e) { /* fine */ }
    try { const m = W.DrawImageCache; if (m && typeof m.delete === "function") m.delete(src); } catch (e) { /* fine */ }
    try { const gl = W.GLDrawCanvas && W.GLDrawCanvas.GL, tc = gl && gl.textureCache; const t2 = tc && tc.get(src); if (t2) { if (t2.texture) gl.deleteTexture(t2.texture); tc.delete(src); } } catch (e) { /* fine */ }
  }, 5000);
}
function keep(mn, p) { const was = made.get(mn); made.set(mn, p); if (was && was.src && was.src !== p.src) forget(was.src); }
// OUR DRAWN BODY (Nov 30, Laynie: "some of the messes follow the bc body instead of our drawn tits and bellies"). The drawn
// belly, breasts and cock come to the game as drawings marked "skin" (body-engine.js put), not as the game's pictures, so
// a mess was kept to the game's own outline and landed at the game's own spots: cut off where a big belly or big breasts
// stick out past it, and sat where the game's chest and tummy would be. Now they count as skin, and a mess on the chest
// or the tummy lands on the drawn breasts or belly, spread to their size. Which part a drawing is goes by what it carries
// and the order the engine puts them in: the breasts carry their nipples, a drawn cock its anchor, and the belly is the
// big one before them (the nipples and the marks on the breasts are small, and after them).
function partOf(src, body) {
  if (!src || typeof src !== "object" || src.__farmFrom !== "skin") return null;
  if (Array.isArray(src.nips)) return "breasts";
  if (src.ax != null) return "cock";
  if ((src.width || 0) >= 100 && (src.height || 0) >= 100 && !body.some((b) => b[3] === "breasts" || b[3] === "belly")) return "belly";
  return null;
}
// where there's anything on a drawing (kept per drawing: the engine keeps the same one till the shape changes)
const bounds = new WeakMap();
function boundsOf(cv) {
  const w = cv.width || 0, h = cv.height || 0, had = bounds.get(cv); if (had && had.cw === w && had.ch === h) return had;
  let r = { x: 0, y: 0, w, h, cw: w, ch: h };
  try { const d = cv.getContext("2d").getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 >= 0) r = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, cw: w, ch: h }; } catch (e) { /* the whole drawing, then */ }
  bounds.set(cv, r); return r;
}
// each spot a mess lands on, [x, y, spread] on the character's drawing: the game's usual spots, or the drawn breasts and
// belly. (The spread stays near the game's own: grown with big breasts, its strands came out fat and blurred. So on big
// breasts it lands somewhere across them, a different place each load, and on the belly, on what shows under the breasts.)
function messSpots(body, names, over, seed) {
  const up = body.find((b) => typeof b[0] === "string" && /\/BodyUpper\//.test(b[0])), ox = up ? up[1] : 0, oy = up ? up[2] - over : 0;
  const box = (part) => { const b = body.find((q) => q[3] === part); if (!b) return null; const r = boundsOf(b[0]); return { x: b[1] + r.x, y: b[2] + r.y, w: r.w, h: r.h }; };
  const tits = box("breasts"), belly = box("belly"), side = ((Math.abs(seed | 0) % 1000) / 1000);   // (0 to 1: where across, by the load's own seed)
  return names.map((n) => {
    if (n === "chest" && tits) return [Math.round(tits.x + tits.w * (0.3 + 0.4 * side)), Math.round(tits.y + tits.h * 0.42), Math.round(Math.max(60, Math.min(80, tits.w * 0.24)))];
    if (n === "tummy" && belly) { const top = tits ? Math.max(belly.y, tits.y + tits.h * 0.8) : belly.y, bottom = belly.y + belly.h, shows = Math.max(30, bottom - top);
      return [Math.round(belly.x + belly.w / 2), Math.round(Math.min(bottom - 20, top + shows * 0.45)), Math.round(Math.max(40, Math.min(70, belly.w * 0.25, shows * 0.6)))]; }
    const A = W.FarmMess.AREAS[n]; return [A[0] + ox, A[1] + over + oy, A[2]];
  });
}
W.__farmMessSpots = (body, names, seed) => messSpots(body, names, W.CanvasUpperOverflow || 700, seed);   // (for the tests)
W.__farmMessPart = partOf;
const nameOf = (b) => (typeof b[0] === "string" ? b[0] : "drawn " + b[3] + " " + b[0].width + "x" + b[0].height);
// the rosy rear on the drawing (front on, the way the game draws everybody: the round of the hips, wrappin' round from
// behind, and the outer tops of the thighs), pink when it's fresh from a swat or two, red after a set; soft at the edges,
// kept to the skin by the mask. Placed in the studio, Dec 8: standing, kneeling, kneeling spread and suspended it sits on
// the hips and thighs; on all fours and hogtied the game draws no hips from the front, so the mask leaves nothing at all.
// Never without the mask (it'd float off the body).
function paintRosy(g, mask, v, ox, oy, over) {
  if (!(v > 0.01) || !mask) return;
  const t = W.document.createElement("canvas"); t.width = g.canvas.width; t.height = g.canvas.height; const tg = t.getContext("2d");
  const r = Math.round(250 - 40 * v), gr = Math.round(140 - 105 * v), b = Math.round(160 - 105 * v), a = 0.14 + 0.4 * v;
  const X = (x) => x + ox, Y = (y) => y + over + oy;
  const spot = (x, y, rad, k) => {
    const grd = tg.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), rad);
    grd.addColorStop(0, "rgba(" + r + "," + gr + "," + b + "," + (a * k).toFixed(3) + ")");
    grd.addColorStop(0.55, "rgba(" + r + "," + gr + "," + b + "," + (a * k * 0.6).toFixed(3) + ")");
    grd.addColorStop(1, "rgba(" + r + "," + gr + "," + b + ",0)");
    tg.fillStyle = grd; tg.beginPath(); tg.arc(X(x), Y(y), rad, 0, Math.PI * 2); tg.fill();
  };
  spot(150, 515, 55, 0.9); spot(350, 515, 55, 0.9);     // the round of the hips
  spot(175, 580, 48, 1); spot(325, 580, 48, 1);         // the outer tops of the thighs, the sit spot
  spot(185, 630, 36, 0.55); spot(315, 630, 36, 0.55);   // fadin' a little way down
  tg.globalCompositeOperation = "destination-in"; tg.drawImage(mask, 0, 0);
  g.drawImage(t, 0, 0);
}
W.__farmRosyPaint = paintRosy;   // (the studio's render check)
function messPicture(C, list, body, brand, rosy) {
  const over = W.CanvasUpperOverflow || 700, h = (C.Canvas && C.Canvas.height) || 1000 + over;
  const up = body.find((b) => typeof b[0] === "string" && /\/BodyUpper\//.test(b[0])), ox = up ? up[1] : 0, oy = up ? up[2] - over : 0;
  const age = (e) => Math.min(5, Math.floor((Date.now() - (e.t || 0)) / 60000));
  const key = JSON.stringify(list) + "|" + JSON.stringify(brand) + (brand && brandReady(brand) ? "+" : "-") + "|r" + (rosy || 0) + "|" + list.map(age).join("") + "|" + body.map((b) => nameOf(b) + "@" + Math.round(b[1]) + "," + Math.round(b[2])).join(";");
  const was = made.get(C.MemberNumber); if (was && was.key === key) return was;
  let mask = null;
  if (body.length) { mask = W.document.createElement("canvas"); mask.width = 500; mask.height = h; const mg = mask.getContext("2d");
    for (const [src, x, y] of body) { const i = typeof src === "string" ? img(src, C.MemberNumber) : src; if (!i) return was || null; mg.drawImage(i, x, y); } }
  const c = W.document.createElement("canvas"); c.width = 500; c.height = h; const g = c.getContext("2d");
  const at = (names, seed) => messSpots(body, names, over, seed);
  if (rosy) try { paintRosy(g, mask, rosy, ox, oy, over); } catch (e) { console.warn("[Farmhand Companion] rosy:", e); }   // the warmth's in the skin: under the brand and the messes
  if (brand) try { paintBrand(g, mask, brand, ox, oy, over); } catch (e) { console.warn("[Farmhand Companion] brand:", e); }   // the brand first: messes land on top of it
  for (const e of list) W.FarmMess.paintOn(g, mask, e.k, { at: at(e.a, e.s), seed: e.s, amount: e.m || 1, runX: 0.55 + 0.09 * age(e) });
  // R133 on: the drawing itself goes to the game (nothing made, nothing kept)
  if (typeof W.GLDrawLoadTransient === "function") { const p = { key, src: c, dx: 0, dy: 0 }; keep(C.MemberNumber, p); return p; }
  // before R133: trimmed to what's on it, handed over by address (that game takes pictures by name: see drawnbody.js)
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { const p = { key, src: null }; keep(C.MemberNumber, p); return p; }
  const t = W.document.createElement("canvas"); t.width = x1 - x0 + 1; t.height = y1 - y0 + 1; t.getContext("2d").drawImage(c, -x0, -y0);
  const p = { key, src: t.toDataURL("image/png"), dx: x0, dy: y0, fresh: true }; keep(C.MemberNumber, p);
  return p;
}
// WHERE THE BRAND (AND THE MESSES) GO IN (Nov 17, Laynie: the brand "renders over a lot of things and clothes"). On the
// skin: once the body's own torso and lower body are drawn, right before the first worn piece. Two things kept it late.
// The drawn body hands the game its fitted pieces (a bra or a top over the drawn breasts) as drawings, not picture names,
// and they weren't seen as worn at all; now each says what it stands in for (__farmFrom, body-engine.js put). And it
// waited for every skin picture the last drawing had, so arms drawn in front, after the clothes, held it back till after
// them; now it's the torso and lower body (arms drawn later still cover it, as they should).
const SKIN = /^(BodyUpper|BodyLower|Head|Arms|ArmsLeft|ArmsRight|Hands|HandsLeft|HandsRight|Pussy|Nipples|Eyes|Eyes2|Eyebrows|Mouth|Blush|Fluids|Emoticon|BodyMarkings|FaceMarkings|Mask|HairBack|HairFront|Height|BodyStyle)$/;
const groupRe = /(?:^|\/)(?:Assets\/[^/]+\/(?:Override\/[^/]+\/)?|toys\/v[0-9]+\/)([^/]+)\//;   // (and the Dispensary's nipple toys, from the repo: worn, so the brand goes under them)
const groupOfSrc = (src) => { const m = groupRe.exec(String(src || "")); return m ? m[1] : ""; };
const fromOf = (src) => (typeof src === "string" ? src : src && typeof src.__farmFrom === "string" ? src.__farmFrom : "");
// is this (a picture name, or one of the engine's drawings) a worn piece goin' on over the skin, now that `body` is drawn?
// before: the skin pictures the last whole drawing had (which of the torso and lower body to wait for)
export function wornOverSkin(src, body, before) {
  const from = fromOf(src);
  if (!from || from === "skin" || !body.length) return false;
  const g = groupOfSrc(from);
  if (!g || SKIN.test(g)) return false;
  const core = ["BodyUpper", "BodyLower"].filter((c) => before.some((b) => groupOfSrc(b[0]) === c) || (!before.length && c === "BodyUpper"));
  return core.every((c) => body.some((b) => groupOfSrc(b[0]) === c));
}
// for the tests: where the brand would go in, in a list of what's drawn (srcs, or drawings with __farmFrom)
W.__farmMessLayAt = (seq, before) => {
  const body = [], was = (before || []).map((s) => [s, 0, 0]);
  for (let i = 0; i < seq.length; i++) {
    const src = seq[i];
    if (typeof src === "string" && BODY.test(src)) { if (!body.some((b) => b[0] === src)) body.push([src, 0, 0]); continue; }
    if (wornOverSkin(src, body, was)) return i;
  }
  return seq.length;
};
function hook() {
  if (hooked || !sdk) return; hooked = true;
  try {
    // outside the drawn body's own step (priority 3 over its 2), so it has the game's real brushes. The mess goes on where
    // the game's own splatters would: on the skin, after the body (and the drawn belly and breasts), and before the first
    // thing worn over it, so clothes and hands cover it as they would. Naked, it's the last thing drawn.
    sdk.hookFunction("CommonDrawAppearanceBuild", 3, (args, next) => {
      const C = args[0], real = args[1];
      if (!C || !real || typeof real.drawImage !== "function" || !W.FarmMess || onBot()) return next(args);
      const list = listFor(C), brand = brandFor(C), rosy = rosyFor(C); if (C === W.Player) DIAG.got++; rosyStep.set(C.MemberNumber, rosy); if (!list.length && !brand && !rosy) return next(args);
      const body = [], all = [], sample = []; let canv = 0, done = false;
      const before = skinOf.get(C.MemberNumber) || [];
      const lay = () => {
        if (done) return; done = true;
        try {
          // this drawing's skin so far, and the rest from the last whole drawing
          const have = new Set(body.map((b) => b[0]));
          for (const b of before) if (typeof b[0] === "string" && !have.has(b[0])) { body.push(b); have.add(b[0]); }   // (the game's pictures only: an old drawing of the belly is the old shape)
          const p = messPicture(C, list, body, brand, rosy);
          if (C === W.Player) { DIAG.draws++; DIAG.draw = { at: Date.now(), list: list.length, body: body.map((b) => nameOf(b).replace(/^.*Assets\/[^/]+\//, "") + "@" + Math.round(b[1]) + "," + Math.round(b[2])), sample: sample.slice(), canv, pic: p ? (p.src ? (typeof p.src === "string" ? "picture" : "drawing " + p.src.width + "x" + p.src.height) : "empty") : "waiting for the body pictures" }; }
          if (p && p.src) {
            real.drawImage(p.src, p.dx, p.dy, {}); if (typeof real.drawImageBlink === "function") real.drawImageBlink(p.src, p.dx, p.dy, {});
            if (p.fresh) { p.fresh = false; const mn = C.MemberNumber; redrawMn(mn, 250); setTimeout(() => redrawMn(mn, 0), 1200); }   // (a new picture takes a moment to load)
          }
        } catch (e) { DIAG.lastErr = String(e && e.message || e); console.warn("[Farmhand Companion] messes:", e); }
      };
      const seen = (name) => (src, x, y, ...rest) => {
        if (C === W.Player) { if (typeof src === "string") { if (sample.length < 6) sample.push(src.replace(/^.*\/(?=[^/]+\/[^/]+$)/, "")); } else canv++; }
        if (typeof src === "string" && BODY.test(src) && !all.some((b) => b[0] === src)) all.push([src, x, y]);
        if (!done) {
          if (typeof src === "string" && BODY.test(src)) { if (!body.some((b) => b[0] === src)) body.push([src, x, y]); }
          // our drawn belly, breasts or cock: skin too, the mess lands on them (Nov 30)
          else if (partOf(src, body)) { if (!body.some((b) => b[0] === src)) body.push([src, x, y, partOf(src, body)]); }
          // the first thing worn over the skin (a picture, or the drawn body's fitted piece), once the torso is drawn
          else if (wornOverSkin(src, body, before)) lay();
        }
        return real[name](src, x, y, ...rest);
      };
      const wrap = {}; for (const n of ["drawImage", "drawImageBlink", "drawImageColorize", "drawImageColorizeBlink"]) if (typeof real[n] === "function") wrap[n] = seen(n);
      args[1] = Object.assign({}, real, wrap);
      const out = next(args);
      lay();
      if (all.length) { const was = skinOf.get(C.MemberNumber); skinOf.set(C.MemberNumber, all);
        if (!was || was.map((b) => b[0]).join() !== all.map((b) => b[0]).join()) redrawMn(C.MemberNumber, 120); }   // (the whole skin is known now: draw again with it)
      return out;
    });
    sdk.hookFunction("ChatRoomSync", 0, (args, next) => { const r = next(args); setTimeout(() => { if (mine.length) tell(true); ask(); }, 3000); return r; });
  } catch (e) { DIAG.lastErr = "hook: " + String(e && e.message || e); console.warn("[Farmhand Companion] messes unavailable:", e); hooked = false; }
}
export function initMesses(mod) {
  sdk = mod; load(); loadRosy();
  onAccount(() => { load(); loadRosy(); });   // (each account its own messes, Nov 24)
  // a fresh mess keeps running for its first five minutes: drawn again once a minute while it does. A rosy rear is drawn
  // again when it's faded a step (every three minutes or so), and not otherwise
  setInterval(() => {
    const fresh = (l) => l.some((e) => Date.now() - (e.t || 0) < 6 * 60000);
    const cooled = (C) => C && (rosyStep.get(C.MemberNumber) || 0) !== rosyFor(C);
    if (fresh(mine) || cooled(W.Player)) redrawMe();
    for (const [mn, o] of others) if (fresh(o.list) || cooled(charOf(mn))) redrawMn(mn);
    if (myRosy && rosyLevel(myRosy) <= 0) { myRosy = null; try { LS.removeItem(ROSY_KEY); } catch (e) { /* fine */ } }
  }, 60000);
  setTimeout(() => { hook(); if (mine.length || myBrand || rosyLevel(myRosy) > 0.01) { tell(true); redrawMe(); } ask(); }, 3500);
}

// ── how much it's holding (memlog.js) ──
export function messMemory() { let pics = 0; for (const p of made.values()) if (p.src) pics++; return { pictures: pics, bytesKB: Math.round(Array.from(made.values()).reduce((n, p) => n + (p.src ? p.src.length : 0), 0) / 1000), imgs: imgs.size, others: others.size }; }

// ── /farmmess: where a mess on you got to ──
export function messDiag() {
  const ago = (t) => (t ? Math.round((Date.now() - t) / 1000) + "s ago" : "never");
  const L = [];
  L.push("hooked: " + hooked + " · splatter kit: " + !!W.FarmMess + (W.FarmMess && W.FarmMess.KINDS ? " (" + Object.keys(W.FarmMess.KINDS).length + " kinds)" : ""));
  L.push("on you now: " + mine.length + (mine.length ? " · newest " + mine[mine.length - 1].k + " on " + mine[mine.length - 1].a.join("+") + ", " + ago(mine[mine.length - 1].t) : ""));
  L.push("marks from the bot: " + (DIAG.marks.length ? DIAG.marks.map((x) => (x.mess || "?") + " " + ago(x.at)).join(", ") : "none since this page opened"));
  L.push("your body drawn: " + DIAG.got + " times, with a mess " + DIAG.draws + " times");
  if (DIAG.draw) L.push("last mess drawing: " + ago(DIAG.draw.at) + ", " + DIAG.draw.list + " messes, " + DIAG.draw.pic + "; skin pictures seen: " + (DIAG.draw.body.join(" ") || "NONE") + "; first pictures: " + (DIAG.draw.sample || []).join(" ") + "; drawings handed over: " + (DIAG.draw.canv || 0));
  if (DIAG.lastErr) L.push("last error: " + DIAG.lastErr);
  L.push("others with messes: " + others.size);
  return L.join("\n");
}
