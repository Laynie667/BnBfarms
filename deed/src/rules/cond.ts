/* WHAT'S IN THIS FILE (rules/cond.ts)
   WHEN A RULE HOLDS: BC+'s and BCX's conditions, merged, and more (Jan 2, 2027, Laynie: "set variables of when rules
   apply or dont, when certain conditions are met, certain people are there, for certain rooms, etc."). A rule holds
   always, or only:
     · in public or private rooms, in rooms whose name has a bit in it (or never in them), in the farm's room (its bot is
       there) or anywhere but, in map rooms or plain ones
     · while somebody of a place on your ladder is in the room (or isn't), while certain people are there (or aren't),
       while so many others are there (at least, at most: at most none is "alone")
     · between two times of day, on certain days of the week, and until a date
     · while you're bound, gagged, blindfolded, kneelin', collared, in chastity, in a trance, denied, on a shift... (or
       while you aren't), and while your arousal is between two marks
   All of them (the default), or any one of them. Every rule follows the Rule book's conditions unless it's given its own.
   Conditions that need a room can't hold outside one. Times and days are your own clock's; the end date is the server's.
   The state checks ask the game (and LSCG, for a trance: read only). A rule of yours that changes what the game says
   (deafness, blindness) sits out while a condition is askin': it can't make its own condition true.
*/
import { W, me, isMember, inRoom } from "../game";
import { BOT } from "../config";
import { now } from "../clock";
import { oneLine } from "../text";
import { ix, isRank } from "../ranks";
import { rankOf } from "../ladder";
import { hardOn } from "../ring";
import { freshCond, type Cond, type StateKey } from "./types";

const roomChars = (): number[] => (W.ChatRoomCharacter || []).map((c) => c && c.MemberNumber).filter((m): m is number => isMember(m) && m !== me());
function roomPrivate(): boolean {
  const R = W.ChatRoomData;
  try { if (typeof W.ChatRoomDataIsPrivate === "function" && R) return !!W.ChatRoomDataIsPrivate(R); } catch (e) { /* an older game */ }
  return !!(R && (R.Private === true || (Array.isArray(R.Visibility) && !R.Visibility.includes("All"))));
}
const mapRoom = (): boolean => { const m = W.ChatRoomData && W.ChatRoomData.MapData; return !!m && typeof m.Type === "string" && m.Type !== "Never"; };
export const roomName = (): string => String((W.ChatRoomData && W.ChatRoomData.Name) || "");
export const inWindow = (from: number, to: number, minute: number): boolean => (from === to ? true : from < to ? minute >= from && minute < to : minute >= from || minute < to);

