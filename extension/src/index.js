/* WHAT'S IN THIS FILE (index.js)
   The Companion's front door: connects to the farm bot with hidden messages, sends your commands,
   routes what comes back (answers, notices, yes/no, docs, outfits, voice) to the panel, and says so if
   nothin' comes back.
*/
// Farmhand Companion: the player-side extension for B&B Farm.
// When the farm bot is in my room, I tell it I'm here; from then on it sends me your live state
// (roles, keys, switches, numbers), its answers, yes/no questions, and staff lookups as hidden
// messages, and the panel shows them in the right place instead of whispers and beeps.
import sdkModule from "bondage-club-mod-sdk";
import { registerInk } from "../../shared/ink/ink.js";
// the farm's counts for your live ink (state.ink from the farm girl), to whichever add-on carries the ink
const inkCounts = (c) => { try { if (c && window.__farmInk && typeof window.__farmInk.counts === "function") window.__farmInk.counts(c); } catch (e) { console.warn("[Farmhand Companion] ink counts:", e); } };
import { makeMsg, readMsg } from "../../shared/protocol.js";
import { bellyHeard } from "../../shared/belly.js";
import { VERSION } from "./version.js";
import { speciesKeyOf } from "../../shared/species.js";
import { mooify } from "../../shared/noises.js";
import { BOT_MEMBER, HELLO_EVERY_MS, PREFS_KEY } from "./config.js";
import { Panel } from "./panel.js";
import { captureOutfit, wearOutfit, topUpOutfit, changeBack, hasBackup, outfitNeeds, sceOwn, SCE_INSTALL } from "./outfits.js";
import { looksAll, lookSave, lookWear, lookDress, lookRename, lookDelete, lookDressing, lookWhere, LOOKS_MAX } from "./looks.js";   // your own looks (Dec 3)
import { markBody, washMarks, rinseMarks, stripMe, dressMe, keptClothes, gearNoSlots, GEAR_KINDS, syncFarmGear, syncShape, scaleTrialCleanup, treatiseCleanup, farmPieceIn, gearFreedHere, fusedTug, farmGearLetGo, ECHO_TELEPORTER } from "./marks.js";
import { initBelly } from "./belly.js";
import { initDrawnBody, onBodyMsg, onFarmLook, farmLookWanted, drawnBodyFarmState, drawnBodyFillCheck, drawnBodyRedrawFor } from "./drawnbody.js";
import { initStatue, onStatueMsg, statueCheck } from "./statue.js";
import { initMesses, onMessMsg, messFromMark, messWash, messRinse, messBrand, messRosy } from "./messes.js";
import { initPetTalk } from "./pettalk.js";   // animal speech at the top of a trainin' path (Dec 8, drones step 5)
import { initMemlog } from "./memlog.js";
import { initClientPage } from "./clientpage.js";   // the BC Client's Farm page (Dec 20)
import { initNetGuard } from "./netguard.js";
import { onFishReel } from "./fishing.js";   // ?fish: the reel is the game's own balance game (Dec 29)
import { initHomeward, homeKeep, homeLocalPass, homeWantOut, homeSafe, homeGate, homeHeld, homeStartHere, homeBotStart } from "./homeward.js";
import { initBotScreen, screenNapping } from "./botscreen.js";
import { initAllocWatch } from "./allocwatch.js";
import { initTrim } from "./trimpics.js";
import { initLocalSave } from "./localsave.js";
import { initChatlog, logRow } from "./chatlog.js";
import { initKeys, onWardMsg } from "./keys.js";
import { hardPrefsOf, setHardPrefsOn, hardNow } from "./hardlock.js";
import { remotePrefsOf, setRemoteOn } from "./remoteprefs.js";   // your switches, for your keyholders' Deed (Dec 25)
import { initSettings } from "./settings.js";
import { nurseryWear, nurseryOff, nurseryWorn, nurseryChange, nurseryPowderTick, nurseryStatsNow } from "./nursery.js";
import { trophyNews, trophyNext, trophyAnswered, trophyWear, trophyOff, trophyWorn } from "./trophies.js";
import { initCues, cueOff, lead, leadStop, face, sound, trance, drawMarkers, arouse, vibe, initBody, reinsState, mapWidth } from "./cues.js";
import { LS, onAccount, initAcct } from "./acct.js";   // each account its own (Nov 24)
import { initTrance, onHypno, tranceHello, tranceVoice, bellHeard } from "./trance.js";   // the farm's trance (Nov 25)
import { initVisor, onVisorMsg } from "./visor.js";   // the farm's visor (Nov 25)
import { watchInit, watchHook, watchBeep, farmLine, foldNote } from "./watchover.js";   // watchin' over someone: see / hear / speak no evil (Dec 8)
import { initSound, soundLevel, soundOn, bedOff, bedNow } from "./hypsound.js";   // trance sounds, made off the page's thread (Dec 1)
import { cbApply } from "./cbmode.js";   // colour-blind mode for the trance screens (Dec 1)
import { initHide } from "./hidehyp.js";   // the trance and visor step aside off the room screen (Nov 26, Sera's suggestion)
import { startUpdates, nudgeLine } from "./update.js";   // "a newer one's out", read off GitHub every few hours (Dec 2)
import { setupText } from "./setup.js";   // the setup check, for a proprietor who asks (Dec 2)
import { initDrone, onDroneMsg, droneHides, droneHello, droneSafe, droneNow, droneOn, droneOff, droneNick } from "./drone.js";   // drone duty (Dec 8)
import { initNuggetCut, onNugMsg } from "./nuggetcut.js";   // a nugget drone drawn without limbs, on every screen (Dec 8)
import { initAddonLoad } from "./addonload.js";   // other people's add-ons in one click: BC+ since FUSAM dropped it (Dec 23)
import { initPlainText } from "./plaintext.js";
import { initNeeds, onNeedsMsg, onNeedsFarm, needsCmd, needGive, needsSafe, needsFarmSpots } from "./needs.js";   // food, water, sleep, love (Dec 25)
import { initClicker, onClickMsg, clickCmd, clickAt, clickTakes } from "./clicker.js";   // clicker trainin' (Dec 25)
import { routineScene } from "./droneroutine.js";   // BC+'s messages read as plain text before BC+ sees them (Dec 24)

// the SDK ships as an old-style module; this digs the real thing out either way
const bcModSdk = sdkModule.default || sdkModule;

// Two copies installed (an old pasted one and one from the GitHub link): the second can't start, and the mod
// loader's own "already loaded" error doesn't say why. Say it plainly, in chat, once, and step aside.
function twoCopies(running) {
  const note = "🌾 Two copies of the Farmhand Companion are installed" + (running ? " (v" + running + " is running, v" + VERSION + " stepped aside)" : "") +
    ". Open Tampermonkey's dashboard and delete the older one, then reload.";
  console.warn("[Farmhand Companion] " + note);
  const t = setInterval(() => {
    if (window.CurrentScreen !== "ChatRoom" || typeof window.ChatRoomSendLocal !== "function") return;
    clearInterval(t);
    try { const p = window.document.createElement("div"); p.style.cssText = "color:#c9a35b;white-space:pre-wrap"; p.textContent = note; window.ChatRoomSendLocal(p.outerHTML); } catch (e) { /* the console has it */ }
  }, 3000);
  throw new Error("Farmhand Companion: another copy is already running");
}
if (window.__farmhandCompanion) twoCopies(window.__farmhandCompanion);
let mod;
try {
  mod = bcModSdk.registerMod({ name: "FarmhandCompanion", fullName: "B&B Farm Farmhand Companion", version: VERSION });
} catch (e) {
  if (/already|registered|loaded/i.test(String(e && e.message))) twoCopies(null);
  throw e;
}
window.__farmhandCompanion = VERSION;
registerInk(window, mod);   // the ink and brand slots in the wardrobe (shared/ink/ink.js): before anyone's outfit loads

const st = { panel: null, welcomed: false, lastHello: 0, parts: new Map() };
// Moo Juice: about half the words turn into the noise your animal makes (shared/noises.js, the Dispensary uses it too)

// simpler words for somebody who's gone under: depth 2 trims the longest words, 3 trims more and drops the capitals,
// 4 and 5 leave short words and little sighs
function dumbDown(text, depth) {
  const max = depth >= 4 ? 4 : depth === 3 ? 6 : 8, fillers = ["mm", "uh", "...", "nn"];
  let out = String(text).replace(/[A-Za-z']+/g, (w) => {
    if (w.length <= max) return w;
    if (depth >= 4) return Math.random() < 0.5 ? fillers[Math.floor(Math.random() * fillers.length)] : w.slice(0, 3) + "...";
    return Math.random() < (depth === 3 ? 0.7 : 0.4) ? w.slice(0, Math.max(3, max - 2)) + "..." : w;
  });
  if (depth >= 3) out = out.toLowerCase();
  return out;
}
// (Dec 28, seen live: a new cow flipped her switches from the panel with her wardrobe or settings open, and every one went
// by beep with "the farm girl isn't in your room") still in the room on the game's own screens opened from it: the
// game's own check, which the wardrobe, profile, settings and craftin' count for
const inRoomNow = () => { try { if (typeof window.ServerPlayerIsInChatRoom === "function") return !!window.ServerPlayerIsInChatRoom(); } catch (e) { /* the old way */ } return window.CurrentScreen === "ChatRoom"; };
const botHere = () =>
  inRoomNow() &&
  Array.isArray(window.ChatRoomCharacter) &&
  window.ChatRoomCharacter.some((c) => c.MemberNumber === BOT_MEMBER);

