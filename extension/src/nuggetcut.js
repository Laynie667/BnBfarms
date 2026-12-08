/* WHAT'S IN THIS FILE (nuggetcut.js)
   NO LIMBS, EVER (Dec 8; Laynie: "the important part is that nuggets have no limbs"). A nugget drone on shift wears Echo's
   Limb Teleportation Device, which takes its arms and legs off, but only on screens with Echo's mod: everybody else's game
   drops a piece it doesn't have, and would draw the nugget whole. So every Companion draws a nugget without them:
     • WHO'S A NUGGET: you, on shift as one (drone.js), and anybody whose Companion says so ("nug", once into a room, when
       their shift starts or ends, and when somebody asks).
     • THE CUT (shared/drone.js): the arm, hand, glove, boot and leg layers go, sleeves too, and everything else stops at
       the tops of the thighs. Their hair, face, tail and wings stay whole, and so does the case they're kept in.
     • ECHO'S OWN: a nugget your game draws in Echo's device already has none, so it's left to Echo's mod.
     • THE POSE: a nugget's own Companion folds its elbows together behind its back (NUGGET_POSE), so the arms are tucked
       away behind the body before anything's cut, for everybody, with Echo's mod or without.
   Nothin' here changes what they wear: it's only how your own screen draws them. */
import { makeMsg } from "../../shared/protocol.js";
import { ECHO_LIMBS, NUGGET_POSE, nuggetDrops, nuggetMasks } from "../../shared/drone.js";
import { BOT_MEMBER } from "./config.js";
import { warnSome } from "./warn.js";

const W = window;
const others = new Map();   // member number → when their Companion last said they're a nugget
const KEEP_MS = 30 * 60000; // (said again every so often while on shift; a word not heard for this long is forgotten)
let sdk = null, hooked = false, mine = () => false;
const onBot = () => !!(W.Player && W.Player.MemberNumber === BOT_MEMBER);
const charOf = (mn) => (Array.isArray(W.ChatRoomCharacter) ? W.ChatRoomCharacter.find((c) => c && c.MemberNumber === mn) : null);
const isPlayer = (C) => C === W.Player || (typeof C.IsPlayer === "function" && C.IsPlayer());

// is this one a nugget on shift, drawn without limbs on this screen?
export function nuggetOf(C) {
  if (!C || onBot()) return false;
  let on = false;
  if (isPlayer(C)) { try { on = !!mine(); } catch (e) { on = false; } }
  else if (typeof C.MemberNumber === "number") { const at = others.get(C.MemberNumber); on = !!at && Date.now() - at < KEEP_MS; }
  if (!on) return false;
  // (Echo's device on them, in this game: Echo's mod draws it, limbs off at its rings)
  return !(C.Appearance || []).some((it) => it && it.Asset && it.Asset.Name === ECHO_LIMBS);
}
// the layers this screen draws them with: no limbs, and the rest cut at the tops of the thighs
export function nuggetLayers(layers) {
  const out = [];
  for (const L of layers || []) {
    const g = L && L.Asset && L.Asset.Group ? L.Asset.Group.Name : "";
    if (nuggetDrops(g, L && L.Name)) continue;
    const m = nuggetMasks(g);
    if (!m) { out.push(L); continue; }
    const N = Object.assign(Object.create(Object.getPrototypeOf(L)), L);
    N.GroupAlpha = (Array.isArray(L.GroupAlpha) ? L.GroupAlpha : []).concat([{ Masks: m }]);
    out.push(N);
  }
  return out;
}

