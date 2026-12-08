/* WHAT'S IN THIS FILE (drone.js)
   THE DRONE PROGRAM, on the drone's own computer (Dec 8). Laynie: "while someone is wearing a "drone Visor" they become
   unaware of what their body is doing, and we use them as "Trainers" and free labor… AFK toggles that will dress people…
   run them through the programs, with a exit button that undresses the "uniform" and releases the program"; then
   "livestock can do it too", "We will need full outfits and restraints per type", "Need the lines to be very imersives,
   coming from the drones. Might be fun for the wearers to be unaware of what is coming from their own mouths. I think if
   they meaningfully chat, or whisper and beep, its fine if they are aware of those", "the hardcore option would be
   amazing", "if it is placed by a keyholder, it starts as soon as its on", "a recap could be nice, but opt in and off by
   default", "the drones mask should have a hypno sub routine too… a toggle under the visor maker".

   • DRONE DUTY (Settings › 🤖 Drone duty): off till you switch it on. Livestock, staff and proprietors alike.
   • CLOCKIN' IN: the Clock in button (pick the kind; hardcore if you want it), /drone on, or a drone visor goes on you,
     put there by you or by one of your keyholders (your owner, your lovers, your Dispensary keyholders, a proprietor, the
     farm girl). Anybody else's is just a mask on you.
   • WHICH KIND: the visor says (shared/drone.js droneOf): the visor maker's pick, the crafted name, the mask's text, its
     look. With no drone visor on, the kind you picked.
   • THE UNIFORM: the kind's whole set of latex and restraints (a proprietor's saved one for the kind, or the farm's
     starter), your own clothes kept on this computer for after; the smooth latex mask too unless you've a drone visor on.
     Hardcore: every piece that takes a lock gets the farm's high security padlock, the farm and your keyholders holdin'
     the keys.
   • ON SHIFT: the mask glows all over and its eyes turn to spirals; a small bar at the top says which unit you are. Your
     own mouth says the drone's lines (the farm's jobs, and its own idle talk every few minutes, deeper the longer you're
     under), but your own screen never shows them, nor the farm's lines about your body, nor anybody's hands on you.
     What you type, whisper and beep, and what anybody else says, shows as ever. A drone visor's hypno plays over you.
   • THE RECAP (off unless you switch it on): what was kept off your screen, in your panel once you're let go.
   • LET GO BY: Clock out (not in hardcore), the visor comin' off, a keyholder (/drone release <name>, or ?drone release
     on the farm), hardcore's time served (only counted while you're online), or your safeword: always, at once, lock or
     no lock. The uniform comes off, your own clothes go back on, your own mask's as it was.
   • A HIDDEN TAB: the drone keeps talkin' and walkin' (wtimer.js). Its tab has to stay open.
*/
import { LS, onAccount } from "./acct.js";
import { BOT_MEMBER } from "./config.js";
import { makeMsg } from "../../shared/protocol.js";
import { DRONE_TYPES, DRONE_KINDS, droneOf, droneDepth, droneLine, unitName, uniformPieces, droneColour, maskRunning, isDroneMask, teleporterFirst, NUGGET_CASE } from "../../shared/drone.js";
import { nuggetTell, nuggetPose } from "./nuggetcut.js";
import { commitLook } from "./look.js";
import { useTag, readUseTag, hasUseTag, stripUseTag } from "../../shared/usetag.js";
import { codeIn } from "../../shared/visor.js";
import { wearOutfit, changeBack } from "./outfits.js";
import { visorTuning, setVisorHold } from "./visor.js";
import { wEvery, wClear, pumpHidden } from "./wtimer.js";
import { h, card, title, muted, btn, toggle } from "./dom.js";

const W = window;
const KEY = "fhc-drone", BACKUP = "fhc-drone-backup", PROPS_KEY = "fhc-drone-props", UNI_KEY = "fhc-drone-uniforms";
const PLACE_MS = 30000, IDLE_MIN = [4, 8], GAP_MS = 12000, RECAP_MAX = 150, HOURS = [1, 2, 4, 8, 24];
let ctx = null, D = null, last = null, placed = [], tickH = null, pumpH = null, idleAt = 0, lastLine = 0, queue = [], saidOff = "", savedAt = 0;
const recent = new Set();
const me = () => (W.Player && W.Player.MemberNumber) || 0;
const myName = () => { const P = W.Player || {}; return String(P.Nickname || P.Name || "they"); };
const prefs = () => { try { return (ctx && ctx.prefs()) || {}; } catch (e) { return {}; } };
const inRoom = () => W.CurrentScreen === "ChatRoom" && !!W.ChatRoomData;
const online = () => !!(W.Player && W.Player.MemberNumber) && W.CurrentScreen !== "Login" && W.CurrentScreen !== "Relog";
const isBot = () => me() === BOT_MEMBER;
const charOf = (mn) => (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn) || null;
const nameOf = (mn) => { const c = charOf(mn); return c ? String(c.Nickname || c.Name || "#" + mn) : "#" + mn; };
const rand = (a) => (a[0] + Math.random() * (a[1] - a[0])) * 60000;
const tell = (t) => { try { if (ctx) ctx.toChat(t, "#7fd4c9", true); } catch (e) { /* fine */ } };
const note = (t) => { try { if (ctx && ctx.add) ctx.add(t); } catch (e) { /* fine */ } };
function load() { try { const d = JSON.parse(LS.getItem(KEY)); return d && typeof d === "object" && d.on ? d : null; } catch (e) { return null; } }
function save(force) { if (!force && Date.now() - savedAt < 20000) return; savedAt = Date.now(); try { if (D) LS.setItem(KEY, JSON.stringify(D)); else LS.removeItem(KEY); } catch (e) { /* fine */ } }
const kindOf = (t) => (DRONE_TYPES[t] ? t : "labour");

