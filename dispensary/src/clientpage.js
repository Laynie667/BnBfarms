// THE DISPENSARY ON THE BC CLIENT'S FARM PAGE (Dec 20; Laynie, Dec 19: "build in some of the logic and such for the
// dispensary and the farmhand companion into the launcher"). In the BC Client, her desktop client for the game, the
// Dispensary hands the client what's in you right now, who can dose you, hardcore, and its switches, and a dose
// takin' hold (or wearin' off) comes up as a desktop alert while you're lookin' at another account.
// Every change goes the way this page's own does: the same settings, saved the same way, and in hardcore the same ones
// stay locked (the client won't even ask). Your keys, your keyholders and the hardcore log never go. In a plain browser
// none of this runs.
import { LADDER } from "./config.js";
import { VERSION } from "./version.js";
import { st, save, onSave } from "./store.js";
import { BOOK, doseIds, active, leftMs, setClock, TENDER_SPOTS, TENDER_DEFAULT } from "./doses.js";
import { KINDS, kindIds, mine as paraIn, letGo } from "./parasites.js";
import { ladderWho } from "./ladder.js";
import { lscgPresent } from "./lscg.js";
import { hardOn, dueAt } from "./hardcore.js";
import { SPEED_NAMES } from "./kits.js";
import { ANIMALS } from "../../shared/noises.js";

const W = window;
const ID = "FarmhandDispensary";

function left(ms) {
  const m = Math.round(ms / 60000);
  if (!(m > 0)) return "under a minute";
  if (m < 60) return m + " min";
  if (m < 48 * 60) return Math.round(m / 6) / 10 + " h";
  return Math.round(m / 144) / 10 + " days";
}

// [key, label, group, read(S), write(v), never locked]
const BOOLS = [
  ["tolerance", "Tolerance", "💊 How doses take you", (S) => !!S.tolerance, (v) => { st().tolerance = v; }],
  ["cravings", "Cravings", "💊 How doses take you", (S) => !!S.cravings, (v) => { st().cravings = v ? Date.now() : 0; }],
  ["kitsOn", "Kits can dress me", "👗 Gear and kits", (S) => !!S.kitsOn, (v) => { st().kitsOn = v; }],
  ["hornyOn", "Horny gear can use me", "👗 Gear and kits", (S) => S.hornyOn !== false, (v) => { st().hornyOn = v; }],
  ["mouthAuto", "The mouthpiece's words go straight out, without askin' me first", "👗 Gear and kits", (S) => !!S.mouthAuto, (v) => { st().mouthAuto = v; }],
  ["nipsHeal", "Stretched nipples close up slowly on their own", "🍒 Body", (S) => S.nipsHeal !== false, (v) => { st().nipsHeal = v; }],
  ["holesHeal", "Stretched holes close up slowly on their own", "🍒 Body", (S) => !!S.holesHeal, (v) => { st().holesHeal = v; }],
  ["holesPain", "Too-big toys can hurt", "🍒 Body", (S) => S.holesPain !== false, (v) => { st().holesPain = v; }],
  ["breedAny", "Breed me anywhere", "🍼 Breedin'", (S) => !!S.breedAny, (v) => { st().breedAny = v; }],
  ["screen", "Screen touches", "👁 On your screen", (S) => S.screen !== false, (v) => { st().screen = v; }, true],
  ["iconsShow", "Dose icons by people", "👁 On your screen", (S) => S.iconsShow !== false, (v) => { st().iconsShow = v; }, true],
  ["iconsShare", "Let others see mine", "👁 On your screen", (S) => S.iconsShare !== false, (v) => { st().iconsShare = v; }, true],
];
const LOCK_WHY = "Hardcore: it stays as it was when you locked in. Your keyholders can change it.";

