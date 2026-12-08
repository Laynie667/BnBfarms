/* WHAT'S IN THIS FILE (watchover.js)
   WATCHIN' OVER SOMEONE: SEE NO EVIL, HEAR NO EVIL, SPEAK NO EVIL (Dec 8, Laynie for Alexia: she "is feeling a little
   overwhelmed seeing other users use me, impregnate me, etc"). Settings › 💬 Messages › 🙈 Watchin' over someone.

   You name the one person you're watchin' over. Then, on YOUR screen only:
   • See no evil: other folks' hands on them, and theirs on other folks (the game's touches and what's put on or
     taken off them, and typed lines with the bedroom in them), kept off your screen. The bedroom stuff only, or
     anything done to them.
   • Hear no evil: the farm's lines about them bein' bred, seeded, leakin', carryin', birthin' or milked by anybody
     else (the farm tags those: shared/usetag.js), beeps and whispers to you too. The farm's own traps and beasts on
     them as well, unless you say otherwise.
   • Either way: a little grey line where it was ("🙈 3 lines kept off your screen"), or nothin' at all (Laynie: "the
     option to get no messages about it at all").
   • Speak no evil: the farm never names who knocked them up to you: "somebody" where the sire's name would be.
   • Their people: whoever you list (and you) always show, whatever they're doin' with them.
   • No messes drawn on them (the farm's drawn ones, messes.js), and their belly drawn as it was before they caught
     (drawnbody.js: the farm's belly for them, not one they picked themselves).

   What it never does (Laynie: "I want to be breedable by everyone and everything"): nothin' changes for them or
   anybody else, nobody's told, nothin' is sent anywhere, and nobody's stopped from doin' a thing. No standing claim,
   no look-away, no tell-me-later. It's only what your own screen shows.
*/
import { BOT_MEMBER } from "./config.js";
import { readUseTag, stripUseTag, hasUseTag } from "../../shared/usetag.js";

const W = window;
let getPrefs = () => ({});
export function watchInit(o) { if (o && typeof o.prefs === "function") getPrefs = o.prefs; }
const P = () => getPrefs() || {};
const me = () => (W.Player && W.Player.MemberNumber) || 0;

// the one you're watchin' over (never yourself)
export function woWho() { const n = Number(P().woWho); return Number.isInteger(n) && n > 0 && n !== me() ? n : 0; }
// their people: always shown with them (you always are)
export function woPeople() { const l = P().woPeople; return (Array.isArray(l) ? l : []).map(Number).filter((x) => Number.isInteger(x) && x > 0).slice(0, 30); }
const theirs = (mn) => mn === me() || woPeople().includes(mn);
const farmToo = () => !P().woNoFarm;
export const woNoMess = (mn) => !!P().woNoMess && !!woWho() && Number(mn) === woWho();
export const woFlatBelly = (mn) => !!P().woFlatBelly && !!woWho() && Number(mn) === woWho();

// names we've seen for people (for speak no evil, and for typed lines that name them)
const seen = new Map();   // member number → Set of names
function namesOf(mn) {
  const c = (W.ChatRoomCharacter || []).find((x) => x && x.MemberNumber === mn);
  let s = seen.get(mn); if (!s) { s = new Set(); seen.set(mn, s); }
  if (c) for (const n of [c.Nickname, c.Name]) if (n && String(n).length > 1) s.add(String(n));
  return [...s];
}
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordIn = (text, word) => new RegExp("(^|[^\\p{L}\\p{N}])" + esc(word) + "(?![\\p{L}\\p{N}])", "u").test(text);

