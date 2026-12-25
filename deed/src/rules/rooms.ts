/* WHAT'S IN THIS FILE (rules/rooms.ts)
   THE ROOM RULES (Rule book, batch 3): BCX's and BC+'s, merged.
   • No makin' rooms. Only these rooms (an empty list means it isn't in force: BCX's safety).
   • No leavin': at all, or while somebody of a place on your ladder (or higher) is in the room. Bein' moved (a leash,
     a kick, the game's safeword) still works, and closin' the tab always does: offline is never a break.
   • Come when called: a beep from those allowed, with the words (or just "summon") and their room attached, and after
     a little while you're taken there.
   • The room admin screen: not at all, or not while you're blind. Admin while bound: no admin doin's but kick and ban
     while you're restrained. Hand over admin: give it to those of a place and up, and (if it says) give yours up.
   • Always carry a suitcase: the kidnappers' league's delivery job, never done.
*/
import { W, me, isMember, nameOf, inRoom, type Mod } from "../game";
import { register, holds, enforced, logged, setting, breach } from "./engine";
import { rankOf } from "../ladder";
import { ix, type Rank } from "../ranks";
import { note } from "../text";
import type { RuleDef } from "./types";

export const RANKS = [{ id: "owner", label: "your owner" }, { id: "key", label: "keyholders and up" }, { id: "lover", label: "lovers and up" }, { id: "mistress", label: "mistresses and up" },
  { id: "white", label: "your whitelist and up" }, { id: "friend", label: "friends and up" }];
