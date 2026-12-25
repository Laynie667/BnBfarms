/* WHAT'S IN THIS FILE (seed.js)
   SEED, ANYWHERE, AND THE BREEDER'S SEAL (Nov 19; Laynie: "Definitely the insemination and breeders seal, and I would
   love if the crafter can specify how much it deposits in which every hole, nipples, ass, pussy, or mouth in ml, l, or
   gallons"). The rules (the words, how much and where, the seal's slots) are in shared/seed.js; the farm girl reads
   the same ones.
   • A DOSE OF SEED (doses.js `seed`): a crafted needle, drink, kiss or bit of gear with seed words on it puts its
     crafter's own seed in you, as much as it says, where it says. The crafter has to be on your list, the same as
     whoever's holdin' it. Your Dispensary keeps count of what's in you (your pussy, ass, throat and tits), whose it is,
     and every load you've taken.
   • HOW MUCH YOU HOLD: your belly holds what the farm says you can (a capacity shot stretches it; 200 mL to start),
     and the rest spills back out. Your tits hold a litre (two with a seal or a toy in them). Off the farm it drains out
     slowly, faster from a looser hole, and the room sees it drip when you're bare. A plug or a seal keeps it in.
   • THE BREEDER'S SEAL: gear that says so, crafted by somebody on your list. The hole it's in keeps every drop (no
     spillin', however much goes in, up to 40 L), opens only for its maker's seed, and while it's in, only its maker's
     loads can catch. Out it comes, and most of what it held gushes out with it.
   • THE FARM'S BOOKS: your Dispensary hands every load to the farm girl, the moment it lands if she's in the room,
     otherwise the next time you're in hers (dispSeed). She books it as that crafter's load: it can catch, with them as
     sire (her own rules: ?breedable on, Fertile, Sure-Catch makes it take), and she sends her numbers back
     (dispSeedOk). A load that landed while somebody else's seal was in can't catch.
   Your belly's roundness goes to the Companion's drawn body (FarmhandDispensary.seedBelly).
   • ROOM IN YOUR BELLY (Dec 2; Laynie: "add some more cum capacity boosting items in the dispensary, following the ml,
     l, or gallons and dosing multipliers"; the rules are in shared/capacity.js): a Capacity Serum makes room for good,
     as much as it says; a Stretch Tonic for an hour; gear that says capacity while it's on; a belly trainer for good
     every 12 hours you wear it (on the farm too: the farm girl leaves yours to me). Room made for good off the farm,
     and a tonic still in you, go to the farm girl with your loads; she sends back what's yours (capB) and I add
     what you're wearin' and the tonic on top.
*/
import { SEED_HOLES, SEED_WORD, BASE_CAP, NIP_CAP, SEED_TOTAL_MAX, SEED_HALF_LIFE_H, GAPE_LEAK_X, sealsOn, seedPlan, seedDecode, amountSay, loadSay, bellyFrom } from "../../shared/seed.js";
import { makeMsg, readMsg } from "../../shared/protocol.js";
import { BOT } from "./config.js";
import { st, save } from "./store.js";
import { allowed } from "./ladder.js";
import { LINES } from "./lines.js";
import { local, action, pick, nameOf, inRoom, myName } from "./say.js";
import { craftText } from "./needle.js";
import { holesHave, holesNow, toysNow } from "./holes.js";
import { nipsOpen } from "./nipples.js";
import { toyIn } from "./toys-list.js";
import "./lines-seed.js";
import { takeQuick } from "./carry.js";
import { capWorn, capAmount, CAP_MAX, CAP_CEIL, CAP_PERM_ML, CAP_TONIC_ML, TONIC_MIN, TRAIN_H } from "../../shared/capacity.js";
import { DRIP_WORDS, INJECT_WORDS, TRIGGERS } from "./worn.js";
import { hookOn } from "./hooked.js";

