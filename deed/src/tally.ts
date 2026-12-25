/* WHAT'S IN THIS FILE (tally.ts)
   THE TALLY (Dec 25): counts that last. The Ledger keeps the last 400 things that happened; the Tally keeps the
   totals, counted the moment each thing happens, so they never fall off the end:
   • Deeds signed, kept to the end, let out of early (by whoever), ended by the safeword, clauses marked broken
   • rules broken (every break, logged or not), punishments run and lifted early, cursed gear put back
   • times locked in hardcore, and the time spent there
   • shifts worked and their hours, orders obeyed and missed, brands taken (the later tiles fill these in)
   "since" is when the Tally started countin' for you. Readin' somebody's Tally follows "Read your Ledger" (perms.ts).
*/
import { st, save } from "./store";
import { now } from "./clock";

export type TallyKey = "signed" | "kept" | "early" | "safeworded" | "clause" | "broke" | "pun" | "punLifted" | "curseBack"
  | "hard" | "hardMs" | "shifts" | "shiftMs" | "shiftEarly" | "orders" | "ordersMissed" | "brands";
export const TALLY_KEYS: readonly TallyKey[] = ["signed", "kept", "early", "safeworded", "clause", "broke", "pun", "punLifted", "curseBack",
  "hard", "hardMs", "shifts", "shiftMs", "shiftEarly", "orders", "ordersMissed", "brands"];

export function bump(k: TallyKey, n?: number): void {
  const T = st().tally, by = typeof n === "number" && isFinite(n) ? Math.max(0, n) : 1;
  if (!by) return;
  if (!T.since) T.since = now();
  T[k] = Math.min(4e12, (T[k] || 0) + by);
  save();
}
export const count = (k: TallyKey): number => st().tally[k] || 0;
export const since = (): number => st().tally.since || 0;
// the whole Tally, for the screen and for somebody allowed to read it
export function tallyAll(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of TALLY_KEYS) out[k] = count(k);
  out.since = since();
  return out;
}
// "3 days 4 h", "5 h 10 min", "12 min"
export function span(ms: number): string {
  const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  if (d) return d + " day" + (d === 1 ? "" : "s") + (h ? " " + h + " h" : "");
  if (h) return h + " h" + (mm ? " " + mm + " min" : "");
  return mm + " min";
}
