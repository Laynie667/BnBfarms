/* WHAT'S IN THIS FILE (dice.ts)
   DICE (Dec 25; Laynie: "We could support a dnd dice module, and some dice based games or betting? like super dice").
   • /deed roll 2d6+3: any dice, rolled out loud to the room (up to 20 dice of up to 1000 sides, plus or minus a bit).
   • SUPER DICE between two people with the Deed: the first rolls 1d100, then each rolls a die with as many sides as the
     last roll came up (a 68, and the next rolls 1d68), till somebody rolls a 1 and loses. A game is so many rounds
     (Laynie: "if i want higher stakes, i can choose to start with 5 dice, or maybe rounds, that cumulatively stack"),
     each one a whole game, the loser of each payin' that round's stake.
   • STAKES: each sets what the OTHER pays for each round they lose (Laynie: "they set the stake for their competitor"):
     restraints (so many pieces, for so long), lines to write, a rule for a while, one of the punishments already made
     for them, or a Deed of yours they sign. Set nothin' and it's one restraint a round (or "climbin'": one more each
     round). The one asked sees what they'd pay before they say yes and set theirs; the one who asked sees theirs then,
     and may still back out before the first roll (Laynie: "they get a chance to change their mind and not play after
     seein' what happens when they lose"). Sayin' yes is the say-so for what's at stake, as signin' a Deed is: your
     limits still hold, and your safeword lifts it all outside hardcore and stops a game.
   • FAIR DICE: neither side can pick the numbers. Each Deed picks a secret and sends only its fingerprint (SHA-256)
     before the start; the secrets are shown once both are in, and every roll comes from the two together, so each Deed
     checks the other's rolls. Walkin' off after the dice are cast is written in both Ledgers.
   • (Dec 26) ROLL WHEN YOU'RE READY: each rolls their own die (the duel's button, /deed roll), so there's time to tease;
     or lets their dice roll themselves. Left ten minutes, they roll anyway.
   • (Dec 26) THE DUEL: drawn over the room for both, and for anybody watchin' with the Deed (duel.ts), with lines for the
     room to match. A forfeit can be anythin' the punishment maker makes (a piece, a craft, an outfit, a curse, a dose...).
   • (Dec 26) A PUNISHMENT'S DICE: super dice against the house, every round lost costs (rules/punish.ts, kind "dice").
   • (Dec 26) THE DICE KIT (dicekit.ts): dice-ups, max rolls and sabotages, used on your turn; ribbons on the farm, the
     game's money anywhere else. And "ribbons on it" (or money, off the farm): the winner takes a tenth of the loser's.
   • (Dec 26; Laynie: "include a free-play mode with no consequences, and add buttons to buy the items on the duel
     screen? in free-play, the items wouldn't cost ... add a hard mode, so the overall game loser recieves all the round
     punishments, instead of just the rounds they lost.")
     FREE PLAY: nothin' at stake, no ribbons or money on it, and the dice kit's free (used straight, the farm not asked).
     HARD MODE: no round costs as it's lost; when the match is over its loser pays every round's forfeit, the rounds
     they won too (a draw: each pays the rounds they lost, as ever). Against the house too, if the punishment says:
     there the house takes a draw. Both Deeds must know the mode (0.31 and on): an older one's yes calls the game off
     before a die's rolled.
*/
import { W, me, isMember, nameOf, who, here, myName } from "./game";
import { now } from "./clock";
import { note, oneLine } from "./text";
import { add } from "./ledger";
import { rankOf } from "./ladder";
import { sendTo, sendRoom, type Msg } from "./wire";
import { changed } from "./store";
import { runsDeed, deedVer } from "./peers";
import { sayAsDeed } from "./rules/speech";
import { defOf, limitOf, memo, remember } from "./rules/engine";
import { putPun, startPun, forgetPun, punOf, punRunning, endPun, diceProgress, KIND_NAMES, mins as minWords, type PunMake, type PunKind } from "./rules/punish";
import { duelShow, duelHide, duelOpen, duelNow, duelTick, duelRefresh, initDuel, type DuelEv, type DuelSide, type DuelKit } from "./duel";
import { offer, sign } from "./deeds";
import { BOT } from "./config";
import { isKit, isCut, onFarm, kitCount, takeOwn, takeFarmKit, work, workedWords, money, moneyMove, buyKit, farmKit, askKit, ownKit, CUT, KIT_NAMES, KIT_KEYS, KIT_SHORT, KIT_ABOUT, MONEY_PRICE, RIBBON_PRICE, KIT_MAX, type KitK, type Worked } from "./dicekit";

// ── SHA-256, small and plain (the game has no sync one) ──
const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
export function sha256(text: string): string {
  const bytes = Array.from(new TextEncoder().encode(text)), len = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (len >>> (i * 8)) & 0xff);
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Array<number>(64);
  const r = (x: number, n: number): number => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < bytes.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = (bytes[o + i * 4] << 24) | (bytes[o + i * 4 + 1] << 16) | (bytes[o + i * 4 + 2] << 8) | bytes[o + i * 4 + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
function rnd(n: number): number {
  try { const c = (W as unknown as { crypto?: Crypto }).crypto; if (c && c.getRandomValues) { const a = new Uint32Array(1); c.getRandomValues(a); return a[0] % n; } } catch (e) { /* below */ }
  return Math.floor(Math.random() * n);
}
const secret = (): string => Array.from({ length: 8 }, () => rnd(0x10000).toString(16).padStart(4, "0")).join("");
const room = (text: string): void => { if (W.ChatRoomData && typeof W.ServerSend === "function") sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] })); };

// ── /deed roll ──
export interface Rolled { spec: string; dice: number[]; plus: number; total: number; }
export function readDice(spec: string): { n: number; s: number; plus: number } | null {
  const m = /^\s*(\d{0,2})\s*d\s*(\d{1,4})\s*(?:([+-])\s*(\d{1,4}))?\s*$/i.exec(spec || "");
  if (!m) return null;
  const n = m[1] ? Number(m[1]) : 1, s = Number(m[2]), plus = m[3] ? (m[3] === "-" ? -1 : 1) * Number(m[4]) : 0;
  return n >= 1 && n <= 20 && s >= 2 && s <= 1000 ? { n, s, plus } : null;
}
export function rollDice(spec: string, out = true): Rolled | null {
  const d = readDice(spec);
  if (!d) return null;
  const dice = Array.from({ length: d.n }, () => 1 + rnd(d.s)), total = dice.reduce((a, b) => a + b, 0) + d.plus;
  const name = d.n + "d" + d.s + (d.plus ? (d.plus > 0 ? "+" : "") + d.plus : "");
  if (out) room("\u{1F3B2} " + myName() + " rolls " + name + ": " + (dice.length > 1 || d.plus ? dice.join(" + ") + (d.plus ? (d.plus > 0 ? " + " : " \u2212 ") + Math.abs(d.plus) : "") + " = " : "") + total);
  return { spec: name, dice, plus: d.plus, total };
}

// ── stakes ──
export type StakeK = "slots" | "lines" | "rule" | "pun" | "deed" | "make";
export interface Stake { k: StakeK; n?: number; mins?: number; text?: string; rule?: string; pid?: string; did?: string; label?: string; m?: Record<string, unknown>; }
// the restraints a "slots" stake puts on, in this order, on the first free slots
export const STOCK: [string, string, string][] = [["ItemArms", "LeatherCuffs", "leather cuffs"], ["ItemMouth", "BallGag", "a ball gag"], ["ItemHead", "LeatherBlindfold", "a blindfold"],
  ["ItemFeet", "LeatherAnkleCuffs", "ankle cuffs"], ["ItemLegs", "LeatherLegCuffs", "leg cuffs"], ["ItemHands", "LeatherMittens", "mittens"], ["ItemNeck", "LeatherCollar", "a collar"],
  ["ItemBoots", "BalletHeels", "ballet heels"], ["ItemTorso", "LeatherHarness", "a harness"]];
