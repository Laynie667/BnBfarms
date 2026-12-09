/* WHAT'S IN THIS FILE (shared/training.js)
   TRAINING PATHS (Dec 8, drones step 2). Shared by the bot, the Companion and the tests.

   Laynie, Dec 8: "training paths for ponies, kittens, puppies and the like, built on their hypno conditioning and corruption
   levels". Her answers to the proposal: pony, pup and kitty first, the other animals use the closest one, and "cows should
   have a path atleast"; second nature only with ?hypno on; cues only work on the farm; the drones give the lessons; habit
   fades without practice; a keyholder can put them on a path.

   HOW A CUE SINKS IN: every cue on a path has a number, 0 to 100.
     0-39   BY HAND        they have to do it themselves: the drone calls it, they emote it (or move, or hold still)
     40-79  HABIT          on the cue, their body starts it for them (their Companion), and they finish it
     80-100 SECOND NATURE  the cue just happens: give in, or fight it (the farm's own, like its triggers). Only with
                           ?hypno on and conditioning tier 1 or more; without, a cue stops at 79.
   A pass adds (less the deeper it already is), a miss takes a little back. A lesson while they're under counts double; a
   corrupted body learns faster (corruption 50: half again as fast). A habit cue nobody's drilled for 3 days slips back 4
   a day, down to 35; second nature stays for good.

   RANKS: six on each path, from the cues' average. The first three come from practice alone; the top three need the mind
   way (conditioning tier) or the body way (corruption), whichever they've got further down. A rank once made stays made
   (Dec 8, step 5: new cues joined the paths, and a rusty cue shows on ?path, not as a rank taken back).

   STEP 5, BATCH 2 (Dec 8: Laynie, "do what feels right, completely and fill in the gaps"):
   • HELD POSES: a hold cue is said, then held. Movin' off it is a sloppy pose: a tap on the thigh, and they can fix it.
   • BEGGING: in their own words or their animal's sounds (a pup begs for the treat, a kitty asks nicely with a purr and a
     rub, a pony nickers and nudges for the sugar cube, a cow lows and presents to be milked).
   • CORRECTIONS: Gentle unless they pick (Off, Gentle: the hand; Firm: the crop or strap, and counted sets). Spank,
     paddle, crop, impact or pain in their limits switches them off. The rear and thighs only, the chest or udders only
     with their tick-box, never the face, head or neck. Only in a lesson, never at random. A miss earns one; fighting a
     second-nature cue earns a counted set on Firm (3 a day at most), two swats on Gentle.
   • MANNERS, from the third rank up, on the farm: kneel or greet when their owner or a proprietor comes in, thank the
     drone after a correction. A slip is owed at the next lesson, one every 10 minutes at most.
   • ANIMAL SPEECH, at the top rank, their own switch: room chat comes out in their animal's sounds with a word or two
     leakin' through. Whispers stay as typed, and a line with a safeword in it is never turned to sounds.
*/

export const HABIT = 40, SECOND = 80, CAP_HAND = 79;
export const FADE_DAYS = 3, FADE_STEP = 4, FADE_FLOOR = 35;
export const GAIN = { hand: 10, habit: 7, second: 5, miss: -4, fought: -3 };
export const TRICK = "farmhand-train.trick";   // the instruction a second-nature cue carries (the Companion's trance.js does it)
export const WINDOW_MS = 30000;   // a cue's window: 30 s to do it (second nature: their give-in-or-fight takes up to 30 s too)
export const RANK_AT = [0, 12, 30, 45, 60, 75];
// what the top three ranks need besides practice: conditioning tier (with ?hypno on), or corruption
export const GATE = [null, null, null, { tier: 1, corr: 30 }, { tier: 2, corr: 60 }, { tier: 3, corr: 90 }];

