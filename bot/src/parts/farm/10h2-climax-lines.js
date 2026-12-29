  /* WHAT'S IN THIS FILE (10h2-climax-lines.js)
     The words for a climax (10h-body.js): how somebody comes apart, what their milk does, what a stud spills when
     it lands nowhere, and a ruined one. (Dec 29, read off a day's room log: one fixed line opened every climax,
     ninety-odd times in a day for one busy cow, sixty of them word for word. Now they're pools.)
     Milk lines say teats and udders; emote() swaps them for a flat chest. The "low" milk lines all say "last"
     and the full ones never do (the tests tell a brimmin' udder from an empty one by it).
  */
  const CLIMAX_OPEN = [
    "%n comes apart, gasping and shaking",
    "%n's whole body locks up tight, then lets go all at once",
    "%n cries out and shudders right through it, toes curlin'",
    "It hits %n hard, and they shake clear down to their toes",
    "%n tips over the edge with a noise they'll blush about later",
    "%n's knees go out from under them as it rolls through",
    "%n clenches and shudders, gaspin', over and over",
    "%n goes stiff as a board, mouth hangin' open, and then melts",
    "A long, helpless moan, and %n's comin', shakin' all over",
    "%n squirms and sobs through one that just won't quit",
    "%n's back bows, and they come with a wail the whole barn hears",
    "%n pants and trembles as it crashes over them",
    "Every muscle in %n pulls tight, and then they're shakin' through it",
    "%n comes hard and keeps on comin', twitchin' through every aftershock",
    "%n's eyes roll back and they come undone, quiverin'",
    "%n peaks with a broken little cry and goes limp",
    "%n bucks and moans, lost in it for a long, shakin' moment",
    "%n can't hold it another second, and they come, gaspin' and jerkin'",
    "%n whimpers, shudders, and comes with their whole body",
    "%n's breath catches, their toes curl, and then it takes them"
  ];
  const CLIMAX_MILK = {
    pump: [
      "milk gushes down the pump's lines with every spasm",
      "their udder empties in hard, hot pulses, and the pump's lines run white with milk",
      "milk surges up into the pump with every throb, faster than it can carry it off",
      "the cups pull, and milk pours out of them in long, hot spurts with every clench",
      "milk floods the pump's lines, pulse after pulse, till the jar's foamin'"
    ],
    pumpLow: [
      "the last of the milk in their udder spurts down the pump's lines with every spasm",
      "the pump wrings the last thin spurts of milk out of them",
      "the last few drops of milk dribble down the pump's lines"
    ],
    teats: [
      "milk spurts from both teats as they shake",
      "milk sprays from their teats in hot little jets",
      "their udder lets down all at once, and milk runs everywhere",
      "milk streams down their front with every pulse",
      "both teats squirt milk across the boards, again and again"
    ],
    teatsLow: [
      "a few last drops bead and spurt from both teats as they shake",
      "the last few drops of milk bead on their nipples and drip",
      "their teats dribble out the last of their milk"
    ]
  };
  const CLIMAX_SEED = [
    "their cock pulses out %ml of wasted seed",
    "their cock jerks and spills %ml onto the boards, wasted",
    "%ml of seed spurts out of them with nowhere to go",
    "their cock throbs out %ml, and not a drop of it lands anywhere useful",
    "their balls pull tight and %ml of seed splashes down, wasted",
    "their cock twitches out %ml in thick ropes that nobody catches"
  ];
  const CLIMAX_RUIN = [
    "%n whimpers as it slips away, ruined and leaking, nowhere near enough.",
    "%n's release fizzles out into a sad, twitching dribble. Ruined.",
    "%n sags with a frustrated whine. So close, and nothin' to show for it.",
    "%n gets right to the brink, and it just leaks away. Ruined, and achin' worse than before.",
    "%n's hips stutter, and all that build-up dribbles out to nothin'. Ruined.",
    "%n lets out a sob as it fizzles. Not even close to enough.",
    "It slips right out from under %n, a twitch and a trickle and nothin' else. Ruined.",
    "%n's whole body begs for it, and gets a dribble. A ruined, achin' dribble."
  ];
  const climaxRe = (t, hole) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(new RegExp(hole, "g"), ".+?"), "i");
  function climaxOpen(n){ return pickFresh("climaxOpen", CLIMAX_OPEN).replace(/%n/g, n); }
  function climaxMilk(pump, low, amt){
    const k = (pump ? "pump" : "teats") + (low ? "Low" : "");
    const l = pickFresh("climax_" + k, CLIMAX_MILK[k]);
    return pump ? l + " (+" + amt + " in the tank)" : l;
  }
  function climaxSeed(amt){ return pickFresh("climaxSeed", CLIMAX_SEED).replace(/%ml/g, amt); }
  function climaxRuin(n){ return pickFresh("ruin", CLIMAX_RUIN).replace(/%n/g, n); }
  if (W.__FARMHAND_TEST__) Object.assign(W, {
    __CLIMAX: { open: CLIMAX_OPEN, milk: CLIMAX_MILK, seed: CLIMAX_SEED, ruin: CLIMAX_RUIN },
    __climaxLine: s => CLIMAX_OPEN.some(t => climaxRe(t, "%n").test(String(s))),
    __climaxSeedLine: s => CLIMAX_SEED.some(t => climaxRe(t, "%ml").test(String(s)))
  });