// the Companion on the bot's OWN account (both scripts on one page): talk to the bot directly
const onBotAccount = () => !!(window.Player && window.Player.MemberNumber === BOT_MEMBER);
const direct = () => onBotAccount() && window.Farmhand && typeof window.Farmhand.own === "function";
// THE FARM'S OWN INK (Nov 18, shared/ink/ink.js): what the farm girl says should be inked on you, put on (or taken off)
// by your own game, with "Farm can ink me" on. Her list comes in your panel state (farmInk); it's checked again every
// few minutes, so marker and henna come off once they've worn away.
function inkSync() {
  try {
    const I = window.__farmInk, s = st.lastState; if (!I || typeof I.farm !== "function" || !s || !st.gotState) return;
    const hard = !!hardNow();   // (the Deed's hardcore, or the Dispensary's)
    const r = I.farm(Array.isArray(s.farmInk) ? s.farmInk : [], !!(st.panel && st.panel.prefs.ink), { hard });
    if (!r) return;
    const name = (d) => String(d).replace(/([a-z])([A-Z])/g, "$1 $2");
    if (r.put.length) toChat("🔥 The farm's ink is on you now: " + r.put.map(name).join(", ") + ". It's in your wardrobe's Farm Brand and Farm Ink slots.", "#c79bd8");
    if (r.taken.length) toChat("🔥 The farm wanted its brand (" + r.taken.map(name).join(", ") + ") in your Farm Brand slot, but you've your own there. Take yours off and it'll go on.", "#c79bd8");
    if (r.full.length) toChat("🖋️ The farm wanted to ink " + r.full.map(name).join(", ") + " on you, but your four Farm Ink slots are full.", "#c79bd8");
  } catch (e) { console.warn("[Farmhand Companion] farm ink:", e); }
}
// a trophy the farm's just handed you (trophies.js): a line in chat, once; the offer itself waits in the panel
function trophyTell(list) {
  try { const t = trophyNews(list); if (t) { toChat(t, "#d9a400"); if (st.panel) st.panel.renderSoon(); } } catch (e) { console.warn("[Farmhand Companion] trophies:", e); }
}
// the farm's brand the old way (messes.js draws it): not when it's off, and not when it's already in your brand slot
function brandShown(b) {
  if (st.panel && st.panel.prefs.brandOff) return null;
  try { if (window.__farmInk && typeof window.__farmInk.farmBrandWorn === "function" && window.__farmInk.farmBrandWorn()) return null; } catch (e) { /* fine */ }
  return b;
}
// (every five minutes; in hardcore every minute, so the farm's ink pulled off is back on at once)
let inkTicks = 0;
setInterval(() => { inkTicks++; if (!st.gotState) return; if (hardNow() || inkTicks % 5 === 0) inkSync(); }, 60000);

function toBot(type, data) {
  if (direct() && window.Farmhand.own(Object.assign({}, data, { type }))) return;
  window.ServerSend("ChatRoomChat", makeMsg(type, data, BOT_MEMBER));
}

// again: the panel I have doesn't match what the farm girl's patchin' (or I have none): ask for a whole one
function hello(again) {
  st.lastHello = Date.now();
  if (again) st.seq = 0;
  // relay: whether this Companion posts farm emotes about you as your own (Toggles, on unless you switch it off)
  // seq and sh: which panel and which store I hold, so she doesn't send them again if they're still right (Oct 27)
  // limbs: this game has Echo's Limb Teleportation Device, so a wild trap's kit can take your arms and legs (Nov 20)
  let limbs = false; try { limbs = typeof window.AssetGet === "function" && !!window.AssetGet(window.Player.AssetFamily || "Female3DCG", "ItemAddon", ECHO_TELEPORTER); } catch (e) { /* no */ }
  // look: one of their own looks is ticked for Dress me (looks.js, Dec 3), so ?dressme puts that on
  let look = false; try { look = !!lookDressing(); } catch (e) { /* none */ }
  // drone: on shift as a drone (drone.js, Dec 8), so the farm puts them to work and leaves them be otherwise
  let drone; try { drone = droneHello(); } catch (e) { /* none */ }
  // client: playin' in the BC Client, so the farm kit points at its Add-ons list instead of Tampermonkey (Dec 28)
  let client = false; try { client = !!window.__bccAgent || /\bBCClient\//.test(navigator.userAgent); } catch (e) { /* no */ }
  // fish: it can run the game's balance game for a ?fish reel (fishing.js, Dec 29)
  toBot("hello", { ver: VERSION, relay: !(st.panel && st.panel.prefs.noRelay), off: st.panel ? cueOff() : {}, noSlots: st.panel ? gearNoSlots(st.panel.prefs) : [], seq: st.seq || 0, sh: st.storeH || "", w: !!st.welcomed, again: !!again, limbs, look, drone, client, fish: typeof window.MiniGameStart === "function" });
}
// the pieces an outfit or a look couldn't put on, because this game doesn't have them (an add-on not loaded): said plainly
function needNote(r) {
  if (!r || !r.need) return "";
  return " " + r.need + " piece" + (r.need === 1 ? "" : "s") + " need" + (r.need === 1 ? "s" : "") + " an add-on your game hasn't got loaded" +
    (r.needSce ? " (" + (r.needSce === r.need ? "" : r.needSce + " of them ") + "SCE's: " + SCE_INSTALL + ")" : "") +
    ", so your own clothes stayed in " + (r.need === 1 ? "that spot" : "those spots") + ".";
}
// put on the look ticked for Dress me, and tell the farm girl (a contract's tack goes back on over it: bot 10c-outfits.js)
function wearDressLook() {
  const l = lookDressing();
  if (!l) { st.panel.add("👗 You've no look ticked for Dress me. Tick one in Settings › 🪞 Body and look › 👗 Outfits.", "notice"); return false; }
  const r = lookWear(l.i);
  st.panel.add(r.ok ? "👗 In your own look, " + r.name + ": " + r.worn + " piece" + (r.worn === 1 ? "" : "s") + "." +
    (r.skipped ? " " + r.skipped + " spot" + (r.skipped === 1 ? " was" : "s were") + " locked, so I left 'em be." : "") + needNote(r) : "👗 Couldn't put your look on: " + r.why + ".", "notice");
  if (r.ok && botHere()) toBot("outfitAnswer", { answer: "look", worn: r.worn, name: String(r.name || "").slice(0, 30) });
  return !!r.ok;
}
// a patch that doesn't fit: ask once, not once per patch while the whole panel is on its way
function askWhole() {
  if (Date.now() - (st.wholeAt || 0) < 8000) return;
  st.wholeAt = Date.now();
  hello(true);
}
// the store's shelf, kept on this computer: after a reload she only sends it if it changed (11 KB saved each time)
const STORE_KEY = "fhc-store";
function loadStore() {
  try { const o = JSON.parse(window.localStorage.getItem(STORE_KEY) || "null"); if (o && Array.isArray(o.items) && typeof o.h === "string") { st.store = o.items; st.storeH = o.h; } } catch (e) { /* none saved */ }
}
function keepStore() {
  try { if (st.storeH) window.localStorage.setItem(STORE_KEY, JSON.stringify({ h: st.storeH, items: st.store })); } catch (e) { /* full or blocked: she'll send it again */ }
}

// emojis break in BC's chat, and round brackets make a line out-of-character (seen map-wide): chat lines get neither
const EMOJI = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[\uFE0F\u200D\u20E3])/gu;
const forChat = (s) => String(s).replace(EMOJI, "").replace(/[ \t]{2,}/g, " ").replace(/^([*]?)[ \t]+/gm, "$1").trim();
const inCharacter = (s) => String(s).replace(/\(/g, "[").replace(/\)/g, "]");

// The bot asks this Companion to post a farm emote about YOU as your own emote ("**…" in BC: no name in
// front), so exactly the people who can see you see it. Only ever a line that names you; never speech.
// If it can't (you switched it off, an owner rule blocks emotes, or too many at once), the bot is told
// and sends it privately to the people near you instead.
function relay(m) {
  const text = inCharacter(forChat(m.text || "")).slice(0, 900);
  const P = window.Player || {}, names = [P.Nickname, P.Name].filter(Boolean).map((n) => String(n).toLowerCase());
  const now = Date.now();
  st.relayed = (st.relayed || []).filter((t) => now - t < 60000);
  const blocked = typeof window.ChatRoomOwnerPresenceRule === "function" && (() => { try { return window.ChatRoomOwnerPresenceRule("BlockEmote", null); } catch (e) { return false; } })();
  const ok = text && names.some((n) => text.toLowerCase().includes(n)) && !st.panel.prefs.noRelay && !blocked && st.relayed.length < 8;
  if (!ok) { toBot("relayNo", { id: m.id }); return; }
  st.relayed.push(now);
  // (LSCG wakes anybody it has under at an emote sayin' "snaps": an invisible word joiner splits it, it reads the same)
  window.ServerSend("ChatRoomChat", { Type: "Emote", Content: "*" + text.replace(/\b(snap)(s)\b/gi, "$1⁠$2") });
}

function sendCommand(text, typed) {
  text = String(text || "").trim();
  if (!text) return;
  // (homeward.js) a roam pass asked for: a permanent contract's door is shut, so the Companion walks them out; a safeword:
  // nobody whistles them home for a while
  try { if (/^roam (start|go|now|on)$/i.test(text)) homeWantOut(); if (/^(safe|safeword|red)$/i.test(text)) homeSafe(); } catch (e) { /* fine */ }
  try { if (/^(safe|safeword|red)$/i.test(text)) droneSafe(); } catch (e) { /* fine */ }   // (drone.js) off shift at once, lock or no lock
  try { if (/^(safe|safeword|red)$/i.test(text)) needsSafe(); } catch (e) { /* fine */ }   // (needs.js) a doze ends, the sleepy dark lifts
  // (Dec 8) the farm girl's away and a proprietor's holdin' the gate: the pass starts right here, for her books later
  try { if (/^roam (start|go|now|on)$/i.test(text) && !botHere() && homeHeld()) { if (!homeStartHere()) st.panel.add("🧭 You haven't got a roam pass, sugar, and the farm girl's away, so none can be bought right now. Ask a proprietor for a pass, or wait for her.", "notice"); return; } } catch (e) { /* fine */ }
  if (botHere()) {
    if (!st.welcomed) hello();
    toBot("cmd", typed ? { text } : { text, btn: true });   // btn: a button or switch, never an answer to a question
    // if nothin' comes back, say so: a quiet failure is the hardest kind to find
    const sentAt = Date.now();
    st.lastSent = sentAt;
    setTimeout(() => {
      if (st.lastHeard >= sentAt || st.lastSent !== sentAt) return;
      st.panel.add("No answer to \"" + text + "\" yet. The farm girl may be busy, or not runnin' the newest bot. " +
        (st.welcomed ? "If it keeps happenin', tell staff which button it was." : "She hasn't said hello to this panel yet: is her script on?"), "notice");
    }, 10000);
  } else {
    // a safeword away from the farm (Nov 20): the farm's gear goes on in any room, and a beep can go astray, so everything
    // she put on comes off right here, now, and stays off (marks.js), as well as tellin' her
    if (/^(safe|safeword|red)$/i.test(text)) {
      const n = farmGearLetGo((st.panel && st.panel.s && st.panel.s.farmGear) || []);
      if (n) { parasiteSync(); st.panel.add("🛑 Safeword: every bit of the farm's gear comes off you now, right here. It stays off.", "notice"); }
    }
    // not in the farm right now: a beep still reaches the bot, and it beeps back
    window.ServerSend("AccountBeep", { MemberNumber: BOT_MEMBER, BeepType: "", Message: text });
    st.panel.add("The farm girl isn't in your room, so I beeped her. Her answer comes back as a beep.", "notice");
  }
}
// somebody else took a wild trap's kept piece off you: the farm girl's told now, or as soon as she's in your room
// (it's already off for good here: marks.js). Kept on this computer so a reload doesn't lose it
const FREED_Q = "fhc-freed-queue";
function gearFreedTell(name, by) {
  let q; try { q = JSON.parse(LS.getItem(FREED_Q)) || []; } catch (e) { q = []; }
  if (name) q.push({ name: String(name).slice(0, 30), by: Number(by) || 0, at: Date.now() });
  q = q.filter((x) => Date.now() - x.at < 31 * 86400000).slice(-40);
  if (q.length && botHere()) { for (const x of q) toBot("gearFreed", { name: x.name, by: x.by }); q = []; }
  try { LS.setItem(FREED_Q, JSON.stringify(q)); } catch (e) { /* fine */ }
}

