  /* WHAT'S IN THIS FILE (11p-drone-visits.js)
     DRONES MEETIN' THEIR QUOTAS (Dec 25, Laynie: "improve ... the drones ability to meet quota's and such"). A drone
     only made its quota when somebody happened by to use it, so a quiet farm left it short every shift, and owin' for it.
     • THE FARM'S OWN: a sex drone, a nugget open on display or a breedin' drone that's behind its quota and has stood
       unused six minutes gets a visit from one of the farm's own: a hand off the night shift, the feed merchant, the
       vet's apprentice, a trucker waitin' on a load. A few beats in a hole its own limits leave open, and a load where it
       counts: held, tallied, on its quota and its hourly report. A breedin' drone's visitor breeds it, and a load in a
       womb that's breedable and fertile can take, like a stranger's at the stalls.
     • Real people come first: a visit waits while the drone's on any job, and steps aside if somebody wants it.
     • Its limits, little space, ?quiet, the safeword and clockin' off all stop it. One visit every nine minutes at most,
       and only while it's behind (11n-drone-dairy.js quotaBehind: past the farm's pace of one use a quarter hour).
  */
  const FC = { IDLE_MS: 6 * 60000, GAP_MS: 9 * 60000, BEAT_MS: [16000, 24000], ML: [90, 220], BREED_ML: [160, 320] };
  // who comes (no commas: the long one sits right before a verb), and what they're called after
  const FC_VISITORS = [
    ["a farmhand off the night shift in muddy boots", "the farmhand"],
    ["the feed merchant waitin' on an order to be loaded", "the feed merchant"],
    ["the vet's apprentice done with the rounds early", "the apprentice"],
    ["a trucker in for a load of hay with time to kill", "the trucker"],
    ["one of the stable hands with sleeves rolled to the elbow", "the stable hand"],
    ["a buyer from the next county over", "the buyer"],
    ["the farrier still smellin' of the forge", "the farrier"],
    ["a regular from town who knows every drone by its number", "the regular"],
    ["the milk inspector with a clipboard under one arm", "the inspector"],
    ["a delivery driver with the engine still runnin' outside", "the driver"],
  ];
  const FC_LINES = {
    arrive: [
      "%w wanders up to %u, reads the quota on its screen and laughs. Behind already. That's easy fixed.",
      "%w stops by %u on the way through, sees the count on its screen and tuts. Can't have the farm's stock fallin' short.",
      "Nobody's been near %u in a while, so the farm sends somebody: %w, who looks it over like a tool that needs usin'.",
      "%w was told there's a drone short of its quota out here. %u it is, then. A hand on the back of its neck, and that's hello.",
      "%w doesn't ask. Drones don't get asked. A pat on %u's flank, a look at the number on its screen, and a belt comin' undone.",
      "The farm doesn't leave its stock idle. %w comes over to %u with the look of somebody sent to do a job, and plannin' to enjoy it.",
      "%w finds %u standin' at its post with nothin' in it and a quota half empty. That won't do. Not on this farm.",
      "%w has heard the drones out here say thank you after. %u is about to find out whether that's true.",
    ],
    arriveNugget: [
      "%w raps on the glass of %u's case, finds it open, and climbs right in. Visitin' hours are visitin' hours.",
      "%w reads %u's placard, reads its count, and decides it's been on display empty far too long.",
      "The case is open and the nugget inside is short of its count. %w rolls up a sleeve and reaches in for %u.",
      "%w presses close to the glass where %u is kept, looks it over like somethin' on a shelf, and opens the lid.",
    ],
    arriveBreed: [
      "%w is sent out to %u with one job: cover it. Breedin' drones that don't get bred don't meet their numbers.",
      "%w looks %u over the way a stockman looks at a heifer that's been passed over, then gets in behind it.",
      "Covers are what %u is counted on, and it's had none in a while. %w is here to put one in it.",
      "%w checks the board: %u, a breedin' drone, short of its covers. The farm sent the right one.",
    ],
    mouth: [
      "%w takes %u by the jaw and feeds it in slow, a hand on the back of its head so it can't pull off.",
      "%u's mouth is opened with a thumb and used like what it is: a hole on the farm, warm and wet and kept for this.",
      "%w fucks %u's throat in long, patient strokes, watchin' its eyes water over the edge of its screen.",
      "%u is held down by the hair and made to take it to the root, again and again, drool runnin' off its chin.",
      "%w sets the pace and %u keeps it, lips stretched, throat workin', the count on its screen waitin' to tick.",
      "Wet noises come from %u, steady as a pump, while %w grips its head with both hands and uses its mouth.",
    ],
    vulva: [
      "%w bends %u over and pushes into its pussy in one long shove, and it takes it with a shiver.",
      "%u is spread and filled, %w's hands on its hips holdin' it still for the next stroke, and the next.",
      "%w fucks %u's pussy hard and slow, makin' it feel every inch, the wet slap of it carryin' across the barn.",
      "%u's pussy is used like it was built for it, %w grunting low, the drone's knees goin' weak under it.",
      "%w drives into %u deep and steady, and the drone's pussy clutches at every stroke like it's beggin' to be counted.",
      "%u is held open and fucked, its pussy drippin' down its thighs, %w in no hurry at all.",
    ],
    butt: [
      "%w spits, lines up, and works into %u's ass inch by inch until it's buried to the hilt.",
      "%u's ass is taken slow at first, then hard, %w's grip bruisin' its hips while it's fucked against the post.",
      "%w uses %u's ass like a farm tool, steady, practical and deep, and the drone shakes on every stroke.",
      "%u is bent double and its ass fucked in long pulls, the wet sounds loud in the quiet barn.",
      "%w holds %u by the hips and fucks its ass hard enough to rock it on its feet, again and again.",
      "%u's tight hole gives under %w, stretched and stuffed, and the drone can only take it and wait to be counted.",
    ],
    finishMouth: [
      "%w holds %u's head down and empties into its throat. It swallows every drop, and the count on its screen ticks up.",
      "A grunt, a hand fisted in %u's hair, and %ml goes down its throat. The quota ticks. %w wipes off on its cheek.",
      "%u's mouth is filled until it spills, and it swallows what it can while the farm marks one more use against its number.",
      "%w finishes on %u's tongue and makes it hold it there a moment before it swallows. One more on the count.",
    ],
    finishHole: [
      "%w buries deep and floods %u, %ml pumped into it and held there. The screen ticks. One more on the quota.",
      "With a last hard stroke %w empties into %u, warm and thick, and leaves it drippin' at its post. Counted.",
      "%u is filled to the brim, %ml of it, and %w pulls out to watch it leak. The farm marks the use.",
      "%w finishes inside and stays a moment, makin' sure %u keeps every drop. The quota on its screen ticks over.",
      "%w grunts and spills deep in %u, %ml of it, then gives the drone's flank a pat like a job well done.",
    ],
    finishBreed: [
      "%w breeds %u deep, %ml pumped in and held. A cover, logged. Whether it takes is up to the drone's own body now.",
      "%u is bred proper: %w spills in it, ties it off with a hand on its belly, and lets it drip. One cover on the count.",
      "%w finishes buried in %u and holds there, makin' sure the seed stays where it can do some good. Covered, and counted.",
      "%ml of seed goes into %u, and %w pats its belly on the way out. Breedin' drones are meant to be bred.",
    ],
    stepAside: [
      "%w steps back from %u: somebody else wants the drone, and real users come first.",
      "%w gives %u a last pat and leaves it for whoever's just walked up.",
      "Somebody's come for %u, so %w buckles up and wanders off, the job half done.",
    ],
  };
  const fcRand = (a) => a[0] + Math.random() * (a[1] - a[0]);
  const fcPick = (a) => a[Math.floor(Math.random() * a.length)];
  // the lines: who the visitor is, the drone's unit, how much, fitted to the drone's body like any farm line
  // (the visitor's capital only where a sentence starts)
  function fcLine(d, key, w, extra){
    const t = pickFor(d.mn, "fc:" + key, FC_LINES[key]), W0 = w.charAt(0).toUpperCase() + w.slice(1);
    return tFill(String(t).replace(/(^|[.!?]["']?\s+)%w/g, (m, p) => p + W0).replace(/%w/g, w).replace(/%u/g, droneUnitName(d.unit)), d.mn, extra || {});
  }
  // why not now (empty: go ahead)
  function farmCallWhyNot(d, now){
    if (!quotaKind(d)) return "no quota";
    if (!inRoom() || !charFor(d.mn) || !onMap(d.mn)) return "away";
    if (d.job || d.fc) return "busy";
    if (quietNow(d.mn)) return "quiet";
    if (!quotaBehind(d, now)) return "not behind";
    if (now - (d.lastUseAt || d.since || now) < FC.IDLE_MS) return "used lately";
    if (now < (d.fcNext || 0)) return "visited lately";
    if (d.type === "nugget" && !(d.cased && nuggetOpen(d))) return "case shut";
    if (!fcHoles(d).length) return "limits";
    return "";
  }
  function fcHoles(d){ return sexHoles(d.mn).filter(h => !holeBlocked(d.mn, h)); }
  // a breedin' drone is bred where it can take, if it can; anybody else, any hole its limits leave
  function fcHole(d){
    const open = fcHoles(d), r = rec(d.mn) || {};
    if (d.type === "breeding"){
      const womb = open.find(h => h !== "mouth" && canCatchIn(d.mn, h));
      if (womb && r.breedable && r.fertile && !limitBlocks(d.mn, "breed")) return womb;
      const below = open.filter(h => h !== "mouth"); if (below.length) return fcPick(below);
    }
    if (d.type === "nugget") return caseHole(d.mn) || open[0];
    return fcPick(open);
  }
  // every 5 s for each drone on shift (dairyTick, 11n-drone-dairy.js)
  function farmCallTick(d, now){
    if (farmCallWhyNot(d, now)) return false;
    const [who, short] = fcPick(FC_VISITORS), hole = fcHole(d);
    if (!hole) return false;
    d.fc = { who, short, hole, i: 0, n: 2 + (Math.random() < 0.5 ? 1 : 0), at: now };
    d.fcNext = now + FC.GAP_MS;
    droneBusy(d.mn, true, "the farm's own");
    audit(CFG.BOT_MEMBER, "DRONE_FARMCALL", d.mn + " " + hole);
    emote("🚜 " + fcLine(d, d.type === "nugget" ? "arriveNugget" : d.type === "breeding" ? "arriveBreed" : "arrive", who), d.mn);
    later(() => fcStep(d), fcRand(FC.BEAT_MS));
    return true;
  }
  function fcStill(d){ return dronesNow().get(d.mn) === d && d.fc && charFor(d.mn) && onMap(d.mn) && !quietNow(d.mn) && !holeBlocked(d.mn, d.fc.hole); }
  function fcEnd(d){ d.fc = null; droneBusy(d.mn, false); }
  // the safeword (dairySafe, 11n-drone-dairy.js): the visitor goes at once, and nobody's sent for an hour
  function farmCallSafe(mn){ const d = dronesNow().get(mn); if (!d) return; if (d.fc) fcEnd(d); d.fcNext = Date.now() + 60 * 60000; }
  function fcStep(d){
    try {
      if (!d.fc) return;
      if (!fcStill(d)){ fcEnd(d); return; }
      const f = d.fc;
      if (d.job){ emote("🚜 " + fcLine(d, "stepAside", f.short), d.mn); fcEnd(d); return; }   // (somebody real wants it)
      if (f.i < f.n){
        emote("🚜 " + fcLine(d, f.hole, f.short), d.mn);
        f.i++;
        face(d.mn, "heat", 30);
        later(() => fcStep(d), fcRand(FC.BEAT_MS));
        return;
      }
      fcFinish(d);
    } catch(e){ warn("drone farm call:", e); fcEnd(d); }
  }
  function fcFinish(d){
    const f = d.fc, mn = d.mn, r = rec(mn), breed = d.type === "breeding";
    const kept = trapFill(mn, f.hole, fcRand(breed ? FC.BREED_ML : FC.ML), CFG.TRAP_OVERFULL);
    let took = null;
    if (f.hole !== "mouth" && canCatchIn(mn, f.hole) && r && r.breedable && r.fertile && !limitBlocks(mn, "breed")){
      const p = prodOf(mn); if (p) p.lastFill = { at: Date.now(), stud: ANON_STUD, ml: kept, hole: f.hole };
      took = rollConception(mn, ANON_STUD, kept, undefined, f.hole);
      if (took === "new") later(() => tell(mn, "🍼 Somethin' warm and heavy settles low in your belly, unit. The farm's own visitor took. (?stats shows it)"), 20000);
    }
    if (f.hole !== "mouth") try { addonsEmit("bred", ANON_STUD, mn, f.hole, kept, took); } catch(e){ warn("farm call bred:", e); }   // breedin' season counts it (a stranger's: no stud gets the credit)
    const key = f.hole === "mouth" ? "finishMouth" : breed ? "finishBreed" : "finishHole";
    emote("🚜 " + fcLine(d, key, f.short, { ml: ml(kept) }), mn);
    face(mn, f.hole === "mouth" ? "afterglow" : "bred", 45); sound(mn, "wet");
    if (d.type === "nugget" && f.hole !== "mouth") try { nuggetFilled(mn); } catch(e){ /* fine */ }
    fcEnd(d);
    saveLedger();
    tally(mn);   // a use like any other: tally marks, the hourly report, the quota (droneCount "uses", 11f-drone-shift.js)
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __farmCall: (mn) => { const d = dronesNow().get(mn); return d ? farmCallWhyNot(d, Date.now()) || (farmCallTick(d, Date.now()) ? "called" : "no") : "no drone"; },
    __farmCallStep: (mn) => { const d = dronesNow().get(mn); if (d) fcStep(d); }, __farmCallLines: () => FC_LINES,
    __carriedFull: (mn) => carriedFull(mn), __sireTold: (mn, s, c, how) => sireTold(mn, s, c, how), __tookLines: () => TOOK_LINES });
