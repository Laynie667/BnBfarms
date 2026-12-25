  /* WHAT'S IN THIS FILE (11f-drone-shift.js)
     DRONES, STEP 5 (Dec 8): your shift, your way. Laynie: "Alexia and I might choose to be drones too, so might be nice to
     choose or switch which type we are - maybe with more degrading settings and options while we are on shift".
     The Companion keeps a drone's extras (shared/drone.js DRONE_EXTRAS) and tells the farm with every hello (droneFrom,
     11b-drones.js: d.x, and d.display for a nugget). The ones that need the farm live here:
     • FREE USE: a drone that switched it on says yes to any stud, like ?freeuse on, for its shift only, and to stock's
       ?milk, ?edge and ?drain. It offers itself to whoever walks by. ?drone use [who] [mouth|pussy|ass]: the nearest
       free-use drone (or the one named) comes over and is used. A sex drone can always be used so; a nugget on display
       too, right where it's kept (walk up to it). Its own limits still pick the holes.
     • DENIED ON SHIFT: the farm holds it at the edge the whole shift (deniedUntil, ten minutes ahead, kept topped up).
       What it was held to before goes back at the end, unless somebody set it longer meanwhile.
     • TALLY MARKS: its uses go up on the board like ?tally on, for its shift.
     • THE HOURLY REPORT: every hour on shift it says how many times it was used, what it took in, and what work it did.
     • ?drone assign <who> <kind>: a proprietor, or the drone's own owner or lovers, makes it another kind. In hardcore
       that's the only way (the drone can't switch itself), and nobody reassigns their own hardcore shift.
     The rest (the name, unit speech, kneelin', sinkin' faster, the stamp, the nugget's jar) the Companion does itself. */
  const DRONE_DENY_HOLD_MS = 10 * 60000;    // how far ahead "denied on shift" holds them
  const DRONE_DENY_TOPUP_MS = 5 * 60000;    // topped up when there's less than this left
  const DRONE_REPORT_MS = 60 * 60000;       // the hourly report
  // a nugget used where it's kept says its case's lines
  const CASE_USE_KEY = { "use.start": "case.use.start", "use.mouth": "case.use.beat", "use.pussy": "case.use.beat", "use.ass": "case.use.beat", "use.finish": "case.use.finish", "use.lost": "case.use.lost" };

  // tally marks on the board: their own ?tally on, or a drone that picked it for its shift
  function tallyOn(mn){ const r = rec(mn); return !!((r && r.tally) || droneExtra(mn, "tally")); }

  // ── the hour's counts ──
  function droneHourStart(d, now){
    const p = rec(d.mn) && prodOf(d.mn);
    d.hr = { uses: 0, jobs: 0, recv0: p && p.totals ? (p.totals.received || 0) : 0 };
    d.reportAt = (now || Date.now()) + DRONE_REPORT_MS;
  }
  function droneCount(mn, k, n){
    const d = state.drones && state.drones.get(mn); if (!d) return;
    if (!d.hr) droneHourStart(d);
    d.hr[k] = (d.hr[k] || 0) + (n == null ? 1 : n);
    if (k === "jobs" || k === "uses") try { dpWork(mn, k === "jobs" ? "job" : "use"); } catch(e){ warn("drone path work:", e); }   // toward its rank (11h-drone-path.js)
    if (k === "jobs" || k === "uses") try { boardAdd(d, k === "jobs" ? "job" : "use", n == null ? 1 : n); } catch(e){ warn("drone board:", e); }   // the day's board (11j-drone-routines.js)
    if (k === "uses") try { quotaUse(mn); } catch(e){ warn("drone quota:", e); }   // its quota: a sex drone's, a nugget's, a breedin' drone's (11n-drone-dairy.js)
  }
  function droneReport(d){
    const p = rec(d.mn) && prodOf(d.mn), h = d.hr || {};
    const took = Math.max(0, (p && p.totals ? p.totals.received || 0 : 0) - (h.recv0 || 0));
    const rest = d.type === "nugget" ? (d.cased ? "Still on display." : "Waitin' on its display.")
      : (h.jobs ? "Jobs done: "+h.jobs+"." : "No jobs done.") + choreReportBit(d);   // (what a chore drone cleaned: its Tidy, 11l-drone-chores.js)
    if (!(h.uses > 0) && took < 1) droneSay(d.mn, "report.none", { t: rest });
    else droneSay(d.mn, "report", { k: String(h.uses || 0), m: ml(took), t: rest });
    try { dpWork(d.mn, "report"); } catch(e){ warn("drone path report:", e); }
  }

  // ── denied on shift ──
  function droneDenyOff(d){
    if (!d || !d.denySet) return;
    const p = rec(d.mn) && prodOf(d.mn);
    if (p && p.deniedUntil === d.denyMine) p.deniedUntil = d.denyWas > Date.now() ? d.denyWas : 0;   // (somebody held them longer meanwhile: that stands)
    d.denySet = false; d.denyMine = 0; d.denyWas = 0;
    if (p) saveLedger();
  }

  // every 5 seconds for each drone on shift (droneTick, 11b-drones.js)
  function droneShiftTick(d){
    const now = Date.now(), p = rec(d.mn) && prodOf(d.mn);
    if (d.x && d.x.denied && p){
      if (!d.denySet){ d.denySet = true; d.denyWas = p.deniedUntil > now ? p.deniedUntil : 0; }
      if (!(p.deniedUntil > now + DRONE_DENY_TOPUP_MS)){ p.deniedUntil = now + DRONE_DENY_HOLD_MS; d.denyMine = p.deniedUntil; saveLedger(); }
    } else if (d.denySet) droneDenyOff(d);
    if (!d.hr || !d.reportAt) droneHourStart(d, now);
    else if (now >= d.reportAt){ if (d.x && d.x.report && onMap(d.mn)) droneReport(d); droneHourStart(d, now); }
  }

  // ── free use ──
  // who can be used with ?drone use: a free-use drone, a sex drone, or a nugget on display
  function droneUsable(d){ return !!(d && ((d.x && d.x.free) || d.type === "sex" || (d.type === "nugget" && d.cased)) && !(d.type === "nugget" && d.cased && !nuggetOpen(d))); }   // (a nugget outside its visitin' hours is glass only, 11n-drone-dairy.js)
  // ?drone use [who] [mouth|pussy|ass]
  function droneUseCmd(sender, args, R){
    if (!charFor(sender) || !onMap(sender)) return R("Come out onto the map first, sugar.");
    if (onShiftDrone(sender)) return R("You're on shift yourself, sugar.");
    if (workTaken().has(sender)) return R("🤖 A drone's already seein' to you, sugar.");
    const a = (args || []).map(String).filter(Boolean);
    const last = (a[a.length - 1] || "").toLowerCase();
    const want = a.length && holeFrom(last) ? holeFrom(last) : null;
    if (want) a.pop();
    const all = [...dronesNow().values()].filter(x => charFor(x.mn) && x.mn !== sender);
    const ready = (x) => droneUsable(x) && !x.job && onMap(x.mn) && hasCompanion(x.mn);
    let d = null;
    if (a.length){
      const t = resolveTarget(a.join(" ")), byUnit = a.join("").replace(/[^0-9]/g, "");
      d = all.find(x => x.mn === t) || (byUnit && all.find(x => x.unit === byUnit)) || null;
      if (!d) return R("🤖 That's not a drone on shift, sugar. ?drones shows who is.");
      if (d.type === "nugget" && d.cased && !nuggetOpen(d)) return R("🪟 "+droneLabel(d)+" is glass only right now, sugar: its case opens "+visitWords(d).replace(/^open /, "")+". Look all you like, and ?drone tap the glass.");
      if (d.job && d.job.kind === "bench") return R("🪵 "+droneLabel(d)+" is over the use bench, sugar: walk up and ?use it there.");
      if (!droneUsable(d)) return R("🤖 "+droneLabel(d)+" isn't free use, sugar."+(d.type === "nugget" ? " It's not on display yet." : " ?drone call brings a sex drone to you."));
      if (!ready(d)) return R("🤖 "+droneLabel(d)+" is busy right now, sugar. Try again in a minute.");
    } else {
      const pool = all.filter(ready);
      if (!pool.length) return R("🤖 No free-use drone about right now, sugar. ?drones shows who's on shift.");
      d = byNear({ mn: sender }, pool.map(x => x.mn)).map(mn => dronesNow().get(mn))[0];
    }
    if (quietNow(d.mn)) return R("🤖 "+droneLabel(d)+" is bein' kept quiet right now, sugar. Leave it be a while.");
    const holes = sexHoles(d.mn).filter(h => !holeBlocked(d.mn, h)), cock = makesSemen(sender), cased = d.type === "nugget";
    const say = (h) => ({ vulva: "pussy", butt: "ass" }[h] || h);
    let hole = null;
    if (cock){
      if (want && !holes.includes(want)) return R("🤖 "+droneLabel(d)+"'s own limits rule out its "+say(want)+(holes.length ? ". It can offer its "+holes.map(say).join(", ")+"." : "."));
      hole = want || (cased ? caseHole(d.mn) : holes[0]) || null;
      if (!hole) return R("🤖 "+droneLabel(d)+"'s own limits leave nothin' open for that, sugar.");
    } else if (cased) return R("🤖 A nugget on display is for fillin', sugar: it takes a cock, or a seeded strap-on. ?drone call brings a sex drone to use its tongue on you.");
    if (cased){
      // (it can't come to you: you go to it)
      const now = Date.now();
      d.job = { kind: "serve", t: sender, hole, asked: true, n: 4, free: true, cased: true, step: "fetch", at: now, leg: now, i: 0, got: 0 };
      workTaken().set(sender, d.mn); droneBusy(d.mn, true);
      return R("🤖 "+droneLabel(d)+" is on display. Walk right up to its "+(caseShownBy(d.mn) === "jar" ? "jar" : "case")+", sugar, and use it.");
    }
    const b = spotBeside(sender); if (!b) return R("There's no room beside you for a drone to stand, sugar.");
    workBegin(d, { kind: "serve", t: sender, hole, asked: true, n: 4, free: true }, "use.go", b, "to be used by "+plainName(sender));
    R("🤖 "+droneLabel(d)+" is comin' over to be used, sugar."+(cock && hole ? " It'll offer you its "+say(hole)+"." : ""));
  }
  // a load just went into a nugget: its jar fills and hums (the Companion, drone.js)
  function nuggetFilled(mn){ if (hasCompanion(mn)) enqueue(makeMsg("drone", { do: "fill" }, mn)); }
  // which display a nugget's in: the one it wears, else the one it picked
  function caseShownBy(mn){
    const C = charFor(mn), it = C && (C.Appearance || []).find(x => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === "ItemDevices" && NUGGET_CASE_NAMES.includes(x.Asset.Name));
    if (it) return Object.keys(NUGGET_DISPLAYS).find(k => NUGGET_DISPLAYS[k].Name === it.Asset.Name) || "case";
    const d = state.drones && state.drones.get(mn); return droneDisplayOf(d && d.display);
  }

  // ── ?drone assign <who> <kind> ──
  function droneKindFrom(w){ const s = String(w || "").toLowerCase(); return s ? Object.keys(DRONE_TYPES).find(k => k === s || DRONE_TYPES[k].word.toLowerCase() === s || DRONE_TYPES[k].label.toLowerCase().startsWith(s)) || "" : ""; }
  function droneAssignCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean), kind = droneKindFrom(a[a.length - 1]);
    if (a.length < 2 || !kind) return R("?drone assign <who> <kind>: makes a drone on shift another kind, hardcore too. Kinds: "+Object.keys(DRONE_TYPES).join(", ")+". For proprietors, and the drone's own owner and lovers.");
    const t = resolveTarget(a.slice(0, -1).join(" ")), d = t && dronesNow().get(t);
    if (!d || !charFor(t)) return R((t ? plainName(t) : "That one")+" isn't on shift as a drone, sugar.");
    if (t === sender && d.hard) return R("Not on your own hardcore shift, sugar. A keyholder reassigns you.");
    if (t !== sender && !canReleaseDrone(sender, t)) return R("Only a proprietor, or "+plainName(t)+"'s own owner or lovers, can reassign that drone.");
    if (d.type === kind) return R("🤖 "+droneLabel(d)+" is a "+DRONE_TYPES[kind].label.toLowerCase()+" already, sugar.");
    if (!hasCompanion(t)) return R("🤖 "+droneLabel(d)+"'s Companion isn't answerin', sugar, so it can't be rewritten right now.");
    enqueue(makeMsg("drone", { do: "kind", kind, by: plainName(sender) }, t));
    audit(sender, "DRONE_ASSIGN", t+" "+d.type+" > "+kind);
    R("🤖 "+droneLabel(d)+" is bein' rewritten into a "+DRONE_TYPES[kind].label.toLowerCase()+".");
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __shift: { droneShiftTick, droneDenyOff, droneCount, droneReport, droneUseCmd, droneAssignCmd, droneUsable, tallyOn, caseShownBy, CASE_USE_KEY, breedConsent, stockPlayOk, droneExtra } });
