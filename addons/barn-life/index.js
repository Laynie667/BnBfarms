/* WHAT'S IN THIS FILE (barn-life/index.js)
   Barn life, an add-on for the farm bot: food, water, grooming and milk-drunk.

   • Opt-in, per person: ?needs on. Nobody gets hungry or reminded unless they switched it on, and
     proprietors can switch the whole thing off with ?needs farm off.
   • Food, water and grooming only go down while you're in the farm room (no coming back starving).
     Food lasts about 8 hours, water about 6, grooming about a day.
   • Eat at a trough spot (trough-1, trough-barn…) and drink at a water spot (water-1…): ?eat / ?drink
     (Dec 28: or by what's on the room's own map: a pond, the sea, a well, a fountain, the pet bowls to drink; the pet
     bowls, a table, a kitchen, a cake, a campfire to eat, which never run out)
     there, or use BC+'s or MPA's "Eat From Bowl" / "Drink From Bowl" while standing on one. Their own
     BC+/MPA pet meters fill as usual; this is the farm keeping count.
   • Troughs hold 20 helpings and can run empty; staff refill them with ?refill <trough> standing next to it
     (a staff point each). Water spots never run empty.
   • Grooming: staff ?groom <who> standing next to them (a staff point).
   • Reminders come at a quarter and at a tenth, at most once every 30 minutes, privately.
   • Well fed, watered and groomed stock milk a little better (×1.1); hungry or thirsty stock less (×0.75).
   • Play and evenin' turn-out, for the herd to do with no staff around: see herd.js.
   • Milk-drunk: drinking somebody's milk (?nurse / nursing) makes you content, then sleepy, then
     milk-drunk. It wears off one step every 7 minutes. Richer milk (grade A) counts extra.
   • Fed through a tube (an auto-feed gag, the cursed funnel): what's in it counts. Water waters, slop feeds, milk does
     both and makes you milk-drunk, cum feeds, piss waters a little. Past full, a "stuffed" line now and then.
   • Lines fit who's eatin' or bein' groomed (more-lines.js): their kind (a cow chews, a pig roots, a cat picks), their
     hands (tied or pawed: face first into the trough), a gag (they eat and drink round it, messily; a funnel gets
     water poured down it), and what they wear gets groomed too (latex polished, a harness oiled).
*/
import { connect, pick, between, fill, lineFor, gearOf, animalOf, mapNear } from "../_lib/connect.js";
import * as M from "./more-lines.js";
import { herdSetup, herdTick, herdCommands, herdCards, HERD_GUIDE } from "./herd.js";   // play, and evenin' turn-out

const FULL = 100;
const PER_H = { food: 100 / 8, water: 100 / 6, groom: 100 / 24 };   // how fast each need drops, per hour in the room
const TROUGH_HELPINGS = 20;
const DRUNK = ["", "content", "sleepy", "milk-drunk"];
const DRUNK_DECAY_MIN = 7;

let api = null;
function D() {
  const d = api.data();
  d.optIn = d.optIn || {}; d.needs = d.needs || {}; d.troughs = d.troughs || {}; d.drunk = d.drunk || {};
  return d;
}
const on = (mn) => !D().farmOff && !!D().optIn[mn] && !!api.rec(mn);
function needsOf(mn) {
  const d = D();
  return (d.needs[mn] = d.needs[mn] || { food: FULL, water: FULL, groom: FULL, t: Date.now(), warned: {}, said: 0 });
}
const near = (mn, prefix) => Object.keys(api.spots()).find((n) => n.startsWith(prefix) && api.onSpot(mn, n, 1)) || null;

