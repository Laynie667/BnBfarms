/* WHAT'S IN THIS FILE (rules/punish.ts)
   PUNISHMENTS (Rule book, batch 5, BC+'s shape with the farm's own): what breakin' a rule brings.
   • A punishment is made once and named: gear put on you (taken from what you're wearin' there, or named), locked if
     it says, for so long; a rule forced on you for so long; lines to write (and, if it says, no talkin' out loud
     till they're written); or doses from the Dispensary (Laynie, Dec 25): one or more, given once, as a time-release
     capsule, on an IV drip (kept in you the whole time it runs), or by an auto-injector every so many minutes. Only
     ever if the one givin' it is on your Dispensary's own "who can dose you" list, and never a dose you've switched off.
   • Each rule says which of them breakin' it brings, after how many breaks in how many minutes, and what happens when
     it's broken again while one's runnin' (it starts over, gets longer, or nothin' more).
   • Those with the "Punish you" say-so make them, give them by hand, and lift them.
   • Gear's put back if it comes off (not forever: somethin' that keeps fightin' it rests a minute), and comes off when
     it's over unless it says to stay. A rule forced on is put back as it was after.
   • Your safeword ends them: outside hardcore all of them; in hardcore, lines and those that keep you from talkin', and
     the game's own safeword ends the gear ones too (it frees your body, and nothin' here puts it back).
   • (Laynie, Dec 25: "fully configurable like in bc plus and bcx", gear from crafts, outfit codes and LSCG.) Gear can
     come from a craft (the maker's list or the wearer's), an outfit code's piece, what's worn, or one named. Two more
     kinds: an OUTFIT (a whole one put on and held, off again after if it says) and a CURSE (an outfit put on and
     cursed, or everything worn of some sorts cursed, the bare slots too if it says; lifted when it ends). A rule
     forced on can carry its own settings. One made from a rule's page is pinned to that rule.
*/
import { W, me, isMember, nameOf, who, inRoom, here, type Mod } from "../game";
import { BOT, PROPRIETORS } from "../config";
import { st, save, changed } from "../store";
import { now } from "../clock";
import { add } from "../ledger";
import { note, oneLine } from "../text";
import { rankOf } from "../ladder";
import { may } from "../perms";
import { hardOn } from "../ring";
import { sendTo, type Msg } from "../wire";
import { dosing } from "../parts";
import { defOf, state, limitOf, whenBroken, memo, remember, handsOff, dealHolds, heldByDeal, cleanSettings, setRule, DEAL_ID } from "./engine";
import { addCheck, sayAsDeed, spoken } from "./speech";
import { cleanSpec, wear, takeOff, unlock, lockOn, worn, lockedWith, push, LOCKS, type Spec } from "./gear";
import { readOutfit, onlyKinds, wornOutfit, kindOf, specFrom, myCrafts, outfitWords, SRC_WHY, MAX_PIECES, MAX_OUTFIT, type Piece, type PieceKind } from "./outfit";
import { curseMany, liftPunCurses, cleanKinds } from "./curse";
import { bindPlan, dropBound, owedLonger, whenBound, onShift, plans as shiftPlans, KIND_WORD } from "../shifts";
import type { ShiftKind } from "../store";
import { onlyTheirs } from "../private";
import type { RuleState } from "./types";
import { bump } from "../tally";
import { ladder, stakeWords, houseStart, houseStop, MAX_ROUNDS, type Stake } from "../dice";   // a punishment's dice (Dec 26)

export type PunKind = "item" | "rule" | "lines" | "dose" | "krypto" | "outfit" | "curse" | "shift" | "dice";
const KINDS: PunKind[] = ["item", "rule", "lines", "dose", "krypto", "outfit", "curse", "shift", "dice"];
// SUPER DICE AS A PUNISHMENT (Dec 26; Laynie: "super dice as a variable punishment might be fun"): so many rounds against
// the house (dice.ts), each with what a round lost costs; over when the last round's played
export interface PunDice { rounds: number; stakes: Stake[]; hard?: boolean; }   // (hard: lose the match and every round's paid)
function cleanDice(v: unknown): PunDice | null {
  const x = v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  if (!x) return null;
  const rounds = int(x.rounds, 1, MAX_ROUNDS, 3);
  return { rounds, stakes: ladder(rounds, x.stakes, true, true), ...(x.hard === true ? { hard: true } : {}) };
}
// a shift owed (shifts.ts): as what, how long worked, dressed for it, its pauses, and whether leavin' early breaks "Keep your shifts"
export interface PunShift { kind: ShiftKind; dkind: string; mins: number; dress: boolean; pauses: number; early: boolean; }
const DRONE_KINDS = ["labour", "pony", "kennel", "sex", "breeding", "milking", "nugget"];
function cleanShift(v: unknown): PunShift | null {
  const x = v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  if (!x) return null;
  return { kind: x.kind === "hand" || x.kind === "drone" ? x.kind : "stock", dkind: DRONE_KINDS.includes(String(x.dkind)) ? String(x.dkind) : "labour",
    mins: int(x.mins, 15, 720, 60), dress: x.dress !== false, pauses: int(x.pauses, 0, 5, 1), early: x.early !== false };
}
export interface PunDef {
  id: string; name: string; kind: PunKind; mins: number; tell: boolean; by: number; at: number;
  group?: string; item?: Spec; lock?: string; off?: boolean;   // gear: where, what, its lock, and whether it comes off when it's over
  rule?: string; rset?: Record<string, unknown>;               // a rule forced on, and its own settings while it's forced (Dec 25: set like any rule)
  text?: string; count?: number; quiet?: boolean;              // lines: what, how many, and no talkin' out loud till they're written
  doses?: DoseOne[]; how?: DoseHow; every?: number;           // doses: the Dispensary's, how they're given, an injector's minutes
  pieces?: Piece[];                                            // an outfit: what goes on (held, with lock and off as gear's)
  kinds?: PieceKind[]; empty?: boolean; strict?: boolean;      // a curse: which sorts of slot, bare ones too, kept just as they are
  shift?: PunShift;                                            // a shift owed (mins: how long they've to work it; 0: till it's worked)
  dice?: PunDice;                                              // super dice against the house: its rounds, and what each one lost costs
  ct?: string;                                                 // one a Deed brought (deeds.ts): it goes when that Deed ends
}
export type DoseHow = "once" | "later" | "drip" | "shot";
// a dose of it: how strong, its pick (p, and what that's called), and how long each lasts (len, minutes; 0 = its own)
// a load can be addictive too (hook: the maker's own lines for what they'll think, maybe none: the Dispensary's hooked.js)
export interface DoseOne { id: string; name: string; strength: "whole" | "half" | "double" | "triple"; p?: string; pl?: string; len?: number; hook?: string[]; }
// how a load's measured (mL in the end): what the one makin' it picked
export const UNITS: Record<string, [number, string, string]> = { ml: [1, "mL", "mL"], l: [1000, "litre", "litres"], oz: [29.5735, "ounce", "ounces"], cup: [236.588, "cup", "cups"],
  pint: [473.176, "pint", "pints"], gal: [3785.41, "gallon", "gallons"] };
export const LOAD_MAX = 20000;   // (the most one hole takes, the Dispensary's own)
export function amountIn(ml: number, unit: string): string {
  const u = UNITS[unit] || UNITS.ml, q = Math.round((ml / u[0]) * 100) / 100;
  return (unit === "ml" || !UNITS[unit] ? Math.round(ml) + " mL" : String(q) + " " + (q === 1 ? u[1] : u[2]));
}
const cleanHook = (v: unknown): string[] | undefined => (v === true ? [] : Array.isArray(v) ? v.map((x) => oneLine(x, 160)).filter(Boolean).slice(0, 5) : undefined);
export const HOW_NAMES: Record<DoseHow, string> = { once: "given once", later: "a time-release capsule (it goes off 5 to 40 minutes on)", drip: "an IV drip (kept in the whole time)", shot: "an auto-injector" };
export interface Running {
  id: string; name: string; kind: PunKind; why: string; by: number; start: number; until: number;   // until 0: till it's lifted (or written)
  group?: string; item?: Spec; lock?: string; off?: boolean; was?: boolean; ours?: boolean;   // was: already worn when it started; ours: we locked it
  rule?: string; rset?: Record<string, unknown>; prior?: { on: boolean; enforce: boolean; log: boolean; set?: Record<string, unknown> };
  text?: string; count?: number; done?: number; quiet?: boolean;
  doses?: DoseOne[]; how?: DoseHow; every?: number; giver?: number; also?: number; last?: number; drip?: number; balked?: boolean;
  had?: string[]; locked?: string[];   // an outfit or a curse's: slots that had its piece on already, and those we locked
  dice?: PunDice & { r: number; won: number; lost: number };   // a punishment's dice: where the game stands
}
export const KIND_NAMES: Record<PunKind, string> = { item: "gear put on you", rule: "a rule forced on", lines: "lines to write", dose: "a dose (the Dispensary's)", krypto: "their kryptonite (the farm's)",
  outfit: "an outfit put on you", curse: "a curse laid on you", shift: "a shift owed", dice: "super dice against the house" };
