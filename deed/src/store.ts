/* WHAT'S IN THIS FILE (store.ts)
   YOUR DEED, SAVED. It's kept on your ACCOUNT (the game's Player.ExtensionSettings, saved by the server) and in this
   browser as a backup, so it follows you between your phone and your PC, and clearin' the browser doesn't undo it.
   What comes back is checked piece by piece: only what's expected, in range, cut to length.
*/
import { W, me, isMember } from "./game";
import { KEY, MAX_KEYS, MAX_MISTRESSES, MAX_STAFF, LEDGER_MAX, DAY, CHECK_DAYS } from "./config";
import { isRank, type Rank } from "./ranks";
import type { RuleState, Cond, Limit } from "./rules/types";
import { clip, oneLine } from "./text";

export interface Hard { on: boolean; since: number; until: number; checkAt: number; ended: number; }
export interface Ward { name: string; until: number; due: number; seen: number; checked: number; asked: number; deed: boolean; }
export type Kind = "hard" | "key" | "ask" | "safe" | "move" | "read" | "set" | "perm" | "rule" | "broke" | "pun" | "curse" | "deed" | "order" | "shift" | "brand" | "note" | "dice";
export interface Entry { t: number; by: number; k: Kind; what: string; }
// one say-so (perms.ts): the lowest place on the ladder that has it, and whether you have it over yourself
export interface Say { min: Rank; self: boolean; }
// a brand (brand.ts): the one you bear, one offered you, and those you've given
export interface Brand { id: string; by: number; byName: string; words: string; slots: string[]; at: number; witness: number; wName: string; st: "offered" | "taken" | "sealed"; asked: number; }
export interface BrandGiven { id: string; to: number; name: string; words: string; at: number; wName: string; }
// a shift (shifts.ts): when you belong to the farm as somethin', and the one you're on
export type ShiftKind = "stock" | "hand" | "drone";
export interface ShiftPlan { id: string; kind: ShiftKind; dkind: string; name: string; mode: "days" | "len" | "week"; days: number[]; from: number; to: number; mins: number; hours: number; auto: boolean; pauses: number; early: boolean; dress: boolean; by: number; at: number; pun?: string; ct?: string; cn?: number; }   // (pun: a punishment's, owed once; ct/cn: a Deed's clause)
export interface ShiftNow { id: string; kind: ShiftKind; dkind: string; name: string; mode: "days" | "len" | "week"; start: number; until: number; need: number; worked: number; last: number; paused: number; pausesLeft: number; early: boolean; dress: boolean; }
// a room setup you kept (roomsave.ts): its settings as the game's own room code (LZString, the editor's Export)
export interface RoomSave { name: string; at: number; code: string; map: boolean; from: string; }
export interface Store {
  v: 1;
  keys: number[];                 // keyholders you added by member number
  stock: boolean;                 // on the farm's books (the farm's word)
  stockAt: number;
  hard: Hard;
  wards: Record<string, Ward>;    // people whose key you hold
  ledger: Entry[];
  perms: Record<string, Say>;     // who may do what (perms.ts; what isn't here is the default)
  preset: string;                 // the preset last put on ("" when changed by hand since)
  mistresses: number[];           // mistresses you (or somebody with the say) added by member number
  staff: number[];                // the farm's staff, as the farm girl says (only counted while you're farm stock)
  rules: Record<string, RuleState>; // the Rule book on you (rules/engine.ts checks each against its definition)
  bookCond: Cond | null;          // the Rule book's own conditions, that rules follow unless they've their own
  limits: Record<string, Limit>;  // your limits, rule by rule (yours alone; frozen in hardcore)
  breaks: Record<string, number[]>; // when each rule was broken lately (for punishments)
  memo: Record<string, string | number | boolean>;
  pun: Record<string, unknown>;   // punishments made (rules/punish.ts checks them once it's loaded)
  running: unknown[];             // punishments runnin' on you
  curses: Record<string, unknown>; // slots cursed (rules/curse.ts checks them)
  curseNever: string[];           // slots you've marked never cursed
  deeds: { mine: Record<string, unknown>; wrote: Record<string, unknown> };   // Deeds bindin' you, and the ones you wrote (deeds.ts checks them) // what rules remember across a relog (your own nickname, the setting a pin replaced, time kept)
  themed: boolean;                // the window follows the Themed add-on's colours
  light: boolean;                 // the light version of the farm's colours
  moved: number;                  // when the Dispensary's keys and hardcore came over (0: not yet)
  tally: Record<string, number>;  // the Tally's counts that last (tally.ts), and "since"
  stats: { wear: Record<string, number>; rules: Record<string, number> };
  names: Record<string, { n: string; must: boolean; by: number; t: number }>; // what you call people (names.ts) // the Tally's time in each piece of gear, and breaks of each rule, all told
  rooms: Record<string, RoomSave>; // room setups you kept (roomsave.ts)
  orders: Record<string, Rank | "off">; // who may give which order (orders.ts): the lowest place that may
  brand: { on: Brand | null; offer: Brand | null; given: BrandGiven[] }; // brand.ts
  shifts: { plans: ShiftPlan[]; now: ShiftNow | null; week: { start: number; ms: number }; done: Record<string, string> }; // shifts.ts
  win: { x: number; y: number; w: number; h: number } | null;
}
export const KINDS: readonly Kind[] = ["hard", "key", "ask", "safe", "move", "read", "set", "perm", "rule", "broke", "pun", "curse", "deed", "order", "shift", "brand"];
// the Ledger's readers as Deed 0.1 kept them, for bringin' over
const OLD_READERS: Record<string, Rank> = { none: "owner", keys: "key", lovers: "lover", white: "white", friends: "friend", all: "public" };
const PERM_ID = /^[a-z][a-z0-9.]{0,30}$/;
const MEMO_ID = /^[a-z][a-zA-Z0-9.]{0,40}$/;

