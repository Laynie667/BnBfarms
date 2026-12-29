  /* WHAT'S IN THIS FILE (11e-nugget.js)
     DRONES, STEP 4 (Dec 8): the breedin' nugget on display. 11b-drones.js knows who's on shift and walks them to their
     post; this is what happens to a nugget once it's there.

     Laynie, Dec 8: "breeding nugget drones: limb teleporter, kept in a display case, pumped full of drugs and seed", then
     "if the teleporter goes on first, that would be good ~ and I think the case could maintain a steady supply of cum from
     the farms strangers and creatures too if the jar stock is empty", "the important part is that nuggets have no limbs",
     and "nuggets have no cap on how many they can carry".
     • THE CASE: once the nugget's at its post (the doll display), its Companion closes the game's display case over it
       (drone {do: "case"}), Echo's device on underneath; the Companion draws it limbless for everybody (nuggetcut.js).
     • THE DRIP keeps it topped up while it's in the case: fertility, a bigger litter, heat, need, and milk if it makes any.
       Each one only if its limits allow it (breed, heat, milk; the need tonic its own limit).
     • THE PUMP fills it every 8 to 14 minutes: the farm's seed jars first, oldest first (unless it said ?jarok off), and
       when the jars are dry, a stranger or one of the farm's creatures, each sirin' its own kind. A limit that names
       strangers rules them out; one that names animals, beasts, creatures or monsters rules the creatures out, and one
       that names a creature, or knots, rules that one out. Into the pussy if it has one, else the ass, else the mouth, as
       its own limits leave open. Breedable, its limits, the Fertile switch, a contraceptive, a seal, a claim: all still decide.
     • NO CAP on what it carries while it's on shift: no litter or egg ceilin' (11b-drones.js), and nothin' it's given
       spills for want of room (holdRoom: studs, jars, traps and the pump alike). Its body still takes the loads in slowly,
       like anybody's, and the pump keeps it full.
     • THE PLACARD: ?drone look [who] shows anybody what's on display. */
  const CASE_DRIP_MS = 60000;            // the drip, checked every minute
  const CASE_DRIP_HOLD_MIN = 20;         // each dose held this long past the last top-up
  const CASE_DRIP_LINE_MIN = [12, 20];   // the nugget says so now and then
  const CASE_PUMP_MIN = [8, 14];         // minutes between the pump's loads
  const CASE_ASK_MS = 2 * 60000;         // the case asked for again if it isn't on by then
  const CASE_X = 2;                      // the drip's strength, like a bag marked x2
  const STRANGER_ML = [150, 350];
  // the farm's creatures, by the sire numbers the traps use (10y2c-sired.js: each sires its own kind)
  const CASE_SIRES = [
    { id: -11, k: "horse",  word: "the stallion",        ml: [700, 1200], words: "horse|stallion|equine" },
    { id: -12, k: "bull",   word: "the breedin' bull",   ml: [600, 1000], words: "bull|cattle|bovine" },
    { id: -14, k: "pig",    word: "the boar",            ml: [400, 800],  words: "pig|boar|hog|swine" },
    { id: -10, k: "wolf",   word: "a wolf from the pens", ml: [250, 500], words: "wolf|wolves|canine", knot: true },
    { id: -18, k: "dog",    word: "the mastiff",         ml: [250, 450],  words: "dog|mastiff|hound|canine", knot: true },
    { id: -16, k: "dragon", word: "the drake",           ml: [500, 900],  words: "dragon|drake" },
    { id: -20, k: "goat",   word: "the billy goat",      ml: [150, 300],  words: "goat" },
    { id: -47, k: "sheep",  word: "the ram",             ml: [150, 300],  words: "sheep|ram" },
    { id: -33, k: "deer",   word: "a stag",              ml: [200, 400],  words: "deer|stag" },
    { id: -40, k: "goblin", word: "a goblin",            ml: [200, 400],  words: "goblin" },
    { id: -45, k: "fox",    word: "a fox",               ml: [100, 250],  words: "fox|foxes|canine", knot: true },
    { id: -13, k: "rabbit", word: "a buck rabbit",       ml: [40, 90],    words: "rabbit|bunny|bunnies" },
    { id: -15, k: "cat",    word: "a barn tom",          ml: [30, 70],    words: "cat|tom|feline" },
  ];
  const STRANGER_LIMIT = /\b(strangers?|anon\w*|random\w*|public)\b/i;
  const CREATURE_LIMIT = /\b(beasts?|bestial\w*|creatures?|animals?|monsters?|feral|zoo\w*)\b/i;
  const KNOT_LIMIT = /\bknot\w*/i;
  const caseRand = (a) => a[0] + Math.random() * (a[1] - a[0]);

  // nothin' a nugget on shift is given spills for want of room (doCum, inseminate, trapFill)
  function holdRoom(mn, room){ return nuggetNoCaps(mn) ? Infinity : room; }

  // ── the case ──
  function caseWornBy(mn){ const C = charFor(mn); return !!(C && (C.Appearance || []).some(it => it && it.Asset && it.Asset.Group && it.Asset.Group.Name === "ItemDevices" && NUGGET_CASE_NAMES.includes(it.Asset.Name))); }   // (the glass jar, or either case: step 5)
  function caseSend(d, on){ d.caseAsk = Date.now(); if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "case", on: !!on }, d.mn)); }
  // every 5 seconds for a nugget on the map (droneTick)
  function nuggetTick(d){
    const mn = d.mn, now = Date.now();
    if (!hasCompanion(mn) || d.job) return;
    const post = d.post || dronePostOf(d.type);
    if (post && !droneAtPost(mn, post)){
      if (d.cased){ d.cased = false; caseSend(d, false); }   // (walked off its post somehow: out of the case till it's back)
      return;
    }
    if (!d.cased){
      d.cased = true; d.caseSince = now; d.dripAt = 0; d.pumpAt = now + caseRand([2, 4]) * 60000; d.dripLineAt = now + caseRand(CASE_DRIP_LINE_MIN) * 60000;
      d.caseLoads = d.caseLoads || 0; d.caseMl = d.caseMl || 0; d.caseFrom = d.caseFrom || {};
      caseSend(d, true); droneSay(mn, "case.in");
      log("Nugget on display: "+droneLabel(d));
      return;
    }
    if (!caseWornBy(mn) && now - (d.caseAsk || 0) > CASE_ASK_MS) caseSend(d, true);
    if (now - (d.dripAt || 0) >= CASE_DRIP_MS){ d.dripAt = now; try { nuggetDrip(d); } catch(e){ warn("nugget drip:", e); } }
    if (now >= (d.pumpAt || 0)){ d.pumpAt = now + caseRand(CASE_PUMP_MIN) * 60000; try { nuggetPump(d); } catch(e){ warn("nugget pump:", e); } }
  }

  // ── the drip ──
  // → what it started (already-running doses are just topped up)
  function nuggetDrip(d){
    const mn = d.mn, r = rec(mn), p = r && prodOf(mn); if (!p) return [];
    const now = Date.now(), hold = now + CASE_DRIP_HOLD_MIN * 60000, lim = String(r.limits || ""), got = [];
    useWith(mn, CFG.BOT_MEMBER, "use", () => {   // (the farm's lines about it stay off its own screen, like the rest)
      const keep = (k) => { p.boosts = p.boosts || {}; p.boostX = p.boostX || {}; if (!(p.boosts[k] > now)) got.push(k); p.boosts[k] = Math.max(p.boosts[k] || 0, hold); p.boostX[k] = Math.max(Math.min(p.boostX[k] || 0, CFG.STACK_MAX), CASE_X); };
      if (!limitBlocks(mn, "breed")){ keep("fert"); keep("hyper"); }
      if (makesMilk(mn) && !limitBlocks(mn, "milk")) keep("milk");
      const P = potionDef("needy");
      if (P && !(P.limit && P.limit.test(lim))){ if (!potionOn(mn, "needy")){ givePotion(mn, "needy", CFG.BOT_MEMBER, "from the display case's drip"); got.push("needy"); } else r.fx.needy.until = Math.max(r.fx.needy.until, hold); }
      if (!limitBlocks(mn, "heat")){ if (inHeat(p)) p.heat.until = Math.max(p.heat.until, hold); else { startHeat(mn, CFG.BOT_MEMBER, 1); got.push("heat"); } }
    });
    if (now >= (d.dripLineAt || 0)){ d.dripLineAt = now + caseRand(CASE_DRIP_LINE_MIN) * 60000; droneSay(mn, "case.drip"); }
    if (got.length) saveLedger();
    return got;
  }

  // ── the pump ──
  // the hole it's filled in: the pussy if it has one, else the ass, else the mouth, as its own limits leave open
  function caseHole(mn){ const open = sexHoles(mn).filter(h => !holeBlocked(mn, h)); return ["vulva", "butt", "mouth"].find(h => open.includes(h)) || null; }
  // the strangers and creatures its limits allow
  function caseSires(mn){
    const lim = String((rec(mn) || {}).limits || ""), out = [];
    if (!STRANGER_LIMIT.test(lim)) out.push({ id: ANON_STUD, word: "a stranger", ml: STRANGER_ML, stranger: true });
    if (!CREATURE_LIMIT.test(lim)) for (const s of CASE_SIRES){
      if (s.knot && KNOT_LIMIT.test(lim)) continue;
      if (new RegExp("\\b(" + s.words + ")(e?s)?\\b", "i").test(lim)) continue;   // ("no horses" rules out the horse)
      if (!CFG.SPECIES[s.k]) continue;
      out.push(s);
    }
    return out;
  }
  // the oldest jar on the shelf that isn't its own (null when there's none, or it said ?jarok off)
  function caseJar(mn){
    if (!jarOk(mn)) return null;
    L.jars = (L.jars || []).filter(j => Date.now() - j.t < CFG.JAR_DAYS * 86400000);
    // (a jar a chore drone carried to its pump goes first: routines batch 3, 11l-drone-chores.js)
    return L.jars.filter(j => j.stud !== mn && j.ml >= 1).sort((a, b) => ((a.pump ? 0 : 1) - (b.pump ? 0 : 1)) || (a.t - b.t))[0] || null;
  }
  // one load into it → { from: "jar"|"stranger"|"creature", stud, ml, hole, caught } or null when it can't be filled now
  function nuggetPump(d){
    const mn = d.mn, r = rec(mn), tp = r && prodOf(mn); if (!tp) return null;
    if (!r.breedable || limitBlocks(mn) || limitBlocks(mn, "breed")) return null;
    const hole = caseHole(mn); if (!hole) return null;
    const now = Date.now(), jar = caseJar(mn);
    let from, stud, amt, word, line, vars;
    if (jar){
      from = "jar"; stud = jar.stud; amt = jar.ml; word = plainName(stud);
      L.jars = L.jars.filter(j => j !== jar);
      line = "case.jar"; vars = { t: jar.unit ? droneUnitName(jar.unit) : word, k: jar.id };   // (a drone's seed, the dairy chain: its unit on the jar)
    } else {
      const pool = caseSires(mn); if (!pool.length) return null;
      // half the time a stranger, half one of the creatures (whichever its limits leave)
      const strangers = pool.filter(x => x.stranger), beasts = pool.filter(x => !x.stranger);
      const s = strangers.length && (!beasts.length || Math.random() < 0.5) ? strangers[0] : beasts[Math.floor(Math.random() * beasts.length)];
      from = s.stranger ? "stranger" : "creature"; stud = s.id; word = s.word; amt = Math.round(caseRand(s.ml));
      line = s.stranger ? "case.stranger" : "case.creature"; vars = { t: word };
    }
    amt = Math.max(1, amt * holeX(mn, hole));   // (a trained hole is given more, as the traps do)
    tp.held[hole] = (tp.held[hole] || 0) + amt; tp.totals.received += amt; tp.lastStud = stud;
    try { hookedDose(t, stud, amt, "cum", hole); } catch(e){ warn("hooked:", e); }
    try { holeTook(mn, hole, amt); } catch(e){ warn("holes:", e); }
    if (hole === "mouth") tp.milk = Math.min(milkCap(mn), tp.milk + amt * CFG.PROD.SWALLOW_TO_MILK);
    let caught = null;
    if (hole !== "mouth" && r.fertile && canCatchIn(mn, hole)){
      tp.lastFill = { at: now, stud, ml: amt, hole };
      useWith(mn, stud > 0 ? stud : 0, "breed", () => { caught = rollConception(mn, stud, amt, 1, hole); });
      if (stud > 0 && rec(stud)){ const sp0 = prodOf(stud); if (sp0) sp0.totals.covers = (sp0.totals.covers || 0) + 1; }   // (a cover: a stud's % never tops 100, Dec 25)
      if (caught) try { sireTold(mn, stud, caught, "a nugget on display"); } catch(e){ warn("sire told:", e); }
      if (caught && stud > 0){ const sp = prodOf(stud); sp.totals.conceived = (sp.totals.conceived || 0) + 1; rollBoard(); const Y = L.yield; Y.s = Y.s || {}; Y.s[stud] = (Y.s[stud] || 0) + 1; }
    }
    // the tally: this shift (the placard), and for good (?drone look, their record)
    d.caseLoads = (d.caseLoads || 0) + 1; d.caseMl = (d.caseMl || 0) + amt; d.caseFrom = d.caseFrom || {};
    const key = from === "creature" ? word : from; d.caseFrom[key] = (d.caseFrom[key] || 0) + 1;
    r.drone = r.drone || { ms: 0, shifts: 0 }; r.drone.loads = (r.drone.loads || 0) + 1; r.drone.ml = (r.drone.ml || 0) + amt;
    vars.m = ml(amt);
    useWith(mn, stud > 0 ? stud : 0, "use", () => tally(mn));   // (a use like any other: tally marks, the hourly report)
    droneSay(mn, line, vars);
    nuggetFilled(mn);   // (the jar's liquid rises and its hum picks up, step 5)
    if (caught) later(() => droneSay(mn, "case.took"), 4000);
    else if (heldTotal(tp) > capacity(mn) && now - (d.fullSaid || 0) > 30 * 60000){ d.fullSaid = now; later(() => droneSay(mn, "case.full"), 4000); }
    saveLedger(); audit(CFG.BOT_MEMBER, "CASEPUMP", mn+" "+from+" "+stud+" "+Math.round(amt)+(caught ? " took" : ""));
    return { from, stud, ml: amt, hole, caught };
  }

  // ── ?drone look [who]: the placard on the case ──
  function nuggetLook(sender, args, R){
    const n = [...dronesNow().values()].filter(d => d.type === "nugget" && charFor(d.mn));
    if (!n.length) return R("🪧 Nothin' on display right now, sugar.");
    const want = String((args || []).join(" ") || "").trim(), byUnit = want.replace(/[^0-9]/g, "");
    let d = n[0];
    if (want){
      const t = resolveTarget(want);
      d = n.find(x => x.mn === t) || (byUnit && n.find(x => x.unit === byUnit)) || null;
      if (!d) return R("🪧 That one isn't on display, sugar. On display: "+n.map(droneLabel).join(", ")+".");
    } else if (n.length > 1) return R("🪧 On display: "+n.map(droneLabel).join(", ")+". ?drone look <who> reads one placard.");
    const mn = d.mn, p = prodOf(mn), r = rec(mn), mins = Math.max(1, Math.round((Date.now() - (d.caseSince || d.since)) / 60000));
    const from = Object.entries(d.caseFrom || {}).map(([k, v]) => v+" from "+(k === "jar" ? "the seed jars" : k === "stranger" ? "strangers" : k)).join(", ");
    const g = p && p.preg, eggs = p && p.eggs && p.eggs.n;
    const shown = { jar: "glass jar", small: "little display case", case: "display case" }[caseShownBy(mn)] || "case";   // (step 5: the one it picked)
    const lines = ["🪧 "+droneUnitName(d.unit).toUpperCase()+" · BREEDIN' STOCK · ON DISPLAY"+(d.x && d.x.free ? " · FREE USE" : ""),
      d.cased ? "In the "+shown+" "+(mins < 90 ? mins+" minutes" : Math.round(mins / 60)+" hours")+"." : "Bein' brought to its "+shown+".",
      "Loads this shift: "+(d.caseLoads || 0)+(d.caseLoads ? " ("+ml(d.caseMl || 0)+": "+from+")" : "")+".",
      "Holdin' "+ml(p ? heldTotal(p) : 0)+" right now. No cap."];
    if (g) lines.push("Carryin' "+(g.count > 1 ? g.count+" "+carryWord(mn) : "a "+carryWord(mn))+". "+dueWords(mn));
    if (eggs) lines.push("Carryin' a clutch of "+eggs+" eggs.");
    if (r && r.drone && r.drone.loads) lines.push("All told: "+r.drone.loads+" loads on display, "+ml(r.drone.ml || 0)+".");
    try { lines.push(...placardBits(d, sender)); } catch(e){ warn("placard:", e); }   // the owner's words, visitin' hours, the taps (11n-drone-dairy.js)
    if (d.cased && charFor(sender) && sender !== mn) lines.push("?drone use "+droneUnitName(d.unit)+": walk up and use it yourself.");
    R(lines.join("\n"));
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __nug: { nuggetTick, nuggetDrip, nuggetPump, nuggetLook, caseSires, caseHole, caseJar, holdRoom, trapFill, doCum: (s, t, h) => { const said = []; const done = doCum(s, t, h, (m) => said.push(m), true); return { done, said }; } } });
