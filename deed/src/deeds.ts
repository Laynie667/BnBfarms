/* WHAT'S IN THIS FILE (deeds.ts)
   DEEDS: CONTRACTS THAT HOLD (Stage 4a, Dec 25). A Deed is a list of clauses, each one of the Rule book's rules (set
   how the writer wants) or the writer's own words, and each carryin' its own punishment (after so many breaks in so
   many minutes: what, and whether it starts over, stacks, or does nothin' more). The punishments travel inside it and
   are made on your Deed when you sign.
   • Written, offered to somebody in the room who runs the Deed, read in full, and signed or turned down by them alone.
   • It runs on the game server's clock: so many minutes (up to 30 days), or till it's released. Who may end it early:
     either of you, the writer only, the writer or your keyholders, or the farm (its proprietors). The writer can
     always let you go.
   • While it holds, its rules and punishments are locked: nobody changes them, you can't put a limit on them.
   • Both sides keep a copy. If your Deed's wiped, it comes back the next time you share a room with the writer, with
     the time already served: the seal on your account (a second save, apart from the Deed's own) remembers what you
     signed. Wipe that too and the writer's told it's gone: walkin' away shows, it's never hidden.
   • You can always ask to be let out (the writer and your keyholders hear it, beeped if they're not in the room).
     A Deed till released that hasn't seen its writer in your room for 30 days offers you your freedom; yours to take.
   • Your safeword ends it, outside hardcore (the lines that never move). One that needs hardcore puts you in it for
     its length with the writer holdin' a key, and in hardcore your safeword asks your keyholders instead.
   • On a Deed in PRIVATE_SELF, anybody but you reads only the Deeds they wrote (private.ts).
     writer → you   deedOffer { c }   deedKeep { c }   deedEnd { id }   deedBroke { id, n }   deedWithdraw { id }
     you → writer   deedAnswer { id, ok, signedAt, until }   deedEnded { id, how }   deedGone { id }   deedOutAsk { id }
     anybody → you  deedDealsAsk {}   you → them   deedDeals { list, no?, why? }   (only what they may see)
*/
import { W, me, here, isMember, nameOf, who } from "./game";
import { PROPRIETORS, BOT } from "./config";
import { st, save, changed } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { sendTo, beep, type Msg } from "./wire";
import { runsDeed, sweepPeers, hereSince, ping, askedAt, deedVer } from "./peers";
import { rankOf } from "./ladder";
import { may } from "./perms";
import { hardOn, keyholders, isKey, lock, addKey, unlock, wards } from "./ring";
import { defOf, limitOf, whenDealLive, heldByDeal, cleanSettings, DEAL_ID, memo, remember, mergeFrom, MERGE } from "./rules/engine";
import { diceSigns, verAtLeast } from "./dice";
import { putPun, dropDealPuns, onClauseBroken, summary as punSummary, punOf, type PunMake, PUN_WHY, type PunWhy } from "./rules/punish";
import { cleanPunCfg, type RuleState, type Cond } from "./rules/types";
import { cleanCond, condWords } from "./rules/cond";
import { cleanSrc } from "./rules/outfit";
import { bindPlan, dropBound, whenBound, planSetWords, boundCount, type PlanSet } from "./shifts";
import { onlyTheirs } from "./private";
import { bump } from "./tally";

export type EndBy = "either" | "writer" | "keys" | "farm";
export const END_WORDS: Record<EndBy, string> = { either: "either of you", writer: "the writer only", keys: "the writer or your keyholders", farm: "the farm (its proprietors)" };
export type DealSt = "draft" | "offered" | "signed" | "ended" | "declined";
export interface Clause { k: "rule" | "text" | "shift"; rule: string; set: Record<string, unknown>; text: string; pi: number[]; n: number; win: number; again: "restart" | "stack" | "ignore"; climb?: boolean;
  sp?: PlanSet;     // (a shift clause: the shift it holds you to, Dec 25)
  cond?: Cond; }    // (a rule clause's own "when", in place of the Deed's: Jan 2, 2027)
export interface Deal {
  id: string; title: string; note: string; writer: number; signer: number;
  clauses: Clause[]; puns: PunMake[];
  mins: number; end: EndBy; hard: boolean;
  cond: Cond;       // when its rules hold (Jan 2, 2027, Laynie: "set variables of when rules apply or dont"): always, by default
  st: DealSt; at: number; signedAt: number; until: number; endedAt: number; how: string; seen: number; told: boolean;
  pmap: string[]; was: Record<string, unknown>;
}
export const MAX_CLAUSES = 20, MAX_PUNS = 6, MAX_LIVE = 10, MAX_OFFERS = 5, MAX_MINS = 30 * 1440, FREE_DAYS = 30;
// a Deed with a "when" goes only to a Deed that can hold one (an older one would hold its rules all the time)
export const WHEN_FROM = "0.35.0";
const DAY = 86400000, SEAL = "FarmhandDeedSeal";

