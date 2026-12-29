/* WHAT'S IN THIS FILE (lines-nips.js)
   The lines for the Sure-Catch Serum and the Nipple Dilator (Nov 18; Laynie, Nov 17: "a effect that makes every load
   take ~ for hyper pregnancy reasons. and maybe a nipple dialator effect"), and for open nipples bein' used
   (nipples.js). %t is the one dosed, %b whoever's usin' them (or forcin' them open, %w how wide). In story order: it takes, it holds, now and then, it lets go.
*/
import { LINES } from "./lines.js";

Object.assign(LINES, {
  surecatch: {
    take: [
      "%t presses a hand low on their belly as the serum hits. Somethin' deep inside opens up and goes warm and greedy.",
      "The Sure-Catch Serum settles low in %t, and their womb starts achin' for it. Whatever goes in there now is goin' to take.",
      "%t shivers. Their belly feels soft and heavy and ready, like it's already waitin' to be filled.",
      "A slow, hungry warmth spreads through %t's womb. Every load from here on is goin' to stick.",
      "%t's hips roll forward on their own. Their body's decided: it wants to be bred, and it's goin' to keep every drop.",
    ],
    now: [
      "%t rubs their lower belly without thinkin'. Their womb's still achin' to be filled.",
      "%t keeps glancin' at the nearest stud. The serum's got their body wantin' only one thing.",
      "A warm, empty ache low in %t's belly. It wants a load, and it'll keep it.",
      "%t squeezes their thighs together. Their womb's wide open and waitin'.",
      "%t's hand drifts to their belly again, like they're already feelin' it grow.",
      "%t's belly feels warm and heavy and empty. Their body's countin' the hours till it's bred.",
      "%t can't stop lookin' over at the stud pens. Their womb's tuggin' them that way.",
      "%t presses their knees together and squirms. Somethin' in them is achin' to catch.",
      "%t's hips tilt up all on their own whenever a stud walks by.",
    ],
    off: [
      "The ache low in your belly fades. Your womb's yours again, mostly. Whatever took already is stayin' put.",
      "The Sure-Catch Serum wears off. The next load might not take after all.",
    ],
  },
  dilator: {
    take: [
      "%t gasps and clutches their chest as the dilator works in. Both nipples stretch, soft and slick, and stay open.",
      "A warm, spreadin' ache in %t's nipples. When it settles they're standin' open, wide enough to take a finger. Or more.",
      "%t's nipples swell, then part. They're open now, pink and wet and achin' to be filled.",
      "The dilator does its work: %t's nipples ease open and won't close, like two little mouths waitin' to be used.",
      "%t whimpers as their nipples stretch wide. Every breath of air on them feels like a touch.",
    ],
    now: [
      "%t's nipples are still gapin' open, puffy and tender.",
      "%t keeps brushin' their open nipples, and shiverin' every time.",
      "Cool air on %t's stretched nipples has them squirmin'.",
      "%t's open nipples twitch, empty and achin' to be filled.",
      "%t's open nipples catch on their top, and they whimper.",
      "%t can feel the air movin' right into their stretched nipples. It makes 'em ache.",
      "A bead of wet sits at each of %t's open nipples. They're still gapin' wide.",
      "%t cups their chest, careful, like those open nipples might be touched by anything.",
      "%t's nipples throb soft and open, ready for whatever's comin' to fill them.",
    ],
    off: [
      "The Nipple Dilator wears off. Your nipples slowly close up again, sore and puffy, and very sensitive.",
      "Your nipples shrink back down as the dilator fades. They'll remember bein' that open for a while.",
    ],
  },
  // open nipples bein' used (only you see these, now and then)
  nips: {
    fucked: [
      "%b's cock is buried in your nipple, stretchin' it round the shaft. Every thrust goes straight to your core.",
      "Your nipple's wrapped tight round %b's cock, and the feelin' of bein' fucked there is like nothin' else.",
      "%b fucks your open nipple slow and deep, and your whole breast throbs with it.",
      "Your nipple's been opened right up and %b is usin' it. It's too much, and you don't want it to stop.",
    ],
    fingered: [
      "%b's finger slides right inside your nipple, and your breath catches.",
      "A finger in your open nipple, curlin' and pressin'. %b's explorin' how deep it goes.",
      "%b works a finger in and out of your nipple, and your whole chest tingles.",
      "Your stretched nipple swallows %b's finger whole. You didn't know it could feel like that.",
    ],
    // you came in somebody's nipple (only you see it)
    came: [
      "You cum deep in %b's stretched nipple, and feel it take every pulse.",
      "You bury yourself to the hilt in %b's nipple and empty out, and their tit swallows the lot.",
      "You fill %b's nipple till it can't hold any more.",
    ],
    // somebody came in yours (the room sees this one)
    creamed: [
      "%b cums deep in %t's nipple. A moment later it wells back out, a thick white bead that runs down the curve of %t's tit.",
      "%t's nipple is stuffed with %b's load, and it starts leakin' back out the moment %b pulls free.",
      "%b empties into %t's tit. The stretched nipple twitches, and cream drips from it in slow strings.",
      "%t gasps as %b's load floods their nipple, warm and heavy. It doesn't stay in long: it's runnin' down their chest.",
    ],
    // forced open (Nov 19, /dispensary nips open): the room sees it. %w is how wide (nipples.js FORCED_WIDE): open
    // enough to take a finger, wide open, gapin' wide
    forced_self: [
      "%t pinches both nipples and pulls, and pulls, till they give: %w, pink and slick and waitin'. They stay that way.",
      "%t works their nipples open with their own fingers, gaspin' as they stretch %w. They don't close back up.",
      "%t arches and moans as their nipples part, %w, two hungry little holes beggin' to be filled.",
      "%t forces their own nipples %w. Their tits are fuckable now, and they know it.",
      "%t spreads their nipples %w and shows them off, puffy and wet, made for somethin' to slide in.",
    ],
    forced_by: [
      "%b takes hold of %t's nipples and forces them %w. %t whimpers as they stretch and stay that way.",
      "%b works %t's nipples open, slow and cruel, till they're %w and drippin'. %t can't do a thing but squirm.",
      "%t gasps as %b spreads their nipples %w. They stay that way, soft and slick, ready for whatever %b wants in them.",
      "%b decides %t's tits should be fuckable, and makes them so: both nipples stretched %w and left that way.",
      "%b presses and stretches till %t's nipples give, %w. %t's chest heaves, and the little holes twitch, empty and achin'.",
    ],
    self: [
      "Your own finger slides right into your open nipple. It's so strange, and so good.",
      "You can't help testin' how deep your nipple goes now. Deeper than you'd think.",
      "You work a finger in your own open nipple and have to bite your lip.",
    ],
  },
});
