/* WHAT'S IN THIS FILE (rules/curse.ts)
   CURSES (BCX's and BC+'s, merged): a slot of yours held as it is. Gear, clothes, or the body's own (hair, eyes...).
   • Cursed, a slot keeps what's on it now (or stays bare, if it's bare now). More things can be allowed there too.
     Taken off, it comes back; somethin' else put there is swapped back (or taken off, if it may be bare); kept "just as
     it is", its colour and settings come back too; and it can be locked (only if nothin' else has locked it).
   • When it holds: the Rule book's conditions (rooms, who's there, times of day), and an end, when it's switched off
     or lifted.
   • Those with the "Curse you" say-so curse, switch on and off, and lift. Slots you've marked never are never cursed.
   • (Dec 25) A curse can put its thing on first: a craft (theirs or yours), an outfit's piece, or one named. A whole
     outfit can be put on and cursed at once, or everything you're wearin' of a sort (BCX's "curse all"), the bare ones
     too if it says. A punishment can curse too: its curses lift when it ends.
   • A punishment holdin' the same slot goes first. Somethin' that keeps fightin' it rests a minute.
   • Your safeword switches them off outside hardcore. The game's own safeword switches them off always, hardcore or
     not: it frees your body, and nothin' here puts it back. Bein' offline is never an offence.
*/
import { W, me, isMember, nameOf, who } from "../game";
import { st, save, changed } from "../store";
import { now } from "../clock";
import { add } from "../ledger";
import { note } from "../text";
import { rankOf } from "../ladder";
import { may } from "../perms";
import { hardOn } from "../ring";
import { sendTo, type Msg } from "../wire";
import { handsOff } from "./engine";
import { met, cleanCond, condWords } from "./cond";
import { onlyTheirs } from "../private";
import type { Cond } from "./types";
import { capture, cleanSpec, wear, takeOff, unlock, lockOn, worn, lockedWith, push, matches, restyle, adopt, curseGroups, LOCKS, type Spec } from "./gear";
import { kindOf, readOutfit, specFrom, SRC_WHY, type PieceKind, type Piece } from "./outfit";
import { heldByPun } from "./punish";
import { bump } from "../tally";

export interface Curse {
  group: string; on: boolean; items: Spec[]; strict: boolean; bare: boolean; lock: string; ours: boolean;
  cond: Cond; end: "off" | "lift"; by: number; at: number;
  pun?: string;   // a punishment's: it lifts when that ends
}
const MAX = 60;
const tries: Record<string, number> = {}, restAt: Record<string, number> = {}, lastTry: Record<string, number> = {}, toldAt: Record<string, number> = {}, noLock: Record<string, boolean> = {};
const GROUP = /^[A-Za-z0-9]{1,40}$/;
const curses = (): Record<string, Curse> => st().curses as Record<string, Curse>;
export const curseList = (): Curse[] => Object.values(curses());
export const curseOf = (g: string): Curse | undefined => curses()[g];
const slotOf = (g: string) => curseGroups().find((x) => x.id === g);
export const slotName = (g: string): string => { const s = slotOf(g); return s ? s.label : g; };

function cleanCurse(g: string, raw: unknown): Curse | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || !GROUP.test(g)) return null;
  const items = (Array.isArray(x.items) ? x.items : []).slice(0, 12).map(cleanSpec).filter((s): s is Spec => !!s);
  const sl = slotOf(g), body = !!sl && sl.body;
  return {
    group: g, on: x.on !== false, items, strict: x.strict === true, bare: (x.bare === true || !items.length) && (!sl || sl.bare),
    lock: !body && LOCKS.some((l) => l.id === x.lock) ? String(x.lock) : "", ours: x.ours === true,
    cond: cleanCond(x.cond), end: x.end === "lift" ? "lift" : "off", by: isMember(x.by) ? x.by : 0, at: typeof x.at === "number" && isFinite(x.at) ? x.at : 0,
    ...(typeof x.pun === "string" && /^p[a-z0-9]{1,12}$/.test(x.pun) ? { pun: x.pun } : {}),
  };
}
export function cleanCurses(): void {
  const S = st(), c: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(S.curses || {}).slice(0, MAX)) { const x = cleanCurse(k, v); if (x) c[k] = x; }
  S.curses = c;
  S.curseNever = (S.curseNever || []).filter((g) => typeof g === "string" && GROUP.test(g)).slice(0, 200);
}