const fresh = (): Store => ({ v: 1, keys: [], stock: false, stockAt: 0, hard: { on: false, since: 0, until: 0, checkAt: 0, ended: 0 }, wards: {}, ledger: [],
  perms: {}, preset: "switch", mistresses: [], staff: [], rules: {}, bookCond: null, limits: {}, breaks: {}, memo: {}, pun: {}, running: [], curses: {}, curseNever: [], deeds: { mine: {}, wrote: {} }, tally: {}, stats: { wear: {}, rules: {} }, names: {}, rooms: {}, orders: {}, brand: { on: null, offer: null, given: [] }, shifts: { plans: [], now: null, week: { start: 0, ms: 0 }, done: {} }, themed: false, light: false, moved: 0, win: null });
const num = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const T = 4e12;   // no time in the Deed is later than this

export function clean(raw: unknown): Store {
  const s = fresh(), d = obj(raw);
  if (!d) return s;
  if (Array.isArray(d.keys)) s.keys = [...new Set(d.keys.filter(isMember))].filter((m) => m !== me()).slice(0, MAX_KEYS);
  s.stock = d.stock === true;
  s.stockAt = num(d.stockAt, 0, T, 0);
  const H = obj(d.hard);
  if (H) {
    s.hard = { on: H.on === true, since: num(H.since, 0, T, 0), until: num(H.until, 0, T, 0), checkAt: num(H.checkAt, 0, T, 0), ended: num(H.ended, 0, T, 0) };
    // an end date can't be further off than the longest there is, counted from when it was locked or last set
    if (s.hard.until && s.hard.since && s.hard.until > Math.max(s.hard.since, s.hard.checkAt) + (CHECK_DAYS + 1) * DAY) s.hard.until = Math.max(s.hard.since, s.hard.checkAt) + CHECK_DAYS * DAY;
  }
  const wards = obj(d.wards);
  if (wards) {
    for (const [k, v] of Object.entries(wards).slice(0, 50)) {
      const x = obj(v);
      if (!/^\d{1,9}$/.test(k) || !x) continue;
      s.wards[k] = { name: oneLine(x.name, 40), until: num(x.until, 0, T, 0), due: num(x.due, 0, T, 0), seen: num(x.seen, 0, T, 0), checked: num(x.checked, 0, T, 0), asked: num(x.asked, 0, T, 0), deed: x.deed === true };
    }
  }
  if (Array.isArray(d.ledger)) {
    s.ledger = d.ledger.map(obj).filter((x): x is Record<string, unknown> => !!x).slice(-LEDGER_MAX).map((x) => ({
      t: num(x.t, 0, T, 0), by: Math.round(num(x.by, 0, 1e9, 0)), k: KINDS.includes(x.k as Kind) ? (x.k as Kind) : "set", what: clip(x.what, 200) }));
  }
  const perms = obj(d.perms);
  if (perms) {
    for (const [k, v] of Object.entries(perms).slice(0, 200)) {
      const x = obj(v);
      if (PERM_ID.test(k) && x && isRank(x.min) && x.min !== "blocked") s.perms[k] = { min: x.min, self: x.self !== false };
    }
  } else if (typeof d.readers === "string" && OLD_READERS[d.readers]) {
    const min = OLD_READERS[d.readers];   // (Deed 0.1's "who reads your Ledger")
    if (min !== "key") { s.perms.ledger = { min, self: true }; s.preset = ""; }
  }
  if (typeof d.preset === "string" && /^[a-z]{0,12}$/.test(d.preset)) s.preset = d.preset;
  const members = (v: unknown, max: number): number[] => (Array.isArray(v) ? [...new Set(v.filter(isMember))].filter((m) => m !== me()).slice(0, max) : []);
  s.mistresses = members(d.mistresses, MAX_MISTRESSES);
  s.staff = members(d.staff, MAX_STAFF);
  // the Rule book's pieces are checked again by the Rule book itself (rules/engine.ts cleanRules), once it's loaded
  const rules = obj(d.rules);
  if (rules) for (const [k, v] of Object.entries(rules).slice(0, 300)) if (PERM_ID.test(k) && obj(v)) s.rules[k] = v as RuleState;
  if (obj(d.bookCond)) s.bookCond = d.bookCond as Cond;
  const limits = obj(d.limits);
  if (limits) for (const [k, v] of Object.entries(limits).slice(0, 300)) if (PERM_ID.test(k) && (v === "limited" || v === "never")) s.limits[k] = v;
  const breaks = obj(d.breaks);
  if (breaks) for (const [k, v] of Object.entries(breaks).slice(0, 300)) if (PERM_ID.test(k) && Array.isArray(v)) s.breaks[k] = v.filter((t) => typeof t === "number" && isFinite(t) && t > 0 && t < T).slice(-50);
  const pun = obj(d.pun);
  if (pun) for (const [k, v] of Object.entries(pun).slice(0, 30)) if (/^p[a-z0-9]{1,12}$/.test(k) && obj(v)) s.pun[k] = v;
  if (Array.isArray(d.running)) s.running = d.running.filter((x) => obj(x)).slice(0, 20);
  const cu = obj(d.curses);
  if (cu) for (const [k, v] of Object.entries(cu).slice(0, 60)) if (/^[A-Za-z0-9]{1,40}$/.test(k) && obj(v)) s.curses[k] = v;
  if (Array.isArray(d.curseNever)) s.curseNever = d.curseNever.filter((x): x is string => typeof x === "string" && /^[A-Za-z0-9]{1,40}$/.test(x)).slice(0, 200);
  const dd = obj(d.deeds);
  if (dd) for (const side of ["mine", "wrote"] as const) {
    const o = obj(dd[side]);
    if (o) for (const [k, v] of Object.entries(o).slice(0, 60)) if (/^d[a-z0-9]{8}$/.test(k) && obj(v)) s.deeds[side][k] = v;
  }
  const memo = obj(d.memo);
  if (memo) for (const [k, v] of Object.entries(memo).slice(0, 200)) if (MEMO_ID.test(k) && ((typeof v === "string" && v.length <= 20000) || (typeof v === "number" && isFinite(v)) || typeof v === "boolean")) s.memo[k] = v;
  const ta = obj(d.tally);
  if (ta) for (const [k, v] of Object.entries(ta).slice(0, 40)) if (/^[a-zA-Z]{1,16}$/.test(k) && typeof v === "number" && isFinite(v) && v >= 0) s.tally[k] = Math.min(v, T);
  const sx = obj(d.stats);
  for (const side of ["wear", "rules"] as const) {
    const o = sx ? obj(sx[side]) : null;
    if (o) for (const [k, v] of Object.entries(o).slice(0, 150)) if (k.length >= 1 && k.length <= 50 && !/[<>]/.test(k) && typeof v === "number" && isFinite(v) && v > 0) s.stats[side][k] = Math.min(v, T);
  }
  const nm = obj(d.names);
  if (nm) for (const [k, v] of Object.entries(nm).slice(0, 200)) {
    const x = obj(v);
    if (/^[1-9][0-9]{0,8}$/.test(k) && x && typeof x.n === "string" && x.n.length > 0 && x.n.length <= 20 && !/[<>]/.test(x.n))
      s.names[k] = { n: x.n, must: x.must === true, by: typeof x.by === "number" && isFinite(x.by) ? x.by : 0, t: typeof x.t === "number" && isFinite(x.t) ? Math.min(x.t, T) : 0 };
  }
  const ro = obj(d.rooms);
  if (ro) for (const [k, v] of Object.entries(ro).slice(0, 12)) {
    const x = obj(v);
    if (!/^r[a-z0-9]{6,10}$/.test(k) || !x || typeof x.code !== "string" || !x.code || x.code.length > 12000 || !/^[A-Za-z0-9+/=$-]+$/.test(x.code)) continue;
    s.rooms[k] = { name: oneLine(x.name, 40) || "A room", at: num(x.at, 0, T, 0), code: x.code, map: x.map === true, from: oneLine(x.from, 40) };
  }
  const od = obj(d.orders);
  if (od) for (const [k, v] of Object.entries(od).slice(0, 30)) if (/^[a-z]{2,10}$/.test(k) && (v === "off" || (isRank(v) && v !== "self" && v !== "blocked"))) s.orders[k] = v as Rank | "off";
  const bd = obj(d.brand), oneBrand = (v: unknown): Brand | null => {
    const x = obj(v);
    if (!x || typeof x.id !== "string" || !/^b[a-z0-9]{6,12}$/.test(x.id) || !isMember(x.by)) return null;
    const stt = x.st === "sealed" || x.st === "taken" ? x.st : "offered";
    return { id: x.id, by: x.by as number, byName: oneLine(x.byName, 40), words: oneLine(x.words, 100), slots: (Array.isArray(x.slots) ? x.slots : []).filter((g): g is string => typeof g === "string" && /^[A-Za-z0-9]{1,40}$/.test(g)).slice(0, 12),
      at: num(x.at, 0, T, 0), witness: isMember(x.witness) ? (x.witness as number) : 0, wName: oneLine(x.wName, 40), st: stt, asked: isMember(x.asked) ? (x.asked as number) : 0 };
  };
  if (bd) {
    s.brand.on = oneBrand(bd.on); s.brand.offer = oneBrand(bd.offer);
    if (s.brand.on && s.brand.on.st !== "sealed") s.brand.on = null;
    s.brand.given = (Array.isArray(bd.given) ? bd.given : []).slice(-30).map((v) => obj(v)).filter((x): x is Record<string, unknown> => !!x && typeof x.id === "string" && isMember(x.to))
      .map((x) => ({ id: oneLine(x.id, 14), to: x.to as number, name: oneLine(x.name, 40), words: oneLine(x.words, 100), at: num(x.at, 0, T, 0), wName: oneLine(x.wName, 40) }));
  }
  const sh = obj(d.shifts);
  if (sh) {
    const kind = (v: unknown): ShiftKind => (v === "hand" || v === "drone" ? v : "stock"), mode = (v: unknown) => (v === "len" || v === "week" ? v : "days") as "days" | "len" | "week";
    const id = (v: unknown): string => (typeof v === "string" && /^s[a-z0-9]{6,10}$/.test(v) ? v : "");
    s.shifts.plans = (Array.isArray(sh.plans) ? sh.plans : []).slice(0, 16).map((v) => obj(v)).filter((x): x is Record<string, unknown> => !!x && !!id(x.id)).map((x) => ({
      id: id(x.id), kind: kind(x.kind), dkind: oneLine(x.dkind, 20) || "labour", name: oneLine(x.name, 40), mode: mode(x.mode),
      days: (Array.isArray(x.days) ? x.days : []).filter((n): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 6).slice(0, 7),
      from: Math.round(num(x.from, 0, 1439, 540)), to: Math.round(num(x.to, 1, 1440, 600)), mins: Math.round(num(x.mins, 15, 720, 60)), hours: Math.round(num(x.hours, 1, 60, 5)),
      auto: x.auto !== false, pauses: Math.round(num(x.pauses, 0, 5, 3)), early: x.early !== false, dress: x.dress !== false, by: isMember(x.by) ? (x.by as number) : 0, at: num(x.at, 0, T, 0),
      ...(typeof x.pun === "string" && /^p[a-z0-9]{1,12}$/.test(x.pun) ? { pun: x.pun } : {}),
      ...(typeof x.ct === "string" && /^d[a-z0-9]{8}$/.test(x.ct) ? { ct: x.ct, cn: Math.round(num(x.cn, 0, 40, 0)) } : {}) }));
    const n = obj(sh.now);
    if (n && id(n.id)) s.shifts.now = { id: id(n.id), kind: kind(n.kind), dkind: oneLine(n.dkind, 20) || "labour", name: oneLine(n.name, 40), mode: mode(n.mode), start: num(n.start, 0, T, 0),
      until: num(n.until, 0, T, 0), need: num(n.need, 0, 1e10, 0), worked: num(n.worked, 0, 1e10, 0), last: num(n.last, 0, T, 0), paused: num(n.paused, 0, T, 0), pausesLeft: Math.round(num(n.pausesLeft, 0, 5, 0)), early: n.early !== false, dress: n.dress === true };
    const wk = obj(sh.week);
    if (wk) s.shifts.week = { start: num(wk.start, 0, T, 0), ms: num(wk.ms, 0, 1e10, 0) };
    const dn = obj(sh.done);
    if (dn) for (const [k, v] of Object.entries(dn).slice(0, 12)) if (id(k) && typeof v === "string" && v.length <= 12) s.shifts.done[k] = v;
  }
  s.themed = d.themed === true;
  s.light = d.light === true;
  s.moved = num(d.moved, 0, T, 0);
  const win = obj(d.win);
  if (win) s.win = { x: num(win.x, 0, 1e5, 40), y: num(win.y, 0, 1e5, 40), w: num(win.w, 300, 1e5, 720), h: num(win.h, 240, 1e5, 560) };
  return s;
}

