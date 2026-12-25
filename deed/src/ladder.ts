/* WHAT'S IN THIS FILE (ladder.ts)
   WHO HOLDS WHAT (Laynie, Dec 24: "the farm and proprieters should be placed above the owners as far as privelages, and
   then staff below owners"). Highest first:
     farm      the farm girl and the proprietors, only for somebody on the farm's books (farm stock)
     owner     your owner in the game
     key       a keyholder you added by member number
     lover · white · friend · public   your lovers, whitelist, friends, everybody else
     blocked   your blacklist and ghostlist: never
   For somebody who isn't farm stock the farm has no say: the proprietors are whoever they are to you.
   (Farm staff, between owners and keyholders, come with the farm's own word in a later stage.)
*/
import { W, me, isMember } from "./game";
import { BOT, PROPRIETORS } from "./config";
import { st, type Readers } from "./store";

export type Rank = "self" | "farm" | "owner" | "key" | "lover" | "white" | "friend" | "public" | "blocked";
export const RANKS: readonly Rank[] = ["self", "farm", "owner", "key", "lover", "white", "friend", "public", "blocked"];

const list = (v: unknown): number[] => (Array.isArray(v) ? v.filter(isMember) : []);
export const ownerOf = (): number => { const o = W.Player && W.Player.Ownership; const n = o && o.MemberNumber; return isMember(n) && n !== me() ? n : 0; };
export const isFarm = (mn: number): boolean => st().stock && (mn === BOT || PROPRIETORS.includes(mn)) && mn !== me();

export function rankOf(mn: number): Rank {
  if (!isMember(mn)) return "blocked";
  if (mn === me()) return "self";
  const P = W.Player || {};
  if (list(P.BlackList).includes(mn) || list(P.GhostList).includes(mn)) return "blocked";
  if (isFarm(mn)) return "farm";
  if (ownerOf() === mn) return "owner";
  if (st().keys.includes(mn)) return "key";
  if ((P.Lovership || []).some((l) => l && l.MemberNumber === mn)) return "lover";
  if (list(P.WhiteList).includes(mn)) return "white";
  if (list(P.FriendList).includes(mn)) return "friend";
  return "public";
}
export const RANK_WORDS: Record<Rank, string> = {
  self: "you", farm: "the farm", owner: "your owner", key: "a keyholder", lover: "your lover", white: "on your whitelist",
  friend: "your friend", public: "nobody of yours", blocked: "on your blacklist",
};

// WHO READS YOUR LEDGER (Laynie, Dec 24: "a permission based thing that always includes the farm, proprieters, and the
// persons owner"). Always: you, your owner, and the farm if you're farm stock. Then whoever your setting lets in.
export const READER_CHOICES: { id: Readers; label: string; let: Rank[] }[] = [
  { id: "none", label: "Only my owner and the farm", let: [] },
  { id: "keys", label: "+ my keyholders", let: ["key"] },
  { id: "lovers", label: "+ my lovers", let: ["key", "lover"] },
  { id: "white", label: "+ my whitelist", let: ["key", "lover", "white"] },
  { id: "friends", label: "+ my friends", let: ["key", "lover", "white", "friend"] },
  { id: "all", label: "Anyone but my blacklist", let: ["key", "lover", "white", "friend", "public"] },
];
export function canRead(mn: number): boolean {
  const r = rankOf(mn);
  if (r === "self" || r === "farm" || r === "owner") return true;
  if (r === "blocked") return false;
  const c = READER_CHOICES.find((x) => x.id === st().readers) || READER_CHOICES[1];
  return c.let.includes(r);
}
