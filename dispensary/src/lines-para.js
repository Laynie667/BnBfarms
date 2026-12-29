/* WHAT'S IN THIS FILE (lines-para.js)
   The crafted parasites' lines (parasites.js). %t is the one it's on, %b whoever it came from, %d a dose, %n a count.
   Big pools, in story order: it latches, it feeds, now and then, it lets go.
*/
import { LINES } from "./lines.js";

Object.assign(LINES, {
  para: {
    lips: {
      latch: [
        "Somethin' wet and eager wriggles free of the gear and seals itself over %t's mouth. A pair of livin' lips, %b's strain, and they're not lettin' go.",
        "The parasite finds %t's mouth and latches on with a soft, greedy pop. Its tendril slides down their throat and settles in.",
        "%t gasps, and that's all the parasite needed: it's on their lips now, warm and pulsin', and it's hungry.",
      ],
      feed: [
        "The parasite on %t's mouth shivers and pumps somethin' sweet down their throat: %d.",
        "%t feels the parasite swallow, then give back: a warm mouthful of %d.",
        "A slow pulse runs through the parasite's lips, and %t's throat fills with %d.",
        "The livin' lips on %t pucker and pulse, and a thick, warm swallow of %d slides down their throat.",
        "%t can't help swallowin' as the parasite feeds them: %d, sweet and slow.",
        "The parasite hums against %t's mouth and pushes somethin' warm down to them: %d.",
      ],
      crave: [
        "Your mouth aches. The parasite wants a load, and so, now, do you.",
        "You catch yourself starin' at somebody's lap. The parasite's hungry.",
        "Your throat keeps swallowin' on nothin'. Somethin' thick would settle it.",
        "You lick your lips without meanin' to. The parasite on them is thinkin' about cream.",
        "Plain water tastes wrong now. The parasite wants somethin' thicker.",
        "You find yourself leanin' toward whoever's nearest, mouth open. The parasite's doin' the leanin'.",
      ],
      off: [
        "The parasite loosens, slides off your lips with a wet little sound, and goes still. Your mouth tingles for a while after.",
        "It's done with you. The parasite peels away, sated, and leaves you swallowin' on the memory.",
      ],
    },
    latex: {
      latch: [
        "The gear's shine spreads. It crawls off the edges and over %t's skin, glossy and black and alive: livin' latex, %b's.",
        "%t watches the latex creep up their thighs and settle, cool at first, then warm. It's on them now, and it's thirsty.",
        "Glossy black creeps over %t like spilled ink that's decided where to go. %b's livin' latex, and it fits like it was poured on.",
      ],
      feed: [
        "The latex drinks %t's climax and tightens, pleased. Everything it covers feels twice as much.",
        "A ripple runs over the latex as %t cums: it's fed, and it's makin' them feel every inch it hugs.",
        "The latex shivers all over %t as they come, and then it squeezes, everywhere at once, a long glossy hug.",
        "%t's climax runs through the latex like a ripple through a pond, and it settles back tighter and shinier.",
        "The latex drinks it in and warms against %t's skin, and every inch of them hums with it.",
        "Fed, the latex goes slick and close as a lick, and %t can't stop squirmin' inside it.",
      ],
      starved: [
        "The latex has gone dull and cold. Nobody's fed it: it peels away to find a better host.",
      ],
      off: [
        "The latex loosens and slides off you in one glossy sheet. Your skin feels very bare.",
        "Its time's up. The latex lets go, and leaves you a little sorry it did.",
      ],
    },
    moss: {
      latch: [
        "Soft green moss spreads over %t's chest from the gear, warm and damp. It nuzzles their nipples. It wants their milk.",
        "The milk moss settles over %t's tits and starts to hum. It's hungry, and it knows where the food is.",
        "%t feels damp warmth bloom across their chest, and then the gentle, eager pull of the milk moss settlin' in.",
      ],
      feed: [
        "The milk moss squeezes, gentle and insistent, and %t's tits let down for it.",
        "%t's chest prickles under the moss. It's coaxin' the milk out of them again.",
        "The moss on %t's chest hums and tightens, and their milk comes down for it, slow and sweet.",
        "%t feels the moss nuzzle at their nipples, soft little fronds coaxin', till they let down warm into it.",
        "A green, grassy sweetness rises off %t. The moss is drinkin' again, and it's happy.",
        "The milk moss ripples over %t's chest in a slow wave, and wherever it passes, the milk follows.",
        "%t's nipples go tight and tingly under the moss, and then the warm rush comes, and the moss drinks every drop.",
      ],
      starved: ["The moss has dried and gone brittle. Nobody's let down for it: it crumbles away."],
      off: ["The milk moss lets go, a soft green shed, and your chest feels light and tender without it."],
    },
    nestling: {
      latch: [
        "Somethin' small and warm slips from the gear into %t and curls up low in their belly. The nestling's found its nest.",
        "%t feels it settle inside: the nestling, %b's, warm and content and already growin'.",
        "A warm little weight drops low in %t's belly and settles there. %b's nestling, and it's not leavin' soon.",
      ],
      grow: [
        "%t cums, and the nestling drinks it in. It grows: stage %n, and %t's belly rounds out with it.",
        "The nestling stirs and swells as %t comes down. Stage %n. Their belly's fuller for it.",
        "The nestling drinks up %t's climax and stretches out in them, warm and heavy. Stage %n, and they feel every bit of it.",
        "%t's belly gives a soft little lurch as the nestling feeds. Stage %n now, and rounder for it.",
        "Somethin' deep in %t settles lower and grows. The nestling's fed: stage %n.",
      ],
      starved: ["The nestling's gone quiet and cold. It slips away in the night, lookin' for a better-fed nest."],
      off: ["The nestling leaves, its time done, and your belly settles back down. You miss the weight of it."],
    },
    brood: {
      latch: [
        "The brood mother takes up residence in %t: big and patient and fertile, %b's. She'll be layin' soon.",
        "%t feels her settle deep, heavy and patient: %b's brood mother, already broody for her little ones.",
      ],
      lay: [
        "Somethin' shifts inside you. The brood mother's laid a little one (%n now). Kiss somebody who'd take it.",
        "Another tiny parasite, ready to go (%n waitin'). It'll pass on the next kiss.",
        "A soft flutter low in your belly: the brood mother's laid another, %n now. They want out, on a kiss.",
        "The brood mother's busy. %n little ones now, all waitin' for somebody's lips.",
      ],
      pass: ["Your kiss carries one of the brood mother's little ones across to %b."],
      off: ["The brood mother's done. She lets go, and any little ones go with her."],
    },
    vine: {
      latch: [
        "The vine in %t's gear uncurls and finds %b. A green tether, and it isn't lettin' %t wander far.",
        "A green shoot uncurls from %t's gear and reaches for %b, and winds round, and holds.",
      ],
      tug: [
        "The leash vine goes taut. You can't go any further from whoever grew it.",
        "A tug at your gear: the vine says that's far enough.",
        "The vine pulls you up short, firm as a hand on a collar.",
        "You strain at the end of the vine, and it strains right back. No further.",
        "A green tug, and you're turned round to face the way you came.",
      ],
      off: ["The leash vine goes slack and withers. You can wander again."],
    },
    mouth: {
      latch: [
        "Somethin' in %t's gear settles against their tongue. The mouthpiece: %b can put words there now.",
        "%t's tongue goes heavy for a moment, and then it's not quite theirs: %b's mouthpiece has settled in.",
      ],
      off: ["The mouthpiece goes quiet. Your words are your own again."],
    },
    // (Nov 18) the nipple leeches: they hold the nipples open, and feed on what goes in
    nips: {
      latch: [
        "Two slick little leeches wriggle out of the gear and fasten onto %t's nipples, one each. %t gasps as they suck, and suck, and their nipples open up round them, soft and wide.",
        "Somethin' cold and eager latches onto each of %t's nipples. %b's leeches. They burrow in, just a little, and when %t looks down their nipples are standin' open like they're waitin' for somethin'.",
        "%t squirms as a pair of leeches settles over their nipples and starts to pulse. Each nipple gapes a little wider with every pull.",
        "The leeches find %t's nipples and seal on tight. A warm, stretchin' ache, and then both nipples are open, slick and wantin'.",
      ],
      feed: [
        "The leeches on %t's nipples swell with what they just got, and pump somethin' back: %d.",
        "%t shivers as the leech in their nipple drinks its fill and gives back a hot little rush of %d.",
        "A slow pulse runs through both leeches. They've been fed, and %t's feelin' it: %d.",
        "Both leeches in %t's nipples clench and swallow, and somethin' hot spreads out from them: %d.",
        "%t gasps as the leeches feed, a deep tug in each nipple, and then a warm rush back: %d.",
        "The nipple leeches pulse fat and greedy, and %t's whole chest tingles with what they give back: %d.",
      ],
      wider: [
        "The leeches are fat and happy now, and your nipples have stretched to fit them. Wider than ever.",
        "Fed three times over, the leeches have opened your nipples right up. Anything fits now.",
      ],
      off: [
        "The leeches have had their fill. They let go, one and then the other, and your nipples slowly close up again, tender and puffy.",
        "The nipple leeches drop off, done, and your nipples ache as they shrink back to how they were. Mostly.",
      ],
      starved: [
        "Nobody's fed them in hours. The leeches go limp and slide off, and your nipples close up, achin' and empty.",
      ],
    },
  },
});
