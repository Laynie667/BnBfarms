/* WHAT'S IN THIS FILE (rules/engine.ts)
   THE RULE BOOK'S WORKINGS (Stage 3, Dec 24; Laynie: "all the other rules and punishments, plus configurations that bc
   plus and bcx have ~ merged where it makes sense"). BCX's and BC+'s rules, one book:
   • A rule is on or off. When it's on it can be ENFORCED (it stops you: your message stays in the box, the button
     won't work) and/or LOGGED (a break goes in your Ledger, and counts toward its punishment). It holds only while its
     conditions are met (rules/cond.ts): its own, or the Rule book's.
   • Who may put rules on you, change them, or take them off: the say-sos "Put rules on you" and "Rules you've marked
     limited" (perms.ts). In hardcore your keyholders hold both.
   • Your LIMITS are yours alone, rule by rule: open, limited (only those with the limited say-so), or never (nobody puts
     it on you, ever). Hardcore freezes them; nobody else sets them.
   • Every change somebody else makes is shown to you and kept in your Ledger.
   • Never in the book: anythin' that stops your safeword, your beeps or your OOC (the lines that never move).
   Remote: a Deed in the room that may see yours asks for your rules (deedRulesAsk), and changes them (deedRuleSet,
   deedBookSet) where it has the say.
*/
import { me, nameOf, who, isMember, myName } from "../game";
import { BOT, PROPRIETORS } from "../config";
import { st, save, changed } from "../store";
import { now } from "../clock";
import { add } from "../ledger";
import { note, oneLine, clip } from "../text";
import { isRank } from "../ranks";
import { rankOf } from "../ladder";
import { may } from "../perms";
import { hardOn } from "../ring";
import { sendTo, type Msg } from "../wire";
import { met, cleanCond, condWords } from "./cond";
import { seesAll } from "../private";
import { freshCond, cleanPunCfg, type RuleDef, type RuleState, type SetDef, type Limit, type Cond } from "./types";
import { bump, bumpRule } from "../tally";

const DEFS = new Map<string, RuleDef>();
export function register(...defs: RuleDef[]): void { for (const d of defs) DEFS.set(d.id, d); }
export const defOf = (id: string): RuleDef | undefined => DEFS.get(id);
export const allDefs = (): RuleDef[] => [...DEFS.values()];