let S: Store | null = null, saveT: ReturnType<typeof setTimeout> | undefined;
const listeners: (() => void)[] = [];

const localKey = (): string => "fdeed-" + me();
function fromAccount(): unknown {
  try {
    const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings[KEY];
    if (typeof raw !== "string" || !raw || !W.LZString) return null;
    const txt = W.LZString.decompressFromBase64(raw);
    return txt ? JSON.parse(txt) : null;
  } catch (e) { return null; }
}
function fromBrowser(): unknown { try { return JSON.parse(String(W.localStorage.getItem(localKey()))); } catch (e) { return null; } }

// the account wins: it's the one that follows you about. With no account copy (a new account, or one somebody cleared)
// the browser's backup is used, and saved back to the account.
export function load(): Store {
  const acct = fromAccount();
  S = clean(acct || fromBrowser());
  if (!acct && fromBrowser()) save(true);
  return S;
}
export const st = (): Store => S || load();
export const loaded = (): boolean => !!S;

export function save(soon?: boolean): void {
  if (saveT) clearTimeout(saveT);
  const go = (): void => {
    if (!S) return;
    try { W.localStorage.setItem(localKey(), JSON.stringify(S)); } catch (e) { /* a private window: fine */ }
    try {
      if (W.Player && W.Player.ExtensionSettings && W.LZString && typeof W.ServerPlayerExtensionSettingsSync === "function") {
        W.Player.ExtensionSettings[KEY] = W.LZString.compressToBase64(JSON.stringify(S));
        W.ServerPlayerExtensionSettingsSync(KEY);
      }
    } catch (e) { console.warn("[Deed] couldn't save to your account:", e); }
  };
  if (soon) go(); else saveT = setTimeout(go, 1500);
  changed();
}
// anything that shows the Deed (the window, other add-ons) hears about every change
export function onChange(f: () => void): void { listeners.push(f); }
export function changed(): void { for (const f of listeners) { try { f(); } catch (e) { /* fine */ } } }