const STRENGTHS = ["whole", "half", "double", "triple"] as const;
// a load (the Seed dose): "vulva=500", and ",ovi=1" for an ovipositor's (it leaves eggs)
export const LOAD_RE = /^(vulva|butt|mouth|both|every)=(\d{1,5})(,ovi=1)?$/;
const cleanHow = (v: unknown): DoseHow => (v === "later" || v === "drip" || v === "shot" ? v : "once");
function cleanDoses(list: unknown[]): DoseOne[] {
  const out: DoseOne[] = [];
  for (const raw of list.slice(0, 4)) {
    const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
    if (!o || typeof o.id !== "string" || !/^[a-z]{1,30}$/.test(o.id) || out.some((x) => x.id === o.id)) continue;
    const one: DoseOne = { id: o.id, name: oneLine(o.name || o.id, 40) || o.id, strength: STRENGTHS.includes(o.strength as never) ? (o.strength as DoseOne["strength"]) : "whole" };
    if (typeof o.p === "string" && (/^[a-z0-9]{1,12}$/.test(o.p) || LOAD_RE.test(o.p))) { one.p = o.p; one.pl = oneLine(o.pl || o.p, 60) || o.p; }
    const len = int(o.len, 0, 600, 0);
    if (len) one.len = len;
    const hook = o.id === "seed" ? cleanHook(o.hook) : undefined;
    if (hook) one.hook = hook;
    out.push(one);
  }
  return out;
}
const MAX_DEFS = 30, MAX_RUNNING = 20, MAX_HEAVY = 10;   // (heavy: those with a whole outfit in them)
const GROUP_RE = /^[A-Za-z0-9]{1,40}$/;
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((g): g is string => typeof g === "string" && GROUP_RE.test(g)).slice(0, MAX_PIECES) : []);
function cleanPieces(v: unknown): Piece[] {
  const out: Piece[] = [], seen = new Set<string>();
  let size = 0;
  for (const raw of (Array.isArray(v) ? v : []).slice(0, MAX_PIECES)) {
    const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null, s = x ? cleanSpec(x.item) : null;
    if (!x || !s || typeof x.group !== "string" || !GROUP_RE.test(x.group) || seen.has(x.group) || !["item", "cloth", "body"].includes(String(x.kind))) continue;
    size += JSON.stringify(s).length;
    if (size > MAX_OUTFIT) break;
    seen.add(x.group);
    out.push({ group: x.group, kind: x.kind as PieceKind, item: s });
  }
  return out;
}
const ID = /^p[a-z0-9]{1,12}$/;
const int = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
const defs = (): Record<string, PunDef> => st().pun as Record<string, PunDef>;
const running = (): Running[] => st().running as Running[];
export const punDefs = (): PunDef[] => Object.values(defs());
export const punRunning = (): Running[] => running().slice();
export const punOf = (id: string): PunDef | undefined => defs()[id];

// ── checkin' what was saved ──
function cleanDef(id: string, raw: unknown): PunDef | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || !ID.test(id)) return null;
  const kind = KINDS.includes(x.kind as PunKind) ? (x.kind as PunKind) : null;
  if (!kind) return null;
  const d: PunDef = { id, name: oneLine(x.name || KIND_NAMES[kind], 40) || KIND_NAMES[kind], kind, mins: int(x.mins, 0, 10080, 30), tell: x.tell === true, by: isMember(x.by) ? x.by : 0, at: int(x.at, 0, 4e12, 0) };
  if (typeof x.ct === "string" && DEAL_ID.test(x.ct)) d.ct = x.ct;
  if (kind === "item") {
    const s = cleanSpec(x.item);
    if (!s || typeof x.group !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(x.group)) return null;
    d.group = x.group; d.item = s; d.lock = LOCKS.some((l) => l.id === x.lock) ? String(x.lock) : ""; d.off = x.off !== false;
  }
  if (kind === "rule") { if (typeof x.rule !== "string" || !defOf(x.rule)) return null; d.rule = x.rule; if (x.rset && typeof x.rset === "object") d.rset = cleanSettings(x.rule, x.rset); }
  if (kind === "lines") { d.text = oneLine(x.text, 200); if (!d.text) return null; d.count = int(x.count, 1, 100, 10); d.quiet = x.quiet !== false; }
  if (kind === "outfit" || kind === "curse") {
    const pieces = cleanPieces(x.pieces);
    if (kind === "outfit" && !pieces.length) return null;
    if (pieces.length) d.pieces = pieces;
    d.lock = LOCKS.some((l) => l.id === x.lock) ? String(x.lock) : ""; d.off = x.off !== false;
    if (kind === "curse") { d.kinds = cleanKinds(x.kinds); d.empty = x.empty === true && !pieces.length; d.strict = x.strict !== false; }
  }
  if (kind === "shift") { const s = cleanShift(x.shift); if (!s) return null; d.shift = s; }
  if (kind === "dice") { const dc = cleanDice(x.dice); if (!dc) return null; d.dice = dc; d.mins = 0; }
  if (kind === "krypto") d.mins = int(x.mins, KRYPTO_MIN, KRYPTO_MAX, KRYPTO_MIN);
  if (kind === "dose") {
    // (0.9.0 kept one dose as dose/doseName/strength)
    const list = Array.isArray(x.doses) ? x.doses : typeof x.dose === "string" ? [{ id: x.dose, name: x.doseName, strength: x.strength }] : [];
    const doses = cleanDoses(list);
    if (!doses.length) return null;
    d.doses = doses; d.how = cleanHow(x.how); d.every = int(x.every, 5, 240, 30);
    if (d.how === "once" || d.how === "later") d.mins = 0; else if (!(typeof x.mins === "number")) d.mins = 30;
  }
  return d;
}
function cleanRunning(raw: unknown): Running | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || typeof x.id !== "string" || !ID.test(x.id)) return null;
  const kind = KINDS.includes(x.kind as PunKind) && x.kind !== "krypto" ? (x.kind as PunKind) : null;
  if (!kind) return null;
  const r: Running = { id: x.id, name: oneLine(x.name, 40) || KIND_NAMES[kind], kind, why: typeof x.why === "string" && defOf(x.why) ? x.why : "", by: isMember(x.by) ? x.by : 0, start: int(x.start, 0, 4e12, 0), until: int(x.until, 0, 4e12, 0) };
  if (kind === "item") {
    const s = cleanSpec(x.item);
    if (!s || typeof x.group !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(x.group)) return null;
    Object.assign(r, { group: x.group, item: s, lock: LOCKS.some((l) => l.id === x.lock) ? String(x.lock) : "", off: x.off !== false, was: x.was === true, ours: x.ours === true });
  }
  if (kind === "rule") {
    if (typeof x.rule !== "string" || !defOf(x.rule)) return null;
    r.rule = x.rule;
    if (x.rset && typeof x.rset === "object") r.rset = cleanSettings(x.rule, x.rset);
    const p = x.prior && typeof x.prior === "object" ? (x.prior as Record<string, unknown>) : {};
    r.prior = { on: p.on === true, enforce: p.enforce !== false, log: p.log !== false };
    if (p.set && typeof p.set === "object") r.prior.set = cleanSettings(x.rule, p.set);
  }
  if (kind === "lines") { r.text = oneLine(x.text, 200); if (!r.text) return null; r.count = int(x.count, 1, 100, 10); r.done = int(x.done, 0, 100, 0); r.quiet = x.quiet !== false; }
  if (kind === "outfit" || kind === "curse") Object.assign(r, { lock: LOCKS.some((l) => l.id === x.lock) ? String(x.lock) : "", off: x.off !== false, had: strs(x.had), locked: strs(x.locked) });
  if (kind === "dose") {
    const doses = cleanDoses(Array.isArray(x.doses) ? x.doses : []), how = cleanHow(x.how);
    if (!doses.length || (how !== "drip" && how !== "shot")) return null;
    Object.assign(r, { doses, how, every: int(x.every, 5, 240, 30), giver: isMember(x.giver) ? x.giver : 0, also: isMember(x.also) ? x.also : 0, last: int(x.last, 0, 4e12, 0), drip: 0, balked: x.balked === true });
  }
  if (kind === "dice") {
    const dc = cleanDice(x.dice), p = x.dice && typeof x.dice === "object" ? (x.dice as Record<string, unknown>) : {};
    if (!dc) return null;
    r.dice = { ...dc, r: int(p.r, 1, dc.rounds, 1), won: int(p.won, 0, dc.rounds, 0), lost: int(p.lost, 0, dc.rounds, 0) };
  }
  return r;
}
export function cleanPunish(): void {
  const S = st(), d: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(S.pun)) { const c = cleanDef(k, v); if (c) d[k] = c; }
  S.pun = d;
  S.running = (S.running || []).map(cleanRunning).filter((x): x is Running => !!x);
}

