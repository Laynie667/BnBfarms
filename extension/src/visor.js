/* WHAT'S IN THIS FILE (visor.js)
   THE FARM'S VISOR (Nov 25; Laynie: "For the hypnotic visor items in bc and echoes, what if we built on a subliminal set
   of effects… renders nothing else map wise, in combination with our session and binaurals beats? with a onscreen
   button to turn the visor off… for hardcore mode players, is locked until a set number of sessions is finished";
   "pictures and gifs being links, as long as it points at the pictures address"; "once a visor is built, its settings
   should be locked in unless the crafter changes them"; "The button needs to be a small icon").
   • WEARIN' ONE: any item you wear whose crafted description says "farm visor: #code" (BC's visors, Echoes', anything).
     The room goes dark: no map, nobody else, just one body (the crafter's, or your own, as they picked), the crafter's
     pictures see-through underneath, subliminal words fadin' in and out, and the farm's trance on top (LSCG's own in the
     farm's name if you let the farm in, its beats if you turned them on). Sessions from the farm's public list play one
     after another while it's on. The chat stays. A small icon in the corner takes it off.
   • HARDCORE (the Dispensary's): the icon stays locked till the visor's number of full sessions are done. The crafter or
     your keyholders can open it early (/visor unlock <name> in their Companion). Your safeword always ends it.
   • ON THE FARM, a finished session counts toward your conditioning tiers and feeds the farm's pull.
   • THE VISOR MAKER (Settings › 🌀 Visor maker): pick sessions from the farm's list, how many before a hardcore wearer
     can take it off, whose body, the words, the pictures, how strong. It gives you a line for the item's description.
     The code in it is a fingerprint of those settings (shared/visor.js), so the visor stays as you built it.
   • Words never strobe: one at most every 2 seconds, under a second each, never bright. "Calm trance look": they drift.
   • THE LOOK (Nov 25, Laynie: "i love those, so yes please… More effects too… similar to HSC"; "the close up effect of
     the face"): the crafter picks a spiral (ten kinds, slow, behind the body or over it), what happens in the chat
     (whispers between lines, other voices meltin' or fadin', a spiral turnin' over it), lines to write out (counted
     here, never sent, and they can count toward the lock), and more: voices floatin' by, the farm's voice over the
     head, breath, tunnel vision, a pink bloom, a meltin' warp, ripples, a watchin' crowd, a kaleidoscope, risin' hearts,
     an aura, a trance meter, a close-up of the face, the view comin' in to it. All of it's in the code, so it's locked
     in too. Nothin' flashes; the calm look slows it all and holds the spiral still.
   • The body's drawn from BC's own character canvas (R134: 700 over the body, the body's 1000, 150 under the feet).
   • WHAT STAYS WITH THEM (Nov 25, Laynie picked "1, 5-8, 10, 11, 12"; this is 1, 10, 11 and 12, the room's are next):
     a pet name (their name in the room while it holds, and their trigger), the visor comin' back on its own (hardcore:
     the icon holds it off only till they next log in or join a room), an afterimage after it comes off, and the
     sinkin' (stronger the more hours it's worn). Their safeword ends all of it and gives their own name back.
     (Nov 26: the afterimage is the crafter's pick now, and any wearer can switch afterimages off.)
   • THE ROOM'S SIDE (Nov 26, 5-8): others see a glow over their eyes, how deep, and their lines tinted; now and then a
     line about them as their own emote; a 👁 to peek into their visor (and feed a word, if the crafter lets them); a herd
     trance for everybody in the room wearin' the same visor; the crafter towerin' over them, or their face in the spiral.
   • MOVIN' PICTURES (Nov 26): GIFs, silent videos (.mp4 .webm), a link fixer, Test my links, a kaleidoscope that keeps them movin'.
*/
import { LS, onAccount } from "./acct.js";
import { BOT_MEMBER } from "./config.js";
import { makeMsg } from "../../shared/protocol.js";
import { parseLibrary, planSession, sessionSteps, fillIn, LEVELS, parseDoes } from "../../shared/trance-script.js";
import { STARTER } from "../../shared/trance-starter.js";
import { normTuning, tuningCode, codeOk, codeIn, descLine, okLink, PUBLIC_BASE, VISOR_KINDS, MAX_SESSIONS, MAX_PICS, lookOf, SPIRALS, SPINS, PLACES, CHAT_FX, FX, LOOK_DEFAULTS, isVideo, fixLink, framesOf,
  VISOR_SOUNDS, VISOR_BELLS, MAX_SUGG, MAX_FILMS, isFilm, embedOf, embedSite } from "../../shared/visor.js";
import { onHypno, tranceVoice, tranceState, onTranceEnd, onTranceWake, oocOf, tranceBed, tranceBell } from "./trance.js";
import { offRoom } from "./hidehyp.js";
import { keepAbove, ROOM_Z } from "./lift.js";   // other add-ons' windows stay on top of it (Dec 25)
import { h, card, title, muted, btn } from "./dom.js";
import { cbCss, cbNow } from "./cbmode.js";
import { DRONE_TYPES, DRONE_KINDS } from "../../shared/drone.js";
import { droneBlocks, droneSpecies, isDroneBlock } from "../../shared/trance-drone.js";   // the drone set (Dec 9, batch 4)
import { hardNow } from "./hardlock.js";   // hardcore: the Deed's, or the Dispensary's (Dec 24)

const W = window;
const CACHE_KEY = "fhc-visor-tunings", DONE_KEY = "fhc-visor-done", MAKER_KEY = "fhc-visor-maker", LINES_KEY = "fhc-visor-lines";
const NAME_KEY = "fhc-visor-name", AFTER_KEY = "fhc-visor-after", HOURS_KEY = "fhc-visor-hours", OFF_KEY = "fhc-visor-off";
const LOAD_ID = Math.random().toString(36).slice(2, 10);   // (this page load: a hardcore visor taken off comes back on the next one)
let ctx = null;   // { toBot, toChat, prefs(), botHere(), mod }
const V = { lib: null, sets: {}, listAt: 0, listFrom: "", cache: {}, done: {}, lines: {}, on: null, off: {}, unlocked: {}, asked: {}, run: null, el: null, timers: [], ivs: [], wordT: null, picT: null, drawT: null,
  raf: 0, lastF: 0, lastB: 0, spun: false, depth: 0, geo: null, obs: null, obsOn: null, wm: null, L: null,
  name: null, nameBack: "", nameAt: 0, dropAt: 0, after: null, afterEl: null, afterT: null, hours: {}, hourAt: 0, hoursAt: 0, joins: 0, room: "", miss: 0, fed: [],
  likes: {}, likeImg: {}, likeAt: {}, rv: {}, peekers: {}, peek: null, given: [], feedAt: {}, saidKey: "", saidAt: 0, emoteAt: 0, picNow: "", wordNow: "", lineNow: "", viewKey: {}, herdT: 0, eyes: {},
  tu: {}, uKey: "", uAt: 0 };

