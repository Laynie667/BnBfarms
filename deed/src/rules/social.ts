/* WHAT'S IN THIS FILE (rules/social.ts)
   THE SOCIAL RULES (Rule book, batch 4): BCX's and BC+'s, merged.
   • Greet the room (said for you, or you say it before anythin' else), greet newcomers (a whisper to each, once in a
     while), a farewell when you leave, hello to the club (a beep to these people when you log in).
   • Listen to my voice: one of these sentences comes to you now and then, that only you see.
   • Your lists: no changin' your friends, nobody of a place on your blacklist, only those of a place on your whitelist;
     friends hidden while you're blind.
   • Your nickname and your profile, held (yours kept to put back after).
   • No changin' your emoticon. Who may leash you (the farm always may). Your owner, lovers and subs: no new ones, no
     leavin'.
   • No activities, no changin' your difficulty, no maid's rescue, no club slave work, no GGTS, names and icons hidden.
   • Time kept (how long it's held, shown on its page), and money watched (what you spend, in your Ledger).
*/
import { W, me, isMember, nameOf, inRoom, type Mod } from "../game";
import { BOT, PROPRIETORS } from "../config";
import { register, holds, enforced, setting, settingAll, breach, memo, remember, state } from "./engine";
import { addCheck, sayAsDeed, spoken } from "./speech";
import { RANKS, atLeast } from "./rooms";
import { add } from "../ledger";
import { note, voice, oneLine } from "../text";
import type { RuleDef } from "./types";