// a long card can arrive in pieces; glue 'em back together
function collect(m) {
  if (!m.of || m.of <= 1) return String(m.text || "");
  const got = st.parts.get(m.id) || [];
  got[m.part - 1] = String(m.text || "");
  st.parts.set(m.id, got);
  if (got.filter((x) => x !== undefined).length < m.of) return null;
  st.parts.delete(m.id);
  return got.join("\n");
}

// a line in YOUR chat log only (nobody else sees it); text goes in as text, never as code
function toChat(text, color, italic) {
  if (typeof window.ChatRoomSendLocal !== "function") return false;
  const p = window.document.createElement("div");
  p.style.cssText = "color:" + color + ";white-space:pre-wrap;margin:0.25em 0" + (italic ? ";font-style:italic" : "");
  p.textContent = forChat(text);
  window.ChatRoomSendLocal(p.outerHTML);
  return true;
}

// real farm gear (a trap's plug, cups, the clamp, the parasite…): on your character while the farm's list says so,
// off the moment it doesn't (marks.js). Checked on every state update and once a minute.
function parasiteSync() {
  try {
    const s = st.panel && st.panel.s;
    if (!st.gotState || !s || window.CurrentScreen !== "ChatRoom") return;
    // (never more than once every 2.5 seconds: a run of state updates used to put your gear on, and send it, each time)
    const gap = Date.now() - (st.gearSyncAt || 0);
    if (gap < 2500) { if (!st.gearSyncT) st.gearSyncT = setTimeout(() => { st.gearSyncT = null; parasiteSync(); }, 2600 - gap); return; }
    st.gearSyncAt = Date.now();
    let list = Array.isArray(s.farmGear) ? s.farmGear : [];
    // an older farm girl only says "parasite": that's still a piece of gear
    if (!Array.isArray(s.farmGear) && s.parasite && s.parasite.until > Date.now())
      list = [{ slot: s.parasite.form === "belt" ? "belt" : "lips", name: s.parasite.form === "belt" ? "Parasite Belt" : "Parasite Lips", always: true, color: "#E0607F", until: s.parasite.until, desc: "It feeds its host serum and drinks every load." }];
    const did = syncFarmGear(list, !!st.panel.prefs.gear, { aside: !!st.panel.prefs.gearAside, no: gearNoSlots(st.panel.prefs) });   // (gearAside: a trap may set your own things aside too, Nov 24)
    if (botHere()) gearFreedTell(null);   // (any freein' she hasn't heard about yet)
    try { syncShape(st.panel.s && st.panel.s.shape, !!st.panel.prefs.shape); } catch (e2) { console.warn("[Farmhand Companion] body shape:", e2); }   // chest and hips that show the farm's sizes (marks.js)
    // (Dec 29, seen live: eight "Hobbles comes off." lines in one second) one line each way, however many pieces
    const fewOf = (xs) => { const a = xs.slice(0, 4), more = xs.length - a.length; return more > 0 ? a.join(", ") + " and " + more + " more" : a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0]; };
    if (did.on.length) toChat("The farm puts somethin' on you: " + fewOf(did.on) + ".", "#c9a35b", true);
    if (did.off.length) toChat("The farm takes " + (did.off.length === 1 ? "the " + did.off[0] : fewOf(did.off)) + " off you.", "#c9a35b", true);
    if ((did.aside || []).length) toChat("Set aside for it, and back on you after: " + did.aside.length + " piece" + (did.aside.length === 1 ? "" : "s") + " in its way.", "#c9a35b", true);
    for (const n of (did.stuck || [])) toChat("The farm's " + n + " keeps comin' off you, so it's left off for ten minutes.", "#c9a35b", true);
  } catch (e) { console.warn("[Farmhand Companion] farm gear:", e); }
}
// a little's paddin' (ABCL) and Littlish Club grown-ups, sent to the farm when it changes (only for littles on the nursery list)
let nurseryLast = "", nurseryLastAt = 0;
function nurseryStatsSend(force) {
  try {
    const n = st.panel && st.panel.s && st.panel.s.nursery;
    if (!n || n.role !== "little" || !botHere()) return;
    const s = nurseryStatsNow(), key = JSON.stringify(s);
    if (!force && key === nurseryLast && Date.now() - nurseryLastAt < 10 * 60000) return;
    if (!s.abcl && !s.mommy && !(s.carers || []).length && !force) return;
    nurseryLast = key; nurseryLastAt = Date.now();
    toBot("nurseryStats", s);
  } catch (e) { console.warn("[Farmhand Companion] nursery stats:", e); }
}
// (drone.js) on shift as a drone, the uniform stays on: a farm outfit, a look or a change back waits till they clock out
// (the farm's told no, so a contract's outfit stays owed and comes at the next hello)
function droneDressed(m, what) {
  let on = null; try { on = droneNow(); } catch (e) { on = null; }
  if (!on) return false;
  if (what === "look") toBot("outfitAnswer", { answer: "look", worn: 0 });
  else if (what === "outfit") toBot("outfitAnswer", { answer: "declined", slot: String(m.slot || "") });
  return true;
}
function onFarmMsg(m) {
  if (m.type === "body" || m.type === "bodyAsk") { try { onBodyMsg(m); } catch (e) { console.warn("[Farmhand Companion] drawn body:", e); } return; }   // another Companion's drawn body (drawnbody.js)
  if (m.type === "statue" || m.type === "statueAsk") { try { onStatueMsg(m); } catch (e) { console.warn("[Farmhand Companion] statue:", e); } return; }   // somebody under the Statue Serum (statue.js)
  if (m.type === "nug" || m.type === "nugAsk") { try { onNugMsg(m); } catch (e) { console.warn("[Farmhand Companion] nugget:", e); } return; }   // a nugget drone on shift: no limbs (nuggetcut.js)
  if (m.type === "mess" || m.type === "messAsk") { try { onMessMsg(m); } catch (e) { console.warn("[Farmhand Companion] messes:", e); } return; }   // another Companion's messes (messes.js)
  if (/^visor(Ask|Tune|Unlock|Unlocked|Name|Reset|Ok|State|Herd|Peek|View|Feed|Fed|Under|Film)$/.test(m.type)) { try { onVisorMsg(m); } catch (e) { console.warn("[Farmhand Companion] visor:", e); } return; }   // another Companion's visor (visor.js)
  if (/^disp(Hard|Ask|KeyState)$/.test(m.type)) { try { onWardMsg(m.from, m); } catch (e) { console.warn("[Farmhand Companion] keys:", e); } return; }   // somebody's Dispensary hardcore names you a keyholder (keys.js)
  if (/^drone(Release|Released)$/.test(m.type)) { try { onDroneMsg(m); } catch (e) { console.warn("[Farmhand Companion] drone:", e); } return; }   // a keyholder lets their drone go (drone.js)
  if (/^needs(State|Ask|Give)$/.test(m.type)) { try { onNeedsMsg(m); } catch (e) { console.warn("[Farmhand Companion] needs:", e); } return; }   // somebody's bars, or their care (needs.js)
  if (m.type === "click") { try { onClickMsg(m); } catch (e) { console.warn("[Farmhand Companion] clicker:", e); } return; }   // a clicker clicked at you (clicker.js)
  if (m.from !== BOT_MEMBER) return;     // only the farm bot gets to talk to the panel
  if (!/^(ping|state|stateDiff|store|roomlines)$/.test(m.type)) st.lastHeard = Date.now();   // (an answer to somethin' you sent)
  switch (m.type) {
    case "ping": hello(); break;
    case "welcome":
      st.welcomed = true;
      try { needsFarmSpots(m.spots); } catch (e) { /* fine */ }   // the farm's trough, water and bedding, for the needs (Dec 27)
      try { const at = onBotAccount() ? null : farmLookWanted(m.look); if (at != null) toBot("bodyFarmAsk", { at }); } catch (e) { /* the drawn body isn't loaded */ }   // the farm's look for the drawn body (drawnbody.js)
      if (!onBotAccount()) setTimeout(() => { try { tranceHello(); } catch (e) { /* fine */ } }, 1500);   // what the farm needs to know about your LSCG (trance.js)
      st.panel.setWelcome(m);
      if (!m.proto || m.proto < 2) {
        // an older bot never sends the panel your roles, so Staff and Dashboard can't show: say so
        st.panel.setStatus("connected · farm girl v" + m.ver + " (needs updatin')");
        st.panel.add("The farm girl is runnin' an older bot (v" + m.ver + ") that doesn't send this panel your roles, keys or numbers, " +
          "so only the basic panel shows. Update farmhand-bot.user.js on HER browser (the bot's account), then reload her page.", "notice");
      } else {
        st.panel.setStatus("connected · farm girl v" + m.ver);
        // the bot sends your state right after hello; if it doesn't come, say so
        setTimeout(() => { if (!st.gotState) st.panel.add("Connected, but the farm girl hasn't sent your roles yet. If Staff or Dashboard don't show up, reload the page.", "notice"); }, 12000);
      }
      break;
    case "bodyFarm":
      try { if (!onBotAccount()) onFarmLook(m); } catch (e) { console.warn("[Farmhand Companion] farm look:", e); }   // (on the bot's own account, its settings ARE the farm's look)
      break;
    case "store":   // the store's shelf, on its own and only when it changes (Oct 26: it was most of every panel update)
      if (Array.isArray(m.items)) {
        st.store = m.items; st.storeH = typeof m.h === "string" ? m.h : ""; keepStore();
        if (st.lastState) { st.lastState = Object.assign({}, st.lastState, { store: st.store }); st.panel.setState(st.lastState); }
      }
      break;
    case "stateDiff":   // only the parts of your panel that changed (Oct 26)
      // base: the panel this patch goes on. Missed one (or have none)? Ask for a whole panel instead (Oct 27)
      if (st.lastState && m.set && typeof m.set === "object" && (m.base == null || m.base === st.seq)) {
        const s = Object.assign({}, st.lastState, m.set); for (const k of (Array.isArray(m.del) ? m.del : [])) delete s[k];
        if (Number(m.at)) st.botOff = Date.now() - Number(m.at);   // (how far this clock is from the farm girl's, Dec 25)
        if (st.store) s.store = st.store;
        if (m.seq != null) st.seq = m.seq;
        st.lastState = s; st.panel.setState(s); parasiteSync(); if (st.client) st.client.changed(); try { if ("drawn" in m.set) drawnBodyFarmState(s.drawn); } catch (e) { /* fine */ }
        if ("farmInk" in m.set || (m.del || []).includes("farmInk")) inkSync();   // the farm's own ink (shared/ink)
        if ("brand" in m.set || (m.del || []).includes("brand") || "farmInk" in m.set) { try { messBrand(brandShown(s.brand)); } catch (e) { console.warn("[Farmhand Companion] brand:", e); } }   // the farm's brand (messes.js)
        if ("reins" in m.set || (m.del || []).includes("reins")) { try { reinsState(s.reins); } catch (e) { console.warn("[Farmhand Companion] reins:", e); } }   // on somebody's reins (cues.js)
        if ("ink" in m.set) inkCounts(s.ink);   // the counts your live ink prints (shared/ink)
        if ("trophies" in m.set) trophyTell(s.trophies);   // a trophy earned (trophies.js)
        // (Dec 25) the whistle's roam rules come in changes too: a pass bought or started on the farm used to reach it only
        // with the next whole panel, so it whistled them home 30 seconds out of the gate (YunFag's report)
        if ("roam" in m.set || (m.del || []).includes("roam")) { try { homeKeep(s, st.botOff); const l = homeLocalPass(); if (l) toBot("roamSpent", l); } catch (e) { console.warn("[Farmhand Companion] whistle:", e); } }
      } else askWhole();
      break;
    case "state":
      if (m.state && typeof m.state === "object" && !("store" in m.state) && st.store) m.state.store = st.store;
      if (m.state && typeof m.state === "object") { st.seq = m.seq != null ? m.seq : 0; st.lastState = m.state; st.gotState = true; st.panel.setState(m.state); parasiteSync(); if (st.client) st.client.changed(); inkSync(); trophyTell(m.state.trophies); try { messBrand(brandShown(m.state.brand)); } catch (e) { console.warn("[Farmhand Companion] brand:", e); } try { drawnBodyFarmState(m.state.drawn); } catch (e) { console.warn("[Farmhand Companion] drawn body size:", e); } try { reinsState(m.state.reins); } catch (e) { console.warn("[Farmhand Companion] reins:", e); } inkCounts(m.state.ink);
        // the farm girl's whistle (homeward.js): their roam rules, kept for when they're off the farm; and a pass it kept
        // for them while they were away, for her books now they're back
        try { if (Number(m.state.at)) st.botOff = Date.now() - Number(m.state.at); homeKeep(m.state, st.botOff); const l = homeLocalPass(); if (l) toBot("roamSpent", l); } catch (e) { console.warn("[Farmhand Companion] whistle:", e); } }
      break;
    case "reply":
    case "notice": {
      let text = collect(m);
      if (text === null) break;
      text = farmLine(text);   // (watchover.js: a line kept off your screen, Dec 8)
      if (text === null) { if (m.type === "notice" && st.panel.prefs.chatToo !== false) foldNote(); break; }
      if (droneHides(text)) break;   // (drone.js) about your own body, while you're on shift as a drone
      logRow("farm", BOT_MEMBER, text);   // the record (chatlog.js): the farm's answers in the panel count too
      st.panel.add(text, m.type);
      if (m.type === "notice" && st.client) st.client.notice(text, false);   // (the BC Client: a desktop alert when you're lookin' elsewhere)
      // farm messages you didn't ask for (tease lines, heat, summons…) also land in your chat,
      // so you see them even when the panel's closed (Toggles → "Farm messages in chat too")
      if (m.type === "notice" && st.panel.prefs.chatToo !== false) toChat(text, "#c9a35b");
      break;
    }
    case "doc": {
      const text = collect(m);
      if (text !== null) st.panel.addDoc({ text, kind: String(m.kind || "record"), who: String(m.who || "?"), about: m.about });
      break;
    }
    case "needs": try { onNeedsFarm(m); } catch (e) { console.warn("[Farmhand Companion] needs:", e); } break;   // feedin' time, the barn at curfew (needs.js)
    case "drone":   // the farm puts its drone to work: a job's line, busy or not, let go, a saved uniform (drone.js, Dec 8)
      try { onDroneMsg(m); } catch (e) { console.warn("[Farmhand Companion] drone:", e); }
      break;
    case "setupAsk": {   // a proprietor asked for your setup check (?setup, Dec 2): that list goes back, nothin' else, and you're told
      let lines = []; try { lines = setupText(st.panel.prefs); } catch (e) { lines = ["• The setup check hit a snag: " + String((e && e.message) || e)]; }
      toBot("setupAns", { id: m.id, lines: lines.slice(0, 30).map((l) => String(l).slice(0, 400)) });
      const by = String(m.by || "A proprietor").slice(0, 60);
      st.panel.add("🩺 " + by + " looked at your setup check, to help you sort somethin' out. Only that list went: it's on Settings › 🩺 Setup check.", "notice");
      toChat("🩺 " + by + " looked at your setup check. Only that list went: it's on Settings › 🩺 Setup check.", "#c9a35b");
      break;
    }
    case "ask":
      st.panel.addAsk({ kind: String(m.kind || ""), text: String(m.text || "") });
      if (st.client) st.client.notice(String(m.text || ""), true);
      toChat(String(m.text || "") + "  (Yes / No in your 🌾 panel)", "#c9a35b");
      break;
    case "choose":
      st.panel.setChoose({ text: String(m.text || ""), choices: Array.isArray(m.choices) ? m.choices.map(String).slice(0, 30) : [] });
      if (st.client) st.client.notice(String(m.text || ""), true);
      toChat(String(m.text || "") + "  (pick in your 🌾 panel)", "#c9a35b");
      break;
    case "outfit":
      if (droneDressed(m, "outfit")) break;   // (on drone shift: the uniform stays on)
      // back on the farm under a contract: only what's missin' goes back on (outfits.js topUpOutfit, Nov 23)
      if (m.auto && Array.isArray(m.topup)) {
        let r; try { r = topUpOutfit(String(m.data || ""), Array.isArray(m.keys) ? m.keys.filter(Number.isInteger) : [], m.topup.map(String)); } catch (e) { r = { ok: false, why: e.message }; }
        // (m.bind: a contract just signed, in your own clothes: the farm's tack over them, Nov 24; m.look: your own look on,
        // under a contract, and the contract's tack back over it, Dec 3)
        if (r.ok && r.worn) st.panel.add(m.look ? "🔗 Your look's on, but you're under contract: the farm's tack goes back on over it, " + r.worn + " piece" + (r.worn === 1 ? "" : "s") + (r.locks ? ", padlocked on" : "") + "."
          : m.bind ? "🔗 Contract signed. Your clothes stay yours, and the farm's tack goes on over them: " + r.worn + " piece" + (r.worn === 1 ? "" : "s") + (r.locks ? ", padlocked on" : "") + "."
          : "👗 Back on the farm, and back in your farm outfit: " + r.worn + " piece" + (r.worn === 1 ? "" : "s") + " you'd come home without" + (r.locks ? ", padlocked on" : "") + ".", "notice");
        toBot("outfitAnswer", { answer: "topped", slot: String(m.slot || ""), worn: r.ok ? r.worn : 0, locks: r.ok ? r.locks : 0, bind: m.bind ? String(m.bind) : undefined, look: m.look ? true : undefined });
        break;
      }
      // with a contract they've just signed: on at once, no second askin' (they can still change back from the panel)
      if (m.auto) { const ok = api.wear({ slot: String(m.slot || ""), label: String(m.label || "farm outfit"), data: String(m.data || ""), keys: Array.isArray(m.keys) ? m.keys.filter(Number.isInteger) : [] }); if (ok) toChat("👗 You've been dressed in your " + String(m.label || "farm outfit") + " for your new contract.", "#c9a35b"); break; }
      st.panel.setOutfit({ slot: String(m.slot || ""), label: String(m.label || "farm outfit"), desc: String(m.desc || "").slice(0, 1200), data: String(m.data || ""),
        keys: Array.isArray(m.keys) ? m.keys.filter(Number.isInteger) : [], why: String(m.why || "") });
      toChat("👗 The farm's offerin' you your " + String(m.label || "outfit") + ". Yes or Not now in your 🌾 panel.", "#c9a35b");
      break;
    case "fishReel":
      onFishReel(m, toBot, toChat);
      break;
    case "look":
      if (droneDressed(m, "look")) break;
      // ?dressme with a look ticked for it: your own look goes on (bot 10c-outfits.js dressLook, Dec 3)
      if (!wearDressLook()) toBot("outfitAnswer", { answer: "look", worn: 0 });
      break;
    case "mark": {
      // the farm marks your body (splatters, writing), strips you, dresses you or washes you, if your Toggles allow it (marks.js)
      let r = { ok: false };
      try {
        // a mess off the shelf they said yes to (or ?messes on) is drawn even with "Farm can mark my body" off
        const prefs = m.asked ? Object.assign({}, st.panel.prefs, { marks: true }) : st.panel.prefs;
        // the farm's own messes first, on their own: if takin' the game's splatters off failed on somebody's outfit, the
        // messes stayed on and ?wash "wouldn't let me clean all the messes on me" (Laynie, Oct 22)
        if (m.wash) { try { messWash(); } catch (e) { console.warn("[Farmhand Companion] wash:", e); } try { r = washMarks(); } catch (e) { console.warn("[Farmhand Companion] wash splatters:", e); r = { ok: true, did: ["mess"], why: e.message }; } }
        else if (m.rinse) { let d = []; try { if (messRinse()) d.push("mess"); } catch (e) { console.warn("[Farmhand Companion] rinse:", e); } try { d = d.concat(rinseMarks().did || []); } catch (e) { console.warn("[Farmhand Companion] rinse splatters:", e); } r = { ok: true, did: d }; }
        else if (m.strip) r = stripMe(prefs, m.strip === true ? "" : String(m.strip));   // (a trap can take just part: "lower" or "top", Nov 26)
        else if (m.dress) r = dressMe();
        else {
          // our own mess, drawn by the Companion (messes.js), first and on its own: when the game's splatters below failed
          // on somebody's outfit, the mess never went on either, and nobody saw a thing (Laynie, Oct 20: the cake smash)
          let drew = false;
          try { if (prefs.marks && Array.isArray(m.splat) && m.splat.length) drew = messFromMark(m); } catch (e) { console.warn("[Farmhand Companion] mess:", e); }
          try { r = markBody(m, prefs); } catch (e) { console.warn("[Farmhand Companion] splatters:", e); r = { ok: drew, did: drew ? ["mess"] : [], why: e.message }; }
          if (drew && !r.ok) r = { ok: true, did: ["mess"], why: r.why || "" };
        }
      } catch (e) { r = { ok: false, why: e.message }; }
      toBot("markDone", { ok: !!r.ok, did: r.did || [], why: r.why || "" });
      break;
    }
    case "nursery": {
      // the nursery (nursery.js): a grown-up changed you, or is offerin' you a stuffie
      if (m.do === "change") { const did = nurseryChange(); if (did.length) toChat("🧷 Fresh and dry" + (did.includes("powder") ? ", with a puff of baby powder" : "") + ".", "#d98bb5", true); nurseryStatsSend(true); }
      else if (m.do === "offer") { st.panel.ui.nurseryOffer = { gear: String(m.gear || ""), label: String(m.label || "stuffie"), from: String(m.from || "A grown-up") }; st.panel.renderSoon(); toChat("🧸 " + String(m.from || "A grown-up") + " is holdin' out a " + String(m.label || "stuffie") + " for you. Hold it from your 🌾 panel's Nursery.", "#d98bb5", true); }
      break;
    }
    case "relay": relay(m); break;
    case "lead": lead(m); break;       // walk me there (cues.js)
    case "leadStop": leadStop(); break;   // never mind: a trainer clocked off, or the lesson's over
    case "face": face(m); break;
    case "vibe": vibe(m); break;       // a scene turns the dial on a buzzin' toy you're wearin' (cues.js)
    case "rosy":   // a trainer's correction warmed your rear (messes.js; ⚙ off with "No rosy rear" in 🎓 Training)
      try { if (!st.panel.prefs.noRosy) messRosy(Number(m.add) || 0); } catch (e) { console.warn("[Farmhand Companion] rosy:", e); }
      break;
    case "arouse": arouse(m); break;   // a trap or a toy stirs you up, if you let the farm do that (cues.js)
    case "sound": sound(m); try { bellHeard(m.name); } catch (e) { /* fine */ } break;   // (the farm's bell, to anybody it's taught: trance.js)
    case "trance": trance(m); break;
    case "hypno":   // the farm's trance (trance.js); a visor's tuning the farm kept (visor.js)
      try { if (m.do === "visor") onVisorMsg({ type: "visorTune", from: BOT_MEMBER, code: m.code, t: m.t }); else onHypno(m); } catch (e) { console.warn("[Farmhand Companion] trance:", e); }
      break;
    case "voice": {
      // only you see it, like a thought; nothin' goes to the room
      const line = String(m.text || "").slice(0, 300);
      if (!toChat("[Voice] " + line, "#a67fd4", true)) st.panel.add("[Voice] " + line, "notice");
      tranceVoice(line);   // (driftin' up the screen, when the session's look says so)
      break;
    }
    case "roomlines":   // the same line for several people at once, sent to the whole room once: only the ones it names show it (Oct 27)
      if (!Array.isArray(m.to) || !window.Player || !m.to.includes(window.Player.MemberNumber)) break;
    // falls through
    case "roomline": {
      // a farm line said from a speaker spot near you: shown in your chat like any emote or chat line
      const line = farmLine(String(m.text || "").slice(0, 1200));   // (watchover.js: kept off your screen, Dec 8)
      if (line === null) { foldNote(); break; }
      if (droneHides(line)) break;   // (drone.js) about your own body, while you're on shift as a drone
      if (typeof window.ChatRoomSendLocal === "function") {
        const p = window.document.createElement("div");
        p.className = m.kind === "emote" ? "ChatMessage ChatMessageEmote" : "ChatMessage ChatMessageChat";
        p.style.cssText = m.kind === "emote" ? "font-style:italic" : "";
        p.textContent = forChat(m.kind === "emote" ? line : "Farm girl: " + line);
        window.ChatRoomSendLocal(p.outerHTML);
      } else st.panel.add(line, "notice");
      break;
    }
    case "logRows": {
      // the record, for the Log tab (views/log.js): sent in parts when it's long
      const ui = st.panel.ui, cur = ui.logRows && ui.logRows.id === m.id ? ui.logRows : { id: m.id, rows: [], total: 0 };
      cur.rows = cur.rows.concat(Array.isArray(m.rows) ? m.rows : []); cur.total = Number(m.total) || cur.rows.length;
      cur.busy = (Number(m.part) || 1) < (Number(m.of) || 1);
      ui.logRows = cur; st.panel.render();
      break;
    }
    case "outfitBack": {
      if (droneDressed(m, "back")) break;
      const r = changeBack({ farmLocks: !!m.farmLocks });   // (the outfit wheel's time is up: the farm opens its own padlocks)
      st.panel.add(r.ok ? "👗 Back in your own clothes" + (r.stillLocked ? " (farm-locked pieces stay till a keyholder opens 'em)" : "") + "." : "👗 " + r.why + ".", "notice");
      if (r.ok) toBot("outfitAnswer", { answer: "back" });
      break;
    }
  }
}

