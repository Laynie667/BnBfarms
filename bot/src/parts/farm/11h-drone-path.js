  /* WHAT'S IN THIS FILE (11h-drone-path.js)
     THE DRONES' OWN PATHS (Dec 9, drones step 5, batch 3). The ranks, the protocols and the maths are in
     shared/dronepath.js (DPATH.*); the drone's own lines are in shared/drone.js. This is the farm girl's side.

     Laynie, Dec 9: "sounds good, knock it out dear~ fill any gaps, and dont make it too easy or short".

     • A DRONE'S PATH, each kind its own (the six core protocols shared by every kind it works as). Kept on their record
       (r.dpath): the protocols, and for each kind its hours on shift, its work, its inspections passed, its best rank.
       Every ten minutes on shift a little sinks in; every job, use and hourly report sinks that kind's own; hypno sinks the
       rawest two. A new rank: the drone says so, the farm logs it, and they're told what the next one needs.
     • ?drone inspect <who|unit>: a proprietor, or the drone's own owner or lovers, has the farm run it through its
       protocols. At the keyboard (it's said somethin' of its own in the last 3 minutes) it answers each itself, 30
       seconds apiece; a habit protocol its body starts for it, a second-nature one its body does. Away, its program
       answers what's sunk in and can't answer what isn't. Silence is never a fault; a wrong answer, an answer out of
       protocol (from Senior unit up), movin' or talkin' in Standby are. One fault or none, everything programmed: passed,
       and one inspection every half hour counts toward a rank. Faults are owed as strokes, if its corrections are on.
     • ?drone correct <who|unit> [count] [trainer]: it presents and counts every stroke in protocol ("One. This unit thanks
       you."). By the hand of whoever asked (the game's own spank, crop or slap on its rump or thighs: anywhere else isn't
       counted), or a trainer drone's. A wrong count, or none in 20 seconds, adds one (three at most); away, its program
       counts. Its corrections setting holds (?path corrections), its limits hold, three counted sets a day, ?safe ends it.
     • THE UNIT NUMBER, OFF SHIFT: once Designation's second nature (?hypno on, conditioning tier 1) and it's made Model
       unit, anybody on the farm sayin' its number reaches it: give in (attention, its number, the farm's protocol in its
       mouth) or fight it. Once every ten minutes at most, only when it's at the keyboard, never in quiet time or snoozed.
  */
  const DP_LIVE_MS = 3 * 60000;       // said somethin' of its own this recently: at the keyboard
  const DP_INSPECT_MAX_MS = 12 * 60000;
  const DP_CORRECT_IDLE_MS = 2 * 60000;  // by hand: no stroke this long and it lapses
  const DP_TRAINER_GAP_MS = 9000;      // a trainer drone's strokes
  const dpOf = (mn, create) => { const r = rec(mn, !!create); if (!r) return null; if (!r.dpath && create) r.dpath = { core: {}, kinds: {} }; const p = r.dpath; if (p){ p.core = p.core || {}; p.kinds = p.kinds || {}; if (!p.v2){ p.v2 = 1; DPATH.seedNewCore(p.core); } if (!p.v3){ p.v3 = 1; for (const k of Object.keys(p.kinds)) if (p.kinds[k] && p.kinds[k].p) DPATH.seedNewKind(k, p.kinds[k].p); } if (!p.v4){ p.v4 = 1; for (const k of Object.keys(p.kinds)) if (p.kinds[k] && p.kinds[k].p) DPATH.seedNewKind(k, p.kinds[k].p); } } return p || null; };   // (v2: Acknowledge, Kneel, Count; v3: the chore drones' and trainers' new three each. Dec 9)
  const dpKind = (p, k) => (p.kinds[k] = p.kinds[k] || { p: {}, ms: 0, jobs: 0, insp: 0, best: 0, inspAt: 0 });
  const dpVals = (p, k, id) => (DPATH.isCore(id) ? p.core : dpKind(p, k).p);
  const dpVal = (p, k, id) => Number((dpVals(p, k, id)[id] || {}).v) || 0;
  function dpSetVal(p, k, id, v){ dpVals(p, k, id)[id] = { v: Math.round(Math.max(0, Math.min(100, v)) * 10) / 10, at: Date.now() }; }
  const dpCap = (mn) => { const g = trainGates(mn); return DPATH.capFor(g.hypno, g.tier); };
  const dpX = (mn) => DPATH.learnX(trainUnder(mn), trainGates(mn).corr);
  const kindLabel = (k) => (DRONE_TYPES[k] || DRONE_TYPES.labour).label.toLowerCase();
  const countCap = (n) => { const w = TRAIN.countWord(n); return w.charAt(0).toUpperCase() + w.slice(1); };
  const dpOwnSpoke = (mn) => (state.ownSpoke && state.ownSpoke.get(mn)) || 0;
  // a protocol moved by how it went (hand/habit/second, slip, fought, auto)
  function dpGain(mn, k, id, how){
    const p = dpOf(mn, true); if (!p) return 0;
    const was = dpVal(p, k, id), now = DPATH.gainProto(was, how, dpX(mn), dpCap(mn));
    dpSetVal(p, k, id, now); return now - was;
  }
  // a little sunk in by practice (time, work): this much, scaled by how they learn, never past the cap
  function dpAdd(mn, k, ids, amt){
    const p = dpOf(mn, true); if (!p) return;
    const x = dpX(mn), cap = dpCap(mn);
    for (const id of ids){ const was = dpVal(p, k, id); dpSetVal(p, k, id, Math.max(was, Math.min(cap, was + amt * x))); }
  }
  // said by the drone, right away (an inspection keeps its own time)
  function dpSay(d, key, vars, wait){
    const go = () => { if (hasCompanion(d.mn) && dronesNow().get(d.mn) === d) enqueue(makeMsg("drone", { do: "say", key, vars: Object.assign({ f: kindLabel(d.type) }, vars || {}), now: true }, d.mn)); };
    if (wait) later(go, wait); else go();
  }
  function dronePose(d, pose){ if (d.type !== "nugget" && hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "pose", pose }, d.mn)); }
  // an inspection, a correction: the program stops fixin' its words ("Talks like a unit"), so what comes out is its own
  function dpOwnWords(d, on){ if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "own", on: !!on }, d.mn)); }

  // ── how far up ──
  function dpStats(mn, k){
    const p = dpOf(mn); if (!p) return { score: 0, hours: 0, jobs: 0, insp: 0, second: false };
    const kp = dpKind(p, k);
    return { score: DPATH.scoreOf(k, p.core, kp.p), hours: (kp.ms || 0) / 3600000, jobs: kp.jobs || 0, insp: kp.insp || 0, second: DPATH.allSecond(k, p.core, kp.p) };
  }
  function dpRank(mn, k){ const p = dpOf(mn); if (!p) return 0; return DPATH.shownRank(dpStats(mn, k), trainGates(mn), (p.kinds[k] && p.kinds[k].best) || 0); }
  const dpBest = (p) => Math.max(0, ...Object.values(p.kinds || {}).map(x => (x && x.best) || 0));
  function dpRankTell(d){ if (hasCompanion(d.mn)) { const r = dpRank(d.mn, d.type); enqueue(makeMsg("drone", { do: "rank", rank: r, name: DPATH.RANKS[r] }, d.mn)); } }
  function dpRankCheck(mn, k){
    const p = dpOf(mn); if (!p || !DRONE_TYPES[k]) return;
    const kp = dpKind(p, k), r = DPATH.rankOf(dpStats(mn, k), trainGates(mn));
    if (r <= (kp.best || 0)) return;
    kp.best = r; saveLedger();
    const name = DPATH.RANKS[r], d = dronesNow().get(mn);
    audit(CFG.BOT_MEMBER, "DRONE_RANK", mn+" "+k+" "+r);
    log("Drone rank: "+plainName(mn)+", "+name+" as a "+kindLabel(k));
    if (d && d.type === k){ dpSay(d, r === 5 ? "rank.empty" : "rank.up", { r: name }); dpRankTell(d); }
    later(() => {
      if (charFor(mn)) emote(DPATH.pathLine("rank", { n: plainName(mn), u: droneUnitName(p.unit || "00"), r: name, f: kindLabel(k) }), mn);
      const next = DPATH.nextNeed(dpStats(mn, k), trainGates(mn), r);
      tell(mn, "🤖 You've made "+name+" as a "+kindLabel(k)+", sugar."+
        (r === DPATH.PROTOCOL_RANK ? " From here every answer in an inspection is in protocol: \"this unit\", never I, me or my." : "")+
        (r === DPATH.TRIGGER_RANK ? " From here, once Designation's second nature, your number reaches you off shift on the farm." : "")+
        (r >= 2 ? " Your shifts start deeper now." : "")+
        (next.length ? " Next is "+DPATH.RANKS[r + 1]+": "+next.join(", ")+"." : " There's nothin' past that."));
    }, 5000);
    try { syncCompanions(true); } catch(e){}
  }

  // ── on shift (droneFrom, droneTick: 11b-drones.js) ──
  function dpShiftStart(d){
    const p = dpOf(d.mn, true); if (!p) return;
    p.unit = d.unit; p.kind = d.type; dpKind(p, d.type);
    const now = Date.now(); d.dpAt = now; d.dpTickAt = now;
    dpRankTell(d);
    saveLedger();
  }
  function dpTick(d){
    const now = Date.now(), p = dpOf(d.mn, true); if (!p) return;
    if (!d.dpAt){ dpShiftStart(d); return; }
    if (now - d.dpAt >= 60000){ const kp = dpKind(p, d.type); kp.ms = (kp.ms || 0) + Math.min(now - d.dpAt, 120000); d.dpAt = now; }
    if (now - (d.dpTickAt || now) >= DPATH.TICK_MS){
      d.dpTickAt = now;
      dpAdd(d.mn, d.type, ["designation", "attention", "standby", "report"], DPATH.TICK_GAIN.core);
      dpAdd(d.mn, d.type, (DPATH.KIND_PROTOCOLS[d.type] || []).filter(x => !x.beg).map(x => x.id), DPATH.TICK_GAIN.kind);
      if (d.x && d.x.kneel && d.type !== "nugget") dpAdd(d.mn, d.type, ["kneel"], DPATH.TICK_GAIN.core);   // (kept on its knees: it learns them, routines batch 2)
      saveLedger(); dpRankCheck(d.mn, d.type);
    }
  }
  // its work (droneCount, 11f-drone-shift.js): a job, a use (or a load into a nugget), the hourly report
  function dpWork(mn, what){
    const d = dronesNow().get(mn); if (!d) return;
    const p = dpOf(mn, true); if (!p) return;
    const kp = dpKind(p, d.type), own = DPATH.KIND_PROTOCOLS[d.type] || [];
    if (what === "job" || what === "use"){ kp.jobs = (kp.jobs || 0) + 1; }
    if (what === "job"){ dpAdd(mn, d.type, own.filter(x => !x.beg).map(x => x.id), 1.0); dpAdd(mn, d.type, ["gratitude"], 0.3); }
    else if (what === "use"){ dpAdd(mn, d.type, own.filter(x => x.beg).map(x => x.id), 0.8); dpAdd(mn, d.type, ["gratitude"], 0.5);
      if (d.type === "sex" || d.type === "nugget") dpAdd(mn, d.type, own.filter(x => !x.beg).map(x => x.id), 0.5); }
    else if (what === "report") dpAdd(mn, d.type, ["report"], 1.5);
    dpRankCheck(mn, d.type);
  }

  // ── findin' a drone: by name, or by its unit number ("04", "unit 4", "#4") ──
  function dpFind(arg){
    const a = String(arg || "").trim(); if (!a) return null;
    const all = [...dronesNow().values()].filter(x => charFor(x.mn));
    const num = /^(?:unit\s*)?#?(\d{1,4})$/i.exec(a);
    if (num){ const n = parseInt(num[1], 10), byUnit = all.find(x => parseInt(x.unit, 10) === n); if (byUnit) return byUnit; }
    const t = resolveTarget(a); return (t && all.find(x => x.mn === t)) || null;
  }
  // split "<who> [count] [trainer]": a unit number first is the drone; a number after it is the count
  function dpArgs(args){
    const a = (args || []).map(String).filter(Boolean), who = [];
    let i = 0, n = 0, trainer = false;
    if (a[i] && /^unit$/i.test(a[i])) who.push(a[i++]);
    if (a[i] && /^#?\d{1,4}$/.test(a[i])) who.push(a[i++]);
    else while (i < a.length && !/^\d{1,2}$/.test(a[i]) && !/^(trainer|drone|hand)$/i.test(a[i])) who.push(a[i++]);
    for (; i < a.length; i++){ if (/^\d{1,2}$/.test(a[i])) n = Number(a[i]); else if (/^(trainer|drone)$/i.test(a[i])) trainer = true; }
    return { who: who.join(" "), n, trainer };
  }
  function dpMayTouch(sender, d, R, what){
    if (!d) { R("🤖 That's not a drone on shift, sugar. ?drones shows who is."); return false; }
    if (d.mn === sender){ R("🤖 Not your own "+what+", sugar. Somebody who holds your key does that."); return false; }
    if (!canReleaseDrone(sender, d.mn)){ R("🤖 Only a proprietor, or "+plainName(d.mn)+"'s own owner or lovers, can "+what+" that drone."); return false; }
    if (!hasCompanion(d.mn)){ R("🤖 "+droneLabel(d)+"'s Companion isn't answerin' just now, sugar."); return false; }
    if (!onMap(d.mn) || !inRoom()){ R("🤖 "+droneLabel(d)+" isn't out on the map, sugar."); return false; }
    if (quietNow(d.mn)){ R("🤖 "+droneLabel(d)+" is bein' kept quiet right now, sugar. Leave it be a while."); return false; }
    if (d.job){ R("🤖 "+droneLabel(d)+" is busy right now, sugar. Try again when it's done."); return false; }
    return true;
  }

  // ── ?drone inspect ──
  function droneInspectCmd(sender, args, R){
    const x = dpArgs(args);
    if (!x.who) return R("🤖 ?drone inspect <who or unit number>: the farm runs a drone through its protocols, one by one. At the keyboard it answers each itself; away, its program answers what's sunk in. Faults are owed as strokes (?drone correct). For proprietors, and the drone's own owner and lovers.");
    const d = dpFind(x.who);
    if (!dpMayTouch(sender, d, R, "inspect")) return;
    inspectStart(d, sender);
    R("🤖 Inspectin' "+droneLabel(d)+": "+DPATH.inspectOrder(d.type).length+" protocols. I'll whisper you how it does.");
  }
  function inspectStart(d, by, o){
    const now = Date.now(), live = now - dpOwnSpoke(d.mn) < DP_LIVE_MS, rank = dpRank(d.mn, d.type), sd = o && o.senior;
    d.job = { kind: "inspect", free: true, by, list: DPATH.inspectOrder(d.type), i: 0, open: null, next: now + 4000, at: now, live, res: [], slips: 0, rank,
      senior: sd ? sd.mn : 0, byName: sd ? droneUnitName(sd.unit) : "" };
    droneBusy(d.mn, true); dpOwnWords(d, true);
    const p = posOf(d.mn), q = posOf(by);
    if (!(d.type === "nugget" && d.cased) && p && q && droneDist(p, q) > 1){ const b = spotBeside(by); if (b){ lead(d.mn, b, false, "to be inspected"); d.job.next = now + 7000; } }
    dpSay(d, "insp.start", { t: d.job.byName || plainName(by) });
    const byName = d.job.byName;   // (read now: by the time the tell goes, ?safe may have ended it)
    if (live) later(() => tell(d.mn, "🤖 INSPECTION, by "+(byName ? byName+", a senior unit" : plainName(by))+". The program calls your protocols one at a time; answer each yourself, 30 seconds apiece. What's sunk in deep enough, your body starts or does for you. It stops fixin' your words while it checks you: what comes out is yours."+
      (rank >= DPATH.PROTOCOL_RANK ? " You're a "+DPATH.RANKS[rank]+": every answer in protocol, \"this unit\", never I, me or my." : "")+" Faults are owed as strokes. ?safe stops it."), 1500);
    audit(by, "DRONE_INSPECT", String(d.mn));
  }
  function inspectStep(d){
    const j = d.job, now = Date.now();
    if (!charFor(j.by)){ inspectEnd(d, "gone"); return; }
    if (now - j.at > DP_INSPECT_MAX_MS){ inspectEnd(d, "late"); return; }
    const o = j.open;
    if (o){
      const C = charFor(d.mn), pose = C && C.ActivePose;
      if (o.proto.check === "still"){ const q = posOf(d.mn); if (q && o.from && droneDist(q, o.from) > 0) o.broke = "moved"; }
      // Furniture (routines batch 3): down on all fours, then held there without a move or a word for 30 seconds
      if (o.proto.check === "fours"){
        const q = posOf(d.mn);
        if (!o.down && DPATH.heard(o.proto, "", { pose, unit: d.unit })){ o.down = now; o.from = q; o.until = Math.max(o.until, now + DPATH.FOURS_MS + 2000); }
        if (o.down){
          if (q && o.from && droneDist(q, o.from) > 0) o.broke = "moved";
          if (o.broke){ inspectResolve(d, "slip"); return; }
          if (now - o.down >= DPATH.FOURS_MS){ inspectResolve(d, "pass"); return; }
        }
        if (now >= o.until) inspectResolve(d, null);
        return;
      }
      if ((o.proto.check === "pose" || o.proto.check === "present" || o.proto.check === "kneel") && DPATH.heard(o.proto, "", { pose, unit: d.unit })){ inspectResolve(d, "pass"); return; }
      if (now >= o.until) inspectResolve(d, null);
      return;
    }
    if (now < j.next) return;
    if (j.i >= j.list.length){ inspectEnd(d, "done"); return; }
    inspectCall(d, j.list[j.i++]);
  }
  // the program puts it in the pose a protocol wants when it answers by itself
  function inspectAutoPose(d, id){
    if (id === "attention") dronePose(d, DPATH.ATTENTION_POSE);
    else if (id === "kneel") dronePose(d, { lower: "Kneel" });
    else if (id === "furniture") dronePose(d, DPATH.FOURS_POSE);   // (routines batch 3)
    else if (id === "position") dronePose(d, { lower: "Kneel" });   // (routines batch 4: the sex drone, on its knees)
  }
  function inspectCall(d, id){
    const j = d.job, now = Date.now(), proto = DPATH.protocolOf(d.type, id), p = dpOf(d.mn, true);
    if (!proto || !p){ j.next = now; return; }
    const g = trainGates(d.mn);
    let stage = DPATH.stageOf(dpVal(p, d.type, id));
    if (stage === "second" && !(g.hypno && g.tier >= 1)) stage = "habit";
    const vars = { c: proto.say, t: j.byName || plainName(j.by) };
    dpSay(d, "insp.call", vars);
    // away, or second nature: the program, or the body, answers by itself
    if (!j.live || stage === "second"){
      if (stage === "hand"){ dpSay(d, "insp.unprog", vars, 1600); j.res.push({ id, how: "unprog" }); j.next = now + 5000; return; }
      dpSay(d, "insp.auto."+id, vars, 1600); inspectAutoPose(d, id);
      const how = stage === "second" ? "second" : "auto";
      dpGain(d.mn, d.type, id, how); j.res.push({ id, how }); j.next = now + 7000;
      if (j.live) later(() => tell(d.mn, "🤖 "+proto.say+": your body did it before you could think about it."), 2500);
      return;
    }
    j.open = { id, proto, stage, at: now, until: now + (proto.check === "still" ? DPATH.STILL_MS + 2000 : proto.check === "fours" ? DPATH.WINDOW_MS + DPATH.FOURS_MS + 2000 : DPATH.WINDOW_MS), from: posOf(d.mn), tried: "", broke: "", why: "", habitText: "", down: 0 };
    if (stage === "habit"){
      const text = DPATH.pathLine("habit", { n: plainName(d.mn), c: proto.say });
      j.open.habitText = text;
      later(() => { if (j.open && j.open.id === id) enqueue(makeMsg("hypno", { do: "habit", text, pose: id === "attention" ? DPATH.ATTENTION_POSE : id === "furniture" ? DPATH.FOURS_POSE : null }, d.mn)); }, 1500);
    }
    later(() => { if (j.open && j.open.id === id) tell(d.mn, "🤖 "+proto.say.toUpperCase()+": "+DPATH.hintFor(proto, d.unit)+"."+(stage === "habit" ? " Your body's already startin' it: finish it." : "")); }, 800);
  }
  // somethin' it said of its own, while a protocol's open (true: it was the inspection's)
  function inspectHeard(d, text){
    const j = d.job, o = j && j.open; if (!o) return false;
    const plain = (s) => String(s || "").replace(/^\*+/, "").replace(/\s+/g, " ").trim();
    if (o.habitText && plain(text) === plain(o.habitText)) return true;   // (its body's own start, posted by its Companion)
    if (o.proto.check === "still"){ o.broke = "spoke"; return true; }
    if (o.proto.check === "fours" && o.down){ o.broke = "spoke"; return true; }   // (furniture doesn't talk)
    const C = charFor(d.mn);
    if (DPATH.heard(o.proto, text, { unit: d.unit, pose: C && C.ActivePose })){
      if (!DPATH.inProtocol(text, j.rank)){ o.tried = text; o.why = "out of protocol (\"this unit\", never I, me or my)"; inspectResolve(d, "slip"); return true; }
      // furniture: said it's down, now it has to stay there (inspectStep watches the 30 seconds)
      if (o.proto.check === "fours"){ o.down = Date.now(); o.from = posOf(d.mn); o.until = Math.max(o.until, o.down + DPATH.FOURS_MS + 2000); return true; }
      inspectResolve(d, "pass"); return true;
    }
    o.tried = o.tried || text;
    return true;
  }
  function inspectResolve(d, how){
    const j = d.job, o = j && j.open; if (!o) return;
    j.open = null;
    const vars = { c: o.proto.say, t: j.byName || plainName(j.by) };
    let res = how;
    if (!res){
      if (o.proto.check === "still") res = o.broke ? "slip" : "pass";
      else if (o.proto.check === "fours" && o.down) res = o.broke ? "slip" : "pass";
      else if (o.tried) res = "slip";
      else res = o.stage === "habit" ? "auto" : "unprog";   // (silence: the program answers what's sunk in, and can't what isn't)
    }
    if (res === "pass"){ dpGain(d.mn, d.type, o.id, o.stage); dpSay(d, "insp.ok", vars); }
    else if (res === "slip"){
      dpGain(d.mn, d.type, o.id, "slip"); j.slips++; dpSay(d, "insp.slip", vars);
      tell(d.mn, "🤖 Fault: "+o.proto.say+", "+(o.why || (o.broke ? "you "+o.broke : "that wasn't it"))+".");
    }
    else if (res === "auto"){ dpSay(d, "insp.auto."+o.id, vars); dpGain(d.mn, d.type, o.id, "auto"); inspectAutoPose(d, o.id); }
    else dpSay(d, "insp.unprog", vars);
    j.res.push({ id: o.id, how: res });
    j.next = Date.now() + 6000;
    saveLedger();
  }
  const INSPECT_MARK = { pass: "✓", second: "✓ its body did it", auto: "✓ its program", slip: "✗", unprog: "· not programmed yet" };
  function inspectEnd(d, why){
    const j = d.job; if (!j || j.kind !== "inspect") return;
    if (j.open) inspectResolve(d, null);
    const by = j.by, p = dpOf(d.mn, true), kp = dpKind(p, d.type), now = Date.now(), full = why === "done";
    const unprog = j.res.filter(r => r.how === "unprog").length, slips = j.slips;
    const passed = full && slips <= 1 && !unprog;
    let counted = false;
    if (passed && !j.senior && now - (kp.inspAt || 0) >= DPATH.INSPECT_GAP_MS){ kp.insp = (kp.insp || 0) + 1; kp.inspAt = now; counted = true; }
    if (full) dpSay(d, slips ? "insp.faults" : j.live ? "insp.clean" : "insp.away", { k: String(slips), t: j.byName || plainName(by) });
    try { if (passed && !j.senior) boardAdd(d, "insp"); if (slips) boardAdd(d, "slip", slips); } catch(e){ warn("drone board:", e); }   // (11j-drone-routines.js)
    const mode = corrMode(d.mn);
    let owed = 0;
    if (slips && mode !== "off"){
      const was = p.owed && now - p.owed.at < DPATH.OWED_MS ? p.owed.n : 0;
      owed = Math.min(DPATH.CORRECT_MAX[mode], was + slips * (mode === "firm" ? 2 : 1));
      p.owed = { n: owed, by, at: now };
      try { bondShareOwed(d, slips, by); } catch(e){ warn("drone bond:", e); }   // (a bonded mate owes it too, 11k-drone-pairs.js)
    }
    const sheet = j.res.map(r => { const pr = DPATH.protocolOf(d.type, r.id); return (pr ? pr.say : r.id)+" "+INSPECT_MARK[r.how]; }).join(", ");
    if (charFor(by) && !j.senior) tell(by, "🤖 "+droneLabel(d)+"'s inspection"+(full ? "" : " (cut short)")+": "+(sheet || "nothin' got called")+". "+
      (passed ? (counted ? "Passed, and it counts toward its rank." : "Passed (one inspection every half hour counts toward a rank).")
        : unprog ? "Not passed: "+unprog+" protocol"+(unprog === 1 ? " it hasn't" : "s it hasn't")+" learned yet." : full ? "Not passed: "+slips+" faults." : "")+
      (owed ? " It owes "+owed+": ?drone correct "+d.unit+" collects them by your own hand, ?drone correct "+d.unit+" trainer sends a trainer drone." : slips && mode === "off" ? " Its corrections are off, so nothin's owed." : ""));
    if (j.live && full) later(() => tell(d.mn, "🤖 Inspection over: "+(passed ? "passed"+(counted ? ", and it counts toward your rank" : "") : slips + " fault"+(slips === 1 ? "" : "s")+(unprog ? ", "+unprog+" not programmed yet" : ""))+"."+(owed ? " You owe "+owed+" stroke"+(owed === 1 ? "" : "s")+"." : "")+" You're "+DPATH.RANKS[dpRank(d.mn, d.type)]+"."), 2500);
    if (j.senior && charFor(by)) tell(by, "🤖 You inspected "+droneLabel(d)+": "+(sheet || "nothin' got called")+". "+(slips ? slips+" fault"+(slips === 1 ? "" : "s")+"." : "Clean.")+(owed ? " Its owed strokes are yours to land." : ""));
    audit(by, "DRONE_INSPECTED", d.mn+" "+why+" "+slips+"/"+unprog+(counted ? " counted" : "")+(j.senior ? " senior" : ""));
    if (full && slips >= CFG.DRONE_FAULT.INSPECT_SLIPS) try { droneFaultGear(d, "inspect", slips); } catch(e){ warn("drone fault gear:", e); }   // (failed: fault gear, 11q-drone-fault-gear.js)
    saveLedger();
    droneEndJob(d, true);
    if (j.senior) try { seniorAfter(d, j, owed, full); } catch(e){ warn("senior after:", e); }   // the senior collects, or goes back to work (11j-drone-routines.js)
    dpRankCheck(d.mn, d.type);
  }

  // ── ?drone correct ──
  function droneCorrectCmd(sender, args, R){
    const x = dpArgs(args);
    if (!x.who) return R("🤖 ?drone correct <who or unit number> [count] [trainer]: the drone presents and counts every stroke out loud, in protocol. By your own hand (the game's spank, crop or slap on its rump or thighs), or with \"trainer\" a trainer drone's. The count is what it owes from an inspection, else three: up to 5 on Gentle, 10 on Firm. Its limits and its corrections setting hold; three a day. For proprietors, and the drone's own owner and lovers.");
    const d = dpFind(x.who);
    if (!dpMayTouch(sender, d, R, "correct")) return;
    if (corrLocked(d.mn)) return R("🤖 "+droneLabel(d)+"'s limits rule corrections out, sugar. Nothin' lands.");
    const mode = corrMode(d.mn);
    if (mode === "off") return R("🤖 "+droneLabel(d)+" has its corrections switched off, its own pick. Nothin' lands.");
    const T0 = trainOf(d.mn, true);
    if (setsToday(T0) >= TRAIN.SETS_PER_DAY) return R("🤖 "+droneLabel(d)+"'s had its "+TRAIN.SETS_PER_DAY+" counted sets today, sugar. Tomorrow.");
    const p = dpOf(d.mn, true), owed = p.owed && Date.now() - p.owed.at < DPATH.OWED_MS ? p.owed.n : 0;
    const n = Math.max(1, Math.min(DPATH.CORRECT_MAX[mode], x.n || owed || 3));
    let tr = null;
    if (x.trainer){
      tr = [...dronesNow().values()].find(y => y.mn !== d.mn && y.mn !== sender && TRAIN.TRAINER_PATHS[y.type] && !y.job && charFor(y.mn) && onMap(y.mn) && hasCompanion(y.mn)) || null;
      if (!tr) return R("🤖 No trainer drone free right now, sugar. Leave off \"trainer\" and do it by your own hand.");
    } else if (!charFor(sender) || !onMap(sender)) return R("🤖 Come out onto the map first, sugar: it's your hand.");
    correctStart(d, sender, n, tr, mode);
    R("🤖 "+droneLabel(d)+" presents for "+n+(tr ? ", from "+droneLabel(tr)+"." : ". Land them with the game's own spank, crop or slap on its rump or thighs: its program counts every one, and anywhere else doesn't count."));
  }
  function correctStart(d, by, n, tr, mode){
    const now = Date.now(), live = now - dpOwnSpoke(d.mn) < DP_LIVE_MS;
    d.job = { kind: "correct", free: true, by, n, i: 0, landed: 0, extra: 0, self: 0, prog: 0, faults: 0, tr: tr ? tr.mn : 0, mode, live, wait: null, at: now, last: now, next: now + 6000 };
    droneBusy(d.mn, true); dpOwnWords(d, true);
    dronePose(d, DPATH.PRESENT_POSE);
    dpSay(d, "cor.present", { t: tr ? droneUnitName(tr.unit) : plainName(by), k: countCap(n) });
    if (tr){
      tr.job = { kind: "correcting", free: true, t: d.mn, at: now };
      droneBusy(tr.mn, true);
      const b = spotBeside(d.mn); if (b && droneDist(posOf(tr.mn), posOf(d.mn)) > 1) lead(tr.mn, b, false, "to correct a drone");
    }
    if (live) later(() => tell(d.mn, "🤖 CORRECTION: "+n+" stroke"+(n === 1 ? "" : "s")+" from "+(tr ? droneLabel(tr) : plainName(by))+". Count each one out loud, in protocol, within 20 seconds: \"One. This unit thanks you.\" A wrong count, or none, adds one. ?safe stops it."), 1200);
    audit(by, "DRONE_CORRECT", d.mn+" "+n+" "+mode+(tr ? " by "+tr.mn : ""));
  }
  function correctStep(d){
    const j = d.job, now = Date.now();
    if (j.wait && now >= j.wait.until){ correctCounted(d, "none"); if (!d.job || d.job !== j) return; }
    if (j.i >= j.n + j.extra && !j.wait){ correctEnd(d, "done"); return; }
    if (j.tr){
      const tr = dronesNow().get(j.tr);
      if (!tr || !charFor(tr.mn) || !tr.job || tr.job.kind !== "correcting"){ j.tr = 0; if (!charFor(j.by)){ correctEnd(d, "lapse"); return; } tell(j.by, "🤖 The trainer drone's gone, sugar: the rest is your hand."); j.last = now; return; }
      if (!j.wait && j.landed < j.n + j.extra && now >= j.next){
        const place = corrPlace("miss", null, false), act = corrAct(tr, j.mode, place);
        enqueue(makeMsg("drone", { do: "swat", key: "set.stroke", vars: { t: plainName(d.mn), a: "unit", z: place }, t: d.mn, act, n: 1, now: true }, tr.mn));
        j.next = now + DP_TRAINER_GAP_MS;   // (if it didn't land, it tries again then)
      }
    } else if (!charFor(j.by)){ correctEnd(d, "lapse"); return; }
    if (!j.wait && now - j.last > DP_CORRECT_IDLE_MS) correctEnd(d, "lapse");   // (nothin' landed in two minutes: the trainer can't reach it, or the hand's stopped)
  }
  // a stroke landed on a drone (09-roleplay.js onActivity): counted if it's from whoever's correctin' it, on its rump or thighs
  function dpStroke(act, focus, src, tgt){
    const d = state.drones && state.drones.get(tgt), j = d && d.job;
    if (!j || j.kind !== "correct" || (src !== j.by && src !== j.tr)) return;
    if (!DPATH.STROKE_ACTS.includes(String(act)) || !DPATH.STROKE_GROUPS.includes(String(focus))) return;
    if (j.landed >= j.n + j.extra) return;
    if (j.wait) correctCounted(d, "quick");   // (another before the last was counted: the program counts that one, no fault)
    if (d.job !== j) return;
    const now = Date.now();
    j.landed++; j.last = now; j.next = now + DP_TRAINER_GAP_MS;
    if (hasCompanion(tgt)) enqueue(makeMsg("rosy", { add: j.mode === "firm" ? TRAIN.ROSY_ADD.firm : TRAIN.ROSY_ADD.swat }, tgt));
    if (j.live) j.wait = { n: j.i + 1, until: now + TRAIN.COUNT_MS };
    else { const k = j.landed; later(() => { if (d.job !== j) return; dpSay(d, "cor.count", { k: countCap(k) }); j.i = Math.max(j.i, k); j.prog++; if (j.i >= j.n + j.extra) correctEnd(d, "done"); }, 1200); }
  }
  // the count it's waitin' on: said (right or wrong), or not
  function correctCounted(d, how, text){
    const j = d.job, w = j && j.wait; if (!w) return;
    j.wait = null; j.i++;
    const more = (wait) => { if (j.extra >= 3) return false; j.extra++; dpSay(d, "cor.lost", {}, wait); return true; };
    if (how === "right"){
      j.self++;
      // (out of protocol: a fault, and from Senior unit up, where every word has to be in protocol, one more)
      if (DPATH.firstPerson(text)){ j.faults++; const added = dpRank(d.mn, d.type) >= DPATH.PROTOCOL_RANK && more(0); tell(d.mn, "🤖 Counted, but out of protocol: \"this unit\", never I or me"+(added ? ", and one more's added." : ".")); }
      else { dpAdd(d.mn, d.type, ["count"], 0.8); if (/thank/i.test(String(text || ""))) dpAdd(d.mn, d.type, ["gratitude"], 0.6); }
    } else if (how === "quick"){ dpSay(d, "cor.count", { k: countCap(w.n) }); j.prog++; }
    else {
      if (how === "none") dpSay(d, "cor.count", { k: countCap(w.n) });
      const added = more(how === "none" ? 1400 : 0);
      j.faults++; if (how === "none") j.prog++;
      tell(d.mn, "🤖 "+(how === "none" ? "No count: the program said it for you" : "Wrong count: that was "+TRAIN.countWord(w.n))+(added ? ", and one more's added." : "."));
    }
    if (j.i >= j.n + j.extra) later(() => { if (d.job === j) correctEnd(d, "done"); }, 1500);
  }
  function correctEnd(d, why){
    const j = d.job; if (!j || j.kind !== "correct") return;
    const by = j.by, p = dpOf(d.mn, true), tr = j.tr && dronesNow().get(j.tr), who = tr ? droneUnitName(tr.unit) : plainName(by);
    if (why === "done"){
      dpSay(d, "cor.done", { t: who });
      setsBump(trainOf(d.mn, true));
      if (j.live && j.self >= j.n && !j.faults){ for (const id of ["gratitude", "speech", "count"]) dpGain(d.mn, d.type, id, DPATH.stageOf(dpVal(p, d.type, id))); }
      else dpGain(d.mn, d.type, "gratitude", "auto");
      if (p.owed){ p.owed.n = Math.max(0, p.owed.n - j.n); if (!p.owed.n) delete p.owed; }
      if (j.faults) try { droneFaultGear(d, "correct", j.faults); } catch(e){ warn("drone fault gear:", e); }   // (miscounts: fault gear, 11q-drone-fault-gear.js)
      if (charFor(by)) tell(by, "🤖 "+droneLabel(d)+" took "+j.i+" and counted every one"+(j.prog ? " ("+j.prog+" by its program)" : "")+"."+(j.extra ? " "+j.extra+" more were added for its counts." : ""));
      if (j.live) later(() => tell(d.mn, "🤖 Correction over: "+j.i+" stroke"+(j.i === 1 ? "" : "s")+(j.self ? ", "+j.self+" counted by you" : "")+(j.faults ? ", "+j.faults+" fault"+(j.faults === 1 ? "" : "s") : ", clean")+"."), 2000);
    } else {
      dpSay(d, "cor.lapse", {});
      if (p.owed && j.i){ p.owed.n = Math.max(0, p.owed.n - j.i); if (!p.owed.n) delete p.owed; }
      if (charFor(by)) tell(by, "🤖 "+droneLabel(d)+"'s correction lapsed after "+j.i+".");
    }
    audit(by, "DRONE_CORRECTED", d.mn+" "+why+" "+j.i+"/"+j.n+(j.extra ? "+"+j.extra : ""));
    saveLedger();
    droneEndJob(d, true);
  }
  // an inspection or a correction ends, one way or another (droneEndJob calls this)
  function dpJobEnded(d, j){
    if (!j) return;
    if (j.kind === "inspect" || j.kind === "correct") dpOwnWords(d, false);
    if (j.kind === "correct" && j.tr){ const tr = dronesNow().get(j.tr); if (tr && tr.job && tr.job.kind === "correcting" && tr.job.t === d.mn) droneEndJob(tr, true); }
    if (j.kind === "correcting"){ const t = dronesNow().get(j.t); if (t && t.job && t.job.kind === "correct" && t.job.tr === d.mn) t.job.tr = 0; }
  }
  // ?safe: whatever's bein' done to it stops at once
  function dpSafe(mn){
    const d = state.drones && state.drones.get(mn), j = d && d.job;
    if (!j) return;
    if (j.kind === "inspect" || j.kind === "correct" || j.kind === "correcting"){ audit(mn, "DRONE_PATH_SAFE", j.kind); droneEndJob(d, true); }
  }

  // ── what it says (16-listeners.js: its own words, not its drone lines) ──
  function dpHeard(mn, text, type){
    const d = state.drones && state.drones.get(mn), j = d && d.job;
    if (j && j.kind === "inspect" && j.live) inspectHeard(d, text);
    else if (j && j.kind === "correct" && j.wait){ const r = TRAIN.countHeard(text, j.wait.n); if (r) correctCounted(d, r, text); }
    else if (d) try { drHeard(d, String(text || ""), type || "Chat"); } catch(e){ warn("drone routines heard:", e); }   // (11j-drone-routines.js)
    dpTriggerHeard(mn, text);
  }

  // ── the unit number, off shift ──
  function dpTriggerHeard(sender, text){
    if (!sender || sender === CFG.BOT_MEMBER || !/\bunit\b/i.test(String(text || ""))) return;
    const now = Date.now();
    for (const c of (W.ChatRoomCharacter || [])){
      const mn = c && c.MemberNumber; if (!mn || mn === sender || mn === CFG.BOT_MEMBER) continue;
      const p = dpOf(mn); if (!p || !p.unit || !p.kind) continue;
      if (!DPATH.unitCalled(text, p.unit)) continue;
      if (onShiftDrone(mn)){ let ordered = false; try { ordered = drOrderHeard(mn, sender, text); } catch(e){ warn("drone order:", e); } if (!ordered) dpStandbyHeard(mn, sender, p, now); }
      else dpTrigger(mn, sender, p, now);
    }
  }
  // (batch 4) on shift, its number said by one of its keyholders or a proprietor: its own screen goes to STANDBY (its
  // Companion hears that for itself, dronescene.js) and the farm counts it as Standby practice, once every ten minutes
  function dpStandbyHeard(mn, by, p, now){
    const d = dronesNow().get(mn); if (!d) return;
    if (!(isProprietor(by) || canReleaseDrone(by, mn))) return;
    if (now - (p.sbyAt || 0) < 10 * 60000) return;
    p.sbyAt = now;
    dpAdd(mn, d.type, ["standby", "designation"], 0.6);
    saveLedger();
  }
  // → why not, or "" when it can
  function dpTriggerWhy(mn, p, now){
    if (onShiftDrone(mn)) return "on shift";
    const g = trainGates(mn);
    if (!g.hypno || g.tier < 1) return "hypno";
    if (dpVal(p, p.kind, "designation") < DPATH.SECOND) return "designation";
    if (dpBest(p) < DPATH.TRIGGER_RANK) return "rank";
    if (!hasCompanion(mn) || !charFor(mn) || !onMap(mn)) return "companion";
    if (now - (p.trigAt || 0) < DPATH.TRIGGER_GAP_MS) return "soon";
    if (quietNow(mn) || farmBusy(mn)) return "busy";
    try { if (hypnoHold(mn, "nudge") === "snooze") return "snooze"; } catch(e){ /* fine */ }
    if (now - dpOwnSpoke(mn) > PUPIL_IDLE_MIN * 60000) return "away";
    return "";
  }
  function dpTrigger(mn, by, p, now){
    if (dpTriggerWhy(mn, p, now)) return false;
    p.trigAt = now; p.trigBy = by; saveLedger();
    const unit = droneUnitName(p.unit), text = DPATH.pathLine(DPATH.triggerKey(dpBest(p)), { n: plainName(mn), u: unit, t: plainName(by) });
    enqueue(makeMsg("hypno", { do: "compel", id: "drone:unit", name: unit, why: plainName(by)+" says \""+unit+"\"", by, byName: plainName(by),
      instructions: [{ type: TRAIN.TRICK, arguments: { options: { text, pose: DPATH.ATTENTION_POSE } }, delay: 0 }] }, mn));
    audit(by, "DRONE_TRIGGER", mn+" "+unit);
    return true;
  }
  // their give-in-or-fight came back (10f-addons.js hypnoEventFrom)
  function dpFired(mn, e){
    if (!e || e.id !== "drone:unit") return;
    const p = dpOf(mn); if (!p || !p.kind) return;
    if (e.resisted){ dpGain(mn, p.kind, "designation", "fought"); tell(mn, "🤖 You fought it off. Your number went right past you this time; it'll come again."); }
    else {
      dpAdd(mn, p.kind, ["designation", "attention"], 3);
      if (p.trigBy && charFor(p.trigBy)) tell(p.trigBy, "🤖 "+plainName(mn)+" came to attention at "+droneUnitName(p.unit)+".");
      dpRankCheck(mn, p.kind);
    }
    saveLedger();
  }

  // ── a quiet stretch: the program loads a session at its post (batch 4) ──
  // Laynie's plan: "The farm runs one at the post on a quiet stretch of a shift". No job for a few minutes, standin' at its
  // post (a nugget: in its case), a while into the shift, and not again for most of an hour: the farm asks the
  // Conditioning add-on, which runs the drone set (shared/trance-drone.js) if their hypno's on, they're not restin' after
  // the last one and their own switches let it (10uj-echs.js hypnoHold "drone"). While it runs: no new job, and its
  // Companion's mouth stays shut (busy, "program": its screen says the program's loadin').
  const DP_QUIET = { IDLE_MIN: 3, SHIFT_MIN: 15, EVERY_MIN: [45, 75], MAX_MS: 18 * 60000 };
  function dpQuiet(d, now){
    if (d.prog){
      if (now < d.prog.until) return true;
      dpProgDone(d.mn); return false;
    }
    d.quietAt = d.quietAt || now;
    if (now - d.quietAt < DP_QUIET.IDLE_MIN * 60000 || now - (d.since || now) < DP_QUIET.SHIFT_MIN * 60000 || now < (d.progNext || 0)) return false;
    if (!hasCompanion(d.mn) || quietNow(d.mn) || hypnoResting(d.mn) || hypnoHold(d.mn, "drone")) return false;
    if (d.type === "nugget" ? !d.cased : !droneAtPost(d.mn, d.post || dronePostOf(d.type))) return false;
    d.progNext = now + droneRand(DP_QUIET.EVERY_MIN);   // (taken up or not: not asked again for a while)
    const r = addonsAsk("droneQuiet", d.mn, { kind: d.type, label: DRONE_TYPES[d.type].label, unit: droneUnitName(d.unit), rank: dpRank(d.mn, d.type) });
    if (!r) return false;
    d.prog = { at: now, until: now + Math.min(DP_QUIET.MAX_MS, Math.max(2 * 60000, (Number(r.ms) || 0) + 90000)) };
    droneBusy(d.mn, true, "program");
    audit(d.mn, "DRONE_PROGRAM", droneUnitName(d.unit)+" "+String(r.level || ""));
    return true;
  }
  // its session's over (Conditioning says so, or it ran too long): back to work
  function dpProgDone(mn){
    const d = dronesNow().get(mn); if (!d || !d.prog) return;
    d.prog = null; d.quietAt = Date.now();
    droneBusy(mn, false, "program");
  }

  // ── hypno sinks it (Conditioning, through the add-on api: trainPlant) ──
  // a finished session sinks the two rawest protocols of the kind they last worked as (three for No human left), if they're
  // on shift or were in the last three days
  function dpPlant(mn, level){
    const p = dpOf(mn), r = rec(mn); if (!p || !p.kind) return [];
    const last = r && r.drone && r.drone.last && r.drone.last.at || 0;
    if (!onShiftDrone(mn) && Date.now() - last > 3 * 86400000) return [];
    const k = p.kind, cap = dpCap(mn), x = DPATH.learnX(true, trainGates(mn).corr);
    const list = DPATH.protocolsFor(k).filter(pr => dpVal(p, k, pr.id) < cap).sort((a, b) => dpVal(p, k, a.id) - dpVal(p, k, b.id)).slice(0, level === "nhl" ? 3 : 2);
    if (!list.length) return [];
    for (const pr of list){ const v = dpVal(p, k, pr.id); dpSetVal(p, k, pr.id, DPATH.gainProto(v, DPATH.stageOf(v), x, cap)); }
    saveLedger();
    later(() => tell(mn, "🤖 Down in the haze, the program got some work in too: "+list.map(pr => "\""+pr.say+"\"").join(" and ")+" sank in deeper."), 4500);
    dpRankCheck(mn, k);
    return list.map(pr => pr.id);
  }
  // second-nature protocols count toward a conditioning tier too (half a session each)
  function dpSecondCount(mn){ const p = dpOf(mn); if (!p || !p.kind) return 0; return Math.floor(DPATH.protocolsFor(p.kind).filter(pr => dpVal(p, p.kind, pr.id) >= DPATH.SECOND).length / 2); }

  // ── a habit nobody uses slips (every 10 minutes looks; a protocol slips once a day) ──
  function dpFadeTick(){
    const now = Date.now(), day = 86400000;
    let changed = false;
    for (const k in L.people){
      const r = L.people[k], p = r && r.dpath; if (!p) continue;
      const sets = [p.core].concat(Object.values(p.kinds || {}).map(x => x && x.p).filter(Boolean));
      for (const vals of sets) for (const id in vals){
        const c = vals[id], v = Number(c && c.v) || 0;
        if (v < DPATH.HABIT || v >= DPATH.SECOND) continue;
        if (now - (c.at || 0) < DPATH.FADE_DAYS * day || now - (c.fade || 0) < day) continue;
        c.v = Math.max(DPATH.FADE_FLOOR, v - DPATH.FADE_STEP); c.fade = now; changed = true;
        if (c.v < DPATH.HABIT && charFor(Number(k))){ const pr = DPATH.KINDS.map(x => DPATH.protocolOf(x, id)).find(Boolean); tell(Number(k), "🤖 Your \""+(pr ? pr.say : id)+"\" protocol has gone rusty, sugar. No shifts in a while, so it's back to doin' it by hand."); }
      }
    }
    if (changed) saveLedger();
  }

  // ── what their Companion shows (07b-companion-sync.js) ──
  function dpState(mn){
    const p = dpOf(mn); if (!p || !p.kind || !DRONE_TYPES[p.kind]) return null;
    const d = dronesNow().get(mn), k = d ? d.type : p.kind, s = dpStats(mn, k), g = trainGates(mn), rank = dpRank(mn, k);
    const owed = p.owed && Date.now() - p.owed.at < DPATH.OWED_MS ? p.owed.n : 0;
    return { kind: k, label: DRONE_TYPES[k].label, unit: p.unit || "", rank, rankName: DPATH.RANKS[rank], nextName: DPATH.RANKS[rank + 1] || "", next: DPATH.nextNeed(s, g, rank),
      score: Math.floor(s.score), hours: Math.floor(s.hours * 10) / 10, jobs: s.jobs, insp: s.insp, cap: dpCap(mn), owed,
      protos: DPATH.protocolsFor(k).map(pr => ({ id: pr.id, say: pr.say, v: Math.floor(dpVal(p, k, pr.id)), stage: DPATH.stageOf(dpVal(p, k, pr.id)), core: DPATH.isCore(pr.id) })),
      kinds: Object.keys(p.kinds).filter(x => DRONE_TYPES[x]).map(x => ({ k: x, label: DRONE_TYPES[x].label, rank: dpRank(mn, x), rankName: DPATH.RANKS[dpRank(mn, x)], hours: Math.floor((p.kinds[x].ms || 0) / 360000) / 10 })),
      trigger: !!(g.hypno && g.tier >= 1 && dpVal(p, p.kind, "designation") >= DPATH.SECOND && dpBest(p) >= DPATH.TRIGGER_RANK),
      protocolAt: DPATH.RANKS[DPATH.PROTOCOL_RANK], triggerAt: DPATH.RANKS[DPATH.TRIGGER_RANK] };
  }
  // ?drone rank [who]
  function droneRankCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean);
    const t = a.length ? (dpFind(a.join(" ")) || {}).mn || resolveTarget(a.join(" ")) : sender;
    if (!t) return R("🤖 Nobody by that name about, sugar.");
    const s = dpState(t);
    if (!s) return R("🤖 "+(t === sender ? "You've never worked a shift as a drone, sugar." : plainName(t)+" has never worked a shift as a drone."));
    const mine = t === sender || canReleaseDrone(sender, t);
    R("🤖 "+(t === sender ? "You're" : plainName(t)+" is")+" "+s.rankName+" as a "+s.label.toLowerCase()+(s.unit ? ", "+droneUnitName(s.unit) : "")+"."+
      (mine ? " Protocols average "+s.score+"; "+s.hours+" hours on shift, "+s.jobs+" jobs, "+s.insp+" inspection"+(s.insp === 1 ? "" : "s")+" passed."+
        (s.next.length ? " "+s.nextName+" needs "+s.next.join(", ")+"." : " That's the top.")+
        "\n"+s.protos.map(x => "  • "+x.say+": "+x.v+" ("+TRAIN.STAGE_NAME[x.stage]+")").join("\n")+
        (s.kinds.length > 1 ? "\nOther kinds: "+s.kinds.filter(x => x.k !== s.kind).map(x => x.label+" "+x.rankName).join(", ")+"." : "")+
        (s.owed ? "\nOwed: "+s.owed+" stroke"+(s.owed === 1 ? "" : "s")+"." : "")+(s.trigger ? "\nIts number reaches it off shift." : "") : ""));
  }
  if (W.__FARMHAND_TEST__) W.__dpath = { dpOf, dpKind, dpVal, dpSetVal, dpStats, dpRank, dpRankCheck, dpTick, dpWork, dpFind, dpArgs, inspectStart, inspectStep, inspectEnd, correctStart, correctStep, correctEnd, dpStroke, dpHeard, dpTrigger, dpTriggerWhy, dpFired, dpPlant, dpSecondCount, dpFadeTick, dpState, dpSafe, dpQuiet, dpProgDone, dpStandbyHeard, DP_QUIET };