// ── drawing ──
const redrawT = new Map();
function redrawC(C, soon) {
  if (!C) return; const key = C.MemberNumber; clearTimeout(redrawT.get(key));
  redrawT.set(key, setTimeout(() => { try { if (typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(C); } catch (e) { warnSome("[Farmhand Companion] nugget redraw:", e); } }, soon || 0));
}
export function nuggetRedraw(mn) { if (W.Player && Number(mn) === W.Player.MemberNumber) redrawC(W.Player, 60); else redrawC(charOf(Number(mn)), 60); }
function hook() {
  if (hooked || !sdk) return; hooked = true;
  try {
    // (Priority 6: ahead of the ink (5), the statue (4), the messes (3), the drawn body (2) and the belly (1), so every one
    // of them draws the nugget as it's cut: the game's own layers are swapped for the cut ones while it draws, then back)
    sdk.hookFunction("CommonDrawAppearanceBuild", 6, (args, next) => {
      const C = args[0];
      if (!C || !Array.isArray(C.AppearanceLayers) || !nuggetOf(C)) return next(args);
      const was = C.AppearanceLayers;
      try { C.AppearanceLayers = nuggetLayers(was); } catch (e) { warnSome("[Farmhand Companion] nugget cut:", e); return next(args); }
      try { return next(args); } finally { C.AppearanceLayers = was; }
    });
    // into a room: say if you're a nugget, and ask who else is
    sdk.hookFunction("ChatRoomSync", 0, (args, next) => { const r = next(args); others.clear(); setTimeout(() => { nuggetTell(true); send("nugAsk", {}); }, 2700); return r; });
  } catch (e) { console.warn("[Farmhand Companion] the nugget cut can't draw:", e); hooked = false; }
}

// ── tellin' the room ──
const send = (type, data) => { try { if (W.ServerSend && (!W.ServerPlayerIsInChatRoom || W.ServerPlayerIsInChatRoom())) W.ServerSend("ChatRoomChat", makeMsg(type, data)); } catch (e) { /* not in a room */ } };
let told = false, toldAt = 0;
// force: into a room, or somebody asked (said only while you're one); otherwise only when it changes, or every 10 minutes
export function nuggetTell(force) {
  if (onBot()) return;
  let on = false; try { on = !!mine(); } catch (e) { on = false; }
  if (!force && on === told && !(on && Date.now() - toldAt > 10 * 60000)) return;
  const was = told; told = on;
  if (on) { toldAt = Date.now(); send("nug", { on: true }); }
  else if (was) send("nug", { on: false });
  if (on !== was) redrawC(W.Player, 0);
}
// another Companion's word
export function onNugMsg(m) {
  const mn = m.from; if (!mn || (W.Player && mn === W.Player.MemberNumber) || onBot()) return;
  if (m.type === "nugAsk") { let on = false; try { on = !!mine(); } catch (e) { on = false; } if (on) setTimeout(() => nuggetTell(true), 300 + Math.random() * 1500); return; }
  if (m.type !== "nug") return;
  const had = others.has(mn);
  if (m.on) { others.set(mn, Date.now()); if (!had) { hook(); redrawC(charOf(mn), 0); } }
  else if (others.delete(mn)) redrawC(charOf(mn), 0);
}
// your own pose on shift: elbows folded together behind your back (the game's own "elbows touchin'" pose), if your bonds
// let it. Back to arms at your sides once you're let go. → whether it moved you
export function nuggetPose(on) {
  const P = W.Player;
  if (!P || typeof W.PoseSetActive !== "function") return false;
  const want = on ? NUGGET_POSE : "BaseUpper", now = Array.isArray(P.ActivePose) ? P.ActivePose : [];
  if (now.includes(want) || (!on && !now.includes(NUGGET_POSE))) return false;
  try { if (typeof W.PoseCategoryAvailable === "function" && !W.PoseCategoryAvailable(P, "BodyUpper")) return false; } catch (e) { /* fine */ }
  try {
    W.PoseSetActive(P, want);
    W.ServerSend("ChatRoomCharacterPoseUpdate", { Pose: P.ActivePose });
    if (typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(P);
    return true;
  } catch (e) { warnSome("[Farmhand Companion] nugget pose:", e); return false; }
}
// mineFn: whether you're on shift as a nugget (drone.js)
export function initNuggetCut(mod, mineFn) {
  sdk = mod; if (typeof mineFn === "function") mine = mineFn;
  hook();
  setInterval(() => { try { nuggetTell(false); for (const [mn, at] of others) if (Date.now() - at > KEEP_MS) { others.delete(mn); redrawC(charOf(mn), 0); } } catch (e) { /* fine */ } }, 5000);
}
if (W.__FARMHAND_TEST__) W.__nuggetCut = { nuggetOf, nuggetLayers, others, onNugMsg, nuggetTell, nuggetPose };
