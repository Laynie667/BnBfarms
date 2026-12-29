/* WHAT'S IN THIS FILE (trance.js)
   THE FARM'S TRANCE, on your own game (Nov 25, Conditioning 2.0). Laynie: LSCG's hypnosis at the core, with ECHS's feel
   and HSC-style looks; "with lscg, the farms version"; beats by band ("theta and delta"); "focus on lscgs default
   suggestion inputs on the first rendition".

   • WITH LSCG (its hypnosis on, and the farm let in: LSCG settings → Extensions → B&B Farm, Hypnosis and States):
     a session puts you under LSCG's own trance in the farm's name, keeps it up till the session's done (LSCG's trance
     time would cut it short), plays the session's beats through LSCG's own binaural beats if you turned them on there
     (never louder than your own setting), and wakes you. The farm's triggers go into your LSCG as its own suggestions
     (the bot plants them; LSCG checks it like any hypnotist's) and LSCG carries them out.
   • WITHOUT LSCG: the farm's own trance on your screen; the farm's beats if you switch them on here (headphones); the
     farm's triggers kept here and carried out here, with a give-in-or-fight choice like LSCG's.
   • THE LOOK (HSC-style, never flashing: everything moves at breathin' pace and nothin' follows the beat rate): a lilac
     haze at the edges, a slow turning spiral (LSCG's own when it's drawin' one), soft rings, the farm's words driftin' up
     the screen, blurred names, a warm glow when you cum. "Calm trance look" keeps it still. "Trance look" off: none of it.
   • Your safeword ends it all. Nothin' here reaches past what your LSCG allows.
   PART 2 (Nov 25, Laynie: "build part 2"):
   • THE FARM'S OWN INSTRUCTIONS in LSCG's suggestion editor ("From extensions"): make their animal sound, go to a free
     milkin' stall (the farm walks them there; the stall milks them), beg to be milked. Anybody can put them in a
     suggestion; the farm's triggers use them too. Without LSCG, the farm's own triggers carry them out here.
   • THE FARM'S PULL through the day (the bot keeps it): the nudges land here (a breath of haze, a whisper in the farm's
     voice, one chat line gone blurry, a slow turn of spiral; nothin' flashes). Switch: "The farm's pull through the day".
   • HIJACKED SPEECH: with the pull at 60 or more, a while after a session, or under the farm's own trance, now and then
     what you say out loud gets taken: a thought tryin' to form, then it comes out late, wrong (a line from the library's
     slips), not at all, or turns into squirmin'. You see what you meant to say. Commands, whispers, emotes and
     out-of-character lines always go through. Switch: "Hijacked speech".
   • HEARIN' NARROWED (Laynie: only in trance, or for a while after a trigger): everybody's chat goes faint and blurred but
     the farm's, yours, your herd leader's and whoever set you off. Out-of-character lines always stay clear.
   PART 3 (Nov 25, the compulsions and hang-ons Laynie liked; "the deeper, the more permanent"):
   • COMPULSIONS: the farm keeps them and says when somethin' sets one off (your herd leader walks in, a pat on your head,
     the cups in the stall…), a small chance each time. It reaches in like a trigger: give in, or fight it.
   • HANG-ONS: they stay a while after you come up (your sound slippin' out, no I just this animal, every no a yes, kept
     at the edge or needy, down low, hands off yourself, only the farm's voice, names gone fuzzy, drawn to your herd
     leader's side). Kept on this computer till they're up; the safeword ends them all.
*/
import { LS, onAccount } from "./acct.js";
import { VERSION } from "./version.js";
import { BOT_MEMBER } from "./config.js";
import { bedOn, bedOff, bedCarries, beatTo, ring, BEDS, BELLS } from "./hypsound.js";   // trance sounds (Dec 1)

const W = window;
// the trance's "only this phrase" mute, when they try to say anything else (a pool: Dec 29)
const MUTE_LINES = [
  "%n opens their mouth, but nothin' comes out.",
  "%n tries to speak, and the words just aren't there.",
  "%n's lips move, but no sound comes with them.",
  "%n starts to say somethin', and it slips away before it gets out.",
  "%n swallows the words. Only one thing's allowed out, and that wasn't it.",
  "%n's mouth opens and closes, empty, like they've forgotten how.",
];
const LSCG_ID = "bnbfarm";
const SUGG_PREFIX = "bnbfarm-";
const FARM_KEY = "fhc-farm-sugg";
// the farm's own LSCG instructions (part 2; shared/trance-script.js FARM): ours, and the Dispensary's dose
const FARM_I = { sound: LSCG_ID + ".sound", stall: LSCG_ID + ".stall", beg: LSCG_ID + ".beg", dose: "farmhand-dispensary.dose", trick: "farmhand-train.trick" };   // (trick: a trainin' cue gone second nature, Dec 8)
const INSTR = ["Orgasm", "Denial", "Insatiable", "Perform Activity", "Strip", "Assume Pose", "Follow", "Speak Phrase", "Forget"].concat(Object.values(FARM_I));
const MAX_MS = 3 * 3600000;
let ctx = null;   // { toBot, toChat, prefs(), botHere(), mod, arouse(add, cap), lead(m), relayOk(), ask(cmd) }
let LA = null;    // our handle on LSCG's extension API
// the trance as it is: the session (who put you under, till when, LSCG's or the farm's), the look, the farm's triggers
const T = { session: null, lingerUntil: 0, look: {}, depth: 0, farm: [], pull: {}, pending: null, phrase: null, denyUntil: 0, needyUntil: 0, needyAt: 0,
  keptAt: 0, waking: false, lastReport: "", glide: null,
  // part 2: the farm's pull (0-100, the bot keeps it), your sound and kind, your herd leader, the library's slips;
  // a while after a session (afterUntil, afterLevel); hearin' narrowed after a trigger (narrowUntil, narrowBy)
  pullN: 0, me: { sound: "", animal: "", herd: 0, low: "kneel" }, slips: [], afterUntil: 0, afterLevel: "", narrowUntil: 0, narrowBy: 0, narrowKey: "",
  hijackAt: 0, speaking: false,
  // part 3: the hang-ons runnin' on you [{ id, name, effect, until }]
  hang: [], foursAt: 0, heelAt: 0 };
const HANG_KEY = "fhc-hangons", ME_KEY = "fhc-trance-me";
// what the farm last said about you (your sound, kind, body, tones): kept, so a visor knows you off the farm too
function loadMe() { try { const v = JSON.parse(LS.getItem(ME_KEY)); T.me = Object.assign({ sound: "", animal: "", herd: 0, low: "kneel" }, v && typeof v === "object" ? v : {}); } catch (e) { /* fine */ } }
// whatever else lets go when all of it does (the safeword, the farm's or LSCG's): the visor (visor.js)
const endHooks = [];
export const onTranceEnd = (f) => { if (typeof f === "function") endHooks.push(f); };
// (Dec 28) the "Wake me" button: a hook can hold it (a hardcore visor: "not till its sessions are done") or say the session
// was its own (the visor's: nothin' for the farm girl to end). { hold(): "why not" | "", stop(): true if it was theirs }
const wakeHooks = [];
export const onTranceWake = (k) => { if (k && typeof k.stop === "function") wakeHooks.push(k); };
export const tranceState = T;   // (tests)

export function initTrance(c) {
  ctx = c;
  loadFarm();
  hookLscg();
  hookChat();
  hookGame();
  loadHang(); loadMe();
  onAccount(() => { endAll(true); loadFarm(); loadHang(); T.lastReport = ""; T.pullN = 0; T.slips = []; T.me = { sound: "", animal: "", herd: 0, low: "kneel" }; loadMe(); });
  watchChat();
  setInterval(tick, 5000);
}

// ── LSCG ─────────────────────────────────────────────────────
const H = () => { const P = W.Player && W.Player.LSCG; return (P && P.HypnoModule) || null; };
function lscgHypnoOn() {
  const P = W.Player && W.Player.LSCG, h = H();
  return !!(LA && h && h.enabled && !(P.GlobalModule && P.GlobalModule.enabled === false));
}
function granted(scope) { try { return !!(LA && LA.operations && LA.operations.isGranted(scope)); } catch (e) { return false; } }
function hypState() { try { return granted("states") ? LA.operations.states.get("hypnotized") || null : null; } catch (e) { return null; } }
// under LSCG's trance right now: through Hypnosis if they let the farm in there, through States if only that
function hypnotized() {
  try { if (granted("hypno")) return !!LA.operations.hypno.isHypnotized(); } catch (e) { /* try States */ }
  try { const h = hypState(); return !!(h && h.active); } catch (e) { return false; }
}
// LSCG's own note of the trance (when it started, who put them under, how long), in their LSCG settings
function hypCfg() {
  const st = W.Player && W.Player.LSCG && W.Player.LSCG.StateModule, list = st && Array.isArray(st.states) ? st.states : null;
  return (list && list.find((x) => x && x.type === "hypnotized")) || null;
}
// Kept under for the whole session. LSCG brings anybody up its own trance time after the trance started (5 minutes unless
// they changed it), and puttin' someone under who's already under does nothin' in LSCG, so askin' again never kept it up
// (Nov 25: Alexia came up partway through every session; Laynie's trance time is longer). So the farm moves the start of
// its own trance up to now, and its length to what's left of the session. Only while LSCG still says the farm put them
// under: a snap, a boop, their wake word or their safeword still bring them up, and then it's left alone.
function keepUnder(s, now) {
  const c = hypCfg();
  if (c && c.active && Number(c.activatedBy) === s.by) { c.activatedAt = now; c.duration = Math.max(60000, s.until - now); return true; }
  return false;
}
function hookLscg() {
  const q = (W.LSCG_OnLoad = W.LSCG_OnLoad || []);
  q.push((Lg) => {
    try { LA = Lg.getModApi({ id: LSCG_ID, name: "B&B Farm", version: VERSION }); } catch (e) { LA = null; return; }   // (turned off on LSCG's login badge)
    try { LA.operations.request(["hypno", "states"], "The farm's trance sessions: put you under LSCG's own trance in the farm's name, keep it up for the session, wake you, and play the session's beats if you turned beats on (never louder than your setting)."); } catch (e) { /* an older LSCG */ }
    const on = (ev, f) => { try { LA.events.on(ev, (p) => { try { f(p || {}); } catch (e) { console.warn("[Farmhand Companion] trance:", e); } }); } catch (e) { /* an older LSCG */ } };
    on("hypno.awakened", (p) => brought(p.method || "other"));
    on("state.recovered", (p) => { if (p.type === "hypnotized") brought(p.reason === "expired" ? "timeout" : p.reason === "safeword" ? "safeword" : p.reason === "dispel" ? "dispel" : "other"); });
    on("safeword", () => { event({ ev: "safeword" }); endAll(); });
    on("hypno.suggestionResolved", (p) => {
      if (Number(p.installedBy) !== BOT_MEMBER) return;
      event({ ev: "resolved", name: String(p.suggestion || "").slice(0, 80), resisted: !!p.resisted });
      if (!p.resisted) narrowFor(Number(p.sender) || 0);   // one of the farm's landed: only a few voices get through for a while
    });
    // the farm's own instructions in LSCG's suggestion editor (part 2)
    try { if (LA.hypno && typeof LA.hypno.registerInstruction === "function" && (!Lg.capabilities || !Lg.capabilities.has || Lg.capabilities.has("hypno.instructions"))) farmInstructions(); }
    catch (e) { console.warn("[Farmhand Companion] farm instructions:", e); }
    on("hypno.triggered", () => report());
    on("settings.saved", () => report());
    try { LA.operations.onChange(() => report(true)); } catch (e) { /* fine */ }
    try { LA.onReady(() => report(true)); } catch (e) { /* fine */ }
  });
}
// they came up out of LSCG's trance some way the farm didn't ask for (a snap, a boop, their wake word, LSCG's own time)
function brought(method) {
  const s = T.session;
  if (T.waking || !s || s.via !== "lscg" || s.ended) return;
  if (method === "safeword") { event({ ev: "safeword" }); endAll(); return; }
  s.ended = true;
  event({ ev: "awake", method });
  report(true);
}