const S = (d: Omit<RuleDef, "group" | "from"> & { from?: string }): RuleDef => ({ group: "social", from: "both", ...d });
const EVERY = [{ id: "", label: "everybody" }, ...RANKS];
const tog = (id: string, label: string, def: boolean) => ({ id, kind: "toggle" as const, label, def });
const fmtTime = (ms: number): string => { const m = Math.floor(ms / 60000), h = Math.floor(m / 60); return h ? h + " h " + (m % 60) + " min" : m + " min"; };
export const SOCIAL: RuleDef[] = [
  S({ id: "social.greet", name: "Greet the room", about: "When you come into a room with folk in it, the room's greeted first.", canEnforce: true, canLog: true,
    settings: [{ id: "words", kind: "text", label: "The greetin' (start it with * for an emote)", def: "Hello, everyone.", maxLen: 200 },
      { id: "how", kind: "choice", label: "How", def: "said", options: [{ id: "said", label: "said for you as you come in" }, { id: "first", label: "you say it, before anythin' else" }] },
      tog("emotes", "Saying it first: emotes wait for it too", false)] }),
  S({ id: "social.welcome", name: "Greet newcomers", about: "Each one who comes in gets a whisper from you (once, till they've been gone ten minutes).", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "words", kind: "text", label: "The greetin' ({name} is their name)", def: "Welcome, {name}.", maxLen: 200 },
      { id: "rank", kind: "choice", label: "Who's greeted", def: "", options: EVERY }] }),
  S({ id: "social.farewell", name: "Farewell", about: "When you leave a room, you say goodbye first (once a room in ten minutes).", canEnforce: false, canLog: false,
    settings: [{ id: "words", kind: "text", label: "The farewell (start it with * for an emote)", def: "Goodbye, everyone.", maxLen: 200 }] }),
  S({ id: "social.hello", name: "Hello to the club", about: "When you log in, these people get a beep from you, so they know you're here.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "members", kind: "members", label: "Who's beeped", def: [], maxItems: 20 }, { id: "words", kind: "text", label: "With these words (or none)", def: "", maxLen: 200 }] }),
  S({ id: "social.voice", name: "Listen to my voice", about: "Now and then, one of these comes to you in the room. Only you see it.", canEnforce: false, canLog: false,
    settings: [{ id: "lines", kind: "words", label: "What you hear", def: [], maxLen: 200, maxItems: 30 },
      { id: "mins", kind: "choice", label: "How often", def: "15", options: ["2", "5", "10", "15", "30"].map((m) => ({ id: m, label: "every " + m + " minutes" })) }] }),
  S({ id: "social.friends", name: "Your friends", about: "No changin' your friend list.", canEnforce: true, canLog: true, from: "BC+",
    settings: [tog("add", "No addin' friends", true), tog("drop", "No takin' friends off", true)] }),
  S({ id: "social.blacklist", name: "Your blacklist", about: "Those of a place on your ladder can't be blacklisted or ghosted.", canEnforce: true, canLog: true,
    settings: [{ id: "rank", kind: "choice", label: "Kept off it", def: "mistress", options: RANKS }] }),
  S({ id: "social.whitelist", name: "Your whitelist", about: "Only those of a place may go on your whitelist.", canEnforce: true, canLog: true,
    settings: [{ id: "rank", kind: "choice", label: "Only", def: "mistress", options: RANKS.filter((r) => r.id !== "white") }] }),
  S({ id: "social.unseen", name: "Friends hidden while blind", about: "Blind, your friend list doesn't show who's who, and you can't beep them (beeps to you can still be answered).", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "members", kind: "members", label: "Always seen", def: [], maxItems: 20 }] }),
  S({ id: "social.nickname", name: "Your nickname", about: "Your nickname's held: set to this, or kept as it is.", canEnforce: false, canLog: false,
    settings: [{ id: "name", kind: "text", label: "The nickname (empty: yours, kept as it is)", def: "", maxLen: 20 }, tog("back", "Yours put back when it ends", true)] }),
  S({ id: "social.profile", name: "Your profile", about: "Your profile's held: set to this, or kept as it is. Yours is kept to put back.", canEnforce: false, canLog: false,
    settings: [{ id: "how", kind: "choice", label: "Your profile", def: "keep", options: [{ id: "keep", label: "kept as it is" }, { id: "set", label: "set to this" }] },
      { id: "text", kind: "text", label: "The profile", def: "", maxLen: 4000 }, tog("back", "Yours put back when it ends", true)] }),
  S({ id: "social.emoticon", name: "Your emoticon", about: "No changin' the emoticon over your head.", canEnforce: true, canLog: true, settings: [] }),
  S({ id: "social.leash", name: "Who may leash you", about: "Anybody else's leash slips. The farm can always lead you.", canEnforce: false, canLog: false,
    settings: [{ id: "rank", kind: "choice", label: "Who", def: "key", options: RANKS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }] }),
  S({ id: "social.owner", name: "Your owner", about: "No leavin' your owner, and no givin' yourself to a new one. Your owner can still let you go.", canEnforce: false, canLog: true, settings: [] }),
  S({ id: "social.lovers", name: "Your lovers", about: "No new lovers, and no leavin' the ones you have. They can still leave you.", canEnforce: false, canLog: true,
    settings: [tog("add", "No new lovers", true), tog("drop", "No breakin' up", true)] }),
  S({ id: "social.subs", name: "Your subs", about: "No new subs, and no lettin' yours go. They can still leave you.", canEnforce: false, canLog: true,
    settings: [tog("add", "No new subs", true), tog("drop", "No lettin' them go", true)] }),
  S({ id: "social.activities", name: "No activities", about: "No touchin', lickin' and the like. Others can still do them to you.", canEnforce: false, canLog: false,
    settings: [tog("self", "On yourself", true), tog("others", "On others", true)] }),
  S({ id: "social.difficulty", name: "Your difficulty", about: "No changin' your difficulty.", canEnforce: true, canLog: true, settings: [] }),
  S({ id: "social.maid", name: "No maid's rescue", about: "No askin' the maids in the main hall to get you out.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
  S({ id: "social.slave", name: "No club slave work", about: "No takin' a club slave collar from the club management.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
  S({ id: "social.ggts", name: "No GGTS", about: "No trainin' with the asylum's GGTS.", canEnforce: true, canLog: true, from: "BCX", settings: [] }),
  S({ id: "social.names", name: "Names and icons hidden", about: "What you see over folk in the room is hidden, like the eye button above the chat.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "level", kind: "choice", label: "Hidden", def: "icons", options: [{ id: "icons", label: "icons" }, { id: "arousal", label: "icons and arousal" }, { id: "names", label: "icons, arousal and names" }] },
      tog("emoticons", "Emoticons too", false)] }),
  S({ id: "social.time", name: "Time kept", about: "How long this has held is counted: while it's on and its \u201cwhen\u201d is met, and you're here.", canEnforce: false, canLog: false, from: "BCX", settings: [],
    status: () => "Counted so far: " + fmtTime(Number(memo("time.ms") || 0) + (holds("social.time") && timeFrom ? Date.now() - timeFrom : 0)) + "." }),
  S({ id: "social.money", name: "Money watched", about: "What you spend is written in your Ledger, with what's left.", canEnforce: false, canLog: false, from: "BCX",
    settings: [tog("earn", "And what you earn", false)] }),
];
register(...SOCIAL);
let timeFrom = 0;

const P = (): any => W.Player as any;
const roomFolk = (): number[] => (W.ChatRoomCharacter || []).map((c) => c && c.MemberNumber).filter((m): m is number => isMember(m) && m !== me());
const plain = (t: string): string => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
// sayin' it as the Rule book (your gag still has its way: the game builds the message)
export function sayLine(text: string): void {
  const emote = text.startsWith("*"), t = emote ? text.replace(/^\*+\s*/, "") : text, type = emote ? "Emote" : "Chat";
  if (!t || typeof W.ServerSend !== "function") return;
  sayAsDeed(() => {
    const gen = (W as any).ChatRoomGenerateChatRoomChatMessage, d = typeof gen === "function" ? gen(type, t) : { Content: t, Type: type };
    W.ServerSend!("ChatRoomChat", d);
  });
}

// ── greetin' ──
let lastRoom = "", owed = false, joinedAt = 0;
const greet = (): string => String(setting("social.greet", "words") || "").trim();
// (Dec 28, seen live: somebody droppin' and comin' back every minute greeted the room every minute) a room greeted in
// the last 10 minutes isn't greeted again, even after the page reloads in the same tab
const GREET_KEY = "deedGreeted";
function greetedLately(room: string): boolean {
  try { const g = JSON.parse(W.sessionStorage.getItem(GREET_KEY) || "{}"); return g && g.room === room && Date.now() - Number(g.at || 0) < 600000; } catch (e) { return false; }
}
function greetedNow(room: string): void { try { W.sessionStorage.setItem(GREET_KEY, JSON.stringify({ room, at: Date.now() })); } catch (e) { /* (no storage: greet as before) */ } }
function cameIn(): void {
  owed = false;
  if (!holds("social.greet") || !greet()) return;
  if (greetedLately(lastRoom)) return;
  greetedNow(lastRoom);
  if (setting("social.greet", "how") === "first") {
    owed = true;
    const box = W.document.getElementById("InputChat") as HTMLTextAreaElement | null;
    if (box && !box.value) box.value = greet();
    return;
  }
  setTimeout(() => { if (holds("social.greet") && inRoom() && roomFolk().length) sayLine(greet()); }, 1500);
}
const welcomed = new Map<number, number>();
function welcome(mn: number): void {
  if (!holds("social.welcome") || !roomFolk().includes(mn)) return;
  const t = welcomed.get(mn);
  if (t !== undefined && (t === 0 || t > Date.now())) return;
  welcomed.set(mn, 0);
  const r = setting<string>("social.welcome", "rank");
  if (r && !atLeast(mn, r)) return;
  const text = oneLine(String(setting("social.welcome", "words") || "").replace(/\{name\}/g, nameOf(mn)), 250);
  if (!text) return;
  sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: text, Type: "Whisper", Target: mn }));
  note("You whispered " + nameOf(mn) + " a greetin': \u201c" + text + "\u201d", "#bfae95");
}
const saidBye = new Map<string, number>();

