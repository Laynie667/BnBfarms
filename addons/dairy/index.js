/* WHAT'S IN THIS FILE (dairy/index.js)
   Dairy, an add-on for the farm bot: warmer, more varied milking lines, and the weekly milk certificate.

   • Lines: the bot asks this add-on for every milking line (lactation pump, Echo's pump and vendor, the
     milking stall, studs in the stall, bein' drained down). Each line is built from pieces, so the same
     words rarely come up twice: what's milking them and how hard, how full they are, and a touch of
     praise or degradation for people who switched those on. Plain farm talk, no medical words.
     Switch this add-on off (?addons off dairy) and the bot's own lines come back.
     Every piece is picked for the body being milked (a flat chest hears about its nipples, not an udder; a cock gets
     the stud's lines), and now and then a line mentions what they're wearin' or makes the noise their kind makes
     (more-lines.js holds the extra pieces and those bits).
   • Certificate: every week each person who was milked gets a certificate with their grade and how much
     they gave. The new one replaces last week's. ?cert shows yours (or somebody's, for staff).
*/
import { connect, pick, untag, fitting, bodyOf, gearOf, animalOf } from "../_lib/connect.js";
import { MORE, GEAR_TAIL, SOUND_TAIL } from "./more-lines.js";

let api = null;
function D() {
  const d = api.data();
  d.week = d.week || { key: "", ml: {} };   // this week's milk per person, counted here
  d.cert = d.cert || {};                    // member → { week, grade, ml, award, at }
  d.seen = d.seen || {};                    // member → last p.totals.milked we saw
  return d;
}

// ── line pieces ────────────────────────────────────────────
// %n% name · %g% the gear's name · %ml% how much this time
const PUMP = [
  [ // gentle
    "The pump on %n%'s nipples gives a slow, patient tug, and warm milk beads up and drips into the bottles",
    "%n%'s pump purrs along soft and lazy, coaxing milk out a few drops at a time",
    "The cups on %n%'s teats pull gentle as a calf, and milk trickles down into the bottles",
    "%n%'s pump barely draws, just enough to keep their nipples tingling and the milk dripping",
  ],
  [ // steady
    "The pump settles into a firm, steady rhythm on %n%, teats stretching into the cups with every pull",
    "Milk runs in thin, steady streams down the tubes from %n%'s swollen nipples",
    "Pull, release, pull: %n%'s pump works them like clockwork, and the bottles fill a finger at a time",
    "The pump draws long and deep on %n%'s teats, and they sigh as the milk lets down",
  ],
  [ // hard
    "The pump on %n% is cranked all the way up, stretching their nipples long and wringing out hot spurts",
    "%n% squirms in the pump as it sucks hard and fast, milk spraying into the bottles",
    "The pump hauls on %n%'s teats like it's angry at them, and the milk comes in gushes",
    "Every hard pull of the pump drags a whimper and a spurt of milk out of %n%",
  ],
];
const ECHO = [
  ["The %g% sighs along on %n%, and a thin line of milk creeps up the hose",
   "%n%'s %g% works slow and patient: drip, drip, into the tank",
   "The %g% hums softly on %n%, sipping at them more than milking"],
  ["Milk flows steady up the %g%'s hose from %n%, and the tank's filling nicely",
   "The %g% has %n% let down good now; warm milk pulses up the line with every pull",
   "%n% leans into the %g%'s rhythm, milk running steady into the tank"],
  ["%n% is so worked up the %g% can barely keep up. Milk gushes up the hoses into the tank",
   "The %g%'s tank sloshes as %n%, flushed and needy, pours milk into it",
   "The %g% roars on %n%, and the hoses jump with every hard gush of milk"],
];
const FULL = {
  high: [", their udder still tight and heavy with plenty more to give", ". They're so full it aches, and every pull is a relief",
    ", milk leaking from both sides at once"],
  mid: [", their udder softening as it empties", ". They're about half drained and still dripping", ""],
  low: [", but they're nearly empty now and the pulls come up thin", ". There's hardly anything left, and the pump has to work for every drop",
    ", their teats sore and their udder soft and spent"],
};
const PRAISE = [" Such a good animal, giving so much.", " Such a good milker.", " The farm's proud of you, sugar.", " Look at all that. Lovely."];
const DEGRADE = [" Nothing but a dairy animal, and a leaky one at that.", " That's all you're good for, and you know it.",
  " Dripping like a broken tap. Pathetic little milker."];
