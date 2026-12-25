  /* WHAT'S IN THIS FILE (11n-drone-dairy.js)
     DRONE ROUTINES, BATCH 4 (Dec 10): the sex, breedin', milkin' and nugget drones' own routines, and the dairy chain.
     Laynie, Dec 9, on the list I pitched: "most of that looks great" (no roll call), then Dec 10 "yes please. do it
     quickly please". Every one of these still goes through her switches: limits, breedable, Fertile, ?bench on,
     ?glory on, corrections, "may milk me", and the safeword ends any of it.
     • THE SEX DRONE'S QUOTA: so many uses a shift (three, unless somebody says otherwise). A proprietor or one of its
       keyholders sets it, ?drone quota <unit> <n>; a drone may raise its own, never lower one it was given. Every use
       counts: ?drone use, a service, the use bench, a glory stall. Behind, it begs harder and oftener. Clocked off
       short, it owes strokes for it (only if its corrections are on). Its screen shows QUOTA 2/5.
     • EVERY KIND THAT'S USED HAS ONE (Dec 25, Laynie: "improve ... the drones ability to meet quota's and such"): a nugget
       on display counts its uses too (three), a breedin' drone its covers, bred or breedin' (two). The farm sends its own
       to the ones fallin' behind (11p-drone-visits.js), and a drone behind goes to the bench and the stalls sooner.
     • THE BENCH: a sex drone that said ?bench on and has stood idle six minutes goes over the farm's use bench for
       twenty, chalked like anybody (10o-bench.js), and anybody standin' by can ?use it.
     • A STALL SHIFT: with the glory stalls add-on runnin' and its own ?glory on, a sex drone takes a free stall for
       twenty minutes now and then, and the add-on's strangers do the rest. It counts toward its quota.
     • THE HEAT CALL: a breedin' drone in heat, a good way in, is called out to the room once a heat ("Unit 07 is in
       heat"); the breedin' drones with cocks look its way first, and the studs who said ?drone let stud on are told.
     • THE CHECKUP: every hour on shift a breedin' drone's belly is measured and logged: what it's holdin', what took.
       ?drone checkup [unit]; its screen shows BELLY.
     • THE STUD HANDLER: a breedin' drone between jobs fetches a stud who said ?drone let stud on and leads them to
       stock in heat who said ?drone let breed on, and the stud breeds them, through the farm's own breedin'.
     • THE MILKIN' SCHEDULE: every hour on the hour a milkin' drone that makes milk goes to the stanchion (?spot set
       stanchion, else its post) and holds for the pump. Ten minutes late, it leaks on the floor and begs.
     • BOTTLING: every milkin' it does, the herd's, its own, the pump's, is bottled with its unit number on the label
       and left at the stanchion; a chore drone carries them to the dairy shelf (?spot set shelf). ?drone shelf.
     • THE YIELD BOARD: the week's milk bottled, milkin' drone against milkin' drone. ?drone yield.
     • THE DAIRY CHAIN: a milkin' drone milks the other drones on shift too, teats and cocks, by the same "may milk me"
       and ?milkable seed switches; a drone's seed goes in a jar for the nuggets' pump, a chore drone carries them over.
     • VISITIN' HOURS: a nugget's case opens for the first half of every hour (a keyholder sets it: ?drone hours <unit>
       <minutes>). Outside them it's glass only: lookin' and tappin', no usin'. The farm's own pump keeps on regardless.
     • TAP THE GLASS: ?drone tap [unit], close enough to touch it. It reacts, and the placard counts the taps.
     • THE OWNER'S PLACARD: a keyholder writes what its placard says (?drone placard <unit> <words>); ?drone look reads it.
  */
  const DY = { QUOTA_DEF: 3, QUOTA_MAX: 30, QUOTA_PACE_MS: 15 * 60000, BEG_HARD_MIN: [1, 2.5], BEG_GAP_HARD_MIN: 3,
    BENCH_IDLE_MS: 6 * 60000, BENCH_MIN: 20, BENCH_GAP_MS: 25 * 60000, BENCH_IDLE_BEHIND_MS: 2 * 60000, BENCH_GAP_BEHIND_MS: 10 * 60000,
    STALL_MIN: 20, STALL_GAP_MS: 45 * 60000, STALL_WALK_MS: 2 * 60000, STALL_GAP_BEHIND_MS: 20 * 60000,
    HEAT_CALL_AT: 0.4, CHECK_MS: 60 * 60000, CHECK_KEEP: 24,
    HANDLE_GAP_MS: 15 * 60000, HANDLE_MAX_MS: 8 * 60000, HANDLE_BEAT_MS: 9000,
    PUMP_LATE_MIN: 10, PUMP_BEATS: [4, 6], PUMP_BEAT_MS: 12000, PUMP_WALK_MS: 100000,
    SHELF_MAX: 80, BOTTLE_DAYS: 3, CARRY_AT: 3, CARRY_OLD_MS: 30 * 60000,
    TAP_GAP_MS: 60000, TAP_NEAR: 3, PLACARD_MAX: 140, THANK_GAP_MS: 3 * 60000, JOB_MAX_MS: 12 * 60000, LEG_MS: 100000 };
  const DAIRY_KINDS = new Set(["bench", "stall", "handle", "pumphour", "milked", "bottles"]);
  const dyRand = (a) => a[0] + Math.random() * (a[1] - a[0]);
  const dyHour = (now) => Math.floor((now || Date.now()) / 3600000);
  const dyMinute = (now) => new Date(now || Date.now()).getMinutes();
  const dyDrone = (mn) => dronesNow().get(mn) || null;
  // who's meant: a short number is a unit on shift ("02", "7"), else a name or member number
  function dyWho(w){
    const s = String(w || "").trim(); if (!s) return 0;
    const u = s.replace(/^unit\s*/i, "");
    if (/^\d{1,3}$/.test(u)){ const x = [...dronesNow().values()].find(y => y.unit === u.padStart(2, "0") || y.unit === u); if (x) return x.mn; }
    return resolveTarget(s) || 0;
  }
  // its screen: QUOTA 2/5, BELLY, SHELF, the yield, the taps, the case open or shut
  function dyStat(d, k, s){ if (d && hasCompanion(d.mn) && d["st_" + k] !== s){ d["st_" + k] = s; enqueue(makeMsg("drone", { do: "stat", k, s: String(s).slice(0, 30) }, d.mn)); } }
  // a protocol at habit or better (it does it without bein' told)
  function dyHabit(mn, k, id){ try { const p = dpOf(mn); return !!p && DPATH.stageOf(dpVal(p, k, id)) !== "hand"; } catch(e){ return false; } }

  // ── THE QUOTA ──
  // what counts, kind by kind, and the farm's own number when nobody's set one
  const QUOTA_WHAT = { sex: "use", nugget: "use", breeding: "cover" };
  const QUOTA_DEFS = { sex: DY.QUOTA_DEF, nugget: DY.QUOTA_DEF, breeding: 2 };
  const quotaKind = (d) => !!(d && QUOTA_WHAT[d.type]);
  function dqOf(mn, kind){ const r = rec(mn), q = r && r.droneQuota; return q && Number.isFinite(q.n) ? q : { n: QUOTA_DEFS[kind || (dyDrone(mn) || {}).type] || DY.QUOTA_DEF, by: 0 }; }
  const qWord = (d, n) => (QUOTA_WHAT[d && d.type] || "use") + (n === 1 ? "" : "s");
  function quotaBehind(d, now){
    if (!quotaKind(d)) return false;
    const q = dqOf(d.mn, d.type), got = d.quotaGot || 0;
    return q.n > 0 && got < q.n && ((now || Date.now()) - d.since) > DY.QUOTA_PACE_MS * (got + 1);
  }
  const quotaWords = (d) => { const q = dqOf(d.mn, d.type); return (d.quotaGot || 0) + " of " + q.n; };
  function quotaShow(d){ if (quotaKind(d)){ const q = dqOf(d.mn, d.type); dyStat(d, "quota", q.n > 0 ? (d.quotaGot || 0) + "/" + q.n : ""); } }
  // a breedin' drone that breeds somebody (doCum, 08-production.js): a cover, the same as bein' bred
  function quotaCover(stud){ const d = dyDrone(stud); if (d && d.type === "breeding") quotaUse(stud); }
  // every use of it (droneCount "uses", 11f-drone-shift.js): ?drone use, a service, the bench, a glory stall, the farm's own
  function quotaUse(mn){
    const d = dyDrone(mn); if (!quotaKind(d)) return;
    d.quotaGot = (d.quotaGot || 0) + 1; d.lastUseAt = Date.now();
    const q = dqOf(mn, d.type);
    quotaShow(d);
    if (q.n > 0 && d.quotaGot === q.n){
      later(() => { if (dyDrone(mn) === d) dpSay(d, "quota.met", { k: String(q.n) }); }, 7000);
      if (q.by && q.by !== mn && charFor(q.by)) tell(q.by, "🤖 " + droneLabel(d) + " has made its quota: " + q.n + " " + qWord(d, q.n) + " this shift.");
    }
    // (its protocols at work: it thanks them, and cleans up after, without bein' told)
    if (dyHabit(mn, "sex", "thanks") && Math.random() < 0.6) later(() => { if (dyDrone(mn) === d) dpSay(d, "use.thanks"); }, 9000);
    else if (dyHabit(mn, "sex", "cleanup") && Math.random() < 0.5) later(() => { if (dyDrone(mn) === d) dpSay(d, "use.clean"); }, 9000);
  }
  // clocked off short (droneGone): owed strokes for it, if its corrections are on
  function quotaClose(d){
    if (!quotaKind(d)) return;
    const q = dqOf(d.mn, d.type), got = d.quotaGot || 0, r = rec(d.mn); if (!r || !(q.n > 0)) return;
    r.drone = r.drone || { ms: 0, shifts: 0 };
    if (got >= q.n){ r.drone.quotaMet = (r.drone.quotaMet || 0) + 1; return; }
    r.drone.quotaShort = (r.drone.quotaShort || 0) + 1;
    const short = q.n - got, mode = corrMode(d.mn), p = dpOf(d.mn, true), now = Date.now();
    let owed = 0;
    if (mode !== "off" && p){
      const was = p.owed && now - p.owed.at < DPATH.OWED_MS ? p.owed.n : 0;
      owed = Math.min(DPATH.CORRECT_MAX[mode], was + Math.ceil(short / 2));
      p.owed = { n: owed, by: q.by || CFG.BOT_MEMBER, at: now };
    }
    saveLedger();
    try { deedMiss(d.mn, "drone", got, q.n); } catch(e){ /* their Deed's quota (10ur2-dispensary.js) */ }
    if (charFor(d.mn)) tell(d.mn, "🤖 Clocked off " + short + " short of your quota (" + got + " of " + q.n + ")" + (owed ? ": you owe " + owed + " stroke" + (owed === 1 ? "" : "s") + " for it, sugar. ?drone correct collects them." : ", sugar."));
    if (q.by && q.by !== d.mn && charFor(q.by)) tell(q.by, "🤖 " + droneLabel(d) + " clocked off " + short + " short of the quota you set (" + got + " of " + q.n + ")" + (owed ? ". It owes " + owed + ": ?drone correct " + d.unit + "." : "."));
    audit(d.mn, "DRONE_QUOTA", got + "/" + q.n);
  }
  // ?drone quota [unit|who] [n|off]
  function quotaCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean);
    // (the uses: the last number, or off. A lone number with a leadin' 0, "02", is a unit: ?drone quota 02 5)
    const nums = a.map((w, i) => (/^\d{1,2}$/.test(w) || /^(off|none)$/i.test(w)) ? i : -1).filter(i => i >= 0);
    const numAt = nums.length >= 2 ? nums[nums.length - 1] : nums.length === 1 && !/^0\d$/.test(a[nums[0]]) ? nums[0] : -1;
    const val = numAt >= 0 ? a[numAt] : null, who = a.filter((w, i) => i !== numAt).join(" ");
    const t = who ? dyWho(who) : sender;
    if (!t) return R("🤖 Who's that, sugar? ?drone quota <unit or name> <number> sets a drone's quota (uses for a sex drone or a nugget, covers for a breedin' drone).");
    const d = dyDrone(t), q = dqOf(t), r = rec(t);
    if (val == null){
      if (quotaKind(d)) return R("🤖 " + droneLabel(d) + "'s quota this shift: " + quotaWords(d) + " " + qWord(d, 2) + (q.by ? " (set by " + plainName(q.by) + ")" : " (the farm's own)") + ".");
      const sx = [...dronesNow().values()].filter(x => quotaKind(x) && charFor(x.mn));
      if (!who && sx.length) return R("🤖 The drones' quotas: " + sx.map(x => droneLabel(x) + " " + quotaWords(x) + " " + qWord(x, 2)).join(", ") + ". ?drone quota <unit> <number> sets one.");
      return R("🤖 " + (t === sender ? "You've" : plainName(t) + " has") + " a quota of " + q.n + " a shift as a drone (uses, or covers on a breedin' shift)" + (q.by ? " (set by " + plainName(q.by) + ")" : "") + ".");
    }
    if (!r) return R("🤖 They're not on the farm's books, sugar.");
    const n = /^(off|none)$/i.test(val) ? 0 : Math.max(0, Math.min(DY.QUOTA_MAX, parseInt(val, 10) || 0));
    const keyholder = isProprietor(sender) || (t !== sender && canReleaseDrone(sender, t));
    if (!keyholder){
      if (t !== sender) return R("🤖 Only a proprietor, or " + plainName(t) + "'s own owner or lovers, can set that drone's quota.");
      if (q.by && q.by !== sender && n < q.n) return R("🤖 " + plainName(q.by) + " set your quota at " + q.n + ", sugar. You can raise it, never lower it.");
      if (!q.by && n < q.n) return R("🤖 The farm's quota is " + q.n + ", sugar. You can raise yours, not lower it. A keyholder can.");
    }
    r.droneQuota = { n, by: sender, at: Date.now() }; saveLedger();
    if (d){ quotaShow(d); if (quotaKind(d)) dpSay(d, "quota.set", { k: String(n) }, 1500); }
    // (said the way its own kind counts: a sex drone's uses, a breedin' drone's covers; off shift, both)
    const asKind = quotaKind(d) ? (d.type === "breeding" ? "a breedin' drone" : d.type === "nugget" ? "a nugget" : "a sex drone") : "a drone";
    const per = (x) => x ? x + " " + (quotaKind(d) ? qWord(d, x) : "uses, or covers on a breedin' shift,") + " a shift" : "none";
    if (t !== sender && charFor(t)) tell(t, "🤖 " + plainName(sender) + " set your quota as " + asKind + ": " + per(n) + ". Short at clock-off, you owe for it.");
    return R("🤖 " + (t === sender ? "Your" : plainName(t) + "'s") + " quota as " + asKind + ": " + per(n) + (quotaKind(d) ? " (" + quotaWords(d) + " so far)" : "") + ".");
  }

  // ── THE BENCH, A STALL SHIFT ──
  function benchStart(d, now){
    const r = rec(d.mn);
    // (behind its quota: over the bench after two minutes idle, not six, Dec 25)
    if (!r || !r.benchOn || benchedNow(d.mn) || now < (d.benchNext || 0) || !d.idle0 || now - d.idle0 < (quotaBehind(d, now) ? DY.BENCH_IDLE_BEHIND_MS : DY.BENCH_IDLE_MS)) return false;
    if (benchWhyNot(d.mn)) return false;
    const spot = benchIn(d.mn, DY.BENCH_MIN, CFG.BOT_MEMBER, "a sex drone between users"); if (!spot) return false;
    d.job = { kind: "bench", at: now, free: true, spot };
    droneBusy(d.mn, true); dpSay(d, "bench.on", { k: quotaWords(d) }, 3500);
    return true;
  }
  // (the bench's own tick lets it up when its time's served, 10o-bench.js; the safeword or ?bench off too)
  function benchStep(d, j, now){
    if (benchedNow(d.mn) && now - j.at < (DY.BENCH_MIN + 2) * 60000) return;
    if (benchedNow(d.mn)) unbench(d.mn, "safe");
    d.benchNext = now + (quotaBehind(d, now) ? DY.BENCH_GAP_BEHIND_MS : DY.BENCH_GAP_MS); d.idle0 = 0;
    dpSay(d, "bench.off", { k: quotaWords(d) });
    droneEndJob(d, true);
  }
  const gloryIds = () => Object.keys(L.spots || {}).map(n => (/^glory-([a-z0-9]+)$/.exec(n) || [])[1]).filter(Boolean);
  function gloryFree(id){
    const s = spotFor("glory-" + id), v = spotFor("glory-" + id + "-visitor"); if (!s) return false;
    const on = (pt) => pt && (W.ChatRoomCharacter || []).some(c => c && c.MapData && c.MapData.Pos && c.MapData.Pos.X === pt.X && c.MapData.Pos.Y === pt.Y);
    return !on(s) && !on(v) && ![...dronesNow().values()].some(x => x.job && x.job.kind === "stall" && x.job.id === id);
  }
  function stallStart(d, now){
    if (now < (d.stallNext || 0) || !ADDONS.has("glory-stalls")) return false;
    const opted = (addonData("glory-stalls").optIn || {})[d.mn]; if (!opted) return false;
    const id = gloryIds().find(gloryFree); if (!id) return false;
    const pt = spotFor("glory-" + id);
    d.stallNext = now + (quotaBehind(d, now) ? DY.STALL_GAP_BEHIND_MS : DY.STALL_GAP_MS);   // (behind its quota: back to the stalls sooner)
    d.job = { kind: "stall", id, pt: { X: pt.X, Y: pt.Y }, step: "walk", at: now, leg: now, until: 0 };
    droneBusy(d.mn, true); dpSay(d, "stall.go", { k: quotaWords(d) });
    lead(d.mn, pt, false, "to a glory stall");
    return true;
  }
  function stallStep(d, j, now){
    const p = posOf(d.mn), here = p && p.X === j.pt.X && p.Y === j.pt.Y;
    if (j.step === "walk"){
      if (here){ j.step = "in"; j.until = now + DY.STALL_MIN * 60000; j.off = 0; dpSay(d, "stall.in"); tell(d.mn, "🕳️ In the stall for " + DY.STALL_MIN + " minutes, sugar. Whatever comes through the hole counts toward your quota. Your safeword ends it."); return; }
      if (now - j.leg > DY.STALL_WALK_MS){ droneEndJob(d, true); return; }
      return;
    }
    if (!here){
      if (!j.off){ j.off = now; lead(d.mn, j.pt, false, "back into the stall"); return; }
      if (now - j.off > 45000){ dpSay(d, "stall.out", { k: quotaWords(d) }); droneEndJob(d); return; }
      return;
    }
    j.off = 0;
    if (now >= j.until){ dpSay(d, "stall.out", { k: quotaWords(d) }); droneEndJob(d); }
  }

  // ── THE HEAT CALL, THE CHECKUP ──
  function heatAlong(mn){
    const p = prodOf(mn); if (!inHeat(p)) return 0;
    const len = (CFG.PROD.HEAT_H || 24) * 3600000, left = p.heat.until - Date.now();
    return Math.max(0, Math.min(1, 1 - left / len));
  }
  const heatWords = (f) => f < 0.2 ? "just startin'" : f < 0.45 ? "comin' up to its peak" : f < 0.6 ? "at its peak" : f < 0.85 ? "past its peak" : "near done";
  function heatCalled(mn){ const d = dyDrone(mn); return !!(d && d.heatCall && d.heatCall.until > Date.now()); }
  function heatCallTick(d, now){
    const p = prodOf(d.mn); if (!p || !inHeat(p) || d.heatCallFor === p.heat.until || !onMap(d.mn)) return;
    if (heatAlong(d.mn) < DY.HEAT_CALL_AT) return;
    d.heatCallFor = p.heat.until; d.heatCall = { until: Math.min(p.heat.until, now + 90 * 60000) };
    dpSay(d, "heat.call", { k: heatWords(heatAlong(d.mn)) });
    later(() => { if (dyDrone(d.mn) === d) emote("📣 The farm girl rings the barn bell: " + droneUnitName(d.unit) + " is in heat, " + heatWords(heatAlong(d.mn)) + ", and it's open for breedin'. Studs, go see to it.", d.mn); }, 4000);
    // the breedin' drones with cocks look its way first (ddPick, 11k-drone-pairs.js)
    for (const x of dronesNow().values()) if (x !== d && x.type === "breeding" && makesSemen(x.mn)){ x.workScan = 0; x.nextJob = Math.min(x.nextJob || 0, now); }
    for (const s of roomFolk()) if (s !== d.mn && !onShiftDrone(s) && droneLet(s, "stud") && makesSemen(s) && onMap(s))
      tell(s, "📣 " + droneUnitName(d.unit) + " is in heat, sugar, and askin' for a stud. It's at " + dyPlace(d.mn) + ". (You said ?drone let stud on: ?drone let stud off stops these.)");
    audit(d.mn, "DRONE_HEAT", droneUnitName(d.unit));
  }
  const dyPlace = (mn) => { try { return PLACE_NAME[dsPlaceOf(posOf(mn))] || "the farm"; } catch(e){ return "the farm"; } };
  const PLACE_NAME = { barn: "the barn", trough: "the troughs", milking: "the milkin' stalls", pond: "the pond", yard: "the yard", track: "the track", kennel: "the kennels", doll: "the doll displays", pasture: "the pasture", stocks: "the stocks" };
  function bellyWords(mn){
    const p = prodOf(mn); if (!p) return "nothin' on file";
    const g = p.preg, eggs = p.eggs && p.eggs.n;
    if (g) return "carryin' " + (g.count > 1 ? g.count + " " + carryWord(mn) : "a " + carryWord(mn)) + ", " + dueWords(mn).replace(/\.$/, "").toLowerCase();
    if (eggs) return "carryin' a clutch of " + eggs + " eggs";
    return "nothin' took yet";
  }
  function checkupTick(d, now){
    if (!d.checkAt){ d.checkAt = now + DY.CHECK_MS; return; }
    if (now < d.checkAt || !onMap(d.mn)) return;
    d.checkAt = now + DY.CHECK_MS;
    const p = prodOf(d.mn), r = rec(d.mn); if (!p || !r) return;
    const held = heldTotal(p), g = p.preg;
    r.drone = r.drone || { ms: 0, shifts: 0 };
    r.drone.checks = (r.drone.checks || []).concat({ at: now, ml: Math.round(held), n: g ? g.count || 1 : 0, eggs: (p.eggs && p.eggs.n) || 0 }).slice(-DY.CHECK_KEEP);
    saveLedger();
    dpSay(d, g || (p.eggs && p.eggs.n) ? "check.belly" : "check.empty", { m: ml(held), k: bellyWords(d.mn) });
    dyStat(d, "belly", ml(held) + (g ? " · " + (g.count || 1) + " due" : ""));
  }
  // ?drone checkup [unit|who]
  function checkupCmd(sender, args, R){
    const w = (args || []).join(" ").trim();
    const t = w ? dyWho(w) : sender;
    const r = t && rec(t), c = r && r.drone && r.drone.checks;
    if (!c || !c.length) return R("🩺 No checkups on file for " + (t === sender ? "you" : t ? plainName(t) : "them") + ", sugar. A breedin' drone's belly is measured every hour on shift.");
    const when = (at) => { const m = Math.round((Date.now() - at) / 60000); return m < 90 ? m + " min ago" : Math.round(m / 60) + " h ago"; };
    R("🩺 " + (t === sender ? "Your" : plainName(t) + "'s") + " checkups:\n" + c.slice(-6).reverse().map(x => "• " + when(x.at) + ": holdin' " + ml(x.ml) + (x.n ? ", carryin' " + x.n : x.eggs ? ", " + x.eggs + " eggs" : ", nothin' took")).join("\n") +
      "\nRight now: " + bellyWords(t) + ".");
  }

  // ── THE STUD HANDLER ──
  function handlePick(d, now){
    if (now < (d.handleAt || 0)) return null;
    d.handleAt = now + DY.HANDLE_GAP_MS;
    const stock = roomFolk().filter(t => { if (!workFree(t, d) || seenLately("breed", t) || !droneLet(t, "breed")) return false;
      const r = rec(t), p = r && prodOf(t); return !!(p && r.breedable && !limitBlocks(t) && hasVulva(t) && inHeat(p) && !holeBlocked(t, "vulva") && !carriedFull(t)); });   // (not one already carryin', Dec 25)
    if (!stock.length) return null;
    const studs = roomFolk().filter(s => { if (!workFree(s, d) || !droneLet(s, "stud") || !hasCompanion(s) || quietNow(s) || holeBlocked(s, "penis")) return false;
      const p = rec(s) && prodOf(s); return !!(p && makesSemen(s) && p.semen >= 1 && !(p.deniedUntil > now)); });
    for (const s of byNear(d, studs.slice())){
      const t = byNear({ mn: s }, stock.filter(x => x !== s).slice())[0];
      if (t) return { s, t };
    }
    return null;
  }
  function handleStart(d, pick){
    const now = Date.now(), b = spotBeside(pick.s); if (!b) return false;
    d.job = { kind: "handle", s: pick.s, t: pick.t, step: "fetch", at: now, leg: now };
    workTaken().set(pick.s, d.mn); workTaken().set(pick.t, d.mn);
    droneBusy(d.mn, true); dpSay(d, "handle.go", { t: plainName(pick.s), c: plainName(pick.t) });
    tell(pick.s, "🐂 " + droneUnitName(d.unit) + " is comin' for you, sugar: there's stock in heat wants a stud. Follow where it leads. (?drone let stud off stops this.)");
    lead(d.mn, b, false, "for a stud");
    return true;
  }
  function handleStep(d, j, now){
    const s = j.s, t = j.t;
    const gone = (m) => !charFor(m) || !onMap(m);
    if (gone(s) || gone(t) || now - j.at > DY.HANDLE_MAX_MS){ dpSay(d, "handle.lost", { t: plainName(s), c: plainName(t) }); markSeen("breed", t); droneEndJob(d); return; }
    if (j.step === "fetch"){
      if (droneDist(posOf(d.mn), posOf(s)) <= 1){
        j.step = "lead"; j.leg = now;
        dpSay(d, "handle.lead", { t: plainName(s), c: plainName(t) });
        const bt = spotBeside(t); if (bt){ lead(s, bt, false, "led to " + plainName(t)); later(() => { const b2 = spotBeside(t); if (b2 && dyDrone(d.mn) === d) lead(d.mn, b2, false, "leadin' a stud"); }, 1500); }
        if (charFor(t)) tell(t, "🐂 " + droneUnitName(d.unit) + " is bringin' " + plainName(s) + " over to breed you, sugar: you said the drones may. ?drone let breed off stops it.");
        return;
      }
      if (now - j.leg > 25000){ j.leg = now; const b = spotBeside(s); if (b) lead(d.mn, b, false, "for a stud"); }
      return;
    }
    if (j.step === "lead"){
      if (droneDist(posOf(s), posOf(t)) <= 1){ j.step = "mount"; j.next = now + DY.HANDLE_BEAT_MS; dpSay(d, "handle.mount", { t: plainName(s), c: plainName(t) }); arouse(s, 20, 95); arouse(t, 20, 95); return; }
      if (now - j.leg > 40000){ j.leg = now; const bt = spotBeside(t); if (bt) lead(s, bt, false, "led to " + plainName(t)); }
      return;
    }
    if (j.step === "mount" && now >= j.next){
      let bred = false;
      try { okBreed(s, t); bred = !!cumInto(s, t, ["vulva"], (m) => log("Stud handler, " + plainName(s) + " → " + plainName(t) + ": " + m), true); } catch(e){ warn("stud handler breed:", e); }
      if (bred){ dpSay(d, "handle.done", { t: plainName(s), c: plainName(t) }); arouse(s, 100, 100); arouse(t, 30, 100); tell(s, "🐂 Bred, sugar. " + droneUnitName(d.unit) + " thanks you for your seed."); }
      else dpSay(d, "handle.refused", { t: plainName(s), c: plainName(t) });
      markSeen("breed", t); droneEndJob(d);
    }
  }

  // ── THE MILKIN' SCHEDULE, BOTTLING, THE YIELD BOARD ──
  const stanchionPt = (d) => { const s = spotFor("stanchion"); if (s) return droneNear(s); const p = dronePostOf("milking"); return p ? p.pt : null; };
  function pumpDue(d, now){
    if (d.type !== "milking" || !makesMilk(d.mn) || limitBlocks(d.mn, "milk")) return false;
    if (d.pumpHr == null){ d.pumpHr = dyHour(now); return false; }   // (from the next hour on the hour)
    return d.pumpHr !== dyHour(now);
  }
  // late: it leaks and begs, once an hour (dairyTick), wherever it's stuck
  function pumpLateTick(d, now){
    if (!pumpDue(d, now) || dyMinute(now) < DY.PUMP_LATE_MIN || d.leakHr === dyHour(now) || !onMap(d.mn)) return;
    d.leakHr = dyHour(now);
    dpSay(d, "pump.late", { k: String(dyMinute(now)) });
    try { floorMess(posOf(d.mn), "milk", "milk", d.mn); } catch(e){ /* only the floor */ }
  }
  function pumpStart(d, now){
    const pt = stanchionPt(d); if (!pt) return false;
    d.pumpHr = dyHour(now);
    d.job = { kind: "pumphour", pt, step: "walk", at: now, leg: now, i: 0, n: Math.round(dyRand(DY.PUMP_BEATS)), got: 0, late: dyMinute(now) >= DY.PUMP_LATE_MIN };
    droneBusy(d.mn, true); dpSay(d, "pump.go");
    if (droneDist(posOf(d.mn), pt) > 1) lead(d.mn, pt, false, "to the stanchion"); else d.job.step = "here";
    return true;
  }
  function pumpStep(d, j, now){
    const mn = d.mn;
    if (j.step === "walk"){
      if (droneDist(posOf(mn), j.pt) <= 1 || now - j.leg > DY.PUMP_WALK_MS) j.step = "here"; else return;
    }
    if (j.step === "here"){ j.step = "on"; j.from = posOf(mn); j.next = now + 6000; dpSay(d, "pump.on"); arouse(mn, 10, 85); return; }
    // hold for the pump: it moves, the cups come off
    const p0 = posOf(mn);
    if (j.from && p0 && (p0.X !== j.from.X || p0.Y !== j.from.Y)){
      dpSay(d, "pump.lost", { m: ml(j.got) }); try { dpGain(mn, "milking", "pump", "slip"); } catch(e){ /* only practice */ }
      if (j.got >= 1) dyBottle(d, mn, j.got, "pump");
      droneEndJob(d); return;
    }
    if (now < j.next) return;
    j.next = now + DY.PUMP_BEAT_MS;
    const p = prodOf(mn), keep = milkCap(mn) * stallShare(mn), left = Math.max(0, p.milk - keep);
    j.got += left >= 1 ? drainMilk(mn, left / Math.max(1, j.n - j.i)) : 0; j.i++;
    if (j.i < j.n && p.milk > keep + 1){ dpSay(d, "pump.beat", { m: ml(j.got) }); return; }
    try { dpGain(mn, "milking", "pump", "auto"); } catch(e){ /* only practice */ }
    if (j.got < 1){ dpSay(d, "pump.dry"); droneEndJob(d); return; }
    dpSay(d, "pump.done", { m: ml(j.got) });
    saveLedger(); dyBottle(d, mn, j.got, "pump");
    droneEndJob(d);
  }
  function shelfList(){
    const now = Date.now();
    L.milkShelf = (Array.isArray(L.milkShelf) ? L.milkShelf : []).filter(b => b && now - b.t < DY.BOTTLE_DAYS * 86400000);
    if (L.milkShelf.length > DY.SHELF_MAX) L.milkShelf.splice(0, L.milkShelf.length - DY.SHELF_MAX);
    return L.milkShelf;
  }
  function yieldWeek(){ const k = weekKey(); if (!L.droneYield || L.droneYield.week !== k) L.droneYield = { week: k, by: {}, n: {} }; return L.droneYield; }
  function yieldRank(mn){ const Y = yieldWeek(), all = Object.entries(Y.by).sort((a, b) => b[1] - a[1]); const i = all.findIndex(([m]) => Number(m) === mn); return i < 0 ? 0 : i + 1; }
  // a milkin' bottled, with its unit number on the label, left at the stanchion for a chore drone to carry
  function dyBottle(d, from, amt, how){
    if (!(amt >= 1) || !d) return null;
    const list = shelfList(), now = Date.now();
    L.milkNext = (L.milkNext || 0) + 1;
    const b = { id: L.milkNext, unit: d.unit, by: d.mn, from, ml: Math.round(amt), t: now, at: "stanchion", how: how || "" };
    list.push(b);
    const Y = yieldWeek(); Y.by[d.mn] = (Y.by[d.mn] || 0) + Math.round(amt); Y.n[d.mn] = (Y.n[d.mn] || 0) + 1;
    saveLedger();
    dpSay(d, "bottle.done", { k: "#" + b.id, m: ml(amt) }, 4500);
    const rank = yieldRank(d.mn);
    dyStat(d, "shelf", String(list.length));
    dyStat(d, "yield", ml(Y.by[d.mn]) + (rank ? " · #" + rank : ""));
    if (rank === 1 && Object.keys(Y.by).length > 1 && d.yieldTop !== Y.week){ d.yieldTop = Y.week; later(() => { if (dyDrone(d.mn) === d) dpSay(d, "yield.top"); }, 11000); }
    return b;
  }
  // ?drone shelf
  function shelfCmd(sender, R){
    const list = shelfList(); if (!list.length) return R("🥛 The dairy shelf's bare, sugar. A milkin' drone bottles every milkin' with its unit number on the label.");
    const on = list.filter(b => b.at === "shelf"), wait = list.filter(b => b.at !== "shelf");
    const by = {}; for (const b of list) by[b.unit] = (by[b.unit] || 0) + 1;
    const total = list.reduce((a, b) => a + b.ml, 0);
    R("🥛 The dairy shelf: " + on.length + " bottle" + (on.length === 1 ? "" : "s") + " shelved" + (wait.length ? ", " + wait.length + " waitin' at the stanchion for a chore drone" : "") + ". " + ml(total) + " in all.\n" +
      "By the label: " + Object.entries(by).sort((a, b) => b[1] - a[1]).map(([u, n]) => droneUnitName(u) + " ×" + n).join(", ") + ".");
  }
  // ?drone yield
  function yieldCmd(sender, R){
    const Y = yieldWeek(), all = Object.entries(Y.by).sort((a, b) => b[1] - a[1]);
    if (!all.length) return R("🥛 Nothin' bottled this week yet, sugar. The milkin' drones' board fills as they bottle.");
    R("🥛 This week's yield, milkin' drone against milkin' drone:\n" + all.slice(0, 10).map(([m, v], i) => (i + 1) + ". " + plainName(Number(m)) + ": " + ml(v) + " in " + (Y.n[m] || 0) + " bottle" + ((Y.n[m] || 0) === 1 ? "" : "s")).join("\n"));
  }

  // ── THE DAIRY CHAIN ──
  // the other drones on shift a milkin' drone may milk (milkStart, 11d-drone-service.js): teats, and cocks into jars
  function dairyChainJobs(d){
    const out = [], now = Date.now();
    for (const x of dronesNow().values()){
      if (x === d || x.type === "nugget" || x.type === "milking" || !ddFree(x, now) || workTaken().has(x.mn)) continue;
      if (!seenLately("milk", x.mn)){ const f = milkDue(x.mn); if (f > 0) out.push({ t: x.mn, f, kind: "milk", tn: droneUnitName(x.unit), mate: true }); }
      if (!seenLately("seed", x.mn)){ const f = seedDue(x.mn); if (f > 0) out.push({ t: x.mn, f, kind: "seed", tn: droneUnitName(x.unit), mate: true }); }
    }
    return out;
  }
  // the drone bein' milked stands still for it (its own job, so nothin' else takes it)
  function dairyMilkedBegin(d, j){
    const x = dyDrone(j.t); if (!x || x.job) return;
    x.job = { kind: "milked", by: d.mn, what: j.kind, at: Date.now(), free: true };
    droneBusy(x.mn, true);
    dpSay(x, j.kind === "seed" ? "milked.seed" : "milked.start", { t: droneUnitName(d.unit) }, 2500);
  }
  function milkedStep(d, j, now){
    const m = dyDrone(j.by), mj = m && m.job;
    if (mj && mj.t === d.mn && (mj.kind === "milk" || mj.kind === "seed") && now - j.at < DY.JOB_MAX_MS) return;
    if (mj && mj.t === d.mn) return;
    droneEndJob(d, true);
  }
  function dairyWorkDone(d, j){
    // (a milkin' bottled, the drone it milked let go)
    if (j.kind === "milk" && j.got >= 1) dyBottle(d, j.t, j.got, j.mate ? "drone" : "herd");
    if (j.kind === "selfmilk" && j.got >= 1) dyBottle(d, d.mn, j.got, "self");
    if (j.mate){ const x = dyDrone(j.t); if (x && x.job && x.job.kind === "milked" && x.job.by === d.mn){ const w = x.job.what; droneEndJob(x, true); if (j.got >= 1 || w === "seed") dpSay(x, "milked.done", { t: droneUnitName(d.unit) }, 3000); } }
  }
  // the chore drone carries the bottles from the stanchion to the dairy shelf
  const shelfPt = () => { for (const n of ["shelf", "dairy", "pantry", "larder"]){ const s = spotFor(n); if (s) return droneNear(s); } const p = dronePostOf("labour"); return p ? p.pt : null; };
  function bottlesPick(d){
    if (state.bottlesBy && dyDrone(state.bottlesBy) && dyDrone(state.bottlesBy).job && dyDrone(state.bottlesBy).job.kind === "bottles") return null;
    const wait = shelfList().filter(b => b.at === "stanchion"), now = Date.now();
    if (!wait.length || (wait.length < DY.CARRY_AT && !wait.some(b => now - b.t > DY.CARRY_OLD_MS))) return null;
    const from = stanchionPt(d), to = shelfPt(); if (!from || !to) return null;
    return { ids: wait.map(b => b.id), from, to };
  }
  function bottlesStart(d, pick){
    const now = Date.now();
    d.job = { kind: "bottles", ids: pick.ids, from: pick.from, to: pick.to, step: "go", at: now, leg: now };
    state.bottlesBy = d.mn;
    droneBusy(d.mn, true); dpSay(d, "bottles.go", { k: String(pick.ids.length) });
    lead(d.mn, pick.from, false, "for the milk bottles");
    return true;
  }
  function bottlesStep(d, j, now){
    if (now - j.at > DY.JOB_MAX_MS){ droneEndJob(d, true); return; }
    if (j.step === "go"){
      if (droneDist(posOf(d.mn), j.from) <= 1 || now - j.leg > DY.LEG_MS){
        j.step = "carry"; j.leg = now;
        dpSay(d, "bottles.pick", { k: String(j.ids.length) });
        later(() => { if (dyDrone(d.mn) === d && d.job === j) lead(d.mn, j.to, false, "to the dairy shelf"); }, 4000);
      }
      return;
    }
    if (j.step === "carry" && (droneDist(posOf(d.mn), j.to) <= 1 || now - j.leg > DY.LEG_MS)){
      const ids = new Set(j.ids); let n = 0;
      for (const b of shelfList()) if (ids.has(b.id) && b.at !== "shelf"){ b.at = "shelf"; n++; }
      saveLedger();
      if (n){ dpSay(d, "bottles.shelve", { k: String(n) }); try { chCleaned(d, n + " milk bottle" + (n === 1 ? "" : "s") + " to the shelf"); } catch(e){ /* only the report */ } }
      for (const x of dronesNow().values()) if (x.type === "milking") dyStat(x, "shelf", String(shelfList().length));
      droneEndJob(d);
    }
  }

  // ── VISITIN' HOURS, TAP THE GLASS, THE OWNER'S PLACARD ──
  function visitMins(mn){ const r = rec(mn), v = r && r.droneVisit; return Number.isFinite(v) ? v : (CFG.DRONE_VISIT_MIN != null ? CFG.DRONE_VISIT_MIN : 30); }
  function nuggetOpen(d){
    if (!d || d.type !== "nugget") return true;
    const m = visitMins(d.mn); return m >= 60 ? true : m <= 0 ? false : dyMinute() < m;
  }
  function visitWords(d){ const m = visitMins(d.mn); return m >= 60 ? "open all hours" : m <= 0 ? "glass only, no visitin' hours" : "open the first " + m + " minutes of every hour"; }
  function visitTick(d){
    if (!d.cased) { d.visitOpen = undefined; return; }
    const open = nuggetOpen(d);
    if (d.visitOpen === undefined){ d.visitOpen = open; dyStat(d, "visit", open ? "CASE OPEN" : "GLASS ONLY"); return; }
    if (d.visitOpen === open) return;
    d.visitOpen = open; dyStat(d, "visit", open ? "CASE OPEN" : "GLASS ONLY");
    dpSay(d, open ? "visit.open" : "visit.close");
  }
  function dyNuggetFind(sender, w){
    const n = [...dronesNow().values()].filter(x => x.type === "nugget" && charFor(x.mn));
    if (!w) return byNear({ mn: sender }, n.map(x => x.mn)).map(mn => dyDrone(mn))[0] || null;
    const t = dyWho(w);
    return n.find(x => x.mn === t) || null;
  }
  function visitThank(d, t){
    if (!dyHabit(d.mn, "nugget", "visitor") || Date.now() - (d.thankAt || 0) < DY.THANK_GAP_MS) return;
    d.thankAt = Date.now(); dpSay(d, "visit.thank", { t: plainName(t) }, 5000);
  }
  // ?drone tap [unit]
  function tapCmd(sender, args, R){
    const d = dyNuggetFind(sender, (args || []).join(" ").trim());
    if (!d || !d.cased) return R("🪟 There's no nugget on display " + ((args || []).length ? "by that name" : "right now") + ", sugar. ?drone look shows what's on show.");
    if (d.mn === sender) return R("🪟 You can't tap your own glass from the inside, sugar.");
    if (!onMap(sender) || droneDist(posOf(sender), posOf(d.mn)) > DY.TAP_NEAR) return R("🪟 Walk right up to the glass first, sugar.");
    state.dyTaps = state.dyTaps || new Map();
    const k = sender + ":" + d.mn, now = Date.now();
    if (now - (state.dyTaps.get(k) || 0) < DY.TAP_GAP_MS) return R("🪟 Give it a minute, sugar. The sign says not to tap the glass.");
    state.dyTaps.set(k, now);
    d.taps = (d.taps || 0) + 1;
    const r = rec(d.mn); if (r){ r.drone = r.drone || { ms: 0, shifts: 0 }; r.drone.taps = (r.drone.taps || 0) + 1; saveLedger(); }
    dpSay(d, "tap.react", { t: plainName(sender) });
    dyStat(d, "taps", String(d.taps));
    if (d.taps % 10 === 0) later(() => { if (dyDrone(d.mn) === d) dpSay(d, "tap.many", { k: String(d.taps) }); }, 6000);
    else visitThank(d, sender);
    R("🪟 Tap, tap. " + droneUnitName(d.unit) + " jolts in its case. That's " + d.taps + " tap" + (d.taps === 1 ? "" : "s") + " on the placard this shift, right under PLEASE DO NOT TAP THE GLASS.");
  }
  const placardClean = (s) => String(s || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, DY.PLACARD_MAX);
  // ?drone placard <unit|who> <words|off>
  function placardCmd(sender, args, R){
    const a = (args || []).map(String);
    if (!a.length) return R("🪧 ?drone placard <unit or name> <words>: a keyholder writes what a nugget's placard says. ?drone placard <unit> off takes it down.");
    const t = dyWho(a[0]);
    if (!t) return R("🪧 Whose placard, sugar? ?drone placard <unit or name> <words>.");
    const r = rec(t); if (!r) return R("🪧 They're not on the farm's books, sugar.");
    if (!(isProprietor(sender) || (t !== sender && canReleaseDrone(sender, t)))) return R("🪧 Only a proprietor, or " + plainName(t) + "'s own owner or lovers, can write its placard.");
    const text = placardClean(a.slice(1).join(" "));
    if (!text) return R("🪧 " + (r.dronePlacard ? plainName(t) + "'s placard reads: \"" + r.dronePlacard.text + "\"" : plainName(t) + " has no placard of its owner's yet") + ". ?drone placard " + a[0] + " <words> writes one.");
    if (/^(off|none|clear|remove)$/i.test(text)){ r.dronePlacard = null; saveLedger(); return R("🪧 " + plainName(t) + "'s placard is taken down."); }
    r.dronePlacard = { text, by: sender, at: Date.now() }; saveLedger();
    const d = dyDrone(t); if (d && d.type === "nugget") dpSay(d, "placard.new", { k: text }, 2000);
    if (t !== sender && charFor(t)) tell(t, "🪧 " + plainName(sender) + " wrote your placard: \"" + text + "\"");
    audit(sender, "DRONE_PLACARD", t + " " + text.slice(0, 60));
    R("🪧 " + plainName(t) + "'s placard now reads: \"" + text + "\"");
  }
  // ?drone hours [unit] [minutes|always|never]
  function hoursCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean);
    const vi = a.findIndex(w => /^(\d{1,2}|always|never|all|none)$/i.test(w) && !/^0\d$/.test(w));
    const val = vi >= 0 ? a[vi] : null, w = a.filter((x, i) => i !== vi).join(" ");
    const d = dyNuggetFind(sender, w);
    if (!d) return R("🪟 No nugget on shift " + (w ? "by that name" : "right now") + ", sugar.");
    if (val == null) return R("🪟 " + droneLabel(d) + "'s visitin' hours: " + visitWords(d) + ". " + (nuggetOpen(d) ? "The case is open now: ?drone use " + d.unit + "." : "Glass only right now: lookin' and ?drone tap, no usin'."));
    if (!(isProprietor(sender) || canReleaseDrone(sender, d.mn))) return R("🪟 Only a proprietor, or " + plainName(d.mn) + "'s own owner or lovers, can set its visitin' hours.");
    const m = /^(always|all)$/i.test(val) ? 60 : /^(never|none)$/i.test(val) ? 0 : Math.max(0, Math.min(60, parseInt(val, 10) || 0));
    const r = rec(d.mn); r.droneVisit = m; saveLedger(); visitTick(d);
    R("🪟 " + droneLabel(d) + "'s case: " + visitWords(d) + ".");
  }
  // what ?drone look adds to a nugget's placard (11e-nugget.js)
  function placardBits(d, sender){
    const r = rec(d.mn), out = [];
    if (r && r.dronePlacard) out.push("\"" + r.dronePlacard.text + "\" (" + plainName(r.dronePlacard.by) + ")");
    out.push("Visitin' hours: " + visitWords(d) + ". " + (nuggetOpen(d) ? "The case is open." : "Glass only right now."));
    out.push("PLEASE DO NOT TAP THE GLASS. Taps this shift: " + (d.taps || 0) + ".");
    if (sender && sender !== d.mn && nuggetOpen(d)) visitThank(d, sender);
    return out;
  }

  // ── the hooks ──
  // every 5 s for each drone on shift, job or no job (droneTick, 11b-drones.js)
  function dairyTick(d, now){
    if (d.job) d.idle0 = 0; else if (!d.idle0) d.idle0 = now;
    if (quotaKind(d) && !d.quotaShown){ d.quotaShown = 1; quotaShow(d); }
    try { farmCallTick(d, now); } catch(e){ warn("drone farm call:", e); }   // the farm's own, for a drone behind its quota (11p-drone-visits.js)
    if (d.type === "sex") return;
    if (d.type === "breeding"){ heatCallTick(d, now); checkupTick(d, now); return; }
    if (d.type === "milking"){ pumpLateTick(d, now); return; }
    if (d.type === "nugget") visitTick(d);
  }
  // what can't wait (before its other work): the pump on the hour
  function dairyUrgent(d, now){
    if (d.type === "milking" && pumpDue(d, now)) return pumpStart(d, now);
    return false;
  }
  // between jobs, when nothin' else came up: the bench, a stall, the stud handler
  function dairyStart(d, now){
    if (d.type === "sex") return benchStart(d, now) || stallStart(d, now);
    if (d.type === "breeding"){ const pk = handlePick(d, now); return !!(pk && handleStart(d, pk)); }
    return false;
  }
  function dairyStep(d){
    const j = d.job, now = Date.now();
    if (j.kind === "bench") return benchStep(d, j, now);
    if (j.kind === "stall") return stallStep(d, j, now);
    if (j.kind === "handle") return handleStep(d, j, now);
    if (j.kind === "pumphour") return pumpStep(d, j, now);
    if (j.kind === "milked") return milkedStep(d, j, now);
    if (j.kind === "bottles") return bottlesStep(d, j, now);
  }
  function dairyJobEnded(d, j){
    if (j.kind === "handle"){ for (const m of [j.s, j.t]) if (workTaken().get(m) === d.mn) workTaken().delete(m); }
    if (j.kind === "bench" && benchedNow(d.mn)) unbench(d.mn, "safe");
    if (j.kind === "bottles" && state.bottlesBy === d.mn) state.bottlesBy = 0;
  }
  function dairyGone(d){ try { quotaClose(d); } catch(e){ warn("drone quota:", e); } }
  // the safeword: off the bench, out of the stall, the stud let go (15-commands.js ?safe)
  function dairySafe(mn){
    const d = dyDrone(mn);
    if (d && d.job && DAIRY_KINDS.has(d.job.kind)) droneEndJob(d, true);
    try { farmCallSafe(mn); } catch(e){ warn("farm call safe:", e); }   // the farm's own visitor goes (11p-drone-visits.js)
    for (const x of dronesNow().values()) if (x.job && x.job.kind === "handle" && (x.job.s === mn || x.job.t === mn)){ dpSay(x, "handle.lost", { t: plainName(x.job.s), c: plainName(x.job.t) }); markSeen("breed", x.job.t); droneEndJob(x, true); }
  }
  const DAIRY_WORDS = { bench: () => "on the use bench", stall: () => "a glory stall shift", handle: (j) => "leadin' " + plainName(j.s) + " to " + plainName(j.t), pumphour: () => "on the pump at the stanchion",
    milked: (j) => "bein' milked by " + (dyDrone(j.by) ? droneUnitName(dyDrone(j.by).unit) : "a milkin' drone"), bottles: () => "carryin' milk bottles to the shelf" };
  const dairyWords = (j) => (j && DAIRY_WORDS[j.kind] ? DAIRY_WORDS[j.kind](j) : "");
  if (W.__FARMHAND_TEST__) Object.assign(W, { __ddairy: { DY, DAIRY_KINDS, dqOf, quotaBehind, quotaUse, quotaClose, quotaCmd, quotaCover, quotaKind, benchStart, stallStart, heatAlong, heatCallTick, heatCalled, checkupTick, checkupCmd,
    handlePick, handleStart, pumpDue, pumpStart, pumpLateTick, dyBottle, shelfList, yieldWeek, shelfCmd, yieldCmd, dairyChainJobs, bottlesPick, bottlesStart, nuggetOpen, visitTick, tapCmd, placardCmd, hoursCmd,
    placardBits, dairyTick, dairyUrgent, dairyStart, dairySafe, dairyWords, tally: (mn) => tally(mn) } });