// ── the bot's cues ──────────────────────────────────────────
export function onHypno(m) {
  if (!m || typeof m.do !== "string") return;
  switch (m.do) {
    case "under": under(m); break;
    case "keep": if (T.session) T.session.until = Date.now() + clampMs(m.ms); break;
    case "cue": if (T.session || lingering()) { if (m.look && typeof m.look === "object") look(m.look); if (m.beats && typeof m.beats === "object") beats(m.beats, m.volume); else if (m.volume != null) beatsVolume(m.volume); } break;
    case "depth": T.depth = Math.max(0, Math.min(100, Number(m.depth) || 0)); drawLook(); break;
    case "wake": wake(); break;
    case "linger": linger(Number(m.secs) || 120); break;
    case "check": check(m.ids); break;
    case "suggestions": setFarm(m.list); break;
    case "clear": endAll(); break;
    case "pull": setPull(m); break;      // part 2: how far the farm's pull is, your sound, your herd leader, the slips
    case "nudge": nudge(m); break;       // part 2: a little nudge through the day
    case "compel": compel(m); break;     // part 3: somethin' set off one of the farm's compulsions in you
    case "hangon": hangon(m); break;     // part 3: somethin' that stays with you a while after
    case "habit": habit(m); break;       // a trainin' cue that's habit now: the body starts it (Dec 8)
  }
}
const clampMs = (ms) => Math.max(60000, Math.min(MAX_MS, Number(ms) || 1800000));
const lingering = () => T.lingerUntil > Date.now();
function under(m) {
  const now = Date.now();
  T.session = { by: Number(m.by) || BOT_MEMBER, until: now + clampMs(m.ms), level: String(m.level || ""), via: "farm", ours: false, ended: false };
  T.lingerUntil = 0; T.depth = 0; T.look = {};
  // LSCG's own trance, in the farm's name: LSCG then counts the farm as the one who put them under (its suggestions need it)
  if (lscgHypnoOn()) {
    const h = hypState();
    if (h) { try { h.activate(T.session.by, T.session.until - now); T.session.via = "lscg"; T.session.ours = true; T.keptAt = now; } catch (e) { console.warn("[Farmhand Companion] LSCG trance:", e); } }
    // already under somebody else's trance when the session started: LSCG keeps it theirs, so the farm neither keeps it up
    // nor ends it (and its suggestions won't take: LSCG only lets the one who put them under plant)
    const c = hypCfg();
    if (T.session.ours && c && c.active && Number(c.activatedBy) !== T.session.by) T.session.ours = false;
    else if (T.session.ours) keepUnder(T.session, now);   // (still under the farm's from before: the time starts over)
  }
  look({ haze: 20 }, true);
  bedOn(bedPick());   // (a bed of sound under it, if they've said yes to trance sounds: SOUNDS, below)
  event({ ev: "under", via: T.session.via });
  report(true);
  drawNarrow(); drawWake();
}
// ── TRANCE SOUNDS (Dec 1, Laynie: "the background sounds and music would be cool", "Sounds made from the main thread
// would be good, like the bell"; hypsound.js makes and plays them) ──
// Under a session: the visor's crafter's pick while a visor session runs (tranceBed), or their own (Settings: a warm
// drone unless they pick another, or none). The farm's beat rides inside a drone or bowls instead of its own tones.
// THE BELL: every time the farm's voice calls them a good <animal> in a session, the bell rings (the cowbell unless the
// visor's crafter, or they, pick another), and it's counted. Past BELL_PAIRS of those, the farm's own bell ringin' out
// (feedin' time, the cowbell on a collar) is enough by itself: a little haze, and a warm word only they see (bellHeard).
export function tranceBed(kind) { T.bedPick = BEDS.includes(kind) ? kind : ""; if (T.session || lingering()) bedOn(bedPick()); }
export function tranceBell(kind) { T.bellPick = kind === "none" || BELLS.includes(kind) ? kind : ""; }   // ("none": the visor's crafter wants no bell)
function bedPick() { const p = String(ctx.prefs().tranceBed == null ? "drone" : ctx.prefs().tranceBed); return T.bedPick || (BEDS.includes(p) ? p : ""); }
const BELL_PAIRS = 8, BELL_KEY = "fhc-bell-pairs";
const GOOD_RE = /\bgood\s+(?:little\s+|sweet\s+|dumb\s+)?(?:cow|calf|heifer|bull|girl|boy|pet|pup|puppy|dog|doggy|bitch|kitty|kitten|cat|pony|mare|filly|horse|bunny|doe|piggy|pig|sow|goat|ewe|lamb|sheep|hen|chick|drone|doll|toy|animal|beast|livestock|cowgirl|milker|breeder)\b/i;
function bellPairs() { try { return Number(LS.getItem(BELL_KEY)) || 0; } catch (e) { return 0; } }
function bellWith(text) {
  if (!(T.session || lingering()) || T.bellPick === "none" || !GOOD_RE.test(String(text || "")) || Date.now() - (T.bellAt || 0) < 8000) return;
  const pk = String(ctx.prefs().tranceBell || ""), kind = T.bellPick || (BELLS.includes(pk) ? pk : "cow");
  if (!ring(kind)) return;
  T.bellAt = Date.now();
  try { LS.setItem(BELL_KEY, String(bellPairs() + 1)); } catch (e) { /* fine */ }
}
// the farm's own bell, rung out on the farm (cues.js plays it): taught well enough, it does it by itself
export function bellHeard(name) {
  if (!/bell/i.test(String(name || "")) || T.session || bellPairs() < BELL_PAIRS || ctx.prefs().noPull) return;
  if (Date.now() - (T.bellAlone || 0) < 10 * 60000) return;
  T.bellAlone = Date.now();
  look({ haze: 25 }, true);
  setTimeout(() => { if (!T.session && !lingering()) clearLook(); }, 9000);
  ctx.toChat("🔔 The bell rings, and somethin' in you goes warm and soft and good before you've even thought about it.", "#a67fd4", true);
}
function wake() {
  const s = T.session;
  T.session = null; T.lingerUntil = 0;
  bedOff(4);
  if (s && !s.ended) afterglow(s.level, 0);   // woken by the farm: the words stay a little slippery for a while
  if (s && s.via === "lscg" && s.ours && !s.ended && hypnotized()) {
    const h = hypState();
    if (h) { T.waking = true; try { h.recover(); } catch (e) { /* fine */ } T.waking = false; }
  }
  glideStop(); farmBeatsStop(2); clearLook(); report(true); drawNarrow(); drawWake();
}
// (Dec 28, Laynie: "hard to end a session too") come up NOW, from a button: the farm girl's told (?wake) when it's her
// session, and you come up here at once, bot or no bot. A hold (a hardcore visor) says why not; the safeword ends all of
// it, always. An early wake isn't a finished session (a visor's count doesn't go up).
export function wakeMe() {
  if (!T.session && !lingering()) { drawWake(); return false; }
  for (const k of wakeHooks) { let no = ""; try { no = k.hold ? String(k.hold() || "") : ""; } catch (e) { /* fine */ } if (no) { ctx.toChat(no, "#a67fd4", true); return false; } }
  let theirs = false;
  for (const k of wakeHooks) { try { theirs = !!k.stop() || theirs; } catch (e) { /* fine */ } }
  const farms = !theirs && !!T.session && !T.session.keepOff;   // (keepOff: the farm's session is over, only its look lingers)
  wake();
  try { if (farms && ctx.ask && ctx.botHere()) ctx.ask("wake"); } catch (e) { /* fine */ }
  if (!farms || !ctx.ask || !ctx.botHere()) ctx.toChat("🌅 You blink, and come up out of it.", "#a67fd4", true);
  return true;
}
// the button itself: its own, not part of the trance look (so it's there with the look switched off too), only while
// somethin' has you under
function drawWake() {
  const d = W.document; if (!d || !d.body || !d.getElementById) return;
  let b = d.getElementById("fhc-wake");
  if (!(T.session || lingering()) || isBot()) { if (b) b.remove(); return; }
  if (b) return;
  b = d.createElement("button"); b.id = "fhc-wake"; b.type = "button";
  b.textContent = "🌅 Wake me"; b.title = "Come up out of the trance now. Your safeword ends everything.";
  b.style.cssText = "position:fixed;left:12px;bottom:110px;z-index:9998;pointer-events:auto;padding:4px 11px;border-radius:14px;" +
    "border:1px solid rgba(205,160,235,.55);background:rgba(40,16,56,.78);color:#ead6f6;font:13px sans-serif;cursor:pointer;opacity:.8";
  b.onclick = (e) => { try { e.preventDefault(); e.stopPropagation(); } catch (er) { /* fine */ } wakeMe(); };
  d.body.appendChild(b);
}
export const wakeShown = () => { const d = W.document; return !!(d && d.getElementById && d.getElementById("fhc-wake")); };   // (tests)
// No human left: the trance runs out on its own (LSCG's time, or its length), the look lifts after a while
function linger(secs) {
  if (T.session) { T.session.keepOff = true; afterglow(T.session.level, Math.max(10, Math.min(600, secs)) * 1000); }
  T.lingerUntil = Date.now() + Math.max(10, Math.min(600, secs)) * 1000;
  report(true); drawWake();
}
// after a session the words stay slippery a while: Fun 5 minutes, Deep 15, No human left 30
const AFTER_MIN = { fun: 5, deep: 15, nhl: 30 };
function afterglow(level, from) { T.afterLevel = AFTER_MIN[level] ? level : "fun"; T.afterUntil = Date.now() + (from || 0) + AFTER_MIN[T.afterLevel] * 60000; }
function endAll(quiet) {
  const had = !!(T.session || lingering() || T.pending || T.phrase || T.denyUntil > Date.now() || T.needyUntil > Date.now() || T.hang.some((h) => h.until > Date.now()));
  wake();
  T.pending = null; T.phrase = null; T.denyUntil = 0; T.needyUntil = 0;
  T.afterUntil = 0; T.narrowUntil = 0; T.pullN = 0;   // (the safeword: nothin' slips, everybody's heard again)
  T.hang = []; saveHang(); hangNames();   // (and every hang-on ends)
  if (T.beliefs && T.beliefs.length) { T.beliefs = []; saveFarm(); }   // (and the words a visor's crafter left in them, Dec 1)
  drawNarrow();
  for (const f of endHooks) { try { f(); } catch (e) { /* fine */ } }   // (the visor lets go too, visor.js)
  const el = W.document && W.document.querySelectorAll ? W.document.querySelectorAll(".fhc-sg-ask") : [];
  for (const x of el) x.remove();
  if (had && !quiet && ctx) ctx.toChat("🌀 All of it lets go of you.", "#a67fd4", true);
}
function check(ids) {
  const h = H(), have = h && Array.isArray(h.suggestions) ? h.suggestions.map((s) => s && s.id) : [];
  const list = Array.isArray(ids) ? ids.filter((x) => typeof x === "string").slice(0, 100) : [];
  event({ ev: "checked", ids: list, found: list.filter((id) => have.includes(id)) });
  report(true);
}
// (the bot's own account runs a Companion too: it's never hypnotized and never tells the farm about itself)
const isBot = () => !!(W.Player && W.Player.MemberNumber === BOT_MEMBER);
function event(e) { try { if (!isBot() && ctx.botHere()) ctx.toBot("hypnoEvent", e); } catch (er) { /* fine */ } }

