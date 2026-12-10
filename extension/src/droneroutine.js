/* WHAT'S IN THIS FILE (extension/src/droneroutine.js)
   EVERY DRONE'S ROUTINES, on the drone's own computer (Dec 9, drone routines batch 2; the farm's half is bot
   11j-drone-routines.js). Laynie, to the list I offered: "most of that looks great. the role call seems a bit much".
     • AN ORDER ("Unit 04, kneel", "attention", "rise", from one of its keyholders or a proprietor): its screen shows it.
       Second nature: its body does it before the word's finished. Habit: its body starts it if it hasn't in five seconds.
       By hand: that's up to the one at the keyboard (thirty seconds, then "This unit acknowledges."). Away from the
       keyboard: its program does what's sunk in, and acknowledges for it if that's sunk in too.
     • REBOOTING (an I, me or my out loud on shift, from Senior unit up, or "Reboots on a slip"): thirty seconds (a minute
       if it's twice in ten minutes) of a reboot bar on its screen, REBOOTING across its catsuit and mask, and anythin'
       it says out loud comes out as the program's "Rebootin'". No idle talk, no posin'.
     • OUT OF ORDER (a keyholder's sign, or three reboots in half an hour): the sign across its screen, catsuit and mask;
       what it says out loud comes out as "Out of order"; now and then a line about the sign.
     • CHARGING: its battery on its screen; plugged in at the charger, the charger's hum creeps its meter up a little
       (with "Ambient heat" and "Farm can stir me up" on, never past 90 by itself).
     • SYNCED with another drone: SYNCED on its screen, and a follower's body takes the leader's poses as it changes them.
     • UNIT OF THE SHIFT: a gold star on its screen for two hours.
   And from routines batch 3 (Dec 9): a chore drone's FURNITURE order ("Unit 04, footrest": down on all fours, the game's
   own pose), and a kennel trainer's WALKIES: the game's own leash, picked up from this unit's hand and let go after (and
   whenever the shift ends), only where the game itself would let anybody hold it.
   The safeword ends the shift, and all of this with it. */
import { arouse } from "./cues.js";

const W = window;
let api = null;
const LOWER = ["BaseLower", "Kneel", "KneelingSpread", "LegsClosed", "Spread", "LegsOpen"];
const UPPER = ["BaseUpper", "Yoked", "OverTheHead", "BackBoxTie", "BackElbowTouch", "BackCuffs"];
// (furniture: a chore drone's, routines batch 3: "Unit 04, footrest", down on all fours)
const ORDER_POSE = { kneel: { lower: "Kneel" }, attention: { lower: "BaseLower", upper: "BackBoxTie" }, rise: { lower: "BaseLower" }, furniture: { full: "AllFours" } };
const REBOOT_SAY = ["Rebootin'.", "Reboot in progress.", "Please wait.", "System restartin'.", "Rebootin'. Please wait.", "Loadin'."];
const OOO_SAY = ["This unit is out of order.", "Out of order.", "Do not use.", "Service suspended.", "Out of order. Please do not use.", "This unit is not available."];
const OOO_IDLE_MIN = [2.5, 5], CHARGE_STIR_MS = 30000, MIRROR_MS = 3000;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (a) => (a[0] + Math.random() * (a[1] - a[0])) * 60000;
const ambientOn = () => { try { return (api.prefs() || {}).droneAmbient !== false; } catch (e) { return true; } };
const R = () => { const D = api && api.get(); if (!D) return null; if (!D.rt || typeof D.rt !== "object") D.rt = {}; return D.rt; };
const poseNow = () => (W.Player && Array.isArray(W.Player.ActivePose) ? W.Player.ActivePose : []).map(String);

export function initRoutine(a) { api = a; }