// ── who may ──
export type CurseWhy = "nosay" | "locked" | "yours" | "nosuch" | "full" | "bad" | "never" | "had" | "body" | "none" | "empty" | "unknown" | "nocraft" | "nocode" | "punning";
export const CURSE_WHY: Record<CurseWhy, string> = {
  nosay: "You don't have the say for that.", locked: "Not while you're in hardcore: your keyholders hold the say.", yours: "You've given that say away.",
  nosuch: "There's no curse there.", full: "That's as many as there can be.", bad: "That doesn't make a curse.", never: "That slot's one of their limits: it's never cursed.",
  had: "That slot's cursed already.", body: "The body's own can't be locked or left bare.", none: "There was nothin' there to curse.", punning: "A punishment laid that one: it lifts when the punishment's lifted or over.",
  ...SRC_WHY,
};
export function canCurse(by: number): CurseWhy | null {
  const r = rankOf(by);
  if (r === "blocked") return "nosay";
  if (r === "self" && hardOn()) return "locked";
  if (r === "self" && handsOff()) return "yours";
  if (!may(by, "curses")) return r === "self" ? "yours" : "nosay";
  return null;
}
export const neverCursed = (g: string): boolean => st().curseNever.includes(g);
export function setNever(g: string, never: boolean): CurseWhy | null {
  if (hardOn()) return "locked";
  if (!GROUP.test(g)) return "bad";
  const S = st(), has = S.curseNever.includes(g);
  if (never === has) return null;
  S.curseNever = never ? [...S.curseNever, g] : S.curseNever.filter((x) => x !== g);
  if (never && curses()[g]) { lose(g); delete curses()[g]; }
  add(me(), "curse", "your limit: " + slotName(g) + (never ? " is never cursed" : " may be cursed"), true);
  changed();
  return null;
}

