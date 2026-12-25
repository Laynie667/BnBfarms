/* WHAT'S IN THIS FILE (rules/gear.ts)
   GEAR, FOR PUNISHMENTS AND CURSES (BC+'s way): what you wear somewhere, taken down as a note (without its lock), put
   back on from that note, locked, and checked against it. The game's own InventoryWear / InventoryLock /
   InventoryUnlock / InventoryRemove do the work, and the change is sent once a tick.
*/
import { W, me } from "../game";
import { oneLine } from "../text";

export interface Spec { asset: string; name: string; color?: unknown; difficulty?: number; property?: Record<string, unknown>; craft?: Record<string, unknown>; }
export const LOCKS: { id: string; label: string }[] = [
  { id: "", label: "no lock" }, { id: "MetalPadlock", label: "a metal padlock" }, { id: "IntricatePadlock", label: "an intricate padlock" },
  { id: "ExclusivePadlock", label: "an exclusive padlock" }, { id: "OwnerPadlock", label: "your owner's padlock" }, { id: "LoverPadlock", label: "a lover's padlock" },
];
export const LOCK_KEYS = ["LockedBy", "LockMemberNumber", "LockMemberName", "LockMessage", "EnableRandomInput", "RemoveItem", "ShowTimer", "CombinationNumber", "Password", "Hint",
  "LockSet", "LockPickSeed", "MemberNumberList", "RemoveTimer", "MemberNumberListKeys"];
const clone = <T>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
export function strip(p: unknown): Record<string, unknown> | undefined {
  if (!p || typeof p !== "object") return undefined;
  const c: Record<string, unknown> = { ...(p as Record<string, unknown>) };
  for (const k of LOCK_KEYS) delete c[k];
  if (Array.isArray(c.Effect)) { const e = (c.Effect as unknown[]).filter((x) => x !== "Lock"); if (e.length) c.Effect = e; else delete c.Effect; }
  return Object.keys(c).length ? c : undefined;
}
type Item = { Asset: { Name: string; Description?: string; Group?: { Name: string } }; Color?: unknown; Difficulty?: number; Property?: Record<string, unknown>; Craft?: Record<string, unknown> };
export const worn = (group: string): Item | null => (typeof W.InventoryGet === "function" && W.Player ? (W.InventoryGet(W.Player, group) as Item | null) : null);
// what's on you there now, as a note (null: nothin' there, or too big to keep)
export function capture(group: string): Spec | null {
  const it = worn(group);
  if (!it || !it.Asset) return null;
  const s: Spec = { asset: it.Asset.Name, name: oneLine((it.Craft && typeof it.Craft.Name === "string" && it.Craft.Name) || it.Asset.Description || it.Asset.Name, 60) };
  if (it.Color !== undefined) s.color = clone(it.Color);
  if (typeof it.Difficulty === "number") s.difficulty = it.Difficulty;
  const p = strip(clone(it.Property)); if (p) s.property = p;
  if (it.Craft && typeof it.Craft === "object") s.craft = clone(it.Craft);
  return JSON.stringify(s).length <= 8000 ? s : null;
}
// a note taken from somebody else (their Deed sent it): only what a note can hold
export function cleanSpec(raw: unknown): Spec | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || typeof x.asset !== "string" || !/^[A-Za-z0-9_]{1,60}$/.test(x.asset)) return null;
  const s: Spec = { asset: x.asset, name: oneLine(x.name || x.asset, 60) };
  if (typeof x.color === "string" || Array.isArray(x.color)) s.color = clone(x.color);
  if (typeof x.difficulty === "number" && isFinite(x.difficulty)) s.difficulty = Math.max(-10, Math.min(100, Math.round(x.difficulty)));
  if (x.property && typeof x.property === "object" && !Array.isArray(x.property)) s.property = strip(clone(x.property));
  if (x.craft && typeof x.craft === "object" && !Array.isArray(x.craft)) s.craft = clone(x.craft as Record<string, unknown>);
  return JSON.stringify(s).length <= 8000 ? s : null;
}
// the game knows this thing, in this slot?
export function known(group: string, asset: string): boolean {
  try { return typeof W.AssetGet === "function" && !!W.AssetGet(W.Player && W.Player.AssetFamily || "Female3DCG", group, asset); } catch (e) { return false; }
}
// the slots gear can go in (the game's item slots)
export function itemGroups(): { id: string; label: string }[] {
  const g = Array.isArray(W.AssetGroup) ? W.AssetGroup : [];
  return g.filter((x) => x && x.Category === "Item" && typeof x.Name === "string").map((x) => ({ id: x.Name, label: oneLine(x.Description || x.Name, 40) }));
}
const lockFits = (lock: string): boolean => {
  const P = W.Player as any;
  if (lock === "OwnerPadlock") return !!(P && P.Ownership && P.Ownership.MemberNumber);
  if (lock === "LoverPadlock") { try { return P && typeof P.GetLoversNumbers === "function" && P.GetLoversNumbers().length > 0; } catch (e) { return false; } }
  return true;
};
// lock what's there (only if nothin' else has locked it: somebody else's lock is left be); true if it's locked now
export function lockOn(group: string, lock: string, holder: number): boolean {
  const it = worn(group);
  if (!lock || !it || !lockFits(lock) || typeof W.InventoryLock !== "function") return false;
  if (it.Property && it.Property.LockedBy) return it.Property.LockedBy === lock;
  if (typeof W.InventoryDoesItemAllowLock === "function" && !W.InventoryDoesItemAllowLock(it)) return false;
  try {
    const c = holder === me() ? W.Player : (W.ChatRoomCharacter || []).find((x) => x && x.MemberNumber === holder) || null;
    W.InventoryLock(W.Player, it, lock, c, false);
    const p = worn(group);
    if (p && p.Property && p.Property.LockedBy === lock && !c && holder > 0) p.Property.LockMemberNumber = holder;
    return !!(p && p.Property && p.Property.LockedBy === lock);
  } catch (e) { return false; }
}
export function unlock(group: string): void { const it = worn(group); try { if (it && it.Property && it.Property.LockedBy && typeof W.InventoryUnlock === "function") W.InventoryUnlock(W.Player, it, false); } catch (e) { /* fine */ } }
// put it on (in place of what's there)
export function wear(group: string, s: Spec, lock: string, holder: number): boolean {
  if (typeof W.InventoryWear !== "function" || !W.Player) return false;
  try {
    W.InventoryWear(W.Player, s.asset, group, (s.color as never) ?? null, s.difficulty ?? null, me(), (s.craft as never) ?? null, false);
    const now = worn(group);
    if (!now || now.Asset.Name !== s.asset) return false;
    if (s.property) now.Property = clone(s.property);
    if (lock) lockOn(group, lock, holder);
    return true;
  } catch (e) { return false; }
}
export function takeOff(group: string): void {
  unlock(group);
  try { if (typeof W.InventoryRemove === "function") W.InventoryRemove(W.Player, group, false); } catch (e) { /* fine */ }
}
export const lockedWith = (group: string): string => { const it = worn(group); return it && it.Property && typeof it.Property.LockedBy === "string" ? it.Property.LockedBy : ""; };
// sent once, after a tick's changes
export function push(): void {
  try {
    if (typeof W.CharacterRefresh === "function") W.CharacterRefresh(W.Player, false);
    if (typeof W.ServerPlayerIsInChatRoom === "function" && W.ServerPlayerIsInChatRoom() && typeof W.ChatRoomCharacterUpdate === "function") W.ChatRoomCharacterUpdate(W.Player);
    else if (typeof W.ServerPlayerAppearanceSync === "function") W.ServerPlayerAppearanceSync();
  } catch (e) { /* fine */ }
}