function poseFor(o) {
  const p = ORDER_POSE[o]; if (!p) return false;
  let did = false;
  if (p.full) return !!api.pose(p.full, "BodyFull");
  if (p.upper) did = api.pose(p.upper, "BodyUpper") || did;
  if (o === "rise" && !UPPER.some((u) => poseNow().includes(u))) did = api.pose("BaseUpper", "BodyUpper") || did;
  if (p.lower) did = api.pose(p.lower, "BodyLower") || did;
  return did;
}
const orderDone = (o) => {
  const p = poseNow(), low = p.some((x) => /^(Kneel|KneelingSpread|AllFours)/.test(x));
  if (o === "kneel") return low;
  if (o === "furniture") return p.some((x) => /^AllFours/.test(x));
  if (o === "attention") return !low && p.some((x) => /^Back(BoxTie|ElbowTouch|Cuffs)/.test(x));
  return !low;
};

// the farm's word: → true when this file took it
export function onRoutineMsg(m) {
  const D = api && api.get(), r = R(); if (!D || !r || !m) return false;
  const now = Date.now(), by = String(m.by || "").slice(0, 40);
  if (m.do === "order") {
    if (D.type === "nugget") return true;
    if (m.o === "furniture" && D.type !== "labour") return true;   // (only a chore drone is furniture)
    const o = ORDER_POSE[m.o] ? m.o : "", ms = Math.max(5000, Math.min(60000, Number(m.ms) || 30000));
    if (!o) return true;
    r.order = { o, by, at: now, until: now + ms, live: !!m.live, stage: String(m.stage || "hand"), ack: String(m.ack || "hand"), moved: false };
    if (m.live) api.tell("🤖 ORDER from " + (by || "a keyholder") + ": " + o.toUpperCase() + ". " + Math.round(ms / 1000) + " seconds: the game's own pose, then \"This unit acknowledges.\"" +
      (r.order.stage === "second" ? " Your body's already doin' it." : r.order.stage === "habit" ? " Your body starts it for you if you don't." : ""));
    const ord = r.order;
    const auto = () => { const x = R(); if (!x || x.order !== ord || x.order.moved) return; x.order.moved = true; if (!orderDone(o)) poseFor(o); api.say("order." + o + ".auto", { t: by }, true); };
    if (ord.stage === "second") setTimeout(auto, 400);
    else if (ord.stage === "habit") setTimeout(() => { if (!orderDone(o) || !ord.live) auto(); }, ord.live ? 5000 : 1800);
    else if (!ord.live) setTimeout(() => { const x = R(); if (x && x.order === ord) api.say("order.unprog", { c: o, t: by }, true); }, 1500);
    if (!ord.live && ord.ack !== "hand" && ord.stage !== "hand") setTimeout(() => { const x = R(); if (x && x.order === ord) api.say("order.ack", { t: by }, true); }, ord.stage === "second" ? 3500 : 5500);
    return true;
  }
  if (m.do === "reboot") {
    const ms = Math.max(5000, Math.min(120000, Number(m.ms) || 30000));
    r.reboot = { at: now, until: now + ms, again: !!m.again, by };
    r.order = null; r.sync = null;
    api.say(m.again ? "reboot.again" : "reboot.start", {}, true);
    api.restamp();
    if (by) api.tell("🤖 " + by + " rebooted you: " + Math.round(ms / 1000) + " seconds.");
    else api.tell("🤖 REBOOTING: you said I, me or my out loud. " + Math.round(ms / 1000) + " seconds" + (m.again ? ", the second time in ten minutes" : "") + ". Three in half an hour and you're out of order.");
    return true;
  }
  if (m.do === "ooo") {
    if (m.on) {
      const until = Number(m.until) || now + (Number(m.mins) || 15) * 60000;
      r.ooo = { at: now, until, by, why: String(m.why || "").slice(0, 20) }; r.reboot = null; r.order = null; r.sync = null; r.oooAt = now + rnd(OOO_IDLE_MIN);
      api.say("ooo.on", { t: by }, true);
      api.tell("🤖 OUT OF ORDER" + (m.why === "reboots" ? ": three reboots in half an hour." : by ? ", hung on you by " + by + "." : ".") + " " + Math.max(1, Math.round((until - now) / 60000)) + " minutes: no work, and anythin' you say out loud comes out as the sign.");
    } else if (r.ooo) {
      r.ooo = null;
      api.say("ooo.off", {}, true);
      api.tell("🤖 The sign comes off" + (by ? " (" + by + ")" : "") + ". Back in order.");
    }
    api.restamp();
    return true;
  }
  if (m.do === "charge") { r.charge = Math.max(0, Math.min(100, Number(m.pct) || 0)); r.charging = !!m.on; return true; }
  if (m.do === "sync") {
    if (m.off) { if (r.sync) api.tell("🤖 Sync ended."); r.sync = null; return true; }
    const w = Number(m.with) || 0; if (!w) return true;
    r.sync = { with: w, unit: String(m.unit || "").replace(/[^0-9]/g, "").slice(0, 4) || "00", lead: !!m.lead, until: Number(m.until) || now + 5 * 60000, mirrorAt: 0, last: "" };
    api.tell("🤖 SYNCED with Unit " + r.sync.unit + " for five minutes" + (r.sync.lead ? ": you lead, its body follows your poses." : ": you follow, and your body takes its poses as it changes them."));
    return true;
  }
  if (m.do === "star") { r.star = Math.max(now, Math.min(now + 6 * 3600000, Number(m.until) || now + 2 * 3600000)); return true; }
  // a kennel trainer's walkies (routines batch 3): the game's own leash, picked up by this unit's hand and let go after
  if (m.do === "leash") { holdLeash(Number(m.t) || 0, !!m.on); return true; }
  return false;
}
// The game's own leash, held from here: their client follows this one round the map, the way it does for anybody holdin'
// it. The game's rules decide, the same as by hand: their "Allow leashing" setting, their item permissions, a leash
// locked so only an owner or lover may hold it, a tether. → true when it was picked up (or let go)
const leashHeld = new Set();
export function holdLeash(t, on) {
  const P = W.Player, C = (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === t);
  const list = Array.isArray(W.ChatRoomLeashList) ? W.ChatRoomLeashList : null;
  if (!on) {
    leashHeld.delete(t);
    if (!P || typeof W.ServerSend !== "function" || (list && !list.includes(t))) return false;
    const dict = [{ SourceCharacter: P.MemberNumber }, { TargetCharacter: t }];
    if (C) W.ServerSend("ChatRoomChat", { Content: "StopHoldLeash", Type: "Action", Dictionary: dict });
    W.ServerSend("ChatRoomChat", { Content: "StopHoldLeash", Type: "Hidden", Target: t });
    if (list && list.includes(t)) list.splice(list.indexOf(t), 1);
    return true;
  }
  if (!P || !C || C === P || typeof W.ServerSend !== "function") return false;
  const dict = [{ SourceCharacter: P.MemberNumber }, { TargetCharacter: t }];
  if (list && list.includes(t)) return true;
  if (typeof P.CanInteract === "function" && !P.CanInteract()) return false;   // (its own hands are tied: the farm's lead does it instead)
  const shared = C.OnlineSharedSettings || {};
  if (shared.AllowPlayerLeashing === false || C.AllowItem === false) return false;
  try { if (typeof W.ChatRoomCanBeLeashedBy === "function" && !W.ChatRoomCanBeLeashedBy(P.MemberNumber, C)) return false; } catch (e) { return false; }
  W.ServerSend("ChatRoomChat", { Content: "HoldLeash", Type: "Action", Dictionary: dict });
  W.ServerSend("ChatRoomChat", { Content: "HoldLeash", Type: "Hidden", Target: t });
  if (list) list.push(t);
  leashHeld.add(t);
  return true;
}

