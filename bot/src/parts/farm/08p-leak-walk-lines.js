  /* WHAT'S IN THIS FILE (08p-leak-walk-lines.js)
     The words for what a full body does on its own (08-production.js): a loose hole lettin' a load back out, a belly
     sloshin' as they walk, a full udder swingin'. (Dec 29, read off a day's room log: the leak was one fixed line and
     the walks two or three, and the same ones came round again and again.)
     %n is them, %h the hole ("cavernous ass"), %ml how much, %s whose ("Rex's", "somebody's").
  */
  const LEAK_LINES = [
    "%n's %h just can't hold it: %ml of %s seed dribbles down their thighs.",
    "A slow white trickle runs out of %n's %h and down the backs of their legs: %ml of %s seed, comin' back out.",
    "%n clenches, too late. %ml of %s seed slips out of their %h and drips onto the boards.",
    "%n's %h gives up a little more of what it's holdin': %ml of %s load, warm and slow down their thigh.",
    "There's a wet little sound, and %n goes pink: their %h has let %ml of %s seed out to run down their legs.",
    "%n shifts their weight and feels it go: %ml of %s seed, oozin' out of their %h."
  ];
  const SLOSH_LINES = [
    "%n waddles along, belly round and tight, and you can hear every step slosh with %s seed.",
    "Every step makes %n's swollen belly wobble and gurgle. A little dribble escapes down their thighs.",
    "%n moves real careful, one hand on that sloshin' belly, cheeks pink.",
    "%n's belly sways heavy in front of them with every step, and it gurgles loud enough for the next stall to hear.",
    "%n has to stop and hold their belly halfway across the yard, it's that full of %s seed.",
    "Somethin' warm runs down %n's leg as they walk. Their belly's too full to keep it all in."
  ];
  const MILKY_WALK_LINES = [
    "%n's heavy, milk-swollen udder bounces and sways with every step. A drop beads at each nipple.",
    "%n tries to walk without jigglin' those full, achin' breasts, and fails completely.",
    "%n's udder hangs heavy and tight, and every step squeezes a fresh drip from their nipples.",
    "%n walks slow and careful, arms crossed under their swollen chest, and the milk still beads through.",
    "Milk drips steady off %n's nipples as they cross the yard, leavin' a little trail in the dust."
  ];
  const whoseSeed = stud => stud ? plainName(stud) + "'s" : "somebody's";
  function leakLine(mn, hole, out, stud){
    return pickFresh("leak", LEAK_LINES).replace(/%n/g, plainName(mn)).replace(/%h/g, hole).replace(/%ml/g, ml(out)).replace(/%s/g, whoseSeed(stud));
  }
  function sloshLine(n, stud){ return pickFresh("slosh", SLOSH_LINES).replace(/%n/g, n).replace(/%s/g, whoseSeed(stud)); }
  function milkyWalkLine(n){ return pickFresh("milkyWalk", MILKY_WALK_LINES).replace(/%n/g, n); }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __LEAK_WALK: { leak: LEAK_LINES, slosh: SLOSH_LINES, milky: MILKY_WALK_LINES } });