// ── cursin', changin', liftin' ──
export interface CurseSet { on?: unknown; strict?: unknown; bare?: unknown; lock?: unknown; cond?: unknown; end?: unknown; }
const tellThem = (by: number, what: string): void => { if (by !== me()) note("🪄 " + who(by) + " " + what + "."); };
// (put: somethin' put on there first, and that's what's kept)
export function addCurse(by: number, g: string, opt: CurseSet, put?: Spec | null): CurseWhy | null {
  const w = canCurse(by);
  if (w) return w;
  const sl = slotOf(g);
  if (!sl) return "bad";
  if (neverCursed(g)) return "never";
  if (curses()[g]) return "had";
  if (Object.keys(curses()).length >= MAX) return "full";
  if (sl.body && typeof opt.lock === "string" && opt.lock) return "body";
  if (put) { if (!wear(g, put, "", by || me())) return "bad"; adopt(g, put); }
  const s = capture(g);
  const c = cleanCurse(g, { on: true, items: s ? [s] : [], strict: opt.strict !== false, bare: !s || opt.bare === true, lock: opt.lock, cond: opt.cond, end: opt.end, by, at: now() });
  if (!c) return "bad";
  curses()[g] = c;
  fresh(g);
  add(by, "curse", (by === me() ? "cursed" : nameOf(by) + " cursed") + " your " + sl.label + ": " + what(c), true);
  tellThem(by, "cursed your " + sl.label + ": " + what(c));
  check(c, true); push();
  changed();
  return null;
}
export function allowWorn(by: number, g: string): CurseWhy | null {
  const w = canCurse(by);
  if (w) return w;
  const c = curses()[g];
  if (!c) return "nosuch";
  const s = capture(g);
  if (!s) return "bad";
  if (c.items.some((x) => x.asset === s.asset)) c.items = c.items.map((x) => (x.asset === s.asset ? s : x));
  else if (c.items.length >= 12) return "full";
  else c.items.push(s);
  add(by, "curse", (by === me() ? "allowed" : nameOf(by) + " allowed") + " " + s.name + " on your cursed " + slotName(g), true);
  tellThem(by, "allowed " + s.name + " on your cursed " + slotName(g));
  changed();
  return null;
}
// another thing allowed on a cursed slot (a craft, one named, an outfit's piece)
export function allowAlso(by: number, g: string, s: Spec): CurseWhy | null {
  const w = canCurse(by);
  if (w) return w;
  const c = curses()[g];
  if (!c) return "nosuch";
  if (c.items.some((x) => x.asset === s.asset)) c.items = c.items.map((x) => (x.asset === s.asset ? s : x));
  else if (c.items.length >= 12) return "full";
  else c.items.push(s);
  add(by, "curse", (by === me() ? "allowed" : nameOf(by) + " allowed") + " " + s.name + " on your cursed " + slotName(g), true);
  tellThem(by, "allowed " + s.name + " on your cursed " + slotName(g));
  changed();
  return null;
}
// curse many at once: an outfit put on and every slot of it cursed, or (no outfit) everything you're wearin' of these
// sorts, and the bare ones of them too if it says (never the body's own bare)
export function curseMany(by: number, kinds: PieceKind[], opt: CurseSet, pieces: Piece[] | null, empty: boolean, pun?: string): { n: number; why: CurseWhy | null } {
  if (!pun) { const w = canCurse(by); if (w) return { n: 0, why: w }; }
  const slots = curseGroups().filter((s) => { const k = kindOf(s.id); return !!k && kinds.includes(k); });
  let n = 0, full = false;
  const names: string[] = [];
  for (const sl of slots) {
    const g = sl.id, piece = pieces ? pieces.find((p) => p.group === g) : undefined;
    if (pieces && !piece) continue;
    if (neverCursed(g) || curses()[g]) continue;
    if (Object.keys(curses()).length >= MAX) { full = true; break; }
    if (piece) { if (!wear(g, piece.item, "", by || me())) continue; adopt(g, piece.item); }
    const s = capture(g);
    if (!s && (!empty || sl.body || !sl.bare)) continue;
    const c = cleanCurse(g, { on: true, items: s ? [s] : [], strict: opt.strict !== false, bare: !s, lock: sl.body ? "" : opt.lock, cond: pun ? undefined : opt.cond, end: opt.end, by, at: now(), pun });
    if (!c) continue;
    curses()[g] = c; fresh(g); check(c, true);
    n++; names.push(sl.label);
  }
  if (!n) return { n: 0, why: full ? "full" : "none" };
  if (!pun) {
    const words = n === 1 ? "your " + names[0] : n + " slots (" + names.slice(0, 6).join(", ") + (n > 6 ? "..." : "") + ")";
    add(by, "curse", (by === me() ? "cursed " : nameOf(by) + " cursed ") + words, true);
    tellThem(by, "cursed " + words);
  }
  push(); changed();
  return { n, why: null };
}
// a punishment's curses: lifted when it ends (only those it laid)
export function liftPunCurses(pun: string): number {
  let n = 0;
  for (const c of curseList()) if (c.pun === pun) { lose(c.group); delete curses()[c.group]; n++; }
  if (n) changed();
  return n;
}
export const punCursed = (pun: string): string[] => curseList().filter((c) => c.pun === pun).map((c) => c.group);
export function setCurse(by: number, g: string, p: CurseSet): CurseWhy | null {
  const w = canCurse(by);
  if (w) return w;
  const c = curses()[g];
  if (!c) return "nosuch";
  if (c.pun && p.on === false) return "punning";
  const sl = slotOf(g);
  if (sl && sl.body && typeof p.lock === "string" && p.lock) return "body";
  const was = c.on;
  const n = cleanCurse(g, { ...c, ...(typeof p.on === "boolean" ? { on: p.on } : {}), ...(typeof p.strict === "boolean" ? { strict: p.strict } : {}),
    ...(typeof p.bare === "boolean" ? { bare: p.bare } : {}), ...(typeof p.lock === "string" ? { lock: p.lock } : {}), ...(p.cond !== undefined ? { cond: p.cond } : {}),
    ...(p.end === "off" || p.end === "lift" ? { end: p.end } : {}), by, at: now() });
  if (!n) return "bad";
  if (was && !n.on) lose(g);
  if (n.lock !== c.lock && c.ours && lockedWith(g) === c.lock) { unlock(g); n.ours = false; push(); }
  curses()[g] = n;
  fresh(g);
  const words = was && !n.on ? "switched off the curse on your " + slotName(g) : !was && n.on ? "switched on the curse on your " + slotName(g) : "changed the curse on your " + slotName(g);
  add(by, "curse", (by === me() ? words.replace(" your ", " your own ") : nameOf(by) + " " + words), true);
  tellThem(by, words);
  changed();
  return null;
}
export function liftCurse(by: number, g: string): CurseWhy | null {
  const w = canCurse(by);
  if (w) return w;
  if (!curses()[g]) return "nosuch";
  if (curses()[g].pun) return "punning";
  lose(g);
  delete curses()[g];
  add(by, "curse", (by === me() ? "lifted the curse on your own " : nameOf(by) + " lifted the curse on your ") + slotName(g), true);
  tellThem(by, "lifted the curse on your " + slotName(g));
  changed();
  return null;
}
// a brand's weld comes off with the brand (brand.ts), whoever holds the say just now; only the brander's own weld
export function unweld(g: string, by: number): boolean {
  const c = curses()[g];
  if (!c || c.by !== by) return false;
  lose(g); delete curses()[g]; changed();
  return true;
}
// a curse made, changed or lifted starts fresh (no rest left over from an old fight)
function fresh(g: string): void { delete tries[g]; delete restAt[g]; delete lastTry[g]; delete noLock[g]; }
// a curse lets go: the lock it put on comes off (what's worn stays)
function lose(g: string): void {
  fresh(g);
  const c = curses()[g];
  if (c && c.ours && c.lock && lockedWith(g) === c.lock) { unlock(g); push(); }
  if (c) c.ours = false;
}
export function what(c: Curse): string {
  const things = c.items.length ? c.items.map((s) => s.name).join(" or ") + (c.bare ? ", or bare" : "") : "kept bare";
  return things + (c.strict && c.items.length ? ", just as it is" : "") + (c.lock ? ", locked" : "");
}
export const whenWords = (c: Curse): string => condWords(c.cond) + (c.cond.until ? ", then " + (c.end === "lift" ? "lifted" : "switched off") : "");