// who may put a drone visor on you (and let you go): the farm girl, the proprietors, your owner, your lovers, your
// Dispensary keyholders. Never yourself.
function props() {
  let p = []; try { p = (ctx && ctx.props && ctx.props()) || []; } catch (e) { p = []; }
  p = (Array.isArray(p) ? p : []).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  try { if (p.length) LS.setItem(PROPS_KEY, JSON.stringify(p)); else p = JSON.parse(LS.getItem(PROPS_KEY)) || []; } catch (e) { /* fine */ }
  return Array.isArray(p) ? p : [];
}
export function droneKeys() {
  const P = W.Player || {}, out = new Set([BOT_MEMBER].concat(props()));
  try { if (P.Ownership && P.Ownership.MemberNumber) out.add(Number(P.Ownership.MemberNumber)); } catch (e) { /* fine */ }
  try { for (const l of P.Lovership || []) if (l && l.MemberNumber) out.add(Number(l.MemberNumber)); } catch (e) { /* fine */ }
  try { const X = W.FarmhandDispensary; if (X && typeof X.keyholders === "function") for (const k of X.keyholders()) out.add(Number(k)); } catch (e) { /* fine */ }
  out.delete(me());
  return [...out].filter((n) => Number.isInteger(n) && n > 0);
}

// ── the drone visor you're wearin' (a farm visor made for drones first, then the smooth latex mask) ──
export function droneWorn() {
  const P = W.Player; if (!P || !Array.isArray(P.Appearance)) return null;
  let best = null;
  for (const it of P.Appearance) {
    if (!it || !it.Asset || !it.Asset.Group) continue;
    const code = it.Craft ? codeIn(it.Craft.Description) : "";
    const t = code ? visorTuning(code) : null, d = droneOf(it, t, me());
    if (!d) continue;
    const w = Object.assign({ group: it.Asset.Group.Name, name: it.Asset.Name, code, it, visor: !!(t && t.drone) }, d);
    if (w.visor) return w;
    if (!best) best = w;
  }
  return best;
}
const keyOf = (w) => (w ? w.group + "/" + w.name + "/" + w.code : "");
// somebody else changed a piece on you (the game's item sync): who put which visor on, for a little while
function sawSync(d) {
  try {
    if (!d || !d.Item || d.Item.Target !== me() || typeof d.Source !== "number" || d.Source === me()) return;
    placed.push({ by: d.Source, at: Date.now(), group: String(d.Item.Group || ""), name: String(d.Item.Name || "") });
    placed = placed.filter((p) => Date.now() - p.at < PLACE_MS).slice(-12);
  } catch (e) { /* fine */ }
}
const placedBy = (w) => { const p = placed.slice().reverse().find((x) => x.group === w.group && (!x.name || x.name === w.name) && Date.now() - x.at < PLACE_MS); return p ? p.by : 0; };

