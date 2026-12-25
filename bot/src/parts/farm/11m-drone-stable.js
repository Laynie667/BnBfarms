  /* WHAT'S IN THIS FILE (11m-drone-stable.js)
     THE TRAINERS' ROUTINES (Dec 9, drone routines batch 3; the chore drone's are in 11l-drone-chores.js).
     A trainer works in SESSIONS: from its first lesson or walk, till forty-five minutes have gone or it's had ten with
     nobody left to work. Then it puts its animals away: the pony trainer's turnout, the kennel trainer's lock-up.
     PONY TRAINER
     • TACK UP: before a pony's first lesson of the session, the bit, the bridle and the harness go on: real game items (a
       bit gag, the game's pony bridle with blinkers, reins and a plume, a leather body harness). Only for somebody with
       "Farm can put real gear on me" on, never a kind of gear on their leave-off list (a bridle's a gag; no blinkers for
       anybody who left blindfolds off) or named in their limits. What it can't put on them, it tacks up in words.
     • TIMED LAPS: after the lesson, a lap of the track: four markers at its corners, in order, then back to the start, on
       their own feet. It calls each one and times them (the second the farm sees them there). Stall forty seconds at a
       marker and it leads them on, and that lap's not counted. Their best goes on the farm's board: ?laps (?laps me).
       A clean lap counts toward their Gallop.
     • TURNOUT: when the session's over it fetches each pony it worked, leads them back to the stalls and takes the tack
       off. If it clocks off first, a farmhand untacks them where they stand.
     KENNEL TRAINER (pets: the pup and kitty paths, or a pup or kitty by kind)
     • WALKIES: a pet gets walked round the farm, three stops and home to the kennels. The game's own leash: the one
       they've got on, or a lead (and a plain collar, if they've none) the farm clips on with real gear on; the game
       itself decides whether this unit may hold it, by their own leashing settings. No leash, and the farm's lead walks
       them instead. Keepin' to heel the whole way counts toward their Heel (a kitty's Come).
     • SUPPER: at feedin' time pets go to the kennel's bowls instead of the trough (spots named bowl, bowl-2…, or the
       kennels), and every hour and a half or so the kennel trainer calls one of its own. Down on their knees or all fours
       to eat (the game's pose, or said: "kneels", "laps at the bowl"). A pet that won't goes without. Eatin' nicely
       counts toward a pup's Sit, a kitty's Loaf.
     • LOCK-UP: when the session's over, the pets it walked, fed or taught are led into the kennels, and with real gear
       on, the game's kennel closes over them for fifteen minutes (it opens by itself; ?safe opens it now). Never past
       their limits or their leave-off list: then they're told to stay, and that's all.
     ?drone kennel off (or ?drone walkies off): the kennel trainers leave you be (walkies, the bowls, lock-up). */
  const ST = { SESSION_MS: 45 * 60000, SESSION_IDLE_MS: 10 * 60000, TACK_MIN: 60, LAP_STALL_MS: 40000, LAP_MAX_MS: 6 * 60000, LAP_LINE_MS: 75000,
    WALK_GAP_MS: 40 * 60000, WALK_STOPS: 3, WALK_PAUSE_MS: 9000, WALK_MAX_MS: 9 * 60000, HEEL_NEAR: 2, HEEL_PASS: 0.7, PET_IDLE_MIN: 20,
    SUPPER_GAP_MS: 90 * 60000, SUPPER_WIN_MS: 60000, SUPPER_WALK_MS: 75000, SUPPER_MAX: 4, LOCK_MIN: 15, BOARD_MAX: 20, LEG_MS: 100000, JOB_MAX_MS: 12 * 60000, TACK_GAP_MS: 5500, CLIP_MS: 4000 };
  const STABLE_KINDS = new Set(["laps", "turnout", "walkies", "supper", "lockup"]);
  const stableOn = () => state.stableOn || (state.stableOn = new Map());   // who a trainer has out right now (farmBusy, 10h-body.js)
  const SUPPER_CUE = { pup: "sit", kitty: "loaf" }, HEEL_CUE = { pup: "heel", kitty: "come" };
  const EAT_RE = /\b(kneel\w*|knelt|all fours|hands and knees|on (?:their|her|his|its|my) knees|crouch\w*|eats?|eating|ate|laps?|lapp\w*|gobbl\w*|wolf\w*|munch\w*|chow\w*|nibbl\w*)\b/i;

  // ── the session ──
  function stSess(d){ return d.sess || (d.sess = { at: Date.now(), ponies: {}, pets: {}, lastWork: Date.now() }); }
  function stNote(d, kind, mn){ const s = stSess(d); s[kind][mn] = Date.now(); s.lastWork = Date.now(); }
  function stSessionDue(d, now){
    const s = d.sess; if (!s) return false;
    const list = Object.keys(d.type === "pony" ? s.ponies : s.pets).map(Number).filter(mn => charFor(mn) && onMap(mn));
    if (!list.length){ if (now - s.at > ST.SESSION_MS || now - s.lastWork > ST.SESSION_IDLE_MS) d.sess = null; return false; }
    return now - s.at > ST.SESSION_MS || now - s.lastWork > ST.SESSION_IDLE_MS;
  }
  // a cue on their path, practised outside a lesson (half what a lesson gives)
  function stCue(mn, path, id, how){
    try {
      const T0 = trainOf(mn); if (!T0 || T0.path !== path || !id) return false;
      const pr = pathRec(T0, path), was = cueVal(pr, id), g = trainGates(mn);
      const x = TRAIN.learnX(trainUnder(mn), g.corr) * 0.5, cap = TRAIN.capFor(g.hypno, g.tier);
      pr.cues[id] = { v: TRAIN.gainCue(was, how, x, cap), at: Date.now() };
      trainRankCheck(mn, path); saveLedger();
      return true;
    } catch(e){ warn("drone stable cue:", e); return false; }
  }
  const limitsSay = (mn, re) => re.test(String((rec(mn) || {}).limits || ""));

  // ── TACK UP (trainStep, 11c-training.js, as a pony trainer reaches its pupil) ──
  const TACK = [
    { id: "bit", slot: "gag", label: "Trainin' Bit", items: ["HarnessPonyBits", "BitGag"], no: /\b(gag\w*|bits?|mouth)\b/i,
      desc: "A jointed steel bit on oiled leather cheek straps, settled back behind the teeth and buckled snug at the jaw by the pony trainer's careful hands. It tastes of metal and saddle soap and rattles faintly at every toss of the head. Somethin' for the reins to talk to, and a lesson in keepin' that mouth busy and quiet." },
    { id: "bridle", slot: "gag2", label: "Show Bridle", items: ["PonyGag"], rec: { g: 1, b: 1, r: 1, t: 1 }, no: /\b(bridles?|gag\w*)\b/i,
      desc: "The farm's show bridle, polished for the ring: brow band and cheek pieces stitched in red, blinkers to keep the eyes front and the mind on the lesson, a plume noddin' on top at every step, and the reins hangin' ready for a trainer's hand. Proper ponies hold their heads high in it. Proper ponies get a sugar lump." },
    { id: "harness", slot: "torso", label: "Pony Harness", items: ["LeatherHarness", "StuddedHarness"], no: /\b(harness\w*)\b/i,
      desc: "A leather body harness buckled tight over the chest and round the middle, straps crossin' between the shoulder blades, with steel rings at the back for the traces. It creaks at every high-steppin' stride, keeps the back straight and the chest out, and tells everybody at the rail this one's in trainin'." },
  ];
  const tackOn = (mn) => { const r = rec(mn), now = Date.now(); return !!(r && r.gear && Object.values(r.gear).some(g => g && g.src === "tack" && g.until > now)); };
  // → how long it takes (ms), 0 when there's nothin' to do (already tacked this session)
  function stableTack(d, j){
    const t = j.t, r = rec(t); if (!r || d.type !== "pony" || stableResting(t)) return 0;
    const v = { t: plainName(t), a: j.a };
    stNote(d, "ponies", t);
    if (tackOn(t)) return 0;
    const on = gearAllowed(t) ? TACK.filter(p => !gearBlocked(t, p.slot) && !limitsSay(t, p.no)) : [];
    if (!on.length){ dpSay(d, "tack.none", v, 1500); return 7000; }
    let at = Math.min(1500, ST.TACK_GAP_MS);
    for (const p of on){
      const x = { items: p.items, only: true };
      if (p.rec){ x.rec = Object.assign({}, p.rec); if (gearBlocked(t, "blind") || limitsSay(t, /\b(blind\w*|blinkers?)\b/i)) x.rec.b = 0; }
      later(() => { if (d.job !== j) return; if (gearOn(t, p.slot, p.label, p.desc, ST.TACK_MIN, "tack", x)) dpSay(d, "tack." + p.id, v); }, at);
      at += ST.TACK_GAP_MS;
    }
    later(() => {
      if (d.job !== j) return;
      dpSay(d, "tack.done", v);
      if (charFor(t)) tell(t, "🐴 " + droneUnitName(d.unit) + " tacked you up: " + on.map(p => p.label.toLowerCase()).join(", ") + ". Real gear (\"Farm can put real gear on me\"), and it comes off at turnout, when the session's over.");
    }, at);
    return at + Math.min(3000, ST.TACK_GAP_MS);
  }

  // ── TIMED LAPS ──
  const lapTime = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function lapTile(pt, z){
    const ok = (x, y) => !droneBlocked(x, y) && (!z || inZone(z, { X: x, Y: y }));
    if (ok(pt.X, pt.Y)) return { X: pt.X, Y: pt.Y };
    for (const r of [1, 2]) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (ok(pt.X + dx, pt.Y + dy)) return { X: pt.X + dx, Y: pt.Y + dy };
    return { X: pt.X, Y: pt.Y };
  }
  // the four corners of the track, a tile in from the edge: the start, then round
  function lapMarks(){
    const zs = droneZones("track"); if (!zs.length) return null;
    const z = zs[0], x0 = Math.min(z.a.X, z.b.X), x1 = Math.max(z.a.X, z.b.X), y0 = Math.min(z.a.Y, z.b.Y), y1 = Math.max(z.a.Y, z.b.Y);
    if (x1 - x0 < 3 || y1 - y0 < 3) return null;
    return [[x0 + 1, y0 + 1], [x1 - 1, y0 + 1], [x1 - 1, y1 - 1], [x0 + 1, y1 - 1]].map(([X, Y]) => lapTile({ X, Y }, z));
  }
  function lapsStart(d, t, a){
    const marks = lapMarks();
    if (!marks || !charFor(t) || !onMap(t) || heldByTrap(t) || stableResting(t) || !hasCompanion(d.mn)) return false;
    const now = Date.now();
    d.job = { kind: "laps", t, a: a || trainAnimal(t, "pony"), marks, i: 0, step: "line", at: now, leg: now, start: 0, markAt: 0, led: false, splits: [] };
    stableOn().set(t, d.mn);
    droneBusy(d.mn, true); dpSay(d, "laps.go", { t: plainName(t), a: d.job.a });
    lead(t, marks[0], false, "to the start line, by " + droneUnitName(d.unit));
    lead(d.mn, droneNear(marks[0]), false, "to the start line");
    tell(t, "🏁 A lap of the track: round its four corners in order and back to the start, on your own feet. " + droneUnitName(d.unit) + " calls each one and times you. Stall forty seconds and it leads you on, and that lap's not on the board.");
    return true;
  }
  function lapsStep(d, j, now){
    const t = j.t, tp = posOf(t), v = { t: plainName(t), a: j.a };
    if (!charFor(t) || !onMap(t) || heldByTrap(t) || now - j.at > ST.LAP_MAX_MS){ droneEndJob(d); return; }
    if (j.step === "line"){
      if (droneDist(tp, j.marks[0]) <= 1 || now - j.leg > ST.LAP_LINE_MS){
        j.step = "run"; j.start = now; j.markAt = now; j.i = 1;
        dpSay(d, "laps.start", v);
        // (watched every second, so the time's the second the farm sees them at each marker)
        if (!W.__FARMHAND_TEST__) j.timer = setInterval(() => { try { if (d.job !== j || j.step !== "run"){ clearInterval(j.timer); return; } lapCheck(d, j, Date.now()); } catch(e){ clearInterval(j.timer); } }, 1000);
      }
      return;
    }
    lapCheck(d, j, now);
  }
  function lapCheck(d, j, now){
    if (d.job !== j || j.step !== "run") return;
    const t = j.t, tp = posOf(t); if (!tp) return;
    const want = j.marks[j.i % 4];
    if (droneDist(tp, want) <= 1){
      j.splits.push(now - j.start); j.markAt = now;
      if (j.i >= 4){ lapsFinish(d, j, now); return; }
      dpSay(d, "laps.mark", { t: plainName(t), a: j.a, k: String(j.i) });
      j.i++;
      return;
    }
    if (now - j.markAt > ST.LAP_STALL_MS){
      j.led = true; j.markAt = now;
      dpSay(d, "laps.slow", { t: plainName(t), a: j.a });
      lead(t, want, false, "on round the track, by " + droneUnitName(d.unit));
    }
  }
  // the board: each pony's best, fastest first → { mine: a new best of theirs, prev, place: on the top twenty }
  function lapBoardAdd(mn, ms){
    L.laps = Array.isArray(L.laps) ? L.laps : [];
    const was = L.laps.find(x => x.mn === mn), prev = was ? was.ms : 0;
    if (was && was.ms <= ms){ was.runs = (was.runs || 1) + 1; saveLedger(); return { mine: false, prev, place: 0 }; }
    if (was){ was.ms = ms; was.at = Date.now(); was.runs = (was.runs || 1) + 1; } else L.laps.push({ mn, ms, at: Date.now(), runs: 1 });
    L.laps.sort((a, b) => a.ms - b.ms);
    if (L.laps.length > 60) L.laps.length = 60;
    const place = L.laps.findIndex(x => x.mn === mn) + 1;
    saveLedger();
    return { mine: true, prev, place: place > 0 && place <= ST.BOARD_MAX ? place : 0 };
  }
  // their best clean lap, for their Companion's card ("" with none)
  function lapBestOf(mn){ const x = Array.isArray(L.laps) ? L.laps.find(y => y.mn === mn) : null; return x ? lapTime(x.ms) : ""; }
  const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  function lapsFinish(d, j, now){
    const ms = now - j.start, t = j.t, v = { t: plainName(t), a: j.a, k: lapTime(ms) };
    j.step = "done"; if (j.timer) clearInterval(j.timer);
    if (j.led){
      dpSay(d, "laps.led", v);
      tell(t, "🏁 " + lapTime(ms) + ", but it had to lead you on, so it's not on the board.");
    } else {
      dpSay(d, "laps.time", v);
      const b = lapBoardAdd(t, ms);
      if (b.mine && b.prev) dpSay(d, "laps.best", v, 4500);
      tell(t, "🏁 " + lapTime(ms) + " round the track." + (b.mine ? (b.prev ? " Your best yet (it was " + lapTime(b.prev) + ")" : " Your first on the board") + (b.place ? ", " + ordinal(b.place) + " on the farm" : "") + "." : " Your best is still " + lapTime(b.prev) + ".") + " ?laps for the board.");
      stCue(t, "pony", "gallop", "pass");   // (a clean lap: their Gallop, on the pony path)
      audit(d.mn, "DRONE_LAP", t + " " + ms);
    }
    droneEndJob(d);
  }

  // ── TURNOUT ──
  function stallsPt(){
    for (const n of ["stall", "stalls", "pen", "barn"]){ const s = spotFor(n); if (s) return droneNear(s); }
    for (const z of ["stalls", "stall", "barn"]){ const zs = droneZones(z); if (zs.length){ const t = droneTileIn(zs); if (t) return t; } }
    return null;
  }
  function turnoutStart(d){
    const s = d.sess; d.sess = null;
    const list = Object.keys((s && s.ponies) || {}).map(Number).filter(mn => charFor(mn) && onMap(mn) && !onShiftDrone(mn));
    if (!list.length) return false;
    const now = Date.now();
    d.job = { kind: "turnout", list, i: 0, dest: stallsPt(), step: "next", at: now, leg: now, next: 0 };
    droneBusy(d.mn, true);
    return true;
  }
  function turnoutStep(d, j, now){
    if (now - j.at > ST.JOB_MAX_MS){ droneEndJob(d); return; }
    if (j.step === "next"){
      if (now < j.next) return;
      while (j.i < j.list.length && !(charFor(j.list[j.i]) && onMap(j.list[j.i]))) j.i++;
      if (j.i >= j.list.length){ dpSay(d, "turnout.done", { k: String(j.list.length) }); droneEndJob(d); return; }
      const t = j.list[j.i];
      if (heldByTrap(t) || farmBusy(t) || !j.dest){ turnoutUntack(d, j, t, !j.dest ? "where they stand" : ""); return; }   // (busy: untacked where they are, by a farmhand)
      j.t = t; j.a = trainAnimal(t, "pony"); j.step = "fetch"; j.leg = now;
      dpSay(d, "turnout.go", { t: plainName(t), a: j.a });
      const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pony in");
      return;
    }
    const t = j.t;
    if (!charFor(t) || !onMap(t)){ j.i++; j.step = "next"; return; }
    if (j.step === "fetch"){
      if (droneDist(posOf(d.mn), posOf(t)) <= 1){
        j.step = "walk"; j.leg = now; stableOn().set(t, d.mn);
        later(() => { if (d.job !== j) return; lead(t, j.dest, false, "back to the stalls, by " + droneUnitName(d.unit)); lead(d.mn, droneNear(j.dest), false, "to the stalls"); }, 2500);
        return;
      }
      if (now - j.leg > 25000){ j.leg = now; const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pony in"); }
      if (now - j.leg > ST.LEG_MS){ turnoutUntack(d, j, t, "where they stand"); }
      return;
    }
    if (j.step === "walk" && (droneDist(posOf(t), j.dest) <= 1 || now - j.leg > ST.LEG_MS)) turnoutUntack(d, j, t, "");
  }
  function turnoutUntack(d, j, t, where){
    const had = tackOn(t);
    if (had) gearOff(t, null, "tack");
    stableOn().delete(t);
    if (!where){ dpSay(d, "turnout.untack", { t: plainName(t), a: trainAnimal(t, "pony") }); if (charFor(t)) tell(t, "🐴 Turned out: " + droneUnitName(d.unit) + " walked you back to the stalls" + (had ? " and took your tack off" : "") + ". Session's over."); }
    else if (had && charFor(t)) tell(t, "🐴 The session's over: a farmhand untacked you " + where + ".");
    j.i++; j.step = "next"; j.next = Date.now() + 5000;
  }

  // ── pets ──
  function petPath(mn){
    const t = trainOf(mn); if (t && (t.path === "pup" || t.path === "kitty")) return t.path;
    const k = speciesKeyOf(String((rec(mn) || {}).species || "")), p = k ? TRAIN.pathForSpecies(k) : "";
    return p === "pup" || p === "kitty" ? p : "";
  }
  function petFree(mn, now){
    const r = rec(mn);
    if (!r || mn === CFG.BOT_MEMBER || r.noKennel || stableResting(mn) || !hasRole(mn, ROLE.LIVESTOCK) || !petPath(mn)) return false;
    if (!charFor(mn) || !onMap(mn) || onShiftDrone(mn) || farmBusy(mn) || heldByTrap(mn) || stableOn().has(mn) || stockedNow(mn)) return false;
    if ((r.quietUntil || 0) > now) return false;
    return (now - ((state.lastSpoke && state.lastSpoke.get(mn)) || 0)) / 60000 <= ST.PET_IDLE_MIN;
  }
  function kennelPt(){ const zs = droneZones("kennel"); return zs.length ? droneTileIn(zs) : null; }
  const stFree = (d) => d && !d.job && charFor(d.mn) && onMap(d.mn) && hasCompanion(d.mn) && !drHeld(d, Date.now()) && !dsParked(d);

  // ── WALKIES ──
  const WALK_PLACES = ["pasture", "pond", "barn", "track", "feeding", "garden", "field", "paddock", "yard"];
  const WALK_WORD = { pasture: "the pasture", pond: "the pond", barn: "the barn", track: "the track", feeding: "the troughs", garden: "the garden", field: "the field", paddock: "the paddock", yard: "the yard" };
  const WALK_AT = { pasture: "walk.pasture", pond: "walk.pond", barn: "walk.barn", track: "walk.track" };
  function walkStops(){
    const out = [];
    for (const z of WALK_PLACES.slice().sort(() => Math.random() - 0.5)){
      if (out.length >= ST.WALK_STOPS) break;
      let pt = null; const zs = droneZones(z);
      if (zs.length) pt = droneTileIn(zs);
      if (!pt && z === "pond"){ const w = Object.keys(L.spots || {}).filter(n => /^water/.test(n)); if (w.length) pt = droneNear(spotFor(w[Math.floor(Math.random() * w.length)])); }
      if (!pt && z === "feeding"){ const s = spotFor("trough-1") || spotFor("trough"); if (s) pt = droneNear(s); }
      if (pt) out.push({ z, pt });
    }
    return out;
  }
  function walkPick(d, now){
    const p = posOf(d.mn);
    const free = roomFolk().filter(mn => mn !== d.mn && petFree(mn, now) && now - ((rec(mn) || {}).walkedAt || 0) > ST.WALK_GAP_MS);
    free.sort((a, b) => (((rec(a) || {}).walkedAt || 0) - ((rec(b) || {}).walkedAt || 0)) || (droneDist(posOf(a), p) - droneDist(posOf(b), p)));
    return free[0] || 0;
  }
  function walkStart(d, t){
    const stops = walkStops(); if (!stops.length) return false;
    const now = Date.now(), path = petPath(t), a = trainAnimal(t, path);
    d.job = { kind: "walkies", t, a, path, stops, i: 0, step: "fetch", at: now, leg: now, next: 0, going: false, leash: false, near: 0, n: 0, far: 0 };
    stableOn().set(t, d.mn); rec(t).walkedAt = now;
    droneBusy(d.mn, true); dpSay(d, "walk.go", { t: plainName(t), a });
    const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pet for walkies");
    return true;
  }
  // the leash: theirs, or one the farm clips on; held by this unit's own hand (its Companion: the game's own leash)
  function walkClip(d, j){
    const t = j.t, C = charFor(t), v = { t: plainName(t), a: j.a };
    if (!C || limitsSay(t, /\b(leash\w*|leads?)\b/i)){ dpSay(d, "walk.lead", v); return; }
    const worn = (g) => (C.Appearance || []).some(it => it && it.Asset && it.Asset.Group && it.Asset.Group.Name === g);
    let on = false;
    try { on = typeof W.InventoryItemHasEffect === "function" ? (C.Appearance || []).some(it => it && it.Asset && W.InventoryItemHasEffect(it, "Leash", true)) : worn("ItemNeckRestraints"); } catch(e){ on = worn("ItemNeckRestraints"); }
    if (!on && gearAllowed(t) && !gearBlocked(t, "leash") && !gearBlocked(t, "collar")){
      if (!worn("ItemNeck")) gearOn(t, "collar", "Walkies Collar", "A plain leather collar with a stout ring at the front, buckled on for walkies.", 20, "walkies", { items: ["LeatherCollar", "SlaveCollar"], only: true });
      if (gearOn(t, "leash", "Walkies Lead", "A leather lead clipped to the collar ring, its loop in a drone's hand.", 20, "walkies", { items: ["CollarLeash", "ChainLeash"] })) on = true;
    }
    if (on){ j.leash = true; dpSay(d, "walk.clip", v); later(() => { if (d.job === j) enqueue(makeMsg("drone", { do: "leash", t, on: true }, d.mn)); }, ST.CLIP_MS); }
    else dpSay(d, "walk.lead", v);
  }
  function walkStep(d, j, now){
    const t = j.t, tp = posOf(t), dp = posOf(d.mn), v = { t: plainName(t), a: j.a };
    if (!charFor(t) || !onMap(t) || heldByTrap(t) || now - j.at > ST.WALK_MAX_MS){ droneEndJob(d); return; }
    if (j.step === "fetch"){
      if (droneDist(dp, tp) <= 1){ walkClip(d, j); j.step = "walk"; j.next = now + 7000; return; }
      if (now - j.leg > 25000){ j.leg = now; const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pet for walkies"); }
      if (now - j.leg > ST.LEG_MS) droneEndJob(d);
      return;
    }
    if (now < j.next) return;
    const home = j.step === "home", stop = home ? j.home : j.stops[j.i];
    if (!stop){ droneEndJob(d); return; }
    if (!j.going){
      j.going = true; j.leg = now;
      lead(d.mn, stop.pt, false, home ? "home to the kennels" : "on walkies");
      if (!j.leash){ const b = droneNear(stop.pt); later(() => { if (d.job === j) lead(t, b, false, "on walkies with " + droneUnitName(d.unit)); }, 1500); }
      return;
    }
    // keepin' to heel (every look), and pulled back in when they stray
    j.n++;
    if (droneDist(tp, dp) <= ST.HEEL_NEAR){ j.near++; j.far = 0; }
    else if (droneDist(tp, dp) > 3 && ++j.far >= 2){ j.far = 0; dpSay(d, "walk.pull", v); lead(t, spotBeside(d.mn) || dp, false, "back to heel, by " + droneUnitName(d.unit)); }
    if (droneDist(dp, stop.pt) > 1 && now - j.leg < ST.LEG_MS) return;
    j.going = false;
    if (!home){
      dpSay(d, WALK_AT[stop.z] || "walk.at", Object.assign({ z: WALK_WORD[stop.z] || "the yard" }, v));
      if (Math.random() < 0.6) dpSay(d, "walk.sniff", v, 4500);
      j.i++; j.next = now + ST.WALK_PAUSE_MS;
      if (j.i >= j.stops.length){ const k = kennelPt(); if (k){ j.step = "home"; j.home = { z: "kennel", pt: k }; } else j.step = "end"; }
      if (j.step !== "end") return;
    }
    walkFinish(d, j, now);
  }
  function walkFinish(d, j, now){
    const t = j.t, v = { t: plainName(t), a: j.a }, rate = j.n ? j.near / j.n : 0;
    dpSay(d, "walk.home", v);
    walkUnclip(d, j);
    if (j.n >= 4 && rate >= ST.HEEL_PASS){ const c = stCue(t, j.path, HEEL_CUE[j.path], "pass"); later(() => { if (charFor(t)) tell(t, "🐾 Good walkies: you kept to heel the whole way" + (c ? ", and that counts toward your " + (j.path === "kitty" ? "Come" : "Heel") : "") + "."); }, 1500); }
    dpSay(d, "walk.done", v, 6000);
    stNote(d, "pets", t);
    droneEndJob(d);
  }
  function walkUnclip(d, j){
    if (j.unclipped) return; j.unclipped = true;
    if (j.leash && hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "leash", t: j.t, on: false }, d.mn));
    gearOff(j.t, null, "walkies");
  }

  // ── SUPPER ──
  function bowlsFor(n){
    const named = Object.keys(L.spots || {}).filter(k => /^bowl/.test(k)).sort().map(k => spotFor(k)).filter(Boolean), out = [];
    for (let i = 0; i < n; i++){ const s = named.length ? named[i % named.length] : null; out.push(s ? droneNear(s) : kennelPt()); }
    return out;
  }
  function supperPick(now, stock){
    return (stock || roomFolk()).filter(mn => petFree(mn, now) && now - ((rec(mn) || {}).supperAt || 0) > ST.SUPPER_GAP_MS).slice(0, ST.SUPPER_MAX);
  }
  function supperStart(d, pets){
    const now = Date.now(), bowls = bowlsFor(pets.length);
    if (!pets.length || bowls.some(b => !b)) return false;
    L.life = L.life || {}; L.life.lastSupper = now;
    d.job = { kind: "supper", pets: pets.map((t, i) => ({ t, bowl: bowls[i], ate: 0, said: 0, path: petPath(t), a: trainAnimal(t, petPath(t)) })), step: "eat", at: now, leg: now, until: now + ST.SUPPER_WALK_MS + ST.SUPPER_WIN_MS };
    for (const p of d.job.pets){ stableOn().set(p.t, d.mn); }
    droneBusy(d.mn, true);
    dpSay(d, "supper.call", { k: String(pets.length), t: pets.map(plainName).join(pets.length > 2 ? ", " : " and ") });
    lead(d.mn, droneNear(bowls[0]), false, "to the bowls");
    for (const p of d.job.pets){
      later(() => { if (d.job && d.job.kind === "supper" && charFor(p.t)) lead(p.t, p.bowl, false, "to supper, by " + droneUnitName(d.unit)); }, 1500);
      tell(p.t, "🥣 Supper's at the kennel bowls, sugar. Down on your knees or all fours (the game's pose, or say it: \"kneels and laps at the bowl\") and eat. Won't, and you go without.");
    }
    return true;
  }
  function supperStep(d, j, now){
    for (const p of j.pets){
      if (p.ate || p.gone) continue;
      const C = charFor(p.t); if (!C || !onMap(p.t)){ p.gone = true; continue; }
      if (droneDist(posOf(p.t), p.bowl) > 1) continue;
      if (DPATH.kneels(C.ActivePose) || p.said){
        p.ate = now; dpSay(d, "supper.eat", { t: plainName(p.t), a: p.a });
        const r = rec(p.t); if (r) r.supperAt = now;
        stCue(p.t, p.path, SUPPER_CUE[p.path], "pass");
        stNote(d, "pets", p.t);
      }
    }
    if (j.pets.every(p => p.ate || p.gone) || now >= j.until){
      let w = 0;
      for (const p of j.pets) if (!p.ate && !p.gone){
        w += 3500; const pp = p;
        dpSay(d, "supper.miss", { t: plainName(pp.t), a: pp.a }, w);
        later(() => { if (charFor(pp.t)) tell(pp.t, "🥣 You wouldn't get down for it, so your bowl's taken away. No supper for you this time."); }, w + 500);
        stNote(d, "pets", pp.t);
      }
      dpSay(d, "supper.done", { k: String(j.pets.filter(p => p.ate).length) }, w + 4000);
      droneEndJob(d);
    }
  }
  // feedin' time (10-farm-life.js lifeTick): pets go to a free kennel trainer's bowls instead of the trough → who it took
  function stableSupperCall(stock){
    const out = new Set(), now = Date.now();
    const d = [...dronesNow().values()].find(x => x.type === "kennel" && stFree(x));
    if (!d) return out;
    const pets = supperPick(now, stock);
    if (pets.length && supperStart(d, pets)) for (const p of pets) out.add(p);
    return out;
  }
  // what a pet said or emoted (16-listeners.js), while it's at supper
  function stableHeard(mn, text){
    const dmn = state.stableOn && state.stableOn.get(mn); if (!dmn) return;
    const d = dronesNow().get(dmn), j = d && d.job;
    if (!j || j.kind !== "supper") return;
    const p = j.pets.find(x => x.t === mn);
    if (p && !p.ate && EAT_RE.test(String(text || ""))) p.said = Date.now();
  }

  // ── LOCK-UP ──
  function lockupStart(d){
    const s = d.sess; d.sess = null;
    const list = Object.keys((s && s.pets) || {}).map(Number).filter(mn => charFor(mn) && onMap(mn) && !onShiftDrone(mn) && !(rec(mn) || {}).noKennel);
    if (!list.length) return false;
    const now = Date.now();
    d.job = { kind: "lockup", list, i: 0, step: "next", at: now, leg: now, next: 0 };
    droneBusy(d.mn, true);
    return true;
  }
  function lockupStep(d, j, now){
    if (now - j.at > ST.JOB_MAX_MS){ droneEndJob(d); return; }
    if (j.step === "next"){
      if (now < j.next) return;
      while (j.i < j.list.length && !(charFor(j.list[j.i]) && onMap(j.list[j.i]) && !heldByTrap(j.list[j.i]) && !farmBusy(j.list[j.i]))) j.i++;
      if (j.i >= j.list.length){ dpSay(d, "lockup.done", { k: String(j.list.length) }); droneEndJob(d); return; }
      const t = j.list[j.i], pt = kennelPt();
      if (!pt){ droneEndJob(d); return; }
      j.t = t; j.pt = pt; j.a = trainAnimal(t, petPath(t)); j.step = "fetch"; j.leg = now;
      dpSay(d, "lockup.go", { t: plainName(t), a: j.a });
      const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pet in");
      return;
    }
    const t = j.t;
    if (!charFor(t) || !onMap(t)){ j.i++; j.step = "next"; return; }
    if (j.step === "fetch"){
      if (droneDist(posOf(d.mn), posOf(t)) <= 1){
        j.step = "walk"; j.leg = now; stableOn().set(t, d.mn);
        later(() => { if (d.job !== j) return; lead(t, j.pt, false, "into the kennel, by " + droneUnitName(d.unit)); lead(d.mn, droneNear(j.pt), false, "to the kennels"); }, 2500);
        return;
      }
      if (now - j.leg > 25000){ j.leg = now; const b = spotBeside(t); if (b) lead(d.mn, b, false, "to fetch a pet in"); }
      if (now - j.leg > ST.LEG_MS){ j.i++; j.step = "next"; }
      return;
    }
    if (j.step === "walk" && (droneDist(posOf(t), j.pt) <= 1 || now - j.leg > ST.LEG_MS)){
      const v = { t: plainName(t), a: j.a, k: String(ST.LOCK_MIN) };
      const can = gearAllowed(t) && !gearBlocked(t, "device") && !limitsSay(t, /\b(kennel\w*|cage\w*|caged|confine\w*|lock(?:ed)? (?:up|in))\b/i);
      if (can && gearOn(t, "device", "Lock-up Kennel", "The kennel's own crate: a low barred box with a padded floor, the door bolted shut behind them till the farm lets them out.", ST.LOCK_MIN, "lockup", { items: ["Kennel"], only: true, rec: { d: 1, p: 1 } })){   // (the game's kennel comes with its door open: d1 shuts it, p1 the padding)
        dpSay(d, "lockup.in", v);
        tell(t, "🔒 Locked in the kennel for " + ST.LOCK_MIN + " minutes, sugar. The door opens by itself when it's time (?safe opens it now).");
      } else {
        dpSay(d, "lockup.none", v);
        tell(t, "🔒 " + droneUnitName(d.unit) + " put you in the kennels and told you to stay. (No real kennel for you: \"Farm can put real gear on me\" is off, or devices are on your leave-off list.)");
      }
      stableOn().delete(t);
      j.i++; j.step = "next"; j.next = now + 5000;
    }
  }

  // ── which routine, and the steps ──
  // a trainer between lessons (droneTick, 11b-drones.js): its session's end, supper, walkies → true when it started one
  function stableStart(d, now){
    if (!stFree(d) || (d.type !== "pony" && d.type !== "kennel")) return false;
    if (stSessionDue(d, now)) return d.type === "pony" ? turnoutStart(d) : lockupStart(d);
    // (a pupil due a lesson comes first: that's the trainer line, right after this in droneTick. Supper and walkies are
    // for between lessons, when nobody's due one)
    if (d.type !== "kennel" || trainPupilFor(d)) return false;
    if (now - ((L.life && L.life.lastSupper) || 0) > ST.SUPPER_GAP_MS){ const pets = supperPick(now); if (pets.length && supperStart(d, pets)) return true; }
    const t = walkPick(d, now); if (t && walkStart(d, t)) return true;
    return false;
  }
  // a lesson's done (trainFinish, 11c-training.js): the pony's lap; the pet's in this session
  function stableAfterLesson(d, j){
    if (!j || !j.t || !dronesNow().has(d.mn)) return false;
    if (d.type === "kennel"){ stNote(d, "pets", j.t); return false; }
    if (d.type !== "pony") return false;
    stNote(d, "ponies", j.t);
    return lapsStart(d, j.t, j.a);
  }
  function stableStep(d){
    const j = d.job, now = Date.now();
    if (j.kind === "laps") return lapsStep(d, j, now);
    if (j.kind === "turnout") return turnoutStep(d, j, now);
    if (j.kind === "walkies") return walkStep(d, j, now);
    if (j.kind === "supper") return supperStep(d, j, now);
    if (j.kind === "lockup") return lockupStep(d, j, now);
  }
  // a routine's over, however (droneEndJob): the leash let go, nobody held
  function stableJobEnded(d, j){
    if (j.timer) clearInterval(j.timer);
    if (j.kind === "walkies") walkUnclip(d, j);
    const S = stableOn();
    for (const [mn, by] of [...S]) if (by === d.mn) S.delete(mn);
  }
  // clocked off (droneGone): its ponies untacked where they stand
  function stableGone(d){
    const s = d.sess; d.sess = null;
    if (d.type === "pony" && s) for (const mn of Object.keys(s.ponies).map(Number)) if (tackOn(mn)){ gearOff(mn, null, "tack"); if (charFor(mn)) tell(mn, "🐴 " + droneUnitName(d.unit) + " clocked off, so a farmhand untacked you where you stand."); }
    const S = stableOn(); for (const [mn, by] of [...S]) if (by === d.mn) S.delete(mn);
  }
  // ?safe (15-commands.js): the tack, the lead and the kennel off at once, no trainer has them, and none comes for them
  // again for an hour
  function stableSafe(mn){
    const r = rec(mn);
    for (const src of ["tack", "walkies", "lockup"]) gearOff(mn, null, src);
    if (r){ r.stableRestUntil = Date.now() + 3600000; saveLedger(); }
    stableOn().delete(mn);
    for (const d of dronesNow().values()){
      if (d.sess){ delete d.sess.ponies[mn]; delete d.sess.pets[mn]; }
      const j = d.job; if (!j || !STABLE_KINDS.has(j.kind)) continue;
      if (j.kind === "supper"){ for (const p of j.pets) if (p.t === mn) p.gone = true; continue; }
      if (j.list){   // (turnout, lock-up: on to the next one)
        const at = j.list.indexOf(mn); if (at >= 0){ j.list.splice(at, 1); if (at < j.i) j.i--; }
        if (j.t === mn){ j.t = 0; j.step = "next"; j.next = 0; }
        continue;
      }
      if (j.t === mn) droneEndJob(d);   // (laps, walkies: over; the leash let go)
    }
  }
  const stableResting = (mn) => ((rec(mn) || {}).stableRestUntil || 0) > Date.now();
  const STABLE_WORDS = { laps: (j) => "timin' " + plainName(j.t) + " round the track", turnout: () => "turnin' the ponies out", walkies: (j) => "walkin' " + plainName(j.t),
    supper: () => "feedin' the pets", lockup: () => "lockin' the pets up" };
  const stableWords = (j) => (j && STABLE_WORDS[j.kind] ? STABLE_WORDS[j.kind](j) : "");

  // ── ?laps, ?drone kennel ──
  function lapsCmd(sender, args, R){
    const list = Array.isArray(L.laps) ? L.laps : [];
    if (/^(me|mine|my)$/i.test(String(args[0] || ""))){
      const i = list.findIndex(x => x.mn === sender);
      if (i < 0) return R("🏁 You've no time on the board yet, sugar. A pony trainer drone times a lap after your lesson.");
      return R("🏁 Your best lap: " + lapTime(list[i].ms) + ", " + ordinal(i + 1) + " on the farm, " + (list[i].runs || 1) + " clean lap" + ((list[i].runs || 1) === 1 ? "" : "s") + " run.");
    }
    if (!list.length) return R("🏁 Nobody's run a clean lap yet. A pony trainer drone times one after a lesson.");
    return R("🏁 THE LAP BOARD, best times round the track:\n" + list.slice(0, ST.BOARD_MAX).map((x, i) => "  " + (i + 1) + ". " + plainName(x.mn) + ": " + lapTime(x.ms) + " (" + (x.runs || 1) + " run" + ((x.runs || 1) === 1 ? "" : "s") + ")").join("\n"));
  }
  function kennelOptCmd(sender, args, R){
    const r = rec(sender); if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
    const a = String(args[0] || "").toLowerCase();
    if (/^(off|no|stop)$/.test(a)){ r.noKennel = true; saveLedger(); syncCompanions(true); return R("🐾 The kennel trainers leave you be now: no walkies, no supper at the bowls (the trough as usual), no lock-up. ?drone kennel on to have them back."); }
    if (/^(on|yes)$/.test(a)){ r.noKennel = false; saveLedger(); syncCompanions(true); return R("🐾 As a pup or a kitty, the kennel trainers walk you, feed you at the bowls and lock you up at the end of their session."); }
    return R("🐾 The kennel trainers: " + (r.noKennel ? "off" : "on") + " for you (?drone kennel on|off). Walkies on the game's own leash, supper at the bowls, lock-up in the kennels.");
  }
  addCommand("laps", { topic: "work", run: (c) => lapsCmd(c.sender, c.args || [], c.R) });
  if (W.__FARMHAND_TEST__) W.__dstable = { ST, STABLE_KINDS, stableOn, stSess, stNote, stSessionDue, stCue, TACK, tackOn, stableTack, lapTime, lapMarks, lapsStart, lapCheck, lapBoardAdd, lapsFinish,
    stallsPt, turnoutStart, petPath, petFree, walkStops, walkPick, walkStart, walkClip, walkFinish, bowlsFor, supperPick, supperStart, stableSupperCall, stableHeard,
    lockupStart, stableStart, stableAfterLesson, stableStep, stableJobEnded, stableGone, stableSafe, stableResting, stableWords, lapsCmd, kennelOptCmd };