// ── who may ──
export type PunWhy = "nosay" | "locked" | "yours" | "nosuch" | "full" | "bad" | "empty" | "unknown" | "never" | "limited" | "nodisp" | "nodose" | "who" | "dosefail" | "instant" | "nokrypto" | "contract"
  | "nocraft" | "nocode" | "heavy";
export const PUN_WHY: Record<PunWhy, string> = {
  nosay: "You don't have the say for that.", locked: "Not while you're in hardcore: your keyholders hold the say.", yours: "You've given that say away.",
  nosuch: "There's no such punishment.", full: "That's as many as there can be.", bad: "That doesn't make a punishment.", empty: "There's nothin' worn there to take.",
  unknown: "The game doesn't know that thing in that slot.", nodisp: "That needs the Dispensary (0.34.0 or newer).", nodose: "The Dispensary has no dose by that name.",
  who: "They're not on the Dispensary's list of who may dose them.", dosefail: "The Dispensary didn't give it: that dose is switched off, or wouldn't take.",
  instant: "That dose is all at once: it can't go on a drip.",
  nokrypto: "Only the farm's proprietors have a kryptonite.",
  contract: "A Deed brought that one: it goes when the Deed ends.", nocraft: SRC_WHY.nocraft, nocode: SRC_WHY.nocode,
  heavy: "That's as many whole outfits as a Deed keeps: drop one first.", never: "That rule's one of their limits: nobody puts it on them.", limited: "That rule's marked limited: it needs the say-so for limited rules.",
};
export function canPun(by: number): PunWhy | null {
  const r = rankOf(by);
  if (r === "blocked") return "nosay";
  if (r === "self" && hardOn()) return "locked";
  if (r === "self" && handsOff()) return "yours";
  if (!may(by, "punish")) return r === "self" ? "yours" : "nosay";
  return null;
}
const newId = (): string => { let id = ""; do id = "p" + Math.random().toString(36).slice(2, 9); while (defs()[id]); return id; };

// ── makin', changin', droppin' ──
export interface PunMake { dice?: unknown; shift?: unknown; craft?: unknown; ci?: unknown; cn?: unknown; code?: unknown; kinds?: unknown; empty?: unknown; strict?: unknown;
  kind?: unknown; name?: unknown; mins?: unknown; tell?: unknown; group?: unknown; from?: unknown; asset?: unknown; lock?: unknown; off?: unknown; rule?: unknown; rset?: unknown; text?: unknown; count?: unknown; quiet?: unknown; doses?: unknown; how?: unknown; every?: unknown; dose?: unknown; strength?: unknown; }
