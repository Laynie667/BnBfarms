/* WHAT'S IN THIS FILE (orders.ts)
   ORDERS (Dec 25): orders somebody can whisper you, and who may give which.
   • Whisper "!kneel" (or press it on their Deed's page for you): kneel, stand, kneel spread, all fours, hands behind
     your back, hands up; come here (on a map); say a line, beg, thank them.
   • A pose order is done for you, if you could take that pose yourself and your Rule book allows it. Come here, beg and
     thank are yours to do, within 90 seconds: done in time, it's obeyed; not, it's missed.
   • SAY (Dec 25, Laynie: "forces them to type it out and send it in chat, or then auto say it after 5 minutes, before
     they can say anything else not including ooc"): nothin' else you say, whisper or emote goes till you've typed the
     line out and sent it. OOC in brackets still goes, and so do whispers to your owner, keyholders and the farm, and
     the farm's ?commands. Five minutes on, your Deed says it out loud for you, and the order counts as missed.
   • Each order has its lowest place that may give it (your Orders page, or anybody holdin' "Say who may give which
     order", up to their own place). "Off": nobody. Your blacklist and ghostlist never may.
   • A missed order counts in your Tally, and as breakin' "Obey orders" if that rule's on you (with its punishment).
   • One order at a time from each, ten seconds apart. Your safeword clears what's waitin'. Offline is never missed.
   • MORE ORDERS (Dec 25, Laynie's yes to BCX's and BC+'s commands: "we need to make it easy to use"; "making them go to
     other rooms could be good as well for non-livestock"): every pose the game lets you take yourself; eyes, mouth and
     your emoticon; say it now; write lines (a sentence, so many times: nothin' else you say goes till they're done);
     arousal (edge, come, ruin, calm, or set the meter); go to a room (made, private, if it isn't there); and the club's
     own time-outs: its isolation cell (up to an hour, and nothin' gets you out, not even your safeword), the asylum, your
     keys locked away; how long's left; and serving drinks for the maids. The cell, the asylum and the drinks are nobody's
     till you say (off to start with). Your Rule book still wins (a pose rule, your orgasm rule, "Only these rooms").
     Your safeword (outside hardcore) lets you out of the asylum and gives your keys back.
     deedOrder { o, text, n } → deedOrderSaid { o, ok, why }      deedOrdersAsk {} → deedOrders { list, may }
     deedOrderSet { o, min }       (whispers: "!kneel", "!say I'm a good cow", "!eyes close", "!lines 10 I obey", "!cell 15")
*/
import { W, me, isMember, here, nameOf, roomChar, who, type Mod } from "./game";
import { st, save, changed } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { rankOf, UP_FROM } from "./ladder";
import { ix, isRank, type Rank } from "./ranks";
import { may } from "./perms";
import { sendTo, type Msg } from "./wire";
import { bump } from "./tally";
import { register, holds, breach, setting } from "./rules/engine";
import { mayEnter } from "./rules/rooms";
import { readNoteWhisper } from "./notes";
import { readNameWhisper } from "./names";
import { poseBlocked, put } from "./rules/body";
import { sayAsDeed, addCheck, spoken } from "./rules/speech";
import { reachable } from "./rules/engine";
import type { RuleDef } from "./rules/types";
import { denyOn, denyOff, denied, denial, allowOne, MAX_MINS as DENY_MAX } from "./denial";

export type OrderId = "kneel" | "stand" | "spread" | "fours" | "back" | "up" | "come" | "say" | "beg" | "thank"
  | "armsdown" | "yoked" | "elbows" | "wrists" | "legsclosed" | "eyes" | "mouth" | "emoticon" | "saynow" | "lines"
  | "edge" | "climax" | "ruin" | "calm" | "arousal" | "deny" | "undeny" | "goto" | "cell" | "asylum" | "keys" | "timeleft" | "drinks";
export type OrderGroup = "body" | "face" | "speech" | "arousal" | "rooms" | "timeout";
export interface OrderDef { id: OrderId; label: string; words: string[]; pose?: string; def: Rank | "off"; about: string; group?: OrderGroup; }
// what eyes, mouth and emoticon may be set to (the game's own expressions; BCX's names for them)
export const EYES: [string, string, string | null][] = [["open", "Open", null], ["close", "Closed", "Closed"], ["up", "Look up", "Lewd"], ["down", "Look down", "Shy"]];
export const MOUTH: [string, string, string | null][] = [["close", "Closed", null], ["open", "Open", "HalfOpen"], ["wide", "Open wide", "Moan"], ["tongue", "Tongue out", "Ahegao"], ["smile", "Smile", "Smirk"]];
export const EMOTICONS: [string, string, string | null][] = [["none", "None", null], ["afk", "AFK", "Afk"], ["whisper", "Whisper", "Whisper"], ["sleep", "Asleep", "Sleep"], ["hearts", "Hearts", "Hearts"],
  ["sweat", "Sweat drop", "Tear"], ["ear", "Listening", "Hearing"], ["question", "Question", "Confusion"], ["exclamation", "Exclamation", "Exclamation"], ["angry", "Annoyed", "Annoyed"],
  ["book", "Reading", "Read"], ["hand", "Hand up", "RaisedHand"], ["eye", "Watching", "Spectator"], ["thumbsdown", "Thumbs down", "ThumbsDown"], ["thumbsup", "Thumbs up", "ThumbsUp"],
  ["rope", "Love rope", "LoveRope"], ["gag", "Love gag", "LoveGag"], ["lock", "Love lock", "LoveLock"], ["wardrobe", "Wardrobe", "Wardrobe"], ["game", "Gaming", "Gaming"]];