// checks: word  an emote (or chat line) with one of its words
//         move  movin' at least `tiles` tiles in the window, or an emote with one of its words
//         stay  not movin' a tile for the whole window
//         heel  standin' right beside the trainer when the window closes
//         speak their animal noise, or any chat line or emote with a sound in it
//         hold  an emote with one of its words, then not movin' till the window closes (HOLD_MS at least)
//         beg   one of its words, or their animal's sound
// pose: what their body drops into at habit and second nature (BC's poses)
// v: the verb, base and with an s ("sit", "sits"), for the lines below
const KNEEL = { lower: "Kneel" }, FOURS = { full: "AllFours" }, STAND = { upper: "BaseUpper", lower: "BaseLower" };
export const PATHS = {
  pony: {
    label: "Pony", icon: "🐴", trainer: "pony", place: ["zone:track"],
    ranks: ["Green", "Halter-broke", "Bridle-wise", "Cart pony", "Show pony", "Born to harness"],
    cues: [
      { id: "walk", say: "Walk on", check: "move", tiles: 2, words: ["walk", "step", "plod", "move"], v: ["walk on", "walks on"] },
      { id: "trot", say: "Trot", check: "move", tiles: 3, words: ["trot"], v: ["trot", "trots"] },
      { id: "halt", say: "Halt", check: "stay", v: ["halt", "halts"] },
      { id: "square", say: "Stand square", check: "word", words: ["stand", "square", "straight", "still"], pose: STAND, v: ["stand square", "stands square"] },
      { id: "back", say: "Back", check: "word", words: ["back"], v: ["back up", "backs up"] },
      { id: "knees", say: "Knees up", check: "word", words: ["knee", "high", "lift", "prance", "step"], v: ["lift their knees high", "lifts their knees high"] },
      { id: "pull", say: "Lean into it", check: "word", words: ["pull", "lean", "haul", "harness", "drag", "tug", "strain"], v: ["lean into the harness", "leans into the harness"] },
      { id: "gallop", say: "Gallop", check: "move", tiles: 5, words: ["gallop", "canter", "run", "race"], v: ["gallop", "gallops"] },
      // held poses and begging (step 5)
      { id: "inspect", say: "Stand for inspection", check: "hold", words: ["stand", "still", "inspect", "square", "display", "present", "hold"], pose: STAND, v: ["stand for inspection", "stands for inspection"] },
      { id: "bow", say: "Bow", check: "hold", words: ["bow", "dip", "lower", "kneel", "head down", "bend"], pose: KNEEL, v: ["bow", "bows"] },
      { id: "sugar", say: "Ask for your sugar", check: "beg", words: ["nicker", "whicker", "nudge", "nuzzle", "please", "beg", "sugar"], v: ["ask for the sugar cube", "asks for the sugar cube"] },
    ],
  },
  pup: {
    label: "Pup", icon: "🐶", trainer: "kennel", place: ["zone:kennel"],
    ranks: ["Stray", "House-broke", "Heeler", "Good dog", "Show dog", "Nothing but a dog"],
    cues: [
      { id: "sit", say: "Sit", check: "word", words: ["sit", "sat"], pose: KNEEL, v: ["sit", "sits"] },
      { id: "down", say: "Down", check: "word", words: ["down", "lie", "lies", "lay", "flat", "belly"], pose: FOURS, v: ["drop down flat", "drops down flat"] },
      { id: "stay", say: "Stay", check: "stay", v: ["stay", "stays"] },
      { id: "heel", say: "Heel", check: "heel", v: ["come to heel", "comes to heel"] },
      { id: "beg", say: "Beg", check: "beg", words: ["beg", "paws up", "whine", "please", "treat"], pose: KNEEL, v: ["beg for the treat", "begs for the treat"] },
      { id: "speak", say: "Speak", check: "speak", v: ["speak", "speaks"] },
      { id: "paw", say: "Paw", check: "word", words: ["paw", "offer", "lift"], v: ["offer a paw", "offers a paw"] },
      { id: "roll", say: "Roll over", check: "word", words: ["roll", "belly up", "on their back", "onto their back"], pose: FOURS, v: ["roll over", "rolls over"] },
      { id: "pretty", say: "Sit pretty", check: "hold", words: ["sit", "pretty", "paws", "kneel", "beg"], pose: KNEEL, v: ["sit pretty", "sits pretty"] },
      { id: "display", say: "Display", check: "hold", words: ["display", "kneel", "chest", "paws", "show", "present"], pose: KNEEL, v: ["kneel up on display", "kneels up on display"] },
      { id: "downstay", say: "Down, stay", check: "hold", words: ["down", "lie", "lies", "lay", "flat", "belly", "stay"], pose: FOURS, v: ["drop and stay down", "drops and stays down"] },
    ],
  },
  kitty: {
    label: "Kitty", icon: "🐱", trainer: "kennel", place: ["zone:kennel"],
    ranks: ["Stray", "Litter-trained", "Lap cat", "Show cat", "Pedigree", "Nothing but a cat"],
    cues: [
      { id: "come", say: "Come", check: "heel", v: ["come", "comes"] },
      { id: "present", say: "Present", check: "word", words: ["present", "rump", "hips", "arch", "tail", "raise", "ass up"], pose: FOURS, v: ["present", "presents"] },
      { id: "knead", say: "Knead", check: "word", words: ["knead", "pad", "press", "paw"], v: ["knead", "kneads"] },
      { id: "groom", say: "Groom", check: "word", words: ["groom", "lick", "wash", "clean"], v: ["groom", "grooms"] },
      { id: "curl", say: "Curl up", check: "word", words: ["curl", "ball", "nest", "tuck"], pose: FOURS, v: ["curl up", "curls up"] },
      { id: "stay", say: "Stay", check: "stay", v: ["stay", "stays"] },
      { id: "purr", say: "Purr", check: "speak", v: ["purr", "purrs"] },
      { id: "loaf", say: "Loaf", check: "hold", words: ["loaf", "tuck", "settle", "paws under", "curl"], pose: FOURS, v: ["loaf", "loafs"] },
      { id: "stretch", say: "Stretch", check: "hold", words: ["stretch", "arch", "reach", "yawn", "butt up", "ass up", "rump up"], pose: FOURS, v: ["stretch out", "stretches out"] },
      { id: "ask", say: "Ask nicely", check: "beg", words: ["purr", "rub", "nuzzle", "please", "headbutt", "head-butt", "bump", "mew", "meow"], v: ["ask nicely", "asks nicely"] },
    ],
  },
  cow: {
    label: "Cow", icon: "🐮", trainer: "milking", place: ["spot:milking1", "zone:milking", "zone:barn"],
    ranks: ["Fresh stock", "Halter-broke", "Stanchion-trained", "Good stock", "Show stock", "Nothing but livestock"],
    cues: [
      { id: "walkup", say: "Walk up", check: "heel", v: ["walk up", "walks up"] },
      { id: "stand", say: "Stand", check: "stay", pose: STAND, v: ["stand", "stands"] },
      { id: "headin", say: "Head in", check: "word", words: ["head", "stanchion", "lock", "neck", "bar", "yoke"], v: ["put their head in the stanchion", "puts their head in the stanchion"] },
      { id: "present", say: "Present", check: "word", words: ["present", "udder", "teat", "tits", "chest", "turn", "side", "rump"], v: ["present", "presents"] },
      { id: "low", say: "Low", check: "speak", v: ["low", "lows"] },
      // only for somebody who makes milk
      { id: "letdown", say: "Let down", check: "word", words: ["let", "drip", "milk", "leak", "flow", "spurt"], only: "milk", v: ["let down their milk", "lets down their milk"] },
      { id: "inspect", say: "Stand for inspection", check: "hold", words: ["stand", "still", "udder", "present", "teat", "inspect", "display", "hold"], pose: STAND, v: ["stand for udder inspection", "stands for udder inspection"] },
      { id: "askmilk", say: "Ask for it", check: "beg", words: ["moo", "low", "please", "milk", "present", "beg", "udder"], only: "milk", v: ["ask to be milked", "asks to be milked"] },
    ],
  },
};
export const PATH_KEYS = Object.keys(PATHS);
// which path a drone kind teaches (the milkin' drone the cows, till its own milkin' rounds come in step 3)
export const TRAINER_PATHS = { pony: ["pony"], kennel: ["pup", "kitty"], milking: ["cow"] };