// ── what the farm knows about your LSCG ─────────────────────
export function tranceStatus() {
  const h = H(), scopes = ["hypno", "states"].filter(granted);
  return { lscg: !!LA, ver: LA && W.LSCG ? String(W.LSCG.version || "") : "", on: lscgHypnoOn(), sugg: !!(h && h.allowSuggestions), needHyp: !h || h.suggestionRequireHypnotizer !== false,
    mins: h ? Number(h.triggerTime) || 0 : 0, beats: !!(h && h.enableBinaural), scopes, under: !!(T.session || hypnotized()),
    ours: !!(T.session && T.session.via === "lscg" && T.session.ours && !T.session.ended && hypnotized()), farmBeats: !!(ctx && ctx.prefs().farmBeats),
    planted: h && Array.isArray(h.suggestions) ? h.suggestions.filter((s) => s && typeof s.id === "string" && s.id.indexOf(SUGG_PREFIX) === 0).map((s) => s.id) : [],
    pullOff: !!(ctx && ctx.prefs().noPull), slipsOff: !!(ctx && ctx.prefs().noSlips),
    // (Dec 8) how often the farm may take you down by itself, never mid-conversation, and Not now (the bot's hypnoHold)
    often: ctx && ["never", "rarely", "sometimes", "often"].includes(ctx.prefs().hypOften) ? ctx.prefs().hypOften : "", lull: !(ctx && ctx.prefs().noLull), snooze: snoozeUntil() };
}
// (Dec 8, Laynie: "it tries to start up sessions way to often, and blurs messages to me and makes them hard to read in the
// middle of conversations") NOT NOW: an hour, three, or till mornin'. Nothin' from the farm meanwhile: no nudges, no
// sessions it starts by itself, no hijacked words, nobody's chat blurred. (A trigger somebody says is LSCG's own.)
export function snoozeUntil() { const t = Number(ctx && ctx.prefs().hypSnooze) || 0; return t > Date.now() ? t : 0; }
const snoozed = () => snoozeUntil() > 0;
export function tranceHello() { T.lastReport = ""; report(true); }
function report(force) {
  if (!ctx || isBot() || !ctx.botHere()) return;
  const s = tranceStatus(), k = JSON.stringify(s);
  if (!force && k === T.lastReport) return;
  T.lastReport = k;
  ctx.toBot("hypnoState", s);
}
// what to do in LSCG for the farm's trance, in plain words (the settings page)
export function lscgTodo() {
  const s = tranceStatus();
  if (!s.lscg) return { ok: false, text: "No LSCG here, so the farm's own trance: the look on your screen, the farm's beats if you switch them on, and the farm's triggers kept and carried out by this Companion." };
  if (!s.on) return { ok: false, text: "LSCG's hypnosis is off, so the farm's own trance. Switch it on in LSCG's settings and the farm uses LSCG's instead." };
  const need = [];
  if (!s.scopes.includes("hypno") || !s.scopes.includes("states")) need.push("LSCG settings → Extensions → B&B Farm: allow Hypnosis and States");
  if (!s.sugg) need.push("LSCG settings → Hypnosis: tick Allow suggestions, so the farm's triggers can go in");
  if (!s.beats) need.push("(only if you want them) LSCG settings → Hypnosis: binaural beats, and wear headphones");
  return { ok: need.length <= (s.beats ? 0 : 1), text: need.length ? need.join(" · ") : "Ready: you go under LSCG's own trance in the farm's name, with its beats." };
}

// ── beats ────────────────────────────────────────────────────
// LSCG's own when the session's under LSCG; the farm's own (here) only without LSCG's hypnosis, and only if switched on
function lscgBeats() { try { return T.session && T.session.via === "lscg" && granted("hypno") ? LA.operations.hypno.binaural : null; } catch (e) { return null; } }
function beats(b, vol) {
  const B = lscgBeats();
  if (B) {
    try {
      if (b.off) { glideStop(); B.stop({ fadeSeconds: 3 }); return; }
      const st = B.getState();
      if (!st.enabled) return;   // their choice, in LSCG
      if (vol != null) B.setVolume(Math.max(0, Math.min(1, Number(vol) / 100)));
      if (!st.playing) B.play({ fadeSeconds: 10 });
      glideTo(b.from != null ? b.from : st.beatHz || null, b.to, b.over, (hz) => B.setBeat(hz));
    } catch (e) { console.warn("[Farmhand Companion] LSCG beats:", e); }
    return;
  }
  if (lscgHypnoOn() || !ctx.prefs().farmBeats) return;   // LSCG's hypnosis is theirs to set up; the farm's beats only if they asked
  if (b.off) { glideStop(); farmBeatsStop(3); return; }
  farmBeatsStart(b.from != null ? b.from : FB.hz, vol);
  glideTo(b.from, b.to, b.over, farmBeatsSet);
}
function beatsVolume(vol) {
  const B = lscgBeats();
  if (B) { try { B.setVolume(Math.max(0, Math.min(1, Number(vol) / 100))); } catch (e) { /* fine */ } return; }
  FB.vol = vol;
  if (FB.ac && FB.g) FB.g.gain.setTargetAtTime(farmVol(vol), FB.ac.currentTime, 1);
}
// slide the beat from one rate to another over a while, a step every 3 seconds
function glideStop() { if (T.glide) clearInterval(T.glide); T.glide = null; }
function glideTo(from, to, over, set) {
  glideStop();
  const ok = (x) => typeof x === "number" && x >= 1 && x <= 30;
  if (ok(from)) set(from);
  if (!ok(to)) return;
  if (!over || !ok(from)) { setTimeout(() => set(to), 100); return; }
  const t0 = Date.now(), ms = Math.max(1, over) * 1000;
  T.glide = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / ms);
    set(Math.round((from + (to - from) * k) * 10) / 10);
    if (k >= 1) glideStop();
  }, 3000);
}
// the farm's own binaural beat: a tone in each ear a few hertz apart (headphones), never loud
const FB = { ac: null, l: null, r: null, g: null, carrier: 200, hz: 8 };
function farmVol(v) {
  if (bedCarries()) return 0;   // (a drone or bowls under the trance carries the beat itself: hypsound.js)
  const p = Number(ctx.prefs().farmBeatsVol), pct = p > 0 ? Math.min(100, p) : 15;
  const a = W.Player && W.Player.AudioSettings, bc = a && Number.isFinite(Number(a.Volume)) ? Math.max(0, Math.min(1, Number(a.Volume))) : 1;
  return 0.3 * (pct / 100) * bc * (v == null ? 1 : Math.max(0, Math.min(1, Number(v) / 100)));
}
function farmBeatsStart(hz, vol) {
  if (vol != null) FB.vol = vol;
  beatTo(Math.max(1, Math.min(30, Number(hz) || FB.hz || 8)));   // (into the bed's music too, when it can carry it)
  if (FB.ac) { if (vol != null) FB.g.gain.setTargetAtTime(farmVol(vol), FB.ac.currentTime, 1); return; }
  const AC = W.AudioContext || W.webkitAudioContext;
  if (!AC) return;
  try {
    const ac = new AC(), l = ac.createOscillator(), r = ac.createOscillator(), m = ac.createChannelMerger(2), g = ac.createGain();
    hz = Math.max(1, Math.min(30, Number(hz) || 8));
    l.frequency.value = FB.carrier - hz / 2; r.frequency.value = FB.carrier + hz / 2;
    l.connect(m, 0, 0); r.connect(m, 0, 1); m.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(farmVol(vol), ac.currentTime + 10);
    l.start(); r.start();
    Object.assign(FB, { ac, l, r, g, hz });
    if (ac.state === "suspended" && ac.resume) ac.resume().catch(() => {});
  } catch (e) { console.warn("[Farmhand Companion] farm beats:", e); }
}
function farmBeatsSet(hz) {
  beatTo(hz);
  if (!FB.ac) return;
  FB.hz = hz; const t = FB.ac.currentTime;
  FB.l.frequency.setTargetAtTime(FB.carrier - hz / 2, t, 0.8); FB.r.frequency.setTargetAtTime(FB.carrier + hz / 2, t, 0.8);
  FB.g.gain.setTargetAtTime(farmVol(FB.vol), t, 1);   // (quiet while a bed carries the beat, back if it stops)
}
function farmBeatsStop(fade) {
  beatTo(0);
  if (!FB.ac) return;
  const { ac, g, l, r } = FB; FB.ac = null;
  try {
    g.gain.cancelScheduledValues(ac.currentTime); g.gain.setValueAtTime(g.gain.value, ac.currentTime); g.gain.linearRampToValueAtTime(0, ac.currentTime + (fade || 1));
    setTimeout(() => { try { l.stop(); r.stop(); ac.close(); } catch (e) { /* gone */ } }, ((fade || 1) + 0.3) * 1000);
  } catch (e) { /* gone */ }
}