// ── for curses: the exact look, kept ──
const VOLATILE = ["RemoveTimer", "ShowTimer", "MemberNumber", "LockMemberNumber"];
const canon = (v: unknown): string => {
  const walk = (x: unknown): unknown => (Array.isArray(x) ? x.map(walk) : x && typeof x === "object" ? Object.keys(x as object).sort().reduce((o, k) => { o[k] = walk((x as Record<string, unknown>)[k]); return o; }, {} as Record<string, unknown>) : x);
  return JSON.stringify(walk(v === undefined ? null : v));
};
const comparable = (p: unknown): Record<string, unknown> => { const s = strip(p) || {}; for (const k of VOLATILE) delete s[k]; return s; };
// it's that thing (and, if strict, just as it was: colour, settings, craft)
export function matches(group: string, s: Spec, strict: boolean): boolean {
  const it = worn(group);
  if (!it || it.Asset.Name !== s.asset) return false;
  if (!strict) return true;
  return canon(it.Color ?? null) === canon(s.color ?? null) && canon(comparable(it.Property)) === canon(comparable(s.property)) && canon(it.Craft ?? null) === canon(s.craft ?? null);
}
// put its look back without takin' it off (its lock stays as it is)
export function restyle(group: string, s: Spec): boolean {
  const it = worn(group);
  if (!it || it.Asset.Name !== s.asset) return false;
  const lockBits: Record<string, unknown> = {};
  if (it.Property) for (const k of LOCK_KEYS) if (k in it.Property) lockBits[k] = it.Property[k];
  const fx = it.Property && Array.isArray(it.Property.Effect) && (it.Property.Effect as unknown[]).includes("Lock");
  it.Color = clone(s.color) ?? "Default";
  if (typeof s.difficulty === "number") it.Difficulty = s.difficulty;
  const p: Record<string, unknown> = { ...(clone(s.property) || {}), ...lockBits };
  if (fx) p.Effect = [...(Array.isArray(p.Effect) ? (p.Effect as unknown[]) : []), "Lock"];
  it.Property = p;
  if (s.craft) it.Craft = clone(s.craft); else delete it.Craft;
  return true;
}
// after puttin' it back, take its look again as the game left it (so the two agree, and nothin' fights forever)
export function adopt(group: string, s: Spec): void {
  const c = capture(group);
  if (!c || c.asset !== s.asset) return;
  s.color = c.color; s.difficulty = c.difficulty; s.property = c.property; s.craft = c.craft;
}
// the slots a curse can hold: gear, clothes, and the body's own (hair, eyes...); the body's can't be bare or locked
export interface Slot { id: string; label: string; body: boolean; bare: boolean; }
export function curseGroups(): Slot[] {
  const g = Array.isArray(W.AssetGroup) ? (W.AssetGroup as any[]) : [], fam = (W.Player && W.Player.AssetFamily) || "Female3DCG";
  return g.filter((x) => x && typeof x.Name === "string" && (!x.Family || x.Family === fam) && (x.Category === "Item" || (x.Category === "Appearance" && (x.Clothing || x.AllowCustomize))))
    .map((x) => ({ id: x.Name, label: oneLine(x.Description || x.Name, 40), body: x.Category === "Appearance" && !x.Clothing, bare: x.AllowNone !== false }));
}
