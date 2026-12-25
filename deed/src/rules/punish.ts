/* WHAT'S IN THIS FILE (rules/punish.ts)
   PUNISHMENTS (Rule book, batch 5, BC+'s shape with the farm's own): what breakin' a rule brings.
   • A punishment is made once and named: gear put on you (taken from what you're wearin' there, or named), locked if
     it says, for so long; a rule forced on you for so long; lines to write (and, if it says, no talkin' out loud
     till they're written); or a dose from the Dispensary, given only if the one givin' it is on your Dispensary's own
     "who can dose you" list (Laynie, Dec 25), and for the dose's own time.
   • Each rule says which of them breakin' it brings, after how many breaks in how many minutes, and what happens when
     it's broken again while one's runnin' (it starts over, gets longer, or nothin' more).
   • Those with the "Punish you" say-so make them, give them by hand, and lift them.
   • Gear's put back if it comes off (not forever: somethin' that keeps fightin' it rests a minute), and comes off when
     it's over unless it says to stay. A rule forced on is put back as it was after.
   • Your safeword ends them: outside hardcore all of them; in hardcore, lines and those that keep you from talkin', and
     the game's own safeword ends the gear ones too (it frees your body, and nothin' here puts it back).
*/
import { W, me, isMember, nameOf, who, inRoom } from "../game";
import { st, save, changed } from "../store";
import { now } from "../clock";
import { add } from "../ledger";
import { note, oneLine } from "../text";
import { rankOf } from "../ladder";
import { may } from "../perms";
import { hardOn } from "../ring";
import { sendTo, type Msg } from "../wire";
import { dosing } from "../parts";
import { defOf, state, limitOf, whenBroken, memo, remember, handsOff } from "./engine";
import { addCheck, sayAsDeed } from "./speech";
import { capture, cleanSpec, known, wear, takeOff, unlock, lockOn, worn, lockedWith, push, LOCKS, type Spec } from "./gear";
import type { RuleState } from "./types";

export type PunKind = "item" | "rule" | "lines" | "dose";
export interface PunDef {
  id: string; name: string; kind: PunKind; mins: number; tell: boolean; by: number; at: number;
  group?: string; item?: Spec; lock?: string; off?: boolean;   // gear: where, what, its lock, and whether it comes off when it's over
  rule?: string;                                               // a rule forced on
  text?: string; count?: number; quiet?: boolean;              // lines: what, how many, and no talkin' out loud till they're written
  dose?: string; doseName?: string; strength?: "whole" | "half" | "double";   // a dose: the Dispensary's, by its id
}
export interface Running {
  id: string; name: string; kind: PunKind; why: string; by: number; start: number; until: number;   // until 0: till it's lifted (or written)
  group?: string; item?: Spec; lock?: string; off?: boolean; was?: boolean; ours?: boolean;   // was: already worn when it started; ours: we locked it
  rule?: string; prior?: { on: boolean; enforce: boolean; log: boolean };
  text?: string; count?: number; done?: number; quiet?: boolean;
}
export const KIND_NAMES: Record<PunKind, string> = { item: "gear put on you", rule: "a rule forced on", lines: "lines to write", dose: "a dose (the Dispensary's)" };
const STRENGTHS = ["whole", "half", "double"] as const;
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
  const kind = x.kind === "item" || x.kind === "rule" || x.kind === "lines" || x.kind === "dose" ? x.kind : null;
  if (!kind) return null;
  const d: PunDef = { id, name: oneLine(x.name || KIND_NAMES[kind], 40) || KIND_NAMES[kind], kind, mins: int(x.mins, 0, 10080, 30), tell: x.tell === true, by: isMember(x.by) ? x.by : 0, at: int(x.at, 0, 4e12, 0) };
  if (kind === "item") {
    const s = cleanSpec(x.item);
    if (!s || typeof x.group !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(x.group)) return null;
    d.group = x.group; d.item = s; d.lock = LOCKS.some((l) => l.id === x.lock) ? String(x.lock) : ""; d.off = x.off !== false;
  }
  if (kind === "rule") { if (typeof x.rule !== "string" || !defOf(x.rule)) return null; d.rule = x.rule; }
  if (kind === "lines") { d.text = oneLine(x.text, 200); if (!d.text) return null; d.count = int(x.count, 1, 100, 10); d.quiet = x.quiet !== false; }
  if (kind === "dose") {
    if (typeof x.dose !== "string" || !/^[a-z]{1,30}$/.test(x.dose)) return null;
    d.dose = x.dose; d.doseName = oneLine(x.doseName || x.dose, 40) || x.dose; d.strength = STRENGTHS.includes(x.strength as never) ? (x.strength as PunDef["strength"]) : "whole"; d.mins = 0;
  }
  return d;
}
function cleanRunning(raw: unknown): Running | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || typeof x.id !== "string" || !ID.test(x.id)) return null;
  const kind = x.kind === "item" || x.kind === "rule" || x.kind === "lines" ? x.kind : null;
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
  return r;
}
export function cleanPunish(): void {
  const S = st(), d: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(S.pun)) { const c = cleanDef(k, v); if (c) d[k] = c; }
  S.pun = d;
  S.running = (S.running || []).map(cleanRunning).filter((x): x is Running => !!x);
}