export const MAX_ROUNDS = 10, START = 100;
const clamp = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
// SOMETHIN' MADE FOR IT (Dec 26; Laynie: "need to expand its equip list with custom pieces, allow custom crafts, dosing,
// etc."): a stake built in the punishment maker, whatever it makes (a piece by name, a craft of yours or theirs, an outfit
// code, a curse, a rule set its own way, lines, a shift, a dose), made by the loser's own Deed when they lose, as from the
// winner. Never a punishment's dice, nor a kryptonite. The loser's limits and the Dispensary's list still hold.
const MAKE_KINDS = ["item", "rule", "lines", "dose", "outfit", "curse", "shift"];
const MAKE_KEYS = ["kind", "name", "mins", "tell", "group", "from", "asset", "craft", "ci", "cn", "code", "lock", "off", "rule", "rset", "text", "count", "quiet", "doses", "how", "every", "kinds", "empty", "strict", "shift"];
export const MAKE_MAX = 40000;   // (its size as sent: an outfit code is the big one)
export function cleanMake(x: unknown): Record<string, unknown> | null {
  const o = x && typeof x === "object" ? (x as Record<string, unknown>) : null;
  if (!o || !MAKE_KINDS.includes(String(o.kind))) return null;
  const out: Record<string, unknown> = {};
  for (const k of MAKE_KEYS) if (o[k] !== undefined && o[k] !== null) out[k] = o[k];
  if (typeof out.name === "string") out.name = oneLine(out.name, 40);
  try { const s = JSON.stringify(out); return s.length > MAKE_MAX ? null : (JSON.parse(s) as Record<string, unknown>); } catch (e) { return null; }
}
export function cleanStake(x: unknown, house = false): Stake {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const k = (["slots", "lines", "rule", "pun", "deed", "make"] as StakeK[]).includes(o.k as StakeK) ? (o.k as StakeK) : "slots";
  if (k === "lines") return { k, text: oneLine(o.text, 120) || "I lost at dice", n: clamp(o.n, 1, 30, 5) };
  if (k === "rule" && typeof o.rule === "string" && defOf(o.rule)) return { k, rule: o.rule, mins: clamp(o.mins, 5, 240, 30) };
  if (k === "pun" && typeof o.pid === "string" && /^[a-z0-9]{4,16}$/.test(o.pid)) return { k, pid: o.pid, label: oneLine(o.label, 60) };
  if (k === "deed" && !house && typeof o.did === "string" && /^d[a-z0-9]{8}$/.test(o.did)) return { k, did: o.did, label: oneLine(o.label, 80) };
  if (k === "make") { const m = cleanMake(o.m); if (m) return { k, m, label: oneLine(o.label || m.name, 60) }; }
  return { k: "slots", n: clamp(o.n, 1, 5, 1), mins: clamp(o.mins, 5, 240, 15) };
}
export const ladder = (rounds: number, list: unknown, climb: boolean, house = false): Stake[] =>
  Array.from({ length: rounds }, (_, i) => (Array.isArray(list) && list[i] ? cleanStake(list[i], house) : { k: "slots" as StakeK, n: climb ? Math.min(5, i + 1) : 1, mins: 15 }));
// what a made stake does, in a few words
export function makeWords(m: Record<string, unknown> | undefined): string {
  if (!m) return "somethin' made for it";
  const k = String(m.kind), nm = typeof m.name === "string" && m.name && m.name !== KIND_NAMES[k as PunKind] ? "\u201c" + m.name + "\u201d: " : "", mm = Number(m.mins) || 0;
  const len = k === "lines" || k === "dose" || k === "shift" ? "" : ", " + minWords(mm);
  const slot = typeof m.group === "string" ? " (" + m.group.replace(/^Item/, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase() + ")" : "";
  const craft = m.craft && typeof m.craft === "object" ? String((m.craft as Record<string, unknown>).Name || "") : "";
  const piece = m.from === "craft" ? (craft || "a craft") : m.from === "theirs" ? (String(m.cn || "") || "one of their own crafts") : m.from === "worn" ? "what's on there now" : m.from === "code" ? "a piece from an outfit code" : String(m.asset || "a piece");
  let what = KIND_NAMES[k as PunKind] || "a punishment";
  if (k === "item") what = piece + slot + (m.lock ? ", locked" : "");
  if (k === "outfit") what = "an outfit put on" + (m.lock ? ", locked" : "");
  if (k === "curse") what = "a curse laid on" + (m.from === "code" ? " an outfit" : m.from === "now" || !m.from ? " what's worn" : " " + piece + slot);
  if (k === "rule") what = "\u201c" + ((defOf(String(m.rule || "")) || { name: "a rule" }).name) + "\u201d forced on" + (m.rset ? ", set its own way" : "");
  if (k === "lines") what = "write \u201c" + oneLine(m.text, 80) + "\u201d \u00d7" + clamp(m.count, 1, 100, 10);
  if (k === "shift") { const s = (m.shift || {}) as Record<string, unknown>; what = "a " + minWords(clamp(s.mins, 15, 720, 60)) + " shift owed" + (s.kind === "drone" ? " as a drone" : s.kind === "hand" ? " as a farmhand" : ""); }
  if (k === "dose") { const d = Array.isArray(m.doses) ? (m.doses as Record<string, unknown>[]).map((x) => String(x && (x.name || x.id) || "")).filter(Boolean) : []; what = "a dose: " + (d.join(", ") || "the Dispensary's"); }
  return nm + what + len;
}
export function stakeWords(s: Stake): string {
  switch (s.k) {
    case "slots": return (s.n === 1 ? "a restraint" : s.n + " restraints") + " for " + s.mins + " min";
    case "lines": return "write \u201c" + s.text + "\u201d \u00d7" + s.n;
    case "rule": return "\u201c" + (defOf(s.rule!) || { name: s.rule }).name + "\u201d for " + s.mins + " min";
    case "pun": return "\u201c" + (s.label || "a punishment") + "\u201d";
    case "deed": return "sign the Deed \u201c" + (s.label || "a Deed") + "\u201d";
    case "make": return "\u{1F528} " + makeWords(s.m);
  }
}
const DEFAULT: Stake = { k: "slots", n: 1, mins: 15 };

// ── the fanfare (Dec 26; Laynie: "all the fan fare of a ... battle going kinky"): what the room hears ──
const pick = <T,>(a: T[]): T => a[rnd(a.length)];
const fill = (s: string, v: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] !== undefined ? v[k] : ""));
const roundsWord = (n: number): string => (n === 1 ? "one round" : n + " rounds");
const OPEN = [
  "\u{1F3B2}\u2694\ufe0f SUPER DICE! {a} squares up to {b}: {rounds}, 1d100 to open. Whoever rolls a 1 goes down and pays. {f} rolls first.",
  "\u{1F3B2}\u2694\ufe0f The ring's open! {a} and {b} face off over the dice, {rounds}. {f} shakes the die first, and the loser pays up.",
  "\u{1F3B2}\u2694\ufe0f {a} versus {b}, {rounds} of super dice. Somebody's endin' this on their knees. {f} rolls first.",
  "\u{1F3B2}\u2694\ufe0f Stakes are set and nobody's backin' down: {a} against {b}, {rounds}. {f} rolls first."];
const LOW = [
  "{n} rolls 1d{s}: {v}! That's a mean little die for {o}: one bad roll from goin' down.",
  "{n} rolls 1d{s}: {v}, and grins. {o} has to roll a d{v} now, and it shows.",
  "{n} rolls 1d{s}: {v}! {o}'s knees go weak at the sight of that d{v}.",
  "{n} rolls 1d{s}: {v}, and blows {o} a kiss. Good luck with that d{v}, pet."];
const SMALL = [
  "{n} rolls 1d{s}: {v}. The screws turn: {o} rolls a d{v} next.",
  "{n} rolls 1d{s}: {v}, and licks their lips. {o}'s up: d{v}.",
  "{n} rolls 1d{s}: {v}. {o} swallows hard: d{v} next.",
  "{n} rolls 1d{s}: {v}, and leans in close. Your d{v}, {o}."];
const MID = [
  "{n} rolls 1d{s}: {v}. {o}'s up: d{v}.",
  "{n} rolls 1d{s}: {v}. The die goes to {o}: d{v}.",
  "{n} rolls 1d{s}: {v}. Over to {o}, d{v}, and no pressure.",
  "{n} rolls 1d{s}: {v}. {o} gets a d{v}, and a long look."];
const BIG = [
  "{n} rolls 1d{s}: {v}. Barely a scratch: {o} gets a roomy d{v}.",
  "{n} rolls 1d{s}: {v}, and pouts. {o} gets off easy with a d{v}.",
  "{n} rolls 1d{s}: {v}. Plenty of slack for {o}: d{v} next."];
const DOWN = [
  "\u{1F4A5} {n} rolls 1d{s}: ONE! Down they go. {w} takes round {r}, and {n} pays: {f}.",
  "\u{1F4A5} A one! {n} crumples, and {w} takes round {r}. {n}'s forfeit: {f}.",
  "\u{1F4A5} {n} rolls 1d{s}: 1. Caught! {w} takes round {r}, and {n} pays up: {f}.",
  "\u{1F4A5} {n} rolls a 1 off a d{s} and goes weak at the knees. Round {r} to {w}. Forfeit: {f}."];
const WIN = [
  "\u{1F3C6} Match! {w} beats {l}, {x} to {y}. {l} pays up, every forfeit.",
  "\u{1F3C6} {w} takes the match, {x} to {y}. {l} can thank the dice later.",
  "\u{1F3C6} It's over: {w} wins, {x} rounds to {y}. {l}'s got some payin' to do."];
const DRAW = ["\u{1F3B2} A draw, {x} all. Everybody pays somethin'."];
const FREE_WIN = ["\u{1F3C6} Match! {w} beats {l}, {x} to {y}. Free play: braggin' rights, and nothin' else.", "\u{1F3C6} {w} takes the match, {x} to {y}, just for the fun of it. {l} owes nothin' but a rematch."];
const FREE_DRAW = ["\u{1F3B2} A draw, {x} all, and nothin' on it. Again?"];
const HARD_WIN = ["\u{1F3C6} HARD MODE! {w} beats {l}, {x} to {y}, and {l} pays every round's forfeit, the ones they won too.", "\u{1F3C6} It's over, and it's hard mode: {w} wins {x} to {y}. {l} pays for every round, all of it."];
const PRIDE = "nothin' but their pride";
export const MODES_FROM = "0.31.0";   // (the first Deed that knows free play and hard mode)
export function verAtLeast(v: string, want: string): boolean {
  const a = String(v || "").split(".").map((x) => parseInt(x, 10) || 0), b = want.split(".").map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); }
  return true;
}
const modeOf = (g: { free?: boolean; hard?: boolean }): "free" | "hard" | undefined => (g.free ? "free" : g.hard ? "hard" : undefined);
const LATE = "\u23f3 {n} took their sweet time, so the dice rolled themselves. ";
const START_SUB = ["Dice in hand. Nobody wants to be the one on their knees.", "Whoever rolls a 1 pays.", "Stakes are set. Ready those knees.", "One die, two nerves, and somebody's payin'."];
const HOUSE_OPEN = [
  "\u{1F3B2}\u2694\ufe0f {n} sits down to super dice against the house for their punishment, \u201c{p}\u201d: {rounds}. Every round they lose costs them. {n} rolls first.",
  "\u{1F3B2}\u2694\ufe0f The house deals {n} in: {rounds} of super dice for \u201c{p}\u201d. A 1 and they pay; beat the house and they slip free. {n} rolls first."];
