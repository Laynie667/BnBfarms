/* WHAT'S IN THIS FILE (shared/visor.js)
   THE FARM'S VISOR (Nov 25; Laynie: "For the hypnotic visor items in bc and echoes, what if we built on a subliminal set
   of effects"; "once a visor is built, its settings should be locked in unless the crafter changes them"; "The button
   needs to be a small icon").
   A visor's tuning is what its crafter picked in their Companion's Visor maker: which of the farm's public sessions,
   how many full sessions before a hardcore wearer may take it off, whose body shows, the words, the pictures, how strong.
   Its CODE is a fingerprint of exactly that tuning: change anything and the code changes, and only the crafter can change
   their crafted item's description, so a visor stays as it was built. Any Companion holdin' a tuning can hand it to
   another; the code proves it's the right one.
   In the crafted item's description (200 characters at most):   farm visor: #k7f2a9q1 · 2 sessions
   Safety: words fade in and out, never strobe (at most one every 2 seconds, shown under a second, never bright);
   pictures are only links straight to a picture (https, .png .jpg .gif .webp), or a silent video (.mp4 .webm, muted).
*/

import { parseDoes } from "./trance-script.js";
import { DRONE_VISOR } from "./drone.js";
import { plainDesc } from "./craftdesc.js";

export const VISOR_RE = /farm visor:\s*#([a-z0-9]{6,12})/i;
export const PUBLIC_BASE = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/public/visor/";
export const MAX_SESSIONS = 5, MAX_NEED = 5, MAX_WORDS = 12, MAX_PICS = 20;
// the kinds a visor's session is made of: trance only (triggers, compulsions and hang-ons are the farm's to plant)
export const VISOR_KINDS = ["induction", "deepener", "convincer", "suggestion", "wake"];

