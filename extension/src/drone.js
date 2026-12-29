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
   • YOUR SHIFT, YOUR WAY (Dec 8, step 5; Laynie: "might be nice to choose or switch which type we are - maybe with more
     degrading settings and options while we are on shift"):
     - SWITCH KIND on shift: the Drone duty card, or /drone switch <kind>. Not in hardcore: there only a keyholder can
       reassign you (?drone assign on the farm). The old kind's restraints come off, the new kind's go on.
     - THE EXTRAS (shared/drone.js DRONE_EXTRAS), each your own pick, off till you switch it on: your name in the room
       becomes your unit, you talk like a unit, kept on your knees, free use, denied on shift, tally marks, the hourly
       report, sinkin' faster. And the stamp: what's printed across your catsuit and mask. In hardcore you can add one,
       never take one away.
     - THE NUGGET'S DISPLAY: the glass jar (the default), the small display case or the tall one. The jar's tube carries
       the pump, its liquid rises while it's bein' filled, its hum picks up, and it holds you at the edge if you're denied.   • THE PROGRAM'S SCREEN (Dec 9, batch 4: dronescene.js): your body in your kind's own scene over the room's half of your
     screen, sinkin' deeper as the shift goes on, STANDBY when somebody says your number, the other drones on shift either
     side of you (a click opens them, like anybody in the room). Settings › 🤖 Drone duty.
   • LINES THAT DON'T COME ROUND AGAIN TOO SOON (Dec 9): what your mouth's said lately is kept on this computer, across
     reloads and shifts, so a line waits till most of the others have had their turn (shared/drone.js freshPick).
   • EVERY DRONE'S ROUTINES (Dec 9, routines batch 2: droneroutine.js): orders out loud, REBOOTING on a slip, the OUT OF
     ORDER sign, its battery and the charger, SYNCED with another drone, the Unit of the shift's star. And what other drones
     may do with it on shift, its pairin' and its bond: the cards below send those to the farm.
*/
import { LS, onAccount } from "./acct.js";
import { BOT_MEMBER } from "./config.js";
import { makeMsg } from "../../shared/protocol.js";
import { DRONE_TYPES, DRONE_KINDS, droneOf, droneDepth, droneLine, unitName, uniformPieces, droneColour, maskRunning, isDroneMask, teleporterFirst,
  DRONE_EXTRAS, DRONE_STAMPS, normExtras, NUGGET_DISPLAYS, NUGGET_DISPLAY_KINDS, NUGGET_CASE_NAMES, displayOf, jarRec, jarKey, unitSpeech, maskText16, RECENT_MAX } from "../../shared/drone.js";
import { nuggetTell, nuggetPose } from "./nuggetcut.js";
import { RANKS as DRONE_RANKS, startDepth } from "../../shared/dronepath.js";   // its rank (step 5 batch 3)
import { commitLook } from "./look.js";
import { useTag, readUseTag, hasUseTag, stripUseTag } from "../../shared/usetag.js";
import { codeIn } from "../../shared/visor.js";
import { wearOutfit, changeBack, setNoRestore } from "./outfits.js";
import { visorTuning, setVisorHold, setVisorDrone, visorPetName, nameRule } from "./visor.js";
import { wEvery, wClear, pumpHidden } from "./wtimer.js";
import { leadStop } from "./cues.js";
import { h, card, title, muted, btn, toggle } from "./dom.js";
import { initScene, sceneSync, sceneOff, sceneStandby, calledFor } from "./dronescene.js";   // the program's own screen (batch 4)
import { initIdle, idleTick, idleReset, idleEnd, BEAT_MIN } from "./droneidle.js";   // between jobs: standby spots, poses, ambient heat (routines batch 1)
import { initRoutine, onRoutineMsg, routineTick, routineHolds, routineSpeech, routineStamp, routineScene, routineEnd } from "./droneroutine.js";   // orders, reboots, the sign, the charger, sync (routines batch 2)

const W = window;
const KEY = "fhc-drone", BACKUP = "fhc-drone-backup", PROPS_KEY = "fhc-drone-props", UNI_KEY = "fhc-drone-uniforms";
const PLACE_MS = 30000, IDLE_MIN = [4, 8], GAP_MS = 12000, RECAP_MAX = 150, HOURS = [1, 2, 4, 8, 24];
let ctx = null, D = null, last = null, placed = [], tickH = null, pumpH = null, idleAt = 0, lastLine = 0, queue = [], saidOff = "", savedAt = 0;
const recent = new Set();   // (what its mouth's said lately, kept across reloads and shifts: shared/drone.js freshPick, Dec 9)
const SAID_KEY = "fhc-drone-said";
function loadSaid() { recent.clear(); try { const a = JSON.parse(LS.getItem(SAID_KEY)); if (Array.isArray(a)) for (const id of a.slice(-RECENT_MAX)) recent.add(String(id)); } catch (e) { /* fresh */ } }
function keepSaid() { try { LS.setItem(SAID_KEY, JSON.stringify([...recent])); } catch (e) { /* fine */ } }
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
function save(force) { if (!force && Date.now() - savedAt < 20000) return; savedAt = Date.now(); try { if (D) LS.setItem(KEY, JSON.stringify(D)); else LS.removeItem(KEY); } catch (e) { /* fine */ } keepSaid(); }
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
  for (const X of [W.FarmhandDeed, W.FarmhandDispensary]) { try { if (X && typeof X.keyholders === "function") for (const k of X.keyholders()) out.add(Number(k)); } catch (e) { /* fine */ } }   // (the Deed's key ring, Dec 24)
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
  D = load(); loadSaid();
  onAccount(() => { hudOff(); sceneOff(); stopTicks(); D = load(); loadSaid(); last = null; placed = []; queue = []; sigs = null; if (D) startTicks(); });
  setNoRestore((b) => !D && isUniformPiece(b));   // (off shift, the uniform's never "your own clothes": Dec 26)
  setVisorHold(() => !!(D && D.hard));
  setVisorDrone(() => (D ? { kind: D.type, unit: unitName(D.unit), label: (DRONE_TYPES[D.type] || DRONE_TYPES.labour).label, rank: D.rank | 0 } : null));   // (the visor's drone subroutine, batch 4)
  initScene({ get: sceneState, s: () => (ctx && ctx.s ? ctx.s() : {}), send: (cmd) => { try { if (ctx && ctx.ask) ctx.ask(cmd); } catch (e) { /* fine */ } } });
  initIdle({ get: () => D, say, pose: poseTo, depth: () => depthNow(), prefs, lastLine: () => lastLine, bot: BOT_MEMBER, unitName });
  initRoutine({ get: () => D, say, pose: poseTo, prefs, tell, restamp: () => restamp(), lastLine: () => lastLine });
  const mod = ctx.mod;
  if (mod) {
    try { mod.hookFunction("ChatRoomSyncItem", 1, (args, next) => { sawSync(args[0]); return next(args); }); } catch (e) { /* an older game */ }
    // the game's own safeword always lets you go
    for (const f of ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"]) {
      try { mod.hookFunction(f, 21, (args, next) => { try { droneSafe(); } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* an older game */ }
    }
    // "Talks like a unit" (step 5): what they say out loud on shift, in protocol. Never a whisper, an emote, a command or
    // an out-of-character line
    try {
      mod.hookFunction("ServerSend", 11, (args, next) => {
        try {
          const d = args[1];
          // (routines batch 2) rebootin' or out of order: out loud, only the program's word for it
          if (D && args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && !/^\s*[(\[?!./\-*]/.test(d.Content)) {
            const rs = routineSpeech(d.Content);
            if (rs) return next([args[0], Object.assign({}, d, { Content: rs })]);
          }
          if (D && D.x && D.x.unit && !(D.ownUntil > Date.now()) && args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && !/^\s*[(\[?!./\-*]/.test(d.Content)) {
            const t = unitSpeech(d.Content);
            if (t !== d.Content) return next([args[0], Object.assign({}, d, { Content: t })]);
          }
        } catch (e) { /* say it plain, then */ }
        return next(args);
      });
    } catch (e) { /* fine */ }
  }
  if (typeof W.CommandCombine === "function") {
    try { W.CommandCombine([{ Tag: "drone", Description: "on [kind] [hard <hours>] · switch <kind> · off · release <name>: clock in as a drone, be another kind, clock out, or let one of yours go", Action: (a) => droneCommand(String(a || "")) }]); } catch (e) { /* fine */ }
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
    left: o.hard ? Math.max(15, Math.min(24 * 60, Number(o.mins) || 60)) * 60000 : 0, seen: !!o.w, mask: null, dressed: false, recap: [], busy: false,
    x: normExtras(prefs().droneX), display: displayOf(prefs().droneDisplay),   // (step 5: their extras and the nugget's display)
    screen: prefs().droneScreen !== false, task: null, log: [], done: 0, loads: 0 };   // (batch 4: the program's screen, and what goes on it)
  // a drone visor of their own that's a smooth latex mask: remember its glow and eyes, to put back after
  if (o.w && isDroneMask(o.w.it)) { const r = (o.w.it.Property && o.w.it.Property.TypeRecord) || {}; D.mask = { group: o.w.group, g: r.g | 0, e: r.e | 0 }; }
  last = keyOf(o.w);
  save(true);
  dress(o.w);
  glow();
  // a nugget: elbows folded away behind its back, and the room told, so every Companion draws it without limbs (nuggetcut.js)
  if (D.type === "nugget") setTimeout(() => { try { if (D && D.type === "nugget") { nuggetPose(true); nuggetTell(true); } } catch (e) { /* fine */ } }, 1500);
  idleAt = now + 90000; queue = []; lastLine = 0; idleReset(now);
  say("on");
  const nameWas = myName();
  if (D.x.number && nickOn()) say("name.off", { n: nameWas });
  if (D.x.kneel) setTimeout(() => kneelNow(), 2500);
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
  for (const p of uniformPieces(type, unit, has, D && D.x ? D.x.stamp : "")) {
    if (p.mask && keep) continue;
    if (p.Group === keep) continue;
    const A = typeof W.AssetGet === "function" ? W.AssetGet(fam, p.Group, p.Name) : null;
    if (!A) continue;
    items.push({ Group: p.Group, Name: p.Name, Color: droneColour(A, type, !!p.latex), Property: p.Property ? JSON.parse(JSON.stringify(p.Property)) : {}, locked: !!p.locked });
  }
  return W.LZString ? W.LZString.compressToBase64(JSON.stringify({ v: 1, items })) : "";
}
// ── the uniform by its look (Dec 26; a pig's report: "the drone gear not disappear when i clock out") ──
// every kind's uniform as this computer would dress it (the starter, or a proprietor's saved one): each piece and its
// colours. Pieces in the game's plain colours never count (a pair of boots they own could look the same), nor masks (a drone
// visor of their own may well be in the farm's colours). Off shift, a piece like that is never put back on as "their own".
// (Dec 28: a pig's uniform stuck again, and the button to take it off gone) colours compared loosely: one colour or a list of
// one, upper or lower case, and a list the game pads out with "Default" for a layer it added, all the same piece
const sameColour = (c) => {
  if (c == null || c === "Default") return ["Default"];
  const a = (Array.isArray(c) ? c : [c]).map((x) => (!x || x === "Default" ? "Default" : String(x).toLowerCase()));
  while (a.length > 1 && a[a.length - 1] === "Default") a.pop();
  return a;
};
const sigOf = (b) => b.Group + "|" + b.Name + "|" + JSON.stringify(sameColour(b.Color));
const plainColour = (c) => c == null || c === "Default" || (Array.isArray(c) && c.every((x) => !x || x === "Default"));
let sigs = null, sigsAt = 0;
// every uniform piece the program ever put on you on this computer, so one from an older uniform (the farm sends a new one
// at clock-in) or a kind you've not worn since still counts as the uniform
const WORN_KEY = "fhc-drone-worn";
function wornSigs() { try { const a = JSON.parse(LS.getItem(WORN_KEY)); return Array.isArray(a) ? a.filter((x) => typeof x === "string") : []; } catch (e) { return []; } }
function rememberWorn(items) {
  const have = new Set(wornSigs());
  for (const it of items || []) if (it && it.Group && it.Name && !/^Item(Head|Hood)$/.test(it.Group) && !plainColour(it.Color)) have.add(sigOf(it));
  try { LS.setItem(WORN_KEY, JSON.stringify([...have].slice(-300))); } catch (e) { /* no storage */ }
  sigs = null;
}
function uniformSigs() {
  const now = Date.now();
  if (sigs && now - sigsAt < 60000) return sigs;
  const out = new Set();
  for (const k of DRONE_KINDS) {
    try {
      const o = JSON.parse(W.LZString.decompressFromBase64(uniformData(k, "00", "")) || "null");
      for (const it of (o && o.items) || []) if (it && it.Group && it.Name && !/^Item(Head|Hood)$/.test(it.Group) && !plainColour(it.Color)) out.add(sigOf(it));
    } catch (e) { /* that kind's not known here */ }
  }
  for (const x of wornSigs()) out.add(x);
  sigs = out; sigsAt = now; return out;
}
export const isUniformPiece = (b) => !!(b && b.Group && b.Name && !plainColour(b.Color) && uniformSigs().has(sigOf(b)));
const ownLock = (p) => p.LockedBy === "HighSecurityPadlock" && p.LockMemberNumber === me() && String(p.MemberNumberListKeys || "").split(",").map(Number).includes(BOT_MEMBER);
// the uniform off, whatever happened to the change-back copy: every piece in a drone's colours, and the pieces this shift put
// on (o.wore; those only if they weren't theirs before, o.keep). Their own drone mask (o.mask) stays. Somebody else's lock:
// it stays. The program's own padlock: opened when o.locks says so (a shift that ended, or the farm lettin' them go).
function uniformOff(o) {
  const opt = o || {};
  if (!W.Player || typeof W.ServerAppearanceBundle !== "function") return { off: 0, locked: 0 };
  const wore = new Set((opt.wore || []).map(sigOf)), keepS = opt.keep || new Set(), cur = W.ServerAppearanceBundle(W.Player.Appearance);
  let off = 0, locked = 0;
  const next = cur.filter((b) => {
    if (opt.mask && b.Group === opt.mask) return true;
    if (!isUniformPiece(b) && !(wore.has(sigOf(b)) && !keepS.has(sigOf(b)))) return true;
    const p = b.Property || {};
    if (p.LockedBy && !(opt.locks && ownLock(p))) { locked++; return true; }
    off++; return false;
  });
  if (off) commitLook(next);
  return { off, locked };
}
// what of the uniform's still on them off shift (the Drone duty page offers to take it off)
export function uniformLeft() {
  if (D || !W.Player || typeof W.ServerAppearanceBundle !== "function") return 0;
  try { return W.ServerAppearanceBundle(W.Player.Appearance).filter(isUniformPiece).length; } catch (e) { return 0; }
}
// off shift with the uniform still on: their own clothes back from the change-back copy if this computer still has it, then
// whatever's left of the uniform off. locks: the farm's lettin' them go, so the program's own padlocks open too
function leftoversOff(locks) {
  let back = false;
  if (!D && uniformLeft()) { try { if (LS.getItem(BACKUP)) { const r = changeBack({ backupKey: BACKUP, farmLocks: !!locks }); back = !!(r && r.ok); } } catch (e) { back = false; } }
  const r = uniformOff({ locks: !!locks });
  return { off: r.off, locked: r.locked, back };
}
function dress(w, again) {
  const data = uniformData(D.type, D.unit, w ? w.group : "");
  if (!data) return;
  if (again) addedToo(data);
  let r; try { r = wearOutfit(data, D.hard ? droneKeys() : [], again ? { noBackup: true } : { backupKey: BACKUP }); } catch (e) { r = { ok: false, why: e.message }; }
  if (r && r.ok) {
    // (what this shift put on, so it comes off by name at the end too)
    try { const o = JSON.parse(W.LZString.decompressFromBase64(data) || "null"); const ws = (D.wore || []).concat(((o && o.items) || []).filter((it) => it && it.Group && it.Name).map((it) => ({ Group: it.Group, Name: it.Name, Color: it.Color == null ? "Default" : it.Color }))); D.wore = ws.slice(-40); rememberWorn((o && o.items) || []); } catch (e) { /* fine */ }
    D.dressed = true; save(true);
  } else if (!again) tell("🤖 The uniform wouldn't go on: " + ((r && r.why) || "the game said no") + ". The program runs all the same.");
  fixMask();
}
// ── the nugget's display case (Dec 8; Laynie: "if the teleporter goes on first, that would be good"): the farm says when
// it's at its post. The game's display case, closed over it (Echo's device is on already: the case blocks the device's spot
// but not the other way round, so the game keeps both). Locked like the uniform in hardcore. It comes off with the uniform:
// its spot goes on the change-back list, and whatever was there before comes back. ──
// (step 5: the glass jar, the small case or the tall one, as they picked; the jar first if they never did. A game that won't
// put the one they picked on them, the next)
const CASE_GROUP = "ItemDevices", JAR = NUGGET_DISPLAYS.jar.Name;
const caseWorn = () => (W.Player && W.Player.Appearance || []).find((it) => it.Asset && it.Asset.Group.Name === CASE_GROUP && NUGGET_CASE_NAMES.includes(it.Asset.Name)) || null;
function caseOn() {
  if (!D || D.type !== "nugget" || !W.Player || caseWorn()) return false;
  const there = W.Player.Appearance.find((it) => it.Asset && it.Asset.Group.Name === CASE_GROUP);
  if (there && there.Property && there.Property.LockedBy) return false;   // (somebody else's, locked on: it stays)
  const fam = W.Player.AssetFamily || "Female3DCG";
  const order = [displayOf(D.display)].concat(NUGGET_DISPLAY_KINDS.filter((k) => k !== displayOf(D.display)));
  try {
    const bk = JSON.parse(LS.getItem(BACKUP));
    if (bk && Array.isArray(bk.bundle)) { const gs = new Set(bk.added || []); gs.add(CASE_GROUP); bk.added = [...gs]; LS.setItem(BACKUP, JSON.stringify(bk)); }
  } catch (e) { /* no change-back copy: it still comes off at the end, below */ }
  const keys = D.hard ? droneKeys() : [];
  for (const k of order) {
    const name = NUGGET_DISPLAYS[k].Name;
    if (typeof W.AssetGet === "function" && !W.AssetGet(fam, CASE_GROUP, name)) continue;
    const prop = name === JAR ? { TypeRecord: jarRec({ buzz: 1, denied: !!D.x.denied }) } : {};
    if (keys.length) Object.assign(prop, { Effect: ["Lock"], LockedBy: "HighSecurityPadlock", LockMemberNumber: me(), MemberNumberListKeys: keys.join(",") });
    const next = W.ServerAppearanceBundle(W.Player.Appearance).filter((b) => b.Group !== CASE_GROUP);
    next.push({ Group: CASE_GROUP, Name: name, Color: "Default", Property: prop });
    try { commitLook(next); } catch (e) { console.warn("[Farmhand Companion] nugget display:", e); continue; }
    const it = caseWorn(); if (!it) continue;
    if (name === JAR) jarSet(it, prop.TypeRecord);
    D.cased = true; D.shown = name; D.casedAt = Date.now(); save(true);
    return true;
  }
  return false;
}
// quiet: a switch to another kind (its own line says enough)
function caseOff(quiet) {
  if (!W.Player) return false;
  const it = caseWorn(); if (!it) { if (D) D.cased = false; return false; }
  const pr = it.Property || {};
  if (pr.LockedBy && !(pr.LockedBy === "HighSecurityPadlock" && pr.LockMemberNumber === me())) return false;   // (locked by somebody else: theirs to open)
  const jar = it.Asset.Name === JAR;
  const next = W.ServerAppearanceBundle(W.Player.Appearance).filter((b) => b.Group !== CASE_GROUP);
  try { commitLook(next); } catch (e) { console.warn("[Farmhand Companion] nugget case off:", e); return false; }
  if (D) { D.cased = false; D.shown = ""; save(true); if (!quiet) say(jar ? "jar.out" : "case.out", {}, true); }   // (still on shift: taken off its post. Clockin' off says its own line)
  return true;
}
// the jar's settings through the game's own setter (so its straps pose them and its effects are right), then the room told
function jarSet(it, rec) {
  try {
    if (typeof W.ExtendedItemSetOptionByRecord === "function") W.ExtendedItemSetOptionByRecord(W.Player, it, rec, { push: false, refresh: true, C_Source: W.Player });
    else it.Property = Object.assign(it.Property || {}, { TypeRecord: rec });
    if (typeof W.CharacterRefresh === "function") W.CharacterRefresh(W.Player, false);
    if (typeof W.ChatRoomCharacterItemUpdate === "function") W.ChatRoomCharacterItemUpdate(W.Player, CASE_GROUP);
  } catch (e) { console.warn("[Farmhand Companion] nugget jar:", e); }
}
// the jar as it should be now: the liquid for ten minutes after a load, the hum up hard for three, then a low one; held at
// the edge while they're denied on shift
const JAR_FILL_MS = 10 * 60000, JAR_BUZZ_MS = 3 * 60000;
function jarTick(now) {
  const it = caseWorn(); if (!it || it.Asset.Name !== JAR || now - (D.jarAt || 0) < 4000) return;
  const want = jarRec({ fill: now < (D.fillUntil || 0), buzz: now < (D.buzzUntil || 0) ? 4 : now < (D.fillUntil || 0) ? 2 : 1, denied: !!D.x.denied });
  const r = (it.Property && it.Property.TypeRecord) || {};
  if (Object.keys(want).every((k) => (r[k] | 0) === want[k])) return;
  D.jarAt = now; jarSet(it, want);
}
// a proprietor's saved uniform for a kind, from the farm (kept here for next time)
export function droneUniform(type, data) {
  if (!DRONE_TYPES[type]) return;
  let all = {}; try { all = JSON.parse(LS.getItem(UNI_KEY)) || {}; } catch (e) { all = {}; }
  if (data) all[type] = String(data); else delete all[type];
  try { LS.setItem(UNI_KEY, JSON.stringify(all)); } catch (e) { /* fine */ }
  // on shift in the starter: the saved one goes on now (over a drone visor that's theirs, never)
  sigs = null;   // (the look to know it by changed)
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
// how deep it is: twice as fast with "Sinks faster" (step 5), and never shallower than its rank starts it (batch 3: a Senior
// unit starts a shift one step down, a Perfect unit two, an Empty unit all the way)
const depthNow = () => Math.max(droneDepth((Date.now() - D.since) * (D.x && D.x.deep ? 2 : 1)), startDepth(D.rank | 0));
function say(key, vars, now) {
  if (!D) return;
  taskNote(key, vars);
  const cw = D.type === "nugget" ? caseWorn() : null;
  if (cw && cw.Asset.Name === JAR) key = jarKey(key);   // (in the glass jar: the jar's own lines, step 5)
  const text = droneLine(D.type, key, depthNow(), Object.assign({ n: myName(), u: unitName(D.unit) }, vars || {}), recent);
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
// ── what goes on its own screen (dronescene.js, batch 4) ──
// what it's doin' now, read off the line the farm asked for; a job's done line ticks it off
const TASK_OF = [
  [/^trough\.(go|fill)$/, () => "fill the troughs"], [/^escort\.(go|take)$/, (v) => "bring " + (v.t || "stock")], [/^patrol\.go$/, (v) => "patrol " + (v.z || "the farm")],
  [/^train\.(go|take|start|cue)$/, (v) => "lesson: " + (v.t || "a pupil")], [/^(set|corr)\./, (v) => "correct " + (v.t || "a pupil")],
  [/^milk\.(go|start|beat)$/, (v) => "milk " + (v.t || "the herd")], [/^self\.(go|start|beat)$/, () => "milk this unit"], [/^seed\.(go|start|beat)$/, (v) => "collect " + (v.t || "a stud")],
  [/^use\.(go|start|mouth|pussy|ass|lick)$/, (v) => "service " + (v.t || "a user")], [/^case\.use\.(start|beat)$/, (v) => "be used: " + (v.t || "a visitor")],
  [/^breed\.(go|mount|beat)$/, (v) => "breed " + (v.t || "stock")], [/^insp\.start$/, (v) => "inspection: " + (v.t || "the farm")], [/^cor\.present$/, (v) => "correction: " + (v.t || "the farm")],
  // (routines batch 3: the chore drone's and the trainers')
  [/^muck\.(go|after|start|scrub)$/, (v) => "muck out " + (v.z || "the farm")], [/^clothes\.(go|fold|give)$/, (v) => "clothes back: " + (v.t || "stock")],
  [/^restock\.(go|jar\.go)$/, (v) => "jars to " + (v.t || "a unit")], [/^polish\.(go|start|beat)$/, (v) => "polish " + (v.t || "the glass")],
  [/^furn\.(go|down)$/, (v) => "footrest: " + (v.t || "a keyholder")], [/^table\.(go|down)$/, (v) => "table: " + (v.t || "a keyholder")],
  [/^tack\.(bit|bridle|harness|none)$/, (v) => "tack up " + (v.t || "a pony")], [/^laps\.(go|start|mark|slow)$/, (v) => "laps: " + (v.t || "a pony")],
  [/^turnout\.go$/, (v) => "turnout: " + (v.t || "the ponies")], [/^walk\.(go|clip|lead|at|pasture|pond|barn|track)$/, (v) => "walkies: " + (v.t || "a pet")],
  [/^supper\.call$/, () => "supper at the bowls"], [/^lockup\.go$/, (v) => "lock-up: " + (v.t || "the pets")],
  // (routines batch 4)
  [/^bench\.on$/, () => "the use bench"], [/^stall\.(go|in)$/, () => "a glory stall shift"], [/^handle\.(go|lead|mount)$/, (v) => "stud: " + (v.t || "a stud") + " to " + (v.c || "stock")],
  [/^pump\.(go|on|beat)$/, () => "the pump, at the stanchion"], [/^milked\.(start|seed)$/, (v) => "milked by " + (v.t || "a milkin' drone")], [/^bottles\.(go|pick)$/, () => "milk bottles to the shelf"],
  // (daisy chains, Dec 10)
  [/^chain\.(head|join)$/, (v) => "daisy chain" + (v.k ? " of " + v.k : "")], [/^chain\.(breed|mouth|ride|milk)\.on$|^chain\.ring$/, (v) => "daisy chain: " + (v.t || "the one in front")],
];
const TASK_DONE = /^(chain\.after|chain\.lost|chain\.fizzle|trough\.done|escort\.drop|patrol\.report|train\.done|set\.done|milk\.done|self\.done|seed\.done|seed\.spill|use\.done|breed\.done|case\.use\.done|insp\.clean|insp\.faults|cor\.done|muck\.done|clothes\.done|restock\.empties|restock\.jar|polish\.done|furn\.up|furn\.done|table\.up|laps\.time|laps\.led|turnout\.done|walk\.done|supper\.done|lockup\.done|bench\.off|stall\.out|handle\.done|handle\.refused|handle\.lost|pump\.done|pump\.dry|pump\.lost|milked\.done|bottles\.shelve)$/;
function taskNote(key, vars) {
  if (!D) return;
  const k = String(key || ""), v = vars || {};
  if (TASK_DONE.test(k)) { if (D.task) D.log = (D.log || []).concat(D.task.s).slice(-6); D.done = (D.done | 0) + 1; D.task = null; return; }
  if (k === "post" || /\.(lost|refused|lapse)$/.test(k)) { D.task = null; return; }
  for (const [re, f] of TASK_OF) if (re.test(k)) { D.task = { s: String(f(v)).slice(0, 40), at: Date.now() }; return; }
}
function sceneState() {
  if (!D) return null;
  return { type: D.type, unit: D.unit, since: D.since, depth: depthNow(), rank: D.rank | 0, rankName: D.rankName || "", deep: !!(D.x && D.x.deep), hard: !!D.hard,
    screen: D.screen !== false, task: D.task ? D.task.s : "", log: (D.log || []).slice(), done: D.done | 0, loads: D.loads | 0, casedAt: D.casedAt || 0, display: D.display || "jar",
    mates: (D.mates || []).slice(), rt: routineScene() };
}
// its number said in the room, on shift: its screen goes to STANDBY (anybody's sayin' it; a few seconds, not more than
// every 12). Its own keyholders and the farm's proprietors get a "Standby" out of its mouth too, once a minute at most.
function standbyHeard(mn) {
  const now = Date.now();
  if (!D || now - (D.sbyAt || 0) < 12000) return;
  D.sbyAt = now;
  sceneStandby(nameOf(mn));
  if (!D.busy && droneKeys().includes(mn) && now - (D.sbySaidAt || 0) > 60000) { D.sbySaidAt = now; say("standby", { t: nameOf(mn) }, true); }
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
    if (data.Type === "Chat" && data.Sender && data.Sender !== me() && !hasUseTag(c) && calledFor(c, D.unit, D.type)) standbyHeard(data.Sender);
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
    else if (now - (D.switching || 0) < 15000) { /* (bein' reassigned: the uniform's mask is bein' swapped) */ }
    else if (D.seen || now - D.since > 20000) { end(D.seen ? "visor" : "nomask"); return; }
    try { routineTick(now); } catch (e) { console.warn("[Farmhand Companion] drone routines:", e); }   // (routines batch 2)
    const held = routineHolds();
    if (queue.length && now - lastLine >= GAP_MS) post(queue.shift());
    else if (!D.busy && !held && inRoom()) {   // between jobs (droneidle.js): its talk, its heat, its poses, its hands, its place, folk walkin' up
      const r = idleTick(now, now >= idleAt);
      if (r === "beat") idleAt = now + rand(BEAT_MIN); else if (r === "event") idleAt = Math.max(idleAt, now + 60000);
    }
    if (D.type === "nugget" && now - (D.posedAt || 0) > 20000) { D.posedAt = now; try { nuggetPose(true); } catch (e) { /* fine */ } }   // (no arms to put anywhere else)
    // step 5: the jar, the name, the knees
    if (D.type === "nugget") jarTick(now);
    if (D.x.number && now - (D.nickAt || 0) > 15000) { D.nickAt = now; nickHold(); }
    if (D.x.kneel && D.type !== "nugget" && !held && now - (D.kneelAt || 0) > 20000) { D.kneelAt = now; kneelNow(); }
    // the program's screen: their switch (in hardcore it goes on, never off, till the shift's over)
    const scr = prefs().droneScreen !== false;
    if (scr !== (D.screen !== false) && (scr || !D.hard)) D.screen = scr;
    save();
    hud();
    sceneSync();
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
  routineEnd(was);
  D = null; queue = []; placed = [];
  stopTicks(); hudOff(); sceneOff(); save(true);
  try { leadStop(); } catch (e) { /* fine */ }   // (off shift: no more walkin' to a post or a job)
  try { idleEnd(); } catch (e) { /* fine */ }   // (standin' plain again, if its idle posin' moved it)
  // their own mask's glow and eyes as they were; the uniform off (the program opens its own padlocks); their clothes back
  try {
    const it = maskOn();
    if (was.mask && it && it.Asset.Group.Name === was.mask.group) { const r = (it.Property && it.Property.TypeRecord) || {}; setRec(it, Object.assign({}, r, { g: was.mask.g, e: was.mask.e }), it.Property && typeof it.Property.Text === "string" ? it.Property.Text : undefined); }
  } catch (e) { /* fine */ }
  try { nickOff(was); } catch (e) { /* fine */ }   // their own name back (step 5)
  if (was.x && was.x.kneel && was.type !== "nugget") try { poseTo("BaseLower", "BodyLower"); } catch (e) { /* fine */ }
  if (was.type === "nugget") {   // out of the case, arms back at their sides, and the room told it's whole again
    try { caseOff(); } catch (e) { console.warn("[Farmhand Companion] nugget case off:", e); }
    try { nuggetTell(false); nuggetPose(false); } catch (e) { /* fine */ }
  }
  let before = []; try { const bk = JSON.parse(LS.getItem(BACKUP)); if (bk && Array.isArray(bk.bundle)) before = bk.bundle; } catch (e) { /* none */ }
  let back = null, swept = { off: 0, locked: 0 };
  if (was.dressed) { try { back = changeBack({ backupKey: BACKUP, farmLocks: true }); } catch (e) { console.warn("[Farmhand Companion] drone uniform off:", e); } }
  // (and whatever of the uniform's still on them after, by its look: Dec 26)
  try { swept = uniformOff({ locks: true, wore: was.wore, keep: new Set(before.map(sigOf)), mask: was.mask ? was.mask.group : "" }); } catch (e) { console.warn("[Farmhand Companion] drone uniform off:", e); }
  last = keyOf(droneWorn());   // (a visor still on them, locked by somebody else, doesn't start it again till it's put on fresh)
  const mins = Math.max(1, Math.round((Date.now() - was.since) / 60000));
  tell("🤖 " + (WHY[why] || "The program lets you go.") + (by ? " (" + by + ")" : "") + " " + unitName(was.unit) + " is offline, and you're you again, after " + mins + " minute" + (mins === 1 ? "" : "s") + " under." +
    (was.dressed && back && back.ok ? " Your own clothes are back on." : was.dressed || swept.off ? " The uniform's off" + (was.dressed ? " (your own clothes weren't saved on this computer, so put them back on from your wardrobe)" : "") + "." : "") +
    (swept.locked ? " " + swept.locked + " piece" + (swept.locked === 1 ? " of it is" : "s of it are") + " locked on by somebody else: theirs to open." : ""));
  if (was.recap && was.recap.length) note("🤖 While you were " + unitName(was.unit) + " (" + mins + " min):\n" + was.recap.slice(-60).map((r) => "• " + r.s).join("\n") + (was.recap.length > 60 ? "\n…and " + (was.recap.length - 60) + " more before that." : ""));
  try { if (ctx.botHere()) ctx.toBot("drone", { on: false, why: String(why), mins }); } catch (e) { /* fine */ }
}
export function droneOff() {
  if (!D) {
    // (not on shift here, but the uniform's still on: a shift lost on another computer, or one that never let go. Its own
    // padlocks stay shut: that's a hardcore shift's, for a keyholder to open)
    const r = leftoversOff(false);
    if (r.off || r.back) { tell("🤖 You weren't on shift here, but you still had " + (r.off ? r.off + " piece" + (r.off === 1 ? "" : "s") + " of " : "") + "the drone uniform on. " + (r.off > 1 ? "They're" : "It's") + " off now" + (r.back ? ", and your own clothes are back on." : ".") + (r.locked ? " " + r.locked + " more " + (r.locked === 1 ? "is" : "are") + " locked on: a keyholder can open " + (r.locked === 1 ? "it" : "them") + "." : "")); return { ok: true }; }
    return { ok: false, why: r.locked ? "you're not on shift, and the drone uniform left on you is locked: a keyholder can open it" : "you're not on shift" };
  }
  if (D.hard) return { ok: false, why: "hardcore: " + Math.ceil(D.left / 60000) + " minutes online to go, or a keyholder lets you go. Your safeword always does" };
  end("exit"); return { ok: true };
}
export function droneSafe() { if (D) end("safeword"); }
// (Dec 28) off shift with the uniform still on: always a way out of it on the Drone duty page, drone duty switched on or not
function takeOffBtn(pc, set) {
  return uniformLeft() ? h("div", { style: { marginTop: "6px" } }, btn("Take the drone uniform off", () => { const r = droneOff(); if (!r.ok && pc.hint) pc.hint(r.why); set({}); }),
    muted("Some of the drone uniform's still on you from a shift that's over. This takes it off, and puts your own clothes back if this computer kept them.")) : null;
}
// the unit number this shift has put on you as your name ("Number, not name"), for The Farmhand's Deed: a name the farm holds
// steps aside for it while the shift runs
export const droneNick = () => (D && D.nick && D.nick.want ? String(D.nick.want) : "");
export const droneNow = () => (D ? { type: D.type, unit: D.unit, since: D.since, hard: D.hard, left: D.left, how: D.how, recap: D.recap.length, x: Object.assign({}, D.x), display: D.display } : null);

// ── your shift, your way (step 5) ──
// a kind by its key, its mask word or the start of its name ("pony", "DAIRY", "nug")
const findKind = (w) => { const s = String(w || "").toLowerCase(); return s ? DRONE_KINDS.find((k) => k === s || DRONE_TYPES[k].word.toLowerCase() === s || DRONE_TYPES[k].label.toLowerCase().startsWith(s)) || "" : ""; };
// switch kind on shift. opts.by: a keyholder's name, when they reassign you through the farm (the only way in hardcore)
export function droneSwitch(type, opts) {
  const o = opts || {};
  if (!D) return { ok: false, why: "you're not on shift" };
  const t = DRONE_TYPES[type] ? type : findKind(type);
  if (!t) return { ok: false, why: "there's no kind called that (" + DRONE_KINDS.join(", ") + ")" };
  if (t === D.type) return { ok: false, why: "you're a " + DRONE_TYPES[t].label.toLowerCase() + " already" };
  if (D.hard && !o.by) return { ok: false, why: "hardcore: only a keyholder can reassign you" };
  const was = D.type, w = droneWorn(), keep = w && (w.visor || D.mask) ? w : null;
  D.switching = Date.now();
  if (was === "nugget") { try { caseOff(true); } catch (e) { /* fine */ } }
  const old = uniformGroups(was, keep);
  D.type = t; D.cased = false; D.stats = {}; save(true);   // (its screen's numbers were the old kind's)
  if (was === "nugget") { try { nuggetTell(false); nuggetPose(false); } catch (e) { /* fine */ } }
  if (D.dressed) { try { restrip(old); } catch (e) { console.warn("[Farmhand Companion] drone switch:", e); } dress(keep, true); }
  if (t === "nugget") setTimeout(() => { try { if (D && D.type === "nugget") { nuggetPose(true); nuggetTell(true); } } catch (e) { /* fine */ } }, 1500);
  else if (D.x.kneel) setTimeout(() => kneelNow(), 2500);
  idleAt = Date.now() + 60000;
  const k = DRONE_TYPES[t].label.toLowerCase();
  say(o.by ? "kind.assign" : "kind.switch", { k, t: o.by || "" }, true);
  toBotState(); hud();
  tell("🤖 " + (o.by ? o.by + " has made you" : "You're") + " a " + k + " now. The farm gives you its work.");
  return { ok: true };
}
// the spots a kind's uniform takes (as this computer would dress them: a proprietor's saved one, or the starter)
function uniformGroups(type, keep) {
  const out = new Set();
  try { const o = JSON.parse(W.LZString.decompressFromBase64(uniformData(type, D.unit, keep ? keep.group : "")) || "null"); for (const it of (o && o.items) || []) if (it && it.Group) out.add(it.Group); } catch (e) { /* none */ }
  return out;
}
// the old kind's pieces off (the program opens its own padlocks; anybody else's lock stays), so the new kind's go on
function restrip(groups) {
  const cur = W.ServerAppearanceBundle(W.Player.Appearance);
  const ours = (b) => { const p = b.Property || {}; return !p.LockedBy || (p.LockedBy === "HighSecurityPadlock" && p.LockMemberNumber === me()); };
  const next = cur.filter((b) => !(groups.has(b.Group) && ours(b)));
  if (next.length !== cur.length) commitLook(next);
}
// their extras, on shift or off. Hardcore: more, never less
export function droneSetExtras(next) {
  const x = normExtras(next);
  if (!D) return { ok: true, x };
  const was = D.x || {};
  if (D.hard && (Object.keys(was).some((k) => k !== "stamp" && was[k] && !x[k]) || (was.stamp && !x.stamp))) return { ok: false, why: "hardcore: you can add to it, but nothin' comes off till you're let go" };
  D.x = x;
  if (x.number && !was.number) { const n = myName(); if (nickOn()) say("name.off", { n }); }
  if (!x.number && was.number) nickOff();
  if (x.kneel && !was.kneel) kneelNow();
  if (!x.kneel && was.kneel && D.type !== "nugget") poseTo("BaseLower", "BodyLower");
  if ((x.stamp || "") !== (was.stamp || "")) restamp();
  save(true); toBotState(); hud();
  return { ok: true, x };
}
// the nugget's display, on shift or off (on display now: swapped where it stands)
export function droneSetDisplay(k) {
  const d = displayOf(k);
  if (!D) return { ok: true };
  D.display = d; save(true); toBotState();
  if (D.type === "nugget" && caseWorn() && caseWorn().Asset.Name !== NUGGET_DISPLAYS[d].Name) { caseOff(true); caseOn(); }
  return { ok: true };
}
// "Number, not name": their name in the room is their unit (the game's own nickname, put back after). Never over a
// visor's pet name or another add-on's name rule.
function nickOn() {
  const P = W.Player; if (!D || !P || typeof W.CharacterSetNickname !== "function") return false;
  const want = unitName(D.unit), pet = visorPetName(), rule = nameRule(true);
  if (pet && String(P.Nickname || "") === pet) { tell("🤖 Your visor's name holds, so your name in the room stays " + pet + ". The farm calls you " + want + " all the same."); nameHeld("their visor's pet name holds"); return false; }
  if (rule) { tell("🤖 Your name in the room can't change: " + rule + ". The farm calls you " + want + " all the same."); nameHeld(theirs(rule)); return false; }
  const was = String(P.Nickname || "");
  if (was === want) { if (!D.nick) D.nick = { was: "", want }; return true; }
  let r = null; try { r = W.CharacterSetNickname(P, want); } catch (e) { r = "error"; }
  if (r) { tell("🤖 Your name in the room can't change: " + (r === "NicknameLocked" ? "your owner keeps it" : "the game won't take it") + ". The farm calls you " + want + " all the same."); nameHeld(r === "NicknameLocked" ? "their owner keeps it" : "the game won't take it"); return false; }
  D.nick = { was, want }; save(true); nameHeld("");
  return true;
}
// (Dec 29, Laynie OK'd: staff told about drone name conflicts) why their name in the room isn't their unit number, for the
// farm: staff on duty hear it once a shift, so nobody's left wonderin' who Unit 97 is
const theirs = (t) => String(t).replace(/\byour\b/g, "their").replace(/\byou\b/g, "them");
function nameHeld(why) { if (!D || (D.nameHeld || "") === why) return; D.nameHeld = why; save(true); toBotState(); }
function nickOff(d) {
  const x = d || D, P = W.Player; if (!x || !x.nick || !P) return;
  if (String(P.Nickname || "") === x.nick.want && typeof W.CharacterSetNickname === "function") { try { W.CharacterSetNickname(P, x.nick.was || ""); } catch (e) { /* fine */ } }
  x.nick = null;
}
// every 15 s: their own name put back? Hardcore puts the unit back; otherwise the name's theirs again
// (Dec 28, seen live: "is now known as Unit 65" and "Name rejected" in the room every 15 s) somethin' else keeps puttin'
// their name back (another add-on's rule, an older Deed): after 3 put-backs in 3 minutes, or a name rule turnin' up, the
// program stops fightin' it, and says so once
let nickFights = [];
function nickHold() {
  const P = W.Player; if (!D || !D.nick || !P || String(P.Nickname || "") === D.nick.want) return;
  if (D.hard) {
    const rule = nameRule(true); nickFights = nickFights.filter((t) => Date.now() - t < 180000);
    if (rule || nickFights.length >= 3) {
      nickFights = []; D.nick = null; save(true);
      tell("🤖 " + (rule ? "Your name's held: " + rule : "Somethin' else keeps puttin' your name back") + ", so the program stops fightin' it. The farm calls you " + unitName(D.unit) + " all the same.");
      nameHeld(rule ? theirs(rule) : "somethin' keeps puttin' their name back");
      return;
    }
    nickFights.push(Date.now());
  }
  if (D.hard) { let r = null; try { r = W.CharacterSetNickname(P, D.nick.want); } catch (e) { r = "error"; } if (!r) say("name.back", {}, true); else D.nick = null; return; }
  D.nick = null; D.x.number = false; save(true); toBotState();
  tell("🤖 You took your own name back, so the program lets go of it. Settings › 🤖 Drone duty puts the number back on you.");
}
// a pose of their own, if their bonds let it (the room shown it)
function poseTo(pose, cat) {
  const P = W.Player; if (!P || typeof W.PoseSetActive !== "function") return false;
  if ((Array.isArray(P.ActivePose) ? P.ActivePose : []).includes(pose)) return false;
  try { if (typeof W.PoseCategoryAvailable === "function" && !W.PoseCategoryAvailable(P, cat)) return false; } catch (e) { /* fine */ }
  try { W.PoseSetActive(P, pose); W.ServerSend("ChatRoomCharacterPoseUpdate", { Pose: P.ActivePose }); if (typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(P); return true; } catch (e) { return false; }
}
// "Kept on its knees": kneelin' between jobs, stood up for the work
function kneelNow() {
  if (!D || !D.x.kneel || D.type === "nugget") return;
  if (!D.busy && W.Player && (W.Player.ActivePose || []).includes("KneelingSpread")) return;   // (spread on its knees is still on its knees: its idle posin', droneidle.js)
  poseTo(D.busy ? "BaseLower" : "Kneel", "BodyLower");
}
// the stamp, on what they're wearin' now: the catsuit's word, and the uniform's own mask (never a visor of theirs)
function restamp() {
  const P = W.Player; if (!D || !P) return;
  const stamp = routineStamp() || D.x.stamp || "", w = droneWorn(), own = !!(w && (w.visor || D.mask));   // (REBOOTING, OUT OF ORDER: routines batch 2)
  const upd = (it, text) => { it.Property = Object.assign({}, it.Property || {}, { Text: text }); try { if (typeof W.ChatRoomCharacterItemUpdate === "function") W.ChatRoomCharacterItemUpdate(P, it.Asset.Group.Name); } catch (e) { /* fine */ } };
  const suit = P.Appearance.find((it) => it.Asset && it.Asset.Group.Name === "Suit" && it.Asset.Name === "LatexCatsuit");
  if (suit) upd(suit, (stamp || DRONE_TYPES[D.type].word).slice(0, 16));
  const m = maskOn();
  if (m && !own) upd(m, maskText16(D.type, D.unit, stamp));
  try { if (typeof W.CharacterRefresh === "function") W.CharacterRefresh(P, false); } catch (e) { /* fine */ }
}

// ── the farm, and other Companions ──
// (the kind goes as "kind": a field called "type" would overwrite the message's own type, Dec 8)
function toBotState() {
  try { if (D && ctx.botHere()) ctx.toBot("drone", { on: true, kind: D.type, unit: D.unit, hard: D.hard, left: D.left, how: D.how, by: D.by, since: D.since, x: D.x || {}, display: D.display || "jar", held: D.nameHeld || "" }); } catch (e) { /* fine */ }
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
  if (D && onRoutineMsg(m)) { hud(); return; }   // an order, a reboot, the sign, the charger, a sync, the star (droneroutine.js)
  if (m.do === "say" && D) { say(String(m.key || ""), m.vars && typeof m.vars === "object" ? m.vars : {}, m.now === true); return; }
  // (batch 4) the other drones on shift here: on its own screen, and a click opens them like anybody in the room
  if (m.do === "mates" && D) {
    D.mates = (Array.isArray(m.list) ? m.list : []).map((x) => ({ mn: Number(x && x.mn) || 0, unit: String((x && x.unit) || "").replace(/[^0-9]/g, "").slice(0, 4) || "00", kind: kindOf(x && x.kind), bond: !!(x && x.bond) }))
      .filter((x) => Number.isInteger(x.mn) && x.mn > 0 && x.mn !== me()).slice(0, 8);
    return;
  }
  // (routines batch 1) where the farm's sent it to stand by between jobs, so folk can see it (bot 11i-drone-standby.js)
  if (m.do === "stand" && D) {
    const X = Number(m.X), Y = Number(m.Y), place = /^[a-z]{2,12}$/.test(String(m.place || "")) ? String(m.place) : "yard", word = String(m.word || "").slice(0, 40);
    if (Number.isInteger(X) && Number.isInteger(Y)) D.stand = { X, Y, place, word, pin: !!m.pin, key: X + "," + Y + ":" + Date.now() };
    if (!D.busy) D.task = { s: (m.pin ? "parked: " : "standby: ") + (word || place) };
    return;
  }
  if (m.do === "busy" && D) {
    D.busy = !!m.on; if (!m.on) idleAt = Date.now() + rand(IDLE_MIN); if (D.x && D.x.kneel) kneelNow();
    // (batch 4) the farm's runnin' the program on it, a quiet stretch at its post: its screen says so
    if (m.why === "program") { if (m.on) D.task = { s: "program loading", at: Date.now() }; else { if (D.task && D.task.s === "program loading") D.log = (D.log || []).concat("program loaded").slice(-6); D.task = null; } }
    return;
  }
  // a keyholder reassigned them on the farm (?drone assign: the farm girl checked they hold a key), even in hardcore
  if (m.do === "kind" && D) { droneSwitch(String(m.kind || ""), { by: String(m.by || "the farm").slice(0, 40) }); return; }
  // a load just went into the nugget: the jar's liquid rises and its hum picks up (step 5)
  // (routines batch 4) a number for its screen: QUOTA 2/5, BELLY, SHELF, the week's yield, the taps, the case open or glass only
  if (m.do === "stat" && D) { const k = String(m.k || ""); if (STAT_KEYS.includes(k)) { D.stats = Object.assign({}, D.stats || {}, { [k]: String(m.s || "").slice(0, 30) }); hud(); } return; }
  if (m.do === "fill" && D) { const now = Date.now(); D.fillUntil = now + JAR_FILL_MS; D.buzzUntil = now + JAR_BUZZ_MS; D.jarAt = 0; D.loads = (D.loads | 0) + 1; return; }
  if (m.do === "end") {
    if (D) end("released", String(m.by || "the farm").slice(0, 40));
    else { const r = leftoversOff(true); if (r.off || r.back) tell("🤖 " + String(m.by || "The farm").slice(0, 40) + " clocked you out. The drone uniform you still had on is off now" + (r.back ? ", and your own clothes are back on." : ".")); }
    return;
  }
  if (m.do === "uniform") { droneUniform(String(m.kind || ""), m.data ? String(m.data) : ""); return; }
  if (m.do === "case" && D) { if (m.on) caseOn(); else caseOff(); return; }   // the nugget at its post, or off it (step 4)
  if (m.do === "ask") { toBotState(); return; }
  // its rank as this kind (the farm says, at clock-in and when it climbs): how deep a shift starts, and the bar up top
  if (m.do === "rank" && D) { D.rank = Math.max(0, Math.min(5, Number(m.rank) | 0)); D.rankName = DRONE_RANKS[D.rank]; save(true); hud(); return; }
  // bein' inspected or corrected: the program stops fixin' its words, so what comes out is its own (15 minutes at most)
  if (m.do === "own" && D) { D.ownUntil = m.on ? Date.now() + 15 * 60000 : 0; return; }
  // stand to attention, present: the game's own pose, if its bonds let it (an inspection, a correction)
  if (m.do === "pose" && D && m.pose && typeof m.pose === "object") {
    if (D.type === "nugget") return;
    if (m.pose.full) { poseTo(String(m.pose.full).slice(0, 30), "BodyFull"); return; }   // (furniture: on all fours, routines batch 3)
    if (m.pose.upper) poseTo(String(m.pose.upper).slice(0, 30), "BodyUpper");
    if (m.pose.lower) setTimeout(() => poseTo(String(m.pose.lower).slice(0, 30), "BodyLower"), 300);
    return;
  }
  // a trainer's correction (step 5 batch 2): its line, then the game's own touch on the pupil, from these hands
  if (m.do === "swat" && D) {
    say(String(m.key || ""), m.vars && typeof m.vars === "object" ? m.vars : {}, true);
    const n = Math.max(1, Math.min(3, Number(m.n) || 1));
    for (let i = 0; i < n; i++) setTimeout(() => swatOn(Number(m.t) || 0, m.act, 3), 900 + i * 1200);
    return;
  }
}
// THE GAME'S OWN TOUCH, run by the drone on its pupil (the pupil's game feels it, and their permissions decide what lands).
// Only the rear, the thighs and the chest: never anything else, whatever the farm asks. On the map the game only lets you
// touch somebody within reach, so it tries again for a few seconds while the drone steps up beside them.
const SWAT_GROUPS = ["ItemButt", "ItemLegs", "ItemBreast", "ItemNipples"], SWAT_ACTS = ["Spank", "SpankItem", "Slap", "Pinch"];
export function swatOn(mn, act, tries) {
  const P = W.Player, C = charOf(mn);
  if (!P || !C || !act || !SWAT_GROUPS.includes(act.group) || !SWAT_ACTS.includes(act.name)) return false;
  if (typeof W.ActivityAllowedForGroup !== "function" || typeof W.ActivityRun !== "function") return false;
  try {
    if (typeof W.ServerChatRoomGetAllowItem === "function" && !W.ServerChatRoomGetAllowItem(P, C)) return false;
    const group = typeof W.AssetGroupGet === "function" ? W.AssetGroupGet(P.AssetFamily, act.group) : (W.AssetGroup || []).find((g) => g && g.Name === act.group);
    if (!group) return false;
    const list = W.ActivityAllowedForGroup(C, act.group) || [];
    if (!list.length && tries > 1 && typeof W.InventoryIsBlockedByDistance === "function" && W.InventoryIsBlockedByDistance(C)) { setTimeout(() => swatOn(mn, act, tries - 1), 1500); return false; }
    // the crop if it's holdin' one, else the hand (and a slap's a slap, a pinch a pinch)
    const want = act.name === "SpankItem" ? ["SpankItem", act.group === "ItemNipples" ? "Pinch" : "Spank"] : [act.name];
    const it = want.map((n) => list.find((x) => x && !x.Blocked && x.Activity && x.Activity.Name === n)).find(Boolean);
    if (!it) return false;
    W.ActivityRun(P, C, group, { Activity: it.Activity, Group: act.group, Item: it.Item }, true);
    return true;
  } catch (e) { return false; }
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
    const kind = findKind(on[1]) || "labour";
    const r = droneOn(kind, !!on[2], Number(on[2]) || 1);
    if (!r.ok) tell("🤖 Can't clock in: " + r.why + ".");
    return;
  }
  const sw = /^(switch|kind|be|become)\s+([a-z]+)/.exec(lo);
  if (sw) { const r = droneSwitch(sw[2]); if (!r.ok) tell("🤖 Can't switch: " + r.why + "."); return; }
  tell("🤖 /drone on [kind] [hard <hours>]: clock in (kinds: " + DRONE_KINDS.join(", ") + "; a drone visor you're wearin' picks for you). /drone switch <kind>: be another kind, on shift. /drone off: clock out. /drone release <name>: let one of yours go, if you hold their key. Your safeword always lets you go.");
}

// ── the bar at the top ──
const clock = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m" : m + "m"; };
const STAT_KEYS = ["chain", "quota", "belly", "shelf", "yield", "taps", "visit"];
const STAT_WORD = { chain: "CHAIN ", quota: "QUOTA ", belly: "BELLY ", shelf: "SHELF ", yield: "YIELD ", taps: "TAPS ", visit: "" };
const statLine = () => { const st = (D && D.stats) || {}; return STAT_KEYS.filter((k) => st[k]).map((k) => " · " + STAT_WORD[k] + String(st[k]).toUpperCase()).join(""); };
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
  const rt = routineScene() || {}, rtw = rt.mode === "reboot" ? " · REBOOTING" : rt.mode === "ooo" ? " · OUT OF ORDER" : rt.sync ? " · SYNCED " + rt.sync.unit : "";
  el.querySelector(".t").textContent = "🤖 " + unitName(D.unit).toUpperCase() + " · " + T.label.toUpperCase() + (D.rankName ? " · " + D.rankName.toUpperCase() : "") + (D.x && D.x.stamp ? " · " + D.x.stamp : "") + rtw + " · 🔋" + Math.round(rt.charge == null ? 100 : rt.charge) + "%" + (rt.charging ? "⚡" : "") + (rt.star ? " · ★" : "") + statLine() + " · " + clock(Date.now() - D.since) + (D.hard ? " · 🔒 " + clock(D.left) + " LEFT" : "");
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
  const optRow = (k, label, tip) => { const on = lets[k] !== false; return h("div", { style: { margin: "3px 0" } }, pill(on, (on ? "✓ " : "") + label, () => pc.send && pc.send("drone " + k + " " + (on ? "off" : "on")), tip)); };   // (batch 3: on unless they've said no)
  const X = on ? on.x : normExtras(P.droneX), disp = on ? on.display : displayOf(P.droneDisplay);
  const setX = (nx) => { const r = droneSetExtras(nx); if (!r.ok) { if (pc.hint) pc.hint(r.why); return; } pc.setPref("droneX", r.x); set({}); };
  const kindRows = DRONE_KINDS.map((k) => h("div", { style: { margin: "2px 0" } }, h("span", { style: { color: DRONE_TYPES[k].latex, textShadow: "0 0 4px " + DRONE_TYPES[k].trim } }, "■ "), DRONE_TYPES[k].label + ": " + DRONE_TYPES[k].blurb));
  return [
    card(title("🤖 Drone duty"),
      muted("A drone visor takes you over: you're a unit of the farm's workforce, in the kind's uniform, at your post, doin' its work, and every word out of your mouth is the drone's. Your own screen never shows what you say on shift, or what's done to you. What you type, whisper and beep still shows. Your safeword always lets you go."),
      toggle("I'll work as a drone", "Off till you switch it on. On: clock yourself in, and a drone visor put on you by you or one of your keyholders (your owner, your lovers, your Dispensary keyholders, a proprietor, the farm girl) starts the program the moment it's on. Anybody else's is only a mask.", !!P.droneOk, () => pc.setPref("droneOk", !P.droneOk)),
      toggle("Recap after", "Off unless you switch it on: once you're let go, everything kept off your screen while you were under, in your panel. Only on this computer.", !!P.droneRecap, () => pc.setPref("droneRecap", !P.droneRecap)),
      toggle("Ambient heat", "On shift, between jobs: lines for how worked up you're gettin', poses for showin' off (spread on your knees, on display, thighs pressed together), and your own hands on yourself through the game's own touches, so the room sees it. Only touches your own activity settings allow, nothin' rough. With \"Farm can stir me up\" on, your meter creeps up a little as the shift goes (never past 90 by itself). Off: just the talk, the places and the plain poses.", P.droneAmbient !== false, () => pc.setPref("droneAmbient", P.droneAmbient === false)),
      toggle("The program's screen", "On shift, the drone program's own screen over the room's half of your screen, on your computer only: your body in your kind's scene, your protocols loadin', one word at a time fadin' in and out (never flashin'), sinkin' deeper as the shift goes on, and STANDBY when somebody says your number. The other drones on shift show up smaller either side of you: click one to see them, like anybody in the room. The chat stays. 👁 Peek shows you the room for 20 seconds (not in hardcore). Off: you see the room as ever. In hardcore it stays on till your shift's over.", P.droneScreen !== false, () => pc.setPref("droneScreen", P.droneScreen === false)),
      h("div", null, muted("When a keyholder puts a drone visor on you:"),
        pill(!Number(P.droneKeyHard), "An ordinary shift", () => pc.setPref("droneKeyHard", 0), "you can clock yourself out"),
        HOURS.map((n) => pill(Number(P.droneKeyHard) === n, "Hardcore " + n + "h", () => pc.setPref("droneKeyHard", n), "no clockin' out: " + n + " hour" + (n === 1 ? "" : "s") + " online, or till a keyholder lets you go")))),
    card(title(on ? "🤖 On shift: " + unitName(on.unit) : "🤖 Clock in"),
      on ? h("div", null,
        muted("You're a " + DRONE_TYPES[on.type].label.toLowerCase() + ", " + clock(Date.now() - on.since) + " under" + (on.hard ? ", hardcore: " + clock(on.left) + " online to go." : ".")),
        on.hard ? muted("A keyholder can let you go (/drone release <your name> in their Companion). Your safeword always does.") : btn("Clock out", () => { const r = droneOff(); if (!r.ok) pc.hint && pc.hint(r.why); set({}); }, true),
        on.hard ? muted("Hardcore: only a keyholder can make you another kind, on the farm (?drone assign <you> <kind>).")
          : h("div", { style: { marginTop: "6px" } }, muted("Be another kind:"),
            DRONE_KINDS.filter((k) => k !== on.type).map((k) => pill(false, DRONE_TYPES[k].label, () => { const r = droneSwitch(k); if (!r.ok && pc.hint) pc.hint(r.why); set({}); }, DRONE_TYPES[k].blurb))))
      : !P.droneOk ? h("div", null, muted("Switch on \"I'll work as a drone\" first."), takeOffBtn(pc, set))
      : h("div", null,
        w ? muted("Your " + w.name.replace(/([a-z])([A-Z])/g, "$1 $2") + " makes you a " + DRONE_TYPES[w.type].label.toLowerCase() + ", " + unitName(w.unit) + ".")
          : h("div", null, muted("Which kind:"), DRONE_KINDS.map((k) => pill(pickKind === k, DRONE_TYPES[k].label, () => set({ droneKind: k }), DRONE_TYPES[k].blurb))),
        h("div", null, pill(!hard, "Ordinary shift", () => set({ droneHard: false })), pill(hard, "Hardcore", () => set({ droneHard: true }), "no clockin' out till the time's served online, or a keyholder lets you go"),
          hard ? HOURS.map((n) => pill(hrs === n, n + "h", () => set({ droneHrs: n }))) : null),
        h("div", { style: { marginTop: "6px" } }, btn("Clock in", () => { const r = droneOn(pickKind, hard, hrs); if (!r.ok) { if (pc.hint) pc.hint(r.why); } set({}); }, true),
          takeOffBtn(pc, set)),
        muted("Your clothes come off and the uniform goes on (kept on this computer, so they come back after). The farm girl gives you work on the farm; anywhere else you stand and talk like a drone."))),
    programmingCard(pc),
    card(title("🤖 Your shift, your way"),
      muted("Extras for your own shifts, each off till you switch it on." + (on && on.hard ? " Hardcore: you can add to it, but nothin' comes off till you're let go." : "")),
      DRONE_EXTRAS.map(([k, label, tip]) => toggle(label, tip, !!X[k], () => setX(Object.assign({}, X, { [k]: !X[k] })))),
      h("div", { style: { marginTop: "6px" } }, muted("Printed across your catsuit and mask:"),
        DRONE_STAMPS.map((s) => pill((X.stamp || "") === s, s || "The kind's own word", () => setX(Object.assign({}, X, { stamp: s })), s ? "" : "WORK, PONY, KENNEL, USE, BREED, DAIRY or DISPLAY"))),
      h("div", { style: { marginTop: "6px" } }, muted("A nugget is kept on display in:"),
        NUGGET_DISPLAY_KINDS.map((k) => pill(disp === k, NUGGET_DISPLAYS[k].label, () => { droneSetDisplay(k); pc.setPref("droneDisplay", k); set({}); }, NUGGET_DISPLAYS[k].blurb)))),
    card(title("🤖 What the drones may do to you"),
      muted("Without bein' asked. Your limits and your own switches (milkable, breedable, Fertile) still decide."),
      letRow("milk", "Milk me when I'm over 40% full", "A milkin' drone walks over and milks you down by hand, counted to you like the stall; a cock's milked dry into a jar for the farm (your ?milkable seed switch decides that). Walk off and it stops."),
      letRow("service", "See to me when I'm in heat or worked up", "A sex drone comes over and services you; a cock's load ends up in a jar for the farm."),
      letRow("breed", "Breed me when I'm in heat", "A breedin' drone with a cock comes and breeds you, through the farm's own breedin': your rights, Sire's Claim and Fertile switch decide."),
      letRow("stud", "Lead me to stock in heat", "If you've a cock: a breedin' drone fetches you and leads you to stock in heat that let the drones breed them, and you breed them, through the farm's own breedin'. You're told when a breedin' drone calls out in heat, too."),
      h("div", { style: { marginTop: "6px" } }, btn("Call a sex drone", () => pc.send && pc.send("drone call")),
        muted(" The nearest free one comes and serves you. ?drone call mouth, pussy or ass picks which.")),
      h("div", { style: { marginTop: "6px" } }, btn("Use a drone", () => pc.send && pc.send("drone use")),
        muted(" The nearest free-use drone comes over to be used (a nugget on display, you walk up to). ?drone use <who> [mouth|pussy|ass] picks one.")),
      muted("A sex, breedin' or nugget drone on shift, and any drone that picked free use, says yes to bein' bred; its own breedable switch and limits still decide. A nugget on display can be read: ?drone look.")),
    // (routines batch 3, Dec 9: the chore drones' and the trainers' jobs that come to you; each on unless you say no)
    card(title("🤖 Chores and trainers"),
      muted("What the chore drones and the trainers on shift do for you, or to you. Your limits, your leave-off list and \"Farm can put real gear on me\" still decide."),
      optRow("furniture", "Footrests", "Sit still four minutes as a proprietor or a chore drone's keyholder, and one gets down on all fours beside you till you get up and go. ?drone table [unit] [minutes] makes one your table."),
      optRow("clothes", "Clothes back after a trap", "Ten minutes after a trap's done with you, a chore drone gathers what it stripped off you, folds it and dresses you. Off: you stay bare till you dress yourself."),
      optRow("kennel", "Kennel trainers", "As a pup or a kitty: walkies on the game's own leash, supper at the kennel bowls (down on your knees, or no supper), and fifteen minutes locked in the kennel when their session's over. ?safe lets you out."),
      h("div", { style: { marginTop: "6px" } }, btn("The lap board", () => pc.send && pc.send("laps")), btn("What's on the floor", () => pc.send && pc.send("drone mess")),
        muted(lets.lap ? " Your best lap: " + lets.lap + "." : " A pony trainer times a lap of the track after your lesson.")),
      muted("A pony trainer tacks you up before your first lesson (bit, bridle, harness) and takes it all off at turnout.")),
    card(title("🤖 Drones with drones"),
      muted("While you're on shift yourself: which of the other drones may have you. Your limits, breedable and Fertile switches still decide." + (lets.drones ? "" : " (The farm says once it's seen you.)")),
      h("div", null,
        pill(lets.drones === "none", "Nobody", () => pc.send && pc.send("drone let drones none"), "no drone has you on shift"),
        pill(lets.drones === "breeders", "Breeders", () => pc.send && pc.send("drone let drones breeders"), "a breedin' drone with a cock may breed you, between its jobs"),
        pill(lets.drones === "any", "Any drone", () => pc.send && pc.send("drone let drones any"), "breedin' drones breed you, and a sex drone sees to you when you're worked up (65 or more on your meter, or in heat)")),
      muted("Unset, it's any drone for a sex drone, a nugget, or a drone that picked free use, and nobody for the other kinds."),
      h("div", { style: { marginTop: "6px" } }, muted("A breedin' drone with a cock (you, if you are one) goes after:"),
        pill(lets.pair === "herd", "The herd", () => pc.send && pc.send("drone pair herd"), "the herd only, as before"),
        pill(!lets.pair || lets.pair === "drones", "Whoever's nearest", () => pc.send && pc.send("drone pair drones"), "the herd and the drones that let it, whoever's nearest"),
        pill(lets.pair === "first", "Drones first", () => pc.send && pc.send("drone pair first"), "the drones that let it first, then the herd"),
        pill(lets.pair === "pick", "Its pick" + (lets.pick ? ": Unit " + lets.pick : ""), () => pc.send && pc.send("drone pair pick"), "one unit first whenever it's free: ?drone pick <unit>")),
      muted("A bonded mate always comes first. ?drone studbook shows which unit bred which."),
      h("div", { style: { marginTop: "6px" } }, optRow("chain", "Daisy chains", "On shift and stood idle near other drones, the farm girl may line you up nose to tail with them: you give to the drone in front and take from the one behind. Who may have you is still up to the buttons above. ?safe ends it for everybody."),
        btn("The chain board", () => pc.send && pc.send("drone chain"))),
      h("div", { style: { marginTop: "6px" } }, muted(lets.bond ? "Bonded to " + lets.bond + ". You stand by together, a breedin' or sex drone of you goes to its mate first, and a fault owed by one is owed by both." : "Not bonded. ?drone bond <unit> on shift asks another drone; it has ten minutes to ask you back."),
        lets.bond ? btn("Break the bond", () => pc.send && pc.send("drone unbond")) : null),
      muted("On shift: ?drone sync <unit> (or the ⇄ by a workmate on your screen) puts you two in step for five minutes. ?drone charge sends you to the charger. ?drone board shows the day's board.")),
    card(title("🤖 The kinds"), kindRows,
      muted("A drone visor picks the kind: the Visor maker's 🤖 Drone visor, or the smooth latex mask's own name, its text (\"PONY 04\": the word's the kind, the number's the unit) or its look (a padlock or big X with the total hood and blind lenses: nugget; hearts, fishnet or an open mouth: sex; a scarab or circles: breedin'; a hexagon: milkin'; anything else: chores)."),
      proprietor ? h("div", { style: { marginTop: "6px" } }, muted("Proprietors: wear a uniform the way you want it, then save it as a kind's:"),
        DRONE_KINDS.map((k) => btn(DRONE_TYPES[k].label, () => { if (pc.api && pc.api.save) pc.api.save("special:drone-" + k); }))) : null),
  ];
}
// ── 🤖 Your programming (step 5 batch 3): its rank for each kind, its protocols, what the next rank needs ──
const STAGE_WORD = { hand: "by hand", habit: "habit", second: "second nature" };
function programmingCard(pc) {
  const s = pc.s && pc.s.dronePath;
  if (!s || !s.protos) return card(title("🤖 Your programming"),
    muted("Nothin' on file yet. Every shift you work puts somethin' on it: hours, work done, inspections passed, and the protocols sinkin' in. Six ranks for each kind, Trainee unit up to Empty unit, and the top ones take months."));
  const T = DRONE_TYPES[s.kind] || DRONE_TYPES.labour;
  const ladder = h("div", { style: { margin: "4px 0", display: "flex", flexWrap: "wrap", gap: "4px" } },
    DRONE_RANKS.map((r, i) => h("span", { style: { padding: "1px 6px", borderRadius: "6px", fontSize: "11px", border: "1px solid " + (i <= s.rank ? T.trim : "#555"),
      background: i === s.rank ? T.trim : "transparent", color: i === s.rank ? "#111" : i < s.rank ? "#ddd" : "#888" } }, r)));
  const bar = (p) => h("div", { style: { display: "flex", alignItems: "center", gap: "6px", margin: "2px 0", fontSize: "12px" } },
    h("span", { style: { width: "92px", flex: "0 0 auto" } }, p.say),
    h("span", { style: { position: "relative", flex: "1 1 auto", height: "8px", background: "#2a2a2a", borderRadius: "4px", overflow: "hidden" } },
      h("span", { style: { position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(0, Math.min(100, p.v)) + "%", background: p.stage === "second" ? T.trim : p.stage === "habit" ? "#c9a24a" : "#777" } }),
      h("span", { style: { position: "absolute", left: "40%", top: 0, bottom: 0, width: "1px", background: "#000" } }),
      h("span", { style: { position: "absolute", left: "80%", top: 0, bottom: 0, width: "1px", background: "#000" } })),
    h("span", { style: { width: "96px", flex: "0 0 auto", color: p.stage === "second" ? T.trim : "#aaa" } }, p.v + " · " + (STAGE_WORD[p.stage] || p.stage)));
  const core = s.protos.filter((p) => p.core), own = s.protos.filter((p) => !p.core);
  const others = (s.kinds || []).filter((k) => k.k !== s.kind);
  return card(title("🤖 Your programming" + (s.unit ? ": " + unitName(s.unit) : "")),
    muted("As a " + T.label.toLowerCase() + " you're " + s.rankName + ". " + s.hours + " hours on shift, " + s.jobs + " jobs done, " + s.insp + " inspection" + (s.insp === 1 ? "" : "s") + " passed; protocols average " + s.score + "."),
    ladder,
    muted(s.nextName ? "Next, " + s.nextName + ": " + s.next.join(", ") + "." : "There's nothin' past Empty unit. It's all the program now."),
    h("div", { style: { marginTop: "6px" } }, muted("Every drone's protocols:"), core.map(bar)),
    h("div", { style: { marginTop: "4px" } }, muted("The " + T.label.toLowerCase() + "'s own:"), own.map(bar)),
    s.cap < 100 ? muted("Without ?hypno on and conditioning tier 1, nothin' sinks past 79: practice alone never makes a protocol second nature.") : null,
    s.owed ? muted("Owed: " + s.owed + " stroke" + (s.owed === 1 ? "" : "s") + " from an inspection. Whoever holds your key collects with ?drone correct.") : null,
    muted(s.trigger ? "Your number reaches you off shift, on the farm: whoever says it, you come to attention or fight it. Never in quiet time, never while you're away from the keyboard."
      : "From " + s.triggerAt + ", once Designation's second nature, your number reaches you off shift on the farm."),
    others.length ? muted("Other kinds: " + others.map((k) => k.label + ", " + k.rankName + " (" + k.hours + " h)").join("; ") + ".") : null,
    muted("How it climbs: hours on shift, the work you do, inspections passed (?drone inspect, by a proprietor or your keyholders: one every half hour counts), and the protocols sinkin' in. Practice sinks them, hypno sinks them faster, a fault sets them back. From " + s.protocolAt + " every answer has to be in protocol: \"this unit\", never I, me or my. A rank once made is kept; a protocol nobody uses for five days slips a little each day after. ?drone rank shows all this in the room."));
}
export const droneState = () => D;   // (tests)
