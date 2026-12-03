/* WHAT'S IN THIS FILE (lines-seed.js)
   The lines for seed and the Breeder's Seal (seed.js). %t is the one bein' filled, %b who did it, %s whose seed it is
   ("Alexia's", or "their own"), %a how much ("500 mL", "2 gallons"), %l how big a load that is in the farm's words,
   %h the hole (pussy, ass, throat, nipples), %w several holes ("pussy, ass and throat"), %g the gear or the seal, %x
   how much spilled, %S the seal's maker.
   In story order: how it goes in, where it lands (by hole, small, big, or huge), what spills, the seal holdin' it,
   the seal turnin' somebody else away, the belly fillin', the drips after, the seal goin' in, the seal comin' out.
   Then room in the belly (Dec 2): a Capacity Serum, a Stretch Tonic goin' in and wearin' off, a belly trainer goin'
   on and doin' its work. %c is all the belly holds now.
*/
import { LINES } from "./lines.js";

LINES.seed = {
  // ── how it goes in ──
  open_needle: [
    "%b fits the syringe's nozzle in and pushes the plunger home, slow and steady.",
    "%b lines up the syringe, slides it in, and empties it with one long squeeze.",
    "%b works the nozzle in deep and leans on the plunger till it bottoms out.",
    "%b holds %t still with one hand and pushes the plunger down with the other.",
    "%b eases the baster in and squeezes, and keeps squeezin'.",
  ],
  open_self: [
    "%t fits the syringe in themselves and pushes the plunger down, slow, bitin' their lip.",
    "%t slides the nozzle in with a shaky hand and empties it into themselves.",
    "%t leans back, works the syringe in, and squeezes every drop in.",
  ],
  open_sip: [
    "%b tips the bottle to %t's lips and doesn't take it away till it's empty.",
    "%b holds the glass for %t and makes them drink it all down, thick and warm.",
    "%b feeds it to %t a slow mouthful at a time, thumb under their chin.",
  ],
  open_kiss: [
    "%b's kiss leaves somethin' thick and warm on %t's tongue, and %t swallows it down.",
    "%b kisses %t deep and pushes it into their mouth with their tongue.",
  ],
  open_gear: [
    "%t's %g gives a warm, wet pulse.",
    "Somethin' in %t's %g throbs, and then it lets go.",
    "%t's %g clenches and pumps, all by itself.",
    "With a soft, wet click, %t's %g empties itself.",
  ],
  // ── where it lands: small (a load or two), big (up to a litre and a half), huge (past that) ──
  vulva_s: [
    "%l of %s seed spills warm into %t's pussy, %a of it.",
    "%t's pussy takes %a of %s seed, and holds it, warm and deep.",
    "%a of %s seed settles deep in %t's pussy, right where it can take.",
    "%t feels it land, %a of %s seed, hot inside their pussy.",
  ],
  vulva_m: [
    "%a of %s seed floods %t's pussy, so much it presses deep and fills them right up.",
    "%t's pussy is flooded with %s seed, %a of it, poured in till they're aching full.",
    "%a of %s seed pumps into %t's pussy, wave after warm wave, and their womb soaks it all up.",
    "%t gasps as %a of %s seed rushes into their pussy and keeps on comin'.",
  ],
  vulva_l: [
    "%a of %s seed. It pours into %t's pussy and doesn't stop, packin' their womb tight and swellin' their belly out with it.",
    "%t's pussy is pumped full of %s seed, %a of it, till their womb is stretched round and heavy.",
    "%a. That's how much of %s seed goes into %t's pussy, and every drop of it pushes their belly out a little further.",
    "%t can only moan as %a of %s seed floods their pussy, fillin' them till their belly sloshes with it.",
  ],
  butt_s: [
    "%l of %s seed slides warm into %t's ass, %a of it.",
    "%t's ass takes %a of %s seed and clenches round it.",
    "%a of %s seed goes deep in %t's ass, and stays there, warm.",
    "%t feels %a of %s seed spread hot inside their ass.",
  ],
  butt_m: [
    "%a of %s seed floods %t's ass, so much they can feel it fillin' them up from the inside.",
    "%t's ass is pumped full of %s seed, %a of it, deep and heavy.",
    "%a of %s seed rushes up into %t's ass, wave after warm wave.",
    "%t squirms as %a of %s seed pours into their ass and keeps on comin'.",
  ],
  butt_l: [
    "%a of %s seed. It floods up into %t's ass and keeps on goin', till their belly is round and sloshin' with it.",
    "%t's ass is pumped so full of %s seed, %a of it, that their belly swells out tight.",
    "%a of %s seed fills %t from behind, deeper and deeper, till their whole belly's heavy with it.",
    "%t can only whimper as %a of %s seed packs their ass full and swells their belly with it.",
  ],
  mouth_s: [
    "%a of %s seed lands on %t's tongue, and they swallow it down.",
    "%t swallows %l of %s seed, %a of it, thick and salty.",
    "%t gulps down %a of %s seed and licks their lips after.",
    "%a of %s seed coats %t's tongue before it slides down their throat.",
  ],
  mouth_m: [
    "%a of %s seed pours down %t's throat, and they gulp and gulp to keep up.",
    "%t swallows and swallows, %a of %s seed, till their belly's warm with it.",
    "%t's throat works hard round %a of %s seed, every thick mouthful of it.",
    "%a of %s seed fills %t's mouth faster than they can swallow, and they drink it all down anyway.",
  ],
  mouth_l: [
    "%a of %s seed pours down %t's throat, more than any mouth should hold, and their belly swells round with it.",
    "%t drinks %a of %s seed, gulp after gulp, till their belly's tight and sloshin'.",
    "%t chokes it down, %a of %s seed, till they're stuffed full and their belly's round with it.",
    "There's no end to it: %a of %s seed floods down %t's throat and swells their belly out.",
  ],
  nips_s: [
    "%a of %s seed pushes into %t's nipples, and their tits go warm and heavy.",
    "%t's nipples take %a of %s seed, a little in each, and tingle with it.",
    "%a of %s seed fills %t's tits from the nipples in, a slow, warm swell.",
    "%t shivers as %a of %s seed slides into their nipples and settles in their tits.",
  ],
  nips_m: [
    "%a of %s seed pumps into %t's nipples, and their tits swell tight and heavy with it.",
    "%t's tits are filled from the nipples in, %a of %s seed, till they're round and achin'.",
    "%a of %s seed floods %t's nipples, and their tits sit fuller and heavier for it.",
  ],
  nips_l: [
    "%a of %s seed is forced into %t's nipples, till their tits are swollen tight and shiny with it.",
    "%t's tits fill and fill with %s seed, %a of it, till they're heavy as udders.",
    "%a of %s seed packs %t's tits so full their nipples drip white.",
  ],
  many_s: [
    "%a of %s seed, shared out between %t's %w.",
    "%s seed goes everywhere it can: %t's %w, %a of it all told.",
    "%t takes %a of %s seed, in their %w.",
  ],
  many_m: [
    "%a of %s seed floods %t's %w, every hole filled at once.",
    "%t is filled everywhere: their %w, %a of %s seed in all.",
    "%s seed pumps into %t's %w all at once, %a of it.",
  ],
  many_l: [
    "%a of %s seed floods %t's %w, every one of them packed full till their belly swells round.",
    "%t is stuffed in every hole, their %w, with %a of %s seed, and their belly sloshes with it.",
    "Every hole %t has is pumped full: their %w, %a of %s seed, till they're round and heavy.",
  ],
  // ── what spills (more than a body holds) ──
  spill_hole: [
    "Most of it won't stay: %x wells back out of %t's %h and runs down their thighs.",
    "%t can't hold it all, and %x gushes back out of their %h.",
    "%x of it pours straight back out of %t's %h and puddles under them.",
    "It's too much: %x spills back out of %t's %h, down their legs.",
  ],
  spill_mouth: [
    "%x of it spills from the corners of %t's mouth and drips off their chin.",
    "%t can't swallow it all, and %x runs down their chin and chest.",
    "%x of it bubbles back up and dribbles down %t's chin.",
  ],
  spill_nips: [
    "%x of it wells back out of %t's nipples and runs down their tits.",
    "Their tits can't hold it all, and %x drips white from %t's nipples.",
  ],
  // ── the seal ──
  seal_hold: [
    "%t's %g holds every last drop in.",
    "Not a drop gets out past %t's %g.",
    "%t's %g keeps it all in, right where it belongs.",
    "The %g holds it in, every drop, however full %t gets.",
  ],
  seal_refuse: [
    "But %t's %g won't open for it: it's sealed for %S. %s seed runs off the outside of it and down %t's thighs.",
    "%t's %g stays shut. It's %S's, and it keeps %s seed out.",
    "None of it gets past %t's %g, sealed for %S as it is. It all runs back down their thighs.",
  ],
  // ── the belly, fillin' up ──
  full_1: [
    "%t's belly starts to round out, warm and heavy.",
    "%t's belly is soft and round with it now.",
    "There's a warm swell low in %t's belly now.",
  ],
  full_2: [
    "%t's belly is swollen and sloshin', round as can be.",
    "%t's belly is stretched round and heavy, and it sloshes when they move.",
    "%t looks well bred now, belly swollen tight and round.",
  ],
  full_3: [
    "%t's belly is drum-tight, stretched so round with seed it shines.",
    "%t's belly is swollen huge and tight, like they're carryin' a litter already.",
    "%t can hardly move for the weight of it: their belly's drum-tight and sloshin'.",
  ],
  // ── after: it drips back out (the room sees it when they're bare) ──
  drip_room: [
    "%t's %h can't hold it: a slow trickle of %s seed runs down their thighs.",
    "A little of %s seed seeps out of %t's %h and leaves a shiny trail down their leg.",
    "%t shifts, and a warm dribble of %s seed slips out of their %h.",
    "%t's %h leaks a little more of %s seed. It's been doin' that all day.",
  ],
  drip_mine: [
    "You feel a little of %s seed seep out of your %h, warm and slow.",
    "A warm trickle of %s seed slips out of your %h, under your clothes.",
    "Your %h leaks a little more of %s seed. Everybody'd know, if they could see.",
  ],
  // ── the seal goes in, and comes out ──
  seal_in: [
    "%t's %g settles into their %h and seals it shut: %S's, and nobody else's.",
    "%t's %g locks into place in their %h. Whatever %S puts in there now stays in.",
    "%t's %h is sealed now with %S's %g, and only %S's seed can take.",
  ],
  seal_out: [
    "Out comes %t's %g, and %a of %s seed gushes out right behind it.",
    "The moment %t's %g comes out, %a of %s seed pours out of their %h and down their thighs.",
    "%t's %g pops free, and %a of %s seed floods out after it with a wet rush.",
    "%t's %g slides out, and their %h lets go of %a of %s seed all at once.",
  ],
  // ── room in the belly (Dec 2): %a how much more, %c all it holds now, %g the gear ──
  capacity: [
    "A slow, deep stretch spreads low in %t's belly and settles there. %a more room, for good: it holds %c now.",
    "%t's belly goes warm and loose and roomy, and it stays that way. %a more it can take before it spills, %c all told.",
    "Somethin' low in %t gives, a long, achin' stretch, and doesn't go back. Their belly holds %c now, %a more than it did.",
    "%t feels their middle make room, slow and certain. %a more, for keeps. %c of seed before a drop spills now.",
    "The serum works into %t's belly like warm hands kneadin' it bigger. %a more room, and it's there to stay: %c.",
  ],
  capacity_full: [
    "The serum goes in, and %t's belly strains for it, but there's no more stretch left in it. It holds %c, and that's all it'll ever hold.",
    "%t's belly is already stretched as far as any belly goes. The serum just leaves it warm and achin' at %c.",
  ],
  tonic: [
    "%t's belly goes soft and stretchy, like it's been let out a few notches. %a more room for the hour: %c, while it lasts.",
    "The tonic hits, and %t's middle loosens and swells with room to spare. %c for now, and it won't stay.",
    "A warm, hollow ache opens up in %t's belly, wantin' fillin'. %a more room for an hour, %c in all.",
    "%t feels their belly give, slow and roomy. Whatever's goin' in had best go in this hour: %c of room, for now.",
    "The stretch tonic spreads through %t's belly and leaves it loose and greedy. %a more it'll take, for the hour.",
  ],
  tonic_done: [
    "%t's stretch tonic wears off, and their belly draws back in. %a of what it was holdin' comes spillin' out of their %h, down their thighs.",
    "The tonic lets go of %t all at once. Their belly tightens, and %a of it gushes out of their %h, warm and messy.",
    "%t's belly shrinks back to its usual as the tonic fades, and it can't keep what it was holdin'. Out of their %h it comes: %a of it.",
    "All that room goes at once. %t gasps as their belly snugs back in, and %a runs out of their %h in a slow, sticky flood.",
  ],
  tonic_gone: [
    "Your stretch tonic's worn off. Your belly's back to its usual, snug and a little empty.",
    "The tonic's done. Your belly draws back in, and nothin' spills: you weren't holdin' that much.",
  ],
  trainer_on: [
    "%t's %g cinches on snug and starts its slow work. Every twelve hours in it, that belly holds a little more, for good.",
    "On goes %t's %g. It doesn't hurt, exactly. It just won't stop askin' their belly for more room.",
    "%t's %g settles round their middle and gets to work, a patient, steady stretch they'll be wearin' for a while.",
    "The %g goes on %t, and their belly feels it straight off: a steady, nagging pull outward that isn't goin' anywhere.",
  ],
  trainer_grew: [
    "Twelve hours in that %g and it shows: %t's belly holds %a more for good. %c all told now.",
    "%t's %g has done another stint of work. Their belly's learned to take %a more, for keeps: %c now.",
    "That %g isn't wasted on %t. Their belly stretches to fit %a more and stays that way. %c, and countin'.",
    "Another long stretch in the %g, and %t's belly has given in to it: %a more room for good, %c in all.",
  ],
};
