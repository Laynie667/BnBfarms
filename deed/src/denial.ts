/* WHAT'S IN THIS FILE (denial.ts)
   THE DENIAL SWITCH (Jan 2, 2027, Laynie: "denial switches keyholders can turn on and off, or that can be triggered from
   farm conditioning"). It takes the place of the orgasm clause the farm's contracts used to carry (deeds.ts lets that go).
   • Switched on, you don't get to come: right at the top your meter's held on the edge (or, set to ruin, it's ruined).
     Till it's switched off, or for so long.
   • Whoever your Orders page lets give "Denial on" and "Denial off" (your keyholders, to start with) flips it from their
     Deed's page for you, or whispers "!deny", "!deny 2h", "!deny ruin 30m", "!undeny".
   • "Make them come" from somebody who may switch it off still works: it's theirs to give, one at a time.
   • The farm's conditioning can switch it on for a while (a deep session, a trigger that lands): only if the farm may give
     you "Denial on" (farm stock, to start with) and you've left "the farm's conditioning may" ticked on your Orders page.
     Four hours at most each time, never till switched off, and it never cuts short a longer one that's on.
   • Your safeword switches it off (outside hardcore; the farm's is always switched off by it).
     the farm → you   deedDeny { on, mins, how, why }
*/
import { W, me, nameOf, who, type Mod } from "./game";
import { BOT } from "./config";
import { st, save, changed } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { hardOn } from "./ring";
import type { Msg } from "./wire";

export type DenyHow = "edge" | "ruin";
export interface Denial { on: boolean; by: number; at: number; until: number; how: DenyHow; why: string; }
export const FARM_MAX = 240, MAX_MINS = 7 * 24 * 60;   // (minutes: the farm's longest at a time; anybody's longest with a time on it)
const OFF: Denial = { on: false, by: 0, at: 0, until: 0, how: "edge", why: "" };

export function denial(): Denial {
  let d: Partial<Denial> = {};
  try { d = JSON.parse(String(st().memo.deny || "{}")) || {}; } catch (e) { d = {}; }
  if (!d.on) return { ...OFF };
  return { on: true, by: Number(d.by) || 0, at: Number(d.at) || 0, until: Number(d.until) || 0, how: d.how === "ruin" ? "ruin" : "edge", why: oneLine(d.why || "", 60) };
}
const keep = (d: Denial): void => { if (d.on) st().memo.deny = JSON.stringify(d); else delete st().memo.deny; save(); changed(); };
export const denied = (): boolean => { const d = denial(); return d.on && (!d.until || now() < d.until); };
export const farmMay = (): boolean => st().memo.denyFarm !== false;
export function setFarmMay(on: boolean): void { if (on) delete st().memo.denyFarm; else st().memo.denyFarm = false; save(); changed(); }
const span = (mins: number): string => (mins >= 1440 && mins % 1440 === 0 ? mins / 1440 + " day" + (mins === 1440 ? "" : "s") : mins >= 60 && mins % 60 === 0 ? mins / 60 + " hour" + (mins === 60 ? "" : "s") : mins + " minute" + (mins === 1 ? "" : "s"));
export const leftWords = (d: Denial): string => (!d.until ? "till it's switched off" : "for " + span(Math.max(1, Math.ceil((d.until - now()) / 60000))) + " more");

/** Switched on (mins 0: till switched off). Returns the words for it (quiet: an order, which tells them and logs it itself). */
export function denyOn(by: number, mins: number, how: DenyHow, why: string, quiet?: boolean): string {
  const m = Math.max(0, Math.min(MAX_MINS, Math.round(Number(mins) || 0)));
  const cur = denial(), t = now();
  const d: Denial = { on: true, by, at: t, until: m ? t + m * 60000 : 0, how, why: oneLine(why, 60) };
  // the farm never cuts one short, nor takes one over: one on already that lasts as long (or till switched off) stays as it
  // is, whoever's it is. (Somebody who may flip it sets it how they like: they could switch it off anyway.)
  if (by === BOT && cur.on && (!cur.until || cur.until >= d.until)) return "";
  keep(d);
  const words = (how === "ruin" ? "ruined, every one" : "held on the edge") + ", " + leftWords(d);
  if (quiet) return "switches your denial on: no comin'. You're " + words + ".";
  note("🔒 " + (by === BOT ? "The farm" : who(by)) + " switches your denial on" + (d.why ? " (" + d.why + ")" : "") + ": no comin'. You're " + words + ".");
  add(by, "order", (by === BOT ? "the farm" : nameOf(by)) + " switched denial on" + (d.why ? " (" + d.why + ")" : "") + ", " + leftWords(d));
  return "switches your denial on: " + words + ".";
}
export function denyOff(by: number, why?: string, quiet?: boolean): boolean {
  const cur = denial();
  if (!cur.on) return false;
  keep({ ...OFF });
  if (quiet) return true;
  note("🔓 " + (by === me() ? "Your denial's over" : (by === BOT ? "The farm" : who(by)) + " switches your denial off") + (why ? " (" + why + ")" : "") + ". You may come again.");
  add(by, "order", (by === me() ? "denial ran out" : (by === BOT ? "the farm" : nameOf(by)) + " switched denial off") + (why ? " (" + why + ")" : ""));
  return true;
}
// a "Make them come" from somebody who may switch it off: the next orgasm goes through
let letOnce = 0;
export function allowOne(): void { letOnce = Date.now(); }

// the farm's conditioning (mayFarm: may the farm give "Denial on", orders.ts says)
export function onDenyMsg(m: Msg, mayFarm: () => boolean): boolean {
  if (m.type !== "deedDeny") return false;
  if (m.from !== BOT || !farmMay() || !mayFarm() || m.on !== true) return true;
  const mins = Math.max(5, Math.min(FARM_MAX, Math.round(Number(m.mins) || 30)));
  denyOn(BOT, mins, m.how === "ruin" ? "ruin" : "edge", oneLine(m.why, 60) || "the farm's conditioning");
  return true;
}
// your safeword: off, outside hardcore (and the farm's, always)
export function denySafeword(): boolean {
  const d = denial();
  if (!d.on || (hardOn() && d.by !== BOT)) return false;
  keep({ ...OFF });
  add(me(), "order", "denial off: the safeword");
  return true;
}
function tick(): void {
  const d = denial();
  if (d.on && d.until && now() >= d.until) denyOff(me());
}
export function initDenial(mod: Mod): void {
  // above the Rule book's own orgasm rule (rules/body.ts, priority 5): the switch decides first
  try {
    mod.hookFunction("ActivityOrgasmPrepare", 6, (args, next) => {
      const C = args[0];
      if (!C || typeof C.IsPlayer !== "function" || !C.IsPlayer() || !denied()) return next(args);
      if (letOnce && Date.now() - letOnce < 5000) { letOnce = 0; return next(args); }
      if (denial().how === "ruin") { const was = W.Player!.Effect; W.Player!.Effect = (was || []).concat("DenialMode", "RuinOrgasms"); try { return next(args); } finally { W.Player!.Effect = was; } }
      if (C.ArousalSettings) C.ArousalSettings.Progress = 95;
      return undefined;
    });
  } catch (e) { /* an older game */ }
  setInterval(() => { try { tick(); } catch (e) { /* fine */ } }, 5000);
}
