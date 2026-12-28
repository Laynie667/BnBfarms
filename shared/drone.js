/* WHAT'S IN THIS FILE (shared/drone.js)
   THE FARM'S DRONES (Dec 8, Laynie: "a hypnotically controlled work force"). Shared by the bot, the Companion and the
   tests: the seven kinds of drone, how a drone visor says which kind it makes, the unit number, how deep the program has
   them, and the drones' own lines (said from their own mouths; their own screen never shows them).

   Laynie's words, in order:
   • "while someone is wearing a "drone Visor" they become unaware of what their body is doing, and we use them as
     "Trainers" and free labor for various task around the farm. Like pony training… puppy and kitten trainers for the
     kennel area… filling the troughs, grooming, walking the property and escorting pets… Then Sex drones… Then breeding
     drones, milking drones, breeding nugget drones"
   • "livestock can do it too, I think the drone type depends on the "drone visor" probably the smooth mask… We will need
     full outfits and restraints per type. Need the lines to be very imersives, coming from the drones. Might be fun for the
     wearers to be unaware of what is coming from their own mouths."
   • "the drones mask should have a hypno sub routine too… Really should be a toggle under the visor maker"
   • "dont forget the drone types, as part of it, pony trainer drones are different than milking drones"

   HOW A VISOR SAYS WHAT IT MAKES, first that answers:
     1. a farm visor made in the visor maker with "🤖 Drone visor" set to a kind (shared/visor.js: tuning.drone)
     2. the crafted item's name or description ("Kennel Drone", "Dairy unit"…)
     3. the smooth latex mask's own text pattern ("PONY 04": the word picks the kind, the number is the unit)
     4. the smooth latex mask's look: a padlock or a big X, total hood and blind lenses make a nugget; hearts, fishnet or
        an open mouth (onahole, fleshlight) a sex drone; a scarab or circles breeding; a hexagon milking; anything else chores
   droneOf(item, tuning, mn) → { type, unit, from } or null when it isn't a drone visor at all.
*/
import { MORE_TEXT_A } from "./drone-more.js";    // more of their lines (Dec 9, batch 4)
import { MORE_TEXT_B } from "./drone-more2.js";
import { MORE_TEXT_C } from "./drone-more3.js";
import { MORE_TEXT_D } from "./drone-more4.js";   // orders, reboots, the sign, the charger, sync, seniors, bonds, drones with drones (Dec 9, routines batch 2)
import { MORE_TEXT_E } from "./drone-more5.js";   // the chore drone's and the trainers' routines (Dec 9, routines batch 3)
import { MORE_TEXT_F } from "./drone-more6.js";
import { MORE_TEXT_G } from "./drone-more7.js";   // daisy chains (Dec 10)   // the sex, breedin', milkin' and nugget drones' routines, the dairy chain (Dec 10, routines batch 4)

// the kinds: what they're called, the word on their mask, their latex and their glow, and where on the map they stand when
// idle. (Laynie, Dec 8: "we can color the latex in different colors, per type with color conscious accents that
// accentuate and compliment the main colors. Pink, purple, black, green, crimson, blue, and burnt orange for main colors":
// latex the main colour, trim the glow that sets it off; then "the eye colors, and maybe shape could be a little
// different": eyes, the colour of the mask's eyes, their shape in MASK below)
// (post: a zone group or a spot the bot knows; the bot picks a free tile there)
export const DRONE_TYPES = {
  labour:   { label: "Chore drone",          word: "WORK",    latex: "#2F8F4E", trim: "#FF8A1F", eyes: "#F2FFF2", post: ["spot:trough-1", "zone:feeding"],  blurb: "fills the troughs, walks the property, fetches and escorts the stock" },
  pony:     { label: "Pony trainer drone",   word: "PONY",    latex: "#C4561A", trim: "#2EE6D6", eyes: "#FFD23F", post: ["zone:track"],                     blurb: "works the ponies round the track" },
  kennel:   { label: "Kennel trainer drone", word: "KENNEL",  latex: "#2659D9", trim: "#B4FF3C", eyes: "#FFB13B", post: ["zone:kennel"],                    blurb: "trains the puppies and kittens at the kennel" },
  sex:      { label: "Sex drone",            word: "USE",     latex: "#E8559F", trim: "#B06CFF", eyes: "#57F2FF", post: ["zone:doll"],                      blurb: "services guests and livestock" },
  breeding: { label: "Breeding drone",       word: "BREED",   latex: "#6B2FB3", trim: "#FF4FC8", eyes: "#9BFF5C", post: ["spot:barn", "zone:barn"],         blurb: "gets bred, and breeds" },
  milking:  { label: "Milking drone",        word: "DAIRY",   latex: "#141216", trim: "#FFF4D6", eyes: "#8FD3FF", post: ["spot:milking1", "zone:barn"],     blurb: "milks the herd, and gets milked" },
  nugget:   { label: "Nugget drone",         word: "DISPLAY", latex: "#9E1030", trim: "#FFC94D", eyes: "#FFFFFF", post: ["zone:doll"],                      blurb: "kept on display, pumped full" },
};
export const DRONE_KINDS = Object.keys(DRONE_TYPES);
// what the visor maker can set: "" not a drone visor, "mask" the kind read off the mask itself, or a kind
export const DRONE_VISOR = ["", "mask"].concat(DRONE_KINDS);
export const DRONE_BASE = "#141216";   // black: the corset, harness, collar and cuffs on every kind, framin' the colour
const LATEX_GROUPS = ["Suit", "SuitLower", "Gloves", "Shoes", "ItemHead", "ItemHood", "Mask"];   // what's in the kind's own latex

// words that pick a kind, in the order they're tried (a nugget's "display" before anything else)
const WORDS = [
  ["nugget", /\b(nugget|display|exhibit|ornament|showpiece)\b/i],
  ["milking", /\b(milk\w*|dairy|udders?)\b/i],
  ["breeding", /\b(breed\w*|brood\w*|bred|wombs?|sire|stud)\b/i],
  ["sex", /\b(sex|service|pleasure|fuck\w*|use|toy|holes?|whore|slut)\b/i],
  ["kennel", /\b(kennel|pup\w*|kitt\w*|kitten|kitty|cats?|dogs?)\b/i],
  ["pony", /\b(pony|ponies|track|horse|mare|stallion|filly|train\w*)\b/i],
  ["labour", /\b(labou?r|chores?|work\w*|haul\w*|hand)\b/i],
];
export function kindIn(text) {
  const t = String(text || "");
  for (const [k, re] of WORDS) if (re.test(t)) return k;
  return "";
}
// the smooth latex mask (BC's "DroneMask": in ItemHead, ItemHood or the Mask clothing slot)
export const isDroneMask = (it) => !!(it && it.Asset && it.Asset.Name === "DroneMask");
const recOf = (it) => (it && it.Property && it.Property.TypeRecord && typeof it.Property.TypeRecord === "object" ? it.Property.TypeRecord : {});
// its look: p pattern (1 barcode 2 scarab 3 hexagon 4 lines 5 text 6 machine 7 fishnet 8 hex grid 9 circle 10 split circle
// 11 heart 12 style heart 13 small heart 14 lock 15 big X), m mouth (1 onahole 2 fleshlight), h 2 total hood, s 0 blind
export function kindOfLook(rec) {
  const r = rec || {}, p = r.p | 0, m = r.m | 0;
  if ((p === 14 || p === 15) && (r.h | 0) === 2 && (r.s | 0) === 0) return "nugget";
  if ([7, 11, 12, 13].includes(p) || m === 1 || m === 2) return "sex";
  if ([2, 9, 10].includes(p)) return "breeding";
  if (p === 3) return "milking";
  return "labour";
}
// the text on the mask (pattern 5 only: the game draws it only then)
export const maskText = (it) => (isDroneMask(it) && (recOf(it).p | 0) === 5 && it.Property && typeof it.Property.Text === "string" ? it.Property.Text : "");
// a unit number: the mask's text first ("PONY 04"), then the crafted name's, then their member number's last two
export function unitOf(it, mn) {
  const m = /\d{1,4}/.exec(maskText(it)) || /\d{1,4}/.exec(String((it && it.Craft && it.Craft.Name) || ""));
  return m ? m[0].padStart(2, "0") : String(Math.abs(Number(mn) || 0) % 100).padStart(2, "0");
}
export const unitName = (u) => "Unit " + String(u || "00");
// what this worn item makes of its wearer, or null when it isn't a drone visor
export function droneOf(it, tuning, mn) {
  const set = tuning && typeof tuning === "object" ? String(tuning.drone || "") : "";
  const mask = isDroneMask(it);
  if (!mask && !set) return null;
  const unit = unitOf(it, mn);
  if (DRONE_TYPES[set]) return { type: set, unit, from: "visor" };
  const c = (it && it.Craft) || {};
  const named = kindIn(c.Name) || kindIn(c.Description);
  if (named) return { type: named, unit, from: "name" };
  const said = kindIn(maskText(it));
  if (said) return { type: said, unit, from: "text" };
  return { type: mask ? kindOfLook(recOf(it)) : "labour", unit, from: mask ? "look" : "visor" };
}
// how deep the program has them, from how long they've been on shift: 0 still slippin' through, 3 nobody home
export function droneDepth(ms) {
  const m = (Number(ms) || 0) / 60000;
  return m < 10 ? 0 : m < 30 ? 1 : m < 60 ? 2 : 3;
}
// the mask as the program wants it: glowin' all over, spiral eyes. (Everything else of theirs stays as it was.)
export function maskRunning(rec) { return Object.assign({}, rec || {}, { g: 3, e: 2 }); }

/* ── the uniform: the farm's starter one for each kind (a proprietor's own saved "drone <kind>" outfit wins) ──
   Black latex all over; whatever glows (lights, screens, patterns, eyes, lips) in the kind's colour. The mask comes too,
   set for the kind, with the kind's word and the unit number written across it, unless they already wear a drone visor.
   Laynie, Dec 8, lookin' at the first renders: "hands need to be covered in latex gloves, need lips on the latex mask,
   and to look more sexy. The nugget needs the limb teleporter, and I think the collar cuffs would be better than the arm
   binder", then "Mistress boots yes, and I think the heavy corset, no garters". So: elbow-length latex gloves, the heavy
   latex corset (its plain cut: "Straps" is the garters), mistress boots, sculpted lips (an onahole for the sex and nugget
   drones), collar cuffs on the sex drone, and Echo's Limb Teleportation Device on the nugget: arms and legs off at
   glowin' rings. A game without Echo's clothing mod gets the nugget's old kit instead: collar cuffs, a leg binder and
   mittens. */
