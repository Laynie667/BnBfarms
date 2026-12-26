/* WHAT'S IN THIS FILE (ledger.ts)
   THE LEDGER: everythin' your Deed does, kept. Hardcore on and off, end dates set, keyholders checkin' in, lettin' you
   out, you askin' out, your safeword, keyholders added or taken off, and who's read it. Every entry is counted on the
   server's clock. The last 400 are kept.
   Readin' somebody else's: their Deed decides (perms.ts, "Read your Ledger"), and the read itself goes in their Ledger, so they
   always know who's looked. At most once an hour each.
*/
import { st, save, changed, type Kind, type Entry } from "./store";
import { now } from "./clock";
import { clip, oneLine } from "./text";
import { LEDGER_MAX } from "./config";
import { may } from "./perms";
import { sendTo, type Msg } from "./wire";
import { me, myName, isMember } from "./game";
import { onlyTheirs, seesAll } from "./private";
import { tallyAll, statLists } from "./tally";

export function add(by: number, k: Kind, what: string, soon?: boolean): void {
  const S = st();
  S.ledger.push({ t: now(), by: isMember(by) ? by : 0, k, what: clip(what, 200) });
  if (S.ledger.length > LEDGER_MAX) S.ledger.splice(0, S.ledger.length - LEDGER_MAX);
  save(soon);
}
export const entries = (): Entry[] => st().ledger.slice();

// somebody else's Ledger, when they've let you read it (theirs, as their Deed sent it)
export interface Lists { wear: [string, number][]; rules: [string, number][]; }
export interface Theirs { at: number; name: string; list: Entry[]; no: boolean; tally?: Record<string, number>; lists?: Lists; }
const pairs = (x: unknown, ok: (k: string) => boolean): [string, number][] => (Array.isArray(x) ? x : []).slice(0, 12)
  .filter((p): p is [string, number] => Array.isArray(p) && typeof p[0] === "string" && ok(p[0]) && typeof p[1] === "number" && isFinite(p[1]) && p[1] > 0).map((p) => [p[0], p[1]]);
const theirs: Record<number, Theirs> = {};
export const theirLedger = (mn: number): Theirs | null => theirs[mn] || null;
// only an answer to an ask of ours, in the last minute, is kept
const askedAt: Record<number, number> = {};
export const askLedger = (mn: number): boolean => { askedAt[mn] = Date.now(); return sendTo(mn, "deedLedgerAsk", {}); };
const wasAsked = (mn: number): boolean => { const t = askedAt[mn]; if (!t || Date.now() - t > 60000) return false; delete askedAt[mn]; return true; };

const readAt: Record<number, number> = {};
export function onLedgerMsg(m: Msg): boolean {
  if (m.type === "deedLedgerAsk") {
    if (!may(m.from, "ledger")) { sendTo(m.from, "deedLedgerNo", {}); return true; }
    // (a private Deed: only what they did, and no Tally, whose totals would count the rest: private.ts)
    sendTo(m.from, "deedLedger", { name: myName(), list: onlyTheirs(entries(), m.from, (e) => e.by === m.from).slice(-150), tally: seesAll(m.from) ? tallyAll() : undefined, lists: seesAll(m.from) ? statLists() : undefined });
    if (m.from !== me() && now() - (readAt[m.from] || 0) > 3600000) { readAt[m.from] = now(); add(m.from, "read", "read your Ledger"); }
    return true;
  }
  if (m.type === "deedLedger") {
    if (!wasAsked(m.from)) return true;
    const list = Array.isArray(m.list) ? m.list : [];
    const ta = m.tally && typeof m.tally === "object" ? (m.tally as Record<string, unknown>) : null, tally: Record<string, number> = {};
    if (ta) for (const [k, v] of Object.entries(ta).slice(0, 40)) if (/^[a-zA-Z]{1,16}$/.test(k) && typeof v === "number" && isFinite(v) && v >= 0) tally[k] = v;
    const li = m.lists && typeof m.lists === "object" ? (m.lists as Record<string, unknown>) : null;
    const lists = li ? { wear: pairs(li.wear, (k) => k.length <= 50 && !/[<>]/.test(k)), rules: pairs(li.rules, (k) => /^[a-z][a-zA-Z0-9.]{0,40}$/.test(k)) } : undefined;
    theirs[m.from] = { at: now(), name: oneLine(m.name, 40), no: false, tally: ta ? tally : undefined, lists, list: list.slice(-150).map((x) => {
      const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
      return { t: typeof o.t === "number" && isFinite(o.t) ? o.t : 0, by: isMember(o.by) ? o.by : 0, k: (typeof o.k === "string" ? o.k : "set") as Kind, what: clip(o.what, 200) };
    }) };
    changed();
    return true;
  }
  if (m.type === "deedLedgerNo") { if (wasAsked(m.from)) { theirs[m.from] = { at: now(), name: "", list: [], no: true }; changed(); } return true; }
  return false;
}
