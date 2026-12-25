/* WHAT'S IN THIS FILE (rules/outfit.ts)
   WHERE GEAR CAN COME FROM (Laynie, Dec 25: "gear put on should accept custom crafts from the users or my craft list, as
   well as outfit codes"), for punishments and curses:
   • An OUTFIT CODE: the long code the game, BCX, WCE, MBS and the wardrobe add-ons copy out. Read in every shape they
     use: LZString base64 or plain JSON; rows like { Group, Name, Color, Property, Craft } (the shared one), the game's own
     clothes copy { G, A, C }, or the game's saved appearance ({ Asset: "Female3DCG/Group/Name", ... }). Each piece the
     game knows is kept (its lock taken out: the punishment or curse says what locks it).
   • A CRAFT: one of the crafted things in somebody's crafting list (yours, or the one makin' it). A craft names its
     thing but not the slot, so the slots it fits are found (a collar craft fits the neck, and so on). Its own lock is
     taken out the same way; who made it is kept, as the game keeps it.
*/
import { W, me, nameOf } from "../game";
import { oneLine } from "../text";
import { known, strip, capture, type Spec } from "./gear";

export type PieceKind = "item" | "cloth" | "body";
export interface Piece { group: string; kind: PieceKind; item: Spec; }
const clone = <T>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const GROUP = /^[A-Za-z0-9]{1,40}$/, ASSET = /^[A-Za-z0-9_]{1,60}$/;
export const MAX_PIECES = 40, MAX_OUTFIT = 20000;   // (pieces in one outfit, and how big it may be: it's kept in your Deed)

// what sort of slot it is: gear (the game's items), clothes, or the body's own (hair, eyes...)
export function kindOf(group: string): PieceKind | null {
  const g = (Array.isArray(W.AssetGroup) ? (W.AssetGroup as any[]) : []).find((x) => x && x.Name === group);
  if (!g) return null;
  if (g.Category === "Item") return "item";
  if (g.Category === "Appearance") return g.Clothing ? "cloth" : g.AllowCustomize ? "body" : null;
  return null;
}
export const KIND_WORDS: Record<PieceKind, string> = { item: "restraints and toys", cloth: "clothes", body: "the body's own (hair, eyes...)" };

// a craft, as it may go on somebody: its lock out (the punishment or curse locks it), and who made it kept
export function cleanCraft(raw: unknown, maker?: number): Record<string, unknown> | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || typeof x.Item !== "string" || !ASSET.test(x.Item)) return null;
  const c: Record<string, unknown> = {};
  for (const k of ["Name", "Description", "Item", "Property", "Color", "Private", "ItemProperty", "TypeRecord", "DifficultyFactor", "MemberNumber", "MemberName", "Effects"]) if (k in x) c[k] = clone(x[k]);
  c.Name = oneLine(c.Name || x.Item, 40) || x.Item;
  if (typeof c.Description === "string") c.Description = String(c.Description).slice(0, 1000);
  c.Lock = "";
  if (maker) { c.MemberNumber = maker; c.MemberName = nameOf(maker); }   // (made by whoever's list it came from, never anybody else)
  return JSON.stringify(c).length <= 6000 ? c : null;
}

