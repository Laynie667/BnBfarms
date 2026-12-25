/* WHAT'S IN THIS FILE (shifts.ts)
   SHIFTS (Dec 25): a stretch of time when you belong to the farm as somethin'. Laynie, Dec 24: "customizable drone
   shifts, or livestock/farmhand shifts for those that want to be there some times, but not all the time, or those
   that want to be both staff and livestock."
   • As livestock, a farmhand, or a drone (the Companion's drone card runs a drone shift, as ever).
   • When: set days and hours in your own time (clocked in by itself if you're on, or by the button); a set length
     from clockin' in; or so many hours a week, any time (clock in and out as you like).
   • The farm girl switches your farm role for it and back after (staff turned out to pasture for a stock shift, or
     put on duty for a farmhand one), and her office board (?shifts) shows who's on as what.
   • Time only counts while you're on: goin' offline is never an offence. A pause for real life: 15 minutes, a few
     times a shift. Leavin' early while you're on (clockin' out, or leavin' the farm) breaks "Keep your shifts" if it's
     on you, unless a keyholder lets you off; the safeword always ends a shift without breakin' anythin'.
   • Who may set your shifts: the "Set your shifts" say-so (in hardcore, your keyholders hold it).
     deedShift { on, kind, until, name, dress } → the farm girl → deedShiftOk { on, kind, said }      deedShiftOff {} (a keyholder lets you off)
   PART TWO (Dec 25, Laynie picked it): the farm dresses you for a shift (on unless the shift says not: your stock outfit
   or the farmhand uniform, your own clothes back after), and whoever holds your "Set your shifts" say-so sets them from
   their own Deed, on your page: deedShiftsAsk {} → deedShifts { plans, now, set } (or { no })
     deedShiftSet { id, p } / deedShiftDrop { id } → deedShiftSaid { ok, why }, then deedShifts again
   Your owner and keyholders see them too; whoever you've let set them sees and sets; nobody else.
   BOUND SHIFTS (Dec 25, Laynie: "shifts can be punishments too. Id love to be able to build shifts into punishments or
   contracts in general"): a punishment can owe you a shift (a set length, clocked in by itself the next time you're on
   the farm; left early, what's left of it is still owed; worked, the punishment's over), and a Deed can hold a shift
   for as long as it binds (left early, that clause is broken). Neither is changed or taken off by hand: they go with
   what set them. The safeword still ends any shift, and a punishment's with it.
*/
import { W, me, here, nameOf, who, inRoom } from "./game";
import { BOT } from "./config";
import { st, save, changed, type ShiftPlan, type ShiftKind } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { rankOf } from "./ladder";
import { isKey } from "./ring";
import { may } from "./perms";
import { sendTo, type Msg } from "./wire";
import { bump, span } from "./tally";
import { register, holds, breach } from "./rules/engine";
import type { RuleDef } from "./rules/types";

export const KIND_WORD: Record<ShiftKind, string> = { stock: "livestock", hand: "a farmhand", drone: "a drone" };
const SHIFT_WORD: Record<ShiftKind, string> = { stock: "livestock", hand: "farmhand", drone: "drone" };
export const DAY_WORDS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const PAUSE_MS = 15 * 60000, MAX_PLANS = 6;
export const SHIFT_RULE: RuleDef = { id: "farm.shifts", group: "farm", from: "both", name: "Keep your shifts", canEnforce: false, canLog: true, settings: [],
  about: "Leavin' a shift early while you're on (clockin' out, or leavin' the farm) counts as breakin' this, unless a keyholder lets you off. Bein' offline never does; the safeword never does." };
register(SHIFT_RULE);