export const FARM_ROOM = "B&B Farm";
export const MAX_LINES = 30, CELL_MAX = 60, AWAY_MAX = 7 * 24 * 60;   // (minutes)
export const ORDERS: OrderDef[] = [
  { id: "kneel", label: "Kneel", words: ["kneel", "kneel down", "knees"], pose: "Kneel", def: "lover", about: "Down on your knees." },
  { id: "stand", label: "Stand", words: ["stand", "stand up", "up"], pose: "BaseLower", def: "lover", about: "On your feet." },
  { id: "spread", label: "Kneel spread", words: ["spread", "kneel spread", "spread knees"], pose: "KneelingSpread", def: "key", about: "Knees apart." },
  { id: "fours", label: "All fours", words: ["fours", "allfours", "all fours", "crawl"], pose: "AllFours", def: "key", about: "Hands and knees." },
  { id: "back", label: "Hands behind your back", words: ["back", "hands back", "hands behind", "hands behind back"], pose: "BackBoxTie", def: "key", about: "Wrists together behind you." },
  { id: "up", label: "Hands up", words: ["hands up", "handsup", "arms up"], pose: "OverTheHead", def: "key", about: "Hands over your head." },
  { id: "come", label: "Come here", words: ["come", "come here", "heel"], def: "key", about: "On a map: get next to them within 90 seconds." },
  { id: "say", label: "Say a line", words: ["say"], def: "key", about: "Type out the line they give you and send it: nothin' else you say goes till you have (OOC does), and after 5 minutes your Deed says it for you." },
  { id: "beg", label: "Beg", words: ["beg"], def: "key", about: "Beg them (say or do somethin' with \"please\" in it), within 90 seconds." },
  { id: "thank", label: "Thank them", words: ["thank", "thank me", "thanks"], def: "lover", about: "Say \"thank you\", within 90 seconds." },
  { id: "armsdown", label: "Arms down", words: ["arms down", "armsdown", "relax"], pose: "BaseUpper", def: "lover", about: "Arms relaxed at your sides." },
  { id: "yoked", label: "Arms spread", words: ["arms spread", "yoked", "spread arms"], pose: "Yoked", def: "key", about: "Hands out to the sides." },
  { id: "elbows", label: "Elbows behind", words: ["elbows", "arms elbows"], pose: "BackElbowTouch", def: "key", about: "Elbows together behind your back." },
  { id: "wrists", label: "Wrists behind", words: ["wrists", "arms wrists"], pose: "BackCuffs", def: "key", about: "Wrists together behind your back." },
  { id: "legsclosed", label: "Legs together", words: ["legs together", "legs close", "legsclosed", "legs closed"], pose: "LegsClosed", def: "key", about: "Standin' with your legs pressed together." },
  { id: "eyes", label: "Eyes", words: ["eyes"], def: "lover", group: "face", about: "Open, closed, lookin' up or down. You can move them again yourself." },
  { id: "mouth", label: "Mouth", words: ["mouth"], def: "lover", group: "face", about: "Closed, open, wide, tongue out, or a smile. You can change it again yourself." },
  { id: "emoticon", label: "Emoticon", words: ["emoticon"], def: "key", group: "face", about: "The little picture over your head." },
  { id: "saynow", label: "Say it now", words: ["saynow", "forcesay", "say now"], def: "key", group: "speech", about: "The line they give you is said out loud, right now, by your Deed." },
  { id: "lines", label: "Write lines", words: ["lines"], def: "key", group: "speech", about: "Type their sentence so many times (up to " + MAX_LINES + "): nothin' else you say goes till you're done (OOC does). A minute a line, then it's missed." },
  { id: "edge", label: "Edge", words: ["edge"], def: "key", group: "arousal", about: "Your arousal right up to the edge." },
  { id: "climax", label: "Make them come", words: ["climax", "cum", "orgasm forced", "orgasm"], def: "key", group: "arousal", about: "An orgasm you can't hold back." },
  { id: "ruin", label: "Ruin it", words: ["ruin", "orgasm ruined", "ruined"], def: "key", group: "arousal", about: "Right to the edge, and ruined." },
  { id: "calm", label: "Calm down", words: ["calm", "calm down", "orgasm stop"], def: "key", group: "arousal", about: "Your arousal back to nothin'." },
  { id: "arousal", label: "Set arousal", words: ["arousal"], def: "key", group: "arousal", about: "Your meter set where they say (100 is an orgasm)." },
  // (Jan 2, 2027) the denial switch (denial.ts): the farm's conditioning may switch it on too, if the farm may give it
  { id: "deny", label: "Denial on", words: ["deny", "denial on", "deny on"], def: "key", group: "arousal", about: "No comin': held on the edge (or ruined) till it's switched off, or for so long." },
  { id: "undeny", label: "Denial off", words: ["undeny", "denial off", "deny off"], def: "key", group: "arousal", about: "Your denial switched off: you may come again." },
  { id: "goto", label: "Go to a room", words: ["goto", "go to", "goandwait"], def: "owner", group: "rooms", about: "Off to the room they name, and wait there. If it isn't there, it's made: private, with you and them as its admins." },
  { id: "cell", label: "The cell", words: ["cell"], def: "off", group: "timeout", about: "The club's isolation cell, up to an hour. Nothin' gets you out before the time's up, not even your safeword: it's the game's own." },
  { id: "asylum", label: "The asylum", words: ["asylum"], def: "off", group: "timeout", about: "Locked in the asylum, up to a week (its chat rooms still work, and so does your safeword there)." },
  { id: "keys", label: "Keys away", words: ["keys", "keydeposit", "keys away"], def: "owner", group: "timeout", about: "Every key you have locked away, up to a week: you can't unlock a thing." },
  { id: "timeleft", label: "Time left", words: ["timeleft", "time left"], def: "key", group: "timeout", about: "How long's left in the asylum, on your keys, and of GGTS." },
  { id: "drinks", label: "Serve drinks", words: ["drinks", "servedrinks", "serve drinks"], def: "off", group: "timeout", about: "Off to the maids' quarters to serve drinks (you need to be a maid, and able to walk and talk)." },
];
const byId = (id: string): OrderDef | undefined => ORDERS.find((o) => o.id === id);
export const WAIT_MS = 90000, SAY_MS = 300000, GAP_MS = 10000;
export const GIVE_FROM: (Rank | "off")[] = ["farm", "owner", "key", "staff", "lover", "mistress", "white", "friend", "public", "off"];
export const minOf = (id: OrderId): Rank | "off" => st().orders[id] || (byId(id) || { def: "owner" as Rank }).def;
export const groupOf = (d: OrderDef): OrderGroup => d.group || (d.pose ? "body" : d.id === "say" || d.id === "beg" || d.id === "thank" ? "speech" : "body");