// ── checkin' one ──
const int = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
const str = (v: unknown, n: number): string => oneLine(typeof v === "string" ? v : "", n);
function cleanMake(raw: unknown): PunMake | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || !["item", "rule", "lines", "dose", "krypto", "outfit", "curse", "shift"].includes(String(x.kind))) return null;
  const m: Record<string, unknown> = { kind: x.kind, name: str(x.name, 40), mins: int(x.mins, 0, 10080, 30), tell: x.tell === true };
  // (gear from what's worn, one named, a craft, the signer's own craft, or an outfit code: outfit/rules/outfit.ts)
  if (x.kind === "item") Object.assign(m, cleanSrc(x), { group: str(x.group, 40), lock: str(x.lock, 40), off: x.off !== false });
  if (x.kind === "outfit" || x.kind === "curse") Object.assign(m, cleanSrc(x), { group: str(x.group, 40), lock: str(x.lock, 40), off: x.off !== false,
    kinds: (Array.isArray(x.kinds) ? x.kinds : []).filter((k) => k === "item" || k === "cloth" || k === "body"), empty: x.empty === true, strict: x.strict !== false });
  if (x.kind === "shift" && x.shift && typeof x.shift === "object") m.shift = x.shift;
  if (x.kind === "rule") { m.rule = str(x.rule, 40); if (x.rset && typeof x.rset === "object" && defOf(String(m.rule))) m.rset = cleanSettings(String(m.rule), x.rset); }
  if (x.kind === "lines") Object.assign(m, { text: str(x.text, 200), count: int(x.count, 1, 100, 10), quiet: x.quiet !== false });
  if (x.kind === "dose") {
    const ds = Array.isArray(x.doses) ? x.doses.slice(0, 4) : [];
    m.doses = ds.map((o) => { const d = o && typeof o === "object" ? (o as Record<string, unknown>) : {};
      return { id: str(d.id, 30), strength: str(d.strength, 10), p: str(d.p, 60), lu: str(d.lu, 8), len: int(d.len, 0, 10080, 0), hook: Array.isArray(d.hook) ? d.hook.slice(0, 5).map((h) => str(h, 160)).filter(Boolean) : undefined }; });
    Object.assign(m, { how: str(x.how, 8), every: int(x.every, 5, 240, 30) });
  }
  return m as PunMake;
}
function cleanClause(raw: unknown, nPuns: number): Clause | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x) return null;
  const pc = cleanPunCfg({ ids: [], n: x.n, win: x.win, again: x.again });
  const pi = Array.isArray(x.pi) ? [...new Set(x.pi.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < nPuns))].slice(0, MAX_PUNS) : [];
  const c: Clause = { k: x.k === "rule" ? "rule" : x.k === "shift" ? "shift" : "text", rule: "", set: {}, text: "", pi, n: pc.n, win: pc.win, again: pc.again };
  if (x.climb === true && pi.length > 1) c.climb = true;   // (broken again within a week: the next of its punishments, in order)
  if (c.k === "rule") { const r = str(x.rule, 40); if (!defOf(r)) return null; c.rule = r; c.set = cleanSettings(r, x.set); if (x.cond && typeof x.cond === "object") c.cond = bareCond(cleanCond(x.cond)); }
  else if (c.k === "shift") { c.sp = cleanSp(x.sp); const w = planSetWords(c.sp); if (!w.ok) return null; c.text = w.words; }
  else { c.text = str(x.text, 300); if (!c.text) return null; }
  return c;
}
// a shift clause's shift: only what a shift is set with
function cleanSp(v: unknown): PlanSet {
  const x = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const n = (k: string, lo: number, hi: number, d: number): number => int(x[k], lo, hi, d);
  return { kind: x.kind === "hand" || x.kind === "drone" ? x.kind : "stock", dkind: str(x.dkind, 20) || "labour", name: str(x.name, 40), mode: x.mode === "len" || x.mode === "week" ? x.mode : "days",
    days: Array.isArray(x.days) ? x.days.filter((d) => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6) : [1, 2, 3, 4, 5],
    from: n("from", 0, 1439, 540), to: n("to", 1, 1440, 600), mins: n("mins", 15, 720, 60), hours: n("hours", 1, 60, 5), auto: x.auto !== false, pauses: n("pauses", 0, 5, 3),
    early: x.early !== false, dress: x.dress !== false };
}
// a Deed's "when" has no end date of its own (the Deed's length is that)
const bareCond = (c: Cond): Cond => ({ ...c, until: 0 });
export const always = (c: Cond | undefined): boolean => !c || condWords(c) === "always";
export const hasWhen = (c: Deal): boolean => !always(c.cond) || c.clauses.some((k) => k.k === "rule" && !always(k.cond));
// when a clause's rule holds: its own "when", else the Deed's
export const whenOf = (c: Deal, k: Clause): Cond => (k.k === "rule" && k.cond && !always(k.cond) ? k.cond : c.cond);
const isEnd = (v: unknown): v is EndBy => v === "either" || v === "writer" || v === "keys" || v === "farm";
const isSt = (v: unknown): v is DealSt => v === "draft" || v === "offered" || v === "signed" || v === "ended" || v === "declined";
// (Jan 2, 2027, Laynie: "On the contracts, where it controls their orgasms, id like that part removed, and maybe add denial
// switches keyholders can turn on and off") the farm's Deeds don't hold your orgasms any more: a farm Deed's orgasm clause
// becomes a line sayin' so, with nothin' to break, and the rule goes back how it was (cleanDeeds). The denial switch
// (denial.ts) is there instead.
export const FARM_LETS_GO = ["body.orgasm"];
const LET_GO = "Your orgasms: the farm let this clause go. Denial is a switch now, in your keyholders' hands (and the farm's conditioning, if you let it).";
const letGo = (c: Clause): Clause => ({ k: "text", rule: "", set: {}, text: LET_GO, pi: [], n: c.n, win: c.win, again: c.again });
export function cleanDeal(id: string, raw: unknown): Deal | null {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!x || !DEAL_ID.test(id)) return null;
  // (outfit codes are big: a Deed carries 48,000 letters of them at most)
  let codes = 0;
  const puns = (Array.isArray(x.puns) ? x.puns : []).slice(0, MAX_PUNS).map(cleanMake).filter((p): p is PunMake => !!p)
    .filter((p) => { const n = typeof p.code === "string" ? p.code.length : 0; codes += n; return codes <= 48000; });
  const clauses = (Array.isArray(x.clauses) ? x.clauses : []).slice(0, MAX_CLAUSES).map((c) => cleanClause(c, puns.length)).filter((c): c is Clause => !!c)
    .map((c) => (x.writer === BOT && c.k === "rule" && FARM_LETS_GO.includes(c.rule) ? letGo(c) : c));
  const rules = clauses.filter((c) => c.k === "rule").map((c) => c.rule);
  if (new Set(rules).size !== rules.length) return null;   // (one clause a rule)
  const T = 4e12;
  return {
    id, title: str(x.title, 60) || "A Deed", note: str(x.note, 1000), writer: isMember(x.writer) ? x.writer : 0, signer: isMember(x.signer) ? x.signer : 0,
    clauses, puns, mins: int(x.mins, 0, MAX_MINS, 1440), end: isEnd(x.end) ? x.end : "writer", hard: x.hard === true, cond: bareCond(cleanCond(x.cond)),
    st: isSt(x.st) ? x.st : "draft", at: int(x.at, 0, T, 0), signedAt: int(x.signedAt, 0, T, 0), until: int(x.until, 0, T, 0), endedAt: int(x.endedAt, 0, T, 0),
    how: str(x.how, 20), seen: int(x.seen, 0, T, 0), told: x.told !== false,
    pmap: Array.isArray(x.pmap) ? x.pmap.slice(0, MAX_PUNS).map((p) => (typeof p === "string" && /^p[a-z0-9]{1,12}$/.test(p) ? p : "")) : [],
    was: x.was && typeof x.was === "object" ? (x.was as Record<string, unknown>) : {},
  };
}
// the parts both sides agree on (what's offered, what's kept)
const terms = (c: Deal): Record<string, unknown> => ({ id: c.id, title: c.title, note: c.note, writer: c.writer, signer: c.signer, clauses: c.clauses, puns: c.puns, mins: c.mins, end: c.end, hard: c.hard, cond: c.cond });

