/* WHAT'S IN THIS FILE (shared/belly.js)
   ONE BELLY LINE AT A TIME (Dec 29). The Companion's feelings (cues.js), the Dispensary's carryin' lines (carry.js) and the
   farm's room lines about somebody's belly (the breeding add-on) each kept their own clock, and three could land inside
   four minutes on one person (seen live: a kick, the little ones rollin' over, and a kick strong enough to rock them).
   The Companion and the Dispensary run on the same page, so they share one note on it: when the last belly line was.
   Each holds its own for BELLY_GAP after any of them (and after a farm line naming them that's about their belly).
*/
const W = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
export const BELLY_GAP = 10 * 60000;
export function bellySaid(now) { try { W.__farmBellyAt = now || Date.now(); } catch (e) { /* fine */ } }
export function bellyQuiet(now) { try { return (now || Date.now()) - (Number(W.__farmBellyAt) || 0) < BELLY_GAP; } catch (e) { return false; } }
const BELLY_WORDS = /\b(belly|bump|kick(s|ed|in'?|ing)?|litter|womb|calf|calves|pups|foal|piglets|kits|kittens|lambs|fawn|clutch|unborn|carryin'?|due any)\b/i;
// a room line (an emote, an action) that's about this person's belly counts too
export function bellyHeard(text, name) {
  const t = String(text || ""), n = String(name || "");
  if (n && t.includes(n) && BELLY_WORDS.test(t)) bellySaid();
}
