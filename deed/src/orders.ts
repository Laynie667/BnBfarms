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
     deedOrder { o, text } → deedOrderSaid { o, ok, why }      deedOrdersAsk {} → deedOrders { list, may }
     deedOrderSet { o, min }                                     (whispers: "!kneel", "!say I'm a good cow")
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
import { register, holds, breach } from "./rules/engine";
import { poseBlocked, put } from "./rules/body";
import { sayAsDeed, addCheck, spoken } from "./rules/speech";
import { reachable } from "./rules/engine";
import type { RuleDef } from "./rules/types";

export type OrderId = "kneel" | "stand" | "spread" | "fours" | "back" | "up" | "come" | "say" | "beg" | "thank";
export interface OrderDef { id: OrderId; label: string; words: string[]; pose?: string; def: Rank; about: string; }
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
];
const byId = (id: string): OrderDef | undefined => ORDERS.find((o) => o.id === id);
export const WAIT_MS = 90000, SAY_MS = 300000, GAP_MS = 10000;
export const GIVE_FROM: (Rank | "off")[] = ["farm", "owner", "key", "staff", "lover", "mistress", "white", "friend", "public", "off"];
export const minOf = (id: OrderId): Rank | "off" => st().orders[id] || (byId(id) || { def: "owner" as Rank }).def;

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
// what's waitin' to be done: one at a time
export interface Pending { o: OrderId; by: number; text: string; until: number; deed: boolean; }
let pend: Pending | null = null;
const last: Record<number, number> = {};
export const pending = (): Pending | null => pend;

function answer(to: number, deed: boolean, o: OrderId, ok: boolean, why: string): void {
  if (deed) { sendTo(to, "deedOrderSaid", { o, ok, why }); return; }
  // somebody without the Deed: a whisper back, out of character, only when it isn't done
  if (ok || !here(to) || typeof W.ChatRoomSendWhisper !== "function") return;
  try { sayAsDeed(() => { W.ChatRoomSendWhisper!(to, "(" + why + ")"); }); } catch (e) { /* fine */ }
}
const label = (o: OrderId): string => (byId(o) || { label: o }).label.toLowerCase();

