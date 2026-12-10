  /* WHAT'S IN THIS FILE (11k-drone-pairs.js)
     DRONES WITH DRONES (Dec 9, drone routines batch 2). Laynie: "breeding g drones that have cocks could seek out sex drones
     a d nuggets to breed, when not busy. could offer drone pairing modes so breeding drones can select targets too if the
     have cocks. any other ideas like this?", then, to the list I offered, "with batch 2". The milkin' chain and the daisy
     chains wait for later batches.
     • "DRONES MAY USE ME" (?drone let drones none|breeders|any, or the Companion's card): who among the drones on shift may
       have you while you're on shift too. Breeders: a breedin' drone with a cock may breed you. Any: that, and a sex drone
       may see to you when you're worked up. Unset: any, for a sex drone, a nugget and any drone that picked free use (it's
       what they're for); nobody, for the other kinds.
     • A BREEDIN' DRONE WITH A COCK, between jobs, with seed in it, goes after drones as well as the herd, by its pairin'
       (?drone pair herd|drones|first|pick, ?drone pick <unit>): the herd only, as before; drones too, whoever's nearest
       (the default); drones first; its pick, that unit first whenever it's free. Its bonded mate always comes first. A
       nugget on display is bred where it's kept. The target's breedable switch, limits, Fertile switch, contraceptives and
       seals still decide whether it takes; a drone's left alone half an hour after.
     • THE STUD BOOK (?drone studbook [who]): which unit bred which, how often. A nugget's placard counts its loads from
       drones by unit. A litter conceived to a drone on shift (by a drone or the herd) is written in with serial numbers
       at the birth.
     • RELIEF ROUNDS: a sex drone with nobody in the herd to see to goes to a drone that lets any drone use it and is
       needy (its arousal meter at 65 or more, or in heat), and services it. Denied, it's left right at the edge.
     • BONDED PAIRS (?drone bond <unit>: both ask within ten minutes; a keyholder of both, or a proprietor: ?drone bond
       <one> <other>): they drift to the same standby spots, their pair lines get closer (the Companion's duet.bond), a
       breedin' or sex drone goes to its bonded mate first, a fault owed by one is owed by both, and a reboot's noticed.
       ?drone unbond breaks it (either of them, a keyholder, a proprietor).
     • HEAT SPREADS on the drones' own computers (droneidle.js): stood within two squares of a desperate drone, its meter
       creeps up too, with "Farm can stir me up" and "Ambient heat" on.
  */
  const DD_USE = ["none", "breeders", "any"], DD_PAIR = ["herd", "drones", "first", "pick"];
  const DD_BOND_ASK_MS = 10 * 60000, DD_NEEDY = 65;
  // who among the drones may have them on shift
  function droneUseOf(mn){
    const r = rec(mn), u = r && r.droneUse;
    if (DD_USE.includes(u)) return u;
    const d = state.drones && state.drones.get(mn);
    return d && (d.type === "sex" || d.type === "nugget" || (d.x && d.x.free)) ? "any" : "none";
  }
  function droneUseOk(mn, what){ const u = droneUseOf(mn); return what === "breed" ? u === "any" || u === "breeders" : u === "any"; }
  function dronePairOf(mn){ const r = rec(mn), p = r && r.dronePair; return DD_PAIR.includes(p) ? p : "drones"; }
  function bondOf(mn){ const r = rec(mn), b = r && r.droneBond; return (b && Number(b.mn)) || 0; }
  const bondLabel = (mn) => { const d = dronesNow().get(mn), p = dpOf(mn); return (d ? droneUnitName(d.unit) : p && p.unit ? droneUnitName(p.unit) : "a drone")+" ("+plainName(mn)+")"; };
  // free for another drone to have: on the map, its Companion up, nothin' on, not held
  function ddFree(x, now){ return !!(x && charFor(x.mn) && onMap(x.mn) && hasCompanion(x.mn) && !x.job && !x.prog && !drHeld(x, now) && !quietNow(x.mn) && !workTaken().has(x.mn)); }
  // the hole a breedin' drone uses (its own limits and what's in the way decide; never the mouth)
  function ddHole(mn){ const h = sexHoles(mn).filter(x => x !== "mouth" && !holeBlocked(mn, x)); return h.includes("vulva") ? "vulva" : h[0] || null; }
  const ddStudOf = () => (L.droneStud = L.droneStud || { pairs: {}, litters: [], serial: 0, n: 0 });

  // ── a breedin' drone, between jobs (breedStart, 11d-drone-service.js) ──
  function ddTargets(d, now){
    return [...dronesNow().values()].filter(x => x !== d && ddFree(x, now) && droneUseOk(x.mn, "breed") && !limitBlocks(x.mn) && !seenLately("dbreed", x.mn) &&
      (x.type !== "nugget" || (x.cased && nuggetOpen(x))) && !!ddHole(x.mn));   // (a nugget only in its visitin' hours, 11n-drone-dairy.js)
  }
  // → { t, drone } (drone: the drone it's goin' to, or null for one of the herd), or null
  function ddPick(d, herd, drones, mode){
    const mate = bondOf(d.mn), md = drones.find(x => x.mn === mate);
    if (md) return { t: md.mn, drone: md };
    if (mode !== "herd"){ const hc = drones.find(x => heatCalled(x.mn)); if (hc) return { t: hc.mn, drone: hc }; }   // (one called out in heat comes next: 11n-drone-dairy.js)
    if (mode === "pick"){
      const want = parseInt(String((rec(d.mn) || {}).dronePick || ""), 10);
      const pd = Number.isFinite(want) ? drones.find(x => parseInt(x.unit, 10) === want) : null;
      if (pd) return { t: pd.mn, drone: pd };
    }
    if (mode === "first" && drones.length){ const t = byNear(d, drones.map(x => x.mn))[0]; return { t, drone: dronesNow().get(t) }; }
    const all = herd.concat(mode === "herd" ? [] : drones.map(x => x.mn));
    if (!all.length) return null;
    const t = byNear(d, all.slice())[0];
    return { t, drone: drones.find(x => x.mn === t) || null };
  }
  function ddBreedBegin(d, x){
    const t = x.mn, hole = ddHole(t), cased = x.type === "nugget" && !!x.cased, now = Date.now();
    const b = cased ? droneNear(posOf(t)) : spotBeside(t);
    if (!b || !hole) return false;
    x.job = { kind: "bred", free: true, by: d.mn, at: now }; droneBusy(t, true);
    dpSay(x, cased ? "dd.case.wait" : "dd.wait", { t: droneUnitName(d.unit) });
    workBegin(d, { kind: "breed", t, n: 3, drone: true, hole, tCased: cased, tn: droneUnitName(x.unit) }, cased ? "dd.case.go" : "dd.go", b, "to breed "+droneUnitName(x.unit));
    audit(d.mn, "DRONE_BREED_DRONE", t+" "+hole);
    return true;
  }
  // the drone bein' had says its part (on the way in, a beat in, at the end)
  function ddOn(d, j, what, wait){
    const x = dronesNow().get(j.t); if (!x) return;
    const key = j.relief ? { taken: "relief.taken", filled: "relief.got", left: "relief.left" }[what] : (j.tCased ? "dd.case." : "dd.") + what;
    if (!key) return;
    later(() => { if (dronesNow().get(x.mn) === x) dpSay(x, key, { t: droneUnitName(d.unit) }); }, wait == null ? 3500 : wait);
  }
  // bred: the stud book, the placard, and a litter to come written in by number
  function ddBred(d, j){
    const t = j.t;
    const g = prodOf(t) && prodOf(t).preg;
    if (g && (g.sires || []).includes(d.mn)){ g.droneSires = g.droneSires || {}; g.droneSires[d.mn] = d.unit; }   // (giveBirth → ddLitter)
    if (!j.drone){ saveLedger(); return; }
    const S = ddStudOf(), k = d.mn+">"+t; S.pairs[k] = (S.pairs[k] || 0) + 1; S.n = (S.n || 0) + 1;
    const x = dronesNow().get(t);
    if (x && x.type === "nugget"){
      x.caseLoads = (x.caseLoads || 0) + 1; x.caseFrom = x.caseFrom || {};
      const w = droneUnitName(d.unit); x.caseFrom[w] = (x.caseFrom[w] || 0) + 1;
      const r = rec(t); if (r){ r.drone = r.drone || { ms: 0, shifts: 0 }; r.drone.loads = (r.drone.loads || 0) + 1; }
      nuggetFilled(t);
    }
    ddOn(d, j, "filled", 5000);
    saveLedger();
  }
  // a birth (08-production.js giveBirth): a litter conceived to a drone on shift goes in the book by serial number
  function ddLitter(mn, g){
    const ds = g && g.droneSires; if (!ds || !Object.keys(ds).length) return null;
    const S = ddStudOf(), units = Object.values(ds).map(u => String(u || "00")), serials = [];
    for (let i = 0; i < Math.max(1, g.count || 1); i++){ S.serial = (S.serial || 0) + 1; serials.push(units[i % units.length]+"-"+String(S.serial).padStart(3, "0")); }
    S.litters = (S.litters || []).concat({ t: Date.now(), dam: mn, sires: Object.keys(ds).map(Number), serials }).slice(-200);
    const last = L.studbook && L.studbook[L.studbook.length - 1]; if (last && last.dam === mn) last.serials = serials;
    const shown = serials.length > 8 ? serials.slice(0, 8).join(", ")+" and "+(serials.length - 8)+" more" : serials.length > 1 ? serials.slice(0, -1).join(", ")+" and "+serials[serials.length - 1] : serials[0];
    later(() => { if (charFor(mn) && onMap(mn)) emote(DPATH.pathLine("litter", { n: plainName(mn), u: [...new Set(units)].map(u => droneUnitName(u)).join(" and "), c: shown }), mn); }, 9000);
    saveLedger();
    return serials;
  }

  // ── a sex drone with nobody in the herd to see to: a needy drone (workStart, 11d-drone-service.js) ──
  function ddReliefStart(d){
    const now = Date.now();
    const list = [...dronesNow().values()].filter(x => x !== d && ddFree(x, now) && droneUseOk(x.mn, "use") && !seenLately("relief", x.mn) && !limitBlocks(x.mn) &&
      (x.type !== "nugget" || x.cased) && (arousalOf(x.mn) >= DD_NEEDY || inHeat(prodOf(x.mn))));
    if (!list.length) return false;
    const mate = bondOf(d.mn), x = list.find(y => y.mn === mate) || byNear(d, list.map(y => y.mn)).map(mn => dronesNow().get(mn))[0];
    const cased = x.type === "nugget" && !!x.cased, b = cased ? droneNear(posOf(x.mn)) : spotBeside(x.mn);
    if (!b) return false;
    const holes = sexHoles(d.mn).filter(h => !holeBlocked(d.mn, h)), hole = makesSemen(x.mn) && !cased ? (holes[0] || null) : null;
    x.job = { kind: "relieved", free: true, by: d.mn, at: now }; droneBusy(x.mn, true);
    dpSay(x, "relief.wait", { t: droneUnitName(d.unit) });
    workBegin(d, { kind: "serve", t: x.mn, hole, asked: true, n: 4, drone: true, relief: true, tCased: cased, tn: droneUnitName(x.unit) }, "relief.go", b, "to see to "+droneUnitName(x.unit));
    audit(d.mn, "DRONE_RELIEF", String(x.mn));
    return true;
  }
  // a breedin' or service job on a drone's over, one way or another (workEnded, 11d-drone-service.js): it's let go
  function ddRelease(j){
    const x = dronesNow().get(j.t);
    if (x && x.job && (x.job.kind === "bred" || x.job.kind === "relieved")) droneEndJob(x, true);
  }

  // ── bonds ──
  function bondSet(a, b, by){
    if (!a || !b || a === b) return false;
    for (const x of [a, b]){ const old = bondOf(x); if (old && old !== a && old !== b) bondBreak(x, "replaced", by); }
    const ra = rec(a, true), rb = rec(b, true); if (!ra || !rb) return false;
    const now = Date.now();
    ra.droneBond = { mn: b, at: now, by: by || 0 }; rb.droneBond = { mn: a, at: now, by: by || 0 };
    saveLedger(); state.droneMatesSig = "";   // (their screens learn it)
    const da = dronesNow().get(a), db = dronesNow().get(b);
    if (da && db){ droneSay(a, "bond.made", { t: droneUnitName(db.unit) }); later(() => { if (dronesNow().get(b) === db) droneSay(b, "bond.made", { t: droneUnitName(da.unit) }); }, 5000); }
    if (charFor(a)) tell(a, "🤖 Bonded to "+bondLabel(b)+". You stand by together, a breedin' or sex drone of you goes to its mate first, and a fault owed by one is owed by both. ?drone unbond breaks it.");
    if (charFor(b)) tell(b, "🤖 Bonded to "+bondLabel(a)+". You stand by together, a breedin' or sex drone of you goes to its mate first, and a fault owed by one is owed by both. ?drone unbond breaks it.");
    audit(by || a, "DRONE_BOND", a+" "+b);
    return true;
  }
  function bondBreak(a, why, by){
    const b = bondOf(a); if (!b) return false;
    for (const x of [a, b]){ const r = rec(x); if (r && r.droneBond && [a, b].includes(Number(r.droneBond.mn))) delete r.droneBond; }
    saveLedger(); state.droneMatesSig = "";
    for (const [x, y] of [[a, b], [b, a]]){ const dx = dronesNow().get(x), dy = dronesNow().get(y); if (dx && charFor(x)) droneSay(x, "bond.broken", { t: dy ? droneUnitName(dy.unit) : plainName(y) }); }
    audit(by || a, "DRONE_UNBOND", a+" "+b+" "+(why || ""));
    return true;
  }
  // a fault owed by one is owed by both (inspectEnd, 11h-drone-path.js): half as many, one at least, if its corrections are on
  function bondShareOwed(d, slips, by){
    const m = bondOf(d.mn); if (!m || !slips) return;
    const mode = corrMode(m); if (mode === "off" || corrLocked(m)) return;
    const p = dpOf(m, true), now = Date.now(); if (!p) return;
    const was = p.owed && now - p.owed.at < DPATH.OWED_MS ? p.owed.n : 0, add = Math.max(1, Math.ceil(slips / 2));
    p.owed = { n: Math.min(DPATH.CORRECT_MAX[mode], was + add), by, at: now };
    if (charFor(m)) tell(m, "🤖 Your bonded mate "+droneUnitName(d.unit)+" faulted in its inspection, so you owe "+add+" stroke"+(add === 1 ? "" : "s")+" for it too.");
  }
  // its bonded mate, on shift and about, says somethin' about it (a reboot)
  function bondNote(d, key){ const m = bondOf(d.mn), md = m && dronesNow().get(m); if (md && charFor(m) && hasCompanion(m)) later(() => { if (dronesNow().get(m) === md) droneSay(m, key, { t: droneUnitName(d.unit) }); }, 4000); }

  // ── the commands ──
  // ?drone let drones none|breeders|any
  function ddLetCmd(sender, args, R){
    const r = rec(sender); if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
    const v = ({ none: "none", no: "none", off: "none", nobody: "none", breeders: "breeders", breeder: "breeders", breeding: "breeders", breed: "breeders", any: "any", all: "any", yes: "any", on: "any" })[String(args[0] || "").toLowerCase()];
    if (!v) return R("🤖 ?drone let drones none|breeders|any: who among the drones on shift may have you while you're on shift too. Now: "+droneUseOf(sender)+(r.droneUse ? "" : " (the default: any for a sex drone, a nugget or free use; nobody for the rest)")+
      ". Breeders: a breedin' drone with a cock may breed you. Any: that, and a sex drone sees to you when you're worked up.");
    r.droneUse = v; saveLedger();
    R("🤖 "+({ none: "No drone has you on shift", breeders: "Breedin' drones may breed you on shift", any: "Any drone may have you on shift: breedin' drones breed you, sex drones see to you when you're worked up" })[v]+". Your limits, breedable and Fertile switches still decide.");
  }
  // ?drone pair [who] herd|drones|first|pick [unit]
  function ddPairCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean);
    let t = sender, i = 0;
    if (a.length >= 2 && !DD_PAIR.includes(a[0].toLowerCase())){
      const x = dpFind(a[0]); t = x ? x.mn : resolveTarget(a[0]); i = 1;
      if (!t) return R("Nobody by that name about, sugar.");
      if (t !== sender && !canReleaseDrone(sender, t)) return R("🤖 Only a proprietor, or "+plainName(t)+"'s own owner or lovers, can set that drone's pairin'.");
    }
    const m = String(a[i] || "").toLowerCase(), r = rec(t, true);
    if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
    if (!DD_PAIR.includes(m)) return R("🤖 ?drone pair herd|drones|first|pick: who a breedin' drone with a cock goes after between jobs. Herd: the herd only. Drones: the herd and the drones, whoever's nearest. First: drones first, then the herd. Pick: one unit first whenever it's free (?drone pick <unit>). A bonded mate always comes first. Now: "+dronePairOf(t)+".");
    r.dronePair = m;
    if (m === "pick" && a[i + 1]){ const x = dpFind(a[i + 1]); r.dronePick = x ? x.unit : String(a[i + 1]).replace(/[^0-9]/g, "").slice(0, 4); }
    saveLedger();
    R("🤖 "+(t === sender ? "Your" : plainName(t)+"'s")+" pairin': "+({ herd: "the herd only", drones: "the herd and the drones, whoever's nearest", first: "drones first, then the herd",
      pick: "its pick first"+(r.dronePick ? ", "+droneUnitName(r.dronePick) : ", once one's named: ?drone pick <unit>") })[m]+".");
  }
  // ?drone pick <unit>|off
  function ddPickCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean), r = rec(sender, true);
    if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
    if (!a.length || /^(off|none|clear)$/i.test(a[0])){ delete r.dronePick; if (r.dronePair === "pick") r.dronePair = "drones"; saveLedger(); return R("🤖 No pick. Your pairin's back to the herd and the drones, whoever's nearest."); }
    const x = dpFind(a.join(" ")), unit = x ? x.unit : a.join("").replace(/[^0-9]/g, "").slice(0, 4);
    if (!unit) return R("🤖 ?drone pick <unit>: the drone you go after first whenever it's free and lets breedin' drones have it.");
    r.dronePick = unit; r.dronePair = "pick"; saveLedger();
    R("🤖 Your pick: "+droneUnitName(unit)+(x ? " ("+plainName(x.mn)+")" : "")+". Whenever it's free and lets breedin' drones have it, you go to it first.");
  }
  // ?drone bond <unit> · ?drone bond <one> <other>
  function ddBondCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean), now = Date.now();
    if (!a.length){ const b = bondOf(sender); return R(b ? "🤖 You're bonded to "+bondLabel(b)+". ?drone unbond breaks it." : "🤖 ?drone bond <unit>: you and another drone on shift, bonded, if it asks you back within ten minutes. A proprietor, or a keyholder of both: ?drone bond <one> <other>. Bonded drones stand by together, a breedin' or sex drone goes to its mate first, and a fault owed by one is owed by both."); }
    const me = dronesNow().get(sender);
    if (a.length >= 2 && (!me || /^#?\d{1,4}$/.test(a[0]) && /^#?\d{1,4}$/.test(a[1]))){
      const x = dpFind(a[0]), y = dpFind(a.slice(1).join(" "));
      if (!x || !y || x === y) return R("🤖 Two drones on shift, sugar: ?drone bond <one> <other> (unit numbers or names).");
      if (!(canReleaseDrone(sender, x.mn) && canReleaseDrone(sender, y.mn))) return R("🤖 Only a proprietor, or a keyholder of both, can bond two drones.");
      bondSet(x.mn, y.mn, sender);
      return R("🤖 "+droneLabel(x)+" and "+droneLabel(y)+" are bonded.");
    }
    if (!me) return R("🤖 You have to be on shift to ask another drone, sugar. A keyholder of two drones: ?drone bond <one> <other>.");
    const t = dpFind(a.join(" "));
    if (!t || t === me) return R("🤖 That's not another drone on shift, sugar. ?drones shows who is.");
    if (bondOf(sender) === t.mn) return R("🤖 You're already bonded to "+droneLabel(t)+".");
    const asks = state.droneBondAsks || (state.droneBondAsks = new Map()), back = asks.get(t.mn);
    if (back && back.t === sender && now - back.at < DD_BOND_ASK_MS){ asks.delete(t.mn); bondSet(sender, t.mn, 0); return R("🤖 Bonded: you and "+droneLabel(t)+"."); }
    asks.set(sender, { t: t.mn, at: now });
    droneSay(sender, "bond.ask", { t: droneUnitName(t.unit) });
    if (charFor(t.mn)) tell(t.mn, "🤖 "+droneLabel(me)+" asks to bond with you: ?drone bond "+me.unit+" within ten minutes to say yes. Bonded drones stand by together, a breedin' or sex drone goes to its mate first, and a fault owed by one is owed by both.");
    R("🤖 Asked. "+droneLabel(t)+" has ten minutes to ask you back.");
  }
  // ?drone unbond [who]
  function ddUnbondCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean);
    const t = a.length ? ((dpFind(a.join(" ")) || {}).mn || resolveTarget(a.join(" "))) : sender;
    if (!t || !bondOf(t)) return R("🤖 "+(t === sender ? "You're not bonded to anybody, sugar." : "They're not bonded to anybody, sugar."));
    const b = bondOf(t);
    if (t !== sender && b !== sender && !canReleaseDrone(sender, t) && !canReleaseDrone(sender, b)) return R("🤖 Only the pair themselves, a proprietor, or one of their keyholders can break a bond.");
    bondBreak(t, "asked", sender);
    R("🤖 "+plainName(t)+" and "+plainName(b)+" aren't bonded any more.");
  }
  // ?drone studbook [who]
  function ddStudCmd(sender, args, R){
    const S = ddStudOf(), pairs = Object.entries(S.pairs || {}), who = (args || []).length ? ((dpFind(args.join(" ")) || {}).mn || resolveTarget(args.join(" "))) : 0;
    if (!pairs.length && !(S.litters || []).length) return R("🤖 The drones' stud book is empty so far. A breedin' drone with a cock fills it: every drone it breeds on shift goes in by unit.");
    const unitOf = (mn) => { const p = dpOf(mn); return p && p.unit ? droneUnitName(p.unit) : "#"+mn; };
    const rows = pairs.map(([k, n]) => { const [s, t] = k.split(">").map(Number); return { s, t, n }; }).filter(x => !who || x.s === who || x.t === who).sort((a, b) => b.n - a.n).slice(0, 12);
    const lit = (S.litters || []).filter(l => !who || l.dam === who || (l.sires || []).includes(who)).slice(-5);
    R("🤖 The drones' stud book"+(who ? ", "+plainName(who) : "")+":"+(rows.length ? "\n"+rows.map(x => "  • "+unitOf(x.s)+" ("+plainName(x.s)+") bred "+unitOf(x.t)+" ("+plainName(x.t)+"): "+x.n+" time"+(x.n === 1 ? "" : "s")).join("\n") : " nothin' by that name.")+
      (lit.length ? "\nLitters by number: "+lit.map(l => plainName(l.dam)+": "+l.serials.slice(0, 6).join(", ")+(l.serials.length > 6 ? ", …" : "")).join("; ") : ""));
  }
  if (W.__FARMHAND_TEST__) W.__dpairs = { droneUseOf, droneUseOk, dronePairOf, bondOf, ddFree, ddHole, ddTargets, ddPick, ddBreedBegin, ddBred, ddLitter, ddReliefStart, ddRelease, bondSet, bondBreak, bondShareOwed,
    ddLetCmd, ddPairCmd, ddPickCmd, ddBondCmd, ddUnbondCmd, ddStudCmd, ddStudOf };