const mine = (): Record<string, Deal> => st().deeds.mine as Record<string, Deal>;
const wrote = (): Record<string, Deal> => st().deeds.wrote as Record<string, Deal>;
export const dealsMine = (): Deal[] => Object.values(mine()).sort((a, b) => b.at - a.at);
export const dealsWrote = (): Deal[] => Object.values(wrote()).sort((a, b) => b.at - a.at);
export const dealOf = (id: string): Deal | undefined => mine()[id] || wrote()[id];
export const live = (c: Deal | undefined): boolean => !!c && c.st === "signed" && (!c.until || now() < c.until);
export function cleanDeeds(): void {
  for (const side of [mine(), wrote()]) for (const k of Object.keys(side)) { const c = cleanDeal(k, side[k]); if (c) side[k] = c; else delete side[k]; }
  // a farm Deed that held your orgasm rule lets it go (above): back how it was, or the next Deed waitin' for it takes its turn
  for (const id of FARM_LETS_GO) {
    const s = st().rules[id], c = s && s.ct ? mine()[s.ct] : undefined;
    if (!c || c.writer !== BOT) continue;
    const w = c.was[id];
    if (w && typeof w === "object") { const r = JSON.parse(JSON.stringify(w)) as RuleState; delete r.ct; st().rules[id] = r; } else delete st().rules[id];
    delete c.was[id];
    add(BOT, "deed", "the farm let go of the orgasm clause in \u201c" + c.title + "\u201d");
    try { takeOver(id, c.id); } catch (e) { /* fine */ }
  }
  // a rule that thinks a Deed holds it, with no such Deed live: it's let go
  for (const s of Object.values(st().rules) as RuleState[]) if (s.ct && !live(mine()[s.ct])) delete s.ct;
  trim();
}
function trim(): void {
  for (const side of [mine(), wrote()]) {
    const done = Object.values(side).filter((c) => c.st === "ended" || c.st === "declined").sort((a, b) => (b.endedAt || b.at) - (a.endedAt || a.at));
    for (const c of done.slice(15)) delete side[c.id];
  }
}
const newId = (): string => { let id = ""; do id = "d" + Math.random().toString(36).slice(2, 10).padEnd(8, "0"); while (dealOf(id)); return id; };
const left = (c: Deal): string => (!c.until ? "till it's released" : mins((c.until - now()) / 60000) + " left");
export function mins(m: number): string {
  m = Math.max(0, Math.round(m));
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), r = m % 60;
  return [d ? d + " day" + (d === 1 ? "" : "s") : "", h ? h + " h" : "", !d && r ? r + " min" : ""].filter(Boolean).join(" ") || "0 min";
}
export const lengthWords = (c: { mins: number }): string => (c.mins ? mins(c.mins) : "till it's released");
export const clauseWords = (c: Deal, k: Clause): string => (k.k === "rule" ? "\u201c" + ((defOf(k.rule) || { name: k.rule }).name) + "\u201d" : k.k === "shift" ? "a shift: " + k.text : "\u201c" + k.text + "\u201d");
// how a rule's set, in words (so the one signin' reads exactly what it asks)
export function setWords(rule: string, set: Record<string, unknown>): string {
  const d = defOf(rule);
  if (!d) return "";
  const out: string[] = [];
  for (const s of d.settings) {
    const v = s.id in set ? set[s.id] : s.def;
    let w = "";
    if (s.kind === "toggle") w = v === true ? "yes" : "no";
    else if (s.kind === "choice" || s.kind === "rank") w = ((s.options || []).find((o) => o.id === v) || { label: String(v) }).label;
    else if (s.kind === "picks") w = Array.isArray(v) ? v.map((x) => ((s.options || []).find((o) => o.id === x) || { label: String(x) }).label).join(", ") : "";
    else if (s.kind === "members") w = Array.isArray(v) ? v.map((m) => nameOf(Number(m))).join(", ") : "";
    else if (s.kind === "pairs") w = Array.isArray(v) ? v.map((p) => (Array.isArray(p) ? p[0] + " = " + p[1] : "")).join("; ") : "";
    else if (Array.isArray(v)) w = v.map((x) => "\u201c" + x + "\u201d").join(", ");
    else w = String(v === undefined || v === null ? "" : v);
    if (w && w !== "\u201c\u201d") out.push((s.label ? s.label.replace(/\s*\(.*\)$/, "") + ": " : "") + w);
  }
  return out.join(" · ");
}
// a punishment a Deed carries, in words (before it's made on the signer's Deed)
const gearWords = (x: Record<string, unknown>): string => (x.from === "worn" ? "what they're wearin' there when they sign" : x.from === "craft" ? "the writer's craft " + (x.craft && typeof x.craft === "object" ? "\u201c" + str((x.craft as Record<string, unknown>).Name, 40) + "\u201d" : "")
  : x.from === "theirs" ? "their own craft \u201c" + str(x.cn, 40) + "\u201d" : x.from === "code" ? "that slot's piece of an outfit" : str(x.asset, 60));
