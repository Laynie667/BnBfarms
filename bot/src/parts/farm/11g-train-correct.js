  /* WHAT'S IN THIS FILE (11g-train-correct.js)
     CORRECTIONS, COUNTED SETS, MANNERS AND ANIMAL SPEECH on the trainin' paths (Dec 8, drones step 5 batch 2). The rules
     and the maths are in shared/training.js (TRAIN.*), the trainer's own words in shared/drone.js (corr.*, set.*,
     manners.*, train.begged). The lessons themselves are 11c-training.js.

     Laynie, Dec 8: "Do what feels right, completely and fill in the gaps as you please". What she said yes to:
     • CORRECTIONS: Gentle by default for anyone on a path, told the first time how to change it; Firm only by their own
       pick; spank, paddle, crop, impact or pain in their limits switches them off. Only inside a lesson, never at random.
       The rear and thighs, and the chest or udders only with their tick-box (a cow's udders get a slap, the others a flick
       to the nipples). Never the face, head or neck.
         a miss            one: the hand (Gentle), the crop or the stock strap (Firm)
         a sloppy pose     a tap on the thigh till it's right (the chest or udders, half the time, with the tick-box)
         fightin' a cue    Firm: a counted set of 3 to 5, three a day at most; they count each one out loud ("one,
                           thank you, Trainer"), and losin' count starts it over, twice at most. Gentle: two swats.
       Each one is the game's own spank (or slap, or pinch) from the trainer drone's own hands, so the pupil's game feels
       it and their permissions still decide what lands (the drone's Companion runs it: extension/src/drone.js).
     • THE ROSY REAR: each one on the rear or thighs warms it, pink to red, fadin' over an hour (their Companion draws it,
       messes.js, and the room's Companions see it).
     • MANNERS, from the third rank up, on the farm: when their owner or a proprietor comes in, 30 seconds to kneel or greet
       them (an emote, their animal's sound, or just bein' on their knees); in a lesson, a thank you (or their sound) after
       a correction. A slip outside a lesson is owed at the next one; inside one it's settled there. One every 10 minutes
       at most.
     • ANIMAL SPEECH at the top rank: their own switch, the Companion does it (pettalk.js).
  */
  // (dayKey: 08-production.js)
  // their pick (Gentle unless they picked), and what actually happens (their limits, or little space, switch it off)
  function corrWant(mn){ const T0 = trainOf(mn); const m = T0 && T0.correct; return TRAIN.CORRECT_MODES.includes(m) ? m : TRAIN.CORRECT_DEFAULT; }
  const corrLocked = (mn) => limitBlocks(mn, "impact");
  function corrMode(mn){ return corrLocked(mn) ? "off" : corrWant(mn); }
  const chestLocked = (mn) => limitBlocks(mn, "chest");
  function corrChestOn(mn){ const T0 = trainOf(mn); return !!(T0 && T0.chest) && corrMode(mn) !== "off" && !chestLocked(mn); }
  function setsToday(T0){ return T0 && T0.sets && T0.sets.day === dayKey() ? T0.sets.n | 0 : 0; }
  function setsBump(T0){ const d = dayKey(); if (!T0.sets || T0.sets.day !== d) T0.sets = { day: d, n: 0 }; T0.sets.n++; }
  function trainShownRank(mn, path){ const T0 = trainOf(mn); if (!T0 || !TRAIN.PATHS[path]) return 0; return TRAIN.shownRank(trainScore(mn, path), trainGates(mn), pathRec(T0, path).best || 0); }
  const mannersRec = (T0) => (T0.manners = T0.manners || { kept: 0, slipped: 0 });

  // ── where it lands, and which of the game's touches it is ──
  function corrPlace(how, path, chest){
    if (chest) return path === "cow" ? "udders" : "nipples";
    const thigh = () => (Math.random() < 0.5 ? "left thigh" : "right thigh");
    if (how === "sloppy") return thigh();
    const r = Math.random(); return r < 0.45 ? "rump" : r < 0.7 ? "ass" : r < 0.85 ? "sit spot" : thigh();
  }
  // the hand (Spank, Slap, Pinch), or the crop the trainer's holdin' (SpankItem). The milkin' drone's strap is its hand in
  // the game (there's no strap to hold), and its lines say strap.
  function corrAct(d, mode, place){
    const group = TRAIN.PLACES[place] || "ItemButt", tool = mode === "firm" && d.type !== "milking";
    if (group === "ItemBreast") return { name: "Slap", group };
    if (group === "ItemNipples") return { name: tool ? "SpankItem" : "Pinch", group };
    return { name: tool ? "SpankItem" : "Spank", group };
  }
  // the drone steps up beside them first (on the map, the game only lets it touch somebody within reach)
  function corrClose(d, t){
    const p = posOf(d.mn), q = posOf(t);
    if (p && q && droneDist(p, q) > 1){ const b = spotBeside(t); if (b){ lead(d.mn, b, false, "to correct its pupil"); return 2400; } }
    return 300;
  }
  // a line said and a touch landed: the drone's Companion says it and runs the game's own activity on them
  function corrLand(d, j, key, place, act, n, add){
    const t = j.t, k = Math.max(1, Math.min(3, n | 0 || 1));
    if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "swat", key, vars: { t: plainName(t), a: j.a, z: place }, t, act, n: k, now: true }, d.mn));
    if (add > 0 && act.group !== "ItemBreast" && act.group !== "ItemNipples" && hasCompanion(t)) enqueue(makeMsg("rosy", { add: Math.round(add * k * 1000) / 1000 }, t));
    corrFirstTell(t);
    audit(d.mn, "TRAIN_CORRECT", t+" "+key+" "+place+(k > 1 ? " x"+k : ""));
  }
  // the first one: what that was, and how to change it
  function corrFirstTell(t){
    const T0 = trainOf(t); if (!T0 || T0.corrTold) return;
    T0.corrTold = true; saveLedger();
    const firm = corrMode(t) === "firm";
    later(() => tell(t, "🎓 That was a correction, sugar. On a path, a miss earns one. "+(firm
      ? "You're on Firm: the crop (the stock strap for cows), and fightin' a cue earns a counted set. Rump and thighs only, never anywhere else. ?path corrections gentle for just the hand, ?path corrections off to stop them."
      : "You're on Gentle: the drone's hand, on your rump or thighs, never anywhere else. ?path corrections off stops them; ?path corrections firm brings the crop and counted sets.")+
      " It's in your 🌾 panel's 🎓 Training too. ?safe always stops a lesson."), 2500);
  }

  // ── one correction: how is "miss" | "sloppy" | "fought" | "owed" | "forgot". Gives back how long it takes (0: none) ──
  function trainCorrect(d, j, how){
    const t = j.t, mode = corrMode(t), T0 = trainOf(t), L0 = lessonsNow().get(t);
    if (mode === "off" || !T0 || !L0 || d.job !== j) return 0;
    const wait = corrClose(d, t), v = { t: plainName(t), a: j.a };
    if (how === "fought"){
      if (mode === "firm" && setsToday(T0) < TRAIN.SETS_PER_DAY){ setStart(d, j, L0, wait); return 1; }
      later(() => { if (d.job === j) corrLand(d, j, "corr.double", "rump", corrAct(d, "gentle", "rump"), 2, TRAIN.ROSY_ADD.swat); }, wait);
      return wait + 2500;
    }
    if (how === "owed" || how === "forgot") trainSay(d, how === "owed" ? "manners.owed" : "manners.forgot", v);
    const chest = how === "sloppy" && corrChestOn(t) && Math.random() < 0.5;
    const place = corrPlace(how, j.path, chest), act = corrAct(d, mode, place);
    const key = how === "sloppy" ? (chest ? "corr.chest" : "corr.tap") + (mode === "firm" ? ".firm" : "") : mode === "firm" ? "corr.firm" : "corr.gentle";
    const add = how === "sloppy" ? TRAIN.ROSY_ADD.tap : mode === "firm" ? TRAIN.ROSY_ADD.firm : TRAIN.ROSY_ADD.swat;
    const at = wait + (how === "owed" || how === "forgot" ? 2500 : 0);
    later(() => { if (d.job === j) corrLand(d, j, key, place, act, 1, add); }, at);
    // from the third rank up: a thank you is due after it (not after the one for forgettin' a thank you)
    if (how !== "forgot" && trainShownRank(t, j.path) >= TRAIN.MANNERS_RANK) L0.thanks = { until: Date.now() + at + TRAIN.MANNERS_MS };
    return at + 1500;
  }

  // ── a counted set (Firm, for fightin' a second-nature cue) ──
  function setStart(d, j, L0, wait){
    const t = j.t, T0 = trainOf(t), n = TRAIN.SET_SIZE[0] + Math.floor(Math.random() * (TRAIN.SET_SIZE[1] - TRAIN.SET_SIZE[0] + 1));
    setsBump(T0); saveLedger();
    L0.set = { n, i: 0, lost: 0, wait: false, next: Date.now() + (wait || 0) + 4000, until: 0 };
    j.setMs = (j.setMs || 0) + 6 * 60000;   // (the lesson's time limit stretches for it)
    later(() => { if (d.job === j) trainSay(d, "set.start", { t: plainName(t), a: j.a, k: TRAIN.countWord(n) }); }, wait || 0);
    if (!T0.setTold){ T0.setTold = true; later(() => tell(t, "🎓 A counted set, sugar: "+n+". Count each one out loud as it lands, like \"one, thank you, Trainer\". Lose count and it starts over, twice at most. ?safe stops it, always."), 1500 + (wait || 0)); }
    audit(d.mn, "TRAIN_SET", t+" "+n);
  }
  // the drill's turn while a set's on (trainStep)
  function setStep(d, j, L0, now){
    const S = L0.set;
    if (S.wait){ if (now >= S.until) setLost(d, j, L0); return; }
    if (now < S.next) return;
    const place = corrPlace("set", j.path, false);
    corrLand(d, j, "set.stroke", place, corrAct(d, "firm", place), 1, TRAIN.ROSY_ADD.set);
    S.wait = true; S.until = now + TRAIN.COUNT_MS;
  }
  function setLost(d, j, L0){
    const S = L0.set, now = Date.now(), v = { t: plainName(j.t), a: j.a, k: TRAIN.countWord(S.n), z: "rump" };
    S.lost++; S.wait = false;
    if (S.lost > TRAIN.COUNT_RESTARTS){ trainSay(d, "set.mercy", v); L0.set = null; j.next = now + CUE_GAP_MS + 2000; return; }
    trainSay(d, "set.lost", v); S.i = 0; S.next = now + 4500;
  }
  // what they said, while a stroke waits for its count (trainHeard): true when it was a count
  function setCounted(mn, text){
    const L0 = state.lessons && state.lessons.get(mn), S = L0 && L0.set; if (!S || !S.wait) return false;
    const said = TRAIN.countHeard(text, S.i + 1); if (!said) return false;
    const D = dronesNow().get(L0.d), j = D && D.job && D.job.kind === "train" && D.job.t === mn ? D.job : null;
    if (!j){ L0.set = null; return false; }
    if (said === "wrong"){ setLost(D, j, L0); return true; }
    S.i++; S.wait = false;
    const now = Date.now();
    if (S.i >= S.n){ trainSay(D, "set.done", { t: plainName(mn), a: j.a, k: TRAIN.countWord(S.n), z: "rump" }); L0.set = null; j.next = now + CUE_GAP_MS; const T0 = trainOf(mn); if (T0){ mannersRec(T0).kept++; saveLedger(); } }
    else S.next = now + 2500;
    return true;
  }

  // ── a thank you after a correction (inside a lesson) ──
  function thanksHeardIn(mn, text){
    const L0 = state.lessons && state.lessons.get(mn); if (!L0 || !L0.thanks) return;
    if (!TRAIN.thanksHeard(text, trainNoise(mn))) return;
    L0.thanks = null;
    const D = dronesNow().get(L0.d), j = D && D.job && D.job.kind === "train" && D.job.t === mn ? D.job : null;
    const T0 = trainOf(mn); if (T0){ mannersRec(T0).kept++; saveLedger(); }
    if (j) trainSay(D, "manners.thanks", { t: plainName(mn), a: j.a });
  }
  // the drill's turn: a thank you that never came (trainStep)
  function thanksTick(d, j, L0, now){
    if (!L0.thanks || now < L0.thanks.until) return false;
    L0.thanks = null;
    const T0 = trainOf(j.t); if (!T0) return false;
    mannersRec(T0).slipped++;
    if (corrMode(j.t) === "off" || now - (T0.mannersAt || 0) < TRAIN.MANNERS_GAP_MS){ saveLedger(); return false; }
    T0.mannersAt = now; saveLedger();
    const took = trainCorrect(d, j, "forgot");
    if (took) j.next = Math.max(j.next || 0, now + took + 3000);
    return !!took;
  }
  // a slip owed from outside a lesson: settled when the drill starts (trainStep)
  function owedTick(d, j){
    if (j.owedDone) return 0; j.owedDone = true;
    const T0 = trainOf(j.t); if (!T0 || !T0.owed) return 0;
    T0.owed = 0; saveLedger();
    return trainCorrect(d, j, "owed");
  }

  // ── manners when their owner or a proprietor comes in (16-listeners.js, on a join) ──
  const mannersNow = () => state.manners || (state.manners = new Map());   // pupil → { by, until }
  function trainOwnerOf(mn){ const C = charFor(mn); try { return C && C.Ownership ? Number(C.Ownership.MemberNumber) || 0 : 0; } catch(e){ return 0; } }
  function mannersDue(p, now){
    const T0 = trainOf(p), r = rec(p);
    if (!T0 || !T0.path || !TRAIN.PATHS[T0.path] || !r) return false;
    if ((T0.restUntil || 0) > now || (r.quietUntil || 0) > now) return false;
    if (onShiftDrone(p) || farmBusy(p) || mannersNow().has(p) || lessonsNow().has(p)) return false;
    if ((now - ((state.lastSpoke && state.lastSpoke.get(p)) || 0)) / 60000 > PUPIL_IDLE_MIN) return false;
    return trainShownRank(p, T0.path) >= TRAIN.MANNERS_RANK;
  }
  function trainMannersJoin(mn){
    if (!mn || mn === CFG.BOT_MEMBER) return;
    const now = Date.now(), seen = state.mannersSeen || (state.mannersSeen = new Map()), was = seen.get(mn) || 0;
    seen.set(mn, now);
    if (now - was < TRAIN.MANNERS_GAP_MS) return;   // (back from a blip, or in and out: no fuss)
    const prop = isProprietor(mn);
    for (const c of W.ChatRoomCharacter || []){
      const p = c && c.MemberNumber; if (!p || p === mn || p === CFG.BOT_MEMBER) continue;
      if (!prop && trainOwnerOf(p) !== mn) continue;
      if (!mannersDue(p, now)) continue;
      mannersNow().set(p, { by: mn, until: now + TRAIN.MANNERS_MS });
      later(() => mannersResolve(p), TRAIN.MANNERS_MS + 800);
    }
  }
  // what they said or emoted while they owe a greetin' (trainHeard)
  function mannersHeardFrom(mn, text){
    const M = state.manners && state.manners.get(mn); if (!M) return;
    if (!TRAIN.mannersHeard(text, trainNoise(mn))) return;
    mannersNow().delete(mn);
    mannersKept(mn, M);
  }
  function mannersKept(mn, M){
    const T0 = trainOf(mn); if (!T0) return;
    mannersRec(T0).kept++; saveLedger();
    const now = Date.now();
    if (now - (state.mannersPraiseAt || 0) < 60000) return;   // (a proprietor walkin' in on a whole herd: one line, not ten)
    state.mannersPraiseAt = now;
    later(() => { if (charFor(mn)) emote(TRAIN.trainLine("manners", { n: plainName(mn), a: trainAnimal(mn, T0.path), o: plainName(M.by) }), mn); }, 1500);
  }
  function mannersResolve(p){
    const M = state.manners && state.manners.get(p); if (!M) return;
    mannersNow().delete(p);
    const C = charFor(p), T0 = trainOf(p); if (!C || !T0) return;
    if (TRAIN.kneelingPose(C.ActivePose)){ mannersKept(p, M); return; }   // (down on their knees without a word: that counts)
    mannersRec(T0).slipped++;
    const now = Date.now(), owe = corrMode(p) !== "off" && now - (T0.mannersAt || 0) >= TRAIN.MANNERS_GAP_MS;
    if (owe){ T0.mannersAt = now; T0.owed = 1; }
    saveLedger();
    audit(CFG.BOT_MEMBER, "TRAIN_MANNERS", p+" slip "+M.by);
    tell(p, "🎓 "+plainName(M.by)+" came in and you didn't kneel or greet them, sugar. That's a slip in your manners"+(owe ? ", and the drones have it in their book: it's settled at your next lesson." : ", and it's in your book."));
  }
  // ?safe: nothing owed hangs over them right now
  function mannersSafe(mn){ if (state.manners) state.manners.delete(mn); }

  // ── ?path corrections | chest | sounds ──
  function pathSettings(sender, w0, a, R){
    const T0 = trainOf(sender, true); if (!T0) return R("🎓 You'll need to be on the farm's books first, sugar.");
    const v = String(a[1] || "").toLowerCase();
    if (/^(corrections?|correct|discipline)$/.test(w0)){
      if (!v) return R("🎓 Corrections: "+TRAIN.CORRECT_NAME[corrMode(sender)]+(corrLocked(sender) ? ", because your limits switch them off" : "")+
        ". ?path corrections off · gentle (the drone's hand on your rump or thighs) · firm (the crop or the stock strap, and counted sets when you fight a cue).");
      if (!TRAIN.CORRECT_MODES.includes(v)) return R("🎓 ?path corrections off, gentle or firm, sugar.");
      T0.correct = v; saveLedger(); try { syncCompanions(true); } catch(e){}
      audit(sender, "TRAIN_CORRECT_SET", v);
      if (v !== "off" && corrLocked(sender)) return R("🎓 Noted, but your limits switch corrections off, so they stay off till your limits change.");
      return R(v === "off" ? "🎓 Corrections off. A miss is just a miss now: no swats, nothin' owed." :
        v === "firm" ? "🎓 Firm it is: the crop for ponies and pets, the stock strap for cows, and fightin' a cue earns a counted set, three a day at most. Rump and thighs only. ?safe always stops a lesson." :
        "🎓 Gentle: the drone's hand, on your rump or thighs, and nothin' more.");
    }
    if (/^(chest|udders?|nipples?|tits)$/.test(w0)){
      const on = /^(on|yes|1|true)$/.test(v) ? true : /^(off|no|0|false)$/.test(v) ? false : !T0.chest;
      if (on && chestLocked(sender)) return R("🎓 Your limits rule out the chest, sugar, so that stays off.");
      T0.chest = on; saveLedger(); try { syncCompanions(true); } catch(e){}
      return R(on ? "🎓 Chest and udders too, then: a sloppy pose can earn "+(T0.path === "cow" ? "a slap on the udders" : "a flick to the nipples")+" instead of the thigh, half the time. Never the face, head or neck." : "🎓 Chest and udders off: the rump and thighs only.");
    }
    // animal speech (the Companion does it: pettalk.js)
    const on = /^(on|yes|1|true)$/.test(v) ? true : /^(off|no|0|false)$/.test(v) ? false : !T0.speech;
    T0.speech = on; saveLedger(); try { syncCompanions(true); } catch(e){}
    const P = TRAIN.PATHS[T0.path], top = P ? P.ranks[TRAIN.SPEAK_RANK] : "the top rank";
    return R(on ? "🎓 Animal speech on. Once you're "+top+", what you say in the room on the farm comes out in your animal's sounds, a word or two leakin' through. Whispers stay as you type them, and any line with a safeword in it goes out exactly as typed. Needs your Companion."
      : "🎓 Animal speech off: your words are your own.");
  }
  if (W.__FARMHAND_TEST__) W.__trainCorr = { corrMode, corrWant, corrChestOn, trainCorrect, setStart, setStep, setCounted, setLost, thanksTick, owedTick, trainMannersJoin, mannersResolve, mannersNow, trainShownRank, setsToday, corrAct, corrPlace };
