  /* WHAT'S IN THIS FILE (11l-drone-chores.js)
     THE CHORE DRONE'S ROUTINES (Dec 9, drone routines batch 3: Laynie OK'd the list, "most of that looks great", then
     "start the next batch"). Between the troughs and its patrols, a chore drone on shift now does these:
     • FURNITURE: a proprietor, or one of its own keyholders (their owner or lovers), who's sat still on the map four
       minutes gets it on all fours beside them, the game's own pose, as a footrest. It stays till they get up and go
       (twenty minutes at most, and not the same one again for half an hour). ?drone furniture off (or on): not for you.
       ?drone table [unit] [minutes]: a proprietor or keyholder parks one on all fours beside them as a table (twenty
       minutes, an hour at most; ?drone table off lets it up). "Unit 04, footrest" is an order too, a chore drone's only.
     • MUCKIN' OUT: what's left lyin' about (a trap's mess where it happened, a sex drone's after a use, a breedin', a
       spilled load) goes on the farm's floor list till a chore drone cleans it: it walks over, scrubs, and it's gone.
       After the sex drone first, then the oldest. ?drone mess: what's lyin' about, and where.
     • CLOTHES BACK: somebody a trap stripped (their Companion's "Farm can strip me") who's still bare ten minutes after
       the trap's done with them: it gathers what was flung about, folds it, brings it back and dresses them (their
       Companion kept their clothes). Never while a trap or anythin' of the farm's has them. ?drone clothes off: you stay
       bare till you dress yourself.
     • RESTOCK: with a chore drone on shift, the drones that bottle loads use the jars it brings. Each starts with six; one
       down to two gets a crate of six carried over. One that's out spills the load on the floor instead (and that's a
       mess to muck out). Full jars on the shelf get carried to a nugget on display, and its pump takes those first.
     • POLISH: a nugget on display gets its glass polished, now and then.
     • TIDY: what it cleaned goes in its hourly report.
     The trainers' routines (tack, laps, turnout, walkies, supper, lock-up) are in 11m-drone-stable.js. */
  const CH = { FURN_IDLE_MS: 4 * 60000, FURN_MAX_MS: 20 * 60000, FURN_GAP_MS: 30 * 60000, FURN_BEAT_S: [150, 260], TABLE_MIN: 20, TABLE_MAX: 60,
    FLOOR_MAX: 30, FLOOR_MS: 6 * 3600000, BEAT_MS: 8000, FRESH_MS: 10 * 60000,
    CLOTHES_WAIT_MS: 10 * 60000, CLOTHES_KEEP_MS: 3 * 3600000,
    EMPTIES: 6, EMPTIES_LOW: 2, CRATE: 6, EMPTIES_MAX: 10, CARRY_GAP_MS: 10 * 60000, CARRY_MAX: 2,
    POLISH_GAP_MS: 45 * 60000, LEG_MS: 100000, JOB_MAX_MS: 6 * 60000 };
  const CHORE_KINDS = new Set(["furniture", "muck", "clothes", "restock", "polish"]);
  const chRand = (a) => (a[0] + Math.random() * (a[1] - a[0])) * 1000;
  // what's on the floor, in so many words
  const FLOOR_WORD = { cum: "a puddle of cum", seed: "a spilled load", slick: "a slick wet patch", milk: "spilled milk", slime: "a slick of slime", mud: "tracked-in mud",
    piss: "a puddle of piss", cake: "trodden-in cake", cream: "a splat of cream", honey: "a sticky puddle of honey", maple: "a sticky spill of syrup",
    chocolate: "smeared chocolate", strawberry: "squashed strawberry", mash: "spilled mash", other: "a mess" };
  const floorWord = (f) => (FLOOR_WORD[f && f.what] || FLOOR_WORD.other) + (f && f.n > 2 ? ", and plenty of it" : "");
  const PLACE_WORD = { barn: "the barn", trough: "the troughs", milking: "the milkin' stalls", pond: "the pond", yard: "the yard", track: "the track",
    kennel: "the kennels", doll: "the doll displays", pasture: "the pasture", stocks: "the stocks" };
  const placeWord = (pt) => { try { return PLACE_WORD[dsPlaceOf(pt)] || PLACE_WORD.yard; } catch(e){ return PLACE_WORD.yard; } };
  const unitOf = (mn) => { const x = dronesNow().get(mn); return x ? droneUnitName(x.unit) : "the sex drone"; };
  const chFree = (x) => x && !x.job && charFor(x.mn) && onMap(x.mn) && hasCompanion(x.mn) && !drHeld(x, Date.now()) && !dsParked(x);
  function chEnd(d){ const j = d.job; if (j && j.f){ const f = floorList().find(x => x.id === j.f); if (f && f.taken === d.mn) f.taken = 0; } droneEndJob(d); }
  // what it cleaned this hour (the Tidy protocol, and its hourly report: 11f-drone-shift.js)
  function chCleaned(d, what){ d.cleaned = (d.cleaned || []).concat(String(what)).slice(-8); }
  function choreReportBit(d){
    const c = d && d.cleaned; if (!c || !c.length) return "";
    d.cleaned = [];
    return " Cleaned: " + (c.length > 1 ? c.slice(0, -1).join(", ") + " and " + c[c.length - 1] : c[0]) + ".";
  }

  // ── THE FLOOR ──
  function floorList(){
    const now = Date.now();
    L.floor = (Array.isArray(L.floor) ? L.floor : []).filter(f => f && now - f.t < CH.FLOOR_MS);
    return L.floor;
  }
  // somethin' left lyin' where pt is (src: trap, sex, breed, milk, spill), by whom → the floor's record of it
  function floorMess(pt, what, src, by){
    if (!pt || !Number.isInteger(pt.X) || !Number.isInteger(pt.Y)) return null;
    const list = floorList(), now = Date.now();
    // (the same spot again: one bigger mess, not two)
    const same = list.find(f => !f.taken && droneDist(f, pt) <= 1);
    if (same){ same.n = (same.n || 1) + 1; same.t = now; if (src === "sex"){ same.src = "sex"; same.by = by || same.by; } if (what && same.what === "other") same.what = String(what); saveLedger(); return same; }
    L.floorNext = (L.floorNext || 0) + 1;
    const f = { id: L.floorNext, X: pt.X, Y: pt.Y, what: FLOOR_WORD[what] ? String(what) : "other", src: String(src || ""), by: by || 0, t: now, n: 1, taken: 0 };
    list.push(f);
    if (list.length > CH.FLOOR_MAX) list.splice(0, list.length - CH.FLOOR_MAX);
    saveLedger();
    return f;
  }
  // a drone's work done (droneEndJob, 11b-drones.js): what it leaves behind
  function choreWorkDone(d, j){
    if (!j || !j.t || !(j.n > 0) || j.i < j.n) return;   // (only work that finished)
    const p = posOf(d.mn) || posOf(j.t);
    if (j.kind === "serve") floorMess(p, makesSemen(j.t) ? "cum" : "slick", "sex", d.mn);
    else if (j.kind === "breed") floorMess(p, "cum", "breed", d.mn);
    else if (j.kind === "milk" && Math.random() < 0.3) floorMess(p, "milk", "milk", d.mn);
  }
  // a trap's mess on somebody (10u7-traps-3.js trapMess): some of it's on the floor where it happened
  function floorFromTrap(mn, what){ try { if (mn && mn !== CFG.BOT_MEMBER && inRoom() && onMap(mn)) floorMess(posOf(mn), what, "trap", mn); } catch(e){ /* only the floor */ } }

  // ── RESTOCK: the jars ──
  function choreOnShift(){ for (const x of dronesNow().values()) if (x.type === "labour" && charFor(x.mn) && hasCompanion(x.mn)) return true; return false; }
  // a clean jar for a load (11d-drone-service.js) → true: there's one. With no chore drone on shift, the farm's hands keep
  // the shelf stocked and there always is
  function choreJarTake(d){
    if (!d) return true;
    if (d.empties == null) d.empties = CH.EMPTIES;
    if (!choreOnShift()) return true;
    if (d.empties <= 0) return false;
    d.empties--; return true;
  }
  // a load with no jar to go in: on the floor it goes
  function choreSpill(d, t, got){ floorMess(posOf(d.mn) || posOf(t), "seed", "spill", d.mn); return got; }
  function restockPick(d){
    const now = Date.now(), all = [...dronesNow().values()].filter(x => x !== d && charFor(x.mn) && onMap(x.mn));
    // a drone that bottles, runnin' low (and nobody bringin' it a crate already)
    const low = all.filter(x => x.type !== "labour" && x.type !== "nugget" && x.empties != null && x.empties <= CH.EMPTIES_LOW && !(x.crateBy && dronesNow().has(x.crateBy)));
    if (low.length){ const p = posOf(d.mn); low.sort((a, b) => droneDist(posOf(a.mn), p) - droneDist(posOf(b.mn), p)); return { t: low[0], what: "empties" }; }
    // full jars for a nugget on display
    const nug = all.find(x => x.type === "nugget" && x.cased && now - (x.carriedAt || 0) > CH.CARRY_GAP_MS && !(x.carryBy && dronesNow().has(x.carryBy)) && jarOk(x.mn));
    if (!nug) return null;
    L.jars = (L.jars || []).filter(j => now - j.t < CFG.JAR_DAYS * 86400000);
    const jars = L.jars.filter(j => !j.pump && j.stud !== nug.mn && j.ml >= 1).sort((a, b) => a.t - b.t).slice(0, CH.CARRY_MAX);
    return jars.length ? { t: nug, what: "jars", ids: jars.map(j => j.id) } : null;
  }
  function restockStart(d, pick){
    const x = pick.t, now = Date.now();
    if (pick.what === "empties") x.crateBy = d.mn; else x.carryBy = d.mn;
    d.job = { kind: "restock", t: x.mn, what: pick.what, ids: pick.ids || [], step: "go", at: now, leg: now };
    droneBusy(d.mn, true);
    dpSay(d, pick.what === "empties" ? "restock.go" : "restock.jar.go", { t: droneUnitName(x.unit), k: String(pick.what === "empties" ? CH.CRATE : (pick.ids || []).length) });
    const b = spotBeside(x.mn); if (b) lead(d.mn, b, false, "with the jars");
    return true;
  }
  function restockStep(d, j, now){
    const x = dronesNow().get(j.t);
    if (!x || !charFor(j.t)){ chEnd(d); return; }
    if (droneDist(posOf(d.mn), posOf(j.t)) > 1){
      if (now - j.leg > 30000){ j.leg = now; const b = spotBeside(j.t); if (b) lead(d.mn, b, false, "with the jars"); }
      if (now - j.at > CH.JOB_MAX_MS){ if (x.crateBy === d.mn) x.crateBy = 0; if (x.carryBy === d.mn) x.carryBy = 0; chEnd(d); }
      return;
    }
    if (j.what === "empties"){
      x.empties = Math.min(CH.EMPTIES_MAX, (x.empties || 0) + CH.CRATE); x.crateBy = 0;
      dpSay(d, "restock.empties", { t: droneUnitName(x.unit), k: String(CH.CRATE) });
      dpSay(x, "restock.got", { t: droneUnitName(d.unit), k: String(x.empties) }, 3500);
      chCleaned(d, "a crate of jars to " + droneUnitName(x.unit));
    } else {
      const ids = new Set(j.ids), got = (L.jars || []).filter(jj => ids.has(jj.id) && !jj.pump);
      for (const jj of got) jj.pump = now;
      x.carryBy = 0; x.carriedAt = now;
      if (got.length){
        dpSay(d, "restock.jar", { t: droneUnitName(x.unit), k: got.map(jj => "#" + jj.id).join(" and ") });
        dpSay(x, "case.jar.brought", { t: droneUnitName(d.unit), k: got.map(jj => "#" + jj.id).join(" and ") }, 3500);
        chCleaned(d, (got.length > 1 ? got.length + " jars" : "a jar") + " to the pump");
        saveLedger();
      }
    }
    droneEndJob(d);
  }

  // ── POLISH: the nugget's glass ──
  function polishPick(d){
    const now = Date.now();
    return [...dronesNow().values()].find(x => x.type === "nugget" && x.cased && charFor(x.mn) && onMap(x.mn) && now - (x.polishedAt || 0) > CH.POLISH_GAP_MS && !(x.polishBy && dronesNow().has(x.polishBy))) || null;
  }
  function polishStart(d, x){
    const now = Date.now();
    x.polishBy = d.mn;
    d.job = { kind: "polish", t: x.mn, step: "go", at: now, leg: now, i: 0, next: 0 };
    droneBusy(d.mn, true); dpSay(d, "polish.go", { t: droneUnitName(x.unit) });
    const b = spotBeside(x.mn); if (b) lead(d.mn, b, false, "to polish the glass");
    return true;
  }
  function polishStep(d, j, now){
    const x = dronesNow().get(j.t);
    if (!x || !x.cased || !charFor(j.t)){ if (x && x.polishBy === d.mn) x.polishBy = 0; chEnd(d); return; }
    const v = { t: droneUnitName(x.unit) };
    if (j.step === "go"){
      if (droneDist(posOf(d.mn), posOf(j.t)) <= 1){ j.step = "rub"; j.next = now + CH.BEAT_MS; dpSay(d, "polish.start", v); return; }
      if (now - j.leg > 30000){ j.leg = now; const b = spotBeside(j.t); if (b) lead(d.mn, b, false, "to polish the glass"); }
      if (now - j.at > CH.JOB_MAX_MS){ x.polishBy = 0; chEnd(d); }
      return;
    }
    if (now < j.next) return;
    if (j.i++ < 1){ dpSay(d, "polish.beat", v); j.next = now + CH.BEAT_MS; return; }
    x.polishedAt = now; x.polishBy = 0;
    dpSay(d, "polish.done", v);
    dpSay(x, "case.polished", { t: droneUnitName(d.unit) }, 4000);
    chCleaned(d, droneUnitName(x.unit) + "'s glass");
    droneEndJob(d);
  }

  // ── MUCKIN' OUT ──
  function muckPick(d, freshOnly){
    const now = Date.now();
    const list = floorList().filter(f => (!f.taken || !dronesNow().has(f.taken)) && (!freshOnly || (f.src === "sex" && now - f.t < CH.FRESH_MS)));
    if (!list.length) return null;
    // (after the sex drone first, then the oldest)
    list.sort((a, b) => ((b.src === "sex") - (a.src === "sex")) || (a.t - b.t));
    return list[0];
  }
  function muckStart(d, f){
    const now = Date.now();
    f.taken = d.mn;
    const v = { c: floorWord(f), z: placeWord(f) };
    if (f.src === "sex") v.t = unitOf(f.by);
    d.job = { kind: "muck", f: f.id, step: "go", at: now, leg: now, i: 0, next: 0, v, sex: f.src === "sex" };
    droneBusy(d.mn, true); dpSay(d, f.src === "sex" ? "muck.after" : "muck.go", v);
    lead(d.mn, droneNear(f), false, "to muck out");
    return true;
  }
  function muckStep(d, j, now){
    const f = floorList().find(x => x.id === j.f);
    if (!f){ droneEndJob(d); return; }   // (somebody else got it first)
    if (j.step === "go"){
      if (droneDist(posOf(d.mn), f) <= 1){ j.step = "scrub"; j.next = now + CH.BEAT_MS; dpSay(d, "muck.start", j.v); return; }
      if (now - j.leg > CH.LEG_MS){ chEnd(d); return; }
      return;
    }
    if (now < j.next) return;
    if (j.i++ < 1){ dpSay(d, "muck.scrub", j.v); j.next = now + CH.BEAT_MS; return; }
    L.floor = floorList().filter(x => x !== f); saveLedger();
    dpSay(d, "muck.done", j.v);
    chCleaned(d, floorWord({ what: f.what }) + " by " + j.v.z);
    droneEndJob(d);
  }

  // ── CLOTHES BACK ──
  // a trap took their clothes (10z9-trap-strip.js trapStripLine): noted, so a chore drone can bring them back
  function stripNoted(mn, part, names){
    const r = rec(mn); if (!r) return;
    const was = r.stripped && Date.now() - r.stripped.at < CH.CLOTHES_KEEP_MS ? r.stripped : null;
    r.stripped = { at: Date.now(), part: was && was.part === "all" ? "all" : part, what: String((names || []).join(" and ") || (was && was.what) || "clothes").slice(0, 60), free: 0 };
  }
  function clothesDue(now){
    const out = [];
    for (const C of (W.ChatRoomCharacter || [])){
      const mn = C && C.MemberNumber, r = mn && rec(mn);
      if (!r || !r.stripped || mn === CFG.BOT_MEMBER) continue;
      if (now - r.stripped.at > CH.CLOTHES_KEEP_MS){ r.stripped = null; continue; }
      if (r.noClothesBack || onShiftDrone(mn) || !hasCompanion(mn) || !onMap(mn)) continue;
      // (they've dressed themselves meanwhile: nothin' to bring)
      if (stripWorn(C, r.stripped.part === "lower" || r.stripped.part === "top" ? r.stripped.part : "all").length){ r.stripped = null; continue; }
      if (heldByTrap(mn) || farmBusy(mn)){ r.stripped.free = 0; continue; }   // (a trap, a lesson, the farm walkin' them: not yet)
      if (!r.stripped.free) r.stripped.free = now;
      if (now - r.stripped.free < CH.CLOTHES_WAIT_MS) continue;
      if ([...dronesNow().values()].some(x => x.job && x.job.kind === "clothes" && x.job.t === mn)) continue;
      out.push(mn);
    }
    return out;
  }
  function clothesStart(d, t){
    const now = Date.now(), r = rec(t);
    d.job = { kind: "clothes", t, step: "go", at: now, leg: now, next: 0, c: (r && r.stripped && r.stripped.what) || "clothes" };
    droneBusy(d.mn, true); dpSay(d, "clothes.go", { t: plainName(t), c: d.job.c });
    const b = spotBeside(t); if (b) lead(d.mn, b, false, "with somebody's clothes");
    return true;
  }
  function clothesStep(d, j, now){
    const t = j.t, r = rec(t), v = { t: plainName(t), c: j.c };
    if (!charFor(t) || !r || !r.stripped || heldByTrap(t)){ chEnd(d); return; }
    if (j.step === "go"){
      if (droneDist(posOf(d.mn), posOf(t)) <= 1){ j.step = "fold"; j.next = now + CH.BEAT_MS; dpSay(d, "clothes.fold", v); return; }
      if (now - j.leg > 25000){ j.leg = now; const b = spotBeside(t); if (b) lead(d.mn, b, false, "with somebody's clothes"); }   // (they moved: after them)
      if (now - j.at > CH.JOB_MAX_MS) chEnd(d);
      return;
    }
    if (now < j.next) return;
    if (j.step === "fold"){
      j.step = "dress"; j.next = now + 6000;
      dpSay(d, "clothes.give", v);
      if (bodyMark(t, { dress: true })) later(() => { if (charFor(t)) tell(t, "🧺 " + droneUnitName(d.unit) + " brought your " + j.c + " back, folded, and put them back on you. ?drone clothes off and they stay where the trap flung them till you dress yourself."); }, 1500);
      return;
    }
    r.stripped = null; saveLedger();
    dpSay(d, "clothes.done", v);
    chCleaned(d, plainName(t) + "'s " + j.c + " folded and back on them");
    droneEndJob(d);
  }

  // ── FURNITURE ──
  // who's sat still where (for the footrest): each person's tile, and since when
  function stillTrack(now){
    state.stillAt = state.stillAt || new Map();
    const here = new Set();
    for (const C of (W.ChatRoomCharacter || [])){
      const mn = C && C.MemberNumber, p = mn && posOf(mn); if (!p) continue;
      here.add(mn);
      const k = p.X + "," + p.Y, s = state.stillAt.get(mn);
      if (!s || s.k !== k) state.stillAt.set(mn, { k, since: now });
    }
    for (const mn of [...state.stillAt.keys()]) if (!here.has(mn)) state.stillAt.delete(mn);
  }
  const stillFor = (mn, now) => { const s = state.stillAt && state.stillAt.get(mn); return s ? (now || Date.now()) - s.since : 0; };
  const furnTaken = (mn) => [...dronesNow().values()].some(x => x.job && x.job.kind === "furniture" && x.job.t === mn && !x.job.table);
  function furnPick(d, now){
    state.furnAt = state.furnAt || new Map();
    const p = posOf(d.mn), out = [];
    for (const C of (W.ChatRoomCharacter || [])){
      const mn = C && C.MemberNumber, r = mn && rec(mn);
      if (!mn || mn === CFG.BOT_MEMBER || mn === d.mn || onShiftDrone(mn) || !onMap(mn)) continue;
      if (!(isProprietor(mn) || canReleaseDrone(mn, d.mn))) continue;
      if (r && r.noFurniture) continue;
      if (stillFor(mn, now) < CH.FURN_IDLE_MS || farmBusy(mn) || heldByTrap(mn) || furnTaken(mn)) continue;
      if (now - (state.furnAt.get(mn) || 0) < CH.FURN_GAP_MS) continue;
      out.push(mn);
    }
    out.sort((a, b) => droneDist(posOf(a), p) - droneDist(posOf(b), p));
    return out[0] || 0;
  }
  function furnStart(d, t, table){
    const now = Date.now(), b = table ? table.pt : spotBeside(t);
    if (!b) return false;
    d.job = { kind: "furniture", t, table: !!table, by: table ? table.by : t, pt: b, step: "go", at: now, leg: now, until: now + (table ? table.mins * 60000 : CH.FURN_MAX_MS),
      k: (state.stillAt && state.stillAt.get(t) || {}).k || "", beat: 0, down: 0 };
    droneBusy(d.mn, true);
    dpSay(d, table ? "table.go" : "furn.go", { t: plainName(t) });
    lead(d.mn, droneNear(b), false, table ? "to be a table" : "to be a footrest");
    return true;
  }
  function furnUp(d, j, key){
    dronePose(d, { lower: "BaseLower" });
    if (key) dpSay(d, key, { t: plainName(j.t) });
    if (!j.table){ state.furnAt = state.furnAt || new Map(); state.furnAt.set(j.t, Date.now()); }
    if (j.down && Date.now() - j.down > 60000) try { dpAdd(d.mn, d.type, ["furniture"], 1.5); } catch(e){ warn("drone furniture:", e); }   // (bein' furniture sinks Furniture in a little)
    droneEndJob(d);
  }
  function furnStep(d, j, now){
    const t = j.t, v = { t: plainName(t) };
    if (j.step === "go"){
      if (!j.table && (!charFor(t) || (state.stillAt && (state.stillAt.get(t) || {}).k !== j.k))){ droneEndJob(d); return; }   // (they got up before it got there)
      if (droneDist(posOf(d.mn), j.pt) <= 1){
        j.step = "down"; j.down = now; j.spot = posOf(d.mn); j.beat = now + chRand(CH.FURN_BEAT_S);
        dronePose(d, DPATH.FOURS_POSE);
        dpSay(d, j.table ? "table.down" : "furn.down", v);
        if (!j.table && charFor(t)) tell(t, "🪑 " + droneUnitName(d.unit) + " has got down on all fours beside you as a footrest. Put your feet up, sugar: it stays till you get up and go. (?drone furniture off and the chore drones leave you be.)");
        if (j.table && charFor(j.by)) tell(j.by, "🪑 " + droneUnitName(d.unit) + " is on all fours beside you as a table, for " + Math.round((j.until - now) / 60000) + " minutes. ?drone table off lets it up sooner.");
        return;
      }
      if (now - j.leg > CH.LEG_MS){ droneEndJob(d); return; }
      return;
    }
    // down: till they get up and go (a footrest), or the time's up (a table), or somebody moved the furniture itself
    if (!j.table && (!charFor(t) || !onMap(t) || (state.stillAt && (state.stillAt.get(t) || {}).k !== j.k))){ furnUp(d, j, "furn.up"); return; }
    if (now >= j.until){ furnUp(d, j, j.table ? "table.up" : "furn.done"); return; }
    const q = posOf(d.mn); if (q && j.spot && droneDist(q, j.spot) > 0){ furnUp(d, j, ""); return; }
    if (now >= j.beat){ j.beat = now + chRand(CH.FURN_BEAT_S); dpSay(d, j.table ? "table.beat" : "furn.beat", v); }
  }

  // ── which chore, and the steps ──
  // somethin' that can't wait for its next job: clothes owed, a footrest wanted, a sex drone's fresh mess
  function choreUrgent(d, now){
    if (d.job || !chFree(d)) return false;
    const c = clothesDue(now); if (c.length){ const p = posOf(d.mn); c.sort((a, b) => droneDist(posOf(a), p) - droneDist(posOf(b), p)); return clothesStart(d, c[0]); }
    const t = furnPick(d, now); if (t) return furnStart(d, t, null);
    const f = muckPick(d, true); if (f) return muckStart(d, f);
    return false;
  }
  // its next job (droneStartJob, 11b-drones.js): → true when it's started one of these (otherwise the troughs or a patrol)
  function choreStart(d){
    if (!chFree(d)) return false;
    const r = restockPick(d);
    if (r && r.what === "empties") return restockStart(d, r);
    const f = muckPick(d, false);
    if (f && Math.random() < 0.75) return muckStart(d, f);
    if (r) return restockStart(d, r);
    const bt = bottlesPick(d);   // (the milk bottles from the stanchion to the shelf: routines batch 4, 11n-drone-dairy.js)
    if (bt && Math.random() < 0.8) return bottlesStart(d, bt);
    const n = polishPick(d);
    if (n && Math.random() < 0.6) return polishStart(d, n);
    return false;
  }
  function choreStep(d){
    const j = d.job, now = Date.now();
    if (j.kind === "furniture") return furnStep(d, j, now);
    if (now - j.at > CH.JOB_MAX_MS + 2 * 60000){ chEnd(d); return; }
    if (j.kind === "muck") return muckStep(d, j, now);
    if (j.kind === "clothes") return clothesStep(d, j, now);
    if (j.kind === "restock") return restockStep(d, j, now);
    if (j.kind === "polish") return polishStep(d, j, now);
  }
  // every drone tick, once (droneTick, 11b-drones.js)
  function choreTick(now){ stillTrack(now); }
  const CHORE_WORDS = { furniture: (j) => j.table ? "a table for " + plainName(j.by) : "a footrest for " + plainName(j.t), muck: (j) => "muckin' out " + ((j.v && j.v.z) || "the farm"),
    clothes: (j) => "bringin' " + plainName(j.t) + "'s clothes back", restock: (j) => j.what === "empties" ? "carryin' jars" : "carryin' jars to the pump", polish: () => "polishin' a nugget's glass" };
  const choreWords = (j) => (j && CHORE_WORDS[j.kind] ? CHORE_WORDS[j.kind](j) : "");

  // ── ?drone table, ?drone furniture, ?drone clothes, ?drone mess ──
  function choreTableCmd(sender, args, R){
    const a = args.map(String);
    if (/^(off|up|done|stop)$/i.test(a[0] || "")){
      const mine = [...dronesNow().values()].filter(x => x.job && x.job.kind === "furniture" && x.job.table && (x.job.by === sender || isProprietor(sender) || canReleaseDrone(sender, x.mn)));
      if (!mine.length) return R("🪑 There's no drone bein' a table for you right now, sugar.");
      for (const x of mine) furnUp(x, x.job, "table.up");
      return R("🪑 " + mine.map(x => droneUnitName(x.unit)).join(" and ") + " gets up off all fours.");
    }
    // which is the unit and which the minutes: "unit 5", a number with a nought in front ("05"), or the first of two numbers is
    // the unit; a lone plain number is the minutes ("?drone table 30")
    let unitTok = "";
    const toks = a.join(" ").replace(/\bunit\s*(\d+)\b/i, (_, n) => { unitTok = n; return " "; }).split(/\s+/).filter(Boolean);
    const nums = toks.filter(s => /^\d+$/.test(s));
    let minsTok = "";
    if (!unitTok && nums.length >= 2){ unitTok = nums[0]; minsTok = nums[1]; }
    else if (!unitTok && nums.length === 1 && /^0\d/.test(nums[0])) unitTok = nums[0];
    else minsTok = nums.find(s => s !== unitTok) || "";
    const mins = Math.max(5, Math.min(CH.TABLE_MAX, parseInt(minsTok, 10) || CH.TABLE_MIN));
    const name = toks.filter(s => !/^\d+$/.test(s)).join(" ").trim();
    let d = null;
    if (name || unitTok){
      const n = parseInt(unitTok, 10);
      d = [...dronesNow().values()].find(x => x.type === "labour" && ((unitTok && parseInt(x.unit, 10) === n) || (name && DPATH.unitCalled(name, x.unit)))) || null;
      if (!d && unitTok) d = [...dronesNow().values()].find(x => parseInt(x.unit, 10) === n) || null;
      if (!d && name){ const t = resolveTarget(name); d = t ? dronesNow().get(t) || null : null; }
      if (!d) return R("🪑 No chore drone on shift by that name or number, sugar.");
      if (d.type !== "labour") return R("🪑 " + droneUnitName(d.unit) + " isn't a chore drone. Only they make furniture.");
      if (!(isProprietor(sender) || canReleaseDrone(sender, d.mn))) return R("🪑 Only a proprietor, or " + droneUnitName(d.unit) + "'s own keyholders, can make furniture of it.");
    } else {
      const p = posOf(sender), ok = [...dronesNow().values()].filter(x => x.type === "labour" && (isProprietor(sender) || canReleaseDrone(sender, x.mn)) && (chFree(x) || (x.job && x.job.kind === "furniture" && !x.job.table)));
      ok.sort((a, b) => droneDist(posOf(a.mn), p) - droneDist(posOf(b.mn), p));
      d = ok[0] || null;
      if (!d) return R("🪑 No chore drone on shift that you may order and that's free, sugar. ?drones shows who's on.");
    }
    if (d.mn === sender) return R("🪑 You can't sit on yourself, sugar.");
    if (d.job && !(d.job.kind === "furniture" && !d.job.table)) return R("🪑 " + droneUnitName(d.unit) + " is busy just now (" + (choreWords(d.job) || "on a job") + "). Try again in a bit.");
    if (drHeld(d, Date.now())) return R("🪑 " + droneUnitName(d.unit) + " can't: " + (drStatus(d) || "it's under an order") + ".");
    if (!hasCompanion(d.mn) || !onMap(d.mn) || !onMap(sender)) return R("🪑 That needs the both of you on the map, and its Companion talkin' to me.");
    if (d.job) furnUp(d, d.job, "");
    const pt = spotBeside(sender); if (!pt) return R("🪑 There's no room beside you for it, sugar.");
    furnStart(d, sender, { by: sender, mins, pt });
    audit(sender, "DRONE_TABLE", d.mn + " " + mins);
    return R("🪑 " + droneUnitName(d.unit) + " is comin' to be your table, " + mins + " minutes.");
  }
  function choreFurnCmd(sender, args, R){
    const a = (args || []).map(String);
    if (/^(table)$/i.test(a[0] || "")) return choreTableCmd(sender, a.slice(1), R);
    const r = rec(sender); if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
    if (/^(off|no|stop)$/i.test(a[1] || "")){ r.noFurniture = true; saveLedger(); syncCompanions(true); for (const x of dronesNow().values()) if (x.job && x.job.kind === "furniture" && !x.job.table && x.job.t === sender) furnUp(x, x.job, "furn.up"); return R("🪑 The chore drones won't come and be your footrest any more. ?drone furniture on to have them back."); }
    if (/^(on|yes)$/i.test(a[1] || "")){ r.noFurniture = false; saveLedger(); syncCompanions(true); return R("🪑 Sit still four minutes as a proprietor or a drone's keyholder, and a chore drone on shift comes to be your footrest."); }
    return R("🪑 Footrests: " + (r.noFurniture ? "off" : "on") + " for you (?drone furniture on|off). A proprietor, or a keyholder of a chore drone on shift, who sits still four minutes gets one on all fours beside them. ?drone table [unit] [minutes]: one comes to be your table.");
  }
  function choreClothesCmd(sender, args, R){
    const r = rec(sender); if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
    const a = String(args[0] || "").toLowerCase();
    if (/^(off|no|stop)$/.test(a)){ r.noClothesBack = true; saveLedger(); syncCompanions(true); return R("🧺 When a trap strips you, you stay bare till you dress yourself: no chore drone brings your clothes back."); }
    if (/^(on|yes)$/.test(a)){ r.noClothesBack = false; saveLedger(); syncCompanions(true); return R("🧺 When a trap strips you, a chore drone on shift brings your clothes back, folded, ten minutes after the trap's done with you, and puts them on you."); }
    return R("🧺 Clothes back: " + (r.noClothesBack ? "off" : "on") + " for you (?drone clothes on|off). It needs \"Farm can strip me\" and a chore drone on shift.");
  }
  function choreMessCmd(sender, R){
    const list = floorList();
    if (!list.length) return R("🧹 The floor's clean. Not a drop anywhere.");
    const now = Date.now();
    return R("🧹 Lyin' about the farm (" + list.length + "):\n" + list.slice(-12).reverse().map(f => "  • " + floorWord(f) + " by " + placeWord(f) + ", " + Math.max(1, Math.round((now - f.t) / 60000)) + " min" +
      (f.src === "sex" ? ", after " + unitOf(f.by) : "") + (f.taken && dronesNow().has(f.taken) ? " (" + unitOf(f.taken) + " is on it)" : "")).join("\n"));
  }
  if (W.__FARMHAND_TEST__) W.__dchores = { CH, CHORE_KINDS, floorList, floorMess, floorWord, choreWorkDone, floorFromTrap, choreOnShift, choreJarTake, choreSpill, restockPick, restockStart,
    polishPick, polishStart, muckPick, muckStart, stripNoted, clothesDue, clothesStart, stillTrack, stillFor, furnPick, furnStart, furnUp, choreUrgent, choreStart, choreStep, choreTick,
    choreWords, choreReportBit, chCleaned, choreTableCmd, choreFurnCmd, choreClothesCmd, choreMessCmd };