const kindWords = (v: unknown): string => { const k = Array.isArray(v) && v.length ? v : ["item"]; return k.map((y) => (y === "item" ? "restraints" : y === "cloth" ? "clothes" : "the body's own")).join(" and "); };
export function makeWords(m: PunMake): string {
  const x = m as Record<string, unknown>, len = Number(x.mins) > 0 ? ", " + mins(Number(x.mins)) : "";
  switch (x.kind) {
    case "lines": return x.count + " lines of \u201c" + str(x.text, 200) + "\u201d" + (x.quiet !== false ? " (no talkin' out loud till they're written)" : "") + (Number(x.mins) > 0 ? ", over anyway after " + mins(Number(x.mins)) : "");
    case "rule": return "\u201c" + ((defOf(String(x.rule)) || { name: String(x.rule) }).name) + "\u201d forced on" + (Number(x.mins) > 0 ? len : ", till it's lifted");
    case "item": return gearWords(x) + " on " + str(x.group, 40) + (x.lock ? ", locked" : "") + (Number(x.mins) > 0 ? len : ", till it's lifted");
    case "outfit": return (x.from === "worn" ? "what they're wearin' when they sign (" + kindWords(x.kinds) + "), held on" : "an outfit put on them and held (" + kindWords(x.kinds) + ")") + (x.lock ? ", locked" : "") + (Number(x.mins) > 0 ? len : ", till it's lifted");
    case "curse": return (x.from === "code" ? "an outfit put on them and cursed" : ["craft", "theirs", "named"].includes(String(x.from)) && x.group ? gearWords(x) + " put on " + str(x.group, 40) + " and cursed"
      : "the " + kindWords(x.kinds) + " they're wearin' cursed" + (x.empty === true ? ", the bare slots kept bare" : "")) + (x.lock ? ", locked" : "") + (Number(x.mins) > 0 ? len : ", till it's lifted");
    case "shift": { const s = (x.shift && typeof x.shift === "object" ? x.shift : {}) as Record<string, unknown>;
      return "a " + mins(int(s.mins, 15, 720, 60)) + " shift owed as " + (s.kind === "hand" ? "a farmhand" : s.kind === "drone" ? "a drone (" + str(s.dkind, 20) + ")" : "livestock") + (Number(x.mins) > 0 ? ", to be worked within " + mins(Number(x.mins)) : ", till it's worked"); }
    case "dose": return "a dose: " + (Array.isArray(x.doses) ? (x.doses as Record<string, unknown>[]).map((d) => str(d.id, 30) + (d.strength && d.strength !== "whole" ? " (" + str(d.strength, 10) + ")" : "")).join(", ") : "") + (x.how && x.how !== "once" ? ", " + ({ later: "time-release", drip: "on a drip", shot: "an injector" } as Record<string, string>)[String(x.how)] : "");
    case "krypto": return "their kryptonite, from the farm's books" + len;
  }
  return String(x.kind);
}
const punLabel = (c: Deal, i: number): string => (c.puns[i] ? (str(c.puns[i].name, 40) || String(c.puns[i].kind)) : "");
export const brings = (c: Deal, k: Clause): string => (k.pi.length
  ? (k.n > 1 ? "after " + k.n + " breaks in " + mins(k.win) + ": " : "") +
    (k.climb && k.pi.length > 1
      ? "a ladder, one step at a time: first " + k.pi.map((i) => punLabel(c, i)).filter(Boolean).join(", then ") + " (broken again inside a week, it's the next step up; the top holds; a clean week starts it back at the bottom)"
      : k.pi.map((i) => punLabel(c, i)).filter(Boolean).join(", ") + (k.again === "restart" ? " (broken again, it starts over)" : k.again === "ignore" ? "" : " (broken again, it stacks)"))
  : "nothin' but a mark in your Ledger");

// ── the seal: what you signed, on your account apart from the Deed's own save ──
type Seal = { i: string; w: number; u: number }[];
function sealRead(): Seal {
  try {
    const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings[SEAL];
    if (typeof raw !== "string" || !raw || !W.LZString) return [];
    const o = JSON.parse(W.LZString.decompressFromBase64(raw) || "[]");
    return Array.isArray(o) ? o.filter((x) => x && DEAL_ID.test(String(x.i)) && isMember(x.w)).slice(0, 30) : [];
  } catch (e) { return []; }
}
function sealWrite(s: Seal): void {
  try {
    if (!W.Player || !W.Player.ExtensionSettings || !W.LZString) return;
    W.Player.ExtensionSettings[SEAL] = W.LZString.compressToBase64(JSON.stringify(s.slice(-30)));
    if (typeof W.ServerPlayerExtensionSettingsSync === "function") W.ServerPlayerExtensionSettingsSync(SEAL);
  } catch (e) { /* fine */ }
}
const sealed = (id: string, w: number): boolean => sealRead().some((x) => x.i === id && x.w === w && (!x.u || x.u > now()));
const sealOn = (c: Deal): void => sealWrite(sealRead().filter((x) => x.i !== c.id && (!x.u || x.u > now())).concat([{ i: c.id, w: c.writer, u: c.until }]));
const sealOff = (id: string): void => { const s = sealRead(); if (s.some((x) => x.i === id)) sealWrite(s.filter((x) => x.i !== id)); };

// ── writin' (your own drafts) ──
export function newDraft(): Deal {
  const c = cleanDeal(newId(), { writer: me(), st: "draft", at: now(), mins: 1440, end: "writer" }) as Deal;
  wrote()[c.id] = c; save(); changed();
  return c;
}
export function putDraft(id: string, patch: Record<string, unknown>): string {
  const c = wrote()[id];
  if (!c || c.st !== "draft") return "That's not a draft of yours any more.";
  const next = cleanDeal(id, { ...c, ...patch, id, writer: me(), st: "draft" });
  if (!next) return "That doesn't fit: one clause a rule.";
  wrote()[id] = next; save(); changed();
  return "";
}
export function dropDraft(id: string): boolean {
  const c = wrote()[id];
  if (!c || (c.st !== "draft" && c.st !== "ended" && c.st !== "declined")) return false;
  delete wrote()[id]; save(); changed();
  return true;
}
// offered to somebody in the room who runs the Deed
export function offer(id: string, to: number): string {
  const c = wrote()[id];
  if (!c || c.st !== "draft") return "That's not a draft of yours.";
  if (!isMember(to) || to === me()) return "Offer it to somebody else.";
  if (!runsDeed(to)) { if (here(to)) { ping(to, true); return "Checkin' their Deed's there: try again in a few seconds."; } return "They need to be in the room, with the Deed."; }
  if (!c.clauses.length) return "A Deed needs a clause or two first.";
  if (hasWhen(c) && !verAtLeast(deedVer(to), WHEN_FROM)) return "Their Deed's too old for a “when”: it would hold these rules all the time. They need " + WHEN_FROM + " or newer (or take the “when” off).";
  c.signer = to; c.st = "offered"; c.at = now();
  if (!sendTo(to, "deedOffer", { c: terms(c) })) { c.st = "draft"; return "It didn't send: try again in a moment."; }
  add(me(), "deed", "offered the Deed \u201c" + c.title + "\u201d to " + nameOf(to), true);
  save(); changed();
  return "";
}
// offers this Deed took back this session (Dec 29: a draft thrown away after it was taken back is gone from wrote(),
// so its id is kept here; a yes for a Deed somebody else wrote, the farm's own included, is none of this Deed's business)
const tookBack = new Set<string>();
export function withdraw(id: string): boolean {
  const c = wrote()[id];
  if (!c || c.st !== "offered") return false;
  tookBack.add(id);
  // (Dec 29: taken back, it used to stay in their list, signable; now their Deed's told, and a yes that comes anyway
  // is ended straight back: deedAnswer below)
  const to = c.signer;
  c.st = "draft"; c.signer = 0; save(); changed();
  if (to && here(to)) sendTo(to, "deedWithdraw", { id });
  return true;
}