export function makePun(by: number, m: PunMake): { why: PunWhy | null; id: string } {
  const w = canPun(by);
  if (w) return { why: w, id: "" };
  return putPun(by, m, "");
}
// (a Deed's own punishments come in here when it's signed: signin' it was the say-so. ct: the Deed's id)
export function putPun(by: number, m: PunMake, ct: string): { why: PunWhy | null; id: string } {
  if (Object.keys(defs()).length >= MAX_DEFS + (ct ? 12 : 0)) return { why: "full", id: "" };
  const kind = KINDS.includes(m.kind as PunKind) ? (m.kind as PunKind) : null;
  if (!kind) return { why: "bad", id: "" };
  if (kind === "krypto" && !PROPRIETORS.includes(me())) return { why: "nokrypto", id: "" };   // (the farm keeps a kryptonite only for its proprietors)
  const raw: Record<string, unknown> = { kind, name: m.name, mins: m.mins, tell: m.tell === true, by, at: now() };
  const src = { from: m.from, asset: m.asset, craft: m.craft, ci: m.ci, cn: m.cn, code: m.code };
  if (kind === "item") {
    const g = typeof m.group === "string" ? m.group : "";
    if (!GROUP_RE.test(g)) return { why: "bad", id: "" };
    const f = specFrom(src, g, by);
    if (!f.spec) return { why: f.why || "bad", id: "" };
    Object.assign(raw, { group: g, item: f.spec, lock: m.lock, off: m.off !== false });
  }
  if (kind === "outfit" || kind === "curse") {
    const kinds = cleanKinds(m.kinds), g = typeof m.group === "string" ? m.group : "";
    let pieces: Piece[] = [];
    if (m.from === "code") { pieces = onlyKinds(readOutfit(m.code).pieces, kinds); if (!pieces.length) return { why: "nocode", id: "" }; }
    else if (m.from === "worn" && kind === "outfit") { pieces = wornOutfit(kinds); if (!pieces.length) return { why: "empty", id: "" }; }
    else if (kind === "curse" && (m.from === "craft" || m.from === "theirs" || m.from === "named") && GROUP_RE.test(g)) {
      const f = specFrom(src, g, by), k = kindOf(g);
      if (!f.spec || !k) return { why: f.why || "bad", id: "" };
      pieces = [{ group: g, kind: k, item: f.spec }];
    }
    else if (kind === "outfit") return { why: "bad", id: "" };
    if (pieces.length > 1 && punDefs().filter((d) => d.pieces && d.pieces.length > 1).length >= MAX_HEAVY) return { why: "heavy", id: "" };
    Object.assign(raw, { pieces, kinds: kind === "curse" ? (pieces.length ? [...new Set(pieces.map((p) => p.kind))] : kinds) : undefined, empty: m.empty === true, strict: m.strict !== false, lock: m.lock, off: m.off !== false });
  }
  if (kind === "rule") {
    const r = typeof m.rule === "string" ? m.rule : "";
    if (!defOf(r)) return { why: "bad", id: "" };
    if (limitOf(r) === "never") return { why: "never", id: "" };
    if (limitOf(r) === "limited" && !ct && !may(by, "rules.limited")) return { why: "limited", id: "" };   // (a Deed's: signin' it was the say)
    raw.rule = r;
    if (m.rset && typeof m.rset === "object") raw.rset = m.rset;
  }
  if (kind === "lines") Object.assign(raw, { text: m.text, count: m.count, quiet: m.quiet !== false });
  if (kind === "shift") { const s = cleanShift(m.shift); if (!s) return { why: "bad", id: "" }; raw.shift = s; }
  if (kind === "dice") { const dc = cleanDice(m.dice); if (!dc) return { why: "bad", id: "" }; raw.dice = dc; }
  if (kind === "dose") {
    const D = dosing();
    if (!D) return { why: "nodisp", id: "" };
    const book = D.book!(), want = Array.isArray(m.doses) ? m.doses.slice(0, 4) : m.dose ? [{ id: m.dose, strength: m.strength }] : [];
    const list: Record<string, unknown>[] = [];
    for (const w of want) {
      const o = w && typeof w === "object" ? (w as Record<string, unknown>) : {}, q = String(o.id || "").toLowerCase().trim();
      if (!q) continue;
      const b = book.find((x) => x.id === q || x.label.toLowerCase() === q);
      if (!b) return { why: "nodose", id: "" };
      // (its pick only from what the Dispensary offers for it; a length only for one that lasts)
      let c = (b.choices || []).find((x) => x.v && x.v === String(o.p || ""));
      const lm = b.load ? LOAD_RE.exec(String(o.p || "")) : null;
      if (lm && b.load && Number(lm[2]) >= 1 && Number(lm[2]) <= LOAD_MAX) {
        const hw = (b.load.holes.find((x) => x.v === lm[1]) || { label: lm[1] }).label, aw = amountIn(Number(lm[2]), String(o.lu || "ml"));
        c = { v: String(o.p), label: aw + " in " + (lm[1] === "every" ? "" : "the ") + hw + (lm[3] ? ", an ovipositor's (eggs)" : "") };
      }
      list.push({ id: b.id, name: b.label, strength: o.strength, p: c ? c.v : undefined, pl: c ? c.label : undefined, len: b.instant || b.lscg ? 0 : o.len, hook: b.load ? o.hook : undefined });
    }
    if (!list.length) return { why: "nodose", id: "" };
    const how = cleanHow(m.how);
    if (how === "drip" && list.some((x) => (book.find((b) => b.id === x.id) || { instant: false }).instant)) return { why: "instant", id: "" };
    // the one makin' it has to be on the Dispensary's list too (you always may, for yourself)
    if (by !== me() && !D.mayDose!(by)) return { why: "who", id: "" };
    Object.assign(raw, { doses: list, how, every: m.every });
  }
  if (ct) raw.ct = ct;
  const id = newId(), d = cleanDef(id, raw);
  if (!d) return { why: "bad", id: "" };
  defs()[id] = d;
  if (ct) { changed(); return { why: null, id }; }
  add(by, "pun", (by === me() ? "made" : nameOf(by) + " made") + " the punishment \u201c" + d.name + "\u201d (" + summary(d) + ")", true);
  if (by !== me()) note("⚖️ " + who(by) + " made a punishment for you: \u201c" + d.name + "\u201d (" + summary(d) + ").");
  changed();
  return { why: null, id };
}
export function dropPun(by: number, id: string): PunWhy | null {
  const w = canPun(by);
  if (w) return w;
  const d = defs()[id];
  if (!d) return "nosuch";
  if (dealHolds(d.ct)) return "contract";
  // (an outfit or a curse that's on: it ends first, since what it holds is kept with it)
  if ((d.kind === "outfit" || d.kind === "curse" || d.kind === "shift") && running().some((r) => r.id === id)) endPun(id, "lifted", by);
  delete defs()[id];
  for (const s of Object.values(st().rules) as RuleState[]) if (s.pun && s.pun.ids.includes(id)) s.pun.ids = s.pun.ids.filter((x) => x !== id);
  add(by, "pun", (by === me() ? "dropped" : nameOf(by) + " dropped") + " the punishment \u201c" + d.name + "\u201d", true);
  changed();
  return null;
}
export const mins = (n: number): string => (n <= 0 ? "till it's lifted" : n < 60 ? n + " min" : Math.floor(n / 60) + " h" + (n % 60 ? " " + (n % 60) + " min" : ""));
export function summary(d: PunDef | Running): string {
  const len = "mins" in d ? (d.kind === "lines" && d.mins <= 0 ? "" : ", " + mins(d.mins)) : "";
  if (d.kind === "item") return (d.item ? d.item.name : "gear") + " on you" + (d.lock ? ", locked" : "") + len;
  if (d.kind === "rule") { const r = d.rule ? defOf(d.rule) : undefined; return "\u201c" + (r ? r.name : "a rule") + "\u201d forced on" + (d.rset && Object.keys(d.rset).length ? ", set its own way" : "") + len; }
  if (d.kind === "krypto") return "their kryptonite, from the farm's books" + len;
  if (d.kind === "shift") {
    const own = defs()[d.id], sh = (d as PunDef).shift || (own && own.shift), dm = "mins" in d ? (d as PunDef).mins : 0;
    return "a " + (sh ? mins(sh.mins) : "") + " shift as " + (sh ? KIND_WORD[sh.kind] + (sh.kind === "drone" ? " (" + sh.dkind + ")" : "") : "livestock") + " owed"
      + (sh && sh.dress && sh.kind !== "drone" ? ", dressed for it" : "") + (dm > 0 ? ", to be worked within " + mins(dm) : ", till it's worked");
  }
  if (d.kind === "dice") {
    const dc = (d as PunDef).dice || (defs()[d.id] || {}).dice;
    if (!dc) return "super dice against the house";
    const all = dc.stakes.map(stakeWords), same = all.every((w) => w === all[0]);
    return dc.rounds + " round" + (dc.rounds === 1 ? "" : "s") + " of super dice against the house" + (dc.hard ? ", hard mode; lose the match and every round costs " : "; a round lost costs ") + (same ? all[0] : all.map((w, i) => "round " + (i + 1) + ": " + w).join("; "));
  }
  if (d.kind === "outfit" || d.kind === "curse") {
    const own = defs()[d.id], pd = (d as PunDef).pieces || (own && own.pieces) || [], dd = (d as PunDef).kinds ? (d as PunDef) : own || (d as PunDef);
    const lk = d.lock ? ", locked" : "";
    if (d.kind === "outfit") return "an outfit on you (" + outfitWords(pd) + ")" + lk + len;
    if (pd.length === 1) return pd[0].item.name + " put on you and cursed" + lk + len;
    if (pd.length) return "an outfit put on you and cursed (" + outfitWords(pd) + ")" + lk + len;
    const ks = (dd.kinds || ["item"]).map((k) => (k === "item" ? "restraints" : k === "cloth" ? "clothes" : "the body's own")).join(" and ");
    return "the " + ks + " you're wearin' cursed" + (dd.empty ? ", the bare slots kept bare" : "") + lk + len;
  }
  if (d.kind === "dose") {
    const dm = "mins" in d ? (d as PunDef).mins : -1, run = dm > 0 ? ", for " + mins(dm) : dm === 0 ? ", till it's lifted" : "";
    const x = d as PunDef & Running, list = (x.doses || []).map((o) => "a " + (o.strength !== "whole" ? o.strength + " " : "") + "dose of " + o.name + (o.pl || o.len || o.hook ? " (" + [o.pl, o.len ? mins(o.len) + " a dose" : "", o.hook ? "addictive" + (o.hook.length ? ", with " + o.hook.length + " line" + (o.hook.length === 1 ? "" : "s") + " of theirs" : "") : ""].filter(Boolean).join(", ") + ")" : ""));
    const words = list.length > 1 ? list.slice(0, -1).join(", ") + " and " + list[list.length - 1] : list[0] || "a dose";
    return words + (x.how === "later" ? ", time-release" : x.how === "drip" ? ", on an IV drip" + run : x.how === "shot" ? ", by an auto-injector every " + (x.every || 30) + " min" + run : "");
  }
  return (d.count || 0) + " lines" + (d.quiet ? ", quiet till they're written" : "") + len;
}