// the closest path for a species key (shared/species.js speciesKeyOf); goblins, dragons and the rest pick their own
const NEAREST = { pony: "pony", horse: "pony", deer: "pony", pup: "pup", dog: "pup", wolf: "pup", fox: "pup",
  kitt: "kitty", cat: "kitty", bunny: "kitty", rabbit: "kitty", rat: "kitty", cow: "cow", bull: "cow", goat: "cow", sheep: "cow", pig: "cow" };
export const pathForSpecies = (key) => NEAREST[String(key || "").toLowerCase()] || "";
export const pathOf = (k) => PATHS[k] || null;
// a path's cues for this body (only: "milk" needs milk)
export function cuesFor(path, body) {
  const P = PATHS[path]; if (!P) return [];
  const b = body || {};
  return P.cues.filter((c) => !c.only || (c.only === "milk" && b.milk));
}
export const cueOf = (path, id) => (PATHS[path] ? PATHS[path].cues.find((c) => c.id === id) || null : null);

export const stageOf = (v) => ((Number(v) || 0) >= SECOND ? "second" : (Number(v) || 0) >= HABIT ? "habit" : "hand");
export const STAGE_NAME = { hand: "by hand", habit: "habit", second: "second nature" };
// how deep a cue can sink: second nature needs ?hypno on and conditioning tier 1
export const capFor = (hypno, tier) => (hypno && (Number(tier) || 0) >= 1 ? 100 : CAP_HAND);
// how much faster they learn: double while under, and corruption on top (0 to 100 → ×1 to ×2)
export const learnX = (under, corr) => (under ? 2 : 1) * (1 + Math.max(0, Math.min(100, Number(corr) || 0)) / 100);
// a cue's new number after a pass or a miss
export function gainCue(v, how, x, cap) {
  const now = Math.max(0, Math.min(100, Number(v) || 0));
  if (how === "miss" || how === "fought") return Math.max(0, now + GAIN[how]);
  const step = GAIN[how === "second" ? "second" : stageOf(now)] * (Number(x) || 1);
  return Math.max(now, Math.min(cap == null ? 100 : cap, Math.round((now + step) * 10) / 10));
}
// the average of every cue on their path (missing ones count 0)
export function scoreOf(path, cues, body) {
  const list = cuesFor(path, body); if (!list.length) return 0;
  return list.reduce((a, c) => a + (Number((cues || {})[c.id] && cues[c.id].v) || 0), 0) / list.length;
}
// their rank, 0 to 5: the score, and for the top three the mind way (hypno on and a tier) or the body way (corruption)
export function rankOf(score, g) {
  const s = Number(score) || 0, tier = g && g.hypno ? Number(g.tier) || 0 : 0, corr = Number(g && g.corr) || 0;
  let r = 0;
  for (let i = 1; i < RANK_AT.length; i++) {
    if (s < RANK_AT[i]) break;
    const need = GATE[i];
    if (need && tier < need.tier && corr < need.corr) break;
    r = i;
  }
  return r;
}
// what stands between them and the next rank, in words (or "" at the top)
export function nextNeed(score, g, rank) {
  const i = (rank | 0) + 1; if (i >= RANK_AT.length) return "";
  const out = [];
  if ((Number(score) || 0) < RANK_AT[i]) out.push("cues averagin' " + RANK_AT[i] + " (now " + Math.floor(Number(score) || 0) + ")");
  const need = GATE[i], tier = g && g.hypno ? Number(g.tier) || 0 : 0, corr = Number(g && g.corr) || 0;
  if (need && tier < need.tier && corr < need.corr) out.push((g && g.hypno ? "conditioning tier " + need.tier : "?hypno on and conditioning tier " + need.tier) + ", or corruption " + need.corr);
  return out.join(", and ");
}
// whether a heard emote or chat line does this cue (word and move cues; speak takes any sound)
const SOUNDS = /\b(moo+|mo+|woof|arf|ruff|bark|yip|whine|whimper|growl|mew|meow|mrr+p?|purr+|nya+|hiss|neigh|whinny|nicker|snort|squeak|oink|baa+|bleat|low(s|ed|in'?|ing)?|howl|awoo+|rawr)\b/i;
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function saysCue(cue, text, noise) {
  const t = String(text || "");
  if (!cue || !t) return false;
  if (cue.check === "speak") return SOUNDS.test(t) || (!!noise && new RegExp("\\b" + esc(noise), "i").test(t));
  if (cue.check === "beg" && (SOUNDS.test(t) || (!!noise && new RegExp("\\b" + esc(noise), "i").test(t)))) return true;   // (a beg in their own sounds)
  if (!cue.words) return false;
  return new RegExp("\\b(" + cue.words.map(esc).join("|") + ")", "i").test(t);
}

/* ── THE LINES (theirs, not the drone's: the drone's own are in shared/drone.js) ──
   %n their name · %a their animal (pony, pup, kitty, cow…) · %v the cue's verb (sit) · %V with an s (sits) · %c the cue
   word ("Sit") · %s their animal noise · %u the trainer ("Unit 04") · %r a rank. No round brackets. */
export const TRAIN_LINES = {
  // HABIT: their body starts it, and they finish it (their Companion posts it as their own emote)
  habit: [
    "The word's barely out and %n's body is already startin' to %v. They catch up with it a beat later.",
    "%n's body knows this one. It starts to %v all on its own, and all they have to do is finish it.",
    "Somethin' in %n jumps at the word \"%c\", and they're halfway into it before they've decided anything.",
    "%n twitches toward it at the sound of the word, like a %a that's heard it a hundred times. Now they just have to %v.",
    "Their muscles answer before their head does. %n's already movin' to %v.",
    "\"%c.\" %n's body leans into it on its own, eager, and waits for them to catch up.",
  ],
  // SECOND NATURE: it just happens (the Companion, once they give in)
  second: [
    "%n %V on the word. No thought in it at all, just a good %a doin' what it's told.",
    "There's no gap between the word and %n doin' it. They %v, smooth as breathin', and only after wonder when that started.",
    "\"%c.\" And %n %V, easy and empty, the way a well-trained %a does.",
    "%n's body does it before the word's even finished. They %v, and a warm little hum of good goes right through them.",
    "The cue lands somewhere deeper than thinkin'. %n %V, perfect, and stays there lookin' a little dazed.",
    "%n doesn't decide anything. They just %v. That's what the word means now.",
  ],
  // the farm, when they go up a rank (a room emote, and a word to them)
  rank: [
    "🎓 Word goes round the farm: %n's made %r. The drones have it in their books.",
    "🎓 %n's trainin' sheet gets a new line at the top: %r.",
    "🎓 The drones mark it down: %n, %r. It shows in how they stand now.",
    "🎓 A new word on %n's tag, in the drones' neat hand: %r.",
  ],
  // the farm, when they mind their manners as their owner or a proprietor comes in (%o who came in)
  manners: [
    "%n drops to their knees the moment %o walks in. Good %a.",
    "%n is down and waitin' before %o's even through the gate. That's a well-kept %a.",
    "%o comes in, and %n greets them the way a good %a should.",
    "%n doesn't have to be told. %o walks in, and down they go.",
  ],
};
export function trainLine(key, vars, rnd) {
  const pool = TRAIN_LINES[key]; if (!pool || !pool.length) return "";
  const r = typeof rnd === "function" ? rnd : Math.random, v = vars || {};
  return pool[Math.floor(r() * pool.length)].replace(/%([navVcsuro])/g, (_, k) => String(v[k] != null ? v[k] : ""));
}
// a cue's own words for the lines: { v, V, c }
export const cueVars = (cue) => ({ v: cue && cue.v ? cue.v[0] : "", V: cue && cue.v ? cue.v[1] : "", c: cue ? cue.say : "" });
// the rank they wear: the best they've made (a rusty cue doesn't take a rank back), or better
export const shownRank = (score, g, best) => Math.max(Math.max(0, Math.min(5, best | 0)), rankOf(score, g));

/* ── HELD POSES (step 5) ── */
export const HOLD_MS = 8000;       // a hold cue: held at least this long after the word, even if the word came late
export const SLOPPY_MAX = 2;       // taps for a sloppy pose, in one cue

/* ── CORRECTIONS (step 5) ──
   Off · Gentle (the default: the drone's hand, a swat on the rump or a thigh) · Firm (the crop for ponies and pets, the
   strap for cows, and counted sets). The places are the rear and thighs, and the chest or udders only with their tick-box. */
export const CORRECT_MODES = ["off", "gentle", "firm"];
export const CORRECT_DEFAULT = "gentle";
export const CORRECT_NAME = { off: "Off", gentle: "Gentle", firm: "Firm" };
// what in somebody's limits switches corrections off (spank, paddle, crop, impact, pain and their kin)
export const IMPACT_WORDS = /\b(spank\w*|paddl\w*|crop(s|ped|ping)?|impact|pain\w*|whip\w*|flog\w*|canes?|caning|swat\w*|slap\w*|strapping|beat(ing|ings)?|hit|hits|hitting|corporal)\b/i;
// what rules out the chest and udders
export const CHEST_WORDS = /\b(nipples?|breasts?|tits?|chest|udders?|boobs?)\b/i;
export const SETS_PER_DAY = 3;     // counted sets in a day, at most
export const SET_SIZE = [3, 5];    // strokes in a counted set
export const COUNT_MS = 20000;     // to say the count, after each stroke
export const COUNT_RESTARTS = 2;   // losin' count starts it over, twice at most
// where a correction lands, and which of the game's body areas that is (never the face, head or neck)
export const PLACES = { rump: "ItemButt", ass: "ItemButt", "sit spot": "ItemButt", "left thigh": "ItemLegs", "right thigh": "ItemLegs", udders: "ItemBreast", nipples: "ItemNipples" };
export const SAFE_GROUPS = ["ItemButt", "ItemLegs", "ItemBreast", "ItemNipples"];
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const countWord = (n) => NUM[n | 0] || String(n | 0);
// did they count it, in a chat line or an emote: "right" (the number that's due), "wrong" (another number), or "" (none)
export function countHeard(text, n) {
  const m = /\b(one|two|three|four|five|six|seven|eight|nine|ten|10|[1-9])\b/i.exec(String(text || ""));
  if (!m) return "";
  const v = /^\d+$/.test(m[1]) ? Number(m[1]) : NUM.indexOf(m[1].toLowerCase());
  return v === (n | 0) ? "right" : "wrong";
}

/* ── THE ROSY REAR (step 5): pink to red with each correction, fadin' to nothin' over an hour, no welts ── */
export const ROSY_ADD = { swat: 0.07, firm: 0.12, set: 0.1, tap: 0.03 };
export const ROSY_FADE_MS = 3600000;
export const rosyNow = (r, now) => (r && Number(r.v) > 0 ? Math.max(0, Math.min(1, Number(r.v) * (1 - ((now == null ? Date.now() : now) - (Number(r.at) || 0)) / ROSY_FADE_MS))) : 0);
export const rosyAdd = (r, add, now) => { const t = now == null ? Date.now() : now; return { v: Math.round(Math.min(1, rosyNow(r, t) + Math.max(0, Number(add) || 0)) * 1000) / 1000, at: t }; };

/* ── MANNERS (step 5): from the third rank up, on the farm ── */
export const MANNERS_RANK = 2;
export const MANNERS_MS = 30000;          // to kneel or greet when their owner or a proprietor comes in, or to say thank you
export const MANNERS_GAP_MS = 10 * 60000; // a manners slip is owed at most this often
const MANNERS_WORDS = /\b(kneel\w*|knelt|sits?|sat|sitting|bows?|bowed|bowing|curts[e]?y\w*|curtsi\w*|drops?|dropped|lowers?|greet\w*|hello|welcome|presents?|nuzzl\w*|heels?)\b/i;
const THANKS_WORDS = /\b(thank\w*|thanks|ty|sorry|yes,? (trainer|unit|sir|ma'?am|mistress|master))\b/i;
const soundIn = (t, noise) => SOUNDS.test(t) || (!!noise && new RegExp("\\b" + esc(noise), "i").test(t));
export const mannersHeard = (text, noise) => { const t = String(text || ""); return !!t && (MANNERS_WORDS.test(t) || soundIn(t, noise)); };
export const thanksHeard = (text, noise) => { const t = String(text || ""); return !!t && (THANKS_WORDS.test(t) || soundIn(t, noise)); };
// a pose that counts as kneelin' for manners (the game's ActivePose names)
export const kneelingPose = (pose) => (Array.isArray(pose) ? pose : []).some((p) => /Kneel|AllFours|Hogtied/.test(String(p)));

/* ── ANIMAL SPEECH (step 5): the top rank, their own switch, on the farm ──
   "moo... please... moooo". A line with a safeword (or a cry for help) in it stays exactly as they typed it, and so do
   whispers, emotes, commands and out-of-character lines (the Companion only hands this room chat). */
export const SPEAK_RANK = 5;
export const SPEAK_KEEP = /\b(red|yellow|safe\w*|mercy|stop|help|ooc)\b/i;
const LEAK_FIRST = /^(please|more|yes|no|need|want|owner|master|mistress|milk|cum|fill|breed|good|sorry)$/i;
export function animalSpeech(text, noise, rnd) {
  const r = typeof rnd === "function" ? rnd : Math.random, t = String(text || "").trim();
  if (!t || SPEAK_KEEP.test(t)) return t;
  const s = (String(noise || "").toLowerCase().replace(/[^a-z]/g, "") || "moo");
  const long = () => s.replace(/([aeiouy])(?=[^aeiouy]*$)/, (v) => v.repeat(1 + Math.floor(r() * 3)));
  const all = t.split(/\s+/), words = all.map((w) => w.replace(/[^A-Za-z'-]/g, "").toLowerCase()).filter((w) => w.length >= 2);
  const n = Math.max(1, Math.min(4, Math.ceil(all.length / 3)));
  const out = []; for (let i = 0; i < n; i++) out.push(long());
  // a word or two leaks through (the beggin' ones first), not always
  const want = words.filter((w) => LEAK_FIRST.test(w)), rest = words.filter((w) => w.length >= 4 && !LEAK_FIRST.test(w));
  const leaks = []; const k = all.length >= 6 ? 2 : 1;
  for (const pool of [want, rest]) while (leaks.length < k && pool.length && r() < 0.8) leaks.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  for (const w of leaks) out.splice(1 + Math.floor(r() * out.length), 0, w);
  const end = /[?!]$/.test(t) ? t.slice(-1) : "";
  const line = out.join("... ") + end;
  return line.charAt(0).toUpperCase() + line.slice(1);
}