// ── lines (plain farm talk; %name% is the animal) ──────────
const EAT = [
  "%name% buries their face in the trough and eats like they haven't seen food in days, chewing noisily.",
  "%name% noses through the feed at the trough, picking out the best bits before gobbling the rest.",
  "%name% kneels at the trough and eats without using their hands, crumbs all over their chin.",
];
const DRINK = [
  "%name% laps at the water trough, slurping loudly until their chin is dripping.",
  "%name% dunks their face in the water and drinks long and deep, coming up gasping.",
  "%name% drinks greedily from the water trough, splashing half of it down their chest.",
];
const GROOM = [
  "%by% brushes %name% down with long, firm strokes, working the tangles out until they're glossy and sighing.",
  "%by% curries %name% from neck to tail, then smooths them down with a soft brush. %name% leans into every stroke.",
  "%by% gives %name% a proper grooming: brushed, wiped down and checked over, ready for show.",
];
const REMIND = {
  food: ["Your tummy rumbles, %name%. The trough's waitin'.", "You're gettin' mighty hungry, %name%. Go eat at the trough."],
  water: ["Your mouth's gone dry, %name%. Get to the water.", "You're thirsty, %name%. The water trough never runs dry."],
  groom: ["You're lookin' scruffy, %name%. Ask a farmhand for a brushin'."],
};
const DRUNK_LINES = {
  1: ["A warm, content feeling spreads through %name%'s belly. They lick their lips, wanting more."],
  2: ["%name%'s eyelids droop. Full of warm milk, they sway a little where they stand, sleepy and soft.",
      "%name% yawns, cheeks flushed and belly warm, leaning on whoever's closest."],
  3: ["%name% is completely milk-drunk: glassy-eyed, giggly and boneless, mumbling about more.",
      "%name% wobbles on their feet, drunk on milk, a dreamy smile on their face and a dribble on their chin."],
};

EAT.push(...M.EAT); DRINK.push(...M.DRINK); GROOM.push(...M.GROOM);
for (const k of Object.keys(M.REMIND)) REMIND[k].push(...M.REMIND[k]);
for (const k of Object.keys(M.DRUNK_LINES)) DRUNK_LINES[k].push(...M.DRUNK_LINES[k]);
// which pool, for who they are and what they've got on
const kindOf = (mn) => animalOf(api, mn);
const bound = (g) => !!(g.arms || g.paws || g.hands);
// their own kind's lines, else their closest cousin's (a pup eats like a dog, a kitty like a cat: connect.js KIN)
const kindLines = (T, mn) => { const k = kindOf(mn); return T[k.key] || (k.kin && T[k.kin]) || null; };
function eatPool(mn, g) {
  if (mouthFull(mn) && Math.random() < 0.8) return M.EAT_GAG;
  const k = kindLines(M.EAT_KIND, mn);
  if (bound(g) && Math.random() < 0.7) return M.EAT_BOUND;
  return k && Math.random() < 0.6 ? k : EAT;
}
function drinkPool(mn, g) {
  if (api.funnelOn && api.funnelOn(mn)) return M.DRINK_FUNNEL;
  if (mouthFull(mn) && Math.random() < 0.8) return M.DRINK_GAG;
  const k = kindLines(M.DRINK_KIND, mn);
  if (bound(g) && Math.random() < 0.7) return M.DRINK_BOUND;
  return k && Math.random() < 0.5 ? k : DRINK;
}
function groomPool(mn) {
  const g = gearOf(api, mn), on = Object.keys(M.GROOM_GEAR).filter((k) => g[k]), k = kindLines(M.GROOM_KIND, mn), r = Math.random();
  if (on.length && r < 0.35) return M.GROOM_GEAR[pick(on)];
  return k && r < 0.75 ? k : GROOM;
}
const words = (mn, extra) => Object.assign({ name: api.name(mn), a: kindOf(mn).a, call: kindOf(mn).call }, extra || {});
// a gag never keeps them from the trough or the water: they eat and drink round it, messily (Laynie, Oct 19: "the gags
// stop players from eating and drinking at the trough, so need to skip checking gags when it comes to their barn life")
const mouthFull = (mn) => { const g = gearOf(api, mn); return !!(api.holeBlocked && api.holeBlocked(mn, "mouth")) || !!g.gag || !!g.ringGag; };