const STALL_MILK = [
  "The stall's cups latch onto %n%'s teats and pull in a slow, rolling rhythm, milk running down the lines into the bucket",
  "%n% shifts their weight in the stall as the machine milks them, warm milk drumming into the bucket",
  "The stall's milker draws on %n% long and steady, and they let out %s%",
  "Milk streams from %n% into the stall's bucket while they rest their head on the rail",
];
const STALL_SEMEN = [
  "%n%'s %c% cock is sealed in the stall's wet sleeve, and it strokes them root to tip in a slow, steady rhythm. Their hips twitch with every squeeze",
  "The stall milks %n%'s %c% cock like it's any other teat, and seed spurts into the jar in thick pulses",
  "A warm, buzzing cup hugs %n%'s balls while the sleeve works their cock. %n% is a moaning, dripping mess in the stall",
  "%n% bucks in the stall as the sleeve pulls another load out of them, the jar filling one hot pulse at a time",
];
const DONE = ["The stall eases off once %n% is down to a quarter, teats sore and still dripping. Good job, sweetie. Off you go.",
  "The stall's cups let go of %n% with a wet pop. They're down to a quarter, soft and spent, and wobble out of the stall."];
const DONE_SEMEN = ["The stall wrings %n% down to the last quarter and lets go. Balls aching and light, legs wobbly. Good stud.",
  "The sleeve finally slides off %n%'s spent cock. They're down to a quarter and their knees are shaking."];
const DRY = ["The %g% pulls %n% completely dry. Every last drop is in the tank, and their teats are pink and tender.",
  "%n% is milked out: the %g% sucks at nothing but air, and they sag with relief."];

// the Oct 15 pieces (more-lines.js)
for (let t = 0; t < 3; t++) { PUMP[t].push(...MORE.PUMP[t]); ECHO[t].push(...MORE.ECHO[t]); }
for (const k of ["high", "mid", "low"]) FULL[k].push(...MORE.FULL[k]);
PRAISE.push(...MORE.PRAISE); DEGRADE.push(...MORE.DEGRADE); STALL_MILK.push(...MORE.STALL_MILK); STALL_SEMEN.push(...MORE.STALL_SEMEN);
DONE.push(...MORE.DONE); DONE_SEMEN.push(...MORE.DONE_SEMEN); DRY.push(...MORE.DRY);

const cap = (w) => String(w || "").charAt(0).toUpperCase() + String(w || "").slice(1);
// who's bein' milked: their body, what they've got on, and their kind (an older bot just gets the lines for anybody)
const who = (i) => Object.assign({}, i, { body: bodyOf(api, i.mn), on: gearOf(api, i.mn), an: animalOf(api, i.mn) });
// one piece, picked to fit their body, the tag taken off
const part = (list, i) => untag(pick(fitting(list, i.body)));
// (Dec 28, seen live: "a set of teats with a animal attached") "a" in front of a filled-in word becomes "an" before a vowel
const anOK = (w) => /^(?!uni|use|usu|ur[aio]|eu|ewe|one\b|once)[aeiou]/i.test(String(w || ""));
const say = (s, i) => s.replace(/\b([Aa]) %(a|c|g)%/g, (m, A, k) => { const w = k === "a" ? i.an.a : k === "c" ? (i.cock || "") : (i.gear || "milker"); return A + (anOK(w) ? "n " : " ") + "%" + k + "%"; })
  .replace(/%n%/g, i.name).replace(/%g%/g, i.gear || "milker").replace(/%c%/g, i.cock || "").replace(/%ml%/g, i.ml || "")
  .replace(/%a%/g, i.an.a).replace(/%Call%/g, cap(i.an.call)).replace(/%call%/g, i.an.call).replace(/%S%/g, cap(i.an.sound)).replace(/%s%/g, i.an.sound);
// (Dec 28, seen live: "…%n's udder sways under the stall's cups…, their udder soft and nearly spent") a pump line that's
// already said udder gets a fullness that doesn't say it again
const fullness = (i, said) => { const L = i.full > 0.7 ? FULL.high : i.full > 0.35 ? FULL.mid : FULL.low, w = /udder/i.test(said || "") ? L.filter((l) => !/udder/i.test(l)) : L;
  return part(fitting(w, i.body).length ? w : L, i); };
