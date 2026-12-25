  /* WHAT'S IN THIS FILE (11d-drone-service.js)
     DRONES, STEP 3 (Dec 8): the milkin', sex and breedin' drones at work. 11b-drones.js knows who's on shift and walks
     them; 11c-training.js gives the trainers their lessons; this is the rest of the work.

     Laynie, Dec 8: "Milking drones do both. They travel to livestock over 40% full and milk them. When they milk
     themselves, it's a very public milking and self-pleasure routine." Then "lets also proceed on the other types".
     • THE MILKIN' DRONE walks to whoever's fullest over 40% (milkable, on the map, not busy) and hand-milks them where they
       stand, down to what the stall would leave them, the milk countin' like the stall's. Walkin' off stops it. When
       nobody's due and it's full itself, it milks itself at its post for the whole room to see, hands between its legs,
       and cums with the let-down unless it's denied or quiet. The stall leaves a milkin' drone on shift to do its own.
       Between the herd and itself, it trains the cows (11c-training.js).
     • THE SEX DRONE serves whoever calls it (?drone call [mouth|pussy|ass]): the nearest free one walks over and gets to
       work, in whichever hole its own limits allow, or with its tongue for anybody without a cock. Unasked, it only goes
       to stock who said ?drone let service on, when they're in heat or worked up. It offers itself to passers-by.
     • THE BREEDIN' DRONE begs every stud that walks past. If it has a cock, it breeds the stock in heat who said ?drone
       let breed on, through the farm's own breedin' (rights, Sire's Claim, the Fertile switch, seals, limits all decide).
     • A sex, breedin' or nugget drone on shift says yes to bein' bred: its own breedable switch and limits still decide.
     • ?drone let milk|service|breed on|off: what the drones may do to you unasked. Milkin' is on (if you're milkable);
       the other two are off till you say. Every line comes out of the drone's own mouth (drone {do:"say"}).
     • SEED (step 4; Laynie: "need to have the collection from futa and studs be part of some of the drones abilities"):
       the milkin' drone milks cocks too, studs and futas over 40% full, by hand into a jar on the farm's shelf (the same
       "may milk me" switch, and their own ?milkable seed). A sex drone that came to a stud unasked pulls off at the end
       and catches the load in a jar instead of keepin' it. The jars feed the nugget's case (11e-nugget.js) and staff's
       ?inseminate as ever.
  */
  const WORK_GAP_MIN = [2, 5];        // minutes between one workin' drone's jobs
  const MILK_DUE = 0.4;               // Laynie: "livestock over 40% full"
  const WORK_BEAT_MS = 14000;         // from one beat of a job to the next
  const WORK_BEATS = [4, 6];          // beats in a milkin' (a service is 4, a breedin' 3, self-milkin' 5 to 7)
  const WORK_AGAIN_MIN = 30;          // the same head of stock isn't visited for the same thing again for this long
  const WORK_FETCH_MS = 3 * 60000;    // walkin' after somebody that long: given up
  const WORK_SCAN_MS = 20000;         // a drone with nothin' to do looks round again this often
  const BEG_GAP_MIN = 6;              // the same passer-by is begged at most this often
  const BEG_EVERY_MIN = [3, 7];       // and a drone begs somebody at most this often
  const WORK_KINDS = new Set(["milk", "selfmilk", "serve", "breed", "seed"]);
  const workTaken = () => state.droneWorkOn || (state.droneWorkOn = new Map());   // who's bein' seen to → the drone
  const workSeen = () => state.droneWorkSeen || (state.droneWorkSeen = new Map()); // "kind:who" → when
  const workRand = (a) => Math.round(a[0] + Math.random() * (a[1] - a[0]));
  const seenLately = (what, t) => Date.now() - (workSeen().get(what + ":" + t) || 0) < WORK_AGAIN_MIN * 60000;
  const markSeen = (what, t) => workSeen().set(what + ":" + t, Date.now());
  function workSay(d, key, vars){
    if (d.job && d.job.cased && CASE_USE_KEY[key]) key = CASE_USE_KEY[key];   // (a nugget used where it's kept, 11f-drone-shift.js)
    if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "say", key, vars: vars || {}, now: true }, d.mn)); }
  function roomFolk(){ return (W.ChatRoomCharacter || []).map(c => c && c.MemberNumber).filter(n => n && n !== CFG.BOT_MEMBER); }
  // what the drones may do to somebody unasked (milkin' is on unless they said no; the rest need a yes)
  function droneLet(mn, what){ const r = rec(mn), l = (r && r.droneLet) || {}; return what === "milk" ? l.milk !== false : l[what] === true; }
  // a sex, breedin' or nugget drone on shift: open to bein' bred (breedConsent, 08-production.js)
  function droneOpenToBreed(mn){ const d = state.drones && state.drones.get(mn); return !!(d && (d.type === "sex" || d.type === "breeding" || d.type === "nugget" || (d.x && d.x.free))); }   // (or any drone that picked free use, step 5)
  function workFree(t, d){ return t !== d.mn && !!charFor(t) && onMap(t) && !onShiftDrone(t) && !farmBusy(t) && !workTaken().has(t); }
  function byNear(d, list){ const p = posOf(d.mn); return list.sort((a, b) => droneDist(posOf(a), p) - droneDist(posOf(b), p)); }

  // ── the milkin' drone ──
  // how full somebody is (0 if a drone mayn't milk them now)
  function milkDue(t, self){
    const r = rec(t), p = r && prodOf(t); if (!p || !makesMilk(t) || milkDenied(t) || p.stall || p.stallRest > Date.now()) return 0;
    if (limitBlocks(t, "milk") || (!self && !droneLet(t, "milk"))) return 0;
    try { if (gearOf(t).milk || potionOn(t, "heavy") || keptMilkBlock(t)) return 0; } catch(e){ return 0; }
    const cap = milkCap(t); if (!(cap > 0)) return 0;
    const f = p.milk / cap; return f >= MILK_DUE ? f : 0;
  }
  // how full a cock is (0 if a drone mayn't milk it now): their own ?milkable seed, the same "may milk me" switch, and not
  // while they're denied, locked up or quiet
  function seedDue(t){
    const r = rec(t), p = r && prodOf(t); if (!p || !seedMilkable(t) || limitBlocks(t, "milk") || !droneLet(t, "milk")) return 0;
    if (p.deniedUntil > Date.now() || quietNow(t) || holeBlocked(t, "penis")) return 0;
    const cap = semenCap(t); if (!(cap > 0)) return 0;
    const f = p.semen / cap; return f >= MILK_DUE ? f : 0;
  }
  // a jar on the farm's shelf (the same shelf as ?collect: staff's ?inseminate, and the nugget's case) → its number
  function bottleSeed(stud, amt, pent){
    L.jars = (L.jars || []).filter(j => Date.now() - j.t < CFG.JAR_DAYS * 86400000);
    L.nextJar = (L.nextJar || 0) + 1;
    L.jars.push({ id: L.nextJar, stud, ml: amt, t: Date.now(), pent: !!pent });
    return L.nextJar;
  }
  // whoever's fullest, teats or cock
  function milkStart(d){
    const jobs = [];
    for (const t of roomFolk()){
      if (!workFree(t, d)) continue;
      if (!seenLately("milk", t)){ const f = milkDue(t); if (f > 0) jobs.push({ t, f, kind: "milk" }); }
      if (!seenLately("seed", t)){ const f = seedDue(t); if (f > 0) jobs.push({ t, f, kind: "seed" }); }
    }
    try { jobs.push(...dairyChainJobs(d)); } catch(e){ warn("dairy chain:", e); }   // (the other drones on shift too: routines batch 4, 11n-drone-dairy.js)
    if (!jobs.length) return false;
    jobs.sort((a, b) => b.f - a.f);
    const { t, kind, tn, mate } = jobs[0], b = spotBeside(t); if (!b) return false;
    const x = mate ? { tn, mate: true } : {};
    const ok = kind === "seed" ? workBegin(d, Object.assign({ kind: "seed", t, n: workRand(WORK_BEATS) }, x), "seed.go", b, "to milk "+(tn || plainName(t))+"'s cock")
      : workBegin(d, Object.assign({ kind: "milk", t, n: workRand(WORK_BEATS) }, x), "milk.go", b, "to milk "+(tn || plainName(t)));
    if (ok && mate) try { dairyMilkedBegin(d, d.job); } catch(e){ warn("dairy chain:", e); }
    return ok;
  }
  function selfMilkStart(d){
    if (seenLately("self", d.mn) || !(milkDue(d.mn, true) > 0)) return false;
    d.job = { kind: "selfmilk", t: d.mn, step: "walk", at: Date.now(), leg: Date.now(), i: 0, n: workRand([5, 7]), got: 0 };
    droneBusy(d.mn, true); workSay(d, "self.go");
    if (!droneToPost(d, true)) d.job.step = "here";
    return true;
  }

  // ── the sex drone ──
  // the holes its own limits leave open
  function sexHoles(mn){
    const lim = String((rec(mn) || {}).limits || ""), out = [];
    if (hasVulva(mn) && !/\b(vagina\w*|vaginal|pussy|cunt)\b/i.test(lim)) out.push("vulva");
    if (!/\b(oral|mouth|throat|blowjob\w*)\b/i.test(lim)) out.push("mouth");
    if (!/\b(anal|ass|butt)\b/i.test(lim)) out.push("butt");
    return out;
  }
  const HOLE_LINE = { vulva: "use.pussy", butt: "use.ass", mouth: "use.mouth" };
  function pentUp(t){ const p = rec(t) && prodOf(t); if (!p) return false; return inHeat(p) || !!p.pentUp || arousalOf(t) >= 60; }
  function serveStart(d){
    const want = roomFolk().filter(t => workFree(t, d) && !seenLately("serve", t) && droneLet(t, "service") && !limitBlocks(t) && !quietNow(t) && pentUp(t));
    if (!want.length) return false;
    const t = byNear(d, want)[0], b = spotBeside(t); if (!b) return false;
    const holes = sexHoles(d.mn), hole = makesSemen(t) ? (holes[0] || null) : null;
    if (makesSemen(t) && !hole) return false;
    tell(t, "🤖 "+droneUnitName(d.unit)+" is comin' to see to you, sugar: you said the drones may. ?drone let service off stops it.");
    return workBegin(d, { kind: "serve", t, hole, asked: false, n: 4 }, "use.go", b, "to serve "+plainName(t));
  }
  // ?drone call [mouth|pussy|ass]
  function droneCall(sender, args, R){
    if (!charFor(sender) || !onMap(sender)) return R("Come out onto the map first, sugar, so a drone can find you.");
    if (onShiftDrone(sender)) return R("You're on shift yourself, sugar.");
    if (workTaken().has(sender)) return R("🤖 A drone's already seein' to you, sugar.");
    const word = String(args[0] || "").toLowerCase(), want = word ? holeFrom(word) : null;
    if (word && !want) return R("Mouth, pussy or ass, sugar. Or leave it off and the drone picks.");
    const free = [...dronesNow().values()].filter(x => x.type === "sex" && !x.job && charFor(x.mn) && onMap(x.mn) && hasCompanion(x.mn));
    if (!free.length) return R("🤖 No sex drone free right now, sugar. ?drones shows who's on shift.");
    const d = byNear({ mn: sender }, free.map(x => x.mn)).map(mn => dronesNow().get(mn))[0];
    const holes = sexHoles(d.mn), cock = makesSemen(sender);
    let hole = null;
    if (cock){
      if (want && !holes.includes(want)) return R("🤖 "+droneUnitName(d.unit)+"'s own limits rule out its "+({ vulva: "pussy", butt: "ass" }[want] || want)+(holes.length ? ". It can offer its "+holes.map(h => ({ vulva: "pussy", butt: "ass" }[h] || h)).join(", ")+"." : "."));
      hole = want || holes[0] || null;
      if (!hole) return R("🤖 "+droneUnitName(d.unit)+"'s own limits leave nothin' open for that, sugar. It can still use its tongue on you if you'd like: ?drone call with nothin' after.");
    }
    const b = spotBeside(sender); if (!b) return R("There's no room beside you for a drone to stand, sugar.");
    workBegin(d, { kind: "serve", t: sender, hole, asked: true, n: 4 }, "use.go", b, "to serve "+plainName(sender));
    R("🤖 "+droneUnitName(d.unit)+" is on its way to you, sugar."+(cock && hole ? " It'll offer you its "+({ vulva: "pussy", butt: "ass" }[hole] || hole)+"." : ""));
  }

  // ── the breedin' drone ──
  function breedStart(d){
    const sp = rec(d.mn) && prodOf(d.mn);
    if (!sp || !makesSemen(d.mn) || !(sp.semen >= 1) || sp.deniedUntil > Date.now()) return false;
    const mode = dronePairOf(d.mn);
    const herd = roomFolk().filter(t => { if (!workFree(t, d) || seenLately("breed", t) || !droneLet(t, "breed")) return false;
      const r = rec(t), p = r && prodOf(t); return !!(p && r.breedable && !limitBlocks(t) && hasVulva(t) && inHeat(p) && !carriedFull(t)); });   // (not one already carryin', Dec 25)
    const drones = mode === "herd" ? [] : ddTargets(d, Date.now());   // (drones that let breedin' drones have them, 11k-drone-pairs.js)
    const pick = ddPick(d, herd, drones, mode); if (!pick) return false;
    if (pick.drone) return ddBreedBegin(d, pick.drone);
    const t = pick.t, b = spotBeside(t); if (!b) return false;
    tell(t, "🤖 "+droneUnitName(d.unit)+" has caught your scent, sugar, and it's comin' to breed you: you said the drones may. ?drone let breed off stops it.");
    return workBegin(d, { kind: "breed", t, n: 3 }, "breed.go", b, "to breed "+plainName(t));
  }

  // ── every job: walk over, then a beat every 14 s ──
  function workBegin(d, j, line, pt, why){
    const now = Date.now();
    d.job = Object.assign({ step: "fetch", at: now, leg: now, i: 0, got: 0 }, j);
    workTaken().set(j.t, d.mn);
    droneBusy(d.mn, true); workSay(d, line, { t: j.tn || plainName(j.t) });
    lead(d.mn, pt, false, why);
    return true;
  }
  function workStep(d){
    const j = d.job, now = Date.now(), t = j.t, tn = j.tn || plainName(t);   // (another drone: its unit, 11k-drone-pairs.js)
    if (j.kind === "selfmilk") return selfMilkStep(d, j, now);
    // walkin' over
    if (j.step === "fetch"){
      if (!charFor(t) || !onMap(t) || now - j.at > WORK_FETCH_MS){ droneEndJob(d); return; }
      if (droneDist(posOf(d.mn), posOf(t)) <= (j.cased || j.tCased ? 2 : 1)){   // (a nugget on display: they come to it, or it's gone to)
        j.step = "work"; j.next = now + 5000;
        if (j.kind === "milk"){
          workSay(d, "milk.start", { t: tn });
          const r = rec(t);
          if (r && !r.droneMilkTold){ r.droneMilkTold = now; tell(t, "🥛 "+droneUnitName(d.unit)+" has its hands on your teats, sugar. Stand still and it'll milk you down; walk off and it stops. ?drone let milk off if you'd rather the drones left you to the stall."); }
          else tell(t, "🥛 "+droneUnitName(d.unit)+" is milkin' you, sugar. Walk off and it stops.");
        } else if (j.kind === "seed"){
          workSay(d, "seed.start", { t: tn }); arouse(t, 15, 95);
          tell(t, "🧪 "+droneUnitName(d.unit)+" has its hand on your cock, sugar, and a jar under it. Stand still and it'll milk you dry for the farm; walk off and it stops. ?drone let milk off if you'd rather it didn't, or ?milkable seed off.");
        } else if (j.kind === "serve"){ workSay(d, j.relief ? "relief.start" : "use.start", { t: tn }); arouse(t, 10, 100); if (j.relief) ddOn(d, j, "taken"); }
        else if (j.kind === "breed"){ workSay(d, j.drone ? (j.tCased ? "dd.case.mount" : "dd.mount") : "breed.mount", { t: tn }); arouse(t, 15, 95); arouse(d.mn, 15, 95); if (j.drone) ddOn(d, j, "taken"); }
        return;
      }
      if (!j.cased && !j.tCased && now - j.leg > 25000){ j.leg = now; const b = spotBeside(t); if (b) lead(d.mn, b, false, "after "+tn); }   // (they moved: after them)
      return;
    }
    // at it: they walked off, it stops
    if (!charFor(t) || !onMap(t) || droneDist(posOf(d.mn), posOf(t)) > 2){
      workSay(d, j.drone ? (j.kind === "breed" ? "dd.lost" : "relief.lost") : ({ milk: "milk.lost", seed: "seed.lost", serve: "use.lost", breed: "breed.lost" })[j.kind], { t: tn });
      if (j.kind === "milk" && j.got >= 1) tell(t, "🥛 "+droneUnitName(d.unit)+" got "+ml(j.got)+" out of you before you walked off, sugar.");
      markSeen(j.kind, t); droneEndJob(d); return;
    }
    if (now < j.next) return;
    j.next = now + WORK_BEAT_MS;
    if (j.kind === "milk"){
      const p = prodOf(t), keep = milkCap(t) * stallShare(t), left = Math.max(0, p.milk - keep);
      const got = left >= 1 ? drainMilk(t, left / Math.max(1, j.n - j.i)) : 0;
      j.got += got; j.i++;
      if (j.i >= j.n || p.milk <= keep + 1 || milkDenied(t)){
        workSay(d, "milk.done", { t: tn, m: ml(j.got) });
        tell(t, "🥛 "+droneUnitName(d.unit)+" milked you down, sugar: "+ml(j.got)+" in its pail, and it's all counted to you.");
        markSeen("milk", t); saveLedger(); droneEndJob(d); return;
      }
      workSay(d, "milk.beat", { t: tn, m: ml(j.got) });
      return;
    }
    if (j.kind === "seed"){
      j.i++;
      const p = prodOf(t), stop = p.deniedUntil > now || quietNow(t) || holeBlocked(t, "penis") || !seedMilkable(t);
      if (j.i < j.n && !stop){ workSay(d, "seed.beat", { t: tn }); arouse(t, 20, 95); return; }
      if (stop){ workSay(d, "seed.lost", { t: tn }); markSeen("seed", t); droneEndJob(d); return; }
      const pent = !!p.pentUp, got = drainSemen(t, p.semen);   // (milked dry)
      if (pent){ p.pentUp = false; p.semenFullSince = 0; }
      arouse(t, 100, 100); face(t, "afterglow", 60);
      // (no clean jar left: a chore drone on shift brings them, and it's run out. On the floor it goes: 11l-drone-chores.js)
      if (got >= 1 && !choreJarTake(d)){
        choreSpill(d, t, got);
        workSay(d, "seed.spill", { t: tn, m: ml(got) });
        tell(t, "🧪 "+droneUnitName(d.unit)+" milked you dry, sugar, but it had no clean jar left: "+ml(got)+" went on the floor for the chore drones to muck out.");
      } else if (got >= 1){
        const k = bottleSeed(t, got, pent);
        if (j.mate){ const jj = (L.jars || []).find(x => x.id === k), x = dronesNow().get(t); if (jj && x) jj.unit = x.unit; }   // (a drone's seed: its unit on the jar, for the nuggets' pump)
        workSay(d, "seed.done", { t: tn, m: ml(got), k });
        tell(t, "🧪 "+droneUnitName(d.unit)+" milked you dry, sugar: "+ml(got)+" bottled as jar #"+k+" on the farm's shelf.");
        audit(CFG.BOT_MEMBER, "DRONECOLLECT", t+" jar"+k+" "+Math.round(got));
      } else workSay(d, "seed.lost", { t: tn });
      markSeen("seed", t); saveLedger(); droneEndJob(d); return;
    }
    if (j.kind === "serve"){
      j.i++;
      if (j.i < j.n){ workSay(d, j.hole ? HOLE_LINE[j.hole] : "use.lick", { t: tn }); arouse(t, 20, 95); arouse(d.mn, 10, 90); return; }
      const tp = rec(t) && prodOf(t), denied = quietNow(t) || !!(tp && tp.deniedUntil > now);
      if (j.relief) ddOn(d, j, denied ? "left" : "filled", 5000);   // (the drone it saw to says its piece, 11k-drone-pairs.js)
      if (denied) workSay(d, j.relief ? "relief.denied" : "use.denied", { t: tn });
      else if (!j.asked && j.hole && makesSemen(t) && seedMilkable(t) && tp && tp.semen >= 1){
        // (it came to a stud unasked: it pulls off and catches the load in a jar for the farm, step 4)
        const pent = !!tp.pentUp, got = drainSemen(t, pent ? tp.semen : Math.max(tp.semen * CFG.PROD.LOAD_SHARE, Math.min(tp.semen, CFG.PROD.MIN_LOAD)));
        if (pent){ tp.pentUp = false; tp.semenFullSince = 0; }
        arouse(t, 100, 100);
        const jar = got >= 1 && choreJarTake(d);   // (out of clean jars: it spills, 11l-drone-chores.js)
        if (got >= 1 && !jar){ choreSpill(d, t, got); workSay(d, "use.spill", { t: tn, m: ml(got) }); tell(t, "🧪 "+droneUnitName(d.unit)+" pulled off to catch your load, but it had no clean jar left: "+ml(got)+" went on the floor."); }
        const k = jar ? bottleSeed(t, got, pent) : 0;
        if (k){ workSay(d, "use.bottle", { t: tn, m: ml(got), k }); tell(t, "🧪 "+droneUnitName(d.unit)+" caught your load in a jar for the farm, sugar: "+ml(got)+", jar #"+k+"."); saveLedger(); }
        else if (jar || got < 1) workSay(d, "use.finish", { t: tn });
      } else {
        workSay(d, j.relief ? "relief.done" : "use.finish", { t: tn }); arouse(t, 100, 100);
        if (j.hole && makesSemen(t)) try { cumInto(t, d.mn, [j.hole], (m) => log("Drone service, "+plainName(t)+" → "+plainName(d.mn)+": "+m), true); if (d.type === "nugget") nuggetFilled(d.mn); } catch(e){ warn("drone service load:", e); }
      }
      const doneKey = j.relief ? "" : j.cased ? "case.use.done" : "use.done";
      if (doneKey) later(() => workSay(d, doneKey, { t: tn }), 6000);
      markSeen(j.relief ? "relief" : "serve", t); droneEndJob(d); return;
    }
    if (j.kind === "breed"){
      j.i++;
      if (j.i < j.n){ workSay(d, j.drone ? (j.tCased ? "dd.case.beat" : "dd.beat") : "breed.beat", { t: tn }); arouse(t, 15, 95); arouse(d.mn, 15, 95); if (j.drone && j.i === 1) ddOn(d, j, "bred"); return; }
      let bred = false;
      try { okBreed(d.mn, t); bred = !!cumInto(d.mn, t, [j.hole || "vulva"], (m) => log("Drone breedin', "+plainName(d.mn)+" → "+plainName(t)+": "+m), true); } catch(e){ warn("drone breed:", e); }
      if (bred){ workSay(d, j.drone ? (j.tCased ? "dd.case.done" : "dd.done") : "breed.done", { t: tn }); arouse(d.mn, 100, 100); arouse(t, 25, 100); try { ddBred(d, j); } catch(e){ warn("drone stud book:", e); } }
      else workSay(d, j.drone ? "dd.refused" : "breed.refused", { t: tn });
      markSeen(j.drone ? "dbreed" : "breed", t); droneEndJob(d);
    }
  }
  // milkin' itself, at its post, where the whole room can see
  function selfMilkStep(d, j, now){
    const mn = d.mn;
    if (j.step === "walk"){
      if (droneAtPost(mn, d.post) || now - j.leg > DRONE_LEG_MS) j.step = "here";
      else return;
    }
    if (j.step === "here"){ j.step = "work"; j.next = now + 6000; workSay(d, "self.start"); arouse(mn, 20, 90); return; }
    if (now < j.next) return;
    j.next = now + WORK_BEAT_MS;
    const p = prodOf(mn), keep = milkCap(mn) * stallShare(mn), left = Math.max(0, p.milk - keep);
    j.got += left >= 1 ? drainMilk(mn, left / Math.max(1, j.n - j.i)) : 0; j.i++;
    if (j.i < j.n && p.milk > keep + 1){ workSay(d, "self.beat", { m: ml(j.got) }); arouse(mn, 15, 95); return; }
    if (quietNow(mn) || p.deniedUntil > now) workSay(d, "self.denied");
    else {
      const extra = drainMilk(mn, Math.min(p.milk, milkCap(mn) * (CFG.MILKCUM_LETDOWN || 0.1)));
      j.got += extra;
      workSay(d, "self.cum"); arouse(mn, 100, 100); face(mn, "afterglow", 60);
    }
    const total = ml(j.got);
    later(() => workSay(d, "self.done", { m: total }), 7000);
    markSeen("self", mn); saveLedger(); droneEndJob(d);
  }

  // a workin' drone's next job (droneTick, 11b-drones.js): false when there's none
  function workStart(d){
    const now = Date.now();
    if (now < (d.workScan || 0)) return false;
    d.workScan = now + WORK_SCAN_MS;
    if (d.type === "milking") return milkStart(d) || selfMilkStart(d);
    if (d.type === "sex") return serveStart(d) || ddReliefStart(d);   // (nobody in the herd: a needy drone, 11k-drone-pairs.js)
    if (d.type === "breeding") return breedStart(d);
    return false;
  }
  // an idle sex or breedin' drone offers itself to whoever walks by (a breedin' drone only to studs)
  function workBeg(d){
    const now = Date.now();
    const free = !!(d.x && d.x.free);   // (any kind that picked free use, step 5: a nugget only once it's on display)
    if (d.job || now < (d.begAt || 0) || (d.type !== "sex" && d.type !== "breeding" && !free) || (d.type === "nugget" && (!d.cased || !nuggetOpen(d)))) return;
    // (a sex drone behind its quota begs harder, and oftener: routines batch 4, 11n-drone-dairy.js)
    const behind = d.type === "sex" && quotaBehind(d, now), gap = behind ? DY.BEG_GAP_HARD_MIN : BEG_GAP_MIN;
    const p = posOf(d.mn); if (!p) return;
    const near = roomFolk().filter(t => t !== d.mn && !onShiftDrone(t) && onMap(t) && droneDist(posOf(t), p) <= 3 && now - (workSeen().get("beg:" + d.mn + ":" + t) || 0) > gap * 60000 &&
      (d.type === "sex" || free || (rec(t) && makesSemen(t))));
    if (!near.length) return;
    const t = near[Math.floor(Math.random() * near.length)];
    d.begAt = now + workRand(behind ? DY.BEG_HARD_MIN : BEG_EVERY_MIN) * 60000;
    workSeen().set("beg:" + d.mn + ":" + t, now);
    workSay(d, behind ? "quota.beg" : d.type === "sex" ? "use.offer" : free ? "free.offer" : "breed.beg", { t: plainName(t), k: quotaWords(d) });
  }
  function workEnded(j){
    if (j && j.t && workTaken().get(j.t) !== undefined) workTaken().delete(j.t);
    if (j && j.drone) try { ddRelease(j); } catch(e){ warn("drone release:", e); }   // (the drone it had is let go, 11k-drone-pairs.js)
  }
  const WORK_WORDS = { milk: (j) => "milkin' "+plainName(j.t), seed: (j) => "milkin' "+plainName(j.t)+"'s cock into a jar", selfmilk: () => "milkin' itself", serve: (j) => (j.relief ? "seein' to " : "servin' ")+(j.tn || plainName(j.t)), breed: (j) => "breedin' "+(j.tn || plainName(j.t)) };

  // ?drone let milk|service|breed on|off
  function droneLetCmd(sender, args, R){
    const r = rec(sender); if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
    const what = ({ milk: "milk", milking: "milk", service: "service", serve: "service", sex: "service", use: "service", breed: "breed", breeding: "breed", stud: "stud", studs: "stud", lead: "stud" })[String(args[0] || "").toLowerCase()];
    const on = /^(on|yes|true)$/i.test(args[1] || ""), off = /^(off|no|false)$/i.test(args[1] || "");
    const yn = (w) => droneLet(sender, w) ? "yes" : "no";
    if (!what || (!on && !off)) return R("🤖 What the drones may do to you without bein' asked:\n"+
      "  • milk you when you're over 40% full, teats or cock (a cock's load goes in a jar for the farm): "+yn("milk")+" (?drone let milk "+(droneLet(sender, "milk") ? "off" : "on")+")\n"+
      "  • come and service you when you're in heat or worked up: "+yn("service")+" (?drone let service "+(droneLet(sender, "service") ? "off" : "on")+")\n"+
      "  • breed you when you're in heat: "+yn("breed")+" (?drone let breed "+(droneLet(sender, "breed") ? "off" : "on")+")\n"+
      "  • fetch you as a stud and lead you to stock in heat (and call you when one's in heat): "+yn("stud")+" (?drone let stud "+(droneLet(sender, "stud") ? "off" : "on")+")\n"+
      "  • and while you're on shift yourself, which drones may have you: "+droneUseOf(sender)+" (?drone let drones none|breeders|any)\n"+
      "Your limits and your own switches (milkable, breedable, Fertile) still decide. ?drone call brings a sex drone to you any time.");
    r.droneLet = r.droneLet || {}; r.droneLet[what] = on; saveLedger(); syncCompanions(true);
    R("🤖 "+({ milk: "The milkin' drones "+(on ? "may milk you when you're over 40% full" : "will leave you to the stall"),
              service: "The sex drones "+(on ? "may come and see to you when you're in heat or worked up" : "won't come unless you call one (?drone call)"),
              breed: "The breedin' drones "+(on ? "may breed you when you're in heat. Breedin' rights, Sire's Claim and your Fertile switch still decide" : "won't breed you unasked"),
              stud: "The breedin' drones "+(on ? "may fetch you and lead you to stock in heat that said the drones may breed them, and you'll be told when one's callin' for a stud" : "won't lead you to stock, or call you over") })[what]+", sugar.");
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __work: { milkDue, seedDue, bottleSeed, milkStart, selfMilkStart, serveStart, breedStart, droneCall, droneLetCmd, sexHoles, workTaken, workSeen, workBeg, droneOpenToBreed } });