// ── a setting's value, checked against what the rule says it can be ──
export function cleanSet(s: SetDef, v: unknown): unknown {
  switch (s.kind) {
    case "toggle": return typeof v === "boolean" ? v : s.def;
    case "number": { const n = Number(v), k = Math.pow(10, s.dec || 0); return Number.isFinite(n) ? Math.max(s.min ?? 0, Math.min(s.max ?? 1e6, Math.round(n * k) / k)) : s.def; }
    case "choice": return (s.options || []).some((o) => o.id === v) ? v : s.def;
    case "picks": return Array.isArray(v) ? [...new Set(v.filter((x) => (s.options || []).some((o) => o.id === x)))] : s.def;
    case "text": return typeof v === "string" ? clip(v, s.maxLen || 200) : s.def;
    case "rank": return isRank(v) && v !== "blocked" && v !== "self" ? v : s.def;
    case "words": return Array.isArray(v) ? v.map((x) => oneLine(x, s.maxLen || 60)).filter((x) => x.length > 0).slice(0, s.maxItems || 30) : s.def;
    case "members": return Array.isArray(v) ? [...new Set(v.filter(isMember))].filter((m) => m !== me()).slice(0, s.maxItems || 20) : s.def;
    case "pairs": return Array.isArray(v) ? v.filter((p) => Array.isArray(p) && p.length === 2).map((p) => [oneLine(p[0], s.maxLen || 40), oneLine(p[1], s.maxLen || 40)])
      .filter((p) => p[0].length > 0 && (!s.memberKeys || isMember(Number(p[0])))).slice(0, s.maxItems || 30) : s.def;
  }
  return s.def;
}
const defaults = (d: RuleDef): Record<string, unknown> => Object.fromEntries(d.settings.map((s) => [s.id, Array.isArray(s.def) ? s.def.slice() : s.def]));
function cleanState(d: RuleDef, raw: unknown): RuleState {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {}, set = defaults(d), rs = x.set && typeof x.set === "object" ? (x.set as Record<string, unknown>) : {};
  for (const s of d.settings) if (s.id in rs) set[s.id] = cleanSet(s, rs[s.id]);
  return {
    on: x.on === true, enforce: d.canEnforce ? x.enforce !== false : false, log: d.canLog ? x.log !== false : false, set,
    own: x.own === true, cond: cleanCond(x.cond), by: isMember(x.by) ? x.by : 0, at: typeof x.at === "number" && isFinite(x.at) ? x.at : 0, pun: cleanPunCfg(x.pun),
    ...(typeof x.ct === "string" && DEAL_ID.test(x.ct) ? { ct: x.ct } : {}),
  };
}
// ── a rule a Deed holds (deeds.ts): locked till that Deed ends ──
export const DEAL_ID = /^d[a-z0-9]{8}$/;
let dealLive: (ct: string) => boolean = () => false;
export function whenDealLive(f: (ct: string) => boolean): void { dealLive = f; }
export const dealHolds = (ct: string | undefined): boolean => { try { return !!ct && dealLive(ct); } catch (e) { return false; } };
export const heldByDeal = (id: string): string => { const s = st().rules[id]; return s && s.ct && dealHolds(s.ct) ? s.ct : ""; };
// (Dec 25, Laynie: "first come, first serve") two Deeds with the same rule: the first holds it, the other's clause waits
// its turn. These lists take the waitin' ones' too meanwhile (the first one's word wins where they differ).
export const MERGE: Record<string, string> = { "speech.banned": "words", "speech.title": "titles", "speech.swap": "pairs", "social.voice": "lines" };
let waiting: ((id: string) => Record<string, unknown>[]) | null = null;
export function mergeFrom(f: (id: string) => Record<string, unknown>[]): void { waiting = f; }
export function settingAll<T>(id: string, key: string): T {
  const base = setting<unknown>(id, key);
  if (MERGE[id] !== key || !waiting || !Array.isArray(base)) return base as T;
  const keyOf = (x: unknown): string => String(Array.isArray(x) ? x[0] : x).toLowerCase().trim();
  const out = [...base], seen = new Set(out.map(keyOf));
  for (const s of waiting(id)) {
    const l = s && s[key];
    if (Array.isArray(l)) for (const x of l) { const k = keyOf(x); if (k && !seen.has(k)) { seen.add(k); out.push(x); } }
  }
  return out as T;
}
export function cleanSettings(id: string, raw: unknown): Record<string, unknown> {
  const d = DEFS.get(id), out: Record<string, unknown> = d ? defaults(d) : {}, x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  if (d) for (const s of d.settings) if (s.id in x) out[s.id] = cleanSet(s, x[s.id]);
  return out;
}
// once every rule's registered, the save's Rule book is checked against them (unknown rules dropped)
export function cleanRules(): void {
  const S = st();
  for (const k of Object.keys(S.rules)) { const d = DEFS.get(k); if (d) S.rules[k] = cleanState(d, S.rules[k]); else delete S.rules[k]; }
  S.bookCond = S.bookCond ? cleanCond(S.bookCond) : null;
  for (const k of Object.keys(S.limits)) if (!DEFS.has(k)) delete S.limits[k];
}
export function state(id: string): RuleState {
  const d = DEFS.get(id), s = st().rules[id];
  if (s) return s;
  return d ? cleanState(d, {}) : { on: false, enforce: false, log: false, set: {}, own: false, cond: freshCond(), by: 0, at: 0, pun: cleanPunCfg(null) };
}
export const bookCond = (): Cond => st().bookCond || freshCond();
export const limitOf = (id: string): Limit => st().limits[id] || "open";
export const condOf = (id: string): Cond => { const s = state(id); return s.own ? s.cond : bookCond(); };

// who you can always reach, whatever the Rule book says (Laynie, Dec 24: "safeword allows them and can always
// communicate with keyholders"): your owner, your keyholders, and the farm (the farm girl and the proprietors, who
// hear a plea from anybody)
export function reachable(mn: number): boolean {
  if (!isMember(mn) || mn === me()) return false;
  if (mn === BOT || PROPRIETORS.includes(mn)) return true;
  const r = rankOf(mn);
  return r === "owner" || r === "key" || r === "farm";
}

// ── does it hold just now? ──
export function holds(id: string): boolean {
  const s = st().rules[id];
  return !!s && s.on && limitOf(id) !== "never" && DEFS.has(id) && met(condOf(id));
}
export const enforced = (id: string): boolean => holds(id) && state(id).enforce;
export const logged = (id: string): boolean => holds(id) && state(id).log;
export function setting<T>(id: string, key: string): T { const s = state(id), d = DEFS.get(id), sd = d && d.settings.find((x) => x.id === key); return (key in s.set ? s.set[key] : sd ? sd.def : undefined) as T; }

