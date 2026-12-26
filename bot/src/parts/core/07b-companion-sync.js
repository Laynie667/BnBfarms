  /* WHAT'S IN THIS FILE (07b-companion-sync.js)
     What the Companion panel is told about you: roles, keys, switches, milk, body, gear, plus the staff
     data (herd, zones, tease lines, voice, shift). Sent only when it changes.
  */
  /* ── Companion sync: the panel's picture of you, kept fresh ──
     Every Companion in the room gets a `state` snapshot: roles, keys, switches and numbers.
     I only send it again when somethin' in it changed. */
  // ledger field → the command that flips it
  const SWITCH_CMDS = { breedable:"breedable", fertile:"fertile", jarok:"jarok", freeuse:"freeuse", futa:"futa",
                        milkable:"milkable", seedMilk:"seedmilk", naturalHeat:"naturalheat", praiseMe:"praise", degradeMe:"degrade",
                        tally:"tally", forced:"forced", hypno:"hypno", potionsOn:"potions", daresOn:"dares", benchOn:"bench", mpreg:"mpreg", stallGear:"stallgear", watersports:"watersports", parasiteOn:"parasite", symbioteOn:"symbiote", trapEager:"eager", trapsOn:"traps", ownOutfit:"ownoutfit", teaseMe:"teaseme", pinMe:"pinme", broodWomb:"broodwomb",
                        wildIn:"wildtraps", wildLimbs:"wildlimbs", wildLaced:"wildlaced", buildOn:"buildtraps" };
  // (staff lookups about somebody else go to the Companion's Office tab: doc in 01b-commands.js)

  // amounts as the panel shows them (0.1 L steps from a litre up, 50 mL below): milk fillin' a few mL every
  // tick doesn't send a new panel each time, only when the number they see would change
  function shownMl(n){ n = Number(n) || 0; return n >= 1000 ? Math.round(n/100)*100 : Math.round(n/50)*50; }
  // a part of somebody's panel that broke: in the log once every ten minutes, not every sync
  function stateWarn(mn, name, e){
    state.stateWarned = state.stateWarned || new Map();
    const k = mn+":"+name; if (Date.now() - (state.stateWarned.get(k) || 0) < 600000) return;
    state.stateWarned.set(k, Date.now()); warn("panel state ("+name+") for "+mn+":", e);
  }
  /* LIVE INK's counts (shared/ink/live.js): what the wearer's live tattoos print, from my books. Rounded so a slowly
     changin' one (the tank, the heat) doesn't resend their panel every minute. Their Companion writes them on the ink.
       loads, used    loads taken (the tally, BREEDING FACTS)       litters, eggs   from their offspring
       milked         litres milked, all told                       tank            % full (the CUM TANK gauge)
       loading        % of the way to due (LOADING...)              heat            % of their heat left (the HEAT CREST)
       tied           times knotted                                 punches         this card's punches (a free one every tenth)
       studs          the guestbook: the last four studs, and how many more
       scores         HIGH SCORES: the four who've bred them most
       bredOn         { d, due } while they're carryin'                 passport   the last four places a trap had them (10uq3)
       womb           { n: litters, c: how many they're carryin' now } (the WOMB MARK, Nov 19)
       fitted         { n, t }: the last full set of progressive restraints on them, and how many times (FULLY FITTED, Dec 2) */
  function inkCounts(mn, p, now){
    const t = p.totals || {}, o = p.offspring || {}, loads = t.loads || 0, by = t.by || {};
    const out = { loads, used: loads, litters: o.litters || 0, eggs: o.eggs || 0, milked: Math.round((t.milked || 0) / 1000), tied: t.tied || 0,
      tank: Math.round(10 * heldTotal(p) / Math.max(1, capacity(mn))) * 10, punches: loads ? (loads % 10 || 10) : 0 };
    out.heat = inHeat(p) ? Math.max(0, Math.min(100, Math.round(10 * (p.heat.until - now) / (CFG.PROD.HEAT_H * 3600000)) * 10)) : 0;
    out.loading = p.preg && p.preg.due > p.preg.since ? Math.max(0, Math.min(100, Math.round(20 * (now - p.preg.since) / (p.preg.due - p.preg.since)) * 5)) : 0;
    if (p.preg) out.bredOn = { d: Math.floor(p.preg.since / 86400000) * 86400000, due: Math.floor(p.preg.due / 86400000) * 86400000 };
    out.womb = { n: o.litters || 0, c: (p.preg ? p.preg.count || 1 : 0) + (p.eggs ? p.eggs.n || 0 : 0) };   // the womb mark (Nov 19): litters, and how many in there now
    const studs = Object.keys(by).map(Number).filter(Boolean);
    if (studs.length){
      const recent = studs.slice().sort((a, b) => (by[b].at || 0) - (by[a].at || 0)), most = studs.slice().sort((a, b) => (by[b].n || 0) - (by[a].n || 0));
      out.studs = { list: recent.slice(0, 4).map(plainName), more: Math.max(0, studs.length - 4) };
      out.scores = most.slice(0, 4).map(s => [plainName(s), by[s].n || 0]);
    }
    const pp = (rec(mn) || {}).passport; if (Array.isArray(pp) && pp.length) out.passport = pp.slice(-4);
    const ff = fittedInk(mn); if (ff) out.fitted = ff;   // the Fully Fitted trophy (Dec 2, 10z9b): the last full set, and how many times
    return out;
  }
  function stateFor(mn){
    // proprietors named in CFG.PROPRIETORS are staff even if their record lists no roles (or they have no record yet)
    const staff = isStaff(mn);
    const r = rec(mn, staff);
    if (r && !r.roles) r.roles = [];
    const base = { name: plainName(mn), onBooks: !!(r && (r.roles.length || staff)) };
    if (!base.onBooks) return base;
    const s = Object.assign(base, {
      roles: r.roles.slice(), tier: tierOf(mn) || "", species: r.species || "", gender: r.gender || "",
      staff: isStaff(mn), herdmaster: isHerdmaster(mn), proprietor: isProprietor(mn), mandated: isMandated(mn),
      onDuty: r.onDuty !== false, onCall: isStaff(mn) && (isMandated(mn) || !!r.forced),
      pastureLock: r.pastureLock ? plainName(r.pastureLock.by) : null,
      keys: keysOf(mn), herdLeader: herdLeaderOf(mn) ? plainName(herdLeaderOf(mn)) : null,
      props: CFG.PROPRIETORS.slice(0, 20),   // who may put a drone visor on them and start the program (the Companion's drone.js)
      switches: {}
    });
    // a proprietor or staff member down to stock by their kryptonite: no Staff or Dashboard panel till it's over
    // (Laynie, Oct 31: "kryptonite, when active should disable the staff and proprieter panels til it runs out or is purged")
    const downed = kryptoNow(mn);
    if (downed){ s.staff = s.herdmaster = s.proprietor = s.mandated = s.onCall = false; s.krypto = Math.ceil(r.krypto.until / 60000) * 60000; }
    for (const k in SWITCH_CMDS) s.switches[SWITCH_CMDS[k]] =
      k === "jarok" ? r.jarok !== false : k === "trapsOn" ? isSubject(mn) : k === "teaseMe" ? !!teaseRate(r) : k === "milkable" ? makesMilk(mn) : k === "seedMilk" ? r.seedMilk !== false : !!r[k];
    try { buildStateFor(mn, s); } catch(e){ stateWarn(mn, "build", e); }   // progressive restraints: how they come off, and how far along (10z9b-gear-build.js)
    try {
      const p = prodOf(mn), now = Date.now();
      // milk rounds to 10 mL so a slowly fillin' udder doesn't resend every minute
      if (makesMilk(mn)) s.milk = { ml: shownMl(p.milk), cap: Math.round(milkCap(mn)), grade: milkGrade(mn), lastAt: p.lastMilkAt || 0 };
      if (p.stall && p.stall.until) s.stallUntil = Math.ceil(p.stall.until / 60000) * 60000;   // milkin' stall timer (to the minute)
      if (makesSemen(mn)) s.semen = { ml: Math.round(p.semen), cap: Math.round(semenCap(mn)) };
      s.holding = { ml: shownMl(heldTotal(p)), cap: Math.round(capacity(mn)) };
      s.body = bodyParts(mn).filter(k => CFG.SIZES[k]).map(k => {
        const o = { part: k, label: CFG.SIZES[k].label, size: sizeName(mn, k) };
        // a hole stretched past its usual: both (Nov 18, "stretched and trained, both shown")
        if (["vulva", "butt", "throat"].includes(k) && sizeOf(mn, k) !== sizeBase(mn, k)) o.trained = sizeWord(k, sizeBase(mn, k));
        return o;
      });
      // for the drawn body (extension/src/drawnbody.js): their cup as the farm counts it (1 AA ... 20 R, 0 none) and how
      // big their belly is (0 to 4: pregnant, eggs, a full load). Laynie, Oct 14: "the belly sizes in game need to
      // automatically adjust based on how full or pregnant each player is", "same for tit sizes and growth".
      s.drawn = { cup: bodyParts(mn).includes("udder") ? Math.min(20, udderLevel(mn) + titCups(mn)) : 0, belly: bellyStage(mn) };   // (titCups: eggs in them, or pumped full: 10z7-nipple-traps.js)
      // and the cock (Nov 18): its length in inches, the balls (1 to 20), and pent up, for the drawn cock
      if (bodyParts(mn).includes("penis")) { s.drawn.cock = sizeOf(mn, "penis"); s.drawn.balls = sizeOf(mn, "testes"); s.drawn.pent = !!p.pentUp; }
      // LIVE INK (shared/ink/live.js, Nov 17): the counts their live tattoos print, for their Companion to write on them
      s.ink = inkCounts(mn, p, now);
      if (inHeat(p)) s.heatUntil = p.heat.until;
      if (p.preg) s.preg = { due: p.preg.due, sires: p.preg.sires.map(plainName) };
      if (quotaOf(mn)) s.quota = { ml: Math.round(milkedOn(mn, dayKey())), goal: Math.round(quotaOf(mn)), streak: r.quotaStreak || 0 };
      const g = gearOf(mn);   // the milkin' gear they're in right now
      if (g.milk || g.machine || g.funnel) s.gear = { milk: g.milk || null, machine: g.machine || null, funnel: !!g.funnel };
      s.today = { tally: tallyToday(mn), naughty: r.naughtyMarks || 0, praised: r.praised || 0, degraded: r.degraded || 0 };
      // ribbons, the store, potions, a dare (the 🎀 Store tab)
      s.ribbons = r.ribbons || 0; s.quotaGrace = r.quotaGrace || 0; s.messesOn = !!r.messesOn;
      try { chatlogState(mn, s); } catch(e){ warn("record state:", e); }   // recorded always? reads the record? (10z9-chatlog.js)
      s.ribbonLog = (L.ribbonLog || []).filter(e => e.mn === mn).slice(-6).reverse().map(e => ({ n: e.n, why: e.why }));
      s.store = storeItems().filter(it => !it.off).map(it => ({ id: it.potion || it.id, name: it.name, price: it.id === "bounty" ? it.price : perkPrice(mn, it.price), desc: it.desc, gift: !!it.gift, kind: it.kind || "", shelf: it.shelf || "" }));
      s.fx = activePotions(mn).map(f => ({ id: f.id, name: (potionDef(f.id) || {}).name || f.id, until: Math.ceil(f.until/60000)*60000 }));
      if (r.dare) s.dare = { text: r.dare.text, until: r.dare.until, reckless: !!r.dare.reckless };
      if (r.penned) s.penned = { until: r.penned.until, at: r.penned.name };
      // each of these stands alone: if one breaks for somebody, the rest of their panel still arrives, and the panel says which (Oct 11)
      const part = (name, fn) => { try { fn(); } catch(e){ s.stateErr = (s.stateErr ? s.stateErr+" · " : "")+name+": "+String(e && e.message || e).slice(0, 80); stateWarn(mn, name, e); } };
      part("right now", () => { s.now = rightNow(mn); });                 // the "right now" strip (10p-lookout.js)
      part("slow", () => { const sl = slowOf(mn); if (sl >= 1.2) s.slow = sl; });   // how much slower they walk for what they're carryin' (10u-traps.js)
      if (p.deniedUntil > now) s.deniedUntil = Math.ceil(p.deniedUntil / 60000) * 60000;     // held at the edge, if their Companion's set to
      if (p.eggs) s.eggs = { n: p.eggs.n, layAt: p.eggs.layAt };
      part("parasite", () => { if (parasiteOn(mn)) s.parasite = { until: r.parasite.until, form: r.parasite.form || "lips" }; });
      part("symbiote", () => { if (symOn(mn)){ const g = r.symbiote; s.symbiote = { kind: g.kind, name: SYMBIOTES[g.kind].name, stage: g.stage, of: SYMBIOTES[g.kind].stages, until: g.until, hungry: Date.now() - g.fedAt > CFG.SYM.HUNGRY_MIN*60000 }; } });
      part("trap card", () => { const tc = trapCardFor(mn); if (tc) s.trapCard = tc; });   // the trap card (10x-trap-extras.js)
      part("training", () => { s.train = trainState(mn); });   // their trainin' path (11c-training.js, Dec 8)
      part("drone path", () => { const dp = dpState(mn); if (dp) s.dronePath = dp; });   // their rank and protocols as a drone (11h-drone-path.js, Dec 9)
      part("drone let", () => { s.droneLet = { milk: droneLet(mn, "milk"), service: droneLet(mn, "service"), breed: droneLet(mn, "breed"),
        drones: droneUseOf(mn), pair: dronePairOf(mn), pick: (r.dronePick || ""), bond: bondOf(mn) ? bondLabel(bondOf(mn)) : "",
        furniture: !r.noFurniture, clothes: !r.noClothesBack, kennel: !r.noKennel, lap: lapBestOf(mn), stud: droneLet(mn, "stud"), chain: !r.noChain }; });   // what the drones may do to them unasked (11d-drone-service.js), and on shift (11k-drone-pairs.js)
      part("farm gear", () => { const fg = farmGearFor(mn); if (fg.length) s.farmGear = fg; });   // real gear their Companion keeps on them (10y-farm-gear.js)
      part("trap admin", () => { if (isProprietor(mn) && !downed) s.trapAdmin = trapAdminFor(); });
      part("trap ratings", () => rateStateFor(mn, s));   // how was it, the trap of the day (10y9o-trap-ratings.js)
      part("reins", () => reinsStateFor(mn, s));         // on somebody's reins, or somebody on yours (10y9s-reins.js)
      if (!downed) part("renewals", () => renewStateFor(mn, s));      // staff: who'd like their contract again (10y9t-renewals.js)
      part("trap kinds", () => trapThemeStateFor(mn, s));   // whole kinds of trap switched off (10y9q-trap-switches.js)
      part("seasons", () => seasonsStateFor(mn, s));        // proprietors: the Seasons card, any season any time (10y9m-seasons.js)
      part("under", () => { const u = underOf(mn); if (u >= 2) s.under = u; if (r.corrWord) s.corrWord = r.corrWord; if (r.corrNoise) s.corrNoise = r.corrNoise; });   // simpler words, and the word that slips out (10y4-corruption.js)
      part("keepsakes", () => keepersStateFor(mn, s));
      part("udders", () => uddersStateFor(mn, s));   // the dial, their words, intensity, kept (10y7-udders.js)   // the album, trained holes, the vat, sittin' the nest (10y6-keepers.js)
      part("nursery", () => nurseryStateFor(mn, s));
      part("feats", () => featsStateFor(mn, s));   // the 🏅 Feats tab (10us-feats.js)
      part("brand", () => { const b = brandFor(mn); if (b) s.brand = b; });
      part("marks", () => { const fm = marksStateFor(mn); if (fm) s.farmMarks = fm; });   // the farm's marks, each with a Keep button (10uq3-trophies.js)
      part("trophies", () => trophiesFor(mn, s));   // live ink the farm hands out, for their Companion to offer (10uq3-trophies.js)
      part("farm ink", () => { const fi = farmInkFor(mn); if (fi.length) s.farmInk = fi; });   // the farm's own ink, for their Companion to put on (10uq2-farm-ink.js)   // the farm's logo, seared on (10uq-brand.js)   // the 🧸 Nursery panel, for nursery folk only (10up2-nursery.js)
      part("roam", () => { const x = roamState(mn); if (x) s.roam = x; });   // roam passes (10uk-roam.js)
      part("roam roster", () => { if (isProprietor(mn) && mn !== CFG.BOT_MEMBER){ const rr = roamRoster(); if (rr.length){ s.roamRoster = rr; s.roamRoom = CFG.ROOM_NAME; } } });   // (Dec 8) who's on a summonin' contract: a proprietor's Companion stands in for me while I'm away
      // the contract they're under, for the Me card's top line (Nov 4 tidy panel): its name and when it ends (none: for good)
      part("contract", () => { contractsLedger(); const c = L.contracts.filter(x => x.mn === mn && x.status === "signed" && (!x.until || x.until > now)).slice(-1)[0];
        if (c) s.contract = { title: String(c.title || ""), until: c.until ? Math.ceil(c.until / 60000) * 60000 : 0 }; });
      part("wants", () => { const w = wantsFor(mn); if (w.length) s.wants = w; });   // what the farm is waitin' to hear from them: Say it buttons (10ui-say.js)
      part("happening", () => { const hp = happeningFor(mn); if (hp.length) s.happening = hp; if (quietNow(mn)) s.quietUntil = Math.ceil(r.quietUntil / 60000) * 60000; });   // what has them right now (10y2-brood.js)
      const bh = benchHereFor(mn); if (bh.length) s.benchHere = bh;   // tap-to-use bench buttons
      s.at = now;
      if (isStaff(mn) && !downed) Object.assign(s, staffStateFor(mn));
      const mods = addonStateFor(mn); if (mods) s.mods = mods;
      if (!isProprietor(mn)) { try { const x = subsState(mn); if (x && x.mine) s.subsMine = x.mine; } catch(e){ /* only their submissions */ } }   // (what they've sent, and what became of it)
      // (Dec 2: and what they put in the suggestion box, for the Companion's 📬 Feedback page: 10q-feedback.js)
      try { const fm = fbLedger().filter(f => f.mn === mn && ["idea", "bug", "feedback"].includes(f.kind)).slice(-10).reverse().map(f => ({ id: f.id, kind: f.kind, text: f.text.slice(0, 120), status: f.status, note: f.note || "" })); if (fm.length) s.fbMine = fm; } catch(e){ /* only theirs */ }
      const ac = addonCommandGroups(mn); if (ac.length) s.addonCmds = ac;   // the Guides tab lists these too   // add-on cards for the "Farm extras" tab
      if (isProprietor(mn) && !downed){   // the Dashboard's outfit slots (no outfit data, just what's there)
        outfitsLedger();
        s.outfits = {}; for (const [k, o] of Object.entries(L.outfits)) s.outfits[k] = { items: o.items, locks: o.locks, at: o.at };
        s.outfitRules = Object.assign({}, L.outfitRules);
        // the suggestion box, newest first (the Dashboard's Suggestions tab; 10q-feedback.js)
        s.feedback = fbLedger().slice(-60).reverse().map(f => ({ id: f.id, t: f.t, name: f.name, mn: f.mn, kind: f.kind, text: f.text, why: f.why || "", status: f.status, note: f.note || "" }));
        part("submissions", () => { const x = subsState(mn); if (x) { s.subs = x.all; s.subPools = x.pools; } });   // (the Dashboard's 📬 Submissions: 10q2-submissions.js)
        // the Dashboard's 🧩 Bot parts tab: each part and its version (a private one only to its own people), and the week's feats
        part("bot parts", () => { s.botParts = addonPartsFor(mn); s.featsWeek = featsWeekFor(); });
      }
    } catch(e){ s.stateErr = (s.stateErr ? s.stateErr+" · " : "")+"panel: "+String(e && e.message || e).slice(0, 80); stateWarn(mn, "panel", e); }
    return s;
  }

  // what the Staff panel's Herd, Shift, Zones, Tease lines and Voice tabs show
  function staffStateFor(mn){
    const out = {}, here = (W.ChatRoomCharacter||[]).map(c => c.MemberNumber).filter(m => m !== CFG.BOT_MEMBER && rec(m) && rec(m).roles.length);
    out.herd = here.slice(0, 40).map(m => {
      const r = rec(m), p = prodOf(m);
      // the farm's pull in them (Conditioning's part 2): staff see a T over anyone close to droppin' under on their own
      const pl = r.hypno ? ((((L.mods || {}).conditioning || {}).people || {})[m] || {}).pull : null;
      // (Dec 25, Laynie: "their stat readouts/quota's on the staff panel") what ?stats and ?quota say, in short, on each row
      let st = null, q = null, dr = null;
      try {
        st = { milk: makesMilk(m) ? Math.round(p.milk) : null, milkCap: makesMilk(m) ? Math.round(milkCap(m)) : null, grade: makesMilk(m) ? milkGrade(m) : null,
               cum: makesSemen(m) ? Math.round(p.semen) : null, cumCap: makesSemen(m) ? Math.round(semenCap(m)) : null, ribbons: r.ribbons || 0, belly: bellyWord(m) || "" };
        const qn = quotaOf(m);
        if (qn > 0) q = { got: Math.round(milkedOn(m, dayKey())), of: qn, streak: r.quotaStreak || 0, marks: r.naughtyMarks || 0 };
        const d = dyDrone(m);
        if (d) dr = { unit: droneLabel(d), kind: d.type || "", quota: quotaKind(d) ? quotaWords(d) : "", behind: quotaBehind(d) };
      } catch(e){ /* the rest of the row still shows */ }
      return { mn: m, name: plainName(m), role: (r.roles[0]||"").toLowerCase(), where: whereName(m) || "", pull: pl && pl.n >= 1 ? Math.round(pl.n) : null,
               milk: makesMilk(m) ? Math.round(100*p.milk/Math.max(1, milkCap(m))) : null, heat: inHeat(p) && !p.heat.quiet, preg: !!p.preg,
               denied: milkDenied(m), mine: herdLeaderOf(m) === mn, onDuty: r.onDuty !== false, reins: !!(r.reins && r.reins.by === mn && r.reins.until > Date.now()),
               stats: st, quota: q, drone: dr };
    });
    const r = rec(mn), wk = weekKey(), week = (r.shift && r.shift.week && r.shift.week.key === wk) ? r.shift.week.ms : 0;
    out.shift = { clocked: clockedIn(mn), weekH: Math.round(10*(week + (clockedIn(mn) ? Date.now() - r.shift.in : 0))/3600000)/10,
                  onDuty: here.filter(m => isStaff(m) && onDuty(m)).map(plainName),
                  onCall: forcedStaff().map(m => ({ name: plainName(m), mandated: isMandated(m), here: !!charFor(m) })) };
    // the farm map: every staff member sees it; only herdmasters and proprietors change it (the bot checks too)
    zonesLedger();
    out.zones = L.zones; out.spots = L.spots || {};   // name → {X,Y}, drawn on the Zones map
    out.mapEdit = isHerdmaster(mn);
    if (isHerdmaster(mn)){
      // (the tease lines: retired Oct 19)
      out.log = (L.log || []).slice(-10).reverse().map(e => ({ t: e.t, a: e.a, by: plainName(e.by), d: String(e.d||"").slice(0, 40) }));
    }
    if (canHoldHerd(mn)){
      voiceLedger();
      const members = Object.keys(L.people).map(Number).filter(m => herdLeaderOf(m) === mn);
      out.voice = { herd: L.voice.herd[mn] || { on:false, lines:[], every:"15" },
                    members: members.slice(0, 40).map(m => Object.assign({ mn: m, name: plainName(m), hypno: !!rec(m).hypno }, L.voice.member[m] || { on:false, lines:[], every:"15" })) };
    }
    // the Queue tab: applications waitin', and how the bot's messages are doin'
    out.apps = (L.applications || []).slice(0, 30).map((a, i) => ({ n: i + 1, mn: a.mn, name: a.name, at: a.at, staffTrack: !!a.staffTrack,
      sum: ["role","species","gender","stay","depth"].map(k => appAnswer(a, k) || "?").join(" · ") }));
    out.mail = { sending: state.queue.length + state.urgent.length, held: Object.keys(L.mailbox || {}).length,
                 beepable: state.mutual ? state.mutual.set.size : null };
    return out;
  }

  // send each connected Companion its state, if it changed since last time (force: send anyway)
  // LAG (Laynie, Oct 26: "Is there more that we can do to improve the companion and the lag situation?"): a "forced" sync
  // used to send EVERY Companion its whole panel again, changed or not, and about 80 things force one (a trap, gear, a
  // potion…): one person's trap meant a full panel to everybody in the room, through the bot's one send queue, so the
  // bot's own replies waited behind them. Now a burst of syncs in the same moment is gathered into one, and a panel goes
  // only to the Companions whose panel actually changed.
  function syncCompanions(){
    if (state.syncPending) return;
    state.syncPending = true;
    later(() => { state.syncPending = false; syncNow(); }, 250);
  }
  // the store's shelf was 11 KB of every 13 KB panel: a Companion 0.45+ gets it on its own, only when it changes
  const storeApart = (c) => { const m = /^(\d+)\.(\d+)\./.exec(String((c && c.ver) || "")); return !!m && (+m[1] > 0 || +m[2] >= 45); };
  // a short fingerprint of the shelf: a Companion 0.46+ keeps the store it was sent (even over a reload) and says which
  // one in its hello, so the 11 KB only goes again when a price or an item really changed
  function shelfHash(text){
    let h = 2166136261;
    for (let i = 0; i < text.length; i++){ h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36)+"."+text.length.toString(36);
  }
  function syncNow(){
    for (const [mn, c] of state.companions){
      if (!hasCompanion(mn)) continue;
      let s; try { s = stateFor(mn); } catch(e){ warn("state for "+mn+":", e); continue; }   // one bad record never stalls everyone's panel
      if (storeApart(c) && s.store){
        const sk = JSON.stringify(s.store), h = shelfHash(sk); delete s.store;
        if (c.lastStoreH !== h){ c.lastStoreH = h; enqueue(makeMsg("store", { items: JSON.parse(sk), h }, mn)); }
      }
      const key = JSON.stringify(Object.assign({}, s, { at: 0 }));
      if (c.lastState === key) continue;
      // every panel I send gets a number; a patch says which panel it goes on (base), so a Companion that missed one asks
      // for a whole panel instead of patchin' the wrong one
      const seq = ++state.syncSeq;
      // a 0.45+ Companion that has a panel already gets only the parts that changed
      if (storeApart(c) && c.lastParts){
        const set = {}, del = [], parts = {};
        for (const k of Object.keys(s)){ const v = JSON.stringify(s[k]); parts[k] = v; if (k !== "at" && c.lastParts[k] !== v) set[k] = s[k]; }
        for (const k of Object.keys(c.lastParts)) if (!(k in s)) del.push(k);
        c.lastState = key; c.lastParts = parts;
        enqueue(makeMsg("stateDiff", { set, del, base: c.seq || 0, seq, at: s.at }, mn));   // (at: my clock, Dec 25, for the whistle's times)
        c.seq = seq;
        continue;
      }
      c.lastState = key;
      if (storeApart(c)){ c.lastParts = {}; for (const k of Object.keys(s)) c.lastParts[k] = JSON.stringify(s[k]); }
      enqueue(makeMsg("state", { state: s, seq }, mn));
      c.seq = seq;
    }
  }

  // a yes/no question: buttons in the Companion, a plain message for everybody else
  function askCard(mn, kind, text){
    if (hasCompanion(mn)){
      enqueue(makeMsg("ask", { kind, text, id: ++companionSeq }, mn));
      // a question can't wait for them to open the panel: a short beep points them at it
      if (canBeep(mn)) send("AccountBeep", { MemberNumber:mn, BeepType:"", Message:"❓ A yes/no question is waitin' in your 🌾 panel: "+String(text).slice(0, 160) });
    }
    else tell(mn, text);
  }