// the rule a missed order breaks (the Rule book's Social page)
export const ORDER_RULE: RuleDef = { id: "social.orders", group: "social", from: "BCX", name: "Obey orders", canEnforce: false, canLog: true, settings: [],
  about: "A whispered order you miss (somethin' you were to do within 90 seconds and didn't) counts as breakin' this. Who may give which is on your Orders page." };
register(ORDER_RULE);

// may this person give you this order?
export function mayOrder(mn: number, id: OrderId): boolean {
  const m = minOf(id), r = rankOf(mn);
  if (m === "off" || r === "blocked" || r === "self" || mn === me()) return false;
  return ix(r) <= ix(m);
}
// what's waitin' to be done: one at a time (lines: n still to write, of so many)
export interface Pending { o: OrderId; by: number; text: string; until: number; deed: boolean; n?: number; of?: number; }
let pend: Pending | null = null;
const last: Record<number, number> = {};
export const pending = (): Pending | null => pend;

function answer(to: number, deed: boolean, o: OrderId, ok: boolean, why: string, tell?: boolean): void {
  if (deed) { sendTo(to, "deedOrderSaid", { o, ok, why }); return; }
  // somebody without the Deed: a whisper back, out of character, only when it isn't done (or there's somethin' to tell)
  if ((ok && !tell) || !here(to) || typeof W.ChatRoomSendWhisper !== "function") return;
  try { sayAsDeed(() => { W.ChatRoomSendWhisper!(to, "(" + why + ")"); }); } catch (e) { /* fine */ }
}
const label = (o: OrderId): string => (byId(o) || { label: o }).label.toLowerCase();

