/* WHAT'S IN THIS FILE (tally.ts)
   THE TALLY (Dec 25): counts that last. The Ledger keeps the last 400 things that happened; the Tally keeps the
   totals, counted the moment each thing happens, so they never fall off the end:
   • Deeds signed, kept to the end, let out of early (by whoever), ended by the safeword, clauses marked broken
   • rules broken (every break, logged or not), punishments run and lifted early, cursed gear put back
   • times locked in hardcore, and the time spent there
   • shifts worked and their hours, orders obeyed and missed, brands taken (the later tiles fill these in)
   "since" is when the Tally started countin' for you. Readin' somebody's Tally follows "Read your Ledger" (perms.ts).
   TIME SPENT (Dec 25, from BC+'s Statistics; Laynie said yes): once a minute while you're on, how long you've been
   bound, gagged, blindfolded, deafened, chaste, plugged or filled, kneelin', and on the edge, by the game's own checks;
   the time in each piece of gear (a craft by its name, the rest by the game's), and every rule's breaks all told (the
   rule book only remembers the last 50). Not counted while you're off, and a sleepin' tab counts two minutes at most.
*/
import { st, save } from "./store";
import { now } from "./clock";
import { W } from "./game";

export type TallyKey = "signed" | "kept" | "early" | "safeworded" | "clause" | "broke" | "pun" | "punLifted" | "curseBack"
  | "hard" | "hardMs" | "shifts" | "shiftMs" | "shiftEarly" | "orders" | "ordersMissed" | "brands"
  | "boundMs" | "gaggedMs" | "blindMs" | "deafMs" | "chasteMs" | "pluggedMs" | "kneelMs" | "edgeMs";
export const TALLY_KEYS: readonly TallyKey[] = ["signed", "kept", "early", "safeworded", "clause", "broke", "pun", "punLifted", "curseBack",
  "hard", "hardMs", "shifts", "shiftMs", "shiftEarly", "orders", "ordersMissed", "brands",
  "boundMs", "gaggedMs", "blindMs", "deafMs", "chasteMs", "pluggedMs", "kneelMs", "edgeMs"];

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

// ── time spent, once a minute ──
type Fn = () => unknown;
const yes = (P: Record<string, unknown>, f: string): boolean => { try { return typeof P[f] === "function" && !!(P[f] as Fn).call(P); } catch (e) { return false; } };
export function stateNow(): Partial<Record<TallyKey, boolean>> {
  const P = W.Player as unknown as Record<string, unknown> | undefined;
  if (!P || !Array.isArray(P.Appearance)) return {};
  const A = (P.ArousalSettings || {}) as Record<string, unknown>;
  return {
    boundMs: yes(P, "IsRestrained") || (typeof P.CanInteract === "function" && !yes(P, "CanInteract")),
    gaggedMs: yes(P, "IsGagged"), blindMs: yes(P, "IsBlind"), deafMs: yes(P, "IsDeaf"), chasteMs: yes(P, "IsChaste"),
    pluggedMs: yes(P, "IsPlugged") || yes(P, "IsVulvaFull") || yes(P, "IsAssFull"), kneelMs: yes(P, "IsKneeling"),
    edgeMs: A.Active !== "Inactive" && Number(A.Progress) >= 90,
  };
}
// what you're wearin' in the item slots: a craft by its name, the rest by the game's
export function gearNow(): string[] {
  const P = W.Player as unknown as { Appearance?: unknown[] } | undefined, out = new Set<string>();
  for (const x of (P && Array.isArray(P.Appearance) ? P.Appearance : [])) {
    const it = x as { Asset?: { Name?: string; Description?: string; Group?: { Name?: string; Category?: string } }; Craft?: { Name?: string } };
    const g = it && it.Asset && it.Asset.Group;
    if (!g || g.Category !== "Item" || !String(g.Name || "").startsWith("Item")) continue;
    const name = String((it.Craft && it.Craft.Name) || it.Asset!.Description || it.Asset!.Name || "").replace(/[<>]/g, "").trim().slice(0, 50);
    if (name) out.add(name);
  }
  return [...out];
}
let lastTick = 0, ticks = 0;
export function statTick(at?: number): void {
  const t = typeof at === "number" ? at : Date.now(), dt = lastTick ? Math.min(120000, Math.max(0, t - lastTick)) : 0;
  lastTick = t;
  if (!dt) return;
  const T = st().tally, on = stateNow();
  let any = false;
  for (const [k, v] of Object.entries(on)) if (v) { T[k] = Math.min(4e12, (T[k] || 0) + dt); any = true; }
  const W2 = st().stats.wear;
  for (const g of gearNow()) { W2[g] = Math.min(4e12, (W2[g] || 0) + dt); any = true; }
  const keys = Object.keys(W2);
  if (keys.length > 150) for (const k of keys.sort((a, b) => W2[a] - W2[b]).slice(0, keys.length - 150)) delete W2[k];
  if (any && !T.since) T.since = now();
  if (any && ++ticks % 10 === 0) save();   // (every ten minutes: the account isn't sent the whole Deed every minute)
}
export function initStats(): void { setInterval(() => { try { statTick(); } catch (e) { /* fine */ } }, 60000); }
export function bumpRule(id: string): void { const R = st().stats.rules; R[id] = Math.min(4e12, (R[id] || 0) + 1); }
// the longest-worn gear and the most-broken rules, for the screen (and somebody allowed to read your Tally)
export function statLists(): { wear: [string, number][]; rules: [string, number][] } {
  const S = st().stats, top = (o: Record<string, number>, n: number): [string, number][] => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
  return { wear: top(S.wear, 12), rules: top(S.rules, 12) };
}