// ── what rules remember across a relog ──
export const memo = <T extends string | number | boolean>(k: string): T | undefined => st().memo[k] as T | undefined;
export function remember(k: string, v: string | number | boolean | undefined, soon?: boolean): void {
  const m = st().memo;
  if (v === undefined) { if (!(k in m)) return; delete m[k]; } else { if (m[k] === v) return; m[k] = v; }
  save(soon);
}
const statusOf = (): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const d of DEFS.values()) if (d.status && st().rules[d.id] && st().rules[d.id].on) { try { out[d.id] = oneLine(d.status(), 160); } catch (e) { /* fine */ } }
  return out;
};
export const ruleStatus = (id: string): string => { const d = DEFS.get(id); try { return d && d.status ? oneLine(d.status(), 160) : ""; } catch (e) { return ""; } };

// ── a break: written down (once a minute a rule, at most), counted toward its punishment, and you're told ──
const lastBreak: Record<string, number> = {};
let onBreak: (id: string) => void = () => {};
export function whenBroken(f: (id: string) => void): void { onBreak = f; }
export function breach(id: string, what: string, stopped: boolean): void {
  const d = DEFS.get(id);
  if (!d || !holds(id)) return;
  if (stopped) note("📏 " + what);
  // every break counts toward its punishment; only a logged rule writes it in the Ledger
  const S = st(), t = now();
  (S.breaks[id] = S.breaks[id] || []).push(t);
  if (S.breaks[id].length > 50) S.breaks[id].splice(0, S.breaks[id].length - 50);
  bump("broke"); bumpRule(id);
  if (state(id).log && t - (lastBreak[id] || 0) > 60000) { lastBreak[id] = t; add(me(), "broke", (stopped ? "tried to break" : "broke") + " \u201c" + d.name + "\u201d"); } else save();
  try { onBreak(id); } catch (e) { /* fine */ }
}

