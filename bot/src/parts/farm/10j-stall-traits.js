  /* WHAT'S IN THIS FILE (10j-stall-traits.js)
     What they've got, for the milkin' stall's story (10i-stall-story.js): lines that only fit some people,
     mixed into the middle of the story (about a third of the lines). Each pool says which part it's about
     (milk, cock, or any) and who it fits. Plus each kind of cock's own big moment at the first climax.
     %size their breast size word · %cup their cup · %balls their ball size word · %len their cock length
     (Dec 25) Milk comes from any chest, flat or not: a line that only works on tits starts {t}, the rest are
     written for whatever chest is in the cups.
  */
  const STALL_TRAITS = {
    udderSmall: { part:"milk", when:(mn) => udderLevel(mn) <= 3, lines:[
      "{t}%n's %size little breasts barely fill the cups, but the stall pulls at them just as greedily.",
      "The cups are almost too big for %n's %cup-cup chest, and the suction draws every bit of them inside.",
      "Small chest or not, %n gives and gives. The machine doesn't care about size, only about milk.",
      "%n's nipples are drawn out long and pink, and half their little chest gets tugged up into the liners with them.",
      "There isn't much of %n's chest for the cups to hold, so they hold all of it.",
      "{nt}%n's flat chest gives the cups nothin' to hang on to but nipple, so they take the nipples and stretch 'em long.",
      "The stall fits %n with its smallest liners, snug as a thimble on each nipple, and still the milk comes.",
      "{t}%n's little tits hardly jiggle when the pump pulls. It's all in the nipples, and the stall knows it.",
      "Not much to look at under the cups, maybe, but %n lets down like a prize milker all the same."] },
    udderMid: { part:"milk", when:(mn) => udderLevel(mn) >= 4 && udderLevel(mn) <= 6, lines:[
      "{t}%n's %size breasts sway heavily with every pull, filling the cups to the rim.",
      "The cups are sized just right for %n's %cup-cup chest, sealing snug all the way round.",
      "{t}%n's breasts jiggle softly as the pump pulses, full and warm in the cups.",
      "Each pull lifts the soft weight of %n's chest a little, then lets it settle back down.",
      "{t}%n's %size breasts are flushed and tight with milk, the skin shiny where the cups grip.",
      "{t}A good %cup-cup handful each side, and the stall milks %n's tits like it's weighin' them: a lift, a squeeze, a long draw down.",
      "%n's %size chest has a proper bit of heft to it now, and the cups get a good deep hold before they pull.",
      "{t}Milk beads round the rims where %n's tits bulge against the cups, and the stall slurps it back up on the next pull.",
      "{nt}%n's chest has filled out soft and puffy with all that milk, and the cups have plenty to pull on.",
      "{nt}%n's nipples sit fat and swollen on their chest, and the cups draw them out thick as thumbs."] },
    udderBig: { part:"milk", when:(mn) => udderLevel(mn) >= 7 && udderLevel(mn) <= 10, lines:[
      "{t}%n's %size breasts hang heavy in the stall's sling, so full the cups look small on them.",
      "{t}It takes the extra-wide cups to fit %n's %cup-cup breasts, and even those strain at the seal.",
      "{t}%n's big tits slosh with every pull. There's so much milk in there the stall has to work for it.",
      "The sling under %n's %size chest creaks every time the pump hauls on it.",
      "Milk runs from %n in thick, endless streams, the lines barely keepin' up with a chest that size.",
      "{t}%n's breasts are so heavy they rest on the padded shelf, and the cups pull at them from below.",
      "{t}Every pull drags a slow ripple down %n's %size tits, and the bucket answers with a heavy slosh.",
      "The stall's had to let its straps out a notch for %n's %size chest, and the cups still look small on it.",
      "{nt}%n's chest is swollen tight with milk, hard and hot round the nipples, and the cups haul on it like they've got all day.",
      "{nt}There's no curve to %n's chest to speak of, but there's milk behind it by the gallon, and the stall wants every drop."] },
    udderHyper: { part:"milk", when:(mn) => udderLevel(mn) >= 11, lines:[
      "{t}%n's %size breasts fill half the stall, propped on padded shelves while the oversized cups work them.",
      "The stall had to be fitted with the special cups for %n: wide as dinner plates, and they still struggle to seal.",
      "{t}%n can't see past their own breasts. They can only feel them: vast, aching, and pouring milk.",
      "The bucket under %n fills like a rain barrel in a thunderstorm. The stall will be at this a while.",
      "{t}Every pull sends a slow wave rollin' through %n's %size tits, and the milk just keeps comin'.",
      "%n's %size chest is propped on bolsters like sacks of feed, and the cups hang off it pullin' like calves at the trough.",
      "{t}Milk sprays out round the seals faster than the cups can swallow it. %n's tits are just too much udder for one stall.",
      "It's a two-bucket job, milkin' %n. A farmhand slides the empty one under before the full one's even out, and the stream never stops.",
      "{nt}%n's chest doesn't look like it ought to hold this much. It does. The lines have been runnin' white since the cups went on."] },
    preg: { part:"milk", when:(mn, p) => !!p.preg, lines:[
      "The milk comes rich and creamy, the way it does when there's a litter on the way. %n's round belly presses against the rail.",
      "%n's belly is round and taut beneath the cups, and something in there kicks as the milk lets down.",
      "Carrying makes everything more sensitive, and %n feels every single pull.",
      "%n cradles their swollen belly with one hand while the stall milks them, flushed and glowing.",
      "The pump hums, the milk flows, and %n's belly gives a lazy little roll from within.",
      "The stall's frame has been let out a notch for %n's belly, and it presses snug into the padding with every pull.",
      "%n's belly tightens on a strong pull, a little practice squeeze, and the milk comes richer for it."] },
    fresh: { part:"milk", when:(mn, p) => !p.preg && p.freshUntil > Date.now(), lines:[
      "%n is still in full fresh-mother flow, and the milk pours out like it's meant for a whole litter.",
      "Freshened and overflowing, %n gives milk faster than the stall can pull it.",
      "There's a little one somewhere who'd want this milk. Today the stall gets it instead.",
      "%n has been making milk for their young, and they don't hold back now.",
      "%n's milk still has that rich, golden fresh-mother look to it, and it runs down the lines thick as cream.",
      "%n's body thinks there's a hungry litter to feed, so every pull gets a let-down twice the size it ought to be.",
      "Their belly's soft and slack from birthin', and their chest is anything but: tight, hot, and fit to burst."] },
    pierced: { part:"milk", when:(mn) => { const C = charFor(mn); return !!(C && (C.Appearance||[]).some(x => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === "ItemNipplesPiercings")); }, lines:[
      "The rings through %n's nipples tug and clink inside the cups with every pull.",
      "%n's nipple piercings catch the suction just so, and they gasp each time the liners squeeze.",
      "Metal glints inside the clear cups where %n's pierced nipples are drawn long.",
      "Each pull drags at %n's nipple jewelry, a sharp little sweetness on top of the ache.",
      "The liners squeeze down over %n's piercings, and the cold metal and the warm milk make them gasp in the same breath.",
      "Every pull stretches %n's nipple bars a little further, and the stall seems to like the way that makes them squirm.",
      "Milk dribbles out round the jewelry in %n's nipples, beadin' on the metal before the cups slurp it away."] },
    heat: { part:"any", when:(mn, p) => inHeat(p), lines:[
      "%n is in heat, and the stall's pull goes straight between their legs. They're dripping on the straw.",
      "Heat-dazed and needy, %n rocks against nothing as the machine works them.",
      "%n's heat makes every pull feel like a touch, and they can't keep quiet about it.",
      "Their skin is fever-warm with heat, flushed all over, and the stall just keeps going.",
      "In heat and milked both, %n is a twitchin', pantin' mess, rubbin' their thighs together between every pull.",
      "%n's heat-scent hangs thick in the stall, sweet and musky, and the farmhands passin' by slow right down.",
      "%n keeps pushin' their hips back against nothin' like somethin' ought to be there. Nothin' is. The machine just keeps pullin'."] },
    equine: { part:"cock", when:(mn) => penisType(mn) === "equine", lines:[
      "%n's flared %len horse cock fills the long sleeve, the broad head throbbing at the far end.",
      "The sleeve has to stretch around the flare of %n's equine cock on every stroke, and it drags deliciously.",
      "%n's horse cock hangs long and heavy, the sleeve working it from flare to sheath.",
      "The flare swells and spreads inside the sleeve, and %n stamps a foot.",
      "%n's sheath is pulled right back by the sleeve, and the whole long, mottled length of their horse cock is milked bare.",
      "The end of the sleeve bulges round %n's broad flare, and it sucks there, slow and greedy, every time it bottoms out."] },
    canine: { part:"cock", when:(mn) => penisType(mn) === "canine", lines:[
      "%n's red, tapered canine cock slides in and out of the sleeve, slick and pointed.",
      "The sleeve squeezes around the base of %n's canine cock where the knot is starting to swell.",
      "%n's pointed tip pulses steady little spurts down the line, the way a dog's does.",
      "The sleeve's grip settles behind %n's knot like a tight fist, and they whine.",
      "The sleeve's slick with what %n's red cock keeps dribblin', a thin, steady drool that never stops.",
      "The sleeve draws %n's cock out of its sheath an inch further on every stroke, red and wet and pointed.",
      "The knot at the root of %n's canine cock thumps against the sleeve's lip on every downstroke, fatter each time."] },
    knot: { part:"cock", when:(mn) => knotted(mn) && penisType(mn) !== "canine", lines:[
      "A ring inside the sleeve clamps around %n's swelling knot and holds it there.",
      "%n's knot swells fat and tight in the sleeve's grip, and they shake with it.",
      "The machine strokes everything above %n's knot and squeezes the knot itself in slow pulses.",
      "Locked in the sleeve by their own knot, %n isn't going anywhere.",
      "%n's knot keeps tryin' to swell and the sleeve keeps squeezin' it down, and the tug-of-war has them whimperin'.",
      "The sleeve rolls right over %n's knot and back, poppin' it in and out, and they yelp at every pop.",
      "There's a ring in the sleeve cut just for knots, and %n's sits in it snug as a cork in a jug."] },
    feline: { part:"cock", when:(mn) => penisType(mn) === "feline", lines:[
      "The soft barbs along %n's feline cock catch on the ribbed sleeve, and they shiver all the way down.",
      "%n's barbed cock throbs in the sleeve, every stroke dragging those little nubs the wrong way.",
      "%n purrs, then yowls, as the sleeve works their barbed shaft.",
      "The sleeve is lined soft for barbed cocks, and it still makes %n's tail lash.",
      "%n's cock is short and sharp-tipped and bristlin' with barbs, and the sleeve combs over every one of 'em.",
      "Each slow pullback of the sleeve rakes %n's barbs against the grain, and they hiss, and then they purr about it.",
      "The sleeve's liner has gone rough and tacky where %n's barbs keep draggin' at it, and that only makes it worse for them."] },
    draconic: { part:"cock", when:(mn) => penisType(mn) === "draconic", lines:[
      "The ridges along %n's draconic cock bump through the sleeve one by one on every stroke.",
      "%n's ridged cock is thick and textured, and the sleeve works every ridge.",
      "Heat rolls off %n's draconic cock inside the sleeve, the liner warming to match.",
      "%n growls low as the sleeve squeezes ridge after ridge.",
      "%n's draconic cock is out of hidin' and hard as horn, and the sleeve swallows it ridge by ridge.",
      "Each ridge on %n's cock catches the sleeve's lip goin' in and again comin' out: two jolts a ridge, every stroke.",
      "Heat pumps off %n's cock so strong the clear line mists over, and they rumble low every time the sleeve bottoms out."] },
    double: { part:"cock", when:(mn) => penisType(mn) === "double", lines:[
      "Two sleeves for two cocks: the stall works both of %n's shafts in alternating strokes.",
      "%n's twin cocks throb side by side in their sleeves, leaking together.",
      "The left sleeve strokes while the right one sucks, and %n can't keep track of either.",
      "Both of %n's cocks jerk at once, and two lines fill with precum.",
      "%n's two cocks rub against each other between the sleeves, slick and twitchin', and that's half the trouble.",
      "The stall's forked sleeve strokes %n's two shafts like a pump handle: one goin' up while the other's comin' down.",
      "Precum strings off both of %n's tips at once, and the twin lines drip in time like a pair of slow clocks."] },
    bigCock: { part:"cock", when:(mn) => sizeOf(mn, "penis") >= 12, lines:[
      "%n's %len cock is too long for the standard sleeve, so the stall uses the long one, and it swallows every inch.",
      "There's so much of %n's cock that the sleeve strokes it in two long passes.",
      "%n's huge cock throbs against the sleeve's walls, stretching it.",
      "The sleeve's ribs drag down all %len of %n, and it takes a while to get to the end.",
      "Every stroke takes its sweet time on %n, there's that much cock to cover, root to tip and back again.",
      "The line has to work to keep up with a cock %n's size. The precum comes out of them by the spoonful.",
      "%n's %len cock hangs so heavy the whole sleeve rig sways with it, creakin' on its chains."] },
    smallCock: { part:"cock", when:(mn) => sizeOf(mn, "penis") <= 5, lines:[
      "%n's little cock disappears completely in the sleeve, which sucks at it greedily all the same.",
      "The sleeve is tight enough to grip even %n's small cock, and it milks it like any other.",
      "Small as it is, %n's cock leaks just as much as anyone's in the sleeve.",
      "The little sleeve hugs %n's small cock like a thimble and buzzes, and they twitch and leak at every buzz.",
      "There's not much of %n for the sleeve to stroke, so it sucks instead, quick and fluttery right at the tip.",
      "%n's little cock is as hard as it'll ever get in there, and the sleeve milks it as greedy as it would a stallion's.",
      "Nobody in this barn cares what size %n is. The stall sure doesn't, long as it leaks."] },
    ballsSmall: { part:"cock", when:(mn) => sizeOf(mn, "testes") <= 2, lines:[
      "%n's small, tight balls are cupped snugly, the vibration humming right through them.",
      "The cup closes around %n's little balls, gentle, and squeezes them in rhythm.",
      "%n's %balls balls are drawn up tight and high, and the cup has to cradle them close to get any hold at all.",
      "The cup's set to its smallest and it still swallows %n's little sack whole, hummin' right through it.",
      "There's not much to %n's balls, but the cup squeezes them like they're full to the brim, and they gasp every time.",
      "%n's tight little sack tingles in the cup, and every gentle squeeze pushes a bead of precum down the line.",
      "Small balls or not, %n gets milked like a prize stud, the cup rollin' them gently round and round.",
      "%n's little balls throb in the warm cup, achin' to give what they've got, and every drop of it is goin' in the jar."] },
    ballsBig: { part:"cock", when:(mn) => sizeOf(mn, "testes") >= 6 && sizeOf(mn, "testes") <= 10, lines:[
      "%n's %balls balls fill the cup to bursting, heavy and sloshing as it squeezes.",
      "The ball cup strains around %n's big sack, vibrating against all that weight.",
      "%n's balls are so full they ache, and every squeeze of the cup makes them gasp.",
      "The cup lifts %n's heavy balls and kneads them in slow, insistent waves.",
      "Every squeeze of the cup sends a slosh through %n's balls that they can feel clear up the shaft.",
      "%n's balls hang so heavy the cup has to lift them before it can squeeze, and every lift makes them groan.",
      "The cup rolls %n's heavy balls back and forth like a pair of eggs in a palm, and the line runs thicker for it."] },
    ballsHyper: { part:"cock", when:(mn) => sizeOf(mn, "testes") >= 11, lines:[
      "%n's %balls balls rest in a padded cradle of their own, far too big for the cup, so the stall massages them instead.",
      "There's a sea of seed sloshing in %n's colossal balls, and the stall means to have its share.",
      "Every pump sends a shiver across the vast curve of %n's balls.",
      "%n's balls are a load all their own, slung in a padded hammock while the stall's pads knead them from underneath.",
      "%n's balls slosh loud enough to hear every time the rig squeezes. Somebody passin' the stall whistles at the sound.",
      "Seed churns in %n's huge balls under the kneadin' pads, and the jar's goin' to need emptyin' twice.",
      "The massage pads roll over %n's balls in long, slow waves, and each wave pushes another thick drool down the line."] },
    cow: { part:"any", when:(mn) => speciesKey(mn) === "cow", lines:[
      "%n lets out a long, contented moo, tail swishing behind them.",
      "%n's cowbell clinks softly with every pull.",
      "%n chews slowly at nothing, eyes half-closed, the very picture of a happy dairy cow.",
      "%n's ear flicks at a fly, and they shift their hooves in the straw.",
      "%n stretches their neck out long and lows, soft and steady, the way cows do when they're bein' tended right.",
      "%n's big brown eyes go soft and dozy, and they lean their weight into the stall like it's home."] },
    bull: { part:"any", when:(mn) => speciesKey(mn) === "bull", lines:[
      "%n snorts and paws the straw, nostrils flaring with every pump.",
      "%n tosses their head and bellows low, nose ring catching the light.",
      "%n's tail lashes, heavy and impatient, then stills as the machine drags at them.",
      "%n plants their feet wide and leans into the rail like they mean to shove the whole stall over.",
      "A long, rumbling snort, and %n's breath stirs the straw at their feet.",
      "%n's horns knock the stall boards once, hard, then they settle with a grumble.",
      "%n's shoulders bunch and their head drops low, the way a bull's does before a charge, but all they do is groan."] },
    equid: { part:"any", when:(mn) => ["pony","horse"].includes(speciesKey(mn)), lines:[
      "%n stamps a hoof and tosses their mane, breath snorting through their nose.",
      "%n's tail flicks high, and they let out a soft nicker.",
      "%n's ears swivel back toward the pump's hum.",
      "%n's mane falls over their eyes as they hang their head, blowin' soft through their nose.",
      "%n cocks one hip and rests a hoof on its toe, settled in for a long milkin'.",
      "%n's nostrils flare wide and their top lip curls up, nose in the air, like they've caught a scent.",
      "%n whickers low, half complaint and half please-don't-stop, and chews at the bit that isn't there."] },
    deer: { part:"any", when:(mn) => speciesKey(mn) === "deer", lines:[
      "%n's ears twitch at every sound, and their little tail flicks.",
      "%n stands delicately in the straw, trembling like a fawn.",
      "%n's big dark eyes go wide and glassy, and they hold perfectly still, the way deer do when somethin' has them.",
      "%n's slender legs tremble under them, knees knockin', and they lean on the rail to stay upright.",
      "%n flags their little white tail up and down, up and down, every time the machine pulls.",
      "%n's ears swivel this way and that, catchin' every creak of the barn, but they never once try to bolt.",
      "A soft, startled bleat slips out of %n and they freeze, then melt back into it.",
      "Light as they are on their feet, %n barely makes the straw rustle. Only the twitch of their flank gives them away."] },
    pig: { part:"any", when:(mn) => speciesKey(mn) === "pig", lines:[
      "%n grunts happily, snout twitching, wriggling deeper into the straw.",
      "%n's curly tail wiggles every time the pump pulls.",
      "%n's snout snuffles along the boards, wet and twitchin', and they let out a happy, grunty little snort.",
      "%n wiggles their rump and squeals on a hard pull, then grunts like they want another.",
      "%n's pink ears flop forward over their eyes, and they don't bother pushin' them back.",
      "%n roots at the straw between pulls, gruntin' soft, pleased as a pig in muck.",
      "%n's round belly jiggles with every pull, and every jiggle gets a little squeal out of them."] },
    canid: { part:"any", when:(mn) => ["pup","dog","wolf","fox"].includes(speciesKey(mn)), lines:[
      "%n's tail wags helplessly, thumping against the stall's boards.",
      "%n pants, tongue lolling, and lets out a happy little whine.",
      "%n's ears flatten, then perk, as the machine changes pace.",
      "%n's tongue hangs out and a string of drool hits the straw. They don't even notice.",
      "%n's tail tucks tight for a second when the machine bears down, then wags twice as hard.",
      "%n whines high in their throat and scrabbles at the stall floor, beggin' for more.",
      "%n's ears pin flat and they pant faster, little yips catchin' in their chest."] },
    felid: { part:"any", when:(mn) => ["kitt","cat"].includes(speciesKey(mn)), lines:[
      "%n's tail lashes and curls, and a purr rumbles out of them despite themself.",
      "%n kneads the padded rail, purring.",
      "%n's ears flatten back as the machine pulls, then relax again.",
      "%n's whiskers twitch forward and their pupils go wide and black.",
      "%n arches their back like a cat bein' stroked, pushin' up into every pull.",
      "%n's claws slide out and in against the rail, out and in, in time with the machine.",
      "%n yawns wide enough to show every tooth, then mewls as the machine pulls again."] },
    leporid: { part:"any", when:(mn) => ["bunny","rabbit"].includes(speciesKey(mn)), lines:[
      "%n's nose twitches nonstop and one foot starts thumpin' against the stall floor.",
      "%n's long ears flop and quiver with every pull of the machine.",
      "%n squeaks, breathless, and pushes back into the stall like a bunny that knows exactly what it's for.",
      "%n's whiskers quiver and their little nose works overtime, sniffin' at the barn air.",
      "%n goes perfectly still, then their whole body twitches at once, like a startled rabbit's.",
      "%n's fluffy tail bobs and wiggles with every pull.",
      "%n gives a happy little hop in place, as much as the stall'll let them, and squeaks.",
      "%n's long ears lie flat along their back, and their teeth click in a soft, contented purr."] },
    caprid: { part:"any", when:(mn) => ["goat","sheep"].includes(speciesKey(mn)), lines:[
      "%n bleats, high and wavering, and stamps at the stall's floor.",
      "%n leans hard into the rail and lets out a long, wobbly bleat.",
      "%n's ears flick and droop as the stall settles into its rhythm.",
      "%n's coat is damp with sweat, and they give themself a shake, bleat crossly, and settle back down.",
      "%n nibbles at the edge of the rail between pulls, chewin' on nothin' in particular.",
      "%n's odd, square-pupiled eyes go hazy and half-lidded as the stall gets into its rhythm.",
      "%n paws the straw with one foot, bleats once, loud, and then lets the machine have its way.",
      "%n leans their whole weight against the stall wall, the way tired stock leans on a fence post."] },
    rodent: { part:"any", when:(mn) => speciesKey(mn) === "rat", lines:[
      "%n's whiskers twitch and their long tail curls tight round the rail.",
      "%n squeaks and chitters in the stall, little hands gripping the padding.",
      "%n's round ears flatten back, then twitch forward again, every time the machine changes pace.",
      "%n grinds their teeth softly, the happy little chatter a rat makes when it's content.",
      "%n's tail swishes through the straw, long and bare, sweepin' a little trail behind them.",
      "%n's round ears go pink and warm, and they chitter quietly to themself between pulls.",
      "%n sniffs the air in quick little bursts, then squeaks when the machine catches them off guard.",
      "%n's pink nose twitches nonstop, whiskers flickin' at every new smell in the barn."] },
    draco: { part:"any", when:(mn) => speciesKey(mn) === "dragon", lines:[
      "%n's wings flex and flare against the stall walls every time the machine pulls.",
      "%n's tail lashes the boards and a hot, smoky breath rolls out of them.",
      "%n digs their claws into the padded rail and growls, low, from somewhere deep in the chest.",
      "%n's scales shimmer as their skin flushes underneath, and a thin trail of smoke curls up from their nose.",
      "%n's tail coils round the stall post and squeezes it in time with the pull.",
      "%n's wings half-spread, shiver, and fold tight again, the leather of 'em twitchin'.",
      "Heat rolls off %n like a banked forge, and the straw at their feet goes crisp and dry.",
      "%n's eyes narrow to gold slivers and glow a little brighter every time the machine pulls deep."] },
    goblin: { part:"any", when:(mn) => speciesKey(mn) === "goblin", lines:[
      "%n cackles breathlessly, then moans, then cackles again.",
      "%n's long ears droop and twitch as the stall works them.",
      "%n mutters a curse at the machine, then begs it not to stop.",
      "%n's pointy ears go red at the tips, and they snicker at nothin'.",
      "%n drums their feet on the boards and dares the machine to go harder. It does. They stop talkin'.",
      "%n tries to haggle with the stall: one more pull for a shiny button. The stall takes the pull and keeps the button.",
      "%n bares their sharp little teeth in a grin that turns into a whine halfway through.",
      "%n's long fingers pick and fidget at the rail, their breath comin' in quick, ragged little giggles."] }
  };
  // the big moment, the way their cock does it (played right after the first climax line); (Dec 25) six of each, one picked
  const STALL_PEAK = {
    equine: [
      "%n's flare blooms wide inside the sleeve as they cum, ropes of seed pumping down the line in huge, heavy surges.",
      "%n stamps and whinnies as they go off, and their %len horse cock jerks in the sleeve like a pump handle, every surge a cupful.",
      "The sleeve balloons round %n's flare and the jar starts fillin' like somebody opened a tap. Stallion loads, and no end to 'em yet.",
      "%n's horse cock throbs from sheath to flare, once, twice, and then it's gush after hot gush, so much the line bubbles.",
      "Every pulse spreads %n's flare a little wider in the sleeve, and every pulse pumps out more seed than most studs make in a day.",
      "%n's hips lock and their %c cock unloads like a stallion on the breedin' dummy: thick, endless, and splatterin' the sleeve white."
    ],
    canine: [
      "%n's knot swells to its fullest and locks in the sleeve's grip, and they pump load after load, the way a dog does.",
      "The sleeve clamps down behind %n's knot and holds it, and they whine and jerk as the seed comes in hot, steady squirts, on and on.",
      "%n's red cock pulses in quick little spurts that don't stop, the knot fat and tied, every throb drainin' more out of them.",
      "Tied tight in the sleeve, %n can only stand and pant while their knot throbs and the line runs with a long, thin, endless stream.",
      "%n's knot balloons till the sleeve's stretched round it like a fist, and their cock starts squirtin' in long, patient pulses, tied and helpless.",
      "%n yips and their hips lock. The first spurt turns into a whole minute of 'em, the knot corked in the sleeve so not one drop goes to waste."
    ],
    feline: [
      "%n yowls as they cum, barbs flaring, seed spurting in short, hot bursts.",
      "%n's barbs stand up all along the shaft as they go off, rakin' the sleeve's liner, and they spit seed in quick, hot little jets.",
      "A long, broken yowl, fingers clawed on the rail, and %n's barbed cock jerks out spurt after spurt, each one sharp and quick.",
      "%n purrs right through it, a ragged, rattlin' purr, their barbed cock twitchin' hot seed down the line in short pulses.",
      "%n's tail bottles up and their cock fires off in the sleeve in quick hot bursts, barbs pricklin' all down the length of it.",
      "The sleeve snags on %n's barbs just as they peak, and the drag tips them right over: a hiss, a howl, and the line spattered white."
    ],
    draconic: [
      "%n roars as they cum, ridges pulsing in waves, a scalding flood rushing down the line.",
      "Heat pours off %n as they peak, their ridges flexin' one after another down the shaft, and the seed comes out near hot enough to steam.",
      "%n's ridges swell and ripple in the sleeve like somethin' alive, and they unload in great hot gouts that fog the clear line.",
      "A growl rolls up out of %n from somewhere deep, and their ridged cock pumps thick, heavy seed in slow, scorchin' surges.",
      "%n grips the rail till it creaks, and their ridged cock bucks in the sleeve, floodin' the line so hot the liner goes soft and slick with it.",
      "A hot hiss through %n's teeth as they cum, and every ridge on their cock fattens in turn, squeezin' out load after scaldin' load."
    ],
    double: [
      "Both of %n's cocks cum at once, two lines filling side by side.",
      "%n's two cocks go off one after the other, left then right, and the stall catches both, two jars tickin' up together.",
      "One cock jerks, then the other, then both at once, and %n is just a moanin' pair of fountains in the stall's sleeves.",
      "Two sleeves, two loads, one very undone %n: their twin cocks throb in perfect time and turn both lines white.",
      "%n can't tell which of their cocks is cummin' harder. Neither can the stall. It just milks both, pulse for pulse.",
      "Twice the cock and twice the mess: %n spurts from both at once, and the stall's two jars fill like it's milkin' a matched pair."
    ],
    knot: [
      "%n's knot swells and locks in the sleeve, and they cum in long, pulsing throbs.",
      "The ring in the sleeve squeezes %n's knot just as it balloons, and that's it: they're tied, shakin', and pumpin' thick seed down the line.",
      "%n's knot fattens till they couldn't pull free if they tried, and their cock empties itself in slow, deep, heavy throbs.",
      "Locked in by their own knot, %n cums and cums, every swell of it squeezin' another hot rope out of them.",
      "%n whimpers as the knot pops up fat at the root, and the sleeve milks them through a tie that won't let go for a good long while.",
      "The sleeve grips %n's knot like a hand on a gatepost, and the seed comes in a long, steady pour that just keeps goin'."
    ],
    human: [
      "%n cries out as they cum, hips jerking into the sleeve, thick spurts pulsing down the line.",
      "%n's whole body goes tight, toes curled in the straw, and their cock jerks out rope after thick rope into the sleeve.",
      "There it is: a choked gasp, hips stutterin', and %n's cock pumps hot cum down the line in heavy pulses.",
      "%n bucks against the strap and spills, again, again, the sleeve suckin' every hot spurt straight out of them.",
      "%n's %balls balls draw up tight and empty all at once, and the sleeve's line runs thick and white.",
      "%n groans like a beast in rut and cums hard, their cock throbbin' in the sleeve long after the first big spurts are gone."
    ]
  };
  // a line about what they've got, for this part of them (null if nothing fits)
  function stallTraitLine(mn, st, part){
    const p = prodOf(mn);
    st.used = st.used || {};
    const fits = Object.entries(STALL_TRAITS).filter(([k, t]) => {
      if (t.part !== part && t.part !== "any") return false;
      if ((st.used["trait-"+k] || []).length >= t.lines.length) return false;   // used up: no repeats, the regular lines carry on
      try { return !!t.when(mn, p); } catch(e){ return false; }
    });
    if (!fits.length) return null;
    // the least-used one first, so everything that fits them gets its turn in a session
    st.traitUses = st.traitUses || {};
    const least = Math.min(...fits.map(([k]) => st.traitUses[k] || 0));
    const pool = fits.filter(([k]) => (st.traitUses[k] || 0) === least);
    const [key, t] = pool[Math.floor(Math.random()*pool.length)];
    st.traitUses[key] = (st.traitUses[key] || 0) + 1;
    return stallPick(st, "trait-"+key, t.lines);
  }
  function stallPeakLine(mn){
    const t = penisType(mn);
    const set = STALL_PEAK[t] && t !== "human" ? STALL_PEAK[t] : knotted(mn) ? STALL_PEAK.knot : STALL_PEAK.human;
    return Array.isArray(set) ? set[Math.floor(Math.random()*set.length)] : set;   // (Dec 25: a pool of them now, one picked)
  }
