/* WHAT'S IN THIS FILE (extension/src/droneidle.js)
   A drone between jobs, on its own computer (Dec 9, drone routines batch 1). Laynie: "more idle behaviors, and ambient
   sexyness would be nice", and "having a few spots drones rotate to when standing by" (the farm picks the spot,
   bot 11i-drone-standby.js; this is what it does once it's there). Every two to four minutes between jobs, one beat:
     • its idle talk (deeper the longer the shift, as before)
     • AMBIENT HEAT: a line for how worked up it is (its own arousal meter: warm, needy, desperate), and the meter creeps
       up a little (only with "Farm can stir me up" on, never past 90 by itself, held lower when it's denied)
     • a line for WHERE IT'S STANDIN' (the barn door, the troughs, the milkin' stalls, the pond, the track...)
     • A POSE: at attention with its hands behind its back, kneelin', spread on its knees, on display, thighs pressed
       together. Only poses its gear lets it take; "Kept on its knees" keeps it on its knees; a nugget has its own
     • ITS OWN HANDS: the game's own touch, on itself (a caress, a grope, a pinch, a hand between its legs), so the whole
       room sees it in the game's own words. Only what its own activity settings allow; never anything rough
   And whenever it happens:
     • it gets where the farm sent it: a line about the place
     • somebody walks up (two squares or closer, not a drone, not the farm girl): it reacts the way its kind would, once
       every 12 minutes a person, never right on top of another line
     • another drone on shift stands beside it: the two of them do somethin' together (the lower member number says it,
       so it's said once)
     • its BONDED mate beside it (routines batch 2, ?drone bond): their own closer lines, a bit more often
     • HEAT SPREADS (routines batch 2): another drone within two squares, desperate (65 or more on its meter): a line, and
       its own meter creeps up a little too (a little more for its bonded mate). Every 3 to 6 minutes at most
   Settings › 🤖 Drone duty › "Ambient heat" switches the heat, the touchin', the sexy poses and the spreadin' heat off
   (the talk, the places and the plain poses stay). The safeword ends the shift and all of it. */
import { arouse } from "./cues.js";

const W = window;
export const BEAT_MIN = [2, 4];
const FOLK_EACH_MS = 12 * 60000, FOLK_GAP_MS = 60000, DUET_MIN = [8, 14], BOND_MIN = [5, 9], HEAT_MIN = [3, 6], NEED = 65, NEAR = 2;
let api = null, folkSeen = new Map(), duetAt = 0, heatAt = 0, arrived = "", posed = false;
export function initIdle(a) { api = a; }
export function idleReset(now) { folkSeen = new Map(); duetAt = (now || Date.now()) + 4 * 60000; heatAt = (now || Date.now()) + 2 * 60000; arrived = ""; }

const rnd = (a) => (a[0] + Math.random() * (a[1] - a[0])) * 60000;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const posOf = (C) => (C && C.MapData && C.MapData.Pos ? C.MapData.Pos : null);
const dist = (p, q) => (p && q ? Math.max(Math.abs(p.X - q.X), Math.abs(p.Y - q.Y)) : 99);
const ambientOn = () => { try { return (api.prefs() || {}).droneAmbient !== false; } catch (e) { return true; } };
// how worked up it is: its own meter if it has one, else how deep the shift's got
export function heatNow(depth) {
  const A = W.Player && W.Player.ArousalSettings;
  if (A && A.Active !== "Inactive" && A.Active !== "NoMeter" && typeof A.Progress === "number") return A.Progress < 30 ? 0 : A.Progress < 65 ? 1 : 2;
  return Math.max(0, Math.min(2, (depth | 0) - 1));
}