// ── keepin' them ──
function told(g: string, text: string): void { const t = Date.now(); if (t - (toldAt[g] || 0) > 10000) { toldAt[g] = t; note("🪄 " + text); } }
// put it right; true if somethin' changed
function check(c: Curse, first?: boolean): boolean {
  const g = c.group, t = Date.now();
  if (t < (restAt[g] || 0)) return false;
  if (heldByPun(g)) return false;
  if (!met(c.cond)) { tries[g] = 0; return false; }
  const it = worn(g), sl = slotOf(g), bareOK = !sl || sl.bare;
  let act: "" | "add" | "swap" | "remove" | "update" | "lock" = "";
  let spec: Spec | undefined;
  if (!it) { if (!c.bare && c.items.length) { act = "add"; spec = c.items[0]; } }
  else {
    spec = c.items.find((s) => s.asset === it.Asset.Name);
    if (!spec) { if (!c.items.length) act = bareOK ? "remove" : ""; else if (!c.bare || !bareOK) { act = "swap"; spec = c.items[0]; } else act = "remove"; }
    else if (c.strict && !matches(g, spec, true)) act = "update";
    else if (c.lock && !lockedWith(g) && !noLock[g]) act = "lock";
  }
  if (!act) { tries[g] = 0; return false; }
  if (!first && t - (lastTry[g] || 0) < 1200) return false;
  lastTry[g] = t;
  if (!first) tries[g] = (tries[g] || 0) + 1;
  if (tries[g] > 4) { restAt[g] = t + 60000; tries[g] = 0; told(g, "The curse on your " + slotName(g) + " can't hold just now, and rests a minute."); return false; }
  const holder = c.by || me();
  if (act === "lock") { if (lockOn(g, c.lock, holder)) { c.ours = true; save(); } else noLock[g] = true; return !noLock[g]; }
  if (act === "remove") { takeOff(g); if (!first) bump("curseBack"); if (!first) told(g, "Your " + slotName(g) + " is cursed: that comes off."); return true; }
  if (act === "update" && spec) { restyle(g, spec); adopt(g, spec); if (!first) { bump("curseBack"); told(g, "Your " + slotName(g) + " is cursed: it's put back just as it was."); } save(); return true; }
  if (spec && wear(g, spec, "", holder)) {
    delete noLock[g];
    adopt(g, spec);
    if (c.lock) { if (lockOn(g, c.lock, holder)) c.ours = true; else noLock[g] = true; }
    if (!first) { bump("curseBack"); told(g, "Your " + slotName(g) + " is cursed: " + spec.name + " comes back."); }
    save();
    return true;
  }
  return false;
}
export function curseTick(): void {
  const P = W.Player as any;
  if (!P || !P.MemberNumber || !Array.isArray(P.Appearance)) return;
  let dirty = false;
  const t = now();
  for (const c of curseList()) {
    if (!c.on) continue;
    if (c.cond.until && t >= c.cond.until) {
      lose(c.group);
      if (c.end === "lift") delete curses()[c.group]; else { c.on = false; c.cond = { ...c.cond, until: 0 }; }
      add(0, "curse", "the curse on your " + slotName(c.group) + (c.end === "lift" ? " lifted" : " ran out") + ": its time was up", true);
      note("🪄 The curse on your " + slotName(c.group) + (c.end === "lift" ? " has lifted" : " has run out") + ".");
      changed();
      continue;
    }
    if (check(c)) dirty = true;
  }
  if (dirty) push();
}