export const _voiceDue = (): void => { voiceAt = 0; };   // (the tests)

// ── the ticks ──
// the nickname rule, set by the farm (a farm contract, the farm girl or a proprietor)? Then a drone shift in the Companion
// may wear its unit number over it ("Unit 10"), and nothin' else
export const nickFarmHeld = (): boolean => { const s = state("social.nickname"); return holds("social.nickname") && (s.by === BOT || PROPRIETORS.includes(s.by)); };
export function farmDroneNick(): string {
  if (!nickFarmHeld()) return "";
  try {
    const C = (W as any).FarmhandCompanion, n = C && typeof C.droneNick === "function" ? String(C.droneNick() || "") : "";
    return /^Unit \d{1,3}$/.test(n) ? n : "";
  } catch (e) { return ""; }
}
let helloDone = false, voiceAt = Date.now(), nickSaid = 0, profSaid = 0, emoHidden = false;
export function socialTick(): void {
  const p = P();
  if (!p || !p.MemberNumber) return;
  // hello to the club: once, the first time you're in after the Deed starts
  if (!helloDone && W.CurrentScreen && W.CurrentScreen !== "Login") {
    helloDone = true;
    if (holds("social.hello")) {
      const words = String(setting("social.hello", "words") || "").trim(), l = setting<number[]>("social.hello", "members") || [];
      for (const mn of l) if (isMember(mn) && mn !== me()) W.ServerSend!("AccountBeep", words ? { MemberNumber: mn, BeepType: "", IsSecret: true, Message: words } : { MemberNumber: mn, BeepType: "", IsSecret: true });
    }
  }
  // listen to my voice
  if (holds("social.voice") && inRoom()) {
    const l = settingAll<string[]>("social.voice", "lines") || [], mins = Number(setting("social.voice", "mins")) || 15;
    if (l.length && Date.now() >= voiceAt + mins * 60000) { voiceAt = Date.now(); voice(l[Math.floor(Math.random() * l.length)]); }
  } else voiceAt = Date.now();
  // your nickname
  const nameRx: RegExp | undefined = (W as any).ServerCharacterNicknameRegex;
  if (holds("social.nickname")) {
    if (memo("nick.own") === undefined) remember("nick.own", String(p.Nickname || ""));
    // (Dec 28, a pig on a farm contract: "i can not change the name to unit 10 when i'm a drone") a name the farm holds
    // steps aside for the farm's own drone shift, its unit number for as long as the shift runs
    const want = farmDroneNick() || String(setting("social.nickname", "name") || "").trim() || String(memo("nick.own") || "");
    if ((want === "" || !nameRx || nameRx.test(want)) && String(p.Nickname || "") !== want) {
      p.Nickname = want; sync({ Nickname: want }, true);
      if (Date.now() - nickSaid > 60000) { nickSaid = Date.now(); note("📏 Your Rule book holds your nickname: \u201c" + (want || p.Name) + "\u201d."); }
    }
  } else if (memo("nick.own") !== undefined) {
    const was = String(memo("nick.own"));
    if (setting("social.nickname", "back") && String(p.Nickname || "") !== was) { p.Nickname = was; sync({ Nickname: was }, true); }
    remember("nick.own", undefined);
  }
  // your profile
  if (holds("social.profile")) {
    if (memo("profile.own") === undefined) remember("profile.own", String(p.Description || ""));
    const want = setting("social.profile", "how") === "set" ? String(setting("social.profile", "text") || "") : String(memo("profile.own") || "");
    if (String(p.Description || "") !== want) {
      setProfile(want);
      if (Date.now() - profSaid > 60000) { profSaid = Date.now(); note("📏 Your Rule book holds your profile."); }
    }
  } else if (memo("profile.own") !== undefined) {
    const was = String(memo("profile.own"));
    if (setting("social.profile", "back") && String(p.Description || "") !== was) setProfile(was);
    remember("profile.own", undefined);
  }
  // time kept
  if (holds("social.time")) {
    if (!timeFrom) timeFrom = Date.now();
    else if (Date.now() - timeFrom >= 60000) { remember("time.ms", Number(memo("time.ms") || 0) + (Date.now() - timeFrom)); timeFrom = Date.now(); }
  } else if (timeFrom) { remember("time.ms", Number(memo("time.ms") || 0) + (Date.now() - timeFrom)); timeFrom = 0; }
  // switched off altogether (not only out of its "when"): its count starts again
  if (!state("social.time").on && memo("time.ms") !== undefined) remember("time.ms", undefined);
  // emoticons hidden or shown again: everybody's drawn afresh
  const hideE = holds("social.names") && !!setting("social.names", "emoticons");
  if (hideE !== emoHidden) { emoHidden = hideE; try { for (const c of W.ChatRoomCharacter || []) if (typeof (W as any).CharacterLoadCanvas === "function") (W as any).CharacterLoadCanvas(c); } catch (e) { /* fine */ } }
  // money watched
  if (holds("social.money") && typeof p.Money === "number" && isFinite(p.Money)) {
    const last = memo<number>("money.last");
    if (last === undefined) remember("money.last", p.Money);
    else if (last !== p.Money) {
      if (p.Money < last) add(me(), "rule", "spent " + (last - p.Money) + " money (" + p.Money + " left)");
      else if (setting("social.money", "earn")) add(me(), "rule", "earned " + (p.Money - last) + " money (" + p.Money + " now)");
      remember("money.last", p.Money);
    }
  } else if (memo("money.last") !== undefined) remember("money.last", undefined);
}
function sync(d: Record<string, unknown>, force?: boolean): void {
  try { const u = (W as any).ServerAccountUpdate; if (u && typeof u.QueueData === "function") u.QueueData(d, force); } catch (e) { /* fine */ }
}
function setProfile(text: string): void {
  const p = P();
  p.Description = text;
  let stored = text;
  try { const z = W.LZString as any; if (z && typeof z.compressToUTF16 === "function") { const c = "\u256C" + z.compressToUTF16(text); if (c.length < text.length || text.startsWith("\u256C")) stored = c; } } catch (e) { /* fine */ }
  sync({ Description: stored });
}