const HOUSE_ROLL = [
  "The house rolls 1d{s}: {v}. {o} gets a d{v}.",
  "The house rolls 1d{s}: {v}, cold as you like. {o}'s up: d{v}.",
  "The house rolls 1d{s}: {v}. A d{v} for {o}, and the house waits."];
const HOUSE_LOW = [
  "The house rolls 1d{s}: {v}. A nasty little d{v} for {o}.",
  "The house rolls 1d{s}: {v}, and {o} goes pale: d{v}."];
const HOUSE_ME = [
  "{n} rolls 1d{s} against the house: {v}. The house rolls a d{v} next.",
  "{n} rolls 1d{s}: {v}. Over to the house: d{v}."];
const HOUSE_DOWN_ME = [
  "\u{1F4A5} {n} rolls a 1 against the house! Round {r} lost, and they pay: {f}.",
  "\u{1F4A5} A one! The house takes round {r} off {n}. Forfeit: {f}."];
const HOUSE_DOWN_IT = [
  "\u{1F4A5} The house rolls a 1! {n} slips free of round {r}.",
  "\u{1F4A5} The house goes bust on a d{s}: round {r} to {n}, no forfeit."];
function rollLine(n: string, o: string, s: number, v: number): string {
  return fill(pick(v <= 3 ? LOW : v <= Math.max(10, s / 4) ? SMALL : v > s * 0.75 ? BIG : MID), { n, o, s, v });
}

// ── games ──
export type Side = "a" | "b";
export interface Roll { r: number; i: number; by: Side; sides: number; v: number; }
export interface Game {
  g: string; side: Side; them: number; rounds: number;
  pay: Stake[];      // what I pay, each round I lose (they set it)
  take: Stake[];     // what they pay, each round they lose (I set it)
  st: "asked" | "offered" | "ready" | "go" | "playing" | "done" | "off";
  sec: string; com: string; tcom: string; tsec: string; seed: string;
  r: number; i: number; sides: number; won: number; lost: number; rolls: Roll[]; at: number; why: string; wait: number;
  auto: boolean;     // (Dec 26) my dice roll themselves; else I roll each one when I'm ready
  told?: boolean;
  // (Dec 26) the dice kit: kitOk, both Deeds know it; farm, played on the farm (the farm's books, ribbons); rib, the
  // winner takes a tenth of the loser's ribbons (on the farm) or money (off it); pend, what's waitin' on each side's next
  // roll; uses, each one counted once; using, waitin' on the farm to take one; held, a roll waitin' on a use to arrive
  kitOk: boolean; farm: boolean; rib: boolean; pend: { a: Mod[]; b: Mod[] }; uses: string[]; using: number;
  held?: { m: Msg; at: number }; paid?: boolean;
  free?: boolean;    // (Dec 26) free play: nothin' at stake, the kit's free
  hard?: boolean;    // (Dec 26) hard mode: the match's loser pays every round's forfeit
  downs?: Side[];    // who went down, round by round
}
export interface Mod { k: KitK; u: string; by: Side; }
const games: Record<string, Game> = {};
export const allGames = (): Game[] => Object.values(games).sort((a, b) => b.at - a.at);
export const gameWith = (mn: number): Game | undefined => allGames().find((g) => g.them === mn && g.st !== "done" && g.st !== "off");
const other = (s: Side): Side => (s === "a" ? "b" : "a");
const starter = (r: number): Side => (r % 2 === 1 ? "a" : "b");
export const rollAt = (seed: string, r: number, i: number, sides: number): number => 1 + (parseInt(sha256(seed + ":" + r + ":" + i).slice(0, 8), 16) % sides);
export const turnOf = (g: Game): Side => (g.i % 2 === 0 ? starter(g.r) : other(starter(g.r)));
const newG = (): string => "g" + secret().slice(0, 10);
const kitFresh = (farm: boolean, rib: boolean): Pick<Game, "kitOk" | "farm" | "rib" | "pend" | "uses" | "using"> => ({ kitOk: true, farm, rib, pend: { a: [], b: [] }, uses: [], using: 0 });
// what's at stake besides the forfeits, in words
export const ribWords = (g: { farm: boolean; rib: boolean }): string => (!g.rib ? "" : g.farm ? "the winner takes a tenth of the loser's ribbons" : "the winner takes a tenth of the loser's money");
// ROLL WHEN YOU'RE READY (Dec 26; Laynie: "each player is given the choice to roll when they are ready. That way they can
// trash talk and tease eachother about whos going to lose ... Autorolling can be kept as a option"). Each picks for
// themselves; left ten minutes, the dice roll for them, so a game never sticks.
export const autoDefault = (): boolean => memo("dice.auto") === true;
export const watchDuels = (): boolean => memo("dice.watch") !== false;
export function setWatch(on: boolean): void { remember("dice.watch", on); if (!on) { const c = duelNow(); if (c && !games[c.g] && !houses[c.g]) duelHide(); } changed(); }
export let AUTO_AFTER = 10 * 60000;
export function _autoAfter(ms: number): void { AUTO_AFTER = ms; }   // (tests)

// ask somebody to play: my stakes for them (what they pay)
export function challenge(mn: number, rounds: number, take: unknown, climb: boolean, auto = autoDefault(), rib = false, free = false, hard = false): string {
  if (!isMember(mn) || mn === me()) return "Somebody else.";
  if (!here(mn) || !runsDeed(mn)) return "They need to be here, with the Deed.";
  if (rankOf(mn) === "blocked") return "Not somebody on your blacklist.";
  if (gameWith(mn)) return "You've a game with them already.";
  if ((free || hard) && !verAtLeast(deedVer(mn), MODES_FROM)) return "Their Deed's too old for " + (free ? "free play" : "hard mode") + ": they need " + MODES_FROM + " or newer.";
  if (free) { rib = false; hard = false; }
  const n = clamp(rounds, 1, MAX_ROUNDS, 1), sec = secret(), stakes = free ? [] : ladder(n, take, climb);
  if (JSON.stringify(stakes).length > MAKE_MAX) return "That's too much to send: fewer outfit codes in the stakes.";
  const g: Game = { g: newG(), side: "a", them: mn, rounds: n, pay: [], take: stakes, st: "asked", sec, com: sha256(sec), tcom: "", tsec: "", seed: "",
    r: 1, i: 0, sides: START, won: 0, lost: 0, rolls: [], at: now(), why: "", wait: 0, auto: !!auto, ...kitFresh(onFarm(), !!rib), free: !!free, hard: !!hard };
  if (!sendTo(mn, "deedDiceAsk", { g: g.g, rounds: n, stakes: g.take, com: g.com, kit: 1, farm: g.farm, rib: g.rib, modes: 1, free: g.free ? 1 : 0, hard: g.hard ? 1 : 0 })) return "It didn't send.";
  games[g.g] = g; remember("dice.auto", !!auto); changed();
  return "";
}
// they asked me: yes, with my stakes for them
export function accept(id: string, take: unknown, climb: boolean, auto = autoDefault()): string {
  const g = games[id];
  if (!g || g.side !== "b" || g.st !== "offered") return "There's no such game waitin'.";
  const stakes = g.free ? [] : ladder(g.rounds, take, climb);
  if (JSON.stringify(stakes).length > MAKE_MAX) return "That's too much to send: fewer outfit codes in the stakes.";
  g.take = stakes; g.sec = secret(); g.com = sha256(g.sec); g.st = "ready"; g.at = now(); g.wait = Date.now(); g.auto = !!auto;
  sendTo(g.them, "deedDiceYes", { g: g.g, stakes: g.take, com: g.com, kit: g.kitOk ? 1 : 0, farm: g.farm, modes: 1, free: g.free ? 1 : 0, hard: g.hard ? 1 : 0 });
  remember("dice.auto", !!auto); changed();
  return "";
}
// the one who asked, havin' seen what they'd pay: cast the dice (the secrets are shown), or back out
export function go(id: string): string {
  const g = games[id];
  if (!g || g.side !== "a" || g.st !== "ready") return "There's nothin' to roll yet.";
  g.st = "go"; g.wait = Date.now();
  sendTo(g.them, "deedDiceGo", { g: g.g, sec: g.sec });
  add(g.them, "dice", "cast the dice with " + nameOf(g.them) + ": " + g.rounds + " round" + (g.rounds === 1 ? "" : "s") + " of super dice" + (g.free ? ", free play" : g.hard ? ", hard mode" : ""), true);
  changed();
  return "";
}
export function backOut(id: string, why = "backed out"): boolean {
  const g = games[id];
  if (!g || g.st === "done" || g.st === "off") return false;
  const cast = g.st === "go" || g.st === "playing";
  g.st = "off"; g.why = why; clearTimeout(timers[g.g]);
  sendTo(g.them, "deedDiceNo", { g: g.g, why });
  if (cast) add(g.them, "dice", "walked away from the dice with " + nameOf(g.them) + " (" + why + ")", true);
  duelHide(g.g);
  changed();
  return true;
}
// roll or let the dice roll for me, in one game (or from now on)
export function setAuto(on: boolean, id?: string): void {
  remember("dice.auto", on);
  for (const g of allGames()) if ((!id || g.g === id) && g.st !== "done" && g.st !== "off") { g.auto = on; if (g.st === "playing") next(g); }
  for (const x of allHouses()) if ((!id || x.id === id) && x.st === "playing") { x.auto = on; hNext(x); }
  changed();
}