// ── signin' (yours) ──
export type SignWhy = "nosuch" | "blocked" | "never" | "held" | "hardkeys" | "full" | "pun" | "shifts";
export const SIGN_WHY: Record<SignWhy, string> = {
  nosuch: "That offer isn't here any more.", blocked: "You've blocked the writer.", never: "One of its rules is a limit of yours: it can't be signed.",
  held: "Another Deed of yours holds one of its rules already.", hardkeys: "You're in hardcore and the writer doesn't hold a key: your keyholders would have to add them first.",
  full: "You've as many Deeds runnin' as the Deed holds.", pun: "One of its punishments can't be made on your Deed",
  shifts: "You've as many shifts held by Deeds and punishments as the Deed keeps.",
};
export function signCheck(c: Deal): { why: SignWhy; what?: string } | null {
  if (c.st !== "offered" || c.signer !== me()) return { why: "nosuch" };
  if (rankOf(c.writer) === "blocked") return { why: "blocked" };
  for (const k of c.clauses) if (k.k === "rule") {
    if (limitOf(k.rule) === "never") return { why: "never", what: (defOf(k.rule) || { name: k.rule }).name };
  }
  const sh = c.clauses.filter((k) => k.k === "shift").length;
  if (sh && boundCount() + sh > 10) return { why: "shifts" };
  if (c.hard && hardOn() && !isKey(c.writer)) return { why: "hardkeys" };
  if (dealsMine().filter(live).length >= MAX_LIVE) return { why: "full" };
  return null;
}
function apply(c: Deal, fresh: boolean): void {
  // a shift clause: the shift's yours for as long as it binds (set once; applied again, it's the same one)
  c.clauses.forEach((k, n) => { if (k.k === "shift" && k.sp) bindPlan({ ct: c.id, cn: n }, k.sp, c.writer); });
  for (const k of c.clauses) if (k.k === "rule" && !heldByOther(k.rule, c.id)) applyRule(c, k, fresh);
}
function applyRule(c: Deal, k: Clause, fresh: boolean): void {
  const d = defOf(k.rule);
  if (!d) return;
  if (fresh) c.was[k.rule] = st().rules[k.rule] ? JSON.parse(JSON.stringify(st().rules[k.rule])) : null;
  st().rules[k.rule] = { on: true, enforce: d.canEnforce, log: d.canLog, set: cleanSettings(k.rule, k.set), own: true, cond: JSON.parse(JSON.stringify(whenOf(c, k))) as Cond, by: c.writer, at: now(),
    pun: { ids: k.pi.map((i) => c.pmap[i]).filter(Boolean), n: k.n, win: k.win, again: k.again, ...(k.climb ? { climb: true } : {}) }, ct: c.id };
}
// FIRST COME, FIRST SERVED (Dec 25, Laynie: "first come, first serve maybe? instead of denying contracts because a
// duplicate rule exist"). A rule another of your Deeds holds already: this Deed's clause waits its turn, and takes over
// the moment the first lets go (the oldest waitin' first). Meanwhile a few lists add up (forbidden words, titles,
// swapped words, the voice's lines: engine.ts MERGE); everything else is the first one's, and its punishments.
const heldByOther = (rule: string, id: string): boolean => { const h = heldByDeal(rule); return !!h && h !== id; };
export function waitsBehind(c: Deal, k: Clause): Deal | null {
  if (k.k !== "rule") return null;
  const h = heldByDeal(k.rule);
  return h && h !== c.id ? mine()[h] || null : null;
}
export const adds = (rule: string): boolean => !!MERGE[rule];
let quiet = false;   // (the safeword endin' them all: nobody takes a turn)
function takeOver(rule: string, from: string): Deal | null {
  if (quiet) return null;
  const next = dealsMine().filter((d) => d.id !== from && live(d) && d.clauses.some((k) => k.k === "rule" && k.rule === rule)).sort((a, b) => (a.signedAt || 0) - (b.signedAt || 0))[0];
  if (!next) return null;
  const k = next.clauses.find((x) => x.k === "rule" && x.rule === rule)!;
  applyRule(next, k, true);
  return next;
}
mergeFrom((rule) => dealsMine().filter((c) => live(c) && heldByOther(rule, c.id)).flatMap((c) => c.clauses.filter((k) => k.k === "rule" && k.rule === rule).map((k) => cleanSettings(rule, k.set) as Record<string, unknown>)));
function makePuns(c: Deal): { ok: true } | { ok: false; why: string } {
  c.pmap = [];
  for (const m of c.puns) {
    const r = putPun(c.writer, m, c.id);
    if (r.why) { dropDealPuns(c.id); c.pmap = []; return { ok: false, why: "\u201c" + (str(m.name, 40) || String(m.kind)) + "\u201d: " + (PUN_WHY[r.why as PunWhy] || r.why) }; }
    c.pmap.push(r.id);
  }
  return { ok: true };
}
export function sign(id: string): string {
  const c = mine()[id];
  if (!c) return SIGN_WHY.nosuch;
  const bad = signCheck(c);
  if (bad) return SIGN_WHY[bad.why] + (bad.what ? " (" + bad.what + ")" : "");
  const p = makePuns(c);
  if (!p.ok) return SIGN_WHY.pun + ": " + p.why;
  if (c.hard) {
    if (!isKey(c.writer)) addKey(c.writer);
    if (!hardOn()) lock(c.mins ? Math.min(30, Math.max(1, Math.ceil(c.mins / 1440))) : 0);
  }
  c.was = {};
  apply(c, true);
  c.st = "signed"; c.signedAt = now(); c.until = c.mins ? c.signedAt + c.mins * 60000 : 0; c.seen = now(); c.told = true;
  sealOn(c);
  bump("signed");
  add(c.writer, "deed", "signed the Deed \u201c" + c.title + "\u201d written by " + nameOf(c.writer) + " (" + lengthWords(c) + ")", true);
  note("You signed \u201c" + c.title + "\u201d. It holds " + (c.until ? "for " + mins(c.mins) : "till it's released") + ".");
  sendTo(c.writer, "deedAnswer", { id: c.id, ok: true, signedAt: c.signedAt, until: c.until });
  save(true); changed();
  return "";
}
export function decline(id: string): boolean {
  const c = mine()[id];
  if (!c || c.st !== "offered") return false;
  c.st = "declined"; c.endedAt = now();
  sendTo(c.writer, "deedAnswer", { id: c.id, ok: false });
  add(c.writer, "deed", "turned down the Deed \u201c" + c.title + "\u201d from " + nameOf(c.writer), true);
  save(); changed();
  return true;
}

// ── endin' ──
export const HOW_WORDS: Record<string, string> = { time: "its time ran out", writer: "the writer let you go", signer: "you ended it", keys: "a keyholder ended it", farm: "the farm ended it",
  safeword: "your safeword ended it", freedom: "you took your freedom", gone: "it was wiped", plea: "the farm freed you, at your askin'" };