// ── the safeword ──
export function curseSafeword(hard: boolean, from: "game" | "deed"): number {
  if (hard && from !== "game") return 0;
  let n = 0;
  for (const c of curseList()) if (c.on) { lose(c.group); c.on = false; n++; }
  if (n) { add(me(), "curse", (from === "game" ? "the game's safeword" : "your safeword") + " switched off " + n + " curse" + (n === 1 ? "" : "s"), true); changed(); }
  return n;
}

// ── somebody else's Deed asks ──
const theirs: Record<number, { at: number; curses: Curse[]; never: string[]; may: boolean; why: string }> = {};
const expect: Record<number, number> = {};
const expecting = (mn: number): boolean => !!expect[mn] && Date.now() - expect[mn] < 60000;
const sentAt: Record<number, number[]> = {};
const slow = (mn: number): boolean => { const t = Date.now(), l = (sentAt[mn] = (sentAt[mn] || []).filter((x) => t - x < 60000)); if (l.length >= 30) return true; l.push(t); return false; };
export const theirCurses = (mn: number) => theirs[mn] || null;
export const askCurses = (mn: number): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedCurseAsk", {}); };
export const askCurseDo = (mn: number, op: string, data: Record<string, unknown>): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedCurseDo", { op, ...data }); };
const viewFor = (mn: number): Record<string, unknown> => ({ curses: onlyTheirs(curseList(), mn, (c) => c.by === mn), never: st().curseNever.slice(), may: !canCurse(mn) });   // (a private Deed: only the curses they laid, private.ts)
export function onCurseMsg(m: Msg): boolean {
  const from = m.from;
  if (m.type === "deedCurseAsk") {
    if (!may(from, "view")) { sendTo(from, "deedCurseNo", { why: "view" }); return true; }
    sendTo(from, "deedCurse", viewFor(from));
    return true;
  }
  if (m.type === "deedCurseDo") {
    if (slow(from)) { sendTo(from, "deedCurseNo", { why: "slow" }); return true; }
    const op = String(m.op || ""), g = typeof m.group === "string" ? m.group : "", set = (m.set && typeof m.set === "object" ? m.set : {}) as CurseSet;
    const src = m.src && typeof m.src === "object" ? (m.src as Record<string, unknown>) : null;
    let why: CurseWhy | null = "bad";
    if ((op === "add" || op === "also") && src && src.from !== "worn") {
      const f = specFrom(src, g, from);
      why = !f.spec ? (canCurse(from) || f.why || "bad") : op === "add" ? addCurse(from, g, set, f.spec) : allowAlso(from, g, f.spec);
    }
    else if (op === "many") why = curseMany(from, cleanKinds(m.kinds), set, typeof m.code === "string" && m.code ? readOutfit(m.code).pieces : null, m.empty === true).why;
    else why = op === "add" ? addCurse(from, g, set) : op === "allow" ? allowWorn(from, g) : op === "set" ? setCurse(from, g, set) : op === "lift" ? liftCurse(from, g) : "bad";
    if (why) sendTo(from, "deedCurseNo", { why });
    if (may(from, "view")) sendTo(from, "deedCurse", viewFor(from));
    return true;
  }
  if (m.type === "deedCurse") {
    if (!expecting(from)) return true;
    const l = Array.isArray(m.curses) ? m.curses : [];
    const cs = l.slice(0, MAX).map((x) => (x && typeof x === "object" ? cleanCurse(String((x as Record<string, unknown>).group || ""), x) : null)).filter((x): x is Curse => !!x);
    const nv = (Array.isArray(m.never) ? m.never : []).filter((g): g is string => typeof g === "string" && GROUP.test(g)).slice(0, 200);
    theirs[from] = { at: now(), curses: cs, never: nv, may: m.may === true, why: theirs[from] ? theirs[from].why : "" };
    changed();
    return true;
  }
  if (m.type === "deedCurseNo") {
    if (!expecting(from)) return true;
    const why = typeof m.why === "string" ? m.why : "";
    const words = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : (CURSE_WHY as Record<string, string>)[why] || "Their Deed said no.";
    theirs[from] = { ...(theirs[from] || { at: now(), curses: [], never: [], may: false }), why: words };
    changed();
    return true;
  }
  return false;
}
export const cleanKinds = (v: unknown): PieceKind[] => { const l = (Array.isArray(v) ? v : []).filter((k): k is PieceKind => k === "item" || k === "cloth" || k === "body"); return l.length ? [...new Set(l)] : ["item"]; };
export function initCurses(): void { setInterval(curseTick, 1500); }