// ── outfit codes ──
function rowOf(r: unknown): { group: string; name: string; color?: unknown; difficulty?: number; property?: unknown; craft?: unknown } | null {
  const x = r && typeof r === "object" ? (r as Record<string, unknown>) : null;
  if (!x) return null;
  let group = "", name = "";
  if (typeof x.Group === "string" && typeof x.Name === "string") { group = x.Group; name = x.Name; }            // the shared shape (BCX, WCE, MBS, the server's own)
  else if (typeof x.G === "string" && typeof x.A === "string") { group = x.G; name = x.A; }                 // the game's own clothes copy
  else if (typeof x.Asset === "string") { const p = x.Asset.split("/"); group = p[1] || ""; name = p[2] || ""; }   // the game's saved appearance
  else if (x.Asset && typeof x.Asset === "object") { const a = x.Asset as Record<string, any>; name = String(a.Name || ""); group = String((a.Group && a.Group.Name) || x.Group || ""); }
  if (!GROUP.test(group) || !ASSET.test(name)) return null;
  return { group, name, color: x.Color ?? x.C, difficulty: typeof x.Difficulty === "number" ? x.Difficulty : undefined, property: x.Property, craft: x.Craft };
}
// read a code (or the rows themselves): the pieces the game knows, how many were left out, and why not (when nothin' came of it)
export function readOutfit(code: unknown): { pieces: Piece[]; skipped: number; why: string } {
  let data: unknown = Array.isArray(code) ? code : null;
  if (!data) {
    const text = typeof code === "string" ? code.trim() : "";
    if (!text) return { pieces: [], skipped: 0, why: "Paste an outfit code first." };
    if (text.length > 200000) return { pieces: [], skipped: 0, why: "That code's far too long." };
    let json = "";
    if (/^[[{]/.test(text)) json = text;
    else { try { json = (W.LZString && W.LZString.decompressFromBase64(text.replace(/\s+/g, ""))) || ""; } catch (e) { json = ""; } }
    try { data = JSON.parse(json); } catch (e) { data = null; }
  }
  const o = data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
  const rows = Array.isArray(data) ? data : o && Array.isArray(o.Appearance) ? o.Appearance : o && Array.isArray(o.items) ? o.items : o && Array.isArray(o.Items) ? o.Items : null;
  if (!rows) return { pieces: [], skipped: 0, why: "That isn't an outfit code the Deed can read." };
  const pieces: Piece[] = [], seen = new Set<string>();
  let skipped = 0, size = 0;
  for (const r of rows.slice(0, 300)) {
    const x = rowOf(r), kind = x ? kindOf(x.group) : null;
    if (!x || !kind || seen.has(x.group) || !known(x.group, x.name) || pieces.length >= MAX_PIECES) { skipped++; continue; }
    const s: Spec = { asset: x.name, name: x.name };
    if (typeof x.color === "string" || Array.isArray(x.color)) s.color = clone(x.color);
    if (typeof x.difficulty === "number" && isFinite(x.difficulty)) s.difficulty = Math.max(-10, Math.min(100, Math.round(x.difficulty)));
    const p = x.property && typeof x.property === "object" && !Array.isArray(x.property) ? strip(clone(x.property)) : undefined;
    if (p) s.property = p;
    const c = x.craft ? cleanCraft(x.craft) : null;
    if (c) { s.craft = c; s.name = String(c.Name); }
    else { try { const a = (W.AssetGet && W.AssetGet((W.Player && W.Player.AssetFamily) || "Female3DCG", x.group, x.name)) as { Description?: string } | null; if (a && a.Description) s.name = oneLine(a.Description, 60) || x.name; } catch (e) { /* its game name, then */ } }
    const n = JSON.stringify(s).length;
    if (n > 8000 || size + n > MAX_OUTFIT) { skipped++; continue; }
    size += n;
    seen.add(x.group);
    pieces.push({ group: x.group, kind, item: s });
  }
  return { pieces, skipped, why: pieces.length ? "" : "Nothin' in that code is somethin' the game knows." };
}
// an outfit as a code, to send (the shared shape: anybody's add-on reads it)
export function packOutfit(pieces: Piece[]): string {
  const rows = pieces.map((p) => { const r: Record<string, unknown> = { Group: p.group, Name: p.item.asset }; if (p.item.color !== undefined) r.Color = p.item.color;
    if (typeof p.item.difficulty === "number") r.Difficulty = p.item.difficulty; if (p.item.property) r.Property = p.item.property; if (p.item.craft) r.Craft = p.item.craft; return r; });
  const json = JSON.stringify(rows);
  try { if (W.LZString) return W.LZString.compressToBase64(json); } catch (e) { /* as it is, then */ }
  return json;
}
// the pieces of these sorts (restraints, clothes, the body's own)
export const onlyKinds = (pieces: Piece[], kinds: PieceKind[]): Piece[] => pieces.filter((p) => kinds.includes(p.kind));
// what's on you now, as an outfit (for "what they're wearin' when it starts")
export function wornOutfit(kinds: PieceKind[]): Piece[] {
  const P = W.Player as any, out: Piece[] = [];
  if (!P || !Array.isArray(P.Appearance)) return out;
  for (const it of P.Appearance) {
    const g = it && it.Asset && it.Asset.Group && it.Asset.Group.Name, k = g ? kindOf(g) : null;
    if (!g || !k || !kinds.includes(k) || out.some((x) => x.group === g)) continue;
    const s: Spec = { asset: it.Asset.Name, name: oneLine((it.Craft && it.Craft.Name) || it.Asset.Description || it.Asset.Name, 60) };
    if (it.Color !== undefined) s.color = clone(it.Color);
    if (typeof it.Difficulty === "number") s.difficulty = it.Difficulty;
    const p = strip(clone(it.Property)); if (p) s.property = p;
    if (it.Craft && typeof it.Craft === "object") s.craft = clone(it.Craft);
    if (JSON.stringify(s).length <= 8000) out.push({ group: g, kind: k, item: s });
  }
  let size = 0;
  return out.filter((p) => { size += JSON.stringify(p.item).length; return size <= MAX_OUTFIT; }).slice(0, MAX_PIECES);
}

// ── outfits you've kept elsewhere (only read, on your own side: never changed) ──
// LSCG's outfit collection, MBS's wheel outfits, and the game's own wardrobe
export interface Kept { id: string; label: string; from: string; }
export function keptOutfits(): Kept[] {
  const out: Kept[] = [];
  try {
    const L = W.LSCG && typeof W.LSCG.Outfits === "function" ? W.LSCG.Outfits() : null;
    const names: unknown = L && typeof L.GetOutfitNames === "function" ? L.GetOutfitNames() : [];
    if (Array.isArray(names)) for (const n of names.slice(0, 80)) if (typeof n === "string" && n) out.push({ id: "lscg:" + n, label: oneLine(n, 40), from: "LSCG" });
  } catch (e) { /* no LSCG, or it changed */ }
  try {
    const M = W.mbs && W.mbs.wheelOutfits && typeof W.mbs.wheelOutfits.getNames === "function" ? W.mbs.wheelOutfits.getNames() : [];
    if (Array.isArray(M)) for (const n of M.slice(0, 80)) if (typeof n === "string" && n) out.push({ id: "mbs:" + n, label: oneLine(n, 40), from: "MBS" });
  } catch (e) { /* no MBS */ }
  try {
    const P = W.Player as any, ward: unknown[] = P && Array.isArray(P.Wardrobe) ? P.Wardrobe : [], names: unknown[] = P && Array.isArray(P.WardrobeCharacterNames) ? P.WardrobeCharacterNames : [];
    ward.slice(0, 200).forEach((w, i) => { if (Array.isArray(w) && w.length) out.push({ id: "ward:" + i, label: "slot " + (i + 1) + (typeof names[i] === "string" && names[i] ? " (" + oneLine(names[i], 30) + ")" : ""), from: "wardrobe" }); });
  } catch (e) { /* fine */ }
  return out;
}
// one of them, read as an outfit
export function keptOutfit(id: string): { pieces: Piece[]; skipped: number; why: string } {
  const none = { pieces: [], skipped: 0, why: "That outfit's gone." };
  try {
    if (id.startsWith("lscg:")) {
      const L = W.LSCG && typeof W.LSCG.Outfits === "function" ? W.LSCG.Outfits() : null, code = L && typeof L.GetOutfitCode === "function" ? L.GetOutfitCode(id.slice(5)) : null;
      return code ? readOutfit(code) : none;
    }
    if (id.startsWith("mbs:")) { const b = W.mbs.wheelOutfits.getByName(id.slice(4)); return b && Array.isArray(b.items) ? readOutfit(b.items) : none; }
    if (id.startsWith("ward:")) { const P = W.Player as any, w = P && Array.isArray(P.Wardrobe) ? P.Wardrobe[Number(id.slice(5))] : null; return Array.isArray(w) ? readOutfit(w) : none; }
    if (id === "worn") { const p = wornOutfit(["item", "cloth", "body"]); return { pieces: p, skipped: 0, why: p.length ? "" : "You've nothin' on." }; }
  } catch (e) { /* changed under us */ }
  return none;
}
export const outfitWords = (pieces: Piece[]): string => {
  const n = (k: PieceKind): number => pieces.filter((p) => p.kind === k).length, parts: string[] = [];
  if (n("item")) parts.push(n("item") + " restraint" + (n("item") === 1 ? "" : "s"));
  if (n("cloth")) parts.push(n("cloth") + " piece" + (n("cloth") === 1 ? "" : "s") + " of clothin'");
  if (n("body")) parts.push(n("body") + " of the body's own");
  return parts.join(", ") || "nothin'";
};

// ── crafts ──
export interface CraftRow { i: number; name: string; item: string; desc: string; priv: boolean; groups: string[]; }
const fitCache = new Map<string, string[]>();
// the slots a crafted thing fits (gear and clothes)
export function craftSlots(item: string): string[] {
  if (!ASSET.test(item)) return [];
  const had = fitCache.get(item);
  if (had) return had;
  const groups = (Array.isArray(W.AssetGroup) ? (W.AssetGroup as any[]) : []).filter((g) => g && typeof g.Name === "string" && (g.Category === "Item" || (g.Category === "Appearance" && g.Clothing)))
    .map((g) => g.Name as string).filter((g) => known(g, item));
  fitCache.set(item, groups);
  return groups;
}
// your crafting list (private crafts only for your own use)
export function myCrafts(withPrivate: boolean): CraftRow[] {
  const list = W.Player && Array.isArray((W.Player as any).Crafting) ? ((W.Player as any).Crafting as unknown[]) : [];
  const out: CraftRow[] = [];
  list.forEach((c, i) => {
    const x = c && typeof c === "object" ? (c as Record<string, unknown>) : null;
    if (!x || typeof x.Item !== "string" || (!withPrivate && x.Private === true)) return;
    const groups = craftSlots(x.Item);
    if (!groups.length) return;
    out.push({ i, name: oneLine(x.Name || x.Item, 40) || String(x.Item), item: x.Item, desc: oneLine(x.Description, 120), priv: x.Private === true, groups });
  });
  return out.slice(0, 120);
}
// one of your crafts, as a thing to put on (in that slot): who made it is you. Your private ones only by you, as the
// game keeps them.
export function craftSpec(i: number, group: string, nameIs?: string, withPrivate?: boolean): Spec | null {
  const list = W.Player && Array.isArray((W.Player as any).Crafting) ? ((W.Player as any).Crafting as unknown[]) : [];
  const x = Number.isInteger(i) && list[i] && typeof list[i] === "object" ? (list[i] as Record<string, unknown>) : null;
  if (!x || typeof x.Item !== "string" || (x.Private === true && !withPrivate) || !craftSlots(x.Item).includes(group)) return null;
  if (nameIs !== undefined && oneLine(x.Name || x.Item, 40) !== nameIs) return null;   // (the list changed since they looked)
  const c = cleanCraft(x, me());
  return c ? { asset: x.Item, name: String(c.Name), craft: c } : null;
}
// a craft somebody else sent (from their own list): checked, and only for a slot it fits
export function sentCraftSpec(raw: unknown, group: string, maker: number): Spec | null {
  const c = cleanCraft(raw, maker);
  if (!c || !craftSlots(String(c.Item)).includes(group)) return null;
  return { asset: String(c.Item), name: String(c.Name), craft: c };
}

// ── where one thing comes from, read on the side of the one wearin' it ──
// worn: what's on that slot now; named: the game's thing by name; craft: one from the list of whoever's makin' it
// (sent along); theirs: one from the wearer's own list; code: that slot's piece of an outfit code
export type SrcFrom = "worn" | "named" | "craft" | "theirs" | "code";
export const SRC_FROMS: SrcFrom[] = ["worn", "named", "craft", "theirs", "code"];
export type SrcWhy = "empty" | "unknown" | "nocraft" | "nocode";
export const SRC_WHY: Record<SrcWhy, string> = { empty: "There's nothin' worn there to take.", unknown: "The game doesn't know that thing in that slot.",
  nocraft: "That craft won't go there (or it's gone, or it's private).", nocode: "That outfit has nothin' for that slot." };
export function specFrom(x: Record<string, unknown>, group: string, by: number): { spec: Spec | null; why: SrcWhy | null } {
  const from = SRC_FROMS.includes(x.from as SrcFrom) ? (x.from as SrcFrom) : "named";
  if (from === "worn") { const s = capture(group); return s ? { spec: s, why: null } : { spec: null, why: "empty" }; }
  if (from === "craft") { const s = sentCraftSpec(x.craft, group, by); return s ? { spec: s, why: null } : { spec: null, why: "nocraft" }; }
  if (from === "theirs") { const s = craftSpec(Number(x.ci), group, typeof x.cn === "string" ? x.cn : undefined, by === me()); return s ? { spec: s, why: null } : { spec: null, why: "nocraft" }; }
  if (from === "code") { const p = readOutfit(x.code).pieces.find((q) => q.group === group); return p ? { spec: p.item, why: null } : { spec: null, why: "nocode" }; }
  const a = typeof x.asset === "string" ? x.asset.trim() : "";
  if (!known(group, a)) return { spec: null, why: "unknown" };
  return { spec: { asset: a, name: a }, why: null };
}
// what a source sends (for the wire, and a Deed's drafts): only what it needs
export function cleanSrc(x: Record<string, unknown>): Record<string, unknown> {
  const from = SRC_FROMS.includes(x.from as SrcFrom) ? (x.from as SrcFrom) : "named", o: Record<string, unknown> = { from };
  if (from === "named") o.asset = typeof x.asset === "string" ? x.asset.slice(0, 60) : "";
  if (from === "craft") { const c = cleanCraft(x.craft); if (c) o.craft = c; }
  if (from === "theirs") { o.ci = Number.isInteger(x.ci) ? x.ci : -1; o.cn = typeof x.cn === "string" ? x.cn.slice(0, 40) : ""; }
  if (from === "code") o.code = typeof x.code === "string" ? x.code.slice(0, 60000) : "";
  return o;
}
