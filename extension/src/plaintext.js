/* WHAT'S IN THIS FILE (plaintext.js)
   BC+'S MESSAGES AS PLAIN TEXT (Dec 24). BC+ puts bits of the hidden messages it's sent, and of "!bcp" whispers, into
   your chat log. Before BC+ reads one, every bit of text in it has its angle brackets swapped for look-alike marks
   (‹ ›), so whatever somebody sends only ever shows up as words. A "<3" still looks like a heart.
   • Only BC+'s own messages: hidden ones marked "BCP", and whispers startin' "!bcp" (or "(!bcp" from a gagged mouth).
     Nothin' else in the room is touched: plain chat, the farm's messages, other add-ons'.
   • Runs ahead of BC+ (a higher hook priority than any of BC+'s), whether BC+ came from the Add-ons button or
     anywhere else, and even with the Companion's farm part switched off.
   • The farm's own contract offers have no angle brackets in them, so they go through as they are.
   • Goes once the farm's own add-on takes over from BC+.
*/
const LT = "\u2039", GT = "\u203A";
const DEEPEST = 32;   // BC+'s messages are a handful of levels deep; anything deeper than this is dropped, not passed on
const has = (s) => s.indexOf("<") !== -1 || s.indexOf(">") !== -1;

export const plain = (s) => String(s).replace(/</g, LT).replace(/>/g, GT);

function walk(v, depth) {
  if (typeof v === "string") return has(v) ? plain(v) : v;
  if (!v || typeof v !== "object") return v;
  if (depth > DEEPEST) return null;
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) v[i] = walk(v[i], depth + 1); return v; }
  for (const k of Object.keys(v)) {
    const nv = walk(v[k], depth + 1);
    if (has(k)) { delete v[k]; v[plain(k)] = nv; } else v[k] = nv;
  }
  return v;
}

// a whisper BC+ reads as an order: "!bcp …", or "(!bcp …)" through a gag
const BCP_WHISPER = /^\s*\(*\s*!bcp\b/i;

/** Makes the text in one incoming message plain, in place, if it's one of BC+'s. Returns the same message. */
export function plainBCP(data) {
  try {
    if (!data || typeof data !== "object") return data;
    if (data.Type === "Hidden" && data.Content === "BCP" && data.Dictionary && typeof data.Dictionary === "object") walk(data.Dictionary, 0);
    else if (data.Type === "Whisper" && typeof data.Content === "string" && BCP_WHISPER.test(data.Content) && has(data.Content)) data.Content = plain(data.Content);
  } catch (e) { /* leave it as it came */ }
  return data;
}

export function initPlainText(mod) {
  mod.hookFunction("ChatRoomMessage", 100, (args, next) => { plainBCP(args[0]); return next(args); });
}