// ── poses: [lower, upper, its line], plain ones and the ones for showin' off ──
const POSE_PLAIN = [["BaseLower", "BackElbowTouch", "pose.attention"], ["Kneel", "BackElbowTouch", "pose.kneel"], ["BaseLower", "BaseUpper", "pose.stand"]];
const POSE_HOT = [["KneelingSpread", "BackBoxTie", "pose.spread"], ["Spread", "OverTheHead", "pose.display"], ["LegsClosed", "BaseUpper", "pose.squeeze"]];
const KNEELS = ["Kneel", "KneelingSpread"];
export function posesFor(kind, hot, kneel) {
  let list = POSE_PLAIN.concat(hot ? POSE_HOT : []);
  if (kind === "pony" || kind === "kennel" || kind === "labour") list = list.filter((p) => p[2] !== "pose.display");   // (trainers and chores stand to work)
  if (kneel) list = list.filter((p) => KNEELS.includes(p[0]));
  return list;
}
function poseBeat(D) {
  if (D.type === "nugget") return false;   // (a nugget's pose is its own, nuggetcut.js)
  const P = posesFor(D.type, ambientOn() && heatNow(api.depth()) >= 1, D.x && D.x.kneel);
  const now = (W.Player && Array.isArray(W.Player.ActivePose) ? W.Player.ActivePose : []);
  const fresh = P.filter((p) => !(now.includes(p[0]) && now.includes(p[1])));
  if (!fresh.length) return false;
  const p = pick(fresh);
  const a = api.pose(p[0], "BodyLower"), b = api.pose(p[1], "BodyUpper");
  if (!a && !b) return false;
  posed = true;
  api.say(p[2], {});
  return true;
}
// back to standin' plain when the shift's over (if this ever moved it)
export function idleEnd() {
  if (!posed) return; posed = false;
  try { api.pose("BaseUpper", "BodyUpper"); api.pose("BaseLower", "BodyLower"); } catch (e) { /* fine */ }
}

// ── its own hands: the game's own touch, on itself. Only these, only where its settings let it ──
const TOUCH = {
  sex: [["Grope", "ItemBreast"], ["Caress", "ItemLegs"], ["MasturbateHand", "ItemVulva"], ["MasturbateHand", "ItemPenis"], ["Grope", "ItemButt"], ["Caress", "ItemTorso"]],
  breeding: [["Caress", "ItemPelvis"], ["Caress", "ItemTorso"], ["Grope", "ItemButt"], ["MasturbateHand", "ItemVulva"], ["MasturbateHand", "ItemPenis"]],
  milking: [["Grope", "ItemBreast"], ["Caress", "ItemBreast"], ["Pinch", "ItemNipples"], ["Caress", "ItemTorso"]],
  pony: [["Caress", "ItemLegs"], ["Grope", "ItemButt"], ["Caress", "ItemTorso"]],
  kennel: [["Caress", "ItemLegs"], ["Grope", "ItemButt"], ["Caress", "ItemBreast"]],
  labour: [["Caress", "ItemLegs"], ["Grope", "ItemButt"], ["Caress", "ItemTorso"], ["Grope", "ItemBreast"]],
  nugget: [],
};
export const TOUCH_OK = new Set(["Grope", "Caress", "MasturbateHand", "Pinch"]);
export function touchBeat(kind) {
  const P = W.Player;
  if (!P || typeof W.ActivityAllowedForGroup !== "function" || typeof W.ActivityRun !== "function") return false;
  const heat = heatNow(api.depth());
  const list = (TOUCH[kind] || []).filter((t) => TOUCH_OK.has(t[0]) && (heat >= 1 || t[0] !== "MasturbateHand"));   // (a hand between its legs once it's worked up)
  for (const [act, grp] of list.sort(() => Math.random() - 0.5)) {
    try {
      const allowed = W.ActivityAllowedForGroup(P, grp) || [];
      const it = allowed.find((x) => x && !x.Blocked && x.Activity && x.Activity.Name === act);
      if (!it) continue;
      const group = typeof W.AssetGroupGet === "function" ? W.AssetGroupGet(P.AssetFamily, grp) : null;
      if (!group) continue;
      W.ActivityRun(P, P, group, { Activity: it.Activity, Group: grp, Item: it.Item }, true);
      return true;
    } catch (e) { /* the next one */ }
  }
  return false;
}

// ── one beat between jobs ──
function beat(D) {
  const hot = ambientOn(), depth = api.depth(), heat = heatNow(depth);
  const opts = [["idle", 30]];
  if (D.place) opts.push(["place", 15]);
  if (D.type !== "nugget") opts.push(["pose", 15]);
  if (hot) { opts.push(["amb", 25]); if ((TOUCH[D.type] || []).length) opts.push(["touch", heat >= 1 ? 15 : 6]); }
  let r = Math.random() * opts.reduce((s, o) => s + o[1], 0), what = opts[0][0];
  for (const [k, w] of opts) { if ((r -= w) <= 0) { what = k; break; } }
  if (what === "pose" && poseBeat(D)) return what;
  if (what === "touch" && touchBeat(D.type)) { stir(3); return what; }
  if (what === "amb") { api.say("amb" + heat, {}); stir(4); return what; }
  if (what === "place" && D.place) { api.say("at." + D.place, {}); return what; }
  api.say("idle");
  return "idle";
}
// the meter creeps up (cues.js arouse: their own "Farm can stir me up" switch, their meter, held lower when denied)
function stir(n) { if (!ambientOn()) return; try { arouse({ add: n + Math.random() * 3, cap: 90 }); } catch (e) { /* fine */ } }