// ── you, as the game sees you ──
type P = Record<string, unknown>;
const pl = (): P | null => (W.Player as unknown as P) || null;
function ask(name: string): boolean | null {
  const p = pl(), f = p && p[name];
  try { return typeof f === "function" ? !!(f as () => unknown).call(p) : null; } catch (e) { return null; }
}
function level(name: string): number {
  const p = pl(), f = p && p[name];
  try { return typeof f === "function" ? Number((f as () => unknown).call(p)) || 0 : 0; } catch (e) { return 0; }
}
const worn = (group: string): unknown => { try { return typeof W.InventoryGet === "function" && W.Player ? W.InventoryGet(W.Player, group) : null; } catch (e) { return null; } };
function leashed(): boolean {
  const by = (W as unknown as { ChatRoomLeashPlayer?: unknown }).ChatRoomLeashPlayer;
  if (typeof by === "number" && by > 0) return true;
  const it = worn("ItemNeckRestraints") as { Asset?: { Name?: string } } | null;
  return !!it && /leash|chain|rope/i.test(String((it.Asset && it.Asset.Name) || ""));
}
function tranced(): boolean {
  const p = pl() as { LSCG?: { StateModule?: { states?: { type?: string; active?: boolean }[] } } } | null;
  const s = p && p.LSCG && p.LSCG.StateModule && p.LSCG.StateModule.states;
  return Array.isArray(s) && s.some((x) => !!x && x.type === "hypnotized" && x.active === true);
}
// (denied and on a shift come from denial.ts and shifts.ts: they register here, so the rules don't load them first)
const hooks: Partial<Record<StateKey, () => boolean>> = {};
export const stateHook = (k: StateKey, f: () => boolean): void => { hooks[k] = f; };
export const STATES: { id: StateKey; label: string; is: () => boolean }[] = [
  { id: "bound", label: "arms bound", is: () => ask("CanInteract") === false },
  { id: "legs", label: "legs bound (can't walk)", is: () => ask("CanWalk") === false },
  { id: "gagged", label: "gagged", is: () => ask("CanTalk") === false },
  { id: "blind", label: "blindfolded", is: () => level("GetBlindLevel") > 0 || ask("IsBlind") === true },
  { id: "deaf", label: "hearin' muffled", is: () => level("GetDeafLevel") > 0 },
  { id: "kneeling", label: "kneelin'", is: () => ask("IsKneeling") === true },
  { id: "collared", label: "collared", is: () => !!worn("ItemNeck") },
  { id: "leashed", label: "leashed", is: leashed },
  { id: "naked", label: "naked", is: () => ask("IsNaked") === true },
  { id: "chaste", label: "in chastity", is: () => ask("IsChaste") === true || ask("IsVulvaChaste") === true },
  { id: "tranced", label: "in a trance (LSCG)", is: tranced },
  { id: "denied", label: "denied (your denial switch)", is: () => !!hooks.denied && hooks.denied() },
  { id: "shift", label: "on a shift", is: () => !!hooks.shift && hooks.shift() },
  { id: "hard", label: "in hardcore", is: () => hardOn() },
];
const STATE_OF = new Map(STATES.map((s) => [s.id, s]));
export const isStateKey = (k: unknown): k is StateKey => typeof k === "string" && STATE_OF.has(k as StateKey);
export const arousal = (): number => { const a = W.Player && W.Player.ArousalSettings; const n = a ? Number(a.Progress) : 0; return isFinite(n) ? Math.max(0, Math.min(100, n)) : 0; };

// ── does it hold ──
let asking = false;
export function met(c: Cond): boolean {
  if (c.until && now() >= c.until) return false;
  if (asking) return false;   // (a rule of yours that changes what the game says, while a condition is askin' it: it sits out)
  asking = true;
  try { return parts(c); } finally { asking = false; }
}
function parts(c: Cond): boolean {
  const out: boolean[] = [];
  const d = c.from >= 0 || c.days.length ? new Date() : null;
  if (d && c.from >= 0 && c.to >= 0) out.push(inWindow(c.from, c.to, d.getHours() * 60 + d.getMinutes()));
  if (d && c.days.length) out.push(c.days.includes(d.getDay()));
  for (const k of Object.keys(c.state) as StateKey[]) { const s = STATE_OF.get(k); if (s) out.push(s.is() === c.state[k]); }
  if (c.arMin > 0 || c.arMax < 100) { const a = arousal(); out.push(a >= c.arMin && a <= c.arMax); }
  const R = inRoom() && !!W.ChatRoomData;
  const people = R ? roomChars() : [];
  if (c.rooms !== "any") out.push(R && (c.rooms === "private") === roomPrivate());
  if (c.names.length) { const n = roomName().toLowerCase(); out.push(R && c.names.some((f) => n.includes(f)) === c.namesIn); }
  if (c.who) out.push(R && people.some((m) => { const r = rankOf(m); return r !== "blocked" && ix(r) <= ix(c.who as never); }) === c.whoHere);
  if (c.members.length) out.push(R && c.members.some((m) => people.includes(m)) === c.membersHere);
  if (c.pMin > 0 || c.pMax >= 0) { const n = people.filter((m) => m !== BOT).length; out.push(R && n >= c.pMin && (c.pMax < 0 || n <= c.pMax)); }
  if (c.farm) out.push(R && people.includes(BOT) === (c.farm === "in"));
  if (c.map) out.push(R && mapRoom() === (c.map === "map"));
  if (!out.length) return true;
  return c.any ? out.some(Boolean) : out.every(Boolean);
}

