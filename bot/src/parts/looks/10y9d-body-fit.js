  /* WHAT'S IN THIS FILE (10y9d-body-fit.js)
     Lines that fit the body they're about (Laynie, Oct 12: a male sprang a trap and was told about his pussy).
     • bodyOf(mn): what they've got. Their ?gender says first (female, male, futa, femboy); if they never set one,
       what the game shows on them does.
     • pickFor(mn, key, pool): like pickFresh, but it only picks lines that fit. A line can say who it's for with a
       tag on the front, and the tag never shows:
         {v} has a pussy · {nv} hasn't · {c} has a cock · {nc} hasn't · {t} has tits · {nt} flat
         {f} female · {m} male · {fu} futa · {fb} femboy            (several tags: all must fit)
         {np} their nipples are open (and nipples aren't in their limits) · {nn} they aren't   (Nov 19)
       A line with no tag is checked by its words: one that talks about a pussy, a womb or a clit is left out for
       somebody without one, the same for tits and udders on a flat chest. If nothin' in the pool fits, the words
       are swapped instead (bodyWords), so nobody is ever told about parts they haven't got.
     • bodyTail(mn, kind): now and then a trap beat gets one more sentence about the parts they DO have: cock and
       balls, pussy, both, or a femboy's. Each named trap has its own, and there are shared ones.
  */
  const BODY_TAG = /^(?:\{(?:nv|nc|nt|fu|fb|nb|ok|np|nn|v|c|t|f|m)\})+/;   // {np}: nipples open, {nn}: shut (Nov 19, 10z7-nipple-traps.js)   // {nb}: nonbinary (Oct 19)   // {ok}: already fitted (an add-on did it), leave it be
  // (Nov 23, the sweep for Nikto's #11/#12: "right where they're wettest" went to men, so wettest and the like count too)
  const VULVA_WORDS = /\b(pussy|pussies|cunt|cunts|slit|womb|clit|cervix|wettest|labia|snatch|twats?|quim|honeypot)\b/i;
  // their OWN cock (somebody else's is anybody's to hear about): left out for a body without one (Nov 23, Lyn's #35:
  // "?wash seems pretty likely to play dialogue that should only play if you have a dick, even if you dont")
  const OWN_COCK = /(%n's|\byour|\btheir own|\btheir) (hard |stiff |achin' |aching |throbbin' |throbbing |leakin' |leaking |swollen |caged |little |neglected |poor |pretty little |fat |heavy )?(cock|dick|prick|cockhead|balls)\b/i;
  const TITS_WORDS = /\b(tits?|titties|breasts?|udders?|teats?|cleavage)\b/i;
  const GIRL_WORDS = /\b(girl|heifer|mare|broodmare)\b/i;
  // the farm's own girls (the farm girl, the dairy girl…) are who they are whoever the line's about (Oct 27: a line naming
  // the farm girl counted as "a girl word" for a male, so men and nonbinary folk only ever got the lines without her)
  const NPC_GIRL = /\b(?:farm|kennel|dairy|milk|pig|feed|stable|breeding|creamery) girls?\b/gi;
  function bodyOf(mn){
    const r = rec(mn) || {}, set = r.gender || "", vulva = hasVulva(mn), cock = makesSemen(mn);
    const g = set || (r.futa || (vulva && cock) ? "futa" : vulva ? "female" : "male");
    // tits: their ?chest says first; then a nonbinary body goes by what's there (a pussy, tits too), the rest by gender
    const tits = r.chest ? r.chest === "tits" : g === "nonbinary" ? vulva : (g === "female" || g === "futa");
    return { g, vulva, cock, tits, nips: nipsUsable(mn) };   // (open nipples: 10z7-nipple-traps.js)
  }
  function tagsFit(line, b){
    const m = String(line).match(BODY_TAG); if (!m) return true;
    for (const t of m[0].slice(1, -1).split("}{")){
      if (t === "v" && !b.vulva) return false;   if (t === "nv" && b.vulva) return false;
      if (t === "c" && !b.cock) return false;    if (t === "nc" && b.cock) return false;
      if (t === "t" && !b.tits) return false;    if (t === "nt" && b.tits) return false;
      if (t === "f" && b.g !== "female") return false; if (t === "m" && b.g !== "male") return false;
      if (t === "fu" && b.g !== "futa") return false;  if (t === "fb" && b.g !== "femboy") return false;
      if (t === "nb" && b.g !== "nonbinary") return false;
      if (t === "np" && !b.nips) return false;   if (t === "nn" && b.nips) return false;
    }
    return true;
  }
  function wordsFit(line, b){
    const s = String(line);
    if (BODY_TAG.test(s)) return true;                       // a tagged line was written for this body
    if (!b.vulva && VULVA_WORDS.test(s)) return false;
    if (!b.tits && TITS_WORDS.test(s)) return false;
    if (!b.cock && OWN_COCK.test(s)) return false;
    if ((b.g === "male" || b.g === "nonbinary") && GIRL_WORDS.test(s.replace(NPC_GIRL, ""))) return false;
    return true;
  }
  function pickFor(mn, key, list){
    try {
      if (!Array.isArray(list) || !list.length || !rec(mn)) return pickFresh(key, list);
      const b = bodyOf(mn), tagged = list.filter(l => tagsFit(l, b)), best = tagged.filter(l => wordsFit(l, b));
      if (W.__FARMHAND_TEST__ && typeof W.__pickSeen === "function") W.__pickSeen(key, list);   // (tests: which pools are thin for which body)
      // nothin' fits: an untagged line (its words get swapped, bodyWords) before one tagged for somebody else's body,
      // which would go out as it is (Nov 23, Lyn's #35: a cock line in ?wash for somebody without one)
      const untagged = list.filter(l => !BODY_TAG.test(String(l)));
      return pickFresh(key, best.length ? best : tagged.length ? tagged : untagged.length ? untagged : list);
    } catch(e){ return pickFresh(key, list); }
  }
  // the last resort: the words themselves, swapped for parts this body has
  const SWAP_NO_VULVA = [[/\bpussies\b/g, "asses"], [/\bpussy\b/g, "ass"], [/\bcunts\b/g, "holes"], [/\bcunt\b/g, "hole"], [/\bslit\b/g, "crack"], [/\bwomb\b/g, "belly"], [/\bcervix\b/g, "guts"], [/\bclit\b/g, "cock"],
    [/\bwettest\b/g, "neediest"], [/\blabia\b/g, "rim"], [/\bsnatch\b/g, "hole"], [/\btwats\b/g, "holes"], [/\btwat\b/g, "hole"], [/\bquim\b/g, "hole"], [/\bhoneypot\b/g, "hole"]];
  // their own cock, on a body without one (with a pussy: the clit; without: the crotch)
  const swapNoCock = (t, vulva) => t.replace(new RegExp(OWN_COCK.source, "gi"), (m, who, adj, part) => who+" "+(adj || "")+(/^balls$/i.test(part) ? (vulva ? "pussy" : "crotch") : (vulva ? "clit" : "crotch")));
  const SWAP_FLAT = [[/\btits\b/g, "chest"], [/\btit\b/g, "nipple"], [/\btitties\b/g, "chest"], [/\bbreasts\b/g, "chest"], [/\bbreast\b/g, "chest"], [/\budders\b/g, "chest"], [/\budder\b/g, "chest"], [/\bteats\b/g, "nipples"], [/\bteat\b/g, "nipple"], [/\bcleavage\b/g, "chest"]];
  const SWAP_FEMBOY = [[/\btits\b/g, "soft little chest"], [/\btitties\b/g, "soft little chest"], [/\bbreasts\b/g, "soft little chest"], [/\bbreast\b/g, "chest"], [/\budders\b/g, "puffy nipples"], [/\budder\b/g, "chest"], [/\bteats\b/g, "puffy nipples"], [/\bteat\b/g, "nipple"], [/\bcleavage\b/g, "chest"]];
  // (the farm girl stays the farm girl whoever she's talkin' about: "the farm boy brushes Rex" was her, Oct 26)
  const SWAP_NB = [[/\bgood girl\b/g, "good pet"], [/(?<!(?:farm|kennel|dairy|milk|pig|feed|stable|breeding|creamery) )\bgirl\b/g, "darlin'"], [/\bheifer\b/g, "beast"], [/\bbroodmare\b/g, "breeder"], [/\bmare\b/g, "breeder"]];
  const SWAP_MALE = [[/\bgood girl\b/g, "good boy"], [/(?<!(?:farm|kennel|dairy|milk|pig|feed|stable|breeding|creamery) )\bgirl\b/g, "boy"], [/\bheifer\b/g, "steer"], [/\bbroodmare\b/g, "stud"], [/\bmare\b/g, "stallion"]];
  function bodyWords(mn, text){
    try {
      const written = BODY_TAG.test(String(text));   // a tagged line was written for the body it's shown to: no swappin'
      let t = String(text).replace(BODY_TAG, "");
      if (written || !mn || !L || !L.people || !L.people[mn]) return t;
      if (!VULVA_WORDS.test(t) && !TITS_WORDS.test(t) && !OWN_COCK.test(t) && !GIRL_WORDS.test(t.replace(NPC_GIRL, ""))) return t;
      const b = bodyOf(mn);
      if (!b.cock) t = swapNoCock(t, b.vulva);   // (before the pussy swap: a clit put here stays a clit)
      if (!b.vulva) for (const [re, w] of SWAP_NO_VULVA) t = t.replace(re, w);
      if (!b.tits) for (const [re, w] of (b.g === "femboy" ? SWAP_FEMBOY : SWAP_FLAT)) t = t.replace(re, w);
      if (b.g === "male") for (const [re, w] of SWAP_MALE) t = t.replace(re, w);
      if (b.g === "nonbinary") for (const [re, w] of SWAP_NB) t = t.replace(re, w);
      return t;
    } catch(e){ return String(text); }
  }

  // one more sentence about the parts they do have, on about a third of a trap's beats from the second on
  function bodyTail(mn, kind, i){
    if (i < 2 || Math.random() >= CFG.BODY_TAIL_CHANCE) return "";
    const b = bodyOf(mn), own = BODY_TAILS[kind] || {}, pools = [];
    if (b.g === "femboy"){ if (own.fb) pools.push(own.fb); pools.push(BODY_TAILS.any.fb); }
    if (b.g === "futa"){ if (own.fu) pools.push(own.fu); pools.push(BODY_TAILS.any.fu); }
    if (b.cock && b.g !== "futa"){ if (own.c) pools.push(own.c, own.c); pools.push(BODY_TAILS.any.c); }
    if (b.vulva && b.g !== "futa"){ if (own.v) pools.push(own.v, own.v); pools.push(BODY_TAILS.any.v); }
    if (!pools.length) return "";
    const pool = pools[Math.floor(Math.random()*pools.length)];
    return " "+tFill("{c}"+pickFresh("body:"+kind+":"+b.g, pool), mn);   // (tagged so its words are left alone)
  }
  const BODY_TAILS = {
    any: {
      c: ["%n's cock is stood up hard against their belly, leakin', and nothin' on this farm is goin' to touch it.", "Their balls have drawn up tight. They're not allowed to do a thing about it.",
          "A long clear string swings from the tip of %n's cock every time they're jolted.", "%n's cock bobs, untouched, slappin' wet against their own stomach.",
          "Precum's runnin' down %n's shaft and drippin' off their sack into the straw.", "Their cock jerks in the air like it's lookin' for somethin' to be in. It isn't the one doin' the fuckin' today.",
          "%n's balls are heavy and achin', swingin' with every shove.", "Hard as a fence post and ignored: that's what a stud is worth here when it's their turn to be stock.",
          "%n's cock twitches and dribbles, spendin' itself a drop at a time on the floor.", "Every stroke knocks a little more out of %n's cock, wasted in the dirt."],
      v: ["%n's pussy is swollen and shinin', and their thighs are slick to the knee.", "Their clit's stood out hard and throbbin', beggin' for a touch it won't get.", "%n's cunt clenches on nothin', drippin' in long strings.",
          "The lips of %n's pussy are puffed up dark and wet, open like they're askin'.", "%n's slit is runnin' like a tap.", "Their pussy flutters and squeezes, tryin' to pull somethin' in.",
          "You could hear how wet %n is from the gate.", "%n's clit rubs on somethin' with every rock of their hips, and they whine.",
          "%n's pussy squelches with every jolt, wet enough to hear across the barn.", "Their thighs shake and their cunt runs, drippin' off their lips in strings.",
          "%n's clit is swollen and peekin' out, so tender the air alone makes them twitch."],
      fu: ["%n's cock is hard and their pussy's drippin' under it, and neither one is gettin' any mercy.", "Their cock slaps their belly while their cunt runs down their thighs: twice the need and no relief for either.",
           "%n leaks from the tip and from the pussy behind their balls, both at once.", "Cock jerkin', pussy clenchin', tits swingin': every part of %n wants somethin' different and gets none of it.",
           "%n's balls are tight up against a pussy that's gapin' for it.", "They could breed or be bred, and right now the farm's decided which.",
           "%n's cock bobs hard over a pussy that's soaked through, and they couldn't say which one aches worse.", "Their balls draw up tight against their wet slit, and both of 'em drip into the straw.",
           "%n's cock leaks down its own shaft while their cunt clenches on nothin' underneath.", "Every jolt slaps %n's cock on their belly and squeezes their pussy: twice the need, and none of it answered.",
           "The farm doesn't care which end of %n it's usin'. Both of 'em are drippin' anyway."],
      fb: ["%n's pretty little cock is stiff and pink and drippin', and nobody's lookin' at it. They're lookin' at the hole.", "Their soft thighs shake. Their cock dribbles on the floor between them, forgotten.",
           "%n's smooth little sack is drawn up tight under a cock that only ever gets to leak.", "A girlish whimper, a twitch, and %n's cock spits a thin clear thread it never earned.",
           "%n's cock is too small to matter here. It's their ass the farm has a use for.", "Their hips are wider than a boy's ought to be, and they're pushin' them back for more.",
           "%n's little cock bounces with every shove, stiff and pink and no use to anybody.", "A soft, girlish moan, and %n's cock dribbles on their own thighs.",
           "%n's smooth thighs are wet with their own leakin', and their hips keep pushin' back.", "Their little cock twitches in its own puddle while their ass gets all the attention.",
           "%n blushes all the way down their flat chest, and their cock leaks like it's proud of itself."],
    },
    injector: { c: ["The dose goes straight to %n's balls. They can feel them fill.", "%n's cock thickens while the plunger's still goin' down.",
                    "%n's cock throbs in time with the heartbeat the dose has set racin', and a bead swells at the tip.",
                    "Whatever was in that needle has %n's balls drawn up tight and heavy, achin' to empty.",
                    "%n's cock jerks once, hard, like the dose has got hold of it from the inside."],
                v: ["The warmth pools low and %n's pussy goes slick around nothin'.", "%n's clit swells while the plunger's still goin' down.",
                    "%n's pussy flutters as the dose spreads, clenchin' over and over on nothin' at all.",
                    "Whatever was in the needle has %n's clit fat and stiff, peekin' out and tinglin' with every breath.",
                    "%n's thighs go slick in a rush, the dose turnin' their pussy into a tap."] },
    milker:   { c: ["The sleeve swallows %n's cock to the root and starts to milk, slow, like strippin' a teat.", "%n's balls are cupped and squeezed in time, and the jar ticks fuller.", "It milks %n's cock like any other teat on the farm, and it doesn't care that they're a stud.",
                    "Every pull draws %n's cock longer and fatter in the sleeve, and the jar fills a thick white inch at a time.",
                    "%n's cock spits into the sleeve and the milker doesn't even pause, just keeps on pullin' for the next one."],
                v: ["Every pull on %n's nipples goes straight to their clit.", "%n's pussy drips in time with the pump.",
                    "%n's pussy clenches with every pull of the cups, wet and empty, like it wants milkin' too.",
                    "%n's clit is swollen and twitchin', and every hiss of the pump makes it jump.",
                    "%n's thighs are soaked by the time the jar's half full, and none of it's milk."],
                fb: ["The cup that takes %n's little cock is the smallest one on the rack, and it still gets every drop."] },
    breeder:  { c: ["It's %n's ass it wants. Their own cock just swings under them, droolin', while they're bred like a mare.", "Each shove squeezes a spurt out of %n's cock without a hand on it.",
                    "The machine cock grinds right over that spot inside %n, and their own cock dribbles a long string every time it does.",
                    "%n's balls slap the frame with every stroke, tight and full and no use to anybody.",
                    "%n's cock is pinned against the frame's padded bar, rubbed raw and leakin' with every shove."],
                v: ["It bottoms out in %n's cunt and grinds there, right against the mouth of their womb.", "%n's pussy is stretched white round the shaft.",
                    "%n's pussy squelches round the machine cock on every stroke, frothin' white at the rim.",
                    "The machine pistons in so steady that %n's pussy has stopped clenchin' and just takes it, loose and drippin'.",
                    "%n's clit gets dragged along the shaft with every stroke in and out, and it's swollen fat from it."] },
    gas:      { c: ["%n's cock is hard before they've finished breathin' in.", "Their balls ache with it. It wants out, and it's not gettin' out.",
                    "%n's cock bobs, flushed dark and leakin', every pink breath makin' it throb harder.",
                    "Precum strings from %n's cock in a long shiny thread, and the mist keeps it comin'.",
                    "%n's hips hump at the air, cock swingin', like the gas has told it there's somethin' to fuck."],
                v: ["%n's pussy is soaked through before they've finished breathin' in.", "Their clit's throbbin' like a second heartbeat.",
                    "%n's pussy has gone hot and puffy and open, drippin' slick down both thighs.",
                    "Every pink breath makes %n's cunt clench harder on nothin', achin' for somethin' to fill it.",
                    "%n's clit is swollen so fat it's peekin' out, and they'd grind it on anythin' they could reach."] },
    snare:    { c: ["The little machine buzzes up the underside of %n's cock, to the tip, and stops.", "%n's cock strains at the air, jumpin' every time the toy comes near.",
                    "The toy hums round %n's balls in slow circles, and wanders off just as their cock starts to jerk.",
                    "%n's cock is wet and red at the tip, teased so long it's drippin' a puddle at their feet.",
                    "Every time the toy touches %n's cock, the rope at their ankle snaps taut as they jump."],
                v: ["The toy circles %n's clit and never lands on it.", "%n's pussy gapes and drips, strung open.",
                    "The little toy buzzes along %n's lips, front to back, and lifts away before it ever gets to the good part.",
                    "%n's clit is stood up red and swollen from all the near misses.",
                    "%n's pussy is so wet from the teasin' it's drippin' all the way down to the rope round their ankle."] },
    spray:    { c: ["A rope of it lands across %n's own hard cock and they nearly go off from that alone.", "It's drippin' off %n's balls.",
                    "%n's cock is glazed white and drippin', and it's hard as a post under all of it.",
                    "The spray hits %n's balls warm and heavy, and their cock jerks with every splash.",
                    "%n can't tell any more what's drippin' off the tip of their cock: the spray's, or their own."],
                v: ["It runs down between %n's legs, hot, mixin' with their own.", "It's stringin' off %n's pussy lips.",
                    "A nozzle catches %n square between the legs, and the warm jet on their clit makes them yelp.",
                    "%n's pussy is plastered white, lips and all, and the spray keeps layin' on more.",
                    "The warm stuff runs in thick rivulets down into %n's pussy, and it clenches like it wants to keep it."] },
    clamp:    { c: ["Inside the steel, %n's cock is caged down small and somethin' licks the one bare inch of it.", "%n's balls hang out under the clamp, swollen and useless.",
                    "%n's cock swells against the inside of the clamp till it aches, and the steel doesn't give a hair.",
                    "A slow, clear drip falls from the clamp where %n's cock is leakin' inside it.",
                    "%n's balls draw up tight against the steel, so full and so stopped they throb."],
                v: ["Inside the steel, somethin' laps %n's clit and stops.", "%n's pussy is sealed up wet behind it.",
                    "Wet seeps out round the edges of the clamp, and %n's pussy behind it clenches and clenches on nothin'.",
                    "%n's clit throbs against the inside of the steel, swollen and trapped and so close.",
                    "Somethin' inside the clamp hums against %n's pussy, then goes still, then hums again, just short every time."] },
    pump:     { c: ["The pressure on %n's insides milks their cock from behind, and it oozes steady.", "%n's cock lies on top of a belly that's gettin' rounder under it.",
                    "Every pulse of the pump squeezes that spot inside %n, and their cock dribbles a fresh thread.",
                    "%n's balls are pressed tight under the swell of their belly, and their cock leaks over the top of it.",
                    "%n's cock throbs harder with every inch their belly grows, like it likes bein' crowded."],
                v: ["%n's pussy is squeezed tight by how full their gut is.", "The swell of it presses %n's clit against the rail.",
                    "%n's pussy drips steady under the round of their belly, clenchin' at every gurgle.",
                    "The fuller %n's belly gets, the tighter their pussy squeezes, achin' and empty.",
                    "%n's belly has grown so round it hides their pussy from them, and it's leakin' down their thighs out of sight."] },
    eggs:     { c: ["Each egg rolls over that spot inside %n and their cock spits.", "%n's balls are tight against a hole stuffed with eggs.",
                    "%n's cock bobs hard and drippin' every time another egg pops past their rim.",
                    "The eggs pack in behind %n's balls and press, and their cock leaks steady, untouched.",
                    "%n's cock jerks and spills a thin string as the post pushes the next one in."],
                v: ["Each egg stretches %n's cunt round and slips up into their womb.", "%n's pussy closes behind every one.",
                    "%n's pussy stretches wide round each smooth egg, holds it, and swallows it up with a wet little pop.",
                    "%n's clit throbs every time an egg pushes past it, and their lips are puffy and slick from the stretchin'.",
                    "Slick runs out of %n's pussy round the post, and the eggs inside click together when they clench."] },
    tentacle: { c: ["A thin one winds round %n's cock and balls and squeezes them like fruit.", "It milks %n's cock into the water while it stuffs their ass.", "One slips into the tip of %n's cock, and they wail.",
                    "%n's cock is wrapped in slick coils from root to tip, and they ripple up it like a fist that won't stop.",
                    "Little suckers latch onto %n's balls and pull, and their cock jerks in the cold water."],
                v: ["A thin one finds %n's clit and latches on.", "It's in %n's cunt to the womb and still pushin'.",
                    "%n's pussy is stretched round two tentacles at once, and they twist round each other inside.",
                    "The suckers on the one in %n's cunt pull at their walls on every slide, and %n shudders.",
                    "Slick and pond water run out of %n's pussy round the tentacle fillin' it."],
                fu: ["One takes %n's cock, one their cunt, one their ass, and it works all three to the same beat."] },
    wolves:   { c: ["The wolf-man reaches under and squeezes %n's balls till they yelp, and laughs.", "%n's cock sprays the straw when the knot goes in.",
                    "%n's cock flops and drips under them while the den takes turns on their ass.",
                    "Every knot that ties in %n's ass squeezes another dribble out of their cock.",
                    "A wolf-man's rough paw strokes %n's cock while another one's knotted in them, just to make them howl."],
                v: ["The knot pops into %n's cunt and their eyes roll.", "%n's pussy is tied shut round a wolf.",
                    "%n's pussy is so full of wolf cum it gushes every time a knot slips free.",
                    "%n's cunt is swollen tight round the knot, and they're stuck there howlin' till it goes down.",
                    "%n's pussy barely gets a breath empty before the next wolf in line shoves in and ties."] },
    stallion: { c: ["%n's own cock looks like a toy beside what's in them.", "The stallion's so deep it's pushin' the cum out of %n's cock.",
                    "%n's belly bulges with every stroke, and their own cock bobs on top of the bulge, drippin'.",
                    "The stallion's flare drags over that spot inside %n's ass, and their cock spurts all on its own.",
                    "%n's balls are mashed against the stallion's huge shaft every time it buries itself."],
                v: ["%n's pussy is stretched round a cock as thick as their arm.", "The stallion's against the back of %n's womb and still has length to spare.",
                    "%n's pussy is stretched so wide round the stallion that their lips have gone thin and pale.",
                    "The flare of the stallion's cock locks snug in %n's cunt and pumps it full.",
                    "Stallion cum's pourin' out of %n's pussy round the shaft, and there's still more comin'."] },
    bull:     { c: ["The bull-man's fist closes round %n's cock and milks it like a teat with every rut.", "%n's cum goes in the pail with the rest.",
                    "The bull-man's thumb works the head of %n's cock like strippin' the last out of a teat.",
                    "%n's balls are squeezed in a big rough palm in time with every rut, and the pail ticks fuller.",
                    "%n's cock spurts into the pail under them, and the bull-man snorts, pleased, and keeps goin'."],
                v: ["The bull-man bottoms out in %n's cunt on every stroke.", "%n's pussy's frothin' round the bull-man's cock.",
                    "%n's pussy squeezes the bull-man's cock every time a milkin' pull tugs at their nipples.",
                    "The bull-man ruts so deep and heavy that %n's pussy gives a wet slap on every stroke.",
                    "Bull cum runs out of %n's pussy and down into the milk pail, and nobody bothers sortin' it."] },
    warren:   { c: ["One of the bucks is rubbin' against %n's cock while another's in them.", "%n's cock is smeared with rabbit cum.",
                    "%n's cock bounces with every quick little thrust, and the bucks don't let it rest a second.",
                    "The bucks take %n's ass one after another, so quick their cock never stops drippin'.",
                    "A buck noses at %n's balls between turns, twitchy and curious, and %n's cock jumps."],
                v: ["%n's cunt never has a moment empty.", "It's bubblin' out of %n's pussy.",
                    "%n's pussy is so full of rabbit cum it squelches every time another quick buck hops on.",
                    "The bucks fuck %n's pussy fast as a heartbeat, one, two, done, and the next is already in.",
                    "%n's clit gets battered by quick little hips, over and over, till it's throbbin' raw."] },
    boar:     { c: ["%n's cock is ground into the mud under them.", "The boar-man's weight squeezes %n's cum out into the wallow.",
                    "The boar-man's corkscrew screws deep into %n's ass, and their cock spills a string in the mud.",
                    "%n's balls are caked in mud and slappin' with every grunt from behind.",
                    "%n's cock is so muddy nobody could tell it's leakin', except for how it jerks."],
                v: ["The boar-man's corkscrew is locked in the mouth of %n's womb.", "%n's cunt is plugged with hog.",
                    "The corkscrew twists into %n's pussy and locks, and they're tied in the mud for the long haul.",
                    "Hog cum fills %n's pussy so full it bubbles out round the corkscrew, warm into the wallow.",
                    "%n's pussy is slick with mud and cum both, and the boar-man doesn't care which."] },
    toms:     { c: ["A rough tongue drags up %n's balls.", "The barbs make %n's cock jump every time a tom pulls back.",
                    "%n's cock is stiff and achin' with the heat the barbs left, and a tom bats at it with a paw.",
                    "Each rake of the barbs inside %n's ass makes their cock spit.",
                    "The second tom licks %n's cock with a sandpaper tongue while the first one's in them."],
                v: ["The barbs rake %n's cunt comin' out.", "%n's pussy clamps on the tom, and the tom yowls.",
                    "The barbs drag at %n's pussy on every pull and leave it burnin' hot and needy.",
                    "A rough tom tongue laps %n's clit while the other tom's still in them.",
                    "%n's pussy is throbbin' from the barbs, swollen fat and drippin', and it wants more."] },
    drake:    { c: ["A claw-tip traces %n's cock, careful, curious.", "%n's cock is pinned under a scaled belly.",
                    "Every ridge of the drake-man's cock rolls over that spot in %n's ass, and their own cock spurts.",
                    "%n's balls are hot against the drake-man's scales, and their cock leaks on the nest.",
                    "The drake-man's tail curls round %n's cock and squeezes, slow, like coils of warm rope."],
                v: ["Every ridge pops through %n's pussy lips.", "The drake-man's seed is hot enough in %n's womb to feel.",
                    "%n's pussy is stretched round the drake-man's ridged cock, every bump catchin' at the rim.",
                    "Dragon cum runs out of %n's pussy, so hot the nest steams under them.",
                    "%n's clit grinds against hard scales with every stroke, and they cry out on the nest."] },
    naga:     { c: ["A coil closes round %n's cock and ripples.", "%n's cock is wrung by the coils in time with the thrusts.",
                    "The naga's coils squeeze %n's balls tight and loose, tight and loose, like workin' a pump.",
                    "%n's cock is trapped between two scaly coils and rubbed with every ripple.",
                    "%n's cock spurts against the naga's belly scales, and the coils just squeeze tighter."],
                v: ["One in %n's cunt, one in their ass, pressed together through the wall.", "%n's pussy is stuffed and squeezed at once.",
                    "The naga's coils squeeze %n's hips so tight their pussy clenches round what's in it.",
                    "%n's pussy is stretched round one of the naga's cocks while the coils hold their legs spread wide.",
                    "A coil slides across %n's clit as it tightens, scales catchin' just right."] },
    kennel:   { c: ["%n's cock drips on the kennel floor like a dog's in rut.", "The mastiff knots %n's ass and their cock empties itself in the straw.",
                    "%n's cock bobs and drips under them while they're mounted like a bitch in the kennel.",
                    "The mastiff's knot swells in %n's ass and presses so hard on that spot their cock spurts.",
                    "%n's balls slap against the kennel floor with every thrust, and the mastiff doesn't slow."],
                v: ["%n's empty pussy drools while the mastiff's tied in their ass.", "%n's cunt is left wantin', which is part of the trainin'.",
                    "%n's pussy clenches on nothin' every time the mastiff's knot tugs at their ass.",
                    "%n's pussy drips onto the kennel boards, ignored, while the mastiff trains their ass.",
                    "%n's clit is swollen and achin', and the mastiff's balls slap right against it with every thrust."] },
    hive:     { c: ["Honey runs down %n's cock and the workers lick it off.", "%n's cock is glazed and twitchin'.",
                    "The queen's layin' tube presses on that spot in %n's ass, and their cock drools a thick string.",
                    "Workers buzz round %n's balls, sticky with honey, and every tickle makes their cock jump.",
                    "%n's cock is so sticky with honey it glues to their belly, and peels away every time it twitches."],
                v: ["Honey's runnin' into %n's pussy and they can feel it tingle.", "%n's cunt is sticky-sweet and empty.",
                    "The queen's layin' tube slides deep into %n's pussy, and they feel every soft egg slip in.",
                    "A worker's tiny legs crawl over %n's clit, sticky with honey, and %n squeals.",
                    "%n's pussy is sealed up with sweet wax round the eggs, and it throbs."] },
    goat:     { c: ["%n's cock stands up hard between their knees while they gag.", "%n is rubbin' themself on their own heel.",
                    "%n's cock drips on the ground between their knees every time the billy shoves into their throat.",
                    "%n's balls are drawn up tight, and their cock bobs with every gag.",
                    "Nobody's touchin' %n's cock, and it's leakin' a puddle anyway from bein' throat-fucked."],
                v: ["%n's pussy drips on the ground between their knees while they gag.", "%n's hand has gone between their legs without askin'.",
                    "%n's pussy clenches every time the billy hits the back of their throat.",
                    "%n's thighs are slick and shakin', and their pussy's achin' for somethin' the billy isn't givin' it.",
                    "%n's clit is throbbin' and nobody's anywhere near it: all the billy wants is their mouth."] },
    sow:      { c: ["The matron's big hand works %n's cock slow while breedin' them, like milkin' a runt.", "%n's cock spills in the matron's palm, and it gets wiped on their belly like scraps on an apron.",
                    "%n's balls are rolled in the matron's rough palm while they're bred, slow and fond.",
                    "%n's cock leaks against the matron's soft belly with every deep, heavy stroke.",
                    "The matron pats %n's cock like a good runt's, and it dribbles for the attention."],
                v: ["The matron's deep in %n's cunt and takin' all the time in the world.", "%n's pussy grips the matron's cock, and the matron chuckles low.",
                    "The matron breeds %n's pussy slow and heavy, apron hiked, every stroke a warm, full push.",
                    "%n's pussy is full of the matron's thick cum, and it's oozin' out round every stroke.",
                    "%n's clit rubs against the matron's soft belly with every thrust."] },
    suit:     { c: ["The latex has closed over %n's cock in a tight sleeve, and it's squeezin'.", "It strokes %n's cock from inside its own skin.",
                    "The suit's latex squeezes round %n's balls and kneads them like bread dough.",
                    "%n's cock is sheathed glossy and tight, and the suit milks it in slow ripples.",
                    "Somethin' in the suit's sleeve flutters against the tip of %n's cock, and they whimper."],
                v: ["The latex has pushed up into %n's pussy and moulded itself there.", "It's suckin' on %n's clit from inside.",
                    "The suit's latex swells inside %n's pussy, fillin' it snug, then thins, then swells again.",
                    "%n's clit is sealed under a glossy bubble of latex that pulses on it.",
                    "The suit has found every fold of %n's pussy and slicked itself into each one."] },
    slime:    { c: ["Slime oozes down %n's cock and crawls into the tip.", "It's coated %n's balls and it's kneadin' them.",
                    "%n's cock is wrapped in cool green goo that wobbles and strokes it all on its own.",
                    "Slime bubbles round %n's cock, and every pop makes it jerk.",
                    "%n's cock spits into the slime and the slime swallows it, glowin' a little greener."],
                v: ["Slime crawls up into %n's pussy and settles in.", "It's wrapped %n's clit and it's pulsin'.",
                    "%n's pussy is stuffed with cool, wobblin' slime that shifts and stretches them from the inside.",
                    "The slime suckles at %n's clit with a soft wet pop, over and over.",
                    "Green goo drips out of %n's pussy, thick and slow, and crawls right back in."] },
    vines:    { c: ["A tendril coils %n's cock, tip to root, and tightens.", "A thin vine has threaded itself round %n's balls.",
                    "The pollen has %n's cock hard and drippin', and a curious tendril laps up every drop.",
                    "A vine as thick as a wrist works %n's ass while a thin one strokes their cock.",
                    "Leaves rustle against %n's balls, and their cock jerks at the tickle."],
                v: ["A vine as thick as a wrist is planted in %n's cunt.", "A tendril's teasin' %n's clit while the big one works.",
                    "A seed pod swells inside %n's pussy, and the vine pushes it deeper.",
                    "%n's pussy is stuffed with knotty green vine, slick with sap and their own wet.",
                    "Pollen dusts %n's swollen lips gold and makes their pussy throb with heat."] },
    cups:     { c: ["%n's cock twitches every time the cups pull.", "%n's chest is drawn up into the glass, nipples stretchin'.",
                    "Every pull of the cups sends a jolt down to %n's balls, and their cock drips in answer.",
                    "%n's cock is hard and bobbin' and nobody's lookin' at it: all the fuss is up top.",
                    "%n's cock throbs every time the cups suck their nipples long, like it's on the same line."],
                v: ["Every pull on %n's nipples makes their pussy clench.", "%n's nipples are swellin' fat in the glass.",
                    "%n's clit throbs in time with the cups, one pull, one throb.",
                    "%n's pussy drips steady down their thighs while the cups suck and swell them.",
                    "%n's pussy gets wetter with every pull of the glass, and nothin's touchin' it."] },
    weights:  { c: ["The sleeve drains %n's cock dry and keeps goin'.", "%n's balls ache, empty, and already fillin'.",
                    "%n's balls hang heavier by the minute, swellin' to a new size in the weighin' cradle.",
                    "The sleeve pulls %n's cock long and squeezes the root till another load comes up.",
                    "%n's cock spits into the sleeve, and the scale under their balls ticks up anyway."] },
  };
  if (W.__FARMHAND_TEST__) Object.assign(W, { __lineFits: (line, b) => tagsFit(line, b) && wordsFit(line, b) });
