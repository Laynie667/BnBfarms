/* WHAT'S IN THIS FILE (peers.ts)
   WHO ELSE RUNS THE DEED, in your room: a hidden "deedHi" when you walk in, answered once by everybody who runs it.
   Their profile gets the Deed's button, and the Deed speaks to them in its own words (to anybody else, in the
   Dispensary's older ones).
   (Dec 25, Laynie: "when i open their deed, it says they dont have it when i know they do". The Deed loads a moment
   after you land in your room, so nobody had said hi: now it says hi when it loads in a room too, asks one person
   straight out when you open their page, and asks anybody it hasn't heard from in the background.)
*/
import { here, me, inRoom, W, type Mod } from "./game";
import { VERSION, BOT } from "./config";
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
  for (const k of Object.keys(asked)) if (!here(+k)) delete asked[+k];
  for (const c of W.ChatRoomCharacter || []) if (c && typeof c.MemberNumber === "number" && !since[c.MemberNumber]) since[c.MemberNumber] = t;
}
export const hereSince = (mn: number): number => (here(mn) ? since[mn] || 0 : 0);
// ask one person straight out: their Deed answers with its own hi. Once a minute each at most, unless pressed
const asked: Record<number, number> = {};
export const askedAt = (mn: number): number => asked[mn] || 0;
export function ping(mn: number, pressed?: boolean): boolean {
  if (!here(mn) || mn === me() || mn === BOT) return false;
  if (!pressed && Date.now() - (asked[mn] || 0) < 60000) return false;
  asked[mn] = Date.now();
  return sendTo(mn, "deedHi", { ver: VERSION });
}
// (Dec 26, Laynie: "a drop down of people you can challenge to a game") who in the room could take a super dice
// challenge, those whose Deed has answered first. Anybody not heard from yet is asked (once a minute each at most), so the
// list fills in as their Deeds answer.
export interface Folk { mn: number; name: string; deed: boolean }
export function diceFolk(): Folk[] {
  const out: Folk[] = [];
  for (const c of W.ChatRoomCharacter || []) {
    const mn = c && c.MemberNumber;
    if (typeof mn !== "number" || mn === me() || mn === BOT) continue;
    if (!peers[mn]) ping(mn);
    out.push({ mn, name: String(c.Nickname || c.Name || "#" + mn), deed: !!peers[mn] });
  }
  return out.sort((a, b) => Number(b.deed) - Number(a.deed) || a.name.localeCompare(b.name));
}
// anybody here a little while that the Deed hasn't heard from: asked, three a round, each once in 15 minutes
export function peerTick(): void {
  if (!inRoom()) return;
  sweepPeers();
  const t = Date.now();
  let n = 0;
  for (const c of W.ChatRoomCharacter || []) {
    const mn = c && c.MemberNumber;
    if (typeof mn !== "number" || mn === me() || mn === BOT || peers[mn] || t - (since[mn] || t) < 20000 || t - (asked[mn] || 0) < 15 * 60000) continue;
    ping(mn, true);
    if (++n >= 3) break;
  }
}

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
  // loaded while you're already in a room (the usual way: it comes a moment after you land): say hi now
  setTimeout(() => { try { if (inRoom()) { hi(); after(); } } catch (e) { /* fine */ } }, 2500);
  setInterval(peerTick, 20000);
}