const R = (d: Omit<RuleDef, "group" | "from"> & { from?: string }): RuleDef => ({ group: "rooms", from: "both", ...d });
export const ROOMS: RuleDef[] = [
  R({ id: "rooms.make", name: "No makin' rooms", about: "You can't make a room of your own.", canEnforce: true, canLog: true, settings: [] }),
  R({ id: "rooms.only", name: "Only these rooms", about: "You may go into these rooms and no others. With nothin' on the list, it isn't in force.", canEnforce: true, canLog: true,
    settings: [{ id: "names", kind: "words", label: "Room names (whole names)", def: [], maxLen: 60, maxItems: 30 }] }),
  R({ id: "rooms.stay", name: "No leavin'", about: "You can't leave the room. Bein' moved still works, and closin' the tab always does.", canEnforce: true, canLog: true,
    settings: [{ id: "while", kind: "choice", label: "When", def: "always", options: [{ id: "always", label: "at all" }, ...RANKS.map((r) => ({ id: r.id, label: "while " + r.label + " is in the room" }))] }] }),
  R({ id: "rooms.summon", name: "Come when called", about: "A beep with the words, and their room attached, and you're taken there after a little while.", canEnforce: false, canLog: false,
    settings: [{ id: "rank", kind: "choice", label: "Who may call you", def: "owner", options: [{ id: "", label: "only those named" }, ...RANKS] },
      { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 },
      { id: "words", kind: "text", label: "The words (or just \u201csummon\u201d)", def: "Come to me", maxLen: 80 },
      { id: "secs", kind: "number", label: "Seconds before you're taken", def: 15, min: 5, max: 300 }] }),
  R({ id: "rooms.adminScreen", name: "The room admin screen", about: "It shows the room's background and who its admins are: not for you.", canEnforce: false, canLog: false,
    settings: [{ id: "when", kind: "choice", label: "Closed to you", def: "blind", options: [{ id: "blind", label: "while you're blind" }, { id: "always", label: "always" }] }] }),
  R({ id: "rooms.bound", name: "Admin while bound", about: "Restrained, you may still kick and ban, but nothin' else an admin does.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
  R({ id: "rooms.handover", name: "Hand over admin", about: "When you're admin, those of a place and up are given admin too.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "rank", kind: "choice", label: "Given to", def: "owner", options: RANKS }, { id: "drop", kind: "toggle", label: "And you give yours up after", def: false }] }),
  R({ id: "rooms.suitcase", name: "Always carry a suitcase", about: "The kidnappers' league's delivery job: when your suitcase slot's empty, you're given another.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
];
register(...ROOMS);

export const atLeast = (mn: number, min: string): boolean => { const r = rankOf(mn); return r !== "blocked" && r !== "self" && ix(r) <= ix(min as Rank); };
const roomFolk = (): number[] => (W.ChatRoomCharacter || []).map((c) => c && c.MemberNumber).filter((m): m is number => isMember(m) && m !== me());
export function mayLeave(): boolean {
  if (!enforced("rooms.stay")) return true;
  const w = setting<string>("rooms.stay", "while");
  return w !== "always" && !roomFolk().some((m) => atLeast(m, w));
}
export function mayEnter(name: string): boolean {
  if (!holds("rooms.only")) return true;
  const l = (setting<string[]>("rooms.only", "names") || []).map((x) => x.toLowerCase().trim()).filter((x) => x);
  return !l.length || l.includes(String(name || "").toLowerCase().trim());
}
export function mayCall(mn: number): boolean {
  if (!holds("rooms.summon") || !isMember(mn) || mn === me()) return false;
  if ((setting<number[]>("rooms.summon", "members") || []).includes(mn)) return true;
  const r = setting<string>("rooms.summon", "rank");
  return !!r && atLeast(mn, r);
}
// on your way to a room (the farm's homeward walk does the same)
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
let moving = false;
export async function moveTo(room: string, space: string): Promise<void> {
  if (moving) return;
  moving = true;
  try {
    if (inRoom() && W.ChatRoomData && W.ChatRoomData.Name === room) return;
    try { if (typeof W.ServerPlayerIsInChatRoom === "function" && W.ServerPlayerIsInChatRoom() && typeof W.ChatRoomLeave === "function") W.ChatRoomLeave(true); } catch (e) { /* on to the search anyway */ }
    if (typeof W.ChatSearchStart === "function") await W.ChatSearchStart(space || "X", ["Room", "MainHall"], { Background: "Introduction" });
    for (let i = 0; i < 20 && W.CurrentScreen !== "ChatSearch"; i++) await sleep(500);
    if (typeof W.ServerRoomJoin === "function") await W.ServerRoomJoin(room); else if (typeof W.ServerSend === "function") W.ServerSend("ChatRoomJoin", { Name: room });
  } catch (e) { /* the room may be full or gone: you end up in the lobby */ } finally { moving = false; }
}
const promoted = new Set<number>();
export function roomTick(): void {
  try {
    if (!inRoom() || !W.ChatRoomData || !W.Player) return;
    if (holds("rooms.handover") && typeof W.ChatRoomPlayerIsAdmin === "function" && W.ChatRoomPlayerIsAdmin()) {
      const admins: number[] = Array.isArray(W.ChatRoomData.Admin) ? W.ChatRoomData.Admin : [];
      let some = false;
      for (const m of roomFolk()) if (atLeast(m, setting<string>("rooms.handover", "rank"))) {
        if (admins.includes(m)) some = true;
        else if (!promoted.has(m)) { promoted.add(m); W.ServerSend!("ChatRoomAdmin", { MemberNumber: m, Action: "Promote" }); }
      }
      // givin' yours up: the room's own settings sent back without you among its admins (BCX does the same)
      if (some && setting("rooms.handover", "drop") && typeof W.ChatRoomGetSettings === "function") {
        const room = W.ChatRoomGetSettings(W.ChatRoomData) as Record<string, unknown>;
        room.Admin = admins.filter((m) => m !== me());
        room.Limit = String(room.Limit);
        W.ServerSend!("ChatRoomAdmin", { MemberNumber: me(), Action: "Update", Room: room });
      }
    }
    if (holds("rooms.suitcase") && typeof W.InventoryGet === "function" && !W.InventoryGet(W.Player, "ItemMisc") && typeof W.KidnapLeagueOnlineBountyStart === "function"
      && typeof W.ReputationGet === "function" && W.ReputationGet("Kidnap") > 0 && typeof W.Player.CanTalk === "function" && W.Player.CanTalk()) W.KidnapLeagueOnlineBountyStart();
  } catch (e) { /* fine */ }
}
export function initRooms(mod: Mod): void {
  const p = (name: string, prio: number, f: (args: any[], next: (a: any[]) => any) => any): void => { try { mod.hookFunction(name, prio, f); } catch (e) { /* an older game */ } };
  // makin' a room: the game's own room-makin' screen
  p("CommonSetScreen", 5, (args, next) => {
    if (args[0] === "Online" && args[1] === "ChatAdmin" && W.ChatAdminMode === "create" && holds("rooms.make")) {
      if (enforced("rooms.make")) { breach("rooms.make", "Your Rule book: you can't make a room of your own.", true); return Promise.resolve(); }
      if (logged("rooms.make")) breach("rooms.make", "made a room", false);
    }
    return next(args);
  });
  p("ChatSearchJoin", 5, (args, next) => {
    const name = String(args[0] || "");
    if (!mayEnter(name)) {
      if (enforced("rooms.only")) { breach("rooms.only", "Your Rule book: not that room.", true); return true; }
      if (logged("rooms.only")) breach("rooms.only", "went into " + name, false);
    }
    return next(args);
  });
  // leavin': the game's own may-you-leave check, that its exit button, slow leavin' and other add-ons' leave commands ask
  // (bein' moved never asks it, so a leash, a kick or the game's safeword still take you)
  p("ChatRoomCanLeave", 6, (args, next) => (mayLeave() ? next(args) : false));
  p("ChatRoomAttemptLeave", 5, (args, next) => {
    if (holds("rooms.stay") && !mayLeave()) { breach("rooms.stay", "Your Rule book: you stay in this room.", true); return; }
    if (logged("rooms.stay") && !enforced("rooms.stay")) { const w = setting<string>("rooms.stay", "while"); if (w === "always" || roomFolk().some((m) => atLeast(m, w))) breach("rooms.stay", "left the room", false); }
    return next(args);
  });
  // come when called
  p("ServerAccountBeep", 7, (args, next) => {
    const d = args[0], r = next(args);
    try {
      if (d && !d.BeepType && mayCall(d.MemberNumber) && typeof d.Message === "string" && typeof d.ChatRoomName === "string" && d.ChatRoomSpace != null) {
        const words = String(setting("rooms.summon", "words") || "").trim().toLowerCase(), msg = d.Message.trim().toLowerCase();
        if (msg === "summon" || (words && msg.startsWith(words))) {
          const secs = setting<number>("rooms.summon", "secs"), room = d.ChatRoomName, space = d.ChatRoomSpace, who = nameOf(d.MemberNumber, d.MemberName);
          note("📏 " + who + " calls you to \u201c" + room + "\u201d: you're taken there in " + secs + " seconds.");
          setTimeout(() => { if (holds("rooms.summon")) void moveTo(room, space); }, secs * 1000);
        }
      }
    } catch (e) { /* fine */ }
    return r;
  });
  // the room admin screen, and admin while bound
  p("ChatRoomMenuButtonVisualState", 6, (args, next) => {
    const r = next(args);
    try {
      if (args[0] === "RoomAdmin" && holds("rooms.adminScreen") && r && typeof r === "object") {
        const blind = W.Player && typeof W.Player.IsBlind === "function" && W.Player.IsBlind();
        if (setting("rooms.adminScreen", "when") === "always" || blind) r.state = "Blocked";
      }
    } catch (e) { /* fine */ }
    return r;
  });
  const bound = (): boolean => holds("rooms.bound") && !!W.Player && typeof W.Player.IsRestrained === "function" && W.Player.IsRestrained();
  p("ChatAdminCanEdit", 0, (args, next) => (bound() ? false : next(args)));
  p("ChatRoomAdminAction", 5, (args, next) => {
    if (bound() && args[0] !== "Kick" && args[0] !== "Ban") { note("📏 Your Rule book: bound, you may only kick and ban."); return; }
    return next(args);
  });
  p("ChatRoomClearAllElements", 3, (args, next) => { promoted.clear(); return next(args); });
  setInterval(roomTick, 5000);
}
