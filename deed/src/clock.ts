/* WHAT'S IN THIS FILE (clock.ts)
   THE SERVER'S CLOCK. Every time in the Deed (end dates, check-ins, the Ledger) is counted on the game server's clock,
   not your computer's, so turnin' your computer's clock forward doesn't bring an end date any closer. The server sends
   its time when you connect and every 30 seconds after (ServerInfo); between those, the time runs on from the last one
   by the browser's own steady timer, which a clock change doesn't touch.
   Until the server's time has come, nothin' that lets go on a date does (hardcore waits for it).
*/
import type { Mod } from "./game";

let serverAt = 0, perfAt = 0, known = false;
const perf = (): number => (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());

export function heard(t: unknown): void {
  if (typeof t !== "number" || !isFinite(t) || t < 1.6e12 || t > 4e12) return;
  serverAt = t; perfAt = perf(); known = true;
}
export const now = (): number => (known ? serverAt + (perf() - perfAt) : Date.now());
export const serverKnown = (): boolean => known;

export function initClock(mod: Mod): void {
  try {
    mod.hookFunction("ServerInfo", 0, (args, next) => {
      try { const d = args[0]; heard(d && typeof d === "object" ? (d as { Time?: unknown }).Time : undefined); } catch (e) { /* fine */ }
      return next(args);
    });
  } catch (e) { console.warn("[Deed] the server's clock can't be heard:", e); }
}