const W = window, MIN = 60000, HOUR = 3600000;
// (Dec 25) an ovipositor's load, set up in the Deed ("ovi=1" with the amounts): eggs pumped in with it. The farm girl
// books the clutch, only in somebody who's said ?eggs on there (bot 10ur2-dispensary.js seedBook)
const OVI_LINES = [
  "Thick, slick and lumpy, it swells through the shaft in slow round waves, and egg after egg pops into %h.",
  "Somethin' heavier than seed comes with it: firm, round eggs, pushed in one by one till %h is stuffed and stretched.",
  "It doesn't just fill %h, it lays in it. A clutch of warm eggs settles deep, packed in tight in a bath of seed.",
  "Every pulse brings another egg, squeezed in past the last, till %h is crammed with a clutch and slick with gel.",
  "Gel floods in ahead of them, then the eggs, one fat round bump at a time, till %h can't take another.",
  "A clutch of eggs is pumped into %h with the load, heavy and snug, waitin' to be laid.",
];
export const oviIn = (p) => /(^|,)ovi=1(,|$)/.test(String(p || ""));
const me = () => (W.Player && W.Player.MemberNumber) || 0;
const botIn = () => (W.ChatRoomCharacter || []).some((c) => c && c.MemberNumber === BOT);
const BELLY = ["vulva", "butt", "mouth"];
const tellPage = (detail) => { try { W.dispatchEvent(new W.CustomEvent("farmhand-dispensary", { detail })); } catch (e) { /* fine */ } };
// the Sure-Catch Serum in you when a load lands (Dec 5): it goes on the load, so the farm girl counts it however late
// she books it (doses.js active, read here so this file needn't load doses.js)
const sureNow = () => { const d = st().doses && st().doses.surecatch; return !!d && (typeof d.until === "number" ? d.until > Date.now() : d.left > 0); };

// ── your books: st().seed ──
// h: what's in each hole now { ml, by: { sire: mL } } · n, ml: every load you've taken, and how much · from: whose
// (the 40 most recent) · pend/fly: loads waitin' for the farm girl · cap: how much your belly holds (the farm's word) ·
// seals: what's sealed now · leak, drip: what's run out since the last drip line
function S() {
  const s = st();
  if (!s.seed || typeof s.seed !== "object") s.seed = {};
  const o = s.seed;
  if (!o.h || typeof o.h !== "object") o.h = {};
  for (const h of SEED_HOLES) if (!o.h[h] || typeof o.h[h] !== "object") o.h[h] = { ml: 0, by: {} };
  for (const k of ["from", "seals", "leak", "drip"]) if (!o[k] || typeof o[k] !== "object") o[k] = {};
  if (!Array.isArray(o.pend)) o.pend = [];
  if (typeof o.n !== "number") o.n = 0;
  if (typeof o.ml !== "number") o.ml = 0;
  if (typeof o.id !== "number") o.id = 0;
  if (typeof o.ep !== "string" || !o.ep) o.ep = Math.random().toString(36).slice(2, 10);   // (these books' own name: the farm starts countin' again for fresh ones)
  return o;
}
// how much your belly holds: your own room (the farm's word, capB, and what's waitin' to go to her), what you're
// wearin', and a tonic's hour
export const seedCap = () => Math.min(CAP_CEIL, capOwn() + capGear().worn + capTonicNow());
function capOwn() {
  const D = S(), base = Math.max(BASE_CAP, Number(D.capB) || Number(D.cap) || BASE_CAP), wait = (D.capAdd || 0) + ((D.fly && D.fly.cap) || 0);
  return Math.min(Math.max(base, CAP_MAX), base + wait);
}
const capTonicNow = () => { const c = S().capT; return c && c.until > Date.now() ? Math.max(0, Number(c.ml) || 0) : 0; };
// "x3", "double": how many doses (doses.js stackOf, kept here so this file needn't load it)
const xOf = (t) => { const s = String(t || "").toLowerCase(), m = /\bx\s?([2-5])\b|\b([2-5])\s?x\b/.exec(s); return m ? Number(m[1] || m[2]) : /\btriple\b/.test(s) ? 3 : /\bdouble\b/.test(s) ? 2 : 1; };
// gear on you that makes room: { worn, trainers } (only from you or somebody on your list; not a drip, an injector or
// gear that doses when somethin' happens: those dose it)
let gearAt = 0, gearV = { worn: 0, trainers: [] };
function capGear() {
  const now = Date.now(); if (now - gearAt < 3000) return gearV;
  gearAt = now;
  const P = W.Player;
  gearV = P ? capWorn(P.Appearance, craftText, xOf, (it, text) => { const by = Number(it.Craft.MemberNumber) || 0;
    return (by && by !== me() && !allowed(by)) || DRIP_WORDS.test(text) || INJECT_WORDS.test(text) || Object.values(TRIGGERS).some((re) => re.test(text)); }) : { worn: 0, trainers: [] };
  return gearV;
}
const bellyHeld = () => BELLY.reduce((a, h) => a + (S().h[h].ml || 0), 0);
export const seedBelly = () => bellyFrom(bellyHeld(), seedCap());