// ── the duel on screen (duel.ts) ──
function sidesOf(g: Game): { a: DuelSide; b: DuelSide } {
  const inRound = g.rolls.filter((x) => x.r === g.r);
  const dieOf = (s: Side): number => { for (let k = inRound.length - 1; k >= 0; k--) if (inRound[k].by !== s) return inRound[k].v; return START; };
  const mk = (s: Side): DuelSide => ({ mn: s === g.side ? me() : g.them, name: s === g.side ? myName() : nameOf(g.them), nerve: dieOf(s), won: s === g.side ? g.won : g.lost });
  return { a: mk("a"), b: mk("b") };
}
function emit(g: Game, kind: DuelEv["kind"], by: number, sides: number, n: number, banner: string, sub: string, out: boolean, nx?: number, nxs?: number): void {
  const s = sidesOf(g);
  if (kind === "down") { if (by === s.a.mn) s.a.nerve = 0; else s.b.nerve = 0; }
  const ev: DuelEv = { g: g.g, kind, a: s.a, b: s.b, r: g.r, rounds: g.rounds, by, sides, n, mode: modeOf(g),
    next: nx !== undefined ? nx : g.st === "playing" ? (turnOf(g) === g.side ? me() : g.them) : 0, nextSides: nxs !== undefined ? nxs : g.sides, banner: oneLine(banner, 120), sub: oneLine(sub, 160) };
  try { duelShow(ev, true); } catch (e) { /* fine */ }
  if (out) sendRoom("deedDiceShow", { ev });
}
// show a game's duel again (it was closed)
export function reshow(id: string): void {
  duelOpen(id);
  const g = games[id];
  if (g && (g.st === "playing" || g.st === "done")) emit(g, g.st === "done" ? "over" : "start", 0, 0, 0, g.st === "done" ? "Over" : "Round " + g.r, "You " + g.won + ", them " + g.lost + ".", false);
  const x = houses[id];
  if (x && (x.st === "playing" || x.st === "done")) hEmit(x, x.st === "done" ? "over" : "start", 0, 0, 0, x.st === "done" ? "Over" : "Round " + x.r, "You " + x.won + ", the house " + x.lost + ".", false);
}