// ── needs over time ────────────────────────────────────────
function tick() {
  if (D().farmOff) return;
  const now = Date.now(), here = new Set(api.here());
  for (const [k, n] of Object.entries(D().needs)) {
    const mn = Number(k);
    if (!on(mn) || !here.has(mn)) { n.t = now; continue; }   // only while they're in the room
    const h = (now - (n.t || now)) / 3600000; n.t = now;
    for (const need of ["food", "water", "groom"]) n[need] = Math.max(0, n[need] - PER_H[need] * h);
    remind(mn, n);
  }
  // milk-drunk wears off a step at a time
  for (const [k, x] of Object.entries(D().drunk)) {
    if (now - x.t < DRUNK_DECAY_MIN * 60000) continue;
    x.lvl--; x.t = now;
    if (x.lvl <= 0) { delete D().drunk[k]; api.notice(Number(k), "🥛 The milk-drunk haze lifts. You're clear-headed again."); }
  }
  api.save();
}
function remind(mn, n) {
  if (Date.now() - (n.said || 0) < 30 * 60000) return;
  for (const need of ["water", "food", "groom"]) {
    const lvl = n[need] <= 10 ? 10 : n[need] <= 25 ? 25 : 0;
    if (!lvl || (n.warned[need] || 100) <= lvl) continue;
    n.warned[need] = lvl; n.said = Date.now();
    api.notice(mn, (need === "water" ? "💧 " : need === "food" ? "🌾 " : "🪮 ") + fill(lineFor(api, mn, REMIND[need], "remind:" + need), words(mn)));
    return;
  }
}

// ── eating, drinking, grooming ─────────────────────────────
function eat(mn, reply, how) {
  if (!on(mn)) return reply("Barn life isn't on for you, sugar. ?needs on switches it on.");
  const t = near(mn, "trough");
  // (Dec 28) no trough by them, but somethin' to eat on the room's own map (the pet bowls, a table, a campfire): that feeds them, and never runs out
  if (!t) {
    const at = mapNear(api, mn, "food");
    if (!at) return reply("You need to be at a trough to eat, sugar (a spot called trough-…), or by somethin' on the map to eat from, like the pet bowls.");
    const n = needsOf(mn);
    if (n.food >= 95) return reply("You're stuffed already, sugar.");
    n.food = Math.min(FULL, n.food + 50); n.warned.food = 100;
    api.emote("🌾 " + fill(lineFor(api, mn, eatPool(mn, gearOf(api, mn)), "eat"), words(mn)), mn);
    api.save();
    if (how !== "bowl") reply("🌾 Food " + Math.round(n.food) + "%, from " + at + ".");
    return;
  }
  const d = D(), left = d.troughs[t] === undefined ? TROUGH_HELPINGS : d.troughs[t];
  if (left <= 0) { api.notifyStaff("🌾 " + t + " is empty and " + api.name(mn) + " is hungry. ?refill " + t + " standing next to it.", true); return reply("The trough's licked clean, hon. I've told staff it needs fillin'."); }
  const n = needsOf(mn);
  if (n.food >= 95) return reply("You're stuffed already, sugar.");
  d.troughs[t] = left - 1; n.food = Math.min(FULL, n.food + 50); n.warned.food = 100;
  api.emote("🌾 " + fill(lineFor(api, mn, eatPool(mn, gearOf(api, mn)), "eat"), words(mn)), mn);
  api.save();
  if (how !== "bowl") reply("🌾 Food " + Math.round(n.food) + "% · the trough has " + d.troughs[t] + " helpings left.");
}
function drink(mn, reply, how) {
  if (!on(mn)) return reply("Barn life isn't on for you, sugar. ?needs on switches it on.");
  // (Dec 28) a farm water spot, or water on the room's own map right by them (the pond, a well, the pet bowls): Laynie stood
  // by the pond and was told she needed "a spot called water-"
  const at = near(mn, "water") ? "" : mapNear(api, mn, "water");
  if (!near(mn, "water") && !at) return reply("You need to be by water to drink, sugar: a pond, a well, a fountain, the pet bowls, or a farm water spot (one called water-…).");
  const n = needsOf(mn);
  if (n.water >= 95) return reply("You're not thirsty right now, hon.");
  n.water = Math.min(FULL, n.water + 60); n.warned.water = 100;
  api.emote("💧 " + fill(lineFor(api, mn, drinkPool(mn, gearOf(api, mn)), "drink"), words(mn)), mn);
  api.save();
  if (how !== "bowl") reply("💧 Water " + Math.round(n.water) + "%" + (at ? ", from " + at : "") + ".");
}