// ── who may change what ──
export type RuleWhy = "nosuch" | "locked" | "never" | "nosay" | "limited" | "yours" | "same" | "bad" | "contract";
export const RULE_WHY: Record<RuleWhy, string> = {
  nosuch: "There's no such rule.", locked: "Not while you're in hardcore: your keyholders hold the say.", never: "That's one of their limits: nobody puts it on them.",
  nosay: "You don't have the say for that.", limited: "They've marked that one limited: it needs the say-so for limited rules.",
  yours: "You've given that say away: somebody with the say gives it back, or your safeword does.", same: "Nothin' changed.", bad: "That doesn't fit the rule.",
  contract: "A Deed holds that one: it comes off when the Deed ends.",
};
// a rule that takes your own say over your Rule book for a while (Hands off your own Rule book, rules/settings.ts)
let selfOff: () => boolean = () => false;
export function whenSelfOff(f: () => boolean): void { selfOff = f; }
export const handsOff = (): boolean => { try { return selfOff(); } catch (e) { return false; } };
export function canRule(by: number, id: string, turningOn: boolean): RuleWhy | null {
  const d = DEFS.get(id);
  if (!d) return "nosuch";
  if (heldByDeal(id)) return "contract";
  const r = rankOf(by), lim = limitOf(id);
  if (r === "blocked") return "nosay";
  if (lim === "never" && turningOn) return "never";
  if (r === "self" && hardOn()) return "locked";
  if (r === "self" && handsOff()) return "yours";
  if (!may(by, "rules")) return r === "self" ? "yours" : "nosay";
  if (lim === "limited" && !may(by, "rules.limited")) return r === "self" ? "yours" : "limited";
  return null;
}
export interface RulePatch { on?: boolean; enforce?: boolean; log?: boolean; set?: Record<string, unknown>; own?: boolean; cond?: unknown; pun?: unknown; }
export function setRule(by: number, id: string, patch: RulePatch): RuleWhy | null {
  const d = DEFS.get(id);
  if (!d) return "nosuch";
  if (heldByDeal(id)) return "contract";
  const cur = state(id), next: RuleState = { ...cur, set: { ...cur.set }, cond: { ...cur.cond } };
  if (typeof patch.on === "boolean") next.on = patch.on;
  if (typeof patch.enforce === "boolean" && d.canEnforce) next.enforce = patch.enforce;
  if (typeof patch.log === "boolean" && d.canLog) next.log = patch.log;
  if (patch.set && typeof patch.set === "object") for (const s of d.settings) if (s.id in patch.set) next.set[s.id] = cleanSet(s, patch.set[s.id]);
  if (typeof patch.own === "boolean") next.own = patch.own;
  if (patch.cond !== undefined) next.cond = cleanCond(patch.cond);
  if (patch.pun !== undefined) next.pun = cleanPunCfg(patch.pun);
  // what breakin' it brings is the "Punish you" say-so's
  const punOnly = JSON.stringify({ ...next, pun: cur.pun }) === JSON.stringify(cur), punChanged = JSON.stringify(next.pun) !== JSON.stringify(cur.pun);
  if (!punOnly) { const why = canRule(by, id, next.on && !cur.on); if (why) return why; }
  if (punChanged) {
    const r = rankOf(by);
    if (r === "blocked") return "nosay";
    if (r === "self" && hardOn()) return "locked";
    if (r === "self" && handsOff()) return "yours";
    if (!may(by, "punish")) return r === "self" ? "yours" : "nosay";
  }
  if (JSON.stringify(next) === JSON.stringify(cur) && st().rules[id]) return "same";
  next.by = by; next.at = now();
  st().rules[id] = next;
  const what = !cur.on && next.on ? "put \u201c" + d.name + "\u201d on you" : cur.on && !next.on ? "took \u201c" + d.name + "\u201d off you"
    : punOnly ? "set what breakin' \u201c" + d.name + "\u201d brings" : "changed \u201c" + d.name + "\u201d";
  add(by, "rule", (by === me() ? what.replace(/ you$/, " yourself") : nameOf(by) + " " + what) + (next.on ? " (" + condWords(next.own ? next.cond : bookCond()) + ")" : ""), true);
  if (by !== me()) note("📏 " + who(by) + " " + what + ".");
  return null;
}
export function setBookCond(by: number, cond: unknown): RuleWhy | null {
  const r = rankOf(by);
  if (r === "blocked") return "nosay";
  if (r === "self" && hardOn()) return "locked";
  if (r === "self" && handsOff()) return "yours";
  if (!may(by, "rules")) return r === "self" ? "yours" : "nosay";
  const c = cleanCond(cond);
  st().bookCond = c;
  add(by, "rule", (by === me() ? "" : nameOf(by) + " ") + "set when the Rule book holds: " + condWords(c), true);
  if (by !== me()) note("📏 " + who(by) + " set when your Rule book holds: " + condWords(c) + ".");
  return null;
}
// your limits: yours alone, and frozen in hardcore
export function setLimit(id: string, lim: Limit): RuleWhy | null {
  if (!DEFS.has(id)) return "nosuch";
  if (hardOn()) return "locked";
  if (lim !== "open" && heldByDeal(id)) return "contract";
  if (lim !== "open" && lim !== "limited" && lim !== "never") return "bad";
  const S = st(), d = DEFS.get(id) as RuleDef;
  if (lim === "open") delete S.limits[id]; else S.limits[id] = lim;
  if (lim === "never" && S.rules[id] && S.rules[id].on) S.rules[id].on = false;
  add(me(), "rule", "your limit on \u201c" + d.name + "\u201d: " + lim, true);
  return null;
}

// the safeword: outside hardcore every rule comes off; in hardcore the ones that keep you from talkin' do
export function liftForSafeword(hard: boolean): string[] {
  const S = st(), off: string[] = [];
  for (const [id, s] of Object.entries(S.rules)) {
    const d = DEFS.get(id);
    if (!s.on || !d || (hard && !d.talk)) continue;
    s.on = false; s.by = me(); s.at = now(); off.push(d.name);
  }
  if (off.length) add(me(), "rule", "the safeword took off: " + off.join(", "), true);
  return off;
}

// a rule's end date comes: it comes off (every half minute, from index.ts)
export function tickRules(): void {
  const S = st(), t = now();
  for (const [id, s] of Object.entries(S.rules)) {
    if (s.on && s.own && s.cond.until && t >= s.cond.until) { s.on = false; s.cond.until = 0; add(0, "rule", "\u201c" + ((DEFS.get(id) || { name: id }).name) + "\u201d came off: its time was up", true); note("📏 \u201c" + ((DEFS.get(id) || { name: id }).name) + "\u201d came off: its time was up."); }
  }
  if (S.bookCond && S.bookCond.until && t >= S.bookCond.until) { S.bookCond = { ...S.bookCond, until: 0 }; for (const s of Object.values(S.rules)) if (!s.own) s.on = false; add(0, "rule", "the Rule book's time was up: its rules came off", true); note("📏 Your Rule book's time was up: the rules followin' it came off."); }
}

