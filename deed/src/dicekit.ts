/* WHAT'S IN THIS FILE (dicekit.ts)
   THE DICE KIT (Dec 26). Laynie: "players can bank their ribbons to buy a "Dice up" that adds a 1d4, 1d6, 1d8, or 1d10
   to their roll ... ribbon expensive. and the winner also recieves 10 percent of the losers ribbons"; "ribbons and dice
   ups on the farm, BC's money outside the farm"; "players could buy a "max roll" to make the dice roll only 1 down.
   Super pricey. maybe a sabotage or two for the roll to "cut it in half, to a third.""
   Extras for super dice (dice.ts), used on your own turn before you roll:
   • dice-up, d4/d6/d8/d10: that die added to your roll, never past the die you're rollin' (it can save a 1)
   • max roll: your roll lands one under the die (a 1d68 comes up 67; a 1d2 stays a 2), and nothin' cuts it
   • sabotage, half or a third: their next roll cut down, rounded down (a 2 halved is a 1, and down they go)
   How a roll's worked out, the same in both Deeds: the die, then their sabotage cuts it, then your dice-up adds (never
   past the die), then a max roll sets it one under the die.
   ON THE FARM (the farm girl in the room): bought with ribbons and kept in the farm's books. Usin' one asks the farm,
   which takes it off you and tells both Deeds at once (bot: 10l5-dice-kit.js), so neither side can make one up.
   ANYWHERE ELSE: bought with the game's own money and kept in your Deed; usin' one tells the other Deed straight.
   (Dec 26, Laynie: "add buttons to buy the items on the duel screen? in free-play, the items wouldn't cost. but in
   normal modes, it would.") The duel has buy buttons too (dice.ts kitTap): bought from the right purse for the game
   (a farm game, ribbons; any other, money), and on your turn used straight away. In free play nothin' costs.
*/
import { W, here } from "./game";
import { BOT } from "./config";
import { sendTo, type Msg } from "./wire";
import { memo, remember } from "./rules/engine";
import { changed } from "./store";
import { note, oneLine } from "./text";

export type KitK = "up4" | "up6" | "up8" | "up10" | "max" | "half" | "third";
export const KIT_KEYS: KitK[] = ["up4", "up6", "up8", "up10", "max", "half", "third"];
export const isKit = (k: unknown): k is KitK => typeof k === "string" && (KIT_KEYS as string[]).includes(k);
export const isCut = (k: KitK): boolean => k === "half" || k === "third";
export const KIT_NAMES: Record<KitK, string> = { up4: "a d4 dice-up", up6: "a d6 dice-up", up8: "a d8 dice-up", up10: "a d10 dice-up", max: "a max roll",
  half: "a sabotage (half)", third: "a sabotage (a third)" };
export const KIT_SHORT: Record<KitK, string> = { up4: "+1d4", up6: "+1d6", up8: "+1d8", up10: "+1d10", max: "\u2b50 Max roll", half: "\u2702 Cut them \u00bd", third: "\u2702 Cut them \u2153" };
export const KIT_ABOUT: Record<KitK, string> = { up4: "A d4 added to your roll, never past the die. It can save a 1.", up6: "A d6 added to your roll, never past the die.",
  up8: "A d8 added to your roll, never past the die.", up10: "A d10 added to your roll, never past the die.", max: "Your roll lands one under the die. Nothin' cuts it.",
  half: "Their next roll cut in half, rounded down.", third: "Their next roll cut to a third, rounded down." };
export const MONEY_PRICE: Record<KitK, number> = { up4: 20, up6: 30, up8: 40, up10: 50, max: 150, half: 40, third: 70 };
export const RIBBON_PRICE: Record<KitK, number> = { up4: 10, up6: 15, up8: 20, up10: 25, max: 60, half: 20, third: 35 };   // (the farm's own say goes, once it's said)
export const KIT_MAX = 20;
export const CUT = 0.1;   // money on it (off the farm): the winner's share of the loser's purse
export const onFarm = (): boolean => here(BOT);
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const none = (): Record<KitK, number> => ({ up4: 0, up6: 0, up8: 0, up10: 0, max: 0, half: 0, third: 0 });

// ── the farm's books, as the farm girl last told them ──
export interface FarmKit { books: boolean; kit: Record<KitK, number>; ribbons: number; prices: Record<KitK, number>; at: number; }
let farm: FarmKit | null = null, askedAt = 0;
export const farmKit = (): FarmKit | null => farm;
export function askKit(force = false): void {
  if (!onFarm() || (!force && Date.now() - askedAt < 30000)) return;
  askedAt = Date.now(); sendTo(BOT, "deedDiceKitAsk", {});
}
// (the farm girl's answer: what's in the kit; m.no, a buy or a use that didn't go through)
export function takeFarmKit(m: Msg): string {
  if (m.from !== BOT) return "";
  const k = m.kit && typeof m.kit === "object" ? (m.kit as Record<string, unknown>) : {}, p = m.prices && typeof m.prices === "object" ? (m.prices as Record<string, unknown>) : {};
  const kit = none(), prices = { ...RIBBON_PRICE };
  for (const x of KIT_KEYS) { const n = Number(k[x]); if (isFinite(n) && n > 0) kit[x] = Math.min(99, Math.floor(n)); const q = Number(p[x]); if (isFinite(q) && q >= 0) prices[x] = Math.floor(q); }
  const was = farm;
  farm = { books: m.books === true, kit, ribbons: Math.max(0, Math.floor(Number(m.ribbons) || 0)), prices, at: Date.now() };
  const no = oneLine(m.no, 160);
  if (no) note("\u{1F3B2} " + no);
  else if (was) for (const x of KIT_KEYS) if (kit[x] > was.kit[x]) note("\u{1F3B2} " + cap(KIT_NAMES[x]) + " in your farm dice kit (" + kit[x] + " now). " + farm.ribbons + " ribbons left.");
  changed();
  return no;
}

