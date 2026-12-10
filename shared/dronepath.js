/* WHAT'S IN THIS FILE (shared/dronepath.js)
   THE DRONES' OWN PATHS (Dec 9, drones step 5, batch 3). Shared by the bot, the Companion and the tests: a drone's ranks,
   its protocols, how a protocol is checked, how far up it's climbed, and the lines that go with it that aren't the drone's
   own (those are in shared/drone.js).

   Laynie, Dec 8: "each drone type should also have corresponding training paths and special drone hypno", then to the
   whole proposal "Do what feels right, completely and fill in the gaps as you please", and for this batch (Dec 9): "sounds
   good, knock it out dear~ fill any gaps, and dont make it too easy or short".

   RANKS, each kind its own: Trainee unit, Unit, Senior unit, Model unit, Perfect unit, Empty unit. A rank needs all of:
     • its protocols sunk in (their average),
     • hours on shift as that kind (online, AFK or not: the program counts the hours it has them),
     • work done as that kind (jobs, lessons, milkings, and every use or load a sex, breedin' or nugget drone takes),
     • inspections passed (?drone inspect, from a proprietor or a keyholder),
     • from Model unit up, the mind way (conditioning tier, with ?hypno on) or the body way (corruption), like the animal
       paths; and for Empty unit, every protocol second nature.
   Empty unit is a long road on purpose: a hundred hours on shift, six hundred jobs, twenty clean inspections. A rank once
   made stays made.

   PROTOCOLS, 0 to 100 each, sunk the same way as an animal's cues (by hand, then habit, then second nature, which needs
   ?hypno on and conditioning tier 1). Every drone has the core ones (shared by every kind it works as); each kind adds
   its own, and a beg:
     core      Designation, Attention, Report, Standby, Speech, Gratitude, and (Dec 9, routines batch 2) Acknowledge,
               Kneel (not a nugget) and Count
     chores    Fetch, Request a task
     pony      Drill, Inspect, Correct, Request a pupil
     kennel    Click, Reward, Correct, Request a pupil
     sex       Open, Offer, Beg to be used
     breedin'  Mount, Present, Beg for seed
     milkin'   Present the udders, Let down, Ask to be milked
     nugget    Hold pose, Display, Beg to be filled
   They sink with time on shift, with the work, with each hourly report, with inspections (the most), with corrections
   counted properly, and with hypno (a conditioning session or the visor's sinks the two rawest). A habit nobody's used in
   five days slips back a little a day; second nature stays.

   WHAT A RANK DOES: the higher it is, the deeper a shift starts in the drone lines (Empty unit: the deepest, always). From
   Senior unit up every answer in an inspection has to be in protocol: "this unit", never I, me or my. From Model unit up,
   with Designation gone second nature, the unit number reaches it off shift on the farm: give in, or fight it.
*/
import { freshPick } from "./drone.js";

export const RANKS = ["Trainee unit", "Unit", "Senior unit", "Model unit", "Perfect unit", "Empty unit"];
// what each rank needs (the first has nothin' to make); hours on shift as that kind, work as that kind, inspections passed
export const RANK_NEED = [
  null,
  { avg: 15, hours: 3, jobs: 15, insp: 0 },
  { avg: 30, hours: 10, jobs: 60, insp: 2 },
  { avg: 50, hours: 25, jobs: 150, insp: 5, gate: { tier: 1, corr: 30 } },
  { avg: 70, hours: 50, jobs: 300, insp: 10, gate: { tier: 2, corr: 60 } },
  { avg: 88, hours: 100, jobs: 600, insp: 20, gate: { tier: 3, corr: 90 }, second: true },
];
export const START_DEPTH = [0, 0, 1, 1, 2, 3];   // how deep a shift starts in the drone lines, by rank
export const PROTOCOL_RANK = 2;                   // Senior unit: every answer in protocol
export const TRIGGER_RANK = 3;                    // Model unit: the unit number reaches it off shift
export const HABIT = 40, SECOND = 80, CAP_HAND = 79;
export const FADE_DAYS = 5, FADE_STEP = 3, FADE_FLOOR = 35;
export const GAIN = { hand: 8, habit: 6, second: 4, slip: -4, fought: -3, auto: 1 };
export const TICK_MS = 10 * 60000;       // a little sinks in every ten minutes on shift
export const TICK_GAIN = { core: 0.3, kind: 0.2 };
export const WINDOW_MS = 30000;          // to answer a protocol in an inspection
export const STILL_MS = 15000;           // Standby, Hold pose: this long without movin' or speakin'
export const INSPECT_GAP_MS = 30 * 60000; // one inspection every half hour counts toward a rank
export const OWED_MS = 24 * 3600000;     // strokes owed from an inspection, kept this long
export const CORRECT_MAX = { gentle: 5, firm: 10 };
export const TRIGGER_GAP_MS = 10 * 60000; // the unit number reaches it at most this often
export const STROKE_ACTS = ["Spank", "SpankItem", "Slap"];
export const STROKE_GROUPS = ["ItemButt", "ItemLegs"];
export const ATTENTION_POSE = { upper: "BackBoxTie", lower: "BaseLower" };
export const PRESENT_POSE = { upper: "BackBoxTie", lower: "BaseLower" };