// what's in a hole, and whose: added, or scaled (drainin', spillin'), or set (the farm's numbers)
function addTo(h, sire, ml) {
  if (!(ml > 0)) return;
  const x = S().h[h]; x.ml += ml; x.by[sire] = (x.by[sire] || 0) + ml;
  const ks = Object.keys(x.by); if (ks.length > 8) { ks.sort((a, b) => x.by[a] - x.by[b]); for (const k of ks.slice(0, ks.length - 8)) delete x.by[k]; }
}
function scaleTo(x, ml) {
  ml = Math.max(0, ml);
  if (ml < 0.5) { x.ml = 0; x.by = {}; return; }
  const f = x.ml > 0 ? ml / x.ml : 0;
  for (const k of Object.keys(x.by)) x.by[k] *= f;
  x.ml = ml;
}
const topSire = (h) => { const by = S().h[h].by; let best = 0, n = 0; for (const [k, v] of Object.entries(by)) if (v > n) { n = v; best = Number(k); } return best; };

// names: theirs in the room, else the one on their crafted item, else "somebody"
function nameFor(mn, nm) {
  if (!mn) return nm || "somebody";
  if (mn === me()) return myName();
  const n = nameOf(mn); if (n && n !== "somebody") return n;
  const f = S().from[mn]; return (f && f.nm) || nm || "somebody";
}
const poss = (sire, nm) => (!sire ? "somebody's" : sire === me() ? "their own" : nameFor(sire, nm) + "'s");
const holeList = (hs) => { const w = hs.map((h) => SEED_WORD[h]); return w.length < 2 ? w.join("") : w.slice(0, -1).join(", ") + " and " + w[w.length - 1]; };
const cap1 = (t) => String(t).replace(/^\s*(\S)/, (m, c) => m.slice(0, -1) + c.toUpperCase());
function fillSeed(t, v) {
  v = v || {};
  return String(t).replace(/%t/g, myName()).replace(/%b/g, v.b || "somebody").replace(/%S/g, v.S || "somebody").replace(/%s/g, v.s || "somebody's")
    .replace(/%a/g, v.a || "").replace(/%c/g, v.c || "").replace(/%l/g, v.l || "a load").replace(/%h/g, v.h || "").replace(/%w/g, v.w || "").replace(/%g/g, v.g || "it").replace(/%x/g, v.x || "");
}
const said = {};   // pool → the line said last (never the same twice runnin')
function lineOf(key, v) {
  const L = LINES.seed && LINES.seed[key]; if (!L || !L.length) return "";
  let t = pick(L); if (L.length > 1 && t === said[key]) t = L[(L.indexOf(t) + 1) % L.length];
  said[key] = t;
  return cap1(fillSeed(t, v));
}
// cum on you, for the Companion to draw (only with its "Farm can mark my body" on)
const AREAS = { vulva: ["thighs"], butt: ["thighs"], mouth: ["face"], nips: ["chest"] };
function leak(h, ml) { tellPage({ type: "leak", mess: "cum", areas: AREAS[h] || ["thighs"], amount: Math.max(0.6, Math.min(3, 0.6 + Math.log10(Math.max(1, ml) / 20))) }); }

// ── the seals on you now: { hole: { by, g (its name), nm (its maker's) } }, only from somebody you let dose you ──
export function sealsNow() {
  const P = W.Player, out = {};
  if (!P) return out;
  for (const s of sealsOn(P.Appearance, craftText)) {
    if (s.by !== me() && !allowed(s.by)) continue;
    for (const h of s.holes) if (!out[h]) out[h] = { by: s.by, g: s.name, nm: s.maker };
  }
  return out;
}