// ── who may ──
export type PunWhy = "nosay" | "locked" | "yours" | "nosuch" | "full" | "bad" | "empty" | "unknown" | "never" | "limited" | "nodisp" | "nodose" | "who" | "dosefail";
export const PUN_WHY: Record<PunWhy, string> = {
  nosay: "You don't have the say for that.", locked: "Not while you're in hardcore: your keyholders hold the say.", yours: "You've given that say away.",
  nosuch: "There's no such punishment.", full: "That's as many as there can be.", bad: "That doesn't make a punishment.", empty: "There's nothin' worn there to take.",
  unknown: "The game doesn't know that thing in that slot.", nodisp: "That needs the Dispensary (0.34.0 or newer).", nodose: "The Dispensary has no dose by that name.",
  who: "They're not on the Dispensary's list of who may dose them.", dosefail: "The Dispensary didn't give it: that dose is switched off, or wouldn't take.", never: "That rule's one of their limits: nobody puts it on them.", limited: "That rule's marked limited: it needs the say-so for limited rules.",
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
export interface PunMake { kind?: unknown; name?: unknown; mins?: unknown; tell?: unknown; group?: unknown; from?: unknown; asset?: unknown; lock?: unknown; off?: unknown; rule?: unknown; text?: unknown; count?: unknown; quiet?: unknown; dose?: unknown; strength?: unknown; }
export function makePun(by: number, m: PunMake): { why: PunWhy | null; id: string } {
  const w = canPun(by);
  if (w) return { why: w, id: "" };
  if (Object.keys(defs()).length >= MAX_DEFS) return { why: "full", id: "" };
  const kind = m.kind === "item" || m.kind === "rule" || m.kind === "lines" || m.kind === "dose" ? m.kind : null;
  if (!kind) return { why: "bad", id: "" };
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
    if (limitOf(r) === "limited" && !may(by, "rules.limited")) return { why: "limited", id: "" };
    raw.rule = r;
  }
  if (kind === "lines") Object.assign(raw, { text: m.text, count: m.count, quiet: m.quiet !== false });
  if (kind === "dose") {
    const D = dosing();
    if (!D) return { why: "nodisp", id: "" };
    const q = String(m.dose || "").toLowerCase().trim(), b = D.book!().find((x) => x.id === q || x.label.toLowerCase() === q);
    if (!b) return { why: "nodose", id: "" };
    // the one makin' it has to be on the Dispensary's list too (you always may, for yourself)
    if (by !== me() && !D.mayDose!(by)) return { why: "who", id: "" };
    Object.assign(raw, { dose: b.id, doseName: b.label, strength: m.strength });
  }
  const id = newId(), d = cleanDef(id, raw);
  if (!d) return { why: "bad", id: "" };
  defs()[id] = d;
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
  if (d.kind === "dose") { const x = d as PunDef; return "a " + (x.strength && x.strength !== "whole" ? x.strength + " " : "") + "dose of " + (x.doseName || x.dose || "somethin'"); }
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
  if (d.kind === "dose") return giveDose(d, why, again, by);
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
  running().push(r);
  if (d.kind === "item") { enforceItem(r, true); push(); }
  add(by || me(), "pun", "punished: \u201c" + d.name + "\u201d (" + summary(d) + ")" + (why ? " for breakin' \u201c" + (defOf(why) || { name: why }).name + "\u201d" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
  if (d.tell) tellRoom(myNick() + (why ? " broke \u201c" + (defOf(why) || { name: why }).name + "\u201d and is punished: " : " is punished: ") + d.name + " (" + (d.kind === "lines" ? (d.count || 0) + " lines" : mins(d.mins)) + ").");
  changed();
  return "\u201c" + d.name + "\u201d (" + summary(d) + ")";
}
// a dose: given at once, on the Dispensary's own clock (nothin' runs here); only if the giver's on its list
const DOSE_WHY: Record<string, string> = { who: "they're not on your list of who can dose you", off: "you've that one switched off", lscg: "LSCG's own wouldn't take",
  nolscg: "that one needs LSCG", unknown: "it has no dose by that name", none: "no dose was named" };
let doseWhy = "";
function giveDose(d: PunDef, why: string, again: "restart" | "stack" | "ignore", by: number): string {
  doseWhy = "";
  const D = dosing(), giver = by || d.by || me(), also = why && st().rules[why] ? (st().rules[why] as RuleState).by : 0;
  if (!D || !d.dose) { doseWhy = "nodisp"; note("⚖️ \u201c" + d.name + "\u201d is a dose, and the Dispensary isn't here to give it."); return ""; }
  const FD = W.FarmhandDispensary;
  if (again === "ignore" && FD && typeof FD.active === "function" && FD.active(d.dose)) return "";
  const r = D.dose!(d.dose, d.strength || "whole", giver, also);
  if (!r.ok) { doseWhy = r.why || "fail"; note("⚖️ \u201c" + d.name + "\u201d: the Dispensary didn't give the dose (" + (DOSE_WHY[r.why] || "it didn't take") + ")."); return ""; }
  // the doses the Deed gave (your safeword ends them again, outside hardcore)
  const t = now(), kept = String(memo("punDoses") || "").split(",").filter((x) => { const [i, at] = x.split(":"); return i && i !== d.dose && t - Number(at) < 48 * 3600000; });
  remember("punDoses", [...kept, d.dose + ":" + t].join(","));
  add(by || me(), "pun", "punished: \u201c" + d.name + "\u201d (" + summary(d) + ")" + (why ? " for breakin' \u201c" + (defOf(why) || { name: why }).name + "\u201d" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
  if (d.tell) tellRoom(myNick() + (why ? " broke \u201c" + (defOf(why) || { name: why }).name + "\u201d and is punished: " : " is punished: ") + d.name + ".");
  changed();
  return "\u201c" + d.name + "\u201d (" + summary(d) + ")";
}
export function endPun(id: string, how: "over" | "lifted" | "written" | "safeword", by: number): boolean {
  const i = running().findIndex((r) => r.id === id);
  if (i < 0) return false;
  const r = running().splice(i, 1)[0];
  delete tries[id]; delete restAt[id]; delete noLock[id];
  if (r.kind === "rule" && r.rule && r.prior && !forcing(r.rule, r) && defOf(r.rule)) {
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
  if (!s && defs()[id].kind === "dose") return doseWhy === "who" ? "who" : doseWhy === "nodisp" ? "nodisp" : "dosefail";
  return s ? null : "bad";
}
export function liftPun(by: number, id: string): PunWhy | null {
  const w = canPun(by);
  if (w) return w;
  return endPun(id, "lifted", by) ? null : "nosuch";
}

// ── a rule's broken: does it bring somethin'? ──
export function onBroken(rule: string): void {
  const s = st().rules[rule] as RuleState | undefined;
  if (!s || !s.pun || !s.pun.ids.length) return;
  const t = now(), key = "punAt." + rule, since = Math.max(t - s.pun.win * 60000, Number(memo(key) || 0));
  const n = (st().breaks[rule] || []).filter((x) => x > since).length;
  if (n < s.pun.n) return;
  remember(key, t);
  const got: string[] = [];
  for (const id of s.pun.ids) { const r = startPun(id, rule, s.pun.again, 0); if (r) got.push(r); }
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
  }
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
const viewFor = (mn: number): Record<string, unknown> => ({ defs: punDefs(), running: punRunning(), may: !canPun(mn) });
export function onPunMsg(m: Msg): boolean {
  const from = m.from;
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