// every second on shift
export function routineTick(now) {
  const D = api && api.get(), r = R(); if (!D || !r) return;
  if (r.reboot && now >= r.reboot.until) { r.reboot = null; api.say("reboot.done", {}, true); api.restamp(); }
  if (r.ooo && now >= r.ooo.until) { r.ooo = null; api.restamp(); }
  if (r.order && now >= r.order.until + 5000) r.order = null;
  if (r.sync && now >= r.sync.until + 5000) r.sync = null;
  if (r.star && now >= r.star) r.star = 0;
  // out of order: a line about the sign now and then
  if (r.ooo && now >= (r.oooAt || 0)) { r.oooAt = now + rnd(OOO_IDLE_MIN); if (now - api.lastLine() > 45000) api.say("ooo.idle", {}); }
  // on the charger: its hum
  if (r.charging && ambientOn() && now - (r.stirAt || 0) >= CHARGE_STIR_MS) { r.stirAt = now; try { arouse({ add: 1.5 + Math.random() * 2, cap: 90 }); } catch (e) { /* fine */ } }
  // synced and followin': its body takes the leader's poses as it changes them
  if (r.sync && !r.sync.lead && D.type !== "nugget" && now - (r.sync.mirrorAt || 0) >= MIRROR_MS) {
    r.sync.mirrorAt = now;
    const C = (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === r.sync.with);
    const lp = (C && Array.isArray(C.ActivePose) ? C.ActivePose : []).map(String), key = lp.slice().sort().join(",");
    if (C && key !== r.sync.last) {
      r.sync.last = key;
      const lo = lp.find((p) => LOWER.includes(p)) || "BaseLower", up = lp.find((p) => UPPER.includes(p)) || "BaseUpper";
      api.pose(up, "BodyUpper"); setTimeout(() => api.pose(lo, "BodyLower"), 300);
    }
  }
}
// what keeps its idle beats, posin' and "Kept on its knees" still: rebootin', out of order, synced, under an order
export function routineHolds() {
  const r = R(); if (!r) return "";
  const now = Date.now();
  if (r.reboot && now < r.reboot.until) return "reboot";
  if (r.ooo && now < r.ooo.until) return "ooo";
  if (r.order && now < r.order.until) return "order";
  if (r.sync && now < r.sync.until) return "sync";
  return "";
}
// what comes out of its mouth instead, out loud (never a whisper, an emote or an out-of-character line): null for its own
export function routineSpeech(text) {
  const h = routineHolds();
  if (h === "reboot") return pick(REBOOT_SAY);
  if (h === "ooo") return pick(OOO_SAY);
  return null;
}
// across its catsuit and mask while it lasts
export function routineStamp() { const h = routineHolds(); return h === "reboot" ? "REBOOTING" : h === "ooo" ? "OUT OF ORDER" : ""; }
// for its own screen (dronescene.js)
export function routineScene() {
  const r = R(); if (!r) return null;
  const now = Date.now(), h = routineHolds();
  return {
    mode: h === "reboot" ? "reboot" : h === "ooo" ? "ooo" : r.charging ? "charge" : "",
    frac: h === "reboot" ? Math.max(0, Math.min(1, (now - r.reboot.at) / Math.max(1, r.reboot.until - r.reboot.at))) : h === "ooo" ? Math.max(0, Math.min(1, (now - r.ooo.at) / Math.max(1, r.ooo.until - r.ooo.at))) : 0,
    left: h === "reboot" ? r.reboot.until - now : h === "ooo" ? r.ooo.until - now : 0,
    by: h === "ooo" ? r.ooo.by : "",
    charge: r.charge == null ? 100 : r.charge, charging: !!r.charging,
    sync: h === "sync" || (r.sync && now < r.sync.until) ? { unit: r.sync.unit, lead: !!r.sync.lead, with: r.sync.with } : null,
    star: !!(r.star && now < r.star),
    order: r.order && now < r.order.until ? { o: r.order.o, by: r.order.by, left: r.order.until - now, done: orderDone(r.order.o) } : null,
  };
}
// the shift's over (or the safeword): nothin' carries on
// (off shift: any leash still in its hand is let go, so nobody's dragged off to its next room)
export function routineEnd(D) { if (D) D.rt = {}; for (const t of [...leashHeld]) { try { holdLeash(t, false); } catch (e) { /* fine */ } leashHeld.delete(t); } }
if (typeof W !== "undefined") W.__droneRoutine = { onRoutineMsg, routineTick, routineHolds, routineSpeech, routineStamp, routineScene, orderDone, ORDER_POSE, REBOOT_SAY, OOO_SAY, holdLeash };