// an order comes in (deed: from their Deed, not a whisper)
export function give(from: number, o: string, text: string, deed: boolean, n?: number): string {
  const d = byId(o);
  if (!d) return "nosuch";
  const id = d.id, t = now();
  if (!isMember(from) || !here(from)) return "away";
  if (!mayOrder(from, id)) { answer(from, deed, id, false, myNick() + "'s Deed: you may not give her that order."); return "may"; }
  if (Date.now() - (last[from] || 0) < GAP_MS) { answer(from, deed, id, false, myNick() + "'s Deed: one order at a time, a few seconds apart."); return "soon"; }
  last[from] = Date.now();
  const line = oneLine(text, 150);
  if (id === "say" && !line) { answer(from, deed, id, false, myNick() + "'s Deed: say what? \"!say\" and the line."); return "noline"; }
  if (d.pose) {
    const rule = poseBlocked(d.pose);
    if (rule) { answer(from, deed, id, false, myNick() + "'s Rule book won't let her: " + label(id) + "."); return "rule"; }
    if (!put(d.pose)) { answer(from, deed, id, false, myNick() + " can't, the way she's tied: " + label(id) + "."); return "cant"; }
    note("🐮 " + who(from) + " orders you: " + d.label.toLowerCase() + ". Done.");
    add(from, "order", nameOf(from) + " ordered: " + label(id) + " (done)");
    bump("orders");
    answer(from, deed, id, true, "");
    return "";
  }
  const q = doNow(d, from, text, n);
  if (q) {
    if (!q.ok) { answer(from, deed, id, false, myNick() + q.why); return q.key; }
    note("🐮 " + who(from) + " " + q.said);
    add(from, "order", nameOf(from) + " ordered: " + q.log + " (done)");
    bump("orders");
    answer(from, deed, id, true, q.reply || "", !!q.reply);
    if (q.then) setTimeout(q.then, 600);   // (leavin' the room: after the answer's gone)
    changed();
    return "";
  }
  if (id === "come" && !onMap()) { answer(from, deed, id, false, myNick() + "'s Deed: \"come here\" is for map rooms."); return "nomap"; }
  if (pend && pend.until > t) { answer(from, deed, id, false, myNick() + " has an order waitin' already (" + label(pend.o) + ")."); return "busy"; }
  if (id === "lines") {
    const k = Math.round(Number(n) || 0), s = oneLine(text, 120);
    if (!s || k < 1 || k > MAX_LINES) { answer(from, deed, id, false, myNick() + "'s Deed: lines take a sentence and how many times (1 to " + MAX_LINES + "): \"!lines 10 I obey\"."); return "noline"; }
    pend = { o: id, by: from, text: s, until: t + k * 60000, deed, n: k, of: k };
    note("🐮 " + who(from) + " sets you lines: \u201c" + s + "\u201d, " + k + " time" + (k === 1 ? "" : "s") + ". Type it out and send it, once a line: nothin' else you say goes till you're done (OOC in brackets does). You've " + k + " minute" + (k === 1 ? "" : "s") + ".");
    answer(from, deed, id, true, "");
    changed();
    return "";
  }
  pend = { o: id, by: from, text: line, until: t + (id === "say" ? SAY_MS : WAIT_MS), deed };
  note("🐮 " + who(from) + " orders you: " + (id === "say" ? "say \u201c" + line + "\u201d. Type it out and send it: nothin' else you say goes till you have (OOC in brackets does). In 5 minutes your Deed says it for you."
    : (id === "come" ? "come here, to them" : id === "beg" ? "beg" : "thank them") + ". You've 90 seconds."));
  answer(from, deed, id, true, "");
  changed();
  return "";
}
// ---- the orders done there and then (Dec 25)
type Now = { ok: true; said: string; log: string; reply?: string; then?: () => void } | { ok: false; key: string; why: string };
const G = (): any => W as any;
const pick = (list: [string, string, string | null][], word: string): [string, string, string | null] | undefined => {
  const w = String(word || "").toLowerCase().trim();
  return list.find((x) => x[0] === w || x[1].toLowerCase() === w || (x[2] || "").toLowerCase() === w);
};
function face(group: string, expr: string | null): boolean {
  if (!W.Player || typeof W.CharacterSetFacialExpression !== "function") return false;
  try { W.CharacterSetFacialExpression(W.Player, group, expr); return true; } catch (e) { return false; }
}
const ar = (): any => (W.Player && (W.Player as any).ArousalSettings) || null;
const meterOn = (): boolean => { const a = ar(); return !!a && ["Manual", "Hybrid", "Automatic"].includes(String(a.Active)); };
function setMeter(v: number): void { if (typeof G().ActivitySetArousal === "function") G().ActivitySetArousal(W.Player, v); else ar().Progress = v; }
function comeNow(ruined: boolean): void {
  setMeter(99);
  if (typeof G().ActivityOrgasmPrepare !== "function") return;
  if (!ruined) { W.ActivityOrgasmGameResistCount = 496.5; G().ActivityOrgasmPrepare(W.Player); return; }
  const P = W.Player as any, keep = P.Effect;
  P.Effect = (keep || []).concat("DenialMode", "RuinOrgasms");
  try { G().ActivityOrgasmPrepare(W.Player, true); } finally { P.Effect = keep; }
}
// how long: "15", "15m", "2h", "1d", "1h30m" (minutes)
export function minutesIn(text: string, n?: number): number {
  if (Number(n) > 0) return Math.round(Number(n));
  const s = String(text || "").toLowerCase().replace(/\s+/g, "");
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  let m = 0, any = false;
  for (const [, v, u] of s.matchAll(/(\d+)(d|h|m)/g)) { any = true; m += parseInt(v, 10) * (u === "d" ? 1440 : u === "h" ? 60 : 1); }
  return any ? m : 0;
}
const span = (mins: number): string => (mins === 60 ? "an hour" : mins === 1440 ? "a day" : mins === 10080 ? "a week" : mins >= 1440 && mins % 1440 === 0 ? mins / 1440 + " day" + (mins === 1440 ? "" : "s") : mins >= 60 && mins % 60 === 0 ? mins / 60 + " hour" + (mins === 60 ? "" : "s") : mins + " minute" + (mins === 1 ? "" : "s"));
const clockNow = (): number => Number(W.CurrentTime) || Date.now();
const logV = (name: string, group: string): number => { try { return Number(G().LogValue(name, group)) || 0; } catch (e) { return 0; } };
function tellRoom(text: string): void {
  if (!W.ChatRoomData || typeof W.ServerSend !== "function") return;
  sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
}
function outOfRoom(): void {
  try { if (typeof W.ChatRoomLeave === "function") W.ChatRoomLeave(true); } catch (e) { /* on anyway */ }
  try { if (typeof G().CharacterDeleteAllOnline === "function") G().CharacterDeleteAllOnline(); } catch (e) { /* fine */ }
}
// the game's own locks this Deed put on you (so your safeword can take them off again)
function keepLock(k: "asylum" | "keys" | "cell", until: number): void {
  let o: Record<string, number> = {}; try { o = JSON.parse(String(st().memo.olocks || "{}")) || {}; } catch (e) { o = {}; }
  o[k] = until; st().memo.olocks = JSON.stringify(o); save();
}
// a room, by name: in it, and waitin' (made, private, if it isn't there and they said so)
const MAKE_OK = /^[A-Za-z0-9 '&.-]{1,20}$/;
async function goRoom(room: string, space: string, make: boolean, admin: number): Promise<void> {
  const bg = String((W.ChatRoomData && W.ChatRoomData.Background) || "MainHall"), lang = String((W.ChatRoomData && W.ChatRoomData.Language) || "EN");
  outOfRoom();
  try { if (typeof W.ChatSearchStart === "function") await W.ChatSearchStart(space, ["Room", "MainHall"], { Background: "Introduction" }); } catch (e) { /* on anyway */ }
  let res: any = null;
  try { if (typeof W.ServerRoomJoin === "function") res = await W.ServerRoomJoin(room); else W.ServerSend!("ChatRoomJoin", { Name: room }); } catch (e) { res = null; }
  const err = res && res.error ? String(res.error.message || res.error) : "";
  if (err && make && /cannotfind|notfound|not found|exist/i.test(err) && MAKE_OK.test(room) && typeof W.ServerSend === "function") {
    W.ServerSend("ChatRoomCreate", { Name: room, Description: "", Background: bg, Visibility: ["Admin"], Access: ["All"], Space: space, Game: "", Admin: [me(), admin], Ban: [], Limit: 10, BlockCategory: [], Language: lang });
    W.ServerSend("ChatRoomJoin", { Name: room });
  }
}
function doNow(d: OrderDef, from: number, text: string, n?: number): Now | null {
  const id = d.id, arg = oneLine(text, 150), no = (key: string, why: string): Now => ({ ok: false, key, why });
  const P = W.Player as any;
  if (id === "eyes" || id === "mouth" || id === "emoticon") {
    const list = id === "eyes" ? EYES : id === "mouth" ? MOUTH : EMOTICONS, x = pick(list, arg);
    if (!x) return no("noarg", "'s Deed: " + id + " takes one of " + list.map((y) => y[0]).join(", ") + ".");
    if (!face(id === "eyes" ? "Eyes" : id === "mouth" ? "Mouth" : "Emoticon", x[2])) return no("cant", " can't, just now: " + id + ".");
    const words = id === "eyes" ? (x[0] === "open" ? "opens your eyes" : x[0] === "close" ? "closes your eyes" : "has you " + x[1].toLowerCase())
      : id === "mouth" ? (x[0] === "close" ? "closes your mouth" : x[0] === "smile" ? "makes you smile" : "has your mouth " + x[1].toLowerCase()) : "sets your emoticon: " + x[1].toLowerCase();
    return { ok: true, said: words + ".", log: id + " " + x[1].toLowerCase() };
  }
  if (id === "saynow") {
    if (!arg) return no("noline", "'s Deed: say what? \"!saynow\" and the line.");
    if (!W.ChatRoomData || typeof W.ServerSend !== "function") return no("cant", " isn't in a room to say it.");
    return { ok: true, said: "has you say \u201c" + arg + "\u201d, out loud.", log: "say it now \u201c" + arg + "\u201d", then: () => { sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: arg, Type: "Chat" })); } };
  }
  // the denial switch: on or off, whether the meter's on or not (denial.ts)
  if (id === "undeny") return denyOff(from, "", true) ? { ok: true, said: "switches your denial off. You may come again.", log: "denial off" } : no("none", "'s denial isn't on.");
  if (id === "deny") {
    const ruin = /\bruin(ed|s)?\b/i.test(arg), mins = minutesIn(arg.replace(/\b(ruin(ed|s)?|edge|on)\b/gi, "").trim(), n);
    if (mins > DENY_MAX) return no("noarg", "'s Deed: denial's a week at most with a time on it (no time: till it's switched off).");
    return { ok: true, said: denyOn(from, mins, ruin ? "ruin" : "edge", "", true), log: "denial on" + (ruin ? ", ruined" : "") + (mins ? " for " + span(mins) : " till switched off") };
  }
  if (d.group === "arousal") {
    if (!meterOn()) return no("nometer", "'s arousal meter isn't on.");
    // denied: only somebody who may switch it off may make them come (one at a time)
    if ((id === "climax" || id === "ruin" || (id === "arousal" && Number(n) >= 100)) && denied()) {
      if (!mayOrder(from, "undeny")) return no("denied", "'s denial is on, and liftin' it isn't yours.");
      allowOne();
    }
    if ((id === "climax" || id === "ruin" || (id === "arousal" && Number(n) >= 100)) && holds("body.orgasm") && setting<string>("body.orgasm", "mode") === "edge") return no("rule", "'s Rule book keeps her on the edge.");
    if (id !== "calm" && ar().OrgasmTimer) return no("busy", " is already comin'.");
    if (id === "edge") { setMeter(95); return { ok: true, said: "takes you right to the edge.", log: "edge" }; }
    if (id === "climax") { comeNow(false); return { ok: true, said: "makes you come.", log: "make them come" }; }
    if (id === "ruin") { comeNow(true); return { ok: true, said: "ruins your orgasm.", log: "ruin it" }; }
    if (id === "calm") { if (ar().OrgasmTimer) G().ActivityOrgasmRuined = true; else setMeter(0); return { ok: true, said: "calms you right down.", log: "calm down" }; }
    const v = Math.round(Number(n) >= 0 && String(n) !== "" && n != null ? Number(n) : parseFloat(arg));
    if (!(v >= 0 && v <= 100)) return no("noarg", "'s Deed: arousal takes a number, 0 to 100.");
    if (v >= 100) { comeNow(false); return { ok: true, said: "makes you come.", log: "arousal 100" }; }
    setMeter(v);
    return { ok: true, said: "sets your arousal at " + v + ".", log: "arousal " + v };
  }
  if (id === "goto") {
    const room = oneLine(arg.replace(/^\+\s*/, ""), 30), make = Number(n) === 1 || /^\+/.test(arg);
    if (!room) return no("noroom", "'s Deed: which room? \"!goto\" and its name.");
    if (W.ChatRoomData && String(W.ChatRoomData.Name || "").toLowerCase() === room.toLowerCase()) return no("there", " is in that room already.");
    if (!mayEnter(room)) return no("rule", "'s Rule book won't let her into that room.");
    const space = room.toLowerCase() === FARM_ROOM.toLowerCase() ? "X" : String((W.ChatRoomData && W.ChatRoomData.Space) ?? "X");
    tellRoom(myNick() + " is sent off to \u201c" + room + "\u201d by " + nameOf(from) + ".");
    return { ok: true, said: "sends you to \u201c" + room + "\u201d" + (make ? " (made, private, if it isn't there)" : "") + ". Off you go.", log: "go to \u201c" + room + "\u201d", then: () => { void goRoom(room, space, make, from); } };
  }
  if (id === "cell" || id === "asylum" || id === "keys") {
    const game = id === "cell" ? "CellLock" : "LogAdd";
    if (typeof G()[game] !== "function" || typeof G().LogAdd !== "function") return no("cant", "'s game can't do that.");
    if (/^(cancel|out|back|free|stop)$/i.test(arg) && id !== "cell") {
      try { G().LogDelete(id === "asylum" ? "Committed" : "KeyDeposit", id === "asylum" ? "Asylum" : "Cell", true); } catch (e) { /* fine */ }
      return { ok: true, said: id === "asylum" ? "lets you out of the asylum." : "gives your keys back.", log: id === "asylum" ? "out of the asylum" : "keys back" };
    }
    const max = id === "cell" ? CELL_MAX : AWAY_MAX, mins = minutesIn(arg, n);
    if (!(mins >= 1 && mins <= max)) return no("noarg", "'s Deed: how long? 1 minute to " + span(max) + ".");
    const until = clockNow() + mins * 60000;
    if (id === "keys") {
      G().LogAdd("KeyDeposit", "Cell", until, true); keepLock("keys", until);
      tellRoom("A nurse takes every key " + myNick() + " has, for " + span(mins) + ", on " + nameOf(from) + "'s word.");
      return { ok: true, said: "has every key you hold locked away, for " + span(mins) + ".", log: "keys away for " + span(mins) };
    }
    if (!W.ChatRoomData) return no("cant", " isn't in a room just now.");
    if (id === "cell") {
      keepLock("cell", until);
      tellRoom("Two maids grab " + myNick() + " and lock her in a timer cell for " + span(mins) + ", on " + nameOf(from) + "'s word.");
      return { ok: true, said: "has the maids lock you in the cell, for " + span(mins) + ".", log: "the cell for " + span(mins), then: () => { outOfRoom(); try { G().CellLock(mins); } catch (e) { /* fine */ } } };
    }
    keepLock("asylum", until);
    tellRoom("Two nurses take " + myNick() + " away to the asylum for " + span(mins) + ", on " + nameOf(from) + "'s word.");
    return { ok: true, said: "has the nurses lock you in the asylum, for " + span(mins) + ".", log: "the asylum for " + span(mins),
      then: () => { G().LogAdd("Committed", "Asylum", until, true); outOfRoom(); try { G().CommonSetScreen("Room", "AsylumEntrance"); } catch (e) { /* fine */ } } };
  }
  if (id === "timeleft") {
    const t0 = clockNow(), bits: string[] = [];
    const a = logV("Committed", "Asylum"), k = logV("KeyDeposit", "Cell"), g = logV("ForceGGTS", "Asylum");
    if (a > t0) bits.push("the asylum: " + span(Math.ceil((a - t0) / 60000)));
    if (k > t0) bits.push("keys back in " + span(Math.ceil((k - t0) / 60000)));
    if (g > 0) bits.push("GGTS still to do: " + span(Math.ceil(g / 60000)));
    const say = myNick() + ": " + (bits.length ? bits.join("; ") : "nothin' left on any of it") + ".";
    return { ok: true, said: "asks how long's left. They're told.", log: "time left", reply: say };
  }
  if (id === "drinks") {
    if (typeof G().ReputationGet !== "function" || G().ReputationGet("Maid") < 1) return no("cant", " isn't one of the maids.");
    if (!P || (typeof P.CanWalk === "function" && !P.CanWalk()) || (typeof P.CanTalk === "function" && !P.CanTalk())) return no("cant", " can't walk and talk just now.");
    if (!W.ChatRoomData) return no("cant", " isn't in a room just now.");
    tellRoom("Two maids take " + myNick() + " off to their quarters to serve drinks, on " + nameOf(from) + "'s word.");
    return { ok: true, said: "sends you to serve drinks for the maids.", log: "serve drinks", then: () => {
      try {
        if (typeof W.PoseSetActive === "function") W.PoseSetActive(W.Player, null as unknown as string);
        outOfRoom(); G().CommonSetScreen("Room", "MaidQuarters");
        const M = G().MaidQuartersMaid;
        if (M) { G().CharacterSetCurrent(M); M.CurrentDialog = "(Two maids grab you and escort you to their quarters. Another maid addresses you.) " + nameOf(from) + " sent you here to work."; M.Stage = "205"; G().MaidQuartersOnlineDrinkFromOwner = true; }
      } catch (e) { /* the maids weren't in */ }
    } };
  }
  return null;
}
// your safeword (outside hardcore): out of the asylum, your keys back, and out of the cell, if it was the Deed that put you there
export function locksSafeword(): number {
  let o: Record<string, number> = {}; try { o = JSON.parse(String(st().memo.olocks || "{}")) || {}; } catch (e) { o = {}; }
  let n = 0;
  const off = (k: string, name: string, group: string): void => {
    if (!o[k]) return;
    if (logV(name, group) === o[k]) { try { G().LogDelete(name, group, true); n++; } catch (e) { /* fine */ } }
  };
  off("asylum", "Committed", "Asylum"); off("keys", "KeyDeposit", "Cell"); off("cell", "Locked", "Cell");
  if (st().memo.olocks) { delete st().memo.olocks; save(); }
  return n;
}
function done(): void {
  if (!pend) return;
  const p = pend; pend = null;
  note("🐮 Order done: " + label(p.o) + ".");
  add(p.by, "order", nameOf(p.by) + " ordered: " + label(p.o) + (p.o === "say" || p.o === "lines" ? " \u201c" + p.text + "\u201d" + (p.o === "lines" ? " \u00d7" + p.of : "") : "") + " (done)");
  bump("orders");
  if (p.deed) sendTo(p.by, "deedOrderDone", { o: p.o, ok: true });
  changed();
}
function missed(): void {
  if (!pend) return;
  const p = pend; pend = null;
  const forced = p.o === "say" && sayFor(p.text);
  note("🐮 " + (forced ? "Five minutes, and not said: your Deed said it for you, out loud. It counts as missed (" + nameOf(p.by) + ")."
    : p.o === "lines" ? "Time's up on your lines from " + nameOf(p.by) + ": " + p.n + " of " + p.of + " still to write. It counts as missed." : "You missed your order from " + nameOf(p.by) + ": " + label(p.o) + "."));
  add(p.by, "order", nameOf(p.by) + " ordered: " + label(p.o) + (p.o === "say" || p.o === "lines" ? " \u201c" + p.text + "\u201d" + (p.o === "lines" ? " \u00d7" + p.of : "") : "") + (forced ? " (missed: said for her)" : p.o === "lines" ? " (missed: " + p.n + " left)" : " (missed)"));
  bump("ordersMissed");
  if (holds(ORDER_RULE.id)) breach(ORDER_RULE.id, "missed an order from " + nameOf(p.by) + ": " + label(p.o), false);
  if (p.deed) sendTo(p.by, "deedOrderDone", { o: p.o, ok: false });
  else answer(p.by, false, p.o, false, myNick() + " missed your order: " + label(p.o) + ".");
  changed();
}
// out loud, for her, when the five minutes are up (in the room it was given in: a gone giver drops it first)
function sayFor(line: string): boolean {
  if (!line || typeof W.ServerSend !== "function" || !W.ChatRoomData) return false;
  try { sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: line, Type: "Chat" })); return true; } catch (e) { return false; }
}
// a say order waitin': nothin' else goes. OOC alone always goes (the speech check lets it by before this), and whispers
// to her owner, keyholders and the farm, and the farm's ?commands
export function sayHold(type: string, msg: string, target: number): string | null {
  const p = pend;
  if (!p || (p.o !== "say" && p.o !== "lines") || p.until < now()) return null;
  if (type === "Whisper" && reachable(target)) return null;
  const said = spoken(msg);
  if (/^\s*\?/.test(said)) return null;
  if ((type !== "Whisper" || target === p.by) && squash(said).includes(squash(p.text))) return null;   // the line itself (heard, and the order's done)
  return p.o === "lines" ? "your lines first: \u201c" + p.text + "\u201d, " + p.n + " more (OOC in brackets still goes)" : "say your order first: \u201c" + p.text + "\u201d (OOC in brackets still goes)";
}
// what she said: does it do what's waitin'?
const squash = (s: string): string => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function heard(type: string, msg: string, target: number): void {
  if (!pend || pend.o === "come" || pend.until < now()) return;
  if (type === "Whisper" && target !== pend.by) return;
  const s = squash(msg);
  if (pend.o === "lines") {
    if (s !== squash(pend.text)) return;   // (a line's the sentence, as it is: nothin' more, nothin' less)
    pend.n = (pend.n || 1) - 1;
    if (pend.n <= 0) { done(); return; }
    note("✍️ " + (pend.of! - pend.n) + " of " + pend.of + ".");
    changed();
    return;
  }
  if (pend.o === "say" ? s.includes(squash(pend.text)) : pend.o === "beg" ? /\bplease\b/.test(s) : /\bthank(s| you|ing)?\b/.test(s)) done();
}
// on a map: within one tile of them
const posOf = (c: unknown): { X: number; Y: number } | null => {
  const m = c ? (c as { MapData?: { Pos?: { X?: unknown; Y?: unknown } } }).MapData : undefined, p = m && m.Pos;
  return p && typeof p.X === "number" && typeof p.Y === "number" ? { X: p.X, Y: p.Y } : null;
};
export function onMap(): boolean { const m = W.ChatRoomData && W.ChatRoomData.MapData; return !!m && typeof m.Type === "string" && m.Type !== "Never"; }
export function orderTick(): void {
  if (!pend) return;
  if (!here(pend.by)) { note("🐮 " + nameOf(pend.by) + " left: your order's dropped."); pend = null; changed(); return; }   // (gone, or you went: never missed)
  if (pend.o === "come") {
    const a = posOf(W.Player), b = posOf(roomChar(pend.by));
    if (a && b && Math.max(Math.abs(a.X - b.X), Math.abs(a.Y - b.Y)) <= 1) { done(); return; }
  }
  if (now() > pend.until) missed();
}
export function resetGaps(): void { for (const k of Object.keys(last)) delete last[Number(k)]; }   // (tests)
export function ordersSafeword(): boolean { if (!pend) return false; pend = null; changed(); return true; }
const myNick = (): string => { const P = W.Player || {}; return String(P.Nickname || P.Name || "She").slice(0, 30); };