const S = () => st().shifts;
export const plans = (): ShiftPlan[] => S().plans;
const own = (p: ShiftPlan): boolean => !p.pun && !p.ct;
export const boundWords = (p: ShiftPlan): string => (p.pun ? "owed: a punishment" : p.ct ? "a Deed holds it" : "");
const BOUND_WHY = (p: ShiftPlan): string => (p.pun ? "A punishment set that one: it goes when it's worked, or the punishment's lifted." : "A Deed holds that one: it goes when the Deed ends.");
// what a bound one does when it ends (punish.ts, deeds.ts)
const owedRest: Record<string, number> = {};   // (left early: it doesn't clock you back in for ten minutes)
type BoundHook = (p: ShiftPlan, how: EndHow, by: number, worked: number) => void;
const boundHooks: BoundHook[] = [];
export const whenBound = (f: BoundHook): void => { boundHooks.push(f); };
export const onShift = () => S().now;
const newId = (): string => "s" + Math.random().toString(36).slice(2, 9).padEnd(7, "0");
const local = (t: number): Date => new Date(t);
const dayKey = (t: number): string => { const d = local(t); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const minOfDay = (t: number): number => { const d = local(t); return d.getHours() * 60 + d.getMinutes(); };
const hm = (m: number): string => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const onFarm = (): boolean => inRoom() && here(BOT);
const weekStart = (t: number): number => { const d = local(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
export function planWords(p: ShiftPlan): string {
  const as = "as " + KIND_WORD[p.kind] + (p.kind === "drone" ? " (" + p.dkind + ")" : "");
  if (p.mode === "days") return (p.days.length === 7 ? "every day" : p.days.map((d) => DAY_WORDS[d]).join(", ")) + ", " + hm(p.from) + " to " + hm(p.to) + ", " + as;
  if (p.mode === "len") return span(p.mins * 60000) + " from clockin' in, " + as;
  return p.hours + " hours a week, any time, " + as;
}

// ── settin' them ──
export interface PlanSet { kind?: unknown; dkind?: unknown; name?: unknown; mode?: unknown; days?: unknown; from?: unknown; to?: unknown; mins?: unknown; hours?: unknown; auto?: unknown; pauses?: unknown; early?: unknown; dress?: unknown; }
const clampN = (v: unknown, lo: number, hi: number, d: number): number => { const n = Number(v); return isFinite(n) ? Math.round(Math.max(lo, Math.min(hi, n))) : d; };
export function setPlan(by: number, id: string, p: PlanSet): string {
  if (!may(by, "shifts")) return "That isn't yours to change.";
  const was = id ? plans().find((x) => x.id === id) : undefined;
  if (id && !was) return "There's no such shift.";
  if (was && !own(was)) return BOUND_WHY(was);
  if (!was && plans().filter(own).length >= MAX_PLANS) return "Six shifts at most.";
  if (was && S().now && S().now!.id === id) return "Not while you're on it.";
  const n = makePlan(was, p, by);
  if (typeof n === "string") return n;
  S().plans = was ? plans().map((x) => (x.id === n.id ? n : x)) : [...plans(), n];
  add(by, "shift", (by === me() ? "" : nameOf(by) + " ") + (was ? "changed a shift: " : "set a shift: ") + planWords(n));
  if (by !== me()) note("🕰️ " + who(by) + (was ? " changed" : " set") + " a shift of yours: " + planWords(n) + ".");
  save(); changed();
  return "";
}
function makePlan(was: ShiftPlan | undefined, p: PlanSet, by: number): ShiftPlan | string {
  const mode = p.mode === "len" || p.mode === "week" ? p.mode : p.mode === "days" ? "days" : was ? was.mode : "days";
  const days = Array.isArray(p.days) ? [...new Set(p.days.filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 6))].sort() : was ? was.days : [1, 2, 3, 4, 5];
  const from = clampN(p.from, 0, 1439, was ? was.from : 540), to = clampN(p.to, 1, 1440, was ? was.to : 600);
  if (mode === "days" && (!days.length || to <= from)) return "Pick its days, and an end after its start.";
  const n: ShiftPlan = {
    id: was ? was.id : newId(), kind: p.kind === "hand" || p.kind === "drone" || p.kind === "stock" ? p.kind : was ? was.kind : "stock",
    dkind: oneLine(p.dkind, 20) || (was ? was.dkind : "labour"), name: p.name !== undefined ? oneLine(p.name, 40) : was ? was.name : "", mode, days, from, to,
    mins: clampN(p.mins, 15, 720, was ? was.mins : 60), hours: clampN(p.hours, 1, 60, was ? was.hours : 5),
    auto: p.auto !== undefined ? p.auto === true : was ? was.auto : true, pauses: clampN(p.pauses, 0, 5, was ? was.pauses : 3),
    early: p.early !== undefined ? p.early === true : was ? was.early : true,
    dress: p.dress !== undefined ? p.dress === true : was ? was.dress : true, by, at: now(),
  };
  return n;
}
// a shift as it'd be set, in words (a Deed's shift clause), or why it can't be
export function planSetWords(p: PlanSet): { ok: boolean; words: string } {
  const n = makePlan(undefined, p, 0);
  return typeof n === "string" ? { ok: false, words: n } : { ok: true, words: planWords(n) };
}
export const boundCount = (): number => plans().filter((x) => !own(x)).length;
// ── bound ones: a punishment's (owed once) or a Deed's (for as long as it binds). Signin' it, or the "Punish you"
// say-so, was the say: no "Set your shifts" needed. A Deed's comes back the same if it's applied again.
export function bindPlan(tag: { pun?: string; ct?: string; cn?: number }, p: PlanSet, by: number): string {
  const had = plans().find((x) => (tag.pun && x.pun === tag.pun) || (tag.ct && x.ct === tag.ct && x.cn === tag.cn));
  if (had) return "";
  if (plans().length - plans().filter(own).length >= 10) return "That's as many bound shifts as the Deed keeps.";
  const n = makePlan(undefined, tag.pun ? { ...p, mode: "len", auto: true } : p, by);
  if (typeof n === "string") return n;
  if (tag.pun) n.pun = tag.pun; else if (tag.ct) { n.ct = tag.ct; n.cn = tag.cn || 0; }
  S().plans = [...plans(), n];
  add(by, "shift", (tag.pun ? "owed a shift (a punishment): " : "a Deed's shift: ") + planWords(n));
  save(); changed();
  return "";
}
// a punishment's shift made longer (again while it's owed), or back to its length
export function owedLonger(pun: string, mins: number, restart: boolean): boolean {
  const p = plans().find((x) => x.pun === pun);
  if (!p) return false;
  p.mins = Math.max(15, Math.min(720, restart ? mins : p.mins + mins));
  save(); changed();
  return true;
}
// what set them is over: they go (off the one you're on, too, with nothin' broken)
export function dropBound(tag: { pun?: string; ct?: string }, by: number): number {
  const gone = plans().filter((x) => (tag.pun && x.pun === tag.pun) || (tag.ct && x.ct === tag.ct));
  if (!gone.length) return 0;
  const n = S().now;
  if (n && gone.some((x) => x.id === n.id)) finish("gone", by);
  S().plans = plans().filter((x) => !gone.includes(x));
  save(); changed();
  return gone.length;
}
export function dropPlan(by: number, id: string): string {
  if (!may(by, "shifts")) return "That isn't yours to change.";
  const p = plans().find((x) => x.id === id);
  if (!p) return "There's no such shift.";
  if (!own(p)) return BOUND_WHY(p);
  if (S().now && S().now!.id === id) return "Not while you're on it.";
  S().plans = plans().filter((x) => x.id !== id);
  add(by, "shift", (by === me() ? "" : nameOf(by) + " ") + "took off a shift: " + planWords(p));
  save(); changed();
  return "";
}

// ── on shift ──
let told: { on: boolean; kind: string; said: string } | null = null;
export const farmSaid = () => told;
function tellFarm(on: boolean, why?: string): void {
  const n = S().now;
  if (on && n) sendTo(BOT, "deedShift", { on: true, kind: n.kind, until: n.until, name: n.name, dress: n.dress && n.kind !== "drone" });
  else sendTo(BOT, "deedShift", { on: false, why: why || "" });
}
const companion = (): any => (W as any).FarmhandCompanion;
export function clockIn(id: string, how: "button" | "auto" | "command"): string {
  if (S().now) return "You're on a shift already.";
  const p = plans().find((x) => x.id === id);
  if (!p) return "There's no such shift.";
  const t = now();
  let until = 0, need = 0;
  if (p.mode === "days") {
    const m = minOfDay(t);
    if (!p.days.includes(local(t).getDay()) || m >= p.to || m < p.from - 15) return "It isn't time for that one: " + planWords(p) + ".";
    if (S().done[p.id] === dayKey(t)) return "You've done today's.";
    const d = local(t); d.setHours(0, 0, 0, 0); until = d.getTime() + p.to * 60000;
  } else if (p.mode === "len") need = p.mins * 60000;
  else { if (S().week.start !== weekStart(t)) S().week = { start: weekStart(t), ms: 0 }; need = Math.max(0, p.hours * 3600000 - S().week.ms); if (!need) return "This week's hours are done."; }
  S().now = { id: p.id, kind: p.kind, dkind: p.dkind, name: p.name, mode: p.mode, start: t, until, need, worked: 0, last: t, paused: 0, pausesLeft: p.pauses, early: p.early && p.mode !== "week", dress: p.dress };
  add(me(), "shift", "clocked in" + (how === "auto" ? " (by itself)" : "") + ": " + planWords(p));
  note("🕰️ On shift as " + KIND_WORD[p.kind] + (p.name ? ", " + p.name : "") + (until ? ", till " + hm(p.to) : need ? ", " + span(need) + " of it" : "") + ". Time counts while you're on." + (p.pauses ? " Pauses: " + p.pauses + " of 15 minutes." : ""));
  if (p.kind === "drone") { const C = companion(); const r = C && typeof C.droneShift === "function" ? C.droneShift(p.dkind, Math.ceil((until ? until - t : need) / 3600000)) : null; if (r && !r.ok) note("🤖 The drone card says: " + r.why + "."); }
  tellFarm(true);
  save(); changed();
  return "";
}
export type EndHow = "done" | "early" | "let" | "safeword" | "gone";
function finish(how: EndHow, by: number): void {
  const n = S().now;
  if (!n) return;
  S().now = null;
  const pl = plans().find((x) => x.id === n.id);
  if (n.mode === "days" && how !== "early") S().done[n.id] = dayKey(n.start);
  if (n.worked > 0) bump("shiftMs", n.worked);
  if (how === "done") bump("shifts");
  if (how === "early") bump("shiftEarly");
  const what = SHIFT_WORD[n.kind] + " shift" + (n.name ? " (" + n.name + ")" : "") + ", " + span(n.worked) + " worked";
  add(by, "shift", how === "done" ? "worked a " + what : how === "early" ? "left a " + what + " early" : how === "let" ? nameOf(by) + " let you off a " + what
    : how === "gone" ? "a " + what + " ended with what set it" : "the safeword ended a " + what);
  note("🕰️ " + (how === "done" ? "Shift's done: " : how === "early" ? "You left your shift early: " : how === "let" ? who(by) + " let you off your shift: "
    : how === "gone" ? "Your shift's over, with what set it: " : "Your safeword ended your shift: ") + what + ".");
  if (how === "early" && n.early && holds(SHIFT_RULE.id)) breach(SHIFT_RULE.id, "left a " + what + " early", false);
  if (n.kind === "drone") { const C = companion(); if (C && typeof C.droneShiftEnd === "function") C.droneShiftEnd(); }
  tellFarm(false, how);
  // a punishment's: worked, it's gone (and the punishment with it); left early, what's left is still owed; let off or
  // safeworded, gone too. A Deed's stays while the Deed binds.
  if (pl && pl.pun) {
    if (how === "early") { pl.mins = Math.max(15, pl.mins - Math.floor(n.worked / 60000)); owedRest[pl.id] = now() + 10 * 60000; }
    else if (how !== "gone") S().plans = plans().filter((x) => x !== pl);
  }
  save(); changed();
  if (pl && (pl.pun || pl.ct) && how !== "gone") for (const f of boundHooks) { try { f(pl, how, by, n.worked); } catch (e) { /* fine */ } }
}
// you clock out: before its time, that's leavin' early (week shifts: any time)
export function clockOut(): string {
  const n = S().now;
  if (!n) return "You're not on a shift.";
  const due = n.mode === "days" ? now() >= n.until : n.mode === "len" ? n.worked >= n.need : true;
  finish(due ? "done" : n.mode === "week" ? "done" : "early", me());
  return "";
}
export function pause(): string {
  const n = S().now;
  if (!n) return "You're not on a shift.";
  if (n.paused) { n.paused = 0; n.last = now(); note("🕰️ Back on shift."); save(); changed(); return ""; }
  if (n.pausesLeft <= 0) return "No pauses left this shift.";
  n.pausesLeft--; n.paused = now() + PAUSE_MS;
  add(me(), "shift", "paused the shift (15 minutes; " + n.pausesLeft + " left)");
  note("🕰️ Paused for 15 minutes. Press it again when you're back.");
  save(); changed();
  return "";
}
export function shiftSafeword(): boolean { if (!S().now) return false; finish("safeword", me()); return true; }

let wasOnFarm = false;
export function shiftTick(): void {
  const t = now(), n = S().now;
  if (n) {
    if (n.paused && t >= n.paused) { n.paused = 0; n.last = t; note("🕰️ Your pause is over: back on shift."); }
    const dt = Math.max(0, Math.min(t - n.last, 60000));
    n.last = t;
    if (!n.paused && inRoom()) {
      n.worked += dt;
      if (n.mode === "week") { if (S().week.start !== weekStart(t)) S().week = { start: weekStart(t), ms: 0 }; S().week.ms += dt; }
    }
    if ((n.mode === "days" && t >= n.until) || (n.mode !== "days" && n.need && n.worked >= n.need)) { finish("done", me()); return; }
    // leavin' the farm while you're on (not offline: that's never an offence). Its first minute is grace
    const farm = onFarm();
    if (wasOnFarm && !farm && inRoom() && n.early && !n.paused && n.kind !== "drone" && t - n.start > 60000) { finish("early", me()); wasOnFarm = false; return; }
    if (farm && !wasOnFarm) tellFarm(true);   // (the farm girl's here: she hears it again, in case she reloaded)
    wasOnFarm = farm;
    save();
    return;
  }
  wasOnFarm = false;
  // clockin' in by itself: a days shift, inside its time, not done today, while you're on; a punishment's owed one, the
  // next time you're on the farm
  if (!inRoom()) return;
  if (onFarm()) for (const p of plans()) if (p.pun && p.auto && t >= (owedRest[p.id] || 0)) { clockIn(p.id, "auto"); return; }
  const m = minOfDay(t), day = local(t).getDay();
  for (const p of plans()) if (p.auto && p.mode === "days" && p.days.includes(day) && m >= p.from && m < p.to && S().done[p.id] !== dayKey(t)) { clockIn(p.id, "auto"); return; }
}
export function onShiftMsg(m: Msg): boolean {
  if (m.type === "deedShiftOk") {
    if (m.from !== BOT) return true;
    told = { on: m.on === true, kind: oneLine(m.kind, 10), said: oneLine(m.said, 300) };
    if (told.said) note("🌾 " + told.said);
    changed();
    return true;
  }
  if (m.type === "deedShiftsAsk") { if (rankOf(m.from) !== "blocked") sendTo(m.from, "deedShifts", shiftsFor(m.from)); return true; }
  if (m.type === "deedShifts") { onTheirShifts(m); return true; }
  if (m.type === "deedShiftSet" || m.type === "deedShiftDrop") {
    const id = String(m.id || "").slice(0, 12);
    const w = m.type === "deedShiftSet" ? setPlan(m.from, id, (m.p && typeof m.p === "object" ? m.p : {}) as PlanSet) : dropPlan(m.from, id);
    sendTo(m.from, "deedShiftSaid", { ok: !w, why: w });
    if (!w) sendTo(m.from, "deedShifts", shiftsFor(m.from));
    return true;
  }
  if (m.type === "deedShiftSaid") { if (asked[m.from] && Date.now() - asked[m.from] < 120000) { said = { from: m.from, ok: m.ok === true, why: oneLine(m.why, 200) }; changed(); } return true; }
  if (m.type === "deedShiftOff") {
    if (S().now && (isKey(m.from) || rankOf(m.from) === "owner" || rankOf(m.from) === "farm")) finish("let", m.from);
    return true;
  }
  return false;
}
export function letOff(mn: number): boolean { return sendTo(mn, "deedShiftOff", {}); }

// ── on somebody else's page ──
export interface TheirShifts { at: number; no: boolean; plans: ShiftPlan[]; now: { kind: ShiftKind; name: string; worked: number; left: number; paused: boolean } | null; set: boolean; }
const theirs: Record<number, TheirShifts> = {}, asked: Record<number, number> = {};
let said: { from: number; ok: boolean; why: string } | null = null;
export const theirShifts = (mn: number): TheirShifts | null => theirs[mn] || null;
export const shiftSaid = () => said;
export function askShifts(mn: number): boolean { asked[mn] = Date.now(); return sendTo(mn, "deedShiftsAsk", {}); }
export function sendShiftSet(mn: number, id: string, p: PlanSet): boolean { asked[mn] = Date.now(); said = null; return sendTo(mn, "deedShiftSet", { id, p: p as Record<string, unknown> }); }
export function sendShiftDrop(mn: number, id: string): boolean { asked[mn] = Date.now(); said = null; return sendTo(mn, "deedShiftDrop", { id }); }
const seesShifts = (mn: number): boolean => may(mn, "shifts") || isKey(mn) || rankOf(mn) === "owner" || rankOf(mn) === "farm";
function shiftsFor(mn: number): Record<string, unknown> {
  if (!seesShifts(mn)) return { no: true };
  const n = S().now;
  return { plans: plans(), set: may(mn, "shifts"),
    now: n ? { kind: n.kind, name: n.name, worked: n.worked, left: n.mode === "days" ? Math.max(0, n.until - now()) : Math.max(0, n.need - n.worked), paused: !!n.paused } : null };
}
const KINDS: ShiftKind[] = ["stock", "hand", "drone"];
function cleanPlan(v: unknown): ShiftPlan | null {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const id = String(x.id || "");
  if (!/^s[a-z0-9]{6,10}$/.test(id)) return null;
  const kind = KINDS.includes(x.kind as ShiftKind) ? (x.kind as ShiftKind) : "stock", mode = x.mode === "len" || x.mode === "week" ? x.mode : "days";
  return { id, kind, dkind: oneLine(x.dkind, 20) || "labour", name: oneLine(x.name, 40), mode,
    days: (Array.isArray(x.days) ? x.days : []).filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6).slice(0, 7),
    from: clampN(x.from, 0, 1439, 540), to: clampN(x.to, 1, 1440, 600), mins: clampN(x.mins, 15, 720, 60), hours: clampN(x.hours, 1, 60, 5),
    auto: x.auto !== false, pauses: clampN(x.pauses, 0, 5, 3), early: x.early !== false, dress: x.dress !== false, by: 0, at: 0 };
}
function onTheirShifts(m: Msg): void {
  if (!asked[m.from] || Date.now() - asked[m.from] > 120000) return;
  const n = (m.now && typeof m.now === "object" ? m.now : null) as Record<string, unknown> | null;
  theirs[m.from] = { at: Date.now(), no: m.no === true, set: m.set === true,
    plans: (Array.isArray(m.plans) ? m.plans : []).slice(0, MAX_PLANS).map(cleanPlan).filter((p): p is ShiftPlan => !!p),
    now: n ? { kind: KINDS.includes(n.kind as ShiftKind) ? (n.kind as ShiftKind) : "stock", name: oneLine(n.name, 40), worked: clampN(n.worked, 0, 1e9, 0), left: clampN(n.left, 0, 1e9, 0), paused: n.paused === true } : null };
  changed();
}
export function initShifts(): void { setInterval(shiftTick, 20000); }
