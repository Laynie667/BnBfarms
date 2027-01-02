/* WHAT'S IN THIS FILE (rules/types.ts)
   The shapes of the Rule book (Stage 3): a rule's definition (what it is, what can be set on it), its state on you
   (on or off, enforced or only written down, its settings, when it holds), and your limit on it.
*/
import type { Rank } from "../ranks";

// what can be set on a rule
export type SetKind = "toggle" | "number" | "choice" | "picks" | "text" | "words" | "members" | "rank" | "pairs";
export interface SetDef {
  id: string; kind: SetKind; label: string; def: unknown;
  min?: number; max?: number;                       // number
  dec?: number;                                     // number: decimal places kept (0: whole numbers)
  options?: { id: string; label: string }[];        // choice, picks
  maxLen?: number; maxItems?: number;               // text, words, members, pairs
  memberKeys?: boolean;                             // pairs: the first of each is a member number
  hint?: string;
}
export type Group = "speech" | "senses" | "body" | "items" | "rooms" | "social" | "settings" | "quota" | "farm";
export const GROUPS: { id: Group; icon: string; name: string; about: string }[] = [
  { id: "speech", icon: "🗣️", name: "Speech", about: "What you may say, and how it comes out." },
  { id: "senses", icon: "👂", name: "Senses", about: "What you hear and see." },
  { id: "body", icon: "🐄", name: "Body", about: "Kneelin', poses, and what you may feel." },
  { id: "items", icon: "⛓️", name: "Items and locks", about: "Freein', tyin', locks, keys and your wardrobe." },
  { id: "rooms", icon: "🚪", name: "Rooms", about: "Where you may go, and when you may leave." },
  { id: "social", icon: "💬", name: "Social", about: "Greetings, your lists, and who you belong to in the game." },
  { id: "settings", icon: "🎛️", name: "Game settings", about: "The game's own settings, pinned where they're set." },
  { id: "quota", icon: "📊", name: "Quotas", about: "What you owe each day (or each shift): the farm's milk and drone quotas, and the Deed's own. Short counts as a break." },
  { id: "farm", icon: "🌾", name: "The farm", about: "The farm's own rules." },
];
export interface RuleDef {
  id: string; group: Group; name: string; about: string;
  settings: SetDef[];
  canEnforce: boolean;      // it can stop you (otherwise it only writes it down, or simply does what it does)
  canLog: boolean;          // breakin' it can be written in your Ledger
  from?: string;            // where the idea came from: "BCX", "BC+", "both", "the farm"
  talk?: boolean;           // it keeps you from talkin' (OOC, beeps): your safeword lifts it even in hardcore
  status?: () => string;    // a line about how it stands (time kept), shown on its page and to those who may look
}
// when a rule holds (BC+'s and BCX's conditions, merged; Jan 2, 2027, Laynie: "set variables of when rules apply or dont,
// when certain conditions are met, certain people are there, for certain rooms, etc." = days, your state, arousal, how
// many are there, the farm's room, map rooms, and any-of-these instead of all-of-these)
export type StateKey = "bound" | "legs" | "gagged" | "blind" | "deaf" | "kneeling" | "collared" | "leashed" | "naked" | "chaste" | "tranced" | "denied" | "shift" | "hard";
export interface Cond {
  any: boolean;                             // any one of these is enough (else all of them)
  rooms: "any" | "public" | "private";
  names: string[]; namesIn: boolean;        // room names (a bit of the name): only in them, or never in them
  who: Rank | ""; whoHere: boolean;         // somebody of this place or higher: in the room, or not in it
  members: number[]; membersHere: boolean;  // these people: in the room, or not in it
  from: number; to: number;                 // time of day, minutes after midnight (-1: any time)
  until: number;                            // ends then (server clock; 0: no end), and the rule comes off
  days: number[];                           // days of the week (0 = Sunday, your clock); none: every day
  state: Partial<Record<StateKey, boolean>>;  // you: true = while you are, false = while you aren't
  arMin: number; arMax: number;             // your arousal, 0 to 100 (0 and 100: no matter)
  pMin: number; pMax: number;               // how many others are in the room (0 and -1: no matter; 0 to 0: alone)
  farm: "" | "in" | "out";                  // the farm's room (its bot is in it), or anywhere but
  map: "" | "map" | "flat";                 // a map room, or a plain one
}
export interface RuleState {
  on: boolean; enforce: boolean; log: boolean;
  set: Record<string, unknown>;
  own: boolean;   // its own conditions (else the Rule book's)
  cond: Cond;
  by: number; at: number;
  pun: PunCfg;    // what breakin' it brings (rules/punish.ts)
  ct?: string;    // held by a Deed you signed (its id: deeds.ts): nobody changes it till that Deed ends
}
// when a rule's broken (BC+'s shape): these punishments, after so many breaks in so many minutes; broken again while
// one's runnin', it starts over, gets longer, or nothin' more happens
// climb: broken again within a week, the next punishment in the list comes instead (the first, after a clean week)
export interface PunCfg { ids: string[]; n: number; win: number; again: "restart" | "stack" | "ignore"; climb?: boolean; }
export const freshPun = (): PunCfg => ({ ids: [], n: 1, win: 5, again: "stack" });
export function cleanPunCfg(raw: unknown): PunCfg {
  const x = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const ids = Array.isArray(x.ids) ? [...new Set(x.ids.filter((i): i is string => typeof i === "string" && /^p[a-z0-9]{1,12}$/.test(i)))].slice(0, 10) : [];
  const int = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
  const out: PunCfg = { ids, n: int(x.n, 1, 50, 1), win: int(x.win, 1, 1440, 5), again: x.again === "restart" || x.again === "ignore" ? x.again : "stack" };
  if (x.climb === true) out.climb = true;
  return out;
}
export type Limit = "open" | "limited" | "never";
export const freshCond = (): Cond => ({ any: false, rooms: "any", names: [], namesIn: true, who: "", whoHere: true, members: [], membersHere: true, from: -1, to: -1, until: 0,
  days: [], state: {}, arMin: 0, arMax: 100, pMin: 0, pMax: -1, farm: "", map: "" });