// an order comes in (deed: from their Deed, not a whisper)
export function give(from: number, o: string, text: string, deed: boolean): string {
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
  if (id === "come" && !onMap()) { answer(from, deed, id, false, myNick() + "'s Deed: \"come here\" is for map rooms."); return "nomap"; }
  if (pend && pend.until > t) { answer(from, deed, id, false, myNick() + " has an order waitin' already (" + label(pend.o) + ")."); return "busy"; }
  pend = { o: id, by: from, text: line, until: t + (id === "say" ? SAY_MS : WAIT_MS), deed };
  note("🐮 " + who(from) + " orders you: " + (id === "say" ? "say \u201c" + line + "\u201d. Type it out and send it: nothin' else you say goes till you have (OOC in brackets does). In 5 minutes your Deed says it for you."
    : (id === "come" ? "come here, to them" : id === "beg" ? "beg" : "thank them") + ". You've 90 seconds."));
  answer(from, deed, id, true, "");
  changed();
  return "";
}
function done(): void {
  if (!pend) return;
  const p = pend; pend = null;
  note("🐮 Order done: " + label(p.o) + ".");
  add(p.by, "order", nameOf(p.by) + " ordered: " + label(p.o) + (p.o === "say" ? " \u201c" + p.text + "\u201d" : "") + " (done)");
  bump("orders");
  if (p.deed) sendTo(p.by, "deedOrderDone", { o: p.o, ok: true });
  changed();
}
function missed(): void {
  if (!pend) return;
  const p = pend; pend = null;
  const forced = p.o === "say" && sayFor(p.text);
  note("🐮 " + (forced ? "Five minutes, and not said: your Deed said it for you, out loud. It counts as missed (" + nameOf(p.by) + ")." : "You missed your order from " + nameOf(p.by) + ": " + label(p.o) + "."));
  add(p.by, "order", nameOf(p.by) + " ordered: " + label(p.o) + (p.o === "say" ? " \u201c" + p.text + "\u201d" : "") + (forced ? " (missed: said for her)" : " (missed)"));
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
  if (!p || p.o !== "say" || p.until < now()) return null;
  if (type === "Whisper" && reachable(target)) return null;
  const said = spoken(msg);
  if (/^\s*\?/.test(said)) return null;
  if ((type !== "Whisper" || target === p.by) && squash(said).includes(squash(p.text))) return null;   // the line itself (heard, and the order's done)
  return "say your order first: \u201c" + p.text + "\u201d (OOC in brackets still goes)";
}
// what she said: does it do what's waitin'?
const squash = (s: string): string => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function heard(type: string, msg: string, target: number): void {
  if (!pend || pend.o === "come" || pend.until < now()) return;
  if (type === "Whisper" && target !== pend.by) return;
  const s = squash(msg);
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
export function orderList(mn: number): { id: OrderId; label: string; min: Rank | "off"; may: boolean }[] {
  return ORDERS.map((d) => ({ id: d.id, label: d.label, min: minOf(d.id), may: mayOrder(mn, d.id) }));
}

// somebody else's: what they've said you may order (their Deed decides)
const theirs: Record<number, { at: number; list: { id: string; label: string; may: boolean; min: string }[]; set: boolean }> = {};
const asked: Record<number, number> = {};
export const theirOrders = (mn: number) => theirs[mn] || null;
export function askOrders(mn: number): boolean { asked[mn] = Date.now(); return sendTo(mn, "deedOrdersAsk", {}); }
export function sendOrder(mn: number, o: string, text?: string): boolean { return sendTo(mn, "deedOrder", { o, text: oneLine(text || "", 150) }); }
export function sendOrderSet(mn: number, o: string, min: string): boolean { return sendTo(mn, "deedOrderSet", { o, min }); }
let heardBack: { from: number; o: string; ok: boolean; why: string; done?: boolean } | null = null;
export const lastAnswer = () => heardBack;

export function onOrderMsg(m: Msg): boolean {
  if (m.type === "deedOrder") { give(m.from, String(m.o || ""), String(m.text || ""), true); return true; }
  if (m.type === "deedOrdersAsk") {
    if (rankOf(m.from) === "blocked") return true;
    sendTo(m.from, "deedOrders", { list: orderList(m.from).filter((x) => x.may || may(m.from, "orders")), set: may(m.from, "orders") });
    return true;
  }
  if (m.type === "deedOrderSet") {
    const w = setOrder(m.from, String(m.o || ""), String(m.min || ""));
    sendTo(m.from, "deedOrderSaid", { o: String(m.o || ""), ok: !w, why: w });
    if (!w) sendTo(m.from, "deedOrders", { list: orderList(m.from).filter((x) => x.may || may(m.from, "orders")), set: may(m.from, "orders") });
    return true;
  }
  if (m.type === "deedOrders") {
    if (!asked[m.from] || Date.now() - asked[m.from] > 120000) return true;
    const list = (Array.isArray(m.list) ? m.list : []).slice(0, 20).map((x) => {
      const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
      return { id: oneLine(o.id, 10), label: oneLine(o.label, 40), may: o.may === true, min: oneLine(o.min, 10) };
    }).filter((x) => byId(x.id));
    theirs[m.from] = { at: Date.now(), list, set: m.set === true };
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

// whispers: "!kneel", "!say I'm a good cow"
export function readWhisper(text: string): { o: OrderId; text: string } | null {
  const t = String(text || "").trim();
  if (t[0] !== "!") return null;
  const body = t.slice(1).trim(), low = body.toLowerCase().replace(/\s+/g, " ");
  if (/^say\b/.test(low)) return { o: "say", text: body.slice(3).trim() };
  for (const d of ORDERS) if (d.id !== "say" && d.words.some((w) => low === w || low === w + "!" || low === w + ".")) return { o: d.id, text: "" };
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
          if (o) give(d.Sender, o.o, o.text, false);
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