// who may give which: your own page, or somebody with the say (up to their own place)
export function setOrder(by: number, o: string, min: string): string {
  const d = byId(o);
  if (!d) return "There's no such order.";
  if (min !== "off" && (!isRank(min) || min === "self" || min === "blocked")) return "That isn't a place.";
  if (!may(by, "orders")) return "That isn't yours to change.";
  if (by !== me() && min !== "off" && ix(min as Rank) < ix(rankOf(by))) return "Nobody sets an order higher than their own place.";
  st().orders[d.id] = min as Rank | "off";
  add(by, "order", (by === me() ? "" : nameOf(by) + " says ") + label(d.id) + (min === "off" ? ": nobody may give it" : ": " + UP_FROM[min as Rank].toLowerCase()));
  if (by !== me()) note("🐮 " + who(by) + " changed who may order you to " + label(d.id) + (min === "off" ? ": nobody now." : ": " + UP_FROM[min as Rank].toLowerCase() + "."));
  save(); changed();
  return "";
}
// what somebody sees of your orders (and of the denial switch, if they may flip it)
function ordersFor(mn: number): Record<string, unknown> {
  const out: Record<string, unknown> = { list: orderList(mn).filter((x) => x.may || may(mn, "orders")), set: may(mn, "orders") };
  if (mayOrder(mn, "deny") || mayOrder(mn, "undeny")) { const d = denial(); out.deny = { on: denied(), until: d.on ? d.until : 0, how: d.how, by: d.on ? d.by : 0 }; }
  return out;
}
export function orderList(mn: number): { id: OrderId; label: string; min: Rank | "off"; may: boolean }[] {
  return ORDERS.map((d) => ({ id: d.id, label: d.label, min: minOf(d.id), may: mayOrder(mn, d.id) }));
}

