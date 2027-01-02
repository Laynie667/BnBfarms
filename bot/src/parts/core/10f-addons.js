  /* WHAT'S IN THIS FILE (10f-addons.js)
     Add-on support. Separate userscripts on the bot's PC (glory stalls, barn life, pregnancy…) plug in
     here with window.Farmhand.register({...}). They get their own ?commands, their own saved data, the
     heartbeat, game events, yes/no asks, and a "Farm extras" tab in everyone's Companion. The farm's own
     rules (limits, cooldowns, never silent, ?safe) still apply to them. One add-on breakin' never stops
     the bot: every call into an add-on is wrapped, and its errors are logged with its name.
  */
  /* ───────────── ADD-ONS ───────────── */

  const ADDONS = new Map();       // name → the add-on's definition
  const ADDON_CMDS = new Map();   // command word → { addon, def }
  const addonAsks = new Map();    // member → { addon, cb, at }  (yes/no questions an add-on asked)
  const ADDON_NAME = /^[a-z][a-z0-9-]{1,23}$/;
  const RANKS = { anyone:0, staff:1, herdmaster:2, proprietor:3 };
  const ANON_STUD = -1;           // "somebody" for add-on scenes with no real stud (shows as a stranger)

  // staff performance points, shared by add-ons (glory stalls boost herd leaders, shift tasks, inspections…)
  // kept per week and in total; the leaderboard add-on shows them
  function staffPoints(mn, n, why){
    if (!mn || mn < 0) return;
    const S = L.staffScore = L.staffScore || {}, wk = weekKey();
    const x = S[mn] = S[mn] || { week: wk, pts: 0, total: 0, why: {} };
    if (x.week !== wk){ x.week = wk; x.pts = 0; x.why = {}; }
    x.pts += n; x.total += n; if (why) x.why[why] = (x.why[why]||0) + n;
    saveLedger();
  }

  function addonVisible(a, mn){ return !a.only || a.only.includes(mn); }
  function rankOf(mn){ return isProprietor(mn) ? 3 : isHerdmaster(mn) ? 2 : isStaff(mn) ? 1 : 0; }
  // each add-on keeps its saved data in L.mods.<name>; it lives in the bot's ledger and survives restarts
  function addonData(name){ L.mods = L.mods || {}; return (L.mods[name] = L.mods[name] || {}); }
  function addonCall(a, what, fn, ...args){
    try { return fn(...args); }
    catch(e){ warn("add-on "+a.name+" ("+what+"):", e); a.errors = (a.errors||0) + 1; a.lastError = String(e && e.message || e).slice(0,200); return undefined; }
  }
  // tell every add-on about a game event
  function addonsEmit(hook, ...args){
    if (hook === "bred") try { titheBred(args[0], args[1], args[2]); } catch(e){ warn("tithe:", e); }
    if (hook === "bred") try { shotTrigger(args[1], "bred"); } catch(e){ warn("bred trigger:", e); }   // an injector that answers a breedin' (10ur-shots-more.js)
    if (hook === "safe") try { kryptoEnd(args[0], "safe"); } catch(e){ warn("kryptonite safe:", e); }   // the size-stealin' potions (10ul-tithes.js)
    if (hook === "safe") try { trainSafe(args[0]); } catch(e){ warn("lesson safe:", e); }   // no lesson goes on (11c-training.js)
    if (hook === "safe") try { dpSafe(args[0]); } catch(e){ warn("drone path safe:", e); }   // no inspection or correction goes on (11h-drone-path.js)
    for (const a of ADDONS.values()) if (a.on && typeof a.on[hook] === "function" && a.enabled !== false) addonCall(a, hook, a.on[hook], ...args);
  }
  // ask the add-ons somethin': the first that answers (anythin' but nothin') has it (batch 4: a drone's quiet stretch)
  function addonsAsk(hook, ...args){
    for (const a of ADDONS.values()) if (a.on && typeof a.on[hook] === "function" && a.enabled !== false){ const r = addonCall(a, hook, a.on[hook], ...args); if (r) return r; }
    return null;
  }

  // where somebody's standin', and what's there
  function posOf(mn){ const C = charFor(mn); return C && C.MapData && C.MapData.Pos ? { X:C.MapData.Pos.X, Y:C.MapData.Pos.Y } : null; }
  function onSpot(mn, name, reach){
    const p = posOf(mn), s = L.spots && L.spots[name];
    if (!p || !s) return false;
    return Math.max(Math.abs(p.X - s.X), Math.abs(p.Y - s.Y)) <= (reach || 0);
  }
  function whoOnSpot(name, reach){ return (W.ChatRoomCharacter||[]).map(c => c.MemberNumber).filter(m => m !== CFG.BOT_MEMBER && onSpot(m, name, reach)); }
  function zonesOf(mn){
    zonesLedger(); const p = posOf(mn);
    return p ? Object.entries(L.zones).filter(([, z]) => z.a && z.b && inZone(z, p)).map(([n, z]) => ({ name:n, group:z.group })) : [];
  }
  function inZoneNamed(mn, name){ return zonesOf(mn).some(z => z.name === name || z.group === name); }

  // a line only this person sees, shown like a room emote or chat line wherever they are on the map:
  // the Companion puts it in their chat; without it, it's an out-of-character whisper (the map lets those through)
  function privateLine(mn, text, kind, urgent){
    noteLine(mn, text);   // for ?meh / ?more (10q-feedback.js)
    const line = (kind === "emote" ? "*" : "") + String(wordsFor(mn, text));
    if (hasCompanion(mn)) { enqueue(makeMsg("roomline", { text: line, kind: kind === "emote" ? "emote" : "chat" }, mn), urgent); return; }
    const ooc = mapRoom();
    for (const c of splitMessage(line, 900)) enqueue({ Content: ooc ? "("+c.replace(/\(/g, "[").replace(/\)/g, "]") : c, Type:"Whisper", Target: mn }, urgent);
  }

  // add-ons can nudge production: rates: { milk(mn), semen(mn) } return a multiplier (1 = no change).
  // All of them multiply together, kept between 0.25× and 3× so one add-on can't break the farm's numbers.
  function addonRateX(mn, kind){
    let x = 1;
    for (const a of ADDONS.values()){
      if (a.enabled === false || !a.rates || typeof a.rates[kind] !== "function") continue;
      const v = Number(addonCall(a, "rates."+kind, a.rates[kind], mn));
      if (v > 0 && isFinite(v)) x *= v;
    }
    return Math.max(0.25, Math.min(3, x));
  }

  // add-ons can write the farm's lines: lines: { pump(info), echo(info), stallMilk(info), … } return a line
  // (or nothin' to keep the bot's own). info: { mn, name, level, gear, ml, full (0–1), degrade, praise }
  function addonLine(kind, info){
    for (const a of ADDONS.values()){
      if (a.enabled === false || !a.lines || typeof a.lines[kind] !== "function") continue;
      const v = addonCall(a, "lines."+kind, a.lines[kind], info);
      if (typeof v === "string" && v.trim()) return fitTo(info && info.mn, v.slice(0, 900));   // fitted to whoever it's about
    }
    return null;
  }
  function lineInfo(mn, extra){
    const r = rec(mn) || {}, p = prodOf(mn);
    return Object.assign({ mn, name: plainName(mn), full: p && makesMilk(mn) ? Math.min(1, p.milk / Math.max(1, milkCap(mn))) : 0,
                           degrade: !!r.degradeMe, praise: !!r.praiseMe, species: speciesKey(mn) }, extra || {});
  }

  // a game activity, read the same way onActivity reads it: { act, src, tgt, focus }
  function activityInfo(data){
    const dict = Array.isArray(data && data.Dictionary) ? data.Dictionary : [];
    const pk = k => { const e = dict.find(d => d && d[k] !== undefined); return e ? e[k] : undefined; };
    let src = pk("SourceCharacter"), tgt = pk("TargetCharacter");
    if (typeof src !== "number") src = data.Sender;
    if (typeof tgt !== "number"){ const old = dict.find(d => d && d.Tag === "TargetCharacter"); tgt = old ? old.MemberNumber : src; }
    return { act: String(pk("ActivityName") || (String(data.Content||"").match(/-([A-Za-z_]+)$/)||[])[1] || ""),
             src, tgt, focus: String(pk("FocusGroupName") || String(data.Content||"").split("-")[1] || "") };
  }

  // what add-ons get to use. Kept small on purpose: anything risky (keys, roles, the ledger as a whole)
  // stays in the bot.
  // a line an add-on says about somebody, fitted to the body they've got (10y9d-body-fit.js): a word for a part they
  // lack is swapped for one they have, and a {tag} on the front never shows. Every add-on gets this, old ones too.
  // A tag anywhere in the line (an add-on puttin' "🔥 " in front of a fitted line, or joinin' fitted pieces) means it was
  // written or fitted for the body already: the tags come off and nothin' is swapped.
  const ANY_TAG = /\{(?:nv|nc|nt|fu|fb|nb|ok|np|nn|v|c|t|f|m)\}/g;
  const untag = (t) => String(t).replace(ANY_TAG, "");
  const fitTo = (mn, t) => {
    const s = String(t);
    if (s.search(ANY_TAG) >= 0 || !(mn && typeof mn === "number" && mn > 0)) return untag(s);
    return bodyWords(mn, s);
  };
  // THE FARM'S TRANCE (Nov 25, Conditioning 2.0; Laynie: LSCG's hypnosis at the core, with ECHS's feel).
  // LSCG's own player-to-player command, sent the way an LSCG player's game sends it (LSCG utils.ts sendLSCGCommandBeep):
  // a hidden beep of the "Leash" kind, so it isn't held to friends only. Their LSCG checks it like any other: the farm has
  // to be in the room with item permission, and for suggestions, be the one who put them under. (The bot runs no LSCG;
  // its extension API has no "plant a suggestion" yet, and Laynie will ask Little Sera for one.)
  function lscgCommand(mn, name, args, ver){
    if (!(mn > 0) || mn === CFG.BOT_MEMBER || !charFor(mn)) return false;
    send("AccountBeep", { MemberNumber: mn, BeepType: "Leash", IsSecret: true, Message: { IsLSCG: true, type: "command", reply: false, settings: null, target: mn,
      version: String(ver || "0.9.9").slice(0, 16), command: { name: String(name), args: JSON.parse(JSON.stringify(args || [])) } } });
    return true;
  }
  // what their Companion says about their LSCG and the farm's trance (extension/src/trance.js): told to the add-ons
  const strs = (v, n, len) => (Array.isArray(v) ? v.filter(x => typeof x === "string").slice(0, n).map(x => x.slice(0, len)) : []);
  function hypnoStateFrom(mn, m){
    const s = { at: Date.now(), lscg: m.lscg === true, ver: String(m.ver || "").slice(0, 16), on: m.on === true, sugg: m.sugg === true, needHyp: m.needHyp !== false,
      mins: Math.max(0, Math.min(1440, Number(m.mins) || 0)), beats: m.beats === true, scopes: strs(m.scopes, 8, 20), under: m.under === true, ours: m.ours === true,
      farmBeats: m.farmBeats === true, planted: strs(m.planted, 100, 60), pullOff: m.pullOff === true, slipsOff: m.slipsOff === true,
      // (Dec 8) how often the farm may take them down by itself, wait for a lull in their talkin', and Not now (10uj-echs.js hypnoHold)
      often: ["never", "rarely", "sometimes", "often"].includes(m.often) ? m.often : "", lull: m.lull !== false,
      snooze: Math.max(0, Math.min(Date.now() + 24 * 3600000, Number(m.snooze) || 0)) };
    (state.hypnoState = state.hypnoState || new Map()).set(mn, s);
    { const r = rec(mn); if (r){ r.hypOften = s.often; r.hypLull = s.lull; r.hypSnooze = s.snooze; } }   // (kept, for when their Companion hasn't said yet this visit)
    addonsEmit("hypnoState", mn, Object.assign({}, s));
  }
  // one of the farm's own LSCG instructions (part 2) their game is carryin' out that needs the farm: "stall" walks them to
  // a free milkin' stall. Told to the add-ons (Conditioning does it).
  // the farm's visor (Nov 25, the Companion's visor.js): a crafter's tuning to keep, a wearer askin' for one, or a visor
  // session finished. Told to the add-ons (Conditioning).
  function visorFrom(mn, m){
    const code = String(m.code || "").toLowerCase(); if (!/^[a-z0-9]{6,12}$/.test(code)) return;
    const d = { do: m.type === "visorKeep" ? "keep" : m.type === "visorAsk" ? "ask" : m.type === "visorPlant" ? "plant" : "done", code };
    // (Dec 1: "plant" brings the tuning along, so the crafter's suggestions in it are the ones the code proves)
    if (d.do === "keep" || d.do === "plant"){ let s = ""; try { s = JSON.stringify(m.t || null); } catch(e){ return; } if (!s || s.length > 12000) return; d.t = JSON.parse(s); }
    if (d.do === "done" || d.do === "plant"){ d.level = ["fun", "deep", "nhl"].includes(m.level) ? m.level : "fun"; d.session = String(m.session || "").slice(0, 60); }
    addonsEmit("visor", mn, d);
  }
  function hypnoDoFrom(mn, m){
    const what = String(m.what || "").slice(0, 20); if (!/^(stall)$/.test(what)) return;
    addonsEmit("hypnoDo", mn, { what, by: Number(m.by) || 0 });
  }
  function hypnoEventFrom(mn, m){
    const ev = String(m.ev || "").slice(0, 20); if (!ev) return;
    if (ev === "fired" && /^train:/.test(String(m.id || ""))){ try { trainFired(mn, { id: String(m.id).slice(0, 60), resisted: m.resisted === true }); } catch(e){ warn("lesson fired:", e); } return; }   // a second-nature cue (11c-training.js)
    if (ev === "fired" && /^drone:/.test(String(m.id || ""))){ try { dpFired(mn, { id: String(m.id).slice(0, 60), resisted: m.resisted === true }); } catch(e){ warn("drone number fired:", e); } return; }   // its unit number, off shift (11h-drone-path.js)
    addonsEmit("hypnoEvent", mn, { ev, method: String(m.method || "").slice(0, 12), by: Number(m.by) || 0, ids: strs(m.ids, 100, 60), found: strs(m.found, 100, 60),
      name: String(m.name || "").slice(0, 80), id: String(m.id || "").slice(0, 60), resisted: m.resisted === true, via: String(m.via || "").slice(0, 10), why: String(m.why || "").slice(0, 160) });
  }
  function addonApi(a){
    return Object.freeze({
      version: VERSION, cfg: CFG,   // (api.name is the name lookup below, not the add-on's name)
      data: () => addonData(a.name), save: () => saveLedger(),
      log: (...x) => log("["+a.name+"]", ...x),
      audit: (by, action, detail) => audit(by, a.name.toUpperCase()+"_"+action, detail),
      // talkin'
      say: (t, urgent, who) => say(untag(t), urgent, who),
      announce: (t, urgent) => announce(untag(t), urgent),   // for the whole farm, even when it names somebody
      emote: (t, who) => emote(fitTo(who, t), who),
      hookedDose: (mn, from, ml, how, hole) => hookedDose(mn, from, ml, how, hole),   // a taste for it (10y2f-hooked.js)
      whisper: (mn, t) => whisper(mn, fitTo(mn, t)),
      privateEmote: (mn, t) => privateLine(mn, fitTo(mn, t), "emote"),
      privateSay: (mn, t) => privateLine(mn, fitTo(mn, t), "chat"),
      // a "listen to my voice" line: purple and private in the Companion, an out-of-character whisper otherwise
      voice: (mn, t) => hasCompanion(mn) ? enqueue(makeMsg("voice", { text: fitTo(mn, t) }, mn)) : whisper(mn, "[Voice] "+fitTo(mn, t)),
      tell: (mn, t) => tell(mn, fitTo(mn, t)),
      // a private note: the Companion if they have it, otherwise a beep (friends) or a whisper
      notice: (mn, t) => hasCompanion(mn) ? toCompanion(mn, fitTo(mn, t), "notice") : tell(mn, fitTo(mn, t)),
      // bodies, for writin' lines that fit (Laynie, Oct 14: "checking that they make sense via gender, equipped anatomy,
      // equipped items, species"): body(mn) → { g, vulva, cock, tits } · pickFor(mn, key, pool) picks a fresh line that
      // fits, honourin' {v} {nv} {c} {nc} {t} {nt} {f} {m} {fu} {fb} tags · fit(mn, text) swaps any word that doesn't
      // fit(mn, text) comes back marked {ok}, so it can go to anybody (a line about one person, told to another) without
      // bein' fitted to the wrong body · gear(mn) → what they've got on (10y9h-gear-sense.js) · noise(mn) → a sound their species makes
      body: (mn) => bodyOf(mn), pickFor: (mn, key, pool) => pickFor(mn, a.name+":"+key, pool), fit: (mn, t) => "{ok}"+fitTo(mn, t), tags: 2,
      gear: (mn) => gearSense(mn), noise: (mn) => { const s = STALL_SOUNDS[speciesKey(mn)] || STALL_SOUNDS.default; return s[Math.floor(Math.random()*s.length)]; },
      wears: (mn) => { try { return wornTags(mn); } catch(e){ return ""; } },
      reply: (mn, t, ch) => reply(mn, untag(t), ch),
      notifyStaff: (t, routine) => notifyStaff(t, routine),
      ask: (mn, text, cb) => { addonAsks.set(mn, { addon:a.name, cb, at:Date.now() }); askCard(mn, a.name, untag(text)); },
      // people
      name: plainName, nameOnce: (text, mn) => nameOnce(text, mn), paint: (mn, area, by) => paintOn(mn, area, by), ribbons: (mn, n, why, award) => earnRibbons(mn, n, why, award ? CFG.BOT_MEMBER : undefined),   // award: a prize, past the daily cap
      // a load that landed somewhere outside the bot (a glory stall): tells every add-on, like the bot's own fills do
      bred: (mn, stud, hole, mlIn, took) => { parasiteLoad(stud, mn, hole, mlIn); addonsEmit("bred", stud, mn, hole, mlIn, took || null); },
      // put somebody on the use bench (only if they said ?bench on; same rules as staff and the wheel)
      // their tail (10r-looks.js): tailOf(mn) → { kind, plug, name } or null · tailBit(mn, hole, byName) → a sentence or ""
      tailOf: (mn) => tailOf(mn), tailBit: (mn, hole, by, mood) => tailBit(mn, hole, by, mood),
      // their look, through their own Companion if they allow it: { splat:["face"] } · { write:{ line, pos, style } } · { strip:true } · { dress:true } · { wash:true }
      mark: (mn, payload) => bodyMark(mn, payload),
      potionBit: (mn) => potionBit(mn), potions: (mn) => activePotions(mn).map(f => f.id),
      bench: (mn, mins, why) => benchIn(mn, Math.max(5, Math.min(CFG.BENCH_MAX_MIN, Number(mins) || 30)), CFG.BOT_MEMBER, why || a.name),
      fineRibbons: (mn, n, why) => fineRibbons(mn, n, why, CFG.BOT_MEMBER), splat: (mn, hole, by) => lscgSplatAt(mn, HOLE_SPLAT[hole] || ["ItemVulva"], by ? plainName(by) : null), char: charFor, find: resolveTarget, here: () => (W.ChatRoomCharacter||[]).map(c => c.MemberNumber).filter(m => m !== CFG.BOT_MEMBER),
      onMap, rec: (mn) => rec(mn), isStaff, isHerdmaster, isProprietor, hasRole, ROLE, onDuty, herdLeaderOf, herdMembers,
      species: speciesKey, gender: genderOf, hasCompanion, limitBlocks, rank: rankOf,
      // bodies
      prod: prodOf, HOLES, holeBlocked, hasVulva, makesSemen, makesMilk, capacity, milkCap, heldTotal,
      drainMilk, drainSemen, tally, ml, ANON_STUD, milkGrade, gradeLetter,
      staffPoints, staffScores: () => JSON.parse(JSON.stringify(L.staffScore || {})),
      // another add-on's saved data, read-only (a copy), so add-ons can work together
      peek: (other) => JSON.parse(JSON.stringify((L.mods && L.mods[other]) || {})),
      yieldWeek: (mn) => { rollBoard(); return (L.yield && L.yield.w && L.yield.w[mn]) || 0; },   // milk (and seed) given this week
      studbook: () => JSON.parse(JSON.stringify(L.studbook || [])),
      // labour (10y2b-birthing.js): start(mn) brings it on now (a midwife's doin', asked first) · help(mn, mins) takes
      // minutes off, → minutes left or null · unstick(mn, by) turns a stuck one · place(mn) where their kind births ·
      // young(mn) → [one, many] · kind(mn) → { young, kind, mother, cross }: what they're carryin', the sire's kind (Nov 23) ·
      // sound(mn) a noise their kind makes birthin'
      labour: Object.freeze({ start: (mn) => startLabour(mn, "induced"), help: (mn, mins) => helpLabour(mn, mins == null ? CFG.MIDWIFE_HELP_MIN : mins),
        unstick: (mn, by) => unstickLabour(mn, by), place: (mn) => birthWords(mn).place, young: (mn) => { const w = birthWords(mn); return [w.one, w.many]; },
        kind: (mn) => { const w = birthWords(mn); return { young: w.young, kind: BIRTH_KIND_OF[w.young] || "default", mother: w.kind, cross: w.cross }; },   // what they're carryin' (the sire's kind, Nov 23)
        sound: (mn) => { const w = birthWords(mn); return w.sounds[Math.floor(Math.random()*w.sounds.length)]; } }),
      clockedIn, isMandated, hoursThisWeek: (mn) => { const r = rec(mn); return r && r.shift && r.shift.week && r.shift.week.key === weekKey() ? r.shift.week.ms / 3600000 : 0; }, inHeat, startHeat, rollConception, canCatchIn, mpregOn, gearOf, funnelOn,
      // the map
      pos: posOf, spot: (n) => (L.spots && L.spots[n]) || null, spots: () => Object.assign({}, L.spots||{}),
      onSpot, whoOnSpot, zonesOf, inZone: inZoneNamed, zones: () => { zonesLedger(); return L.zones; }, teleport, spotBeside,
      activityInfo,
      penisType: (mn) => { try { return penisType(mn); } catch(e){ return "human"; } },
      cockInches: (mn) => { try { return sizeOf(mn, "penis"); } catch(e){ return 7; } },
      // little cues their own Companion plays (v0.10+): a face, a sound for whoever's around, the trance haze
      // ECHS (10uj-echs.js): under(mn) with me · say(mn, line) in character beside them, so ECHS hears it · wake(mn) · ask(mn, why) · take(mn, level): a session's yours (level "nhl": it runs out on its own, so I never wake it)
      // the farm's trance (Nov 25): a cue for their Companion's trance side (under, keep, wake, cue, depth, check,
      // suggestions), what their Companion last said about their LSCG, and plantin' LSCG suggestions
      hypno: (mn, payload) => { if (!hasCompanion(mn)) return false; enqueue(makeMsg("hypno", JSON.parse(JSON.stringify(payload || {})), mn)); return true; },
      // trainin' paths (11c-training.js, Dec 8): how many of their cues are second nature (Conditioning counts them toward a tier),
      // and a finished session sinkin' a couple of their path's cues deeper
      // (and a drone's protocols the same way: 11h-drone-path.js, Dec 9)
      trainSecond: (mn) => trainSecondCount(mn) + dpSecondCount(mn),
      trainPlant: (mn, level) => { const a = trainPlant(mn, level); try { dpPlant(mn, level); } catch(e){ warn("drone path plant:", e); } return a; },
      // (batch 4) a drone on shift: { kind, label, unit: "Unit 04", rank } or null · its program's session is over (11h-drone-path.js)
      drone: (mn) => { const d = state.drones && state.drones.get(mn); return d ? { kind: d.type, label: DRONE_TYPES[d.type].label, unit: droneUnitName(d.unit), rank: dpRank(mn, d.type) } : null; },
      droneDone: (mn) => { try { dpProgDone(mn); } catch(e){ warn("drone program done:", e); } },
      hypnoState: (mn) => { const s = state.hypnoState && state.hypnoState.get(mn); return s ? Object.assign({}, s) : null; },
      lscgPlant: (mn, list, removed, ver) => lscgCommand(mn, "set-suggestions", [{ name: "suggestions", value: list || [] }, { name: "removed", value: removed || [] }], ver),
      // part 2 (the farm's pull): minutes since they last said or did anything here, and whether somethin' has them
      // right now (a trap, a scene, ?quiet), so nothin' new starts on them
      idleMin: (mn) => (Date.now() - ((state.lastSpoke && state.lastSpoke.get(mn)) || 0)) / 60000,
      busy: (mn) => { try { return !!(heldByTrap(mn) || (state.sceneRun && state.sceneRun.has(mn)) || quietNow(mn)); } catch(e){ return false; } },
      // the rest between the farm girl's sessions (Dec 1, 10uj-echs.js): start one, and is one on
      hypnoRest: (mn) => { try { hypnoRest(mn); } catch(e){ /* fine */ } }, hypnoResting: (mn) => { try { return hypnoResting(mn); } catch(e){ return false; } },
      hypnoHold: (mn, what) => { try { return hypnoHold(mn, what); } catch(e){ return ""; } },   // (Dec 8) their own switches: Not now, never by itself, a lull (10uj-echs.js)
      echs: { under: (mn) => echsUnder(mn), say: (mn, t) => echsSay(mn, fitTo(mn, t)), wake: (mn) => echsWake(mn), ask: (mn, why) => echsAsk(mn, CFG.BOT_MEMBER, why || a.name), take: (mn, level) => { const v = echsOf(mn); if (v){ v.taken = a.name; v.nhl = level === "nhl"; } } },   // (level "nhl": left to run out on its own, Nov 24)
      deny: (mn, mins, why, how) => { try { return deedDeny(mn, mins, why, how); } catch(e){ return false; } },   // (Jan 2, 2027) their Deed's denial switch, for a while (10b2-deed-contracts.js)
      face: (mn, mood, secs) => face(mn, mood, secs), sound: (mn, name) => sound(mn, name), trance: (mn, level) => trance(mn, level), arouse: (mn, n, cap) => arouse(mn, n, cap),   // (stir them up, for add-ons: Conditioning's deeper sessions)
      // time
      later, dayKey, weekKey,
    });
  }

  function registerAddon(def){
    if (!def || typeof def !== "object") throw new Error("register() needs { name, ... }");
    const name = String(def.name||"").toLowerCase();
    if (!ADDON_NAME.test(name)) throw new Error("add-on name must be lowercase letters, numbers or dashes, like 'glory-stalls'");
    if (ADDONS.has(name)) { warn("add-on "+name+" registered twice; the newer one replaces it"); unregisterAddon(name); }
    const a = { name, label: String(def.label || name), version: String(def.version || "0"), on: def.on || {}, companion: def.companion, rates: def.rates || null, lines: def.lines || null, vetoes: def.vetoes || null,
                guide: def.guide || "", commands: {}, enabled: !(L.addonsOff && L.addonsOff[name]), errors: 0,
                // a private add-on (only: [member numbers]): nobody else can use it, and it's never listed anywhere
                only: Array.isArray(def.only) && def.only.length ? def.only.map(Number) : null };
    a.api = addonApi(a);
    for (const [word0, c] of Object.entries(def.commands || {})){
      const word = String(word0).toLowerCase();
      if (commandOf(word)) { warn("add-on "+name+": ?"+word+" belongs to the bot, skipped"); continue; }
      if (ADDON_CMDS.has(word)) { warn("add-on "+name+": ?"+word+" is already taken by "+ADDON_CMDS.get(word).addon.name+", skipped"); continue; }
      if (!c || typeof c.run !== "function") continue;
      a.commands[word] = c;
      ADDON_CMDS.set(word, { addon:a, def:c });
      // longer spellings that also work (?leaderboard for ?top); lists only show the short one
      for (const al0 of (c.aliases || [])){
        const al = String(al0).toLowerCase();
        if (commandOf(al) || ADDON_CMDS.has(al)) continue;
        ADDON_CMDS.set(al, { addon:a, def:c });
      }
    }
    ADDONS.set(name, a);
    if (typeof def.setup === "function") addonCall(a, "setup", def.setup, a.api);
    log("Add-on loaded: "+a.label+" v"+a.version+" ("+Object.keys(a.commands).map(c => "?"+c).join(" ")+")");
    return a.api;
  }
  function unregisterAddon(name){
    const a = ADDONS.get(name); if (!a) return false;
    for (const [w, hit] of [...ADDON_CMDS]) if (hit.addon === a) ADDON_CMDS.delete(w);   // its commands and their aliases
    ADDONS.delete(name); return true;
  }

  // ?<add-on command>: same rules as the bot's own (rank checks, never silent, private answers stay private)
  function runAddonCommand(hit, sender, args, rest, channel, R){
    const { addon:a, def } = hit;
    if (a.enabled === false){ R(a.label+" is switched off right now, sugar."); return; }
    const need = RANKS[def.rank || "anyone"] || 0;
    if (rankOf(sender) < need){ R("Sorry, sugar, that one's for "+(def.rank === "proprietor" ? "proprietors" : def.rank === "herdmaster" ? "herdmasters and proprietors" : "farm staff")+"."); return; }
    let answered = false;
    const ctx = { sender, args, rest, channel, api: a.api, reply: (t) => { answered = true; R(t); } };
    const errs = a.errors || 0;
    const ret = addonCall(a, "?"+Object.keys(a.commands).find(w => a.commands[w] === def), def.run, ctx);
    // a command that has to wait for somethin' (Conditioning's ?trancelib pull asks the studio): its answer comes later
    if (ret && typeof ret.then === "function"){
      ret.then(() => { if (!answered && channel !== "chat") R("👍 Done."); },
        (e) => { a.errors = (a.errors||0) + 1; a.lastError = String(e && e.message || e).slice(0,200); warn("add-on "+a.name+":", e);
                 R("Oops, sugar, that one hit a snag in the "+a.label+" add-on. It's in the farm log for the proprietors. Try again in a bit, or ask staff."); });
      return;
    }
    if ((a.errors || 0) > errs){   // it broke: say so, never "Done"
      audit(sender, "ADDON_ERROR", a.name+" · "+(a.lastError||""));
      R("Oops, sugar, that one hit a snag in the "+a.label+" add-on. It's in the farm log for the proprietors. Try again in a bit, or ask staff.");
      return;
    }
    if (!answered && channel !== "chat" && !(state.cmdWatch && state.cmdWatch.emotes.length))
      R("👍 Done.");   // an add-on that forgot to answer still gets a word back
  }

  // a yes/no somebody owes an add-on
  function addonYesNo(sender, yes){
    const ask = addonAsks.get(sender);
    if (!ask) return false;
    addonAsks.delete(sender);
    if (Date.now() - ask.at > 15*60000){ tell(sender, "That question timed out, sugar, so nothin' happened."); return true; }
    const a = ADDONS.get(ask.addon);
    if (a) addonCall(a, "ask", ask.cb, yes);
    else if (!ask.addon && typeof ask.cb === "function"){ try { ask.cb(yes); } catch(e){ warn("ask:", e); } }   // one the bot asked itself
    return true;
  }

  // an add-on sayin' no to somethin' for this person (vetoes: { wash(mn) } returns why, or nothin' to allow it)
  function addonVeto(kind, mn){
    for (const a of ADDONS.values()){
      if (a.enabled === false || !a.vetoes || typeof a.vetoes[kind] !== "function" || !addonVisible(a, mn)) continue;
      const v = addonCall(a, "vetoes."+kind, a.vetoes[kind], mn);
      if (typeof v === "string" && v.trim()) return v.slice(0, 600);
    }
    return null;
  }
  // what each add-on wants shown in this person's Companion ("Farm extras" tab)
  function addonStateFor(mn){
    const out = {};
    for (const a of ADDONS.values()){
      if (a.enabled === false || typeof a.companion !== "function" || !addonVisible(a, mn)) continue;
      const v = addonCall(a, "companion", a.companion, mn);
      if (v && typeof v === "object") out[a.name] = Object.assign({ label: a.label }, v);
    }
    return Object.keys(out).length ? out : undefined;
  }

  // the add-on commands this person may use, as groups like the shared ones ({ name, cmds })
  function addonCommandGroups(mn){
    const rank = rankOf(mn), out = [];
    for (const a of ADDONS.values()){
      if (a.enabled === false || a.only) continue;   // a private add-on's commands are never listed
      const cmds = Object.entries(a.commands).filter(([, c]) => rank >= (RANKS[c.rank || "anyone"] || 0)).map(([w, c]) => c.usage || w);
      if (cmds.length) out.push({ name: a.label, cmds });
    }
    return out;
  }

  // "barn-life", "Barn life", "barnlife" or just "barn" (if only one starts that way)
  function findAddon(text){
    const q = String(text||"").toLowerCase().trim(); if (!q) return null;
    const norm = s => String(s||"").toLowerCase().replace(/[\s_-]+/g, "");
    const all = [...ADDONS.values()].filter(a => !a.only);
    const exact = all.find(a => a.name === q) || all.find(a => norm(a.name) === norm(q) || norm(a.label) === norm(q));
    if (exact) return exact;
    const hits = all.filter(a => norm(a.name).startsWith(norm(q)) || norm(a.label).startsWith(norm(q)));
    return hits.length === 1 ? hits[0] : null;
  }
  // the Dashboard's 🧩 Bot parts tab (Nov 4; Laynie: "they are just parts of the bot, seperated into seperate scripts for
  // easy editing"): every part this proprietor may see. A private one shows to its own people only (hers, to 221397).
  function addonPartsFor(mn){
    return [...ADDONS.values()].filter(a => addonVisible(a, mn)).map(a => ({ name: a.name, label: a.label, version: a.version,
      on: a.enabled !== false, errors: a.errors || 0, cmds: Object.keys(a.commands).length, mine: !!a.only }));
  }
  function addonsText(topic, mn){
    if (topic){
      const a0 = findAddon(topic), a = a0 && (mn === undefined || addonVisible(a0, mn)) ? a0 : null;   // somebody else's private add-on: as if it isn't there
      if (!a) return "There's no add-on called '"+topic+"', hon. ?addons lists 'em.";
      return "🧩 "+a.label+" v"+a.version+(a.enabled === false ? " (switched off)" : "")+"\n"+(a.guide || "No guide written yet.")+
             "\n\nCommands: "+(Object.entries(a.commands).map(([w, c]) => "?"+(c.usage || w)+(c.rank && c.rank !== "anyone" ? " ("+c.rank+")" : "")).join(" · ") || "none");
    }
    const shown = [...ADDONS.values()].filter(a => !a.only);   // a private add-on is never listed
    if (!shown.length) return "🧩 No add-ons are runnin' on the farm right now.";
    return "🧩 FARM ADD-ONS\n"+shown.map(a => "• "+a.label+" ("+a.name+")"+(a.enabled === false ? " · off" : "")+
           (a.errors ? " · "+a.errors+" errors" : "")+": "+(Object.keys(a.commands).map(c => "?"+c).join(" ") || "no commands")).join("\n")+
           "\n?addons <name> shows one add-on's guide.";
  }

  // the door add-on scripts knock on. They're separate Tampermonkey scripts, so they find it on the page.
  // It opens once the bot has started (ledger loaded); an add-on that's early waits for "farmhand:ready".
  function addonsBoot(){
    if (W.Farmhand && W.Farmhand.__bot === true) return;
    W.Farmhand = Object.freeze({
      api: 1, version: VERSION, __bot: true,
      // returns the add-on's helpers; the same helpers are also handed to setup(api)
      register: (def) => registerAddon(def),
      list: () => [...ADDONS.values()].map(a => ({ name:a.name, label:a.label, version:a.version, enabled:a.enabled !== false, errors:a.errors })),
      // the Companion on the bot's own account talks to the bot here, on the page
      own: (dict) => {
        try {
          if (!dict || typeof dict !== "object" || !["hello","bye","cmd","outfitSave","outfitAnswer","relayNo","sight","leadOk","leadNo","bodyFarmAsk","say"].includes(dict.type)) return false;
          onCompanion(Object.assign({}, JSON.parse(JSON.stringify(dict)), { from: CFG.BOT_MEMBER }));
          return true;
        } catch(e){ warn("own panel:", e); return false; }
      },
    });
    try { W.dispatchEvent(new W.CustomEvent("farmhand:ready", { detail: { api: 1, version: VERSION } })); } catch(e){ warn("farmhand:ready:", e); }
    log("Add-on door open (window.Farmhand).");
  }