const lead = (list, i) => { const p = part(list, i); return p + fullness(i, p); };
// (Dec 28) a taunt or praise that names how much is comin' has to match the line it ends: "Drip, drip, drip" came after
// "a steady stream", and "Look at that yield" after "the bottles fill one drop at a time"
const FLOW_FIT = [[/drip, drip/i, (i) => tier(i.level) === 0 || i.full <= 0.35], [/good, full/i, (i) => i.full > 0.35], [/look at that yield/i, (i) => tier(i.level) > 0 && i.full > 0.35]];
const flowFits = (list, i) => list.filter((l) => FLOW_FIT.every(([re, ok]) => !re.test(l) || ok(i)));
const tail = (i) => (i.degrade && Math.random() < 0.5 ? part(flowFits(DEGRADE, i), i) : i.praise && Math.random() < 0.5 ? part(flowFits(PRAISE, i), i) : "");
// now and then: a bit about what they're wearin', or the noise their kind makes
function extra(i) {
  const r = Math.random();
  if (r < 0.25) { const on = Object.keys(GEAR_TAIL).filter((k) => i.on[k] && GEAR_TAIL[k].length); if (on.length) return pick(GEAR_TAIL[pick(on)]); }
  if (r > 0.8) return pick(SOUND_TAIL);
  return "";
}
const tier = (level) => (level <= 1 ? 0 : level <= 2 ? 1 : 2);
const build = (f) => (raw) => { const i = who(raw); return say(f(i), i); };

const lines = {
  pump: build((i) => lead(PUMP[tier(i.level)], i) + ". +" + i.ml + "." + extra(i) + tail(i)),
  echo: build((i) => lead(ECHO[tier(i.level)], i) + ". +" + i.ml + "." + extra(i) + tail(i)),
  stallMilk: build((i) => lead(STALL_MILK, i) + "." + extra(i) + tail(i)),
  stallSemen: build((i) => part(STALL_SEMEN, i) + "." + extra(i) + tail(i)),
  stallDone: build((i) => part(DONE, i)),
  stallDoneSemen: build((i) => part(DONE_SEMEN, i)),
  gearDry: build((i) => part(DRY, i)),
};

// ── the weekly certificate ─────────────────────────────────
const AWARDS = { "A+": "Blue-Ribbon Milker", A: "Grade A Dairy", B: "Good Steady Producer", C: "Doing Their Best", D: "Needs More Milking" };
function tick() {
  const d = D(), wk = api.weekKey();
  // count what each person gave this week (from the bot's own milk totals)
  for (const mn of api.here()) {
    const p = api.prod(mn); if (!p || !p.totals) continue;
    const was = d.seen[mn], now = p.totals.milked || 0;
    if (was !== undefined && now > was) d.week.ml[mn] = (d.week.ml[mn] || 0) + (now - was);
    d.seen[mn] = now;
  }
  if (d.week.key && d.week.key !== wk) {
    // a new week: last week's certificates replace the ones before
    for (const [mn, ml] of Object.entries(d.week.ml)) {
      if (!(ml >= 1)) continue;
      const grade = api.milkGrade(Number(mn)) || "C";
      d.cert[mn] = { week: d.week.key, grade, ml: Math.round(ml), award: AWARDS[grade] || AWARDS.C, at: Date.now() };
      api.notice(Number(mn), "📜 Your milk certificate for last week: " + certText(Number(mn)));
    }
    d.week = { key: wk, ml: {} };
  }
  if (!d.week.key) d.week.key = wk;
  api.save();
}
const certText = (mn) => { const c = D().cert[mn]; return c ? "Grade " + c.grade + " · " + api.ml(c.ml) + " · \"" + c.award + "\" (week of " + c.week + ")" : null; };

function companion(mn) {
  const p = api.prod(mn); if (!api.rec(mn) || !p || !api.makesMilk(mn)) return null;
  const d = D(), c = certText(mn), soFar = d.week.ml[mn] || 0;
  return { cards: [{ title: "Milk certificate", text: c || "No certificate yet. Get milked this week and you'll get one when the week turns over.",
    lines: [["Milked so far this week", api.ml(soFar)]], buttons: [{ label: "Milk board", cmd: "board" }] }] };
}

connect({
  name: "dairy",
  label: "Dairy",
  version: __ADDON_VERSION__,   // (its addon.json's, put in by the build)
  guide: "Warmer, more varied milking lines (pumps, Echo's pump and vendor, the milking stall), with a touch of praise or degradation if you switched those on. " +
    "Every week you get a milk certificate with your grade and how much you gave; the new one replaces last week's. ?cert shows yours.",
  setup(a) { api = a; D(); },
  commands: {
    cert: { usage: "cert", aliases: ["certificate"], private: true, run: (c) => {
      const t = c.args[0] ? c.api.find(c.args[0]) : c.sender;
      if (t !== c.sender && !c.api.isStaff(c.sender)) return c.reply("Only staff look at somebody else's certificate, sugar.");
      if (!t) return c.reply("Who's that, hon?");
      c.reply("📜 " + (certText(t) || c.api.name(t) + " doesn't have a certificate yet.") + " · so far this week: " + c.api.ml(D().week.ml[t] || 0));
    } },
  },
  on: { tick },
  lines,
  companion,
});
