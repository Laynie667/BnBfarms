/* WHAT'S IN THIS FILE (rules/cond.ts)
   WHEN A RULE HOLDS: BC+'s and BCX's conditions, merged. A rule holds always, or only in public or private rooms, only
   in rooms whose name has a bit in it (or never in them), only while somebody of a place on your ladder is in the room
   (or isn't), only while certain people are there (or aren't), only between two times of day, and until a date. Every
   rule follows the Rule book's conditions unless it's given its own.
   Conditions that need a room can't hold outside one. Times of day are your own clock's; the end date is the server's.
*/
import { W, me, isMember, inRoom } from "../game";
import { now } from "../clock";
import { oneLine } from "../text";
import { ix, isRank } from "../ranks";
import { rankOf } from "../ladder";
import { freshCond, type Cond } from "./types";

const roomChars = (): number[] => (W.ChatRoomCharacter || []).map((c) => c && c.MemberNumber).filter((m): m is number => isMember(m) && m !== me());
function roomPrivate(): boolean {
  const R = W.ChatRoomData;
  try { if (typeof W.ChatRoomDataIsPrivate === "function" && R) return !!W.ChatRoomDataIsPrivate(R); } catch (e) { /* an older game */ }
  return !!(R && (R.Private === true || (Array.isArray(R.Visibility) && !R.Visibility.includes("All"))));
}
export const roomName = (): string => String((W.ChatRoomData && W.ChatRoomData.Name) || "");
export const inWindow = (from: number, to: number, minute: number): boolean => (from === to ? true : from < to ? minute >= from && minute < to : minute >= from || minute < to);

export function met(c: Cond): boolean {
  if (c.until && now() >= c.until) return false;
  if (c.from >= 0 && c.to >= 0) { const d = new Date(); if (!inWindow(c.from, c.to, d.getHours() * 60 + d.getMinutes())) return false; }
  const room = c.rooms !== "any" || c.names.length > 0 || !!c.who || c.members.length > 0;
  if (!room) return true;
  if (!inRoom() || !W.ChatRoomData) return false;
  if (c.rooms !== "any" && (c.rooms === "private") !== roomPrivate()) return false;
  if (c.names.length) { const n = roomName().toLowerCase(), hit = c.names.some((f) => n.includes(f)); if (hit !== c.namesIn) return false; }
  if (c.who) { const there = roomChars().some((m) => { const r = rankOf(m); return r !== "blocked" && ix(r) <= ix(c.who as never); }); if (there !== c.whoHere) return false; }
  if (c.members.length) { const there = c.members.some((m) => roomChars().includes(m)); if (there !== c.membersHere) return false; }
  return true;
}

// a condition as it came from a save or a message, checked piece by piece
const minute = (v: unknown): number => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 1440 ? v : -1);
export function cleanCond(raw: unknown): Cond {
  const c = freshCond(), d = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null;
  if (!d) return c;
  if (d.rooms === "public" || d.rooms === "private") c.rooms = d.rooms;
  if (Array.isArray(d.names)) c.names = d.names.map((x) => oneLine(x, 40).toLowerCase()).filter((x) => x.length > 0).slice(0, 10);
  c.namesIn = d.namesIn !== false;
  if (isRank(d.who) && d.who !== "blocked" && d.who !== "self") c.who = d.who;
  c.whoHere = d.whoHere !== false;
  if (Array.isArray(d.members)) c.members = [...new Set(d.members.filter(isMember))].slice(0, 20);
  c.membersHere = d.membersHere !== false;
  c.from = minute(d.from); c.to = minute(d.to);
  if (c.from < 0 || c.to < 0) { c.from = -1; c.to = -1; }
  c.until = typeof d.until === "number" && isFinite(d.until) && d.until > 0 && d.until < 4e12 ? d.until : 0;
  return c;
}
const hhmm = (m: number): string => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
// the conditions in a few words
export function condWords(c: Cond): string {
  const bits: string[] = [];
  if (c.rooms !== "any") bits.push("in " + c.rooms + " rooms");
  if (c.names.length) bits.push((c.namesIn ? "in rooms named " : "not in rooms named ") + c.names.map((n) => "\u201c" + n + "\u201d").join(" or "));
  if (c.who) bits.push((c.whoHere ? "while " : "while no ") + c.who + (c.whoHere ? " or higher is in the room" : " or higher is in the room"));
  if (c.members.length) bits.push((c.membersHere ? "while " : "while none of ") + c.members.map((m) => "#" + m).join(", ") + (c.membersHere ? " is there" : " is there"));
  if (c.from >= 0) bits.push("from " + hhmm(c.from) + " to " + hhmm(c.to));
  if (c.until) bits.push("until " + new Date(c.until).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
  return bits.length ? bits.join(", ") : "always";
}