// ── A DOSE OF SEED (doses.js gives it) ──
// o: { by (who gave it), sire (whose seed: the crafter), nm (their name, off the item), x, p (how much where:
// shared/seed.js seedEncode), via ("needle", "sip", "kiss", "gear", "breed"), g (the gear), hole (where the gear sits),
// quiet }
export function seedGive(o) {
  o = o || {};
  const sire = Number(o.sire) || Number(o.by) || me(), by = Number(o.by) || sire, now = Date.now();
  if (sire !== me() && !allowed(sire)) return { ok: false, why: "ladder" };
  const plan = seedPlan(seedDecode(o.p), { have: holesHave(), nipsOpen: nipsOpen() > 0, via: o.via, x: o.x, hole: o.hole });
  const holes = SEED_HOLES.filter((h) => plan[h] > 0);
  if (!holes.length) return { ok: false, why: "none" };
  const D = S(), seals = sealsNow(), cap = seedCap(), here = botIn();
  const f = D.from[sire] || (D.from[sire] = { n: 0, ml: 0, at: 0, nm: "" });
  if (o.nm) f.nm = String(o.nm).slice(0, 40); else if (!f.nm && sire !== me() && nameOf(sire) !== "somebody") f.nm = nameOf(sire);
  const nc = Object.values(seals).some((s) => s.by !== sire);   // somebody else's seal is in: this can't catch
  const kept = {}, spilt = {}, refused = [], held = [];
  const stage0 = bellyFrom(bellyHeld(), cap);
  for (const h of holes) {
    const ml = plan[h], seal = seals[h];
    if (seal && seal.by !== sire) { refused.push(h); spilt[h] = ml; continue; }   // it opens only for its maker
    const room = h === "nips" ? Math.max(0, NIP_CAP * (seal || toyIn(W.Player) ? 2 : 1) - D.h.nips.ml)
      : seal ? Math.max(0, SEED_TOTAL_MAX - bellyHeld()) : Math.max(0, cap - bellyHeld());
    kept[h] = Math.min(ml, room); spilt[h] = ml - kept[h];
    if (seal) held.push(h);
    addTo(h, sire, kept[h]);
  }
  const went = holes.filter((h) => !refused.includes(h)), total = went.reduce((a, h) => a + plan[h], 0);
  if (went.length) {
    D.n += 1; D.ml += total; f.n += 1; f.ml += total; f.at = now;
    const ks = Object.keys(D.from); if (ks.length > 40) { ks.sort((a, b) => D.from[a].at - D.from[b].at); for (const k of ks.slice(0, ks.length - 40)) delete D.from[k]; }
    const sure = sureNow() ? 1 : undefined;
    const ov = oviIn(o.p) ? 1 : undefined;
    for (const h of went) D.pend.push({ h, ml: Math.round(plan[h]), by: sire, at: now, nc: nc ? 1 : 0, here: here ? 1 : 0, nm: f.nm || undefined, via: o.via === "cock" ? "cock" : undefined, sure, ov: ov && (h === "vulva" || h === "butt") ? 1 : undefined });
    if (D.pend.length > 60) D.pend = D.pend.slice(-60);
  }
  save(); tellPage({ type: "seed" });
  if (here) sendSoon();
  // (Dec 25) an addictive load: you're hooked on whose seed it was (hooked.js). o.hook: the maker's lines, if any
  if (Array.isArray(o.hook) && went.length) { try { hookOn(sire, { nm: f.nm, lines: o.hook, x: o.x, deed: !!o.deed }); } catch (e) { /* fine */ } }
  for (const h of holes) if (spilt[h] >= 5) leak(h, spilt[h]);
  if (o.via === "breed") { if (went.length && !o.silent) local("💦 It left " + amountSay(total) + " of " + poss(sire, o.nm).replace(/^their own$/, "your own") + " seed in your " + holeList(went) + "."); }
  else if (!o.quiet) {
    const v = { b: nameFor(by), s: poss(sire, o.nm), g: o.g || "gear" }, parts = [];
    const open = o.via === "sip" ? "open_sip" : o.via === "kiss" ? "open_kiss" : o.via === "gear" ? "open_gear" : by === me() ? "open_self" : "open_needle";
    parts.push(lineOf(open, v));
    if (went.length) {
      const tier = total < 150 ? "s" : total < 1500 ? "m" : "l";
      parts.push(went.length === 1 ? lineOf(went[0] + "_" + tier, Object.assign({}, v, { a: amountSay(total), l: loadSay(total), h: SEED_WORD[went[0]] }))
        : lineOf("many_" + tier, Object.assign({}, v, { a: amountSay(total), l: loadSay(total), w: holeList(went) })));
      const sp = went.filter((h) => spilt[h] >= 5);
      if (sp.length) {
        const h0 = sp.find((h) => h === "vulva" || h === "butt") || sp[0], x = sp.reduce((a, h) => a + spilt[h], 0);
        parts.push(lineOf(h0 === "mouth" ? "spill_mouth" : h0 === "nips" ? "spill_nips" : "spill_hole", Object.assign({}, v, { x: amountSay(x), h: SEED_WORD[h0] })));
      }
      if (held.length) parts.push(lineOf("seal_hold", Object.assign({}, v, { g: seals[held[0]].g })));
      const eh = went.filter((h) => h === "vulva" || h === "butt");
      if (oviIn(o.p) && eh.length) parts.push(pick(OVI_LINES).replace(/%h/g, eh.length > 1 ? "pussy and ass" : "your " + SEED_WORD[eh[0]]));
    }
    if (refused.length) { const s0 = seals[refused[0]]; parts.push(lineOf("seal_refuse", Object.assign({}, v, { g: s0.g, S: nameFor(s0.by, s0.nm) }))); }
    const stage = bellyFrom(bellyHeld(), cap);
    if (stage > stage0 && stage >= 1) parts.push(lineOf(stage >= 4 ? "full_3" : stage >= 2 ? "full_2" : "full_1", v));
    const text = parts.filter(Boolean).join(" ");
    if (text) action(text);
  }
  return { ok: went.length > 0, why: went.length ? "" : "sealed", kept, spilt, refused, holes: went, total };
}

