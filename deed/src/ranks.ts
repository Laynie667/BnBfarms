/* WHAT'S IN THIS FILE (ranks.ts)
   The places on the ladder, highest first (ladder.ts says who's in which). Kept on its own so the save (store.ts) and
   the ladder can both use them.
*/
export type Rank = "self" | "farm" | "owner" | "key" | "staff" | "lover" | "mistress" | "white" | "friend" | "public" | "blocked";
export const RANKS: readonly Rank[] = ["self", "farm", "owner", "key", "staff", "lover", "mistress", "white", "friend", "public", "blocked"];
// how high a place is: 0 is you, and a bigger number is further down
export const ix = (r: Rank): number => RANKS.indexOf(r);
export const isRank = (v: unknown): v is Rank => typeof v === "string" && (RANKS as readonly string[]).includes(v);
