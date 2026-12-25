/* WHAT'S IN THIS FILE (ladder.ts)
   WHO HOLDS WHAT (Laynie, Dec 24: "the farm and proprieters should be placed above the owners as far as privelages, and
   then staff below owners, as a additional measure"). Highest first:
     farm      the farm girl and the proprietors, only for somebody on the farm's books (farm stock)
     owner     your owner in the game
     key       your keyholders, added by member number: your co-owners, who hold your hardcore key
     staff     the farm's staff (farmhands, herdmasters), as the farm girl lists them, only for farm stock
     lover     your lovers in the game
     mistress  mistresses added by member number
     white · friend · public   your whitelist, your friends, everybody else
     blocked   your blacklist and ghostlist: never, for anythin'
   For somebody who isn't farm stock the farm has no say: the proprietors are whoever they are to you.
   Who may do what with your Deed, by place on this ladder, is perms.ts.
*/
import { W, me, isMember } from "./game";
import { BOT, PROPRIETORS } from "./config";
import { privateMe } from "./private";
import { st } from "./store";
import { RANKS, type Rank } from "./ranks";

export { RANKS, type Rank };
const list = (v: unknown): number[] => (Array.isArray(v) ? v.filter(isMember) : []);
export const ownerOf = (): number => { const o = W.Player && W.Player.Ownership; const n = o && o.MemberNumber; return isMember(n) && n !== me() ? n : 0; };
export const isFarm = (mn: number): boolean => st().stock && (mn === BOT || (PROPRIETORS.includes(mn) && !privateMe())) && mn !== me();   // (a private Deed: only the farm girl herself, private.ts)
export const loversOf = (): number[] => list(((W.Player && W.Player.Lovership) || []).map((l) => l && l.MemberNumber)).filter((m) => m !== me());

export function rankOf(mn: number): Rank {
  if (!isMember(mn)) return "blocked";
  if (mn === me()) return "self";
  const P = W.Player || {}, S = st();
  if (list(P.BlackList).includes(mn) || list(P.GhostList).includes(mn)) return "blocked";
  if (isFarm(mn)) return "farm";
  if (ownerOf() === mn) return "owner";
  if (S.keys.includes(mn)) return "key";
  if (S.stock && S.staff.includes(mn)) return "staff";
  if (loversOf().includes(mn)) return "lover";
  if (S.mistresses.includes(mn)) return "mistress";
  if (list(P.WhiteList).includes(mn)) return "white";
  if (list(P.FriendList).includes(mn)) return "friend";
  return "public";
}
// what somebody is to you, in a few words
export const RANK_WORDS: Record<Rank, string> = {
  self: "you", farm: "the farm", owner: "your owner", key: "your keyholder", staff: "farm staff", lover: "your lover",
  mistress: "your mistress", white: "on your whitelist", friend: "your friend", public: "nobody of yours", blocked: "on your blacklist",
};
// what you are to somebody else (on their Deed, as it told you)
export const THEIR_WORDS: Record<Rank, string> = {
  self: "them", farm: "the farm, to them", owner: "their owner", key: "their keyholder", staff: "farm staff, to them", lover: "their lover",
  mistress: "their mistress", white: "on their whitelist", friend: "their friend", public: "nobody special to them", blocked: "blocked",
};
// a place and everybody above it, for "who may": "Keyholders and up"
export const UP_FROM: Record<Rank, string> = {
  self: "Only you", farm: "The farm (if you're farm stock)", owner: "Your owner and up", key: "Keyholders and up", staff: "Farm staff and up",
  lover: "Lovers and up", mistress: "Mistresses and up", white: "Your whitelist and up", friend: "Your friends and up",
  public: "Anyone but your blacklist", blocked: "Nobody",
};