// ── somebody else's Rule book, seen from yours ──
export interface TheirRules { at: number; no: boolean; why: string; name: string; rules: Record<string, RuleState>; limits: Record<string, Limit>; book: Cond; may: boolean; limited: boolean; hard: boolean; status: Record<string, string>; }
const theirs: Record<number, TheirRules> = {};
export const theirRules = (mn: number): TheirRules | null => theirs[mn] || null;
const expect: Record<number, number> = {};
const expecting = (mn: number): boolean => !!expect[mn] && Date.now() - expect[mn] < 60000;
export const askRules = (mn: number): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedRulesAsk", {}); };
export const askRuleSet = (mn: number, id: string, patch: RulePatch): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedRuleSet", { id, patch }); };
export const askBookSet = (mn: number, cond: Cond): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedBookSet", { cond }); };
function viewFor(mn: number): Record<string, unknown> {
  const S = st();
  // (a private Deed: only the rules they set, private.ts)
  const rules = seesAll(mn) ? S.rules : Object.fromEntries(Object.entries(S.rules).filter(([, r]) => r && (r as RuleState).by === mn));
  return { name: myName(), rules, limits: S.limits, book: bookCond(), may: may(mn, "rules"), limited: may(mn, "rules.limited"), hard: hardOn(), status: statusOf() };
}
const sentAt: Record<number, number[]> = {};
const slow = (mn: number): boolean => { const t = Date.now(), l = (sentAt[mn] = (sentAt[mn] || []).filter((x) => t - x < 60000)); if (l.length >= 30) return true; l.push(t); return false; };
export function onRuleMsg(m: Msg): boolean {
  const from = m.from;
  if (m.type === "deedRulesAsk") {
    if (!may(from, "view")) { sendTo(from, "deedRulesNo", { why: "view" }); return true; }
    sendTo(from, "deedRules", viewFor(from));
    return true;
  }
  if (m.type === "deedRuleSet" || m.type === "deedBookSet") {
    if (slow(from)) { sendTo(from, "deedRulesNo", { why: "slow" }); return true; }
    const why = m.type === "deedRuleSet" ? setRule(from, String(m.id || ""), (m.patch && typeof m.patch === "object" ? m.patch : {}) as RulePatch) : setBookCond(from, m.cond);
    if (why && why !== "same") sendTo(from, "deedRulesNo", { why });
    if (may(from, "view")) sendTo(from, "deedRules", viewFor(from));
    return true;
  }
  if (m.type === "deedRules") {
    if (!expecting(from)) return true;
    const rules: Record<string, RuleState> = {}, limits: Record<string, Limit> = {};
    const rr = m.rules && typeof m.rules === "object" ? (m.rules as Record<string, unknown>) : {};
    for (const [k, v] of Object.entries(rr).slice(0, 300)) { const d = DEFS.get(k); if (d) rules[k] = cleanState(d, v); }
    const ll = m.limits && typeof m.limits === "object" ? (m.limits as Record<string, unknown>) : {};
    for (const [k, v] of Object.entries(ll).slice(0, 300)) if (DEFS.has(k) && (v === "limited" || v === "never")) limits[k] = v;
    const status: Record<string, string> = {}, ss = m.status && typeof m.status === "object" ? (m.status as Record<string, unknown>) : {};
    for (const [k, v] of Object.entries(ss).slice(0, 50)) if (DEFS.has(k) && typeof v === "string") status[k] = oneLine(v, 160);
    theirs[from] = { at: now(), no: false, why: "", name: oneLine(m.name, 40), rules, limits, book: cleanCond(m.book), may: m.may === true, limited: m.limited === true, hard: m.hard === true, status };
    changed();
    return true;
  }
  if (m.type === "deedRulesNo") {
    if (!expecting(from)) return true;
    const why = typeof m.why === "string" ? m.why : "";
    const words = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : (RULE_WHY as Record<string, string>)[why] || "Their Deed said no.";
    const had = theirs[from];
    theirs[from] = had && why !== "view" ? { ...had, why: words } : { at: now(), no: why === "view", why: words, name: "", rules: {}, limits: {}, book: freshCond(), may: false, limited: false, hard: false, status: {} };
    changed();
    return true;
  }
  return false;
}
export const _resetRules = (): void => { for (const k of Object.keys(sentAt)) delete sentAt[Number(k)]; for (const k of Object.keys(lastBreak)) delete lastBreak[k]; };