export function initClientPage() {
  let A = null; try { A = W.__bccAgent && typeof W.__bccAgent.provide === "function" ? W.__bccAgent : null; } catch (e) { A = null; }
  if (!A) return;

  function state() {
    const S = st(), cards = [];
    const inMe = doseIds().filter((id) => { try { return active(id); } catch (e) { return false; } });
    cards.push({ title: "💉 In you", rows: inMe.length ? inMe.map((id) => [(BOOK[id].icon || "") + " " + BOOK[id].label, left(leftMs(id)) + " left", "info"]) : [["Nothin'", "clean right now"]] });
    const para = Object.entries(paraIn() || {});
    if (para.length) cards.push({ title: "🪱 Latched on", rows: para.map(([k, p]) => [(KINDS[k] ? KINDS[k].icon + " " + KINDS[k].label : k), (p.until ? left(Math.max(0, p.until - Date.now())) + " left" : "for now") + (p.name ? " · " + p.name + "'s" : "")]) });
    const rows = [["Who can dose you", ladderWho()], ["The clock", S.clock === "real" ? "real time" : "while online"]];
    if (hardOn()) { const h = S.hard || {}; rows.push(["Hardcore", "on" + (h.until ? ", " + left(h.until - Date.now()) + " left" : "") + (dueAt() ? " · check-in due in " + left(dueAt() - Date.now()) : ""), "warn"]); }
    cards.push({ title: "🔑 Rules", rows });
    return { badge: inMe.length ? inMe.length + " in you" : hardOn() ? "hardcore" : "", cards };
  }

  function settings() {
    const S = st(), locked = hardOn(), lscg = lscgPresent(), out = [];
    out.push({ key: "who", type: "choice", label: "Who can dose you", group: "🔑 Who and when", value: S.who, choices: LADDER.map((r) => [r.id, r.label]), locked, why: locked ? LOCK_WHY : "", help: "You can always dose yourself." });
    out.push({ key: "clock", type: "choice", label: "The clock", group: "🔑 Who and when", value: S.clock === "real" ? "real" : "online", choices: [["online", "While online"], ["real", "Real time (+" + (S.penalty || 0) + "%)"]], locked, why: locked ? LOCK_WHY : "" });
    for (const id of doseIds()) {
      const B = BOOK[id], theirs = !!(B.lscg && lscg);
      out.push({ key: "dose:" + id, type: "bool", label: (B.icon || "") + " " + B.label, help: String(B.desc || "").slice(0, 300), group: "💉 Doses", value: !S.off[id],
        locked: locked || theirs, why: locked ? LOCK_WHY : theirs ? "LSCG is loaded, so this one is LSCG's own: LSCG's settings decide." : "" });
    }
    out.push({ key: "tenderSpot", type: "choice", label: "🌸 Where Tender goes when the bottle doesn't say", group: "💊 How doses take you", value: S.tenderSpot || TENDER_DEFAULT,
      choices: Object.entries(TENDER_SPOTS).map(([k, s2]) => [k, s2.word]), locked, why: locked ? LOCK_WHY : "" });
    out.push({ key: "kitWhat", type: "choice", label: "What kits put on you", group: "👗 Gear and kits", value: S.kitWhat || "both", choices: [["both", "Clothes and restraints"], ["clothes", "Only clothes"], ["binds", "Only restraints"]], locked, why: locked ? LOCK_WHY : "" });
    out.push({ key: "kitSpeed", type: "choice", label: "How fast kits go on", group: "👗 Gear and kits", value: S.kitSpeed || "steady", choices: Object.keys(SPEED_NAMES).map((v) => [v, SPEED_NAMES[v]]), locked, why: locked ? LOCK_WHY : "" });
    for (const k of kindIds()) out.push({ key: "para:" + k, type: "bool", label: KINDS[k].icon + " " + KINDS[k].label, group: "🪱 Parasites", value: !!(S.parasites && S.parasites[k]), locked, why: locked ? LOCK_WHY : "" });
    for (const [key, label, group, read, , never] of BOOLS) out.push({ key, type: "bool", label, group, value: read(S), locked: !never && locked, why: !never && locked ? LOCK_WHY : "" });
    out.push({ key: "species", type: "choice", label: "Your animal, for Moo Juice", group: "👁 On your screen", value: S.species || "", choices: [["", "From the farm (or a cow)"]].concat(ANIMALS.map((a) => [a, a])) });
    return out;
  }

  function set(key, v) {
    const k = String(key), locked = hardOn();
    const b = BOOLS.find((x) => x[0] === k);
    if (b) { if (locked && !b[5]) return { ok: false, why: LOCK_WHY }; b[4](!!v); save(); return { ok: true }; }
    if (k === "species") { const ok = v === "" || ANIMALS.includes(v); if (!ok) return { ok: false, why: "not one of the animals" }; st().species = v; save(); return { ok: true }; }
    if (locked) return { ok: false, why: LOCK_WHY };
    if (k === "who") { if (!LADDER.some((r) => r.id === v)) return { ok: false, why: "not on the list" }; st().who = v; save(); return { ok: true }; }
    if (k === "clock") { if (v !== "online" && v !== "real") return { ok: false, why: "no such clock" }; setClock(v); return { ok: true }; }
    if (k === "tenderSpot") { if (!TENDER_SPOTS[v]) return { ok: false, why: "no such spot" }; st().tenderSpot = v; save(); return { ok: true }; }
    if (k === "kitWhat") { if (!["both", "clothes", "binds"].includes(v)) return { ok: false, why: "no such choice" }; st().kitWhat = v; save(); return { ok: true }; }
    if (k === "kitSpeed") { if (!SPEED_NAMES[v]) return { ok: false, why: "no such speed" }; st().kitSpeed = v; save(); return { ok: true }; }
    let m = /^dose:(\w+)$/.exec(k);
    if (m) {
      const B = BOOK[m[1]]; if (!B || !doseIds().includes(m[1])) return { ok: false, why: "no such dose" };
      if (B.lscg && lscgPresent()) return { ok: false, why: "LSCG is loaded, so this one is LSCG's own" };
      if (v) delete st().off[m[1]]; else st().off[m[1]] = true;
      save(); return { ok: true };
    }
    m = /^para:(\w+)$/.exec(k);
    if (m) {
      if (!KINDS[m[1]]) return { ok: false, why: "no such kind" };
      const P = st().parasites || (st().parasites = {});
      if (v) P[m[1]] = true; else { delete P[m[1]]; letGo(m[1], "quiet"); }
      save(); return { ok: true };
    }
    return { ok: false, why: "no such switch" };
  }

  A.provide(ID, { name: "The Farmhand's Dispensary", version: VERSION, state, settings, set });

  // alerts: a dose takin' hold or wearin' off, and hardcore goin' on or comin' off
  W.addEventListener("farmhand-dispensary", (e) => {
    const d = e && e.detail; if (!d || d.type !== "dose" || !BOOK[d.id]) return;
    const B = BOOK[d.id];
    try { A.notify(ID, { title: d.on ? (B.icon || "💉") + " " + B.label + " took hold" : B.label + " wore off", kind: d.on ? "info" : "ok", tag: "dose:" + d.id }); } catch (er) { /* fine */ }
    try { A.changed(ID); } catch (er) { /* fine */ }
  });
  let wasHard = hardOn();
  onSave(() => {
    try { A.changed(ID); } catch (er) { /* fine */ }
    const now = hardOn(); if (now === wasHard) return;
    wasHard = now;
    try { A.notify(ID, { title: now ? "🔒 Hardcore's on" : "🔓 Hardcore's off", body: now ? "Your Dispensary settings are locked as they are. Your keyholders hold the keys." : "Your settings are yours again.", important: true, kind: now ? "warn" : "ok", tag: "hard" }); } catch (er) { /* fine */ }
  });
}