export function mayEnd(c: Deal, by: number): boolean {
  if (!live(c)) return false;
  if (by === c.writer) return true;
  if (by === me()) return c.end === "either";
  if (c.end === "keys" && isKey(by)) return true;
  if (c.end === "farm" && (PROPRIETORS.includes(by) || by === BOT)) return true;
  return false;
}
function release(c: Deal): void {
  const took: Record<string, { d: Deal; rules: string[] }> = {};
  for (const k of c.clauses) {
    if (k.k !== "rule" || !st().rules[k.rule] || st().rules[k.rule].ct !== c.id) continue;
    const w = c.was[k.rule];
    if (w && typeof w === "object") { const s = JSON.parse(JSON.stringify(w)) as RuleState; delete s.ct; st().rules[k.rule] = s; }
    else delete st().rules[k.rule];
    const next = takeOver(k.rule, c.id);   // (a Deed waitin' its turn for it)
    if (next) (took[next.id] = took[next.id] || { d: next, rules: [] }).rules.push((defOf(k.rule) || { name: k.rule }).name);
  }
  for (const t of Object.values(took)) note("\u23f3 \u201c" + t.d.title + "\u201d (" + nameOf(t.d.writer) + "'s) takes its turn: " + t.rules.join(", ") + (t.rules.length > 1 ? " are" : " is") + " its now.");
  for (let n = 0; n < c.clauses.length; n++) delete st().breaks["deal." + c.id + "." + n];
  dropDealPuns(c.id);
  dropBound({ ct: c.id }, c.writer);
}
export function endDeal(id: string, how: string, by: number): boolean {
  const c = mine()[id];
  if (!c || c.st !== "signed") return false;
  release(c);
  c.st = "ended"; c.endedAt = now(); c.how = how;
  sealOff(c.id);
  bump(how === "time" ? "kept" : how === "safeword" ? "safeworded" : "early");
  c.told = how === "writer" ? true : !!(here(c.writer) && sendTo(c.writer, "deedEnded", { id: c.id, how }));
  add(by || me(), "deed", "\u201c" + c.title + "\u201d (" + nameOf(c.writer) + "'s) ended: " + (HOW_WORDS[how] || how) + (by && by !== me() && by !== c.writer ? " (" + nameOf(by) + ")" : ""), true);
  note("\u201c" + c.title + "\u201d is over: " + (HOW_WORDS[how] || how) + ".");
  save(true); changed();
  return true;
}
// you (where the Deed lets you), or the writer, or a keyholder, or the farm, from their side
export function endIt(id: string): string {
  const c = mine()[id], w = wrote()[id];
  if (c) { if (!mayEnd(c, me())) return "This one isn't yours to end: ask to be let out."; endDeal(id, "signer", me()); return ""; }
  if (w && w.st === "signed") {
    if (!here(w.signer)) return "They need to be in the room for that.";
    sendTo(w.signer, "deedEnd", { id }); return "";
  }
  return "There's no such Deed.";
}
// ── a login without the add-on (Laynie, Dec 24: "tell the writer and keyholders only") ──
// somebody bound by a Deed you wrote, or whose key you hold, three minutes in your room with no Deed answerin'
const missed: Record<number, number> = {};
const wardHard = (mn: number): boolean => { const w = wards()[mn]; return !!w && (w.until > Date.now() || w.due > Date.now()); };
function missing(): void {
  sweepPeers();
  const t = Date.now();   // (the same clock hereSince keeps)
  const watch = new Set<number>();
  for (const c of dealsWrote()) if (c.st === "signed" && (!c.until || t < c.until)) watch.add(c.signer);
  for (const k of Object.keys(wards())) if (wardHard(+k)) watch.add(+k);
  for (const mn of watch) {
    const s = hereSince(mn);
    if (!s || runsDeed(mn) || t - s < 3 * 60000 || Date.now() - (missed[mn] || 0) < 6 * 3600000) continue;
    // (asked straight out first, a minute to answer: only then is it noted)
    if (!askedAt(mn) || Date.now() - askedAt(mn) < 60000) { if (!askedAt(mn)) ping(mn, true); continue; }
    missed[mn] = Date.now();
    const bound = dealsWrote().filter((c) => c.signer === mn && c.st === "signed").map((c) => "\u201c" + c.title + "\u201d");
    add(mn, "deed", nameOf(mn) + " was here without the Deed runnin'" + (bound.length ? " (bound by " + bound.join(", ") + ")" : " (in hardcore, with your key)"), true);
    note("" + who(mn) + " is here without the Deed runnin'" + (bound.length ? ", and your Deed " + bound.join(", ") + " binds them." : ", and you hold a key to their hardcore."));
  }
}
// ── pleas to the farm: anybody can ask the farm to free them, from a Deed or hardcore; only the proprietors read why ──
export function plea(id: string, why: string): string {
  const hard = id === "hard", c = hard ? undefined : mine()[id];
  if (!hard && !live(c)) return "There's no such Deed holdin' you.";
  if (hard && !hardOn()) return "You're not in hardcore.";
  const w = oneLine(why, 600);
  if (w.length < 3) return "Tell the farm why: only the proprietors read it.";
  if (Date.now() - (Number(memo("plea." + id)) || 0) < 10 * 60000) return "You asked a little while ago: they've got it.";
  remember("plea." + id, Date.now());
  const title = c ? c.title : "";
  const ok = here(BOT) ? sendTo(BOT, "deedPlea", { id: hard ? "" : id, hard, title, why: w })
    : beep(BOT, "?plea " + (hard ? "hardcore" : id) + " " + w);
  add(me(), "ask", "asked the farm to free you from " + (hard ? "hardcore" : "\u201c" + title + "\u201d"), true);
  return ok ? "" : "The farm couldn't be reached just now. Try again in a little while.";
}
export const pleaded = (id: string): boolean => Date.now() - (Number(memo("plea." + id)) || 0) < 30 * DAY;
function onFree(m: Msg): void {
  if (m.hard === true) {
    if (!pleaded("hard") || !hardOn()) return;
    unlock(BOT, "the farm freed you, at your askin'");
  } else {
    const id = typeof m.id === "string" ? m.id : "", c = mine()[id];
    if (!c || !live(c) || !pleaded(id)) return;
    endDeal(id, "plea", BOT);
  }
  remember("plea." + (m.hard === true ? "hard" : String(m.id)), undefined);
}
export function freedomDue(c: Deal): boolean { return live(c) && !c.until && now() - (c.seen || c.signedAt) > FREE_DAYS * DAY; }
export function takeFreedom(id: string): boolean { const c = mine()[id]; if (!c || !freedomDue(c)) return false; return endDeal(id, "freedom", me()); }
// outside hardcore your safeword ends every Deed on you
export function dealsSafeword(): string[] {
  const out: string[] = [];
  quiet = true;
  try { for (const c of dealsMine()) if (live(c)) { if (endDeal(c.id, "safeword", me())) out.push("\u201c" + c.title + "\u201d"); } } finally { quiet = false; }
  return out;
}
let askedOut: Record<string, number> = {};
export function askLetOut(id: string): number {
  const c = mine()[id];
  if (!live(c)) return 0;
  if (Date.now() - (askedOut[id] || 0) < 5 * 60000) return -1;
  askedOut[id] = Date.now();
  let n = 0;
  for (const mn of [c!.writer, ...keyholders()].filter((x, i, a) => a.indexOf(x) === i && x !== me())) {
    if (here(mn) && sendTo(mn, "deedOutAsk", { id, title: c!.title })) n++;
    else if (beep(mn, "(The Farmhand's Deed) " + nameOf(me()) + " asks to be let out of the Deed \u201c" + c!.title + "\u201d.")) n++;
  }
  add(me(), "ask", "asked to be let out of \u201c" + c!.title + "\u201d (" + n + " told)", true);
  return n;
}
// a clause in the writer's own words, marked broken by the writer, a keyholder, or (the farm's) a proprietor
export function markBroken(id: string, n: number): string {
  const w = wrote()[id];
  if (!w || w.st !== "signed" || !w.clauses[n] || w.clauses[n].k !== "text") return "There's no such clause.";
  if (!here(w.signer)) return "They need to be in the room for that.";
  sendTo(w.signer, "deedBroke", { id, n });
  return "";
}
function broke(c: Deal, n: number, by: number): void {
  const k = c.clauses[n];
  if (!k || (k.k !== "text" && k.k !== "shift") || !live(c)) return;
  const key = "deal." + c.id + "." + n, S = st();
  (S.breaks[key] = S.breaks[key] || []).push(now());
  if (S.breaks[key].length > 50) S.breaks[key].splice(0, S.breaks[key].length - 50);
  bump("clause");
  if (k.k === "shift") {
    add(me(), "broke", "left a shift early: " + k.text + " (the Deed \u201c" + c.title + "\u201d)", true);
    note("You left a shift your Deed \u201c" + c.title + "\u201d holds you to early: that breaks it (" + k.text + ").");
  } else {
    add(by, "broke", nameOf(by) + " marked \u201c" + k.text + "\u201d broken (the Deed \u201c" + c.title + "\u201d)", true);
    note("" + who(by) + " says you broke \u201c" + k.text + "\u201d (your Deed \u201c" + c.title + "\u201d).");
  }
  onClauseBroken(key, { ids: k.pi.map((i) => c.pmap[i]).filter(Boolean), n: k.n, win: k.win, again: k.again, climb: k.climb }, k.text, c.writer);
  save(); changed();
}
const mayMark = (c: Deal, by: number): boolean => by === c.writer || isKey(by) || (c.end === "farm" && (PROPRIETORS.includes(by) || by === BOT || st().staff.includes(by)));