// ── ROOM (doses.js gives a Capacity Serum or a Stretch Tonic): o { x, p (mL a dose, off the bottle: doses.js partFor),
// line (worn gear's own), quiet } ──
export function capGive(id, o) {
  o = o || {};
  const D = S(), now = Date.now(), x = Math.max(1, Math.min(5, Math.round(Number(o.x) || 1))), tonic = id === "stretch";
  const per = Math.max(0, Number(o.p) || 0) || (tonic ? CAP_TONIC_ML : CAP_PERM_ML), add = Math.min(CAP_MAX, per * x), cap0 = seedCap();
  if (tonic) {
    const live = D.capT && D.capT.until > now;
    D.capT = { ml: Math.min(CAP_MAX, (live ? D.capT.ml : 0) + add), until: now + TONIC_MIN * MIN }; D.capTTold = 0;
  } else D.capAdd = Math.min(CAP_MAX, (D.capAdd || 0) + add);
  save(); tellPage({ type: "seed" });
  if (botIn()) sendSoon();
  const got = Math.max(0, seedCap() - cap0);
  if (!o.quiet) action([o.line || "", lineOf(tonic ? "tonic" : got >= 1 ? "capacity" : "capacity_full", { a: amountSay(got || add), c: amountSay(seedCap()) })].filter(Boolean).join(" "));
  return { ok: true, added: got };
}
// a Stretch Tonic on a drip (worn.js): its room held while it's in, and a little after
export function capHold(p, x, mins) {
  const D = S(), now = Date.now(), live = D.capT && D.capT.until > now, want = Math.min(CAP_MAX, (Math.max(0, Number(p) || 0) || CAP_TONIC_ML) * Math.max(1, Math.min(5, Number(x) || 1)));
  const until = now + Math.max(1, Number(mins) || 10) * MIN;
  if (live && D.capT.ml >= want && D.capT.until >= until - 2 * MIN) return false;
  D.capT = { ml: Math.max(live ? D.capT.ml : 0, want), until: Math.max(live ? D.capT.until : 0, until) }; D.capTTold = 0;
  save(); tellPage({ type: "seed" });
  return !live;
}
// room for good from a belly trainer (or anythin' else of ours): it waits for the farm girl, and counts now
function capMore(ml) {
  const D = S(), before = capOwn();
  D.capAdd = Math.min(CAP_MAX, (D.capAdd || 0) + Math.max(0, ml));
  if (botIn()) sendSoon();
  return capOwn() - before;
}
// every tick: a belly trainer counts its hours (only while you're on), and a tonic wears off
function capTick(D, now, dt, room, here) {
  let dirty = false;
  const tr = capGear().trainers;
  if (!tr.length) { if (D.trainOn) { D.trainOn = 0; dirty = true; } }
  else {
    if (!D.trainOn) { D.trainOn = 1; dirty = true; if (room) action(lineOf("trainer_on", { g: tr[0].name })); }
    if (dt > 0) {
      D.trainMs = (D.trainMs || 0) + dt;
      if (D.trainMs >= TRAIN_H * HOUR) {
        D.trainMs = 0; dirty = true;
        const got = capMore(tr.reduce((a, t) => a + t.ml, 0));
        if (got >= 1) { const t = lineOf("trainer_grew", { g: tr[0].name, a: amountSay(got), c: amountSay(seedCap()) }); if (room) action(t); else local(t); }
      }
    }
  }
  if (D.capT && !(D.capT.until > now)) {
    delete D.capT; dirty = true;
    // what doesn't fit any more spills (a seal or a toy keeps its hole's)
    const seals = sealsNow(), toys = toysNow(), free = BELLY.filter((h) => h === "mouth" || !(seals[h] || toys[h]));
    const over = bellyHeld() - seedCap(), tot = free.reduce((a, h) => a + D.h[h].ml, 0);
    if (over >= 1 && tot > 0) {
      const out = Math.min(over, tot);
      for (const h of free) scaleTo(D.h[h], D.h[h].ml - out * D.h[h].ml / tot);
      if (out >= 5) {
        const h0 = free.find((h) => h === "vulva" || h === "butt") || "mouth", t = lineOf("tonic_done", { a: amountSay(out), h: SEED_WORD[h0] });
        if (here) { /* the farm girl says it on her farm */ } else if (room) { action(t); leak(h0, out); } else local(t);
      }
    } else if (room) local(lineOf("tonic_gone", {}));
  }
  return dirty;
}

