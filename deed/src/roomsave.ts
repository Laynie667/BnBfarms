/* WHAT'S IN THIS FILE (roomsave.ts)
   ROOMS (Dec 25): room setups kept and put back with one click. A kept room is its settings in the game's own room
   code (what the room editor's Export gives, LZString), so a code from the game's editor can be kept here, and one
   kept here pasted into the game's editor.
   • Keep the room you're in: its name, description, background, size, language, who's admin, whitelisted and banned,
     blocked item kinds, the game, who can see and enter it, its look (Custom), and its map if you want that too.
   • Put it back: in a room you're an admin of, the room changes to it (keepin' the room's own name unless you say).
     In the lobby: the game's own Create room opens filled in with it, and you press Create.
   Up to 12 kept. Nothin' here signs anybody in or out, and nothin' changes a room you aren't an admin of.
*/
import { W, me, inRoom } from "./game";
import { st, save, changed, type RoomSave } from "./store";
import { now } from "./clock";
import { oneLine } from "./text";

export const MAX_ROOMS = 12;
export interface RoomSettings {
  Name: string; Language: string; Description: string; Background: string; Limit: number;
  Admin: number[]; Whitelist: number[]; Ban: number[]; BlockCategory: string[]; Game: string;
  Visibility: string[]; Access: string[]; MapData: Record<string, unknown>; Custom?: Record<string, unknown>; Space?: string;
}
type Any = Record<string, unknown>;
const nums = (v: unknown): number[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is number => typeof x === "number" && Number.isInteger(x) && x > 0))].slice(0, 1000) : []);
const words = (v: unknown, n: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 40)).slice(0, n) : []);
const str = (v: unknown, n: number): string => (typeof v === "string" ? v.slice(0, n) : "");

// any room settings, cut to what a room has (withMap: its tiles and objects too, else only the kind of map)
export function tidy(raw: unknown, withMap: boolean): RoomSettings | null {
  const r = raw && typeof raw === "object" ? (raw as Any) : null;
  if (!r || typeof r.Name !== "string") return null;
  const m = r.MapData && typeof r.MapData === "object" ? (r.MapData as Any) : null;
  const MapData: Any = { Type: m && typeof m.Type === "string" ? m.Type.slice(0, 20) : "Never" };
  if (withMap && m) {
    if (typeof m.Fog === "boolean") MapData.Fog = m.Fog;
    if (typeof m.Tiles === "string" && m.Tiles.length <= 40000) MapData.Tiles = m.Tiles;
    if (typeof m.Objects === "string" && m.Objects.length <= 40000) MapData.Objects = m.Objects;
  }
  const c = r.Custom && typeof r.Custom === "object" && !Array.isArray(r.Custom) ? (r.Custom as Any) : null;
  let Custom: Any | undefined;
  if (c) { Custom = {}; for (const [k, v] of Object.entries(c).slice(0, 12)) if (/^[A-Za-z]{1,30}$/.test(k) && (typeof v === "string" ? v.length <= 400 : typeof v === "number" || typeof v === "boolean")) Custom[k] = v; }
  return {
    Name: str(r.Name, 20).trim(), Language: str(r.Language, 4) || "EN", Description: str(r.Description, 100), Background: str(r.Background, 100),
    Limit: Math.max(2, Math.min(20, Math.round(Number(r.Limit) || 10))), Admin: nums(r.Admin), Whitelist: nums(r.Whitelist), Ban: nums(r.Ban),
    BlockCategory: words(r.BlockCategory, 20), Game: str(r.Game, 30), Visibility: words(r.Visibility, 6), Access: words(r.Access, 6), MapData, Custom,
    Space: typeof r.Space === "string" ? r.Space.slice(0, 20) : undefined,
  };
}
// the room you're in, as its settings
export function roomNow(withMap: boolean): RoomSettings | null {
  if (!inRoom() || !W.ChatRoomData) return null;
  let r: unknown = null;
  try { r = typeof W.ChatRoomGetSettings === "function" ? W.ChatRoomGetSettings(W.ChatRoomData) : null; } catch (e) { r = null; }
  return tidy(r || W.ChatRoomData, withMap);
}
export const amAdmin = (): boolean => { try { return inRoom() && (typeof W.ChatRoomPlayerIsAdmin === "function" ? !!W.ChatRoomPlayerIsAdmin() : nums((W.ChatRoomData || {}).Admin).includes(me())); } catch (e) { return false; } };