// the farm girl grooms whoever stands next to her (the bot, Oct 26): it counts like a staff brushin'
function groomedByFarm(mn) {
  if (!on(mn)) return;
  const n = needsOf(mn); n.groom = Math.min(FULL, n.groom + 60); n.warned.groom = 100; api.save();
}

// fed through a tube: an auto-feed gag, or the cursed funnel. What came down it decides what it does (Laynie, Nov 17):
// per 150 mL, [food, water]. Water waters, slop feeds, milk does both (and makes you milk-drunk, like nursing), cum feeds,
// piss waters a little. The farm already said the feedin' line; this only keeps count, and says so once they're stuffed.
const FED = { water: [0, 15], slop: [12, 3], milk: [8, 8], cum: [8, 2], piss: [0, 8] };
const STUFFED = [
  "%name%'s belly is round and tight from the feeder, and it keeps right on pourin'. They're stuffed fuller than any trough.",
  "%name% lets out a soft, helpless groan: the feeder's filled them past full, and their belly sloshes when they shift.",
  "There's no room left in %name%, but the tube doesn't care. They're stuffed, glassy-eyed and gurglin'.",
  "%name% is fed fat and full, belly bulgin', and the tube still drips into them.",
  "Every swallow's a struggle now: %name% is so full of the feeder's pourin' they can feel it sittin' high in their chest.",
];
const STUFFED_EVERY_MIN = 45;
function onFed(mn, ml, kind) {
  if (!on(mn)) return;
  const n = needsOf(mn), [f, w] = FED[kind] || FED.slop, k = Math.max(0, Number(ml) || 150) / 150;
  const wasFull = n.food >= 99 && n.water >= 99;
  n.food = Math.min(FULL, n.food + f * k); n.water = Math.min(FULL, n.water + w * k);
  if (f) n.warned.food = 100;
  if (w) n.warned.water = 100;
  if (kind === "milk") milkDrunk(null, mn, ml, "");
  if (wasFull && Date.now() - (n.stuffedAt || 0) > STUFFED_EVERY_MIN * 60000) {
    n.stuffedAt = Date.now();
    api.emote("🍼 " + fill(lineFor(api, mn, STUFFED, "stuffed"), words(mn)), mn);
  }
  api.save();
}

// milk-drunk: each drink of milk adds a step (grade A milk, or a big drink, adds two)
function milkDrunk(milker, drinker, ml, grade) {
  if (!on(drinker)) return;
  const d = D(), x = d.drunk[drinker] = d.drunk[drinker] || { lvl: 0, t: Date.now() };
  const before = x.lvl;
  x.lvl = Math.min(3, x.lvl + (/^A/.test(grade || "") || ml >= 150 ? 2 : 1)); x.t = Date.now();
  api.face(drinker, "milkdrunk", x.lvl * 7 * 60);
  if (x.lvl !== before) {
    const line = fill(lineFor(api, drinker, DRUNK_LINES[x.lvl], "drunk:" + x.lvl), words(drinker));
    if (x.lvl === 3) api.emote("🥛 " + line, drinker); else api.privateEmote(drinker, line);
  }
  api.save();
}

// BC+ and MPA bowl activities count when done on a trough or water spot
function onActivity(data) {
  const a = api.activityInfo(data);
  if (a.src !== a.tgt || !on(a.src)) return;
  const noop = () => {};
  if (/Bowl_?Eat$/i.test(a.act) && (near(a.src, "trough") || mapNear(api, a.src, "food"))) eat(a.src, noop, "bowl");
  else if (/Bowl_?Drink$/i.test(a.act) && (near(a.src, "water") || mapNear(api, a.src, "water"))) drink(a.src, noop, "bowl");
}

