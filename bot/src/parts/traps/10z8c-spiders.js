  /* WHAT'S IN THIS FILE (10z8c-spiders.js)
     SPIDERS, AND THE LAB (Nov 24, the suggestion box's #65; May: "special spider cave… a special cock for spiders
     'ovipositor' so they like a dragons will be laying eggs"; Laynie: "only cave but ovipositer as cock type. silk as
     product", then "Maybe as a wild trap, like a trap door spider, or a sneak attack from the trees. could be a few
     varients. and maybe a few mad science test events with gear with unique tag combos. Silk should pay out ribbons,
     just slightly more than eggs").
     • SPIDERS hide in the wild traps (10z8-wild-traps.js asks wildOdd): now and then the wild tile somebody steps on isn't
       the place's trap at all. Three of them, each where it fits:
         the trapdoor spider   a silk-hinged lid in the floor, anywhere the wild traps hide
         the drider            drops out of the trees over the pasture
         the weaver            webs strung through the barn rafters
       They wrap you in silk, and if you can be bred they lay in you with an ovipositor (the farm's egg layin': a clutch you
       lay at the nest). No seed that catches. What they leave on you is a cocoon of the game's own web (WILD_KITS.spider),
       and it stays till somebody else cuts you out, like every wild trap's kit.
     • SILK: whoever comes out of a spider's web comes out wrapped in it, and the farm girl buys it off them on the spot:
       SILK.YARDS yards, a ribbon for every SILK.PER_RIBBON, a little better than a clutch of eggs pays at the market.
     • THE LAB, behind receivin': a mad scientist who straps a prototype on you and sends you out to field-test it. Each
       prototype (WILD_KITS.lab) is real gear with real words on it, the farm's tags (lactation, fertility, egg layin',
       stretchin', obedience) that the farm girl reads while it's worn, and, for those with wild traps laced, doses their
       Dispensary reads (an injector, a drip, a trigger). Combos nothin' else on the farm hands out.
     • Only for those who've said yes to the wild traps (?traps wild on). The spiders have their own switch for the
       arachnophobic: ?traps theme spiders off (the Companion's Traps tab too), and the Halloween spider queen goes with it.
  */
  if (!CFG.SPIDERS) CFG.SPIDERS = { CHANCE: { barn: 0.2, pasture: 0.3, receiving: 0.1 }, LAB_CHANCE: 0.35 };
  if (!CFG.SILK) CFG.SILK = { YARDS: [6, 14], PER_RIBBON: 3 };
  const SPIDER_LIMIT = /\b(spiders?|insects?|bugs?|eggs?|ovipos\w*|webs?|clutch\w*|arachn\w*)\b/i;
  // where each one hides
  const SPIDER_AT = { barn: ["weaver", "trapdoor"], pasture: ["drider", "trapdoor"], receiving: ["trapdoor"] };
  // (only from a wild tile: wildOdd picks them, with state.wildPick set while it asks)
  const wildOnly = (mn) => (wildOn(mn) || state.wildPick === mn) ? null : "only the wild ones hide it";
  const spiderNeeds = (mn) => wildOnly(mn) || (limitBlocks(mn, "eggs") ? "their limits rule it out" : null);

  Object.assign(TRAP_KINDS, {
    trapdoor: { icon: "🕷️", what: "a trapdoor spider's burrow: down through the floor, wrapped in silk, and laid in", limit: SPIDER_LIMIT },
    drider:   { icon: "🕷️", what: "the drider in the trees: snatched up into the branches, cocooned and laid in", limit: SPIDER_LIMIT },
    weaver:   { icon: "🕸️", what: "the weaver in the barn rafters: woven into the web like lace, and laid in", limit: SPIDER_LIMIT },
    labtest:  { icon: "🧪", what: "the lab behind receivin': a mad scientist, a prototype, and you're the field trial", limit: /\b(experiment\w*|science|lab|medical|clinic\w*|doctor)\b/i },
  });
  for (const k of ["trapdoor", "drider", "weaver"]) TRAP_NEEDS[k] = spiderNeeds;
  TRAP_NEEDS.labtest = wildOnly;
  // the spiders' studs: an ovipositor, eggs and no seed that catches (bonus 0), and the silk after
  const SPIDER_STUD = (sire, name, where) => ({ sire, name, type: "ovipositor", loads: 1, ml: 120, hold: 8, hole: "vulva", bonus: 0, where, eggs: true, after: (mn) => silkPay(mn, name) });
  ANTHRO.trapdoor = SPIDER_STUD(-90, "the trapdoor spider", "the trapdoor spider's burrow");
  ANTHRO.drider = SPIDER_STUD(-91, "the drider in the trees", "the drider's branch");
  ANTHRO.weaver = SPIDER_STUD(-92, "the weaver in the rafters", "the weaver's web");
  for (const k of ["trapdoor", "drider", "weaver"]){
    TRAP_SOUND[k] = "ropelong"; TRAP_SOUND_END[k] = "rope";
    TRAP_GEAR[k] = [{ when: "hold", slot: "arms", label: "Spider Silk", items: ["Web"], opt: "Wrapped", color: "#F4F4F4", desc: "Fine white silk wound round and round, arms bound to the sides, soft as cotton against the skin and impossible to pull apart. It's faintly sticky and it hums at every touch, each strand tellin' the spinner exactly where the catch is and how hard it's squirmin'. It smells sweet, like honeysuckle, and the harder they pull the snugger it gets." }];
  }
  // ARACHNOPHOBIA: a switch of their own (10y9q-trap-switches.js), with the Halloween spider queen in it too
  TRAP_THEME_SW.spiders = { off: "spider traps", icon: "🕷️", label: "Spiders", desc: "The trapdoor spider, the drider in the trees, the weaver in the rafters and the Halloween spider queen: webs, cocoons and eggs laid in you. Off for the arachnophobic." };
  for (const k of ["trapdoor", "drider", "weaver", "spider"]) for (const t of ["spiders", "monsters", "pregnancy"]) if (!(TRAP_TAGS[k] = TRAP_TAGS[k] || []).includes(t)) TRAP_TAGS[k].push(t);
  THEME_SW_WORDS.spider = "spiders"; THEME_SW_WORDS.arachnids = "spiders"; THEME_SW_WORDS.arachnophobia = "spiders"; THEME_SW_WORDS.webs = "spiders";

  Object.assign(ANTHRO_LINES, {
    trapdoor: {
      beats: [
        ["The ground under %n gives like a lid, because it IS a lid: a round trapdoor of silk and dirt, and it swings open under them.",
         "%n steps on a patch of straw that's a little too smooth, and it tips: a silk-hinged trapdoor, and the dark under it.",
         "There's a click under %n's foot, soft as a latch, and the floor opens like a mouth.",
         "The dirt under %n's boot sounds hollow, just once, and then it isn't dirt any more: it's a lid, and it's open.",
         "A thin silk line trips %n at the ankle, and where they land, the ground gives way like a cellar door.",
         "%n feels the ground shiver, soft as a cat's purr, a second before it swings away beneath them."],
        ["Long legs come up out of the burrow faster than anythin' that big should move, wrap round %n's waist, and pull them down into the dark.",
         "Somethin' takes %n by the ankles from below, eight hooked legs and a hungry little chitter, and down they go.",
         "%n drops into a burrow lined with silk, soft as a feather bed, and the spider's waitin' at the bottom: the top half pretty as a picture, the rest a big glossy spider, all of it smilin'.",
         "Two long legs reach up out of the hole, hooked at the tips, and close round %n like a snare pullin' tight, and the dark swallows them whole.",
         "%n lands in a soft silk funnel and slides, round and down, into a little round room where eight eyes shine and somebody says \"There you are.\"",
         "The burrow smells of honeysuckle and turned earth, and the spider that lives there pulls %n close with a hum like a kettle on the boil."],
        ["The spider spins while holdin' them, round and round, silk over their arms and down their legs, till %n's bundled tight and only the parts the spider wants are bare.",
         "The spinnerets work at %n like a loom, and in a minute they're wrapped snug from the shoulders to the knees, hung in the dark of the burrow.",
         "The spider turns %n over and over in those long legs, wrappin' all the while, till they're a neat silk parcel to do with as the spider likes.",
         "Silk goes round %n's wrists, then their elbows, then their whole chest, soft and sticky and hummin', and every wriggle just pulls it snugger.",
         "The spider spreads %n's legs, one each side, and fastens them to the burrow wall with strands that sing when they're plucked.",
         "Layer by layer the silk goes on, cool and then warm, until %n can't feel where they stop and the cocoon starts."],
      ],
      in: [
        ["The spider's ovipositor slides out, slick and ridged and long, and is fed into %n's %h an inch at a time, down there in the dark where nobody can hear.",
         "The spider settles over the bundle that's %n, and the ovipositor finds their %h, pushes in, and keeps goin', deeper than anythin' has a right to.",
         "Somethin' cool and tapered nudges at %n's %h, finds the gap left in the silk on purpose, and slides home in one long ridged push while the spider chitters, pleased.",
         "The spider turns %n in the silk like a joint on a spit till their %h is just where it's wanted, and the ovipositor sinks in, ridge after ridge, slow as a key in an old lock."],
        ["Then the eggs: a swell at the root, a slow push, a pop, and one's in. Then another. %n's belly rounds out in the silk with every one laid.",
         "The spider lays slow and careful, an egg at a time, each one a fat round pressure squeezin' into %n's %h and settlin' deep, and hums to them all the while.",
         "%n feels every egg before it arrives, a round bulge travellin' down the ovipositor, then the stretch, and the pop, and the warm weight settlin' with the others.",
         "The spider lays till the silk round %n's middle creaks, then strokes their swollen belly with two soft legs, countin' in a whisper."],
      ],
      over: [["The spider doesn't lay. %n stays wrapped in the burrow and gets stroked with soft, feathery legs, every bare inch teased till they're squirmin' in the silk.",
              "The spider hangs %n in the dark of the burrow and leaves them there a while, wrapped and helpless, checkin' on them now and then with one long leg.",
              "The ovipositor drags along %n's bare thigh, slick and ridged, and the spider sighs and lays the clutch in the silk beside them instead, warm eggs packed against their hip.",
              "The spider rubs the ovipositor along the crack of %n's ass, back and forth, and a warm slick of jelly runs down their legs while the eggs go into the burrow wall."]],
      end: ["The trapdoor swings open again and the spider pushes %n up into the light, cocooned and dazed, belly round with %x of those eggs and slick drippin' from their %h.",
            "%n's left on the ground beside the trapdoor, wrapped in silk, %x eggs heavy in their belly. The lid settles shut. You'd never know it was there.",
            "Somebody hears a knockin' under the ground and lifts the lid, and there's %n, wrapped tight and grinnin' dazed, belly round with %x of the spider's eggs.",
            "The spider carries %n up out of the burrow on eight careful legs, tucks them into a heap of straw with %x eggs shiftin' in their belly, and is gone before the lid drops.",
            "%n wriggles up out of the hole at last, silk trailin', %h sticky and %x eggs packed so snug inside they can feel every one when they breathe."],
      endOver: ["The spider pushes %n back up through the trapdoor, wrapped in silk and tinglin' all over, and the lid closes like it was never there.",
                "%n is set out on the ground like a parcel left on a doorstep, silk from chin to knees, and somethin' under the lid chitters goodnight.",
                "The lid flips up and %n rolls out, cocooned and slick with the spider's jelly, and the trapdoor snaps shut behind them.",
                "%n comes to wrapped snug as a sausage, sticky and tingly, and there's no sign of a trapdoor anywhere they look."],
    },
    drider: {
      beats: [
        ["The branches over the pasture path rustle, and %n looks up a second too late.",
         "%n walks under the big oak, and somethin' up in the leaves goes very still.",
         "A line of silk drifts down in front of %n's face, glitterin', and somethin' comes down after it.",
         "%n stops under the trees for the shade, and a long shadow slides across the grass toward them from somewhere overhead.",
         "Leaves patter down on %n's shoulders, then a twig, then a single strand of silk that doesn't blow away.",
         "The birds in the oak go quiet all at once, and %n's the last thing in the pasture to notice."],
        ["The drider drops out of the canopy on a single thread, upside down: pale and pretty to the hips, and below that a spider's body as big as a pony.",
         "Eight legs land round %n like the bars of a cage, and the drider they belong to smiles down, hair hangin', every one of those eyes on them.",
         "The drider takes %n from above, legs closin' round them, and the ground falls away as they're carried back up into the leaves.",
         "A soft voice above %n says \"Hello, little fly,\" and two long legs scoop them off the path before they can look up.",
         "The drider comes down the trunk head first, quick as water, and has %n wrapped round the middle in one long leg before they can step back.",
         "Somethin' heavy lands on the branch overhead and the whole oak sighs, and then the drider's face is right in front of %n's, upside down and grinnin'."],
        ["Up in the branches the drider spins %n into a hammock of silk, wrists to the bough, legs spread and tied, swayin' in the breeze.",
         "The drider wraps %n tight and hangs them from a high branch like a lantern, slowly spinnin', bare where the drider wants them bare.",
         "The silk goes round and round, and when it's done %n's a cocoon hung in the oak, with a gap left just where the drider means to use them.",
         "%n is trussed to a bough high over the pasture, the cows tiny below, silk lashin' them belly-up so the sky is all they can see.",
         "The drider ties %n's ankles to one branch and their wrists to another, and the wind does the rest, rockin' them gently while the silk sets.",
         "Silk spills off the drider's spinnerets in a shinin' ribbon, and %n's wound into it like thread on a bobbin till they hang neat and still."],
      ],
      in: [
        ["The drider hangs upside down in front of %n, and the ovipositor curls up and finds their %h, slick and ridged, and slides in while the whole tree sways.",
         "The drider braces on the branch, belly to %n's, and the ovipositor pushes into their %h, long and slow, while the leaves rustle all round.",
         "The wind swings %n's cocoon back toward the trunk, right onto the drider's ovipositor, and it sinks into their %h on the swing, deep and slick.",
         "The drider holds %n still against the bough with four legs and works the ovipositor into their %h with the other four, slow as honey off a spoon."],
        ["The drider lays in time with the wind in the branches: swell, push, pop, and another egg settles in %n, then another, till they've stopped countin'.",
         "One by one the eggs go in, each a round, warm weight passin' into %n's %h, and the cocoon creaks with how full they're gettin'.",
         "Every gust rocks %n on the branch, and every rock pushes the next egg deeper, and the drider laughs softly at how well the wind helps.",
         "The drider strokes %n's swellin' belly through the silk between eggs, admirin' it, then lays another, and another, till it's round as a melon."],
      ],
      over: [["The drider doesn't lay. %n is left hangin' in the oak, cocooned, and stroked with the soft tips of those legs every time the wind swings them close.",
              "The drider keeps %n up in the branches a while, swingin' gently in the silk, and tickles them on every pass.",
              "The ovipositor slides along %n's bare thighs, slick and ridged, and the drider lays the clutch on the bough beside them instead, a row of pearly eggs glued in place.",
              "The drider rubs the ovipositor along %n's belly through the gap in the silk till a warm wash of jelly runs down their legs and drips into the pasture far below."]],
      end: ["The drider lets %n down on a long thread, cocoon and all, into the grass at the foot of the oak: %x eggs heavy in their belly, slick runnin' from their %h.",
            "%n is lowered into the pasture grass, wrapped like a parcel and full of %x eggs, and the drider goes back up into the leaves.",
            "The cows find %n first, a silk bundle in the long grass with a round belly and %x eggs shiftin' in it, and stand round chewin' and starin'.",
            "The thread snaps just above the grass and %n lands soft, %h slick and sore and %x eggs settled deep, and the oak above them rustles like somebody laughin'.",
            "The drider carries %n halfway to the barn, cocooned and heavy with %x eggs, sets them on the fence rail like a lost glove, and scuttles off home."],
      endOver: ["The drider lowers %n into the grass, still wrapped, still tinglin', and climbs back up the oak without a sound.",
                "%n swings down out of the oak on a thread and bumps gently onto the grass, cocooned to the chin and slick with jelly down both legs.",
                "The drider cuts the line and %n drops into a hay pile at the edge of the pasture, wrapped and sticky, with a pearly egg stuck to one knee.",
                "%n is left hangin' a foot off the ground under the oak, turnin' slow in the breeze and sticky all over, till somebody passin' cuts them down."],
    },
    weaver: {
      beats: [
        ["%n walks into a strand of silk across the barn aisle. Then another. Then they can't walk any more, because the whole aisle is web.",
         "There's a web strung between the barn beams that wasn't there this mornin', and %n's in it before they see it.",
         "The lantern light catches silk all through the rafters, and %n hears somethin' big shift on the beam above.",
         "%n reaches for a lantern hangin' from the beam and finds it hung in silk instead, and the silk is sticky, and it doesn't let go.",
         "Somethin' fine and glittery brushes %n's face in the barn aisle. Then their arms. Then the whole of them, and it holds.",
         "The cats won't go down the middle aisle today. %n does, and finds out why."],
        ["The weaver comes down the web hand over hand, leg over leg: long and black and glossy spider-folk with a seamstress's careful smile.",
         "Eight legs pick their way down the strands, and the one on top of them tuts at %n like they're a dropped stitch.",
         "The weaver lowers down from the beam right in front of %n's face, upside down, and says, \"Hold still, dear. I'm makin' you somethin'.\"",
         "There's a tape measure round the weaver's neck and a row of pins held in the teeth, and the weaver looks %n up and down, measurin', before sayin' a word.",
         "The weaver hums a hymn tune comin' down the strands, unhurried, and tests each thread %n's caught in with a fingertip.",
         "\"Oh, you'll do for the centrepiece,\" the weaver says from the rafters, and starts down, hand over hand, with a basket of silk."],
        ["The weaver works %n into the web itself, arms up and spread, legs apart, silk crisscrossed over them so neat it looks like lace.",
         "The weaver's legs fly, and the web closes round %n in a pattern, tight and pretty, until they're part of it, hung at just the right height.",
         "The weaver ties %n into the web strand by strand, like mendin' a sail, and leaves every bit of them that'll be wanted bare.",
         "Loop, cross, knot, loop: %n becomes a rosette in the middle of the weaver's web, wrists at twelve o'clock and ankles at four and eight.",
         "The weaver stitches %n's sleeves to the strands, then their ankles, then their hair, and stands back on the beam to squint at the drape.",
         "%n is threaded into the web like a bead on a necklace, silk under their arms and between their thighs, and the weaver tugs it snug."],
      ],
      in: [
        ["The weaver climbs over %n in the web, and the ovipositor finds their %h, slick and ridged, and pushes in, and the whole web shivers with it.",
         "The weaver settles onto %n where they hang, and the ovipositor slides into their %h, long and slow, to the tune of a little sewin' song.",
         "The weaver threads the ovipositor into %n's %h like a needle through linen, careful and precise, a stitch at a time.",
         "The web bows as the weaver climbs on, and %n's %h is opened on that long ridged ovipositor in one smooth, practised push."],
        ["The weaver lays neat and even, like sewin': one egg, then the next, each one pressed into %n's %h and patted into place on their swellin' belly.",
         "The eggs come in a steady rhythm, each one a fat, round push into %n's %h, and the web creaks with the weight of them.",
         "The weaver counts the eggs in like stitches, \"knit one, purl one,\" and %n feels every one land and settle, round and warm.",
         "Each egg goes in with a little tug on the web, and the rafters hum all the way down the barn, and %n's belly grows round as a pincushion."],
      ],
      over: [["The weaver doesn't lay. %n gets embroidered instead, silk stitched in pretty loops over every bare inch, until they're shakin' and beggin' in the web.",
              "The weaver leaves %n hung in the web like a sampler on the wall, and comes back every few minutes to admire the work.",
              "The ovipositor slides over %n's bare skin, slick and ridged, and the weaver lays the clutch in a neat row along the strand beside them, like buttons.",
              "The weaver rubs the ovipositor between %n's thighs and up the crack of their ass till warm jelly runs down the web, then tuts and stitches a lace hem over the mess."]],
      end: ["The weaver cuts %n out of the web and sets them down in the straw, still wrapped in that lace, belly round with %x eggs and slick drippin' from their %h.",
            "%n is lowered from the rafters on a thread, a lace-wrapped parcel with %x eggs inside, and the weaver goes back to mendin'.",
            "The weaver snips the last thread with a pair of tiny silver scissors, and %n drops into the hay with %x eggs swayin' in their belly and their %h sealed with silk.",
            "%n comes down out of the web with a lace collar tied neat at the throat and %x eggs packed in their belly, and the weaver waves from the beam, a pin between the teeth.",
            "The weaver sets %n on the barn floor, belly round with %x eggs and lace trailin' off them like a bride's train, and dusts off their shoulders before climbin' back up."],
      endOver: ["The weaver snips %n loose and lowers them into the straw, still trimmed in silk lace and tinglin' all over.",
                "%n is let down out of the rafters slick with the weaver's jelly and stitched all over in lace, and the barn cats come to sniff at the hem.",
                "The weaver cuts %n free strand by strand, savin' every yard, and leaves them sat in the aisle in a lace shawl with a pearly egg stuck in their hair.",
                "\"Not today, then,\" the weaver sighs, and lowers %n to the floor wrapped like a christenin' gift, sticky and pretty and tinglin' from every stitch."],
    },
  });
  // a couple of beats more while the spider has them (10ue-trap-scenes.js)
  const SPIDER_SCENE = [
    ["Somethin' small and many-legged runs along the silk to see what's happenin', and runs away again.",
     "The silk hums when %n moves, and every hum tells the spider exactly where they are.",
     "The spider's eyes, all eight of them, follow every twitch %n makes.",
     "The spider tests the silk round %n with one leg, plucks it like a harp string, and smiles at the sound.",
     "The air smells of honeysuckle and dust, and the more %n breathes it the less they want to wriggle.",
     "A dewdrop runs down the strand by %n's cheek and catches the light, and the spider watches it fall, then watches %n again, fonder still."],
    ["{t}Two soft legs stroke %n's tits through the silk, round and round, slow and tickly.",
     "{c}The spider leaves %n's cock poked out through a gap in the silk and strokes the head with the downy tip of one leg, over and over, never quite enough.",
     "{v}A leg furred soft as thistledown slips between %n's thighs and rubs, light and patient, till they're slick and twitchin' in the cocoon.",
     "The spider hangs head-down from the strand above and kisses %n slow, and the kiss tastes of clover honey.",
     "The spider spins a fine strand round each of %n's nipples and tugs, gentle, like ringin' tiny bells.",
     "The spider's soft belly presses against %n's back, warm and furred, and a slow hum runs through both of them and out along the web."]];
  for (const k of ["trapdoor", "drider", "weaver"]) trapScene(k, ...SPIDER_SCENE);
  // how ?intensity tender and filthy hear it (10y9b-intensity-lines.js)
  INTENSITY_BY_TRAP.trapdoor = {
    tender: ["The spider tucks the silk soft round %n's shoulders, like a blanket, and strokes their hair down there in the dark.", "The spider hums to %n the whole time, low and kind, and never pulls a strand too tight.", "The spider lets %n rest against that warm belly after, wrapped up, till they've stopped shakin'."],
    filthy: ["Down in the burrow %n's nothin' but a warm, wrapped hole for the spider to fill, and the spider fills it.", "The spider stuffs %n with eggs till their belly bulges against the silk, and chitters at every noise they make.", "%n's drippin' slick and silk in the dark and beggin' for more eggs, and the spider gives them more."] };
  INTENSITY_BY_TRAP.drider = {
    tender: ["The drider cradles %n close as the branch sways, careful as anythin', and croons to them.", "The drider brushes the hair off %n's face with one soft leg and tells them they're doin' so well.", "The drider lowers them so slow, after, that they barely feel the grass."],
    filthy: ["Hung up in the oak like a fly, %n's just a swingin' hole for the drider's ovipositor, and the whole pasture can see.", "The drider packs %n full and lets the wind swing them, belly bulgin', slick runnin' down the cocoon.", "%n's moanin' for eggs up in the branches, loud enough for the cows to hear, and the drider laughs and lays more."] };
  INTENSITY_BY_TRAP.weaver = {
    tender: ["The weaver smooths every strand round %n flat and neat, and checks they can breathe easy.", "The weaver tells %n how pretty they look in the lace, and means it.", "The weaver takes all the time in the world, and every stitch is gentle."],
    filthy: ["The weaver weaves %n spread wide in the web like a display, every hole on show, and fills the one that's wanted.", "The weaver lays in %n neat as embroidery, egg after egg, till they're a stuffed, drippin' sampler on the barn wall.", "%n hangs in the lace beggin' to be laid in again, and the weaver obliges, humming."] };
  INTENSITY_BY_TRAP.labtest = {
    tender: ["The doc warms every instrument in their hands first, and apologises for the cold ones.", "\"You're doin' marvellously,\" the doc says, and pats %n's hand between readings.", "The doc checks the straps twice, so nothin' pinches."],
    filthy: ["The doc measures how wet %n gets on a little brass gauge, and writes the number down with obvious delight.", "\"Squirm all you like, it improves the data,\" the doc says, and turns the dial up.", "To the doc, %n's just a needy specimen on a table, and they take very thorough notes."] };

  // SILK: bought off them on the spot (a little better than a clutch of eggs at the market)
  function silkPay(mn, by){
    const r = rec(mn); if (!r) return 0;
    const [a, b] = CFG.SILK.YARDS, yards = a + Math.floor(Math.random()*(b - a + 1)), n = Math.max(1, Math.ceil(yards / CFG.SILK.PER_RIBBON));
    r.silk = (r.silk || 0) + yards; saveLedger();
    later(() => {
      const got = earnRibbons(mn, n, yards+" yards of spider silk, sold at market");
      try { leaderShare(mn, got); } catch(e){ /* no herd */ }
      emote("🕸️ The farm girl unwinds "+yards+" yards of good white silk off "+plainName(mn)+" and pays them for it on the spot: "+n+" ribbon"+(n === 1 ? "" : "s")+". \"Spider silk fetches a fine price, sugar.\"", mn);
    }, 3000);
    return yards;
  }

  // WHAT THE SPIDERS LEAVE: a cocoon, stayin' till somebody else cuts them out (10z8-wild-traps.js, wildGear)
  const SILK_PIECE = {
    gag:    { slot: "gag", label: "Silk Gag", items: ["WebGag"], color: "#F4F4F4", desc: "A wad of sticky silk stuffed into their mouth till the cheeks bulge, then wound round and round the head to hold it there. It tastes of honey and dust, it drinks up every bit of drool, and anything they try to say comes out a soft, muffled hum that only makes the web shiver." },
    blind:  { slot: "blind", label: "Silk Blindfold", items: ["WebBlindfold"], color: "#F4F4F4", desc: "Silk spun over the eyes in layer after layer, thick as gauze, until the world is a soft white glow and then not even that. Shapes blur, light flickers and fades, and every brush against their skin is a surprise they never see comin'. Blinkin' only tangles the lashes deeper in the strands." },
    ears:   { slot: "earplugs", label: "Silk Plugs", items: ["HeavyDutyEarPlugs"], color: "#F4F4F4", desc: "Silk packed deep into both ears and sealed over with a sticky dab, muffled soft as a pillow. All they hear is their own heart thumpin', their own breath, and the web creakin' around them as somethin' heavy shifts along it. Voices reach them as a far-off murmur, if they reach them at all." },
    hobble: { slot: "feet", label: "Silk Hobble", items: ["HempRope"], color: "#F4F4F4", desc: "Their ankles wound together in thick silk, a hand's width of slack between them and not a hair more. Small steps, or none at all: a shuffle, a hop, a tumble into the straw. The silk gives a little and then springs back, so every try at a proper stride ends right where it started." },
  };
  const LAB_PIECE = {
    cuffs: { slot: "arms", label: "Lab Restraints", items: ["LeatherCuffs"], opt: "Wrist", desc: "Padded cuffs, white leather with numbered steel tags, locked together behind the back so nobody fiddles with the settings, least of all the subject. The buckles are taped over with paper seals marked DO NOT REMOVE. The doc wants clean results, and clean results mean hands kept well away from the dials." },
    blind: { slot: "blind", label: "Lab Blinders", items: ["LeatherBlindfold"], desc: "Snug leather blinders buckled over the eyes, the lab's stamp pressed into the strap, so the results aren't swayed by what the subject sees. Total dark, and a faint smell of rubbing alcohol. They'll have to guess who's takin' readings, who's handlin' them, and what the next cold thing pressed to their skin will be." },
    ears:  { slot: "earplugs", label: "Lab Earmuffs", items: ["HeavyDutyEarPlugs"], desc: "Heavy rubber plugs pushed into both ears, so the subject isn't swayed by what they hear either. The world drops to a dull hum and the thud of their own pulse. Every instruction arrives as a tap on the shoulder or a tug on the collar, and every gasp they make sounds terribly loud inside their own head." },
  };
  WILD_KITS.spider = [
    { name: "Cocooned", tell: "%n is left cocooned: wrapped in silk from the shoulders down, a wad of it in their mouth, more over their eyes and in their ears, ankles wound together, a parcel waitin' to be found.",
      pieces: [
        { slot: "arms", label: "Spider's Cocoon", items: ["Web"], opt: "Cocooned", color: "#F4F4F4", laced: "Venom in the silk, a drip of sedative.", desc: "Silk wound round and round from the shoulders to the knees, tight as a chrysalis, arms pinned flat at the sides. Only the head and feet stick out, and the bits the spider left bare on purpose. Rollin' over takes real work. The silk creaks with every breath, warm and snug as a quilt." },
        SILK_PIECE.gag, SILK_PIECE.blind, SILK_PIECE.ears, SILK_PIECE.hobble ] },
    { name: "Hung Up for Later", tell: "%n is left hogtied in silk, wrists to ankles, gagged and blinded with it, one of the spider's eggs plugged in to keep warm, a spider's supper set aside for later.",
      pieces: [
        { slot: "arms", label: "Spider's Hogtie", items: ["Web"], opt: "Hogtied", color: "#F4F4F4", laced: "Venom in the silk, a drip of needy nectar.", desc: "Wrists and ankles wound together behind them in silk, tight and sticky, back bowed and chest to the floor like a parcel tied up for later. Every wriggle rocks them and pulls the strands tighter, and the spider took care to leave the important bits bare and easy to reach." },
        SILK_PIECE.gag, SILK_PIECE.blind, SILK_PIECE.ears,
        { slot: "plug", label: "Spider's Egg Plug", items: ["EggVibePlugXXL", "TailButtPlug"], color: "#F4F4F4", desc: "A smooth, silk-wrapped egg, big as a goose's and warm to the hand, pushed in deep behind to keep the spider's clutch company. It sits heavy and snug, and now and then somethin' inside it seems to shift. The silk round it is slick, and the fullness never quite eases." } ] },
    { name: "Wrapped Like Lace", tell: "%n is left wrapped in a spider's lace: arms bound in silk, eyes and ears covered, ankles hobbled, a silk gag tied neat, a pretty parcel nobody's opened yet.",
      pieces: [
        { slot: "arms", label: "Spider's Lace", items: ["Web"], opt: "Wrapped", color: "#F4F4F4", laced: "Venom in the silk, a drip of haze drops.", desc: "Silk lace wound neat and tight round their arms and body, crossed and knotted in a pattern pretty as a weddin' veil, every loop the same size as the last. It frames what it leaves bare like a picture. The weaver's proud of it: tug one strand and the whole design pulls tighter." },
        SILK_PIECE.gag, SILK_PIECE.blind, SILK_PIECE.ears, SILK_PIECE.hobble ] },
  ];

  // ── THE LAB ──
  const LAB_LINES = {
    beats: [
      ["The door at the back of receivin' that's always locked isn't, and %n's through it before they think better of it: a lab, all glass and copper and bubblin' flasks.",
       "A hand in a rubber glove closes on %n's wrist from a doorway they never noticed. \"Ah. A volunteer,\" says a voice, delighted.",
       "%n trips over a cable, and the cable runs back to a door marked TESTING, and the door opens.",
       "%n follows a smell like hot copper and burnt sugar down the back passage of receivin', and a door at the end swings open on its own with a hiss.",
       "A little brass bell rings somewhere behind the feed sacks, and a voice calls \"Next!\" and %n, for some reason, goes.",
       "There's a sign taped to a door in receivin': VOLUNTEERS WANTED, NO EXPERIENCE NEEDED. %n stops to read it, and a gloved hand pulls them through before they're done."],
      ["The doc is tall and thin in a stained white coat, goggles pushed up in wild hair, and they look %n over like a page of notes. \"Perfect. Exactly the build I needed.\"",
       "\"Don't mind the straps,\" the doc says, buckling %n down to a padded table. \"They're for the equipment's safety, not yours.\"",
       "The doc circles %n with a clipboard, measurin' with their eyes and tappin' a pencil on their teeth. \"Yes. You'll do nicely for trial eleven.\"",
       "The doc snaps on a fresh pair of gloves, peers at %n through goggles thick as jam jar bottoms, and says \"Marvellous bone structure. Up on the table.\"",
       "\"Name, age, safeword, and whether you bruise easy,\" the doc rattles off, writin' before %n can answer, and pats the leather table.",
       "The doc walks round %n once with a measurin' tape, wraps it round their hips, their chest, their thigh, and whistles at every number."],
      ["Out of a crate full of straw comes the prototype, all brass fittings and rubber and a little blinkin' light, and the doc fits it to %n with tender, careful hands.",
       "\"Hold still, this is the delicate part,\" the doc murmurs, and the prototype goes on with a hiss and a click, and starts to hum.",
       "The doc reads the settings off a card, adjusts three dials, and fits the thing to %n. \"Let's see what it does,\" they say, and flips the switch.",
       "A cart rolls up with somethin' on it under a sheet, and the doc whips the sheet off like a magician: brass, rubber, a dial, a hose. \"Isn't it lovely?\"",
       "The doc fits the prototype buckle by buckle, checkin' each strap against a diagram, and when the last one clicks, every light on it comes on at once.",
       "\"This'll feel odd, then good, then very odd,\" the doc warns, and seats the prototype with a firm push and a twist, and it purrs into life."],
    ],
    end: ["The doc makes a last note, unstraps %n from the table and shoos them out. \"Field trial! Keep it on. Somebody'll be along to take readings.\"",
          "\"Fascinatin',\" the doc says, scribblin'. \"Let's see how it does out in the barn.\" And %n's out the door, prototype and all.",
          "\"Trial eleven: promisin',\" the doc mutters, and pushes %n out through the door. \"Don't take it off. Don't let anybody take it off. Notes, I need notes.\"",
          "The doc stamps FIELD TRIAL on the back of %n's hand in purple ink, hangs a clipboard round their neck on a string, and walks them to the door. \"Off you go. Be thorough.\"",
          "\"If anythin' smokes, that's normal,\" the doc says, unbucklin' %n from the table. \"If it sings, come find me at once.\" And %n's out in the barn with it hummin' away."],
  };
  trapScene("labtest",
    ["A centrifuge whines up to speed somewhere behind %n, and the doc hums along with it.",
     "The doc presses a cold stethoscope to %n's belly and listens, nodding, and writes somethin' down.",
     "Somethin' in a jar on the shelf opens its eyes and watches.",
     "A kettle on a burner shrieks, and the doc makes tea one-handed without lookin' away from %n's readings.",
     "Somethin' sparks in the corner, the lights dip, and the doc says \"Ignore that\" in the voice of somebody who's said it before.",
     "The doc dabs somethin' cold and minty on %n's skin where the leads go, and hums while it tingles."],
    ["{t}The doc squeezes each of %n's tits in turn, like testin' fruit, and makes a note: \"Responsive.\"",
     "The doc takes a reading between %n's legs with a little brass instrument, and it beeps, and the doc looks very pleased.",
     "\"Climbin' nicely,\" the doc murmurs, watchin' a needle swing higher on a dial wired between %n's thighs.",
     "{c}The doc gives %n's cock three slow strokes with a gloved hand, eyes on the dial, and writes \"rapid response\" with obvious pride.",
     "{v}The doc parts %n with two cold gloved fingers, peers close through the goggles, and says \"Oh, splendid\" to nobody in particular.",
     "The doc turns a dial a quarter turn, then another, watchin' %n squirm on the straps, and makes a tidy tick on the chart for every gasp."]);
  TRAP_SOUND.labtest = "machine";
  MORE_TRAPS.labtest = (mn, spot) => {
    trapHold(mn, 6, "the lab");
    trapRun(mn, "labtest", LAB_LINES.beats, () => {
      emote("🧪 "+tFill(pickFor(mn, "trap:labtest:end", LAB_LINES.end), mn), mn);
      face(mn, "edged", 90); arouse(mn, 30);
    }, {});
  };
  // THE PROTOTYPES: each one real gear with real words on it. In the description, the farm's own tags (the farm girl reads
  // them while it's worn); in laced, the Dispensary's (only for those with ?traps wild laced on). Combos nothin' else hands out.
  // (Laynie, Nov 24: "lab kits can sport multiple doses and effects, truely mad science". A piece can drip, inject and
  // trigger all at once, and every dose it names goes in each way: the Dispensary reads it all, worn.js.)
  WILD_KITS.lab = [
    { name: "Trial Eleven: the Milker Mk II", tell: "%n is sent off with trial eleven still latched on: a brass milker that won't switch off, a harness of sensors that zaps them every time they're touched, blinders, earmuffs, and cuffs so they can't fiddle with the settings.",
      pieces: [
        { slot: "cups", label: "Milker Mk II", items: ["LactationPump"], laced: "Auto-injector: let-down tonic, needy nectar, hair trigger, every 15 minutes.", desc: "A brass milker of the doc's own design, all pipes and gauges and a blinkin' bulb: a milk-making drive with no off switch. The cups latch on hard and pull in a tickin' rhythm, the needle on the dial creeps up, and a paper tape spits out readings nobody reads." },
        { slot: "torso", label: "Test Harness", items: ["LeatherHarness"], laced: "Moo juice and hair trigger when touched; heat mist on climax.", desc: "Sensor straps of black rubber and fine copper leads, wired across the chest, belly and thighs, every wire runnin' back to a hummin' box on the hip, takin' readings. The pads are cold and tacky, and a needle twitches on the dial with every breath, every shiver, every moan." },
        LAB_PIECE.cuffs, LAB_PIECE.blind, LAB_PIECE.ears ] },
    { name: "Trial Twelve: the Breedin' Stimulator", tell: "%n is sent off with trial twelve buzzin' inside them, a numbered collar drippin' rut and need into them, blinders, earmuffs and the lab's cuffs.",
      pieces: [
        { slot: "dildo", label: "Stimulator Plug", items: ["InflatableVibeDildo", "VibratingDildo"], laced: "Hungry. Heat mist and sure-catch serum on climax.", desc: "A copper-coil plug wound tight with wire and warm from the current in it, seated deep and buzzin' at a pitch they feel in their teeth. Its brass plate lists the trial's aims: fertility, virility and capacity stretching. It swells a notch at a time, and the doc wants numbers." },
        { slot: "collar", label: "Trial Twelve Collar", items: ["LeatherCollar"], laced: "A drip of rut serum and needy nectar.", desc: "A stiff leather collar with a brass tag stamped TRIAL 12, buckled snug and sealed with a paper lab sticker across the buckle so nobody swaps it. The tag clinks against the ring with every swallow, and the number's written on their file, their chart and the back of their hand in marker." },
        LAB_PIECE.cuffs, LAB_PIECE.blind, LAB_PIECE.ears ] },
    { name: "Trial Thirteen: the Silk Gland Graft", tell: "%n is sent off with trial thirteen strapped low on their belly: a pulsin' silk gland for egg layin' that swells their belly, a ridged trainer plug to get them used to bein' laid in, blinders, earmuffs and the lab's cuffs.",
      pieces: [
        { slot: "torso", label: "Silk Gland Graft", items: ["LeatherHarness"], laced: "A drip of needy nectar and fill-out, belly.", desc: "A pale, pulsin' gland in a leather sling, strapped low across the belly with its tendrils taped to the skin. The doc's label on it reads: egg laying, a clutch from any stud. It throbs warm in time with the heartbeat, and the skin under it has gone soft and tight." },
        { slot: "plug", label: "Ovipositor Trainer", items: ["TailButtPlug", "InflVibeButtPlug"], laced: "Auto-injector of tender drops, ass, and hair trigger.", desc: "A ridged plug of grey rubber, shaped after the spiders' own and fitted deep behind, for gettin' used to bein' laid in. The ridges catch at every step, the tip nudges places that make knees buckle, and the doc's chart counts the days till the real thing slides in without a fuss." },
        LAB_PIECE.cuffs, LAB_PIECE.blind, LAB_PIECE.ears ] },
    { name: "Trial Fourteen: the Obedience Collar", tell: "%n is sent off in trial fourteen: a steel collar with a blinkin' light that makes them docile and dim and moo when they're spanked, the lab's mitts and cuffs, blinders and earmuffs.",
      pieces: [
        { slot: "collar", label: "Obedience Collar v0.3", items: ["SlaveCollar", "LeatherCollar"], laced: "Moo serum when spanked; a drip of airhead elixir and sedative.", desc: "A heavy steel collar with a little red light blinkin' at the throat, stamped v0.3, hummin' against the pulse: obedience conditioning, in progress. Every blink feels like a nudge. Hold still. Say yes. Moo when told. The dials on the side sit just out of reach." },
        { slot: "hands", label: "Lab Mitts", items: ["PaddedLeatherMittens"], desc: "Padded leather mitts strapped up past the wrist and buckled shut, fingers balled up useless inside, so the subject can't reach the collar's dials or pick at anything else the doc fitted. Pawin' at a latch just makes a soft thump. Everything has to be asked for now, nicely." },
        LAB_PIECE.cuffs, LAB_PIECE.blind, LAB_PIECE.ears ] },
  ];

  // wildSpring asks (10z8-wild-traps.js): is it somethin' else hidin' in this wild tile? → { kind, area } or null
  function wildOdd(mn, w){
    const g = (w && w.g) || "barn", r = rec(mn); if (!r) return null;
    state.wildPick = mn;
    try {
      const odd = [];
      if (g === "receiving" && Math.random() < CFG.SPIDERS.LAB_CHANCE && !trapWhyNot(mn, "labtest")) odd.push({ kind: "labtest", area: "lab" });
      if (!odd.length && Math.random() < (CFG.SPIDERS.CHANCE[g] || 0)){
        const ks = (SPIDER_AT[g] || ["trapdoor"]).filter(k => !trapWhyNot(mn, k));
        if (ks.length) odd.push({ kind: ks[Math.floor(Math.random()*ks.length)], area: "spider" });
      }
      return odd[0] || null;
    } finally { state.wildPick = 0; }
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __wildOdd: (mn, w) => wildOdd(mn, w), __silkPay: (mn) => silkPay(mn, "test") });