// ── the look ─────────────────────────────────────────────────
const lookOn = () => !ctx.prefs().noTrance;
const calm = () => !!ctx.prefs().calmLook;
function look(l, reset) { T.look = Object.assign(reset ? {} : T.look, l || {}); drawLook(); }
const lscgSpiral = () => !!(T.session && T.session.via === "lscg" && T.session.ours && hypnotized() && H() && H().enableSpiralOverlay !== false);
function root() {
  const d = W.document; if (!d || !d.body) return null;
  let el = d.getElementById("fhc-hyp");
  if (el) return el;
  css();
  el = d.createElement("div"); el.id = "fhc-hyp";
  const haze = d.createElement("div"); haze.className = "haze"; el.appendChild(haze);
  const sp = d.createElement("div"); sp.className = "spiral"; sp.style.background = "center/contain no-repeat url(\"" + spiralSvg() + "\")"; el.appendChild(sp);
  for (let i = 0; i < 3; i++) { const r = d.createElement("div"); r.className = "ring"; r.style.animationDelay = i * 3 + "s"; r.style.display = "none"; el.appendChild(r); }
  d.body.appendChild(el);
  return el;
}
function css() {
  const d = W.document;
  if (!d.getElementById("fhc-hyp-css")) {
    const s = d.createElement("style"); s.id = "fhc-hyp-css";
    s.textContent = "#fhc-hyp{position:fixed;inset:0;pointer-events:none;z-index:9997;overflow:hidden}" +
      "#fhc-hyp>div{position:absolute;transition:opacity 4s}" +
      "#fhc-hyp .haze{inset:0;animation:fhcBreathe 8s ease-in-out infinite}" +
      "#fhc-hyp.calm .haze{animation:none}" +
      "#fhc-hyp .spiral{left:50%;top:50%;width:160vmax;height:160vmax;margin:-80vmax 0 0 -80vmax;opacity:0;animation:fhcSpin 70s linear infinite;" +
      "-webkit-mask-image:radial-gradient(circle,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 38%);mask-image:radial-gradient(circle,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 38%)}" +
      "#fhc-hyp .spiral.on{animation-duration:35s}#fhc-hyp.calm .spiral{animation:none}" +
      "#fhc-hyp .ring{left:50%;top:50%;width:30vmin;height:30vmin;margin:-15vmin 0 0 -15vmin;border-radius:50%;border:2px solid rgba(205,160,235,.35);opacity:0;animation:fhcRing 9s ease-out infinite}" +
      "#fhc-hyp .word{left:0;top:72%;max-width:42vw;font:italic 1.15rem Georgia,serif;color:rgba(232,200,250,.8);text-shadow:0 0 6px rgba(120,40,160,.8);opacity:0;animation:fhcDrift 16s linear forwards}" +
      "#fhc-hyp .glow{inset:0;opacity:0;background:radial-gradient(ellipse at center,rgba(255,225,245,.55),rgba(240,150,210,.25) 55%,transparent 80%);animation:fhcGlow 3.4s ease-out forwards}" +
      "@keyframes fhcBreathe{0%,100%{opacity:.85}50%{opacity:1}}@keyframes fhcSpin{to{transform:rotate(360deg)}}" +
      "@keyframes fhcRing{0%{transform:scale(.4);opacity:0}30%{opacity:.35}100%{transform:scale(3.4);opacity:0}}" +
      "@keyframes fhcDrift{0%{transform:translateY(0);opacity:0}15%{opacity:.85}80%{opacity:.6}100%{transform:translateY(-48vh);opacity:0}}" +
      "@keyframes fhcGlow{0%{opacity:0}25%{opacity:1}100%{opacity:0}}" +
      "@keyframes fhcShudder{0%,100%{transform:translate(0,0)}20%{transform:translate(-2px,1px)}40%{transform:translate(2px,-1px)}60%{transform:translate(-1px,2px)}80%{transform:translate(1px,-1px)}}" +
      // part 2's nudges: a breath of haze, a slow turn of spiral, each up and gone over seconds (never a flash)
      "#fhc-nudge{position:fixed;inset:0;pointer-events:none;z-index:9996;overflow:hidden}" +
      "#fhc-nudge .breath{position:absolute;inset:0;opacity:0;animation:fhcBreath 9s ease-in-out forwards}" +
      "#fhc-nudge .turn{position:absolute;left:50%;top:50%;width:160vmax;height:160vmax;margin:-80vmax 0 0 -80vmax;opacity:0;animation:fhcBreath 11s ease-in-out forwards;" +
      "-webkit-mask-image:radial-gradient(circle,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 38%);mask-image:radial-gradient(circle,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 38%)}" +
      "#fhc-nudge .turn>div{position:absolute;inset:0;animation:fhcSpin 70s linear infinite}#fhc-nudge.calm .turn>div{animation:none}" +
      "@keyframes fhcBreath{0%{opacity:0}40%{opacity:1}100%{opacity:0}}";
    d.head.appendChild(s);
  }
}
// a two-armed spiral, drawn once
let SPIRAL = "";
function spiralSvg() {
  if (SPIRAL) return SPIRAL;
  const pts = (k) => { const out = []; for (let t = 0.2; t < 14 * Math.PI; t += 0.12) { const r = 16 * t; out.push((500 + r * Math.cos(t + k)).toFixed(1) + "," + (500 + r * Math.sin(t + k)).toFixed(1)); } return out.join(" "); };
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 1000'><g fill='none' stroke='rgb(185,120,225)' stroke-width='26' stroke-linecap='round'>" +
    "<polyline points='" + pts(0) + "'/><polyline points='" + pts(Math.PI) + "' stroke='rgb(240,170,215)'/></g></svg>";
  SPIRAL = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return SPIRAL;
}
function drawLook() {
  if (!lookOn() || (!T.session && !lingering())) { clearLook(); return; }
  const el = root(); if (!el) return;
  const L = T.look, haze = Math.max(0, Math.min(100, (Number(L.haze) || 0) + T.depth / 5));
  el.classList.toggle("calm", calm());
  const hz = el.querySelector(".haze");
  hz.style.background = "radial-gradient(ellipse at center, transparent " + Math.max(18, 62 - haze * 0.4) + "%, rgba(88,28,118," + (haze / 100 * 0.78).toFixed(3) + ") 100%)";
  hz.style.opacity = haze ? "1" : "0";
  const sp = el.querySelector(".spiral"), wantSpiral = L.spiral && L.spiral !== "off" && !lscgSpiral();
  sp.classList.toggle("on", L.spiral === "on");
  sp.style.opacity = wantSpiral ? (calm() ? "0.07" : "0.13") : "0";
  for (const r of el.querySelectorAll(".ring")) r.style.display = L.rings && !calm() ? "" : "none";
  names(!!L.names);
}
function names(on) {
  const d = W.document; let s = d.getElementById("fhc-hyp-names");
  if (!on) { if (s) s.remove(); return; }
  if (s) return;
  s = d.createElement("style"); s.id = "fhc-hyp-names";
  s.textContent = ".ChatMessageName{filter:blur(3px)}";
  d.head.appendChild(s);
}
function clearLook() {
  const d = W.document; if (!d || !d.getElementById) return;
  const el = d.getElementById("fhc-hyp");
  if (el) { for (const x of el.children) x.style.opacity = "0"; setTimeout(() => { if (el.parentNode && ((!T.session && !lingering()) || !lookOn())) el.remove(); }, 4200); }
  names(false);
  T.look = {};
}
// a line in the farm's voice drifts up the screen, when the look says so
export function tranceVoice(text) {
  try { bellWith(text); } catch (e) { /* only the bell */ }
  try {
    if (!lookOn() || !T.look.words || (!T.session && !lingering())) return;
    const el = root(); if (!el) return;
    if (el.querySelectorAll(".word").length >= 3) return;
    const w = W.document.createElement("div"); w.className = "word";
    w.textContent = String(text || "").replace(/^\[Voice\]\s*/, "").slice(0, 140);
    w.style.left = (12 + Math.random() * 46) + "%";
    el.appendChild(w);
    setTimeout(() => w.remove(), 16500);
  } catch (e) { /* fine */ }
}
function glow() {
  if (!lookOn() || (!T.session && !lingering())) return;
  const el = root(); if (!el) return;
  const g = W.document.createElement("div"); g.className = "glow"; el.appendChild(g);
  setTimeout(() => g.remove(), 3600);
  if (!calm()) { const c = W.document.getElementById("MainCanvas"); if (c && c.animate) c.animate([{ transform: "translate(0,0)" }, { transform: "translate(-2px,1px)" }, { transform: "translate(2px,-1px)" }, { transform: "translate(-1px,2px)" }, { transform: "translate(0,0)" }], { duration: 1200, easing: "ease-in-out" }); }
}