function begin(g: Game): void {
  g.seed = sha256(g.side === "a" ? g.sec + g.tsec : g.tsec + g.sec);
  g.st = "playing"; g.r = 1; g.i = 0; g.sides = START; g.wait = Date.now(); g.downs = [];
  const first = starter(1) === g.side ? myName() : nameOf(g.them), a = g.side === "a" ? myName() : nameOf(g.them), b = g.side === "a" ? nameOf(g.them) : myName();
  const modeLine = g.free ? " Free play: nothin' on it but pride, and the dice kit's on the house." : g.hard ? " HARD MODE: whoever loses the match pays for every round." : "";
  if (g.side === "a") room(fill(pick(OPEN), { a, b, rounds: roundsWord(g.rounds), f: first }) + modeLine);
  emit(g, "start", 0, 0, 0, "ROUND 1", (g.free ? "Free play. " : g.hard ? "Hard mode. " : "") + pick(START_SUB) + " " + first + " rolls first.", g.side === "a");
  next(g);
}
const timers: Record<string, ReturnType<typeof setTimeout>> = {};
function next(g: Game): void {
  if (g.st !== "playing") return;
  if (turnOf(g) !== g.side) { g.wait = Date.now(); return; }
  clearTimeout(timers[g.g]);
  const gap = g.i === 0 && g.r > 1 ? ROLL_GAP * 2 : ROLL_GAP;   // (a breath after somebody goes down)
  timers[g.g] = setTimeout(() => rollMine(g, !g.auto), g.auto ? gap : AUTO_AFTER);
  if (!g.auto && !g.told) { g.told = true; note("\u{1F3B2} Your roll. Roll when you're ready, and tease them all you like meanwhile: the Roll button on the duel, /deed roll, or the \u{1F3B2} Dice page. Left 10 minutes, the dice roll themselves."); }
}
export let ROLL_GAP = 2200;
export function _gap(ms: number): void { ROLL_GAP = ms; }   // (tests)
function rollMine(g: Game, late = false): boolean {
  if (g.st !== "playing" || turnOf(g) !== g.side) return false;
  if (g.using) { if (Date.now() - g.using < USE_WAIT) { clearTimeout(timers[g.g]); timers[g.g] = setTimeout(() => rollMine(g, late), 600); return false; } g.using = 0; note("\u{1F3B2} The farm didn't answer, so nothin' was spent."); }
  clearTimeout(timers[g.g]);
  const w = worked(g, g.side), mods = g.pend[g.side].map((x) => x.u);
  sendTo(g.them, "deedDiceRoll", { g: g.g, r: g.r, i: g.i, n: w.v, mods });   // ("v" is the message's own version)
  g.pend[g.side] = [];
  rolled(g, g.side, w.v, late, workedWords(w, nameOf(g.them)));
  return true;
}
// THE DICE KIT IN A GAME (Dec 26). A roll, worked out the same on both sides: the die from the two secrets, then what's
// waitin' on that side (their sabotage, your dice-up or max roll: dicekit.ts work())
export let USE_WAIT = 10000;
export function _useWait(ms: number): void { USE_WAIT = ms; }   // (tests)
const worked = (g: Game, by: Side): Worked => work(rollAt(g.seed, g.r, g.i, g.sides), g.sides, g.pend[by], (s) => rollAt(g.seed + ":up", g.r, g.i, s));
const KIT_LINES: Record<string, string[]> = {
  up: ["\u{1F3B2} {n} slaps down {k}! Their next roll gets a little help, never past the die.", "\u{1F3B2} {n} buys their luck: {k}, riding on the next roll."],
  max: ["\u2b50 {n} cracks open a MAX ROLL! Their next roll lands one under the die, and nothin' cuts it.", "\u2b50 {n} pays dear for a max roll. {o} watches their chances shrink."],
  cut: ["\u2702 {n} sabotages {o}! Their next roll gets cut {c}.", "\u2702 Dirty dice: {n} rigs {o}'s next roll, cut {c}."],
};
const kitLine = (k: KitK, n: string, o: string): string => fill(pick(KIT_LINES[isCut(k) ? "cut" : k === "max" ? "max" : "up"]), { n, o, k: KIT_NAMES[k], c: k === "half" ? "in half" : "to a third" });
// use somethin' from your kit, in a game or against the house: only on your turn, before you roll
export function useKit(id: string, k: KitK): string {
  if (!isKit(k)) return "No such thing.";
  const g = games[id], x = houses[id];
  if (!g && !x) return "There's no such game.";
  if (g && (g.st !== "playing" || turnOf(g) !== g.side)) return "Only on your turn, before you roll.";
  if (x && (x.st !== "playing" || !houseMine(x))) return "Only on your turn, before you roll.";
  if (g && !g.kitOk) return "Their Deed's too old for the dice kit.";
  if ((g ? g.using : x!.using)) return "Waitin' on the last one.";
  const mineP = g ? g.pend[g.side] : x!.pend.me, theirP = g ? g.pend[other(g.side)] : x!.pend.house, meS: Side = g ? g.side : "a";
  if (!isCut(k) && mineP.some((m) => !isCut(m.k))) return "One dice-up or max roll a roll.";
  if (isCut(k) && theirP.some((m) => isCut(m.k) && m.by === meS)) return "One sabotage on their next roll's plenty.";
  const farm = g ? g.farm : onFarm(), u = secret().slice(0, 8);
  // free play: it costs nothin', so nobody need be asked; the other Deed's told straight
  if (g && g.free) { sendTo(g.them, "deedDiceUsed", { g: id, mn: me(), them: g.them, k, u }); used(g, g.side, k, u); return ""; }
  if (farm) {
    if (!onFarm()) return "The farm girl's not here to take your ribbons.";
    if (kitCount(k, true) <= 0) return "You've none of those in your farm dice kit.";
    if (!sendTo(BOT, "deedDiceUse", { g: id, them: g ? g.them : 0, k, u })) return "It didn't send.";
    if (g) { g.using = Date.now(); clearTimeout(timers[g.g]); } else { x!.using = Date.now(); clearTimeout(hTimers[x!.id]); }
    changed(); return "";
  }
  if (!takeOwn(k)) return "You've none of those in your dice kit.";
  if (g) { sendTo(g.them, "deedDiceUsed", { g: id, mn: me(), them: g.them, k, u }); used(g, g.side, k, u); } else hUsed(x!, k, u);
  return "";
}
function used(g: Game, by: Side, k: KitK, u: string): void {
  if (g.uses.includes(u)) return;
  g.uses.push(u); if (g.uses.length > 60) g.uses.shift();
  g.pend[isCut(k) ? other(by) : by].push({ k, u, by });
  const mine = by === g.side, n = mine ? myName() : nameOf(g.them), o = mine ? nameOf(g.them) : myName();
  if (mine) { g.using = 0; room(kitLine(k, n, o)); }
  emit(g, "kit", mine ? me() : g.them, 0, 0, (isCut(k) ? "\u2702 " : k === "max" ? "\u2b50 " : "\u{1F3B2} ") + n + " uses " + KIT_NAMES[k] + "!", isCut(k) ? o + "'s next roll gets cut " + (k === "half" ? "in half" : "to a third") : n + "'s next roll gets " + (k === "max" ? "a max roll" : "a little help"), mine);
  changed();
  if (g.held) { const hm = g.held.m; g.held = undefined; onDiceMsg(hm); }
  else next(g);
}
function rolled(g: Game, by: Side, v: number, late = false, extra = ""): void {
  const sides = g.sides, mine = by === g.side;
  g.rolls.push({ r: g.r, i: g.i, by, sides, v });
  if (g.rolls.length > 400) g.rolls.splice(0, g.rolls.length - 400);
  const rn = mine ? myName() : nameOf(g.them), on = mine ? nameOf(g.them) : myName(), rmn = mine ? me() : g.them;
  if (v !== 1) {
    g.sides = v; g.i++;
    if (mine) room((late ? fill(LATE, { n: rn }) : "") + rollLine(rn, on, sides, v) + (extra ? " \u00b7 " + extra + "." : ""));
    emit(g, "roll", rmn, sides, v, rn + " rolls " + v + "!", (extra ? extra + " \u00b7 " : "") + on + "'s turn: 1d" + v, mine);
    changed(); next(g); return;
  }
  // a 1: whoever rolled it loses the round (their own Deed says so to the room, and pays)
  const r = g.r, stake = (mine ? g.pay[r - 1] : g.take[r - 1]) || DEFAULT, more = r < g.rounds;
  if (mine) g.lost++; else g.won++;
  (g.downs = g.downs || [])[r - 1] = by;
  const f2 = more ? (starter(r + 1) === g.side ? myName() : nameOf(g.them)) : "", f2mn = more ? (starter(r + 1) === g.side ? me() : g.them) : 0;
  const fw = g.free ? PRIDE : g.hard ? stakeWords(stake) + ", if they lose the match" : stakeWords(stake);
  if (mine) room((late ? fill(LATE, { n: rn }) : "") + (extra ? extra + ". " : "") + fill(pick(DOWN), { n: rn, w: on, s: sides, r, f: fw }) + (more ? " Round " + (r + 1) + ": " + f2 + " rolls first." : ""));
  emit(g, "down", rmn, sides, 1, "\u{1F4A5} " + rn + " goes down!", (g.free ? "Free play: nothin' owed" : g.hard ? "Hard mode: every forfeit waits for the match's loser" : "Forfeit: " + stakeWords(stake)) + (more ? " \u00b7 round " + (r + 1) + ", " + f2 + " rolls first" : ""), mine, f2mn, more ? START : 0);
  if (!g.free && !g.hard) { if (mine) pay(g, r); else collect(g, r); }
  if (!more) { finish(g); return; }
  g.r++; g.i = 0; g.sides = START; changed();
  next(g);
}
function finish(g: Game): void {
  g.st = "done"; g.at = now(); clearTimeout(timers[g.g]);
  const iWon = g.won > g.lost, draw = g.won === g.lost, w = iWon ? myName() : nameOf(g.them), l = iWon ? nameOf(g.them) : myName(), x = Math.max(g.won, g.lost), y = Math.min(g.won, g.lost);
  add(g.them, "dice", "super dice with " + nameOf(g.them) + (g.free ? ", free play" : g.hard ? ", hard mode" : "") + ": you won " + g.won + ", lost " + g.lost, true);
  note("\u{1F3B2} Super dice over: you won " + g.won + " round" + (g.won === 1 ? "" : "s") + " and lost " + g.lost + "." + (g.free ? " Free play: nothin' owed." : ""));
  if (g.side === "a") room(fill(pick(g.free ? (draw ? FREE_DRAW : FREE_WIN) : draw ? DRAW : g.hard ? HARD_WIN : WIN), { w, l, x, y }));
  // hard mode: the match's loser pays every round; a draw, each the rounds they lost
  if (g.hard && !g.free) {
    for (let r = 1; r <= g.rounds; r++) {
      const iPay = draw ? (g.downs || [])[r - 1] === g.side : !iWon, theyPay = draw ? (g.downs || [])[r - 1] === other(g.side) : iWon;
      if (iPay) pay(g, r, true); else if (theyPay) collect(g, r, true);
    }
  }
  // ribbons (or money) on it: the winner's tenth. On the farm, both Deeds tell the farm, which pays once they agree;
  // anywhere else, the loser's Deed hands it over and tells the winner's
  if (g.rib && !g.free && !draw) {
    const a = g.side === "a" ? me() : g.them, b = g.side === "a" ? g.them : me();
    if (g.farm) sendTo(BOT, "deedDiceResult", { g: g.g, a, b, w: iWon ? me() : g.them });
    else if (!iWon) {
      const n = Math.floor(money() * CUT);
      if (n > 0 && moneyMove(-n)) { sendTo(g.them, "deedDicePaid", { g: g.g, n }); note("\u{1F4B0} $" + n + ", a tenth of your money, goes to " + nameOf(g.them) + "."); add(g.them, "dice", "paid $" + n + " to " + nameOf(g.them) + " for losin' at super dice", true); }
      else { sendTo(g.them, "deedDicePaid", { g: g.g, n: 0 }); note("\u{1F4B0} Your purse is too light to spare " + nameOf(g.them) + " anythin'."); }
    }
  }
  setTimeout(() => emit(g, "over", 0, 0, 0, draw ? "A DRAW!" : "\u{1F3C6} " + w + " WINS!", x + " rounds to " + y + (g.free ? ", free play" : draw ? "" : g.hard ? ": " + l + " pays for every round" : ": " + l + " pays up"), g.side === "a", 0, 0), 3500);
  changed();
}
// the round's stake, mine to pay: put on by my own Deed, from them (sayin' yes was the say-so)
function pay(g: Game, r: number, hard = false): void {
  const s = g.pay[r - 1] || DEFAULT, by = g.them, why = (hard ? "lost a hard-mode match of super dice to " + nameOf(by) + ", round " + r + "'s forfeit" : "lost round " + r + " of super dice to " + nameOf(by));
  const got = applyStake(s, by, why);
  note("\u{1F3B2} " + (hard ? "Hard mode, round " + r + "'s forfeit" : "You lost round " + r) + ": " + (got || "you pay " + stakeWords(s)) + ".");
  add(by, "dice", why + ": " + stakeWords(s), true);
}
function collect(g: Game, r: number, hard = false): void {
  const s = g.take[r - 1];
  note("\u{1F3B2} " + (hard ? "Hard mode, round " + r + "'s forfeit" : "You won round " + r) + ": " + nameOf(g.them) + " pays " + (s ? stakeWords(s) : "a restraint") + ".");
  if (s && s.k === "deed" && s.did) { const w = offer(s.did, g.them); if (w) note("\u{1F3B2} Your Deed didn't go to them: " + w); }
}
const PUN_WORDS: Record<string, string> = { never: "that's one of your limits", limited: "a rule you've limited, and they haven't the say-so for those", nodisp: "the Dispensary isn't here",
  nodose: "the Dispensary has no dose like that", who: "they're not on your Dispensary's list of who can dose you", instant: "that dose can't drip", nocraft: "that craft didn't come through",
  nocode: "that outfit code didn't read", unknown: "this game hasn't that piece", empty: "there was nothin' there", full: "you've too many punishments already", heavy: "too many big outfits already" };