// ── every few seconds: it drains, it drips, seals go in and come out, the farm girl gets what's waitin' ──
let lastTick = 0, lastStage = -1;
// bare enough for the room to see it run down your thighs (the game's own reach checks)
function bare(h) {
  try {
    const P = W.Player, I = W.InventoryPrerequisiteMessage; if (typeof I !== "function") return false;
    if (h === "butt") return I(P, "AccessButt") === "" && !(P.IsButtChaste && P.IsButtChaste());
    return I(P, "AccessCrotch") === "" && I(P, "AccessVulva") === "" && !(P.IsVulvaChaste && P.IsVulvaChaste());
  } catch (e) { return false; }
}
export function seedTick(now) {
  now = now || Date.now();
  const dt = lastTick ? Math.max(0, Math.min(now - lastTick, 15 * MIN)) : 0;
  lastTick = now;
  const D = S(), seals = sealsNow(), here = botIn(), room = inRoom();
  let dirty = false, sealSaid = false;
  // a seal goes in, or comes out
  for (const h of SEED_HOLES) {
    const was = D.seals[h], is = seals[h];
    if (is && (!was || was.by !== is.by || was.g !== is.g)) {
      D.seals[h] = { by: is.by, g: is.g, nm: is.nm || "" }; dirty = true;
      if (room && !sealSaid && h !== "nips") { sealSaid = true; action(lineOf("seal_in", { g: is.g, S: nameFor(is.by, is.nm), h: SEED_WORD[h] })); }
    } else if (!is && was) {
      delete D.seals[h]; dirty = true;
      const x = D.h[h];
      if (x.ml >= 30 && h !== "mouth") {
        const out = Math.round(x.ml * 0.6), who = topSire(h);
        scaleTo(x, x.ml - out);
        if (room) { action(lineOf("seal_out", { g: was.g, a: amountSay(out), s: poss(who, (D.from[who] || {}).nm), h: SEED_WORD[h] })); leak(h, out); }
      }
    }
  }
  // it drains: a plug or a seal keeps it in; a looser hole lets it go faster; a throat's is swallowed
  if (dt > 0) {
    const toys = toysNow(), N = holesNow().holes;
    for (const h of SEED_HOLES) {
      const x = D.h[h];
      if (!(x.ml > 0)) continue;
      if (seals[h] || ((h === "vulva" || h === "butt") && toys[h]) || (h === "nips" && toyIn(W.Player))) continue;
      const n = (h === "vulva" || h === "butt") && N[h] ? N[h].now || 1 : 1;
      const hl = SEED_HALF_LIFE_H[h] / (1 + GAPE_LEAK_X * (n - 1));
      const left = x.ml * Math.pow(0.5, dt / (hl * HOUR)), out = x.ml - left;
      scaleTo(x, left);
      if ((h === "vulva" || h === "butt") && !here) D.leak[h] = (D.leak[h] || 0) + out;
    }
  }
  // it drips back out (off the farm: on it, the farm girl has her own way of sayin' it)
  if (!here && room) for (const h of ["vulva", "butt"]) {
    if ((D.leak[h] || 0) < 25 || now - (D.drip[h] || 0) < 9 * MIN) continue;
    D.drip[h] = now; const x = D.leak[h]; D.leak[h] = 0; dirty = true;
    const who = topSire(h), v = { s: poss(who, (D.from[who] || {}).nm), h: SEED_WORD[h] };
    if (bare(h)) { action(lineOf("drip_room", v)); leak(h, x); } else local(lineOf("drip_mine", Object.assign({}, v, { s: v.s.replace(/^their own$/, "your own") })));
  }
  if (here) { D.leak = {}; }
  if (capTick(D, now, dt, room, here)) dirty = true;   // (a belly trainer, a tonic wearin' off)
  // the farm girl: what's waitin' goes to her
  if (here && (D.pend.length || st().quick || capWaits(D, now) || (D.fly && now - (D.fly.at || 0) > 60000))) sendNow();
  // your belly changed: the Companion draws it again
  const stage = seedBelly();
  if (stage !== lastStage) { lastStage = stage; tellPage({ type: "seed" }); }
  if (dirty || (dt > 0 && Math.random() < 0.05)) save();
}