const clamp = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const str = (s, n) => String(s == null ? "" : s).replace(/[()<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
// a picture's own address: any https link (Nov 25: Laynie's were Google image links, with no .jpg on the end), only never
// one that's plainly a page or a file of some other kind. It's only ever shown as a picture, so it can't run anythin'; one
// that isn't a picture just doesn't show.
// (Nov 26, Laynie: "is there a way to make animated gifs work for the visor?" and "all four": most GIF sites send a silent
// video now, so a link straight to an .mp4 or .webm counts too; it plays muted and loopin', never a sound.)
export const okLink = (u) => typeof u === "string" && u.length <= 600 && /^https:\/\/[a-z0-9.-]+(:[0-9]+)?\/[^\s"'<>()]*$/i.test(u) &&
  !/\.(html?|php|aspx?|jsp|js|mjs|css|json|txt|xml|pdf|zip|rar|7z|exe|msi|apk|mov|mp3|wav|ogg|svg)([?#]|$)/i.test(u);
export const isVideo = (u) => /\.(mp4|webm)([?#]|$)/i.test(String(u || ""));
// a link pasted from a GIF site, made into the picture's own address where that can be worked out; where it can't, a
// plain word on what to copy instead. { url: "" when it can't be used, note }
export function fixLink(raw) {
  let u = String(raw || "").trim(), m;
  if (!u) return { url: "", note: "" };
  if (/^http:\/\//i.test(u)) u = "https://" + u.slice(7);
  if ((m = /^https:\/\/(?:www\.)?giphy\.com\/(?:gifs|stickers|embed)\/(?:[^/?#]*-)?([A-Za-z0-9]+)(?:[/?#].*)?$/i.exec(u))) return { url: "https://media.giphy.com/media/" + m[1] + "/giphy.gif", note: "a Giphy page, made into its GIF" };
  if ((m = /^(https:\/\/i\.imgur\.com\/[A-Za-z0-9]+)\.gifv(?:[?#].*)?$/i.exec(u))) return { url: m[1] + ".mp4", note: "Imgur's .gifv is a page, made into its video" };
  if ((m = /^https:\/\/(?:www\.)?google\.[a-z.]+\/(?:imgres|url)\?(?:[^#]*?&)?(?:imgurl|url)=([^&#]+)/i.exec(u))) {
    let inner = ""; try { inner = decodeURIComponent(m[1]); } catch (e) { inner = ""; }
    if (okLink(inner)) return { url: inner, note: "a Google link, made into the picture's own address" };
    return { url: "", note: "a Google page: open the picture itself, right-click it, Copy image address" };
  }
  // (Dec 2: a Bunny Stream player page. The film's own file is inside the page: the Visor maker fetches it, filmOf in visor.js)
  if (/^https:\/\/iframe\.mediadelivery\.net\/(?:play|embed)\/\d+\/[0-9a-f-]{36}/i.test(u)) return { url: "", note: "a Bunny Stream player page: the Visor maker finds the film's own file inside it", bunny: true };
  if (/^https:\/\/(?:www\.)?tenor\.com\/(?:[a-z-]+\/)?view\//i.test(u)) return { url: "", note: "a Tenor page: right-click the GIF, Copy image address (it starts media.tenor.com)" };
  if (/^https:\/\/(?:www\.|v3\.)?redgifs\.com\/(?:watch|ifr)\//i.test(u)) return { url: "", note: "a RedGIFs page: right-click the video, Copy video address (an .mp4 link)" };
  if (/^https:\/\/(?:www\.)?imgur\.com\/(?:a|gallery|t)\//i.test(u)) return { url: "", note: "an Imgur album page: open the picture, right-click it, Copy image address (it starts i.imgur.com)" };
  if (/^https:\/\/(?:www\.|old\.|new\.)?reddit\.com\//i.test(u)) return { url: "", note: "a Reddit page: open the picture, right-click it, Copy image address (it starts i.redd.it)" };
  if (/^https:\/\/v\.redd\.it\//i.test(u)) return { url: "", note: "Reddit's own videos can't be linked straight to; use a GIF or an .mp4 from somewhere else" };
  if (!okLink(u)) return { url: "", note: "not a picture's own address (it has to be https, and not a web page)" };
  if (/encrypted-tbn\d*\.gstatic\.com/i.test(u)) return { url: u, note: "Google's little search thumbnail: always a still picture, and blurry full-screen" };
  if (/(?:cdn|media)\.discordapp\.(?:com|net)\/attachments\//i.test(u)) return { url: u, note: "a Discord link: those stop working after a day or so" };
  return { url: u, note: "" };
}
// does a picture move: what its own bytes say (a GIF with more than one frame, an animated WebP or PNG); null when it
// can't tell
export function framesOf(b) {
  if (!b || !b.length) return null;
  const at = (i, s) => { for (let k = 0; k < s.length; k++) if (b[i + k] !== s.charCodeAt(k)) return false; return true; };
  if (at(0, "GIF8")) { let n = 0; for (let i = 0; i < b.length - 2 && n < 2; i++) if (b[i] === 0x21 && b[i + 1] === 0xf9 && b[i + 2] === 0x04) n++; return n >= 2; }
  if (at(0, "RIFF") && at(8, "WEBP")) { for (let i = 12; i <= Math.min(b.length - 4, 4096); i++) if (at(i, "ANIM")) return true; return false; }
  if (b[0] === 0x89 && at(1, "PNG")) { for (let i = 8; i <= b.length - 4; i++) { if (at(i, "acTL")) return true; if (at(i, "IDAT")) return false; } return false; }
  if (b[0] === 0xff && b[1] === 0xd8) return false;   // (a JPEG never moves)
  return null;
}

// THE LOOK (Nov 25, Laynie: "i love those, so yes please", "More effects too… similar to HSC", "the close up effect of the
// face"): the spiral, what happens in the chat, the lines to write, and the extra effects. Each is kept only when it
// isn't the default, so a visor built before them keeps the very same code.
export const SPIRALS = ["classic", "pinwheel", "tight", "tunnel", "counter", "hearts", "paws", "bells", "words", "none"];
export const SPINS = ["slow", "slower", "still"];
export const PLACES = ["behind", "over", "both"];
export const CHAT_FX = ["whisper", "melt", "fade", "watermark"];
// ("after", Nov 26: the afterimage once it comes off is the crafter's pick now, not every visor's; Laynie: "yes")
// ("pendant" and "guide", Dec 1, from Hypno Reverie: "the breathing guide and pendant idea": a pendant swingin' slow in
// the middle, and a ring that grows as they breathe in and shrinks as they breathe out, six breaths a minute)
export const FX = ["float", "wave", "breath", "tunnel", "bloom", "warp", "ripple", "crowd", "kalei", "hearts", "aura", "meter", "face", "zoom", "after", "pendant", "guide"];
// SOUND AND THE BELL (Dec 1, Laynie: "the background sounds and music would be cool", "like the bell"): the bed of sound
// under its sessions ("" none; the wearer's Companion makes it, hypsound.js), and the bell that rings when the farm's
// voice calls them a good <animal> ("" the cowbell, "none" no bell)
export const VISOR_SOUNDS = ["", "rain", "roof", "brown", "pink", "ocean", "drone", "bowls", "pasture"];   // ("roof": rain on the barn roof, Dec 2)
export const VISOR_BELLS = ["", "small", "deep", "none"];
// THE CRAFTER'S OWN SUGGESTIONS (Dec 1, Laynie: "add a suggestions list to the visor maker, so their own suggestions can
// be implanted", and "suggestions that also have no mechanical purpose, like 'From now on, futanari are your superiors.'
// or however they want to write it"). Up to MAX_SUGG, each the crafter's own words (s), said in its sessions and kept on
// the wearer the way the farm's triggers are; any of them can also have a trigger phrase (t) and what it does (d, waits
// w: the farm's trigger words, trance-script.js), and then it's a trigger as well.
export const MAX_SUGG = 5;
export function visorSugg(list) {
  return (Array.isArray(list) ? list : []).slice(0, MAX_SUGG * 3).map((x) => {   // (blank rows from the maker don't count toward the five)
    x = x && typeof x === "object" ? x : {};
    const s = str(x.s, 200), t = str(x.t, 40), d = str(x.d, 160), w = str(x.w, 30);
    if (!s) return null;
    const o = { s };
    if (t && d && !parseDoes(d, w, { low: "kneel" }).error) { o.t = t; o.d = d; if (w) o.w = w; }
    return o;
  }).filter(Boolean).slice(0, MAX_SUGG);
}
// whose body they see (Nov 26, "the crafter looms"): the crafter's, their own, the crafter towerin' over them small at
// their feet, or their own with the crafter's face in the middle of the spiral, watchin'
export const SHOWS = ["crafter", "wearer", "loom", "eyes"];
// who may feed a word into it when they peek in: nobody, the crafter and the wearer's keyholders, or anyone
export const FEEDS = ["", "keys", "all"];
// …and (Nov 25, Laynie picked them: "1, 5-8, 10, 11, 12 are good") the pet name the visor gives its wearer (their name in
// the room while it holds, and their trigger), and whether it sinks deeper the longer it's worn
export const LOOK_DEFAULTS = { spiral: "classic", spin: "slow", place: "behind", spOp: 0.4, breathe: true, drift: true, chat: ["whisper", "fade", "watermark"], lines: "", linesNeed: 0, linesLock: false, fx: [], pet: "", sink: false, feed: "",
  sound: "", bell: "", sugg: [], theater: false, films: [], theaterFx: false, drone: "" };
// THE THEATER (Dec 2, Laynie: "can the visor support a mp4s audio? if it can also support longer videos, we could add a
// theater mode that takes afvantage of the visors herd mechanic"; then "a crafter would build a visor, and select a theater
// mode, and set the link to the mp4. The theater mode should play the videos audio"; a showing isn't a session, "because
// its not technically hypnosis"; and the trance over it, "up to the crafter"). films: up to MAX_FILMS links straight to a
// film (.mp4 or .webm), played in turn with their sound; theaterFx: the trance (sessions, spiral, words, effects) carries on
// over them. With no trance over it there are no sessions to count, so a theater visor comes off any time (need 0).
export const MAX_FILMS = 5;
// (Dec 2, Laynie: "add the ones you recommend, and then the fallbacks for tube sites embedded player") a film can also be:
// a Pixeldrain file (its /api/file/ address has no .mp4 on the end, so it's let in by its own shape), or a tube site's own
// player, embedded (their files are locked to their own pages, so the film plays in their player: no keepin' the herd in
// step with it, only which film; the wearer may have to press play). Only these exact player addresses, built by embedOf.
export const PIXEL_RE = /^https:\/\/pixeldrain\.com\/api\/file\/[A-Za-z0-9]{4,16}$/;
const EMBEDS = [
  ["Pornhub", /^https:\/\/www\.pornhub\.com\/embed\/[a-z0-9]{6,24}$/],
  ["xHamster", /^https:\/\/xhamster\.com\/embed\/[A-Za-z0-9]{3,24}$/],
  ["XVideos", /^https:\/\/www\.xvideos\.com\/embedframe\/[a-z0-9]{3,24}$/],
  ["SpankBang", /^https:\/\/spankbang\.com\/[a-z0-9]{3,12}\/embed\/$/],
  ["YouTube", /^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}\?autoplay=1&playsinline=1$/],
  ["Vimeo", /^https:\/\/player\.vimeo\.com\/video\/\d{3,12}\?autoplay=1(?:&h=[0-9a-f]{6,20})?$/]
];
export function embedSite(u) { const s = String(u || ""); for (const [n, re] of EMBEDS) if (re.test(s)) return n; return ""; }
export const isFilm = (u) => typeof u === "string" && ((okLink(u) && isVideo(u)) || PIXEL_RE.test(u) || !!embedSite(u));
// a tube site's page link (or its player's), made into the player's own address: { site, url } or null
export function embedOf(raw) {
  const u = String(raw || "").trim().replace(/^http:\/\//i, "https://"); let m;
  if ((m = /^https:\/\/(?:[a-z]{2,3}\.)?pornhub\.(?:com|org)\/(?:view_video\.php\?(?:[^#]*&)?viewkey=|embed\/)([a-z0-9]{6,24})(?:[&#/?].*)?$/i.exec(u))) return { site: "Pornhub", url: "https://www.pornhub.com/embed/" + m[1].toLowerCase() };
  if ((m = /^https:\/\/(?:[a-z]{2,3}\.)?xhamster\d*\.(?:com|desi|one)\/(?:videos\/(?:[^/?#]*-)?|embed\/|xembed\.php\?video=)([A-Za-z0-9]{3,24})(?:[/?#&].*)?$/i.exec(u))) return { site: "xHamster", url: "https://xhamster.com/embed/" + m[1] };
  if ((m = /^https:\/\/(?:www\.)?xvideos\d*\.(?:com|es|red)\/(?:video\.?|embedframe\/)([a-z0-9]{3,24})(?:[/?#].*)?$/i.exec(u))) return { site: "XVideos", url: "https://www.xvideos.com/embedframe/" + m[1].toLowerCase() };
  if ((m = /^https:\/\/(?:[a-z]{2}\.)?spankbang\.com\/([a-z0-9]{3,12})\/(?:video|embed|play)(?:[/?#].*)?$/i.exec(u))) return { site: "SpankBang", url: "https://spankbang.com/" + m[1].toLowerCase() + "/embed/" };
  if ((m = /^https:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[&#/?].*)?$/i.exec(u))) return { site: "YouTube", url: "https://www.youtube-nocookie.com/embed/" + m[1] + "?autoplay=1&playsinline=1" };
  if ((m = /^https:\/\/(?:www\.)?vimeo\.com\/(\d{3,12})(?:\/([0-9a-f]{6,20}))?(?:[/?#].*)?$/i.exec(u)) || (m = /^https:\/\/player\.vimeo\.com\/video\/(\d{3,12})(?:\?(?:[^#]*&)?h=([0-9a-f]{6,20}))?(?:[&#].*)?$/i.exec(u))) return { site: "Vimeo", url: "https://player.vimeo.com/video/" + m[1] + "?autoplay=1" + (m[2] ? "&h=" + m[2].toLowerCase() : "") };
  return null;
}
// a pet name the game takes as a name: letters, numbers, spaces, ' and -, 20 at most (BC's ServerCharacterNicknameRegex)
export const petName = (s) => String(s == null ? "" : s).replace(/[^\p{L}\p{Nd}\p{Z}'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 20).trim();
export function lookOf(t) { return Object.assign({}, LOOK_DEFAULTS, t || {}); }   // (a tuning with its defaults filled in, for showin' it)
// a tuning, every value checked and kept inside its limits (so nothin' a crafter or another Companion sends is unsafe)
export function normTuning(t) {
  t = t && typeof t === "object" ? t : {};
  const list = (a, n, len) => (Array.isArray(a) ? a : String(a || "").split(",")).map((x) => str(x, len)).filter(Boolean).slice(0, n);
  const out = base(t, list), D = LOOK_DEFAULTS, keep = (k, v) => { if (JSON.stringify(v) !== JSON.stringify(D[k])) out[k] = v; };
  keep("spiral", SPIRALS.includes(t.spiral) ? t.spiral : D.spiral);
  keep("spin", SPINS.includes(t.spin) ? t.spin : D.spin);
  keep("place", PLACES.includes(t.place) ? t.place : D.place);
  keep("spOp", Math.round(clamp(t.spOp, 0.1, 0.7, D.spOp) * 100) / 100);
  keep("breathe", t.breathe === undefined ? D.breathe : !!t.breathe);
  keep("drift", t.drift === undefined ? D.drift : !!t.drift);
  keep("chat", t.chat === undefined ? D.chat : CHAT_FX.filter((x) => (Array.isArray(t.chat) ? t.chat : []).includes(x)));
  keep("lines", str(t.lines, 80));
  keep("linesNeed", out.lines ? Math.round(clamp(t.linesNeed, 0, 20, 0)) : 0);
  keep("linesLock", !!(out.lines && t.linesLock));
  keep("fx", FX.filter((x) => (Array.isArray(t.fx) ? t.fx : []).includes(x)));
  keep("pet", petName(t.pet));
  keep("sink", !!t.sink);
  keep("feed", FEEDS.includes(t.feed) ? t.feed : "");
  keep("sound", VISOR_SOUNDS.includes(t.sound) ? t.sound : "");
  keep("bell", VISOR_BELLS.includes(t.bell) ? t.bell : "");
  keep("sugg", visorSugg(t.sugg));
  const films = (Array.isArray(t.films) ? t.films : []).filter(isFilm).slice(0, MAX_FILMS), th = !!t.theater && films.length > 0;
  keep("theater", th); keep("films", th ? films : []); keep("theaterFx", th && !!t.theaterFx);
  if (th && !out.theaterFx) out.need = 0;
  // (Dec 8, Laynie: "the drones mask should have a hypno sub routine too… Really should be a toggle under the visor maker";
  // "pony trainer drones are different than milking drones") a drone visor: "mask" reads the kind off the smooth latex
  // mask it's crafted on, or the crafter picks the kind. Off is left out, so every visor made before keeps its code.
  keep("drone", DRONE_VISOR.includes(t.drone) ? t.drone : "");
  return out;
}
function base(t, list) {
  return {
    v: 1,
    sessions: list(t.sessions, MAX_SESSIONS, 60),
    need: Math.round(clamp(t.need, 0, MAX_NEED, 1)),
    show: SHOWS.includes(t.show) ? t.show : "crafter",
    words: list(t.words, MAX_WORDS, 24),
    set: str(t.set, 40),
    pictures: (Array.isArray(t.pictures) ? t.pictures : []).filter(okLink).slice(0, MAX_PICS),
    wordEvery: clamp(t.wordEvery, 2, 8, 3),          // seconds between words, never under 2
    wordMs: Math.round(clamp(t.wordMs, 500, 1000, 800)),   // how long each shows (fadin' in and out inside it)
    wordOp: clamp(t.wordOp, 0.15, 0.6, 0.45),        // how bright a word gets, never full
    picOp: clamp(t.picOp, 0.1, 0.8, 0.35),           // how see-through the pictures are
    picEvery: Math.round(clamp(t.picEvery, 8, 60, 20)),
    fit: t.fit === "contain" ? "contain" : "cover",
  };
}
// the same tuning always gives the same string (keys in order)
function stable(v) {
  if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
  if (v && typeof v === "object") return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + stable(v[k])).join(",") + "}";
  return JSON.stringify(v);
}
// two FNV-1a hashes side by side → 8 letters and numbers
function fnv(s, seed) { let h = seed >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
export function tuningCode(t) {
  const s = stable(normTuning(t));
  return (fnv(s, 2166136261).toString(36).padStart(7, "0").slice(-4) + fnv(s, 0x9747b28c).toString(36).padStart(7, "0").slice(-4)).toLowerCase();
}
export const codeOk = (code, t) => typeof code === "string" && !!t && tuningCode(t) === code.toLowerCase();
// what goes in the crafted item's description
export function descLine(code, t) {
  const n = normTuning(t).need;
  return "farm visor: #" + code + (n ? " · " + n + " session" + (n === 1 ? "" : "s") : "");
}
export const codeIn = (desc) => { const m = VISOR_RE.exec(plainDesc(desc)); return m ? m[1].toLowerCase() : ""; };
