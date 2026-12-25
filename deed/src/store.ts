/* WHAT'S IN THIS FILE (store.ts)
   YOUR DEED, SAVED. It's kept on your ACCOUNT (the game's Player.ExtensionSettings, saved by the server) and in this
   browser as a backup, so it follows you between your phone and your PC, and clearin' the browser doesn't undo it.
   What comes back is checked piece by piece: only what's expected, in range, cut to length.
*/
import { W, me, isMember } from "./game";
import { KEY, MAX_KEYS, LEDGER_MAX, DAY, CHECK_DAYS } from "./config";
import { clip, oneLine } from "./text";

export interface Hard { on: boolean; since: number; until: number; checkAt: number; ended: number; }
export interface Ward { name: string; until: number; due: number; seen: number; checked: number; asked: number; deed: boolean; }
export type Kind = "hard" | "key" | "ask" | "safe" | "move" | "read" | "set";
export interface Entry { t: number; by: number; k: Kind; what: string; }
export type Readers = "none" | "keys" | "lovers" | "white" | "friends" | "all";
export interface Store {
  v: 1;
  keys: number[];                 // keyholders you added by member number
  stock: boolean;                 // on the farm's books (the farm's word)
  stockAt: number;
  hard: Hard;
  wards: Record<string, Ward>;    // people whose key you hold
  ledger: Entry[];
  readers: Readers;               // who else may read your Ledger
  themed: boolean;                // the window follows the Themed add-on's colours
  light: boolean;                 // the light version of the farm's colours
  moved: number;                  // when the Dispensary's keys and hardcore came over (0: not yet)
  win: { x: number; y: number; w: number; h: number } | null;
}
export const KINDS: readonly Kind[] = ["hard", "key", "ask", "safe", "move", "read", "set"];
export const READERS: readonly Readers[] = ["none", "keys", "lovers", "white", "friends", "all"];

const fresh = (): Store => ({ v: 1, keys: [], stock: false, stockAt: 0, hard: { on: false, since: 0, until: 0, checkAt: 0, ended: 0 }, wards: {}, ledger: [],
  readers: "keys", themed: false, light: false, moved: 0, win: null });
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
  if (READERS.includes(d.readers as Readers)) s.readers = d.readers as Readers;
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