// ── the farm girl's books ──
let sendT = null;
function sendSoon() { clearTimeout(sendT); sendT = setTimeout(() => { try { sendNow(); } catch (e) { /* fine */ } }, 1500); }
// room waitin' for her: made for good (not while she's turned it away lately), or a tonic she hasn't heard about
const tonicLive = (D, now) => !!(D.capT && D.capT.until > (now || Date.now()));
const capWaits = (D, now) => !(D.capHold > now) && (D.capAdd > 0 || (tonicLive(D, now) && !D.capTTold));
// everything waitin', in one go under one number, till she says she has it
export function sendNow() {
  const D = S(), now = Date.now();
  if (!botIn() || typeof W.ServerSend !== "function") return false;
  if (D.fly && now - (D.fly.at || 0) < 60000) return false;   // (waitin' on her: she'll answer)
  if (!D.fly && (D.pend.length || st().quick || D.capAdd > 0 || (tonicLive(D, now) && !D.capTTold))) {
    D.id += 1;
    D.fly = { id: D.id, loads: D.pend.slice(0, 30), at: 0, quick: takeQuick() || undefined,   // (a Quickening Draught taken away goes with them: carry.js)
      cap: D.capAdd > 0 ? Math.round(D.capAdd) : undefined, capT: tonicLive(D, now) ? { ml: Math.round(D.capT.ml), until: D.capT.until } : undefined };   // (room: Dec 2)
    D.pend = D.pend.slice(30); D.capAdd = 0; if (D.fly.capT) D.capTTold = 1;
  }
  const f = D.fly; if (!f) return false;
  const held = {}; for (const h of SEED_HOLES) held[h] = Math.round(D.h[h].ml);
  try { W.ServerSend("ChatRoomChat", makeMsg("dispSeed", { ep: D.ep, id: f.id, loads: f.loads, held, quick: f.quick || undefined, cap: f.cap || undefined, capT: f.capT || undefined }, BOT)); } catch (e) { return false; }
  f.at = Date.now(); save();
  return true;
}
// her numbers for what's in you (only when nothin' of ours is waitin': then ours are ahead)
function fromFarm(m) {
  const D = S();
  if (Number(m.cap) > 0) D.cap = Math.min(60000, Math.round(Number(m.cap)));
  capFrom(m);
  const held = m.held;
  if (!D.fly && !D.pend.length && held && typeof held === "object") {
    for (const h of BELLY) {
      const v = Number(held[h]); if (!(v >= 0) || !isFinite(v)) continue;
      const x = D.h[h], was = x.ml;
      scaleTo(x, Math.min(SEED_TOTAL_MAX, v));
      if (v >= 1 && (!was || !Object.keys(x.by).length) && Number(m.by) > 0) { x.by = {}; x.by[Number(m.by)] = x.ml; }
    }
    if (Number(m.by) > 0 && typeof m.nm === "string" && m.nm) { const f = D.from[Number(m.by)] || (D.from[Number(m.by)] = { n: 0, ml: 0, at: 0, nm: "" }); if (!f.nm) f.nm = m.nm.slice(0, 40); }
    D.sync = Date.now();
  }
  save(); tellPage({ type: "seed" });
}
// her word for your own room (capB: without what you're wearin' or a tonic, Dec 2), and a tonic she gave you
function capFrom(m) {
  const D = S(), now = Date.now();
  if (Number(m.capB) > 0) D.capB = Math.min(CAP_CEIL, Math.round(Number(m.capB)));
  const t = m.capT;
  if (t && typeof t === "object" && Number(t.until) > now && Number(t.ml) > 0) {
    const live = tonicLive(D, now), until = Math.min(Number(t.until), now + 6 * HOUR);
    D.capT = { ml: Math.min(CAP_MAX, Math.max(live ? D.capT.ml : 0, Math.round(Number(t.ml)))), until: Math.max(live ? D.capT.until : 0, until) }; D.capTTold = 1;
  }
}
let carryWelcomeFn = null;
export function seedOnCarry(f) { carryWelcomeFn = f; }
export function seedWelcome(m) { if (m && m.seed && typeof m.seed === "object") fromFarm(m.seed); }
function onOk(m) {
  const D = S(), id = Number(m.id) || 0;
  const f = D.fly && id >= D.fly.id ? D.fly : null;
  if (f) D.fly = null;
  // (Dec 2) not on her books: the room stays yours, waitin' (she's asked again in half an hour, or when you walk in)
  if (f && m.none === "books") { if (f.cap) D.capAdd = Math.min(CAP_MAX, (D.capAdd || 0) + f.cap); D.capHold = Date.now() + 30 * MIN; }
  if (m.none) {
    capFrom(m);
    if (m.none !== D.no && (!f || f.loads.length)) { D.no = String(m.none).slice(0, 20); if (m.none === "breedable") local("🐂 The farm girl didn't book that load: you're not breedable on her books. Say ?breedable on in her room if you want your loads to count there, and catch."); }
    save(); return;
  }
  D.no = "";
  if (m.seed) fromFarm(m.seed);
  if (m.carry) { try { carryWelcomeFn && carryWelcomeFn(m); } catch (e) { /* fine */ } }   // (what you're carryin' now: carry.js)
  if (D.pend.length || capWaits(D, Date.now())) sendSoon();
}

