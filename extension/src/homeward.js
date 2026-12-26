/* WHAT'S IN THIS FILE (homeward.js)
   THE FARM GIRL'S WHISTLE (Nov 23; Laynie: "It might be worth building the farm girls summon into the companion itself, so
   summoning cattle back doesnt rely on bc plus or being friends"). For somebody under a contract that has them ready to be
   summoned (the bot's roam passes, 10uk-roam.js):
   • While they're on the farm the bot sends their roam rules, and the Companion keeps them on this computer: the pass and
     when it ends, how many they hold, the contract's end, whether it's permanent, who may summon them.
   • Off the farm, the Companion keeps the time itself, so nothin' needs BC+ or the farm girl on their friend list:
       a note at 10 and at 2 minutes left on the pass;
       out of time (or out with no pass): 30 seconds' warnin', then it walks them home, out of wherever they are, past
       leashes and locked doors, into the farm. A full farm: in the moment there's a space.
       holdin' passes but none started (they logged in somewhere else, or were pulled away): one starts, the same as the
       farm girl would start it, and she's told when they're back so it comes off their books.
   • A summon from the farm girl or staff (the bot's beep, "summon · …") does the same: 30 seconds, then home. BC+'s own
     summon still works alongside it, as a backup.
   • Permanent contracts roam too, half an hour a pass: BC+'s Forbid leaving keeps the door shut, so the Companion walks
     them out for it (a forced move, which BC+ lets through, like a leash).
   • Never: for ROAM_SAFE_MIN after their safeword (the farm's or the game's), once the contract's over, or with the
     Companion off.
*/
import { LS, onAccount } from "./acct.js";   // each account its own (Nov 24)
const W = window, KEY = "fhc-home", WARN_S = 30, SAFE_MIN = 30, TICK_MS = 5000, BUSY_MAX = 3 * 60000;
const BUSY = new Set(["Appearance", "Crafting", "Wardrobe", "Shop", "Shop2", "InformationSheet", "Preference", "FriendList", "Title", "OnlineProfile"]);
let deps = { botMn: 0, say: null, onBack: null }, walking = false, countdown = null, retryAt = 0, busySince = 0, wantOutAt = 0;
const load = () => { try { return JSON.parse(LS.getItem(KEY)) || null; } catch (e) { return null; } };
const save = (h) => { try { if (h) LS.setItem(KEY, JSON.stringify(h)); else LS.removeItem(KEY); } catch (e) { /* fine */ } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clock = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
const loggedIn = () => !!(W.Player && W.Player.MemberNumber) && W.CurrentScreen !== "Login" && W.CurrentScreen !== "Relog";
const inRoom = () => W.CurrentScreen === "ChatRoom" && !!W.ChatRoomData;
export const atFarm = (h) => inRoom() && !!h && String(W.ChatRoomData.Name || "").toLowerCase() === String(h.room || "").toLowerCase();
// a note they'll see: in a room, in the chat; anywhere else, the game's own pop-up
function tell(text) {
  try { if (inRoom() && deps.say) { deps.say(text); return; } } catch (e) { /* fall through */ }
  try { if (typeof W.ServerShowBeep === "function") W.ServerShowBeep(text, 8000, { silent: false }); } catch (e) { /* fine */ }
}

// (Dec 25) the farm girl's times are her computer's clock: on a computer whose clock is off from hers by more than five
// minutes (d: this clock less hers, measured when her panel came), they're moved onto this one (to the minute, so the
// notes don't repeat), and what goes back to her is moved back
export function clockOff(d) {
  d = Number(d) || 0;
  return Math.abs(d) > 5 * 60000 ? Math.round(d / 60000) * 60000 : 0;
}
const shift = (t, off) => (Number(t) ? Number(t) + off : 0);
// the bot's state (on the farm): their roam rules, kept here for when they're off it
export function homeKeep(s, d) {
  if (!s || typeof s !== "object") return;
  const ro = s.roam, prev = load(), now = Date.now();
  if (!ro) { if (prev) save(null); return; }   // no summonin' contract any more
  const off = clockOff(d);
  const h = {
    room: String(ro.room || (prev && prev.room) || "B&B Farm"), space: String(ro.space || (prev && prev.space) || "X"),
    until: shift(ro.until, off), left: Number(ro.left) || 0, mins: Number(ro.mins) || 60, perm: !!ro.perm, off,
    ends: shift((s.contract && s.contract.until) || ro.ends, off), by: Array.isArray(ro.by) ? ro.by.filter(Number.isInteger).slice(0, 60) : [],
    props: Array.isArray(ro.props) ? ro.props.filter(Number.isInteger).slice(0, 12) : ((prev && prev.props) || []),   // (Dec 8) they hold the gate while she's away
    safeUntil: Math.max(ro.safe ? now + SAFE_MIN * 60000 : 0, (prev && prev.safeUntil) || 0), warned: [], at: now,
  };
  if (prev && prev.until === h.until) h.warned = prev.warned || [];
  if (prev && prev.local && !(h.until > now)) h.local = prev.local;   // a pass started off the farm, still to be told
  if (prev && Array.isArray(prev.locals) && prev.locals.length) h.locals = prev.locals;   // (Dec 8) and any before it, while she was away
  if (prev && Array.isArray(prev.giftBy) && prev.giftBy.length) { h.giftBy = prev.giftBy; h.left += prev.giftBy.length; }   // (Dec 8) passes a proprietor gave, not used yet
  save(h);
  // a permanent contract's pass: the door won't let them out, so the Companion walks them out (they asked a minute ago)
  if (h.perm && h.until > now && wantOutAt && now - wantOutAt < 90000 && atFarm(h)) { wantOutAt = 0; walkOut(h); }
}
// they asked to roam (the panel's Roam button, or the door): for a permanent contract's walk out
export function homeWantOut() { wantOutAt = Date.now(); }
// a safeword (the farm's, or the game's own): nobody's fetchin' them for a while
export function homeSafe() { const h = load(); if (!h) return; h.safeUntil = Date.now() + SAFE_MIN * 60000; save(h); cancel(); }
// back on the farm: a pass the Companion started off it, for the farm girl's books (index.js tells her). (Dec 8) While
// she's away there can be several: the older ones wait in line, one handed over each time she's in touch.
export function homeLocalPass() {
  const h = load(); if (!h) return null;
  const theirs = (l) => (l && h.off && Number(l.at) ? Object.assign({}, l, { at: Number(l.at) - h.off }) : l);   // (on her clock)
  if (Array.isArray(h.locals) && h.locals.length) { const l = h.locals.shift(); if (!h.locals.length) delete h.locals; save(h); return theirs(l); }
  if (!h.local) return null;
  const l = h.local; delete h.local; save(h); return theirs(l);
}
// a pass a proprietor gave is used first, and costs nothin' on the farm girl's books
function takeGift(h) { return Array.isArray(h.giftBy) && h.giftBy.length ? h.giftBy.shift() : 0; }
// a new pass spent here while the last one's still to be told: the last one waits in line
function stashLocal(h) { if (h.local) { h.locals = (Array.isArray(h.locals) ? h.locals : []).concat(h.local).slice(-12); delete h.local; } }

// (Dec 8, Laynie: "if the bot is down for whatever reason, If I or Alexia are on, the proprietors, our companions execute
// the summoning instead") THE GATE, HELD BY A PROPRIETOR. The farm girl holds it while she's on the farm; while she's
// away, a proprietor on the farm holds it instead. "open", "start" (they hold a pass: walkin' out starts it, right here)
// or "shut". botHere: is the farm girl in the room.
export function homeHeld() {
  const h = load(), me = W.Player && W.Player.MemberNumber;
  if (!h || !atFarm(h) || !Array.isArray(h.props) || !h.props.length) return false;
  return (W.ChatRoomCharacter || []).some((c) => c && c.MemberNumber !== me && h.props.includes(c.MemberNumber));
}
export function homeGate(botHere, ro, d) {
  const now = Date.now();
  if (botHere) { if (!ro || (ro.until && ro.until + clockOff(d) > now)) return "open"; return ro.left > 0 ? "start" : "shut"; }
  const h = load();
  if (!h || !homeHeld() || h.safeUntil > now || (h.ends && h.ends <= now)) return "open";
  if (h.until > now) return "open";
  return h.left > 0 ? "start" : "shut";
}
// (Dec 25) out the farm's exit holdin' a pass, with the farm girl here: she's asked to start it, but they're gone before
// her answer comes, so its clock starts here too (hers is the one on the books: nothin' goes to her for this one)
export function homeBotStart() {
  const h = load(), now = Date.now();
  if (!h || !(h.left > 0) || h.until > now) return false;
  h.left--; h.until = now + (h.perm ? 30 : h.mins || 60) * 60000; h.warned = []; h.spentFor = now; h.late = false; save(h);
  return true;
}
// the farm girl's away and a proprietor holds the gate: the pass starts here, kept on this computer, and goes to her
// books when she's back. A permanent contract's door is shut by BC+, so the Companion walks them out for it.
export function homeStartHere() {
  const h = load(), now = Date.now();
  if (!h || !(h.left > 0) || h.until > now) return false;
  stashLocal(h);
  const len = (h.perm ? 30 : h.mins || 60) * 60000, gift = takeGift(h);
  h.left--; h.until = now + len; h.warned = []; h.spentFor = now; h.late = false; h.local = gift ? { at: now, started: true, gift } : { at: now, started: true }; save(h);
  tell("🧭 The farm girl's away, so a proprietor's holdin' the gate for her: that's a roam pass spent. Back by " + clock(h.until) + ". " + h.left + " left.");
  if (h.perm && atFarm(h)) walkOut(h);
  return true;
}

// (Dec 8) IS THE FARM OPEN? A room nobody's in is gone, and the whistle used to pull them out of wherever they were, fail
// to find the farm, and try again every half minute: yanked out of every room they walked into. Now it asks first (the
// game's own room search, full rooms too). true: it's there; false: it isn't; null: couldn't tell (they go as before).
async function farmOpen(h) {
  if (typeof W.ServerRoomSearch !== "function" || !h) return null;
  try {
    const want = String(h.room || "").toLowerCase();
    const r = await W.ServerRoomSearch(String(h.room || "").slice(0, 20), { Language: "", Space: h.space || "X", FullRooms: true });
    if (!r || r.error || !Array.isArray(r.value)) return null;
    return r.value.some((x) => String((x && x.Name) || "").toLowerCase() === want);
  } catch (e) { return null; }
}
const CLOSED_MS = 10 * 60000;
function farmClosed(h) {
  const now = Date.now(), h2 = load() || h;
  h2.closedUntil = now + CLOSED_MS;
  const say = !(h2.closedSaid > now - 60 * 60000); if (say) h2.closedSaid = now;
  save(h2); cancel();
  if (say) tell("🧭 The farm's shut right now, sugar: nobody's on it, so there's nowhere to whistle you home to. You're free till it opens again.");
}
let looking = false;
function cancel() { if (countdown) { clearTimeout(countdown.t); countdown = null; } }

function whistle(h, why) {
  if (countdown) return;
  const warn = deps.warnS || WARN_S;   // (the tests shorten it)
  tell("🧭 " + why + " The farm girl's whistle carries all the way out here: back on the farm in " + warn + " seconds.");
  countdown = { at: Date.now(), t: setTimeout(() => { countdown = null; const h2 = load(); if (h2 && !atFarm(h2) && !(h2.safeUntil > Date.now())) walkHome(h2); }, warn * 1000) };
}

// out of wherever they are (past a leash or a locked door: a forced move, like BC+'s summon), into the farm
export async function walkHome(h) {
  if (walking || !h) return false;
  walking = true;
  try {
    // (Dec 8) never out of where they are for a farm that isn't there
    if (inRoom() && (await farmOpen(h)) === false) { farmClosed(h); return false; }
    tell("🧭 Home to the farm you go, sugar.");
    try { if (typeof W.ServerPlayerIsInChatRoom === "function" && W.ServerPlayerIsInChatRoom() && typeof W.ChatRoomLeave === "function") W.ChatRoomLeave(true); } catch (e) { /* on to the search anyway */ }
    if (typeof W.ChatSearchStart === "function") await W.ChatSearchStart(h.space || "X", ["Room", "MainHall"], { Background: "Introduction" });
    for (let i = 0; i < 20 && W.CurrentScreen !== "ChatSearch"; i++) await sleep(500);
    let res = null;
    if (typeof W.ServerRoomJoin === "function") res = await W.ServerRoomJoin(h.room);
    else { W.ServerSend("ChatRoomJoin", { Name: h.room }); res = null; }
    const err = res && res.error ? String(res.error.message || res.error) : "";
    if (err) {
      retryAt = Date.now() + 30000;
      if (/cannotfind|notfound|not found|exist/i.test(err)) { farmClosed(h); return false; }   // (Dec 8) nobody's on it: no farm to go to
      tell(/full/i.test(err) ? "🧭 The farm's full right now. You'll go in the moment there's a space." : "🧭 Couldn't get you through the farm gate (" + err.slice(0, 60) + "). Tryin' again shortly.");
      return false;
    }
    return true;
  } catch (e) { console.warn("[Farmhand Companion] walkin' home:", e); retryAt = Date.now() + 30000; return false; }
  finally { walking = false; }
}
// a permanent contract's pass: out the door they can't use, to the lobby, and the pass runs from here
async function walkOut(h) {
  if (walking) return; walking = true;
  try {
    tell("🧭 The farm girl walks you out to the gate, sugar. Half an hour: back by " + clock(h.until) + ", or she whistles you home.");
    if (typeof W.ChatRoomLeave === "function") W.ChatRoomLeave(true);
    if (typeof W.ChatSearchStart === "function") await W.ChatSearchStart(h.space || "X", ["Room", "MainHall"], { Background: "Introduction" });
  } catch (e) { console.warn("[Farmhand Companion] walkin' out:", e); }
  finally { walking = false; }
}

const logV = (n, g) => { try { return Number(W.LogValue(n, g)) || 0; } catch (e) { return 0; } };
export function clubHolds() { const t = Number(W.CurrentTime) || Date.now(); return logV("Locked", "Cell") > t || logV("Committed", "Asylum") > t; }
export function homeTick() {
  const h = load(); if (!h) { cancel(); return; }
  const now = Date.now();
  if (h.ends && h.ends <= now) { save(null); cancel(); return; }   // the contract's over
  if (!loggedIn() || walking) return;
  if (h.safeUntil > now || atFarm(h)) {
    cancel(); busySince = 0;
    // (Dec 8) home again with the farm girl away: that trip's done, so the next one can start a pass of its own
    if (atFarm(h) && h.spentFor && !(h.until > now)) { h.spentFor = 0; h.until = 0; h.late = false; h.warned = []; save(h); }
    return;
  }
  if (retryAt > now) return;
  // in the middle of dressin', craftin', a profile: wait for them (a few minutes at most)
  if (clubHolds()) return;   // (Dec 25) the club's own cell or asylum has them (a Deed order): the whistle waits for it to let go
  if (BUSY.has(String(W.CurrentScreen || ""))) { if (!busySince) busySince = now; if (now - busySince < BUSY_MAX) return; } else busySince = 0;
  if (h.until > now) {
    const mins = Math.ceil((h.until - now) / 60000);
    for (const w of [10, 2]) if (mins <= w && !(h.warned || []).includes(w)) {
      h.warned = (h.warned || []).concat(w); save(h);
      tell(w > 2 ? "🧭 " + mins + " minutes left on your roam pass, sugar. Start headin' home." : "🧭 " + mins + " minutes, sugar. Be back on the farm or she whistles you home.");
      break;
    }
    return;
  }
  // holdin' a pass but none started: one starts, as the farm girl would start it (and she's told when they're back)
  if (h.left > 0 && !h.spentFor && !h.until) {
    stashLocal(h);
    const len = (h.perm ? 30 : h.mins || 60) * 60000, gift = takeGift(h);
    h.left--; h.until = now + len; h.warned = []; h.local = gift ? { at: now, started: true, gift } : { at: now, started: true }; h.spentFor = now; save(h);
    tell("🧭 You're off the farm, sugar, so that's a roam pass spent: back by " + clock(h.until) + ". " + h.left + " left.");
    return;
  }
  // (Dec 8) the farm's shut (nobody on it): nothin' to whistle them home to, and nobody's late for a farm that isn't there
  if (h.closedUntil > now || looking || countdown) return;
  if (typeof W.ServerRoomSearch === "function" && !(h.openAt > now - 2 * 60000)) {
    looking = true;
    farmOpen(h).then((open) => { looking = false; if (open === false) farmClosed(h); else { const h2 = load(); if (h2) { h2.openAt = Date.now(); save(h2); } } }, () => { looking = false; });
    return;   // (the next tick whistles, if it's there)
  }
  if (h.until && !h.late) { h.late = true; if (!h.local) h.local = { at: h.until }; h.local.late = true; save(h); }   // out past their pass: the farm girl hears, when they're back
  whistle(h, h.until ? "Your roam's over, sugar." : "You're off the farm without a roam pass, sugar.");
}
// a summon from the farm girl or staff (a beep that starts with "summon"): 30 seconds, then home, pass or no pass
export function homeBeep(data) {
  const h = load(); if (!h || !data) return false;
  const from = Number(data.MemberNumber) || 0, msg = String(data.Message || "");
  // (Dec 8) a pass from a proprietor, while the farm girl's away (their Companion's Office: standin' in)
  if (/^\s*farm-pass\b/i.test(msg)) {
    if (!(h.props || []).includes(from) || (h.ends && h.ends <= Date.now())) return false;
    h.left = (h.left || 0) + 1; h.giftBy = (Array.isArray(h.giftBy) ? h.giftBy : []).concat(from).slice(-6); save(h);
    tell("🧭 " + String(data.MemberName || "A proprietor").slice(0, 30) + " gave you a roam pass, sugar: " + h.left + " now. Walk out the gate whenever you're ready.");
    return true;
  }
  if (!/^\s*summon\b/i.test(msg)) return false;
  if (from !== deps.botMn && !(h.by || []).includes(from)) return false;
  if (h.safeUntil > Date.now() || atFarm(h) || (h.ends && h.ends <= Date.now())) return false;
  h.until = 0; h.spentFor = Date.now(); save(h);   // a summon ends the roam
  cancel(); whistle(h, "You've been summoned home, sugar.");
  return true;
}

export function initHomeward(mod, d) {
  deps = Object.assign(deps, d || {});
  try { mod.hookFunction("ServerAccountBeep", 4, (args, next) => { try { homeBeep(args[0]); } catch (e) { /* fine */ } return next(args); }); }
  catch (e) { console.warn("[Farmhand Companion] the whistle can't hear beeps:", e); }
  for (const fn of ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"]) {
    try { mod.hookFunction(fn, 4, (args, next) => { try { homeSafe(); } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* that one's not in this game */ }
  }
  setInterval(() => { try { homeTick(); } catch (e) { console.warn("[Farmhand Companion] whistle:", e); } }, TICK_MS);
  onAccount(() => { cancel(); walking = false; retryAt = 0; wantOutAt = 0; });   // (a different account: never whistled home on the last one's rules, Nov 24)
}
// (tests)
export const homeState = () => ({ h: load(), countdown: !!countdown, walking, retryAt });
export const homeReset = () => { cancel(); walking = false; retryAt = 0; busySince = 0; wantOutAt = 0; };