// ── keepin' both copies (every half minute) ──
const kept: Record<string, number> = {};
export function dealTick(): void {
  if (!me()) return;
  const t = now();
  for (const c of dealsMine()) {
    if (c.st !== "signed") { if (c.st === "ended" && !c.told && here(c.writer) && sendTo(c.writer, "deedEnded", { id: c.id, how: c.how })) { c.told = true; save(); } continue; }
    if (c.until && t >= c.until) { endDeal(c.id, "time", 0); continue; }
    // (the farm's Deeds count the proprietors: 30 days without one in your room, and you're offered your freedom)
    if ((c.writer === BOT ? PROPRIETORS.some(here) : here(c.writer)) && t - c.seen > 60000) { c.seen = t; save(); }
  }
  missing();
  for (const c of dealsWrote()) {
    if (c.st !== "signed") continue;
    if (c.until && t >= c.until) { c.st = "ended"; c.how = "time"; c.endedAt = c.until; save(); changed(); continue; }
    if (runsDeed(c.signer) && Date.now() - (kept[c.id] || 0) > 10 * 60000) { kept[c.id] = Date.now(); sendTo(c.signer, "deedKeep", { c: { ...terms(c), signedAt: c.signedAt, until: c.until, pmap: [] } }); }
  }
}

// ── what comes in ──
let theirs: Record<number, { at: number; list: Deal[]; no?: boolean; why?: string }> = {};
export const theirDeeds = (mn: number) => theirs[mn] || null;
export function askDeeds(mn: number): boolean { return sendTo(mn, "deedDealsAsk", {}); }
function viewFor(mn: number): Deal[] {
  const list = dealsMine().filter((c) => c.st === "signed" || c.st === "ended").slice(0, 20);
  return onlyTheirs(list, mn, (c) => c.writer === mn);
}
export function onDealMsg(m: Msg): boolean {
  const from = m.from;
  if (!/^deed(Offer|Answer|Keep|End|Ended|Gone|Broke|OutAsk|DealsAsk|Deals|Free|Withdraw)$/.test(m.type)) return false;
  if (!isMember(from) || from === me()) return true;
  if (rankOf(from) === "blocked") return true;
  const id = typeof m.id === "string" && DEAL_ID.test(m.id) ? m.id : "";
  switch (m.type) {
    case "deedFree": if (from === BOT) onFree(m); return true;
    case "deedOffer": {
      const raw = m.c && typeof m.c === "object" ? (m.c as Record<string, unknown>) : null;
      if (!raw || typeof raw.id !== "string" || dealOf(raw.id)) return true;
      const c = cleanDeal(raw.id, { ...raw, st: "offered", at: now(), signedAt: 0, until: 0, endedAt: 0, pmap: [], was: {} });
      if (!c || c.writer !== from || c.signer !== me() || !c.clauses.length) return true;
      if (dealsMine().filter((x) => x.st === "offered").length >= MAX_OFFERS) return true;
      mine()[c.id] = c; save(); changed();
      if (diceSigns(c.id, from)) return true;   // (a Deed you lost at dice: dice.ts)
      note("" + who(from) + " offers you a Deed: \u201c" + c.title + "\u201d. /deed deeds to read it in full, and sign it or turn it down.");
      return true;
    }
    case "deedAnswer": {
      const c = wrote()[id];
      // a yes to an offer that's been taken back (or thrown away): ended straight back, so nothin' binds them.
      // (Dec 29, seen live: the farm bot's account runs the Deed too, and its own Deed doesn't hold the farm's Deeds, which
      // the farm writes itself, so every farm Deed was ended the moment it was signed. Unknown ids are left alone now.)
      if (m.ok === true && id && (c ? c.st === "draft" : tookBack.has(id))) { sendTo(from, "deedEnd", { id }); return true; }
      if (!c || c.st !== "offered" || c.signer !== from) return true;
      if (m.ok === true) {
        const t = now(), at = typeof m.signedAt === "number" && Math.abs(m.signedAt - t) < 3600000 ? m.signedAt : t;
        c.st = "signed"; c.signedAt = at; c.until = c.mins ? at + c.mins * 60000 : 0;
        add(from, "deed", nameOf(from) + " signed your Deed \u201c" + c.title + "\u201d (" + lengthWords(c) + ")", true);
        note("" + who(from) + " signed your Deed \u201c" + c.title + "\u201d.");
      } else {
        c.st = "declined"; c.endedAt = now();
        add(from, "deed", nameOf(from) + " turned down your Deed \u201c" + c.title + "\u201d", true);
        note("" + who(from) + " turned down your Deed \u201c" + c.title + "\u201d.");
      }
      save(); changed();
      return true;
    }
    case "deedKeep": {
      // the writer's copy: you've one live (seen), one over (they're told), or none (a wiped Deed: back if your seal says so)
      const raw = m.c && typeof m.c === "object" ? (m.c as Record<string, unknown>) : null;
      if (!raw || typeof raw.id !== "string") return true;
      const have = mine()[raw.id];
      if (have) {
        if (have.writer !== from) return true;
        if (live(have)) { have.seen = now(); save(); }
        else if (have.st === "ended") sendTo(from, "deedEnded", { id: have.id, how: have.how });
        return true;
      }
      const c = cleanDeal(raw.id, { ...raw, st: "signed", at: now(), endedAt: 0, pmap: [], was: {} });
      if (!c || c.writer !== from || c.signer !== me() || !c.signedAt) return true;
      if (!sealed(c.id, from) || (c.until && now() >= c.until)) { sendTo(from, "deedGone", { id: c.id }); return true; }
      if (makePuns(c).ok) {
        apply(c, false); c.seen = now(); c.told = true; mine()[c.id] = c;
        add(from, "deed", "the Deed \u201c" + c.title + "\u201d came back from " + nameOf(from) + "'s copy, with its time served", true);
        note("Your Deed \u201c" + c.title + "\u201d with " + who(from) + " is back: a wiped Deed doesn't end one. " + left(c) + ".");
        save(true); changed();
      }
      return true;
    }
    case "deedWithdraw": {
      const c = mine()[id];
      if (!c || c.st !== "offered" || c.writer !== from) return true;
      delete mine()[id]; save(); changed();
      note("" + who(from) + " took back their offer: \u201c" + c.title + "\u201d. Nothin' to sign there now.");
      return true;
    }
    case "deedEnd": {
      const c = mine()[id];
      if (!c || !mayEnd(c, from)) return true;
      endDeal(id, from === c.writer ? "writer" : c.end === "farm" && (PROPRIETORS.includes(from) || from === BOT) ? "farm" : "keys", from);
      return true;
    }
    case "deedEnded": case "deedGone": {
      const c = wrote()[id];
      if (!c || c.signer !== from || (c.st !== "signed" && c.st !== "offered")) return true;
      c.st = "ended"; c.endedAt = now(); c.how = m.type === "deedGone" ? "gone" : typeof m.how === "string" ? str(m.how, 20) : "";
      add(from, "deed", "your Deed \u201c" + c.title + "\u201d with " + nameOf(from) + " ended: " + (HOW_WORDS[c.how] || c.how).replace(/^you /, "they ").replace(/^your /, "their "), true);
      note("Your Deed \u201c" + c.title + "\u201d with " + who(from) + " is over: " + (HOW_WORDS[c.how] || c.how).replace(/^you /, "they ").replace(/^your /, "their ") + ".");
      save(); changed();
      return true;
    }
    case "deedBroke": {
      const c = mine()[id];
      if (!c || !mayMark(c, from)) return true;
      broke(c, int(m.n, 0, MAX_CLAUSES, -1), from);
      return true;
    }
    case "deedOutAsk": {
      const c = wrote()[id];
      if (c && c.signer === from && c.st === "signed") { note("" + who(from) + " asks to be let out of your Deed \u201c" + c.title + "\u201d. /deed deeds to let them go."); add(from, "ask", nameOf(from) + " asked to be let out of \u201c" + c.title + "\u201d", true); }
      else if (!c) note("" + who(from) + " asks to be let out of their Deed \u201c" + str(m.title, 60) + "\u201d. If you hold a key and it lets keyholders end it, their Deeds are on their page (/deed, then their name).");
      return true;
    }
    case "deedDealsAsk": {
      if (!may(from, "view") && !dealsMine().some((c) => c.writer === from)) { sendTo(from, "deedDeals", { no: true, why: "Their Deed doesn't let you see that." }); return true; }
      sendTo(from, "deedDeals", { list: viewFor(from).map((c) => ({ ...terms(c), st: c.st, signedAt: c.signedAt, until: c.until, endedAt: c.endedAt, how: c.how })), end: viewFor(from).filter((c) => mayEnd(c, from)).map((c) => c.id) });
      return true;
    }
    case "deedDeals": {
      const list = (Array.isArray(m.list) ? m.list : []).slice(0, 20).map((x) => cleanDeal(String((x as Record<string, unknown>).id || ""), x)).filter((c): c is Deal => !!c && c.signer === from);
      theirs[from] = { at: now(), list, no: m.no === true, why: typeof m.why === "string" ? str(m.why, 120) : "" };
      changed();
      return true;
    }
  }
  return true;
}
export function initDeeds(): void {
  cleanDeeds();
  whenDealLive((ct) => live(mine()[ct]));
  // a Deed's shift, left early: that clause is broken (its punishments come as any broken clause's)
  whenBound((pl, how) => { if (pl.ct && how === "early") { const c = mine()[pl.ct]; if (c) broke(c, pl.cn || 0, c.writer); } });
}
// a peek at what it holds, for the UI
export const pmapName = (c: Deal, i: number): string => { const id = c.pmap[i], d = id ? punOf(id) : undefined; return d ? d.name + " (" + punSummary(d) + ")" : (str(c.puns[i] && c.puns[i].name, 40) || String(c.puns[i] && c.puns[i].kind)); };
export const _deeds = { mine, wrote, sealRead, sealWrite, kept, reset: (): void => { theirs = {}; askedOut = {}; tookBack.clear(); for (const k of Object.keys(kept)) delete kept[k]; } };