// somebody's walked up to it
function folkTick(now, D) {
  if (now - api.lastLine() < FOLK_GAP_MS) return false;
  const me = W.Player, at = posOf(me); if (!at) return false;
  const drones = new Set((D.mates || []).map((m) => m.mn));
  for (const C of W.ChatRoomCharacter || []) {
    const mn = C && C.MemberNumber;
    if (!mn || mn === me.MemberNumber || mn === api.bot || drones.has(mn)) continue;
    if (dist(posOf(C), at) > NEAR || now - (folkSeen.get(mn) || 0) < FOLK_EACH_MS) continue;
    folkSeen.set(mn, now);
    api.say("folk", { t: String(C.Nickname || C.Name || "somebody") });
    return true;
  }
  return false;
}
// another drone beside it: the two of them, said once (by the lower member number)
function duetTick(now, D) {
  if (now < duetAt || now - api.lastLine() < FOLK_GAP_MS) return false;
  const me = W.Player, at = posOf(me); if (!at) return false;
  const close = (m) => dist(posOf((W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === m.mn)), at) <= NEAR;
  // (its bonded mate: either of them says it, theirs is closer; anybody else: the lower member number says it, once)
  const near = (D.mates || []).find((m) => m.bond && close(m)) || (D.mates || []).find((m) => m.mn > me.MemberNumber && close(m));
  if (!near) return false;
  duetAt = now + rnd(near.bond ? BOND_MIN : DUET_MIN);
  // (beside a nugget on display: its glass, its placard; a nugget's own are its own)
  api.say(near.bond && Math.random() < 0.7 ? "duet.bond" : D.type !== "nugget" && near.kind === "nugget" ? "duet.case" : "duet", { t: api.unitName(near.unit) });
  return true;
}
// another drone close by and desperate: it catches (only with "Ambient heat" on; the meter only with "Farm can stir me up")
export const needOf = (C) => { const A = C && C.ArousalSettings; return A && A.Active !== "Inactive" && A.Active !== "NoMeter" && typeof A.Progress === "number" ? A.Progress : 0; };
function heatTick(now, D) {
  if (now < heatAt || !ambientOn() || now - api.lastLine() < FOLK_GAP_MS) return false;
  const me = W.Player, at = posOf(me); if (!at) return false;
  const room = W.ChatRoomCharacter || [];
  const hot = (D.mates || []).map((m) => Object.assign({ C: room.find((c) => c && c.MemberNumber === m.mn) }, m))
    .filter((m) => m.C && dist(posOf(m.C), at) <= NEAR && needOf(m.C) >= NEED).sort((a, b) => (b.bond ? 1 : 0) - (a.bond ? 1 : 0))[0];
  if (!hot) return false;
  heatAt = now + rnd(HEAT_MIN);
  api.say("heat.near", { t: api.unitName(hot.unit) });
  stir(hot.bond ? 3 : 2);
  return true;
}
// called every second between jobs: "event" (arrived, somebody came, a duet), "beat" (a beat went), or ""
export function idleTick(now, due) {
  const D = api && api.get(); if (!D || D.busy) return "";
  if (D.stand && D.stand.key !== arrived && dist(posOf(W.Player), D.stand) <= 1) {
    arrived = D.stand.key; D.place = D.stand.place;
    api.say("at." + D.stand.place, {});
    return "event";
  }
  if (folkTick(now, D) || duetTick(now, D) || heatTick(now, D)) return "event";
  if (!due) return "";
  beat(D);
  return "beat";
}
if (typeof W !== "undefined") W.__droneIdle = { heatNow, posesFor, touchBeat, idleTick, idleReset, idleEnd, needOf, BEAT_MIN, TOUCH, TOUCH_OK, setPosed: (v) => { posed = !!v; } };