// ── commands ───────────────────────────────────────────────
const bar = (v) => Math.round(v) + "%";
function cmdNeeds(c) {
  const { sender, args, api: A } = c, d = D(), w = String(args[0] || "").toLowerCase();
  if (w === "farm") {
    if (!A.isProprietor(sender)) return c.reply("Only proprietors switch barn life on or off for the whole farm, sugar.");
    const v = String(args[1] || "").toLowerCase();
    d.farmOff = v ? v === "off" : !d.farmOff; A.save();
    return c.reply("🌾 Barn life for the whole farm: " + (d.farmOff ? "OFF. Nobody gets hungry or reminded." : "ON (for everyone who said ?needs on)."));
  }
  if (!A.rec(sender)) return c.reply("You'll need to be on the farm's books first, sugar.");
  if (w === "on" || w === "off") {
    if (w === "on") { d.optIn[sender] = true; needsOf(sender).t = Date.now(); } else delete d.optIn[sender];
    A.save();
    return c.reply(w === "on" ? "🌾 Barn life ON. You'll get hungry, thirsty and scruffy over time (only while you're here). Eat at a trough, drink at a water spot, and ask staff to groom you. ?needs off any time."
      : "🌾 Barn life OFF. No more hunger, thirst or reminders.");
  }
  if (!on(sender)) return c.reply("🌾 Barn life is off for you" + (d.farmOff ? " (switched off farm-wide)" : "") + ". ?needs on switches it on.");
  const n = needsOf(sender), x = d.drunk[sender];
  c.reply("🌾 Food " + bar(n.food) + " · 💧 Water " + bar(n.water) + " · 🪮 Grooming " + bar(n.groom) + (x ? " · 🥛 " + DRUNK[x.lvl] : ""));
}
function cmdRefill(c) {
  const { sender, args, api: A } = c, d = D();
  const t = String(args[0] || "").toLowerCase() || near(sender, "trough");
  if (!t || !A.spot(t) || !t.startsWith("trough")) return c.reply("Which trough, sugar? ?refill trough-1, standin' next to it.");
  if (!A.onSpot(sender, t, 1)) return c.reply("You need to be standin' at " + t + " to fill it, hon.");
  d.troughs[t] = TROUGH_HELPINGS; A.staffPoints(sender, 1, "refill"); A.save();
  A.emote("🌾 " + A.name(sender) + " hauls a sack over and fills " + t + " to the brim with fresh feed.", sender);
}
// one animal groomin' another
const GROOM_STOCK = [
  "%by% nuzzles in close and grooms %name% from ears to rump, slow and thorough, till their coat lies smooth.",
  "%by% licks and nibbles along %name%'s neck and shoulders, groomin' them the way stock do. %name% leans into it.",
  "%by% works over %name% with tongue and teeth and nose, pickin' out the straw, and doesn't skip the good spots.",
  "%name% holds still and sighs while %by% grooms them, flank to flank, both of them warm and drowsy by the end.",
  "%by% combs through %name%'s hair with their fingers, then nuzzles behind an ear. %name%'s tail gives them away.",
];
GROOM_STOCK.push(...M.GROOM_STOCK);
function cmdGroom(c) {
  const { sender, args, api: A } = c;
  const t = A.find(args[0]);
  if (!A.rec(sender) || !(A.rec(sender).roles || []).length) return c.reply("Groomin's for folks on the farm's books, sugar. ?apply gets you started.");
  if (!t || !A.rec(t)) return c.reply("Who are we groomin', sugar? ?groom <who>, standin' next to them.");
  if (t === sender) return c.reply("You can't reach your own back, sugar. Ask somebody to groom you.");
  if (!on(t)) return c.reply(A.name(t) + " doesn't have barn life on, so there's nothin' to track. Brush 'em anyway, they'll like it!");
  const me = A.pos(sender), them = A.pos(t);
  if (!me || !them || Math.max(Math.abs(me.X - them.X), Math.abs(me.Y - them.Y)) > 1) return c.reply("Get right up next to " + A.name(t) + " to groom 'em, hon.");
  const n = needsOf(t);
  n.groom = FULL; n.warned.groom = 100; if (A.isStaff(sender)) A.staffPoints(sender, 1, "groom"); A.save();
  A.emote("🪮 " + fill(lineFor(A, t, A.isStaff(sender) ? groomPool(t) : GROOM_STOCK, "groom"), words(t, { by: A.name(sender) })), t);
}