export function initVisor(c) {
  ctx = c;
  load();
  onAccount(() => { stop(true); closePeek(); V.rv = {}; V.unlocked = {}; load(); afterDraw(); });
  onTranceEnd(() => safeword("🌀 The visor lets go of you."));   // the safeword (the farm's, or LSCG's)
  // (Dec 28) "Wake me": the visor's own session ends and it rests a while (30 to 60 minutes) before the next; a hardcore
  // visor that still wants its sessions holds you under (the safeword still ends it). An early wake doesn't count as done.
  onTranceWake({
    hold: () => (V.on && V.mine && tranceState.session === V.mine && hardcore() && needOf() ? "🌀 The visor's locked on hard: it doesn't let you up before the session's done. Your safeword still ends everything." : ""),
    stop: () => { if (!V.mine || tranceState.session !== V.mine) return false; V.run = null; V.mine = null; restFrom(); later(nextSession, 90000); try { icon(); } catch (e) { /* fine */ } return true; },
  });
  // the game's own safeword ends it too, always
  const mod = ctx.mod;
  if (mod) for (const f of ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"]) {
    try { mod.hookFunction(f, 20, (args, next) => { try { safeword("🌀 Your safeword: the visor lets go of you."); } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* an older game */ }
  }
  if (typeof W.CommandCombine === "function") {
    try { W.CommandCombine([{ Tag: "visor", Description: "on · peek <name> · unlock <name> · name <name> · reset <name>: your visor back on, look into somebody's, or open a farm visor early, give its wearer their own name back, or start its sinkin' over (you crafted it, or you hold their key)", Action: (args) => command(String(args || "")) }]); } catch (e) { /* fine */ }
  }
  // writin' lines: a line that matches the visor's, typed out loud, is counted here and never goes to the room
  if (mod) {
    try {
      mod.hookFunction("ServerSend", 12, (args, next) => {
        try {
          const d = args[1], L = V.on && lookOf(V.on.t);
          if (L && L.lines && L.linesNeed && (V.lines[V.on.code] || 0) < L.linesNeed && args[0] === "ChatRoomChat" && d && (d.Type === "Chat" || d.Type === "Whisper") && typeof d.Content === "string" && normLine(d.Content) === normLine(L.lines)) {
            const n = V.lines[V.on.code] = Math.min(L.linesNeed, (V.lines[V.on.code] || 0) + 1); keepLines(); icon();
            ctx.toChat(n >= L.linesNeed ? "✍ " + n + " of " + L.linesNeed + ". That's all of them. Good." : "✍ " + n + " of " + L.linesNeed + ". Good. Again.", "#c39be0", true);
            return;
          }
        } catch (e) { /* say it plain, then */ }
        return next(args);
      });
    } catch (e) { console.warn("[Farmhand Companion] visor lines:", e); }
  }
  // other people's voices while it's on: meltin' (words lost), and floatin' by across the dark (never out-of-character lines)
  const reg = () => {
    if (typeof W.ChatRoomRegisterMessageHandler !== "function") { setTimeout(reg, 3000); return; }
    try {
      W.ChatRoomRegisterMessageHandler({ Priority: 225, Description: "B&B Farm visor voices", Callback: (data, sender, msg) => {
        try {
          if (!data || !sender || typeof msg !== "string") return false;
          const me = W.Player && W.Player.MemberNumber, ty = data.Type;
          if (sender.MemberNumber === me || sender.MemberNumber === BOT_MEMBER || msg.includes("(")) return false;
          // their pet name, said by somebody in the room: down they go (while the name holds, worn or after)
          if ((ty === "Chat" || ty === "Whisper" || ty === "Emote") && nameHeard(msg)) dropName(sender);
          if (!V.on || (ty !== "Chat" && ty !== "Whisper") || filmOnly()) return false;   // (a film with no trance over it: the room's voices left be)
          const L = look();
          if (L.fx.includes("float")) floatBy(String(sender.Nickname || sender.Name || "") + ": " + msg);
          if (rungs().some((r) => r.fed)) feed(msg);
          if (L.chat.includes("melt")) return { msg: melt(msg) };
        } catch (e) { /* fine */ }
        return false;
      } });
    } catch (e) { console.warn("[Farmhand Companion] visor voices:", e); }
  };
  reg();
  // the room's side: a glow, how deep and a 👁 over somebody under a visor, on your screen; a click on the 👁 peeks in
  if (mod) {
    // (Nov 26, Laynie: "i dont see the button for peeking": the farm's rooms are map rooms, and only the character view
    // had it. Now it rides on the game's own DrawCharacter, so it's over them in both views, on the room screen only.)
    // (Dec 2, the game's R135: DrawCharacter takes its flags as one options object, and a map room draws everybody twice,
    // the body alone, then their icons over the tiles with drawAvatar off. The glow and the 👁 go with the icons, so a tile
    // never hides them and they're never drawn twice; the old game and the character view draw it all in one go.)
    try { mod.hookFunction("DrawCharacter", 0, (args, next) => { const r = next(args); try { if (overNow(args) && W.CurrentScreen === "ChatRoom" && W.CurrentCharacter == null) drawOver(realOf(args[0]), args[1], args[2], args[3]); } catch (e) { /* never break the game's drawin' */ } return r; }); } catch (e) { /* an older game */ }
    try { mod.hookFunction("ChatRoomCharacterViewClickCharacter", 0, (args, next) => { try { if (clickOver(args[0], args[4], args[5])) return; } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* an older game */ }
    try { mod.hookFunction("ChatRoomMapViewClick", 0, (args, next) => { try { if (clickEye(W.MouseX, W.MouseY)) return; } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* an older game */ }
  }
  setInterval(check, 2000);
  setTimeout(publicList, 4000);
}
const normLine = (s) => String(s).toLowerCase().replace(/[^a-z0-9' ]/g, "").replace(/\s+/g, " ").trim();
function keepLines() { try { LS.setItem(LINES_KEY, JSON.stringify(V.lines)); } catch (e) { /* fine */ } }
// words lost from somebody else's line: some go to "…", some to the visor's own words
function melt(msg) {
  const words = wordsOf();
  return String(msg).split(" ").map((w) => (Math.random() < 0.28 ? (Math.random() < 0.55 ? "…" : pick(words)) : w)).join(" ");
}

// ── what's kept on this computer ─────────────────────────────
function load() {
  try { const c = JSON.parse(LS.getItem(CACHE_KEY)); V.cache = c && typeof c === "object" ? c : {}; } catch (e) { V.cache = {}; }
  for (const [code, t] of Object.entries(V.cache)) if (!codeOk(code, t)) delete V.cache[code];   // (only ever ones that match their code)
  try { const d = JSON.parse(LS.getItem(DONE_KEY)); V.done = d && typeof d === "object" ? d : {}; } catch (e) { V.done = {}; }
  try { const l = JSON.parse(LS.getItem(LINES_KEY)); V.lines = l && typeof l === "object" ? l : {}; } catch (e) { V.lines = {}; }
  const obj = (k) => { try { const v = JSON.parse(LS.getItem(k)); return v && typeof v === "object" ? v : null; } catch (e) { return null; } };
  V.name = obj(NAME_KEY); V.after = obj(AFTER_KEY); V.hours = obj(HOURS_KEY) || {}; V.off = obj(OFF_KEY) || {}; V.likes = obj(LIKE_KEY) || {}; V.likeImg = {};
  V.restUntil = Number((obj(REST_KEY) || {}).until) || 0;
  if (V.name && !V.name.pet) V.name = null;
}
const keepJson = (k, v) => { try { if (v == null) LS.removeItem(k); else LS.setItem(k, JSON.stringify(v)); } catch (e) { /* fine */ } };
const keepName = () => keepJson(NAME_KEY, V.name), keepAfter = () => keepJson(AFTER_KEY, V.after), keepHours = () => keepJson(HOURS_KEY, V.hours), keepOff = () => keepJson(OFF_KEY, V.off);
function keepCache() { const k = Object.keys(V.cache); for (const x of k.slice(0, Math.max(0, k.length - 50))) delete V.cache[x]; try { LS.setItem(CACHE_KEY, JSON.stringify(V.cache)); } catch (e) { /* fine */ } }
function keepDone() { try { LS.setItem(DONE_KEY, JSON.stringify(V.done)); } catch (e) { /* fine */ } }
function remember(code, t) { if (!codeOk(code, t)) return false; V.cache[code] = normTuning(t); keepCache(); return true; }

// ── the farm's public list (published from the trance studio onto GitHub), the starter library till there is one ──
export async function publicList(force) {
  if (!force && V.lib && Date.now() - V.listAt < 3600000) return V.lib;
  V.listAt = Date.now();
  try {
    if (typeof W.fetch !== "function") throw new Error("no fetch");
    const [t, s] = await Promise.all([W.fetch(PUBLIC_BASE + "library.txt", { cache: "no-store" }), W.fetch(PUBLIC_BASE + "sets.json", { cache: "no-store" })]);
    if (!t.ok) throw new Error("no list yet");
    const lib = parseLibrary(await t.text());
    if (!lib.blocks.some((b) => b.kind === "session" && b.labels.visor && !b.bad)) throw new Error("no visor sessions");
    V.lib = lib; V.listFrom = "the farm's list";
    try { const sets = s.ok ? await s.json() : {}; V.sets = {}; for (const [n, l] of Object.entries(sets || {})) { const g = (Array.isArray(l) ? l : []).filter(okLink); if (g.length) V.sets[String(n).slice(0, 40)] = g.slice(0, 20); } } catch (e) { V.sets = {}; }
  } catch (e) {
    if (!V.lib) { V.lib = parseLibrary(STARTER); V.listFrom = "the starter library"; }
  }
  return V.lib;
}
const library = () => V.lib || (V.lib = parseLibrary(STARTER), V.listFrom = "the starter library", V.lib);
export const visorSessions = () => library().blocks.filter((b) => b.kind === "session" && !b.bad && b.labels.visor).map((b) => ({ name: b.name, level: b.labels.level && b.labels.level.length ? b.labels.level : LEVELS }));

// ── are you wearin' one ──────────────────────────────────────
export function wornVisor() {
  const P = W.Player; if (!P || !Array.isArray(P.Appearance)) return null;
  for (const it of P.Appearance) {
    const c = it && it.Craft, code = c && codeIn(c.Description);
    if (code) return { code, crafter: Number(c.MemberNumber) || 0, item: String(c.Name || (it.Asset && it.Asset.Name) || "visor").slice(0, 40) };
  }
  return null;
}
const isBot = () => !!(W.Player && W.Player.MemberNumber === BOT_MEMBER);
export function check() {
  try {
    if (!ctx || isBot() || !W.Player || !W.Player.MemberNumber) return;   // (nobody logged in yet)
    const room = (W.ChatRoomData && W.ChatRoomData.Name) || "";
    if (room && room !== V.room) V.joins++;   // (joined a room: a hardcore visor taken off comes back)
    V.room = room;
    // their own switch: "Farm visors" off and a farm visor's just a visor (somebody else may have put it on them); its name and afterimage go too
    if ((ctx.prefs() || {}).noVisor) {
      if (V.on) stop(false, "🌀 Farm visors are switched off for you: the room comes back.");
      if (V.name) giveName("🌀 Farm visors are switched off for you: your own name comes back.");
      if (V.after) { V.after = null; keepAfter(); afterDraw(); }
      onIcon(null);
      roomTick();
      return;
    }
    // any trance of the farm's that's just ended (a session, a trigger's drop): a rest before the visor starts its next
    const ses = !!tranceState.session;
    if (V.sesWas && !ses) restFrom();
    V.sesWas = ses;
    visorCheck();
    nameTick(); afterTick();
    roomTick();
  } catch (e) { console.warn("[Farmhand Companion] visor:", e); }
}
// A REST BETWEEN SESSIONS (Dec 1, Laynie: "Sometimes it grabs us really quick. I think atleast a 30 minutes to a hour would
// be good, unless triggered or some other means starts it"). The visor started its next session 90 seconds after the
// last. Now, after any session or trance ends (the visor's own, the farm girl's, a trigger's), its next waits a different
// 30 to 60 minutes each time, kept through a reload. Puttin' it on, or lettin' it take hold again, starts one at once; the
// pet name and the farm's triggers still take them down any time. (The farm girl keeps the same rest herself, 10uj-echs.js.)
const REST_KEY = "fhc-visor-rest", REST_MIN = [30, 60];
function restFrom() {
  V.restUntil = Date.now() + (REST_MIN[0] + Math.random() * (REST_MIN[1] - REST_MIN[0])) * 60000;
  keepJson(REST_KEY, { until: V.restUntil });
}
function visorCheck() {
  const w = wornVisor();
  onIcon(w && V.off[w.code] && !V.on ? w : null);
  if (!w) {
    if (V.on) off("🌀 The visor comes off, and the room comes back.");
    for (const k of Object.keys(V.done)) if (V.done[k]) { V.done[k] = 0; keepDone(); }   // (a fresh wearin' starts the count again)
    for (const k of Object.keys(V.lines)) if (V.lines[k]) { V.lines[k] = 0; keepLines(); }
    if (Object.keys(V.off).length) { V.off = {}; keepOff(); }
    V.unlocked = {}; V.nameBack = ""; return;
  }
  // taken off (the icon, or the safeword) while it's still worn: it stays off till it's put on again. Only in the
  // Dispensary's hardcore, the icon holds it off just till they next log in or join a room; then it takes hold again.
  let back = false;
  const o = V.off[w.code];
  if (o) {
    if (o.why === "icon" && hardcore() && (o.load !== LOAD_ID || o.joins !== V.joins)) { delete V.off[w.code]; keepOff(); back = true; }
    else return;
  }
  if (V.on && V.on.code === w.code) { place(); tickHours(); return; }
  if (V.on) stop(true);
  const t = V.cache[w.code], mode = back ? "back" : V.again ? "again" : "";
  V.again = false;
  if (t) { start(w, t, mode); return; }
  ask(w.code);
}
const setOff = (code, why) => { V.off[code] = { why, load: LOAD_ID, joins: V.joins }; keepOff(); };
// Laynie, Nov 26: "need to add a action on the visors so can turn it back on if they want, without re equipping".
// While a farm visor's worn but switched off (its icon, or the safeword), a small dim 🌀 sits in the same corner: a click
// (or /visor on) and it takes hold again. Always their own choice: nothin' asks them to.
function onIcon(w) {
  const d = W.document; if (!d || !d.body) return;
  let b = d.getElementById("fhc-visor-on");
  if (!w) { if (b) b.remove(); return; }
  css();
  if (!b) {
    b = d.createElement("button"); b.type = "button"; b.id = "fhc-visor-on"; b.textContent = "🌀";
    b.addEventListener("click", (e) => { e.stopPropagation(); turnOn(); });
    b.addEventListener("mousedown", (e) => e.stopPropagation());
    d.body.appendChild(b);
  }
  b.title = "Let the " + w.item + " take hold of you again (the room goes dark)";
  const c = d.getElementById("MainCanvas"), r = c && c.getBoundingClientRect();
  if (r) Object.assign(b.style, { left: (r.left + 10) + "px", top: (r.top + Math.max(40, r.height) - 40) + "px" });
}
export function turnOn() {
  if ((ctx.prefs() || {}).noVisor) { ctx.toChat("🌀 Farm visors are switched off for you. Switch them back on first (Settings › Gear and marks: 🎬 Ready for visors and films turns on all of it).", "#a67fd4", true); return; }
  const w = wornVisor();
  if (!w || V.on || !V.off[w.code]) { ctx.toChat(V.on ? "🌀 Your visor's already got hold of you." : "🌀 There's no farm visor on you that's switched off.", "#a67fd4", true); return; }
  delete V.off[w.code]; keepOff();
  V.again = true;
  check();
}
// the safeword: the visor lets go at once, their own name comes back, no afterimage, lock or no lock
function safeword(say) {
  if (V.on) { setOff(V.on.code, "safeword"); stop(false, say); onIcon(wornVisor()); }
  if (V.name) giveName("🌀 Your own name comes back to you.");
  if (V.after) { V.after = null; keepAfter(); afterDraw(); }
}
// a tuning nobody here has given us yet: ask the room (any Companion that knows it), and the farm
function ask(code) {
  if (Date.now() - (V.asked[code] || 0) < 20000) return;
  V.asked[code] = Date.now();
  try { if (W.ServerSend && (!W.ServerPlayerIsInChatRoom || W.ServerPlayerIsInChatRoom())) W.ServerSend("ChatRoomChat", makeMsg("visorAsk", { code })); } catch (e) { /* not in a room */ }
  try { if (ctx.botHere()) ctx.toBot("visorAsk", { code }); } catch (e) { /* fine */ }
}
// messages: another Companion (or the farm) handin' over a tuning, askin' for one, or unlockin'
export function onVisorMsg(m) {
  if (!m || !m.from) return;
  const me = W.Player && W.Player.MemberNumber;
  if (m.from === me) return;
  if (/^visor(State|Herd|Peek|View|Feed|Fed)$/.test(m.type)) { try { roomMsg(m); } catch (e) { console.warn("[Farmhand Companion] visor room:", e); } return; }   // (the room's side)
  if (m.type === "visorUnder") { if (m.on) V.tu[m.from] = { on: true, at: Date.now() }; else delete V.tu[m.from]; return; }   // (under the farm's trance: spiral eyes, Dec 1)
  if (m.type === "visorFilm") { try { filmFollow(m); } catch (e) { /* fine */ } return; }   // (the theater's herd: where the leader's film is, Dec 2)
  const code = String(m.code || "").toLowerCase();
  if (m.type === "visorTune") { if (remember(code, m.t)) check(); return; }
  if (m.type === "visorAsk") { if (V.cache[code] && !isBot()) setTimeout(() => { try { W.ServerSend("ChatRoomChat", makeMsg("visorTune", { code, t: V.cache[code] }, m.from)); } catch (e) { /* fine */ } }, 300 + Math.random() * 1200); return; }
  if (m.type === "visorUnlock") {
    if (!V.on) return;
    const kh = keyholders(), ok = m.from === V.on.crafter || kh.includes(m.from);
    if (!ok) return;
    V.unlocked[V.on.code] = true; icon();
    ctx.toChat("🔓 " + nameOf(m.from) + " opened your visor: you can take it off now.", "#a67fd4", true);
    try { W.ServerSend("ChatRoomChat", makeMsg("visorUnlocked", { name: nameOf(me) }, m.from)); } catch (e) { /* fine */ }
    return;
  }
  if (m.type === "visorUnlocked") { ctx.toChat("🔓 " + String(m.name || "They").slice(0, 40) + "'s visor is open: they can take it off now.", "#a67fd4", true); return; }
  // the crafter or a keyholder gives them their own name back
  if (m.type === "visorName") {
    const n = V.name; if (!n || !(m.from === n.crafter || keyholders().includes(m.from))) return;
    giveName("🌀 " + nameOf(m.from) + " gives you your own name back.");
    try { W.ServerSend("ChatRoomChat", makeMsg("visorOk", { what: "name", name: nameOf(me) }, m.from)); } catch (e) { /* fine */ }
    return;
  }
  // …or starts its sinkin' over (the crafter: the visors they made; a keyholder: all of them)
  if (m.type === "visorReset") {
    const kh = keyholders().includes(m.from); let n = 0;
    for (const [c, e] of Object.entries(V.hours)) if (kh || (e && e.crafter === m.from)) { delete V.hours[c]; n++; }
    if (!n) return;
    keepHours();
    if (V.on) { V.L = computeLook(); if (V.el) { unbuild(); build(); } icon(); }
    ctx.toChat("🌀 " + nameOf(m.from) + " starts your visor's sinkin' over.", "#a67fd4", true);
    try { W.ServerSend("ChatRoomChat", makeMsg("visorOk", { what: "reset", name: nameOf(me) }, m.from)); } catch (e) { /* fine */ }
    return;
  }
  if (m.type === "visorOk") ctx.toChat("🌀 " + String(m.name || "They").slice(0, 40) + (m.what === "name" ? " has their own name back." : "'s visor starts its sinkin' over."), "#a67fd4", true);
}
const charOf = (mn) => (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn) || null;
const nameOf = (mn) => { const c = charOf(mn); return c ? String(c.Nickname || c.Name || "#" + mn) : "#" + mn; };
function keyholders() { try { const D = W.FarmhandDispensary; return D && typeof D.keyholders === "function" ? D.keyholders().map(Number) : []; } catch (e) { return []; } }
function hardcore() { try { const x = hardNow(); return !!(x && x.on); } catch (e) { return false; } }   // (the Deed's hardcore, or the Dispensary's)
// locked (the Dispensary's hardcore): till its sessions are done, and its lines too if the crafter said they count
const linesOwed = () => { const L = V.on && lookOf(V.on.t); return !!(L && L.lines && L.linesNeed && L.linesLock && (V.lines[V.on.code] || 0) < L.linesNeed); };
// (Dec 8) a hardcore drone shift holds the visor on till the shift's over, sessions or no (drone.js; their safeword still ends both)
let holdFn = null;
export function setVisorHold(fn) { holdFn = typeof fn === "function" ? fn : null; }
// (batch 4) the drone on shift, if this is one: { kind, unit: "Unit 04", label, rank } or null (drone.js)
let droneFn = null;
export function setVisorDrone(fn) { droneFn = typeof fn === "function" ? fn : null; }
const droneNow = () => { try { return (droneFn && droneFn()) || null; } catch (e) { return null; } };
const heldOn = () => { try { return !!(holdFn && holdFn()); } catch (e) { return false; } };
export const visorTuning = (code) => (code && V.cache[String(code).toLowerCase()]) || null;   // (a worn visor's tuning, for drone.js)
export const visorLocked = () => !!(V.on && ((hardcore() && ((V.done[V.on.code] || 0) < needOf() || linesOwed()) && !V.unlocked[V.on.code]) || heldOn()));
const owedText = () => {
  if (heldOn()) return "your drone shift's still runnin'";
  const L = lookOf(V.on.t), o = [], need = needOf();
  if (need || !(L.lines && L.linesNeed && L.linesLock)) o.push((V.done[V.on.code] || 0) + " of " + need + " sessions");
  if (L.lines && L.linesNeed && L.linesLock) o.push((V.lines[V.on.code] || 0) + " of " + L.linesNeed + " lines");
  return o.join(", ") + " done";
};
// what it's waitin' for, said when it goes on
const owedTill = () => { if (heldOn()) return "your drone shift's over"; const n = needOf(), o = []; if ((V.done[V.on.code] || 0) < n) o.push(n + " session" + (n === 1 ? "'s" : "s are") + " done"); if (linesOwed()) o.push("its lines are written"); return o.join(" and "); };
// /visor unlock|name|reset <name>: the crafter or a keyholder opens a hardcore wearer's visor early, gives them their own
// name back, or starts its sinkin' over
const ASKS = { unlock: ["visorUnlock", "it opens"], name: ["visorName", "they get their own name back"], reset: ["visorReset", "its sinkin' starts over"] };
function command(args) {
  if (/^\s*on\s*$/i.test(args)) { turnOn(); return; }
  // /visor peek <name>: look in through somebody's farm visor (the same as their 👁)
  const pk = /^\s*peek\s+(.+)$/i.exec(args);
  if (pk) {
    const q = pk[1].trim().toLowerCase(), c = (W.ChatRoomCharacter || []).find((x) => x && [x.Nickname, x.Name, String(x.MemberNumber)].some((n) => n && String(n).toLowerCase() === q));
    if (!c) { ctx.toChat("🌀 Nobody here by that name.", "#a67fd4", true); return; }
    if (!V.rv[c.MemberNumber] || !V.rv[c.MemberNumber].on) { ctx.toChat("🌀 " + nameOf(c.MemberNumber) + " isn't under a farm visor (or their Companion hasn't said so yet: it tells the room every 30 seconds).", "#a67fd4", true); return; }
    openPeek(c.MemberNumber); return;
  }
  const m = /^\s*(unlock|name|reset)\s+(.+)$/i.exec(args);
  if (!m) { ctx.toChat("🌀 /visor on: let your switched-off farm visor take hold of you again. /visor peek <name>: look in through somebody's farm visor. /visor unlock <name>: open somebody's farm visor early. /visor name <name>: give them their own name back. /visor reset <name>: start its sinkin' over (those three: for a visor you crafted, or somebody whose key you hold).", "#a67fd4", true); return; }
  const q = m[2].trim().toLowerCase(), c = (W.ChatRoomCharacter || []).find((x) => x && [x.Nickname, x.Name, String(x.MemberNumber)].some((n) => n && String(n).toLowerCase() === q));
  if (!c) { ctx.toChat("🌀 Nobody here by that name.", "#a67fd4", true); return; }
  const [type, then] = ASKS[m[1].toLowerCase()];
  try { W.ServerSend("ChatRoomChat", makeMsg(type, {}, c.MemberNumber)); } catch (e) { /* fine */ }
  ctx.toChat("🌀 Sent: if you crafted their visor or hold their key, " + then + ".", "#a67fd4", true);
}

// ── the visor on: the dark, the one body, the pictures, the words, the spiral, the icon ──
const calmNow = () => !!(ctx && (ctx.prefs() || {}).calmLook);
const look = () => V.L || lookOf(V.on && V.on.t);   // (the crafter's look, and whatever the sinkin' has added to it)
const fxOn = (k) => !!(V.on && look().fx.includes(k));
const DEFAULT_WORDS = () => ["good " + animal(), "empty", "deeper", "obey the farm", "so warm", "no thoughts"];
const wordsOf = () => (V.on && V.on.t.words.length ? V.on.t.words : DEFAULT_WORDS());
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function start(w, t, back) {
  V.on = { code: w.code, crafter: w.crafter, item: w.item, t: normTuning(t), since: Date.now(), deepest: "" };
  V.depth = 0.1; V.geo = null; V.spun = false; V.hourAt = Date.now(); V.fed = [];
  V.L = computeLook();
  try { tranceBed(V.L.sound || ""); tranceBell(V.L.bell || ""); } catch (e) { /* fine */ }   // (the crafter's sound under its sessions, and their bell: hypsound.js)
  if (V.after) { V.after = null; keepAfter(); }   // (on again: the old afterimage goes under the new dark)
  onIcon(null);
  afterDraw();
  build();
  ctx.toChat((back === "back" ? "🌀 The " + w.item + "'s still on you, and it takes hold of you again." : back === "again" ? "🌀 You let the " + w.item + " take hold of you again, and the room goes dark." :
    "🌀 The " + w.item + " settles over your eyes, and the room goes dark around you.") + (visorLocked() ? " It won't come off till " + owedTill() + "." : ""), "#a67fd4", true);
  nameOn();
  linesAsk();
  V.goNow = back !== "back";   // (put on, or let take hold again: a session now; back after a reload: its rest still holds)
  later(nextSession, back ? 1500 : 5000);
}
// it comes off (taken off, or the icon): the name hangs on a while, and so does an afterimage (if the crafter picked one)
function off(say) {
  const was = V.on; if (!was) return;
  stop(false, say);
  nameAfter(was);
  if (lookOf(was.t).fx.includes("after") && !noAfter()) afterStart(was);
}
// writin' lines: what to write, and how many are left
function linesAsk() {
  const L = V.on && lookOf(V.on.t); if (!L || !L.lines || !L.linesNeed) return;
  const n = V.lines[V.on.code] || 0; if (n >= L.linesNeed) return;
  ctx.toChat("✍ Write it out in the chat, " + (L.linesNeed - n) + " more time" + (L.linesNeed - n === 1 ? "" : "s") + ", just as it's written: “" + L.lines + "”. Lines that match stay between you and the visor; nobody else sees them." +
    (L.linesLock && hardcore() ? " It won't come off till they're done." : ""), "#c39be0", true);
}
export function stop(quiet, say) {
  const was = V.on;
  for (const x of V.timers) clearTimeout(x); V.timers = [];
  clearTimeout(V.herdT); V.peekers = {}; V.viewKey = {}; V.given = [];
  unbuild();
  // (a trance the visor itself started, still goin' as it comes off, even in the moments after a session ends: woken)
  if (V.run || (V.mine && tranceState.session === V.mine)) { V.run = null; try { onHypno({ do: "wake" }); } catch (e) { /* fine */ } }
  V.mine = null;
  try { tranceBed(""); tranceBell(""); } catch (e) { /* fine */ }   // (the crafter's sound and bell go with it)
  if (was && V.hours[was.code]) keepHours();
  V.on = null; V.depth = 0; V.geo = null; V.L = null;
  afterDraw();
  if (was && !quiet && say) ctx.toChat(say, "#a67fd4", true);
}
// the dark and everythin' drawn in it, taken down (the session underneath carries on: the sinkin' builds it again)
function unbuild() {
  for (const x of V.ivs) clearInterval(x); V.ivs = [];
  clearInterval(V.wordT); clearInterval(V.picT); clearInterval(V.drawT);
  if (V.raf) { try { if (typeof W.cancelAnimationFrame === "function") W.cancelAnimationFrame(V.raf); clearTimeout(V.raf); } catch (e) { /* fine */ } V.raf = 0; }
  if (V.obs) { try { V.obs.disconnect(); } catch (e) { /* fine */ } V.obs = null; V.obsOn = null; }
  if (V.wm) { V.wm.remove(); V.wm = null; }
  try { for (const x of W.document.querySelectorAll(".fhc-vfade")) x.classList.remove("fhc-vfade"); } catch (e) { /* fine */ }
  if (V.filmV) { filmMediaOff(); try { const fd = V.filmV.ownerDocument; if (fd && fd.pictureInPictureElement) fd.exitPictureInPicture(); } catch (e) { /* fine */ } letGo(V.filmV); V.filmV = null; }   // (the theater's film, in its own frame)
  V.filmHeld = false; V.filmPip = false; V.filmDrag = false;
  if (V.el) { for (const v of V.el.querySelectorAll("video")) letGo(v); V.el.remove(); V.el = null; }
  V.slots = []; V.kv = null;
}
// ── THE THEATER (Dec 2, Laynie: "can the visor support a mp4s audio? if it can also support longer videos, we could add a
// theater mode that takes afvantage of the visors herd mechanic"; "The theater mode should play the videos audio"; "that
// sounds perfect") ──
// The crafter's films play one after another, with their sound at the game's own volume; the 🔊 beside the 👁 mutes them
// for this wearer (kept: MUTE_KEY), and if the browser won't start the sound by itself the film plays silent with the
// button askin' for a click. The film plays in a frame of its own that never says which site it's playin' on: some hosts
// (Bunny Stream's, Dec 2) refuse their films to other sites, and play them to nobody-in-particular. Everybody in the room
// wearin' this very visor watches together: the herd's leader (leaderOf) tells the room which film and how far in, every few
// seconds (visorFilm); the rest follow it (filmFollow), pulled back in step when they drift. Hidden off the room screen, it
// waits. With no trance over it (filmOnly) there are no sessions, and the room's voices are left be.
const MUTE_KEY = "fhc-visor-mute", FILM_DRIFT_S = 1.5;
const filmOnly = () => { if (!V.on) return false; const L = look(); return !!(L.theater && !L.theaterFx); };
export const filmMuted = () => { try { return LS.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } };
// (Dec 2) how loud a film plays is its own, on the Companion's Gear and marks page. It no longer follows the game's volume:
// plenty turn that right down to hush the game's dings, and then heard nothin' from a film.
export const FILM_VOL_DEFAULT = 80;
const filmVol = () => { const p = (ctx && ctx.prefs && ctx.prefs()) || {}, n = p.filmVol == null ? FILM_VOL_DEFAULT : Number(p.filmVol); return Math.max(0, Math.min(1, (Number.isFinite(n) ? n : FILM_VOL_DEFAULT) / 100)); };
// (Dec 27, Laynie: "there are still some margins on the left and right when playing video's via the visor") a film
// fills the visor when that only trims a little off its edges (a fifth at most: a wide film on a wide room), and shows
// whole when fillin' would cut a lot away (a wide film on a square room); the crafter's "whole pictures and films" keeps
// it whole always
function filmFit() {
  const v = V.filmV, fr = V.el && V.el.querySelector("iframe.film"); if (!v || !fr) return;
  const vr = v.videoWidth / v.videoHeight, ar = fr.clientWidth / fr.clientHeight;
  const whole = !!(V.on && V.on.t && V.on.t.fit === "contain");
  const fit = !whole && vr > 0 && ar > 0 && Number.isFinite(vr) && Number.isFinite(ar) && 1 - Math.min(vr, ar) / Math.max(vr, ar) <= 0.2 ? "cover" : "contain";
  if (v.style.objectFit !== fit) v.style.objectFit = fit;
}
function filmStart() {
  const fr = V.el && V.el.querySelector("iframe.film"); if (!fr) return;
  let doc = null; try { doc = fr.contentDocument; } catch (e) { doc = null; }
  if (!doc || !doc.documentElement) return;
  const head = doc.head || doc.documentElement, body = doc.body || doc.documentElement;
  const meta = doc.createElement("meta"); meta.setAttribute("name", "referrer"); meta.setAttribute("content", "no-referrer"); head.appendChild(meta);
  const st = doc.createElement("style"); st.textContent = "html,body{margin:0;height:100%;background:#000;overflow:hidden}video{width:100%;height:100%;object-fit:contain;display:block}"; head.appendChild(st);
  st.textContent += "video{cursor:pointer}";
  const v = doc.createElement("video"); v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto";
  body.appendChild(v); V.filmV = v; V.filmBlocked = false; V.filmBad = {}; V.filmHeard = {}; V.filmHear = null; V.filmHeld = false; V.filmPip = false; V.filmDrag = false;
  v.addEventListener("ended", () => { V.filmHeld = false; filmLoad((V.film ? V.film.i : 0) + 1, 0); });
  v.addEventListener("error", filmErr);
  // (Dec 25) its own controls: the bar kept up to date, a click on the film holds it or lets it go on, a double click fills
  // the screen; held or let go from outside (the little floatin' window's own buttons, the keyboard's media keys) is the
  // same as the ⏯
  for (const k of ["timeupdate", "durationchange", "loadedmetadata"]) v.addEventListener(k, filmBarSync);
  v.addEventListener("loadedmetadata", filmFit);
  v.addEventListener("click", (e) => { e.stopPropagation(); filmHold(!V.filmHeld); });
  v.addEventListener("dblclick", (e) => { e.stopPropagation(); filmFull(); });
  v.addEventListener("pause", () => { if (v.ended || V.filmV !== v || Date.now() - (V.filmQuiet || 0) < 1500 || !v.getAttribute("src")) return; if (!V.filmHeld) filmHold(true); });
  v.addEventListener("play", () => { if (V.filmV === v && V.filmHeld) filmHold(false); });
  v.addEventListener("enterpictureinpicture", () => { V.filmPip = true; filmBarSync(); });
  v.addEventListener("leavepictureinpicture", () => { V.filmPip = false; filmBarSync(); });
  filmLoad(0, 0);
  every(4000, filmTick);
}
function filmLoad(i, at) {
  const v = V.filmV, list = look().films || []; if (!v || !list.length) return;
  const k = ((i % list.length) + list.length) % list.length, emb = !!embedSite(list[k]), url = emb ? list[k] : filmUrl(list[k]);
  V.film = { i: k, embed: emb };
  filmEmbed(emb ? url : "");
  if (emb) {   // (a tube site's own player: the film frame waits, empty)
    quietPause(v);
    if (v.hasAttribute("src")) { v.removeAttribute("src"); try { v.load(); } catch (e) { /* fine */ } }
    if (V.filmPip) { try { v.ownerDocument.exitPictureInPicture(); } catch (e) { /* fine */ } }
    filmBtn(); filmBarSync(); return;
  }
  if (v.getAttribute("src") !== url) v.setAttribute("src", url);
  if (at != null) { try { v.currentTime = at; } catch (e) { /* once it's loaded */ } }
  filmSound(); filmMedia();
  if (V.filmHeld) { try { v.pause(); } catch (e) { /* fine */ } } else filmPlay();
  filmBarSync();
}
// (a pause of the farm's own: off the room screen, a tube player taken over. Not a hold, so the ⏯ isn't told)
function quietPause(v) { if (!v || v.paused) return; V.filmQuiet = Date.now(); try { v.pause(); } catch (e) { /* fine */ } }
function filmPlay() {
  const v = V.filmV; if (!v) return;
  let p = null; try { p = v.play(); } catch (e) { p = null; }
  if (p && typeof p.catch === "function") p.catch(() => {
    if (v.muted || V.filmV !== v) return;
    V.filmBlocked = true; V.filmQuiet = Date.now(); v.muted = true; filmBtn();   // (the browser wants a click first: silent till then)
    try { const q = v.play(); if (q && q.catch) q.catch(() => { /* it'll play on the click */ }); } catch (e) { /* fine */ }
  });
}
function filmSound() { const v = V.filmV; if (!v) return; v.muted = filmMuted() || !!V.filmBlocked; try { v.volume = filmVol(); } catch (e) { /* fine */ } filmBtn(); }
// (Dec 2) a tube site's video, in its own player over the film frame. Fenced in: it can play and go full screen, never
// open windows or take the game's page anywhere. Its sound is its own player's (the 🔊 steps aside for it).
function filmEmbed(url) {
  const el = V.el; if (!el) return;
  const fr = el.querySelector("iframe.film"); let f = el.querySelector("iframe.embed");
  if (fr) fr.style.visibility = url ? "hidden" : "";
  if (!url) { if (f) { f.removeAttribute("src"); f.remove(); } return; }
  if (!f) {
    f = W.document.createElement("iframe"); f.className = "embed";
    f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation");
    f.setAttribute("allow", "autoplay; fullscreen; encrypted-media; picture-in-picture"); f.setAttribute("allowfullscreen", "");
    f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");   // (YouTube won't play to a frame that says nothin' of where it is)
    if (fr) fr.after(f); else el.prepend(f);
  }
  if (f.getAttribute("src") !== url) f.setAttribute("src", url);
}
// ⏭ the next film, for the whole herd wearin' it (anybody in it can move them all on: a tube site's player never says it's done)
function filmNext(e) {
  if (e) e.stopPropagation();
  if (!V.filmV || !V.on) return;
  V.filmHeld = false;
  filmLoad((V.film ? V.film.i : 0) + 1, 0);
  if (herdMates().length && V.film) roomSend("visorFilm", { code: V.on.code, i: V.film.i, t: 0, go: 1 });
}
function filmBtn() {
  const nx = V.el && V.el.querySelector(".nxt"); if (nx) nx.style.display = (look().films || []).length > 1 ? "" : "none";
  const b = V.el && V.el.querySelector(".snd"), v = V.filmV; if (!b) return;
  b.style.display = V.film && V.film.embed ? "none" : "";
  const m = !v || v.muted;
  b.textContent = m ? "🔇" : "🔊"; b.classList.toggle("ask", !!V.filmBlocked);
  b.title = V.filmBlocked ? "Your browser kept the sound off: click for sound" : m ? "Sound off: click to turn it on" : "Sound on: click to mute (just for you)";
  filmBarSync();
}
function filmSndClick(e) {
  e.stopPropagation();
  if (V.filmBlocked) V.filmBlocked = false;   // (this click is what lets the sound start)
  else { try { LS.setItem(MUTE_KEY, filmMuted() ? "0" : "1"); } catch (er) { /* fine */ } }
  filmSound(); filmPlay();
}
function filmErr() {
  if (V.film && V.film.embed) return;   // (the film frame, emptied for a tube site's player)
  const list = look().films || [], k = V.film ? V.film.i : 0;
  if (!V.filmBad[k]) { V.filmBad[k] = true; ctx.toChat("🎬 A film in this visor wouldn't play (" + shortLink(list[k] || "") + ")." + (list.length > 1 ? " On to the next." : ""), "#a67fd4", true); }
  if (list.length > 1 && Object.keys(V.filmBad).length < list.length) later(() => filmLoad(k + 1, 0), 3000);
}
function filmTick() {
  const v = V.filmV; if (!v || !V.on) return;
  const emb = !!(V.film && V.film.embed);   // (a tube site's player runs itself: nothin' here to start or stop)
  if (!emb && offRoom() && !V.filmPip) { quietPause(v); return; }   // (off the room screen: it waits; popped out, it plays on)
  if (!emb && v.paused && !v.ended && !V.filmHeld) filmPlay();
  filmBarSync();
  if (!emb) { try { const fv = filmVol(); if (Math.abs((Number(v.volume) || 0) - fv) > 0.001) v.volume = fv; } catch (e) { /* fine */ } filmListen(); }
  if (herdMates().length && leaderOf() === myMn()) filmTell();
}
// ── NO SOUND COMIN' THROUGH (Dec 2: a friend of Laynie's in Belgium got the picture of an archive.org film and no sound) ──
// Not the country: archive.org sends everybody the same file. Plenty of the films people put up there carry their sound in
// a kind Chrome and Firefox can't play (a disc's Dolby, often), so the picture runs silent there and plays fine in Edge. A
// few seconds into a film playin' out loud, the browser's own count says whether any sound came of it. None, and it's an
// archive.org film: archive.org's own copy of it (its sound in a kind every browser plays) takes over at the same moment,
// and stays the one played for as long as the game's open. Anything else: said once, and the picture goes on.
const FILM_ALT = {};   // a film → the copy of it that plays its sound here
const filmUrl = (u) => FILM_ALT[u] || u;
function noSound(v) {
  if (typeof v.mozHasAudio === "boolean") return !v.mozHasAudio;   // (Firefox)
  if (typeof v.webkitAudioDecodedByteCount === "number") return v.webkitAudioDecodedByteCount === 0;   // (Chrome, Edge, Opera)
  if (v.audioTracks && typeof v.audioTracks.length === "number") return v.audioTracks.length === 0;   // (Safari)
  return false;   // (no way to tell: left be)
}
function filmListen() {
  const v = V.filmV; if (!v || !V.film || V.film.embed || v.muted || v.paused) return;
  const src = v.getAttribute("src") || ""; if (!src || V.filmHeard[src]) return;
  // (only once a few seconds of it have played out loud here: a film joined mid-way, or one just swapped in, has made no sound yet)
  const t = Number(v.currentTime) || 0, b = V.filmHear;
  if (!b || b.src !== src || t < b.t) { V.filmHear = { src, t }; return; }
  if (t - b.t < 3) return;
  V.filmHeard[src] = 1;
  if (!noSound(v)) return;
  const k = V.film.i, orig = (look().films || [])[k] || src;
  const say = () => ctx.toChat("🎬 No sound is comin' through from this film here: it may be a silent one, or its sound is in a kind your browser can't play. The picture goes on.", "#a67fd4", true);
  if (!ARCHIVE_DL.test(src) || FILM_ALT[orig]) { say(); return; }
  archiveAlt(src).then((alt) => {
    if (!alt) { say(); return; }
    FILM_ALT[orig] = alt;
    if (V.filmV !== v || !V.film || V.film.i !== k) return;   // (moved on meanwhile: it's ready for next time round)
    const t = Number(v.currentTime) || 0;
    v.setAttribute("src", alt); try { v.currentTime = t; } catch (e) { /* once it's loaded */ }
    filmSound(); filmPlay();
    ctx.toChat("🎬 This film's sound wouldn't play in your browser, so you're watchin' archive.org's own copy of it now, sound and all.", "#a67fd4", true);
  });
}
// ── ONE SWITCH FOR ALL OF IT (Dec 2, Laynie: "could we make a quick toggle that fully enables the settings the visor needs to
// do movies and theater mode?"; "sounds good to me") ──
// On: every visor switch on, the trance's sounds on (no askin'), a film's sound unmuted and loud enough, and this very click
// taken as the browser's go-ahead for a film held silent. What they had is kept, so off puts it back (only what they haven't
// changed since). The switches hardcore holds stay as they were. LSCG's own settings are LSCG's: only said, never touched.
export const READY_PREFS = { noVisor: false, noTrance: false, noAfter: false, noEyes: false, noVisorEmotes: false, tranceSound: true, tranceSoundAsked: true };
const READY_KEY = "fhc-visor-ready";
export const visorReadyOn = () => { try { return !!LS.getItem(READY_KEY); } catch (e) { return false; } };
export function visorReady(on, prefs, set, locked) {
  const P = prefs || {}, isLocked = locked || (() => false);
  if (on) {
    const had = { mute: filmMuted() ? 1 : 0, filmVol: P.filmVol == null ? null : P.filmVol };
    for (const k of Object.keys(READY_PREFS)) had[k] = P[k] == null ? null : P[k];
    try { LS.setItem(READY_KEY, JSON.stringify(had)); LS.removeItem(MUTE_KEY); } catch (e) { /* fine */ }
    for (const [k, v] of Object.entries(READY_PREFS)) if (!!P[k] !== v && !isLocked(k)) set(k, v);
    const fv = P.filmVol == null ? FILM_VOL_DEFAULT : Number(P.filmVol);
    if (!(fv >= 30)) set("filmVol", FILM_VOL_DEFAULT);
    if (V.filmBlocked) { V.filmBlocked = false; filmPlay(); }   // (this click is what lets the sound start)
  } else {
    let had = null; try { had = JSON.parse(LS.getItem(READY_KEY)); } catch (e) { had = null; }
    try { LS.removeItem(READY_KEY); } catch (e) { /* fine */ }
    if (had && typeof had === "object") {
      for (const [k, v] of Object.entries(READY_PREFS)) if (k in had && !!P[k] === v && !!had[k] !== v && !isLocked(k)) set(k, had[k] == null ? undefined : had[k]);
      if (had.filmVol != null && Number(P.filmVol) === FILM_VOL_DEFAULT) set("filmVol", had.filmVol);
      if (had.mute) { try { LS.setItem(MUTE_KEY, "1"); } catch (e) { /* fine */ } }
    }
  }
  if (V.filmV) filmSound();
}
// what the browser itself says about startin' a film's sound (only Firefox says, so far); "" when it's fine, null when it won't say
export function autoplayWord() {
  try {
    const n = W.navigator;
    if (!n || typeof n.getAutoplayPolicy !== "function") return null;
    const p = n.getAutoplayPolicy("mediaelement");
    if (p === "allowed") return "";
    return "Your browser holds a film's sound back here till you click its 🔊. To skip that: click the icon left of the address bar › Autoplay › Allow Audio and Video.";
  } catch (e) { return null; }
}
function filmTell() { const v = V.filmV; if (!v || !V.film || !V.on) return; roomSend("visorFilm", Object.assign({ code: V.on.code, i: V.film.i, t: V.film.embed ? 0 : Math.round((Number(v.currentTime) || 0) * 10) / 10 }, V.filmHeld ? { p: 1 } : {})); }
// the herd's leader says where the film is: this one follows (only the leader's word, only for this very visor; and
// anybody's ⏭ in it, go)
function filmFollow(m) {
  const v = V.filmV; if (!v || !V.on || m.code !== V.on.code || m.from === myMn() || (m.from !== leaderOf() && !m.go)) return;
  const list = look().films || [], i = Math.max(0, Math.min(list.length - 1, Number(m.i) || 0)), t = Math.max(0, Number(m.t) || 0) + 0.3;   // (+ the moment it took to get here)
  const held = !!m.p;   // (held, Dec 25: everybody wearin' it here is held together)
  if (!V.film || V.film.i !== i) { V.filmHeld = held; filmLoad(i, embedSite(list[i]) ? 0 : (held ? t - 0.3 : t)); return; }
  if (V.film.embed) return;   // (a tube site's player: only which film is kept in step)
  const at = held ? t - 0.3 : t;   // (held, it isn't movin' on while the word comes)
  if (Math.abs((Number(v.currentTime) || 0) - at) > (m.go || held ? 0.25 : FILM_DRIFT_S)) { try { v.currentTime = at; } catch (e) { /* fine */ } }
  V.filmHeld = held;
  if (held && !v.paused) { try { v.pause(); } catch (e) { /* fine */ } }
  else if (v.paused && (!offRoom() || V.filmPip)) filmPlay();
  filmBarSync();
}
// ── THE FILM'S OWN CONTROLS (Dec 25, Laynie: "is there a way we can improve the players for the videos without them? pause
// and play, drag to skip? more support for picture in picture modes?") ──
// A film straight from its file has no player of its own: these are its. ⏯ holds it or lets it go on (a click on the film
// too), the bar shows how far in and takes a drag to skip, ⛶ fills the screen with it (a double click too), ⧉ pops it out
// into a little window of its own floatin' over everything, which plays on off the room screen. The floatin' window's own
// buttons and the keyboard's media keys work it as well. Holdin' and skippin' are the herd's, like ⏭: everybody wearin'
// this visor here is held, let go and moved together. A visor that's locked on (hardcore's sessions owed, a drone's shift)
// can't be held: the film plays on. A tube site's player has all this of its own: the bar steps aside for it.
const clock = (s) => { s = Math.max(0, Math.floor(Number(s) || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, "0"); return h ? h + ":" + String(m).padStart(2, "0") + ":" + x : m + ":" + x; };
const filmLen = () => { const v = V.filmV, d = v ? Number(v.duration) : NaN; return Number.isFinite(d) && d > 0 ? d : 0; };
const pipCan = () => { const v = V.filmV, d = v && v.ownerDocument; return !!(v && typeof v.requestPictureInPicture === "function" && d && d.pictureInPictureEnabled !== false); };
const filmToRoom = (extra) => { const v = V.filmV; if (!v || !V.on || !V.film || !herdMates().length) return; roomSend("visorFilm", Object.assign({ code: V.on.code, i: V.film.i, t: Math.round((Number(v.currentTime) || 0) * 10) / 10, go: 1 }, V.filmHeld ? { p: 1 } : {}, extra || {})); };
function filmBar(add) {
  const bar = add("div", "bar");
  bar.innerHTML = "<button type='button' class='pp'>⏸</button><span class='tm'>0:00</span><input type='range' class='sk' min='0' max='0' step='0.1' value='0' aria-label='How far in'>" +
    "<button type='button' class='fs' title='Fill the screen with it (Esc, or a double click, to come back)'>⛶</button><button type='button' class='pip'>⧉</button>";
  bar.querySelector(".pp").addEventListener("click", (e) => { e.stopPropagation(); filmHold(!V.filmHeld); });
  const sk = bar.querySelector(".sk"), tm = bar.querySelector(".tm");
  sk.addEventListener("input", (e) => { e.stopPropagation(); V.filmDrag = true; tm.textContent = clock(sk.value) + " / " + clock(filmLen()); });
  sk.addEventListener("change", (e) => { e.stopPropagation(); V.filmDrag = false; filmSeek(Number(sk.value)); });
  bar.querySelector(".fs").addEventListener("click", filmFull);
  bar.querySelector(".pip").addEventListener("click", filmPip);
  for (const k of ["mousedown", "keydown", "keyup", "wheel"]) bar.addEventListener(k, (e) => e.stopPropagation());   // (the game never gets these)
}
function filmBarSync() {
  const bar = V.el && V.el.querySelector(".bar"), v = V.filmV; if (!bar || !v) return;
  bar.style.display = V.film && V.film.embed ? "none" : "";
  const pp = bar.querySelector(".pp"), lk = !V.filmHeld && visorLocked(), herd = herdMates().length ? " (everybody wearin' this visor here too)" : "";
  pp.textContent = V.filmHeld ? "▶" : "⏸"; pp.classList.toggle("locked", lk);
  pp.title = V.filmHeld ? "Play" + herd : lk ? "Locked on: the film plays on" : "Pause" + herd;
  const len = filmLen(), sk = bar.querySelector(".sk"), tm = bar.querySelector(".tm");
  if (!V.filmDrag) { sk.max = String(len); sk.value = String(Math.min(len, Number(v.currentTime) || 0)); sk.disabled = !len; tm.textContent = clock(v.currentTime) + (len ? " / " + clock(len) : ""); }
  sk.title = len ? "Drag to skip" + herd : "";
  const pip = bar.querySelector(".pip"); pip.classList.toggle("on", !!V.filmPip);
  pip.title = V.filmPip ? "Back into the visor" : pipCan() ? "Pop it out: a little window of its own, floatin' over everything (it plays on off the room screen too)" : "Picture-in-picture: your browser's own";
}
function filmHold(h, fromHerd) {
  const v = V.filmV; if (!v || !V.on || (V.film && V.film.embed)) return;
  if (h && !fromHerd && visorLocked()) {
    ctx.toChat("🔒 The visor's locked on: the film plays on (" + owedText() + "). Your safeword always ends it.", "#a67fd4", true);
    if (v.paused) filmPlay();
    return;
  }
  V.filmHeld = !!h;
  if (h) { try { v.pause(); } catch (e) { /* fine */ } } else filmPlay();
  filmBarSync();
  if (!fromHerd) filmToRoom(h ? { p: 1 } : null);
}
function filmSeek(t) {
  const v = V.filmV; if (!v || !V.on || !V.film || V.film.embed) return;
  const len = filmLen(); t = Math.max(0, len ? Math.min(len - 0.5, Number(t) || 0) : Number(t) || 0);
  try { v.currentTime = t; } catch (e) { /* once it's loaded */ }
  filmBarSync(); filmToRoom();
}
function filmFull(e) {
  if (e) e.stopPropagation();
  const d = W.document, el = V.el; if (!el) return;
  try {
    if (d.fullscreenElement === el) { const p = d.exitFullscreen(); if (p && p.catch) p.catch(() => { /* fine */ }); return; }
    if (typeof el.requestFullscreen !== "function") { ctx.toChat("🎬 This browser won't fill the screen with it.", "#a67fd4", true); return; }
    const p = el.requestFullscreen(); if (p && p.catch) p.catch(() => { /* fine */ });
  } catch (er) { /* fine */ }
}
function filmPip(e) {
  if (e) e.stopPropagation();
  const v = V.filmV; if (!v || (V.film && V.film.embed)) return;
  const d = v.ownerDocument;
  if (V.filmPip || (d && d.pictureInPictureElement === v)) { try { const p = d.exitPictureInPicture(); if (p && p.catch) p.catch(() => { /* fine */ }); } catch (er) { /* fine */ } return; }
  if (!pipCan()) { ctx.toChat("🎬 This browser pops films out its own way: hover the film for its little pop-out button (in Firefox, or press Ctrl+Shift+] there).", "#a67fd4", true); return; }
  try { const p = v.requestPictureInPicture(); if (p && p.catch) p.catch(() => ctx.toChat("🎬 The browser wouldn't pop the film out just then: try again once it's playin'.", "#a67fd4", true)); } catch (er) { /* fine */ }
}
// the browser's own media controls (the floatin' window's buttons, the keyboard's media keys, the phone's lock screen)
function filmMedia() {
  const v = V.filmV; if (!v || !V.film) return;
  const list = look().films || [], wv = wornVisor(), src = String(list[V.film.i] || "");
  let name = ""; try { name = decodeURIComponent(src.split(/[?#]/)[0].split("/").pop() || "").replace(/\.(mp4|webm|m4v|mov)$/i, "").replace(/[_+]/g, " ").slice(0, 60); } catch (e) { name = ""; }
  const title = (name && !/^play_\d+p$/i.test(name) ? name : "Film " + (V.film.i + 1)) + (list.length > 1 ? " (" + (V.film.i + 1) + " of " + list.length + ")" : "");
  V.filmMS = [];
  for (const w of [v.ownerDocument && v.ownerDocument.defaultView, W]) {
    const ms = w && w.navigator && w.navigator.mediaSession; if (!ms || typeof ms.setActionHandler !== "function" || V.filmMS.includes(ms)) continue;
    V.filmMS.push(ms);
    const set = (a, f) => { try { ms.setActionHandler(a, f); } catch (e) { /* not in this browser */ } };
    set("play", () => filmHold(false)); set("pause", () => filmHold(true));
    set("seekbackward", (x) => filmSeek((Number(V.filmV && V.filmV.currentTime) || 0) - ((x && x.seekOffset) || 10)));
    set("seekforward", (x) => filmSeek((Number(V.filmV && V.filmV.currentTime) || 0) + ((x && x.seekOffset) || 10)));
    set("seekto", (x) => { if (x && Number.isFinite(x.seekTime)) filmSeek(x.seekTime); });
    set("nexttrack", list.length > 1 ? () => filmNext() : null);
    try { if (typeof w.MediaMetadata === "function") ms.metadata = new w.MediaMetadata({ title, artist: wv ? wv.item : "The visor's theater" }); } catch (e) { /* fine */ }
  }
}
function filmMediaOff() {
  for (const ms of V.filmMS || []) {
    for (const a of ["play", "pause", "seekbackward", "seekforward", "seekto", "nexttrack"]) { try { ms.setActionHandler(a, null); } catch (e) { /* fine */ } }
    try { ms.metadata = null; } catch (e) { /* fine */ }
  }
  V.filmMS = [];
}
const later = (f, ms) => { V.timers.push(setTimeout(() => { try { f(); } catch (e) { console.warn("[Farmhand Companion] visor:", e); } }, ms)); };
const every = (ms, f) => { V.ivs.push(setInterval(() => { try { if (V.el) f(); } catch (e) { /* fine */ } }, ms)); };
function css() {
  const d = W.document; if (d.getElementById("fhc-visor-css")) return;
  const s = d.createElement("style"); s.id = "fhc-visor-css";
  s.textContent = "#fhc-visor{position:fixed;z-index:" + ROOM_Z + ";overflow:hidden;background:radial-gradient(ellipse at 50% 55%,#1b0f26 0%,#0b0610 55%,#050307 100%);pointer-events:auto}" +
    "#fhc-visor>*{position:absolute;pointer-events:none}" +
    "#fhc-visor .pic{left:0;top:0;width:100%;height:100%;opacity:0;transition:opacity 5s ease-in-out;-webkit-mask-image:radial-gradient(ellipse at center,#000 35%,rgba(0,0,0,.15) 100%);mask-image:radial-gradient(ellipse at center,#000 35%,rgba(0,0,0,.15) 100%)}" +
    "#fhc-visor .body,#fhc-visor .spin,#fhc-visor .spinO,#fhc-visor .kalei,#fhc-visor .eyes{left:0;top:0;width:100%;height:100%}" +
    // the room's side (Nov 26): somebody else's visor, peeked into
    "#fhc-peek{position:fixed;z-index:9993;width:280px;background:#120a19;border:1px solid rgba(198,139,230,.55);border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.6);color:#ecd9f6;font:13px system-ui,sans-serif;overflow:hidden}" +
    "#fhc-peek .hd{display:flex;justify-content:space-between;align-items:center;padding:5px 8px;background:rgba(60,30,80,.6)}#fhc-peek .hd button{background:none;border:0;color:#ecd9f6;cursor:pointer;font-size:14px}" +
    "#fhc-peek .st{position:relative;height:300px;overflow:hidden;background:radial-gradient(ellipse at 50% 55%,#1b0f26 0%,#0b0610 55%,#050307 100%)}#fhc-peek .st>*{position:absolute}" +
    "#fhc-peek .pic{left:0;top:0;width:100%;height:100%;object-fit:cover;opacity:.35}#fhc-peek canvas{left:0;top:0;width:100%;height:100%}" +
    "#fhc-peek .film{left:0;top:0;width:100%;height:100%;object-fit:contain;border:0;background:#000}" +
    "#fhc-peek .tube{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:0 14px;box-sizing:border-box}" +
    "#fhc-peek .tube button{background:rgba(120,70,160,.7);border:1px solid rgba(198,139,230,.6);color:#ecd9f6;border-radius:6px;padding:5px 12px;cursor:pointer}" +
    "#fhc-peek .w{left:0;right:0;top:40%;text-align:center;font:600 1.1rem Georgia,serif;color:#f6e2ff;text-shadow:0 0 10px rgba(200,140,240,.7);opacity:0;animation:fhcSub 900ms ease-in-out forwards}" +
    "#fhc-peek .ln{left:6px;right:6px;bottom:6px;font:italic 12px Georgia,serif;color:rgba(232,200,250,.9);text-shadow:0 0 4px #000}" +
    "#fhc-peek .dp{right:6px;top:6px;font:600 11px system-ui,sans-serif;color:#f2c6ea}" +
    "#fhc-peek .fd{display:flex;gap:4px;padding:6px}#fhc-peek .fd input{flex:1;min-width:0;background:#0d0812;border:1px solid #45354f;border-radius:5px;color:#ecd9f6;padding:3px 6px}#fhc-peek .fd button{background:#2b1d38;border:1px solid #45354f;border-radius:5px;color:#ecd9f6;cursor:pointer}" +
    "#fhc-peek .nt{padding:0 8px 6px;color:#a993b6;font-size:11px}" +
    "#fhc-visor .body.aura{animation:fhcAura 5s ease-in-out infinite}" +
    "#fhc-visor.warp>.pic,#fhc-visor.warp>.spin,#fhc-visor.warp>.kalei,#fhc-visor.warp>.kaleiC{filter:url(#fhc-warpf)}" +
    "#fhc-visor .kaleiC{left:0;top:0;width:100%;height:100%;opacity:0;transition:opacity 3s;animation:fhcSpin 40s linear infinite}#fhc-visor.calm .kaleiC{animation:none}" +
    "#fhc-visor .kaleiC .wedge{position:absolute;left:50%;top:calc(50% - var(--R,700px) / 2);width:var(--R,700px);height:var(--R,700px);transform-origin:0 50%;overflow:hidden;clip-path:polygon(0 50%,86.6% 0,100% 0,100% 100%,86.6% 100%)}" +
    "#fhc-visor .kaleiC .wedge img{display:block;width:100%;height:100%;object-fit:cover}" +
    "#fhc-visor .sub{font:600 1.7rem Georgia,serif;color:#f6e2ff;letter-spacing:.06em;text-shadow:0 0 12px rgba(200,140,240,.7);opacity:0;white-space:nowrap;animation:fhcSub var(--ms,800ms) ease-in-out forwards}" +
    "#fhc-visor.calm .sub{animation:fhcSubCalm 9s linear forwards}" +
    "#fhc-visor .face{right:4%;top:4%;border-radius:50%;border:2px solid rgba(240,190,240,.55);box-shadow:0 0 24px rgba(220,140,240,.55),inset 0 0 18px rgba(20,8,30,.8);background:#120818;animation:fhcFace 9s ease-in-out infinite}" +
    "#fhc-visor .crowd{left:0;right:0;bottom:0;height:30%;opacity:.95}#fhc-visor .crowd svg{width:100%;height:100%}" +
    "#fhc-visor .vig{left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 50%,transparent var(--in,45%),rgba(5,2,8,.92) 100%);transition:background 3s;animation:fhcVig 10s ease-in-out infinite}" +
    "#fhc-visor .bloom{left:0;top:0;width:100%;height:100%;opacity:0;background:radial-gradient(ellipse at center,rgba(255,180,225,.38),rgba(240,140,210,.18) 60%,transparent 85%);transition:opacity 2.5s ease-in-out}" +
    // (Dec 1) the pendant, swingin' slow from the top, and the breathin' guide: a ring that grows for four seconds as they
    // breathe in, holds, and shrinks for five as they breathe out (six breaths a minute)
    "#fhc-visor .pend{left:50%;top:0;width:0;height:44%;transform-origin:50% 0;animation:fhcSwing 3s ease-in-out infinite alternate}" +   // (swingin' just above the middle, where the guide's words are)
    "#fhc-visor .pend i{position:absolute;left:-1px;top:0;width:2px;height:calc(100% - 44px);background:linear-gradient(rgba(202,165,106,.2),rgba(240,217,160,.85))}" +
    "#fhc-visor .pend b{position:absolute;left:-22px;bottom:0;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6d8,#e0b45a 45%,#8a6424 100%);box-shadow:0 0 18px rgba(255,210,140,.55),inset 0 0 6px rgba(80,50,10,.6)}" +
    "#fhc-visor .pend b::after{content:'';position:absolute;inset:9px;border-radius:50%;border:1px solid rgba(110,70,20,.55);background:conic-gradient(from 0deg,rgba(255,240,200,.1),rgba(120,80,30,.25),rgba(255,240,200,.1))}" +
    "#fhc-visor.calm .pend{animation:fhcSwingCalm 5s ease-in-out infinite alternate}" +
    "#fhc-visor .guide{left:50%;top:50%;width:min(38%,300px);aspect-ratio:1;transform:translate(-50%,-50%) scale(.55);border-radius:50%;border:2px solid rgba(220,170,245,.55);box-shadow:inset 0 0 40px rgba(200,140,240,.22),0 0 30px rgba(200,140,240,.22);animation:fhcBreathe 10s ease-in-out infinite}" +
    // (its words beside the ring, not in it, so they keep their size while it breathes: Laynie, Dec 1, "the words, breath
    // in and breath out are super tiny")
    "#fhc-visor .guideW{left:50%;top:50%;width:min(70%,460px);height:0;transform:translateX(-50%)}" +
    "#fhc-visor .guideW span{position:absolute;left:0;right:0;top:0;transform:translateY(-50%);text-align:center;font:italic 600 clamp(20px,4.4vmin,40px) Georgia,serif;color:rgba(244,222,255,.92);text-shadow:0 0 12px rgba(120,60,160,.95),0 0 3px rgba(40,10,60,.9);opacity:0}" +
    "#fhc-visor .guideW .in{animation:fhcBreatheIn 10s ease-in-out infinite}#fhc-visor .guideW .out{animation:fhcBreatheOut 10s ease-in-out infinite}" +
    // (Dec 1, Laynie: "wouldnt it be better for hand made suggestions to show up in the visor trance, as floating words
    // over the top?": the crafter's own suggestions, risin' slow over everything, long enough to read, never a flash)
    "#fhc-visor .sugg{left:8%;right:8%;top:67%;text-align:center;font:italic 600 clamp(20px,4vmin,38px) Georgia,serif;color:#fbeaff;text-shadow:0 0 16px rgba(200,120,240,.95),0 0 4px rgba(60,20,80,.95);opacity:0;animation:fhcSugg 11s ease-in-out forwards}" +
    "#fhc-visor.calm .sugg{animation-name:fhcSuggCalm}" +
    "@keyframes fhcSugg{0%{opacity:0;transform:translateY(0)}15%{opacity:var(--so,.92)}72%{opacity:var(--so,.92)}100%{opacity:0;transform:translateY(-9vh)}}@keyframes fhcSuggCalm{0%{opacity:0}15%{opacity:var(--so,.92)}72%{opacity:var(--so,.92)}100%{opacity:0}}" +
    "@keyframes fhcSwing{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}@keyframes fhcSwingCalm{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}" +
    "@keyframes fhcBreathe{0%{transform:translate(-50%,-50%) scale(.55)}40%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1)}100%{transform:translate(-50%,-50%) scale(.55)}}" +
    "@keyframes fhcBreatheIn{0%{opacity:0}8%{opacity:1}34%{opacity:1}42%{opacity:0}100%{opacity:0}}@keyframes fhcBreatheOut{0%,46%{opacity:0}54%{opacity:1}90%{opacity:1}98%,100%{opacity:0}}" +
    "#fhc-visor .meter{right:14px;bottom:14px;width:40px;height:40px;border-radius:50%;border:2px solid rgba(198,139,230,.6);overflow:hidden;background:rgba(20,10,28,.6)}" +
    "#fhc-visor .meter i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(#f2aad6,#9b5bd0);transition:height 2s}" +
    "#fhc-visor .meter b{position:absolute;left:0;top:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:600 11px system-ui,sans-serif;color:#fff}" +
    "#fhc-visor .float{white-space:nowrap;font:italic 15px Georgia,serif;color:rgba(225,200,240,.55);animation:fhcFloat var(--dur,15s) linear forwards}" +
    "#fhc-visor .wave{transform:translateX(-50%);font:600 1.15rem Georgia,serif;color:#f4dcff;text-shadow:0 0 10px rgba(200,140,240,.8);white-space:nowrap;opacity:0;animation:fhcWaveIn 7s ease-in-out forwards}" +
    "#fhc-visor .wave span{display:inline-block;animation:fhcBob 2.4s ease-in-out infinite}" +
    "#fhc-visor .puff{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle,rgba(255,235,250,.55),rgba(255,200,240,0) 70%);animation:fhcPuff 2.4s ease-out forwards}" +
    "#fhc-visor .ripple{width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:2px solid rgba(220,170,245,.4);animation:fhcRipple 7s ease-out forwards}" +
    "#fhc-visor .mote{font-size:14px;color:rgba(250,190,230,.6);animation:fhcRise var(--dur,14s) linear forwards}" +
    "#fhc-visor.calm .float,#fhc-visor.calm .mote,#fhc-visor.calm .ripple{animation-duration:30s}#fhc-visor.calm .face,#fhc-visor.calm .vig,#fhc-visor.calm .body.aura{animation:none}" +
    "#fhc-visor .icon{left:10px;bottom:10px;width:30px;height:30px;border-radius:50%;border:1px solid rgba(198,139,230,.55);background:rgba(30,16,40,.75);color:#ecd9f6;font-size:15px;line-height:28px;text-align:center;cursor:pointer;padding:0;opacity:.7;pointer-events:auto;z-index:5}" +
    "#fhc-visor .icon:hover{opacity:1}#fhc-visor .icon.locked{border-color:#7a5b33;cursor:not-allowed}" +
    // (Dec 2) the theater: the film filling it, and its sound button beside the 👁
    "#fhc-visor .film{left:0;top:0;width:100%;height:100%;border:0;background:#000;pointer-events:auto}#fhc-visor.calm .film{opacity:.75}" +
    // (Dec 25) the film's own controls along the bottom: faint till the mouse comes near
    "#fhc-visor .bar{left:118px;right:10px;bottom:10px;height:30px;display:flex;align-items:center;gap:6px;padding:0 8px;box-sizing:border-box;border-radius:15px;border:1px solid rgba(198,139,230,.55);background:rgba(30,16,40,.75);color:#ecd9f6;font:12px system-ui,sans-serif;opacity:.45;transition:opacity .4s;pointer-events:auto;z-index:5}" +
    "#fhc-visor .bar:hover,#fhc-visor .bar:focus-within{opacity:1}#fhc-visor .bar button{background:none;border:0;color:#ecd9f6;font-size:14px;cursor:pointer;padding:0 2px;line-height:28px}" +
    "#fhc-visor .bar button.locked{opacity:.4;cursor:not-allowed}#fhc-visor .bar button.on{color:#f2c6ea;text-shadow:0 0 6px rgba(240,170,220,.9)}" +
    "#fhc-visor .bar .tm{white-space:nowrap;font-variant-numeric:tabular-nums;opacity:.85}#fhc-visor .bar .sk{flex:1;min-width:40px;accent-color:#c68be6;cursor:pointer;margin:0}" +
    "#fhc-visor:fullscreen .bar{left:118px;bottom:14px}#fhc-visor:fullscreen{background:#000}" +
    // (a tube site's own player: it takes clicks, for its play button)
    "#fhc-visor .embed{left:0;top:0;width:100%;height:100%;border:0;background:#000;pointer-events:auto}#fhc-visor.calm .embed{opacity:.75}" +
    "#fhc-visor .nxt{left:82px;bottom:10px;width:30px;height:30px;border-radius:50%;border:1px solid rgba(198,139,230,.55);background:rgba(30,16,40,.75);color:#ecd9f6;font-size:13px;line-height:28px;text-align:center;cursor:pointer;padding:0;opacity:.7;pointer-events:auto;z-index:5}#fhc-visor .nxt:hover{opacity:1}" +
    "#fhc-visor .snd{left:46px;bottom:10px;width:30px;height:30px;border-radius:50%;border:1px solid rgba(198,139,230,.55);background:rgba(30,16,40,.75);color:#ecd9f6;font-size:14px;line-height:28px;text-align:center;cursor:pointer;padding:0;opacity:.7;pointer-events:auto;z-index:5}" +
    "#fhc-visor .snd:hover{opacity:1}#fhc-visor .snd.ask{opacity:1;border-color:#e8b86a;animation:fhcSndAsk 2s ease-in-out infinite}@keyframes fhcSndAsk{50%{box-shadow:0 0 10px rgba(232,184,106,.8)}}" +
    "#fhc-visor-on{position:fixed;z-index:" + (ROOM_Z + 1) + ";width:30px;height:30px;border-radius:50%;border:1px solid rgba(198,139,230,.4);background:rgba(30,16,40,.55);color:#ecd9f6;font-size:15px;line-height:28px;text-align:center;cursor:pointer;padding:0;opacity:.45}" +
    "#fhc-visor-on:hover{opacity:.95}" +
    "#fhc-visor-wm{position:fixed;z-index:9994;pointer-events:none;opacity:.07;animation:fhcSpin 80s linear infinite}#fhc-visor-wm.calm{animation:none}" +
    "#TextAreaChatLog .fhc-vfade{opacity:.28;transition:opacity 3s}" +
    // the afterimage: a faint spiral at the edges of the ordinary screen, and the odd word driftin' by
    "#fhc-visor-after{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9990;pointer-events:none;overflow:hidden;transition:opacity 4s;-webkit-mask-image:radial-gradient(ellipse at center,transparent 50%,#000 95%);mask-image:radial-gradient(ellipse at center,transparent 50%,#000 95%)}" +
    "#fhc-visor-after img{position:absolute;left:50%;top:50%;width:160vmax;height:160vmax;margin:-80vmax 0 0 -80vmax;opacity:.16;animation:fhcSpin 120s linear infinite}#fhc-visor-after.calm img{animation:none}" +
    "#fhc-visor-after .aw{position:absolute;font:600 1.2rem Georgia,serif;color:#f6e2ff;text-shadow:0 0 10px rgba(200,140,240,.7);opacity:0;max-width:40vw;animation:fhcAfterWord 7s ease-in-out forwards}" +
    "#fhc-visor-after.calm .aw{animation-name:fhcAfterWordCalm}" +
    "@keyframes fhcAfterWord{0%{opacity:0;transform:translateY(0)}30%{opacity:.35}70%{opacity:.25}100%{opacity:0;transform:translateY(-6vh)}}" +
    "@keyframes fhcAfterWordCalm{0%{opacity:0}30%{opacity:.3}70%{opacity:.25}100%{opacity:0}}" +
    "@keyframes fhcSub{0%{opacity:0}45%{opacity:var(--op,.45)}100%{opacity:0}}" +
    "@keyframes fhcSubCalm{0%{opacity:0;transform:translateY(0)}20%{opacity:.35}80%{opacity:.25}100%{opacity:0;transform:translateY(-10vh)}}" +
    "@keyframes fhcSpin{to{transform:rotate(360deg)}}" +
    "@keyframes fhcAura{0%,100%{filter:drop-shadow(0 0 14px rgba(255,150,220,.5)) drop-shadow(0 0 30px rgba(200,120,240,.3))}50%{filter:drop-shadow(0 0 26px rgba(255,150,220,.85)) drop-shadow(0 0 56px rgba(200,120,240,.55))}}" +
    "@keyframes fhcFace{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}" +
    "@keyframes fhcVig{0%,100%{filter:brightness(1)}50%{filter:brightness(1.15)}}" +
    "@keyframes fhcFloat{0%{transform:translateX(0);opacity:0}10%{opacity:1}85%{opacity:.8}100%{transform:translateX(calc(-1 * var(--dx)));opacity:0}}" +
    "@keyframes fhcBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}" +
    "@keyframes fhcWaveIn{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}" +
    "@keyframes fhcPuff{0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:.8}100%{transform:translate(-40px,-50px) scale(2.2);opacity:0}}" +
    "@keyframes fhcRipple{0%{transform:scale(.3);opacity:0}15%{opacity:.6}100%{transform:scale(18);opacity:0}}" +
    "@keyframes fhcRise{0%{transform:translateY(0) translateX(0);opacity:0}15%{opacity:.8}100%{transform:translateY(-70vh) translateX(var(--sway,20px));opacity:0}}";
  d.head.appendChild(s);
}
// the meltin' warp: a slow wobble through the pictures and the spiral behind (never the body, never the words)
const WARP_SVG = "<svg width='0' height='0' style='position:absolute'><filter id='fhc-warpf'><feTurbulence type='fractalNoise' baseFrequency='0.008 0.012' numOctaves='2' seed='3'>" +
  "<animate attributeName='baseFrequency' dur='24s' values='0.008 0.012;0.012 0.008;0.008 0.012' repeatCount='indefinite'/></feTurbulence><feDisplacementMap in='SourceGraphic' scale='14'/></filter></svg>";
function build() {
  const d = W.document; if (!d || !d.body) return;
  css();
  const t = V.on.t, L = look(), calm = calmNow(), el = d.createElement("div"); el.id = "fhc-visor";
  el.classList.toggle("calm", calm); el.classList.toggle("warp", L.fx.includes("warp"));
  el.style.setProperty("--ms", t.wordMs + "ms"); el.style.setProperty("--op", String(t.wordOp));
  const add = (tag, cls) => { const x = d.createElement(tag); x.className = cls; el.appendChild(x); return x; };
  if (L.fx.includes("warp")) el.insertAdjacentHTML("beforeend", WARP_SVG);
  // THE THEATER (Dec 2): the film at the back of everything (in a frame of its own: filmStart). With no trance over it,
  // that and the two buttons are all there is: no spiral, no pictures, no body, no words, no sessions.
  if (L.theater) add("iframe", "film").setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
  if (L.theater && !L.theaterFx) {
    const b0 = add("button", "icon"); b0.type = "button"; b0.addEventListener("click", iconClick);
    const s0 = add("button", "snd"); s0.type = "button"; s0.addEventListener("click", filmSndClick);
    const n0 = add("button", "nxt"); n0.type = "button"; n0.textContent = "⏭"; n0.title = "The next film (for everybody wearin' this visor here)"; n0.addEventListener("click", filmNext);
    filmBar(add);
    el.addEventListener("mousedown", (e) => e.stopPropagation()); el.addEventListener("click", (e) => { if (e.target === el) e.stopPropagation(); });
    d.body.appendChild(el); V.el = el; keepAbove(el); place(); icon(); filmStart();
    return;
  }
  if (L.theater) V.slots = [];
  else V.slots = [0, 1].map(() => { const p = add("img", "pic"); p.alt = ""; p.style.objectFit = t.fit; p.referrerPolicy = "no-referrer"; if (L.fx.includes("kalei")) p.style.visibility = "hidden"; return p; });
  if (L.fx.includes("kalei") && !L.theater) {   // (no kaleidoscope over a film: there are no pictures to fold)
    // the kaleidoscope, two ways: six folded copies of the picture itself (so a GIF keeps movin' in every one), and a
    // drawin' of the video's frames for a video (six videos playin' at once would be too heavy)
    add("canvas", "kalei");
    const kc = add("div", "kaleiC");
    for (let k = 0; k < 6; k++) { const w = d.createElement("div"); w.className = "wedge"; w.style.transform = "rotate(" + k * 60 + "deg)" + (k % 2 ? " scaleY(-1)" : ""); const im = d.createElement("img"); im.alt = ""; im.referrerPolicy = "no-referrer"; w.appendChild(im); kc.appendChild(w); }
  }
  if (L.spiral !== "none" && L.place !== "over") add("canvas", "spin");
  const cv = add("canvas", "body"); if (L.fx.includes("aura")) cv.classList.add("aura");
  if (t.show === "eyes") add("canvas", "eyes");   // (the crafter's face in the middle of the spiral, faint, over them: watchin')
  if (L.spiral !== "none" && L.place !== "behind") add("canvas", "spinO");
  if (L.fx.includes("crowd")) add("div", "crowd").innerHTML = crowdSvg();
  if (L.fx.includes("tunnel")) add("div", "vig");
  if (L.fx.includes("bloom")) add("div", "bloom");
  if (L.fx.includes("guide")) { add("div", "guide"); add("div", "guideW").innerHTML = "<span class=\"in\">breathe in…</span><span class=\"out\">and out…</span>"; }
  if (L.fx.includes("pendant")) add("div", "pend").innerHTML = "<i></i><b></b>";
  if (L.fx.includes("face")) add("canvas", "face");
  if (L.fx.includes("meter")) add("div", "meter").innerHTML = "<i></i><b>0</b>";
  const b = add("button", "icon"); b.type = "button"; b.addEventListener("click", iconClick);
  if (L.theater) {
    const s0 = add("button", "snd"); s0.type = "button"; s0.addEventListener("click", filmSndClick);
    const n0 = add("button", "nxt"); n0.type = "button"; n0.textContent = "⏭"; n0.title = "The next film (for everybody wearin' this visor here)"; n0.addEventListener("click", filmNext);
    filmBar(add);
    if (L.fx.includes("meter")) el.querySelector(".bar").style.right = "62px";   // (clear of the meter in the corner)
  }
  // (the room under it can't be clicked: no walkin' about the map you can't see)
  el.addEventListener("mousedown", (e) => e.stopPropagation()); el.addEventListener("click", (e) => { if (e.target === el) e.stopPropagation(); });
  d.body.appendChild(el); V.el = el; keepAbove(el);
  // the spiral turnin' faint over the chat
  if (L.chat.includes("watermark")) { const wm = d.createElement("img"); wm.id = "fhc-visor-wm"; wm.alt = ""; wm.src = spiralMark(); wm.classList.toggle("calm", calm); d.body.appendChild(wm); V.wm = wm; }
  place(); icon();
  // pictures: crossfade, slowly (if none of the crafter's will load, the farm's own patterns instead of nothin'). A video
  // link plays silent and loopin' like a movin' picture; only the one showin' plays, the one faded out is let go of.
  let pics = t.pictures.length ? t.pictures.slice() : farmPatterns();
  let i = 0, side = 0, loaded = 0, failed = 0;
  const kaleid = L.fx.includes("kalei");
  const next = () => {
    if (!V.el) return;
    const url = pics[i++ % pics.length], other = V.slots[1 - side], m = mediaFor(url, t, kaleid);
    letGo(V.slots[side]); V.slots[side].replaceWith(m); V.slots[side] = m;
    const shown = () => { if (!V.el || !m.isConnected) return; loaded++; m.style.opacity = String(t.picOp); other.style.opacity = "0"; kaleiShow(m, url); V.picNow = /^data:/.test(url) ? "farm:" + Math.max(0, farmPatterns().indexOf(url)) : url; setTimeout(() => { if (other.style.opacity === "0") letGo(other); }, 5600); };
    const bad = () => { m.style.opacity = "0"; if (++failed >= pics.length && !loaded && t.pictures.length) { pics = farmPatterns(); failed = 0; i = 0; } if (!loaded) setTimeout(next, 400); };
    m.onerror = bad;
    if (m.tagName === "VIDEO") { m.addEventListener("loadeddata", shown, { once: true }); m.src = url; try { const p = m.play(); if (p && p.catch) p.catch(() => { /* it plays once it's loaded */ }); } catch (e) { /* fine */ } }
    else { m.onload = shown; m.src = url; }
    side = 1 - side;
  };
  if (L.theater) filmStart();   // (a film under the trance, instead of the pictures)
  else { next(); V.picT = setInterval(() => { if (pics.length > 1) next(); }, t.picEvery * 1000); }
  // subliminal words: one at a time, up and gone, never a strobe
  V.wordT = setInterval(() => { if (Math.random() < 0.85) word(); }, Math.max(2, t.wordEvery) * 1000);
  // the one body, the spiral, the kaleidoscope, the close-up: drawn as the screen draws
  V.lastF = 0; V.lastB = 0; frame();
  // the chat: whispers between the lines, other voices fadin'
  if (L.chat.includes("whisper")) every(25000, () => { if (Math.random() < 0.7) ctx.toChat("…" + pick(wordsOf()) + "…", "rgba(195,155,224,.6)", true); });
  if (L.chat.includes("fade")) fadeWatch();
  // the rest, slow
  if (L.fx.includes("ripple")) { ripples(); every(11000, ripples); }
  if (L.fx.includes("bloom")) every(26000, bloomOnce);
  if (L.fx.includes("breath")) every(30000, () => { if (Math.random() < 0.6) breathPuffs(5); });
  if (L.fx.includes("hearts")) every(calm ? 4000 : 1600, mote);
  suggDrift();   // (the crafter's own suggestions driftin' by between sessions)
  if (L.fx.includes("tunnel") || L.fx.includes("meter")) { every(1000, depthDraw); depthDraw(); }
}
// over the room's half of the game (the chat, and the game's own buttons, stay where they are)
function place() {
  const d = W.document, c = d.getElementById("MainCanvas"); if (!c || !V.el) return;
  // (the room's part of the screen: half, or as wide as the game's map has been dragged out to)
  let split = 1000;
  try { if (typeof W.ChatRoomMapViewIsActive === "function" && W.ChatRoomMapViewIsActive() && Number(W.ChatRoomMapViewSplitPosition) > 0) split = Math.max(500, Math.min(2000, Number(W.ChatRoomMapViewSplitPosition))); } catch (e) { /* half */ }
  const r = c.getBoundingClientRect(), w = r.width * split / 2000;
  Object.assign(V.el.style, { left: r.left + "px", top: r.top + "px", width: w + "px", height: r.height + "px" });
  try { filmFit(); } catch (e) { /* no film */ }
  V.el.classList.toggle("calm", calmNow());
  const cw = Math.round(w) || 500, ch = Math.round(r.height) || 1000;
  V.el.style.setProperty("--R", Math.ceil(Math.hypot(cw, ch) / 2) + "px");   // (the kaleidoscope's reach: to the corners)
  for (const cv of V.el.querySelectorAll("canvas.body,canvas.spin,canvas.spinO,canvas.kalei,canvas.eyes")) if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; V.spun = false; }
  const fc = V.el.querySelector("canvas.face"), fs = Math.max(60, Math.round(Math.min(cw, ch) * 0.28));
  if (fc && fc.width !== fs) { fc.width = fs; fc.height = fs; fc.style.width = fs + "px"; fc.style.height = fs + "px"; }
  if (V.wm) {
    const l = d.getElementById("TextAreaChatLog"), q = l && l.getBoundingClientRect();
    if (q && q.width > 40 && q.height > 40) { const s = Math.min(q.width, q.height) * 0.9; Object.assign(V.wm.style, { display: "", left: (q.left + (q.width - s) / 2) + "px", top: (q.top + (q.height - s) / 2) + "px", width: s + "px", height: s + "px" }); }
    else V.wm.style.display = "none";
  }
}
// the screen's own clock (a plain timer where there isn't one)
function frame() {
  const go = (now) => { V.raf = 0; if (!V.el || !V.on) return; try { draw(now); } catch (e) { /* the next one */ } V.raf = frame(); };
  return (V.raf = typeof W.requestAnimationFrame === "function" ? W.requestAnimationFrame(go) : setTimeout(() => go(Date.now()), 40));
}
function draw(now) {
  if (now - V.lastF < 33 || offRoom()) return;    // (about 30 a second, smooth and slow; nothin' drawn while it's hidden off the room screen)
  V.lastF = now;
  const t = now / 1000, L = look(), calm = calmNow();
  const moving = !calm && (L.spin !== "still" || L.breathe || L.drift || L.spiral === "tunnel");
  if (L.spiral !== "none" && (moving || !V.spun)) {
    V.spun = true;
    const sb = V.el.querySelector("canvas.spin"), so = V.el.querySelector("canvas.spinO");
    if (sb && sb.getContext) spiral(sb.getContext("2d"), t, L.spOp, L, calm);
    if (so && so.getContext) spiral(so.getContext("2d"), t, L.place === "both" ? L.spOp * 0.4 : L.spOp * 0.55, L, calm);
  }
  if (now - V.lastB >= 66) { V.lastB = now; drawBody(t); if (L.fx.includes("kalei")) kalei(t, calm); }
}
// BC draws each character on a canvas of its own, 500 wide: 700 of room over the body for tall hair, ears and hats,
// the body's own 1000, then 150 under the feet (R134; older games had just the 1000)
function bodyRect(src) {
  const up = src.height > 1000 ? Math.max(0, src.height - 1150) : 0, sy = Math.max(0, up - 120);
  return { up, sx: 0, sy, sw: src.width, sh: Math.min(src.height - sy, up + 1000 - sy) };
}
// a body to draw, from a character's own canvas: where it is on that canvas, and where its face is
function figOf(C) {
  if (C && !C.Canvas && typeof W.CharacterLoadCanvas === "function") { try { W.CharacterLoadCanvas(C); } catch (e) { /* fine */ } }
  const src = C && C.Canvas; if (!src || !src.width || !src.height) return null;
  const R = bodyRect(src);
  return { src, sx: 0, sy: R.sy, sw: R.sw, sh: R.sh, fx: src.width / 2, fy: R.up + 145, top: R.up - 20, u: 1 };
}
// one body drawn hh tall at dx,dy (z: how far the view's come in to its face); where its face ended up on screen
function drawFig(g, f, dx, dy, hh, z) {
  z = z || 0;
  const fh = Math.min(360 * f.u, f.sh), fw = fh * f.sw / f.sh, fx0 = f.fx - fw / 2, fy0 = Math.max(f.sy, f.fy - fh / 2);
  const sx = f.sx + (fx0 - f.sx) * z, sy = f.sy + (fy0 - f.sy) * z, sw = f.sw + (fw - f.sw) * z, sh = f.sh + (fh - f.sh) * z;
  const ww = hh * f.sw / f.sh, k = hh / sh;
  try { g.drawImage(f.src, sx, sy, sw, sh, dx, dy, ww, hh); } catch (e) { /* not drawn yet */ }
  return { faceX: dx + (f.fx - sx) * k, faceY: dy + (f.fy - sy) * k, top: dy + (f.top - sy) * k, k };
}
const faceOf = (g, f, x, y, w, h) => { try { g.drawImage(f.src, f.fx - 105 * f.u, f.fy - 105 * f.u, 210 * f.u, 210 * f.u, x, y, w, h); } catch (e) { /* fine */ } };
const myMn = () => Number(W.Player && W.Player.MemberNumber) || 0;
function drawBody(t) {
  if (!V.el || !V.on) return;
  const cv = V.el.querySelector("canvas.body"), g = cv && cv.getContext ? cv.getContext("2d") : null; if (!g) return;
  g.clearRect(0, 0, cv.width, cv.height);
  const L = look(), show = V.on.t.show, me = figOf(W.Player), H = cv.height, mates = herdMates();
  let main = null, geo = null;
  if (mates.length) {
    // the herd: everybody wearin' this visor in the room, side by side in each other's dark
    const figs = [myMn()].concat(mates).sort((a, b) => a - b).map((mn) => ({ mn, f: mn === myMn() ? me : figOf(charOf(mn)) })).filter((x) => x.f).slice(0, 5);
    const slot = cv.width / Math.max(1, figs.length);
    for (const x of figs) {
      const hh = Math.min(H * 0.9, slot * 0.98 * x.f.sh / x.f.sw), ww = hh * x.f.sw / x.f.sh, i = figs.indexOf(x);
      const gg = drawFig(g, x.f, i * slot + (slot - ww) / 2, H - hh, hh, 0);
      if (x.mn === myMn()) geo = gg;
    }
    main = me;
  } else {
    // the crafter's body, or their own; the crafter towerin' over them; or their own with the crafter's face in the spiral
    const cr = show === "wearer" || show === "eyes" ? null : crafterFig();
    main = cr || me;
    if (!main) return;
    let z = 0;
    if (L.fx.includes("zoom")) z = (calmNow() ? 0.5 : 0.5 - 0.5 * Math.cos(2 * Math.PI * (t || 0) / 60)) * (0.3 + 0.6 * V.depth);
    const hh = H * 0.96, ww = hh * main.sw / main.sh;
    geo = drawFig(g, main, (cv.width - ww) / 2, H - hh, hh, z);
    if (show === "loom" && cr && me) {   // (them, small, kneelin' at the crafter's feet, in front)
      const h2 = H * 0.34;
      geo = drawFig(g, me, cv.width / 2 + ww * 0.06, H - h2, h2, 0);
    }
  }
  V.geo = geo;
  // the close-up: a face in a soft circle, up in the corner
  const fc = V.el.querySelector("canvas.face"), fg = fc && fc.getContext ? fc.getContext("2d") : null;
  if (fg && main) { fg.clearRect(0, 0, fc.width, fc.height); faceOf(fg, main, 0, 0, fc.width, fc.height); }
  // the crafter's face in the middle of the spiral, watchin' them
  const ec = V.el.querySelector("canvas.eyes"), eg = ec && ec.getContext ? ec.getContext("2d") : null;
  if (eg) { eg.clearRect(0, 0, ec.width, ec.height); const cf = crafterFig(); if (cf) eyesDraw(eg, ec, cf, t); }
}
function eyesDraw(g, c, f, t) {
  const r = Math.min(c.width, c.height) * 0.3, cx = c.width / 2, cy = c.height * 0.45, a = calmNow() ? 0.32 : 0.26 + 0.08 * Math.sin(2 * Math.PI * (t || 0) / 8);
  g.save(); g.globalAlpha = a; faceOf(g, f, cx - r, cy - r, r * 2, r * 2); g.restore();
  // soft edges, fadin' into the dark
  g.save(); g.globalCompositeOperation = "destination-in";
  const gr = g.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
  gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); g.restore();
}
// the crafter's body: from them when they're in the room (a small likeness kept now and then), from that likeness when
// they aren't. Kept on this computer only, three crafters at most.
const LIKE_KEY = "fhc-visor-likeness";
function crafterFig() {
  const C = charOf(V.on.crafter);
  if (C) { const f = figOf(C); if (f) { keepLikeness(V.on.crafter, f); return f; } }
  return likenessFig(V.on.crafter);
}
function keepLikeness(mn, f) {
  const now = Date.now(); if (now - (V.likeAt[mn] || 0) < 120000) return;
  V.likeAt[mn] = now;
  try {
    const k = 0.5, c = W.document.createElement("canvas"); c.width = Math.round(f.sw * k); c.height = Math.round(f.sh * k);
    const g = c.getContext("2d"); if (!g) return;
    g.drawImage(f.src, f.sx, f.sy, f.sw, f.sh, 0, 0, c.width, c.height);
    let data = ""; try { data = c.toDataURL("image/webp", 0.8); } catch (e) { return; }   // (a picture from another site in their look: can't be kept)
    if (typeof data !== "string" || !/^data:image\/(webp|png|jpeg)/.test(data) || data.length > 400000) return;
    V.likes[mn] = { at: now, data, fx: (f.fx - f.sx) * k, fy: (f.fy - f.sy) * k, top: (f.top - f.sy) * k, u: k * f.u };
    const keys = Object.keys(V.likes).sort((a, b) => V.likes[b].at - V.likes[a].at);
    for (const x of keys.slice(3)) delete V.likes[x];
    delete V.likeImg[mn];
    try { LS.setItem(LIKE_KEY, JSON.stringify(V.likes)); } catch (e) { /* full: kept till the page closes */ }
  } catch (e) { /* fine */ }
}
function likenessFig(mn) {
  const e = V.likes[mn]; if (!e || !e.data) return null;
  let img = V.likeImg[mn];
  if (!img) { img = V.likeImg[mn] = W.document.createElement("img"); img.src = e.data; }
  if (!img.complete || !img.naturalWidth) return null;
  return { src: img, sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight, fx: e.fx, fy: e.fy, top: e.top, u: e.u };
}
// ── the spirals: behind the body, over it faint, or both; at their fastest a turn every 14 seconds ──
const SPEED = { still: 0, slower: 2 * Math.PI / 30, slow: 2 * Math.PI / 14 };
function cols(t, L, calm) { const d = L.drift && !calm ? 24 * Math.sin(2 * Math.PI * t / 60) : 0; return ["hsl(" + (276 + d) + ",62%,68%)", "hsl(" + (326 + d) + ",78%,80%)", "hsl(" + (262 + d) + ",52%,46%)"]; }
function heart(g, s) { g.beginPath(); g.moveTo(0, s * 0.35); g.bezierCurveTo(-s, -s * 0.35, -s * 0.45, -s, 0, -s * 0.45); g.bezierCurveTo(s * 0.45, -s, s, -s * 0.35, 0, s * 0.35); g.fill(); }
function paw(g, s) { g.beginPath(); g.ellipse(0, s * 0.25, s * 0.45, s * 0.38, 0, 0, 7); g.fill(); for (const [x, y] of [[-0.5, -0.25], [-0.18, -0.55], [0.18, -0.55], [0.5, -0.25]]) { g.beginPath(); g.ellipse(x * s, y * s, s * 0.16, s * 0.2, 0, 0, 7); g.fill(); } }
function bell(g, s) { g.beginPath(); g.moveTo(-s * 0.55, s * 0.4); g.quadraticCurveTo(-s * 0.5, -s * 0.6, 0, -s * 0.65); g.quadraticCurveTo(s * 0.5, -s * 0.6, s * 0.55, s * 0.4); g.closePath(); g.fill(); g.beginPath(); g.arc(0, s * 0.48, s * 0.14, 0, 7); g.fill(); }
function spiral(g, t, alpha, L, calm) {
  const cw = g.canvas.width, ch = g.canvas.height;
  g.clearRect(0, 0, cw, ch);
  if (L.spiral === "none" || alpha <= 0) return;
  const a = calm ? 0 : t * SPEED[L.spin], sc = L.breathe && !calm ? 1 + 0.07 * Math.sin(2 * Math.PI * t / 9) : 1;
  const R = Math.hypot(cw, ch) * 0.55 * sc, [c1, c2, c3] = cols(t, L, calm);
  g.save(); g.globalAlpha = alpha; g.translate(cw / 2, ch * 0.5); g.lineCap = "round";
  const arm = (k, b, w, col, dir) => { g.beginPath(); for (let th = 0.2; th < R / b; th += 0.04) { const r = b * th, an = th + (dir || 1) * a + k; if (th === 0.2) g.moveTo(r * Math.cos(an), r * Math.sin(an)); else g.lineTo(r * Math.cos(an), r * Math.sin(an)); } g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  const along = (shape, sz) => { const b = R / (2 * Math.PI * 6); for (let th = 1.2; th < R / b; th += Math.max(0.12, (sz(b * th) * 2.4) / (b * th))) { const r = b * th, an = th + a; g.save(); g.translate(r * Math.cos(an), r * Math.sin(an)); g.rotate(an + Math.PI / 2); g.fillStyle = Math.round(th * 3) % 2 ? c1 : c2; shape(g, sz(r)); g.restore(); } };
  if (L.spiral === "classic") { const b = R / (2 * Math.PI * 7); arm(0, b, b * 1.7, c1); arm(Math.PI, b, b * 1.7, c2); }
  else if (L.spiral === "tight") { const b = R / (2 * Math.PI * 15); for (let i = 0; i < 4; i++) arm(i * Math.PI / 2, b, b * 1.3, i % 2 ? c2 : c1); }
  else if (L.spiral === "counter") { const b = R / (2 * Math.PI * 7); g.globalAlpha = alpha * 0.55; arm(0, b, b * 1.4, c1, 1); arm(Math.PI, b, b * 1.4, c2, 1); arm(0, b, b * 1.4, c3, -1); arm(Math.PI, b, b * 1.4, c1, -1); }
  else if (L.spiral === "pinwheel") {
    for (let i = 0; i < 8; i++) {
      const p = (r, off) => { const an = i * Math.PI / 4 + off + a + r * 0.006; return [r * Math.cos(an), r * Math.sin(an)]; };
      g.beginPath(); g.moveTo(0, 0); for (let r = 0; r <= R; r += 8) g.lineTo(...p(r, 0)); for (let r = R; r >= 0; r -= 8) g.lineTo(...p(r, Math.PI / 8)); g.closePath(); g.fillStyle = i % 2 ? c1 : c2; g.fill();
    }
  }
  else if (L.spiral === "tunnel") { const n = 11, flow = calm ? 0 : t * 0.08; for (let i = 0; i < n; i++) { const k = ((i / n) + flow) % 1, r = k * R; g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = i % 2 ? c1 : c2; g.globalAlpha = alpha * (1 - k) * 0.9; g.lineWidth = 6 + r * 0.05; g.stroke(); } }
  else if (L.spiral === "hearts") along(heart, (r) => 6 + r * 0.06);
  else if (L.spiral === "paws") along(paw, (r) => 6 + r * 0.06);
  else if (L.spiral === "bells") along(bell, (r) => 6 + r * 0.06);
  else if (L.spiral === "words") {
    const text = (wordsOf().join("  ·  ") + "  ·  ").repeat(20), b = R / (2 * Math.PI * 6); let th = 1.6, i = 0;
    while (th < R / b && i < text.length) { const r = b * th, an = th + a, fs = 8 + r * 0.055; g.save(); g.translate(r * Math.cos(an), r * Math.sin(an)); g.rotate(an + Math.PI / 2); g.font = "600 " + fs.toFixed(1) + "px Georgia, serif"; g.fillStyle = i % 9 < 5 ? c2 : c1; g.fillText(text[i], 0, 0); g.restore(); th += (fs * 0.62) / r; i++; }
  }
  g.restore();
}
// a picture or a silent video for one of the two picture places
function mediaFor(url, t, hidden) {
  const vid = isVideo(url), m = W.document.createElement(vid ? "video" : "img");
  m.className = "pic"; m.style.objectFit = t.fit; if (hidden) m.style.visibility = "hidden";
  if (vid) { m.muted = true; m.defaultMuted = true; m.loop = true; m.autoplay = true; m.playsInline = true; m.setAttribute("muted", ""); m.setAttribute("playsinline", ""); m.disablePictureInPicture = true; m.preload = "auto"; }
  else { m.alt = ""; m.referrerPolicy = "no-referrer"; }
  return m;
}
// a video no longer showin': stopped and let go of (so it isn't held in memory)
function letGo(m) {
  if (!m || m.tagName !== "VIDEO") return;
  try { m.pause(); m.removeAttribute("src"); m.load(); } catch (e) { /* fine */ }
}
// the kaleidoscope follows the picture showin': a picture (or GIF) goes into the six folded copies; a video is drawn
function kaleiShow(m, url) {
  if (!V.el || !fxOn("kalei")) return;
  const kc = V.el.querySelector(".kaleiC"); if (!kc) return;
  if (m.tagName === "VIDEO") { V.kv = m; kc.style.opacity = "0"; return; }
  V.kv = null;
  for (const im of kc.querySelectorAll("img")) { im.style.objectFit = V.on.t.fit; im.src = url; }
  kc.style.opacity = String(V.on.t.picOp);
}
// the kaleidoscope, drawn: a video showin', folded into six, turnin' slow
function kalei(t, calm) {
  const kc = V.el.querySelector("canvas.kalei"), g = kc && kc.getContext ? kc.getContext("2d") : null; if (!g) return;
  g.clearRect(0, 0, kc.width, kc.height);
  const img = V.kv && V.kv.isConnected && V.kv.readyState >= 2 ? V.kv : null;
  if (!img) return;
  const R = Math.hypot(kc.width, kc.height) / 2, a = calm ? 0 : t * (2 * Math.PI / 40);
  g.save(); g.globalAlpha = V.on.t.picOp; g.translate(kc.width / 2, kc.height / 2);
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate(a + i * Math.PI / 3); if (i % 2) g.scale(1, -1);
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -Math.PI / 6, Math.PI / 6); g.closePath(); g.clip();
    try { g.drawImage(img, 0, -R / 2, R, R); } catch (e) { /* fine */ }
    g.restore();
  }
  g.restore();
}
// ── the chat: other voices fadin' a while after they're said (never the farm, the crafter, or out-of-character lines) ──
function fadeWatch() {
  const d = W.document; if (typeof W.MutationObserver !== "function") return;
  const hook = () => {
    const l = d.getElementById("TextAreaChatLog"); if (!l || l === V.obsOn) return;
    if (V.obs) V.obs.disconnect();
    V.obsOn = l; V.obs = new W.MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) fadeOne(n); });
    V.obs.observe(l, { childList: true });
  };
  hook(); every(3000, hook);
}
function fadeOne(n) {
  try {
    if (!V.on || !n || !n.classList || !/\bChatMessage(Chat|Whisper)\b/.test(n.className)) return;
    const s = Number(n.getAttribute("data-sender")), me = W.Player && W.Player.MemberNumber;
    if (!s || s === me || s === BOT_MEMBER || s === V.on.crafter || oocOf(n)) return;
    setTimeout(() => { if (V.on) n.classList.add("fhc-vfade"); }, 6000);
  } catch (e) { /* fine */ }
}
// ── the rest, HSC-style but the farm's own, all slow (nothin' here flashes) ──
const size = () => ({ w: (V.el && (V.el.clientWidth || parseFloat(V.el.style.width))) || 500, h: (V.el && (V.el.clientHeight || parseFloat(V.el.style.height))) || 1000 });
const fx = (cls, ms, set) => { if (!V.el) return; const x = W.document.createElement("div"); x.className = cls; set(x); V.el.appendChild(x); setTimeout(() => x.remove(), calmNow() ? ms * 2 : ms); };
// somebody else's words driftin' across, far away
function floatBy(text) {
  const { w } = size();
  fx("float", 19000, (f) => { f.textContent = String(text).slice(0, 140); f.style.left = w + "px"; f.style.top = (8 + Math.random() * 70) + "%"; f.style.setProperty("--dx", (w + 600) + "px"); f.style.setProperty("--dur", (13 + Math.random() * 5) + "s"); });
}
// the farm's voice over the head, the letters bobbin' slow
function waveOver(text) {
  const g = V.geo, { w } = size();
  fx("wave", 7200, (x) => {
    x.style.left = (g ? g.faceX : w / 2) + "px"; x.style.top = Math.max(8, (g ? g.top : 80) - 40) + "px";
    Array.from(String(text).slice(0, 70)).forEach((c, i) => { const s = W.document.createElement("span"); s.textContent = c === " " ? " " : c; s.style.animationDelay = (i * 0.08) + "s"; x.appendChild(s); });
  });
}
// a few soft breaths out of the mouth
function breathPuffs(n) {
  for (let i = 0; i < (n || 5); i++) later(() => { const g = V.geo; if (g) fx("puff", 2500, (p) => { p.style.left = (g.faceX - 6) + "px"; p.style.top = (g.faceY + 40 * g.k) + "px"; }); }, i * 1700);
}
function bloomOnce() { const b = V.el && V.el.querySelector(".bloom"); if (!b) return; b.style.opacity = "1"; later(() => { b.style.opacity = "0"; }, 3000); }
function ripples() { const { w, h } = size(); for (let i = 0; i < 3; i++) later(() => fx("ripple", 7200, (p) => { p.style.left = (w * (0.15 + Math.random() * 0.7)) + "px"; p.style.top = (h * (0.15 + Math.random() * 0.7)) + "px"; }), i * 900); }
function mote() {
  const { w, h } = size();
  fx("mote", 19000, (m) => { m.textContent = Math.random() < 0.7 ? "♥" : "💧"; m.style.left = (w * Math.random()) + "px"; m.style.top = (h - 20) + "px"; m.style.fontSize = (10 + Math.random() * 12) + "px"; m.style.setProperty("--sway", ((Math.random() - 0.5) * 80) + "px"); m.style.setProperty("--dur", (11 + Math.random() * 7) + "s"); });
}
// tunnel vision closes in, and the meter fills, as the session goes deeper
function depthDraw() {
  const v = V.el && V.el.querySelector(".vig"); if (v) v.style.setProperty("--in", Math.round(52 - V.depth * 30) + "%");
  const m = V.el && V.el.querySelector(".meter"); if (m) { m.firstChild.style.height = Math.round(V.depth * 100) + "%"; m.lastChild.textContent = String(Math.round(V.depth * 100)); }
}
// the watchin' crowd: the farm's own silhouettes, ears and hats, along the bottom, eyes glowin' soft
function crowdSvg() {
  let s = "";
  ["cow", "pony", "pup", "hat", "kitty", "bunny", "hat", "cow", "pup"].forEach((k, i) => {
    const x = 60 + i * 110 + (i % 2) * 20, y = 170 + (i % 3) * 18, c = i % 2 ? "#0a0510" : "#130a1a";
    s += "<g fill='" + c + "'><ellipse cx='" + x + "' cy='" + y + "' rx='34' ry='38'/><path d='M" + (x - 60) + " 300 Q" + (x - 58) + " " + (y + 40) + " " + x + " " + (y + 36) + " Q" + (x + 58) + " " + (y + 40) + " " + (x + 60) + " 300 Z'/>";
    if (k === "cow") s += "<ellipse cx='" + (x - 40) + "' cy='" + (y - 18) + "' rx='16' ry='8'/><ellipse cx='" + (x + 40) + "' cy='" + (y - 18) + "' rx='16' ry='8'/>";
    if (k === "pony" || k === "kitty") s += "<path d='M" + (x - 22) + " " + (y - 28) + " l8 -26 l10 22Z M" + (x + 22) + " " + (y - 28) + " l-8 -26 l-10 22Z'/>";
    if (k === "pup") s += "<path d='M" + (x - 30) + " " + (y - 20) + " l-14 26 l20 -6Z M" + (x + 30) + " " + (y - 20) + " l14 26 l-20 -6Z'/>";
    if (k === "bunny") s += "<ellipse cx='" + (x - 12) + "' cy='" + (y - 58) + "' rx='9' ry='30'/><ellipse cx='" + (x + 12) + "' cy='" + (y - 58) + "' rx='9' ry='30'/>";
    if (k === "hat") s += "<rect x='" + (x - 50) + "' y='" + (y - 34) + "' width='100' height='10' rx='4'/><rect x='" + (x - 26) + "' y='" + (y - 64) + "' width='52' height='34' rx='8'/>";
    s += "<circle cx='" + (x - 11) + "' cy='" + (y - 2) + "' r='3' fill='rgba(240,170,220,.55)'/><circle cx='" + (x + 11) + "' cy='" + (y - 2) + "' r='3' fill='rgba(240,170,220,.55)'/></g>";
  });
  return "<svg viewBox='0 0 1000 300' preserveAspectRatio='xMidYMax slice'>" + s + "</svg>";
}
// the spiral for over the chat: two arms, nothin' behind them
function spiralMark() {
  const pts = (k) => { const o = []; for (let t = 0.2; t < 14 * Math.PI; t += 0.12) { const r = 16 * t; o.push((500 + r * Math.cos(t + k)).toFixed(1) + "," + (500 + r * Math.sin(t + k)).toFixed(1)); } return o.join(" "); };
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 1000'><g fill='none' stroke-width='26' stroke-linecap='round'><polyline points='" + pts(0) + "' stroke='rgb(185,120,225)'/><polyline points='" + pts(Math.PI) + "' stroke='rgb(240,170,215)'/></g></svg>");
}
function word() {
  if (!V.el) return;
  const w = W.document.createElement("div"); w.className = "sub"; w.textContent = V.given.length ? V.given.shift() : V.fed.length && Math.random() < 0.5 ? V.fed.shift() : pick(wordsOf());
  V.wordNow = w.textContent; V.wordAt = Date.now();
  w.style.left = (15 + Math.random() * 45) + "%"; w.style.top = (18 + Math.random() * 55) + "%";
  V.el.appendChild(w); setTimeout(() => w.remove(), V.el.classList.contains("calm") ? 9500 : V.on.t.wordMs + 200);
}
function icon() {
  const b = V.el && V.el.querySelector(".icon"); if (!b) return;
  const lk = visorLocked();
  b.classList.toggle("locked", lk); b.textContent = lk ? "🔒" : "👁";
  b.title = lk ? "Locked: " + owedText() + ". The crafter or your keyholders can open it; your safeword always ends it." : "Take the visor off (the room comes back)";
}
function iconClick(e) {
  e.stopPropagation();
  if (!V.on) return;
  if (visorLocked()) { ctx.toChat("🔒 The visor won't come off yet: " + owedText() + ". Its crafter or your keyholders can open it early; your safeword always ends it.", "#a67fd4", true); return; }
  setOff(V.on.code, "icon");
  const w = wornVisor();
  off("🌀 You take the visor's hold off. The room comes back" + (hardcore() ? " for now: it takes hold again when you next log in or change rooms, or sooner with the little 🌀 in the corner or /visor on." : ". The little 🌀 in the corner, or /visor on, lets it take hold again."));
  onIcon(w);
}
// the farm's own patterns, for a visor with no pictures of its own
function farmPatterns() {
  const pts = (k, c) => { const o = []; for (let t = 0.2; t < 12 * Math.PI; t += 0.1) { const r = 10 * t; o.push((300 + r * Math.cos(t + k)).toFixed(1) + "," + (300 + r * Math.sin(t + k)).toFixed(1)); } return "<polyline points='" + o.join(" ") + "' stroke='" + c + "'/>"; };
  const a = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'><rect width='600' height='600' fill='#1a0b24'/><g fill='none' stroke-width='14' stroke-linecap='round'>" + pts(0, "#b978e1") + pts(Math.PI, "#f0aad7") + "</g></svg>";
  let rings = ""; for (let r = 20; r < 300; r += 22) rings += "<circle cx='300' cy='300' r='" + r + "' fill='none' stroke='" + (r % 44 ? "#e7a6d8" : "#8f5bc4") + "' stroke-width='9'/>";
  const b = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'><rect width='600' height='600' fill='#160a1f'/>" + rings + "</svg>";
  return [a, b].map((s) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s));
}

// ── the sessions, one after another while it's on ────────────
const animal = () => (tranceState.me && tranceState.me.animal) || "animal";
function words() {
  const me = tranceState.me || {}, P = W.Player || {}, a = animal();
  const dr = droneNow();
  return { name: String((V.name && V.name.pet) || P.Nickname || P.Name || "sugar"), animal: a, sound: me.sound || "mmh", body: "body", pet: "good " + a, act: "obey", pose: "still", paws: "paws",
    low: me.low === "fours" ? "on all fours" : "on your knees", herd: "the farm", a, s: me.sound || "mmh", p: "body",
    unit: dr ? dr.unit : "unit", kind: dr ? String(dr.label || "drone").toLowerCase() : "drone" };   // ({unit} {kind}: the drone set's)
}
const say = (t) => fillIn(String(t).replace(/^(\{(?:nv|nc|nt|v|c|t|f|m|fu|fb|nb|ok)\})+/, ""), words()).replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
// does a line fit them: the tags on its front against the body the farm last told us about (none known: only untagged lines)
export function fitLine(line, b) {
  const m = /^((?:\{[a-z]{1,2}\})+)/.exec(String(line));
  if (!m) return true;
  if (!b || !b.g) return false;
  for (const t of m[1].slice(1, -1).split("}{")) {
    if ((t === "v" && !b.vulva) || (t === "nv" && b.vulva) || (t === "c" && !b.cock) || (t === "nc" && b.cock) || (t === "t" && !b.tits) || (t === "nt" && b.tits) ||
        (t === "f" && b.g !== "female") || (t === "m" && b.g !== "male") || (t === "fu" && b.g !== "futa") || (t === "fb" && b.g !== "femboy") || (t === "nb" && b.g !== "nonbinary")) return false;
  }
  return true;
}
function nextSession() {
  if (!V.on || V.run || filmOnly()) return;   // (a theater with no trance over it: never a session, Dec 2)
  if (tranceState.session) { later(nextSession, 60000); return; }   // (the farm's runnin' a session on you: the visor waits its turn)
  const rest = V.goNow ? 0 : (V.restUntil || 0) - Date.now();   // (a rest since the last one: REST_MIN, above)
  if (rest > 0) { later(nextSession, Math.min(rest + 1000, 600000)); return; }
  V.goNow = false;
  // a herd (others in the room wearin' this very visor): the one with the lowest number leads, the rest follow its lines
  const mates = herdMates();
  if (mates.length && Math.min.apply(null, mates) < myMn()) { later(nextSession, 20000); return; }
  // THE DRONE SUBROUTINE (batch 4): a drone visor on somebody on shift runs the drone set's Drone Quiet Stretch, as deep as
  // its rank (Senior unit up: Deep), in place of its own sessions. Any other visor never gets a drone block.
  const dr = V.on.t.drone ? droneNow() : null;
  const lib = library(), blocks = dr ? droneBlocks(lib.blocks).filter((b) => VISOR_KINDS.includes(b.kind) || b.kind === "session")
    : lib.blocks.filter((b) => !b.bad && !isDroneBlock(b) && (VISOR_KINDS.includes(b.kind) || (b.kind === "session" && b.labels.visor)));
  const all = blocks.filter((b) => b.kind === "session").map((b) => b.name), names = dr ? ["Drone Quiet Stretch"] : V.on.t.sessions.filter((n) => all.some((x) => x.toLowerCase() === n.toLowerCase()));
  const name = (names.length ? names : all)[Math.floor(Math.random() * Math.max(1, (names.length ? names : all).length))];
  const recipe = blocks.find((b) => b.kind === "session" && !!name && b.name.toLowerCase() === name.toLowerCase());
  const level = dr ? ((dr.rank | 0) >= 2 ? "deep" : "fun") : recipe && recipe.labels.level && recipe.labels.level.length ? recipe.labels.level[0] : "fun";
  const me = tranceState.me || {};
  const plan = planSession(blocks, { level, species: dr ? droneSpecies(dr.kind) : me.species || "", wears: [], tone: me.tone || [] }, { name: recipe ? recipe.name : "" });
  const steps = sessionSteps(plan, { keep: (t) => fitLine(t, me.body) }).filter((s) => VISOR_KINDS.includes(s.kind));
  if (!steps.length) { later(nextSession, 120000); return; }
  // the crafter's own suggestions (Dec 1): after the session's first suggestion (or just before it wakes them), in the
  // crafter's words, and kept in them once the last is said (plantNow)
  const own = (lookOf(V.on.t).sugg || []).filter((x) => x && x.s);
  if (own.length) {
    const at = steps.findIndex((s) => s.kind === "suggestion" || s.kind === "convincer"), w = steps.findIndex((s) => s.kind === "wake");
    const add = own.map((x, k) => ({ kind: "suggestion", block: "the crafter's", text: x.s, gap: V.suggGap || 14, visorPlant: k === own.length - 1 }));   // (suggGap: the tests')
    steps.splice(at >= 0 ? at + 1 : w >= 0 ? w : steps.length, 0, ...add);
  }
  const ms = steps.reduce((n, s) => n + (s.gap || 0) * 1000, 0);
  V.run = { steps, i: 0, level, name: recipe ? recipe.name : "", depth: 0, base: Math.max(0.1, V.depth * 0.6), herd: mates.length > 0, hl: Math.floor(Math.random() * HERD_LINES.length), ms: Math.round(ms + 300000) };
  V.on.deepest = deeper(V.on.deepest, level);   // (how deep it's had them: how long the name and the afterimage hold after)
  if (V.name && V.name.code === V.on.code) { V.name.level = deeper(V.name.level, level); keepName(); }
  V.depth = V.run.base;
  onHypno({ do: "under", by: BOT_MEMBER, ms: V.run.ms, level }); V.mine = tranceState.session;
  step();
}
function step() {
  const r = V.run; if (!r || !V.on || r.follow) return;
  const s = r.steps[r.i];
  if (!s) { finish(); return; }
  if (r.herd && herdMates().length) herdSend(r, s);
  runStep(r, s);
  r.i++;
  V.depth = Math.max(r.base, r.i / r.steps.length);
  later(step, Math.max(1, s.gap || 0) * 1000);
}
// one line of a session (theirs, or the herd leader's)
const HERD_LINES = ["All of you now, side by side. One herd, one breath, one voice.", "Look at you all, standin' together in the dark. Breathe in with them. Breathe out with them.",
  "You're not alone down here. Your herd sinks with you, every breath, every word."];
function runStep(r, s) {
  if (r.i === 0 && r.herd) { const hl = HERD_LINES[r.hl] || HERD_LINES[0]; ctx.toChat("[Voice] " + hl, "#a67fd4", true); tranceVoice(hl); V.lineNow = hl; }
  if (s.start || s.beats || s.look || s.volume != null) onHypno({ do: "cue", kind: s.kind, block: s.block, beats: s.beats || undefined, volume: s.volume, look: Object.assign({ words: true }, s.look || {}) });
  if (s.deeper) { r.depth = Math.max(0, Math.min(100, r.depth + s.deeper)); onHypno({ do: "depth", depth: r.depth }); }
  if (s.text && s.block === "the crafter's") { const line = say(s.text); suggFloat(line); tranceVoice(line); V.lineNow = line; }   // (the crafter's own: risin' over the visor, not in the chat)
  else if (s.text) {
    const line = say(s.text); ctx.toChat("[Voice] " + line, "#a67fd4", true); tranceVoice(line); V.lineNow = line;
    if (fxOn("wave")) waveOver(line.length > 60 ? line.split(/[.!?]/)[0] : line);
    if (fxOn("breath") && r.i > 3 && Math.random() < 0.35) breathPuffs(3);
    if (fxOn("bloom") && /deeper|down|sink/i.test(line) && Math.random() < 0.5) bloomOnce();
  }
  if (s.visorPlant) plantNow(r);
}
// THE CRAFTER'S SUGGESTIONS, FLOATIN' OVER IT (Dec 1, Laynie: "wouldnt it be better for hand made suggestions to show up
// in the visor trance, as floating words over the top?"): each risin' slow over everything as the session says it, long
// enough to read; and between sessions, while it's on, one of them drifts by now and then, fainter (build: SUGG_EVERY)
const SUGG_EVERY = [50000, 90000];
function suggFloat(text, faint) {
  if (!V.el || !text) return;
  const old = V.el.querySelectorAll(".sugg"); if (old.length > 1) old[0].remove();
  const d = W.document.createElement("div"); d.className = "sugg"; d.textContent = String(text).slice(0, 200);
  if (faint) d.style.setProperty("--so", ".6");
  V.el.appendChild(d); setTimeout(() => { try { d.remove(); } catch (e) { /* gone */ } }, 11500);
}
function suggDrift() {
  const own = V.on ? (lookOf(V.on.t).sugg || []).filter((x) => x && x.s) : [];
  if (!own.length || !V.el) return;
  const tok = V.suggTok = {};   // (built again: only the newest loop goes on)
  const loop = () => { if (V.suggTok !== tok || !V.on) return; if (V.el && !V.run) suggFloat(say(pick(own).s), true); later(loop, SUGG_EVERY[0] + Math.random() * (SUGG_EVERY[1] - SUGG_EVERY[0])); };
  later(loop, SUGG_EVERY[0] + Math.random() * (SUGG_EVERY[1] - SUGG_EVERY[0]));
}
// the crafter's suggestions, kept in them: the farm keeps them (Conditioning, by how deep this session went) and their
// Companion brings them back now and then (trance.js beliefs); off the farm they're only said
function plantNow(r) {
  try { if (V.on && ctx.botHere()) ctx.toBot("visorPlant", { code: V.on.code, t: V.on.t, level: r.level }); } catch (e) { /* fine */ }
}
function finish() {
  const r = V.run; V.run = null; if (!V.on || !r) return;
  if (r.level === "nhl") onHypno({ do: "linger", secs: 120 }); else later(() => { if (!V.run) onHypno({ do: "wake" }); }, 4000);
  const code = V.on.code; V.done[code] = (V.done[code] || 0) + 1; keepDone();
  V.depth = 1; icon();
  const need = needOf(), n = V.done[code];
  ctx.toChat("🌀 Session over" + (r.name ? ": " + r.name : "") + "." + (hardcore() && need ? (n >= need ? " That's " + need + " of " + need + ": the visor can come off now." : " " + n + " of " + need + " before the visor can come off.") : ""), "#a67fd4", true);
  // on the farm: it counts toward your tiers, and feeds the farm's pull
  try { if (ctx.botHere()) ctx.toBot("visorDone", { code, level: r.level, session: r.name }); } catch (e) { /* fine */ }
  later(linesAsk, 6000);
  restFrom(); later(nextSession, 90000);   // (another after its rest, as long as it's on)
}

// ── THE ROOM'S SIDE (Laynie, Nov 25-26: "5-8" of the ideas, "sounds good") ─────────────────────
// • SEEN FROM OUTSIDE: a wearer's Companion tells the room it's on, and how deep (visorState, every 30 s or when it
//   changes). Everybody else's Companion draws a slow pink glow over their eyes, how deep over their head and a small 👁,
//   and tints their lines. Now and then (8-12 minutes) a line about them goes to the room as their own emote, so people
//   without the Companion see it too ("Visor lines in the room" on the trance card switches that off).
// • PEEK INSIDE: the 👁 opens a little window of what they're seein' (drawn from the same visor, with the picture, word and
//   line showin' right now, sent only to whoever's peekin', at most every 4 s, three peekers at a time). If the crafter
//   let them, a peeker can feed a word into their dark (once every 30 s each).
// • HERD TRANCE: everybody in the room wearin' this very visor: the lowest number leads the session, the rest follow it
//   line by line (visorHerd), their bodies side by side in each other's dark, sinkin' together.
// • THE CRAFTER LOOMS: drawBody (the crafter towerin', or their face in the spiral).
const inRoom = () => { try { return typeof W.ServerPlayerIsInChatRoom !== "function" || W.ServerPlayerIsInChatRoom(); } catch (e) { return false; } };
const roomSend = (type, data, to) => { try { W.ServerSend("ChatRoomChat", makeMsg(type, data, to)); } catch (e) { /* not in a room */ } };
function herdMates() {
  if (!V.on) return [];
  const now = Date.now(), here = new Set((W.ChatRoomCharacter || []).map((c) => c && Number(c.MemberNumber)));
  return Object.keys(V.rv).map(Number).filter((mn) => { const x = V.rv[mn]; return x && x.on && x.code === V.on.code && now - x.at < 75000 && here.has(mn) && mn !== myMn(); });
}
const leaderOf = () => { const m = herdMates(); return m.length ? Math.min.apply(null, m.concat(myMn())) : myMn(); };
function herdSend(r, s) {
  const x = { text: s.text || "", kind: s.kind || "", gap: s.gap || 0, deeper: s.deeper || 0 };
  if (s.start) x.start = 1; if (s.beats) x.beats = s.beats; if (s.look) x.look = s.look; if (s.volume != null) x.volume = s.volume; if (s.block) x.block = s.block;
  if (s.visorPlant) x.visorPlant = 1;   // (the crafter's suggestions said: each follower's kept in them too)
  roomSend("visorHerd", { code: V.on.code, i: r.i, n: r.steps.length, level: r.level, name: r.name, hl: r.hl, ms: r.i === 0 ? r.ms : undefined, s: x });
}
// (what a follower takes from the leader's message: plain words and numbers, kept inside their limits)
const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : undefined; };
function cleanStep(s) {
  s = s && typeof s === "object" ? s : {};
  const o = { text: String(s.text || "").replace(/[<>]/g, "").slice(0, 600), kind: String(s.kind || "").slice(0, 20), gap: num(s.gap, 0, 120) || 0, deeper: num(s.deeper, -50, 50) || 0, start: !!s.start, block: String(s.block || "").slice(0, 60) };
  if (s.volume != null) o.volume = num(s.volume, 0, 100);
  if (s.visorPlant) o.visorPlant = true;
  if (s.beats && typeof s.beats === "object") o.beats = { off: !!s.beats.off, from: num(s.beats.from, 1, 30), to: num(s.beats.to, 1, 30), over: num(s.beats.over, 0, 900) };
  if (s.look && typeof s.look === "object") { o.look = {}; for (const [k, v] of Object.entries(s.look).slice(0, 12)) if (/^[a-z]{1,12}$/i.test(k) && (typeof v === "boolean" || typeof v === "number")) o.look[k] = typeof v === "number" ? num(v, 0, 100) : v; }
  return o;
}
function herdFollow(m) {
  if (!V.on || isBot() || m.code !== V.on.code || m.from !== leaderOf()) return;
  const n = Math.max(1, Math.min(200, Number(m.n) || 1)), i = Math.max(0, Math.min(n - 1, Number(m.i) || 0)), level = LEVELS_IN.includes(m.level) && m.level ? m.level : "fun";
  let r = V.run;
  if (!r || !r.follow || r.from !== m.from || i === 0) {
    if (r && !r.follow) V.run = null;   // (their own session gives way to the herd's)
    r = V.run = { follow: true, from: m.from, steps: [], i, n, level, name: String(m.name || "").slice(0, 60), depth: 0, base: Math.max(0.1, V.depth * 0.6), herd: true, hl: Number(m.hl) || 0 };
    V.on.deepest = deeper(V.on.deepest, level);
    if (V.name && V.name.code === V.on.code) { V.name.level = deeper(V.name.level, level); keepName(); }
    if (!tranceState.session) { onHypno({ do: "under", by: BOT_MEMBER, ms: num(m.ms, 60000, 7200000) || 1800000, level }); V.mine = tranceState.session; }
  }
  r.i = i; r.at = Date.now();
  const s = cleanStep(m.s), me = tranceState.me || {};
  if (s.text && !fitLine(s.text, me.body)) s.text = "";   // (a line that doesn't fit their body: they hear the quiet instead)
  runStep(r, s);
  V.depth = Math.max(r.base, (i + 1) / n);
  if (i + 1 >= n) later(() => { if (V.run === r) finish(); }, Math.max(1, s.gap) * 1000);
  // nothin' more from the leader for a minute: back to their own sessions
  clearTimeout(V.herdT);
  V.herdT = setTimeout(() => { try { if (V.run === r && Date.now() - r.at > 55000) { V.run = null; onHypno({ do: "wake" }); later(nextSession, 5000); } } catch (e) { /* fine */ } }, 60000);
}

// what a wearer's Companion says to the room, now and then
function roomTick() {
  if (!ctx || isBot()) return;
  const now = Date.now(), here = new Set((W.ChatRoomCharacter || []).map((c) => c && Number(c.MemberNumber)));
  for (const mn of Object.keys(V.rv)) if (now - V.rv[mn].at > 75000 || !here.has(Number(mn))) { delete V.rv[mn]; if (V.peek && V.peek.mn === Number(mn)) closePeek("🌀 Their visor's gone quiet."); }
  for (const mn of Object.keys(V.tu)) if (now - V.tu[mn].at > 75000 || !here.has(Number(mn))) delete V.tu[mn];
  tint();
  if (!inRoom()) { V.saidKey = ""; V.uKey = ""; return; }
  // under the farm's trance (a session, a trigger's drop): the room's Companions are told, for the spiral eyes (eyesOver)
  const under = !!(tranceState.session || (tranceState.lingerUntil || 0) > now), uk = under ? "u" : "n";
  if (uk !== V.uKey || (under && now - V.uAt > 30000)) { if (under || V.uKey === "u") roomSend("visorUnder", { on: under ? 1 : 0 }); V.uKey = uk; V.uAt = now; }
  // on, and how deep: when it changes, and every 30 s (and once more when it goes off)
  const d = V.on ? Math.round(V.depth * 10) * 10 : 0, key = V.on ? V.on.code + "|" + d + "|" + V.joins : "off";
  if (key !== V.saidKey || (V.on && now - V.saidAt > 30000)) {
    if (V.on || (V.saidKey && V.saidKey !== "off")) roomSend("visorState", V.on ? { on: 1, code: V.on.code, crafter: V.on.crafter, d, feed: look().feed || "" } : { on: 0 });
    V.saidKey = key; V.saidAt = now;
  }
  if (!V.on) { V.peekers = {}; return; }
  // a line about them in the room, as their own emote (8-12 minutes apart; their switch)
  if (!V.emoteAt) V.emoteAt = now + 120000 + Math.random() * 120000;
  if (now > V.emoteAt) { V.emoteAt = now + 480000 + Math.random() * 240000; if (!(ctx.prefs() || {}).noVisorEmotes) roomEmote(); }
  // what they're seein', to whoever's peekin'
  // (Dec 29, Laynie: the peek didn't show the films a theater visor plays) and the film on: which, how far in, held or not
  const fv = V.filmV, film = V.film && fv && look().theater ? [V.film.i, V.film.embed ? 0 : Math.round(Number(fv.currentTime) || 0), V.filmHeld ? 1 : 0] : 0;
  for (const mn of Object.keys(V.peekers)) {
    if (V.peekers[mn] < now || !here.has(Number(mn))) { delete V.peekers[mn]; delete V.viewKey[mn]; continue; }
    const view = { pic: V.picNow, w: now - (V.wordAt || 0) < 4000 ? V.wordNow : "", l: V.lineNow, d, f: film }, k = JSON.stringify(view), last = V.viewKey[mn] || {};
    const kn = JSON.stringify(Object.assign({}, view, { f: film ? [film[0], 0, film[2]] : 0 }));
    if (k === last.k || now - (last.at || 0) < 4000) continue;
    if (kn === last.kn && now - (last.at || 0) < 12000) continue;   // (only the film's clock has moved: every 12 s keeps them in step)
    V.viewKey[mn] = { k, kn, at: now };
    roomSend("visorView", view, Number(mn));
  }
}
const EMOTE_LIGHT = ["{n}'s visor glows a soft pink. {n} has gone quiet behind it.", "A slow spiral turns across the glass of {n}'s visor.", "{n} sways a little where they are, the visor's light pulsin' slow.",
  "{n}'s lips move without a sound, followin' some voice only they can hear.", "Faint pink light spills from under {n}'s visor."];
const EMOTE_DEEP = ["{n}'s visor pulses slow and pink. Their mouth hangs a little open.", "{n} has gone slack behind the visor, breathin' slow and even.", "A soft hum comes from {n}'s visor, and {n} sinks a little lower with it.",
  "{n} doesn't seem to hear the room at all now, lost behind the pink glass.", "A thin line of drool shines at the corner of {n}'s mouth, under the visor.", "{n}'s head nods, slow, to a rhythm nobody else can hear."];
const EMOTE_HERD = ["{n} and the others in the same visors sway together, breathin' as one.", "{n} stands with the rest of their visored herd, all of them slack and quiet, all of them glowin' pink."];
function roomEmote() {
  const P = W.Player || {}, n = String(P.Nickname || P.Name || "Somebody");
  const pool = herdMates().length && leaderOf() === myMn() ? EMOTE_HERD : V.depth >= 0.4 ? EMOTE_DEEP : EMOTE_LIGHT;
  const line = pick(pool).replace(/\{n\}/g, n).replace(/\b(snap)(s)\b/gi, "$1⁠$2");
  try { W.ServerSend("ChatRoomChat", { Type: "Emote", Content: "*" + line }); } catch (e) { /* fine */ }
}
// their lines in the chat, tinted pink while they're under a visor
function tint() {
  const d = W.document; if (!d || !d.head) return;
  const mns = Object.keys(V.rv).filter((mn) => V.rv[mn].on && /^\d+$/.test(mn)), key = mns.join(",");
  let s = d.getElementById("fhc-visor-room");
  if (!mns.length) { if (s) s.remove(); V.tintKey = ""; return; }
  if (s && V.tintKey === key) return;
  V.tintKey = key;
  if (!s) { s = d.createElement("style"); s.id = "fhc-visor-room"; d.head.appendChild(s); }
  const sel = mns.map((mn) => ["Chat", "Whisper", "Emote"].map((t) => "#TextAreaChatLog .ChatMessage" + t + "[data-sender=\"" + mn + "\"]").join(",")).join(",");
  s.textContent = sel + "{background:linear-gradient(90deg,rgba(214,120,240,.16),rgba(214,120,240,0) 70%);text-shadow:0 0 6px rgba(230,150,250,.45)}";
}
// over them on everybody else's screen (the game's character view): a glow over the eyes, how deep, and the 👁
function headAt(C, X, Y, Z) {
  const HR = Number(C.HeightRatio) || 1;
  const xo = typeof W.CharacterAppearanceXOffset === "function" ? W.CharacterAppearanceXOffset(C, HR) : 500 * (1 - HR) / 2;
  const yo = typeof W.CharacterAppearanceYOffset === "function" ? W.CharacterAppearanceYOffset(C, HR) : 1000 * (1 - HR);
  return { HR, xo, yo, hx: X + (xo + 250 * HR) * Z, hy: Y + (yo + 138 * HR) * Z };
}
// SPIRAL EYES (Dec 1, Laynie, from what Hypno Reverie does: "the spiral eyes would be cool"): a slow spiral turnin' in
// each eye of anybody under the farm's trance or a farm visor, on the screen of everybody with the Companion (their own
// too). Where the game draws the eyes (the Eyes and Eyes2 layers' middles, 222 and 277 across, 159 down; pose and height
// shift them the way the visor's glow is shifted). Calm look: still. Their colour-blind mode recolours them. Switch: noEyes.
const EYE_AT = [[222.5, 159], [277, 159]];
function underOf(C) {
  const mn = C && C.MemberNumber; if (!mn) return false;
  if (mn === myMn()) return !!(tranceState.session || V.on);
  const a = V.tu[mn], b = V.rv[mn];
  return !!((a && a.on) || (b && b.on));
}
function eyesOver(C, X, Y, Z) {
  if ((ctx.prefs() || {}).noEyes || !underOf(C) || !W.MainCanvas || !W.MainCanvas.getContext) return;
  try { if (typeof C.IsInverted === "function" && C.IsInverted()) return; } catch (e) { /* fine */ }
  const g = W.MainCanvas.getContext("2d"), p = headAt(C, X, Y, Z), spin = calmNow() ? 0 : (Date.now() / 1000) * 1.4, mode = cbNow();
  const col = cbCss("rgba(255,120,220,.92)", mode), glow = cbCss("rgba(190,110,240,.4)", mode), r = Math.max(2.5, 12.5 * p.HR * Z);
  g.save();
  for (const [ex, ey] of EYE_AT) {
    const cx = X + (p.xo + ex * p.HR) * Z, cy = Y + (p.yo + ey * p.HR) * Z;
    g.fillStyle = glow; g.beginPath(); g.ellipse(cx, cy, r * 1.1, r * 0.8, 0, 0, 7); g.fill();
    g.strokeStyle = col; g.lineWidth = Math.max(0.8, r * 0.15); g.beginPath();
    for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 5 + spin, rr = (r * k) / 48, px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.72; if (k) g.lineTo(px, py); else g.moveTo(px, py); }
    g.stroke();
  }
  g.restore();
}
// (Dec 2: ECHS's illusions draw you, on your own screen only, as a stand-in of its own, "HypnosisAddonIllusion": it's you)
const realOf = (C) => (C && C.CharacterID === "HypnosisAddonIllusion" && W.Player ? W.Player : C);
// is this the drawin' the glow and the 👁 go on? Not one onto another canvas, and not R135's map body pass (its icons follow)
export function overNow(a) {
  const o = a[4];
  if (o && typeof o === "object") return !o.destCanvas && !(o.drawAvatar !== false && o.drawStatusBubble === false && o.drawOverlay === false);
  return !a[5];
}
function drawOver(C, X, Y, Z) {
  try { eyesOver(C, X, Y, Z); } catch (e) { /* never break the game's drawin' */ }
  const x = C && V.rv[C.MemberNumber];
  if (!x || !x.on || C.MemberNumber === myMn() || !W.MainCanvas || !W.MainCanvas.getContext) return;
  const g = W.MainCanvas.getContext("2d"), p = headAt(C, X, Y, Z), t = Date.now() / 1000, a = calmNow() ? 0.45 : 0.38 + 0.14 * Math.sin(2 * Math.PI * t / 4);
  g.save();
  const rx = 78 * p.HR * Z, ry = 26 * p.HR * Z, gr = g.createRadialGradient(p.hx, p.hy, 0, p.hx, p.hy, rx);
  const cb = cbNow();   // (their colour-blind mode, Dec 1)
  gr.addColorStop(0, cbCss("rgba(255,170,230," + a.toFixed(3) + ")", cb)); gr.addColorStop(0.6, cbCss("rgba(200,110,240," + (a * 0.6).toFixed(3) + ")", cb)); gr.addColorStop(1, cbCss("rgba(160,80,220,0)", cb));
  g.fillStyle = gr; g.beginPath(); g.ellipse(p.hx, p.hy, rx, ry, 0, 0, 7); g.fill();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold " + Math.max(10, Math.round(24 * Z)) + "px sans-serif"; g.lineWidth = Math.max(2, 3 * Z); g.strokeStyle = "rgba(30,10,40,.85)"; g.fillStyle = "rgba(240,200,255,.95)";
  const ty = Y + (p.yo + 12 * p.HR) * Z; g.strokeText("🌀 " + (Number(x.d) || 0), p.hx, ty); g.fillText("🌀 " + (Number(x.d) || 0), p.hx, ty);
  // (on the map the characters are small: the 👁 keeps a size you can see and click)
  const er = Math.max(11, 24 * Z), ex = X + (p.xo + 400 * p.HR) * Z + Math.max(0, er - 24 * Z), ey = Y + (p.yo + 70 * p.HR) * Z;
  g.fillStyle = "rgba(40,20,55,.8)"; g.beginPath(); g.arc(ex, ey, er, 0, 7); g.fill(); g.strokeStyle = "rgba(220,170,245,.85)"; g.lineWidth = Math.max(1, 2 * Z); g.stroke();
  g.font = Math.max(10, Math.round(er)) + "px sans-serif"; g.fillStyle = "#fff"; g.fillText("👁", ex, ey + 1);
  g.restore();
  V.eyes[C.MemberNumber] = { x: ex, y: ey, r: Math.max(14, er + 3), at: Date.now() };   // (where it is, for a click on the map)
}
// a click on the map: on one of the 👁 just drawn?
function clickEye(mx, my) {
  const now = Date.now();
  for (const [mn, e] of Object.entries(V.eyes)) {
    if (now - e.at > 1000) { delete V.eyes[mn]; continue; }
    if (Math.hypot(Number(mx) - e.x, Number(my) - e.y) <= e.r && V.rv[mn] && V.rv[mn].on) { openPeek(Number(mn)); return true; }
  }
  return false;
}
// a click on that 👁 (the game hands it over relative to the character, without the room's zoom)
function clickOver(C, cx, cy) {
  const x = C && V.rv[C.MemberNumber]; if (!x || !x.on || C.MemberNumber === myMn()) return false;
  const p = headAt(C, 0, 0, 1), ex = p.xo + 400 * p.HR, ey = p.yo + 70 * p.HR;
  if (Math.hypot(cx - ex, cy - ey) > 34) return false;
  openPeek(C.MemberNumber); return true;
}
// ── peekin' in: a little window of what they see ──
export function openPeek(mn) {
  const x = V.rv[mn]; if (!x || !x.on) return;
  closePeek();
  if (!V.cache[x.code]) ask(x.code);
  const d = W.document; css();
  const box = d.createElement("div"); box.id = "fhc-peek";
  const hd = d.createElement("div"); hd.className = "hd";
  const ttl = d.createElement("span"); ttl.textContent = "👁 Inside " + nameOf(mn) + "'s visor"; hd.appendChild(ttl);
  const cl = d.createElement("button"); cl.type = "button"; cl.textContent = "✕"; cl.title = "Stop peekin'"; cl.addEventListener("click", () => closePeek()); hd.appendChild(cl);
  const st = d.createElement("div"); st.className = "st";
  const pic = d.createElement("img"); pic.className = "pic"; pic.alt = ""; pic.referrerPolicy = "no-referrer"; st.appendChild(pic);
  const sp = d.createElement("canvas"); sp.width = 280; sp.height = 300; st.appendChild(sp);
  const bd = d.createElement("canvas"); bd.width = 280; bd.height = 300; st.appendChild(bd);
  const ln = d.createElement("div"); ln.className = "ln"; st.appendChild(ln);
  const dp = d.createElement("div"); dp.className = "dp"; dp.textContent = "🌀 " + (Number(x.d) || 0); st.appendChild(dp);
  box.appendChild(hd); box.appendChild(st);
  const nt = d.createElement("div"); nt.className = "nt";
  if (x.feed) {
    const fd = d.createElement("div"); fd.className = "fd";
    const inp = d.createElement("input"); inp.maxLength = 24; inp.placeholder = "feed them a word";
    const go = d.createElement("button"); go.type = "button"; go.textContent = "Feed";
    const send = () => { const w = inp.value.trim(); if (!w) return; roomSend("visorFeed", { w: w.slice(0, 24) }, mn); inp.value = ""; nt.textContent = "Sent: it shows in their dark if they'll take it from you."; };
    go.addEventListener("click", send); inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") send(); });
    fd.appendChild(inp); fd.appendChild(go); box.appendChild(fd);
    nt.textContent = x.feed === "keys" ? "Only their crafter or keyholders can feed it." : "Anybody can feed it a word.";
  }
  box.appendChild(nt);
  box.addEventListener("mousedown", (e) => e.stopPropagation());
  const c = d.getElementById("MainCanvas"), r = c && c.getBoundingClientRect();
  Object.assign(box.style, { left: (r ? r.left + r.width / 2 - 290 : 20) + "px", top: (r ? r.top + 14 : 20) + "px" });
  d.body.appendChild(box);
  V.peek = { mn, box, pic, sp, bd, ln, dp, st, nt, picNow: "", t0: Date.now() };
  roomSend("visorPeek", { on: 1 }, mn);
  V.peek.ping = setInterval(() => { if (V.peek && V.peek.mn === mn) roomSend("visorPeek", { on: 1 }, mn); }, 20000);
  V.peek.draw = setInterval(peekDraw, 66);
}
export function closePeek(say) {
  const p = V.peek; if (!p) return;
  V.peek = null; clearInterval(p.ping); clearInterval(p.draw);
  roomSend("visorPeek", { on: 0 }, p.mn);
  if (p.vid) letGo(p.vid);
  if (p.film) { letGo(p.film.v); letGo(p.film.el); }
  p.box.remove();
  if (say && ctx) ctx.toChat(say, "#a67fd4", true);
}
function peekDraw() {
  const p = V.peek; if (!p) return;
  const x = V.rv[p.mn]; if (!x) return;
  const t = V.cache[x.code] || { show: "crafter" };   // (its settings not here yet: the farm's own look till they are)
  const L = lookOf(t), now = Date.now() / 1000, gs = p.sp.getContext && p.sp.getContext("2d"), gb = p.bd.getContext && p.bd.getContext("2d");
  const only = !!(p.film && t.theater && !t.theaterFx);   // (a theater with no trance over it: the film, nothin' else, as they see it)
  p.sp.style.display = p.bd.style.display = only ? "none" : "";
  if (only) return;
  try { if (gs) spiral(gs, now, L.place === "over" ? 0 : L.spOp, L, calmNow()); } catch (e) { /* fine */ }
  if (!gb) return;
  gb.clearRect(0, 0, p.bd.width, p.bd.height);
  const them = charOf(p.mn), C = t.show === "wearer" || t.show === "eyes" ? them : charOf(x.crafter) || them, f = figOf(C);
  if (f) { const hh = p.bd.height * 0.94, ww = hh * f.sw / f.sh; drawFig(gb, f, (p.bd.width - ww) / 2, p.bd.height - hh, hh, 0); }
}
function peekView(m) {
  const p = V.peek; if (!p || m.from !== p.mn) return;
  const x = V.rv[p.mn], t = x && V.cache[x.code];
  if (typeof m.pic === "string" && m.pic !== p.picNow) {
    p.picNow = m.pic;
    const url = /^farm:\d$/.test(m.pic) ? farmPatterns()[Number(m.pic.slice(5))] || "" : okLink(m.pic) ? m.pic : "";
    if (url) {
      const el = mediaFor(url, t || { fit: "cover" }, false); el.style.opacity = String(t ? t.picOp : 0.35);
      if (p.vid) letGo(p.vid);
      p.vid = el.tagName === "VIDEO" ? el : null;
      p.pic.replaceWith(el); p.pic = el; el.src = url;
      if (p.vid) { try { const q = el.play(); if (q && q.catch) q.catch(() => { /* fine */ }); } catch (e) { /* fine */ } }
    }
  }
  if (Array.isArray(m.f) && t && Array.isArray(t.films) && t.films.length) peekFilm(p, t, m.f);
  else if (p.film) peekFilmOff(p);
  if (m.w) { const w = W.document.createElement("div"); w.className = "w"; w.textContent = String(m.w).slice(0, 24); p.st.appendChild(w); setTimeout(() => w.remove(), 1000); }
  if (typeof m.l === "string") p.ln.textContent = m.l.slice(0, 200);
  if (m.d != null) p.dp.textContent = "🌀 " + (Number(m.d) || 0);
}
// the film they're watchin', in the little window: a film's own file plays here too, silent, kept in step with theirs; a tube
// site's player (heavy, and never in step anyway) waits for a click on "Watch it here"
function peekFilm(p, t, f) {
  const list = t.films, i = Math.max(0, Math.min(list.length - 1, Number(f[0]) || 0)), url = String(list[i] || ""), held = !!f[2];
  const at = Math.max(0, Number(f[1]) || 0) + 0.3, only = !!(t.theater && !t.theaterFx), site = embedSite(url), d = W.document;
  if (!url || (!site && !isFilm(url))) { if (p.film) peekFilmOff(p); return; }
  if (!p.film || p.film.url !== url) {
    peekFilmOff(p);
    let el;
    if (site) {
      el = d.createElement("div"); el.className = "film tube";
      const s = d.createElement("div"); s.textContent = "🎬 A " + site + " film (" + (i + 1) + " of " + list.length + ")";
      const b = d.createElement("button"); b.type = "button"; b.textContent = "▶ Watch it here";
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const fr = d.createElement("iframe"); fr.className = "film";
        fr.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation");
        fr.setAttribute("allow", "autoplay; fullscreen; encrypted-media; picture-in-picture"); fr.setAttribute("allowfullscreen", "");
        fr.setAttribute("referrerpolicy", "strict-origin-when-cross-origin"); fr.setAttribute("src", url);
        el.replaceWith(fr); if (p.film && p.film.el === el) p.film.el = fr;
      });
      el.appendChild(s); el.appendChild(b);
    } else {
      // (Jan 1, Laynie: "the video visors still dont show the video on a peek". Her films are on Bunny, which turns a film
      // away when the game's page asks for it. The wearer's film sits in a frame that doesn't say where it's from, so it
      // played there and not here. The little window's film goes in the same kind of frame now.)
      el = d.createElement("iframe"); el.className = "film"; el.setAttribute("allow", "autoplay");
    }
    el.style.opacity = only ? "1" : String(t.picOp == null ? 0.35 : t.picOp);
    p.st.insertBefore(el, p.st.firstChild);
    p.film = { url, el, at, v: null };
    if (!site) {
      const v = peekFrameVideo(el);
      if (v) {
        v.addEventListener("loadedmetadata", () => { const q = p.film; if (q && q.v === v) { try { v.currentTime = q.at; } catch (e) { /* fine */ } } });
        v.setAttribute("src", filmUrl(url));
        p.film.v = v;
      }
    }
  }
  p.film.at = at;
  const v = p.film.v; if (!v) return;
  if (Math.abs((Number(v.currentTime) || 0) - at) > 2) { try { v.currentTime = at; } catch (e) { /* once it's loaded */ } }
  if (held) { try { v.pause(); } catch (e) { /* fine */ } }
  else if (v.paused) { try { const q = v.play(); if (q && q.catch) q.catch(() => { /* fine */ }); } catch (e) { /* fine */ } }
}
function peekFilmOff(p) { if (!p.film) return; letGo(p.film.v); letGo(p.film.el); p.film.el.remove(); p.film = null; }
// the film's own frame in the little window: silent, and sayin' nothin' of the page it's on (the way the wearer's is)
function peekFrameVideo(fr) {
  let doc = null; try { doc = fr.contentDocument; } catch (e) { doc = null; }
  if (!doc || !doc.documentElement) return null;
  const head = doc.head || doc.documentElement, body = doc.body || doc.documentElement;
  const meta = doc.createElement("meta"); meta.setAttribute("name", "referrer"); meta.setAttribute("content", "no-referrer"); head.appendChild(meta);
  const st = doc.createElement("style"); st.textContent = "html,body{margin:0;height:100%;background:#000;overflow:hidden}video{width:100%;height:100%;object-fit:contain;display:block}"; head.appendChild(st);
  const v = doc.createElement("video");
  v.muted = true; v.defaultMuted = true; v.setAttribute("muted", ""); v.playsInline = true; v.setAttribute("playsinline", "");
  v.disablePictureInPicture = true; v.preload = "auto";
  body.appendChild(v);
  return v;
}
// a word somebody fed in while peekin' (if the crafter lets them): it's the next one in their dark
function fedWord(m) {
  if (!V.on) return;
  const F = look().feed, from = m.from, now = Date.now();
  const ok = F === "all" || (F === "keys" && (from === V.on.crafter || keyholders().includes(from)));
  const reply = (k, why) => roomSend("visorFed", { ok: k ? 1 : 0, why: why || "" }, from);
  if (!ok) { reply(false, "it doesn't take words from you"); return; }
  if (now - (V.feedAt[from] || 0) < 30000) { reply(false, "slow down: one word every 30 seconds"); return; }
  const w = String(m.w || "").replace(/[^\p{L}\p{Nd}' !?-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 24);
  if (!w) { reply(false, "that isn't a word it can show"); return; }
  V.feedAt[from] = now;
  V.given.push(w); V.given = V.given.slice(-5);
  reply(true);
}
const FEEDS_OK = ["", "keys", "all"];
// the room's messages about visors
function roomMsg(m) {
  const me = myMn();
  if (m.type === "visorState") {
    if (m.from === me) return;
    if (!m.on) { delete V.rv[m.from]; if (V.peek && V.peek.mn === m.from) closePeek("🌀 " + nameOf(m.from) + "'s visor is off now."); tint(); return; }
    V.rv[m.from] = { on: true, code: String(m.code || "").toLowerCase().slice(0, 12), crafter: Number(m.crafter) || 0, d: num(m.d, 0, 100) || 0, feed: FEEDS_OK.includes(m.feed) ? m.feed : "", at: Date.now() };
    tint();
    return;
  }
  if (m.type === "visorHerd") { herdFollow(m); return; }
  if (m.type === "visorPeek") {
    if (!V.on) return;
    if (!m.on) { delete V.peekers[m.from]; delete V.viewKey[m.from]; return; }
    const fresh = !V.peekers[m.from];
    if (fresh && Object.keys(V.peekers).length >= 3) return;   // (three at a time)
    V.peekers[m.from] = Date.now() + 45000;
    if (fresh) ctx.toChat("👁 " + nameOf(m.from) + " is lookin' in through your visor.", "#c39be0", true);
    return;
  }
  if (m.type === "visorView") { peekView(m); return; }
  if (m.type === "visorFeed") { fedWord(m); return; }
  if (m.type === "visorFed" && V.peek && V.peek.mn === m.from) V.peek.nt.textContent = m.ok ? "🌀 Your word went into their dark." : "It didn't take: " + String(m.why || "").slice(0, 80) + ".";
}

// ── it sinks with them (Laynie, Nov 25: "12" of the ideas): the longer a visor's worn, the stronger it gets ──
// Hours worn are counted per wearer and per visor, kept across wearin's; the crafter or a keyholder can start it over
// (/visor reset <name>). Only on a visor whose crafter let it sink.
const RUNGS = [
  { h: 1, chat: "whisper", say: "it whispers to you in the chat now" },
  { h: 3, fx: "tunnel", say: "the dark closes in at the edges as you sink" },
  { h: 6, need: 1, say: "it wants one more session before it comes off" },
  { h: 10, nameX: 2, say: "your name holds twice as long after" },
  { h: 20, chat: "melt", afterX: 2, say: "other voices melt, and it stays with you twice as long after" },
  { h: 40, need: 1, fed: true, say: "one more session again, and the room's own words find their way in" },
];
const hoursOf = (code) => ((V.hours[code] && V.hours[code].ms) || 0) / 3600000;
const rungsFor = (code, t) => (lookOf(t).sink ? RUNGS.filter((r) => hoursOf(code) >= r.h) : []);
const rungs = () => (V.on ? rungsFor(V.on.code, V.on.t) : []);
const timesX = (list, k) => list.reduce((n, r) => n * (r[k] || 1), 1);
const needOf = () => (V.on ? V.on.t.need + rungs().reduce((n, r) => n + (r.need || 0), 0) : 0);
function computeLook() {
  const L = lookOf(V.on.t); L.chat = L.chat.slice(); L.fx = L.fx.slice();
  for (const r of rungs()) { if (r.chat && !L.chat.includes(r.chat)) L.chat.push(r.chat); if (r.fx && !L.fx.includes(r.fx)) L.fx.push(r.fx); }
  return L;
}
function tickHours() {
  if (!V.on || !look().sink) return;
  const now = Date.now(), e = V.hours[V.on.code] || (V.hours[V.on.code] = { ms: 0, crafter: V.on.crafter });
  const had = rungs().length;
  e.ms += Math.max(0, Math.min(10000, now - (V.hourAt || now))); V.hourAt = now;
  if (now - V.hoursAt > 30000) { V.hoursAt = now; keepHours(); }
  const got = rungs();
  if (got.length > had) sinkDeeper(got[got.length - 1]);
}
function sinkDeeper(r) {
  keepHours();
  V.L = computeLook();
  if (V.el) { unbuild(); build(); }
  icon();
  ctx.toChat("🌀 The visor sinks a little deeper into you: " + r.say + ".", "#a67fd4", true);
}
// the room's own words, a bit of somebody's line at a time, fed up into the dark among the visor's
function feed(msg) {
  if (Math.random() < 0.5) return;
  const w = String(msg).replace(/[^\p{L}\p{Nd}' -]/gu, " ").split(/\s+/).filter((x) => x.length > 2);
  if (!w.length) return;
  const i = Math.floor(Math.random() * w.length);
  V.fed.push(w.slice(i, i + 1 + Math.floor(Math.random() * 2)).join(" ").toLowerCase().slice(0, 24));
  V.fed = V.fed.slice(-6);
}

// ── the pet name (Laynie, Nov 25: "1" of the ideas): their name in the room while it holds, and their trigger ──
// While the visor's on, their name in the room is the crafter's pet name (the game's own nickname: it tells the room).
// Somebody in the room says it and down they go, a minute or two (deeper if they're under already), at most once every
// 2 minutes, never from their own lines, the farm's, or out-of-character ones. When the visor comes off, it hangs on:
// an hour after light sessions, a day after deep ones, after no-holds-barred till the crafter or a keyholder gives
// their own name back (/visor name <name>). Changed back by hand: in the Dispensary's hardcore the visor puts it back;
// otherwise that ends it. Their safeword always gives it back. If the game won't let their name change (their owner
// keeps it), the farm's voice calls them it anyway, and it still takes them down.
// ANOTHER ADD-ON'S NAME RULE (Dec 1, Laynie: "someone noted that using the petname on the visor changes their name, but
// it plays tug of war with the name rule on a bc plus contract"). BC+'s Control nickname rule puts their name back every
// 3 seconds; the visor then took that as them takin' their own name back (and let go of the pet name), or in hardcore
// set it again every 15 seconds, round and round, a line from each every time. Now the rule wins, the way their owner's
// lock does: the pet name stays their trigger and the farm's voice calls them it, but their name in the room is left
// alone. BCX's Control nickname says so itself (its API); BC+'s doesn't, so a name put back within NAME_FAST_MS of the
// visor settin' it, with BC+ running, is BC+'s rule. And whatever else might hold a name: put back that fast three
// times runnin' in hardcore, the visor stops tryin'.
const NAME_FAST_MS = 20000;
// the pet name the visor has them under right now ("" if none): the drone program leaves their name alone then (drone.js, Dec 8)
export function visorPetName() { return V.name && V.name.pet && !V.name.failed ? String(V.name.pet) : ""; }
export function nameRule(drone) {
  try { const api = W.bcx && W.bcx.getModApi && W.bcx.getModApi("FarmhandCompanion"), r = api && api.getRuleState("alt_set_nickname"); if (r && r.isEnforced) return "a BCX rule keeps your name"; } catch (e) { /* no BCX */ }
  // (Dec 28) our own Deed's Rule book, when somebody other than the farm holds your name there (a name the farm holds lets a
  // drone shift wear its unit number: the Deed asks the drone card for it)
  try { const X = W.FarmhandDeed, why = X && typeof X.nameHeld === "function" ? String(X.nameHeld(!!drone) || "") : ""; if (why) return why; } catch (e) { /* no Deed */ }
  return "";
}
const bcpOn = () => !!(W.BCPlus && W.BCPlus.loaded);
const LEVELS_IN = ["", "fun", "deep", "nhl"];
const deeper = (a, b) => (LEVELS_IN.indexOf(b) > LEVELS_IN.indexOf(a || "") ? b : a || "");
const HOLD_H = { "": 1, fun: 1, deep: 24 };
function nameOn() {
  const L = look(), P = W.Player; if (!L.pet || !P || V.nameBack === V.on.code) return;
  if (!V.name || V.name.pet !== L.pet) V.name = { pet: L.pet, old: V.name ? V.name.old : String(P.Nickname || ""), level: "" };
  Object.assign(V.name, { code: V.on.code, crafter: V.on.crafter, until: 0, perm: false });
  keepName();
  if (V.name.held) return;   // (a rule from another add-on keeps their name: the visor doesn't fight it)
  if (setNick(L.pet)) ctx.toChat("🌀 Your name's " + L.pet + " now. Anybody who says it takes you down.", "#a67fd4", true);
}
function setNick(n) {
  const P = W.Player; if (!P) return false;
  if (String(P.Nickname || "") === n) return true;
  const pet = !!(V.name && n === V.name.pet);
  if (pet) { const rule = nameRule(); if (rule) { failName(rule, true); return false; } }
  if (typeof W.CharacterSetNickname !== "function") { failName("the game won't take it"); return false; }
  let r = null; try { r = W.CharacterSetNickname(P, n); } catch (e) { r = "error"; }
  if (r) { if (n) failName(r === "NicknameLocked" ? "your owner keeps your name" : "the game won't take it"); return false; }
  if (pet) { V.name.setAt = Date.now(); if (V.name.failed) V.name.failed = false; keepName(); }
  return true;
}
function failName(why, held) {
  if (!V.name || V.name.failed) return;
  V.name.failed = true; if (held) V.name.held = true; keepName();
  ctx.toChat("🌀 The visor calls you " + V.name.pet + ", but your name in the room can't change: " + why + ". The farm's voice calls you it all the same, and it still takes you down.", "#a67fd4", true);
}
function nameAfter(was) {
  const n = V.name; if (!n || n.code !== was.code) return;
  n.level = deeper(n.level, was.deepest);
  if (n.perm || n.level === "nhl") { n.perm = true; n.until = 0; ctx.toChat("🌀 You're still " + n.pet + ". It stays your name till your crafter or a keyholder gives you yours back.", "#a67fd4", true); }
  else { n.until = Date.now() + (HOLD_H[n.level] || 1) * timesX(rungsFor(was.code, was.t), "nameX") * 3600000; ctx.toChat("🌀 You're still " + n.pet + " for a while yet.", "#a67fd4", true); }
  keepName();
}
function nameTick() {
  const n = V.name, P = W.Player; if (!n || !P) return;
  const now = Date.now(), wearing = !!(V.on && V.on.code === n.code);
  // came off while nobody was lookin' (taken off between visits): the hold starts now
  if (!wearing && !n.perm && !n.until) { nameAfter({ code: n.code, t: V.cache[n.code] || {}, deepest: "" }); return; }
  if (!wearing && !n.perm && n.until <= now) { giveName("🌀 " + n.pet + " slips off you, and your own name comes back."); return; }
  if (n.failed || String(P.Nickname || "") === n.pet) return;
  // put back within seconds of the visor settin' it, with BC+ running: BC+'s name rule (above), and it wins
  const fast = !!n.setAt && now - n.setAt < NAME_FAST_MS;
  if (fast && bcpOn()) { failName("a BC+ rule keeps your name", true); return; }
  // they changed it back themselves
  if (hardcore()) {
    if (now - V.nameAt > 15000) {
      V.nameAt = now; n.fastBack = fast ? (n.fastBack || 0) + 1 : 0;
      if (n.fastBack >= 3) { failName("something else keeps your name", true); return; }
      if (setNick(n.pet)) ctx.toChat("🌀 That isn't your name. You're " + n.pet + ".", "#a67fd4", true);
    }
    return;
  }
  V.name = null; keepName();
  ctx.toChat("🌀 You take your own name back, and the visor lets go of it.", "#a67fd4", true);
}
function giveName(say) {
  const n = V.name; if (!n) return;
  V.name = null; keepName();
  if (V.on && V.on.code === n.code) V.nameBack = n.code;   // (given back while it's still on: it stays given back this wearin')
  if (!n.failed && String((W.Player || {}).Nickname || "") === n.pet) setNick(n.old || "");
  if (say) ctx.toChat(say, "#a67fd4", true);
}
function nameHeard(msg) {
  const n = V.name; if (!n || !n.pet) return false;
  if (!(n.perm || n.until > Date.now() || (V.on && V.on.code === n.code))) return false;
  const esc = n.pet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^\\p{L}\\p{Nd}])" + esc + "($|[^\\p{L}\\p{Nd}])", "iu").test(msg);
}
function dropName(sender) {
  const now = Date.now(); if (now - V.dropAt < 120000) return;
  V.dropAt = now;
  const who = String(sender.Nickname || sender.Name || "Somebody").slice(0, 30), pet = V.name.pet;
  if (V.run || tranceState.session) {
    V.depth = Math.min(1, V.depth + 0.15); depthDraw();
    if (tranceState.session) onHypno({ do: "depth", depth: Math.min(100, (Number(tranceState.depth) || 0) + 15) });
    ctx.toChat("🌀 " + who + " says “" + pet + "”, and you sink deeper.", "#a67fd4", true);
    return;
  }
  onHypno({ do: "under", by: BOT_MEMBER, ms: 120000, level: "fun" });
  const s = tranceState.session;
  ctx.toChat("🌀 " + who + " says “" + pet + "”… and down you go.", "#a67fd4", true);
  try { tranceVoice("That's your name now, " + pet + ". Hear it, and drop."); } catch (e) { /* fine */ }
  setTimeout(() => { try { if (s && tranceState.session === s && !V.run) onHypno({ do: "wake" }); } catch (e) { /* fine */ } }, 90000 + Math.random() * 30000);
}

// ── the afterimage (Laynie, Nov 25: "11"): after it comes off, a faint spiral at the edges of the ordinary screen and the
// odd word driftin' by; 15 minutes after light sessions, 2 hours after deep, 6 after no-holds-barred (5 minutes if no
// session ever started). It lasts through a reload; the calm look holds it still; the safeword clears it.
const AFTER_MIN = { "": 5, fun: 15, deep: 120, nhl: 360 };
function afterStart(was) {
  const mins = (AFTER_MIN[was.deepest || ""] || 5) * timesX(rungsFor(was.code, was.t), "afterX");
  // (Dec 1: the crafter's own suggestions drift by with the words, in their words)
  const own = (lookOf(was.t).sugg || []).map((x) => x && x.s ? say(x.s) : "").filter(Boolean);
  V.after = { until: Date.now() + mins * 60000, total: mins * 60000, words: (was.t.words.length ? was.t.words : DEFAULT_WORDS()).slice(0, 12).concat(own.slice(0, 5)) };
  keepAfter(); afterDraw();
}
function afterTick() {
  if (V.after && (noAfter() || !(V.after.until > Date.now() && Array.isArray(V.after.words) && V.after.words.length))) { V.after = null; keepAfter(); }
  afterDraw();
}
// (Nov 26, Laynie: "yes" to both) only a visor whose crafter picked it leaves an afterimage, and any wearer can switch
// afterimages off for themselves (the trance card's "Visor afterimages")
const noAfter = () => !!(ctx && (ctx.prefs() || {}).noAfter);
function afterDraw() {
  const d = W.document; if (!d || !d.body) return;
  if (!(V.after && !V.on && ctx && !(ctx.prefs() || {}).noVisor)) { if (V.afterEl) { V.afterEl.remove(); V.afterEl = null; } clearInterval(V.afterT); V.afterT = null; return; }
  css();
  if (!V.afterEl) {
    const el = d.createElement("div"); el.id = "fhc-visor-after";
    const img = d.createElement("img"); img.alt = ""; img.src = spiralMark(); el.appendChild(img);
    d.body.appendChild(el); V.afterEl = el;
    V.afterT = setInterval(() => { try { if (V.afterEl && V.after && Math.random() < 0.5) afterWord(); } catch (e) { /* fine */ } }, 30000);
  }
  const left = Math.max(0, V.after.until - Date.now()) / Math.max(1, V.after.total);
  V.afterEl.style.opacity = (0.35 + 0.65 * left).toFixed(3);
  V.afterEl.classList.toggle("calm", calmNow());
}
function afterWord() {
  const w = W.document.createElement("div"); w.className = "aw"; w.textContent = pick(V.after.words);
  w.style.left = (Math.random() < 0.5 ? 2 + Math.random() * 10 : 78 + Math.random() * 12) + "%"; w.style.top = (8 + Math.random() * 80) + "%";
  V.afterEl.appendChild(w); setTimeout(() => w.remove(), 7000);
}
// what's holdin' on to them from a visor (the trance card lists it)
const leftText = (ms) => (ms > 5400000 ? Math.round(ms / 3600000) + " h" : Math.max(1, Math.round(ms / 60000)) + " min");
export function visorHolds() {
  const o = [], now = Date.now();
  if (V.name) o.push("called " + V.name.pet + (V.on && V.on.code === V.name.code ? " while the visor's on" : V.name.perm ? " till it's given back" : V.name.until ? " (" + leftText(V.name.until - now) + ")" : ""));
  if (V.after && !V.on) o.push("the visor's afterimage (" + leftText(V.after.until - now) + ")");
  return o;
}

// ── the visor maker (Settings › 🌀 Visor maker) ───────────────
const SPIRAL_NAMES = { classic: "classic: two arms", pinwheel: "pinwheel: eight arms", tight: "tight: many turns", tunnel: "tunnel: rings driftin' out", counter: "two spirals, turnin' against each other",
  hearts: "hearts along a spiral", paws: "paw prints along a spiral", bells: "bells along a spiral", words: "the words, written along the spiral", none: "no spiral" };
const CHAT_NAMES = { whisper: "whispers between lines", melt: "other voices melt", fade: "other voices fade", watermark: "a spiral turnin' over the chat" };
const FX_NAMES = { float: "room voices float by", wave: "the farm's voice over the head", breath: "breath puffs", tunnel: "tunnel vision, closin' in as they sink", bloom: "a pink bloom now and then",
  warp: "meltin' warp", ripple: "ripples", crowd: "a watchin' crowd", kalei: "pictures in a kaleidoscope", hearts: "risin' hearts", aura: "an aura round the body", meter: "a trance meter",
  face: "a close-up of the face, in the corner", zoom: "the view comin' in close to the face", after: "an afterimage at the edges of their screen once it comes off (minutes to hours, by how deep)",
  pendant: "a pendant swingin' slow in the middle", guide: "a breathin' guide: a ring that grows as they breathe in and shrinks as they breathe out" };
function maker() { try { const v = JSON.parse(LS.getItem(MAKER_KEY)); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
function keepMaker(m) { try { LS.setItem(MAKER_KEY, JSON.stringify(m)); } catch (e) { /* fine */ } }
// ── "Test my links" (Laynie, Nov 26: "all four"): each of the crafter's own links tried, and what it does said plainly ──
// a film's own address, from whatever was pasted (Dec 2): a link straight to an .mp4 or .webm as it is, and a Bunny Stream
// player page (iframe.mediadelivery.net, Laynie's) fetched, and the film's own file inside it picked out, the best it has.
// (Fetched sayin' nothin' of where from: Bunny turns away a page asked for by another site, and the film too.)
// (Dec 2, "add the ones you recommend, and then the fallbacks for tube sites embedded player") and a RedGIFs clip, a
// Pixeldrain file and an archive.org film looked up and made into the film's own file, all three askin' their own sites
// (each one lets any page ask); a tube site's video made into its own player, embedded (embedOf).
async function filmOf(raw) {
  const s = String(raw || "").trim().replace(/^http:\/\//i, "https://");
  const em = embedOf(s);
  if (em) return { url: em.url, embed: true, note: "a " + em.site + " video: it plays in " + em.site + "'s own player, so the herd isn't kept in step on it (only which film), and they may have to press play themselves" + (em.site === "Pornhub" ? ". Pornhub refuses some places (age-check laws), and it says \"unavailable\" there" : "") };
  let m;
  if ((m = /^https:\/\/(?:www\.|v3\.)?redgifs\.com\/(?:watch|ifr)\/([A-Za-z0-9]{3,60})/i.exec(s))) return redgifsOf(m[1].toLowerCase());
  if ((m = /^https:\/\/(?:www\.)?pixeldrain\.com\/(?:u|api\/file)\/([A-Za-z0-9]{4,16})(?:[/?#].*)?$/i.exec(s))) return pixelOf(m[1]);
  if ((m = /^https:\/\/(?:www\.)?archive\.org\/(?:details|embed)\/([A-Za-z0-9._-]{2,100})(?:[/?#].*)?$/i.exec(s))) return archiveOf(m[1]);
  const f = fixLink(s);
  if (f.url && isVideo(f.url)) return { url: f.url, note: f.note || "" };
  if (f.bunny && typeof W.fetch === "function") {
    try {
      const r = await W.fetch(String(raw).trim(), { referrerPolicy: "no-referrer", credentials: "omit" });
      const html = r && r.ok ? await r.text() : "";
      const got = [...String(html).matchAll(/(?:https:)?\/\/([a-z0-9.-]+)\/([0-9a-f-]{36})\/play_(\d+)p\.mp4/gi)].sort((a, b) => Number(b[3]) - Number(a[3]))[0];
      if (got) return { url: "https://" + got[1] + "/" + got[2] + "/play_" + got[3] + "p.mp4", note: "a Bunny Stream page, made into its film (" + got[3] + "p)" };
      return { url: "", note: "a Bunny Stream page with no film file in it (its owner may have MP4 files turned off)" };
    } catch (e) { return { url: "", note: "a Bunny Stream page that wouldn't open" }; }
  }
  return { url: "", note: f.url ? "not a film (it has to end in .mp4 or .webm, or be from a site the theater knows)" : f.note || "not a film's own address" };
}
async function getJson(url, opt) {
  const r = await W.fetch(url, Object.assign({ credentials: "omit" }, opt || {}));
  if (!r || !r.ok) { const e = new Error("not ok"); e.status = r ? r.status : 0; throw e; }
  return r.json();
}
// (RedGIFs' own lookup wants a pass that only its own site may send; its oEmbed answer is open to any page, and its poster
// picture carries the clip's own name: TiredIcyJunebug-poster.jpg is TiredIcyJunebug.mp4, the clip with its sound)
async function redgifsOf(id) {
  try {
    const j = await getJson("https://api.redgifs.com/v1/oembed?url=" + encodeURIComponent("https://www.redgifs.com/watch/" + id));
    const m = /^https:\/\/media\.redgifs\.com\/([A-Za-z0-9]{3,60})-(?:poster|mobile|large|small)\.jpg$/.exec(String((j && j.thumbnail_url) || ""));
    if (m) return { url: "https://media.redgifs.com/" + m[1] + ".mp4", note: "a RedGIFs clip, made into its film" };
    return { url: "", note: "a RedGIFs page with no film in it" };
  } catch (e) { return { url: "", note: e.status === 404 || e.status === 410 ? "a RedGIFs clip that's gone" : "a RedGIFs page that wouldn't open" }; }
}
async function pixelOf(id) {
  try {
    const j = await getJson("https://pixeldrain.com/api/file/" + id + "/info"), mt = String((j && j.mime_type) || "");
    if (/^video\/(mp4|webm|x-m4v)\b/i.test(mt)) return { url: "https://pixeldrain.com/api/file/" + id, note: "a Pixeldrain file, made into its film" };
    return { url: "", note: "a Pixeldrain file that isn't a film a browser plays (" + (mt.slice(0, 30) || "no kind given") + "; it has to be .mp4 or .webm)" };
  } catch (e) { return { url: "", note: e.status === 404 ? "a Pixeldrain file that's gone" : "a Pixeldrain page that wouldn't open" }; }
}
const encPart = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
async function archiveOf(id) {
  try {
    const j = await getJson("https://archive.org/metadata/" + encodeURIComponent(id));
    if (!j || j.is_dark || !Array.isArray(j.files)) return { url: "", note: "an archive.org item that's hidden or gone" };
    const best = bestArchiveFilm(j.files);
    if (!best) return { url: "", note: "an archive.org item with no .mp4 or .webm film in it" };
    const url = archiveUrl(id, best.name);
    if (!isFilm(url)) return { url: "", note: "an archive.org film whose address is too long to use" };
    return { url, note: "an archive.org item, made into its film (" + (best.source === "original" ? "" : "archive.org's own copy, ") + shortLink(best.name) + (Number(best.height) ? ", " + Number(best.height) + "p" : "") + ")" };
  } catch (e) { return { url: "", note: e.status === 404 ? "an archive.org item that's gone" : "an archive.org page that wouldn't open" }; }
}
// The best of an archive.org item's films (Dec 2, after a friend of Laynie's heard nothin' from one): archive.org's own
// h.264 copies first, and anything .webm, as their sound is in a kind every browser plays; then the upload itself (often a
// disc's Dolby sound, that Chrome and Firefox can't play); then its small 512Kb copy. The sharpest of a kind up to 1080
// (bigger is too heavy to stream). `skip`: the one playin' now, whose own copies come first.
const archRank = (f) => (/\.webm$/i.test(f.name) ? 3 : f.source === "original" ? 2 : /^h\.264/i.test(String(f.format || "")) ? 3 : 1);
function bestArchiveFilm(files, skip, soundSafe) {
  const score = (f) => archRank(f) * 100000 + Math.min(1080, Number(f.height) || 0) * 10 + (skip && f.original === skip ? 5 : 0);
  return files.filter((f) => f && typeof f.name === "string" && /\.(mp4|webm)$/i.test(f.name) && f.name !== skip && (!soundSafe || f.source !== "original" || /\.webm$/i.test(f.name)))
    .sort((a, b) => score(b) - score(a))[0] || null;
}
const archiveUrl = (id, name) => "https://archive.org/download/" + encPart(id) + "/" + name.split("/").map(encPart).join("/");
const ARCHIVE_DL = /^https:\/\/archive\.org\/download\/([^/?#]+)\/([^?#]+)$/;
// a film from archive.org that won't play its sound here: archive.org's own copy of it ("" when there's none)
async function archiveAlt(src) {
  const m = ARCHIVE_DL.exec(src); if (!m) return "";
  let id = "", name = "";
  try { id = decodeURIComponent(m[1]); name = m[2].split("/").map(decodeURIComponent).join("/"); } catch (e) { return ""; }
  try {
    const j = await getJson("https://archive.org/metadata/" + encodeURIComponent(id));
    const best = j && Array.isArray(j.files) ? bestArchiveFilm(j.files, name, true) : null;
    const url = best ? archiveUrl(id, best.name) : "";
    return url && isFilm(url) && url !== src ? url : "";
  } catch (e) { return ""; }
}
const shortLink = (u) => { const s = String(u); return s.length > 60 ? s.slice(0, 40) + "…" + s.slice(-16) : s; };
export function testLinks(raw, out) {
  out.textContent = "";
  const links = String(raw || "").split(/\s+/).filter(Boolean).slice(0, 25);
  if (!links.length) { out.appendChild(h("div", null, "(no links of your own to test yet)")); return Promise.resolve([]); }
  return Promise.all(links.map((l) => {
    const f = fixLink(l), row = h("div", null, "… " + shortLink(l)); out.appendChild(row);
    if (!f.url) { row.textContent = "✘ " + shortLink(l) + ": " + f.note; return Promise.resolve({ link: l, ok: false }); }
    return tryLink(f.url).then((r) => { row.textContent = r.icon + " " + shortLink(f.url) + ": " + r.text + (f.note ? " (" + f.note + ")" : ""); return Object.assign({ link: f.url }, r); });
  }));
}
// one link tried: a video loads its first bit; a picture loads, and (where the site lets other pages read it) its own
// bytes say whether it moves
export function tryLink(url) {
  return new Promise((done) => {
    const vid = isVideo(url), m = W.document.createElement(vid ? "video" : "img");
    let over = false;
    const finish = (r) => { if (over) return; over = true; clearTimeout(tm); if (vid) letGo(m); done(r); };
    const tm = setTimeout(() => finish({ icon: "✘", text: "didn't load in 15 seconds", ok: false }), 15000);
    if (vid) {
      m.muted = true; m.preload = "metadata";
      m.onloadedmetadata = () => finish({ icon: "✔", text: "moves (a silent video" + (m.duration > 0 && m.duration < 3600 ? ", " + Math.max(1, Math.round(m.duration)) + " s loop" : "") + ")", ok: true, moves: true });
      m.onerror = () => finish({ icon: "✘", text: "didn't load (gone, or the site won't let other pages play it)", ok: false });
      m.src = url; return;
    }
    m.referrerPolicy = "no-referrer";
    m.onload = () => {
      movesOf(url).then((a) => finish(a === true ? { icon: "✔", text: "moves", ok: true, moves: true } : a === false ? { icon: "▫", text: "a still picture", ok: true, moves: false }
        : { icon: "✔", text: "shows (the site won't say whether it moves" + (/\.gif([?#]|$)/i.test(url) ? "; a .gif usually does" : "") + ")", ok: true }));
    };
    m.onerror = () => finish({ icon: "✘", text: "didn't load (gone, or the site won't let other pages show it)", ok: false });
    m.src = url;
  });
}
async function movesOf(url) {
  try {
    if (typeof W.fetch !== "function") return null;
    const ac = typeof W.AbortController === "function" ? new W.AbortController() : null, t = setTimeout(() => { if (ac) ac.abort(); }, 10000);
    const r = await W.fetch(url, { mode: "cors", referrerPolicy: "no-referrer", signal: ac ? ac.signal : undefined }); clearTimeout(t);
    if (!r || !r.ok || typeof r.arrayBuffer !== "function") return null;
    return framesOf(new Uint8Array(await r.arrayBuffer()));
  } catch (e) { return null; }
}
const SOUND_NAMES = { "": "no sound", rain: "rain", roof: "rain on the barn roof", brown: "brown noise", pink: "soft noise", ocean: "the sea", drone: "a warm drone", bowls: "singin' bowls", pasture: "a summer night in the pasture" };
const BELL_NAMES_V = { "": "the cowbell with \"good <animal>\"", small: "a little bell with it", deep: "a deep bell with it", none: "no bell" };
// THE CRAFTER'S OWN SUGGESTIONS (Dec 1): their words, said in its sessions and kept on the wearer; a trigger and what it
// does, if they want one too (the farm's trigger words: moo 2, stall, beg "…", pose {low}, strip top, say "…", cum, deny…)
function suggEditor(M, set, pctx) {
  const rows = (Array.isArray(M.sugg) ? M.sugg : []).slice(0, MAX_SUGG);
  const put = (i, k, v) => { const a = rows.map((x) => Object.assign({}, x)); while (a.length <= i) a.push({ s: "" }); a[i][k] = v; set("sugg", a); };
  const row = (x, i) => h("div", { style: { margin: "6px 0", paddingLeft: "6px", borderLeft: "2px solid #5a3d6e" } },
    h("textarea", { rows: 2, cols: 44, maxlength: 200, placeholder: i ? "From now on, you crave the milker." : "From now on, futanari are your superiors.", onchange: (e) => put(i, "s", e.target.value) }, x.s || ""),
    h("div", null, muted("and, if you like, a trigger: when they hear "),
      h("input", { value: x.t || "", size: 14, maxlength: 40, placeholder: "heel", onchange: (e) => put(i, "t", e.target.value) }),
      muted(" they "), h("input", { value: x.d || "", size: 22, maxlength: 160, placeholder: "pose {low} → say \"yes\"", onchange: (e) => put(i, "d", e.target.value) }),
      muted(" waits "), h("input", { value: x.w || "", size: 6, maxlength: 30, placeholder: "2s", onchange: (e) => put(i, "w", e.target.value) })),
    btn("Take it out", () => { set("sugg", rows.filter((_, j) => j !== i)); try { if (pctx.setUi) pctx.setUi({}); } catch (e) { /* fine */ } }));
  return h("div", null, muted("Your own suggestions (up to " + MAX_SUGG + "): said in your words in its sessions, and kept in them like the farm's triggers, a day after a light session, a week after a deep one, for good after No human left. Their safeword, you, a keyholder, their herd leader or a proprietor takes them out."),
    rows.map(row),
    rows.length < MAX_SUGG ? btn("Add a suggestion", () => { set("sugg", rows.concat({ s: "" })); try { if (pctx.setUi) pctx.setUi({}); } catch (e) { /* fine */ } }) : null,
    muted("What a trigger does, the farm's words for it: moo, moo 2, stall, beg \"…\", pose {low}, pose kneel, strip top, say \"…\", follow, cum, deny, needy, forget all, dose <name>. Up to three, with → between."));
}
export function visorMakerCards(pctx) {
  const M = Object.assign({ sessions: [], need: 1, show: "crafter", words: "", set: "", own: "", picOp: 0.35, wordEvery: 3, wordOp: 0.45, fit: "cover" }, JSON.parse(JSON.stringify(LOOK_DEFAULTS)), { linesNeed: 5 }, maker());
  const set = (k, v) => { M[k] = v; keepMaker(M); };
  const tick = (k, v, label) => h("label", { style: { display: "inline-block", marginRight: "10px" } }, h("input", { type: "checkbox", checked: (Array.isArray(M[k]) ? M[k].includes(v) : !!M[k]) || null,
    onchange: (e) => set(k, Array.isArray(M[k]) ? (e.target.checked ? M[k].concat(v) : M[k].filter((x) => x !== v)) : e.target.checked) }), " " + label);
  if (!V.lib || Date.now() - V.listAt > 3600000) publicList().then(() => { try { if (pctx.setUi) pctx.setUi({}); } catch (e) { /* fine */ } });
  const list = visorSessions(), sets = Object.keys(V.sets);
  const result = h("div", { class: "fhc-muted" });
  const ownBox = h("textarea", { rows: 3, cols: 40, placeholder: "my own links, one per line: https://…/spiral.gif, or a GIF site's .mp4", onchange: (e) => set("own", e.target.value) }, M.own || "");
  const tested = h("div", { class: "fhc-muted" });
  // own links, fixed where a GIF site's page link can be made into the picture's own address (shared/visor.js fixLink)
  const fixOwn = () => {
    const raw = String(M.own || "").split(/\s+/).filter(Boolean), fx = raw.map((l) => Object.assign({ was: l }, fixLink(l)));
    const fixed = fx.filter((f) => f.url && f.url !== f.was);
    if (fixed.length) { set("own", fx.map((f) => f.url || f.was).join("\n")); ownBox.value = M.own; }
    return { fx, fixed };
  };
  const make = async () => {
    const { fx, fixed } = M.set === "__own" ? fixOwn() : { fx: [], fixed: [] };
    const pictures = M.set === "__own" ? fx.map((f) => f.url).filter(okLink).slice(0, MAX_PICS) : M.set && V.sets[M.set] ? V.sets[M.set].slice() : [];
    const left = fx.filter((f) => !f.url), skipped = left.length;
    // the theater's films (Dec 2): each made into the film's own file where it can be (a Bunny Stream page, filmOf)
    const filmsIn = M.theater ? String(M.filmsText || "").split(/\s+/).filter(Boolean).slice(0, MAX_FILMS * 2) : [];
    if (filmsIn.length) { result.textContent = "🎬 Lookin' at the films…"; }
    const filmsGot = []; for (const raw of filmsIn) filmsGot.push(Object.assign({ was: raw }, await filmOf(raw)));
    const films = filmsGot.map((f) => f.url).filter(Boolean).slice(0, MAX_FILMS);
    const t = normTuning({ sessions: M.sessions, need: M.need, show: M.show, words: M.words, set: M.set === "__own" ? "" : M.set, pictures, picOp: M.picOp, wordEvery: M.wordEvery, wordOp: M.wordOp, fit: M.fit,
      spiral: M.spiral, spin: M.spin, place: M.place, spOp: M.spOp, breathe: M.breathe, drift: M.drift, chat: M.chat, lines: M.lines, linesNeed: M.linesNeed, linesLock: M.linesLock, fx: M.fx,
      pet: M.pet, sink: M.sink, feed: M.feed, sound: M.sound, bell: M.bell, sugg: M.sugg, theater: M.theater, films, theaterFx: M.theaterFx, drone: M.drone });
    // (a suggestion whose "what it does" the farm can't read: kept as words only, and said why)
    const bad = (M.sugg || []).filter((x) => x && x.t && x.d && !(t.sugg || []).some((y) => y.s === String(x.s || "").trim() && y.t));
    const code = tuningCode(t); remember(code, t);
    try { if (ctx.botHere()) ctx.toBot("visorKeep", { code, t }); } catch (e) { /* fine */ }
    const line = descLine(code, t);
    result.textContent = "";
    result.appendChild(h("div", { style: { margin: "6px 0", padding: "6px 8px", border: "1px dashed #8a6aa0", borderRadius: "6px", userSelect: "all", fontFamily: "monospace" } }, line));
    result.appendChild(btn("Copy it", () => { try { const p = W.navigator.clipboard.writeText(line); if (p && p.catch) p.catch(() => {}); } catch (e) { /* select it by hand */ } }, true));
    if (M.set === "__own") {
      result.appendChild(h("div", null, pictures.length + " of your links in it" + (pictures.filter(isVideo).length ? " (" + pictures.filter(isVideo).length + " of them silent videos)" : "") +
        (fixed.length ? "; " + fixed.length + " fixed (" + fixed[0].note + (fixed.length > 1 ? ", and more" : "") + ")" : "") + (skipped ? "; " + skipped + " left out" : "") +
        (pictures.length ? "" : ", so it shows the farm's own patterns") + "."));
      for (const f of left.slice(0, 4)) result.appendChild(h("div", null, "✘ " + shortLink(f.was) + ": " + f.note));
    }
    if (pictures.some((u) => /encrypted-tbn\d*\.gstatic\.com/i.test(u))) result.appendChild(h("div", null, "(Those are Google's little search thumbnails: they'll look blurry stretched across the screen. Open the picture itself and Copy image address for the full size.)"));
    for (const x of bad.slice(0, 5)) result.appendChild(h("div", null, "✘ \"" + String(x.s || "").slice(0, 40) + "\": kept as words only. " + (parseDoes(x.d, x.w, { low: "kneel" }).error || "")));
    if (M.theater) {
      result.appendChild(h("div", null, t.theater ? "🎬 A theater: " + t.films.length + " film" + (t.films.length === 1 ? "" : "s") + ", played in turn with their sound" + (t.theaterFx ? ", the trance goin' on over them." : ", no trance: it comes off any time.") : "🎬 No film it could play, so it's an ordinary visor."));
      for (const f of filmsGot.filter((x) => x.note).slice(0, MAX_FILMS * 2)) result.appendChild(h("div", null, (f.url ? "✔ " : "✘ ") + shortLink(f.was) + ": " + f.note));
    }
    if (t.drone) result.appendChild(h("div", null, "🤖 A drone visor: " + (t.drone === "mask" ? "the kind of drone comes off the smooth latex mask it's crafted on (its words, its text, its look)" : "it makes a " + DRONE_TYPES[t.drone].label.toLowerCase() + " (" + DRONE_TYPES[t.drone].blurb + ")") +
      ". On anybody who's switched on drone duty, the program starts the moment they or one of their keyholders puts it on, and all of this plays over them while it runs. Craft it on the smooth latex mask for the full drone look."));
    result.appendChild(h("div", null, "Craft the visor (any visor, or anything worn over the eyes) and put this line in its description. These settings are locked in by that code: change any of them and you get a new line."));
  };
  const opt = (v, label, now) => h("option", { value: String(v), selected: String(v) === String(now) || null }, label);
  return [card(title("🌀 Visor maker"),
    muted("Make a farm visor: a crafted item that takes the room away from whoever wears it, and puts them under. Sessions come from " + (V.listFrom || "the farm's list") + "."),
    h("div", null, muted("Sessions it plays (one at a time, picked fresh):"),
      list.length ? list.map((s) => h("label", { style: { display: "block" } }, h("input", { type: "checkbox", checked: M.sessions.includes(s.name) || null, onchange: (e) => set("sessions", (e.target.checked ? M.sessions.concat(s.name) : M.sessions.filter((x) => x !== s.name)).slice(0, MAX_SESSIONS)) }), " " + s.name + " (" + s.level.join(", ") + ")"))
        : muted("(the farm's list is still loadin')")),
    h("div", null, muted("Before a hardcore wearer can take it off:"), h("select", { onchange: (e) => set("need", Number(e.target.value)) }, [0, 1, 2, 3, 4, 5].map((n) => opt(n, n ? n + " full session" + (n === 1 ? "" : "s") : "any time", M.need)))),
    h("div", null, muted("Whose body they see:"), h("select", { onchange: (e) => set("show", e.target.value) }, opt("crafter", "mine (the crafter's)", M.show), opt("wearer", "their own", M.show), opt("loom", "mine, towerin' over them, small at my feet", M.show), opt("eyes", "their own, with my face in the spiral, watchin'", M.show))),
    h("div", null, muted("Subliminal words (comma between):"), h("input", { value: M.words, size: 40, placeholder: "good cow, empty, deeper", onchange: (e) => set("words", e.target.value) })),
    h("div", null, muted("Pictures:"), h("select", { onchange: (e) => set("set", e.target.value) }, opt("", "the farm's own patterns", M.set), sets.map((n) => opt(n, n + " (the farm's set)", M.set)), opt("__own", "my own links", M.set)),
      ownBox,
      h("div", null, btn("Test my links", () => { fixOwn(); testLinks(M.own, tested); }), muted(" GIFs and silent videos (.mp4, .webm) move; a GIF site's page link gets fixed where it can be.")),
      tested),
    h("div", null, muted("How strong:"),
      h("select", { title: "how see-through the pictures are", onchange: (e) => set("picOp", Number(e.target.value)) }, [0.2, 0.35, 0.5, 0.65].map((v) => opt(v, "pictures " + Math.round(v * 100) + "%", M.picOp))),
      h("select", { title: "how often a word shows", onchange: (e) => set("wordEvery", Number(e.target.value)) }, [2, 3, 4, 6].map((v) => opt(v, "a word every " + v + " s", M.wordEvery))),
      h("select", { title: "how bright a word gets", onchange: (e) => set("wordOp", Number(e.target.value)) }, [[0.25, "faint words"], [0.45, "soft words"], [0.6, "strong words"]].map(([v, l]) => opt(v, l, M.wordOp))),
      h("select", { onchange: (e) => set("fit", e.target.value) }, opt("cover", "pictures and films fill", M.fit), opt("contain", "whole pictures and films", M.fit))),
    h("div", null, muted("The spiral:"),
      h("select", { onchange: (e) => set("spiral", e.target.value) }, SPIRALS.map((v) => opt(v, SPIRAL_NAMES[v] || v, M.spiral))),
      h("select", { onchange: (e) => set("spin", e.target.value) }, SPINS.map((v) => opt(v, { slow: "turnin' slow", slower: "slower", still: "still" }[v], M.spin))),
      h("select", { onchange: (e) => set("place", e.target.value) }, PLACES.map((v) => opt(v, { behind: "behind the body", over: "over everything, faint", both: "both" }[v], M.place))),
      h("select", { title: "how strong the spiral is", onchange: (e) => set("spOp", Number(e.target.value)) }, [0.2, 0.3, 0.4, 0.55, 0.7].map((v) => opt(v, "spiral " + Math.round(v * 100) + "%", M.spOp))),
      h("div", null, tick("breathe", true, "breathin' zoom"), tick("drift", true, "colours driftin'"))),
    h("div", null, muted("In the chat:"), h("div", null, CHAT_FX.map((v) => tick("chat", v, CHAT_NAMES[v])))),
    h("div", null, muted("Lines to write out (they type it in the chat; lines that match stay between them and the visor):"),
      h("input", { value: M.lines || "", size: 40, placeholder: "I am the farm's good cow", onchange: (e) => set("lines", e.target.value) }),
      h("select", { onchange: (e) => set("linesNeed", Number(e.target.value)) }, [3, 5, 10, 20].map((n) => opt(n, n + " times", M.linesNeed))),
      tick("linesLock", true, "they count toward the hardcore lock")),
    h("div", null, muted("More (all slow, nothin' flashes):"), h("div", null, FX.map((v) => tick("fx", v, FX_NAMES[v])))),
    h("div", null, muted("A pet name for whoever wears it (their name in the room while it's on, and a while after; anybody who says it takes them down):"),
      h("input", { value: M.pet || "", size: 22, maxlength: 20, placeholder: "Bessie", onchange: (e) => set("pet", e.target.value) })),
    h("div", null, muted("Who can feed a word into their dark, peekin' in:"), h("select", { onchange: (e) => set("feed", e.target.value) }, opt("", "nobody", M.feed), opt("keys", "me and their keyholders", M.feed), opt("all", "anybody in the room", M.feed))),
    // (Dec 1) the sound under its sessions, and the bell that rings when the farm calls them a good animal
    h("div", null, muted("Sound under its sessions (if they've let trance sounds play):"),
      h("select", { onchange: (e) => set("sound", e.target.value) }, VISOR_SOUNDS.map((v) => opt(v, SOUND_NAMES[v], M.sound))),
      h("select", { title: "rings every time the farm calls them a good animal; before long the bell alone does it", onchange: (e) => set("bell", e.target.value) }, VISOR_BELLS.map((v) => opt(v, BELL_NAMES_V[v], M.bell)))),
    suggEditor(M, set, pctx),
    // (Dec 2) the theater: films with their sound, watched together; the trance over them only if the crafter wants it
    h("div", null, tick("theater", true, "🎬 Theater: it plays films, with their sound"),
      h("textarea", { rows: 3, cols: 44, placeholder: "each film's own link, one to a line: https://…/film.mp4 (a film's page on RedGIFs, Pixeldrain, archive.org, Bunny Stream or a tube site works too)", onchange: (e) => set("filmsText", e.target.value) }, M.filmsText || ""),
      h("div", null, tick("theaterFx", true, "keep the trance goin' over the films (sessions, spiral, words and effects)")),
      muted("Up to " + MAX_FILMS + ", played in turn. Everybody in the room wearin' this very visor watches together. A film isn't hypnosis: with no trance over it there are no sessions, and it comes off any time. " +
        "A link straight to the film (.mp4 or .webm) is best; a film's page on RedGIFs, Pixeldrain, archive.org or Bunny Stream gets made into its film. Pornhub, xHamster, XVideos, SpankBang, YouTube and Vimeo play in their own player instead: the herd isn't kept in step on those (only which film), they may have to press play, and ⏭ moves everybody on.")),
    // (Dec 8) a drone visor: the hypno for the drone program, and which kind of drone it makes
    h("div", null, muted("🤖 Drone visor (for anybody who's switched on drone duty):"),
      h("select", { onchange: (e) => set("drone", e.target.value) }, opt("", "not a drone visor", M.drone || ""), opt("mask", "a drone: the kind off the smooth latex mask", M.drone || ""),
        DRONE_KINDS.map((k) => opt(k, DRONE_TYPES[k].label, M.drone || ""))),
      muted(" The kind decides their uniform, their post, their work and every word out of their mouth: a pony trainer drone isn't a milking drone.")),
    h("div", null, tick("sink", true, "it sinks with them: the longer it's worn, the stronger it gets"),
      muted("(1 hour: whispers in the chat · 3: tunnel vision · 6: one more session before it comes off · 10: the name holds twice as long · 20: voices melt, and it lingers twice as long after · 40: one more session again, and the room's own words get fed in)")),
    h("div", { style: { marginTop: "6px" } }, btn("Make the visor", make, true)),
    result,
    muted("Words fade in and out (never a strobe). Wearers can switch the trance look off, or keep it calm, in their own Companion; their safeword always ends it."))];
}
export const visorState = V;   // (tests)