// ── startin' up ──
export function initDrone(c) {
  ctx = c;
  D = load();
  onAccount(() => { hudOff(); stopTicks(); D = load(); last = null; placed = []; queue = []; if (D) startTicks(); });
  setVisorHold(() => !!(D && D.hard));
  const mod = ctx.mod;
  if (mod) {
    try { mod.hookFunction("ChatRoomSyncItem", 1, (args, next) => { sawSync(args[0]); return next(args); }); } catch (e) { /* an older game */ }
    // the game's own safeword always lets you go
    for (const f of ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"]) {
      try { mod.hookFunction(f, 21, (args, next) => { try { droneSafe(); } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* an older game */ }
    }
  }
  if (typeof W.CommandCombine === "function") {
    try { W.CommandCombine([{ Tag: "drone", Description: "on [kind] [hard <hours>] · off · release <name>: clock in as a drone, clock out, or let one of yours go", Action: (a) => droneCommand(String(a || "")) }]); } catch (e) { /* fine */ }
  }
  const reg = () => {
    if (typeof W.ChatRoomRegisterMessageHandler !== "function") { setTimeout(reg, 3000); return; }
    try { W.ChatRoomRegisterMessageHandler({ Priority: 330, Description: "B&B Farm: the drone program (what comes out of your own mouth, kept off your screen)", Callback: (data, sender, msg) => droneMessage(data, msg) }); } catch (e) { /* fine */ }
  };
  reg();
  setInterval(check, 2000);
  if (D) startTicks();
}

// every two seconds: a drone visor just put on you? the one you're under taken off?
export function check() {
  try {
    if (!ctx || isBot() || !online()) return;
    const w = droneWorn(), k = keyOf(w);
    if (D) { if (w) D.seen = true; return; }   // (on shift: the tick looks after it)
    const first = last === null; const was = last; last = k;
    if (!w || first || k === was) return;      // nothin' on, or it was on already when this page loaded
    if (!prefs().droneOk) {
      if (saidOff !== k) { saidOff = k; tell("🤖 A drone visor's on you, but you haven't switched on drone duty (Settings › 🤖 Drone duty), so it's only a mask."); }
      return;
    }
    const by = placedBy(w) || me();
    placed = placed.filter((p) => p.group !== w.group);   // (used once: a mask they put on after isn't somebody else's)
    if (by !== me() && !droneKeys().includes(by)) { tell("🤖 " + nameOf(by) + " put a drone visor on you. Only you and your keyholders can start the program, so it's only a mask."); return; }
    const hrs = Number(prefs().droneKeyHard) || 0;
    begin({ type: w.type, unit: w.unit, how: by === me() ? "self" : "keys", by, hard: by !== me() && hrs > 0, mins: hrs * 60, w });
  } catch (e) { console.warn("[Farmhand Companion] drone:", e); }
}

// ── clockin' in ──
export function droneOn(type, hard, hours) {
  if (isBot()) return { ok: false, why: "not on the farm girl's own account" };
  if (D) return { ok: false, why: "you're already on shift as " + unitName(D.unit) };
  if (!prefs().droneOk) return { ok: false, why: "switch on drone duty first (Settings › 🤖 Drone duty)" };
  const w = droneWorn();
  const t = w ? w.type : kindOf(type);
  begin({ type: t, unit: w ? w.unit : String(me() % 100).padStart(2, "0"), how: "button", by: me(), hard: !!hard, mins: (Number(hours) || 1) * 60, w });
  return { ok: true };
}
function begin(o) {
  const now = Date.now();
  D = { on: true, type: kindOf(o.type), unit: String(o.unit || "00"), since: now, at: now, how: o.how, by: o.by || 0, hard: !!o.hard,
    left: o.hard ? Math.max(15, Math.min(24 * 60, Number(o.mins) || 60)) * 60000 : 0, seen: !!o.w, mask: null, dressed: false, recap: [], busy: false };
  // a drone visor of their own that's a smooth latex mask: remember its glow and eyes, to put back after
  if (o.w && isDroneMask(o.w.it)) { const r = (o.w.it.Property && o.w.it.Property.TypeRecord) || {}; D.mask = { group: o.w.group, g: r.g | 0, e: r.e | 0 }; }
  last = keyOf(o.w);
  save(true);
  dress(o.w);
  glow();
  // a nugget: elbows folded away behind its back, and the room told, so every Companion draws it without limbs (nuggetcut.js)
  if (D.type === "nugget") setTimeout(() => { try { if (D && D.type === "nugget") { nuggetPose(true); nuggetTell(true); } } catch (e) { /* fine */ } }, 1500);
  idleAt = now + 90000; queue = []; lastLine = 0;
  say("on");
  toBotState();
  const T = DRONE_TYPES[D.type];
  tell("🤖 You're " + unitName(D.unit) + " now, a " + T.label.toLowerCase() + ". Whatever comes out of your mouth on shift, and whatever's done to you, stays off your screen" +
    (prefs().droneRecap ? " (your recap shows it after)" : "") + ". What you type, whisper and beep still shows. " +
    (D.hard ? "Hardcore: " + Math.round(D.left / 60000) + " minutes online before it lets you go, or a keyholder does." : "The bar at the top clocks you out.") + " Your safeword always lets you go.");
  startTicks();
  hud();
}
// the uniform: a proprietor's saved one for this kind, or the farm's starter; never over a drone visor they've got on
function uniformData(type, unit, keep) {
  let saved = ""; try { saved = (JSON.parse(LS.getItem(UNI_KEY)) || {})[type] || ""; } catch (e) { saved = ""; }
  const fam = (W.Player && W.Player.AssetFamily) || "Female3DCG", items = [];
  const has = (g, n) => (typeof W.AssetGet === "function" ? !!W.AssetGet(fam, g, n) : true);   // (Echo's limb device on a nugget, if this game has it)
  try {
    if (saved && W.LZString) {
      const o = JSON.parse(W.LZString.decompressFromBase64(saved) || "null");
      if (o && Array.isArray(o.items) && o.items.length) {
        o.items = o.items.filter((it) => it && it.Group !== keep && !(keep && it.Name === "DroneMask"));
        // (a proprietor's own nugget uniform: Echo's device always, and first, Dec 8)
        if (type === "nugget") o.items = teleporterFirst(o.items, has).map((it) => (it.Color ? it : Object.assign({}, it, { Color: droneColour(typeof W.AssetGet === "function" ? W.AssetGet(fam, it.Group, it.Name) : null, type, false) })));
        return W.LZString.compressToBase64(JSON.stringify(o));
      }
    }
  } catch (e) { /* the starter, then */ }
  for (const p of uniformPieces(type, unit, has)) {
    if (p.mask && keep) continue;
    if (p.Group === keep) continue;
    const A = typeof W.AssetGet === "function" ? W.AssetGet(fam, p.Group, p.Name) : null;
    if (!A) continue;
    items.push({ Group: p.Group, Name: p.Name, Color: droneColour(A, type, !!p.latex), Property: p.Property ? JSON.parse(JSON.stringify(p.Property)) : {}, locked: !!p.locked });
  }
  return W.LZString ? W.LZString.compressToBase64(JSON.stringify({ v: 1, items })) : "";
}
function dress(w, again) {
  const data = uniformData(D.type, D.unit, w ? w.group : "");
  if (!data) return;
  if (again) addedToo(data);
  let r; try { r = wearOutfit(data, D.hard ? droneKeys() : [], again ? { noBackup: true } : { backupKey: BACKUP }); } catch (e) { r = { ok: false, why: e.message }; }
  if (r && r.ok) { D.dressed = true; save(true); } else if (!again) tell("🤖 The uniform wouldn't go on: " + ((r && r.why) || "the game said no") + ". The program runs all the same.");
  fixMask();
}
// ── the nugget's display case (Dec 8; Laynie: "if the teleporter goes on first, that would be good"): the farm says when
// it's at its post. The game's display case, closed over it (Echo's device is on already: the case blocks the device's spot
// but not the other way round, so the game keeps both). Locked like the uniform in hardcore. It comes off with the uniform:
// its spot goes on the change-back list, and whatever was there before comes back. ──
const CASE_GROUP = "ItemDevices";
const caseWorn = () => (W.Player && W.Player.Appearance || []).find((it) => it.Asset && it.Asset.Group.Name === CASE_GROUP && it.Asset.Name === NUGGET_CASE) || null;
function caseOn() {
  if (!D || D.type !== "nugget" || !W.Player || caseWorn()) return false;
  const fam = W.Player.AssetFamily || "Female3DCG", A = typeof W.AssetGet === "function" ? W.AssetGet(fam, CASE_GROUP, NUGGET_CASE) : null;
  if (!A) return false;
  const there = W.Player.Appearance.find((it) => it.Asset && it.Asset.Group.Name === CASE_GROUP);
  if (there && there.Property && there.Property.LockedBy) return false;   // (somebody else's, locked on: it stays)
  try {
    const bk = JSON.parse(LS.getItem(BACKUP));
    if (bk && Array.isArray(bk.bundle)) { const gs = new Set(bk.added || []); gs.add(CASE_GROUP); bk.added = [...gs]; LS.setItem(BACKUP, JSON.stringify(bk)); }
  } catch (e) { /* no change-back copy: it still comes off at the end, below */ }
  const prop = {};
  const keys = D.hard ? droneKeys() : [];
  if (keys.length) Object.assign(prop, { Effect: ["Lock"], LockedBy: "HighSecurityPadlock", LockMemberNumber: me(), MemberNumberListKeys: keys.join(",") });
  const next = W.ServerAppearanceBundle(W.Player.Appearance).filter((b) => b.Group !== CASE_GROUP);
  next.push({ Group: CASE_GROUP, Name: NUGGET_CASE, Color: "Default", Property: prop });
  try { commitLook(next); } catch (e) { console.warn("[Farmhand Companion] nugget case:", e); return false; }
  D.cased = true; save(true);
  return true;
}
function caseOff() {
  if (!W.Player) return false;
  const it = caseWorn(); if (!it) { if (D) D.cased = false; return false; }
  const pr = it.Property || {};
  if (pr.LockedBy && !(pr.LockedBy === "HighSecurityPadlock" && pr.LockMemberNumber === me())) return false;   // (locked by somebody else: theirs to open)
  const next = W.ServerAppearanceBundle(W.Player.Appearance).filter((b) => b.Group !== CASE_GROUP);
  try { commitLook(next); } catch (e) { console.warn("[Farmhand Companion] nugget case off:", e); return false; }
  if (D) { D.cased = false; save(true); say("case.out", {}, true); }   // (still on shift: taken off its post. Clockin' off says its own line)
  return true;
}
// a proprietor's saved uniform for a kind, from the farm (kept here for next time)
export function droneUniform(type, data) {
  if (!DRONE_TYPES[type]) return;
  let all = {}; try { all = JSON.parse(LS.getItem(UNI_KEY)) || {}; } catch (e) { all = {}; }
  if (data) all[type] = String(data); else delete all[type];
  try { LS.setItem(UNI_KEY, JSON.stringify(all)); } catch (e) { /* fine */ }
  // on shift in the starter: the saved one goes on now (over a drone visor that's theirs, never)
  if (D && D.type === type && data && D.dressed) { const w = droneWorn(); dress(w && (w.visor || D.mask) ? w : null, true); }
}
// (a second dressin' keeps the first change-back copy: the new uniform's own spots go on its list, so they come off too)
function addedToo(data) {
  try {
    const o = JSON.parse(W.LZString.decompressFromBase64(data) || "null"), bk = JSON.parse(LS.getItem(BACKUP));
    if (!o || !Array.isArray(o.items) || !bk || !Array.isArray(bk.bundle)) return;
    const gs = new Set(bk.added || []);
    for (const it of o.items) { const g = typeof W.AssetGroupGet === "function" ? W.AssetGroupGet((W.Player && W.Player.AssetFamily) || "Female3DCG", it.Group) : null; if (g && g.Category === "Item") gs.add(it.Group); }
    bk.added = [...gs]; LS.setItem(BACKUP, JSON.stringify(bk));
  } catch (e) { /* fine */ }
}
// the mask's options through the game's own setter (so its gag and its blind are right), then its words
function setRec(it, rec, text) {
  try {
    if (typeof W.ExtendedItemSetOptionByRecord === "function") W.ExtendedItemSetOptionByRecord(W.Player, it, rec, { push: false, refresh: true, C_Source: W.Player });
    else it.Property = Object.assign(it.Property || {}, { TypeRecord: rec });
    if (typeof text === "string") it.Property = Object.assign(it.Property || {}, { Text: text });
    if (typeof W.CharacterRefresh === "function") W.CharacterRefresh(W.Player, false);
    if (typeof W.ChatRoomCharacterItemUpdate === "function") W.ChatRoomCharacterItemUpdate(W.Player, it.Asset.Group.Name);
  } catch (e) { console.warn("[Farmhand Companion] drone mask:", e); }
}
const maskOn = () => (W.Player && W.Player.Appearance || []).find((it) => isDroneMask(it)) || null;
function fixMask() {
  const it = maskOn(); if (!it) return;
  const r = (it.Property && it.Property.TypeRecord) || {}, text = it.Property && it.Property.Text;
  setRec(it, Object.assign({}, r), typeof text === "string" ? text : undefined);
}
// on shift, their own smooth mask: glowin' all over, spiral eyes
// (only their own smooth mask: the uniform's comes set for its kind, eyes and all, Dec 8)
function glow() {
  const it = maskOn(); if (!it || !D || !D.mask || it.Asset.Group.Name !== D.mask.group) return;
  const r = (it.Property && it.Property.TypeRecord) || {};
  if ((r.g | 0) === 3 && (r.e | 0) === 2) return;
  const text = it.Property && it.Property.Text;
  setRec(it, maskRunning(r), typeof text === "string" ? text : undefined);
}

// ── what comes out of their mouth ──
function say(key, vars, now) {
  if (!D) return;
  const text = droneLine(D.type, key, droneDepth(Date.now() - D.since), Object.assign({ n: myName(), u: unitName(D.unit) }, vars || {}), recent);
  if (!text) return;
  if (now) { post(text); return; }   // (a trainer's lesson keeps its own time, Dec 8: its cues can't wait 12 s)
  if (Date.now() - lastLine >= GAP_MS && !queue.length) post(text); else if (queue.length < 6) queue.push(text);
}
function post(text) {
  if (!inRoom() || typeof W.ServerSend !== "function") return;
  try { if (typeof W.ChatRoomOwnerPresenceRule === "function" && W.ChatRoomOwnerPresenceRule("BlockEmote", null)) return; } catch (e) { /* fine */ }
  lastLine = Date.now();
  // (LSCG wakes anybody it has under at "snaps": a word joiner splits it, it reads the same)
  W.ServerSend("ChatRoomChat", { Type: "Emote", Content: "*" + String(text).replace(/\b(snap)(s)\b/gi, "$1⁠$2").slice(0, 900) + useTag(me(), [], "drone") });
}
function keep(text) {
  if (!D || !prefs().droneRecap) return;
  const t = String(text || "").replace(/\s+/g, " ").trim().slice(0, 300); if (!t) return;
  D.recap.push({ t: Date.now(), s: t }); if (D.recap.length > RECAP_MAX) D.recap.splice(0, D.recap.length - RECAP_MAX);
}
// what stays off their screen while they're on shift: every line tagged as about them (their own drone lines, and the
// farm's about their body), and anybody else's hands on them. Their own words and other folks' talk show as ever.
const dictWho = (data) => {
  let src = 0, tgt = 0;
  for (const e of Array.isArray(data.Dictionary) ? data.Dictionary : []) {
    if (!e || typeof e !== "object") continue;
    if (Number.isInteger(e.SourceCharacter)) src = e.SourceCharacter;
    if (Number.isInteger(e.TargetCharacter)) tgt = e.TargetCharacter;
    if (e.Tag === "SourceCharacter" && Number.isInteger(e.MemberNumber) && !src) src = e.MemberNumber;
    if (/^(DestinationCharacter|TargetCharacter)(Name)?$/.test(String(e.Tag || "")) && Number.isInteger(e.MemberNumber) && !tgt) tgt = e.MemberNumber;
  }
  return { src: src || data.Sender || 0, tgt };
};
export function droneMessage(data, msg) {
  try {
    if (!D || !data || data.Type === "Hidden") return false;
    const c = typeof data.Content === "string" ? data.Content : "";
    if (hasUseTag(c) || hasUseTag(msg)) {
      const t = readUseTag(c) || readUseTag(String(msg || ""));
      if (t && t.on === me()) { keep(stripUseTag(typeof msg === "string" ? msg : c)); return true; }
      return false;
    }
    if (data.Type === "Activity" || data.Type === "Action") {
      const d = dictWho(data);
      if (d.tgt === me() && d.src && d.src !== me()) { keep(typeof msg === "string" ? msg : c); return true; }
    }
  } catch (e) { /* never in the way of the chat */ }
  return false;
}
// a farm line (panel, roomline, notice, beep): true when it's about them and they're on shift
export function droneHides(text) {
  if (!D) return false;
  const t = String(text == null ? "" : text);
  if (!hasUseTag(t)) return false;
  const tag = readUseTag(t);
  if (tag && tag.on === me()) { keep(stripUseTag(t)); return true; }
  return false;
}

// ── the shift's tick (a worker timer, so a hidden tab keeps it) ──
function startTicks() {
  stopTicks();
  tickH = wEvery(tick, 1000);
  pumpH = wEvery(pumpHidden, 250);
}
function stopTicks() { wClear(tickH); wClear(pumpH); tickH = pumpH = null; }
function tick() {
  try {
    if (!D || !ctx || isBot()) return;
    const now = Date.now();
    // hardcore: the time only counts while they're online
    if (D.hard) { if (online()) D.left -= Math.min(30000, Math.max(0, now - (D.at || now))); D.at = now; if (D.left <= 0) { end("time"); return; } }
    else D.at = now;
    if (!online()) return;
    const w = droneWorn();
    if (w) { D.seen = true; if (isDroneMask(w.it)) glow(); }
    else if (D.seen || now - D.since > 20000) { end(D.seen ? "visor" : "nomask"); return; }
    if (queue.length && now - lastLine >= GAP_MS) post(queue.shift());
    else if (!D.busy && now >= idleAt && inRoom()) { say("idle"); idleAt = now + rand(IDLE_MIN); }
    if (D.type === "nugget" && now - (D.posedAt || 0) > 20000) { D.posedAt = now; try { nuggetPose(true); } catch (e) { /* fine */ } }   // (no arms to put anywhere else)
    save();
    hud();
  } catch (e) { console.warn("[Farmhand Companion] drone tick:", e); }
}

// ── lettin' go ──
const WHY = {
  exit: "You clock out.", visor: "The visor comes off.", nomask: "The visor never stayed on.", time: "Your hardcore shift's served.",
  released: "You've been let go.", safeword: "Your safeword.", off: "Drone duty's switched off.",
};
function end(why, by) {
  if (!D) return;
  const was = D, quiet = why === "safeword";
  if (!quiet) { const text = droneLine(was.type, "off", 0, { n: myName(), u: unitName(was.unit) }, recent); if (text) post(text); }
  D = null; queue = []; placed = [];
  stopTicks(); hudOff(); save(true);
  // their own mask's glow and eyes as they were; the uniform off (the program opens its own padlocks); their clothes back
  try {
    const it = maskOn();
    if (was.mask && it && it.Asset.Group.Name === was.mask.group) { const r = (it.Property && it.Property.TypeRecord) || {}; setRec(it, Object.assign({}, r, { g: was.mask.g, e: was.mask.e }), it.Property && typeof it.Property.Text === "string" ? it.Property.Text : undefined); }
  } catch (e) { /* fine */ }
  if (was.type === "nugget") {   // out of the case, arms back at their sides, and the room told it's whole again
    try { caseOff(); } catch (e) { console.warn("[Farmhand Companion] nugget case off:", e); }
    try { nuggetTell(false); nuggetPose(false); } catch (e) { /* fine */ }
  }
  if (was.dressed) { try { changeBack({ backupKey: BACKUP, farmLocks: true }); } catch (e) { console.warn("[Farmhand Companion] drone uniform off:", e); } }
  last = keyOf(droneWorn());   // (a visor still on them, locked by somebody else, doesn't start it again till it's put on fresh)
  const mins = Math.max(1, Math.round((Date.now() - was.since) / 60000));
  tell("🤖 " + (WHY[why] || "The program lets you go.") + (by ? " (" + by + ")" : "") + " " + unitName(was.unit) + " is offline, and you're you again, after " + mins + " minute" + (mins === 1 ? "" : "s") + " under." + (was.dressed ? " Your own clothes are back on." : ""));
  if (was.recap && was.recap.length) note("🤖 While you were " + unitName(was.unit) + " (" + mins + " min):\n" + was.recap.slice(-60).map((r) => "• " + r.s).join("\n") + (was.recap.length > 60 ? "\n…and " + (was.recap.length - 60) + " more before that." : ""));
  try { if (ctx.botHere()) ctx.toBot("drone", { on: false, why: String(why), mins }); } catch (e) { /* fine */ }
}
export function droneOff() {
  if (!D) return { ok: false, why: "you're not on shift" };
  if (D.hard) return { ok: false, why: "hardcore: " + Math.ceil(D.left / 60000) + " minutes online to go, or a keyholder lets you go. Your safeword always does" };
  end("exit"); return { ok: true };
}
export function droneSafe() { if (D) end("safeword"); }
export const droneNow = () => (D ? { type: D.type, unit: D.unit, since: D.since, hard: D.hard, left: D.left, how: D.how, recap: D.recap.length } : null);

// ── the farm, and other Companions ──
// (the kind goes as "kind": a field called "type" would overwrite the message's own type, Dec 8)
function toBotState() {
  try { if (D && ctx.botHere()) ctx.toBot("drone", { on: true, kind: D.type, unit: D.unit, hard: D.hard, left: D.left, how: D.how, by: D.by, since: D.since }); } catch (e) { /* fine */ }
}
export const droneHello = () => (D ? { type: D.type, unit: D.unit, hard: D.hard } : undefined);
export function onDroneMsg(m) {
  if (!m) return;
  if (m.type === "droneRelease") {
    if (!D || !droneKeys().includes(m.from)) return;
    const who = nameOf(m.from);
    end("released", who);
    try { W.ServerSend("ChatRoomChat", makeMsg("droneReleased", { name: myName() }, m.from)); } catch (e) { /* fine */ }
    return;
  }
  if (m.type === "droneReleased") { tell("🤖 " + String(m.name || "They").slice(0, 40) + " is let go, and comin' back up."); return; }
  if (m.from !== BOT_MEMBER || m.type !== "drone") return;
  if (m.do === "say" && D) { say(String(m.key || ""), m.vars && typeof m.vars === "object" ? m.vars : {}, m.now === true); return; }
  if (m.do === "busy" && D) { D.busy = !!m.on; if (!m.on) idleAt = Date.now() + rand(IDLE_MIN); return; }
  if (m.do === "end" && D) { end("released", String(m.by || "the farm").slice(0, 40)); return; }
  if (m.do === "uniform") { droneUniform(String(m.kind || ""), m.data ? String(m.data) : ""); return; }
  if (m.do === "case" && D) { if (m.on) caseOn(); else caseOff(); return; }   // the nugget at its post, or off it (step 4)
  if (m.do === "ask") { toBotState(); return; }
}
export function droneCommand(args) {
  const a = String(args || "").trim(), lo = a.toLowerCase();
  if (/^off$/.test(lo)) { const r = droneOff(); if (!r.ok) tell("🤖 Can't clock out: " + r.why + "."); return; }
  const rel = /^release\s+(.+)$/i.exec(a);
  if (rel) {
    const q = rel[1].trim().toLowerCase(), c = (W.ChatRoomCharacter || []).find((x) => x && [x.Nickname, x.Name, String(x.MemberNumber)].some((n) => n && String(n).toLowerCase() === q));
    if (!c) { tell("🤖 Nobody here by that name."); return; }
    try { W.ServerSend("ChatRoomChat", makeMsg("droneRelease", {}, c.MemberNumber)); } catch (e) { /* fine */ }
    tell("🤖 Sent: if you hold " + nameOf(c.MemberNumber) + "'s key, their program lets them go.");
    return;
  }
  const on = /^on\b\s*([a-z]*)\s*(?:hard\s*(\d{1,2}))?/.exec(lo);
  if (on) {
    const kind = DRONE_KINDS.find((k) => k === on[1] || DRONE_TYPES[k].word.toLowerCase() === on[1] || (on[1] && DRONE_TYPES[k].label.toLowerCase().startsWith(on[1]))) || "labour";
    const r = droneOn(kind, !!on[2], Number(on[2]) || 1);
    if (!r.ok) tell("🤖 Can't clock in: " + r.why + ".");
    return;
  }
  tell("🤖 /drone on [kind] [hard <hours>]: clock in (kinds: " + DRONE_KINDS.join(", ") + "; a drone visor you're wearin' picks for you). /drone off: clock out. /drone release <name>: let one of yours go, if you hold their key. Your safeword always lets you go.");
}

// ── the bar at the top ──
const clock = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m" : m + "m"; };
function hud() {
  const d = W.document; if (!d || !d.body) return;
  if (!D) { hudOff(); return; }
  let el = d.getElementById("fhc-drone-hud");
  const T = DRONE_TYPES[D.type];
  if (!el) {
    el = d.createElement("div"); el.id = "fhc-drone-hud";
    el.style.cssText = "position:fixed;z-index:9990;padding:3px 10px;border-radius:0 0 8px 8px;font:12px/1.6 monospace;background:rgba(14,12,18,0.9);color:#ddd;pointer-events:auto;letter-spacing:0.06em";
    const s = d.createElement("span"); s.className = "t"; el.appendChild(s);
    const b = d.createElement("button"); b.type = "button"; b.className = "x"; b.textContent = "Clock out";
    b.style.cssText = "margin-left:10px;font:11px monospace;background:#222;color:#eee;border:1px solid #666;border-radius:4px;cursor:pointer";
    b.addEventListener("click", (e) => { e.stopPropagation(); const r = droneOff(); if (!r.ok) tell("🤖 " + r.why + "."); });
    b.addEventListener("mousedown", (e) => e.stopPropagation());
    el.appendChild(b);
    d.body.appendChild(el);
  }
  el.style.borderBottom = "2px solid " + T.trim; el.style.boxShadow = "0 0 10px " + T.trim;
  el.querySelector(".t").textContent = "🤖 " + unitName(D.unit).toUpperCase() + " · " + T.label.toUpperCase() + " · " + clock(Date.now() - D.since) + (D.hard ? " · 🔒 " + clock(D.left) + " LEFT" : "");
  el.querySelector(".x").style.display = D.hard ? "none" : "";
  const c = d.getElementById("MainCanvas"), r = c && c.getBoundingClientRect();
  if (r) { el.style.left = (r.left + r.width / 2) + "px"; el.style.top = r.top + "px"; el.style.transform = "translateX(-50%)"; }
  else { el.style.left = "50%"; el.style.top = "0"; el.style.transform = "translateX(-50%)"; }
}
function hudOff() { try { const el = W.document && W.document.getElementById("fhc-drone-hud"); if (el) el.remove(); } catch (e) { /* fine */ } }

// ── Settings › 🤖 Drone duty ──
export function droneCards(pc) {
  const P = pc.prefs, w = droneWorn(), on = droneNow(), proprietor = !!(pc.s && pc.s.proprietor);
  const ui = pc.ui || {}, pickKind = ui.droneKind || "labour", hard = !!ui.droneHard, hrs = Number(ui.droneHrs) || 1;
  const set = (o) => { if (pc.setUi) pc.setUi(o); };
  const pill = (now, label, f, tip) => h("button", { type: "button", class: "fhc-pill" + (now ? " on" : ""), title: tip || "", onclick: f }, label);
  const lets = (pc.s && pc.s.droneLet) || { milk: true, service: false, breed: false };
  const letRow = (k, label, tip) => h("div", { style: { margin: "3px 0" } }, pill(!!lets[k], (lets[k] ? "✓ " : "") + label, () => pc.send && pc.send("drone let " + k + " " + (lets[k] ? "off" : "on")), tip));
  const kindRows = DRONE_KINDS.map((k) => h("div", { style: { margin: "2px 0" } }, h("span", { style: { color: DRONE_TYPES[k].latex, textShadow: "0 0 4px " + DRONE_TYPES[k].trim } }, "■ "), DRONE_TYPES[k].label + ": " + DRONE_TYPES[k].blurb));
  return [
    card(title("🤖 Drone duty"),
      muted("A drone visor takes you over: you're a unit of the farm's workforce, in the kind's uniform, at your post, doin' its work, and every word out of your mouth is the drone's. Your own screen never shows what you say on shift, or what's done to you. What you type, whisper and beep still shows. Your safeword always lets you go."),
      toggle("I'll work as a drone", "Off till you switch it on. On: clock yourself in, and a drone visor put on you by you or one of your keyholders (your owner, your lovers, your Dispensary keyholders, a proprietor, the farm girl) starts the program the moment it's on. Anybody else's is only a mask.", !!P.droneOk, () => pc.setPref("droneOk", !P.droneOk)),
      toggle("Recap after", "Off unless you switch it on: once you're let go, everything kept off your screen while you were under, in your panel. Only on this computer.", !!P.droneRecap, () => pc.setPref("droneRecap", !P.droneRecap)),
      h("div", null, muted("When a keyholder puts a drone visor on you:"),
        pill(!Number(P.droneKeyHard), "An ordinary shift", () => pc.setPref("droneKeyHard", 0), "you can clock yourself out"),
        HOURS.map((n) => pill(Number(P.droneKeyHard) === n, "Hardcore " + n + "h", () => pc.setPref("droneKeyHard", n), "no clockin' out: " + n + " hour" + (n === 1 ? "" : "s") + " online, or till a keyholder lets you go")))),
    card(title(on ? "🤖 On shift: " + unitName(on.unit) : "🤖 Clock in"),
      on ? h("div", null,
        muted("You're a " + DRONE_TYPES[on.type].label.toLowerCase() + ", " + clock(Date.now() - on.since) + " under" + (on.hard ? ", hardcore: " + clock(on.left) + " online to go." : ".")),
        on.hard ? muted("A keyholder can let you go (/drone release <your name> in their Companion). Your safeword always does.") : btn("Clock out", () => { const r = droneOff(); if (!r.ok) pc.hint && pc.hint(r.why); set({}); }, true))
      : !P.droneOk ? muted("Switch on \"I'll work as a drone\" first.")
      : h("div", null,
        w ? muted("Your " + w.name.replace(/([a-z])([A-Z])/g, "$1 $2") + " makes you a " + DRONE_TYPES[w.type].label.toLowerCase() + ", " + unitName(w.unit) + ".")
          : h("div", null, muted("Which kind:"), DRONE_KINDS.map((k) => pill(pickKind === k, DRONE_TYPES[k].label, () => set({ droneKind: k }), DRONE_TYPES[k].blurb))),
        h("div", null, pill(!hard, "Ordinary shift", () => set({ droneHard: false })), pill(hard, "Hardcore", () => set({ droneHard: true }), "no clockin' out till the time's served online, or a keyholder lets you go"),
          hard ? HOURS.map((n) => pill(hrs === n, n + "h", () => set({ droneHrs: n }))) : null),
        h("div", { style: { marginTop: "6px" } }, btn("Clock in", () => { const r = droneOn(pickKind, hard, hrs); if (!r.ok) { if (pc.hint) pc.hint(r.why); } set({}); }, true)),
        muted("Your clothes come off and the uniform goes on (kept on this computer, so they come back after). The farm girl gives you work on the farm; anywhere else you stand and talk like a drone."))),
    card(title("🤖 What the drones may do to you"),
      muted("Without bein' asked. Your limits and your own switches (milkable, breedable, Fertile) still decide."),
      letRow("milk", "Milk me when I'm over 40% full", "A milkin' drone walks over and milks you down by hand, counted to you like the stall; a cock's milked dry into a jar for the farm (your ?milkable seed switch decides that). Walk off and it stops."),
      letRow("service", "See to me when I'm in heat or worked up", "A sex drone comes over and services you; a cock's load ends up in a jar for the farm."),
      letRow("breed", "Breed me when I'm in heat", "A breedin' drone with a cock comes and breeds you, through the farm's own breedin': your rights, Sire's Claim and Fertile switch decide."),
      h("div", { style: { marginTop: "6px" } }, btn("Call a sex drone", () => pc.send && pc.send("drone call")),
        muted(" The nearest free one comes and serves you. ?drone call mouth, pussy or ass picks which.")),
      muted("A sex, breedin' or nugget drone on shift says yes to bein' bred; its own breedable switch and limits still decide. A nugget on display can be read: ?drone look.")),
    card(title("🤖 The kinds"), kindRows,
      muted("A drone visor picks the kind: the Visor maker's 🤖 Drone visor, or the smooth latex mask's own name, its text (\"PONY 04\": the word's the kind, the number's the unit) or its look (a padlock or big X with the total hood and blind lenses: nugget; hearts, fishnet or an open mouth: sex; a scarab or circles: breedin'; a hexagon: milkin'; anything else: chores)."),
      proprietor ? h("div", { style: { marginTop: "6px" } }, muted("Proprietors: wear a uniform the way you want it, then save it as a kind's:"),
        DRONE_KINDS.map((k) => btn(DRONE_TYPES[k].label, () => { if (pc.api && pc.api.save) pc.api.save("special:drone-" + k); }))) : null),
  ];
}
export const droneState = () => D;   // (tests)
