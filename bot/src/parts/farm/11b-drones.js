  /* WHAT'S IN THIS FILE (11b-drones.js)
     Drones on the farm (Dec 8, step 1): who's on shift as a drone, their uniform, their post, the chore drones' jobs,
     ?drones and ?drone release.
  */
  /* ═══════════ DRONES ═══════════
     Laynie, Dec 8: "while someone is wearing a "drone Visor" they become unaware of what their body is doing, and we use
     them as "Trainers" and free labor for various task around the farm". The program itself runs on the drone's own
     computer (the Companion's drone.js): clockin' in, the uniform, the lines out of its own mouth, the hardcore lock, the
     safeword. The farm girl:
       • knows who's on shift (their Companion says so when it starts, and again in every hello)
       • hands each drone its kind's saved uniform, if a proprietor saved one ("special:drone-<kind>", from the
         Companion's 🤖 Drone duty page); otherwise the drone wears the farm's starter (shared/drone.js)
       • walks each one to its post (the kind's zone or spot, shared/drone.js DRONE_TYPES) and back there when it's
         wandered off between jobs
       • gives the chore drones their jobs: fillin' the troughs one after another, walkin' the property, and at feedin'
         time fetchin' a head of stock to the trough instead of the farm whiskin' them there. Every line about it comes out
         of the drone's own mouth: the farm only says which line (drone {do: "say"}), its Companion says it.
       • leaves drones be otherwise: no traps, no reins (farmBusy), no feedin' or curfew round-up, no shift clock-out.
     ?drones: who's on shift. ?drone release <who>: a proprietor, or the drone's owner or lovers, let one go.
     THE KENNEL (Laynie: "the area north of the track with the cages next to the medical office and the doll display
     area"): a zone of its own if the map hasn't one yet, the kennel trainers' post.
     Steps 2 to 4 (trainers at work, the sex, breedin' and milkin' drones, the nugget display) build on this. */
  const DRONE_JOB_MIN = [4, 9];       // minutes between a chore drone's jobs
  const DRONE_POST_MIN = 3;           // wandered off its post this long, between jobs: walked back
  const DRONE_LEG_MS = 100000;        // one walk of a job: the farm's lead teleports them after 90 s anyway
  const DRONE_ESCORT_MS = 4 * 60000;  // a fetch that isn't done by then is given up
  const DRONE_GONE_MS = 2 * 60000;    // out of the room this long: off the farm's list (their Companion keeps the shift)
  const KENNEL_ZONE = { a: { X: 10, Y: 1 }, b: { X: 14, Y: 5 }, group: "kennel" };
  const dronesNow = () => state.drones || (state.drones = new Map());
  const onShiftDrone = (mn) => dronesNow().has(mn);
  const droneJobs = () => state.droneJobsAt || (state.droneJobsAt = new Map());
  const droneRand = (a) => (a[0] + Math.random() * (a[1] - a[0])) * 60000;
  function droneSay(mn, key, vars){ if (hasCompanion(mn)) enqueue(makeMsg("drone", { do: "say", key, vars: vars || {} }, mn)); }
  function droneBusy(mn, on, why){ if (hasCompanion(mn)) enqueue(makeMsg("drone", { do: "busy", on: !!on, why: why || undefined }, mn)); }
  const droneLabel = (d) => droneUnitName(d.unit) + " (" + plainName(d.mn) + ")";
  // a breedin' nugget on shift: no pregnancy caps while that visor's on (Laynie, Dec 8: "breeding nuggets should have no
  // pregnancy caps while that drone visor is on"). No 24 to a litter, no 400 eggs, no 95% ceilin' on a load takin', and once
  // they're carryin' every load adds, any sire, the same stud again. What stays: their Fertile switch, their limits, a
  // contraceptive, a Breeder's Seal, breedin' rights, a Sire's Claim, the mpreg switch.
  function nuggetNoCaps(mn){ const d = state.drones && state.drones.get(mn); return !!(d && d.type === "nugget"); }
  // one of a drone's own extras, while it's on shift (step 5, 11f-drone-shift.js)
  function droneExtra(mn, k){ const d = state.drones && state.drones.get(mn); return !!(d && d.x && d.x[k]); }
  function litterMax(mn){ return nuggetNoCaps(mn) ? Infinity : CFG.HYPER_MAX; }
  function eggMax(mn){ return nuggetNoCaps(mn) ? Infinity : CFG.EGG_MAX; }

  // ── where things are ──
  function droneZones(name){
    zonesLedger();
    const n = String(name || "").toLowerCase();
    return Object.entries(L.zones).filter(([k, z]) => z && z.a && z.b && (k === n || z.group === n || k.replace(/[-_ ]?\d+$/, "") === n)).map(([, z]) => z);
  }
  const droneTaken = () => new Set((W.ChatRoomCharacter||[]).filter(c => c.MapData && c.MapData.Pos).map(c => c.MapData.Pos.X+","+c.MapData.Pos.Y));
  const droneBlocked = (x, y) => { try { return typeof W.ChatRoomMapViewPositionIsBlocked === "function" && !!W.ChatRoomMapViewPositionIsBlocked(x, y); } catch(e){ return false; } };
  // a free tile somewhere in these boxes (a random one, so two drones don't stand on each other)
  function droneTileIn(zs){
    const taken = droneTaken(), tiles = [];
    for (const z of zs){
      const x0 = Math.min(z.a.X, z.b.X), x1 = Math.max(z.a.X, z.b.X), y0 = Math.min(z.a.Y, z.b.Y), y1 = Math.max(z.a.Y, z.b.Y);
      for (let x = x0; x <= x1 && tiles.length < 400; x++) for (let y = y0; y <= y1; y++) if (!taken.has(x+","+y) && !droneBlocked(x, y)) tiles.push({ X: x, Y: y });
    }
    return tiles.length ? tiles[Math.floor(Math.random() * tiles.length)] : null;
  }
  // the tile itself if it's free, else a free one beside it
  function droneNear(pt){
    if (!pt) return null;
    const taken = droneTaken();
    for (const [dx, dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
      const x = pt.X + dx, y = pt.Y + dy;
      if (x >= 0 && y >= 0 && !taken.has(x+","+y) && !droneBlocked(x, y)) return { X: x, Y: y };
    }
    return { X: pt.X, Y: pt.Y };
  }
  const droneDist = (p, q) => (p && q ? Math.max(Math.abs(p.X - q.X), Math.abs(p.Y - q.Y)) : 99);
  // the kind's post: { pt, name, zones? } or null when the map has none of its places
  function dronePostOf(type){
    for (const p of (DRONE_TYPES[type] || DRONE_TYPES.labour).post){
      const [k, v] = String(p).split(":");
      if (k === "spot"){ const s = spotFor(v); if (s) return { pt: droneNear(s), name: v, spot: s }; }
      else { const zs = droneZones(v); if (zs.length){ const t = droneTileIn(zs); if (t) return { pt: t, name: v, zones: zs }; } }
    }
    return null;
  }
  function droneAtPost(mn, post){
    const p = posOf(mn); if (!p || !post) return false;
    if (post.zones) return post.zones.some(z => inZone(z, p));
    return droneDist(p, post.spot || post.pt) <= 2;
  }
  function droneToPost(d, quiet){
    const post = d.post && d.post.stand ? d.post : dronePostOf(d.type); d.postAt = Date.now();   // (a standby spot is its post while it's there, 11i-drone-standby.js)
    if (!post || droneAtPost(d.mn, post)){ d.post = post; return false; }
    d.post = post; d.posting = true;
    lead(d.mn, post.pt, false, "to your post");
    return true;
  }
  // the kennel's own zone, if the map hasn't one (the cages, north of the track)
  function kennelZone(){
    if (droneZones("kennel").length) return;
    zonesLedger(); L.zones.kennel = JSON.parse(JSON.stringify(KENNEL_ZONE)); saveLedger();
    log("Drones: the kennel had no zone; added kennel "+KENNEL_ZONE.a.X+","+KENNEL_ZONE.a.Y+" → "+KENNEL_ZONE.b.X+","+KENNEL_ZONE.b.Y+" (?zone a/b kennel moves it).");
  }

  // ── their Companion says they're on shift, or off (the kind comes as m.kind: m.type is the message's own, "drone") ──
  function droneFrom(mn, m){
    if (!mn || mn === CFG.BOT_MEMBER) return;
    if (m.on === false){ droneGone(mn, String(m.why || "off"), true); return; }
    const type = DRONE_TYPES[m.kind] ? String(m.kind) : "labour", D = dronesNow(), was = D.get(mn);
    const d = was && was.type === type ? was : { mn, type, since: was ? was.since : Date.now(), job: null, nextJob: Date.now() + 60000, postAt: Date.now() };
    // (another kind, same shift: its clock, its counts and what it's held to carry over. Step 5)
    if (was && was !== d) for (const k of ["hr", "tot", "reportAt", "denySet", "denyWas", "x", "display", "held"]) if (was[k] !== undefined) d[k] = was[k];
    d.unit = String(m.unit || "").replace(/[^0-9]/g, "").slice(0, 4) || "00";
    d.hard = !!m.hard; d.seen = Date.now(); d.away = 0;
    if (m.x && typeof m.x === "object") d.x = droneExtrasOf(m.x); else d.x = d.x || {};   // its extras (a hello that doesn't say keeps them)
    if (m.display) d.display = droneDisplayOf(m.display); else d.display = d.display || "jar";
    if (was && was !== d) droneEndJob(was, true);
    D.set(mn, d);
    // (Dec 29, Laynie OK'd) its name in the room can't be its number (a name rule, its owner, its visor): staff on duty
    // here are told once a shift who that unit is
    const held = String(m.held || "").replace(/[<>]/g, "").slice(0, 80);
    if (held && held !== d.held){ d.held = held; try { droneNameStaff(mn, d); } catch(e){ warn("drone name:", e); } } else if (!held && m.held !== undefined) d.held = "";
    if (was === d) return;
    try { dpShiftStart(d); } catch(e){ warn("drone path:", e); }   // its rank for this kind, to its Companion (11h-drone-path.js)
    if (was){ audit(mn, "DRONE_KIND", was.type+" > "+type); log("Drone reassigned: "+droneLabel(d)+", now a "+DRONE_TYPES[type].label); }
    else { audit(mn, "DRONE_ON", type+(d.hard ? " hardcore" : "")+(m.how ? " "+String(m.how).slice(0, 10) : "")); log("Drone on shift: "+droneLabel(d)+", "+DRONE_TYPES[type].label); if (m.how !== "hello") try { drHandoverIn(d); } catch(e){ warn("drone handover:", e); } }
    try { if (type === "kennel") kennelZone(); } catch(e){ warn("kennel zone:", e); }
    // the kind's saved uniform (or none: their Companion uses the farm's starter)
    outfitsLedger();
    const o = L.outfits["special:drone-"+type];
    enqueue(makeMsg("drone", { do: "uniform", kind: type, data: o && o.data ? String(o.data) : "" }, mn));
    later(() => { const x = dronesNow().get(mn); if (x === d && !d.job) { if (droneToPost(d)) later(() => { if (dronesNow().get(mn) === d && !d.job && droneAtPost(mn, d.post)) droneSay(mn, "post"); }, 30000); } }, 5000);
  }
  function droneNameStaff(mn, d){
    for (const c of (W.ChatRoomCharacter || [])){
      const s = c.MemberNumber;
      if (s === mn || s === CFG.BOT_MEMBER || !isStaff(s) || !onDuty(s) || quietNow(s)) continue;
      tell(s, "🤖 Heads up: "+plainName(mn)+" is on shift as "+droneUnitName(d.unit)+", but their name in the room can't change ("+d.held+"). The farm calls them "+droneUnitName(d.unit)+" all the same, and so should you.");
    }
  }
  // their hello says whether they're on shift (a reload, or the farm girl just came in)
  function droneHelloFrom(mn, h){
    if (h && typeof h === "object" && h.type) droneFrom(mn, { on: true, kind: h.type, unit: h.unit, hard: h.hard, how: "hello", x: h.x, display: h.display });
    else if (onShiftDrone(mn)) droneGone(mn, "hello", true);
  }
  function droneGone(mn, why, done){
    const d = dronesNow().get(mn); if (!d) return;
    // who it had on a lead (a pupil, a pony on laps, pets on walkies): let go where they stand, after it's off
    const held = new Set(); if (d.job && d.job.t) held.add(Number(d.job.t));
    if (state.stableOn) for (const [p, by] of state.stableOn) if (by === mn) held.add(Number(p));
    droneEndJob(d, true);
    try { stableGone(d); } catch(e){ warn("drone stable gone:", e); }   // (its ponies untacked where they stand, 11m-drone-stable.js)
    try { if (d.sync) drSyncEnd(d, "gone"); } catch(e){ warn("drone sync:", e); }
    try { droneDenyOff(d); } catch(e){ warn("drone deny:", e); }   // (denied on shift: let off the edge, 11f-drone-shift.js)
    try { dairyGone(d); } catch(e){ warn("drone dairy gone:", e); }   // (a sex drone short of its quota owes for it, 11n-drone-dairy.js)
    dronesNow().delete(mn); droneJobs().delete(mn);
    // (a walk the farm had them on, to their post or a job, is dropped: no teleport there 90 s after they're let go;
    // the same for whoever it was leadin', and their Companions stop walkin' them)
    unlead(mn); for (const p of held) if (p && p !== mn) unlead(p);
    const r = rec(mn);
    if (r){
      const ms = Math.max(0, Date.now() - d.since);
      r.drone = r.drone || { ms: 0, shifts: 0 };
      r.drone.ms = (r.drone.ms || 0) + ms; if (done) r.drone.shifts = (r.drone.shifts || 0) + 1;
      r.drone.last = { type: d.type, at: Date.now() };
      saveLedger();
    }
    audit(mn, "DRONE_OFF", why);
    log("Drone off shift: "+droneLabel(d)+" ("+why+")");
  }

  // ── the jobs (chore drones, step 1) ──
  function droneEndJob(d, quiet){
    const j = d.job; if (!j) return;
    d.job = null; d.nextJob = Date.now() + droneRand(j.kind === "train" ? LESSON_GAP_MIN : WORK_KINDS.has(j.kind) ? WORK_GAP_MIN : DR_KINDS.has(j.kind) ? [0.5, 1.5] : DRONE_JOB_MIN);   // (a routine, 11j: back to work soon)
    if (!quiet && !j.free) droneCount(d.mn, "jobs");   // (the hourly report, 11f-drone-shift.js: bein' used isn't a job)
    if (WORK_KINDS.has(j.kind)){ workEnded(j); try { choreWorkDone(d, j); } catch(e){ warn("drone floor:", e); } try { dairyWorkDone(d, j); } catch(e){ warn("drone bottlin':", e); } }   // (bottled, and a drone it milked let go: 11n-drone-dairy.js)
    if (DAIRY_KINDS.has(j.kind)) try { dairyJobEnded(d, j); } catch(e){ warn("drone dairy end:", e); }   // (off the bench, the stud and stock let go: 11n-drone-dairy.js)   // (11d-drone-service.js; what it left on the floor, 11l-drone-chores.js)
    if (STABLE_KINDS.has(j.kind)) try { stableJobEnded(d, j); } catch(e){ warn("drone stable end:", e); }   // (the leash let go: 11m-drone-stable.js)
    if (j.kind === "escort" && j.t && state.droneFetch) state.droneFetch.delete(j.t);
    if (j.kind === "train") try { trainJobEnded(j); } catch(e){ warn("lesson end:", e); }   // (11c-training.js)
    try { dpJobEnded(d, j); } catch(e){ warn("drone path end:", e); }   // an inspection, a correction (11h-drone-path.js)
    if (!quiet) droneBusy(d.mn, false);
    else if (hasCompanion(d.mn)) droneBusy(d.mn, false);
  }
  const TROUGHS = ["trough-1", "trough-2", "trough-3"];
  function droneTroughs(){ const t = TROUGHS.filter(n => spotFor(n)); if (!t.length && spotFor("trough")) t.push("trough"); return t; }
  const troughNum = (n) => (/(\d+)$/.exec(n) || [, "1"])[1];
  const PATROL_PLACES = ["pasture", "barn", "track", "kennel", "feeding", "milking", "nursery", "garden", "field", "paddock", "yard"];
  function dronePatrolPlace(d){
    zonesLedger();
    const groups = [...new Set(Object.entries(L.zones).filter(([, z]) => z && z.a && z.b).map(([k, z]) => z.group || k.replace(/[-_ ]?\d+$/, "")))];
    const nice = groups.filter(g => PATROL_PLACES.some(p => g.toLowerCase().includes(p)) && !/trap|secret|hidden/i.test(g));
    const pool = (nice.length ? nice : groups.filter(g => !/trap|secret|hidden/i.test(g))).filter(g => g !== d.lastPatrol);
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }
  function droneStartJob(d){
    try { if (choreStart(d)) return true; } catch(e){ warn("drone chores:", e); }   // jars, the floor, a nugget's glass (routines batch 3, 11l-drone-chores.js)
    const troughs = droneTroughs(), roll = Math.random();
    if (troughs.length && (roll < 0.5 || !dronePatrolPlace(d))){
      d.job = { kind: "trough", list: troughs, i: 0, at: Date.now(), leg: Date.now() };
      droneBusy(d.mn, true); droneSay(d.mn, "trough.go");
      lead(d.mn, droneNear(spotFor(troughs[0])), false, "to the troughs");
      return true;
    }
    const z = dronePatrolPlace(d), zs = z && droneZones(z), pt = zs && zs.length && droneTileIn(zs);
    if (pt){
      d.lastPatrol = z;
      d.job = { kind: "patrol", z, zones: zs, pt, at: Date.now(), leg: Date.now() };
      droneBusy(d.mn, true); droneSay(d.mn, "patrol.go", { z: droneWords(z) });
      lead(d.mn, pt, false, "on patrol");
      return true;
    }
    return false;
  }
  const droneWords = (z) => String(z || "").replace(/[-_]+/g, " ").replace(/\s*\d+$/, "").trim() || "the farm";
  // one step of the job they're on (every 5 s)
  function droneJobStep(d){
    const j = d.job, p = posOf(d.mn), now = Date.now();
    if (!j) return;
    if (j.kind === "train"){ trainStep(d); return; }   // a trainer's lesson (11c-training.js)
    if (j.kind === "inspect"){ inspectStep(d); return; }   // bein' inspected, bein' corrected (11h-drone-path.js)
    if (j.kind === "correct"){ correctStep(d); return; }
    if (j.kind === "correcting"){ const t = dronesNow().get(j.t); if (!t || !t.job || t.job.kind !== "correct" || now - j.at > 15 * 60000) droneEndJob(d, true); return; }
    if (DR_KINDS.has(j.kind)){ drJobStep(d); return; }   // chargin', a senior's rounds, bein' bred or seen to by another drone (11j-drone-routines.js)
    if (CHORE_KINDS.has(j.kind)){ choreStep(d); return; }   // furniture, muckin' out, clothes back, restock, polish (11l-drone-chores.js)
    if (STABLE_KINDS.has(j.kind)){ stableStep(d); return; }   // laps, turnout, walkies, supper, lock-up (11m-drone-stable.js)
    if (j.kind === "chain"){ chainMemberStep(d); return; }   // in a daisy chain: chainTick does the work (11o-drone-chain.js)
    if (DAIRY_KINDS.has(j.kind)){ dairyStep(d); return; }   // the bench, a stall, the stud handler, the pump, bein' milked, bottles (11n-drone-dairy.js)
    if (WORK_KINDS.has(j.kind)){ workStep(d); return; }   // milkin', servin', breedin' (11d-drone-service.js)
    if (j.kind === "trough"){
      const here = spotFor(j.list[j.i]);
      if (!here){ droneEndJob(d); return; }
      if (droneDist(p, here) <= 2){
        droneSay(d.mn, "trough.fill", { k: troughNum(j.list[j.i]) });
        j.i++;
        if (j.i >= j.list.length){ droneSay(d.mn, "trough.done"); L.life.troughsFilled = now; droneEndJob(d); return; }
        j.leg = now; lead(d.mn, droneNear(spotFor(j.list[j.i])), false, "to the next trough");
        return;
      }
      if (now - j.leg > DRONE_LEG_MS) droneEndJob(d);
      return;
    }
    if (j.kind === "patrol"){
      if (j.zones.some(z => inZone(z, p)) || droneDist(p, j.pt) <= 1){ droneSay(d.mn, "patrol.report", { z: droneWords(j.z) }); droneEndJob(d); return; }
      if (now - j.leg > DRONE_LEG_MS) droneEndJob(d);
      return;
    }
    if (j.kind === "escort"){
      const t = j.t, tp = posOf(t);
      if (!charFor(t) || !onMap(t) || now - j.at > DRONE_ESCORT_MS){ if (j.step === "fetch" && j.dest && charFor(t)) teleport(t, j.dest, false); droneEndJob(d); return; }
      if (j.step === "fetch"){
        if (droneDist(p, tp) <= 1){
          j.step = "walk"; j.leg = now;
          droneSay(d.mn, "escort.take", { t: plainName(t) });
          later(() => { lead(t, j.dest, false, "by "+droneUnitName(d.unit)); lead(d.mn, droneNear(j.dest), false, "back with them"); }, 2500);
          return;
        }
        if (now - j.leg > 25000){ j.leg = now; const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch them"); }   // (they moved: after them)
        return;
      }
      if (droneDist(tp, j.dest) <= 1){ droneSay(d.mn, "escort.drop", { t: plainName(t) }); droneEndJob(d); return; }
      if (now - j.leg > DRONE_LEG_MS) droneEndJob(d);
    }
  }
  // feedin' time (10-farm-life.js lifeTick): each free chore drone on the map fetches the nearest head of stock that isn't
  // at the trough yet, instead of the farm whiskin' them there. → who's bein' fetched (left out of the teleport)
  function droneFeedFetch(stock, dest){
    const out = new Set();
    if (!dest || !inRoom()) return out;
    state.droneFetch = state.droneFetch || new Map();
    for (const d of dronesNow().values()){
      if (d.type !== "labour" || d.job || !charFor(d.mn) || !onMap(d.mn) || !hasCompanion(d.mn)) continue;
      const p = posOf(d.mn);
      const free = stock.filter(t => t !== d.mn && !out.has(t) && !onShiftDrone(t) && onMap(t) && !farmBusy(t) && !state.droneFetch.has(t) && droneDist(posOf(t), dest) > 2);
      if (!free.length) continue;
      free.sort((a, b) => droneDist(posOf(a), p) - droneDist(posOf(b), p));
      const t = free[0], b = spotBeside(t);
      if (!b) continue;
      out.add(t); state.droneFetch.set(t, d.mn);
      d.job = { kind: "escort", t, dest, step: "fetch", at: Date.now(), leg: Date.now() };
      droneBusy(d.mn, true); droneSay(d.mn, "escort.go", { t: plainName(t) });
      lead(d.mn, b, false, "to fetch somebody");
    }
    return out;
  }

  // ── the other drones on shift, on each drone's own screen (batch 4) ──
  // Laynie, Dec 9: "So the vr headset has the option so you can see other people with the vr headset, and click on them like
  // normal. Wouldnt that be cool for the drones, so they can interact with eachother still, while on shift?" Every drone's
  // Companion is told who else is on shift here (its program's screen shows them, and a click opens them like anybody in
  // the room): when that changes, and every two minutes anyway
  function droneMatesTell(now){
    const D = dronesNow(), list = [...D.values()].filter(d => charFor(d.mn)).map(d => ({ mn: d.mn, unit: d.unit, kind: d.type }));
    const sig = list.map(x => x.mn+":"+x.unit+":"+x.kind+":"+bondOf(x.mn)).sort().join(",");
    if (sig === state.droneMatesSig && now - (state.droneMatesAt || 0) < 120000) return;
    state.droneMatesSig = sig; state.droneMatesAt = now;
    for (const d of D.values()) if (charFor(d.mn) && hasCompanion(d.mn)){ const b = bondOf(d.mn); enqueue(makeMsg("drone", { do: "mates", list: list.filter(x => x.mn !== d.mn).map(x => x.mn === b ? Object.assign({}, x, { bond: true }) : x) }, d.mn)); }
  }

  // every 5 seconds
  function droneTick(){
    const D = dronesNow(); if (!D.size) return;
    const now = Date.now();
    try { droneMatesTell(now); } catch(e){ warn("drone mates:", e); }
    try { drBoardTick(now); } catch(e){ warn("drone board:", e); }   // the Unit of the shift (11j-drone-routines.js)
    try { choreTick(now); } catch(e){ warn("drone chores tick:", e); }   // who's sat still where, for the footrests (11l-drone-chores.js)
    try { chainTick(now); } catch(e){ warn("daisy chain tick:", e); }   // a daisy chain: settin' one off, or the one goin' (11o-drone-chain.js)
    for (const d of [...D.values()]){
      if (!charFor(d.mn)){ d.away = d.away || now; if (now - d.away > DRONE_GONE_MS) droneGone(d.mn, "left", false); continue; }
      d.away = 0;
      try { droneShiftTick(d); } catch(e){ warn("drone shift:", e); }   // denied on shift, the hourly report (11f-drone-shift.js)
      try { dpTick(d); } catch(e){ warn("drone path:", e); }   // hours toward its rank, a little sinkin' in (11h-drone-path.js)
      try { drPre(d, now); } catch(e){ warn("drone routines:", e); }   // its charge, an order, a reboot, a sign, a sync (11j-drone-routines.js)
      try { dairyTick(d, now); } catch(e){ warn("drone dairy:", e); }   // the heat call, the checkup, a late pump, visitin' hours (11n-drone-dairy.js)
      if (!onMap(d.mn) || !inRoom()) continue;
      if (d.job){ d.quietAt = now; try { droneJobStep(d); } catch(e){ warn("drone job:", e); droneEndJob(d); } continue; }
      // a quiet stretch at its post: the program loads a session (batch 4, 11h-drone-path.js). No new job while it runs
      let prog = false; try { prog = dpQuiet(d, now); } catch(e){ warn("drone quiet:", e); }
      if (prog){ if (d.type === "nugget") try { nuggetTick(d); } catch(e){ warn("nugget:", e); } continue; }
      const parked = dsParked(d, now);   // (?drone send: parked where it was put, no jobs, 11i-drone-standby.js)
      // a reboot it owes, chargin' when it's low, a senior's rounds; rebootin', out of order, synced or under an order: nothin'
      // else (11j-drone-routines.js)
      try { if (drTick(d, now)) continue; } catch(e){ warn("drone routines:", e); }
      if (drHeld(d, now)){ if (d.type === "nugget") try { nuggetTick(d); } catch(e){ warn("nugget:", e); } continue; }
      // a chore drone: what can't wait (clothes owed, a footrest wanted, a sex drone's fresh mess), then its next job
      if (!parked && d.type === "labour" && hasCompanion(d.mn)) try { if (choreUrgent(d, now)) continue; } catch(e){ warn("drone chores:", e); }
      // a milkin' drone's pump on the hour (routines batch 4, 11n-drone-dairy.js)
      if (!parked && d.type === "milking" && hasCompanion(d.mn)) try { if (dairyUrgent(d, now)) continue; } catch(e){ warn("drone pump:", e); }
      if (!parked && d.type === "labour" && now >= (d.nextJob || 0) && hasCompanion(d.mn)){ d.nextJob = now + droneRand(DRONE_JOB_MIN); if (droneStartJob(d)) continue; }
      // a trainer between lessons: its session's end (turnout, lock-up), supper, walkies (routines batch 3, 11m-drone-stable.js)
      if (!parked && (d.type === "pony" || d.type === "kennel") && now >= (d.nextJob || 0) && hasCompanion(d.mn)) try { if (stableStart(d, now)) continue; } catch(e){ warn("drone stable:", e); }
      // a milkin', sex or breedin' drone's next job (step 3, 11d-drone-service.js): the herd first, then lessons
      if (!parked && (d.type === "milking" || d.type === "sex" || d.type === "breeding") && now >= (d.nextJob || 0) && hasCompanion(d.mn) && workStart(d)) continue;
      // a trainer's next lesson (step 2: the pony and kennel trainers, and the milkin' drone with the cows; 11c-training.js)
      if (!parked && TRAIN.TRAINER_PATHS[d.type] && now >= (d.nextJob || 0) && hasCompanion(d.mn)){ d.nextJob = now + 60000; if (trainStart(d)) continue; }
      // nothin' else came up: a sex drone's bench or stall shift, a breedin' drone leadin' a stud (routines batch 4, 11n-drone-dairy.js)
      if (!parked && (d.type === "sex" || d.type === "breeding") && now >= (d.nextJob || 0) && hasCompanion(d.mn)) try { if (dairyStart(d, now)) continue; } catch(e){ warn("drone dairy start:", e); }
      try { workBeg(d); } catch(e){ warn("drone beg:", e); }   // offerin' itself to passers-by (11d-drone-service.js)
      // movin' on to where folk can see it (Laynie, Dec 9: "having a few spots drones rotate to when standing by", 11i-drone-standby.js)
      try { if (dsTick(d, now)) continue; } catch(e){ warn("drone standby:", e); }
      if (d.type === "nugget"){ try { nuggetTick(d); } catch(e){ warn("nugget:", e); } if (d.cased) continue; }   // in its case, at its post (11e-nugget.js)
      // back to its post, if it's wandered (and the last walk there has had time)
      if (now - (d.postAt || 0) > DRONE_POST_MIN * 60000 && !droneAtPost(d.mn, d.post || dronePostOf(d.type))){
        if (droneToPost(d)) later(() => { if (dronesNow().get(d.mn) === d && !d.job && droneAtPost(d.mn, d.post)) droneSay(d.mn, "post"); }, 30000);
      }
    }
  }

  // ── ?drones, ?drone release <who> ──
  function dronesCommand(sender, R){
    const D = [...dronesNow().values()].filter(d => charFor(d.mn));
    if (!D.length) return R("🤖 No drones on shift right now. Anybody can clock in from their Companion: Settings › 🤖 Drone duty.");
    R("🤖 On shift:\n"+D.map(d => "  • "+droneLabel(d)+": "+DPATH.RANKS[dpRank(d.mn, d.type)]+", "+DRONE_TYPES[d.type].label.toLowerCase()+", "+Math.max(1, Math.round((Date.now() - d.since)/60000))+" min"+(d.hard ? ", hardcore" : "")+
      (d.job ? ", "+({ trough: "fillin' the troughs", patrol: "on patrol", escort: "fetchin' "+plainName(d.job.t), train: "trainin' "+plainName(d.job.t), inspect: "bein' inspected", correct: "bein' corrected", correcting: "correctin' "+plainName(d.job.t) }[d.job.kind] || (DR_WORDS[d.job.kind] ? DR_WORDS[d.job.kind](d.job) : WORK_WORDS[d.job.kind] ? WORK_WORDS[d.job.kind](d.job) : (choreWords(d.job) || stableWords(d.job) || dairyWords(d.job) || chainJobWords(d.job) || "workin'"))) : drStatus(d) ? ", "+drStatus(d) : d.cased ? ", on display in its "+(caseShownBy(d.mn) === "jar" ? "jar" : "case")+" (?drone look)" : "")+(d.x && d.x.free ? ", free use (?drone use)" : "")+
      ", charge "+Math.round(d.charge == null ? 100 : d.charge)+"%"+(bondOf(d.mn) ? ", bonded to "+bondLabel(bondOf(d.mn)) : "")).join("\n"));
  }
  // a proprietor, or the drone's own owner or lovers
  function canReleaseDrone(sender, t){
    if (isProprietor(sender)) return true;
    const C = charFor(t); if (!C) return false;
    try { if (C.Ownership && Number(C.Ownership.MemberNumber) === sender) return true; } catch(e){ /* no */ }
    try { if ((C.Lovership || []).some(l => l && Number(l.MemberNumber) === sender)) return true; } catch(e){ /* no */ }
    return false;
  }
  function droneCommand(sender, args, R){
    const a = (args || []).map(String);
    if (/^(release|free|off|end|stop)$/i.test(a[0] || "")){
      const t = resolveTarget(a.slice(1).join(" "));
      if (!t) return R("?drone release <who>: lets a drone off its shift, uniform and all. For proprietors, and the drone's own owner and lovers.");
      if (t === sender) return R("Not your own shift, sugar: the Clock out button does that, and in hardcore a keyholder or your safeword does.");
      if (!canReleaseDrone(sender, t)) return R("Only a proprietor, or "+plainName(t)+"'s own owner or lovers, can let that drone go.");
      if (!hasCompanion(t)) return R(plainName(t)+"'s Companion isn't talkin' to me just now, so I can't reach the program.");
      // (Dec 28, a pig stuck in the uniform after her shift: "the button take off drone suit is disappear") off shift, their
      // Companion still takes off whatever's left of the uniform, padlocks the program put on and all, and their clothes go back
      if (!onShiftDrone(t)){
        enqueue(makeMsg("drone", { do: "end", by: plainName(sender) }, t), true);
        audit(sender, "DRONE_UNIFORM_OFF", String(t));
        return R("🤖 "+plainName(t)+" isn't on shift, so I've told their Companion to take off any drone uniform still on 'em and put their own clothes back.");
      }
      enqueue(makeMsg("drone", { do: "end", by: plainName(sender) }, t), true);
      audit(sender, "DRONE_RELEASE", String(t));
      return R("🤖 Lettin' "+plainName(t)+" off their shift. Their uniform comes off and their own clothes go back on.");
    }
    if (/^call$/i.test(a[0] || "")) return droneCall(sender, a.slice(1), R);   // (11d-drone-service.js)
    if (/^(send|park|put)$/i.test(a[0] || "")) return dsSend(sender, a.slice(1), R);   // (11i-drone-standby.js)
    if (/^(spots|standby)$/i.test(a[0] || "")) return dsList(R);
    if (/^let$/i.test(a[0] || "") && /^drones?$/i.test(a[1] || "")) return ddLetCmd(sender, a.slice(2), R);   // (11k-drone-pairs.js)
    if (/^let$/i.test(a[0] || "")) return droneLetCmd(sender, a.slice(1), R);
    if (/^reboot$/i.test(a[0] || "")) return drRebootCmd(sender, a.slice(1), R);   // (11j-drone-routines.js)
    if (/^(charge|recharge|charger)$/i.test(a[0] || "")) return drChargeCmd(sender, a.slice(1), R);
    if (/^(out|ooo|broken|sign)$/i.test(a[0] || "")) return drOutCmd(sender, a.slice(1), R);
    if (/^(fix|fixed|repair)$/i.test(a[0] || "")) return drFixCmd(sender, a.slice(1), R);
    if (/^(board|top|best)$/i.test(a[0] || "")) return drBoardCmd(R);
    if (/^sync$/i.test(a[0] || "")) return drSyncCmd(sender, a.slice(1), R);
    if (/^(pair|pairing|mode)$/i.test(a[0] || "")) return ddPairCmd(sender, a.slice(1), R);   // (11k-drone-pairs.js)
    if (/^pick$/i.test(a[0] || "")) return ddPickCmd(sender, a.slice(1), R);
    if (/^bond$/i.test(a[0] || "")) return ddBondCmd(sender, a.slice(1), R);
    if (/^(unbond|break)$/i.test(a[0] || "")) return ddUnbondCmd(sender, a.slice(1), R);
    if (/^(studbook|stud|book)$/i.test(a[0] || "")) return ddStudCmd(sender, a.slice(1), R);
    if (/^placard$/i.test(a[0] || "") && a.length >= 3) return placardCmd(sender, a.slice(1), R);   // (a keyholder writes it: routines batch 4, 11n-drone-dairy.js)
    if (/^(look|placard|read)$/i.test(a[0] || "")) return nuggetLook(sender, a.slice(1), R);   // (11e-nugget.js)
    if (/^(assign|reassign|kind|make)$/i.test(a[0] || "")) return droneAssignCmd(sender, a.slice(1), R);   // (11f-drone-shift.js)
    if (/^use$/i.test(a[0] || "")) return droneUseCmd(sender, a.slice(1), R);
    if (/^inspect(ion)?$/i.test(a[0] || "")) return droneInspectCmd(sender, a.slice(1), R);   // (11h-drone-path.js)
    if (/^correct(ion)?$/i.test(a[0] || "")) return droneCorrectCmd(sender, a.slice(1), R);
    if (/^(rank|ranks|path|file)$/i.test(a[0] || "")) return droneRankCmd(sender, a.slice(1), R);
    if (/^table$/i.test(a[0] || "")) return choreTableCmd(sender, a.slice(1), R);   // (routines batch 3: 11l-drone-chores.js)
    if (/^(furniture|footrest|footrests)$/i.test(a[0] || "")) return choreFurnCmd(sender, a, R);
    if (/^(clothes|dress)$/i.test(a[0] || "")) return choreClothesCmd(sender, a.slice(1), R);
    if (/^(mess|messes|floor|muck)$/i.test(a[0] || "")) return choreMessCmd(sender, R);
    if (/^laps?$/i.test(a[0] || "")) return lapsCmd(sender, a.slice(1), R);   // (11m-drone-stable.js)
    if (/^(kennel|walkies|pets?)$/i.test(a[0] || "")) return kennelOptCmd(sender, a.slice(1), R);
    if (/^quotas?$/i.test(a[0] || "")) return quotaCmd(sender, a.slice(1), R);   // (routines batch 4: 11n-drone-dairy.js)
    if (/^(checkups?|belly)$/i.test(a[0] || "")) return checkupCmd(sender, a.slice(1), R);
    if (/^(shelf|bottles|dairy)$/i.test(a[0] || "")) return shelfCmd(sender, R);
    if (/^yields?$/i.test(a[0] || "")) return yieldCmd(sender, R);
    if (/^(tap|knock)$/i.test(a[0] || "")) return tapCmd(sender, a.slice(1), R);
    if (/^(hours|visiting|visitin'?)$/i.test(a[0] || "")) return hoursCmd(sender, a.slice(1), R);
    if (/^(chains?|daisy)$/i.test(a[0] || "")) return chainCmd(sender, a.slice(1), R);   // daisy chains (11o-drone-chain.js)
    R("🤖 ?drones: who's on shift. ?drone call [mouth|pussy|ass]: a sex drone comes and serves you. ?drone use [who] [mouth|pussy|ass]: a free-use drone does, any kind. ?drone let: what the drones may do to you unasked (milk you or collect from you, service you, breed you). ?drone look [who]: read a nugget's placard. ?drone assign <who> <kind>: make a drone another kind, hardcore too. ?drone release <who>: let one go. ?drone rank [who]: a drone's rank and protocols. ?drone inspect <who or unit>: run it through its protocols. ?drone correct <who or unit> [count] [trainer]: it presents and counts every stroke. ?drone spots: where drones stand by between jobs. ?drone send <who> here|<spot>|back: park one where you are. ?drone board: today's drone board and the Unit of the shift. ?drone reboot <who>: thirty seconds of reboot. ?drone charge <who>: off to the charger (?spot set charging-1 marks one). ?drone out <who> [minutes] / ?drone fix <who>: an OUT OF ORDER sign, on and off. ?drone sync <unit>, or <one> <other>: two drones in step. ?drone pair herd|drones|first|pick, ?drone pick <unit>: who a breedin' drone goes after. ?drone let drones none|breeders|any: which drones may have you on shift. ?drone bond <unit> / ?drone unbond: bonded pairs. ?drone studbook [who]: which unit bred which. ?drone table [unit] [minutes]: a chore drone on all fours beside you as a table. ?drone furniture on|off: footrests when you sit still. ?drone clothes on|off: a chore drone brings back what a trap stripped. ?drone mess: what's lyin' about for the chore drones to muck out. ?laps: the pony trainers' lap board. ?drone kennel on|off: walkies, supper at the bowls and lock-up from the kennel trainers. ?drone quota [unit] [number]: a drone's quota a shift (a sex drone's or a nugget's uses, a breedin' drone's covers). Behind and left alone, the farm sends one of its own. ?drone checkup [unit]: a breedin' drone's belly, hour by hour. ?drone shelf, ?drone yield: the milk bottled, and the week's board. ?drone tap [unit]: tap a nugget's glass. ?drone hours [unit] [minutes]: when its case opens. ?drone placard <unit> <words>: write its placard (a keyholder). ?drone let stud on: a breedin' drone may lead you to stock in heat. ?drone chain: daisy chains (go, stop, on, off). Orders out loud: \"Unit 04, kneel\" (attention, rise; a chore drone's \"footrest\"): it does it and acknowledges. Assign, release, send, inspect, correct, reboot, out and fix are for proprietors, and a drone's own owner and lovers. Clockin' in is on your Companion: Settings › 🤖 Drone duty.");
  }
  addCommand("drones", { topic: "work", run: (c) => dronesCommand(c.sender, c.R) });
  addCommand("drone", { topic: "work", run: (c) => droneCommand(c.sender, c.args, c.R) });
  if (W.__FARMHAND_TEST__) Object.assign(W, { __drones: dronesNow, __droneFrom: droneFrom, __droneTick: droneTick, __droneFeedFetch: droneFeedFetch, __dronePostOf: dronePostOf, __droneHelloFrom: droneHelloFrom, __nugget: { noCaps: nuggetNoCaps, litterMax, eggMax } });