// ── production: fed and groomed stock milk better ──────────
function rate(mn) {
  if (!on(mn)) return 1;
  const n = needsOf(mn);
  if (n.food < 25 || n.water < 25) return 0.75;
  if (n.food >= 60 && n.water >= 60 && n.groom >= 50) return 1.1;
  return 1;
}

// ── the Companion's cards ──────────────────────────────────
function companion(mn) {
  if (!api.rec(mn)) return null;
  const d = D(), cards = herdCards(mn);
  const tg = { label: "Barn life (food, water, grooming)", desc: "Only while you're here. Reminders come privately, at most every 30 minutes.", on: !!d.optIn[mn], cmd: "needs " + (d.optIn[mn] ? "off" : "on") };
  if (!on(mn)) cards.push({ title: "Barn life", toggles: [tg], note: d.farmOff ? "Switched off farm-wide right now." : undefined });
  else {
    const n = needsOf(mn), x = d.drunk[mn];
    const kind = (v) => (v < 25 ? "alert" : v >= 60 ? "good" : undefined);
    // me: on the Livestock panel's Me tab, next to your milk (a Companion 0.46+; older ones show it under Farm extras)
    cards.push({ title: "Barn life", me: true, toggles: [tg],
      bars: [{ label: "🌾 Food", value: bar(n.food), pct: n.food, kind: kind(n.food) }, { label: "💧 Water", value: bar(n.water), pct: n.water, kind: kind(n.water) },
        { label: "🪮 Grooming", value: bar(n.groom), pct: n.groom, kind: kind(n.groom) }],
      chips: x ? [{ text: "🥛 " + DRUNK[x.lvl], kind: "acc" }] : undefined,
      buttons: [{ label: "Eat (at a trough)", cmd: "eat" }, { label: "Drink (at water)", cmd: "drink" }],
      note: rate(mn) > 1 ? "Well kept: you're milkin' a little better." : rate(mn) < 1 ? "Hungry or thirsty: your milk's slowin' down." : undefined });
  }
  if (api.isStaff(mn)) {
    const tr = Object.keys(api.spots()).filter((n) => n.startsWith("trough"));
    if (tr.length) cards.push({ staff: true, title: "Troughs", lines: tr.map((t) => [t, (d.troughs[t] === undefined ? TROUGH_HELPINGS : d.troughs[t]) + " / " + TROUGH_HELPINGS]),
      input: { placeholder: "Bessie", label: "Groom (stand next to them)", cmd: "groom" }, note: "Refill a trough with ?refill <trough> standin' next to it." });
  }
  return { cards };
}

connect({
  name: "barn-life",
  label: "Barn life",
  version: __ADDON_VERSION__,   // (its addon.json's, put in by the build)
  guide: "?needs on to get hungry, thirsty and scruffy while you're on the farm (?needs off stops it). Eat at a trough spot with ?eat, drink at a water spot with ?drink " +
    "(BC+ and MPA bowl activities count there too). Staff: ?groom <who> next to them, ?refill <trough> next to it. Drinking milk makes you content, then sleepy, then milk-drunk. " +
    "Proprietors: ?needs farm on|off." + HERD_GUIDE,
  setup(a) { api = a; D(); herdSetup(a, D, needsOf, on); },
  commands: {
    ...herdCommands,
    needs: { usage: "needs on|off", private: true, run: cmdNeeds },
    eat: { usage: "eat", run: (c) => eat(c.sender, c.reply) },
    drink: { usage: "drink", run: (c) => drink(c.sender, c.reply) },
    refill: { usage: "refill <trough>", rank: "staff", run: cmdRefill },
    groom: { usage: "groom <who>", run: cmdGroom },   // stock can groom each other too
  },
  on: { tick: () => { tick(); herdTick(); }, activity: onActivity, nurse: milkDrunk, groomed: groomedByFarm, fed: onFed },
  rates: { milk: rate },
  companion,
});