export function initSocial(mod: Mod): void {
  const p = (name: string, prio: number, f: (args: any[], next: (a: any[]) => any) => any): void => { try { mod.hookFunction(name, prio, f); } catch (e) { /* an older game */ } };
  // greet the room: sayin' it first holds back the rest of what you say
  addCheck((type, msg) => {
    if (!owed || !holds("social.greet") || setting("social.greet", "how") !== "first" || !greet()) return null;
    if (type === "Whisper" || (type === "Emote" && !setting("social.greet", "emotes"))) return null;
    const g = greet(), said = type === "Emote" ? "*" + spoken(msg) : spoken(msg);
    if (plain(said) === plain(g) && (type === "Emote") === g.startsWith("*")) { owed = false; return null; }
    if (!enforced("social.greet") && type === "Chat") owed = false;
    return { id: "social.greet", why: "greet the room first: \u201c" + g + "\u201d" };
  });
  p("ChatRoomSync", 0, (args, next) => {
    const name = args[0] && typeof args[0].Name === "string" ? args[0].Name : "";
    const r = next(args);
    if (name && name !== lastRoom) { lastRoom = name; joinedAt = Date.now(); cameIn(); }
    return r;
  });
  p("ChatRoomSyncMemberLeave", 2, (args, next) => {
    const r = next(args), mn = args[0] && args[0].SourceMemberNumber;
    if (welcomed.has(mn)) welcomed.set(mn, Date.now() + 600000);
    return r;
  });
  p("ChatRoomAddCharacterToChatRoom", 3, (args, next) => {
    const before = (W.ChatRoomCharacter || []).length, r = next(args), c = args[0];
    if (holds("social.welcome") && Date.now() - joinedAt > 3000 && (W.ChatRoomCharacter || []).length > before && c && isMember(c.MemberNumber) && c.MemberNumber !== me()) {
      const mn = c.MemberNumber;
      setTimeout(() => welcome(mn), 2000);
    }
    return r;
  });
  p("ChatRoomAttemptLeave", 4, (args, next) => {
    const room = W.ChatRoomData && W.ChatRoomData.Name ? String(W.ChatRoomData.Name).toLowerCase() : "";
    const words = String(setting("social.farewell", "words") || "").trim();
    if (holds("social.farewell") && words && room && inRoom() && !(saidBye.get(room)! > Date.now())) { saidBye.set(room, Date.now() + 600000); sayLine(words); }
    return next(args);
  });
  // your lists
  p("ChatRoomListUpdate", 6, (args, next) => {
    const [list, adding, mn] = args, pl = P();
    if (pl && list && list === pl.FriendList && holds("social.friends") && setting("social.friends", adding ? "add" : "drop")) {
      if (enforced("social.friends")) { breach("social.friends", adding ? "Your Rule book: no addin' friends." : "Your Rule book: no takin' friends off.", true); return; }
      breach("social.friends", adding ? "added a friend" : "took a friend off", false);
    }
    if (pl && adding && isMember(mn) && (list === pl.BlackList || list === pl.GhostList) && holds("social.blacklist") && atLeast(mn, setting("social.blacklist", "rank"))) {
      if (enforced("social.blacklist")) { breach("social.blacklist", "Your Rule book: " + nameOf(mn) + " can't go on your blacklist.", true); return; }
      breach("social.blacklist", "blacklisted " + nameOf(mn), false);
    }
    if (pl && adding && isMember(mn) && list === pl.WhiteList && holds("social.whitelist") && !atLeast(mn, setting("social.whitelist", "rank"))) {
      if (enforced("social.whitelist")) { breach("social.whitelist", "Your Rule book: " + nameOf(mn) + " can't go on your whitelist.", true); return; }
      breach("social.whitelist", "whitelisted " + nameOf(mn), false);
    }
    return next(args);
  });
  p("FriendListLoadFriendList", 1, (args, next) => {
    const r = next(args);
    try {
      const pl = P();
      if (holds("social.unseen") && pl && typeof pl.GetBlindLevel === "function" && pl.GetBlindLevel() >= 3) {
        const keep = setting<number[]>("social.unseen", "members") || [];
        W.document.querySelectorAll(".friend-list-row").forEach((row) => {
          const num = row.querySelector(".MemberNumber"), name = row.querySelector(".MemberName");
          if (!num) return;
          const mn = Number.parseInt(num.textContent || "", 10);
          if (keep.includes(mn)) return;
          num.textContent = "######";
          if (name) name.textContent = "Someone";
          row.querySelectorAll("button").forEach((b) => { (b as HTMLButtonElement).disabled = true; });
        });
      }
    } catch (e) { /* fine */ }
    return r;
  });
  // your emoticon
  p("DialogSelfMenuMapping.Expression._ClickButton", 5, (args, next) => {
    const c = args[1], pair = args[2];
    if (c && typeof c.IsPlayer === "function" && c.IsPlayer() && pair && pair.Group === "Emoticon" && holds("social.emoticon")) {
      if (enforced("social.emoticon")) { breach("social.emoticon", "Your Rule book: your emoticon stays as it is.", true); return "Blocked by your Rule book"; }
      breach("social.emoticon", "changed the emoticon", false);
    }
    return next(args);
  });
  // who may leash you
  const slipped = new Map<number, number>();
  p("ChatRoomCanBeLeashedBy", 4, (args, next) => {
    const [src, c] = args;
    if (!holds("social.leash") || !c || typeof c.IsPlayer !== "function" || !c.IsPlayer() || !isMember(src) || src === me() || src === BOT || PROPRIETORS.includes(src)) return next(args);
    if ((setting<number[]>("social.leash", "members") || []).includes(src) || atLeast(src, setting("social.leash", "rank"))) return next(args);
    if (!(slipped.get(src)! > Date.now())) {
      slipped.set(src, Date.now() + 60000);
      const text = (P().Nickname || P().Name) + "'s leash slips out of " + nameOf(src) + "'s hand.";
      if (inRoom()) sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
    }
    return false;
  });
  // your owner, lovers and subs
  const sayNo = (id: string, why: string): void => breach(id, "Your Rule book: " + why + ".", true);
  p("ChatRoomOwnershipOptionIs", 5, (args, next) => {
    if (args[0] === "CanStartTrial" && holds("social.owner")) return false;
    if (args[0] === "CanOfferStartTrial" && holds("social.subs") && setting("social.subs", "add")) return false;
    return next(args);
  });
  for (const fn of ["ManagementCanBeReleasedOnline", "ManagementCanBreakTrialOnline", "ManagementCannotBeReleasedOnline", "ManagementCanBeReleased", "ManagementCannotBeReleased"])
    p(fn, 5, (args, next) => !holds("social.owner") && next(args));
  p("ManagementCannotBeReleasedExtreme", 5, (args, next) => holds("social.owner") || next(args));
  p("ChatRoomSendOwnershipRequest", 5, (args, next) => {
    const req = args[0], opt = (W as any).ChatRoomOwnershipOption;
    if (holds("social.owner") && ((req === "Accept" && opt === "CanStartTrial") || req === "Break")) { sayNo("social.owner", "you stay with your owner"); return; }
    if (holds("social.subs") && setting("social.subs", "add") && req === "Propose" && opt === "CanOfferStartTrial") { sayNo("social.subs", "no new subs"); return; }
    if (holds("social.subs") && setting("social.subs", "drop") && req === "Release") { sayNo("social.subs", "you keep your subs"); return; }
    return next(args);
  });
  p("ChatRoomLovershipOptionIs", 5, (args, next) => {
    if ((args[0] === "CanOfferBeginDating" || args[0] === "CanBeginDating") && holds("social.lovers") && setting("social.lovers", "add")) return false;
    return next(args);
  });
  for (const fn of ["ManagementCanBreakDatingLoverOnline", "ManagementCanBreakUpLoverOnline"]) p(fn, 5, (args, next) => !(holds("social.lovers") && setting("social.lovers", "drop")) && next(args));
  p("ChatRoomSendLovershipRequest", 5, (args, next) => {
    const req = args[0], opt = (W as any).ChatRoomLovershipOption;
    if (holds("social.lovers") && setting("social.lovers", "add") && ((req === "Propose" && opt === "CanOfferBeginDating") || (req === "Accept" && opt === "CanBeginDating"))) { sayNo("social.lovers", "no new lovers"); return; }
    if (holds("social.lovers") && setting("social.lovers", "drop") && req === "Break") { sayNo("social.lovers", "you keep your lovers"); return; }
    return next(args);
  });
  // activities: the game's Activity button
  p("DialogMenuButtonBuild", 2, (args, next) => {
    const r = next(args), c = args[0];
    try {
      const self = !!c && (c.ID === 0 || (typeof c.IsPlayer === "function" && c.IsPlayer()));
      if (holds("social.activities") && setting("social.activities", self ? "self" : "others") && Array.isArray(W.DialogMenuButton)) { const i = W.DialogMenuButton.indexOf("Activity"); if (i >= 0) W.DialogMenuButton.splice(i, 1); }
    } catch (e) { /* fine */ }
    return r;
  });
  p("PreferenceSubscreenDifficultyConfirm", 5, (args, next) => {
    const lvl = (W as any).PreferenceDifficultyLevel, pl = P();
    if (holds("social.difficulty") && lvl !== null && lvl !== undefined && pl && typeof pl.GetDifficulty === "function" && lvl !== pl.GetDifficulty()) {
      if (enforced("social.difficulty")) { breach("social.difficulty", "Your Rule book: your difficulty stays as it is.", true); return; }
      breach("social.difficulty", "changed the difficulty", false);
    }
    return next(args);
  });
  p("LogValue", 5, (args, next) => (holds("social.maid") && args[0] === "MaidsDisabled" && args[1] === "Maid" ? (Number(W.CurrentTime) || Date.now()) + 500000000 : next(args)));
  p("MainHallMaidsDisabledBegForMore", 5, (args, next) => (holds("social.maid") ? false : next(args)));
  p("ManagementCanBeClubSlave", 0, (args, next) => (holds("social.slave") ? false : next(args)));
  p("AsylumGGTSClick", 0, (args, next) => {
    if (holds("social.ggts") && typeof W.MouseIn === "function" && W.MouseIn(1000, 0, 500, 1000)) {
      if (enforced("social.ggts")) { breach("social.ggts", "Your Rule book: no GGTS.", true); return; }
      breach("social.ggts", "trained with GGTS", false);
    }
    return next(args);
  });
  // names and icons: the eye button's own levels, while the room's drawn
  const LEVEL: Record<string, number> = { icons: 1, arousal: 2, names: 3 };
  p("ChatRoomCharacterViewDraw", 1, (args, next) => {
    if (!holds("social.names")) return next(args);
    const ww = W as any, keep = ww.ChatRoomHideIconState;
    try { ww.ChatRoomHideIconState = Math.max(Number(keep) || 0, LEVEL[setting<string>("social.names", "level")] || 1); return next(args); } finally { ww.ChatRoomHideIconState = keep; }
  });
  p("CharacterLoadCanvas", 2, (args, next) => {
    if (!holds("social.names") || !setting("social.names", "emoticons") || typeof W.InventoryGet !== "function") return next(args);
    const e = W.InventoryGet(args[0], "Emoticon") as { Property?: { Expression?: unknown } } | null;
    if (!e || !e.Property || e.Property.Expression === undefined) return next(args);
    const keep = e.Property.Expression;
    try { e.Property.Expression = null; return next(args); } finally { e.Property.Expression = keep; }
  });
  setInterval(socialTick, 3000);
}