const encode = (s: RoomSettings): string => (W.LZString ? W.LZString.compressToBase64(JSON.stringify(s)) : "");
export function decode(code: string, withMap?: boolean): RoomSettings | null {
  try { const t = W.LZString && W.LZString.decompressFromBase64(String(code || "").trim()); return t ? tidy(JSON.parse(t), withMap !== false) : null; } catch (e) { return null; }
}
export const rooms = (): Record<string, RoomSave> => st().rooms;
export const roomList = (): [string, RoomSave][] => Object.entries(st().rooms).sort((a, b) => b[1].at - a[1].at);
const newId = (): string => "r" + Math.random().toString(36).slice(2, 10).padEnd(8, "0");

function keep(name: string, s: RoomSettings, map: boolean): string {
  if (Object.keys(rooms()).length >= MAX_ROOMS) return "You've " + MAX_ROOMS + " rooms kept already: let one go first.";
  const code = encode(s);
  if (!code) return "The game's packer isn't here, so the room can't be kept.";
  if (code.length > 12000) return map ? "That room's map is too big to keep: keep it without the map." : "That room's too big to keep.";
  rooms()[newId()] = { name: oneLine(name, 40) || s.Name || "A room", at: now(), code, map, from: s.Name };
  save(); changed();
  return "";
}
// keep the room you're in
export function keepRoom(name: string, withMap: boolean): string {
  const s = roomNow(withMap);
  if (!s) return "You need to be in a room to keep it.";
  return keep(name || s.Name, s, withMap && !!s.MapData.Tiles);
}
// keep a code from the game's room editor (its Export)
export function keepCode(name: string, code: string): string {
  const s = decode(code);
  if (!s) return "That isn't a room code the game gave: in the room editor, Export copies one.";
  return keep(name || s.Name, s, !!s.MapData.Tiles);
}
export function dropRoom(id: string): boolean { if (!rooms()[id]) return false; delete rooms()[id]; save(); changed(); return true; }
export function renameRoom(id: string, name: string): boolean { const r = rooms()[id], n = oneLine(name, 40); if (!r || !n) return false; r.name = n; save(); changed(); return true; }
export const codeOf = (id: string): string => (rooms()[id] ? rooms()[id].code : "");

// put it back on the room you're in (you're an admin). withName: its saved name too
export function putBack(id: string, withName: boolean): string {
  const r = rooms()[id], s = r && decode(r.code);
  if (!s) return "That kept room can't be read.";
  if (!inRoom()) return "You need to be in a room: or, in the lobby, open it in Create room.";
  if (!amAdmin()) return "You're not an admin of this room, so it isn't yours to change.";
  const cur = roomNow(true);
  // (a room stays in its own space: the lobby it's listed in can't change)
  const Room: Any = { ...s, Name: withName ? s.Name : cur ? cur.Name : s.Name, Admin: [...new Set([...s.Admin, me()])], Space: cur ? cur.Space : s.Space };
  if (Room.Space === undefined) delete Room.Space;
  if (!r.map && cur) Room.MapData = cur.MapData.Type === s.MapData.Type ? cur.MapData : s.MapData;   // (kept without its map: this room's own map stays, if it's the same kind)
  if (!Room.Custom) delete Room.Custom;
  if (typeof W.ServerSend !== "function") return "The game isn't connected.";
  // (the server refuses an update that names yourself: the game sends the player's own character id, as here)
  const P = W.Player as unknown as { ID?: unknown } | undefined;
  W.ServerSend("ChatRoomAdmin", { MemberNumber: P && typeof P.ID === "number" ? P.ID : 0, Room, Action: "Update" });
  return "";
}
// in the lobby: the game's own Create room, filled in with it (you press Create)
export function openCreate(id: string, done?: (why: string) => void): string {
  const r = rooms()[id], s = r && decode(r.code);
  if (!s) return "That kept room can't be read.";
  if (inRoom()) return "You're in a room: leave it first, or put this one back on it.";
  if (typeof W.ChatAdminStart !== "function") return "The game's Create room isn't here (you need to be in the lobby).";
  if (W.CurrentScreen !== "ChatSearch") return "Go to the lobby (the room list) first.";
  const fill: Any = { ...s, Admin: [...new Set([...s.Admin, me()])] };
  delete fill.Space;   // (the lobby you're in decides that)
  try { W.ChatAdminStart("create"); } catch (e) { return "The game's Create room didn't open."; }
  let tries = 0;
  const go = (): void => {
    if (W.CurrentScreen !== "ChatAdmin" || typeof W.ChatEditorAdminSettingsImport !== "function") { if (++tries < 30) setTimeout(go, 100); else if (done) done("The game's Create room didn't open."); return; }
    try { W.ChatEditorAdminSettingsImport(fill); if (done) done(""); } catch (e) { if (done) done("The game wouldn't take all of it: check the fields before you press Create."); }
  };
  setTimeout(go, 50);
  return "";
}