export const ECHO_LIMBS = "隐形药水";   // Echo's clothing mod: the Limb Teleportation Device (ItemAddon)
// (the device takes the legs, feet and boots spots, so nothin' goes there with it; and gloves and boots would only be
// drawn hangin' in the air where the arms and legs were, Dec 8 in the studio)
const ECHO_BLOCKS = ["ItemLegs", "ItemFeet", "ItemBoots", "ItemHands", "Gloves", "Shoes"];
// [group, name, locked, property, "echo" (only with Echo's device) | "noEcho" (only without it)]
const COMMON = [
  ["Suit", "LatexCatsuit"], ["SuitLower", "LatexCatsuit"], ["Gloves", "LatexElbowGloves"],
  ["Corset", "HeavyLatexCorset", false, { TypeRecord: { typed: 0 } }], ["Shoes", "MistressBoots"],
  ["ItemNeck", "FuturisticCollar", true], ["ItemNeckAccessories", "ElectronicTag"], ["ItemEars", "FuturisticEarphones"],
];
const KIT = {
  labour:   [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemLegs", "FuturisticLegCuffs"], ["ItemFeet", "FuturisticAnkleCuffs"]],
  pony:     [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemHandheld", "Crop"]],
  kennel:   [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemHandheld", "HeartCrop"]],
  sex:      [["ItemTorso", "FuturisticHarness"], ["ItemArms", "CollarCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemBreast", "FuturisticBra2"]],
  breeding: [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemBreast", "FuturisticBra"]],
  milking:  [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemBreast", "FuturisticBra2"]],
  // (no Echo: the latex armbinder, not collar cuffs. It folds the elbows together behind the back, the nugget's pose, so
  // the Companion's cut leaves no forearm showin' at the waist: collar cuffs box-tie them in front of the hips, Dec 8)
  nugget:   [["ItemAddon", ECHO_LIMBS, true, { TypeRecord: { a: 0, l: 0, h: 0 } }, "echo"],
             ["ItemArms", "FuturisticArmbinder", true, null, "noEcho"], ["ItemLegs", "SeamlessLegBinder", true, null, "noEcho"], ["ItemHands", "FuturisticMittens", true, null, "noEcho"]],
};
const TELEPORTER = KIT.nugget[0];
// the mask each kind wears: m mouth (5 sculpted lips, 1 onahole), e eyes, p pattern (5: text), g glow, s lenses, h coverage
// (h 0: the mask, not the hood, so their hair shows: Laynie, Dec 8, "i think the latex mask should show hair". Eyes:
// 1 regular, 2 spiral, 3 smile, 4 a grid of holes, 5 sculpted almond)
const MASK = {
  labour:   { m: 5, e: 1, p: 5, g: 3, s: 1, h: 0 },
  pony:     { m: 5, e: 5, p: 5, g: 3, s: 1, h: 0 },
  kennel:   { m: 5, e: 3, p: 5, g: 3, s: 1, h: 0 },
  sex:      { m: 1, e: 5, p: 5, g: 3, s: 1, h: 0 },
  breeding: { m: 5, e: 2, p: 5, g: 3, s: 1, h: 0 },
  milking:  { m: 5, e: 1, p: 5, g: 3, s: 1, h: 0 },
  nugget:   { m: 1, e: 4, p: 5, g: 3, s: 0, h: 0 },
};
export const maskText16 = (type, unit, stamp) => ((stamp || (DRONE_TYPES[type] || DRONE_TYPES.labour).word) + " " + String(unit || "00")).slice(0, 16);
// [{ Group, Name, locked, Property? }] for a kind (no colours: droneColour paints each on the wearer's own game).
// has(group, name): whether this game has that piece (the Companion asks the game); left out, it has everything.
// stamp: what to print instead of the kind's word (DRONE_STAMPS, step 5)
export function uniformPieces(type, unit, has, stamp) {
  const t = DRONE_TYPES[type] ? type : "labour", ok = typeof has === "function" ? has : () => true;
  // (Echo's device first: Laynie, Dec 8, "if the teleporter goes on first, that would be good". The display case closes
  // over it after, and the game keeps both: the case blocks its spot, but it doesn't block the case's)
  const kit = KIT[t].filter((p) => p[4] === "echo").concat(COMMON, KIT[t].filter((p) => p[4] !== "echo"));
  const echo = kit.some((p) => p[4] === "echo" && ok(p[0], p[1]));
  const out = kit.filter((p) => (p[4] === "echo" ? echo : p[4] === "noEcho" ? !echo : true) && !(echo && p[4] !== "echo" && ECHO_BLOCKS.includes(p[0])))
    .map(([Group, Name, locked, Property]) => Object.assign({ Group, Name, locked: !!locked }, Property ? { Property: JSON.parse(JSON.stringify(Property)) } : {}, LATEX_GROUPS.includes(Group) ? { latex: true } : {}));
  // (the latex catsuit prints "PRISONER" across the chest and "#0000" on its own: the kind's word and the unit instead)
  for (const p of out) if (p.Group === "Suit" && p.Name === "LatexCatsuit") p.Property = { Text: (stamp || DRONE_TYPES[t].word).slice(0, 16), Text2: ("#" + String(unit || "00")).slice(0, 8), Text3: "" };
  out.push({ Group: "ItemHead", Name: "DroneMask", locked: true, mask: true, latex: true, Property: { TypeRecord: Object.assign({}, MASK[t]), Text: maskText16(t, unit, stamp) } });
  return out;
}
// a proprietor's own saved nugget uniform: Echo's device always, first, and nothin' in the spots it takes (or that'd hang
// in the air where the limbs were). items: [{ Group, Name, ... }]; has(group, name) as above. Without Echo's mod, as saved.
export function teleporterFirst(items, has) {
  const ok = typeof has === "function" ? has : () => true, list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!ok(TELEPORTER[0], TELEPORTER[1])) return list;
  const [Group, Name, locked, Property] = TELEPORTER;
  const mine = list.find((it) => it.Group === Group && it.Name === Name);
  const dev = mine || { Group, Name, locked: !!locked, Property: JSON.parse(JSON.stringify(Property)) };
  return [dev].concat(list.filter((it) => it !== mine && it.Group !== Group && !ECHO_BLOCKS.includes(it.Group)));
}

/* ── NO LIMBS, EVER (Dec 8; Laynie: "the important part is that nuggets have no limbs") ──
   With Echo's mod the device takes them, for everybody who has Echo's mod too. Everybody else would see arms and legs: so
   every Companion cuts a nugget's limbs off in its own drawing (extension/src/nuggetcut.js), whatever its owner's game
   has. The nugget is posed with its elbows folded together behind its back (NUGGET_POSE), which tucks the arms in behind
   the body; then the arm, hand, glove and boot layers go, sleeves too, and everything else is cut off at the tops of the
   thighs (NUGGET_HIP, the game's own body measure: 1000 from crown to sole). The case it's kept in is never cut, nor
   their hair, tail, wings or face. */
export const NUGGET_POSE = "BackElbowTouch";
export const NUGGET_HIP = 575;
export const NUGGET_CASE = "DisplayCase";   // (BC's display case; the small one and the glass jar were the other picks)
export const NUGGET_DROP_GROUPS = /^(ArmsLeft|ArmsRight|HandsLeft|HandsRight|Gloves|Bracelet|ItemArms|ItemHands|ItemHandheld|ItemFeet|ItemBoots|ItemLegs|Shoes|Socks|SocksLeft|SocksRight|AnkletLeft|AnkletRight|HandAccessoryLeft|HandAccessoryRight|Garters)$/;
export const NUGGET_DROP_LAYERS = /sleeve|^arms?(left|right)?$|^hands?$|^gloves?$|^legs?$|^feet$|^boots?$|^shoes?$/i;
export const NUGGET_WHOLE = /^(ItemDevices|ItemAddon|Hair|Tail|Wings|Emoticon|Head|Eye|Mouth|Blush|Fluids|ItemHead|ItemHood|ItemEars|ItemNose|ItemMouth|Mask|Glasses|Hat|HairAccessory|Height|Pronouns)/;
// does a nugget lose this layer whole? (group: the layer's group name; layer: the layer's own name)
export const nuggetDrops = (group, layer) => NUGGET_DROP_GROUPS.test(String(group || "")) || NUGGET_DROP_LAYERS.test(String(layer || ""));
// the cut, for a layer that stays: none for the case, hair and face; else everything below the tops of the thighs
export const nuggetMasks = (group) => (NUGGET_WHOLE.test(String(group || "")) ? null : [[0, NUGGET_HIP, 500, 1000 - NUGGET_HIP]]);
// a layer's colour, by its name: the mask's eyes in the kind's eye colour, whatever else glows in its glow (lips too),
// the latex's shine and any chain left as the game draws them, everything else the piece's latex or black
// (the first layer of each colour decides it: later ones share it, like the smooth mask's concave eyes riding on its
// base, Dec 8 in the studio, which turned the whole mask the kind's colour. 环 is a ring on Echo's limb device, 链 a
// chain, 锚 an anchor)
const GLOWS = /glow|light|led|display|screen|panel|lens|eye|pattern|barcode|scarab|hexagon|lines|machine|fishnet|heart|circle|cross|text|neon|strip|lock|indicator|logo|emblem|mouth|lip|环/i;
const SHINES = /shine|gloss|highlight|reflect|链|锚/i;
// latex: a piece in the kind's own colour (uniformPieces marks them); otherwise black
export function droneColour(asset, type, latex) {
  const T = DRONE_TYPES[type] || DRONE_TYPES.labour, trim = T.trim, base = latex ? T.latex : DRONE_BASE, n = asset ? asset.ColorableLayerCount | 0 : 0;
  if (!n) return "Default";
  const out = Array(n).fill(base), set = new Set();
  for (const L of asset.Layer || []) {
    if (!L || !L.AllowColorize || L.CopyLayerColor || !Number.isInteger(L.ColorIndex) || L.ColorIndex >= n || set.has(L.ColorIndex)) continue;
    set.add(L.ColorIndex);
    out[L.ColorIndex] = SHINES.test(L.Name || "") ? "Default" : /^eye/i.test(L.Name || "") && T.eyes ? T.eyes : GLOWS.test(L.Name || "") ? trim : base;
  }
  return out;
}

/* ── THE DRONES' OWN LINES ───────────────────────────────────────
   Every one of them goes out as the drone's own emote (no name in front), so it comes out of their own mouth. Their own
   screen never shows it. %n their name (only as the program takes them, and as it lets go), %u "Unit 04", %t whoever
   they're workin' on, %k a trough's number, %z a place. Drones are "it" in their own protocol. No round brackets. */
export const DRONE_LINES = {
  // every kind, as the program takes them, and as it lets them go
  _: {
    off: [
      "The visor's glow fades out. %u's shoulders sag, and for a moment it's just %n again, blinkin' at nothin'.",
      "A last soft chime from the mask: \"%u, program ended. Releasing.\" The spirals slow, and stop.",
      "The mask speaker clicks off mid-word, and %n is left standin' there, warm and empty, with no idea how long it's been.",
      "The glow drains out of the visor like water out of a trough, and %n sways on their feet, comin' back up from somewhere deep.",
    ],
    post: [
      "%u reaches its post, turns to face the room, and goes still.",
      "\"%u: in position.\" It settles in to wait.",
      "%u takes its place and stops, like a machine somebody switched to idle.",
    ],
  },
  labour: {
    on: [
      "The visor across %n's face lights up, green and steady, and the spirals start to turn. The mask speaker clicks on: \"%u online. Awaiting task.\"",
      "%n goes still as the visor's glow comes up. When the mask speaks, it isn't their voice any more: \"%u. Chore program loaded. Ready for work.\"",
      "A soft chime from inside the mask. %n's shoulders drop, their hands fall to their sides, and %u reports for duty.",
      "The glow washes over %n's face and takes them somewhere far away. What's left stands up straight and says: \"%u. Ready to serve the farm.\"",
    ],
    idle: [
      [ "%u stands at its post. Its hands twitch once, like they remember somethin', then go still.",
        "The mask speaker crackles: \"%u is... I'm... %u is ready.\"",
        "%u hums a few notes under its breath, catches itself, and goes quiet.",
        "\"This unit is happy to help,\" the mask says, a beat too slow, like it had to think about it.",
        "%u's head tilts, like it heard its old name somewhere across the farm. The visor pulses, and the tilt goes away.",
        "\"Is it... is it time to—\" The mask cuts the question off. \"%u awaits instruction.\"" ],
      [ "\"%u is ready for work.\" Even, quiet, nothin' behind it.",
        "%u waits with its hands folded behind its back, the visor's glow pulsin' slow.",
        "%u sweeps a stray bit of straw off the path with its foot, then goes back to standin' perfectly still.",
        "\"Work is good. Work is quiet. %u likes quiet.\"",
        "The spirals in %u's visor turn and turn. It watches the herd and doesn't blink." ],
      [ "\"This unit does not tire. This unit does not need. This unit works.\"",
        "%u stands so still a fly lands on its shoulder and stays there.",
        "\"Thinking is not required. %u is not thinking.\"",
        "The mask gives a soft, contented beep. %u has no reason to move, so it doesn't.",
        "\"%u belongs to the farm. %u is useful.\"" ],
      [ "\"%u. Idle. Awaiting task.\" Nothin' else. Nobody behind it.",
        "The visor's glow pulses in time with nothin' at all. %u doesn't move.",
        "\"Empty. Useful. Empty. Useful.\" The mask says it the same way every time.",
        "%u is a fixture now, as much a part of the farm as the fence posts.",
        "\"There was a name, once. %u does not need it.\"" ],
    ],
    "trough.go": [
      "\"Task received: feed troughs.\" %u turns on its heel and walks toward the troughs.",
      "\"Troughs.\" %u is already movin' before the word's finished.",
      "The visor flickers once, a new order landin'. %u sets off for the feedin' troughs.",
    ],
    "trough.fill": [
      "%u hauls the feed sack over and fills trough %k to the brim, slow and even. \"Trough %k: full.\"",
      "%u tips the bucket and pours mash into trough %k till it's heaped. Not a drop spilled.",
      "%u scrapes the old feed out of trough %k, fills it fresh, and pats it smooth. \"Trough %k: ready for the herd.\"",
      "%u kneels by trough %k and fills it a scoop at a time, countin' under its breath. \"Trough %k: complete.\"",
    ],
    "trough.done": [
      "\"All troughs full. The herd may eat.\" %u steps back and waits.",
      "%u looks down the row of full troughs. \"Feedin' stations ready. %u is finished.\"",
      "\"Troughs: done.\" %u wipes its hands on its thighs and goes back to waitin'.",
    ],
    "escort.go": [
      "\"Task received: collect %t.\" %u turns toward them and starts walkin'.",
      "The visor pulses. \"%t is wanted.\" %u goes to fetch them.",
    ],
    "escort.take": [
      "%u stops in front of %t and clips a lead to their collar. \"Come with this unit.\"",
      "%u takes %t by the collar ring, gentle and firm. \"Walk with %u.\"",
      "\"%t. You are wanted.\" %u clips on a lead and gives it one small tug.",
      "%u gathers up %t's lead without a word and turns for the door. It doesn't look back to see if they follow. They follow.",
    ],
    "escort.drop": [
      "\"Delivered.\" %u unclips %t's lead and turns away without another word.",
      "%u brings %t to a stop, unclips the lead, and gives them a little pat. \"Stay.\"",
      "\"%t: delivered. Task complete.\" %u lets go of the lead.",
    ],
    "patrol.go": [
      "%u walks the fence line toward %z, visor sweepin' left, right, left.",
      "\"Patrol: %z.\" %u sets off at an even pace.",
      "%u heads for %z, checkin' every gate it passes.",
    ],
    "patrol.report": [
      "\"%z: secure. No strays.\" %u turns and walks on.",
      "%u rattles every latch in %z. \"%z: all shut.\"",
      "\"%z. Clean. Quiet. Good.\"",
      "%u stands in the middle of %z and turns a slow circle, visor glowin'. \"Nothin' out of place.\"",
    ],
  },
  pony: {
    on: [
      "The visor lights up across %n's face and the spirals start to turn. Their hand closes round a crop. \"%u. Pony trainer program loaded.\"",
      "%n goes still, and when they move again it's with a trainer's posture: chin up, crop tucked under the arm. \"%u reportin'. Bring out the ponies.\"",
      "A chime from the mask, and %n straightens like somebody pulled a string. \"%u online. Ponies to the track.\"",
    ],
    idle: [
      [ "%u flicks the crop against its own thigh, absent-minded, then stops like it caught itself.",
        "\"Good— good pony—\" the mask stammers, then settles. \"%u is ready to train.\"",
        "%u watches the empty track, and for a moment it almost smiles.",
        "%u's foot taps out a trot rhythm on the dirt, one-two, one-two, before the visor smooths it away." ],
      [ "\"Heads up. Backs straight. Pretty steps.\" %u says it to nobody in particular.",
        "%u walks a slow circle by the rail, tappin' the crop against its palm.",
        "\"Training improves stock. %u improves stock.\"",
        "%u rakes a hoofprint out of the track and stands back to look at the smooth dirt." ],
      [ "\"Lift. Higher. Again.\" The mask says it flat, the way a metronome counts.",
        "%u stands at the rail with the crop at rest, waitin' for somethin' with hooves.",
        "\"Obedient ponies are happy ponies. %u makes happy ponies.\"",
        "\"Walk. Trot. Canter. Halt.\" %u runs through the calls under its breath, over and over." ],
      [ "\"%u. Trainer. Idle.\" The crop doesn't move.",
        "\"Knees up. Knees up. Knees up.\" The mask says it to the empty track.",
        "%u stands as still as the post beside it, crop in hand, waitin'." ],
    ],
  },
  kennel: {
    on: [
      "The visor lights up across %n's face and the spirals start to turn. A crop finds its way into their hand. \"%u. Kennel trainer program loaded.\"",
      "%n goes still, then crouches to pet height without thinkin' about it. \"%u online. Who's a good pet?\"",
      "A chime from the mask, and %n's voice comes out of it bright and flat at once. \"%u reportin' to the kennel.\"",
    ],
    idle: [
      [ "%u makes a little kissy noise at the cages, then goes quiet like it's not sure why.",
        "\"Good— good puppy, good kitty—\" The mask catches itself. \"%u is ready.\"",
        "%u checks the water bowls by the cages twice, then a third time.",
        "%u kneels and straightens a pet bed that didn't need it." ],
      [ "\"Sit. Stay. Good.\" %u says it to the empty kennel.",
        "%u taps the crop against the cage bars, one at a time, listenin'.",
        "\"Clicks for good pets. %u gives clicks.\"",
        "%u fills a bowl to the line and sets it down just so." ],
      [ "\"Heel. Down. Roll over. Good.\" The mask says it like a list it's read a thousand times.",
        "%u stands by the cages with the crop at rest, waitin' for paws.",
        "\"Trained pets are happy pets. %u makes happy pets.\"" ],
      [ "\"%u. Kennel. Idle.\"",
        "\"Click. Treat. Click. Treat.\" %u counts it out under its breath, over and over.",
        "%u is as much a part of the kennel as the cages now." ],
    ],
  },
  sex: {
    on: [
      "The visor lights up across %n's face, pink and soft, and the spirals start to turn. The mask speaker purrs: \"%u online. All holes available.\"",
      "%n's knees go a little loose as the program takes hold. \"%u. Service program loaded. This unit is ready to be used.\"",
      "A warm chime from the mask. %n's hands slide down to their own thighs and stay there. \"%u is open for use.\"",
    ],
    idle: [
      [ "%u's hips shift, restless, and it presses its thighs together like it's rememberin' somethin' it shouldn't.",
        "\"%u is... is available. For use. If you... if you want.\"",
        "%u's breath fogs the inside of its mask, quick and shallow, then evens out.",
        "%u wets its lips behind the mask. Nobody told it to." ],
      [ "\"%u is available for use. State your preference.\"",
        "%u stands with its legs a little apart and its hands behind its back, presented.",
        "\"Every hole is ready. %u does not need to be asked first.\"",
        "%u waits on its post, warm and wet and patient, the visor pulsin' slow." ],
      [ "\"This unit exists to be used. Insert as needed.\"",
        "\"%u was made for this. Use %u. Use %u again.\"",
        "%u's mask tilts toward whoever's closest, the spirals turnin', an open invitation.",
        "\"Pleasure is the task. %u performs the task.\"" ],
      [ "\"%u. Open. Waitin'.\" That's all it says. That's all it is.",
        "\"Fill. Use. Empty. Fill.\" The mask says it soft, over and over, like a lullaby.",
        "%u hasn't moved in a long time. Every hole's still on offer.",
        "\"Thank you for usin' %u.\" It says it whether anybody has or not." ],
    ],
  },
  breeding: {
    on: [
      "The visor glows up across %n's face and the spirals start their slow turn. \"%u online. Breeding program loaded. This unit is in season.\"",
      "%n's hand drifts to their own belly as the program takes hold, and stays there. \"%u. Ready to be bred.\"",
      "A low chime from the mask. %n's hips tip back, all on their own. \"%u is open for breedin'.\"",
    ],
    idle: [
      [ "%u rubs its own belly in slow circles, then stops like it isn't sure why it started.",
        "\"%u wants... %u needs to be... to be bred. Is that right? That's right.\"",
        "%u shifts its weight from foot to foot, and the inside of its thighs are already slick.",
        "%u glances at every stud that walks past, and the visor glows a little brighter each time." ],
      [ "\"%u is in season. %u will be bred until it takes.\"",
        "%u bends over the nearest rail and stays there, tail end up, waitin'.",
        "\"Fertile. Ready. Bring a stud.\"",
        "%u's hand keeps goin' back to its belly, flat for now, waitin' to be filled." ],
      [ "\"Breed %u. Fill %u. Do it again.\"",
        "\"A full womb is a good womb. %u wants a full womb.\"",
        "%u's hips rock in slow, empty little thrusts, like it's already bein' mounted." ],
      [ "\"%u. Empty. Must be filled.\"",
        "\"Seed in. Hold it. Seed in. Hold it.\" The mask counts it like breathin'.",
        "%u waits bent and open, the spirals turnin', nothin' left in there but the need to be bred." ],
    ],
  },
  milking: {
    on: [
      "The visor's glow comes up across %n's face, warm as fresh cream, and the spirals begin to turn. \"%u online. Dairy program loaded.\"",
      "%n's hands come up to cup their own chest as the program takes hold. \"%u. Ready to milk, and be milked.\"",
      "A chime like a milk pail bein' set down. %n's nipples stiffen under the latex. \"%u reportin' to the dairy.\"",
    ],
    idle: [
      [ "%u's hand brushes its own nipple and it shivers, then drops the hand like it got caught.",
        "\"%u is... full? %u feels full. %u should... be milked?\"",
        "A drop beads on %u's teat, and it watches it fall like it's never seen one before.",
        "%u looks over the herd, countin' udders under its breath." ],
      [ "\"%u is producin'. Milk is good. More milk is better.\"",
        "%u kneads its own breasts in slow, practiced strokes, coaxin' the milk down.",
        "\"%u checks the herd. Full udders do not wait.\"",
        "%u wipes down a milkin' stall, even though it's already clean." ],
      [ "\"Squeeze. Release. Squeeze. Release.\" %u's hands keep the rhythm on its own chest.",
        "\"A dairy unit is never empty for long. %u is fillin'.\"",
        "%u's teats are drippin' steady now, and it doesn't seem to notice." ],
      [ "\"%u. Dairy. Leakin'.\" Nothin' else.",
        "\"Milk. Milk. Milk.\" The mask says it the way a pump hums.",
        "%u stands in a little puddle of its own makin', the spirals turnin', perfectly content." ],
    ],
  },
  nugget: {
    on: [
      "The visor glows up across %n's face, and everything else about them goes very, very still. \"%u online. Display program loaded.\"",
      "%n's body locks into a pose as the program takes hold, pretty and perfectly still. \"%u. On display.\"",
      "The mask chimes once, and %n stops bein' a person and starts bein' an ornament. \"%u. Please do not touch. Or do.\"",
    ],
    idle: [
      [ "%u's shoulders twitch, like it went to reach for somethin' it hasn't got anymore, then go still.",
        "\"%u is... pretty? %u is pretty. %u stays still.\"",
        "%u's breath catches, once, and then it remembers it's furniture." ],
      [ "\"%u is on display. Look as long as you like.\"",
        "%u holds its pose without a tremble, a showpiece the farm is proud of.",
        "\"Displays do not move. %u does not move.\"" ],
      [ "\"Admire %u. Use %u. Put %u back.\"",
        "%u hasn't blinked in a long time. The visor's glow does all the livin' for it.",
        "\"Filled and shown. That is all %u is for.\"" ],
      [ "\"%u. Ornament.\" That's all.",
        "%u is furniture now, pretty and posed and empty.",
        "\"Look. Touch. Fill. Display.\" The mask says it to nobody." ],
    ],
  },
};
// a line for a kind: idle lines by how deep they are (the kind's own and every drone's, shared/drone-more.js),
// everything else by its key (the kind's own, then every kind's). recent: what's been said lately (freshPick); vars fill
// %n %u %t %k %z %c %a %m %f %r
// Lines between jobs mix the kind's own with every drone's (extension/src/droneidle.js, routines batch 1): its heat, its
// place, its poses, somebody walkin' up, two drones together
// (a nugget's are only its own: it can't stand, kneel or walk anywhere)
export const MIXED = /^(chain\.[a-z.]+|amb[0-2]|at\.[a-z]+|pose\.[a-z]+|folk|duet|duet\.case|duet\.bond|heat\.near|order\.[a-z.]+|reboot\.[a-z]+|ooo\.[a-z]+|charge\.[a-z]+|sync\.[a-z]+|board\.[a-z]+|hand\.[a-z]+|senior\.[a-z]+|dd\.[a-z.]+|relief\.[a-z]+|bond\.[a-z]+)$/;   // (routines batch 2 too: shared/drone-more4.js)
export function droneLine(type, key, depth, vars, recent, rnd) {
  const T = DRONE_LINES[type] || DRONE_LINES.labour, r = typeof rnd === "function" ? rnd : Math.random;
  let pool;
  if (key === "idle") { const d = Math.max(0, Math.min(3, depth | 0)); pool = (T.idle || DRONE_LINES.labour.idle)[d].concat((DRONE_LINES._.idle || [])[d] || []); }
  else if (MIXED.test(key)) pool = type === "nugget" && (T[key] || []).length ? T[key] : (T[key] || []).concat(DRONE_LINES._[key] || []);
  else pool = T[key] || DRONE_LINES._[key] || DRONE_LINES.labour[key];
  if (!Array.isArray(pool) || !pool.length) return "";
  const line = freshPick(pool, recent, r);
  const v = vars || {};
  // (Dec 28) a creature first in the line ("the boar is led up to the jar") starts it with a capital
  return line.replace(/%([nutkzcamfr])/g, (_, k) => String(v[k] != null ? v[k] : k === "u" ? "Unit 00" : k === "a" ? "animal" : ""))
    .replace(/^(["*(]?)(the|a|an) /, (m, q, w) => q + w.charAt(0).toUpperCase() + w.slice(1) + " ");
}
// LINES THAT DON'T COME ROUND AGAIN TOO SOON (Dec 9, Laynie: "make sure the drones lines dont repeat themselves too
// much"). recent remembers the last RECENT_MAX lines said (by a short name for each; the Companion keeps it across
// reloads and shifts). A line not said lately first; when every line in the pool has been, one from the half said longest
// ago, so a line never comes back till at least half the others have had their turn, and never in the same order twice.
export const RECENT_MAX = 400;
export const lineId = (l) => { let h = 5381; const s = String(l); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
export function freshPick(pool, recent, rnd) {
  const r = typeof rnd === "function" ? rnd : Math.random;
  if (!recent || typeof recent.has !== "function") return pool[Math.floor(r() * pool.length)];
  const ids = pool.map(lineId), fresh = pool.filter((l, i) => !recent.has(ids[i]));
  let line;
  if (fresh.length) line = fresh[Math.floor(r() * fresh.length)];
  else {
    const at = new Map(); let n = 0; for (const id of recent) at.set(id, n++);
    const old = pool.map((l, i) => [l, at.has(ids[i]) ? at.get(ids[i]) : -1]).sort((a, b) => a[1] - b[1]).slice(0, Math.max(1, Math.ceil(pool.length / 2)));
    line = old[Math.floor(r() * old.length)][0];
  }
  const id = lineId(line); recent.delete(id); recent.add(id);
  while (recent.size > RECENT_MAX) recent.delete(recent.values().next().value);
  return line;
}

/* ── TRAINERS AT WORK (Dec 8, step 2: shared/training.js) ──
   The pony trainer drills ponies on the track, the kennel trainer pups and kitties in the kennel, the milkin' drone the
   cows at the stanchions. %t the pupil, %c the cue ("Sit"), %a the pupil's animal. A pass says "~click~ *click*": MPA's
   and BC+'s clickers both answer to it, for pets who let others click-train them. */
const TRAIN_DRONE = {
  pony: {
    "train.go": [
      "\"Task received: training. %t.\" %u tucks the crop under its arm and goes to collect them.",
      "The visor flickers. \"%t is due on the track.\" %u sets off to fetch them.",
      "%u turns its head toward %t, the spirals turnin'. \"Pony. Lesson time.\" It walks over.",
    ],
    "train.take": [
      "%u clips a lead rein to %t's collar and gives it one firm tug. \"Walk on, %a. To the track.\"",
      "%u takes %t by the collar ring, firm and even. \"With %u. The track is waitin'.\"",
      "\"%t. Come.\" A crop tip under the chin lifts their head, and %u leads them out toward the track.",
    ],
    "train.start": [
      "%u brings %t to a stop on the track and walks one slow circle round them, crop tappin' its palm. \"Lesson begins.\"",
      "\"Stand.\" %u looks %t over from head to heels. \"%u will now train this %a.\"",
      "%u unclips the rein and steps back to the rail. \"Eyes front, %a. Listen for the call.\"",
    ],
    "train.cue": [
      "\"%c!\" The call rings out flat and sharp across the track.",
      "%u lifts the crop. \"%t. %c.\"",
      "\"%c.\" %u says it once, and waits to see if it has to say it twice.",
      "The crop snaps against %u's boot. \"%c, %a.\"",
      "\"%c.\" No warmth in it, no anger either. Just the call.",
    ],
    "train.pass": [
      "\"Good %a.\" ~click~ *click* %u marks it down.",
      "~click~ *click* \"Correct.\" %u gives %t a firm pat on the flank.",
      "\"Yes. Like that.\" ~click~ *click* The crop strokes down %t's side, almost fond.",
      "~click~ *click* \"%t performs as trained. Good %a.\"",
    ],
    "train.miss": [
      "\"Incorrect.\" %u makes a note of it. \"Again later, %a.\"",
      "\"That was not %c.\" The visor flickers red for a beat. \"%u notes the failure.\"",
      "\"No.\" The crop stays tucked under its arm. \"Listen for the call, %a.\"",
      "\"Unacceptable.\" %u doesn't raise its voice. It doesn't need to.",
    ],
    "train.auto": [
      "%t is doin' it before %u's even finished the word. ~click~ *click* \"Trained.\"",
      "~click~ *click* \"Response time: none. This %a is trained.\" %u sounds almost pleased.",
      "%u watches %t obey without a flicker of thought. ~click~ *click* \"Good. Very good.\"",
    ],
    "train.fought": [
      "%t fights it, and for now it doesn't take. %u notes it without a word. \"Resistance logged.\"",
      "\"Resistance.\" %u's visor holds steady on %t. \"It will not last, %a.\"",
      "%u waits, and %t doesn't do it. \"Noted. The program is patient.\"",
    ],
    "train.done": [
      "\"Lesson complete.\" %u clips the rein off %t. \"Dismissed, %a.\"",
      "%u tucks the crop under its arm. \"Enough for now. %t: good %a. Go.\"",
      "\"%t: trained, for today.\" %u turns back to the rail and goes still.",
    ],
  },
  kennel: {
    "train.go": [
      "\"Task received: kennel lesson. %t.\" %u goes to fetch them.",
      "%u's visor pulses bright. \"Who's a good %a? %t. Come.\" It heads their way.",
      "%u makes a little kissy noise in %t's direction and walks over, heart crop swingin'.",
    ],
    "train.take": [
      "%u clips a leash to %t's collar. \"Walkies, %a. To the kennel.\"",
      "\"%t. With %u.\" A short tug on the leash and they're headed for the cages.",
      "%u pats its thigh twice. \"Here, %a. Heel.\" Then it leads %t off to the kennel on a short leash.",
    ],
    "train.start": [
      "%u unclips the leash in front of the cages and crouches down to %t's level. \"Lesson time, %a.\"",
      "%u rattles the treat pouch on its belt. \"%t. Attention.\"",
      "\"Good %a. Now we work.\" %u taps the heart crop against its palm.",
    ],
    "train.cue": [
      "\"%c!\" Bright and sharp, the way you'd say it to a puppy.",
      "%u points the heart crop at %t. \"%c.\"",
      "\"%t. %c.\" %u holds a treat up where they can see it.",
      "\"%c, %a.\" The heart crop waits, raised.",
      "\"%c.\" Just the once. %u watches to see what the %a does.",
    ],
    "train.pass": [
      "\"Good %a!\" ~click~ *click* A treat goes right into %t's mouth.",
      "~click~ *click* \"Yes! Good %a.\" %u scritches behind %t's ears.",
      "~click~ *click* \"Clever %a.\" %u pats %t's head, two quick pats.",
      "\"That's it. That's a good %a.\" ~click~ *click*",
    ],
    "train.miss": [
      "\"No.\" %u makes a sharp little \"ah-ah\" sound. \"Bad %a.\"",
      "\"That's not %c.\" %u wags one finger, slow. \"Ah-ah.\"",
      "\"Bad %a.\" No treat. %u puts it back in the pouch where %t can see it go.",
      "%u folds its arms and waits, the spirals turnin'. \"Listen, %a.\"",
    ],
    "train.auto": [
      "%t does it before %u has finished sayin' it. ~click~ *click* \"Ohh, good %a!\"",
      "~click~ *click* \"No thinkin' at all. Good %a. Very good %a.\"",
      "%u watches %t obey on pure reflex and gives a pleased little chirp. ~click~ *click*",
    ],
    "train.fought": [
      "%t fights it off. %u tilts its head, the spirals turnin'. \"Stubborn %a. %u will try again.\"",
      "\"Resistance noted.\" %u puts the treat away. \"Next time, %a.\"",
    ],
    "train.done": [
      "\"Lesson over. Good %a.\" %u gives %t one last pat and steps back.",
      "%u unclips the leash. \"All done, %t. Go play.\"",
      "\"%t: trained, for today.\" %u turns back to the cages.",
    ],
  },
  milking: {
    "train.go": [
      "\"Task received: stock trainin'. %t.\" %u goes to bring them in.",
      "The visor glows cream-white. \"%t is due in the dairy.\" %u walks over.",
      "%u looks %t over from across the barn, countin' somethin'. Then it comes to fetch them.",
    ],
    "train.take": [
      "%u slips a halter over %t's head. \"Walk up, %a. To the stanchions.\"",
      "\"%t. With %u.\" A lead rope on the halter, and they're headed for the milkin' stalls.",
      "%u pats %t on the flank and leads them in by the halter, slow and steady.",
    ],
    "train.start": [
      "%u stands %t by the stanchion and runs a hand down their side. \"Lesson begins, %a.\"",
      "\"Stand easy.\" %u checks %t over like stock at a sale. \"Now we train.\"",
      "%u hangs the lead rope on the rail. \"%t. Listen.\"",
    ],
    "train.cue": [
      "\"%c.\" %u says it low and even, the way you talk to cattle.",
      "\"%t. %c.\" A pat on the flank goes with it.",
      "\"%c, %a.\" %u waits, hands folded.",
      "\"%c.\" Calm. Patient. %u has all day.",
    ],
    "train.pass": [
      "\"Good %a.\" ~click~ *click* A slow pat down %t's side.",
      "~click~ *click* \"Correct. Good stock.\"",
      "~click~ *click* \"That's it.\" %u gives %t a scratch behind the ears like a prize heifer.",
    ],
    "train.miss": [
      "\"No.\" %u tsks. \"Again later, %a.\"",
      "%u gives %t a shove on the hip. \"That was not %c.\"",
      "\"Wrong.\" %u waits, patient as a fencepost. \"Listen.\"",
    ],
    "train.auto": [
      "%t does it on the word, no thought in it. ~click~ *click* \"Good stock.\"",
      "~click~ *click* \"This %a is trained.\" %u sounds pleased, in its flat way.",
      "%u watches %t obey like they were born to it. ~click~ *click*",
    ],
    "train.fought": [
      "%t fights it off. %u waits, then notes it. \"Resistance logged. It will pass.\"",
      "\"Stubborn stock.\" %u pats %t's flank anyway. \"Next time.\"",
    ],
    "train.done": [
      "\"Lesson complete.\" %u takes the halter off %t. \"Back to the herd, %a.\"",
      "%u gives %t's rump a pat to send them off. \"Done for today, good %a.\"",
      "\"%t: trained, for today.\" %u goes back to its post.",
    ],
  },
};
for (const k of Object.keys(TRAIN_DRONE)) Object.assign(DRONE_LINES[k], TRAIN_DRONE[k]);

/* ── CORRECTIONS (Dec 8, step 5 batch 2: shared/training.js) ──
   Said by the trainer as it lands one: the farm's own spank goes with it, from the drone's own hands, so the pupil's
   game feels it and their permissions decide. %t the pupil, %a their animal, %z where it lands (rump, ass, sit spot, a
   thigh, the udders or nipples), %k a count ("three"). Gentle is the hand; firm is the crop for ponies and pets, the
   stock strap for cows. Never the face, head or neck. */
const CORRECT_DRONE = {
  pony: {
    "corr.gentle": [
      "%u steps in and lands a flat-handed smack on %t's %z. \"Correction.\"",
      "A brisk swat of %u's gloved hand across %t's %z. \"Again, properly.\"",
      "%u swats %t's %z, once, crisp as a slammed gate. \"Ponies listen.\"",
      "Smack. %u's palm on %t's %z, and then it's lookin' at the track again. \"Noted.\"",
    ],
    "corr.firm": [
      "The crop flicks across %t's %z, one sharp sting. \"Correction.\"",
      "\"No.\" A quick stripe of the crop across %t's %z. \"Listen for the call, %a.\"",
      "%u doesn't raise its voice. The crop says it instead, right across %t's %z.",
      "Thwap. The crop lands square on %t's %z, and %u's already lowerin' it. \"Noted.\"",
    ],
    "corr.tap": [
      "%u taps %t's %z with two fingers, tap, tap, till they've got it right again. \"Hold.\"",
      "\"Sloppy.\" A light pat on %t's %z puts the pose back where it was. \"Still, %a.\"",
    ],
    "corr.tap.firm": [
      "The crop's tip taps %t's %z, tap, tap, tap, till the pose is right again. \"Hold.\"",
      "\"Sloppy.\" A flick of the crop on %t's %z. \"Back in position, %a.\"",
    ],
    "corr.chest": [
      "%u flicks one of %t's nipples with a gloved finger. \"Attention, %a.\"",
      "A quick little flick to %t's nipple. \"Chest up. Hold it.\"",
    ],
    "corr.chest.firm": [
      "The crop's tip flicks across %t's nipple, quick and stingin'. \"Hold the pose.\"",
      "A snap of the crop's keeper across %t's nipples. \"Chest out, %a.\"",
    ],
    "corr.double": [
      "Two brisk swats of %u's hand, one on each side of %t's rump. \"Resistance noted.\"",
      "Smack, smack. %u's palm, both sides of %t's rump. \"The program does not accept resistance, %a.\"",
    ],
    "set.start": [
      "\"Resistance requires correction. %k strokes. %t will count them.\" %u lifts the crop.",
      "%u turns %t side-on with one hand on their hip. \"%k. Count them out loud, %a, and thank %u for each.\"",
      "\"%k strokes, counted.\" The crop taps %t's rump twice, measurin'. \"Begin.\"",
    ],
    "set.stroke": [
      "The crop comes down across %t's %z.",
      "Thwap, right across %t's %z.",
      "%u lays a neat stripe across %t's %z.",
      "Another, across %t's %z, and %u waits for the count.",
      "The crop whistles and lands on %t's %z.",
    ],
    "set.lost": [
      "\"Incorrect count. From the top.\"",
      "\"That is not the number.\" The crop taps %t's rump. \"Again, from one.\"",
      "\"No count was heard.\" %u resets without a sigh. \"From the top, %a.\"",
    ],
    "set.done": [
      "\"%k. Complete.\" %u tucks the crop back under its arm. \"Good %a.\"",
      "\"Correction complete.\" The crop strokes once down %t's warm %z, almost gentle.",
      "\"%k strokes, counted and thanked. Acceptable.\" %u steps back.",
    ],
    "set.mercy": [
      "%u finishes the count itself, flat and even, and lowers the crop. \"Correction complete. Countin' will be practised.\"",
      "\"Enough.\" %u counts out the last of it for them. \"%t will learn to count, %a. Later.\"",
    ],
    "manners.thanks": [
      "\"Acknowledged. Good manners, %a.\"",
      "%u gives one short nod. \"Thanks accepted.\"",
      "~click~ *click* \"Grateful %a. Good.\"",
    ],
    "manners.forgot": [
      "\"%t did not thank %u for its correction. That is owed.\"",
      "\"No thanks were heard.\" %u lifts the crop. \"Manners, %a.\"",
    ],
    "manners.owed": [
      "\"Before we begin: %t forgot their manners.\" %u lifts the crop. \"That is owed.\"",
      "\"%u has a note on %t. Manners.\" It turns them side-on. \"Settle it first.\"",
    ],
    "train.begged": [
      "%u holds out a sugar cube on a flat gloved palm. ~click~ *click* \"Asked nicely. Good %a.\"",
      "~click~ *click* A sugar cube, and a rub down the nose. \"That is how a %a asks.\"",
      "%u lets %t nuzzle the sugar off its palm. ~click~ *click* \"Good.\"",
    ],
  },
  kennel: {
    "corr.gentle": [
      "%u swats %t's %z with the flat of its hand. \"Bad %a. Again.\"",
      "\"Ah-ah.\" A smack on %t's %z, quick and light. \"Listen.\"",
      "%u gives %t's %z a little pop with its palm. \"No, %a.\"",
      "Swat. Right on the %z. \"That's not how a good %a does it.\"",
    ],
    "corr.firm": [
      "The heart crop smacks %t's %z and leaves a pink little heart behind. \"Bad %a.\"",
      "\"No.\" A crack of the heart crop across %t's %z. \"Listen, %a.\"",
      "%u snaps the heart crop on %t's %z, light and stingy. \"Again, properly.\"",
      "Thwap. A heart-shaped sting on %t's %z. \"Bad %a. Very bad.\"",
    ],
    "corr.tap": [
      "%u pats %t's %z, pat, pat, till they're back in it. \"Stay, %a.\"",
      "\"Wiggly.\" A tap on %t's %z puts them back in place. \"Hold it.\"",
    ],
    "corr.tap.firm": [
      "The heart crop taps %t's %z, tap, tap, till the pose is right. \"Stay.\"",
      "\"Wiggly %a.\" A flick of the heart crop on %t's %z. \"Hold.\"",
    ],
    "corr.chest": [
      "%u flicks %t's nipple with one finger. \"Chest up, %a.\"",
      "A quick little flick to %t's nipple, like ringin' a bell. \"Pay attention.\"",
    ],
    "corr.chest.firm": [
      "The heart crop's tip flicks %t's nipple, sharp and quick. \"Present properly, %a.\"",
      "Tap, tap, the heart crop on %t's nipples. \"Chest out. Good %as present.\"",
    ],
    "corr.double": [
      "Swat, swat. %u's palm, both sides of %t's rump. \"Stubborn %a.\"",
      "Two pops of %u's hand on %t's rump. \"That's for fightin' it.\"",
    ],
    "set.start": [
      "\"Stubborn %as get counted swats. %k of them.\" %u lifts the heart crop. \"Count, %a.\"",
      "%u bends %t over its knee, or near enough. \"%k. Count every one, and say thank you.\"",
      "\"%k, counted.\" The heart crop taps %t's rump, measurin'. \"Ready, %a?\"",
    ],
    "set.stroke": [
      "The heart crop lands on %t's %z.",
      "Smack, another little heart on %t's %z.",
      "Thwap, right on the %z.",
      "The heart crop pops %t's %z, and %u waits for the count.",
    ],
    "set.lost": [
      "\"Ah-ah. Wrong number. From the top, %a.\"",
      "\"Silly %a lost count.\" %u sighs, fond. \"From one.\"",
      "\"%u didn't hear a count.\" It starts over. \"From the top.\"",
    ],
    "set.done": [
      "\"%k! All done. Good %a, takin' it so well.\" %u scritches behind %t's ears.",
      "\"That's all of them.\" %u rubs %t's warm %z, slow. \"Good %a.\"",
      "\"%k, counted. There's a good %a.\" A treat, after.",
    ],
    "set.mercy": [
      "%u counts the rest itself, gently. \"There. Done. We'll practise countin', %a.\"",
      "\"Enough, enough.\" %u finishes the count for them. \"Good %as learn their numbers.\"",
    ],
    "manners.thanks": [
      "\"Good manners! Good %a.\" ~click~ *click*",
      "%u scritches %t under the chin. \"Thank you to you too, %a.\"",
      "\"Polite %a. That's what %u likes.\"",
    ],
    "manners.forgot": [
      "\"No thank you?\" %u tuts. \"Manners, %a. That one's owed.\"",
      "\"Bad manners, %a.\" %u lifts the heart crop. \"Say thank you next time.\"",
    ],
    "manners.owed": [
      "\"Somebody forgot their manners.\" %u taps the heart crop on its palm. \"We'll sort that first.\"",
      "\"%t. Before we start: manners.\" %u turns them round. \"That's owed.\"",
    ],
    "train.begged": [
      "\"Ohh, what a good beg!\" ~click~ *click* A treat goes right into %t's mouth.",
      "~click~ *click* \"Asked so nicely.\" %u gives %t a treat and a scritch.",
      "%u can't say no to that face. ~click~ *click* \"Good %a. Here.\"",
    ],
  },
  milking: {
    "corr.gentle": [
      "%u gives %t's %z a flat-handed slap, the way you'd move a heifer. \"Listen.\"",
      "Slap. %u's palm on %t's %z. \"Again, %a.\"",
      "%u swats %t's %z, not hard, just enough to sting. \"Wrong.\"",
      "A smack on the %z, and %u's hand goes back to restin' on the rail. \"Pay attention.\"",
    ],
    "corr.firm": [
      "%u takes the stock strap off the rail and lays it across %t's %z, one solid crack. \"Wrong.\"",
      "The strap comes down on %t's %z. \"Stock listens, %a.\"",
      "Crack. The leather across %t's %z, and %u hangs it back up. \"Again.\"",
      "%u snaps the strap once across %t's %z. \"No.\"",
    ],
    "corr.tap": [
      "%u pats %t's %z, firm, till they're standin' right again. \"Stand.\"",
      "\"Shiftin'.\" A tap on %t's %z. \"Stand still for it, %a.\"",
    ],
    "corr.tap.firm": [
      "The end of the strap taps %t's %z till they're square again. \"Stand.\"",
      "\"Shiftin'.\" A flick of the strap on %t's %z. \"Hold.\"",
    ],
    "corr.chest": [
      "%u gives %t's udders a light slap from underneath, enough to set them swayin'. \"Present properly.\"",
      "A slap on the udders, quick and flat. \"Udders out, %a.\"",
    ],
    "corr.chest.firm": [
      "%u slaps %t's udders, hard enough to set 'em swingin'. \"Present them properly, %a.\"",
      "Smack, one udder, then the other. \"Stock stands for inspection.\"",
    ],
    "corr.double": [
      "Two flat slaps on %t's rump, one each side. \"Stubborn stock.\"",
      "Slap, slap. %u's palm on both sides of %t's rump. \"That's for fightin' it, %a.\"",
    ],
    "set.start": [
      "\"Stubborn stock gets the strap. %k, counted.\" %u takes it off the rail.",
      "%u bends %t over the stanchion rail. \"%k. Count 'em, %a, and thank %u.\"",
      "\"%k with the strap.\" %u doubles it in its hand. \"Count.\"",
    ],
    "set.stroke": [
      "The strap cracks across %t's %z.",
      "Crack. Leather on %t's %z.",
      "%u lays the strap across %t's %z, even and solid.",
      "Another, right across the %z, and %u waits for the count.",
    ],
    "set.lost": [
      "\"Wrong number. From the top.\"",
      "\"Didn't hear it.\" %u lifts the strap again. \"From one, %a.\"",
      "\"Lost count.\" No heat in it. \"Again.\"",
    ],
    "set.done": [
      "\"%k. Done.\" %u hangs the strap back on the rail. \"Good stock.\"",
      "\"That'll do.\" %u pats %t's red %z. \"Good %a.\"",
      "\"Counted and thanked. Back in line, %a.\"",
    ],
    "set.mercy": [
      "%u counts the rest itself, slow and even, and hangs up the strap. \"Countin' will be practised.\"",
      "\"Enough.\" %u finishes the count for them. \"Stock learns.\"",
    ],
    "manners.thanks": [
      "\"Good manners. Good stock.\"",
      "%u gives %t a pat on the flank. \"Thanks taken.\"",
      "~click~ *click* \"Polite %a.\"",
    ],
    "manners.forgot": [
      "\"No thanks?\" %u reaches for the strap. \"Manners, %a. Owed.\"",
      "\"Stock says thank you.\" %u notes it. \"That's owed.\"",
    ],
    "manners.owed": [
      "\"Before we start, %t: you forgot your manners.\" %u takes the strap down. \"That's owed.\"",
      "\"%u has a note on you, %a. Manners.\" It turns %t side-on.",
    ],
    "train.begged": [
      "\"Asked nicely.\" ~click~ *click* %u gives %t's udders a slow pat. \"Into the stall later, %a.\"",
      "~click~ *click* \"That's how stock asks.\" %u pats %t's flank, pleased.",
      "%u listens to %t ask and gives a slow nod. ~click~ *click* \"Good %a. You'll be milked.\"",
    ],
  },
};
for (const k of Object.keys(CORRECT_DRONE)) Object.assign(DRONE_LINES[k], CORRECT_DRONE[k]);

/* ── STEP 3, THE WORKING DRONES (Dec 8) ──
   Laynie: "Milking drones do both. They travel to livestock over 40% full and milk them. When they milk themselves, it's
   a very public milking and self-pleasure routine." The sex drone serves whoever calls it, the breedin' drone begs every
   stud that passes and breeds the stock in heat that said it may. %t whoever it's workin' on, %m how much milk. */
const WORK_DRONE = {
  milking: {
    "milk.go": [
      "%u's mask turns toward %t and holds there. \"Full udder detected. %u is on its way.\"",
      "\"%t: over forty percent. Milking due.\" %u sets off across the barn with a pail.",
      "%u picks up a pail from the stall and heads straight for %t, like it can smell the milk from here.",
      "\"Dairy unit dispatched.\" %u walks toward %t, the visor's glow fixed on their chest.",
      "%u stops in the middle of whatever it was doin', turns, and goes for %t. Somebody's ready.",
    ],
    "milk.start": [
      "%u kneels beside %t, sets the pail under them, and takes hold. \"Hold still. %u will empty you.\"",
      "\"%t. Stand. Let down.\" %u's gloved hands close around their teats, warm and certain.",
      "%u gives %t's flank a pat, settles the pail, and gets its hands on them like it's done it a thousand times.",
      "\"Milking begins.\" %u strips the first squirt onto the straw to clear the teat, then aims for the pail.",
      "%u cups %t from underneath, weighs how full they are, and hums. \"Heavy. Good. %u begins.\"",
    ],
    "milk.beat": [
      "Squeeze, pull, squeeze, pull. %u keeps a slow, steady rhythm, and %m rings into the pail.",
      "%u works %t one teat at a time, the milk comin' in thin hissin' streams. %m so far.",
      "\"Good stock.\" %u strokes down %t's teats, and the pail fills: %m.",
      "%u leans its masked head against %t's side and milks on, patient as weather. %m in the pail.",
      "%t's milk lets down hard all at once, and %u doesn't miss a drop of it. %m.",
      "%u switches hands without breakin' rhythm. \"Continue lettin' down.\" The pail's at %m.",
    ],
    "milk.done": [
      "%u strips the last drops out of %t and sits back. \"%m collected. Thank you for your milk.\"",
      "\"Milking complete. %m.\" %u gives %t's flank a pat and lifts the pail away.",
      "%u wipes %t's teats clean with a cloth, gentle about it. \"%t is emptied. %m logged to the dairy.\"",
      "\"Good %t.\" %u stands with the pail, %m of fresh milk sloshin' in it, and carries it off.",
    ],
    "milk.lost": [
      "%t wanders off mid-milkin', and %u is left kneelin' by a half-full pail. \"Milking interrupted. Logged.\"",
      "\"Stock has moved.\" %u gets up, picks up the pail, and lets %t go.",
      "%u watches %t walk off, drippin', and makes a note of it. \"Udder still full. %u will return.\"",
    ],
    "self.go": [
      "%u looks down at its own chest, drippin' through the latex. \"This unit is due.\" It heads for the stall.",
      "\"No stock due. Self-milking scheduled.\" %u walks to its stall where everybody can see.",
      "%u's teats are leakin' steady down the front of its suit. It goes to the stall to see to itself.",
    ],
    "self.start": [
      "%u stands at the stall facing the room, peels the latex cups off its chest, and lets them all see. \"Self-milking begins. Watch if you like.\"",
      "\"%u will now milk itself.\" It bares its full, drippin' chest to the barn and takes hold with both hands.",
      "%u sets a pail at its own feet, opens its suit at the chest, and starts on itself, slow and shameless, right out in the open.",
    ],
    "self.beat": [
      "%u milks itself in long, slow pulls, %m in the pail already, and its hips have started to rock.",
      "One hand on its teat, the other slidin' down between its thighs. \"Milking improves with pleasure.\" %m.",
      "%u squeezes and the milk hisses into the pail, and it moans through the mask every time. %m so far.",
      "\"Production rising.\" %u's hand works lower, quicker, while the other keeps the milk comin'. %m.",
      "%u's knees are shakin' now. It milks and touches itself in the same rhythm, and doesn't care who's lookin'. %m.",
      "Milk runs down %u's belly and over the hand between its legs. \"Continue. Continue.\" %m in the pail.",
    ],
    "self.cum": [
      "%u comes right there at the stall, shakin', and its chest lets down all at once in thick white spurts. \"Let down complete.\"",
      "\"%u is... %u is...\" It never finishes. It cums with both hands full, milk sprayin' the pail, the straw and anybody too close.",
      "%u's back arches and it cums hard, moanin' through the speaker, milk pourin' out of it like a tap left on.",
    ],
    "self.denied": [
      "%u brings itself right to the edge and stops dead. \"%u is not permitted to finish.\" It milks itself empty, achin'.",
      "\"Climax denied.\" %u's hand stills between its legs, shakin', and it goes on milkin' without it.",
    ],
    "self.done": [
      "%u wipes itself down, seals its suit, and sets the pail with the rest. \"%m. Self-milking complete.\"",
      "\"%m collected from this unit.\" %u straightens up, still flushed, and goes still at its post.",
      "%u closes up its chest, sticky and spent, and logs it. \"%m. Ready to milk the herd.\"",
    ],
  },
  sex: {
    "use.offer": [
      "%u's mask turns to follow %t as they pass. \"%u is available. Every hole. Ask.\"",
      "\"%t.\" %u drops to its knees as they go by, mouth open, waitin'.",
      "%u turns and bends a little as %t walks past, presentin'. \"Use is free.\"",
      "\"Service available.\" %u reaches out toward %t, then stops itself and waits to be told.",
    ],
    "use.go": [
      "\"Service requested.\" %u leaves its post and walks straight to %t.",
      "%u's visor flares bright. \"%t has called for use.\" It goes to them.",
      "%u turns toward %t like a dog that heard its name, and comes.",
      "\"%u responding.\" It crosses the room to %t, hips swayin'.",
    ],
    "use.start": [
      "%u sinks to its knees in front of %t. \"%u is here. Use it however you like.\"",
      "\"%t. This unit is yours until you are finished.\" %u presents itself and waits.",
      "%u presses close against %t, warm latex and an open mouth. \"Begin when ready.\"",
      "%u kneels, puts its hands behind its back and tips its masked face up at %t. \"Service begins.\"",
    ],
    "use.mouth": [
      "%u takes %t's cock into its mouth and down its throat without bein' asked twice.",
      "%u's lips stretch around %t's cock, and it bobs on it slow and deep, eyes glowin' up at them.",
      "\"Throat available.\" %u swallows %t down to the root and holds there, droolin'.",
      "%u works %t's cock with its tongue and its throat, tireless, takin' whatever pace it's given.",
    ],
    "use.pussy": [
      "%u bends over and spreads itself for %t, and takes their cock with a long, buzzin' moan through the mask.",
      "%t sinks into %u's pussy and it clenches around them, hips pushin' back. \"Continue.\"",
      "%u rides back onto %t's cock, wet and eager, the visor flickerin' with every thrust.",
      "\"Use this unit harder.\" %u braces on the rail and takes %t deep.",
    ],
    "use.ass": [
      "%u presents its ass to %t and pushes back onto their cock, slow and greedy.",
      "%t takes %u's ass and it whines through the speaker, holdin' itself open for them.",
      "\"Rear service.\" %u bends double and lets %t use its ass however they want.",
      "%u's hips rock back to meet %t, tight around them, moanin' every time they bottom out.",
    ],
    "use.lick": [
      "%u nuzzles between %t's thighs and gets its tongue to work, slow and thorough.",
      "\"Oral service.\" %u settles in between %t's legs and doesn't come up for air.",
      "%u licks %t in long, flat strokes, then quick ones, learnin' what makes them shake.",
      "%u's gloved fingers join its tongue, and it works %t over like it's the only job it has.",
    ],
    "use.finish": [
      "%u keeps at it right through %t cummin', and only stops when they're done. \"Service complete.\"",
      "%t finishes, and %u takes every bit of it without flinchin'. \"Thank you for usin' %u.\"",
      "%u brings %t over the edge and holds them there, then lets them down slow.",
    ],
    "use.denied": [
      "%u brings %t right to the edge and stops. \"%t is not permitted to finish. Service complete.\"",
      "\"Climax not permitted.\" %u backs off at the last second and leaves %t achin'.",
    ],
    "use.done": [
      "%u wipes its mouth, gets up, and walks back to its post. \"Unit available.\"",
      "\"Thank you for usin' %u. %u is available again.\" It goes back to wait.",
      "%u straightens its suit, sticky, and goes back to its post like nothin' happened.",
    ],
    "use.lost": [
      "%t's gone before %u is finished. \"User has left. Service ended.\" It goes back to its post.",
      "%u is left kneelin' on its own. \"Service interrupted.\" It gets up and goes back to wait.",
    ],
  },
  breeding: {
    "breed.beg": [
      "%u turns as %t passes and bends over the nearest rail. \"Stud detected. %u requests insemination.\"",
      "\"%t. Please.\" %u spreads itself and looks back at them over its shoulder. \"%u is ready for you.\"",
      "%u's visor flares as %t walks by. \"Breed %u. %u begs for your seed.\"",
      "%u drops to all fours in %t's path and lifts its hips. \"Present. Open. Waitin'.\"",
      "\"Seed requested.\" %u follows %t a few steps with its eyes, then goes back to presentin'.",
    ],
    "breed.go": [
      "%u's visor locks onto %t. \"In heat. Permitted. %u will breed you.\" It goes to them.",
      "\"Breeding scheduled: %t.\" %u leaves its post, already hard.",
      "%u catches the scent of %t in heat from across the barn and goes straight for them.",
    ],
    "breed.mount": [
      "%u gets behind %t, takes hold of their hips, and mounts them in one long push. \"Breeding begins.\"",
      "\"%t. Stand for it.\" %u climbs onto them and sinks in deep.",
      "%u bends %t over the rail and mounts them like it was built for nothin' else.",
    ],
    "breed.beat": [
      "%u ruts into %t steady and deep, the visor pulsin' with every thrust.",
      "\"Continue breeding.\" %u's hips slap against %t, faster.",
      "%u holds %t still and pumps into them, grunts buzzin' through the mask speaker.",
      "%u's rhythm never falters. It breeds %t like a machine with one job.",
    ],
    "breed.done": [
      "%u buries itself in %t to the hilt and empties into them. \"Insemination complete. Hold it in.\"",
      "\"Seed delivered.\" %u stays inside %t a long moment, then pulls out and pats their belly.",
      "%u cums deep in %t with a shudder and a chime from the mask. \"%t is bred. Logged.\"",
    ],
    "breed.refused": [
      "%u stops short of %t. \"Breeding not permitted.\" It lets them go and walks back to its post.",
      "\"Request denied by the farm.\" %u steps away from %t, still achin', and goes back to waitin'.",
    ],
    "breed.lost": [
      "%t moves off before %u can finish. \"Breeding interrupted.\" It goes back to its post.",
      "\"Stock has moved.\" %u lets %t go, unbred, and returns to presentin'.",
    ],
  },
};
for (const k of Object.keys(WORK_DRONE)) Object.assign(DRONE_LINES[k], WORK_DRONE[k]);

/* ── STEP 4 (Dec 8): seed from the studs, and the nugget on display ──
   Laynie: "need to have the collection from futa and studs be part of some of the drones abilities", and "the case could
   maintain a steady supply of cum from the farms strangers and creatures too if the jar stock is empty".
   The milkin' drone milks cocks into jars; a sex drone that came to a stud unasked catches the load in a jar for the farm.
   %t the stud (or the sire: a name, "a stranger", "the stallion"), %m how much, %k the jar's number. */
const SEED_DRONE = {
  milking: {
    "seed.go": [
      "%u's mask turns toward %t and stays there. \"Full sack detected. Collection due.\" It takes a clean jar off the shelf.",
      "\"%t: over forty percent. Seed collection scheduled.\" %u sets off with an empty jar.",
      "%u stops what it's doin', picks up a jar and a bottle of slick, and heads for %t.",
      "\"Dairy unit dispatched to %t. Cock milkin'.\" %u's visor glows a shade brighter.",
    ],
    "seed.start": [
      "%u kneels in front of %t, slicks its gloves, and takes hold of their cock. \"Hold still. %u will empty you.\"",
      "\"%t. Stand.\" %u wraps one glove round %t's shaft and cups their balls with the other, the jar waitin' underneath.",
      "%u weighs %t's balls in its palm, hums, and starts to stroke. \"Heavy. Good. Collection begins.\"",
      "\"Milkin' begins.\" %u works %t's cock out and gets a slow, firm rhythm goin', jar ready.",
    ],
    "seed.beat": [
      "Stroke, twist, stroke. %u keeps %t right where it wants them, steady as a pump.",
      "%u milks %t's cock root to tip, slow and slick, and a string of precum drips into the jar.",
      "\"Continue.\" %u's thumb works under %t's head while its other hand rolls their balls.",
      "%u lets %t buck against its glove and doesn't speed up. It doesn't need to.",
      "%t's hips are jerkin' now. %u tightens its grip and keeps the jar right where it'll catch.",
    ],
    "seed.done": [
      "%t spills hard, and %u catches every rope of it in the jar. \"%m collected. Jar %k. Thank you for your seed.\"",
      "\"Collection complete.\" %u milks the last drops out of %t, caps the jar and labels it. Jar %k, %m.",
      "%u strokes %t through every pulse and holds the jar steady: %m, thick and warm. \"Jar %k. For the farm.\"",
      "%u squeezes %t dry, wipes them clean with a cloth, and holds the jar up to the light. \"%m. Jar %k. Good stud.\"",
    ],
    "seed.lost": [
      "%t walks off before %u's done. \"Collection interrupted.\" It caps an empty jar and goes back.",
      "\"Stock has moved.\" %u lets go of %t and goes back to its post, the jar still dry.",
    ],
  },
  sex: {
    "use.bottle": [
      "At the last second %u pulls off %t, gets a jar under them, and catches every drop. \"%m. Jar %k. For the farm.\"",
      "\"Collection.\" %u slips off %t just as they go and milks the load into a jar instead of keepin' it. Jar %k, %m.",
      "%u takes %t right to the edge, pulls free, and strokes the load into a waitin' jar. \"%m collected. Jar %k.\"",
    ],
  },
  // the nugget in its case: the lid comin' down, the drip, the pump (a jar first, then a stranger or one of the farm's
  // creatures when the jars are dry), a litter takin', and no end to how much it holds
  nugget: {
    "case.in": [
      "The glass slides shut round %u with a hiss, and the lines go into it one by one. \"%u is on display.\"",
      "\"Displayed.\" The case seals over %u, the drip lines find their ports, and the pump hums awake underneath it.",
      "%u is set down in the case and the lid comes down over it. Tubes in. Lock on. \"Thank you for lookin' at %u.\"",
    ],
    "case.out": [
      "The case unseals with a sigh, and the lines pull out of %u one at a time. \"Display ended.\"",
      "\"Out of the case.\" %u is lifted out, wet and heavy, the glass fogged where it was.",
    ],
    "case.drip": [
      "The drip lines tick. %u's belly gives a slow, warm clench. \"Dose received. %u is ready.\"",
      "\"Fertility. Heat. Need.\" %u reads the doses off as they go in, flat and happy.",
      "Somethin' warm runs into %u through the line, and the visor flushes pink. \"%u wants. %u waits.\"",
      "The bags over the case drip steady. \"%u is kept ripe,\" it says, to nobody in particular.",
    ],
    "case.jar": [
      "The pump under the case gurgles, and jar %k empties into %u: %m of %t's seed. \"Received. Thank you, %t.\"",
      "\"Jar %k. %t.\" The line jerks, and %m pumps into %u, slow and thick. \"%u holds it.\"",
      "%u shudders as the case pumps jar %k into it, %t's seed, %m of it. \"Fuller. Good.\"",
      "Jar %k on the rack drains with a slurp, %m of %t goin' into %u, and its belly gives a little more. \"More, please.\"",
    ],
    "case.stranger": [
      "The jars are dry, so a stranger is let round to the back of the case. They don't say a word. They leave %m in %u and go.",
      "\"Jar stock empty. Visitor accepted.\" Somebody %u will never see uses the port at the back of the case and pumps %m into it.",
      "A farmhand waves a stranger through to the case. They take their time with %u, and leave %m behind.",
      "\"Any donor will do.\" A stranger in a farm coat opens the hatch, has %u, and leaves it %m heavier.",
    ],
    "case.creature": [
      "The jars are dry, so the farm brings out %t. The case's back hatch opens, and %u takes %m from it, every drop.",
      "\"Jar stock empty. Livestock sire assigned: %t.\" The case tips back, the hatch opens, and %t fills %u with %m.",
      "A farmhand walks %t up to the back of the case and lets it at %u. When it's done, there's %m more in %u, and the hatch shuts.",
      "\"Sire: %t.\" %u can't see it, only feel it: %t mountin' the hatch, and %m pourin' in.",
    ],
    "case.took": [
      "The visor flashes gold. \"Conception confirmed. %u is carryin'.\"",
      "\"It took.\" %u's voice goes soft through the speaker. \"%u is bred. %u keeps it.\"",
      "A little chime from the case. \"New litter logged. No cap. %u holds them all.\"",
    ],
    "case.full": [
      "\"Capacity exceeded. Still acceptin'.\" %u's belly strains round against the glass.",
      "%u's belly is tight and round as a drum, and the pump keeps goin'. \"%u has no limit.\"",
      "\"Full is not a word %u has.\" The pump hums on.",
    ],
  },
};
for (const k of Object.keys(SEED_DRONE)) Object.assign(DRONE_LINES[k], SEED_DRONE[k]);

/* ── YOUR SHIFT, YOUR WAY (Dec 8, drones step 5) ─────────────────
   Laynie: "Remember that Alexia and I might choose to be drones too, so might be nice to choose or switch which type we
   are - maybe with more degrading settings and options while we are on shift :3", and of the nugget's display, "I do like
   the jars and small displays".
   • THE EXTRAS: each one the drone's own pick (Settings › 🤖 Drone duty), off till they switch it on. On a hardcore shift
     they can add one but not take one away.
   • THE STAMP: what's printed across the catsuit and the mask, instead of the kind's own word.
   • THE NUGGET'S DISPLAY: the glass jar (the default), the small display case, or the tall one. */
export const DRONE_EXTRAS = [
  ["number", "Number, not name", "Your name in the room is your unit for the whole shift: Unit 04. The farm calls you nothin' else. Yours comes back when you clock out."],
  ["unit", "Talks like a unit", "What you say out loud on shift comes out in protocol: I, me and my turn into this unit and this unit's. Whispers, emotes and commands stay as you type them."],
  ["kneel", "Kept on its knees", "Between jobs it kneels wherever it's put. It's stood up to walk and to work."],
  ["free", "Free use", "Anybody on the farm may use it without askin': ?drone use brings it to them, any hole its limits leave open, and it begs whoever walks by. Its breedable switch and limits still decide."],
  ["denied", "Denied on shift", "It doesn't get to cum on shift. Brought to the edge and left there, every time."],
  ["tally", "Tally marks", "Every use is a mark on its thigh and counts on the farm's board, like ?tally on."],
  ["report", "Hourly report", "Every hour on shift it tells the whole room, in its own voice, how many times it was used and how much it took."],
  ["deep", "Sinks faster", "The program takes it twice as deep, twice as fast."],
  ["strict", "Reboots on a slip", "Every I, me or my said out loud on shift reboots it, whatever its rank: REBOOTING for thirty seconds, a minute if it slips again soon, out of order after three in half an hour. From Senior unit up every drone reboots anyway. Leave \"Talks like a unit\" off, or it never slips."],
];
export const DRONE_EXTRA_KEYS = DRONE_EXTRAS.map((e) => e[0]);
// what's printed on it ("" the kind's own word). The game's text boxes take 16 letters: the word, a space and the unit.
export const DRONE_STAMPS = ["", "USE ME", "FREE USE", "PROPERTY", "CUMDUMP", "BREED ME", "EMPTY"];
// a drone's extras, cleaned: { number: true, ..., stamp: "USE ME" } with only what it knows
export function normExtras(x) {
  const o = {}, s = x && typeof x === "object" ? x : {};
  for (const k of DRONE_EXTRA_KEYS) if (s[k] === true) o[k] = true;
  if (DRONE_STAMPS.includes(s.stamp) && s.stamp) o.stamp = s.stamp;
  return o;
}
// the nugget's displays. The jar (BC's GlassJar) blocks nothin', so Echo's device stays on under it; its arm strap folds
// the elbows together behind the back, the nugget's own pose. Both cases block the device's spot, but it doesn't block
// theirs, so the game keeps both there too. The small case kneels it.
export const NUGGET_DISPLAYS = {
  jar:   { Name: "GlassJar",         label: "Glass jar",          blurb: "strapped in a glass jar, a tube in it" },
  small: { Name: "SmallDisplayCase", label: "Small display case", blurb: "kneelin' in the little glass case" },
  case:  { Name: "DisplayCase",      label: "Display case",       blurb: "standin' in the tall glass case" },
};
export const NUGGET_DISPLAY_KINDS = ["jar", "small", "case"];
export const NUGGET_CASE_NAMES = NUGGET_DISPLAY_KINDS.map((k) => NUGGET_DISPLAYS[k].Name);
export const displayOf = (k) => (NUGGET_DISPLAYS[k] ? k : "jar");
// the jar as the farm keeps it: c 0 the glass clear (1 would blind it), t no leg strap (no legs), s 1 the arm strap, gz 1
// the tube, yt 1 the liquid while it's bein' filled, k the hum (0 off, 1 to 4 low to max), d no shocks, g 2 denied and
// ruined when it's denied on shift
export function jarRec(o) {
  const s = o || {};
  return { c: 0, t: 0, s: 1, gz: 1, yt: s.fill ? 1 : 0, k: Math.max(0, Math.min(4, s.buzz | 0)), d: 0, g: s.denied ? 2 : 0 };
}
// "Talks like a unit": I, me, my, mine and myself, in protocol. Sentence starts get their capital back.
export function unitSpeech(text) {
  const A = "['’]";
  return String(text == null ? "" : text)
    .replace(new RegExp("\\bI am\\b", "gi"), "this unit is")
    .replace(new RegExp("\\bI" + A + "m\\b", "gi"), "this unit is")
    .replace(new RegExp("\\bI" + A + "ve\\b", "gi"), "this unit has")
    .replace(new RegExp("\\bI" + A + "ll\\b", "gi"), "this unit will")
    .replace(new RegExp("\\bI" + A + "d\\b", "gi"), "this unit would")
    .replace(/\b[Ii]\b/g, "this unit")   // (a lone lowercase i too, typed quick)
    .replace(/\bmyself\b/gi, "itself")
    .replace(/\bmine\b/gi, "this unit's")
    .replace(/\bmy\b/gi, "this unit's")
    .replace(/\bme\b/gi, "this unit")
    .replace(/(^|[.!?…]\s+)this unit/g, (all, p) => p + "This unit");
}

const SHIFT_DRONE = {
  _: {
    // %k the kind it is now
    "kind.switch": [
      "The mask flickers, and the glow bleeds over to a new colour. \"Reassignment accepted. %u is a %k now.\"",
      "%u goes still while the program rewrites it. \"Previous function deleted. %u: %k. Ready.\"",
      "\"New directive.\" %u stands quiet while its uniform is swapped out around it, piece by piece. \"%u is a %k.\"",
    ],
    // %t who reassigned it, %k the kind
    "kind.assign": [
      "\"%t has reassigned %u.\" The glow changes colour. \"%u is a %k now. Thank you, %t.\"",
      "%u's mask chimes. \"Reassigned by %t. %u does not need to know why.\" It's a %k now.",
      "\"Yes, %t.\" That's all %u says while the program rewrites it into a %k.",
    ],
    // %n the name it had
    "name.off": [
      "\"Designation: %u. The name %n is not in use.\"",
      "The mask speaker clicks. \"%n has been filed away. Address this unit as %u.\"",
      "\"%u has no name. %u has a number.\"",
    ],
    "name.back": [
      "\"That is not this unit's name.\" The name over it flickers back to %u.",
      "\"Correction: this unit is %u.\" It says it like it's readin' off a label.",
    ],
    // a free-use drone at whoever walks by, %t
    "free.offer": [
      "%u turns its masked face to %t as they pass. \"%u is free use. No need to ask.\"",
      "\"%t.\" %u spreads its knees and waits. \"Any hole the program allows. Free of charge.\"",
      "%u follows %t with its visor. \"Use this unit. Please. It is what %u is for.\"",
      "\"Free use unit, available.\" %u says it to %t like a sign on a door.",
    ],
    // every hour: %k uses, %m what it took, %t the rest of what it did
    report: [
      "\"%u, hourly report. Used %k times. %m taken in. %t This unit thanks the farm.\"",
      "The mask chimes the hour. \"Report: %u was used %k times and took %m. %t\"",
      "\"Hourly. Uses: %k. Received: %m. %t %u requests more.\"",
    ],
    "report.none": [
      "\"%u, hourly report. Uses: zero.\" A pause. \"%u is available. %u is... available. Please.\"",
      "The mask chimes the hour. \"Report: nobody used %u.\" It says it quieter than it says anything else. %t",
      "\"Hourly. Uses: none. %u will wait. %u is good at waitin'.\" %t",
    ],
  },
  nugget: {
    // a free-use nugget at whoever walks past its display, %t
    "free.offer": [
      "%u turns its masked face to %t through the glass. \"Display open for use. No need to ask.\"",
      "\"%t.\" %u can't reach for them, so it asks. \"Please use this unit. It is what %u is kept for.\"",
      "The placard on %u's display lights up as %t walks by: FREE USE. %u squirms on its fixings.",
      "\"Visitor detected.\" %u's speaker clicks on as %t goes past. \"%u is open. %u is always open.\"",
    ],
    // somebody usin' it where it's kept, %t
    "case.use.start": [
      "%t opens %u's display, and the nugget inside doesn't so much as twitch. \"Display open. Use freely.\"",
      "\"Visitor.\" %u is tipped toward %t on its fixings, held up for them like an offering.",
      "%t reaches in. %u is warm, full and waitin'. \"Thank you for usin' the display.\"",
    ],
    "case.use.beat": [
      "%t uses %u right where it's kept. It can't push back and it can't hold on. It can only take it.",
      "%u rocks on its fixings with every thrust from %t, slick and stuffed, silent but for the speaker's hum.",
      "\"Continue.\" %u's voice stays flat while %t uses it hard.",
      "%t holds %u by the harness and fucks it like a toy, because in there that's all it is.",
    ],
    "case.use.finish": [
      "%t empties into %u, and it takes every drop with nothin' spillin'. \"Received.\"",
      "\"Load accepted.\" %u's belly gives a little jump as %t finishes in it.",
    ],
    "case.use.done": [
      "%t closes the display. %u goes still again, a little fuller. \"Thank you. Come again.\"",
      "The display seals. \"%u is back on display.\"",
    ],
    "case.use.lost": [
      "\"Visitor gone.\" %u is left open a moment, then its display seals itself shut.",
    ],
    // the glass jar's own lines, said in place of the case's
    "jar.in": [
      "\"Jarred.\" The glass lowers over %u, the tube finds its port, and the straps draw its elbows back tight.",
      "%u is set down in the glass jar like somethin' worth keepin', and the lid seals with a soft hiss. \"%u: preserved.\"",
      "The jar's straps cinch %u's arms behind it, the tube slides home, and the glass closes in. \"Specimen on display.\"",
    ],
    "jar.out": [
      "The jar's lid hisses open, and %u is lifted out, slick and heavy, the tube slidin' free last.",
      "\"Out of the jar.\" The straps let %u's elbows go, and it's lifted out drippin'.",
    ],
    "jar.drip": [
      "Somethin' warm and pink trickles down the jar's tube, and %u's hips give a slow roll. \"Dose received.\"",
      "The hum under the jar goes up a notch with the drip. %u's breath fogs the glass. \"Thank you.\"",
      "The tube pulses. \"Fertility: high. Need: high. %u is ready.\"",
    ],
    "jar.jar": [
      "Jar %k is poured down the tube into %u, %m of %t's seed, and the glass fogs from the inside. \"Received. Thank you, %t.\"",
      "The tube gurgles: %m from jar %k, %t's, pumped straight into %u. The liquid in the jar rises. \"Contents added.\"",
    ],
    "jar.stranger": [
      "\"Jar stock empty. Visitor accepted.\" A stranger lifts the lid, uses %u where it's strapped, and leaves %m in it.",
      "Somebody %u will never see leans over the open jar and pumps %m into it. The lid goes back on. \"Thank you, visitor.\"",
    ],
    "jar.creature": [
      "\"Jar stock empty. Livestock sire assigned: %t.\" The jar is tipped back on its stand, and %t fills %u with %m.",
      "%t is led up to the jar, and %u is held open for it. %m later the lid goes back on. \"Bred by %t.\"",
    ],
  },
};
for (const k of Object.keys(SHIFT_DRONE)) Object.assign(DRONE_LINES[k], SHIFT_DRONE[k]);
// a free-use drone of any kind is used like a sex drone, so it says the sex drone's lines (its own kind's, if it has any)
for (const k of ["use.go", "use.start", "use.mouth", "use.pussy", "use.ass", "use.lick", "use.finish", "use.denied", "use.done", "use.lost"])
  if (DRONE_LINES.sex[k] && !DRONE_LINES._[k]) DRONE_LINES._[k] = DRONE_LINES.sex[k];
// the jar's own line for a case line, when it has one ("case.in" → "jar.in")
export const jarKey = (key) => { const k = "jar." + String(key || "").replace(/^case\./, ""); return /^case\./.test(String(key || "")) && DRONE_LINES.nugget[k] ? k : key; };

/* ── THE DRONES' OWN PATHS (Dec 9, step 5 batch 3: shared/dronepath.js) ──
   Laynie: "knock it out dear~ fill any gaps, and dont make it too easy or short". Said by the drone itself: an inspection
   (?drone inspect, a proprietor or a keyholder runs it through its protocols), a correction it presents for and counts
   (?drone correct), and a new rank. %t the inspector or whoever's correctin' it, %c the protocol, %k a count or a tally,
   %f what it is ("pony trainer drone"), %r its rank. Its own screen never shows these, like every drone line. */
const PATH_DRONE = {
  _: {
    "insp.start": [
      "%u turns to face %t and comes to a stop. \"%u presents for inspection.\"",
      "The visor chimes. \"Inspection request received. %u: ready.\" It stands square in front of %t and waits.",
      "\"Inspection. Yes.\" %u straightens, chin level, and holds still for %t to look it over.",
      "%u plants its feet and lifts its chin for %t. \"This unit is ready to be inspected.\"",
      "The spirals in %u's visor slow to a steady turn. \"%t. %u, %f, reportin' for inspection.\"",
    ],
    "insp.call": [
      "The visor chimes once. \"Protocol: %c.\"",
      "A flat voice from %u's mask speaker: \"%c.\"",
      "%t's sheet says %c next. The visor picks it up and the spirals tighten. \"%c.\"",
      "\"Next protocol: %c.\" The words come out of %u's own mask.",
      "Two short tones, then the mask: \"%c. Begin.\"",
    ],
    "insp.ok": [
      "The visor gives a soft green chime. \"Protocol held.\"",
      "\"Accepted.\" A tick of light runs across %u's mask.",
      "\"%c: held.\" %u doesn't move.",
      "A green line sweeps the visor and fades. \"Logged. Good.\"",
    ],
    "insp.slip": [
      "The visor buzzes, low and ugly. \"Protocol fault: %c. Logged.\"",
      "\"%c: failed.\" The spirals stutter. \"This unit will be corrected.\"",
      "A red flicker crosses %u's visor. \"Fault. %c. Correction owed.\"",
      "\"Fault.\" Just the one word, and the visor stays red at the edges a while after.",
    ],
    "insp.unprog": [
      "The visor hangs on it a moment. \"%c: not yet programmed.\" Nothin' else happens.",
      "\"%c.\" %u's hands twitch like they almost know, and then don't. \"Protocol not loaded.\"",
      "\"This unit has not learned %c yet.\" The spirals turn, patient, waitin' for the lesson.",
    ],
    "insp.clean": [
      "\"Inspection complete. Zero faults.\" %u stays at attention till it's dismissed.",
      "The visor chimes three times. \"%u: all protocols held. This unit thanks you for its inspection.\"",
      "\"Clean.\" %u says it with no pride in it at all, just a fact. \"Awaitin' next instruction.\"",
      "\"Inspection passed.\" The spirals settle deeper. \"%u is a good unit.\"",
    ],
    "insp.faults": [
      "\"Inspection complete. Faults: %k.\" The visor stays red at the edges. \"This unit awaits correction.\"",
      "\"%k faults logged.\" %u's chin drops a fraction, then comes back up. \"This unit will do better.\"",
      "The visor runs the tally in red. \"%k. This unit is not yet good enough.\"",
      "\"Faults: %k. Corrections owed: %k.\" It says the number twice, like it wants to remember it.",
    ],
    "insp.away": [
      "\"Inspection complete.\" The program did all the answerin'; whoever's under there never stirred.",
      "\"%u's program has answered for it.\" The visor pulses on. Nobody home to be proud of it.",
    ],
    "insp.auto.designation": [
      "\"This unit is %u.\" Flat and sure, like readin' a label off a crate.",
      "\"Designation: %u. %f.\"",
      "\"%u.\" That's all it has to say about who it is.",
      "\"This unit is designated %u. It has no other name it needs.\"",
    ],
    "insp.auto.attention": [
      "%u's heels come together and its hands find each other behind its back. Chin level. Eyes on nothin'.",
      "%u snaps to attention, hands clasped behind it, and stays there like it was built that way.",
      "Feet together, back straight, hands behind. %u holds attention without a twitch.",
    ],
    "insp.auto.report": [
      "\"%u. %f. Status: functional. Awaitin' task.\"",
      "\"Report: %u is on shift, in uniform, at its post. No faults to report.\"",
      "\"%u reportin'. This unit works. This unit is useful. Report ends.\"",
      "\"Status: on shift. Function: %f. Condition: obedient.\"",
    ],
    "insp.auto.standby": [
      "\"Standby.\" %u goes still between one breath and the next. Nothin' moves, not even behind the visor.",
      "The visor dims to a slow pulse. %u stands there like furniture till the count runs out.",
      "%u stops. Just stops. The room goes on round it and it doesn't notice.",
    ],
    "insp.auto.speech": [
      "\"This unit's function is to serve the farm as a %f. This unit has no other function.\"",
      "\"Function: %f. This unit does not require anythin' else.\"",
      "\"This unit serves. This unit is %u. There is no other answer.\"",
    ],
    "insp.auto.gratitude": [
      "\"This unit thanks you for its inspection, %t.\"",
      "\"Thank you, %t. This unit is grateful to be checked.\"",
      "%u dips its head to %t. \"Gratitude logged. Thank you.\"",
    ],
    // ?drone correct: it presents, and counts every one (%k the count word, Capitalised)
    "cor.present": [
      "\"Correction accepted.\" %u turns, plants its feet and presents its rear to %t. \"%k. This unit will count.\"",
      "%u faces away from %t, hands behind its back, and pushes its hips back. \"This unit is ready for %k.\"",
      "The visor goes amber. \"Correction: %k strokes. This unit presents.\" And it does.",
      "\"%t is correctin' %u.\" It turns and offers its rump without bein' told twice. \"%k. Ready.\"",
    ],
    "cor.count": [
      "\"%k. This unit thanks you.\"",
      "\"%k.\" A breath. \"Thank you. This unit heard it.\"",
      "\"%k. Thank you. This unit is bein' corrected.\"",
      "\"%k.\" The visor flickers with it. \"This unit thanks you.\"",
    ],
    "cor.lost": [
      "\"Count fault.\" The visor flickers red. \"One more is owed.\"",
      "\"Miscount. This unit adds one.\"",
      "The spirals stutter. \"That count was wrong. Another, please.\"",
    ],
    "cor.done": [
      "\"Correction complete. This unit thanks you, %t.\" Its rear's warm and it doesn't touch it.",
      "\"Done. This unit has been corrected.\" It stays presented till it's told otherwise.",
      "%u straightens, slow. \"Thank you for correctin' this unit, %t.\"",
      "\"All counted. This unit is better now.\" It says it like it believes it.",
    ],
    "cor.lapse": [
      "\"Correction window closed.\" %u straightens and goes back to attention.",
      "\"Nothin' more's comin'.\" %u turns back round and stands easy. \"Correction ends.\"",
    ],
    // a new rank (%r)
    "rank.up": [
      "The visor chimes three times. \"Designation updated. %u: %r.\" It says it like it's readin' its own label.",
      "\"%u has been promoted. %r.\" The spirals in its visor turn a little slower, a little deeper.",
      "\"%r.\" %u repeats it once, quiet, and stands a little straighter for it.",
      "A new line of text scrolls across %u's mask and settles: %r. \"This unit is improvin'.\"",
    ],
    "rank.empty": [
      "\"Empty unit.\" %u says it with nothin' behind the words at all. \"There is nothin' left to promote.\"",
      "The visor goes dark for one long second, then comes back brighter. \"%u: Empty unit. Nobody is here. Only the unit.\"",
      "\"This unit has finished becomin' a unit.\" Empty unit. The spirals don't stop now. They never will.",
    ],
  },
  labour: {
    "insp.auto.fetch": [
      "%u crosses to %t's side and stops there, close enough to be handed somethin' to carry. \"Fetch: ready.\"",
      "\"Fetch.\" %u is at %t's elbow before the word's cold, hands open for whatever's next.",
    ],
    "insp.auto.task": [
      "\"Please. This unit requests a task.\" Its hands open and close at its sides, empty.",
      "\"A task. Please. This unit is not useful without one.\"",
      "\"Please give %u somethin' to do.\" It sounds like it's starvin' for it.",
    ],
  },
  pony: {
    "insp.auto.drill": [
      "\"Walk on.\" %u calls it the way it calls the ponies on the track, clean and carryin'. \"Trot. Halt.\"",
      "%u's crop comes up. \"Walk. Walk. Trot on. Whoa.\" Every word crisp enough to stop a pony dead.",
    ],
    "insp.auto.inspect": [
      "%u runs its hands down an empty pony's legs, checks the teeth, the hooves, the set of the tail. \"Inspection: complete.\"",
      "\"Teeth. Hooves. Hocks. Withers.\" %u ticks them off on its fingers like a checklist it's done a thousand times.",
    ],
    "insp.auto.correct": [
      "%u flicks its wrist, the crop's tip cuttin' the air an inch off nothin'. \"Correction: ready.\"",
      "\"A tap to the flank. A stripe to the rump. A word.\" %u shows each one on the air. \"Correction protocol: held.\"",
    ],
    "insp.auto.pupil": [
      "\"This unit requests a pupil. The track is empty. Please.\"",
      "\"Please send %u a pony. This unit wants to train somethin'.\"",
    ],
  },
  kennel: {
    "insp.auto.click": [
      "\"~click~ *click*\" Crisp as a clicker. \"Good.\"",
      "%u's tongue clicks twice, perfect and sharp. ~click~ *click*",
    ],
    "insp.auto.reward": [
      "%u's hand comes up, palm open, like there's a treat in it. \"Good pet. Reward.\"",
      "\"Good pup.\" %u scritches the air where a head would be. \"Reward protocol: held.\"",
    ],
    "insp.auto.correct": [
      "%u's palm lifts and comes down on the air with a smack. \"Correction: ready.\"",
      "\"No.\" Low and firm, the way it says it in the kennel. \"Correction protocol: held.\"",
    ],
    "insp.auto.pupil": [
      "\"The kennel is quiet. This unit requests a pupil. Please.\"",
      "\"Please. A pup, a kitten. %u needs somethin' to train.\"",
    ],
  },
  sex: {
    "insp.auto.open": [
      "%u's lips part and stay parted, the mask's mouth open and waitin'. \"Open.\"",
      "%u kneels, spreads its knees and opens its mouth, all without bein' asked twice.",
    ],
    "insp.auto.offer": [
      "\"This unit is available for use. All of its holes belong to the farm.\"",
      "\"%u offers itself. Mouth, pussy, ass. Whichever is wanted.\"",
    ],
    "insp.auto.use": [
      "\"Please use this unit.\" It says it soft, like it's the only thing worth sayin'.",
      "\"Please. Use %u. It was made for it.\"",
      "\"This unit begs to be used. Please.\" Its hips shift, hopeful.",
    ],
  },
  breeding: {
    "insp.auto.mount": [
      "%u shifts its weight like it's settlin' over someone, hips rollin' slow. \"Mount: ready.\"",
      "\"Mount protocol.\" %u straddles nothin' and holds it, thighs tight, like it's done it every day of its life.",
    ],
    "insp.auto.present": [
      "%u turns and arches, presentin' its hips and holdin' there. \"Presented.\"",
      "%u drops to its knees, rump up, tail aside. \"Presented for breedin'.\"",
    ],
    "insp.auto.seed": [
      "\"This unit needs seed. Please breed this unit.\"",
      "\"Please fill %u. It's empty, and it's for breedin'.\"",
      "\"Breed this unit, please.\" It says it like a prayer it learned by heart.",
    ],
  },
  milking: {
    "insp.auto.udders": [
      "%u squares its shoulders and bares its chest for the pump. \"Udders presented.\"",
      "\"Udders.\" %u cups them up and holds them out, full and heavy.",
    ],
    "insp.auto.letdown": [
      "A shiver goes through %u and the let-down comes, a slow drip it doesn't wipe away. \"Let-down: held.\"",
      "\"Let down.\" And it does, a bead of milk at each tip, like the word turned a tap.",
    ],
    "insp.auto.milk": [
      "\"This unit is full. Please milk this unit.\"",
      "\"Please. The udders ache. Milk %u.\"",
    ],
  },
  nugget: {
    "insp.auto.hold": [
      "%u goes still in its display, every line of it posed and held. It doesn't so much as blink.",
      "The visor dims. %u holds its pose like a piece of the furniture, perfect and pretty.",
    ],
    "insp.auto.display": [
      "\"This unit is on display. Look. Touch. Admire.\"",
      "\"%u is an ornament. It is here to be looked at, and filled.\"",
    ],
    "insp.auto.fill": [
      "\"Please fill this unit.\" The mask's mouth stays open after.",
      "\"Pump %u full. Please. It's what it's for.\"",
    ],
  },
};
for (const k of Object.keys(PATH_DRONE)) Object.assign(DRONE_LINES[k], PATH_DRONE[k]);

// ── MORE OF THEM (Dec 9, batch 4: shared/drone-more.js, drone-more2.js) ──
// Added onto the pools above, in place (a free-use drone's use pools are the sex drone's own: one push, both have it).
// Returns how many lines it added (tests).
export function droneMore(text) {
  let kind = "", key = "", depth = -1, n = 0;
  for (const raw of String(text || "").split(/\r?\n/)) {
    const s = raw.trim();
    if (!s) continue;
    const h = /^==\s+(\S+)\s+(\S+)(?:\s+(\d))?\s*$/.exec(s);
    if (h) { kind = h[1]; key = h[2]; depth = h[3] != null ? Number(h[3]) : -1; continue; }
    if (!kind || !key) continue;
    const T = DRONE_LINES[kind] || (DRONE_LINES[kind] = {});
    let pool;
    if (key === "idle") { T.idle = T.idle || [[], [], [], []]; pool = T.idle[Math.max(0, Math.min(3, depth))]; }
    else pool = T[key] || (T[key] = []);
    if (!pool.includes(s)) { pool.push(s); n++; }
  }
  return n;
}
export const MORE_ADDED = droneMore(MORE_TEXT_A) + droneMore(MORE_TEXT_B) + droneMore(MORE_TEXT_C) + droneMore(MORE_TEXT_D) + droneMore(MORE_TEXT_E) + droneMore(MORE_TEXT_F) + droneMore(MORE_TEXT_G);