export function initSeed(mod) {
  try {
    mod.hookFunction("ChatRoomMessage", 11, (args, next) => {
      try {
        const data = args[0];
        if (data && data.Type === "Hidden" && data.Sender === BOT) { const m = readMsg(data); if (m && m.type === "dispSeedOk") onOk(m); }
      } catch (e) { console.warn("[Dispensary] seed:", e); }
      return next(args);
    });
  } catch (e) { console.warn("[Dispensary] seed can't hear the farm girl:", e); }
  // walkin' into her room: hand her what's waitin'
  try { mod.hookFunction("ChatRoomSync", 2, (args, next) => { const r = next(args); setTimeout(() => { try { sendNow(); } catch (e) { /* fine */ } }, 4500); return r; }); } catch (e) { /* the tick still does */ }
}

// ── for the page, the Companion and the tests ──
export function seedInfo() {
  const D = S(), cap = seedCap(), belly = bellyHeld(), held = {};
  for (const h of SEED_HOLES) {
    const x = D.h[h], who = topSire(h), s = D.seals[h];
    held[h] = { ml: Math.round(x.ml), who: who ? nameFor(who, (D.from[who] || {}).nm) : "", seal: s ? { by: s.by, g: s.g, name: nameFor(s.by, s.nm) } : null };
  }
  const top = Object.entries(D.from).sort((a, b) => b[1].n - a[1].n).slice(0, 5).map(([k, f]) => ({ by: Number(k), name: nameFor(Number(k), f.nm), n: f.n, ml: Math.round(f.ml) }));
  return { held, belly: Math.round(belly), cap, pct: Math.round(100 * belly / cap), stage: bellyFrom(belly, cap), loads: D.n, ml: Math.round(D.ml), top,
    waiting: D.pend.length + (D.fly ? D.fly.loads.length : 0), sync: D.sync || 0, no: D.no || "",
    // the room (Dec 2): yours, from gear, from a tonic (and when it ends), belly trainers on and the hours they've done
    room: { own: Math.round(capOwn()), worn: Math.round(capGear().worn), tonic: Math.round(capTonicNow()), until: (D.capT && D.capT.until) || 0, trainers: capGear().trainers.length, trainH: Math.floor((D.trainMs || 0) / HOUR), wait: Math.round((D.capAdd || 0) + ((D.fly && D.fly.cap) || 0)) } };
}
// let it all out (the page): what's in you drains away (a seal still holds its hole)
export function seedDrain() {
  const D = S(), seals = sealsNow(); let n = 0;
  for (const h of SEED_HOLES) { if (seals[h]) continue; n += D.h[h].ml; scaleTo(D.h[h], 0); }
  save(); tellPage({ type: "seed" });
  return Math.round(n);
}
// HIPS UP (breed.js): the loads in your pussy or ass since `since` that are still waitin' for the farm girl get their
// chance with your hips up. Returns whose the first newly marked one was ({ who, nm }), or null
export function seedMarkUp(since) {
  const D = S(); let first = null;
  for (const l of D.pend.concat(D.fly ? D.fly.loads : [])) {
    if (l.up || !(l.at >= since) || !(l.h === "vulva" || l.h === "butt")) continue;
    l.up = 1; if (!first) first = { who: l.by, nm: l.nm || "" };
  }
  if (first) save();
  return first;
}
export const seedState = () => JSON.parse(JSON.stringify(S()));
export const seedReset = () => { st().seed = {}; lastTick = 0; lastStage = -1; for (const k of Object.keys(said)) delete said[k]; };
