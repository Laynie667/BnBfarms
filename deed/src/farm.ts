/* WHAT'S IN THIS FILE (farm.ts)
   THE FARM GIRL. When she's in your room, your Deed tells her your hardcore (so the farm keeps to it even when your
   Deed isn't there to say), and she tells your Deed whether you're on the farm's books: farm stock have the
   proprietors among their keyholders, and the farm above their owner on the ladder (ladder.ts).
   Only the farm girl's own account (260239) is listened to.
     you → her   deedHello { ver, hard, due, keys }
     you → her   deedFarmAsk { mn } · deedFarmRelease { mn, key }   (staff, from somebody's page: the farm's contracts on them)
     her → you   deedFarmList { mn, list, say, no }
     her → you   deedWelcome { stock, staff, quota, miss }   (quota, miss: rules/quota.ts)   (staff: the farm's farmhands and herdmasters, by member number, sent
                                              only to farm stock: they're "farm staff" on your ladder)
*/
import { here, isMember } from "./game";
import { BOT, VERSION, MAX_STAFF } from "./config";
import { st, save } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { note } from "./text";
import { sendTo, type Msg } from "./wire";
import { changed } from "./store";
import { hardOn, dueAt, keyholders, announce } from "./ring";

let sig = "", at = 0;
// the rest of her welcome (the quotas, rules/quota.ts)
let onWelcome: (m: Msg) => void = () => {};
export function whenWelcome(f: (m: Msg) => void): void { onWelcome = f; }
export function hello(force?: boolean): boolean {
  if (!here(BOT)) return false;
  const s = JSON.stringify([hardOn(), hardOn() ? Math.floor(dueAt() / 3600000) : 0, hardOn() ? keyholders() : []]);
  if (!force && s === sig && Date.now() - at < 30 * 60000) return false;
  sig = s; at = Date.now();
  return sendTo(BOT, "deedHello", { ver: VERSION, hard: hardOn(), due: hardOn() ? dueAt() : 0, keys: hardOn() ? keyholders() : [] });
}
// THE FARM'S CONTRACTS ON SOMEBODY (Dec 25): staff look from that person's page, herdmasters and proprietors release
// one. The farm decides who sees what (a private one only to the one holdin' it and whoever made it).
export interface FarmContract { key: string; title: string; st: string; deed: boolean; until: number; signedAt: number; }
const farmLists: Record<number, { list: FarmContract[]; say: string; no: string; at: number }> = {};
export const farmContracts = (mn: number): { list: FarmContract[]; say: string; no: string; at: number } | undefined => farmLists[mn];
export const askFarmContracts = (mn: number): boolean => here(BOT) && isMember(mn) && sendTo(BOT, "deedFarmAsk", { mn });
export const releaseFarmContract = (mn: number, key: string): boolean => here(BOT) && isMember(mn) && sendTo(BOT, "deedFarmRelease", { mn, key: String(key).slice(0, 40) });
function onFarmList(m: Msg): boolean {
  const mn = Number(m.mn); if (!isMember(mn)) return true;
  const list = (Array.isArray(m.list) ? m.list : []).slice(0, 12).filter((x) => x && typeof x === "object").map((x: Record<string, unknown>) => ({
    key: String(x.key || "").slice(0, 40), title: String(x.title || "").slice(0, 80), st: String(x.st || "").slice(0, 12), deed: x.deed === true,
    until: Number(x.until) || 0, signedAt: Number(x.signedAt) || 0 }));
  farmLists[mn] = { list, say: String(m.say || "").slice(0, 200), no: String(m.no || "").slice(0, 200), at: Date.now() };
  changed();
  return true;
}
export function onFarmMsg(m: Msg): boolean {
  if (m.from === BOT && m.type === "deedFarmList") return onFarmList(m);
  if (m.from !== BOT || m.type !== "deedWelcome") return false;
  const S = st(), stock = m.stock === true;
  S.stockAt = now();
  S.staff = stock && Array.isArray(m.staff) ? [...new Set(m.staff.filter(isMember))].filter((x) => x !== BOT).slice(0, MAX_STAFF) : [];
  if (stock !== S.stock) {
    S.stock = stock;
    add(BOT, "set", stock ? "the farm has you on its books: the proprietors hold a key to you" : "you're off the farm's books: the proprietors don't hold your key any more", true);
    note(stock ? "🌾 You're on the farm's books, so the farm's proprietors hold a key to you too." : "🌾 You're off the farm's books: the proprietors don't hold a key to you any more.");
    announce();
  } else save();
  try { onWelcome(m); } catch (e) { /* fine */ }
  return true;
}