export function applyStake(s: Stake, by: number, why: string): string {
  const made = (m: PunMake): string => {
    const r = putPun(by, m, "");
    if (r.why || !r.id) return "it couldn't be put on (" + (PUN_WORDS[r.why || ""] || r.why || "?") + ")";
    remember("dice.made", [String(memo("dice.made") || ""), r.id].filter((x) => x).join(",").slice(-2000));
    return startPun(r.id, why, "stack", by) || "";
  };
  switch (s.k) {
    case "slots": {
      const P = W.Player, out: string[] = [];
      const free = STOCK.filter(([gname]) => { try { return !(typeof W.InventoryGet === "function" && P && W.InventoryGet(P, gname)); } catch (e) { return true; } });
      for (const [group, asset, word] of free.slice(0, s.n || 1)) { const w = made({ kind: "item", name: "\u{1F3B2} " + word, group, from: "named", asset, mins: s.mins, off: true, lock: "ExclusivePadlock" }); if (!/couldn't/.test(w)) out.push(word); }
      return out.length ? out.join(", ") + " for " + s.mins + " min" : "no free slots for restraints";
    }
    case "lines": made({ kind: "lines", name: "\u{1F3B2} lines", text: s.text, count: s.n, mins: 0, quiet: true }); return "write \u201c" + s.text + "\u201d \u00d7" + s.n;
    case "rule": {
      if (limitOf(s.rule!) === "never") return "that rule's one you never allow";
      made({ kind: "rule", name: "\u{1F3B2} " + (defOf(s.rule!) || { name: s.rule }).name, rule: s.rule, mins: s.mins });
      return stakeWords(s);
    }
    case "pun": return punOf(s.pid!) ? startPun(s.pid!, why, "stack", by) || stakeWords(s) : "that punishment's gone";
    case "deed": expectDeed(s.did!, by); return "you sign their Deed \u201c" + (s.label || "") + "\u201d when it comes";
    case "make": {
      const m = cleanMake(s.m);
      if (!m) return "it didn't come through";
      const name = typeof m.name === "string" && m.name ? m.name : KIND_NAMES[m.kind as PunKind] || "a forfeit";
      const w = made({ ...m, name: "\u{1F3B2} " + oneLine(name, 36) } as PunMake);
      return /couldn't/.test(w) ? w : makeWords(m);
    }
  }
}
// a Deed you lost: signed when it comes (deeds.ts asks)
const expected: Record<string, number> = {};
function expectDeed(did: string, from: number): void { expected[did] = from; }
export function diceSigns(id: string, from: number): boolean {
  if (expected[id] !== from) return false;
  delete expected[id];
  const w = sign(id);
  if (w) note("\u{1F3B2} The Deed you lost at dice couldn't be signed: " + w);
  return !w;
}

// ── SUPER DICE AS A PUNISHMENT (Dec 26; Laynie: "super dice as a variable punishment might be fun"): against the house ──
// A punishment of its own sort (rules/punish.ts): so many rounds against the house, each with what a lost round costs.
// The house is this Deed: it rolls its own dice, so nobody else need be there. They roll theirs (or let them roll
// themselves); every round lost costs its stake, as from whoever set the punishment; every round won, they slip free.
// When the last round's done, the punishment's over. Lifted, or ended by the safeword outside hardcore: the dice stop.
export interface House {
  id: string; pid: string; by: number; name: string; rounds: number; stakes: Stake[];
  r: number; i: number; sides: number; won: number; lost: number; rolls: { r: number; i: number; me: boolean; sides: number; v: number }[];
  auto: boolean; st: "playing" | "done" | "off"; at: number; told?: boolean;
  pend: { me: Mod[]; house: Mod[] }; uses: string[]; using: number;   // (the dice kit: on the farm from its books, else your own)
  hard?: boolean;    // (Dec 26) hard mode: lose the match (the house takes a draw) and every round's forfeit is paid
}
const houses: Record<string, House> = {};
export const allHouses = (): House[] => Object.values(houses).sort((a, b) => b.at - a.at);
const hTimers: Record<string, ReturnType<typeof setTimeout>> = {};
export const HOUSE = "The House";
const houseMine = (x: House): boolean => (x.i % 2 === 0) === (x.r % 2 === 1);   // (odd rounds: they roll first; even, the house)
export function houseStart(pid: string, by: number, name: string, rounds: number, stakes: unknown, from?: { r?: number; won?: number; lost?: number }, hard = false): void {
  const n = clamp(rounds, 1, MAX_ROUNDS, 1), id = "h" + pid;
  if (houses[id] && houses[id].st === "playing") return;
  const x: House = { id, pid, by, name: oneLine(name, 40) || "super dice", rounds: n, stakes: ladder(n, stakes, true, true), r: clamp(from && from.r, 1, n, 1), i: 0, sides: START,
    won: clamp(from && from.won, 0, n, 0), lost: clamp(from && from.lost, 0, n, 0), rolls: [], auto: autoDefault(), st: "playing", at: now(), pend: { me: [], house: [] }, uses: [], using: 0, hard: !!hard };
  houses[id] = x;
  if (from) note("\u{1F3B2} Your dice against the house for \u201c" + x.name + "\u201d carry on: round " + x.r + " of " + n + ".");
  else room(fill(pick(HOUSE_OPEN), { n: myName(), p: x.name, rounds: roundsWord(n) }) + (x.hard ? " HARD MODE: lose the match and every round's forfeit is paid." : ""));
  hEmit(x, "start", 0, 0, 0, "ROUND " + x.r, (x.hard ? "Hard mode. " : "") + "Against the house, for \u201c" + x.name + "\u201d. " + (houseMine(x) ? "You roll first." : "The house rolls first."), !from);
  hNext(x); changed();
}
export function houseStop(pid: string): void {
  const x = houses["h" + pid];
  if (!x || x.st !== "playing") return;
  x.st = "off"; clearTimeout(hTimers[x.id]); duelHide(x.id); changed();
}
function hSides(x: House): { a: DuelSide; b: DuelSide } {
  const inRound = x.rolls.filter((q) => q.r === x.r);
  const dieOf = (meSide: boolean): number => { for (let k = inRound.length - 1; k >= 0; k--) if (inRound[k].me !== meSide) return inRound[k].v; return START; };
  return { a: { mn: me(), name: myName(), nerve: dieOf(true), won: x.won }, b: { mn: 0, name: HOUSE, nerve: dieOf(false), won: x.lost } };
}
function hEmit(x: House, kind: DuelEv["kind"], by: number, sides: number, n: number, banner: string, sub: string, out: boolean, nx?: number, nxs?: number): void {
  const s = hSides(x);
  if (kind === "down") { if (by === me()) s.a.nerve = 0; else s.b.nerve = 0; }
  const ev: DuelEv = { g: x.id, kind, a: s.a, b: s.b, r: x.r, rounds: x.rounds, by, sides, n, mode: x.hard ? "hard" : undefined,
    next: nx !== undefined ? nx : x.st === "playing" ? (houseMine(x) ? me() : 0) : -1, nextSides: nxs !== undefined ? nxs : x.sides, banner: oneLine(banner, 120), sub: oneLine(sub, 160) };
  try { duelShow(ev, true); } catch (e) { /* fine */ }
  if (out) sendRoom("deedDiceShow", { ev });
}
function hNext(x: House): void {
  if (x.st !== "playing") return;
  clearTimeout(hTimers[x.id]);
  const gap = x.i === 0 && x.r > 1 ? ROLL_GAP * 2 : ROLL_GAP;
  if (!houseMine(x)) { hTimers[x.id] = setTimeout(() => hRoll(x, false, false), gap); return; }
  hTimers[x.id] = setTimeout(() => hRoll(x, true, !x.auto), x.auto ? gap : AUTO_AFTER);
  if (!x.auto && !x.told) { x.told = true; note("\u{1F3B2} Your roll against the house. Roll when you're ready: the Roll button on the duel, /deed roll, or the \u{1F3B2} Dice page. Left 10 minutes, the dice roll themselves."); }
}
function hUsed(x: House, k: KitK, u: string): void {
  if (x.uses.includes(u)) return;
  x.uses.push(u); if (x.uses.length > 60) x.uses.shift();
  (isCut(k) ? x.pend.house : x.pend.me).push({ k, u, by: "a" });
  x.using = 0;
  const n = myName();
  room(kitLine(k, n, HOUSE));
  hEmit(x, "kit", me(), 0, 0, (isCut(k) ? "\u2702 " : k === "max" ? "\u2b50 " : "\u{1F3B2} ") + n + " uses " + KIT_NAMES[k] + "!", isCut(k) ? "The house's next roll gets cut " + (k === "half" ? "in half" : "to a third") : "Your next roll gets " + (k === "max" ? "a max roll" : "a little help"), true);
  changed(); hNext(x);
}
function hRoll(x: House, mineRoll: boolean, late: boolean): boolean {
  if (x.st !== "playing" || houseMine(x) !== mineRoll) return false;
  if (mineRoll && x.using) { if (Date.now() - x.using < USE_WAIT) { clearTimeout(hTimers[x.id]); hTimers[x.id] = setTimeout(() => hRoll(x, true, late), 600); return false; } x.using = 0; note("\u{1F3B2} The farm didn't answer, so nothin' was spent."); }
  clearTimeout(hTimers[x.id]);
  const sides = x.sides, n = myName(), w = work(1 + rnd(sides), sides, mineRoll ? x.pend.me : x.pend.house, (s) => 1 + rnd(s)), v = w.v, extra = workedWords(w, mineRoll ? HOUSE : n);
  if (mineRoll) x.pend.me = []; else x.pend.house = [];
  x.rolls.push({ r: x.r, i: x.i, me: mineRoll, sides, v });
  if (x.rolls.length > 200) x.rolls.splice(0, x.rolls.length - 200);
  if (v !== 1) {
    x.sides = v; x.i++;
    room((late ? fill(LATE, { n }) : "") + (mineRoll ? fill(pick(HOUSE_ME), { n, s: sides, v }) : fill(pick(v <= 3 ? HOUSE_LOW : HOUSE_ROLL), { o: n, s: sides, v })) + (extra ? " \u00b7 " + extra + "." : ""));
    hEmit(x, "roll", mineRoll ? me() : 0, sides, v, (mineRoll ? n : HOUSE) + " rolls " + v + "!", (extra ? extra + " \u00b7 " : "") + (mineRoll ? HOUSE + "'s" : "Your") + " turn: 1d" + v, true);
    changed(); hNext(x); return true;
  }
  const r = x.r, stake = x.stakes[r - 1] || DEFAULT, more = r < x.rounds;
  const firstNext = more ? ((r + 1) % 2 === 1 ? me() : 0) : -1;
  if (mineRoll) {
    x.lost++;
    room((late ? fill(LATE, { n }) : "") + (extra ? extra + ". " : "") + fill(pick(HOUSE_DOWN_ME), { n, r, f: stakeWords(stake) + (x.hard ? ", if they lose the match" : "") }));
    hEmit(x, "down", me(), sides, 1, "\u{1F4A5} " + n + " goes down!", (x.hard ? "Hard mode: every forfeit waits for the end" : "Forfeit: " + stakeWords(stake)) + (more ? " \u00b7 round " + (r + 1) + " next" : ""), true, firstNext, more ? START : 0);
    if (!x.hard) {
      const why = "lost round " + r + " of super dice against the house (\u201c" + x.name + "\u201d)", got = applyStake(stake, x.by, why);
      note("\u{1F3B2} You lost round " + r + " to the house: " + (got || "you pay " + stakeWords(stake)) + ".");
      add(x.by || me(), "dice", why + ": " + stakeWords(stake), true);
    }
  } else {
    x.won++;
    room((extra ? extra + ". " : "") + fill(pick(HOUSE_DOWN_IT), { n, r, s: sides }));
    hEmit(x, "down", 0, sides, 1, "\u{1F4A5} The house goes down!", n + " slips free of round " + r + (more ? " \u00b7 round " + (r + 1) + " next" : ""), true, firstNext, more ? START : 0);
    note("\u{1F3B2} The house rolled a 1: you slip free of round " + r + ".");
  }
  diceProgress(x.pid, { r: Math.min(x.rounds, r + 1), won: x.won, lost: x.lost });
  if (!more) {
    x.st = "done"; x.at = now();
    // hard mode: lose the match (the house takes a draw) and every round's paid for; win it and nothin' is
    const hardLost = !!x.hard && x.lost >= x.won;
    if (x.hard) {
      room("\u{1F3B2} " + n + " is done with the house, hard mode: " + x.won + " to the house's " + x.lost + ". " + (hardLost ? "The house wins, and every one of the " + x.rounds + " forfeits is paid." : n + " beats the house, and pays nothin'."));
      if (hardLost) for (let k = 1; k <= x.rounds; k++) {
        const s = x.stakes[k - 1] || DEFAULT, why = "lost a hard-mode match of super dice against the house (\u201c" + x.name + "\u201d), round " + k + "'s forfeit", got = applyStake(s, x.by, why);
        note("\u{1F3B2} Hard mode, round " + k + "'s forfeit: " + (got || "you pay " + stakeWords(s)) + ".");
        add(x.by || me(), "dice", why + ": " + stakeWords(s), true);
      }
    } else room("\u{1F3B2} " + n + " is done with the house: " + x.won + " round" + (x.won === 1 ? "" : "s") + " slipped, " + x.lost + " paid for.");
    setTimeout(() => hEmit(x, "over", 0, 0, 0, x.hard ? (hardLost ? "\u{1F3C6} THE HOUSE WINS, HARD MODE!" : "\u{1F3C6} " + n + " BEATS THE HOUSE!") : x.lost ? "\u{1F3C6} THE HOUSE WINS " + x.lost + "!" : "\u{1F3C6} " + n + " BEATS THE HOUSE!",
      x.hard ? (hardLost ? "every round's forfeit paid" : "nothin' paid") : x.won + " slipped, " + x.lost + " paid for", true, -1, 0), 3500);
    endPun(x.pid, "over", x.by);
    changed(); return true;
  }
  x.r++; x.i = 0; x.sides = START; changed();
  hNext(x); return true;
}

// ── rollin' your own die (the duel's button, /deed roll, the Dice page) ──
export function myTurn(): { id: string; sides: number; house: boolean } | null {
  for (const g of allGames()) if (g.st === "playing" && turnOf(g) === g.side) return { id: g.g, sides: g.sides, house: false };
  for (const x of allHouses()) if (x.st === "playing" && houseMine(x)) return { id: x.id, sides: x.sides, house: true };
  return null;
}
export function rollTurn(id?: string): boolean {
  for (const g of allGames()) if ((!id || g.g === id) && g.st === "playing" && turnOf(g) === g.side) return rollMine(g);
  for (const x of allHouses()) if ((!id || x.id === id) && x.st === "playing" && houseMine(x)) return hRoll(x, true, false);
  return false;
}

// the dice-made punishments, gone once they're over
export function diceTick(): void {
  const ids = String(memo("dice.made") || "").split(",").filter((x) => x), keep: string[] = [];
  const run = punRunning(), runIds = new Set(run.map((r) => r.id));
  for (const id of ids) { if (runIds.has(id) || !forgetPun(id)) { if (punOf(id)) keep.push(id); } }
  if (keep.join(",") !== ids.join(",")) remember("dice.made", keep.join(","));
  const t = Date.now();
  for (const g of Object.values(games)) {
    if ((g.st === "asked" || g.st === "offered" || g.st === "ready") && now() - g.at > 15 * 60000) { g.st = "off"; g.why = "nobody answered"; changed(); }
    // (their turn: they've ten minutes to roll when they're ready, then their dice roll for them; a while past that, they've gone)
    if (g.held && t - g.held.at > 8000) { const hm = g.held.m; g.held = { m: { ...hm, mods: [] }, at: t }; onDiceMsg(g.held.m); }   // (what it counted never came: it doesn't match)
    const gone = g.st === "go" ? 120000 : AUTO_AFTER + 120000;
    if ((g.st === "go" || (g.st === "playing" && turnOf(g) !== g.side)) && g.wait && t - g.wait > gone) { backOut(g.g, nameOf(g.them) + " stopped answerin'"); note("\u{1F3B2} The dice with " + nameOf(g.them) + " stopped: they stopped answerin'."); }
  }
  // a punishment's dice: picked up again after a reload, where it stood; stopped once the punishment's gone
  for (const r of run) if (r.kind === "dice" && r.dice && !(houses["h" + r.id] && houses["h" + r.id].st === "playing")) houseStart(r.id, r.by, r.name, r.dice.rounds, r.dice.stakes, r.dice, r.dice.hard);
  for (const x of Object.values(houses)) if (x.st === "playing" && !runIds.has(x.pid)) houseStop(x.pid);
  duelTick();
}
// the safeword stops a game between two (a punishment's dice end with the punishment)
export function diceSafeword(): number {
  let n = 0;
  for (const g of Object.values(games)) if (g.st !== "done" && g.st !== "off") { backOut(g.g, "a safeword"); n++; }
  return n;
}

// somebody else's duel, told to the room: drawn if they're watchin' (only words and numbers, drawn as text)
function cleanSide(v: unknown): DuelSide | null {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  if (!o) return null;
  return { mn: o.mn === 0 ? 0 : isMember(o.mn) ? (o.mn as number) : -1, name: oneLine(o.name, 40) || "?", nerve: clamp(o.nerve, 0, START, START), won: clamp(o.won, 0, MAX_ROUNDS, 0) };
}
function spectate(m: Msg): void {
  const e = m.ev && typeof m.ev === "object" ? (m.ev as Record<string, unknown>) : null;
  if (!e || typeof e.g !== "string" || !/^[gh][a-z0-9]{1,17}$/.test(e.g) || games[e.g] || houses[e.g]) return;
  const a = cleanSide(e.a), b = cleanSide(e.b), kind = ["start", "roll", "down", "over", "kit"].includes(String(e.kind)) ? (e.kind as DuelEv["kind"]) : null;
  if (!a || !b || !kind || (a.mn !== m.from && b.mn !== m.from) || a.mn === me() || b.mn === me()) return;   // (only a player's own Deed tells of their duel)
  duelShow({ g: e.g, kind, a, b, r: clamp(e.r, 1, MAX_ROUNDS, 1), rounds: clamp(e.rounds, 1, MAX_ROUNDS, 1), by: clamp(e.by, -1, 1e8, 0), sides: clamp(e.sides, 0, START, 0), n: clamp(e.n, 0, START, 0),
    next: clamp(e.next, -1, 1e8, 0), nextSides: clamp(e.nextSides, 0, START, 0), banner: oneLine(e.banner, 120), sub: oneLine(e.sub, 160), mode: e.mode === "free" || e.mode === "hard" ? e.mode : undefined }, false);
}

export function onDiceMsg(m: Msg): boolean {
  if (!m.type.startsWith("deedDice")) return false;
  if (m.type === "deedDiceShow") { try { spectate(m); } catch (e) { /* fine */ } return true; }
  if (m.type === "deedDiceKit") {   // (the farm girl: what's in your farm kit, or a use that didn't go through)
    const no = takeFarmKit(m), gid = typeof m.g === "string" ? m.g : "";
    if (no && gid && games[gid] && games[gid].using) { games[gid].using = 0; next(games[gid]); }
    if (no && gid && houses[gid] && houses[gid].using) { houses[gid].using = 0; hNext(houses[gid]); }
    // bought from the duel on your turn: used once the farm says it's in your kit
    const wu = wantUse; wantUse = null;
    if (wu && !no && Date.now() - wu.at < 20000 && kitCount(wu.k, true) > 0) { const w = useKit(wu.id, wu.k); duelRefresh(w); }
    else duelRefresh(no);
    return true;
  }
  if (m.type === "deedDiceUsed") {   // (somethin' from a kit, used: from the farm, on the farm; from the other player, anywhere else)
    const gid = typeof m.g === "string" ? m.g : "", k = m.k, u = typeof m.u === "string" ? m.u.slice(0, 12) : "", user = m.mn;
    if (!isKit(k) || !u) return true;
    const g = games[gid];
    if (g && g.st === "playing" && g.kitOk && (user === me() || user === g.them)) {
      if (g.farm && !g.free ? m.from !== BOT || m.them !== (user === me() ? g.them : me()) : m.from !== g.them || user !== g.them) return true;
      used(g, user === me() ? g.side : other(g.side), k, u); return true;
    }
    const x = houses[gid];
    if (x && x.st === "playing" && m.from === BOT && user === me()) hUsed(x, k, u);
    return true;
  }
  const from = m.from, id = typeof m.g === "string" && /^g[a-f0-9]{10}$/.test(m.g) ? m.g : "";
  if (!id) return true;
  const g = games[id];
  switch (m.type) {
    case "deedDiceAsk": {
      if (g || rankOf(from) === "blocked" || gameWith(from)) { sendTo(from, "deedDiceNo", { g: id, why: g ? "a mix-up" : rankOf(from) === "blocked" ? "not to you" : "a game's on already" }); return true; }
      if (typeof m.com !== "string" || !/^[a-f0-9]{64}$/.test(m.com)) return true;
      const rounds = clamp(m.rounds, 1, MAX_ROUNDS, 1);
      const free = m.modes === 1 && m.free === 1, hard = m.modes === 1 && m.hard === 1 && !free;
      games[id] = { g: id, side: "b", them: from, rounds, pay: free ? [] : ladder(rounds, m.stakes, false), take: [], st: "offered", sec: "", com: "", tcom: m.com, tsec: "", seed: "",
        r: 1, i: 0, sides: START, won: 0, lost: 0, rolls: [], at: now(), why: "", wait: 0, auto: autoDefault(), ...kitFresh(m.farm === true && onFarm(), m.rib === true && !free), free, hard };
      games[id].kitOk = m.kit === 1;
      const rw = ribWords(games[id]);
      if (free) note("\u{1F3B2} " + who(from) + " challenges you to super dice, " + rounds + " round" + (rounds === 1 ? "" : "s") + ", free play: nothin' on it but pride, and the dice kit's free. /deed dice to say yes or no.");
      else note("\u{1F3B2} " + who(from) + " challenges you to super dice, " + rounds + " round" + (rounds === 1 ? "" : "s") + (hard ? ", HARD MODE" : "") + ". " + (hard ? "Lose the match and you pay every round's forfeit, the rounds you won too: " : "Lose one and you pay: ")
        + games[id].pay.map((s, i) => (rounds > 1 ? "round " + (i + 1) + ", " : "") + stakeWords(s)).join("; ") + (rw ? ". And " + rw : "") + ". /deed dice to say yes (and set what they pay) or no.");
      changed(); return true;
    }
    case "deedDiceYes": {
      if (!g || g.side !== "a" || g.them !== from || g.st !== "asked" || typeof m.com !== "string" || !/^[a-f0-9]{64}$/.test(m.com)) return true;
      if ((g.free || g.hard) && (m.modes !== 1 || (m.free === 1) !== !!g.free || (m.hard === 1) !== !!g.hard)) {
        backOut(id, "their Deed doesn't know " + (g.free ? "free play" : "hard mode")); note("\u{1F3B2} " + who(from) + "'s Deed doesn't know " + (g.free ? "free play" : "hard mode") + " (it needs " + MODES_FROM + "): the game's off, and nothin' was rolled."); return true;
      }
      g.pay = g.free ? [] : ladder(g.rounds, m.stakes, false); g.tcom = m.com; g.st = "ready"; g.at = now(); g.kitOk = m.kit === 1; g.farm = g.farm && m.farm === true;
      note("\u{1F3B2} " + who(from) + " will play. " + (g.free ? "Free play: nothin' on it." : (g.hard ? "Hard mode: lose the match and you pay every round: " : "Lose a round and you pay: ") + g.pay.map((s, i) => (g.rounds > 1 ? "round " + (i + 1) + ", " : "") + stakeWords(s)).join("; ") + ".") + " /deed dice to cast the dice, or back out.");
      changed(); return true;
    }
    case "deedDiceGo": {
      if (!g || g.side !== "b" || g.them !== from || g.st !== "ready" || typeof m.sec !== "string" || sha256(m.sec) !== g.tcom) return true;
      g.tsec = m.sec;
      sendTo(from, "deedDiceSeed", { g: id, sec: g.sec });
      begin(g); return true;
    }
    case "deedDiceSeed": {
      if (!g || g.side !== "a" || g.them !== from || g.st !== "go" || typeof m.sec !== "string" || sha256(m.sec) !== g.tcom) { if (g && g.st === "go") backOut(id, "their dice didn't match"); return true; }
      g.tsec = m.sec;
      begin(g); return true;
    }
    case "deedDiceRoll": {
      if (!g || g.them !== from || g.st !== "playing" || turnOf(g) === g.side) return true;
      const side = other(g.side), w = worked(g, side);
      if (m.r !== g.r || m.i !== g.i || m.n !== w.v) {
        // (it may count somethin' from their kit that's not here yet: wait a few seconds for it)
        const unseen = Array.isArray(m.mods) && m.mods.some((u) => typeof u === "string" && !g.uses.includes(u));
        if (unseen && m.r === g.r && m.i === g.i && !g.held) { g.held = { m, at: Date.now() }; return true; }
        g.held = undefined;
        backOut(id, "their roll didn't match the dice"); note("\u{1F3B2} " + who(from) + "'s roll didn't match the dice: the game's off."); return true;
      }
      g.held = undefined; g.pend[side] = [];
      rolled(g, side, w.v, false, workedWords(w, myName())); return true;
    }
    case "deedDicePaid": {
      if (!g || g.them !== from || !g.rib || g.farm || g.st !== "done" || g.won <= g.lost || g.paid) return true;
      g.paid = true;
      const n = clamp(m.n, 0, 1e7, 0);
      if (n > 0 && moneyMove(n)) {
        note("\u{1F4B0} +$" + n + " from " + nameOf(from) + ", a tenth of their money, for winnin' at super dice.");
        room("\u{1F4B0} " + myName() + " pockets $" + n + " of " + nameOf(from) + "'s money, the winner's tenth.");
        add(from, "dice", "won $" + n + " off " + nameOf(from) + " at super dice", true);
      } else note("\u{1F4B0} " + nameOf(from) + "'s purse was too light to spare you anythin'.");
      changed(); return true;
    }
    case "deedDiceNo": {
      if (!g || g.them !== from || g.st === "done" || g.st === "off") return true;
      const cast = g.st === "go" || g.st === "playing";
      g.st = "off"; g.why = oneLine(m.why, 80) || "they backed out"; clearTimeout(timers[g.g]); duelHide(g.g);
      note("\u{1F3B2} " + who(from) + (cast ? " walked away from the dice" : " said no to the dice") + (m.why ? " (" + g.why + ")" : "") + ".");
      if (cast) add(from, "dice", nameOf(from) + " walked away from the dice (" + g.why + ")", true);
      changed(); return true;
    }
  }
  return true;
}
export const _games = games, _houses = houses;   // (tests)
// (the duel's kit buttons: every piece, how many you hold, what one costs in this game's purse, and whether you can pay)
export function kitFor(id: string): DuelKit {
  const g = games[id], x = houses[id];
  if (g ? !g.kitOk : !x) return { busy: false, list: [] };
  const free = !!(g && g.free), farm = g ? g.farm : onFarm(), fk = farm ? farmKit() : null, own = ownKit();
  if (farm && !free) askKit();
  return { busy: !!(g ? g.using : x!.using), free, list: KIT_KEYS.map((k) => ({ k, label: KIT_SHORT[k], n: free ? 0 : kitCount(k, farm), title: KIT_NAMES[k] + ": " + KIT_ABOUT[k],
    price: free ? "" : farm ? (fk ? fk.prices[k] : RIBBON_PRICE[k]) + " \u{1F380}" : "$" + MONEY_PRICE[k],
    canBuy: !free && (farm ? onFarm() && (!fk || (fk.books && fk.ribbons >= fk.prices[k])) : money() >= MONEY_PRICE[k] && own[k] < KIT_MAX) })) };
}
// a kit button on the duel (or the Dice page): "use" uses one you hold, or buys one and uses it; "buy" stocks up. The
// purse is the game's: a farm game buys with ribbons (the farm answers, then it's used), any other with money
let wantUse: { id: string; k: KitK; at: number } | null = null;
export function kitTap(id: string, k: KitK, mode: "use" | "buy"): string {
  if (!isKit(k)) return "No such thing.";
  const g = games[id], x = houses[id];
  if (!g && !x) return "There's no such game.";
  if (g && g.free) return mode === "use" ? useKit(id, k) : "Free play: it's all free on your turn.";
  const farm = g ? g.farm : onFarm();
  if (mode === "use" && kitCount(k, farm) > 0) return useKit(id, k);
  if (mode === "use") {
    if (g && (g.st !== "playing" || turnOf(g) !== g.side)) return "Only on your turn, before you roll.";
    if (x && (x.st !== "playing" || !houseMine(x))) return "Only on your turn, before you roll.";
  }
  const w = buyKit(k, farm);
  if (w) return w;
  if (farm) { if (mode === "use") wantUse = { id, k, at: Date.now() }; return mode === "use" ? "Buyin' it from the farm, then it's used..." : "Askin' the farm..."; }
  if (mode === "buy") return "Bought: " + KIT_NAMES[k] + ".";
  return useKit(id, k);
}
initDuel((id) => { rollTurn(id); }, watchDuels, kitFor, (id, k, mode) => kitTap(id, k as KitK, mode));
