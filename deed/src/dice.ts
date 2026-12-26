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
*/
import { W, me, isMember, nameOf, who, here, myName } from "./game";
import { now } from "./clock";
import { note, oneLine } from "./text";
import { add } from "./ledger";
import { rankOf } from "./ladder";
import { sendTo, type Msg } from "./wire";
import { changed } from "./store";
import { runsDeed } from "./peers";
import { sayAsDeed } from "./rules/speech";
import { defOf, limitOf, memo, remember } from "./rules/engine";
import { putPun, startPun, forgetPun, punOf, punRunning, type PunMake } from "./rules/punish";
import { offer, sign } from "./deeds";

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
export type StakeK = "slots" | "lines" | "rule" | "pun" | "deed";
export interface Stake { k: StakeK; n?: number; mins?: number; text?: string; rule?: string; pid?: string; did?: string; label?: string; }
// the restraints a "slots" stake puts on, in this order, on the first free slots
export const STOCK: [string, string, string][] = [["ItemArms", "LeatherCuffs", "leather cuffs"], ["ItemMouth", "BallGag", "a ball gag"], ["ItemHead", "LeatherBlindfold", "a blindfold"],
  ["ItemFeet", "LeatherAnkleCuffs", "ankle cuffs"], ["ItemLegs", "LeatherLegCuffs", "leg cuffs"], ["ItemHands", "LeatherMittens", "mittens"], ["ItemNeck", "LeatherCollar", "a collar"],
  ["ItemBoots", "BalletHeels", "ballet heels"], ["ItemTorso", "LeatherHarness", "a harness"]];
export const MAX_ROUNDS = 10, START = 100;
const clamp = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
export function cleanStake(x: unknown): Stake {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const k = (["slots", "lines", "rule", "pun", "deed"] as StakeK[]).includes(o.k as StakeK) ? (o.k as StakeK) : "slots";
  if (k === "lines") return { k, text: oneLine(o.text, 120) || "I lost at dice", n: clamp(o.n, 1, 30, 5) };
  if (k === "rule" && typeof o.rule === "string" && defOf(o.rule)) return { k, rule: o.rule, mins: clamp(o.mins, 5, 240, 30) };
  if (k === "pun" && typeof o.pid === "string" && /^[a-z0-9]{4,16}$/.test(o.pid)) return { k, pid: o.pid, label: oneLine(o.label, 60) };
  if (k === "deed" && typeof o.did === "string" && /^d[a-z0-9]{8}$/.test(o.did)) return { k, did: o.did, label: oneLine(o.label, 80) };
  return { k: "slots", n: clamp(o.n, 1, 5, 1), mins: clamp(o.mins, 5, 240, 15) };
}
export const ladder = (rounds: number, list: unknown, climb: boolean): Stake[] =>
  Array.from({ length: rounds }, (_, i) => (Array.isArray(list) && list[i] ? cleanStake(list[i]) : { k: "slots" as StakeK, n: climb ? Math.min(5, i + 1) : 1, mins: 15 }));
export function stakeWords(s: Stake): string {
  switch (s.k) {
    case "slots": return (s.n === 1 ? "a restraint" : s.n + " restraints") + " for " + s.mins + " min";
    case "lines": return "write \u201c" + s.text + "\u201d \u00d7" + s.n;
    case "rule": return "\u201c" + (defOf(s.rule!) || { name: s.rule }).name + "\u201d for " + s.mins + " min";
    case "pun": return "\u201c" + (s.label || "a punishment") + "\u201d";
    case "deed": return "sign the Deed \u201c" + (s.label || "a Deed") + "\u201d";
  }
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
}
const games: Record<string, Game> = {};
export const allGames = (): Game[] => Object.values(games).sort((a, b) => b.at - a.at);
export const gameWith = (mn: number): Game | undefined => allGames().find((g) => g.them === mn && g.st !== "done" && g.st !== "off");
const other = (s: Side): Side => (s === "a" ? "b" : "a");
const starter = (r: number): Side => (r % 2 === 1 ? "a" : "b");
export const rollAt = (seed: string, r: number, i: number, sides: number): number => 1 + (parseInt(sha256(seed + ":" + r + ":" + i).slice(0, 8), 16) % sides);
const turnOf = (g: Game): Side => (g.i % 2 === 0 ? starter(g.r) : other(starter(g.r)));
const newG = (): string => "g" + secret().slice(0, 10);

