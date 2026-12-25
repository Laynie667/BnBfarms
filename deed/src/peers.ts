/* WHAT'S IN THIS FILE (peers.ts)
   WHO ELSE RUNS THE DEED, in your room: a hidden "deedHi" when you walk in, answered once by everybody who runs it.
   Their profile gets the Deed's button, and the Deed speaks to them in its own words (to anybody else, in the
   Dispensary's older ones).
*/
import { here, W, type Mod } from "./game";
import { VERSION } from "./config";
import { oneLine } from "./text";
import { sendRoom, sendTo, type Msg } from "./wire";
import { changed } from "./store";

const peers: Record<number, { ver: string; at: number }> = {};
export const runsDeed = (mn: number): boolean => !!peers[mn] && here(mn);
export const deedVer = (mn: number): string => (peers[mn] ? peers[mn].ver : "");
// who's in the room and since when; anybody who goes is forgotten, so comin' back without the Deed shows (deeds.ts)
const since: Record<number, number> = {};
export function sweepPeers(): void {
  const t = Date.now();
  for (const k of Object.keys(peers)) if (!here(+k)) delete peers[+k];
  for (const k of Object.keys(since)) if (!here(+k)) delete since[+k];
  for (const c of W.ChatRoomCharacter || []) if (c && typeof c.MemberNumber === "number" && !since[c.MemberNumber]) since[c.MemberNumber] = t;
}
export const hereSince = (mn: number): number => (here(mn) ? since[mn] || 0 : 0);

export const hi = (): boolean => sendRoom("deedHi", { ver: VERSION });
export function onPeerMsg(m: Msg): boolean {
  if (m.type !== "deedHi") return false;
  const was = peers[m.from];
  peers[m.from] = { ver: oneLine(m.ver, 20), at: Date.now() };
  if (!m.re) sendTo(m.from, "deedHi", { ver: VERSION, re: 1 });
  if (!was || was.ver !== peers[m.from].ver) changed();
  return true;
}
export function initPeers(mod: Mod, after: () => void): void {
  try {
    mod.hookFunction("ChatRoomSync", 11, (args, next) => {
      const r = next(args);
      setTimeout(() => { try { hi(); after(); } catch (e) { /* fine */ } }, 1500);
      return r;
    });
  } catch (e) { /* an older game: the Deed's button only shows on your own profile */ }
}