// what the panel can do besides send commands
const api = {
  // (Dec 8) a proprietor standin' in for the farm girl while she's away (views/staff.js standInCard): who's on a summonin'
  // contract, and a whistle home or a pass to give. Both go as a quiet beep their Companion hears (homeward.js homeBeep):
  // the game's "Leash" kind reaches anybody online, friended or not, and the game itself ignores one from anybody but
  // their own leash holder. A whistle also goes as an ordinary beep, for BC+'s own summon if they've friended you.
  standIn() {
    const s = st.panel && st.panel.s; if (!s || !s.proprietor || !Array.isArray(s.roamRoster)) return null;
    const W = window, here = new Set((W.ChatRoomCharacter || []).map((c) => c && c.MemberNumber));
    const onFarm = W.CurrentScreen === "ChatRoom" && !!W.ChatRoomData && String(W.ChatRoomData.Name || "").toLowerCase() === String(s.roamRoom || "B&B Farm").toLowerCase();
    return { away: !botHere(), onFarm, roster: s.roamRoster.map((x) => Object.assign({}, x, { here: onFarm && here.has(x.mn) })) };
  },
  standBeep(mn, what) {
    const s = st.panel && st.panel.s; if (!s || !s.proprietor || !Number.isInteger(Number(mn))) return false;
    const me = window.Player || {}, nm = String(me.Nickname || me.Name || "A proprietor").slice(0, 30);
    const msg = what === "pass" ? "farm-pass · " + nm + " gave you a roam pass." : "summon · " + nm + " wants you home on the farm.";
    try { window.ServerSend("AccountBeep", { MemberNumber: Number(mn), BeepType: "Leash", IsSecret: false, Message: msg }); } catch (e) { return false; }
    if (what !== "pass") { try { window.ServerSend("AccountBeep", { MemberNumber: Number(mn), BeepType: "", IsSecret: false, Message: msg }); } catch (e) { /* the quiet one went */ } }
    return true;
  },
  wear(o) {
    let r;
    try { r = wearOutfit(o.data, o.keys); } catch (e) { r = { ok: false, why: "the game wouldn't take it (" + e.message + ")" }; }
    st.panel.add(r.ok ? "👗 Dressed in " + o.label + ": " + r.worn + " pieces" + (r.locks ? ", " + r.locks + " locked with high security padlocks" : "") +
      (r.skipped ? ". " + r.skipped + " spots were already locked, so I left 'em be" : "") + "." + needNote(r) : "👗 Couldn't dress you: " + r.why + ".", "notice");
    if (r.ok) toBot("outfitAnswer", { answer: "worn", slot: o.slot, locks: r.locks });
    else toBot("outfitAnswer", { answer: "failed", slot: o.slot, why: String(r.why || "").slice(0, 200) });   // so the farm doesn't think you're dressed
    return !!r.ok;
  },
  decline(o) { toBot("outfitAnswer", { answer: "declined", slot: o.slot }); },
  // SUBMISSIONS (Dec 1): an outfit, a craft, a trap idea or lines, to the farm girl for the proprietors (submit.js,
  // views/submit.js); and a proprietor tryin' a submitted outfit on (the Dashboard's 📬 Submissions)
  submit(m) {
    if (!botHere()) return false;
    if (!st.welcomed) hello();
    toBot("submit", m);
    st.panel.add("📬 Sent to the farm: " + (m.title || m.kind) + ". The proprietors look at every one before it's used.", "mine");
    return true;
  },
  subWear(id) { if (!botHere()) return false; toBot("subWear", { id: Number(id) || 0 }); return true; },
  // Say it: their words straight to the farm (or to staff) as a hidden message, so no gag, speech rule or trance
  // rewrites them on the way (Laynie, Oct 23: "speech impaired pets need a guaranteed way to be able to say what they need to say")
  say(text, to) {
    text = String(text || "").trim().slice(0, 300);
    if (!text) return false;
    if (!botHere()) { st.panel.add("👉 The farm girl isn't in this room, so nobody's there to hear it.", "notice"); return false; }
    if (!st.welcomed) hello();
    toBot("say", { text, to: to === "staff" ? "staff" : "farm" });
    st.panel.add("🗣️ You said" + (to === "staff" ? ", to staff" : "") + ": " + text, "mine");
    return true;
  },
  back() { onFarmMsg({ from: BOT_MEMBER, type: "outfitBack" }); },
  brandSync() { try { messBrand(brandShown(st.panel.s.brand)); } catch (e) { console.warn("[Farmhand Companion] brand:", e); } },
  inkSync() { inkSync(); try { messBrand(brandShown(st.panel.s.brand)); } catch (e) { /* fine */ } },
  // the nursery's stuffies and baby things, on your own character (nursery.js)
  nurseryWear(g) { try { return nurseryWear(g); } catch (e) { return { ok: false, why: e.message }; } },
  nurseryOff(group) { try { return nurseryOff(group); } catch (e) { return { ok: false, why: e.message }; } },
  nurseryWorn() { try { return nurseryWorn(); } catch (e) { return {}; } },
  // trophies: offered once, then kept to put on or take off any time (trophies.js, views/livestock.js)
  trophyNext, trophyAnswered, trophyWear, trophyOff, trophyWorn,
  // a proprietor savin' a farm outfit. opts.noSce: "Keep SCE pieces" unticked, so the outfit dresses everybody the same (Dec 3)
  save(slot, opts) {
    let c;
    try { c = captureOutfit(opts && opts.noSce ? { skip: sceOwn } : undefined); } catch (e) { st.panel.add("👗 Couldn't read what you're wearin': " + e.message, "notice"); return; }
    if (!c.items) { st.panel.add("👗 You're not wearin' any clothes or restraints to save, sugar.", "notice"); return; }
    if (c.left) st.panel.add("👗 Left out " + c.left + " SCE piece" + (c.left === 1 ? "" : "s") + ", so it dresses everybody the same.", "notice");
    toBot("outfitSave", { slot, data: c.data, items: c.items, locks: c.locks });
  },
  sceLoaded: () => !!(window.SCE && window.SCE.pieces),
  // the pieces a farm outfit on offer can't put on here (the offer says so before they say yes)
  outfitNeeds: (data) => { try { return outfitNeeds(data); } catch (e) { return { need: 0, needSce: 0 }; } },
  sceInstall: SCE_INSTALL,
  // YOUR OWN LOOKS (looks.js, Dec 3): Settings › 👗 Outfits
  looks: () => looksAll(),
  looksMax: LOOKS_MAX,
  lookWhere: () => lookWhere(),
  lookSave(name, i) {
    const r = lookSave(name, i);
    st.panel.add(r.ok ? "👗 Saved your look, " + r.name + ": " + r.items + " piece" + (r.items === 1 ? "" : "s") + ", clothes and gear together." : "👗 Couldn't save your look: " + r.why + ".", "notice");
    return r;
  },
  lookWear(i) {
    const r = lookWear(i);
    st.panel.add(r.ok ? "👗 In your own look, " + r.name + ": " + r.worn + " piece" + (r.worn === 1 ? "" : "s") + "." +
      (r.skipped ? " " + r.skipped + " spot" + (r.skipped === 1 ? " was" : "s were") + " locked, so I left 'em be." : "") + needNote(r) : "👗 Couldn't put your look on: " + r.why + ".", "notice");
    if (r.ok && botHere()) toBot("outfitAnswer", { answer: "look", worn: r.worn, name: String(r.name || "").slice(0, 30) });
    return r;
  },
  lookDress(i) { const r = lookDress(i); if (!r.ok) st.panel.add("👗 " + r.why + ".", "notice"); else if (botHere()) hello(); return r; },
  lookRename(i, name) { const r = lookRename(i, name); if (!r.ok) st.panel.add("👗 " + r.why + ".", "notice"); return r; },
  lookDelete(i) { const r = lookDelete(i); if (!r.ok) st.panel.add("👗 " + r.why + ".", "notice"); else if (botHere()) hello(); return r; },
  // Dress me: through the farm girl when she's here (a uniform on shift, or a contract's tack, comes first); away from the
  // farm, a look ticked for Dress me goes on right here
  dressMeButton() {
    if (!botHere() && lookDressing()) return wearDressLook();
    st.panel.ask("dressme");
    return true;
  },
  hasBackup,
  rehello: () => hello(),   // tell the bot a setting changed (the relay switch)
  // clothes the farm (or a trap) took off them, kept on this computer: put back on (Settings, by "Farm can strip me")
  keptClothes: () => keptClothes(),
  // the kinds of gear they've asked the farm to leave off them: the list (Settings › ⛓ Gear and marks), and off it all comes now
  gearKinds: () => GEAR_KINDS,
  gearResync: () => { st.gearSyncAt = 0; parasiteSync(); hello(); },
  dressMe: () => { const r = dressMe(); toChat(r.ok ? "👗 Your own clothes are back on." : "👗 There are no clothes of yours kept to put back.", "#c79bd8"); return r; },
  // the Log tab asks the farm girl for the record (views/log.js)
  logAsk(q) { st.panel.ui.logRows = { id: 0, rows: [], total: 0, busy: true }; st.panel.render(); toBot("logAsk", q); },
  // map tool: the next `count` clicks on the game's map pick tiles instead of walkin' you there
  pickTiles(count, what, done) {
    if (typeof window.ChatRoomMapViewIsActive === "function" && !window.ChatRoomMapViewIsActive()) {
      st.panel.add("🗺️ Switch the room to map view first, then press the button again. (Walkin' to the spot and using the \"where I stand\" buttons still works too.)", "notice"); return;
    }
    if (typeof window.ChatRoomMapViewPixelToTileCoordinates !== "function") {
      st.panel.add("🗺️ This version of the game doesn't let me read map clicks. Use the \"where I stand\" buttons instead.", "notice"); return;
    }
    st.pick = { count, what, done, got: [] };
    st.panel.add("🗺️ Click " + (count > 1 ? "one corner of " : "the tile for ") + what + " on the map. You won't walk there. (Esc cancels.)", "notice");
    st.panel.toggle(false);   // out of the way of the map
  },
  cancelPick() { if (st.pick) { st.pick = null; st.panel.add("🗺️ Map pickin' cancelled.", "notice"); } },
};