// ask somebody to play: my stakes for them (what they pay)
export function challenge(mn: number, rounds: number, take: unknown, climb: boolean): string {
  if (!isMember(mn) || mn === me()) return "Somebody else.";
  if (!here(mn) || !runsDeed(mn)) return "They need to be here, with the Deed.";
  if (rankOf(mn) === "blocked") return "Not somebody on your blacklist.";
  if (gameWith(mn)) return "You've a game with them already.";
  const n = clamp(rounds, 1, MAX_ROUNDS, 1), sec = secret();
  const g: Game = { g: newG(), side: "a", them: mn, rounds: n, pay: [], take: ladder(n, take, climb), st: "asked", sec, com: sha256(sec), tcom: "", tsec: "", seed: "",
    r: 1, i: 0, sides: START, won: 0, lost: 0, rolls: [], at: now(), why: "", wait: 0 };
  if (!sendTo(mn, "deedDiceAsk", { g: g.g, rounds: n, stakes: g.take, com: g.com })) return "It didn't send.";
  games[g.g] = g; changed();
  return "";
}
// they asked me: yes, with my stakes for them
export function accept(id: string, take: unknown, climb: boolean): string {
  const g = games[id];
  if (!g || g.side !== "b" || g.st !== "offered") return "There's no such game waitin'.";
  g.take = ladder(g.rounds, take, climb); g.sec = secret(); g.com = sha256(g.sec); g.st = "ready"; g.at = now(); g.wait = Date.now();
  sendTo(g.them, "deedDiceYes", { g: g.g, stakes: g.take, com: g.com });
  changed();
  return "";
}
// the one who asked, havin' seen what they'd pay: roll (the secrets are shown), or back out
export function go(id: string): string {
  const g = games[id];
  if (!g || g.side !== "a" || g.st !== "ready") return "There's nothin' to roll yet.";
  g.st = "go"; g.wait = Date.now();
  sendTo(g.them, "deedDiceGo", { g: g.g, sec: g.sec });
  add(g.them, "dice", "cast the dice with " + nameOf(g.them) + ": " + g.rounds + " round" + (g.rounds === 1 ? "" : "s") + " of super dice", true);
  changed();
  return "";
}
export function backOut(id: string, why = "backed out"): boolean {
  const g = games[id];
  if (!g || g.st === "done" || g.st === "off") return false;
  const cast = g.st === "go" || g.st === "playing";
  g.st = "off"; g.why = why;
  sendTo(g.them, "deedDiceNo", { g: g.g, why });
  if (cast) add(g.them, "dice", "walked away from the dice with " + nameOf(g.them) + " (" + why + ")", true);
  changed();
  return true;
}

