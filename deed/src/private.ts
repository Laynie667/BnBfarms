/* WHAT'S IN THIS FILE (private.ts)
   KEPT BETWEEN YOU AND WHOEVER MADE IT (Dec 25). On a Deed in config PRIVATE_SELF, whatever binds you is read only by
   you and whoever made it: the proprietors aren't "the farm" on it or keyholders by right (ladder.ts, ring.ts), and
   anybody else readin' it (rules, punishments, curses, the Ledger, who holds your keys) sees only what they made
   themselves. The farm girl's own account is still the farm.
*/
import { me } from "./game";
import { PRIVATE_SELF } from "./config";

export const privateMe = (): boolean => PRIVATE_SELF.includes(me());
// may this person see all of it? (you always; on a private Deed, nobody else)
export const seesAll = (mn: number): boolean => !privateMe() || mn === me();
// what of a list this person may see: all of it, or only what they made
export function onlyTheirs<T>(list: T[], mn: number, made: (x: T) => boolean): T[] {
  return seesAll(mn) ? list : list.filter(made);
}