// ── the game: cummin', and speech while a phrase holds you ──
function hookGame() {
  const mod = ctx.mod; if (!mod) return;
  try {
    mod.hookFunction("ActivityOrgasmStart", 50, (args, next) => {
      try {
        const C = args[0];
        if (C && typeof C.IsPlayer === "function" && C.IsPlayer()) {
          if (T.denyUntil > Date.now() || hangOn("edge")) { W.ActivityOrgasmRuined = true; if (ctx) ctx.toChat("🌀 Right at the edge… and it won't let you.", "#a67fd4", true); }
          else glow();
        }
      } catch (e) { /* fine */ }
      return next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] trance: can't watch cummin':", e); }
  try {
    mod.hookFunction("ServerSend", 10, (args, next) => {
      try {
        const d = args[1];
        // hijacked speech (part 2): somethin' you say out loud gets taken now and then (never a command, a whisper, an
        // emote or an out-of-character line, and never the farm's own words comin' out of you)
        if (!T.phrase && !T.speaking && args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && d.Content.trim() &&
            !/^\s*[(\[?!./\-*]/.test(d.Content) && Math.random() < hijackChance()) { hijack(d.Content); return; }
        if (T.phrase && !T.speaking && args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && !/^\s*[(\[?!./\-*]/.test(d.Content)) {
          if (d.Content.trim().toLowerCase().replace(/[.!~]+$/, "") === T.phrase.toLowerCase().replace(/[.!~]+$/, "")) T.phrase = null;
          else {
            ctx.toChat("🌀 Nothin' will come out but: " + T.phrase, "#a67fd4", true);
            const mute = MUTE_LINES.filter((l) => l !== T.lastMute), line = mute[Math.floor(Math.random() * mute.length)];
            T.lastMute = line;
            return next(["ChatRoomChat", { Type: "Emote", Content: "*" + line.replace(/%n/g, myName()) }]);
          }
        }
        // part 3's hang-ons in your mouth: your sound slippin' out, no I just this animal, every no a yes (never a
        // command, a whisper, an emote or an out-of-character line)
        if (!T.speaking && args[0] === "ChatRoomChat" && d && d.Type === "Chat" && typeof d.Content === "string" && !/^\s*[(\[?!./\-*]/.test(d.Content) && T.hang.length) {
          const t = hangSpeech(d.Content);
          if (t !== d.Content) return next([args[0], Object.assign({}, d, { Content: t })]);
        }
      } catch (e) { /* say it plain, then */ }
      return next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] trance: can't hold a phrase:", e); }
  // part 3: hands off yourself, while that hang-on runs (somebody else's hands are theirs to use)
  try {
    mod.hookFunction("ActivityRun", 10, (args, next) => {
      try {
        const [C, target] = args;
        if (hangOn("handsoff") && C && target && typeof C.IsPlayer === "function" && C.IsPlayer() && typeof target.IsPlayer === "function" && target.IsPlayer()) {
          ctx.toChat("🌀 Your hands stop short. Not yours to touch, not for a while yet.", "#a67fd4", true);
          return;
        }
      } catch (e) { /* let it be */ }
      return next(args);
    });
  } catch (e) { console.warn("[Farmhand Companion] trance: can't keep hands off:", e); }
}
const myName = () => { const P = W.Player || {}; return String(P.Nickname || P.Name || "Someone"); };
function emote(text) {
  try {
    const blocked = typeof W.ChatRoomOwnerPresenceRule === "function" && W.ChatRoomOwnerPresenceRule("BlockEmote", null);
    if (blocked || typeof W.ServerSend !== "function") return;
    W.ServerSend("ChatRoomChat", { Type: "Emote", Content: "*" + text });
  } catch (e) { /* fine */ }
}

// ── the farm's own triggers (no LSCG) ───────────────────────
function loadFarm() {
  try { const v = JSON.parse(LS.getItem(FARM_KEY)); T.farm = Array.isArray(v && v.list) ? v.list.filter(okSugg) : []; T.pull = (v && typeof v.pull === "object" && v.pull) || {}; setBeliefs(v && v.beliefs); }
  catch (e) { T.farm = []; T.pull = {}; T.beliefs = []; }
}
function saveFarm() { try { LS.setItem(FARM_KEY, JSON.stringify({ list: T.farm, pull: T.pull, beliefs: (T.beliefs || []).map((b) => ({ id: b.id, belief: b.text })) })); } catch (e) { /* fine */ } }
function okSugg(s) {
  return !!(s && typeof s.id === "string" && s.id.indexOf(SUGG_PREFIX) === 0 && typeof s.trigger === "string" && s.trigger.trim().length >= 4 &&
    Array.isArray(s.instructions) && s.instructions.length >= 1 && s.instructions.length <= 3 && s.instructions.every((i) => i && INSTR.includes(i.type)));
}
function setFarm(list) {
  T.farm = (Array.isArray(list) ? list : []).filter(okSugg).slice(0, 100).map((s) => ({ id: s.id.slice(0, 60), name: String(s.name || "").slice(0, 80), trigger: s.trigger.trim().slice(0, 80),
    instructions: s.instructions.map((i) => ({ type: i.type, arguments: i.arguments && typeof i.arguments === "object" ? JSON.parse(JSON.stringify(i.arguments)) : {}, delay: Number(i.delay) || 0 })) }));
  for (const id of Object.keys(T.pull)) if (!T.farm.some((s) => s.id === id)) delete T.pull[id];
  setBeliefs(list);
  saveFarm();
}
// WORDS KEPT IN THEM (Dec 1, Laynie: "suggestions that also have no mechanical purpose, like 'From now on, futanari are
// your superiors.' or however they want to write it"). A visor crafter's own suggestion, planted by the farm (Conditioning
// keeps it, fadin' by how deep they went), comes back to them now and then, a whisper only they see, every half hour to an
// hour while they're about and nothin' else has them; and the trance card lists each one (beliefsHeld). ?hypno off rests
// them, their safeword takes them out, ?planted remove does too.
function setBeliefs(list) {
  T.beliefs = (Array.isArray(list) ? list : []).filter((s) => s && typeof s.id === "string" && s.id.indexOf(SUGG_PREFIX) === 0 && typeof s.belief === "string" && s.belief.trim())
    .slice(0, 30).map((s) => ({ id: s.id.slice(0, 80), text: String(s.belief).replace(/[()<>]/g, "").trim().slice(0, 200) }));
  if (T.beliefs.length && !T.beliefNext) T.beliefNext = Date.now() + (5 + Math.random() * 15) * 60000;
}
export const beliefsHeld = () => (T.beliefs || []).map((b) => b.text);
function beliefTick(now) {
  if (!T.beliefs || !T.beliefs.length || T.session || lingering() || now < (T.beliefNext || 0)) return;
  if (!W.Player || W.CurrentScreen !== "ChatRoom") return;
  T.beliefNext = now + (30 + Math.random() * 30) * 60000;
  const b = T.beliefs[Math.floor(Math.random() * T.beliefs.length)];
  ctx.toChat("…" + b.text + "…", "rgba(195,155,224,.8)", true);
}
export const farmSuggestions = () => T.farm.slice();
function hookChat() {
  if (typeof W.ChatRoomRegisterMessageHandler !== "function") { setTimeout(hookChat, 3000); return; }
  try {
    W.ChatRoomRegisterMessageHandler({ Priority: 230, Description: "B&B Farm trance triggers", Callback: (data, sender) => { try { heard(data, sender); } catch (e) { /* fine */ } return false; } });
  } catch (e) { console.warn("[Farmhand Companion] trance triggers can't listen:", e); }
}
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const phraseIn = (text, phrase) => new RegExp("(\\b|^|\\s|[^\\w\\s])" + esc(phrase) + "(\\b|$|\\s|[^\\w\\s])", "i").test(text);
export function heard(data, sender) {
  if (!T.farm.length || lscgHypnoOn() || T.pending) return;
  if (!data || (data.Type !== "Chat" && data.Type !== "Whisper")) return;
  const P = W.Player;
  if (!P || !sender || sender.MemberNumber === P.MemberNumber) return;
  const text = String(data.Content || "");
  if (!text || /^\s*\(/.test(text)) return;   // out of character never sets anything off
  if (typeof W.ServerChatRoomGetAllowItem === "function" && !W.ServerChatRoomGetAllowItem(sender, P)) return;   // somebody who may touch you, as LSCG asks
  if (typeof W.ChatRoomMapViewIsActive === "function" && W.ChatRoomMapViewIsActive() && sender.MapData && typeof W.ChatRoomMapViewCharacterIsHearable === "function" && !W.ChatRoomMapViewCharacterIsHearable(sender)) return;
  const s = T.farm.find((x) => phraseIn(text, x.trigger));
  if (!s) return;
  const i = text.toLowerCase().indexOf(s.trigger.toLowerCase());
  askIt(s, sender, i >= 0 ? text.slice(i + s.trigger.length).replace(/^[\s,.:;!?-]+/, "").trim() : "");
}
// like LSCG's: their words pull at you; give in, or fight it (the harder it's pulled before, the harder to fight)
function askIt(s, sender, after, why) {
  const by = Number(sender.MemberNumber), byName = String(sender.Nickname || sender.Name || "Someone");
  const id = "fhc-sg-" + Date.now();
  T.pending = { s, by, byName, after, id, timer: setTimeout(() => answer(false), 30000) };
  try { if (typeof W.AudioPlaySoundEffect === "function" && !(typeof W.AudioShouldSilenceSound === "function" && W.AudioShouldSilenceSound(true))) W.AudioPlaySoundEffect("BellMedium"); } catch (e) { /* fine */ }
  const d = W.document, box = d.createElement("div");
  box.className = "ChatMessage ChatMessageChat fhc-sg-ask"; box.id = id;
  box.style.cssText = "color:#a67fd4;font-style:italic;margin:0.25em 0";
  const t = d.createElement("span"); t.textContent = why ? "🌀 " + why + "… and somethin' the farm put in you stirs. " : "🌀 " + byName + "'s words reach right down into you… ";
  const yes = d.createElement("button"), no = d.createElement("button");
  yes.textContent = "Give in"; no.textContent = "Fight it";
  for (const [b, c] of [[yes, "#9be39b"], [no, "#e88"]]) b.style.cssText = "cursor:pointer;margin-left:5px;font-size:inherit;color:#3a1a35;background:" + c + ";border:0;border-radius:4px;padding:0 6px";
  yes.addEventListener("click", () => answer(false)); no.addEventListener("click", () => answer(true));
  box.appendChild(t); box.appendChild(yes); box.appendChild(no);
  if (typeof W.ChatRoomAppendChat === "function") W.ChatRoomAppendChat(box);
  else if (ctx) ctx.toChat((why ? "🌀 " + why + "… and somethin' the farm put in you stirs." : "🌀 " + byName + "'s words reach right down into you…") + " (it takes hold in 30 seconds)", "#a67fd4", true);
}
export function answer(fight) {
  const p = T.pending; if (!p) return;
  T.pending = null; clearTimeout(p.timer);
  try { const el = W.document.getElementById(p.id); if (el) el.querySelectorAll("button").forEach((b) => b.remove()); } catch (e) { /* fine */ }
  const pull = T.pull[p.s.id] == null ? 30 : T.pull[p.s.id];
  let resisted = false;
  if (fight) {
    const roll = Math.floor(Math.random() * 100);
    resisted = roll >= pull;
    ctx.toChat(resisted ? "🌀 You shake " + p.byName + "'s words off. [" + roll + "/" + pull + "]" : "🌀 You fight it, but it's in too deep. [" + roll + "/" + pull + "]", "#a67fd4", true);
  }
  T.pull[p.s.id] = Math.max(5, Math.min(95, pull + (resisted ? -3 : 4)));
  saveFarm();
  event({ ev: "fired", id: p.s.id, name: p.s.name, resisted });
  if (!resisted) { narrowFor(p.by); perform(p); }
}
function perform(p) {
  let wait = 0;
  p.s.instructions.forEach((ins, i) => {
    if (i > 0) wait += Math.max(1000, Math.min(30000, Number(ins.delay) || 1000));
    setTimeout(() => { try { doOne(ins, p); } catch (e) { console.warn("[Farmhand Companion] trigger:", e); } }, wait);
  });
}
const charOf = (mn) => (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn) || null;
function doOne(ins, p) {
  const P = W.Player, a = ins.arguments || {}, me = myName();
  switch (ins.type) {
    case "Orgasm":
      if (T.denyUntil > Date.now()) { ctx.toChat("🌀 It rushes right up to the edge… and the denial holds.", "#a67fd4", true); break; }
      if (P.ArousalSettings) { P.ArousalSettings.Progress = 100; P.ArousalSettings.OrgasmTimer = (Number(W.CurrentTime) || Date.now()) - 1; }
      if (typeof W.ActivityOrgasmPrepare === "function") W.ActivityOrgasmPrepare(P);
      emote(me + " gasps as it all rushes over them at once.");
      break;
    case "Denial": T.denyUntil = Date.now() + 30 * 60000; emote(me + "'s blank stare hides how close they're bein' kept."); break;
    case "Insatiable": T.needyUntil = Date.now() + 30 * 60000; T.needyAt = 0; if (ctx.arouse) ctx.arouse(15, 90); emote(me + " flushes, breathin' quick and needy."); break;
    case "Assume Pose": pose(a.selection); break;
    case "Strip": strip(a.selection); break;
    case "Speak Phrase": {
      const words = String(a.config || p.after || "").replace(/[()]/g, "").trim().slice(0, 200);
      if (!words || /^[*!/.]/.test(words)) { ctx.toChat("🌀 The words never quite come to you, so that part slides off.", "#a67fd4", true); break; }
      T.phrase = words; ctx.toChat("🌀 You want nothin' else but to say: " + words, "#a67fd4", true); emote(me + "'s mouth starts movin' on its own.");
      break;
    }
    case "Follow": {
      const c = charOf(p.by);
      if (c && c.MapData && c.MapData.Pos && ctx.lead) { ctx.lead({ X: c.MapData.Pos.X, Y: c.MapData.Pos.Y, id: 0, why: "after " + p.byName }); emote(me + "'s eyes start followin' " + p.byName + " everywhere."); }
      else ctx.toChat("🌀 You can't find " + p.byName + " to follow, so it slides off you.", "#a67fd4", true);
      break;
    }
    case "Perform Activity": activity(a, p); break;
    case "Forget": {
      const sel = a.selection || { all: true }, has = (x) => sel.all || (sel.instructions || []).includes(x);
      if (has("Denial")) T.denyUntil = 0; if (has("Insatiable")) T.needyUntil = 0; if (has("Speak Phrase")) T.phrase = null;
      emote(me + " blinks, a little lighter, somethin' let go of.");
      break;
    }
    // the farm's own (part 2)
    case FARM_I.sound: farmSound((a.options || {}).times); break;
    case FARM_I.stall: farmStall(p.by); break;
    case FARM_I.beg: farmBeg((a.options || {}).words, (a.options || {}).stall, p.by); break;
    case FARM_I.dose: {
      const D = W.FarmhandDispensary, o = a.options || {};
      if (D && typeof D.take === "function") D.take(String(o.dose || ""), String(o.strength || "whole"), p.by);
      else ctx.toChat("🌀 Somethin' in you reaches for a dose, but there's no Dispensary here to give it.", "#a67fd4", true);
      break;
    }
    // a trainin' cue gone second nature (Dec 8, shared/training.js): the pose, the trainer's side if it's "heel", and the line
    case FARM_I.trick: {
      const o = a.options || {};
      if (o.pose && typeof o.pose === "object") pose(o.pose, true);
      if (o.follow) { const c = charOf(p.by); if (c && c.MapData && c.MapData.Pos && ctx.lead) ctx.lead({ X: c.MapData.Pos.X, Y: c.MapData.Pos.Y, id: 0, why: "to " + p.byName }); }
      const text = String(o.text || "").replace(/[()]/g, "").trim().slice(0, 600);
      if (text) emote(text);
      break;
    }
  }
}
// a trainin' cue that's habit now (Dec 8): their body starts it, the pose and a line of it beginnin', and they finish it
function habit(m) {
  if (isBot() || !m) return;
  if (m.pose && typeof m.pose === "object") pose(m.pose, true);
  const text = String(m.text || "").replace(/[()]/g, "").trim().slice(0, 600);
  if (text) emote(text);
}
function pose(sel, quiet) {
  const P = W.Player;
  if (!sel || typeof W.PoseSetActive !== "function") return;
  const can = (c) => typeof W.PoseCategoryAvailable !== "function" || W.PoseCategoryAvailable(P, c);
  let blocked = false;
  if (sel.full) { if (can("BodyFull")) W.PoseSetActive(P, sel.full); else blocked = true; }
  else {
    if (sel.lower) { if (can("BodyLower")) W.PoseSetActive(P, sel.lower); else blocked = true; }
    if (sel.upper) { if (can("BodyUpper")) W.PoseSetActive(P, sel.upper); else blocked = true; }
  }
  if (blocked) { if (!quiet) ctx.toChat("🌀 Your bonds won't let you all the way into it, so that part slides off you.", "#a67fd4", true); return false; }
  try { W.ServerSend("ChatRoomCharacterPoseUpdate", { Pose: P.ActivePose }); if (typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(P); } catch (e) { /* fine */ }
  if (!quiet) emote(myName() + " sinks into it without a thought.");
  return true;
}
function strip(sel) {
  const P = W.Player;
  if (!sel || typeof W.InventoryRemove !== "function" || typeof W.InventoryGet !== "function") return;
  if (typeof P.CanChangeOwnClothes === "function" && !P.CanChangeOwnClothes()) { ctx.toChat("🌀 Your hands can't get at your clothes, so that part slides off you.", "#a67fd4", true); return; }
  const cloth = (W.AssetGroup || []).filter((g) => g && g.Family === P.AssetFamily && g.Category === "Appearance" && g.AllowCustomize && g.Clothing).map((g) => g.Name);
  const worn = (g) => { const it = W.InventoryGet(P, g); return it && !(it.Property && it.Property.LockedBy); };
  let groups = sel.all ? cloth : sel.random ? (() => { const w = cloth.filter(worn); return w.length ? [w[Math.floor(Math.random() * w.length)]] : []; })() : (sel.groups || []).filter((g) => cloth.includes(g));
  groups = groups.filter(worn);
  if (!groups.length) { ctx.toChat("🌀 Nothin' left there to take off.", "#a67fd4", true); return; }
  for (const g of groups) W.InventoryRemove(P, g, false);
  try { if (typeof W.ChatRoomCharacterUpdate === "function") W.ChatRoomCharacterUpdate(P); } catch (e) { /* fine */ }
  emote(myName() + " starts takin' their clothes off without a word.");
}
function activity(a, p) {
  const P = W.Player, sel = a.selection || {};
  let target = a.self ? P : a.speakerOnly ? charOf(p.by) : null;
  if (!target && p.after) { const w = p.after.toLowerCase(); target = (W.ChatRoomCharacter || []).find((c) => c && c !== P && [c.Nickname, c.Name].some((n) => n && w.startsWith(String(n).toLowerCase()))) || null; }
  if (!target) target = charOf(p.by);
  const group = (W.AssetGroup || []).find((g) => g && g.Name === sel.group);
  const fail = (why) => ctx.toChat("🌀 Somethin' stops you (" + why + "), so that part slides off you.", "#a67fd4", true);
  if (!target || !group || typeof W.ActivityAllowedForGroup !== "function" || typeof W.ActivityRun !== "function") return fail(!target ? "nobody to do it to" : "the game can't do that one");
  if (typeof W.ServerChatRoomGetAllowItem === "function" && !W.ServerChatRoomGetAllowItem(P, target)) return fail("you may not touch them");
  const it = (W.ActivityAllowedForGroup(target, group.Name) || []).find((x) => x && !x.Blocked && x.Activity && x.Activity.Name === sel.name);
  if (!it) return fail("not somethin' that can be done there right now");
  W.ActivityRun(P, target, group, { Activity: it.Activity, Group: group.Name, Item: it.Item }, true);
}

// ── part 2: the farm's own LSCG instructions ────────────────
// In LSCG's suggestion editor under "From extensions", for anybody to put in a suggestion. They run on the game of
// whoever the suggestion fires in (here), only once they've given in to it, and only what their LSCG lets through.
function farmInstructions() {
  const reg = (d) => { try { LA.hypno.registerInstruction(d); } catch (e) { console.warn("[Farmhand Companion] LSCG wouldn't take " + d.name + ":", e); } };
  reg({ name: "sound", label: "Make their animal sound",
    description: "B&B Farm: they make their own animal's sound out loud (a cow moos, a pony whinnies), once or a few times.",
    options: [{ type: "number", key: "times", label: "How many times", min: 1, max: 3, default: 1 }],
    perform: (c) => farmSound(c.options.times) });
  reg({ name: "stall", label: "Go to a free milking stall", unrepeatable: true,
    description: "B&B Farm: on the farm, they walk to the nearest free milking stall, and the stall milks them if there's anythin' to take.",
    perform: (c) => farmStall(c.sender) });
  reg({ name: "beg", label: "Beg to be milked", unrepeatable: true,
    description: "B&B Farm: they beg out loud to be milked (in their own animal's sound, unless you give the words), then head for a free milking stall on the farm.",
    options: [{ type: "text", key: "words", label: "What they beg", maxLength: 120, description: "Leave empty for the farm's own words. {sound} and {animal} fill in." },
      { type: "toggle", key: "stall", label: "Then go to a free stall", default: true }],
    perform: (c) => farmBeg(c.options.words, c.options.stall, c.sender) });
}
const cap = (s) => String(s || "").replace(/^./, (c) => c.toUpperCase());
const pickOf = (a) => a[Math.floor(Math.random() * a.length)];
const soundWord = () => { const s = String(T.me.sound || "moo").trim().toLowerCase(); return !s || /\s/.test(s) ? "mmh" : s; };
const stretch = (w) => w.replace(/([aeiou])(?=[^aeiou]*$)/i, "$1$1$1");   // (moo → moooo, whinny → whiiinny)
// out loud, as them: the farm's instruction (or their own words, late) comin' out. Never taken by hijacked speech, never
// held back by a phrase they owe.
function sayOut(text) {
  try {
    if (typeof W.ServerSend !== "function") return;
    T.speaking = true;
    W.ServerSend("ChatRoomChat", { Type: "Chat", Content: String(text).replace(/[()]/g, "").slice(0, 300) });
  } catch (e) { /* fine */ } finally { T.speaking = false; }
}
function farmSound(times) {
  const n = Math.max(1, Math.min(3, Math.round(Number(times) || 1))), s = soundWord(), out = [];
  for (let i = 0; i < n; i++) out.push(i === n - 1 ? stretch(s) + "~" : s);
  sayOut(cap(out.join("… ")));
}
function farmStall(by) {
  if (!ctx.botHere()) { ctx.toChat("🌀 Your feet want a milkin' stall, but there's no farm here to find one in.", "#a67fd4", true); return; }
  emote(myName() + "'s eyes go soft, and their feet start for the milkin' stalls.");
  ctx.toBot("hypnoDo", { what: "stall", by: Number(by) || 0 });
}
const BEGS = ["{Sound}… please, milk me…", "Milk me… please, I'm so full…", "{Sound}… need milked… please…", "Please… the stall… milk me…"];
function farmBeg(words, stall, by) {
  const s = soundWord(), fillW = (t) => String(t).replace(/\{Sound\}/g, cap(s)).replace(/\{sound\}/g, s).replace(/\{animal\}/gi, T.me.animal || "animal");
  const own = String(words || "").trim();
  sayOut(fillW(own && !/^[*!/.]/.test(own) ? own : pickOf(BEGS)));
  if (stall !== false) setTimeout(() => farmStall(by), 2000);
}

// ── part 2: the farm's pull through the day ─────────────────
// (the bot keeps how far it is and decides when; this shows it, and lets your words slip once it's built up)
function setPull(m) {
  T.pullN = Math.max(0, Math.min(100, Number(m.n) || 0));
  if (typeof m.sound === "string") T.me.sound = m.sound.slice(0, 30);
  if (typeof m.animal === "string") T.me.animal = m.animal.slice(0, 30);
  if (m.herd != null) { T.me.herd = Number(m.herd) || 0; drawNarrow(); }
  if (m.low === "fours" || m.low === "kneel") T.me.low = m.low;
  // their kind, body and tones (Nov 25): a visor's lines fit them, on the farm or off it (kept on this computer)
  if (typeof m.species === "string") T.me.species = m.species.slice(0, 20);
  if (Array.isArray(m.tone)) T.me.tone = m.tone.filter((x) => x === "praise" || x === "degrade");
  if (m.body && typeof m.body === "object") T.me.body = { g: String(m.body.g || "").slice(0, 12), tits: !!m.body.tits, cock: !!m.body.cock, vulva: !!m.body.vulva };
  try { LS.setItem(ME_KEY, JSON.stringify(T.me)); } catch (e) { /* fine */ }
  if (Array.isArray(m.slips)) T.slips = m.slips.filter((x) => x && typeof x.t === "string" && x.t.trim()).slice(0, 60)
    .map((x) => ({ t: x.t.replace(/[()]/g, "").slice(0, 160), p: Math.max(0, Math.min(100, Number(x.p) || 0)) }));
}
const pullOn = () => !!ctx && !ctx.prefs().noPull && !isBot();
function nudge(m) {
  if (!pullOn()) return;
  T.pullN = Math.max(0, Math.min(100, Number(m.n) || T.pullN));
  if (snoozed()) return;   // (Dec 8: Not now)
  const fx = String(m.fx || ""), P = ctx.prefs();
  if (fx === "voice" && m.text && !P.noNudgeVoice) ctx.toChat("[Voice] " + String(m.text).replace(/[()]/g, "").slice(0, 200), "#a67fd4", true);   // (Dec 8: its own switch)
  if (!lookOn() || T.session) return;   // (the look's yours to switch off; in a session its own look is already up)
  if (fx === "blur" && !P.noBlurLine && blurLine()) return;   // (Dec 8: its own switch; off, a breath of haze instead)
  if (fx === "spiral") { turnOfSpiral(); return; }
  breath(fx === "voice" ? 0.5 : 1);
}
function nudgeRoot() {
  const d = W.document; if (!d || !d.body) return null;
  css();
  let el = d.getElementById("fhc-nudge");
  if (!el) { el = d.createElement("div"); el.id = "fhc-nudge"; d.body.appendChild(el); }
  el.classList.toggle("calm", calm());
  return el;
}
// a breath of haze at the edges of the screen, in and gone over nine seconds
function breath(k) {
  const el = nudgeRoot(); if (!el) return;
  const b = W.document.createElement("div"); b.className = "breath";
  const haze = Math.round(30 + 25 * Math.min(1, T.pullN / 100)) * (k || 1);
  b.style.background = "radial-gradient(ellipse at center, transparent " + Math.max(25, 62 - haze * 0.4) + "%, rgba(88,28,118," + (haze / 100 * 0.78).toFixed(3) + ") 100%)";
  el.appendChild(b); setTimeout(() => b.remove(), 9500);
}
// one line somebody else said goes soft and blurry for a while
function blurLine() {
  const d = W.document, me = W.Player && W.Player.MemberNumber;
  const lines = Array.from(d.querySelectorAll("#TextAreaChatLog .ChatMessageChat[data-sender]")).filter((e) => Number(e.getAttribute("data-sender")) !== me && !e.classList.contains("fhc-ooc"));
  const el = lines[lines.length - 1]; if (!el) return false;
  el.style.transition = "filter 3s, opacity 3s"; el.style.filter = "blur(2px)"; el.style.opacity = "0.5";
  setTimeout(() => { el.style.filter = ""; el.style.opacity = ""; }, 20000);
  return true;
}
// a slow turn of the spiral, faint, up and gone again
function turnOfSpiral() {
  const el = nudgeRoot(); if (!el) return;
  const t = W.document.createElement("div"); t.className = "turn"; t.style.opacity = "0";
  const inner = W.document.createElement("div"); inner.style.background = "center/contain no-repeat url(\"" + spiralSvg() + "\")"; inner.style.opacity = calm() ? "0.05" : "0.1";
  t.appendChild(inner); el.appendChild(t); setTimeout(() => t.remove(), 11500);
}

// ── part 2: hijacked speech ─────────────────────────────────
// how likely somethin' you say out loud gets taken: the pull from 60 (5%, up to 25% at the top), a while after a session
// (Fun a little, No human left a lot), or under the farm's own trance (LSCG keeps you quiet itself). Never twice in 45 s.
export function hijackChance() {
  if (!ctx || ctx.prefs().noSlips || isBot() || snoozed()) return 0;
  const now = Date.now(); if (now - T.hijackAt < 45000) return 0;
  let c = 0;
  if (pullOn() && T.pullN >= 60) c = (T.pullN - 50) / 200;
  if (T.afterUntil > now) c = Math.max(c, { fun: 0.08, deep: 0.18, nhl: 0.3 }[T.afterLevel] || 0.08);
  if (T.session && T.session.via === "farm" && !T.session.ended) c = Math.max(c, 0.35);
  return Math.min(0.4, c);
}
// how deep it's got you, 0 to 1: the deeper, the more often it comes out wrong, or turns into squirmin'
function hijackDepth() {
  const now = Date.now(); let d = pullOn() ? T.pullN / 100 : 0;
  if (T.afterUntil > now) d = Math.max(d, { fun: 0.4, deep: 0.7, nhl: 0.95 }[T.afterLevel] || 0.4);
  if (T.session && !T.session.ended) d = Math.max(d, 0.8);
  return Math.min(1, d);
}
const THINKING = ["'s lips part… a thought tryin' to form…", " opens their mouth, and the words go slow and far away…", " starts to speak, and stalls there, eyes driftin'…"];
export function hijack(text, way) {
  T.hijackAt = Date.now();
  const me = myName(), deep = hijackDepth();
  emote(me + pickOf(THINKING));
  ctx.toChat("🌀 You tried to say: " + String(text).slice(0, 200), "#a67fd4", true);
  if (!way) {
    const ways = [["blank", 0.25], ["late", Math.max(0.05, 0.35 * (1 - deep))], ["wrong", 0.25 + 0.3 * deep], ["squirm", 0.08 + 0.17 * deep]];
    let r = Math.random() * ways.reduce((n, w) => n + w[1], 0); way = "wrong";
    for (const [w, x] of ways) { if ((r -= x) < 0) { way = w; break; } }
  }
  setTimeout(() => {
    try {
      if (way === "blank") emote(me + " stares, mouth open… nothin' comes.");
      else if (way === "late") setTimeout(() => sayOut(slowly(text)), 2500 + Math.random() * 2500);
      else if (way === "wrong") sayOut(slipLine());
      else { emote(me + " loses the words altogether, hands driftin' down, squirmin' where they stand."); if (ctx.arouse) ctx.arouse(8, 90); }
    } catch (e) { /* fine */ }
  }, 2000);
  return way;
}
// it comes out late: slow, trailin' off
function slowly(text) {
  const w = String(text).trim().split(/\s+/);
  return w.map((x, i) => (i > 0 && Math.random() < 0.3 ? "… " + x : x)).join(" ").replace(/[.!?~…]*$/, "…");
}
// it comes out wrong: one of the library's slips, as deep as it's got you
function slipLine() {
  const depth = Math.round(hijackDepth() * 100), ok = T.slips.filter((x) => x.p <= depth);
  const list = ok.length ? ok : T.slips.filter((x) => x.p === 0);
  if (list.length) { const top = Math.max(...list.map((x) => x.p)); return pickOf(list.filter((x) => x.p >= top - 30)).t; }
  return cap(stretch(soundWord())) + "~";
}

// ── part 2: hearin' narrowed ────────────────────────────────
// Laynie, Nov 25: only while under, or for a while after a trigger. Everybody's chat goes faint and blurred but the farm's,
// yours, your herd leader's and whoever set you off. Out-of-character lines (anythin' with a bracket) always stay clear.
// Part of the trance look: switch that off and nobody's blurred.
function narrowFor(by) { T.narrowUntil = Date.now() + 3 * 60000; T.narrowBy = Number(by) || 0; drawNarrow(); }
// (Dec 8, Laynie: it "blurs messages to me and makes them hard to read in the middle of conversations") all of it is
// yours to set (⚙ Trance): hearMode "blur" (as it was), "faint" (dimmed but readable) or "off"; hearUnderOnly: only
// while you're under, not for the while after a trigger or a hang-on; whispers to you stay clear unless you say
// otherwise (hearWhispers); and hearClear: the people you pick, always clear. Not now: nobody's blurred.
const hearMode = () => { const m = ctx && ctx.prefs().hearMode; return m === "faint" || m === "off" ? m : "blur"; };
export const hearClearList = () => { const l = ctx && ctx.prefs().hearClear; return Array.isArray(l) ? l.map(Number).filter((x) => Number.isInteger(x) && x > 0).slice(0, 30) : []; };
const narrowed = () => {
  if (!ctx || isBot() || !lookOn() || hearMode() === "off") return false;
  const under = !!(T.session && !T.session.ended);
  if (ctx.prefs().hearUnderOnly || snoozed()) return under;
  return under || T.narrowUntil > Date.now() || hangOn("hearing");
};
export function drawNarrow() {
  const d = W.document; if (!d || !d.head) return;
  let s = d.getElementById("fhc-hyp-hear");
  if (!narrowed()) { if (s) s.remove(); T.narrowKey = ""; return; }
  const keep = [W.Player && W.Player.MemberNumber, BOT_MEMBER, T.me.herd, T.narrowBy, T.session && T.session.by].concat(hearClearList()).map(Number).filter((x) => x > 0);
  const whispers = !ctx.prefs().hearWhispersBlur, mode = hearMode();
  const key = Array.from(new Set(keep)).join(",") + "|" + mode + "|" + (whispers ? "w" : "");
  if (s && T.narrowKey === key) return;
  T.narrowKey = key;
  const not = Array.from(new Set(keep)).map((m) => ':not([data-sender="' + m + '"])').join("") + ":not(.fhc-ooc)";
  if (!s) { s = d.createElement("style"); s.id = "fhc-hyp-hear"; d.head.appendChild(s); }
  const look = mode === "faint" ? "{opacity:.6;transition:opacity 2s}" : "{filter:blur(1.4px);opacity:.45;transition:filter 2s,opacity 2s}";
  s.textContent = "#TextAreaChatLog .ChatMessageChat[data-sender]" + not + (whispers ? "" : ",#TextAreaChatLog .ChatMessageWhisper[data-sender]" + not) + look;
}
// out-of-character lines get marked as they come in, so they're never blurred
export function oocOf(el) {
  const names = el.querySelectorAll ? el.querySelectorAll(".ChatMessageName") : [], nm = names[names.length - 1];
  let body = ""; for (let n = nm && nm.nextSibling; n; n = n.nextSibling) body += n.textContent || "";
  return (nm ? body : String(el.textContent || "")).includes("(");
}
function watchChat() {
  const d = W.document; if (!d || typeof W.MutationObserver !== "function") return;
  let log = null;
  const mark = (el) => { try { if (el && el.classList && /\bChatMessage(Chat|Whisper)\b/.test(el.className) && oocOf(el)) el.classList.add("fhc-ooc"); } catch (e) { /* fine */ } };
  const hook = () => {
    const l = d.getElementById("TextAreaChatLog");
    if (!l || l === log) return;
    log = l; for (const el of l.children) mark(el);
    new W.MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) mark(n); }).observe(l, { childList: true });
  };
  hook(); setInterval(hook, 3000);
}

// ── part 3: compulsions ─────────────────────────────────────
// The farm says one of its compulsions was set off in you (the bot rolled its small chance); it reaches in like a
// trigger, give in or fight it, and the farm hears which.
const WHY = { wake: "Comin' up out of it", leader: "Your herd leader's here", "leader talks": "That voice", stall: "The cups take hold of you",
  full: "So full and heavy", fed: "The feed in your belly", pat: "That pat on your head", squeeze: "Hands on you", cum: "As you finish" };
function compel(m) {
  if (T.pending || !m || !Array.isArray(m.instructions) || isBot()) return;
  const ins = m.instructions.filter((i) => i && INSTR.includes(i.type)).slice(0, 3)
    .map((i) => ({ type: i.type, arguments: i.arguments && typeof i.arguments === "object" ? JSON.parse(JSON.stringify(i.arguments)) : {}, delay: Number(i.delay) || 0 }));
  if (!ins.length) return;
  const s = { id: String(m.id || "").slice(0, 60), name: String(m.name || "").slice(0, 80), trigger: "", instructions: ins };
  askIt(s, { MemberNumber: Number(m.by) || BOT_MEMBER, Nickname: String(m.byName || "The farm").slice(0, 40) }, "", WHY[m.when] || (m.why ? String(m.why).replace(/[()]/g, "").slice(0, 100) : "Somethin' happens"));   // (why: a trainer's cue, Dec 8)
}

// ── part 3: hang-ons ────────────────────────────────────────
const HANG_TEXT = { mootalk: "your {sound} keeps slippin' out between your words", cowtalk: "there's no I, just this {animal}", yes: "no won't come out of you, only yes",
  edge: "you stay right at the edge", needy: "the heat stays up in you", fours: "your body stays down low", handsoff: "your hands stay off yourself",
  hearing: "only the farm's voice comes through", names: "everybody's names go fuzzy", heel: "you're drawn to your herd leader's side" };
function loadHang() { try { const v = JSON.parse(LS.getItem(HANG_KEY)); T.hang = Array.isArray(v) ? v.filter((h) => h && HANG_TEXT[h.effect] && h.until > Date.now()) : []; } catch (e) { T.hang = []; } hangNames(); }
function saveHang() { try { LS.setItem(HANG_KEY, JSON.stringify(T.hang)); } catch (e) { /* fine */ } }
export const hangOn = (e) => T.hang.some((h) => h.effect === e && h.until > Date.now());
function hangon(m) {
  if (!m || !HANG_TEXT[m.effect] || isBot()) return;
  const until = Math.min(Date.now() + 4 * 3600000, Number(m.until) || 0);
  if (until <= Date.now()) return;
  if (m.low === "fours" || m.low === "kneel") T.me.low = m.low;
  T.hang = T.hang.filter((h) => h.id !== m.id && h.until > Date.now()).concat({ id: String(m.id || m.effect).slice(0, 40), name: String(m.name || "").slice(0, 60), effect: m.effect, until }).slice(-10);
  saveHang(); hangNames(); drawNarrow();
  const mins = Math.round((until - Date.now()) / 60000);
  ctx.toChat("🌀 Somethin' stays with you after: " + HANG_TEXT[m.effect].replace("{sound}", soundWord()).replace("{animal}", T.me.animal || "animal") + ", for " + (mins >= 90 ? Math.round(mins / 60) + " hours" : mins + " minutes") + ".", "#a67fd4", true);
}
export const hangons = () => T.hang.filter((h) => h.until > Date.now()).map((h) => ({ effect: h.effect, until: h.until }));
// your words, the way the hang-ons have them
export function hangSpeech(text) {
  let t = String(text);
  const s = soundWord(), a = T.me.animal || "animal";
  if (hangOn("cowtalk")) {
    t = t.replace(/\bI am\b/g, "this " + a + " is").replace(/\bI'm\b/gi, "this " + a + "'s").replace(/\bI\b/g, "this " + a)
      .replace(/\bmyself\b/gi, "this " + a).replace(/\bmy\b/gi, "this " + a + "'s").replace(/\bme\b/gi, "this " + a)
      .replace(/(^|[.!?…]\s+)this /g, (all, p) => p + "This ");
  }
  if (hangOn("yes")) t = t.replace(/\b(no|nope|nah|never)\b/gi, (w) => (w[0] === w[0].toUpperCase() ? "Yes" : "yes"));
  if (hangOn("mootalk")) {
    t = t.split(" ").map((w) => (w.length > 3 && /^[a-z]/i.test(w) && Math.random() < 0.12 ? s : w)).join(" ");
    if (Math.random() < 0.7) t = t.replace(/\s*$/, "") + "… " + s + "~";
  }
  return t;
}
// names gone fuzzy (its own, so a session's look comin' and goin' doesn't take it away)
function hangNames() {
  const d = W.document; if (!d || !d.head) return;
  let s = d.getElementById("fhc-hang-names");
  if (!hangOn("names") || isBot() || (ctx && (ctx.prefs().noNameBlur || snoozed()))) { if (s) s.remove(); return; }   // (Dec 8: its own switch)
  if (!s) { s = d.createElement("style"); s.id = "fhc-hang-names"; s.textContent = ".ChatMessageName{filter:blur(3px)}"; d.head.appendChild(s); }
}
// the ones that keep on at you: down low, drawn to your herd leader, the heat kept up; and the ones that have run out
function hangTick(now) {
  if (!T.hang.length) return;
  const was = T.hang.length;
  T.hang = T.hang.filter((h) => h.until > now);
  if (T.hang.length !== was) { saveHang(); hangNames(); drawNarrow(); ctx.toChat("🌀 Somethin' that was holdin' on lets go of you.", "#a67fd4", true); }
  if (hangOn("needy") && now - T.needyAt > 30000 && ctx.arouse) { T.needyAt = now; ctx.arouse(6, 92); }
  if (hangOn("fours") && now - T.foursAt > 20000 && W.Player && typeof W.PoseSetActive === "function") {
    const want = T.me.low === "fours" ? "AllFours" : "Kneel";
    if (!(W.Player.ActivePose || []).includes(want)) { T.foursAt = now; pose(T.me.low === "fours" ? { full: "AllFours" } : { lower: "Kneel" }, true); }
  }
  if (hangOn("heel") && T.me.herd && ctx.lead && now - T.heelAt > 60000) {
    T.heelAt = now;
    const c = charOf(T.me.herd), at = c && c.MapData && c.MapData.Pos, me = W.Player && W.Player.MapData && W.Player.MapData.Pos;
    if (at && me && Math.max(Math.abs(at.X - me.X), Math.abs(at.Y - me.Y)) > 3) ctx.lead({ X: at.X, Y: at.Y, id: 0, why: "to your herd leader's side" });
  }
}

// ── every few seconds ───────────────────────────────────────
function tick() {
  try {
    const now = Date.now(), s = T.session;
    try { drawWake(); } catch (e) { /* only the button */ }
    if (FB.ac && FB.g) FB.g.gain.setTargetAtTime(farmVol(FB.vol), FB.ac.currentTime, 1);   // (a bed that's just started carryin' the beat: the tones go quiet)
    try { beliefTick(now); } catch (e) { /* only the whisper */ }
    // LSCG's trance kept up for the session (its own trance time would end it, keepUnder); never put back once they've come up
    if (s && s.via === "lscg" && s.ours && !s.ended && !s.keepOff && now < s.until && now - T.keptAt > 15000) {
      if (hypnotized()) keepUnder(s, now);
      T.keptAt = now;
    }
    if (s && now > s.until + 60000) { T.session = null; glideStop(); farmBeatsStop(3); bedOff(4); drawLook(); }   // the farm never said: it's over
    if (s && s.keepOff && !lingering()) { T.session = null; glideStop(); farmBeatsStop(3); bedOff(4); clearLook(); }
    if (!s && T.lingerUntil && now > T.lingerUntil) { T.lingerUntil = 0; glideStop(); farmBeatsStop(3); clearLook(); }
    if (T.needyUntil > now && now - T.needyAt > 30000 && ctx.arouse) { T.needyAt = now; ctx.arouse(6, 92); }
    hangTick(now);  // (part 3)
    hangNames();    // (Dec 8: its switch, or Not now, can take it away any time)
    drawNarrow();   // (on as a session starts, off once it's over or the trigger's while is up)
    report(false);
  } catch (e) { /* next time */ }
}
export const tranceTick = tick;   // (tests)