// somebody else's: what they've said you may order (their Deed decides)
export interface TheirDeny { on: boolean; until: number; how: string; by: number; }
const theirs: Record<number, { at: number; list: { id: string; label: string; may: boolean; min: string }[]; set: boolean; deny?: TheirDeny }> = {};
const asked: Record<number, number> = {};
export const theirOrders = (mn: number) => theirs[mn] || null;
export function askOrders(mn: number): boolean { asked[mn] = Date.now(); return sendTo(mn, "deedOrdersAsk", {}); }
export function sendOrder(mn: number, o: string, text?: string, n?: number): boolean { return sendTo(mn, "deedOrder", { o, text: oneLine(text || "", 150), ...(typeof n === "number" ? { n } : {}) }); }
export function sendOrderSet(mn: number, o: string, min: string): boolean { return sendTo(mn, "deedOrderSet", { o, min }); }
let heardBack: { from: number; o: string; ok: boolean; why: string; done?: boolean } | null = null;
export const lastAnswer = () => heardBack;

export function onOrderMsg(m: Msg): boolean {
  if (m.type === "deedOrder") { give(m.from, String(m.o || ""), String(m.text || ""), true, typeof m.n === "number" && isFinite(m.n) ? m.n : undefined); return true; }
  if (m.type === "deedOrdersAsk") {
    if (rankOf(m.from) === "blocked") return true;
    sendTo(m.from, "deedOrders", ordersFor(m.from));
    return true;
  }
  if (m.type === "deedOrderSet") {
    const w = setOrder(m.from, String(m.o || ""), String(m.min || ""));
    sendTo(m.from, "deedOrderSaid", { o: String(m.o || ""), ok: !w, why: w });
    if (!w) sendTo(m.from, "deedOrders", ordersFor(m.from));
    return true;
  }
  if (m.type === "deedOrders") {
    if (!asked[m.from] || Date.now() - asked[m.from] > 120000) return true;
    const list = (Array.isArray(m.list) ? m.list : []).slice(0, 60).map((x) => {
      const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
      return { id: oneLine(o.id, 10), label: oneLine(o.label, 40), may: o.may === true, min: oneLine(o.min, 10) };
    }).filter((x) => byId(x.id));
    const dn = m.deny && typeof m.deny === "object" ? (m.deny as Record<string, unknown>) : null;
    theirs[m.from] = { at: Date.now(), list, set: m.set === true, ...(dn ? { deny: { on: dn.on === true, until: Number(dn.until) || 0, how: dn.how === "ruin" ? "ruin" : "edge", by: Number(dn.by) || 0 } } : {}) };
    changed();
    return true;
  }
  if (m.type === "deedOrderSaid" || m.type === "deedOrderDone") {
    heardBack = { from: m.from, o: oneLine(m.o, 10), ok: m.ok === true, why: oneLine(m.why, 200), done: m.type === "deedOrderDone" };
    changed();
    return true;
  }
  return false;
}