// a map click while pickin': grab the tile, don't move the player
function pickClick() {
  if (!st.pick || window.MouseX > mapWidth()) return false;           // the right side is chat and buttons (the map's pane drags 500-1500 wide)
  if (window.MouseX >= 790 && window.MouseY >= 860) return false;       // the game's move arrows
  const tile = window.ChatRoomMapViewPixelToTileCoordinates(window.MouseX, window.MouseY);
  if (!tile) return true;                                               // off the edge: swallow it, keep pickin'
  const p = st.pick;
  p.got.push({ X: tile.X, Y: tile.Y });
  if (p.got.length < p.count) { st.panel.add("🗺️ Got " + tile.X + "," + tile.Y + ". Now click the opposite corner.", "notice"); return true; }
  st.pick = null;
  try { p.done(p.got); } catch (e) { console.warn("[Farmhand Companion]", e); }
  st.panel.toggle(true);
  return true;
}

function start() {
  loadStore();
  st.panel = new Panel(sendCommand, api);
  // EVERY ACCOUNT ITS OWN (acct.js, Nov 24): a different account on this tab starts clean, with nothin' of the last one's
  // farm (its roles, its gear, its sizes) till the farm girl says what this one's are
  onAccount((mn, first) => { if (first) return; st.gotState = false; st.lastState = null; st.welcomed = false; st.lastHello = 0; st.panel.s = { name: "", onBooks: false }; try { st.panel.renderSoon(); } catch (e) { /* fine */ } });
  initAcct();
  initSettings(st.panel);   // Preferences → Extensions → Farmhand Companion (settings.js)
  // the add-ons this computer wants (Settings › 🧩 Add-ons and links): the player's own picks, so before the off switch
  try { initAddonLoad(); } catch (e) { console.warn("[Farmhand Companion] add-ons:", e); }
  // BC+'s messages read as plain text before BC+ sees them (plaintext.js, Dec 24): before the off switch too
  try { initPlainText(mod); } catch (e) { console.warn("[Farmhand Companion] plain text:", e); }
  // switched off on that page: nothin' else starts (the page stays, to switch it back on)
  if (st.panel.prefs.off) { st.panel.show(false); console.log("[Farmhand Companion] v" + VERSION + " is switched off (Preferences → Extensions → Farmhand Companion)"); return; }
  st.panel.setStatus("waitin' for the farm girl");
  initCues({ toBot, panel: st.panel, local: toChat, quiet: () => { try { return !!droneNow(); } catch (e) { return false; } } });   // (quiet: on drone shift, Dec 8)
  // the farm's trance (trance.js, Nov 25): LSCG's own in the farm's name, its beats, the look, the farm's own triggers
  try { initTrance({ toBot, toChat, prefs: () => st.panel.prefs, botHere, mod, arouse: (add, cap) => arouse({ add, cap }), lead, ask: (cmd) => st.panel.ask(cmd) }); } catch (e) { console.warn("[Farmhand Companion] trance:", e); }
  try { initVisor({ toBot, toChat, prefs: () => st.panel.prefs, botHere, mod }); } catch (e) { console.warn("[Farmhand Companion] visor:", e); }
  // (Dec 8) drone duty (drone.js): clockin' in by button or a keyholder's drone visor, the uniform, the drone's own lines
  try { initDrone({ toBot, toChat, add: (t) => st.panel.add(t, "notice"), prefs: () => st.panel.prefs, botHere, mod, props: () => (st.panel.s && st.panel.s.props) || [], s: () => st.panel.s || {}, ask: (cmd) => st.panel.ask(cmd) }); } catch (e) { console.warn("[Farmhand Companion] drone:", e); }
  // (Dec 1) trance sounds (hypsound.js), and the player's own colour-blind mode on the trance screens (cbmode.js),
  // looked at again every few seconds so a change in Settings, or another account, shows straight away
  try { initNeeds({ toChat, prefs: () => st.panel.prefs, species: () => (st.panel && st.panel.s && st.panel.s.species) || "", mod, droneNow, droneScene: routineScene, clickTakes, click: clickAt }); } catch (e) { console.warn("[Farmhand Companion] needs:", e); }
  try { initClicker({ toChat, prefs: () => st.panel.prefs, mod, give: needGive, arouse: (m) => arouse(m) }); } catch (e) { console.warn("[Farmhand Companion] clicker:", e); }
  try { initSound({ prefs: () => st.panel.prefs, setPref: (k, v) => st.panel.setPrefNow(k, v) }); } catch (e) { console.warn("[Farmhand Companion] trance sounds:", e); }
  const cbNowPref = () => { try { cbApply(String(st.panel.prefs.cbMode || "")); if (bedNow() && !soundOn()) bedOff(1); else soundLevel(); } catch (e) { /* fine */ } };
  cbNowPref(); setInterval(cbNowPref, 3000);
  try { initHide(mod); } catch (e) { console.warn("[Farmhand Companion] hide:", e); }
  // (Dec 8) watchin' over someone (watchover.js): only what your own screen shows; a beep from the farm about them,
  // by somebody who isn't theirs, never pops up (nor goes in your record)
  try {
    watchInit({ prefs: () => st.panel.prefs }); watchHook();
    mod.hookFunction("ServerAccountBeep", 6, (args, next) => (watchBeep(args[0]) ? next(args) : undefined));
    // (drone.js) a beep from the farm about your own body, while you're on shift as a drone: kept for the recap instead
    mod.hookFunction("ServerAccountBeep", 5, (args, next) => { const b = args[0]; try { if (b && b.MemberNumber === BOT_MEMBER && !b.BeepType && droneHides(b.Message)) return undefined; } catch (e) { /* fine */ } return next(args); });
  } catch (e) { console.warn("[Farmhand Companion] watchin' over:", e); }
  // a newer Companion or Dispensary out (update.js): said once, in chat and in the panel, with a click to update. On the
  // bot's own account the bot looks after its own scripts.
  try {
    startUpdates((list) => {
      if (onBotAccount()) return;
      try { if (typeof window.ChatRoomSendLocal === "function") window.ChatRoomSendLocal(nudgeLine(list).outerHTML); } catch (e) { /* not in a room */ }
      st.panel.add("🌾 A newer one's out: " + list.map((b) => b.label + " " + b.now + " (you have " + b.have + ")").join(", ") + ". Settings › 🩺 Setup check has the click to update.", "notice");
    });
  } catch (e) { console.warn("[Farmhand Companion] updates:", e); }
  setInterval(parasiteSync, 60000);
  setInterval(() => { nurseryPowderTick(); nurseryStatsSend(false); }, 30000);   // a little's paddin' (ABCL) for the nursery, and the baby powder brushin' off
  initBelly(mod);  // the drawn-belly test (belly.js)
  initDrawnBody(mod);  // the drawn body from the outfit studio, on your own character (drawnbody.js)
  initStatue(mod);     // the Statue Serum, on you and on anybody else under it (statue.js)
  try { initNuggetCut(mod, () => { const d = droneNow(); return !!(d && d.type === "nugget"); }); } catch (e) { console.warn("[Farmhand Companion] nugget cut:", e); }   // nuggets have no limbs (nuggetcut.js)
  initMesses(mod);     // the farm's own messes on everybody (messes.js)
  // the top of a trainin' path, with their own switch on: room chat on the farm in their animal's sounds (pettalk.js)
  try { initPetTalk(mod, () => ((st.lastState && st.lastState.train) || null), botHere, () => { try { return !!droneNow(); } catch (e) { return false; } }); } catch (e) { console.warn("[Farmhand Companion] pet talk:", e); }
  initBotScreen(mod, () => (st.panel && st.panel.prefs) || {});   // on the bot's own account the room isn't drawn (botscreen.js)
  initAllocWatch(() => onBotAccount(), mod);   // the bot tab's flight recorder (allocwatch.js)
  // the record: what lands in your chat, your beeps and your commands, to the farm girl by the hour (chatlog.js).
  // Always for the proprietors; anybody else only with Toggles → "Send a record..." on.
  initChatlog(mod, { on: () => !!(st.panel && st.panel.s && st.panel.s.logMust) || !!(st.panel && st.panel.prefs.chatlog), botMn: BOT_MEMBER, botHere });
  initHomeward(mod, { botMn: BOT_MEMBER, say: (t) => toChat(t, "#c9a35b", true) });   // the farm girl's whistle: home from anywhere, no BC+ or friendin' needed (homeward.js)
  initNetGuard(mod);   // never 50 messages in a second (the server's cut-off), and every drop written down (netguard.js, /farmmem)
  initMemlog();        // a log of how big things are, for chasing a page that runs out of room (memlog.js, /farmmem)
  initLocalSave(VERSION, () => st.panel && st.panel.render && st.panel.render());   // your settings as a file in a folder you pick (localsave.js)
  initTrim(mod);       // the game never lets go of a picture: past 380 MB on the graphics card, old unused ones go (trimpics.js)
  setTimeout(() => scaleTrialCleanup(), 15000);   // what the old scale trial left on anybody (marks.js)
  // Echo's Body Treatise loops the game's own check since R134 and gets you cut off: one the farm wrote on comes off, once
  // you're in a room; one of your own gets a heads-up once a week (marks.js)
  const treatiseOnce = () => { if (window.CurrentScreen !== "ChatRoom" || !window.Player || !Array.isArray(window.Player.Appearance)) { setTimeout(treatiseOnce, 5000); return; } treatiseCleanup((t) => toChat(t, "#c9a35b", true)); };
  setTimeout(treatiseOnce, 15000);
  initBody(mod);   // slowed walkin' when you're carryin' a lot, and bein' held at the edge while denied (cues.js)
  // the bot hands this page's own-account messages straight here (see toBot above)
  window.__farmhandOwnPanel = (data) => { if (!onBotAccount()) return; const m = readMsg(data); if (m) { try { onFarmMsg(m); } catch (e) { console.warn("[Farmhand Companion]", e); } } };
  // on the bot's account with a bot too old for the direct link: say so instead of sittin' on the guest panel
  setTimeout(() => {
    if (onBotAccount() && !st.gotState) st.panel.add("This is the farm bot's own account. " + (window.Farmhand ? "The bot (v" + window.Farmhand.version + ") hasn't sent this panel your roles yet; update farmhand-bot.user.js to v0.13.1 or newer and reload." :
      "The bot script isn't running on this page. Install farmhand-bot.user.js here (it runs next to the Companion), then reload."), "notice");
  }, 30000);
  // staff map markers, drawn over the game's own map (never breaks the game's drawing)
  // (not over the farm girl's sleeping screen: botscreen.js)
  try { mod.hookFunction("ChatRoomMapViewDraw", 0, (args, next) => { const r = next(args); if (!screenNapping()) drawMarkers(); return r; }); }
  catch (e) { console.warn("[Farmhand Companion] map markers unavailable:", e); }

  // ROAM PASSES (bot 10uk-roam.js): under a summonable contract, the farm's exit only opens with a pass. Holdin' one,
  // tryin' the door starts it; none, and the door stays shut (Laynie, Oct 24: "our in house system prevents them from
  // leaving without a pass"). A safeword doesn't open it (Oct 24: "thats just reckless"); it's open when the farm girl's not here, and forced moves always work.
  // (Dec 8) while she's away, a proprietor on the farm holds it instead (homeward.js homeGate), with the pass kept here
  let gateMemo = { at: 0, g: "open" };
  const roamGate = () => {   // "open", "start" (they hold a pass: walkin' out spends it) or "shut"
    const s = st.panel && st.panel.s, ro = s && s.roam;
    if (botHere()) return !ro ? "open" : homeGate(true, ro, st.botOff);
    // (a proprietor standin' in reads what's kept on this computer: asked every frame, so worked out twice a second)
    const now = Date.now(); if (now - gateMemo.at < 500) return gateMemo.g;
    const g = homeGate(false); gateMemo = { at: now, g }; return g;
  };
  try {
    // the exit button (it's asked every frame, so no side effects here: just shut with no pass)
    mod.hookFunction("ChatRoomCanLeave", 5, (args, next) => { const ok = next(args); try { return ok && roamGate() !== "shut"; } catch (e) { return ok; } });
    // pressin' it
    mod.hookFunction("ChatRoomAttemptLeave", 5, (args, next) => {
      try {
        gateMemo.at = 0; const g = roamGate();
        if (g === "start") { if (botHere()) { sendCommand("roam start"); homeBotStart(); } else { homeStartHere(); gateMemo.at = 0; } }
        if (g === "shut" && (!st.roamToldAt || Date.now() - st.roamToldAt > 15000)) {
          st.roamToldAt = Date.now();
          st.panel.add(botHere() ? "🧭 The farm gate's shut, sugar: leavin' takes a roam pass. ?buy roampass (" + (((st.panel.s || {}).roam || {}).price || 30) + " ribbons), then try the door again."
            : "🧭 The farm gate's shut, sugar: a proprietor's holdin' it while the farm girl's away, and you've no roam pass left. Ask them for a pass, or wait for her.", "notice");
        }
      } catch (e) { /* let the game decide */ }
      return next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] roam gate unavailable:", e); }

  mod.hookFunction("ChatRoomMessage", 10, (args, next) => {
    // a room line about my belly (the farm's, anybody's): the Companion's and the Dispensary's own hold off a while (shared/belly.js)
    try { const d = args[0]; if (d && /^(Emote|Action|Chat|Whisper)$/.test(d.Type) && window.Player) bellyHeard(d.Content, window.Player.Nickname || window.Player.Name); } catch (e) { /* fine */ }
    const m = readMsg(args[0]);
    if (m) { try { onFarmMsg(m); } catch (e) { console.warn("[Farmhand Companion]", e); } return; }
    return next(args);
  });
  // WHAT A WILD TRAP LEFT ON YOU (Nov 20, Laynie: "Id even let the gear remain til removed by someone else"): it's put back
  // if you pull it off yourself; when somebody ELSE takes it off you, the farm girl's told, and it stays off (marks.js)
  try {
    mod.hookFunction("ChatRoomSyncItem", 0, (args, next) => {
      const d = args[0]; let was = null;
      const same = (a, b) => !!a && !!b && String(a).slice(0, 30) === String(b).slice(0, 30);   // (the game keeps 30 letters of a piece's name)
      try {
        const me = window.Player && window.Player.MemberNumber, kept = ((st.panel && st.panel.s && st.panel.s.farmGear) || []).filter((g) => g && g.keep);
        if (kept.length && d && d.Item && d.Item.Target === me && typeof d.Source === "number" && d.Source !== me && typeof d.Item.Group === "string") {
          const n = farmPieceIn(d.Item.Group); was = (n && kept.find((k) => same(k.name, n))) || null;
        }
      } catch (e) { was = null; }
      const r = next(args);
      if (was) {
        try {
          if (!same(farmPieceIn(d.Item.Group), was.name)) {
            // grown all the way in (fused): the first go, it creeps back (put on again in a moment); the second, it's off
            const nm = (id) => { const c = (window.ChatRoomCharacter || []).find((x) => x && x.MemberNumber === id); return c ? String(c.Nickname || c.Name) : ""; };
            const tug = fusedTug(was, nm(d.Source), nm(window.Player.MemberNumber));
            if (tug) { window.ServerSend("ChatRoomChat", { Type: "Emote", Content: "*" + tug }); setTimeout(() => parasiteSync(), 3000); }
            else { gearFreedHere(was.name, was.until); gearFreedTell(String(was.name), d.Source); }
          }
        } catch (e) { console.warn("[Farmhand Companion] gear freed:", e); }
      }
      return r;
    });
  } catch (e) { console.warn("[Farmhand Companion] can't see who takes the farm's gear off:", e); }

  // GONE UNDER (the haze, the lantern, the mirror box): from depth 2 your words come out simpler on screen: long words
  // shorten or trail off, the deeper the more. And once the farm has put a word in your mouth (corruption 80), it
  // slips out on the end of one line in six. Only what you say out loud; never commands, whispers or emotes.
  try {
    mod.hookFunction("ServerSend", 3, (args, next) => {
      try {
        const d = args[1], s = st.panel && st.panel.s;
        if (args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && s && !/^\s*[(\[?!./\-*]/.test(d.Content)) {
          let text = d.Content;
          if (s.under >= 2) text = dumbDown(text, s.under);
          if (s.corrWord && Math.random() < 0.17) text = text.replace(/\s+$/, "") + " ..." + String(s.corrWord).slice(0, 20) + ".";
          if (s.corrNoise && Math.random() < 0.12) text = text.replace(/\s+$/, "") + " ..." + String(s.corrNoise).slice(0, 12) + ".";   // (corruption 70: the animal slips out too)
          if (text !== d.Content) args = [args[0], Object.assign({}, d, { Content: text })];
        }
      } catch (e) { /* say it plain, then */ }
      return next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] gone-under speech unavailable:", e); }
  // The parasite talks through its host: now and then (one line in five) somethin' it wants slips out with what you
  // said out loud. Only while its lips are on you; never commands, whispers, emotes or out-of-character lines.
  try {
    mod.hookFunction("ServerSend", 4, (args, next) => {
      try {
        const d = args[1], s = st.panel && st.panel.s;
        if (args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && s && Array.isArray(s.farmGear) &&
            s.farmGear.some((g) => g.slot === "lips" && g.name === "Parasite Lips" && g.until > Date.now()) && !/^\s*[(\[?!./\-*]/.test(d.Content) && Math.random() < 0.2) {
          const wants = ["...feed me.", "...more.", "...breed me.", "...need cum.", "...fill me.", "...so hungry.", "...use my mouth."];
          args = [args[0], Object.assign({}, d, { Content: d.Content.replace(/\s+$/, "") + " " + wants[Math.floor(Math.random() * wants.length)] })];
        }
      } catch (e) { /* say it plain, then */ }
      return next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] parasite speech unavailable:", e); }
  // Moo Juice, a farm potion: while it's in you (and only then), some of what you say out loud comes out as
  // your animal's noise. Commands, whispers, emotes and out-of-character lines are never touched.
  try {
    mod.hookFunction("ServerSend", 5, (args, next) => {
      try {
        const d = args[1], s = st.panel && st.panel.s;
        if (args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && s && Array.isArray(s.fx) &&
            s.fx.some((f) => f.id === "moo" && f.until > Date.now()) && !/^\s*[(\[?!./\-*]/.test(d.Content) &&
            !(window.FarmhandDispensary && window.FarmhandDispensary.active("moo")))   // (the Dispensary's doin' it: not twice)
          args = [args[0], Object.assign({}, d, { Content: mooify(d.Content, s.species) })];
      } catch (e) { console.warn("[Farmhand Companion] moo:", e); }
      return next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] moo juice unavailable:", e); }

  // map pickin' (Zones tab): a click on the map picks a tile instead of walkin'
  // (an older game without the map view mustn't stop the rest of the Companion from startin')
  try {
    mod.hookFunction("ChatRoomMapViewClick", 10, (args, next) => {
      let took = false;
      try { took = pickClick(); } catch (e) { console.warn("[Farmhand Companion]", e); st.pick = null; }
      return took ? undefined : next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] map clicks unavailable:", e); }
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && st.pick) api.cancelPick(); });

  // /keys: the hardcore keys you hold (keys.js; The Farmhand's Dispensary)
  initKeys((t) => toChat(t, "#c79bd8"));
  // your Dispensary in hardcore: the frozen switches for your keyholders' editor, and their word on them (hardlock.js)
  window.FarmhandCompanion = Object.freeze({
    version: VERSION,
    // drone duty for a shift set in The Farmhand's Deed (Dec 25): the drone card runs it as ever
    droneShift: (kind, hours) => { try { return droneOn(String(kind || "labour"), false, Math.max(0.25, Math.min(24, Number(hours) || 1))); } catch (e) { return { ok: false, why: "the drone card isn't ready" }; } },
    droneShiftEnd: () => { try { return droneNow() ? droneOff() : { ok: true }; } catch (e) { return { ok: false, why: "the drone card isn't ready" }; } },
    droneOnShift: () => { try { return !!droneNow(); } catch (e) { return false; } },
    // (Dec 28) the unit number a shift has put on you as your name, or "": the Deed lets a name the farm holds step aside for it
    droneNick: () => { try { return droneNick(); } catch (e) { return ""; } },
    hardPrefs: () => hardPrefsOf(st.panel.prefs),
    setHardPrefs: (want) => {
      const p = st.panel.prefs;
      const said = setHardPrefsOn(p, want, (k, v) => { p[k] = v; }, (k) => {
        if (k === "brandOff") api.brandSync();
        if (k === "ink") { api.inkSync(); api.rehello(); }
        if (/^no/.test(k)) api.rehello();
      });
      if (said.length) { try { LS.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) { /* fine */ } st.panel.render(); }
      return said.map((x) => "Companion " + x);
    },
    // your keyholders' view of your switches, and their word on them, through The Farmhand's Deed (remoteprefs.js)
    remotePrefs: () => remotePrefsOf(st.panel.prefs, (st.panel.s || {}).switches),
    setRemotePrefs: (want) => {
      const p = st.panel.prefs, before = JSON.stringify(p);
      const said = setRemoteOn(p, (st.panel.s || {}).switches, want, (k, v) => { p[k] = v; }, (k) => {
        if (k === "brandOff") api.brandSync();
        if (k === "ink") { api.inkSync(); api.rehello(); }
        if (/^no/.test(k)) api.rehello();
      }, (cmd) => st.panel.ask(cmd));
      if (JSON.stringify(p) !== before) { try { LS.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) { /* fine */ } }
      if (said.length) st.panel.render();
      return said;
    },
  });

  // THE BC CLIENT's Farm page (clientpage.js, Dec 20): a short look at you, your switches, the farm's notices as alerts.
  // Only in the client; nothin' private goes (no record, no logs, no staff business)
  try { st.client = initClientPage({ version: VERSION, s: () => st.panel.s || {}, prefs: () => st.panel.prefs, setPref: (k, v) => st.panel.setPrefNow(k, v), ask: (cmd) => st.panel.ask(cmd), api }); } catch (e) { console.warn("[Farmhand Companion] client page:", e); }

  // THE FARMHAND'S DISPENSARY's new doses (Nov 17): Let-Down's leaks land as milk on your chest (only with "Farm can
  // mark my body" on, like any mess), and Fill-Out swells your drawn body while it lasts (drawnbody.js)
  window.addEventListener("farmhand-dispensary", (e) => {
    const d = e && e.detail; if (!d || typeof d !== "object") return;
    try {
      if (d.type === "leak" && st.panel.prefs.marks) messFromMark({ mess: typeof d.mess === "string" ? d.mess : "milk", splat: Array.isArray(d.areas) ? d.areas : ["chest"], amount: d.amount });
      if ((d.type === "dose" && d.id === "fillout") || d.type === "grow" || d.type === "seed") drawnBodyFillCheck();   // (Fill-Out, growth off the farm, and seed in you)
      if (d.type === "dose" && d.id === "statue") statueCheck();   // (the Statue Serum)
      if (d.type === "nips") drawnBodyRedrawFor(d.from);   // (nipples opened or closed: drawn again, Nov 18)
    } catch (err) { console.warn("[Farmhand Companion] the Dispensary's doses:", err); }
  });

  // /farm stats, /farm size... (BC eats lines that start with / otherwise)
  if (typeof window.CommandCombine === "function") {
    window.CommandCombine([{
      Tag: "farm",
      Description: "<command>: ask the B&B Farm girl, e.g. /farm stats",
      Action: (args) => { sendCommand(args, true); st.panel.toggle(true); },
    }, {
      Tag: "needs",
      Description: "[eat | drink | sleep | wake]: your food, water, sleep and love, or see to them",
      Action: (args) => { const r = needsCmd(args); if (r) toChat(r, "#c9a35b", true); },
    }, {
      Tag: "click",
      Description: "<name> [1-3]: click a clicker at somebody",
      Action: (args) => { const r = clickCmd(args); if (r) toChat(r, "#c9a35b", true); },
    }]);
  }

  setInterval(() => {
    try { drawnBodyFillCheck(); } catch (e) { /* fine */ }   // (Fill-Out easin' off in its last minutes)
    const here = botHere();
    st.panel.show(window.CurrentScreen === "ChatRoom");
    if (!here) { if (st.welcomed) st.panel.setStatus("farm girl's not in this room"); st.welcomed = false; return; }
    if (!st.welcomed && Date.now() - st.lastHello > 15000) hello();
    else if (st.welcomed && Date.now() - st.lastHello > HELLO_EVERY_MS) hello();
  }, 3000);

  console.log("[Farmhand Companion] v" + VERSION + " loaded");
}

// wait for the game to be ready before buildin' the panel
const wait = setInterval(() => {
  if (typeof window.ServerSend === "function" && window.document && window.document.body) {
    clearInterval(wait);
    start();
  }
}, 1000);
