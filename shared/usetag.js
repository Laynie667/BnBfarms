/* WHAT'S IN THIS FILE (usetag.js)
   SEE NO EVIL, HEAR NO EVIL (Dec 8, Laynie for Alexia: she "is feeling a little overwhelmed seeing other users use me,
   impregnate me"). A farm line said while somebody's bein' bred, seeded, carryin', birthin', milked or messed on by
   somebody else carries a tag nobody can see: a few invisible characters on the end of the line, sayin' who it's about
   (on), who did it (by) and what. It rides along whichever way the line goes (out loud, through a speaker spot, a
   Companion postin' it as somebody's own emote, a whisper, a beep).

   Somebody watchin' over a person (the Companion's watchover.js) uses it to keep those lines off their own screen. On
   everybody else's screen it's nothin' at all, and it never changes what the farm does to anybody.

   The tag: WORD JOINER + INVISIBLE SEPARATOR, then the fields (what, on, by…) in base 3, split by INVISIBLE SEPARATORs,
   and a WORD JOINER to close it. (The digits: FUNCTION APPLICATION, INVISIBLE TIMES, INVISIBLE PLUS. None of them are
   space, so the server's trim never takes them off.)
*/
const DIG = ["⁡", "⁢", "⁤"], SEP = "⁣", OPEN = "⁠" + SEP, CLOSE = "⁠";
// ("drone", Dec 8: a drone's own line, from its own mouth: kept off its own screen while it's on shift, extension/src/drone.js.
// New kinds go on the end, so every tag already sent still reads the same.)
export const USE_KINDS = ["use", "bred", "caught", "carry", "birth", "milk", "mess", "leak", "trap", "drone"];
const TAG_RE = /⁠⁣([⁡⁢⁣⁤]{1,200})⁠/;
const TAG_RE_ALL = /⁠⁣[⁡⁢⁣⁤]{1,200}⁠/g;

function enc(n) { n = Math.max(0, Math.floor(Number(n) || 0)); let s = ""; do { s = DIG[n % 3] + s; n = Math.floor(n / 3); } while (n > 0); return s; }
function dec(s) { let n = 0; for (const ch of s) { const d = DIG.indexOf(ch); if (d < 0) return -1; n = n * 3 + d; } return s.length ? n : -1; }
const mnOk = (x) => Number.isInteger(x) && x > 0 && x < 1e9;

// the tag for a line: on (whose body), by (who did it: a stud, the sires, whoever milked or splattered them), what
export function useTag(on, by, what) {
  on = Number(on); if (!mnOk(on)) return "";
  const k = Math.max(0, USE_KINDS.indexOf(what));
  const bys = [...new Set([].concat(by || []).map(Number).filter((b) => mnOk(b) && b !== on))].slice(0, 6);
  return OPEN + [enc(k), enc(on)].concat(bys.map(enc)).join(SEP) + CLOSE;
}
export const hasUseTag = (t) => typeof t === "string" && TAG_RE.test(t);
// { on, by: [...], what } or null
export function readUseTag(t) {
  const m = typeof t === "string" && t.match(TAG_RE);
  if (!m) return null;
  const f = m[1].split(SEP).map(dec);
  if (f.length < 2 || f.some((x) => x < 0)) return null;
  return { what: USE_KINDS[f[0]] || "use", on: f[1], by: f.slice(2).filter(mnOk) };
}
export const stripUseTag = (t) => String(t).replace(TAG_RE_ALL, "");
