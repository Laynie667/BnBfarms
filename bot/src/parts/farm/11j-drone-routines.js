  /* WHAT'S IN THIS FILE (11j-drone-routines.js)
     EVERY DRONE'S ROUTINES (Dec 9, drone routines batch 2). Laynie, to the list I offered: "most of that looks great. the
     role call seems a bit much", then for the drone-on-drone ones (11k-drone-pairs.js), "with batch 2". The drone's own
     computer does its half (the Companion's droneroutine.js): its screen, its catsuit's lettering, its mouth.
     • ORDERS: one of its keyholders or a proprietor says its number with an order in the room ("Unit 04, kneel", "Unit 04,
       attention", "Unit 04, rise"). It has 30 seconds to do it (the game's own pose) and acknowledge in protocol ("This unit
       acknowledges"). Second nature: its body does it before the order's finished; habit: its body starts it. Away from
       the keyboard its program does what's sunk in and acknowledges for it. Done sinks Kneel (or Attention) and
       Acknowledge; not done, at the keyboard, is a fault. A nugget can't, so it isn't ordered.
     • REBOOT: on shift, from Senior unit up (or any rank with "Reboots on a slip" picked), an I, me or my said out loud in
       its own words: REBOOTING for 30 seconds. Its screen shows the reboot, its catsuit says REBOOTING, anythin' it says
       comes out as the program's "Rebooting", and there's no work. Twice in ten minutes: a minute. Three times in half an
       hour: out of order for ten minutes. A job in hand is finished first. Below Senior unit it's a warnin', once in ten
       minutes. ?drone reboot <who>: a keyholder or proprietor reboots it any time (that one's not on its board).
     • CHARGING: every drone has a charge that runs down over its shift (about two hours from full to low, faster with
       work, slower the higher its rank). At 20%, between jobs, it walks to a charging spot (?spot set charging-1, as many
       as you like; none marked: its own post) and stands plugged in for about four minutes while the bar fills. A nugget
       charges in its case. ?drone charge <who> sends one now (a drone can send itself).
     • OUT OF ORDER: ?drone out <who> [minutes]: a sign on it (its catsuit says OUT OF ORDER), no work, no talkin' but to
       say so, left where it is. 15 minutes unless you say, an hour at most. ?drone fix <who> takes the sign down early.
     • THE BOARD (?drone board): every drone's day. Jobs and uses 2 each, an inspection passed 5, an order obeyed 1, a
       sync 1; a fault takes 2 off, a reboot 3. Every two hours, with two drones or more on it, the farm names the Unit of
       the shift: a line in the room, the drone says so, and a gold badge on its screen for two hours.
     • SYNC: two drones side by side and in step for five minutes. One leads, the other's body mirrors its poses; their
       screens say SYNCED; they say things together. No work while synced. A drone asks (?drone sync <unit>, the ⇄ by a
       workmate on its own screen, or sayin' "sync" with the other's number); one at the keyboard has to ask back, one
       that's away, its program accepts. A keyholder of both, or a proprietor: ?drone sync <one> <other>.
     • SENIORS INSPECT JUNIORS: a Senior unit or higher, on shift twenty minutes and three minutes without a job, walks
       over to a lower-ranked drone (not one inspected by a senior in the last hour) and runs it through its protocols.
       Practice only: it never counts toward a rank (people's inspections do). Faults owed get collected on the spot by
       the senior's own hand, if the junior's corrections are on and it has a set left today.
     • HANDOVER: a drone clocks in where one of its kind is already workin': the one that's been on longest briefs it, and
       it acknowledges. A drone goin' to charge hands its post to another of its kind.
  */
  const DR = { ORDER_MS: 30000, REBOOT_MS: 30000, REBOOT2_MS: 60000, REBOOT_GAP: 10 * 60000, OOO_AFTER: 3, OOO_WIN: 30 * 60000, OOO_AUTO_MIN: 10,
    OOO_MIN: 15, OOO_MAX: 60, WARN_GAP: 10 * 60000,
    LOW: 20, DRAIN_MIN: 1.5, JOB_COST: 3, STEP: 10, STEP_MS: 30000, LEG_MS: 100000,
    BOARD_MS: 2 * 3600000, SYNC_MS: 5 * 60000, SYNC_BEAT_S: [70, 110], SYNC_ASK_MS: 2 * 60000,
    SENIOR_MIN: [40, 70], SENIOR_FIRST_MIN: [12, 25], SENIOR_IDLE_MIN: 3, SENIOR_SHIFT_MIN: 20, JUNIOR_GAP: 60 * 60000, SENIOR_WALK_MS: 2 * 60000 };
  // the jobs this file (and 11k-drone-pairs.js) look after: chargin', a senior's rounds, a junior waitin' for one, a
  // senior about to collect, and a drone bein' bred or seen to by another
  const DR_KINDS = new Set(["charge", "inspecting", "waiting", "collect", "bred", "relieved"]);
  const DR_WORDS = { charge: () => "chargin'", inspecting: (j) => "inspectin' "+droneUnitName(((dronesNow().get(j.t) || {}).unit) || "00"), waiting: () => "waitin' to be inspected",
    collect: () => "collectin' a junior's strokes", bred: (j) => "bein' bred by "+droneUnitName(((dronesNow().get(j.by) || {}).unit) || "00"), relieved: (j) => "bein' seen to by "+droneUnitName(((dronesNow().get(j.by) || {}).unit) || "00") };

  // rebootin', out of order, synced, under an order: no work, no movin' on
  function drHeld(d, now){
    const t = now || Date.now();
    return !!((d.reboot && d.reboot > t) || (d.ooo && d.ooo.until > t) || (d.sync && d.sync.until > t) || (d.order && d.order.until > t));
  }
  function drStatus(d){
    const now = Date.now();
    if (d.reboot > now) return "rebootin'";
    if (d.ooo && d.ooo.until > now) return "out of order";
    if (d.sync && d.sync.until > now){ const o = dronesNow().get(d.sync.with); return "synced with "+droneUnitName((o && o.unit) || "00"); }
    return "";
  }

  // ── every 5 seconds, for every drone on shift, job or not (droneTick, 11b-drones.js) ──
  function drPre(d, now){
    // the battery: about two hours from full to low; a job takes a bit more; it doesn't run down on the charger
    if (d.charge == null){ d.charge = 100; d.chargeAt = now; d.chargeSent = -1; }
    const dt = Math.max(0, Math.min(60000, now - (d.chargeAt || now))); d.chargeAt = now;
    if (!(d.job && d.job.kind === "charge" && d.job.step === "on")){
      const r = dpRank(d.mn, d.type);
      d.charge = Math.max(0, d.charge - dt / 60000 / DR.DRAIN_MIN * Math.max(0.5, 1 - 0.1 * r));
      if (d.job && d.job !== d.chargeJob && !DR_KINDS.has(d.job.kind) && !d.job.free){ d.chargeJob = d.job; d.charge = Math.max(0, d.charge - DR.JOB_COST); }
    }
    drChargeTell(d);
    // what's run out
    if (d.reboot && now >= d.reboot) d.reboot = 0;
    if (d.ooo && now >= d.ooo.until){ d.ooo = null; if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "ooo", on: false }, d.mn)); }
    if (d.order) drOrderCheck(d, now);
    if (d.sync) drSyncCheck(d, now);
  }
  // between jobs: a reboot it owes, chargin' when it's low, a senior's rounds. → true when it started somethin'
  function drTick(d, now){
    if (d.rebootDue && !d.job){ d.rebootDue = false; drReboot(d, "slip"); return true; }
    if (drHeld(d, now) || !hasCompanion(d.mn) || !onMap(d.mn)) return false;
    if (d.charge <= DR.LOW && !dsParked(d, now) && drChargeStart(d, now, 0)) return true;
    if (d.type !== "nugget" && drSeniorTick(d, now)) return true;
    return false;
  }
  // one step of the jobs this file and 11k-drone-pairs.js look after (droneJobStep, 11b-drones.js)
  function drJobStep(d){
    const j = d.job, now = Date.now();
    if (j.kind === "charge"){
      if (j.step === "walk"){ if (!j.pt || droneDist(posOf(d.mn), j.pt) <= 1 || now - j.leg > DR.LEG_MS) drChargeOn(d, now); return; }
      if (now < j.next) return;
      j.next = now + DR.STEP_MS;
      d.charge = Math.min(100, d.charge + DR.STEP); drChargeTell(d, true);
      if (d.charge >= 100){ droneSay(d.mn, "charge.done"); droneEndJob(d, true); drChargeTell(d, true); return; }
      if (Math.random() < 0.6) droneSay(d.mn, "charge.beat", { k: String(Math.round(d.charge)) });
      return;
    }
    if (j.kind === "inspecting"){
      const t = dronesNow().get(j.t);
      if (!t || !charFor(t.mn)){ droneEndJob(d, true); return; }
      if (j.step === "walk"){
        if (droneDist(posOf(d.mn), posOf(t.mn)) <= 2){
          j.step = "watch"; j.at = now;
          if (t.job && t.job.kind === "waiting") t.job = null;
          if (t.job){ droneEndJob(d, true); return; }   // (it got busy meanwhile)
          inspectStart(t, d.mn, { senior: d });   // (11h-drone-path.js: when it ends, seniorAfter)
          return;
        }
        if (now - j.leg > DR.SENIOR_WALK_MS){ if (t.job && t.job.kind === "waiting") droneEndJob(t, true); droneEndJob(d, true); }
        return;
      }
      if (now - j.at > 16 * 60000 || !t.job || t.job.kind !== "inspect") droneEndJob(d, true);   // (it lapsed some other way)
      return;
    }
    if (j.kind === "waiting"){ const s = dronesNow().get(j.by); if (!s || !s.job || s.job.kind !== "inspecting" || s.job.t !== d.mn || now - j.at > 3 * 60000) droneEndJob(d, true); return; }
    if (j.kind === "collect"){ if (now - j.at > 30000) droneEndJob(d, true); return; }
    if (j.kind === "bred" || j.kind === "relieved"){ const w = dronesNow().get(j.by); if (!w || !w.job || w.job.t !== d.mn || now - j.at > 6 * 60000) droneEndJob(d, true); return; }
  }

  // ── ORDERS ──
  // (furniture, routines batch 3: a chore drone's only, "Unit 04, footrest": down on all fours)
  const DR_ORDERS = [["furniture", /\b(furniture|footrest|foot ?stool|ottoman|all fours|(?:be|make) (?:a|the|my|our) table)\b/i], ["kneel", /\b(kneel|on (its|your) knees)\b/i], ["attention", /\b(attention|ten-?hut)\b/i], ["rise", /\b(rise|stand up|get up|on (its|your) feet)\b/i]];
  const DR_DID = { kneel: "knelt", attention: "came to attention", rise: "got up off its knees", furniture: "got down on all fours as furniture" };
  // its number with an order in it, from somebody who may order it (dpTriggerHeard, 11h-drone-path.js). → true: it was an order
  function drOrderHeard(mn, by, text){
    const d = dronesNow().get(mn), t = String(text || "");
    if (!d || t.length > 120 || !(isProprietor(by) || canReleaseDrone(by, mn))) return false;
    const o = (DR_ORDERS.find(([k, re]) => (k !== "furniture" || d.type === "labour") && re.test(t)) || [])[0];
    if (!o || d.type === "nugget") return false;
    if (d.job || drHeld(d, Date.now()) || !hasCompanion(mn)) return true;   // (busy: it doesn't hear it)
    drOrder(d, o, by);
    return true;
  }
  function drStage(d, id){
    const p = dpOf(d.mn, true), g = trainGates(d.mn);
    let st = DPATH.stageOf(dpVal(p, d.type, id));
    if (st === "second" && !(g.hypno && g.tier >= 1)) st = "habit";
    return st;
  }
  function drOrder(d, o, by){
    const now = Date.now(), id = o === "rise" ? "attention" : o, live = now - dpOwnSpoke(d.mn) < DP_LIVE_MS;
    d.order = { o, id, by, at: now, until: now + DR.ORDER_MS, live, stage: drStage(d, id), ackStage: drStage(d, "acknowledge"), did: 0, ack: "" };
    enqueue(makeMsg("drone", { do: "order", o, by: plainName(by), live, stage: d.order.stage, ack: d.order.ackStage, ms: DR.ORDER_MS }, d.mn));
    audit(by, "DRONE_ORDER", d.mn+" "+o);
  }
  function drPoseDone(d, o){
    const C = charFor(d.mn), pose = (C && C.ActivePose) || [];
    if (o === "kneel") return DPATH.kneels(pose);
    if (o === "furniture") return DPATH.onFours(pose);
    if (o === "attention") return DPATH.attentionPose(pose);
    return !DPATH.kneels(pose);
  }
  function drOrderCheck(d, now){
    const o = d.order;
    if (!o.did && drPoseDone(d, o.o)) o.did = now;
    if (!o.live && o.did && !o.ack && o.ackStage !== "hand") o.ack = "auto";   // (away: its program acknowledges, if that's sunk in)
    if (!(o.did && o.ack) && now < o.until) return;
    d.order = null;
    const by = o.by;
    if (o.did){
      dpGain(d.mn, d.type, o.id, o.live ? o.stage : "auto");
      if (o.ack === "yes") dpGain(d.mn, d.type, "acknowledge", o.ackStage);
      else if (o.ack === "auto") dpGain(d.mn, d.type, "acknowledge", "auto");
      else if (o.ack === "out") dpGain(d.mn, d.type, "acknowledge", "slip");
      boardAdd(d, "order");
      if (charFor(by)) tell(by, "🤖 "+droneLabel(d)+" "+DR_DID[o.o]+(o.ack === "yes" || o.ack === "auto" ? " and acknowledged." : o.ack === "out" ? ", and acknowledged out of protocol." : ", but never acknowledged it."));
      if (o.live && !o.ack) tell(d.mn, "🤖 Done, but not acknowledged. \"This unit acknowledges.\" next time.");
      else if (o.ack === "out") tell(d.mn, "🤖 Acknowledged out of protocol: \"this unit\", never I, me or my.");
    } else if (o.live){
      dpGain(d.mn, d.type, o.id, "slip"); boardAdd(d, "slip");
      tell(d.mn, "🤖 Fault: the order was "+o.o.toUpperCase()+", and you didn't.");
      if (charFor(by)) tell(by, "🤖 "+droneLabel(d)+" didn't "+o.o+". Logged as a fault.");
    } else if (charFor(by)) tell(by, "🤖 "+droneLabel(d)+"'s program hasn't got \""+o.o+"\" in it yet, and nobody's at the keyboard to do it.");
    saveLedger();
    dpRankCheck(d.mn, d.type);
  }

  // ── its own words, on shift (dpHeard, 11h-drone-path.js): an order acknowledged, a sync asked for, a slip ──
  function drHeard(d, text, type){
    const now = Date.now();
    if (d.order && !d.order.ack){
      const pr = DPATH.protocolOf(d.type, "acknowledge");
      if (pr && DPATH.heard(pr, text, { unit: d.unit })) d.order.ack = DPATH.inProtocol(text, dpRank(d.mn, d.type)) ? "yes" : "out";
    }
    if (/\bsync\w*\b/i.test(text)){
      const t = [...dronesNow().values()].find(x => x !== d && DPATH.unitCalled(text, x.unit));
      if (t){ drSyncAsk(d, t, d.mn, null); return; }
    }
    // a slip, out loud (never an emote, never out of character)
    if (type !== "Chat" || /^\s*[(\[]/.test(text) || !DPATH.firstPerson(text)) return;
    if (!(d.x && d.x.strict) && dpRank(d.mn, d.type) < DPATH.PROTOCOL_RANK){
      if (now - (d.slipWarnAt || 0) > DR.WARN_GAP){ d.slipWarnAt = now; tell(d.mn, "🤖 Slip: \"this unit\", never I, me or my. From "+DPATH.RANKS[DPATH.PROTOCOL_RANK]+" up, every slip reboots you (\"Reboots on a slip\" in your Companion makes it so now)."); }
      return;
    }
    if (d.reboot > now) return;
    if (d.job){ d.rebootDue = true; return; }   // (in the middle of somethin': it reboots once that's done)
    drReboot(d, "slip");
  }

  // ── REBOOT ──
  function drReboot(d, why, by){
    const now = Date.now();
    d.reboots = (d.reboots || []).filter(t => now - t < DR.OOO_WIN);
    if (!by){
      d.reboots.push(now);
      if (d.reboots.length >= DR.OOO_AFTER){ d.reboots = []; drOut(d, DR.OOO_AUTO_MIN, 0, "reboots"); return "out"; }
    }
    const again = !by && d.reboots.filter(t => now - t < DR.REBOOT_GAP).length >= 2, ms = again ? DR.REBOOT2_MS : DR.REBOOT_MS;
    if (d.sync) drSyncEnd(d, "reboot");
    if (d.job) droneEndJob(d, true);
    d.order = null; d.reboot = now + ms;
    if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "reboot", ms, again, by: by ? plainName(by) : "" }, d.mn));
    if (!by){ try { dpGain(d.mn, d.type, "speech", "slip"); boardAdd(d, "reboot"); } catch(e){ warn("drone reboot:", e); } }
    try { bondNote(d, "bond.reboot"); } catch(e){ /* fine */ }   // (its bonded mate notices, 11k-drone-pairs.js)
    audit(by || d.mn, "DRONE_REBOOT", d.mn+" "+(why || "")+" "+(ms / 1000)+"s");
    saveLedger();
    return "reboot";
  }

  // ── CHARGING ──
  function drChargeTell(d, force){
    if (!hasCompanion(d.mn)) return;
    const pct = Math.round(d.charge), b = Math.floor(pct / 10), on = !!(d.job && d.job.kind === "charge" && d.job.step === "on");
    if (!force && b === d.chargeSent) return;
    d.chargeSent = b;
    enqueue(makeMsg("drone", { do: "charge", pct, on }, d.mn));
  }
  // the nearest free charging spot (?spot set charging-1), else its own post
  function drChargeSpot(d){
    const names = Object.keys((L && L.spots) || {}).filter(n => /^charg/.test(n));
    const busy = new Set([...dronesNow().values()].filter(x => x !== d && x.job && x.job.kind === "charge").map(x => x.job.spot));
    const p = posOf(d.mn);
    const free = names.filter(n => !busy.has(n)).map(n => ({ name: n, spot: spotFor(n) })).filter(x => x.spot).sort((a, b) => droneDist(a.spot, p) - droneDist(b.spot, p));
    if (free.length) return free[0];
    const post = d.post || dronePostOf(d.type);
    return post && post.pt ? { name: "post", spot: post.spot || post.pt } : null;
  }
  function drChargeStart(d, now, by){
    if (d.type === "nugget" && !d.cased) return false;   // (a nugget charges in its case)
    const c = d.type === "nugget" ? null : drChargeSpot(d), pt = c ? droneNear(c.spot) : null;
    d.job = { kind: "charge", free: true, step: "walk", at: now, leg: now, next: 0, spot: c ? c.name : "", pt, by: by || 0 };
    droneBusy(d.mn, true);
    droneSay(d.mn, "charge.go", { k: String(Math.round(d.charge)) });
    if (!pt || droneDist(posOf(d.mn), pt) <= 1) drChargeOn(d, now);
    else lead(d.mn, pt, false, "to charge");
    try { drHandover(d); } catch(e){ warn("drone handover:", e); }
    audit(by || d.mn, "DRONE_CHARGE", d.mn+" "+Math.round(d.charge)+"%");
    return true;
  }
  function drChargeOn(d, now){ const j = d.job; j.step = "on"; j.next = now + DR.STEP_MS; droneSay(d.mn, "charge.start"); drChargeTell(d, true); }

  // ── OUT OF ORDER ──
  function drOut(d, mins, by, why){
    const now = Date.now(), m = Math.max(1, Math.min(DR.OOO_MAX, Math.round(Number(mins)) || DR.OOO_MIN));
    if (d.sync) drSyncEnd(d, "out");
    if (d.job) droneEndJob(d, true);
    d.order = null; d.reboot = 0;
    d.ooo = { until: now + m * 60000, by: by || 0, why: why || "" };
    if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "ooo", on: true, until: d.ooo.until, mins: m, by: by ? plainName(by) : "the farm", why: why || "" }, d.mn));
    later(() => { if (dronesNow().get(d.mn) === d && d.ooo && charFor(d.mn) && onMap(d.mn)) emote(DPATH.pathLine("ooo", { n: plainName(d.mn), u: droneUnitName(d.unit), t: by ? plainName(by) : "the farm girl" }), d.mn); }, 1500);
    audit(by || CFG.BOT_MEMBER, "DRONE_OOO", d.mn+" "+m+"m "+(why || ""));
    saveLedger();
    return m;
  }
  function drFix(d, by){
    if (!d.ooo) return false;
    d.ooo = null;
    if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "ooo", on: false, by: by ? plainName(by) : "" }, d.mn));
    audit(by || CFG.BOT_MEMBER, "DRONE_FIXED", String(d.mn));
    return true;
  }

  // ── THE BOARD ──
  const BOARD_PTS = { job: 2, use: 2, insp: 5, order: 1, sync: 1, slip: -2, reboot: -3 };
  const boardDayKey = () => { const t = new Date(); return t.getFullYear()+"-"+(t.getMonth() + 1)+"-"+t.getDate(); };
  function boardOf(){ const k = boardDayKey(); if (!L.droneBoard || L.droneBoard.day !== k) L.droneBoard = { day: k, u: {}, first: 0, named: 0, top: 0 }; return L.droneBoard; }
  function boardAdd(d, what, n){
    if (!d || !d.mn || !BOARD_PTS.hasOwnProperty(what)) return;
    const B = boardOf(), k = n == null ? 1 : Number(n) || 0;
    const u = B.u[d.mn] = B.u[d.mn] || { unit: d.unit, kind: d.type, pts: 0, c: {} };
    u.unit = d.unit; u.kind = d.type; u.c[what] = (u.c[what] || 0) + k; u.pts += BOARD_PTS[what] * k;
    if (!B.first) B.first = Date.now();
  }
  const boardTally = (u) => [["job", "jobs"], ["use", "uses"], ["insp", "inspections passed"], ["order", "orders obeyed"]].filter(([k]) => u.c[k])
    .map(([k, w]) => u.c[k]+" "+(u.c[k] === 1 ? w.replace(/s( passed| obeyed)?$/, "$1") : w)).join(", ") || "on shift and on its best behaviour";
  // every 5 seconds (droneTick): two hours since the last, two or more on the board: the Unit of the shift
  function drBoardTick(now){
    const B = boardOf();
    if (!B.first || now - Math.max(B.first, B.named || 0) < DR.BOARD_MS) return false;
    const rows = Object.entries(B.u).filter(([, u]) => u.pts > 0).sort((a, b) => b[1].pts - a[1].pts);
    B.named = now;
    if (rows.length < 2) return false;
    const mn = Number(rows[0][0]), u = rows[0][1];
    B.top = mn;
    const p = dpOf(mn, true); if (p) p.stars = (p.stars || 0) + 1;
    if (charFor(mn) && onMap(mn) && inRoom()) emote(DPATH.pathLine("board", { n: plainName(mn), u: droneUnitName(u.unit), f: kindLabel(u.kind), c: boardTally(u) }), mn);
    const d = dronesNow().get(mn);
    if (d && hasCompanion(mn)){ later(() => droneSay(mn, "board.top"), 3000); enqueue(makeMsg("drone", { do: "star", until: now + DR.BOARD_MS }, mn)); }
    log("Drone board: Unit of the shift "+droneUnitName(u.unit)+" ("+plainName(mn)+"), "+u.pts+" points");
    audit(CFG.BOT_MEMBER, "DRONE_STAR", mn+" "+u.pts);
    saveLedger();
    return true;
  }
  function drBoardCmd(R){
    const B = boardOf(), rows = Object.entries(B.u).sort((a, b) => b[1].pts - a[1].pts).slice(0, 10);
    if (!rows.length) return R("🤖 The drone board's clean today. Every job, use, order obeyed and inspection passed goes on it; faults and reboots come off it. Every two hours the top one's named Unit of the shift.");
    R("🤖 The drone board, today:\n"+rows.map(([mn, u], i) => "  "+(i + 1)+". "+droneUnitName(u.unit)+" ("+plainName(Number(mn))+", "+kindLabel(u.kind)+"): "+u.pts+" · "+boardTally(u)+
      (u.c.slip ? ", "+u.c.slip+" fault"+(u.c.slip === 1 ? "" : "s") : "")+(u.c.reboot ? ", "+u.c.reboot+" reboot"+(u.c.reboot === 1 ? "" : "s") : "")+(Number(mn) === B.top ? " ★" : "")).join("\n")+
      "\nEvery two hours, with two or more on it, the top one's named Unit of the shift.");
  }

  // ── SYNC ──
  const syncOk = (x, now) => !!(x && charFor(x.mn) && onMap(x.mn) && hasCompanion(x.mn) && !x.job && !x.prog && !drHeld(x, now) && x.type !== "nugget");
  // d wants a sync with t; by: d itself (a drone askin'), or a keyholder of both
  function drSyncAsk(d, t, by, R){
    R = R || (() => {});
    const now = Date.now();
    if (!syncOk(d, now) || !syncOk(t, now)) return R("🤖 Both have to be free, on the map and out of any case to sync, sugar.");
    const asks = state.droneSyncAsks || (state.droneSyncAsks = new Map()), back = asks.get(t.mn);
    const accepted = back && back.t === d.mn && now - back.at < DR.SYNC_ASK_MS;
    if (by === d.mn && !accepted && now - dpOwnSpoke(t.mn) < DP_LIVE_MS){
      // (the other's at the keyboard: it asks back, or it doesn't)
      if (asks.get(d.mn) && asks.get(d.mn).t === t.mn && now - asks.get(d.mn).at < DR.SYNC_ASK_MS) return R("🤖 Already asked. "+droneUnitName(t.unit)+" has till the two minutes are up.");
      asks.set(d.mn, { t: t.mn, at: now });
      droneSay(d.mn, "sync.ask", { t: droneUnitName(t.unit) });
      tell(t.mn, "🤖 "+droneUnitName(d.unit)+" asks to sync with you: ?drone sync "+d.unit+", the ⇄ by it on your screen, or say \"sync, "+droneUnitName(d.unit)+"\" within two minutes.");
      return R("🤖 Asked. "+droneUnitName(t.unit)+" is at the keyboard: it has two minutes to ask you back.");
    }
    asks.delete(d.mn); asks.delete(t.mn);
    const a = accepted ? t : d, b = a === d ? t : d;   // (whoever asked first leads)
    drSyncStart(a, b, by);
    return R("🤖 Synced: "+droneUnitName(a.unit)+" leads, "+droneUnitName(b.unit)+" follows, five minutes.");
  }
  function drSyncStart(a, b, by){
    const now = Date.now(), until = now + DR.SYNC_MS;
    a.sync = { with: b.mn, lead: true, until, beatAt: now + 40000, i: 0 };
    b.sync = { with: a.mn, lead: false, until };
    for (const [x, y] of [[a, b], [b, a]]) enqueue(makeMsg("drone", { do: "sync", with: y.mn, unit: y.unit, lead: x === a, until }, x.mn));
    const sp = spotBeside(a.mn); if (sp && droneDist(posOf(b.mn), posOf(a.mn)) > 1) lead(b.mn, sp, false, "to sync with "+droneUnitName(a.unit));
    later(() => { if (a.sync && a.sync.with === b.mn) droneSay(a.mn, "sync.on", { t: droneUnitName(b.unit) }); }, 1500);
    boardAdd(a, "sync"); boardAdd(b, "sync");
    audit(by || a.mn, "DRONE_SYNC", a.mn+" "+b.mn);
  }
  function drSyncCheck(d, now){
    const s = d.sync;
    if (!s.lead){ if (now >= s.until) d.sync = null; return; }   // (the leader keeps the time)
    const o = dronesNow().get(s.with);
    if (now >= s.until || !o || !o.sync || o.sync.with !== d.mn || !charFor(o.mn) || !charFor(d.mn)){ drSyncEnd(d, "done"); return; }
    if (now >= s.beatAt){
      s.beatAt = now + droneRand([DR.SYNC_BEAT_S[0] / 60, DR.SYNC_BEAT_S[1] / 60]); s.i++;
      const w = s.i % 2 ? o : d, other = w === d ? o : d;
      droneSay(w.mn, "sync.beat", { t: droneUnitName(other.unit) });
    }
  }
  function drSyncEnd(d, why){
    const s = d.sync; if (!s) return;
    const o = dronesNow().get(s.with), lead = s.lead ? d : o, foll = s.lead ? o : d;
    d.sync = null; if (o && o.sync && o.sync.with === d.mn) o.sync = null;
    for (const x of [d, o]) if (x && hasCompanion(x.mn)) enqueue(makeMsg("drone", { do: "sync", off: true }, x.mn));
    if (why === "done" && lead && charFor(lead.mn)) droneSay(lead.mn, "sync.off", { t: droneUnitName((foll && foll.unit) || "00") });
  }
  // ?drone sync <unit> · ?drone sync <one> <other> · ?drone sync off
  function drSyncCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean), me = dronesNow().get(sender);
    if (/^(off|stop|end)$/i.test(a[0] || "")){
      const d = a.length > 1 ? dpFind(a.slice(1).join(" ")) : me;
      if (!d || !d.sync) return R("🤖 "+(d && d !== me ? droneLabel(d)+" isn't" : "You're not")+" synced, sugar.");
      if (d.mn !== sender && d.sync.with !== sender && !canReleaseDrone(sender, d.mn)) return R("🤖 Only the pair, a proprietor, or its keyholders can end that sync.");
      drSyncEnd(d, "off");
      return R("🤖 Sync ended.");
    }
    if (!a.length) return R("🤖 ?drone sync <unit>: you and that drone, side by side and in step for five minutes: one leads, the other's body follows its poses. If it's at the keyboard it has to ask you back. A proprietor, or a keyholder of both: ?drone sync <one> <other>. ?drone sync off ends it.");
    if (a.length >= 2 && (!me || /^#?\d{1,4}$/.test(a[0]) && /^#?\d{1,4}$/.test(a[1]))){
      const x = dpFind(a[0]), y = dpFind(a.slice(1).join(" "));
      if (!x || !y || x === y) return R("🤖 Two drones on shift, sugar: ?drone sync <one> <other> (unit numbers or names).");
      if (!(canReleaseDrone(sender, x.mn) && canReleaseDrone(sender, y.mn))) return R("🤖 Only a proprietor, or a keyholder of both, can sync two drones.");
      return drSyncAsk(x, y, sender, R);
    }
    if (!me) return R("🤖 You're not on shift, sugar. A keyholder of two drones: ?drone sync <one> <other>.");
    const t = dpFind(a.join(" "));
    if (!t || t === me) return R("🤖 That's not another drone on shift, sugar. ?drones shows who is.");
    drSyncAsk(me, t, sender, R);
  }

  // ── SENIORS INSPECT JUNIORS ──
  function drSeniorTick(d, now){
    if (!d.seniorNext){ d.seniorNext = now + droneRand(DR.SENIOR_FIRST_MIN); return false; }
    if (now < d.seniorNext) return false;
    d.seniorNext = now + droneRand(DR.SENIOR_MIN);
    const r = dpRank(d.mn, d.type);
    if (r < DPATH.PROTOCOL_RANK || now - (d.since || now) < DR.SENIOR_SHIFT_MIN * 60000 || now - (d.quietAt || 0) < DR.SENIOR_IDLE_MIN * 60000) return false;
    if (dsParked(d, now) || quietNow(d.mn)) return false;
    const J = [...dronesNow().values()].filter(x => x !== d && !x.job && !x.prog && charFor(x.mn) && onMap(x.mn) && hasCompanion(x.mn) && !quietNow(x.mn) && !drHeld(x, now) && !dsParked(x, now) &&
      dpRank(x.mn, x.type) < r && now - (x.juniorAt || 0) > DR.JUNIOR_GAP);
    if (!J.length) return false;
    const same = J.filter(x => x.type === d.type);   // (its own kind first: it knows those protocols best)
    const t = byNear(d, (same.length ? same : J).map(x => x.mn)).map(mn => dronesNow().get(mn))[0], b = spotBeside(t.mn);
    if (!b) return false;
    t.juniorAt = now;
    t.job = { kind: "waiting", free: true, by: d.mn, at: now }; droneBusy(t.mn, true);
    d.job = { kind: "inspecting", free: true, t: t.mn, step: "walk", at: now, leg: now };
    droneBusy(d.mn, true);
    droneSay(d.mn, "senior.go", { t: droneUnitName(t.unit) });
    later(() => { if (t.job && t.job.kind === "waiting") droneSay(t.mn, "senior.wait", { t: droneUnitName(d.unit) }); }, 4000);
    lead(d.mn, b, false, "to inspect a junior");
    audit(d.mn, "DRONE_SENIOR", String(t.mn));
    return true;
  }
  // its junior's inspection's over (inspectEnd, 11h-drone-path.js): the senior collects what's owed, or goes back to work
  function seniorAfter(t, j, owed, full){
    const sd = dronesNow().get(j.senior);
    if (!sd || !sd.job || sd.job.kind !== "inspecting" || sd.job.t !== t.mn) return;
    const mode = corrMode(t.mn);
    let ok = owed > 0 && full && mode !== "off" && !corrLocked(t.mn) && charFor(sd.mn) && hasCompanion(sd.mn);
    if (ok){ try { ok = setsToday(trainOf(t.mn, true)) < TRAIN.SETS_PER_DAY; } catch(e){ ok = false; } }
    if (ok){
      const n = Math.min(owed, DPATH.CORRECT_MAX[mode]);
      sd.job = { kind: "collect", free: true, t: t.mn, at: Date.now() };
      droneSay(sd.mn, "senior.collect", { t: droneUnitName(t.unit), k: countCap(n) });
      later(() => {
        if (dronesNow().get(sd.mn) !== sd || !sd.job || sd.job.kind !== "collect") return;
        if (dronesNow().get(t.mn) !== t || t.job || !charFor(t.mn)){ droneEndJob(sd, true); return; }
        sd.job = null;
        correctStart(t, sd.mn, n, sd, mode);   // (11h-drone-path.js: the senior's own hand; its Companion lands them)
      }, 4000);
      return;
    }
    droneSay(sd.mn, owed ? "senior.fault" : "senior.pass", { t: droneUnitName(t.unit), k: String(owed) });
    droneEndJob(sd, true);
  }

  // ── HANDOVER ──
  // a drone just clocked in where one of its kind's already workin' (droneFrom, 11b-drones.js)
  function drHandoverIn(d){
    if (d.type === "nugget") return false;
    const now = Date.now();
    const v = [...dronesNow().values()].filter(x => x !== d && x.type === d.type && charFor(x.mn) && onMap(x.mn) && hasCompanion(x.mn) && !x.job && !drHeld(x, now))
      .sort((a, b) => (a.since || now) - (b.since || now))[0];
    if (!v) return false;
    later(() => {
      if (dronesNow().get(v.mn) !== v || dronesNow().get(d.mn) !== d || v.job) return;
      droneSay(v.mn, "hand.brief", { t: droneUnitName(d.unit) });
      later(() => { if (dronesNow().get(d.mn) === d){ droneSay(d.mn, "hand.ack", { t: droneUnitName(v.unit) }); dpAdd(d.mn, d.type, ["acknowledge", "report"], 0.5); } }, 9000);
    }, 12000);
    return true;
  }
  // goin' to charge: its post to another of its kind
  function drHandover(d){
    if (d.type === "nugget") return false;
    const now = Date.now();
    const o = [...dronesNow().values()].find(x => x !== d && x.type === d.type && charFor(x.mn) && onMap(x.mn) && hasCompanion(x.mn) && !x.job && !drHeld(x, now));
    if (!o) return false;
    later(() => droneSay(d.mn, "hand.give", { t: droneUnitName(o.unit) }), 3000);
    later(() => { if (dronesNow().get(o.mn) === o && !o.job) droneSay(o.mn, "hand.take", { t: droneUnitName(d.unit) }); }, 9000);
    return true;
  }

  // ── ?drone reboot|charge|out|fix <who> ──
  function drWho(sender, args, R, what, self, selfNo){
    const a = (args || []).map(String).filter(Boolean);
    const d = a.length ? dpFind(a.join(" ")) : (self ? dronesNow().get(sender) : null);
    if (!d){ R("🤖 That's not a drone on shift, sugar. ?drones shows who is."); return null; }
    if (d.mn === sender && !self && selfNo){ R(selfNo); return null; }
    if (!(d.mn === sender && self) && !canReleaseDrone(sender, d.mn)){ R("🤖 Only a proprietor, or "+plainName(d.mn)+"'s own owner or lovers, can "+what+" that drone."); return null; }
    if (!hasCompanion(d.mn)){ R("🤖 "+droneLabel(d)+"'s Companion isn't answerin' just now, sugar."); return null; }
    return d;
  }
  function drRebootCmd(sender, args, R){
    const d = drWho(sender, args, R, "reboot", false, "🤖 Not your own, sugar: say I or me out loud on shift and you'll get one."); if (!d) return;
    if (d.job && (d.job.kind === "inspect" || d.job.kind === "correct")) return R("🤖 "+droneLabel(d)+" is bein' "+(d.job.kind === "inspect" ? "inspected" : "corrected")+" right now. After.");
    drReboot(d, "keyholder", sender);
    R("🤖 Rebootin' "+droneLabel(d)+": thirty seconds of nothin' but the reboot bar.");
  }
  function drChargeCmd(sender, args, R){
    const d = drWho(sender, args, R, "send to charge", true); if (!d) return;
    if (d.job){ if (d.job.kind === "charge") return R("🤖 "+droneLabel(d)+" is already on the charger: "+Math.round(d.charge)+"%."); return R("🤖 "+droneLabel(d)+" is busy right now, sugar. Try again when it's done."); }
    if (drHeld(d)) return R("🤖 "+droneLabel(d)+" is "+(drStatus(d) || "held")+" right now, sugar.");
    if (d.type === "nugget" && !d.cased) return R("🤖 A nugget charges in its case, sugar, and "+droneLabel(d)+" isn't in it yet.");
    if (d.charge >= 95) return R("🤖 "+droneLabel(d)+" is charged: "+Math.round(d.charge)+"%.");
    drChargeStart(d, Date.now(), sender);
    R("🤖 "+droneLabel(d)+" goes to charge from "+Math.round(d.charge)+"%."+(Object.keys((L && L.spots) || {}).some(n => /^charg/.test(n)) ? "" : " (No charging spot's marked, so it charges at its own post: ?spot set charging-1 marks one where you stand.)"));
  }
  function drOutCmd(sender, args, R){
    const a = (args || []).map(String).filter(Boolean);
    const mins = a.length > 1 && /^\d{1,3}$/.test(a[a.length - 1]) ? Number(a.pop()) : 0;
    if (!a.length) return R("🤖 ?drone out <who> [minutes]: hangs an OUT OF ORDER sign on a drone: no work, no talkin' but to say so, left where it stands. "+DR.OOO_MIN+" minutes unless you say, "+DR.OOO_MAX+" at most. ?drone fix <who> takes it down.");
    const d = drWho(sender, a, R, "hang a sign on", false, "🤖 Not on yourself, sugar. Somebody who holds your key does that."); if (!d) return;
    const m = drOut(d, mins || DR.OOO_MIN, sender, "keyholder");
    R("🤖 "+droneLabel(d)+" is out of order for "+m+" minute"+(m === 1 ? "" : "s")+". ?drone fix "+d.unit+" takes the sign down sooner.");
  }
  function drFixCmd(sender, args, R){
    const d = drWho(sender, args, R, "fix", false, "🤖 Not your own sign, sugar. Somebody who holds your key takes it down."); if (!d) return;
    if (!d.ooo) return R("🤖 "+droneLabel(d)+" isn't out of order, sugar.");
    drFix(d, sender);
    R("🤖 The sign comes off "+droneLabel(d)+". Back in order.");
  }
  if (W.__FARMHAND_TEST__) W.__droutine = { DR, DR_KINDS, drHeld, drStatus, drPre, drTick, drJobStep, drOrderHeard, drOrder, drOrderCheck, drHeard, drReboot, drChargeStart, drChargeSpot, drOut, drFix,
    boardOf, boardAdd, boardTally, drBoardTick, drBoardCmd, drSyncAsk, drSyncStart, drSyncCheck, drSyncEnd, drSyncCmd, drSeniorTick, seniorAfter, drHandoverIn, drHandover, drRebootCmd, drChargeCmd, drOutCmd, drFixCmd };