// ── startin' and endin' ──
function tellRoom(text: string): void {
  if (!inRoom() || typeof W.ServerSend !== "function") return;
  sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
}
const myNick = (): string => { const P = W.Player as any; return (P && (P.Nickname || P.Name)) || "Somebody"; };
const forcing = (rule: string, but?: Running): boolean => running().some((r) => r !== but && r.kind === "rule" && r.rule === rule);
// (rset: the punishment's own settings for it, laid over the rule's while it's forced)
function forceOn(rule: string, rset?: Record<string, unknown>): void {
  const d = defOf(rule), cur = state(rule);
  if (!d || limitOf(rule) === "never") return;
  const set = rset ? { ...cur.set, ...rset } : cur.set;
  if (cur.on && (cur.enforce || !d.canEnforce) && (cur.log || !d.canLog) && JSON.stringify(set) === JSON.stringify(cur.set)) return;
  st().rules[rule] = { ...cur, on: true, enforce: d.canEnforce ? true : cur.enforce, log: d.canLog ? true : cur.log, set: { ...set }, cond: { ...cur.cond }, pun: { ...cur.pun, ids: cur.pun.ids.slice() } };
  save();
}
// start one (or, as the rule says, start it over, add its time, or leave it be)
export function startPun(id: string, why: string, again: "restart" | "stack" | "ignore", by: number): string {
  const d = defs()[id];
  if (!d) return "";
  const t = now(), len = d.mins > 0 ? d.mins * 60000 : 0;
  if (d.kind === "dose" && (d.how === "once" || d.how === "later" || !d.how)) return giveDose(d, why, again, by);
  if (d.kind === "krypto") return giveKrypto(d, why, by);
  const had = running().find((r) => r.id === id);
  if (had) {
    if (had.kind === "shift" && d.shift && again !== "ignore") {
      owedLonger(id, d.shift.mins, again === "restart");
      if (had.until && len) had.until = again === "restart" ? t + len : had.until + len;
      had.why = why || had.why;
      save(); changed();
      return "\u201c" + d.name + "\u201d " + (again === "restart" ? "owed over again: " + mins(d.shift.mins) : "owed longer: " + mins(d.shift.mins) + " more");
    }
    if (again === "ignore" || !had.until || !len || had.kind === "lines") return "";
    had.until = again === "restart" ? t + len : had.until + len;
    had.why = why || had.why;
    save(); changed();
    return "\u201c" + d.name + "\u201d " + (again === "restart" ? "started over: " + mins(d.mins) : "made longer by " + mins(d.mins));
  }
  if (running().length >= MAX_RUNNING) return "";
  const r: Running = { id, name: d.name, kind: d.kind, why, by, start: t, until: len ? t + len : 0 };
  if (d.kind === "item") {
    if (!d.group || !d.item) return "";
    const it = worn(d.group);
    Object.assign(r, { group: d.group, item: JSON.parse(JSON.stringify(d.item)), lock: d.lock || "", off: d.off !== false, was: !!it && it.Asset.Name === d.item.asset, ours: false });
  }
  if (d.kind === "rule") {
    if (!d.rule || limitOf(d.rule) === "never") return "";
    const other = running().find((x) => x.kind === "rule" && x.rule === d.rule), cur = state(d.rule);
    r.rule = d.rule;
    if (d.rset) r.rset = { ...d.rset };
    r.prior = other && other.prior ? { ...other.prior } : { on: !!st().rules[d.rule] && cur.on, enforce: cur.enforce, log: cur.log, set: { ...cur.set } };
    forceOn(d.rule, r.rset);
  }
  if (d.kind === "lines") Object.assign(r, { text: d.text, count: d.count, done: 0, quiet: d.quiet !== false });
  if (d.kind === "outfit") {
    if (!d.pieces || !d.pieces.length) return "";
    Object.assign(r, { lock: d.lock || "", off: d.off !== false, had: d.pieces.filter((p) => { const it = worn(p.group); return !!it && it.Asset.Name === p.item.asset; }).map((p) => p.group), locked: [] });
  }
  if (d.kind === "curse") {
    const ps = d.pieces && d.pieces.length ? d.pieces : null;
    Object.assign(r, { lock: d.lock || "", off: d.off !== false, had: (ps || []).filter((p) => { const it = worn(p.group); return !!it && it.Asset.Name === p.item.asset; }).map((p) => p.group), locked: [] });
    const c = curseMany(by || d.by || me(), d.kinds || ["item"], { strict: d.strict !== false, lock: d.lock || "", end: "lift" }, ps, !!d.empty, id);
    if (!c.n) { note("\u2696\ufe0f \u201c" + d.name + "\u201d: there was nothin' to curse."); return ""; }
  }
  if (d.kind === "shift") {
    if (!d.shift) return "";
    const w = bindPlan({ pun: id }, { kind: d.shift.kind, dkind: d.shift.dkind, name: d.name, mins: d.shift.mins, pauses: d.shift.pauses, early: d.shift.early, dress: d.shift.dress }, by || d.by || me());
    if (w) { note("\u2696\ufe0f \u201c" + d.name + "\u201d: " + w); return ""; }
  }
  if (d.kind === "dose") {
    if (!dosing()) { doseWhy = "nodisp"; note("⚖️ \u201c" + d.name + "\u201d is a dose, and the Dispensary isn't here to give it."); return ""; }
    Object.assign(r, { doses: (d.doses || []).map((o) => ({ ...o })), how: d.how, every: d.every || 30, giver: by || d.by || me(), also: why && st().rules[why] ? (st().rules[why] as RuleState).by : 0, last: 0, drip: 0, balked: false });
    // the first of it goes in now: if none of it would, it doesn't start
    if (!doseNow(r, true)) return "";
  }
  if (d.kind === "dice") { if (!d.dice) return ""; r.dice = { ...d.dice, r: 1, won: 0, lost: 0 }; }
  running().push(r);
  if (d.kind === "item") { enforceItem(r, true); push(); }
  if (d.kind === "outfit") { holdOutfit(r, true); push(); }
  bump("pun");
  add(by || me(), "pun", "punished: \u201c" + d.name + "\u201d (" + summary(d) + ")" + (why ? " for breakin' \u201c" + (defOf(why) || { name: why }).name + "\u201d" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
  if (d.tell) tellRoom(myNick() + (why ? " broke \u201c" + (defOf(why) || { name: why }).name + "\u201d and is punished: " : " is punished: ") + d.name + " ("
    + (d.kind === "lines" ? (d.count || 0) + " lines" : d.kind === "shift" && d.shift ? "a " + mins(d.shift.mins) + " shift" : d.kind === "dice" && d.dice ? d.dice.rounds + " rounds of super dice against the house" : mins(d.mins)) + ").");
  if (d.kind === "dice" && r.dice) { try { houseStart(id, by || d.by || me(), d.name, r.dice.rounds, r.dice.stakes, undefined, r.dice.hard); } catch (e) { console.warn("[Deed] dice:", e); } }
  if (d.kind === "shift" && !onShift()) note("\ud83d\udd70\ufe0f You owe a shift: it clocks you in by itself the next time you're on the farm (or clock in on your Shifts page).");
  changed();
  return "\u201c" + d.name + "\u201d (" + summary(d) + ")";
}
// doses: given at once (or as a time-release capsule), on the Dispensary's own clock (nothin' runs here); only if the
// giver's on its list. An IV drip and an auto-injector run here, and give theirs through doseNow.
const DOSE_WHY: Record<string, string> = { who: "they're not on your list of who can dose you", off: "you've that one switched off", lscg: "LSCG's own wouldn't take",
  nolscg: "that one needs LSCG", unknown: "it has no dose by that name", none: "no dose was named", instant: "that one's all at once", full: "too many capsules waitin' already" };
let doseWhy = "";
function rememberDose(id: string): void {
  const t = now(), kept = String(memo("punDoses") || "").split(",").filter((x) => { const [i, at] = x.split(":"); return i && i !== id && t - Number(at) < 48 * 3600000; });
  remember("punDoses", [...kept, id + ":" + t].join(","));
}
// give each dose of it once (how: once | later | drip); the names of those that went in
function giveEach(name: string, doses: DoseOne[], how: "once" | "later" | "drip", giver: number, also: number, tellWhy: boolean): string[] {
  const D = dosing();
  if (!D) { doseWhy = "nodisp"; if (tellWhy) note("⚖️ \u201c" + name + "\u201d is a dose, and the Dispensary isn't here to give it."); return []; }
  const got: string[] = [], why: string[] = [];
  for (const o of doses) {
    const r = D.dose!(o.id, o.strength, giver, also, how, { p: o.p, mins: how === "drip" ? 0 : o.len || 0, hook: o.hook });
    if (r.ok) { got.push(o.name); rememberDose(o.id); } else { doseWhy = r.why || "fail"; why.push(o.name + ": " + (DOSE_WHY[r.why] || "it didn't take")); }
  }
  if (why.length && tellWhy) note("⚖️ \u201c" + name + "\u201d: the Dispensary didn't give " + why.join("; ") + ".");
  return got;
}
function giveDose(d: PunDef, why: string, again: "restart" | "stack" | "ignore", by: number): string {
  doseWhy = "";
  const giver = by || d.by || me(), also = why && st().rules[why] ? (st().rules[why] as RuleState).by : 0, FD = W.FarmhandDispensary;
  const doses = (d.doses || []).filter((o) => !(again === "ignore" && FD && typeof FD.active === "function" && FD.active(o.id)));
  if (!doses.length) return "";
  const got = giveEach(d.name, doses, d.how === "later" ? "later" : "once", giver, also, true);
  if (!got.length) return "";
  bump("pun");
  add(by || me(), "pun", "punished: \u201c" + d.name + "\u201d (" + summary(d) + ")" + (why ? " for breakin' \u201c" + (defOf(why) || { name: why }).name + "\u201d" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
  if (d.tell) tellRoom(myNick() + (why ? " broke \u201c" + (defOf(why) || { name: why }).name + "\u201d and is punished: " : " is punished: ") + d.name + ".");
  changed();
  return "\u201c" + d.name + "\u201d (" + summary(d) + ")";
}
// THEIR KRYPTONITE (Dec 25, Laynie: "you can add my kryptonite to it"): the farm girl keeps the word and the clock;
// your Deed only asks her (deedKrypto), from your own account, so it's yours alone to ask for. Not with her: it waits
// till you are (a day at most). She says how it went (deedKryptoOk). Your safeword (outside hardcore) ends it.
export const KRYPTO_MIN = 30, KRYPTO_MAX = 240;
const KRYPTO_KEEP = 24 * 3600000;
let kryptoAsked = 0;
function kryptoOwed(): { mins: number; by: number; at: number; name: string } | null {
  try { const o = JSON.parse(String(memo("kryptoOwed") || "null")); return o && typeof o === "object" && now() - Number(o.at) < KRYPTO_KEEP ? o : null; } catch (e) { return null; }
}
function sendKrypto(): boolean {
  const o = kryptoOwed();
  if (!o || !here(BOT) || Date.now() - kryptoAsked < 60000) return false;
  kryptoAsked = Date.now();
  remember("kryptoAt", String(now()));
  return sendTo(BOT, "deedKrypto", { id: String(o.at).slice(-12), mins: o.mins, by: o.by });
}
function giveKrypto(d: PunDef, why: string, by: number): string {
  remember("kryptoOwed", JSON.stringify({ mins: d.mins, by: by || d.by || me(), at: now(), name: d.name }));
  kryptoAsked = 0;
  const sent = sendKrypto();
  bump("pun");
  add(by || me(), "pun", "punished: \u201c" + d.name + "\u201d (" + summary(d) + ")" + (why ? " for breakin' \u201c" + (defOf(why) || { name: why }).name + "\u201d" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
  if (!sent) note("⚖️ \u201c" + d.name + "\u201d: your kryptonite. It finds you the next time you're with the farm girl (within a day).");
  changed();
  return "\u201c" + d.name + "\u201d (" + summary(d) + ")";
}
// the farm girl's answer
function onKryptoOk(m: Msg): boolean {
  if (m.from !== BOT || m.type !== "deedKryptoOk") return false;
  if (m.ended === true) return true;
  const o = kryptoOwed();
  remember("kryptoOwed", undefined);
  if (m.ok === true) note("💥 \u201c" + (o ? o.name : "Your punishment") + "\u201d: your kryptonite's in you" + (o ? ", " + mins(o.mins) : "") + ".");
  else note("⚖️ \u201c" + (o ? o.name : "Your punishment") + "\u201d: " + (m.why === "safe" ? "your safeword's holdin' your kryptonite off for now." : "the farm has no kryptonite of yours on its books, so nothin' happens.") );
  return true;
}
// a drip or an injector that's runnin': its doses when they're due (a drip every minute, the Dispensary keeps it
// topped up; an injector every so many minutes). True if any went in.
function doseNow(r: Running, first?: boolean): boolean {
  const t = Date.now(), doses = r.doses || [], D = dosing();
  // the Dispensary's own safeword since its last dose: it comes out too
  if (!first && D && D.safeAt && D.safeAt() > (r.how === "drip" ? r.drip || 0 : r.last || 0)) {
    endPun(r.id, "safeword", me());
    note("🛑 Your Dispensary's safeword: \u201c" + r.name + "\u201d is out of you.");
    return false;
  }
  if (r.how === "drip") {
    if (!first && t - (r.drip || 0) < 60000) return false;
    r.drip = t;
    const got = giveEach(r.name, doses, "drip", r.giver || me(), r.also || 0, first || !r.balked);
    r.balked = !got.length;
    return got.length > 0;
  }
  if (!first && t - (r.last || 0) < (r.every || 30) * 60000) return false;
  r.last = t;
  const got = giveEach(r.name, doses, "once", r.giver || me(), r.also || 0, first || !r.balked);
  r.balked = !got.length;
  if (got.length && !first) { note("💉 The injector gives you " + got.join(" and ") + " (\u201c" + r.name + "\u201d)."); save(); }
  return got.length > 0;
}
export function endPun(id: string, how: "over" | "lifted" | "written" | "safeword" | "worked" | "missed", by: number): boolean {
  const i = running().findIndex((r) => r.id === id);
  if (i < 0) return false;
  const r = running().splice(i, 1)[0];
  for (const k of Object.keys(tries)) if (k === id || k.startsWith(id + "|")) delete tries[k];
  for (const k of Object.keys(restAt)) if (k === id || k.startsWith(id + "|")) delete restAt[k];
  for (const k of Object.keys(noLock)) if (k === id || k.startsWith(id + "|")) delete noLock[k];
  if (r.kind === "rule" && r.rule && r.prior && !forcing(r.rule, r) && defOf(r.rule) && !heldByDeal(r.rule)) {
    const cur = state(r.rule);
    st().rules[r.rule] = { ...cur, on: r.prior.on, enforce: r.prior.enforce, log: r.prior.log, set: { ...(r.prior.set || cur.set) }, cond: { ...cur.cond }, pun: { ...cur.pun, ids: cur.pun.ids.slice() } };
  }
  // gear: off again if it wasn't on before (and the lock's still ours), else just our lock off; somebody else's lock is left be
  if (r.kind === "item" && r.group && r.item) {
    const it = worn(r.group), lk = lockedWith(r.group), mine = !lk || (r.ours && lk === r.lock);
    if (it && it.Asset.Name === r.item.asset && mine) {
      if (r.off !== false && !r.was && !running().some((x) => x.kind === "item" && x.group === r.group)) takeOff(r.group);
      else if (lk && r.ours) unlock(r.group);
      push();
    }
  }
  // an outfit, or a curse's: its curses lift; each piece off again if it wasn't on before (and no lock but ours), else just our lock off
  if (r.kind === "outfit" || r.kind === "curse") {
    if (r.kind === "curse") liftPunCurses(r.id);
    let any = false;
    for (const pc of piecesOf(r)) {
      const g = pc.group, it = worn(g), lk = lockedWith(g), ours = (r.locked || []).includes(g);
      if (!it || it.Asset.Name !== pc.item.asset || (lk && !(ours && lk === r.lock))) continue;
      if (r.off !== false && !(r.had || []).includes(g) && !running().some((x) => holds(x, g))) takeOff(g);
      else if (lk && ours) unlock(g);
      any = true;
    }
    if (any || r.kind === "curse") push();
  }
  // a shift owed: off your shifts (and off the one you're on), unless it's just been worked
  if (r.kind === "shift" && how !== "worked") dropBound({ pun: r.id }, by || me());
  if (r.kind === "dice") { try { houseStop(r.id); } catch (e) { /* fine */ } }
  if (how === "lifted") bump("punLifted");
  const words = how === "lifted" ? (by && by !== me() ? who(by) + " lifted" : "You lifted") + " your punishment \u201c" + r.name + "\u201d."
    : how === "written" ? "Your lines are written: \u201c" + r.name + "\u201d is over." : how === "safeword" ? "Your safeword ended \u201c" + r.name + "\u201d."
    : how === "worked" ? "Your shift's worked: \u201c" + r.name + "\u201d is over." : how === "missed" ? "\u201c" + r.name + "\u201d went unworked: its time ran out." : "Your punishment \u201c" + r.name + "\u201d is over.";
  note("⚖️ " + words);
  add(by || me(), "pun", how === "lifted" ? (by && by !== me() ? nameOf(by) + " lifted" : "lifted") + " \u201c" + r.name + "\u201d" : "\u201c" + r.name + "\u201d " + (how === "written" ? "written" : how === "safeword" ? "ended by the safeword"
    : how === "worked" ? "worked" : how === "missed" ? "went unworked, its time ran out" : "over"), true);
  const d = defs()[id];
  if (d && d.tell && how !== "safeword") tellRoom(how === "lifted" ? (by && by !== me() ? nameOf(by) : "Somebody") + " lifts " + myNick() + "'s punishment: " + r.name + "." : myNick() + "'s punishment is over: " + r.name + ".");
  save(); changed();
  return true;
}
// where a punishment's dice stand (dice.ts): kept, so a reload carries on from there
export function diceProgress(id: string, p: { r: number; won: number; lost: number }): void {
  const r = running().find((x) => x.id === id);
  if (r && r.dice) { Object.assign(r.dice, p); save(); }
}
export function givePun(by: number, id: string): PunWhy | null {
  const w = canPun(by);
  if (w) return w;
  if (!defs()[id]) return "nosuch";
  const s = startPun(id, "", "stack", by);
  if (s && by !== me()) note("⚖️ " + who(by) + " punished you: " + s + ".");
  if (!s && defs()[id].kind === "dose") return doseWhy === "who" ? "who" : doseWhy === "nodisp" ? "nodisp" : doseWhy === "instant" ? "instant" : "dosefail";
  return s ? null : "bad";
}
export function liftPun(by: number, id: string): PunWhy | null {
  const w = canPun(by);
  if (w) return w;
  return endPun(id, "lifted", by) ? null : "nosuch";
}

// a Deed's over (deeds.ts): what it brought ends, and goes
// one made for a moment (a stake lost at dice: dice.ts), gone once it's over
export function forgetPun(id: string): boolean {
  if (!defs()[id] || running().some((r) => r.id === id)) return false;
  delete defs()[id]; changed();
  return true;
}
export function dropDealPuns(ct: string): number {
  let n = 0;
  for (const d of Object.values(defs())) {
    if (d.ct !== ct) continue;
    if (running().some((r) => r.id === d.id)) endPun(d.id, "over", 0);
    delete defs()[d.id]; n++;
    for (const s of Object.values(st().rules) as RuleState[]) if (s.pun && s.pun.ids.includes(d.id)) s.pun.ids = s.pun.ids.filter((x) => x !== d.id);
  }
  if (n) changed();
  return n;
}
// a clause in your own words, marked broken (deeds.ts): counted like a rule's breaks, and what it brings
// which of its punishments come: all of them, or (climbin') the next step up, a week's breaks makin' the ladder
const WEEK = 7 * 86400000;
function whichPuns(key: string, cfg: { ids: string[]; climb?: boolean }, t: number): { ids: string[]; step: number } {
  if (!cfg.climb || cfg.ids.length < 2) return { ids: cfg.ids, step: -1 };
  const ck = "climb." + key, was = String(memo(ck) || "").split("|"), at = Number(was[1]) || 0;
  const step = at && t - at < WEEK ? Math.min(cfg.ids.length - 1, (Number(was[0]) || 0) + 1) : 0;
  remember(ck, step + "|" + t);
  return { ids: [cfg.ids[step]], step };
}
export const climbStep = (key: string): number => { const was = String(memo("climb." + key) || "").split("|"); return Number(was[1]) && now() - Number(was[1]) < WEEK ? Number(was[0]) || 0 : -1; };
const stepWords = (step: number, of: number): string => (step < 0 ? "" : step === 0 ? "" : step >= of - 1 ? " (the top of the ladder: broken again inside a week)" : " (a step up: broken again inside a week)");
export function onClauseBroken(key: string, cfg: { ids: string[]; n: number; win: number; again: "restart" | "stack" | "ignore"; climb?: boolean }, name: string, by: number): string[] {
  if (!cfg.ids.length) return [];
  const t = now(), mk = "punAt." + key, since = Math.max(t - cfg.win * 60000, Number(memo(mk) || 0));
  const n = (st().breaks[key] || []).filter((x) => x > since).length;
  if (n < cfg.n) return [];
  remember(mk, t);
  const got: string[] = [], w = whichPuns(key, cfg, t);
  for (const id of w.ids) { const r = startPun(id, "", cfg.again, by); if (r) got.push(r + stepWords(w.step, cfg.ids.length)); }
  if (got.length) note("⚖️ You broke \u201c" + name + "\u201d: " + got.join("; ") + ".");
  return got;
}

// ── a rule's broken: does it bring somethin'? ──
export function onBroken(rule: string): void {
  const s = st().rules[rule] as RuleState | undefined;
  if (!s || !s.pun || !s.pun.ids.length) return;
  const t = now(), key = "punAt." + rule, since = Math.max(t - s.pun.win * 60000, Number(memo(key) || 0));
  const n = (st().breaks[rule] || []).filter((x) => x > since).length;
  if (n < s.pun.n) return;
  remember(key, t);
  const got: string[] = [], w = whichPuns(rule, s.pun, t);
  for (const id of w.ids) { const r = startPun(id, rule, s.pun.again, 0); if (r) got.push(r + stepWords(w.step, s.pun.ids.length)); }
  const d = defOf(rule);
  if (got.length) note("⚖️ You broke \u201c" + (d ? d.name : rule) + "\u201d: " + got.join("; ") + ".");
}

// ── keepin' them up ──
const tries: Record<string, number> = {}, restAt: Record<string, number> = {}, lastTry: Record<string, number> = {};
// an outfit's pieces live with the punishment (not copied into what's runnin')
const piecesOf = (r: Running): Piece[] => { const d = defs()[r.id]; return (d && d.pieces) || []; };
// what holds a slot: gear on it, or an outfit with a piece there (a curse's slots are held by its curses)
const holds = (r: Running, g: string): boolean => (r.kind === "item" && r.group === g) || (r.kind === "outfit" && piecesOf(r).some((p) => p.group === g));
// the newest gear punishment on a slot is the one that holds it
export const heldByPun = (group: string): boolean => running().some((r) => holds(r, group));
const holder = (group: string): Running | undefined => running().filter((r) => holds(r, group)).sort((a, b) => b.start - a.start)[0];
// a lock this thing won't take: not tried again till it's put back on
const noLock: Record<string, boolean> = {};
const toldAt: Record<string, number> = {};
// keep one thing on one slot (key: the punishment, or the punishment and its slot for an outfit)
function holdOne(r: Running, g: string, s: Spec, key: string, first?: boolean): boolean {
  if (holder(g) !== r) return false;
  const t = Date.now();
  if (t < (restAt[key] || 0)) return false;
  if (!first && t - (lastTry[key] || 0) < 1200) return false;
  const it = worn(g), on = !!it && it.Asset.Name === s.asset;
  const needLock = !!r.lock && !lockedWith(g) && !noLock[key];
  if (on && !needLock) { tries[key] = 0; return false; }
  lastTry[key] = t;
  if (!first) tries[key] = (tries[key] || 0) + 1;
  if (tries[key] > 4) { restAt[key] = t + 60000; tries[key] = 0; note("⚖️ Your punishment \u201c" + r.name + "\u201d couldn't hold" + (r.kind === "outfit" ? " (" + s.name + ")" : "") + ", and rests a minute."); return false; }
  const mine = (): void => { if (r.kind === "item") r.ours = true; else r.locked = [...new Set([...(r.locked || []), g])]; save(); };
  if (on) {
    const ok = lockOn(g, r.lock || "", r.by || me());
    if (ok) mine(); else noLock[key] = true;
    return ok;
  }
  delete noLock[key];
  const ok = wear(g, s, "", r.by || me());
  if (ok && r.lock) { if (lockOn(g, r.lock, r.by || me())) mine(); else noLock[key] = true; }
  if (ok && !first) {
    if (r.kind === "item") note("⚖️ \u201c" + r.name + "\u201d goes back on.");
    else if (t - (toldAt[r.id] || 0) > 10000) { toldAt[r.id] = t; note("⚖️ " + s.name + " goes back on (\u201c" + r.name + "\u201d)."); }
  }
  return ok;
}
function enforceItem(r: Running, first?: boolean): boolean { return !!r.group && !!r.item && holdOne(r, r.group, r.item, r.id, first); }
function holdOutfit(r: Running, first?: boolean): boolean {
  let any = false;
  for (const pc of piecesOf(r)) if (holdOne(r, pc.group, pc.item, r.id + "|" + pc.group, first)) any = true;
  return any;
}
export function punTick(): void {
  const P = W.Player as any;
  if (!P || !P.MemberNumber || !Array.isArray(P.Appearance)) return;
  let dirty = false;
  const t = now();
  for (const r of running().slice()) {
    if (r.until && t >= r.until) {
      // a shift owed: not while they're workin' it (it ends when it's worked); not started in time, it went unworked
      if (r.kind === "shift") { const n = onShift(), pl = shiftPlans().find((x) => x.pun === r.id); if (n && pl && n.id === pl.id) continue; endPun(r.id, "missed", 0); continue; }
      endPun(r.id, "over", 0); continue;
    }
    if ((r.kind === "outfit" || r.kind === "curse") && !defs()[r.id]) { endPun(r.id, "over", 0); continue; }   // (its punishment's gone)
    if (r.kind === "item" && enforceItem(r)) dirty = true;
    if (r.kind === "outfit" && holdOutfit(r)) dirty = true;
    if (r.kind === "rule" && r.rule) { if (limitOf(r.rule) === "never") endPun(r.id, "lifted", me()); else forceOn(r.rule, r.rset); }
    if (r.kind === "dose") doseNow(r);
  }
  if (kryptoOwed()) sendKrypto();
  if (dirty) push();
}

// ── lines ──
export const owedLines = (): Running | undefined => running().find((r) => r.kind === "lines");
const plain = (t: string): string => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
export const isTheLine = (text: string): boolean => { const r = owedLines(); return !!r && !!r.text && plain(spoken(String(text || ""))) === plain(r.text); };
export function writeLine(text: string): "ok" | "wrong" | "done" | "none" {
  const r = owedLines();
  if (!r || !r.text) return "none";
  if (plain(text) !== plain(r.text)) return "wrong";
  r.done = (r.done || 0) + 1;
  if (r.done >= (r.count || 1)) { endPun(r.id, "written", me()); return "done"; }
  save(); changed();
  return "ok";
}

// LINES SAID OUT LOUD (Dec 26; Laynie: "when you have to write lines as punishment, it should detect when they are
// written outloud in chat"). Each chat message that's the line, word for word, counts as one written, once it's sent
// (a message somethin' stops never gets this far); what was typed counts, before any rule changes how it sounds.
export function initLinesHeard(mod: Mod): void {
  try {
    mod.hookFunction("ServerSend", 8, (args, next) => {
      try {
        const d = args[1] as Record<string, unknown> | undefined;
        if (args[0] === "ChatRoomChat" && d && d.Type === "Chat" && owedLines()) {
          const raw = (Array.isArray(d.Dictionary) ? (d.Dictionary as Record<string, unknown>[]) : []).find((x) => x && typeof x.Original === "string");
          const text = raw ? String(raw.Original) : String(d.Content || "");
          if (isTheLine(text)) {
            const r = owedLines()!, w = writeLine(spoken(text)), left = Math.max(0, (r.count || 0) - (r.done || 0));
            if (w === "ok") note("\u270d\ufe0f That's one, said out loud. " + left + " to go.");
          }
        }
      } catch (e) { /* fine */ }
      return next(args);
    });
  } catch (e) { /* an older game: lines are written in the Deed */ }
}

// ── the safeword ──
export function punSafeword(hard: boolean, from: "game" | "deed"): string[] {
  const out: string[] = [];
  // the doses the Deed gave: ended again outside hardcore (the game's own safeword is the Dispensary's to answer)
  // their kryptonite: not owed any more, and the farm girl ends it
  if (!hard && from === "deed" && kryptoOwed()) remember("kryptoOwed", undefined);
  if (!hard && from === "deed" && here(BOT) && now() - Number(memo("kryptoAt") || 0) < KRYPTO_MAX * 60000) { sendTo(BOT, "deedKrypto", { end: true }); remember("kryptoAt", undefined); out.push("your kryptonite"); }
  if (!hard && from === "deed") {
    const D = dosing(), ids = String(memo("punDoses") || "").split(",").map((x) => x.split(":")[0]).filter((x) => /^[a-z]{1,30}$/.test(x));
    if (D && ids.length && D.endDoses!(ids) > 0) out.push("the doses it gave");
    remember("punDoses", undefined);
  }
  for (const r of running().slice()) {
    const talky = r.kind === "lines" || (r.kind === "rule" && !!r.rule && !!(defOf(r.rule) || { talk: false }).talk);
    if (!hard || talky || (from === "game" && (r.kind === "item" || r.kind === "outfit" || r.kind === "curse"))) { out.push(r.name); endPun(r.id, "safeword", me()); }
  }
  return out;
}

// ── somebody else's Deed asks ──
const theirs: Record<number, { at: number; defs: PunDef[]; running: Running[]; may: boolean; why: string; crafts: TheirCraft[] }> = {};
const expect: Record<number, number> = {};
const expecting = (mn: number): boolean => !!expect[mn] && Date.now() - expect[mn] < 60000;
const sentAt: Record<number, number[]> = {};
const slow = (mn: number): boolean => { const t = Date.now(), l = (sentAt[mn] = (sentAt[mn] || []).filter((x) => t - x < 60000)); if (l.length >= 30) return true; l.push(t); return false; };
export const theirPun = (mn: number) => theirs[mn] || null;
export const askPun = (mn: number): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedPunAsk", {}); };
export const askPunDo = (mn: number, op: string, data: Record<string, unknown>): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedPunDo", { op, ...data }); };
// (a private Deed: only the punishments they made, and the ones of those runnin', private.ts)
// (slim: what a thing is called, not all its settings; outfits stay on this side. Their crafts: the ones that aren't
// private, as the game itself lets others use them on you, for those who may punish or curse you)
const slimSpec = (s?: Spec): Spec | undefined => (s ? { asset: s.asset, name: s.name } : undefined);
const slimDef = (d: PunDef): PunDef => ({ ...d, item: slimSpec(d.item), pieces: d.pieces ? d.pieces.map((p) => ({ group: p.group, kind: p.kind, item: slimSpec(p.item)! })) : undefined });
const slimRun = (r: Running): Running => ({ ...r, item: slimSpec(r.item) });
export const viewFor = (mn: number): Record<string, unknown> => ({ defs: onlyTheirs(punDefs(), mn, (d) => d.by === mn).map(slimDef),
  running: onlyTheirs(punRunning(), mn, (r) => r.by === mn || (!!defs()[r.id] && defs()[r.id].by === mn)).map(slimRun), may: !canPun(mn),
  crafts: may(mn, "punish") || may(mn, "curses") ? myCrafts(false).slice(0, 60).map((c) => ({ i: c.i, name: c.name, item: c.item, groups: c.groups })) : [] });
export interface TheirCraft { i: number; name: string; item: string; groups: string[]; }
function cleanCrafts(v: unknown): TheirCraft[] {
  return (Array.isArray(v) ? v : []).slice(0, 60).map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : null)).filter((x): x is Record<string, unknown> => !!x
    && Number.isInteger(x.i) && typeof x.item === "string" && /^[A-Za-z0-9_]{1,60}$/.test(x.item))
    .map((x) => ({ i: x.i as number, name: oneLine(x.name, 40) || String(x.item), item: String(x.item), groups: strs(x.groups) }));
}
export function onPunMsg(m: Msg): boolean {
  const from = m.from;
  if (onKryptoOk(m)) return true;
  if (m.type === "deedPunAsk") {
    if (!may(from, "view")) { sendTo(from, "deedPunNo", { why: "view" }); return true; }
    sendTo(from, "deedPun", viewFor(from));
    return true;
  }
  if (m.type === "deedPunDo") {
    if (slow(from)) { sendTo(from, "deedPunNo", { why: "slow" }); return true; }
    const op = String(m.op || ""), id = typeof m.id === "string" ? m.id : "";
    let why: PunWhy | null = "bad";
    if (op === "make") { const r = makePun(from, (m.def && typeof m.def === "object" ? m.def : {}) as PunMake); why = r.why; if (!why && typeof m.rule === "string") pinToRule(from, m.rule, r.id); }
    else if (op === "drop") why = dropPun(from, id);
    else if (op === "give") why = givePun(from, id);
    else if (op === "lift") why = liftPun(from, id);
    if (why) sendTo(from, "deedPunNo", { why });
    if (may(from, "view")) sendTo(from, "deedPun", viewFor(from));
    return true;
  }
  if (m.type === "deedPun") {
    if (!expecting(from)) return true;
    const dl = Array.isArray(m.defs) ? m.defs : [], rl = Array.isArray(m.running) ? m.running : [];
    const ds = dl.slice(0, MAX_DEFS).map((x) => (x && typeof x === "object" ? cleanDef(String((x as Record<string, unknown>).id || ""), x) : null)).filter((x): x is PunDef => !!x);
    const rs = rl.slice(0, MAX_RUNNING).map(cleanRunning).filter((x): x is Running => !!x);
    theirs[from] = { at: now(), defs: ds, running: rs, may: m.may === true, why: theirs[from] ? theirs[from].why : "", crafts: cleanCrafts(m.crafts) };
    changed();
    return true;
  }
  if (m.type === "deedPunNo") {
    if (!expecting(from)) return true;
    const why = typeof m.why === "string" ? m.why : "";
    const words = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : (PUN_WHY as Record<string, string>)[why] || "Their Deed said no.";
    theirs[from] = { ...(theirs[from] || { at: now(), defs: [], running: [], may: false, crafts: [] }), why: words };
    changed();
    return true;
  }
  return false;
}
// one made from a rule's page: that rule brings it (the "Punish you" say-so covers it; setRule checks)
export function pinToRule(by: number, rule: string, id: string): string | null {
  if (!defOf(rule) || !defs()[id]) return "nosuch";
  const cur = state(rule).pun;
  if (cur.ids.includes(id)) return null;
  return setRule(by, rule, { pun: { ...cur, ids: [...cur.ids, id].slice(-10) } });
}
export const _resetPun = (): void => { for (const k of Object.keys(sentAt)) delete sentAt[Number(k)]; };

export function initPunish(): void {
  whenBroken(onBroken);
  // a shift owed: worked, it's over; let off or safeworded, so's the punishment
  whenBound((pl, how, by) => {
    if (!pl.pun || !running().some((r) => r.id === pl.pun)) return;
    if (how === "done") endPun(pl.pun, "worked", me());
    else if (how === "safeword") endPun(pl.pun, "safeword", me());
    else if (how === "let") endPun(pl.pun, "lifted", by);
  });
  // lines owed (and quiet till they're written): nothin' said out loud, but the line itself
  addCheck((type, msg) => {
    const r = owedLines();
    if (!r || !r.quiet || type !== "Chat" || isTheLine(msg)) return null;
    return { id: "punish.lines", why: "you've lines to write first (" + ((r.count || 0) - (r.done || 0)) + " left): say the line itself, word for word, or write it in your Deed", force: true };
  });
  setInterval(punTick, 1500);
}