// ── how an answer's heard ──
const BEG = /\b(please|beg\w*|request\w*|asks?|asking|needs?|wants?|pleads?)\b/i;
const FIRST = /\b(me|my|mine|myself)\b/i, FIRST_I = /(^|[^\w'])[Ii](?:'(m|ve|ll|d))?(?![\w'])/;
// "this unit", never I, me, my
export const firstPerson = (text) => { const t = String(text || ""); return FIRST.test(t) || FIRST_I.test(t); };
export const speechOk = (text) => /\bthis unit\b/i.test(String(text || "")) && !firstPerson(text);
// somebody sayin' this unit's number ("Unit 04", "unit 4", "Unit-04", "unit #4")
export function unitCalled(text, unit) {
  const n = parseInt(String(unit || ""), 10);
  if (!Number.isFinite(n)) return false;
  return new RegExp("\\bunit[\\s#-]*0*" + n + "\\b", "i").test(String(text || ""));
}
const BACK = /^Back/, LOW = /Kneel|AllFours|Hogtied/;
export const attentionPose = (pose) => { const p = (Array.isArray(pose) ? pose : []).map(String); return p.some((x) => BACK.test(x)) && !p.some((x) => LOW.test(x)); };
export const kneels = (pose) => (Array.isArray(pose) ? pose : []).some((x) => LOW.test(String(x)));
// on all fours: the game's own pose (Furniture, routines batch 3)
export const onFours = (pose) => (Array.isArray(pose) ? pose : []).some((x) => /AllFours/.test(String(x)));
export const FOURS_MS = 30000;           // Furniture: this long on all fours, without movin' or speakin'
export const FOURS_POSE = { full: "AllFours" };

// ── the protocols ──
// check: say (words, and need, both in it), pose (Attention: the game's pose, or said), still (no movin', no talkin'),
// speech (in protocol), present (said, or down on their knees)
const P = (id, say, check, words, hint, extra) => Object.assign({ id, say, check, words, hint }, extra || {});
export const CORE = [
  P("designation", "Designation", "say", /\bunit\b/i, "state your unit number, in protocol: \"This unit is %u.\"", { unit: true }),
  P("attention", "Attention", "pose", /\b(attention|hands? (clasped |folded |locked |held )?behind|stands? (up )?(straight|tall|still|stiff)|heels? (click\w*|together)|straightens?|snaps? (up|straight|to))\b/i, "stand to attention, hands behind your back: the game's pose, or say it in an emote"),
  P("report", "Report", "say", /\b(status|report\w*|ready|awaiting|idle|functional|operational|working|on task|task|serving|in position|online|standing by|at (its )?post)\b/i, "report your status, in protocol: what this unit is and what it's doing", { need: /\bunit\b/i }),
  P("standby", "Standby", "still", null, "standby: freeze. Don't move and don't say a word for 15 seconds"),
  P("speech", "Speech", "speech", null, "state your function. Say \"this unit\", never I, me or my"),
  P("gratitude", "Gratitude", "say", /\b(thank\w*|grateful|gratitude)\b/i, "thank your inspector, in protocol: \"This unit thanks you.\"", { need: /\bthis unit\b/i }),
  // (Dec 9, drone routines batch 2: three more for every drone. Acknowledge and Kneel get used in the day's orders too,
  // "Unit 04, kneel", bot 11j-drone-routines.js; Count in every correction. A nugget has no knees to put anywhere.)
  P("acknowledge", "Acknowledge", "say", /\b(acknowledg\w*|affirmative|understood|compl(y|ies|ying|iance)|confirm\w*|obey\w*|order received|as ordered)\b/i, "acknowledge the order, in protocol: \"This unit acknowledges.\"", { need: /\bunit\b/i }),
  P("kneel", "Kneel", "kneel", /\b(kneel\w*|knelt|knees)\b/i, "kneel: the game's pose, or say it in an emote", { not: ["nugget"] }),
  P("count", "Count", "count", null, "count out loud from one to five, in protocol: \"One. Two. Three. Four. Five. This unit has counted.\""),
];
// the three every drone got on Dec 9: a drone that already had the first six starts these at half what those average
// (what it's learned carries over a little; it doesn't start from nothin', and it doesn't get them for free)
export const OLD_CORE = ["designation", "attention", "report", "standby", "speech", "gratitude"];
export const NEW_CORE = ["acknowledge", "kneel", "count"];
export function seedNewCore(core) {
  const c = core || {}, had = OLD_CORE.filter((id) => c[id]);
  if (!had.length || NEW_CORE.every((id) => c[id])) return false;
  const avg = had.reduce((a, id) => a + (Number(c[id].v) || 0), 0) / OLD_CORE.length;
  for (const id of NEW_CORE) if (!c[id]) c[id] = { v: Math.round(avg * 5) / 10, at: Date.now() };
  return true;
}
// the three each of the chore drones and the trainers got on Dec 9 (routines batch 3), seeded the same way: at half what
// the kind's older ones average, for a drone that's worked as that kind before
// (and batch 4, Dec 10: the sex, breedin', milkin' and nugget drones' three each, seeded the same way)
export const OLD_KIND = { labour: ["fetch", "task"], pony: ["drill", "inspect", "correct", "pupil"], kennel: ["click", "reward", "correct", "pupil"],
  sex: ["open", "offer", "use"], breeding: ["mount", "present", "seed"], milking: ["udders", "letdown", "milk"], nugget: ["hold", "display", "fill"] };
export const NEW_KIND = { labour: ["furniture", "polish", "tidy"], pony: ["lead", "tack", "praise"], kennel: ["heel", "stay", "leash"],
  sex: ["thanks", "cleanup", "position"], breeding: ["holdit", "inheat", "thanksire"], milking: ["strip", "pump", "moo"], nugget: ["placard", "visitor", "full"] };
export function seedNewKind(kind, own) {
  const o = own || {}, old = OLD_KIND[kind], add = NEW_KIND[kind];
  if (!old || !add) return false;
  const had = old.filter((id) => o[id]);
  if (!had.length || add.every((id) => o[id])) return false;
  const avg = had.reduce((a, id) => a + (Number(o[id].v) || 0), 0) / old.length;
  for (const id of add) if (!o[id]) o[id] = { v: Math.round(avg * 5) / 10, at: Date.now() };
  return true;
}
// countin' out loud: one to n, in order, words or numbers ("One. Two. Three." "1, 2, 3")
const NUM_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export function countsTo(text, n) {
  const toks = String(text || "").toLowerCase().match(/\b(\d{1,2}|zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/g) || [];
  let want = 1;
  for (const w of toks) { const v = /^\d+$/.test(w) ? Number(w) : NUM_WORDS.indexOf(w); if (v === want && ++want > n) return true; }
  return false;
}
export const KIND_PROTOCOLS = {
  labour: [
    P("fetch", "Fetch", "say", /\b(fetch\w*|brings?|retriev\w*|carr(y|ies)|haul\w*)\b/i, "show you're ready to fetch and carry, in protocol", { need: /\bunit\b/i }),
    // (Dec 9, routines batch 3: Furniture, Polish, Tidy)
    P("furniture", "Furniture", "fours", /\b(all fours|hands and knees|furniture|footrest|footstool|foot ?stool|ottoman|table|flat back|back flat)\b/i, "be furniture: down on all fours (the game's pose, or say it in an emote) and hold still, not a word, for 30 seconds"),
    P("polish", "Polish", "say", /\b(polish\w*|shin(e|es|ed|ing)|buff\w*|wax\w*|spit\w*)\b/i, "polish your inspector's boots: say it in an emote", { need: /\b(boots?|shoes?|heels?|hooves|toes?|leather|soles?)\b/i }),
    P("tidy", "Tidy", "say", /\b(clean\w*|tid(y|ied|ies|yin\w*)|muck\w*|swe(pt|ep\w*)|mopp?\w*|scrubb?\w*|fold\w*|restock\w*|polished|wiped)\b/i, "report what this unit's cleaned, in protocol: \"This unit has mucked out the barn.\"", { need: /\bunit\b/i }),
    P("task", "Request a task", "say", /\b(task|work|orders?|instructions?|chores?|assign\w*|jobs?)\b/i, "beg for a task", { need: BEG, beg: true }),
  ],
  pony: [
    P("drill", "Drill", "say", /\b(walk( on)?|trot|halt|gallop|canter|whoa|drill\w*)\b/i, "call a drill the way you call the ponies: walk on, trot, halt"),
    P("inspect", "Inspect", "say", /\b(inspect\w*|checks?|looks? over|teeth|hoo(f|ves)|hocks?|withers|fetlocks?)\b/i, "show how you inspect a pony: teeth, hooves, the set of the tail"),
    P("correct", "Correct", "say", /\b(crop|swat\w*|correct\w*|taps?|strap|smack\w*|stripes?|flicks?)\b/i, "show how you correct a pony: the crop, the swat"),
    P("lead", "Lead", "say", /\b(lead\w*|led|lead ?rope|halters?|reins?|walks? (?:it|her|him|them|the pony) (?:on|out|round|in))\b/i, "lead a pony: the halter, the lead rope, walk it on"),
    P("tack", "Tack", "say", /\bbits?\b/i, "tack a pony up: name the bit, the bridle and the harness", { need: /\bbridle/i, all: [/\bharness/i] }),
    P("praise", "Praise", "say", /\b(good (pony|girl|boy|mare|filly|colt|stallion|gelding|horse)|well done|nicely done|that's it|clever|sugar ?lumps?|apples?|carrots?|pats? (?:its|her|his|their|the) (?:neck|flank|rump))\b/i, "praise a good pony: the sugar lump, the pat on the neck"),
    P("pupil", "Request a pupil", "say", /\b(pupils?|students?|pon(y|ies)|train\w*|lessons?|track)\b/i, "beg for a pupil to train", { need: BEG, beg: true }),
  ],
  kennel: [
    P("click", "Click", "say", /click/i, "click, like the clicker: ~click~"),
    P("reward", "Reward", "say", /\b(good (girl|boy|pup|puppy|kitty|kitten|pet)|treats?|rewards?|scritch\w*|scratch\w*|pats?)\b/i, "reward a good pet: the treat, the scratch, \"good pup\""),
    P("correct", "Correct", "say", /\b(swat\w*|correct\w*|taps?|smack\w*|spank\w*|nose|no)\b/i, "show how you correct a pet: the swat, the firm no"),
    P("heel", "Heel", "say", /\b(heel\w*|at (?:its|your|my) side|by (?:its|your|my) side|close|with (?:it|me))\b/i, "call a pet to heel, the way you'd call one in"),
    P("stay", "Stay", "still", null, "show the pets how a stay's held: don't move and don't say a word for 15 seconds"),
    P("leash", "Leash", "say", /\b(leash\w*|lead|clip\w*|snap\w*|hook\w*)\b/i, "clip a leash on: say it in an emote, the clip to the collar ring", { need: /\b(collar|ring|clip\w*|snap\w*|hook\w*)\b/i }),
    P("pupil", "Request a pupil", "say", /\b(pupils?|pets?|pups?|puppies|kitt\w*|train\w*|lessons?|kennel)\b/i, "beg for a pet to train", { need: BEG, beg: true }),
  ],
  sex: [
    P("open", "Open", "present", /\b(open\w*|spreads?|parts?|mouth|lips|holes?)\b/i, "open: your mouth, your legs, whatever's asked for"),
    P("offer", "Offer", "say", /\b(use\w*|take|available|offer\w*|serve|service|holes?)\b/i, "offer yourself for use, in protocol", { need: /\bunit\b/i }),
    // (Dec 10, routines batch 4: Thank the user, Clean up, Position)
    P("thanks", "Thank the user", "say", /\b(thank\w*|grateful|gratitude)\b/i, "thank whoever used you, in protocol: \"This unit thanks you for its use.\"", { need: /\b(us(e|ed|ing)|fill\w*|load\w*|fuck\w*|serv\w*)\b/i, all: [/\bunit\b/i] }),
    P("cleanup", "Clean up", "say", /\b(lick\w*|tongue\w*|swallow\w*|lap\w*|suck\w*|mouth\w*)\b/i, "clean up after a use: licked clean, said in an emote", { need: /\bclean\w*/i }),
    P("position", "Position", "present", /\b(bend\w*|bent|over|kneel\w*|knelt|knees|presents?|spread\w*|arch\w*|rump|ass up)\b/i, "get in position: bent over or on your knees, the game's pose or said in an emote"),
    P("use", "Beg to be used", "say", /\b(use|fuck\w*|fill|take|breed)\b/i, "beg to be used", { need: BEG, beg: true }),
  ],
  breeding: [
    P("mount", "Mount", "say", /\b(mount\w*|climbs?|rides?|straddl\w*|breed\w*|hips)\b/i, "show how you mount for breedin'"),
    P("present", "Present", "present", /\b(present\w*|raises?|spreads?|tail|hips|rump|arch\w*)\b/i, "present yourself to be bred: said, or down on your knees"),
    // (Dec 10, routines batch 4: Hold it in, In heat, Thank the sire)
    P("holdit", "Hold it in", "still", null, "hold it in after a load: hips up, don't move and don't say a word for 15 seconds"),
    P("inheat", "In heat", "say", /\bheat\b/i, "say how far along your heat is, in protocol: \"This unit is in heat, two hours in.\"", { need: /\b(\d+|one|two|three|four|five|six|hours?|halfway|half|peak\w*|early|late|start\w*|end\w*|first|last|percent|nearly|almost|over|done)\b/i, all: [/\bunit\b/i] }),
    P("thanksire", "Thank the sire", "say", /\b(thank\w*|grateful|gratitude)\b/i, "thank the sire, in protocol: \"This unit thanks the sire for its seed.\"", { need: /\b(sire\w*|stud\w*|seed\w*|breed\w*|bred|load\w*|stallion|bull|cock)\b/i }),
    P("seed", "Beg for seed", "say", /\b(seed|breed\w*|fill|womb|cum|load|knock\w* up)\b/i, "beg for seed", { need: BEG, beg: true }),
  ],
  milking: [
    P("udders", "Present the udders", "present", /\b(udders?|teats?|chest|breasts?|tits?|present\w*|bares?)\b/i, "present your udders for the pump"),
    P("letdown", "Let down", "say", /\b(let ?down|milk\w*|drips?|leaks?|flows?|spray\w*|spurts?)\b/i, "let down your milk, on the word"),
    // (Dec 10, routines batch 4: Strip, Hold for the pump, Moo. Moo is a moo or a low in an emote: animal speech turns its
    // talk to moos anyway, so it comes by itself there)
    P("strip", "Strip", "say", /\b(strip\w*|squeez\w*|works? out|wrings?|last drops?|by hand|thumbs?|fingers?)\b/i, "strip the udder: the last drops worked out by hand, said in an emote", { need: /\b(teats?|udders?|drops?|milk\w*|nipples?)\b/i }),
    P("pump", "Hold for the pump", "still", null, "hold for the pump: don't move and don't say a word for 15 seconds"),
    P("moo", "Moo", "say", /\b(m+o+o+\w*|lows?|lowing|lowed|bellow\w*)\b/i, "moo for the farm: a moo, or a low in an emote"),
    P("milk", "Ask to be milked", "say", /\b(milk\w*|udders?|pump\w*|full|ache\w*|drain\w*)\b/i, "ask to be milked", { need: BEG, beg: true }),
  ],
  nugget: [
    P("hold", "Hold pose", "still", null, "hold your pose in your display: don't move and don't say a word for 15 seconds"),
    P("display", "Display", "say", /\b(display\w*|shows?|on show|posed?|admire\w*|looks?|exhibit\w*|ornament)\b/i, "display yourself: say what you're for"),
    // (Dec 10, routines batch 4: Placard, Thank the visitor, Stay full)
    P("placard", "Placard", "say", /\b(placard|display\w*|stock|exhibit\w*|specimen|on show|breedin'?g?|nugget)\b/i, "recite your placard, in protocol: \"Unit 04. Breedin' stock. On display.\"", { need: /\bunit\b/i }),
    P("visitor", "Thank the visitor", "say", /\b(thank\w*|grateful|gratitude)\b/i, "thank a visitor for lookin', in protocol: \"This unit thanks you for visiting.\"", { need: /\b(visit\w*|look\w*|view\w*|stopp\w*|coming|came|tap\w*|watch\w*)\b/i }),
    P("full", "Stay full", "still", null, "stay full after a load: don't move and don't say a word for 15 seconds, not a drop spilled"),
    P("fill", "Beg to be filled", "say", /\b(fill\w*|pump\w*|seed|breed\w*|use|loads?)\b/i, "beg to be filled", { need: BEG, beg: true }),
  ],
};
export const KINDS = Object.keys(KIND_PROTOCOLS);
export const protocolsFor = (kind) => CORE.filter((p) => !(p.not && p.not.includes(kind))).concat(KIND_PROTOCOLS[kind] || KIND_PROTOCOLS.labour);
export const protocolOf = (kind, id) => protocolsFor(kind).find((p) => p.id === id) || null;
export const isCore = (id) => CORE.some((p) => p.id === id);
// an inspection's order: who it is, how it stands, what it's doin', then its kind's own, its beg, then thanks
export function inspectOrder(kind) {
  const own = KIND_PROTOCOLS[kind] || KIND_PROTOCOLS.labour;
  const core = ["designation", "attention", "report", "standby", "speech", "acknowledge", "kneel", "count"].filter((id) => protocolOf(kind, id));
  return core.concat(own.filter((p) => !p.beg).map((p) => p.id), own.filter((p) => p.beg).map((p) => p.id), ["gratitude"]);
}
// whether what they said (or how they're standin') does this protocol. o: { unit, pose, rank }
export function heard(proto, text, o) {
  const t = String(text || ""), x = o || {};
  if (!proto) return false;
  if (proto.check === "speech") return speechOk(t);
  if (proto.check === "still") return false;   // (stillness is watched, not said)
  // (Furniture: down on all fours, the game's pose or said in an emote; the holdin' still after is watched)
  if (proto.check === "fours") return onFours(x.pose) || (!!t && !!proto.words && proto.words.test(t));
  if (proto.check === "pose" && attentionPose(x.pose)) return true;
  if ((proto.check === "present" || proto.check === "kneel") && kneels(x.pose) && t === "") return true;
  if (proto.check === "count") return countsTo(t, 5) && (!proto.need || proto.need.test(t));
  if (!t) return false;
  if (proto.unit && !unitCalled(t, x.unit)) return false;
  if (proto.words && !proto.words.test(t)) return false;
  if (proto.need && !proto.need.test(t)) return false;
  if (proto.all && !proto.all.every((re) => re.test(t))) return false;   // (Tack: the bit, the bridle and the harness, all three)
  return true;
}
// from Senior unit up, every spoken answer has to be in protocol too
export const inProtocol = (text, rank) => (rank | 0) < PROTOCOL_RANK || !firstPerson(text);

// ── how far up ──
export const stageOf = (v) => ((Number(v) || 0) >= SECOND ? "second" : (Number(v) || 0) >= HABIT ? "habit" : "hand");
export const capFor = (hypno, tier) => (hypno && (Number(tier) || 0) >= 1 ? 100 : CAP_HAND);
export const learnX = (under, corr) => (under ? 2 : 1) * (1 + Math.max(0, Math.min(100, Number(corr) || 0)) / 100);
// a protocol moved: how (hand/habit/second: a pass at that depth; slip; fought; auto; or a plain number to add)
export function gainProto(v, how, x, cap) {
  const now = Math.max(0, Math.min(100, Number(v) || 0)), c = cap == null ? 100 : cap;
  if (how === "slip" || how === "fought") return Math.max(0, now + GAIN[how]);
  const step = typeof how === "number" ? how : how === "auto" ? GAIN.auto : GAIN[how === "second" ? "second" : stageOf(now)] * (Number(x) || 1);
  return Math.max(now, Math.min(c, Math.round((now + step) * 10) / 10));
}
// the average of every protocol of theirs for this kind (missing ones count 0)
export function scoreOf(kind, core, own) {
  const list = protocolsFor(kind);
  const v = (p) => Number(((isCore(p.id) ? core : own) || {})[p.id] && ((isCore(p.id) ? core : own)[p.id].v)) || 0;
  return list.reduce((a, p) => a + v(p), 0) / list.length;
}
export function allSecond(kind, core, own) {
  return protocolsFor(kind).every((p) => (Number(((isCore(p.id) ? core : own) || {})[p.id] && ((isCore(p.id) ? core : own)[p.id].v)) || 0) >= SECOND);
}
// their rank for a kind, 0 to 5. s: { score, hours, jobs, insp, second }, g: { hypno, tier, corr }
export function rankOf(s, g) {
  const tier = g && g.hypno ? Number(g.tier) || 0 : 0, corr = Number(g && g.corr) || 0;
  let r = 0;
  for (let i = 1; i < RANK_NEED.length; i++) {
    const n = RANK_NEED[i];
    if ((Number(s.score) || 0) < n.avg || (Number(s.hours) || 0) < n.hours || (Number(s.jobs) || 0) < n.jobs || (Number(s.insp) || 0) < n.insp) break;
    if (n.gate && tier < n.gate.tier && corr < n.gate.corr) break;
    if (n.second && !s.second) break;
    r = i;
  }
  return r;
}
export const shownRank = (s, g, best) => Math.max(Math.max(0, Math.min(5, best | 0)), rankOf(s, g));
// what stands between them and the next rank, as a list of short phrases ([] at the top)
export function nextNeed(s, g, rank) {
  const i = (rank | 0) + 1; if (i >= RANK_NEED.length) return [];
  const n = RANK_NEED[i], out = [], tier = g && g.hypno ? Number(g.tier) || 0 : 0, corr = Number(g && g.corr) || 0;
  if ((Number(s.score) || 0) < n.avg) out.push("protocols averagin' " + n.avg + " (now " + Math.floor(Number(s.score) || 0) + ")");
  if ((Number(s.hours) || 0) < n.hours) out.push(n.hours + " hours on shift (now " + Math.floor(Number(s.hours) || 0) + ")");
  if ((Number(s.jobs) || 0) < n.jobs) out.push(n.jobs + " jobs done (now " + Math.floor(Number(s.jobs) || 0) + ")");
  if ((Number(s.insp) || 0) < n.insp) out.push(n.insp + " inspection" + (n.insp === 1 ? "" : "s") + " passed (now " + Math.floor(Number(s.insp) || 0) + ")");
  if (n.gate && tier < n.gate.tier && corr < n.gate.corr) out.push((g && g.hypno ? "conditioning tier " + n.gate.tier : "?hypno on and conditioning tier " + n.gate.tier) + ", or corruption " + n.gate.corr);
  if (n.second && !s.second) out.push("every protocol second nature");
  return out;
}
export const startDepth = (rank) => START_DEPTH[Math.max(0, Math.min(5, rank | 0))];

// ── the farm's own lines (the drone's are in shared/drone.js) ──
// %n their name, %u the unit, %r the rank, %f the kind, %t whoever said the number
export const PATH_LINES = {
  // a new rank, the farm noticin' (an emote about them)
  // (every one names them, %n: a line about somebody goes out by their own Companion only if it says who, 07-send.js emote)
  rank: [
    "The farm logs it: %u, %n, is a %r now. The visor's glow shifts a shade deeper.",
    "%n's file gets a new line: %r, %f. Nobody asks %n what %n thinks of that.",
    "A new rank goes on the board by %u's number: %r. Under it, smaller every time, the name %n used to answer to.",
    "%u, filed once as %n, has been promoted to %r. The farm's ledger says so, and the farm's ledger is never wrong.",
  ],
  // the unit number, off shift, givin' in: their body answers (their own emote, by their Companion)
  trigger3: [
    "%n's back straightens before %n's decided anythin', heels together, hands findin' each other behind the back. \"This unit is %u.\" Then a blink, and a flush.",
    "At the sound of %u, %n stops mid-step and comes to attention like somebody flipped a switch. \"%u. Present.\"",
    "%n's chin comes up at the number. Hands behind the back, eyes on nothin'. \"This unit is %u. Awaiting instruction.\" It takes a second to remember how to stop.",
    "\"%u—\" It's out of %n's mouth before %t's finished sayin' it, and %n's standin' to attention, hands clasped behind.",
  ],
  trigger4: [
    "There's no pause at all. %n is at attention before the word's finished, voice gone flat: \"%u, present and functional. Awaiting instruction.\"",
    "%n's whole body answers the number. Heels, spine, hands behind, chin level. \"%u. Ready.\" Nothin' in it sounds like %n.",
    "%t says it, and %n goes. Just goes: still, straight, hands behind the back, the face gone smooth and empty. \"This unit is %u.\"",
  ],
  // a protocol that's habit now, in an inspection: their body starts it (their own emote, by their Companion), %c the protocol
  habit: [
    "%n's body starts %c on its own, the program a step ahead of the thought.",
    "The visor nudges, and %n's already halfway into %c before decidin' to.",
    "%n feels %c start in the muscles first, the way it's been drilled in.",
    "Somethin' in %n goes click, and %c is already happenin'. All that's left is to finish it.",
  ],
  trigger5: [
    "%n stops. Whatever %n was a moment ago goes quiet behind the eyes. \"%u.\" Hands behind the back. Nothin' else. It waits.",
    "The number lands and there's nobody left to answer it but the unit. \"%u. Empty. Awaiting use.\"",
    "%n folds into attention like a coat put back on its hook. \"This unit is %u.\" The voice is smooth, polite, and completely empty.",
  ],
  // (Dec 9, routines batch 2, bot 11j-drone-routines.js) the board: the Unit of the shift, %c its tally
  board: [
    "The farm girl chalks a gold star on the drone board, next to %u. Unit of the shift: %n, %f, %c. Nobody asks %n if it's proud. It is.",
    "\"Unit of the shift!\" The farm girl taps the board with her chalk. %u, %n's number, sits at the top of it: %c.",
    "A little brass star gets pinned to %n's uniform, over the unit number. %u: Unit of the shift. %c, and not a fault worth mentionin'.",
    "The board gets wiped and written fresh, and %u goes back up at the top of it. %n has been the farm's best %f for two hours runnin': %c.",
    "The farm girl reads off the board to nobody in particular. \"Unit of the shift, %u.\" %n's visor glows a little brighter at it. %c.",
  ],
  // the out-of-order sign goes up (a keyholder's, or three reboots in half an hour); %t who hung it
  ooo: [
    "A hand-lettered sign goes round %n's neck, hung there by %t: OUT OF ORDER. Everythin' in %u goes quiet at once.",
    "A cardboard sign on a bit of twine goes over %n's head. OUT OF ORDER, it says, in %t's hand. %u doesn't argue. It can't.",
    "A sign gets taped across the front of %n's uniform by %t: OUT OF ORDER, DO NOT USE. %u goes still under it.",
    "OUT OF ORDER. The sign hangs crooked against %n's chest, and %u wears it like a broken vendin' machine.",
  ],
  // a litter written into the stud book by number (%n the dam, %u the drone that sired it, %c the serial numbers)
  litter: [
    "The farm girl writes it into the stud book in pencil: dam, %n; sire, %u, on shift. The young don't get names, just numbers: %c.",
    "Sired on shift by %u. The stud book takes %n's litter down by serial number, not by name: %c.",
    "\"Sire: %u. Drone stock.\" The farm girl stamps each one into the book by number for %n: %c. Names are for stock that was bred on purpose.",
  ],
};
// (Dec 9: the farm remembers what it said lately, like the drones do: shared/drone.js freshPick. A test's own rnd picks
// straight from the pool, so it can walk every line.)
const PATH_SAID = new Set();
export function pathLine(key, vars, rnd) {
  const pool = PATH_LINES[key] || [];
  if (!pool.length) return "";
  const v = vars || {};
  const line = typeof rnd === "function" ? pool[Math.floor(rnd() * pool.length)] : freshPick(pool, PATH_SAID);
  return line.replace(/%([nurftc])/g, (_, k) => String(v[k] != null ? v[k] : ""));
}
export const triggerKey = (rank) => "trigger" + Math.max(3, Math.min(5, rank | 0));
// a protocol's hint for the drone at the keyboard (%u their unit)
export const hintFor = (proto, unit) => String(proto && proto.hint || "").replace(/%u/g, "Unit " + String(unit || "00"));