// whispers: "!kneel", "!say I'm a good cow", and (Dec 25) BCX's and BC+'s ways of sayin' the rest: "!eyes close",
// "!arms elbows", "!legs kneel", "!saynow …", "!lines 10 …", "!orgasm forced", "!arousal 50", "!goto Room", "!cell 15m"
const ARMS: Record<string, OrderId> = { down: "armsdown", relax: "armsdown", spread: "yoked", up: "up", back: "back", elbows: "elbows", wrists: "wrists" };
const LEGS: Record<string, OrderId> = { normal: "stand", stand: "stand", up: "stand", kneel: "kneel", kneelspread: "spread", spread: "spread", close: "legsclosed", closed: "legsclosed", together: "legsclosed", fours: "fours", allfours: "fours" };
export function readWhisper(text: string): { o: OrderId; text: string; n?: number } | null {
  const t = String(text || "").trim();
  if (t[0] !== "!") return null;
  const body = t.slice(1).trim(), low = body.toLowerCase().replace(/\s+/g, " ").replace(/[!.]+$/, "");
  const head = low.split(" ")[0], rest = body.slice(body.toLowerCase().indexOf(head) + head.length).trim(), restLow = rest.toLowerCase();
  if (head === "say") return { o: "say", text: rest };
  if (head === "saynow" || head === "forcesay") return { o: "saynow", text: rest };
  if (head === "lines") { const m = /^(\d+)\s+([\s\S]+)$/.exec(rest); return { o: "lines", text: m ? m[2] : rest, n: m ? parseInt(m[1], 10) : 0 }; }
  if (head === "eyes" || head === "mouth" || head === "emoticon") return { o: head, text: rest };
  if (head === "arms" && ARMS[restLow]) return { o: ARMS[restLow], text: "" };
  if (head === "legs" && LEGS[restLow]) return { o: LEGS[restLow], text: "" };
  if (head === "orgasm" && rest) {
    if (/^(forced?|now|come)$/.test(restLow)) return { o: "climax", text: "" };
    if (/^ruin(ed)?$/.test(restLow)) return { o: "ruin", text: "" };
    if (restLow === "stop") return { o: "calm", text: "" };
    if (/^\d+$/.test(restLow)) return { o: "arousal", text: "", n: parseInt(restLow, 10) };
  }
  if (head === "deny" || head === "denial") return /^(off|stop|over|lift(ed)?)$/.test(restLow) ? { o: "undeny", text: "" } : { o: "deny", text: rest };
  if (head === "arousal") return { o: "arousal", text: "", n: /^\d+$/.test(restLow) ? parseInt(restLow, 10) : -1 };
  if (head === "goto" || head === "goandwait") return { o: "goto", text: rest, n: head === "goandwait" ? 1 : 0 };
  if (head === "cell" || head === "asylum" || head === "keys" || head === "keydeposit") return { o: head === "keydeposit" ? "keys" : head, text: rest };
  for (const d of ORDERS) if (d.id !== "say" && d.words.some((w) => low === w)) return { o: d.id, text: "" };
  return null;
}
export function initOrders(mod: Mod): void {
  addCheck((type, msg, target) => { const why = sayHold(type, msg, target); return why ? { id: ORDER_RULE.id, why, force: true } : null; });
  // a whisper to you that's an order
  try {
    mod.hookFunction("ChatRoomMessage", 11, (args, next) => {
      const d = args[0];
      try {
        if (d && d.Type === "Whisper" && isMember(d.Sender) && d.Sender !== me() && typeof d.Content === "string") {
          const o = readWhisper(d.Content);
          if (o) give(d.Sender, o.o, o.text, false, o.n);
          else { const r = readNoteWhisper(d.Sender, d.Content) || readNameWhisper(d.Sender, d.Content); if (r && typeof W.ChatRoomSendWhisper === "function") { const s = d.Sender as number; sayAsDeed(() => { W.ChatRoomSendWhisper!(s, "(" + r + ")"); }); } }   // (the notebook: notes.ts)
        }
      } catch (e) { /* fine */ }
      return next(args);
    });
  } catch (e) { /* an older game */ }
  // what you say, for an order that's waitin'
  try {
    mod.hookFunction("ServerSend", 9, (args, next) => {
      try {
        if (pend && args[0] === "ChatRoomChat" && args[1] && (args[1].Type === "Chat" || args[1].Type === "Emote" || args[1].Type === "Whisper")) {
          const dd = args[1], raw = (Array.isArray(dd.Dictionary) ? dd.Dictionary : []).find((x: Record<string, unknown>) => x && typeof x.Original === "string");
          heard(dd.Type, raw ? String(raw.Original) : String(dd.Content || ""), Number(dd.Target) || 0);
        }
      } catch (e) { /* fine */ }
      return next(args);
    });
  } catch (e) { /* an older game */ }
  setInterval(orderTick, 2000);
}