function begin(g: Game): void {
  g.seed = sha256(g.side === "a" ? g.sec + g.tsec : g.tsec + g.sec);
  g.st = "playing"; g.r = 1; g.i = 0; g.sides = START; g.wait = Date.now();
  if (g.side === "a") room("\u{1F3B2} Super dice: " + myName() + " and " + nameOf(g.them) + ", " + g.rounds + " round" + (g.rounds === 1 ? "" : "s") + ". The dice are cast.");
  next(g);
}
const timers: Record<string, ReturnType<typeof setTimeout>> = {};
function next(g: Game): void {
  if (g.st !== "playing") return;
  if (turnOf(g) !== g.side) { g.wait = Date.now(); return; }
  clearTimeout(timers[g.g]);
  timers[g.g] = setTimeout(() => {
    if (g.st !== "playing" || turnOf(g) !== g.side) return;
    const v = rollAt(g.seed, g.r, g.i, g.sides);
    room("\u{1F3B2} " + myName() + " rolls 1d" + g.sides + ": " + v + (v === 1 ? "!" : ""));
    sendTo(g.them, "deedDiceRoll", { g: g.g, r: g.r, i: g.i, n: v });   // ("v" is the message's own version)
    rolled(g, g.side, v);
  }, ROLL_GAP);
}
export let ROLL_GAP = 2200;
export function _gap(ms: number): void { ROLL_GAP = ms; }   // (tests)
function rolled(g: Game, by: Side, v: number): void {
  g.rolls.push({ r: g.r, i: g.i, by, sides: g.sides, v });
  if (g.rolls.length > 400) g.rolls.splice(0, g.rolls.length - 400);
  if (v !== 1) { g.sides = v; g.i++; changed(); next(g); return; }
  // a 1: whoever rolled it loses the round
  const r = g.r, iLost = by === g.side;
  if (iLost) { g.lost++; pay(g, r); } else { g.won++; collect(g, r); }
  if (r >= g.rounds) { finish(g); return; }
  g.r++; g.i = 0; g.sides = START; changed();
  next(g);
}
function finish(g: Game): void {
  g.st = "done"; g.at = now();
  const line = myName() + " won " + g.won + " of " + g.rounds + " against " + nameOf(g.them);
  add(g.them, "dice", "super dice with " + nameOf(g.them) + ": you won " + g.won + ", lost " + g.lost, true);
  note("\u{1F3B2} Super dice over: you won " + g.won + " round" + (g.won === 1 ? "" : "s") + " and lost " + g.lost + ".");
  if (g.side === "a") room("\u{1F3B2} Super dice over: " + line + ".");
  changed();
}
// the round's stake, mine to pay: put on by my own Deed, from them (sayin' yes was the say-so)
function pay(g: Game, r: number): void {
  const s = g.pay[r - 1] || { k: "slots", n: 1, mins: 15 }, by = g.them, why = "lost round " + r + " of super dice to " + nameOf(by);
  room("\u{1F3B2} " + nameOf(by) + " wins round " + r + ": " + myName() + " pays: " + stakeWords(s) + ".");
  const got = applyStake(s, by, why);
  note("\u{1F3B2} You lost round " + r + ": " + (got || "you pay " + stakeWords(s)) + ".");
  add(by, "dice", "lost round " + r + " of super dice to " + nameOf(by) + ": " + stakeWords(s), true);
}
function collect(g: Game, r: number): void {
  const s = g.take[r - 1];
  note("\u{1F3B2} You won round " + r + ": " + nameOf(g.them) + " pays " + (s ? stakeWords(s) : "a restraint") + ".");
  if (s && s.k === "deed" && s.did) { const w = offer(s.did, g.them); if (w) note("\u{1F3B2} Your Deed didn't go to them: " + w); }
}
export function applyStake(s: Stake, by: number, why: string): string {
  const made = (m: PunMake): string => {
    const r = putPun(by, m, "");
    if (r.why || !r.id) return "it couldn't be put on (" + (r.why || "?") + ")";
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
// the dice-made punishments, gone once they're over
export function diceTick(): void {
  const ids = String(memo("dice.made") || "").split(",").filter((x) => x), keep: string[] = [];
  const run = new Set(punRunning().map((r) => r.id));
  for (const id of ids) { if (run.has(id) || !forgetPun(id)) { if (punOf(id)) keep.push(id); } }
  if (keep.join(",") !== ids.join(",")) remember("dice.made", keep.join(","));
  const t = Date.now();
  for (const g of Object.values(games)) {
    if ((g.st === "asked" || g.st === "offered" || g.st === "ready") && now() - g.at > 15 * 60000) { g.st = "off"; g.why = "nobody answered"; changed(); }
    if ((g.st === "go" || (g.st === "playing" && turnOf(g) !== g.side)) && g.wait && t - g.wait > 120000) { backOut(g.g, nameOf(g.them) + " stopped answerin'"); note("\u{1F3B2} The dice with " + nameOf(g.them) + " stopped: they stopped answerin'."); }
  }
}
export function diceSafeword(): number {
  let n = 0;
  for (const g of Object.values(games)) if (g.st !== "done" && g.st !== "off") { backOut(g.g, "a safeword"); n++; }
  return n;
}

export function onDiceMsg(m: Msg): boolean {
  const from = m.from, id = typeof m.g === "string" && /^g[a-f0-9]{10}$/.test(m.g) ? m.g : "";
  if (!m.type.startsWith("deedDice")) return false;
  if (!id) return true;
  const g = games[id];
  switch (m.type) {
    case "deedDiceAsk": {
      if (g || rankOf(from) === "blocked" || gameWith(from)) { sendTo(from, "deedDiceNo", { g: id, why: g ? "a mix-up" : rankOf(from) === "blocked" ? "not to you" : "a game's on already" }); return true; }
      if (typeof m.com !== "string" || !/^[a-f0-9]{64}$/.test(m.com)) return true;
      const rounds = clamp(m.rounds, 1, MAX_ROUNDS, 1);
      games[id] = { g: id, side: "b", them: from, rounds, pay: ladder(rounds, m.stakes, false), take: [], st: "offered", sec: "", com: "", tcom: m.com, tsec: "", seed: "",
        r: 1, i: 0, sides: START, won: 0, lost: 0, rolls: [], at: now(), why: "", wait: 0 };
      note("\u{1F3B2} " + who(from) + " challenges you to super dice, " + rounds + " round" + (rounds === 1 ? "" : "s") + ". Lose one and you pay: "
        + games[id].pay.map((s, i) => (rounds > 1 ? "round " + (i + 1) + ", " : "") + stakeWords(s)).join("; ") + ". /deed dice to say yes (and set what they pay) or no.");
      changed(); return true;
    }
    case "deedDiceYes": {
      if (!g || g.side !== "a" || g.them !== from || g.st !== "asked" || typeof m.com !== "string" || !/^[a-f0-9]{64}$/.test(m.com)) return true;
      g.pay = ladder(g.rounds, m.stakes, false); g.tcom = m.com; g.st = "ready"; g.at = now();
      note("\u{1F3B2} " + who(from) + " will play. Lose a round and you pay: " + g.pay.map((s, i) => (g.rounds > 1 ? "round " + (i + 1) + ", " : "") + stakeWords(s)).join("; ") + ". /deed dice to roll, or back out.");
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
      const want = rollAt(g.seed, g.r, g.i, g.sides);
      if (m.r !== g.r || m.i !== g.i || m.n !== want) { backOut(id, "their roll didn't match the dice"); note("\u{1F3B2} " + who(from) + "'s roll didn't match the dice: the game's off."); return true; }
      rolled(g, other(g.side), want); return true;
    }
    case "deedDiceNo": {
      if (!g || g.them !== from || g.st === "done" || g.st === "off") return true;
      const cast = g.st === "go" || g.st === "playing";
      g.st = "off"; g.why = oneLine(m.why, 80) || "they backed out";
      note("\u{1F3B2} " + who(from) + (cast ? " walked away from the dice" : " said no to the dice") + (m.why ? " (" + g.why + ")" : "") + ".");
      if (cast) add(from, "dice", nameOf(from) + " walked away from the dice (" + g.why + ")", true);
      changed(); return true;
    }
  }
  return true;
}
export const _games = games;   // (tests)