// ── your own kit (off the farm), kept in your Deed ──
export function ownKit(): Record<KitK, number> {
  const o = none();
  let m: unknown = null;
  try { m = JSON.parse(String(memo("dice.kit") || "{}")); } catch (e) { m = null; }
  if (m && typeof m === "object") for (const k of KIT_KEYS) { const n = Number((m as Record<string, unknown>)[k]); if (isFinite(n) && n > 0) o[k] = Math.min(KIT_MAX, Math.floor(n)); }
  return o;
}
function putOwn(o: Record<KitK, number>): void { remember("dice.kit", JSON.stringify(o)); changed(); }
export function takeOwn(k: KitK): boolean { const o = ownKit(); if (!(o[k] > 0)) return false; o[k]--; putOwn(o); return true; }
// how many you could use in a game: a farm game, from the farm's books; anywhere else, your own
export const kitCount = (k: KitK, farmGame: boolean): number => (farmGame ? (farm && farm.kit[k]) || 0 : ownKit()[k]);

// ── the game's own money (off the farm): handed over straight, with no event bonus on top ──
export function money(): number { const P = W.Player as { Money?: unknown } | undefined, n = P ? Number(P.Money) : 0; return isFinite(n) ? Math.floor(n) : 0; }
export function moneyMove(n: number): boolean {
  const P = W.Player as { Money?: number } | undefined;
  n = Math.round(n);
  if (!P || !isFinite(n) || !n || money() + n < 0) return false;
  P.Money = money() + n;
  try { const sync = (W as unknown as { ServerPlayerSync?: () => void }).ServerPlayerSync; if (typeof sync === "function") sync(); } catch (e) { /* fine */ }
  return true;
}

// buy one: on the farm with ribbons (the farm girl answers), anywhere else with money (farmBuy: which purse; a duel
// says, by where its game is played)
export function buyKit(k: KitK, farmBuy = onFarm()): string {
  if (!isKit(k)) return "No such thing.";
  if (farmBuy) {
    if (!onFarm()) return "The farm girl's not here to sell you one.";
    if (farm && !farm.books) return "The farm store's for folks on the farm's books.";
    if (farm && farm.ribbons < farm.prices[k]) return "That's " + farm.prices[k] + " ribbons, and you've " + farm.ribbons + ".";
    return sendTo(BOT, "deedDiceBuy", { k }) ? "" : "It didn't send.";
  }
  const p = MONEY_PRICE[k], o = ownKit();
  if (o[k] >= KIT_MAX) return "You've " + KIT_MAX + " of those already.";
  if (money() < p) return "That's $" + p + ", and you've $" + money() + ".";
  if (!moneyMove(-p)) return "The money didn't move.";
  o[k]++; putOwn(o);
  note("\u{1F3B2} " + cap(KIT_NAMES[k]) + " in your dice kit (" + o[k] + " now), for $" + p + ".");
  return "";
}

// a roll, worked out the same in both Deeds. upRoll: the dice-up's own die (fair dice from the game's secret, or the house's)
export interface Worked { v: number; base: number; cut?: KitK; up?: { s: number; add: number }; max?: boolean; }
export function work(base: number, sides: number, mods: { k: KitK }[], upRoll: (s: number) => number): Worked {
  const w: Worked = { v: base, base };
  const cut = mods.find((m) => isCut(m.k)), up = mods.find((m) => /^up/.test(m.k)), max = mods.some((m) => m.k === "max");
  if (cut) { w.cut = cut.k; w.v = Math.max(1, Math.floor(w.v / (cut.k === "half" ? 2 : 3))); }
  if (up) { const s = Number(up.k.slice(2)), add = upRoll(s); w.up = { s, add }; w.v = Math.min(sides, w.v + add); }
  if (max) { w.max = true; w.v = sides > 2 ? sides - 1 : 2; }
  return w;
}
// the words for it, for the room and the duel (no round brackets: the room's lines never carry them)
export function workedWords(w: Worked, cutBy: string): string {
  if (!w.cut && !w.up && !w.max) return "";
  const bits: string[] = [];
  if (w.cut || w.up || w.max) bits.push("the die said " + w.base);
  if (w.cut) bits.push("\u2702 " + cutBy + "'s sabotage cut it to " + (w.cut === "half" ? "half" : "a third"));
  if (w.up) bits.push("\u{1F3B2} a d" + w.up.s + " dice-up added " + w.up.add);
  if (w.max) bits.push("\u2b50 a max roll set it to " + w.v);
  return bits.join(", ");
}
