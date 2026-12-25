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
*/
import { W, me, isMember, nameOf, who, inRoom, here } from "../game";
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
import { defOf, state, limitOf, whenBroken, memo, remember, handsOff, dealHolds, heldByDeal, DEAL_ID } from "./engine";
import { addCheck, sayAsDeed } from "./speech";
import { capture, cleanSpec, known, wear, takeOff, unlock, lockOn, worn, lockedWith, push, LOCKS, type Spec } from "./gear";
import { onlyTheirs } from "../private";
import type { RuleState } from "./types";
import { bump } from "../tally";

export type PunKind = "item" | "rule" | "lines" | "dose" | "krypto";
export interface PunDef {
  id: string; name: string; kind: PunKind; mins: number; tell: boolean; by: number; at: number;
  group?: string; item?: Spec; lock?: string; off?: boolean;   // gear: where, what, its lock, and whether it comes off when it's over
  rule?: string;                                               // a rule forced on
  text?: string; count?: number; quiet?: boolean;              // lines: what, how many, and no talkin' out loud till they're written
  doses?: DoseOne[]; how?: DoseHow; every?: number;           // doses: the Dispensary's, how they're given, an injector's minutes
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
  rule?: string; prior?: { on: boolean; enforce: boolean; log: boolean };
  text?: string; count?: number; done?: number; quiet?: boolean;
  doses?: DoseOne[]; how?: DoseHow; every?: number; giver?: number; also?: number; last?: number; drip?: number; balked?: boolean;
}
export const KIND_NAMES: Record<PunKind, string> = { item: "gear put on you", rule: "a rule forced on", lines: "lines to write", dose: "a dose (the Dispensary's)", krypto: "their kryptonite (the farm's)" };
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
const MAX_DEFS = 30, MAX_RUNNING = 20;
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
  const kind = x.kind === "item" || x.kind === "rule" || x.kind === "lines" || x.kind === "dose" || x.kind === "krypto" ? x.kind : null;
  if (!kind) return null;
  const d: PunDef = { id, name: oneLine(x.name || KIND_NAMES[kind], 40) || KIND_NAMES[kind], kind, mins: int(x.mins, 0, 10080, 30), tell: x.tell === true, by: isMember(x.by) ? x.by : 0, at: int(x.at, 0, 4e12, 0) };
  if (typeof x.ct === "string" && DEAL_ID.test(x.ct)) d.ct = x.ct;
  if (kind === "item") {
    const s = cleanSpec(x.item);
    if (!s || typeof x.group !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(x.group)) return null;
    d.group = x.group; d.item = s; d.lock = LOCKS.some((l) => l.id === x.lock) ? String(x.lock) : ""; d.off = x.off !== false;
  }
  if (kind === "rule") { if (typeof x.rule !== "string" || !defOf(x.rule)) return null; d.rule = x.rule; }
  if (kind === "lines") { d.text = oneLine(x.text, 200); if (!d.text) return null; d.count = int(x.count, 1, 100, 10); d.quiet = x.quiet !== false; }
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
  const kind = x.kind === "item" || x.kind === "rule" || x.kind === "lines" || x.kind === "dose" ? x.kind : null;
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
    const p = x.prior && typeof x.prior === "object" ? (x.prior as Record<string, unknown>) : {};
    r.prior = { on: p.on === true, enforce: p.enforce !== false, log: p.log !== false };
  }
  if (kind === "lines") { r.text = oneLine(x.text, 200); if (!r.text) return null; r.count = int(x.count, 1, 100, 10); r.done = int(x.done, 0, 100, 0); r.quiet = x.quiet !== false; }
  if (kind === "dose") {
    const doses = cleanDoses(Array.isArray(x.doses) ? x.doses : []), how = cleanHow(x.how);
    if (!doses.length || (how !== "drip" && how !== "shot")) return null;
    Object.assign(r, { doses, how, every: int(x.every, 5, 240, 30), giver: isMember(x.giver) ? x.giver : 0, also: isMember(x.also) ? x.also : 0, last: int(x.last, 0, 4e12, 0), drip: 0, balked: x.balked === true });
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
export type PunWhy = "nosay" | "locked" | "yours" | "nosuch" | "full" | "bad" | "empty" | "unknown" | "never" | "limited" | "nodisp" | "nodose" | "who" | "dosefail" | "instant" | "nokrypto" | "contract";
export const PUN_WHY: Record<PunWhy, string> = {
  nosay: "You don't have the say for that.", locked: "Not while you're in hardcore: your keyholders hold the say.", yours: "You've given that say away.",
  nosuch: "There's no such punishment.", full: "That's as many as there can be.", bad: "That doesn't make a punishment.", empty: "There's nothin' worn there to take.",
  unknown: "The game doesn't know that thing in that slot.", nodisp: "That needs the Dispensary (0.34.0 or newer).", nodose: "The Dispensary has no dose by that name.",
  who: "They're not on the Dispensary's list of who may dose them.", dosefail: "The Dispensary didn't give it: that dose is switched off, or wouldn't take.",
  instant: "That dose is all at once: it can't go on a drip.",
  nokrypto: "Only the farm's proprietors have a kryptonite.",
  contract: "A Deed brought that one: it goes when the Deed ends.", never: "That rule's one of their limits: nobody puts it on them.", limited: "That rule's marked limited: it needs the say-so for limited rules.",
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
export interface PunMake { kind?: unknown; name?: unknown; mins?: unknown; tell?: unknown; group?: unknown; from?: unknown; asset?: unknown; lock?: unknown; off?: unknown; rule?: unknown; text?: unknown; count?: unknown; quiet?: unknown; doses?: unknown; how?: unknown; every?: unknown; dose?: unknown; strength?: unknown; }
export function makePun(by: number, m: PunMake): { why: PunWhy | null; id: string } {
  const w = canPun(by);
  if (w) return { why: w, id: "" };
  return putPun(by, m, "");
}
// (a Deed's own punishments come in here when it's signed: signin' it was the say-so. ct: the Deed's id)
export function putPun(by: number, m: PunMake, ct: string): { why: PunWhy | null; id: string } {
  if (Object.keys(defs()).length >= MAX_DEFS + (ct ? 12 : 0)) return { why: "full", id: "" };
  const kind = m.kind === "item" || m.kind === "rule" || m.kind === "lines" || m.kind === "dose" || m.kind === "krypto" ? m.kind : null;
  if (!kind) return { why: "bad", id: "" };
  if (kind === "krypto" && !PROPRIETORS.includes(me())) return { why: "nokrypto", id: "" };   // (the farm keeps a kryptonite only for its proprietors)
  const raw: Record<string, unknown> = { kind, name: m.name, mins: m.mins, tell: m.tell === true, by, at: now() };
  if (kind === "item") {
    const g = typeof m.group === "string" ? m.group : "";
    if (!/^[A-Za-z0-9]{1,40}$/.test(g)) return { why: "bad", id: "" };
    let s: Spec | null;
    if (m.from === "worn") { s = capture(g); if (!s) return { why: "empty", id: "" }; }
    else { const a = typeof m.asset === "string" ? m.asset.trim() : ""; if (!known(g, a)) return { why: "unknown", id: "" }; s = { asset: a, name: a }; }
    Object.assign(raw, { group: g, item: s, lock: m.lock, off: m.off !== false });
  }
  if (kind === "rule") {
    const r = typeof m.rule === "string" ? m.rule : "";
    if (!defOf(r)) return { why: "bad", id: "" };
    if (limitOf(r) === "never") return { why: "never", id: "" };
    if (limitOf(r) === "limited" && !ct && !may(by, "rules.limited")) return { why: "limited", id: "" };   // (a Deed's: signin' it was the say)
    raw.rule = r;
  }
  if (kind === "lines") Object.assign(raw, { text: m.text, count: m.count, quiet: m.quiet !== false });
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
  if (d.kind === "rule") { const r = d.rule ? defOf(d.rule) : undefined; return "\u201c" + (r ? r.name : "a rule") + "\u201d forced on" + len; }
  if (d.kind === "krypto") return "their kryptonite, from the farm's books" + len;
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
function forceOn(rule: string): void {
  const d = defOf(rule), cur = state(rule);
  if (!d || limitOf(rule) === "never") return;
  if (cur.on && (cur.enforce || !d.canEnforce) && (cur.log || !d.canLog)) return;
  st().rules[rule] = { ...cur, on: true, enforce: d.canEnforce ? true : cur.enforce, log: d.canLog ? true : cur.log, set: { ...cur.set }, cond: { ...cur.cond }, pun: { ...cur.pun, ids: cur.pun.ids.slice() } };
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
    r.prior = other && other.prior ? { ...other.prior } : { on: !!st().rules[d.rule] && cur.on, enforce: cur.enforce, log: cur.log };
    forceOn(d.rule);
  }
  if (d.kind === "lines") Object.assign(r, { text: d.text, count: d.count, done: 0, quiet: d.quiet !== false });
  if (d.kind === "dose") {
    if (!dosing()) { doseWhy = "nodisp"; note("⚖️ \u201c" + d.name + "\u201d is a dose, and the Dispensary isn't here to give it."); return ""; }
    Object.assign(r, { doses: (d.doses || []).map((o) => ({ ...o })), how: d.how, every: d.every || 30, giver: by || d.by || me(), also: why && st().rules[why] ? (st().rules[why] as RuleState).by : 0, last: 0, drip: 0, balked: false });
    // the first of it goes in now: if none of it would, it doesn't start
    if (!doseNow(r, true)) return "";
  }
  running().push(r);
  if (d.kind === "item") { enforceItem(r, true); push(); }
  bump("pun");
  add(by || me(), "pun", "punished: \u201c" + d.name + "\u201d (" + summary(d) + ")" + (why ? " for breakin' \u201c" + (defOf(why) || { name: why }).name + "\u201d" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
  if (d.tell) tellRoom(myNick() + (why ? " broke \u201c" + (defOf(why) || { name: why }).name + "\u201d and is punished: " : " is punished: ") + d.name + " (" + (d.kind === "lines" ? (d.count || 0) + " lines" : mins(d.mins)) + ").");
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
export function endPun(id: string, how: "over" | "lifted" | "written" | "safeword", by: number): boolean {
  const i = running().findIndex((r) => r.id === id);
  if (i < 0) return false;
  const r = running().splice(i, 1)[0];
  delete tries[id]; delete restAt[id]; delete noLock[id];
  if (r.kind === "rule" && r.rule && r.prior && !forcing(r.rule, r) && defOf(r.rule) && !heldByDeal(r.rule)) {
    const cur = state(r.rule);
    st().rules[r.rule] = { ...cur, on: r.prior.on, enforce: r.prior.enforce, log: r.prior.log, set: { ...cur.set }, cond: { ...cur.cond }, pun: { ...cur.pun, ids: cur.pun.ids.slice() } };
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
  if (how === "lifted") bump("punLifted");
  const words = how === "lifted" ? (by && by !== me() ? who(by) + " lifted" : "You lifted") + " your punishment \u201c" + r.name + "\u201d."
    : how === "written" ? "Your lines are written: \u201c" + r.name + "\u201d is over." : how === "safeword" ? "Your safeword ended \u201c" + r.name + "\u201d." : "Your punishment \u201c" + r.name + "\u201d is over.";
  note("⚖️ " + words);
  add(by || me(), "pun", how === "lifted" ? (by && by !== me() ? nameOf(by) + " lifted" : "lifted") + " \u201c" + r.name + "\u201d" : "\u201c" + r.name + "\u201d " + (how === "written" ? "written" : how === "safeword" ? "ended by the safeword" : "over"), true);
  const d = defs()[id];
  if (d && d.tell && how !== "safeword") tellRoom(how === "lifted" ? (by && by !== me() ? nameOf(by) : "Somebody") + " lifts " + myNick() + "'s punishment: " + r.name + "." : myNick() + "'s punishment is over: " + r.name + ".");
  save(); changed();
  return true;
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
// the newest gear punishment on a slot is the one that holds it
export const heldByPun = (group: string): boolean => running().some((r) => r.kind === "item" && r.group === group);
const holder = (group: string): Running | undefined => running().filter((r) => r.kind === "item" && r.group === group).sort((a, b) => b.start - a.start)[0];
// a lock this thing won't take: not tried again till it's put back on
const noLock: Record<string, boolean> = {};
function enforceItem(r: Running, first?: boolean): boolean {
  if (!r.group || !r.item || holder(r.group) !== r) return false;
  const t = Date.now();
  if (t < (restAt[r.id] || 0)) return false;
  if (!first && t - (lastTry[r.id] || 0) < 1200) return false;
  const it = worn(r.group), on = !!it && it.Asset.Name === r.item.asset;
  const needLock = !!r.lock && !lockedWith(r.group) && !noLock[r.id];
  if (on && !needLock) { tries[r.id] = 0; return false; }
  lastTry[r.id] = t;
  if (!first) tries[r.id] = (tries[r.id] || 0) + 1;
  if (tries[r.id] > 4) { restAt[r.id] = t + 60000; tries[r.id] = 0; note("⚖️ Your punishment \u201c" + r.name + "\u201d couldn't hold, and rests a minute."); return false; }
  if (on) {
    const ok = lockOn(r.group, r.lock || "", r.by || me());
    if (ok) { r.ours = true; save(); } else noLock[r.id] = true;
    return ok;
  }
  delete noLock[r.id];
  const ok = wear(r.group, r.item, "", r.by || me());
  if (ok && r.lock) { if (lockOn(r.group, r.lock, r.by || me())) { r.ours = true; save(); } else noLock[r.id] = true; }
  if (ok && !first) note("⚖️ \u201c" + r.name + "\u201d goes back on.");
  return ok;
}
export function punTick(): void {
  const P = W.Player as any;
  if (!P || !P.MemberNumber || !Array.isArray(P.Appearance)) return;
  let dirty = false;
  const t = now();
  for (const r of running().slice()) {
    if (r.until && t >= r.until) { endPun(r.id, "over", 0); continue; }
    if (r.kind === "item" && enforceItem(r)) dirty = true;
    if (r.kind === "rule" && r.rule) { if (limitOf(r.rule) === "never") endPun(r.id, "lifted", me()); else forceOn(r.rule); }
    if (r.kind === "dose") doseNow(r);
  }
  if (kryptoOwed()) sendKrypto();
  if (dirty) push();
}

// ── lines ──
export const owedLines = (): Running | undefined => running().find((r) => r.kind === "lines");
const plain = (t: string): string => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
export function writeLine(text: string): "ok" | "wrong" | "done" | "none" {
  const r = owedLines();
  if (!r || !r.text) return "none";
  if (plain(text) !== plain(r.text)) return "wrong";
  r.done = (r.done || 0) + 1;
  if (r.done >= (r.count || 1)) { endPun(r.id, "written", me()); return "done"; }
  save(); changed();
  return "ok";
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
    if (!hard || talky || (from === "game" && r.kind === "item")) { out.push(r.name); endPun(r.id, "safeword", me()); }
  }
  return out;
}

// ── somebody else's Deed asks ──
const theirs: Record<number, { at: number; defs: PunDef[]; running: Running[]; may: boolean; why: string }> = {};
const expect: Record<number, number> = {};
const expecting = (mn: number): boolean => !!expect[mn] && Date.now() - expect[mn] < 60000;
const sentAt: Record<number, number[]> = {};
const slow = (mn: number): boolean => { const t = Date.now(), l = (sentAt[mn] = (sentAt[mn] || []).filter((x) => t - x < 60000)); if (l.length >= 30) return true; l.push(t); return false; };
export const theirPun = (mn: number) => theirs[mn] || null;
export const askPun = (mn: number): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedPunAsk", {}); };
export const askPunDo = (mn: number, op: string, data: Record<string, unknown>): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedPunDo", { op, ...data }); };
// (a private Deed: only the punishments they made, and the ones of those runnin', private.ts)
const viewFor = (mn: number): Record<string, unknown> => ({ defs: onlyTheirs(punDefs(), mn, (d) => d.by === mn), running: onlyTheirs(punRunning(), mn, (r) => r.by === mn || (!!defs()[r.id] && defs()[r.id].by === mn)), may: !canPun(mn) });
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
    if (op === "make") why = makePun(from, (m.def && typeof m.def === "object" ? m.def : {}) as PunMake).why;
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
    theirs[from] = { at: now(), defs: ds, running: rs, may: m.may === true, why: theirs[from] ? theirs[from].why : "" };
    changed();
    return true;
  }
  if (m.type === "deedPunNo") {
    if (!expecting(from)) return true;
    const why = typeof m.why === "string" ? m.why : "";
    const words = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : (PUN_WHY as Record<string, string>)[why] || "Their Deed said no.";
    theirs[from] = { ...(theirs[from] || { at: now(), defs: [], running: [], may: false }), why: words };
    changed();
    return true;
  }
  return false;
}
export const _resetPun = (): void => { for (const k of Object.keys(sentAt)) delete sentAt[Number(k)]; };

export function initPunish(): void {
  whenBroken(onBroken);
  // lines owed (and quiet till they're written): nothin' said out loud
  addCheck((type) => {
    const r = owedLines();
    if (!r || !r.quiet || type !== "Chat") return null;
    return { id: "punish.lines", why: "you've lines to write first (" + ((r.count || 0) - (r.done || 0)) + " left): open your Deed", force: true };
  });
  setInterval(punTick, 1500);
}