/* ── hear no evil: the farm's tagged lines ── */
// keep it off your screen? (a tagged line about them, by somebody who isn't theirs; the farm's own traps and beasts
// count unless you say otherwise; the farm's milkin' machine never does)
export function keepOut(tag) {
  const who = woWho();
  if (!who || !tag || tag.on !== who || !P().woHear) return false;
  if (tag.what === "drone") return false;                                   // (a drone's own talk: nobody's usin' them)
  const others = tag.by.filter((b) => !theirs(b));
  if (tag.by.length && !others.length) return false;                       // all theirs: it shows
  const farmOnly = !others.length || others.every((b) => b === BOT_MEMBER);
  if (farmOnly) return tag.what !== "milk" && farmToo();
  return true;
}
// speak no evil: "somebody" where the names of whoever's behind it would be, and never "sired by" anybody
function scrub(text, tag) {
  const who = woWho(); if (!who || !P().woSpeak) return text;
  let t = String(text);
  if (tag && tag.on === who) for (const b of tag.by) { if (theirs(b)) continue; for (const n of namesOf(b).sort((a, z) => z.length - a.length)) t = t.replace(new RegExp("(^|[^\\p{L}\\p{N}])" + esc(n) + "(?![\\p{L}\\p{N}])", "gu"), "$1somebody"); }
  if (namesOf(who).some((n) => wordIn(t, n))) t = t.replace(/\b(sired by|carryin' for|carrying for|caught from|knocked up by|bred by)\s+[^.,!;:\n]+/gi, "$1 somebody");
  return t;
}
// a farm line (the panel, a roomline, a notice, a beep): null when it's kept off your screen, otherwise the line as
// you see it (the tag gone, names scrubbed if you said so)
export function farmLine(text) {
  const t = String(text == null ? "" : text);
  if (!hasUseTag(t)) return woWho() && P().woSpeak ? scrub(t, null) : t;
  const tag = readUseTag(t);
  if (keepOut(tag)) return null;
  return scrub(stripUseTag(t), tag);
}

/* ── see no evil: the game's own lines ── */
const BED_GROUPS = new Set(["ItemVulva", "ItemVulvaPiercings", "ItemPenis", "ItemGlans", "ItemButt", "ItemBreast", "ItemNipples", "ItemNipplesPiercings", "ItemPelvis"]);
const BED_ACTS = /Penetrate|Masturbate|Suck|Fist|Grope|Sodomi|Hump|Inject|Insert|Lick|Kiss/i;   // (wherever on them it lands)
const BED_WORDS = /\b(fuck\w*|breed\w*|bred|cum\w*|creampie\w*|seed\w*|knot\w*|mount\w*|rut\w*|pound\w*|thrust\w*|rail\w*|grop\w*|finger\w*|lick\w*|suck\w*|penetrat\w*|puss\w*|cunt\w*|cock\w*|dick\w*|ass|asshole|tits?|breasts?|nipples?|womb\w*|impregnat\w*|knock\w* (her|him|them|\w+) up|knocked up|pregnan\w*|loads?|spurt\w*|squirt\w*|hump\w*|rides?|riding|sex\w*|stud\w*|sire\w*|udders?|milk\w*|teats?|grind\w*|moan\w*)\b/i;
function dictOf(data) {
  let src = 0, tgt = 0, group = "", act = "";
  for (const e of Array.isArray(data.Dictionary) ? data.Dictionary : []) {
    if (!e || typeof e !== "object") continue;
    if (Number.isInteger(e.SourceCharacter)) src = e.SourceCharacter;
    if (Number.isInteger(e.TargetCharacter)) tgt = e.TargetCharacter;
    if (e.Tag === "SourceCharacter" && Number.isInteger(e.MemberNumber) && !src) src = e.MemberNumber;
    if (/^(DestinationCharacter|TargetCharacter)(Name)?$/.test(String(e.Tag || "")) && Number.isInteger(e.MemberNumber) && !tgt) tgt = e.MemberNumber;
    if (typeof e.FocusGroupName === "string") group = e.FocusGroupName;
    if (typeof e.ActivityName === "string") act = e.ActivityName;
  }
  if (data.Type === "Activity") { const m = String(data.Content || "").match(/^Chat(?:Other|Self)-(\w+)-(\w+)/); if (m) { group = group || m[1]; act = act || m[2]; } }
  return { src: src || data.Sender || 0, tgt, group, act };
}
const bedroom = (group, act) => BED_GROUPS.has(group) || BED_ACTS.test(act || "");
export function seeOut(data) {
  const who = woWho(), Pr = P();
  if (!who || !Pr.woSee || !data || typeof data.Content !== "string") return false;
  const T = data.Type;
  if (T === "Activity" || T === "Action") {
    const d = dictOf(data);
    if (!d.tgt || d.src === d.tgt) return false;                           // their own (their climax, their own pose)
    const other = d.src === who ? d.tgt : d.tgt === who ? d.src : 0;
    if (!other || theirs(other) || (other === BOT_MEMBER && !farmToo())) return false;
    if (T === "Action" && !d.group) return false;
    return !!Pr.woSeeAll || bedroom(d.group, d.act);
  }
  if (T === "Emote" || T === "Chat") {
    const s = data.Sender, text = data.Content;
    if (s === BOT_MEMBER || hasUseTag(text) || !BED_WORDS.test(text)) return false;   // (the farm's lines: hear no evil)
    if (s === who) return (W.ChatRoomCharacter || []).some((c) => c && c.MemberNumber !== who && c.MemberNumber !== BOT_MEMBER && !theirs(c.MemberNumber) && namesOf(c.MemberNumber).some((n) => wordIn(text, n)));
    if (theirs(s)) return false;
    return namesOf(who).some((n) => wordIn(text, n));
  }
  return false;
}

/* ── the little grey line where it was ── */
const foldText = (n) => "🙈 " + (n === 1 ? "a line" : n + " lines") + " kept off your screen";
export function foldNote() {
  if (P().woShow === "none") return;
  const d = W.document, log = d && d.getElementById("TextAreaChatLog"), last = log && log.lastElementChild;
  const f = last && last.querySelector ? (last.classList && last.classList.contains("fhc-wo-fold") ? last : last.querySelector(".fhc-wo-fold")) : null, now = Date.now();
  if (f && now - Number(f.getAttribute("data-at") || 0) < 10 * 60000) {
    const n = Number(f.getAttribute("data-n") || 1) + 1; f.setAttribute("data-n", String(n)); f.setAttribute("data-at", String(now)); f.textContent = foldText(n); return;
  }
  if (typeof W.ChatRoomSendLocal !== "function") return;
  const s = d.createElement("span");
  s.className = "fhc-wo-fold"; s.setAttribute("data-n", "1"); s.setAttribute("data-at", String(now));
  s.style.cssText = "color:#8a8a8a;font-size:0.85em;font-style:italic";
  s.textContent = foldText(1);
  W.ChatRoomSendLocal(s.outerHTML);
}

/* ── where it hooks in ── */
// a chat line arrivin' (BC's own message handlers, after its hearin' distances and before it's drawn): true keeps it
// off your screen; a tagged line that shows goes in with the tag gone and any names scrubbed
export function watchMessage(data, msg) {
  try {
    if (!woWho() || !data || data.Type === "Hidden") return false;
    const c = typeof data.Content === "string" ? data.Content : "";
    if (hasUseTag(c) || hasUseTag(msg)) {
      const tag = readUseTag(c) || readUseTag(String(msg || ""));
      if (keepOut(tag)) { foldNote(); return true; }
      if (typeof msg === "string") { const m2 = scrub(stripUseTag(msg), tag); return m2 !== msg ? { msg: m2 } : false; }
      return false;
    }
    if (seeOut(data)) { foldNote(); return true; }
    if (P().woSpeak && typeof msg === "string" && data.Sender === BOT_MEMBER) { const m2 = scrub(msg, null); return m2 !== msg ? { msg: m2 } : false; }
  } catch (e) { /* never in the way of the chat */ }
  return false;
}
// a beep from the farm girl: false keeps it off your screen (the text's put right in place otherwise)
export function watchBeep(data) {
  try {
    if (!woWho() || !data || data.MemberNumber !== BOT_MEMBER || typeof data.Message !== "string") return true;
    const t = farmLine(data.Message);
    if (t === null) return false;
    data.Message = t;
  } catch (e) { /* fine */ }
  return true;
}
let hooked = false;
export function watchHook() {
  if (hooked) return;
  if (typeof W.ChatRoomRegisterMessageHandler !== "function") { setTimeout(watchHook, 3000); return; }
  hooked = true;
  try { W.ChatRoomRegisterMessageHandler({ Priority: 320, Description: "B&B Farm: watchin' over someone (see / hear / speak no evil)", Callback: (data, sender, msg) => watchMessage(data, msg) }); } catch (e) { hooked = false; }
}