// a condition as it came from a save or a message, checked piece by piece
const minute = (v: unknown): number => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 1440 ? v : -1);
const intIn = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
export function cleanCond(raw: unknown): Cond {
  const c = freshCond(), d = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null;
  if (!d) return c;
  c.any = d.any === true;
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
  if (Array.isArray(d.days)) c.days = [...new Set(d.days.filter((x): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 6))].sort();
  if (c.days.length === 7) c.days = [];
  if (d.state && typeof d.state === "object" && !Array.isArray(d.state))
    for (const [k, v] of Object.entries(d.state as Record<string, unknown>)) if (isStateKey(k) && typeof v === "boolean") c.state[k] = v;
  c.arMin = intIn(d.arMin, 0, 100, 0); c.arMax = intIn(d.arMax, 0, 100, 100);
  if (c.arMin > c.arMax) [c.arMin, c.arMax] = [c.arMax, c.arMin];
  c.pMin = intIn(d.pMin, 0, 50, 0); c.pMax = intIn(d.pMax, -1, 50, -1);
  if (c.pMax >= 0 && c.pMin > c.pMax) c.pMin = c.pMax;
  if (d.farm === "in" || d.farm === "out") c.farm = d.farm;
  if (d.map === "map" || d.map === "flat") c.map = d.map;
  return c;
}
const hhmm = (m: number): string => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// the conditions, piece by piece, in a few words (none: it always holds, till its end date if it has one); them: told to
// somebody else (the writer of a Deed, somebody lookin' at your Rule book), so it's they and their
export function condBits(c: Cond, them?: boolean): string[] {
  const bits: string[] = [], you = them ? "they're" : "you're", your = them ? "their" : "your";
  if (c.rooms !== "any") bits.push("in " + c.rooms + " rooms");
  if (c.names.length) bits.push((c.namesIn ? "in rooms named " : "not in rooms named ") + c.names.map((n) => "\u201c" + n + "\u201d").join(" or "));
  if (c.farm) bits.push(c.farm === "in" ? "in the farm's room" : "anywhere but the farm's room");
  if (c.map) bits.push(c.map === "map" ? "in map rooms" : "in rooms without a map");
  if (c.who) bits.push((c.whoHere ? "while " : "while no ") + c.who + " or higher is in the room");
  if (c.members.length) bits.push((c.membersHere ? "while " : "while none of ") + c.members.map((m) => "#" + m).join(", ") + " is there");
  if (c.pMax === 0) bits.push("while nobody else is there");
  else if (c.pMin > 0 && c.pMax > 0) bits.push("while " + c.pMin + " to " + c.pMax + " others are there");
  else if (c.pMin > 0) bits.push("while at least " + c.pMin + " other" + (c.pMin === 1 ? " is" : "s are") + " there");
  else if (c.pMax > 0) bits.push("while at most " + c.pMax + " other" + (c.pMax === 1 ? " is" : "s are") + " there");
  for (const s of STATES) if (typeof c.state[s.id] === "boolean") bits.push((c.state[s.id] ? "while " + you + " " : "while " + you + " not ") + s.label);
  if (c.arMin > 0 && c.arMax < 100) bits.push("while " + your + " arousal is " + c.arMin + " to " + c.arMax);
  else if (c.arMin > 0) bits.push("while " + your + " arousal is " + c.arMin + " or more");
  else if (c.arMax < 100) bits.push("while " + your + " arousal is " + c.arMax + " or less");
  if (c.from >= 0) bits.push("from " + hhmm(c.from) + " to " + hhmm(c.to));
  if (c.days.length) bits.push("on " + c.days.map((x) => DAY_NAMES[x]).join(", "));
  return bits;
}
export function condWords(c: Cond, them?: boolean): string {
  const bits = condBits(c, them);
  const end = c.until ? "until " + new Date(c.until).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  if (!bits.length) return end || "always";
  const when = c.any && bits.length > 1 ? "any of: " + bits.join("; or ") : bits.join(", ");
  return end ? when + ", " + end : when;
}
