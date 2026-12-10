  /* WHAT'S IN THIS FILE (11c-training.js)
     TRAINING PATHS (Dec 8, drones step 2). The paths, the cues, the ranks and the maths are in shared/training.js (TRAIN.*);
     this is the farm girl's side: who's on which path, the trainer drones' lessons, ?path.

     Laynie, Dec 8: "training paths for ponies, kittens, puppies and the like, built on their hypno conditioning and
     corruption levels". Her answers: pony, pup, kitty and cow paths (the other animals pick the closest); second nature
     only with ?hypno on; cues only work on the farm; the drones give the lessons; habit fades without practice; a
     keyholder can put them on a path.

     • ?path <pony|pup|kitty|cow> puts you on a path (your progress on each is kept if you switch); ?path off takes you off;
       ?path rest [hours] keeps the drones off you a while. Your owner or a lover can ?path <who> <path|off> for you.
     • THE LESSONS: a trainer drone on shift (the pony trainer: ponies, on the track; the kennel trainer: pups and kitties,
       in the kennel; the milkin' drone: cows, at the stanchions) picks a pupil every 5 to 10 minutes: somebody on its
       path, on the map, at the keyboard, not busy with the farm, not lessoned in the last 20 minutes. It fetches them on a
       lead, walks them to its trainin' place, and drills three or four cues, every line out of its own mouth.
     • A CUE: the drone calls it, and they have 30 seconds.
         by hand        they do it themselves (an emote with the word, movin', holdin' still, comin' to heel, a sound)
         habit          their Companion starts it for them (a line of their body beginnin' it, and the pose), they finish it
         second nature  (?hypno on, conditioning tier 1) it reaches in like the farm's triggers: give in, or fight it
       A pass moves the cue along, a miss takes a little back (the drone's crop, or no treat). Under: double. Corrupted:
       faster. Ranks go up as the cues sink in; the top three need the mind way or the body way (shared/training.js).
     • A habit cue left 3 days slips back a little every day (down to 35); second nature stays.
  */
  const LESSON_GAP_MIN = [5, 10];    // minutes between one trainer drone's lessons
  const PUPIL_REST_MIN = 20;         // a pupil gets a lesson at most this often
  const LESSON_CUES = [3, 4];        // cues in a lesson
  const PUPIL_IDLE_MIN = 5;          // quiet longer than this: not at the keyboard, the drones leave them be
  const CUE_GAP_MS = 7000;           // from one cue's end to the next call
  const LESSON_MAX_MS = 9 * 60000;   // a lesson that isn't done by then is given up
  const lessonsNow = () => state.lessons || (state.lessons = new Map());   // pupil → { d, path, open }
  function trainOf(mn, create){ const r = rec(mn); if (!r) return null; if (!r.train && create) r.train = { path: "", paths: {} }; if (r.train && !r.train.paths) r.train.paths = {}; return r.train || null; }
  const pathRec = (t, k) => (t.paths[k] = t.paths[k] || { cues: {}, best: 0, lessons: 0, last: 0 });
  // conditioning's tier (the Conditioning add-on keeps it: L.mods.conditioning.people)
  function trainTier(mn){ try { const x = ((L.mods || {}).conditioning || {}).people; return Number(x && x[mn] && x[mn].tier) || 0; } catch(e){ return 0; } }
  const trainUnder = (mn) => { const s = state.hypnoState && state.hypnoState.get(mn); return !!(s && s.under); };
  const trainGates = (mn) => ({ hypno: !!(rec(mn) || {}).hypno, tier: trainTier(mn), corr: corruptionOf(mn) });
  const trainBody = (mn) => ({ milk: !!makesMilk(mn) });
  const ANIMAL_WORD = { cow: "cow", bull: "bull", pony: "pony", horse: "horse", deer: "deer", pig: "piggy", pup: "pup", dog: "dog", wolf: "wolf", fox: "fox",
    kitt: "kitty", cat: "kitty", bunny: "bunny", rabbit: "bunny", rat: "rat", goat: "goat", sheep: "lamb" };
  const PATH_WORD = { pony: "pony", pup: "pup", kitty: "kitty", cow: "cow" };
  function trainAnimal(mn, path){ const k = speciesKeyOf(String((rec(mn) || {}).species || "")); return (k && TRAIN.pathForSpecies(k) === path && ANIMAL_WORD[k]) || PATH_WORD[path] || "animal"; }
  const trainNoise = (mn) => CORR_NOISE[speciesKey(mn)] || "";
  const cueVal = (pr, id) => Number(pr.cues[id] && pr.cues[id].v) || 0;
  function trainScore(mn, path){ const t = trainOf(mn); return t ? TRAIN.scoreOf(path, pathRec(t, path).cues, trainBody(mn)) : 0; }
  function trainRank(mn, path){ return TRAIN.rankOf(trainScore(mn, path), trainGates(mn)); }
  const rankName = (path, r) => (TRAIN.PATHS[path] ? TRAIN.PATHS[path].ranks[Math.max(0, Math.min(5, r | 0))] : "");
  // a drone's say, right away (a lesson keeps its own time: not the 12 s between a drone's idle lines)
  const trainSay = (d, key, vars) => { if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "say", key, vars: vars || {}, now: true }, d.mn)); };

  // ── who can be taught ──
  function pupilFree(mn, now){
    const t = trainOf(mn), r = rec(mn);
    if (!t || !t.path || !TRAIN.PATHS[t.path] || !r) return false;
    if ((t.restUntil || 0) > now || (r.quietUntil || 0) > now) return false;
    if (!charFor(mn) || !onMap(mn) || onShiftDrone(mn) || lessonsNow().has(mn) || farmBusy(mn)) return false;
    if ((now - ((state.lastSpoke && state.lastSpoke.get(mn)) || 0)) / 60000 > PUPIL_IDLE_MIN) return false;
    return now - (pathRec(t, t.path).last || 0) > PUPIL_REST_MIN * 60000;
  }
  // a pupil for this trainer: on one of its paths, free, the longest since their last lesson
  function trainPupilFor(d){
    const paths = TRAIN.TRAINER_PATHS[d.type] || [], now = Date.now();
    const free = (W.ChatRoomCharacter || []).map(c => c.MemberNumber).filter(mn => mn !== d.mn && mn !== CFG.BOT_MEMBER && pupilFree(mn, now) && paths.includes(trainOf(mn).path));
    free.sort((a, b) => (pathRec(trainOf(a), trainOf(a).path).last || 0) - (pathRec(trainOf(b), trainOf(b).path).last || 0));
    return free[0] || 0;
  }
  // where a path trains: its zone (a free tile in it) or spot, or nowhere (then right where they stand)
  function trainPlace(path){
    for (const p of TRAIN.PATHS[path].place){
      const [k, v] = String(p).split(":");
      if (k === "spot"){ const s = spotFor(v); if (s) return { pt: droneNear(s), spot: s }; }
      else { const zs = droneZones(v); if (zs.length){ const t = droneTileIn(zs); if (t) return { pt: t, zones: zs }; } }
    }
    return null;
  }
  const atPlace = (mn, pl) => { const p = posOf(mn); return !pl || !p ? true : pl.zones ? pl.zones.some(z => inZone(z, p)) : droneDist(p, pl.spot || pl.pt) <= 2; };
  // the cues for a lesson: the ones least drilled lately, the rawest first, a little shuffled
  function lessonCues(mn, path){
    const t = trainOf(mn), pr = pathRec(t, path), list = TRAIN.cuesFor(path, trainBody(mn));
    const n = LESSON_CUES[0] + Math.floor(Math.random() * (LESSON_CUES[1] - LESSON_CUES[0] + 1));
    const w = (c) => cueVal(pr, c.id) + (pr.cues[c.id] && pr.cues[c.id].at ? Math.min(30, (Date.now() - pr.cues[c.id].at) / 3600000) * -1 : -40) + Math.random() * 25;
    return list.slice().sort((a, b) => w(a) - w(b)).slice(0, n).map(c => c.id);
  }

  // ── a trainer drone's lesson (11b-drones.js droneTick hands trainers here) ──
  function trainStart(d){
    const t = trainPupilFor(d); if (!t) return false;
    const T0 = trainOf(t), path = T0.path, now = Date.now();
    pathRec(T0, path).last = now;   // (they're rested from now, fetched or not)
    const a = trainAnimal(t, path);
    d.job = { kind: "train", t, path, a, step: "fetch", at: now, leg: now, place: trainPlace(path), cues: lessonCues(t, path), i: 0, next: 0, done: 0 };
    lessonsNow().set(t, { d: d.mn, path, open: null });
    droneBusy(d.mn, true); trainSay(d, "train.go", { t: plainName(t), a });
    if (droneDist(posOf(d.mn), posOf(t)) > 1){ const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pupil"); }
    audit(d.mn, "TRAIN_START", t+" "+path);
    return true;
  }
  function trainStep(d){
    const j = d.job, t = j.t, now = Date.now(), L0 = lessonsNow().get(t);
    if (!L0 || !charFor(t) || !onMap(t) || now - j.at > LESSON_MAX_MS + (j.setMs || 0)){ droneEndJob(d); return; }
    const p = posOf(d.mn), tp = posOf(t), v = { t: plainName(t), a: j.a };
    if (j.step === "fetch"){
      if (droneDist(p, tp) <= 1){
        trainSay(d, "train.take", v);
        // a pony trainer tacks its pupil up first: bit, bridle, harness (routines batch 3, 11m-drone-stable.js)
        let tk = 0; try { tk = stableTack(d, j) || 0; } catch(e){ warn("drone tack:", e); }
        if (tk) j.setMs = (j.setMs || 0) + tk;
        if (j.place && !atPlace(t, j.place)){
          j.step = "walk"; j.leg = now + tk;
          later(() => { if (d.job !== j) return; lead(t, j.place.pt, false, "by "+droneUnitName(d.unit)); lead(d.mn, droneNear(j.place.pt), false, "with its pupil"); }, 2500 + tk);
        } else { j.step = "drill"; j.next = now + 6000 + tk; later(() => { if (d.job === j) trainSay(d, "train.start", v); }, 3000 + tk); }
        return;
      }
      if (now - j.leg > 25000){ j.leg = now; const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pupil"); }   // (they moved: after them)
      if (now - j.at > 3 * 60000) droneEndJob(d);
      return;
    }
    if (j.step === "walk"){
      if (atPlace(t, j.place) || now - j.leg > DRONE_LEG_MS){ j.step = "drill"; j.next = now + 5000; trainSay(d, "train.start", v); }
      return;
    }
    // the drill
    if (L0.set){ setStep(d, j, L0, now); return; }   // a counted set goes first (11g-train-correct.js)
    if (thanksTick(d, j, L0, now)) return;           // a thank you that never came
    const o = L0.open;
    if (o){
      const q = posOf(t);
      if (q && o.last){ const m = droneDist(q, o.last); if (m > 0){ o.moved += m; o.still = false; o.last = q;
        // a held pose broken: a sloppy pose, a tap on the thigh, and they can put it right
        if (o.cue.check === "hold" && o.heard){ o.heard = false; o.sloppy = (o.sloppy || 0) + 1; o.until = Math.max(o.until, now + 10000); if (o.sloppy <= TRAIN.SLOPPY_MAX) trainCorrect(d, j, "sloppy"); } } }
      if (now >= o.until) trainResolve(t);
      return;
    }
    if (now < j.next) return;
    // anything owed from outside a lesson (manners) is settled before the first cue
    if (!j.owedDone){ const took = owedTick(d, j); if (took){ j.next = now + took + 3000; return; } }
    if (j.i >= j.cues.length){ trainSay(d, "train.done", v); trainFinish(d, j); return; }
    trainCue(d, j, j.cues[j.i++]);
  }
  // call one cue
  function trainCue(d, j, id){
    const t = j.t, L0 = lessonsNow().get(t), T0 = trainOf(t), pr = pathRec(T0, j.path), cue = TRAIN.cueOf(j.path, id), now = Date.now();
    if (!L0 || !cue){ j.next = now; return; }
    const val = cueVal(pr, id), g = trainGates(t);
    let stage = TRAIN.stageOf(val);
    // second nature only with ?hypno on, a tier, and their Companion to carry it out; otherwise it's habit
    if (stage === "second" && !(g.hypno && g.tier >= 1 && hasCompanion(t))) stage = "habit";
    if (stage === "habit" && !hasCompanion(t)) stage = "hand";
    const here = posOf(t);
    L0.open = { id, cue, stage, at: now, until: now + TRAIN.WINDOW_MS + (stage === "second" ? 10000 : 0), from: here, last: here, moved: 0, still: true, heard: false, fired: "", habitText: "" };
    trainSay(d, "train.cue", { t: plainName(t), a: j.a, c: cue.say });
    const vars = Object.assign({ n: plainName(t), a: j.a, s: trainNoise(t), u: droneUnitName(d.unit) }, TRAIN.cueVars(cue));
    if (stage === "habit"){
      const text = TRAIN.trainLine("habit", vars);
      L0.open.habitText = text;
      later(() => { if (L0.open && L0.open.id === id) enqueue(makeMsg("hypno", { do: "habit", text, pose: cue.pose || null }, t)); }, 1800);
    }
    if (stage === "second"){
      const text = TRAIN.trainLine("second", vars);
      later(() => { if (L0.open && L0.open.id === id) enqueue(makeMsg("hypno", { do: "compel", id: "train:"+j.path+":"+id, name: cue.say, why: droneUnitName(d.unit)+" says \""+cue.say+"\"", by: d.mn, byName: droneUnitName(d.unit),
        instructions: [{ type: TRAIN.TRICK, arguments: { options: { text, pose: cue.pose || null, follow: cue.check === "heel" } }, delay: 0 }] }, t)); }, 1500);
    }
  }
  // what they said or emoted, while a cue's open (16-listeners.js)
  function trainHeard(mn, text){
    mannersHeardFrom(mn, text);   // owin' their owner or a proprietor a greetin' (11g-train-correct.js)
    const L0 = state.lessons && state.lessons.get(mn); if (!L0) return;
    if (setCounted(mn, text)) return;   // a count, in a counted set
    thanksHeardIn(mn, text);            // a thank you after a correction
    const o = L0.open;
    if (!o || o.stage === "second" || !["word", "move", "speak", "hold", "beg"].includes(o.cue.check)) return;
    const plain = (s) => String(s || "").replace(/^\*+/, "").replace(/\s+/g, " ").trim();
    if (o.habitText && plain(text) === plain(o.habitText)) return;   // (their body's own start, posted by their Companion: not them finishin' it)
    if (o.heard && o.cue.check === "hold") return;   // (already holdin' it)
    if (!TRAIN.saysCue(o.cue, text, trainNoise(mn))) return;
    o.heard = true;
    // a held pose: now it has to be held, from here to the window's end (a sloppy pose: trainStep)
    if (o.cue.check === "hold"){ const now = Date.now(); o.last = posOf(mn) || o.last; o.until = Math.max(o.until, now + TRAIN.HOLD_MS); return; }
    trainResolve(mn);
  }
  // their give-in-or-fight came back (10f-addons.js hypnoEventFrom)
  function trainFired(mn, e){
    if (!e || !/^train:/.test(String(e.id || ""))) return;
    const L0 = state.lessons && state.lessons.get(mn), o = L0 && L0.open;
    if (!o || o.stage !== "second" || e.id !== "train:"+L0.path+":"+o.id) return;
    o.fired = e.resisted ? "fought" : "gave";
    trainResolve(mn);
  }
  // the cue's window closes (or they've done it): pass or miss, the drone's word on it, the cue moves
  function trainResolve(mn){
    const L0 = lessonsNow().get(mn), o = L0 && L0.open; if (!o) return;
    L0.open = null;
    const D = dronesNow().get(L0.d), j = D && D.job && D.job.kind === "train" && D.job.t === mn ? D.job : null;
    const tp = posOf(mn), dp = D ? posOf(D.mn) : null, c = o.cue;
    if (tp && o.last){ const m = droneDist(tp, o.last); if (m > 0){ o.moved += m; o.still = false; } }
    let done = false;
    if (c.check === "word" || c.check === "speak" || c.check === "beg" || c.check === "hold") done = o.heard;   // (a hold: heard, and not broken since: trainStep)
    else if (c.check === "move") done = o.heard || o.moved >= (c.tiles || 2);
    else if (c.check === "stay") done = o.still && droneDist(tp, o.from) === 0;
    else if (c.check === "heel") done = !!dp && droneDist(tp, dp) <= 1;
    const how = o.stage === "second" && o.fired ? (o.fired === "gave" ? "second" : "fought") : done ? "pass" : "miss";
    const T0 = trainOf(mn), pr = pathRec(T0, L0.path), was = cueVal(pr, o.id), g = trainGates(mn);
    const x = TRAIN.learnX(trainUnder(mn), g.corr), cap = TRAIN.capFor(g.hypno, g.tier);
    const now = TRAIN.gainCue(was, how, x, cap);
    pr.cues[o.id] = { v: now, at: Date.now() };
    if (j){
      const vars = { t: plainName(mn), a: j.a, c: c.say };
      trainSay(D, how === "second" ? "train.auto" : how === "fought" ? "train.fought" : how === "pass" ? (c.check === "beg" ? "train.begged" : "train.pass") : "train.miss", vars);
      j.next = Date.now() + CUE_GAP_MS; if (how === "pass" || how === "second") j.done++;
      // a miss earns a correction, fightin' it a set (or two swats): only if they're switched on (11g-train-correct.js)
      if (how === "miss" || how === "fought") later(() => { if (D.job !== j) return; const took = trainCorrect(D, j, how); if (took > 1) j.next = Math.max(j.next, Date.now() + took + CUE_GAP_MS - 3000); }, 1800);
    }
    // a stage crossed, a rank gained
    const s0 = TRAIN.stageOf(was), s1 = TRAIN.stageOf(now);
    if (s1 !== s0 && now > was) later(() => tell(mn, "🎓 \""+c.say+"\" is "+(s1 === "second" ? "second nature to you now, sugar. Your body does it on the word." : "a habit now, sugar. Your body starts it before you've thought.")), 4000);
    trainRankCheck(mn, L0.path);
    saveLedger();
  }
  function trainRankCheck(mn, path){
    const T0 = trainOf(mn); if (!T0) return;
    const pr = pathRec(T0, path), r = trainRank(mn, path);
    if (r <= (pr.best || 0)) return;
    pr.best = r;
    const name = rankName(path, r);
    audit(CFG.BOT_MEMBER, "TRAIN_RANK", mn+" "+path+" "+r);
    later(() => {
      if (charFor(mn)) emote(TRAIN.trainLine("rank", { n: plainName(mn), r: name }), mn);
      const next = TRAIN.nextNeed(trainScore(mn, path), trainGates(mn), r);
      tell(mn, "🎓 Your path's moved on, sugar: "+name+"."+(next ? " Next is "+rankName(path, r + 1)+", once you've got "+next+"." : " That's as far as the "+TRAIN.PATHS[path].label.toLowerCase()+" path goes."));
    }, 6000);
    try { syncCompanions(true); } catch(e){}
  }
  function trainFinish(d, j){
    const T0 = trainOf(j.t);
    if (T0){ const pr = pathRec(T0, j.path); pr.lessons = (pr.lessons || 0) + 1; pr.last = Date.now(); }
    audit(d.mn, "TRAIN_DONE", j.t+" "+j.path+" "+j.done+"/"+j.cues.length);
    droneEndJob(d);
    saveLedger();
    try { syncCompanions(true); } catch(e){}
    try { stableAfterLesson(d, j); } catch(e){ warn("drone after lesson:", e); }   // a pony's lap of the track; a pet in the session (11m-drone-stable.js)
  }
  // the lesson's over, one way or another (droneEndJob calls this)
  function trainJobEnded(j){ if (j && j.t){ const L0 = state.lessons && state.lessons.get(j.t); if (L0 && L0.open) L0.open = null; if (state.lessons) state.lessons.delete(j.t); } }
  // ?safe: no lesson goes on
  function trainSafe(mn){
    mannersSafe(mn);   // (and no greetin' owed right now: 11g-train-correct.js)
    const L0 = state.lessons && state.lessons.get(mn); if (!L0) return;
    const D = dronesNow().get(L0.d);
    if (D && D.job && D.job.kind === "train" && D.job.t === mn) droneEndJob(D); else lessonsNow().delete(mn);
  }

  // ── a habit nobody drills slips (every 10 minutes looks; a cue slips once a day) ──
  function trainFadeTick(){
    const now = Date.now(), day = 86400000;
    let changed = false;
    for (const k in L.people){
      const r = L.people[k], T0 = r && r.train; if (!T0 || !T0.paths) continue;
      for (const path in T0.paths){
        const pr = T0.paths[path];
        for (const id in pr.cues || {}){
          const c = pr.cues[id], v = Number(c.v) || 0;
          if (v < TRAIN.HABIT || v >= TRAIN.SECOND) continue;
          if (now - (c.at || 0) < TRAIN.FADE_DAYS * day || now - (c.fade || 0) < day) continue;
          c.v = Math.max(TRAIN.FADE_FLOOR, v - TRAIN.FADE_STEP); c.fade = now; changed = true;
          const cue = TRAIN.cueOf(path, id);
          if (c.v < TRAIN.HABIT && cue && charFor(Number(k))) tell(Number(k), "🎓 Your \""+cue.say+"\" has gone rusty, sugar. Nobody's drilled it in a while, so it's back to doin' it by hand.");
        }
      }
    }
    if (changed) saveLedger();
  }

  // ── what hypno does for it (Conditioning, through the add-on api) ──
  // cues gone second nature, on every path they've walked: each counts two sessions toward a conditioning tier
  function trainSecondCount(mn){
    const T0 = trainOf(mn); if (!T0) return 0;
    let n = 0;
    for (const path in T0.paths) if (TRAIN.PATHS[path]) for (const c of TRAIN.cuesFor(path, trainBody(mn))) if (cueVal(T0.paths[path], c.id) >= TRAIN.SECOND) n++;
    return n;
  }
  // a finished session (or visor session) sinks two of their path's rawest cues deeper, three for No human left: a lesson
  // taken under, so it counts double
  function trainPlant(mn, level){
    const T0 = trainOf(mn); if (!T0 || !T0.path || !TRAIN.PATHS[T0.path]) return [];
    const path = T0.path, pr = pathRec(T0, path), g = trainGates(mn), cap = TRAIN.capFor(g.hypno, g.tier), x = TRAIN.learnX(true, g.corr);
    const list = TRAIN.cuesFor(path, trainBody(mn)).filter(c => cueVal(pr, c.id) < cap).sort((a, b) => cueVal(pr, a.id) - cueVal(pr, b.id)).slice(0, level === "nhl" ? 3 : 2);
    if (!list.length) return [];
    for (const c of list) pr.cues[c.id] = { v: TRAIN.gainCue(cueVal(pr, c.id), "pass", x, cap), at: Date.now() };
    saveLedger();
    later(() => tell(mn, "🎓 Down in the haze, the farm worked on your trainin' too: "+list.map(c => "\""+c.say+"\"").join(" and ")+" sank in deeper."), 3000);
    trainRankCheck(mn, path);
    return list.map(c => c.id);
  }

  // ── what their Companion shows (07b-companion-sync.js) ──
  function trainState(mn){
    const T0 = trainOf(mn), r = rec(mn);
    const suggest = TRAIN.pathForSpecies(speciesKeyOf(String((r || {}).species || "")));
    if (!T0 || !T0.path || !TRAIN.PATHS[T0.path]) return { path: "", suggest, paths: TRAIN.PATH_KEYS.map(k => ({ k, label: TRAIN.PATHS[k].label, icon: TRAIN.PATHS[k].icon })) };
    // (the rank they wear: the best they've made, step 5)
    const path = T0.path, P = TRAIN.PATHS[path], pr = pathRec(T0, path), g = trainGates(mn), score = trainScore(mn, path), rank = TRAIN.shownRank(score, g, pr.best || 0);
    const m = T0.manners || {};
    return { path, label: P.label, icon: P.icon, rank, rankName: P.ranks[rank], next: TRAIN.nextNeed(score, g, rank), nextName: P.ranks[rank + 1] || "", score: Math.floor(score),
      cap: TRAIN.capFor(g.hypno, g.tier), lessons: pr.lessons || 0, rest: (T0.restUntil || 0) > Date.now() ? T0.restUntil : 0, by: T0.by && T0.by !== mn ? plainName(T0.by) : "",
      cues: TRAIN.cuesFor(path, trainBody(mn)).map(c => ({ id: c.id, say: c.say, v: Math.floor(cueVal(pr, c.id)), stage: TRAIN.stageOf(cueVal(pr, c.id)) })),
      // step 5: corrections, the chest tick-box, manners, animal speech (11g-train-correct.js)
      correct: corrMode(mn), want: corrWant(mn), locked: corrLocked(mn), chest: !!T0.chest, chestLocked: chestLocked(mn), sets: setsToday(T0), setsMax: TRAIN.SETS_PER_DAY,
      manners: rank >= TRAIN.MANNERS_RANK, kept: m.kept || 0, slipped: m.slipped || 0, owed: !!T0.owed, mannersFrom: P.ranks[TRAIN.MANNERS_RANK],
      speech: !!T0.speech, speaks: !!T0.speech && rank >= TRAIN.SPEAK_RANK, speakAt: P.ranks[TRAIN.SPEAK_RANK], noise: trainNoise(mn) || "" };
  }

  // ── ?path ──
  // an owner, or a lover (from their own game's relationships)
  function trainKeyholder(sender, t){
    const C = charFor(t); if (!C) return false;
    try { if (C.Ownership && Number(C.Ownership.MemberNumber) === sender) return true; } catch(e){ /* no */ }
    try { if ((C.Lovership || []).some(l => l && Number(l.MemberNumber) === sender)) return true; } catch(e){ /* no */ }
    return false;
  }
  function pathWord(a){ const w = String(a || "").toLowerCase(); return TRAIN.PATHS[w] ? w : ({ puppy: "pup", dog: "pup", kitten: "kitty", cat: "kitty", kitt: "kitty", horse: "pony", cattle: "cow", bull: "cow" })[w] || ""; }
  function pathSay(mn, who){
    const s = trainState(mn), name = who ? plainName(mn)+"'s" : "Your";
    if (!s.path) return (who ? plainName(mn)+" isn't on a trainin' path." : "🎓 You're not on a trainin' path yet, sugar.")+" Paths: "+TRAIN.PATH_KEYS.map(k => TRAIN.PATHS[k].icon+" "+k).join(" · ")+
      (s.suggest && !who ? ". For you, I'd say "+s.suggest+": ?path "+s.suggest : ". ?path <name> to start.");
    return "🎓 "+name+" path: "+s.icon+" "+s.label+", "+s.rankName+" (rank "+(s.rank + 1)+" of 6) · "+s.lessons+" lesson"+(s.lessons === 1 ? "" : "s")+(s.by ? " · put on it by "+s.by : "")+
      "\n"+s.cues.map(c => "  • "+c.say+": "+c.v+", "+TRAIN.STAGE_NAME[c.stage]).join("\n")+
      (s.next ? "\nNext, "+s.nextName+": "+s.next+"." : "\nThat's the top of the path.")+(s.cap < 100 ? "\nYour cues stop at habit: second nature needs ?hypno on and conditioning tier 1." : "")+
      (s.rest ? "\nRestin' from lessons till "+new Date(s.rest).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })+"." : "")+
      "\nCorrections: "+TRAIN.CORRECT_NAME[s.correct]+(s.locked ? ", switched off by limits" : "")+(s.correct !== "off" && s.chest ? ", chest and udders too" : "")+(s.correct === "firm" ? " · counted sets today: "+s.sets+" of "+s.setsMax : "")+
      (s.manners ? "\nManners: kept "+s.kept+", slipped "+s.slipped+(s.owed ? " · one's owed at the next lesson" : "") : "")+
      (s.speech ? "\nAnimal speech: "+(s.speaks ? "on, on the farm" : "on once "+(who ? "they're " : "you're ")+s.speakAt) : "")+
      (who ? "" : "\n?path corrections off|gentle|firm · ?path chest on|off · ?path sounds on|off");
  }
  function pathSet(mn, path, by){
    const T0 = trainOf(mn, true); if (!T0) return false;
    if (path){ T0.path = path; T0.by = by || mn; pathRec(T0, path); }
    else { T0.path = ""; T0.by = 0; trainSafe(mn); }
    saveLedger(); try { syncCompanions(true); } catch(e){}
    audit(by || mn, "PATH", mn+" "+(path || "off"));
    return true;
  }
  function pathCommand(sender, args, R){
    const a = (args || []).map(String), w0 = (a[0] || "").toLowerCase();
    if (!rec(sender) && !a.length) return R("🎓 You'll need to be on the farm's books first, sugar.");
    if (!a.length) return R(pathSay(sender, false));
    if (w0 === "off" || w0 === "stop" || w0 === "leave"){ if (!trainOf(sender) || !trainOf(sender).path) return R("🎓 You're not on a path, sugar."); pathSet(sender, "", sender); return R("🎓 Off the path. Everything you've learned stays in you, and it's all still there if you come back."); }
    if (w0 === "rest" || w0 === "pause"){
      const T0 = trainOf(sender); if (!T0 || !T0.path) return R("🎓 You're not on a path, sugar.");
      const hrs = Math.max(1, Math.min(24, parseInt(a[1], 10) || 2));
      T0.restUntil = Date.now() + hrs * 3600000; trainSafe(sender); saveLedger();
      return R("🎓 The drones'll leave you be for "+hrs+" hour"+(hrs === 1 ? "" : "s")+". ?path ready to have 'em back sooner.");
    }
    if (w0 === "ready" || w0 === "back"){ const T0 = trainOf(sender); if (T0){ T0.restUntil = 0; saveLedger(); } return R("🎓 Back on the drones' list, sugar."); }
    // their own settings, theirs alone (11g-train-correct.js): corrections, the chest tick-box, animal speech
    if (/^(corrections?|correct|discipline|chest|udders?|nipples?|tits|sounds?|speech|animal|talk)$/.test(w0)) return pathSettings(sender, w0, a, R);
    const own = pathWord(w0);
    if (own){
      if (!rec(sender)) return R("🎓 You'll need to be on the farm's books first, sugar.");
      pathSet(sender, own, sender);
      const s = trainState(sender);
      return R("🎓 You're on the "+TRAIN.PATHS[own].icon+" "+s.label.toLowerCase()+" path: "+s.rankName+" for now. The "+({ pony: "pony trainer", kennel: "kennel trainer", milking: "milkin'" })[TRAIN.PATHS[own].trainer]+
        " drones will come for you when they're on shift and you're about. When one calls a cue, do it: an emote with the word, or the move. ?path shows how far each cue's sunk in.");
    }
    // somebody else: ?path <who> [path|off]
    const last = (a[a.length - 1] || "").toLowerCase(), setTo = a.length > 1 && (pathWord(last) || last === "off") ? last : "";
    const t = resolveTarget((setTo ? a.slice(0, -1) : a).join(" "));
    if (!t) return R("🎓 ?path: yours · ?path pony|pup|kitty|cow: start one · ?path off · ?path rest [hours] · ?path corrections off|gentle|firm · ?path chest on|off · ?path sounds on|off · ?path <who> [pony|pup|kitty|cow|off]: for your pet (owners and lovers)");
    const may = t === sender || trainKeyholder(sender, t) || isProprietor(sender) || isStaff(sender);
    if (!setTo){ if (!may) return R("🎓 Only "+plainName(t)+", their owner or lovers, or the staff can look at their trainin', sugar."); return R(pathSay(t, t !== sender)); }
    if (t !== sender && !trainKeyholder(sender, t)) return R("🎓 Only "+plainName(t)+"'s owner or a lover can put them on a path, or take them off one.");
    if (!rec(t)) return R("🎓 "+plainName(t)+" isn't on the farm's books yet.");
    if (last === "off"){ pathSet(t, "", sender); if (t !== sender) tell(t, "🎓 "+plainName(sender)+" took you off your trainin' path, sugar."); return R("🎓 "+plainName(t)+" is off their path. What they learned stays."); }
    const p = pathWord(last); pathSet(t, p, sender);
    if (t !== sender) tell(t, "🎓 "+plainName(sender)+" put you on the "+TRAIN.PATHS[p].icon+" "+TRAIN.PATHS[p].label.toLowerCase()+" path, sugar. The trainer drones will come for you. ?path rest if you need a break; ?safe always stops a lesson.");
    return R("🎓 "+plainName(t)+" is on the "+TRAIN.PATHS[p].label.toLowerCase()+" path now.");
  }
  addCommand("path training", { topic: "work", private: true, run: (c) => pathCommand(c.sender, c.args, c.R) });
  if (W.__FARMHAND_TEST__) Object.assign(W, { __trainOf: trainOf, __trainState: trainState, __lessons: lessonsNow, __trainHeard: trainHeard, __trainFired: trainFired, __trainResolve: trainResolve, __trainFade: trainFadeTick, __trainStart: trainStart, __trainPlant: trainPlant, __trainSecond: trainSecondCount });
