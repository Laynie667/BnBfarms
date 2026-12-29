  /* WHAT'S IN THIS FILE (10y2h-catheter.js)
     THE FARM CATHETER, AND ITS VALVE (Dec 29, Laynie's list: "a catheter with a valve", the suggestion box's #89 and the
     ideas folks gave her helper: "a farmhand or keyholder works the valve").
     • ?catheter on says yes to it (off by default; a limit that names catheters, the urethra or sounding rules it out
       for good). ?catheter off takes it out and says no more.
     • ?catheter <who>: a proprietor, a farmhand, their owner or a lover fits the farm's catheter (the game's own, a thin
       clear tube with a little steel valve) with the valve SHUT. It's real gear: it goes in only for somebody whose
       Companion has "Farm can put real gear on me" on, and not if their "Gear the farm leaves off me" list has it. It
       stays CFG.CATHETER.HOURS hours; fittin' it again starts the clock over. ?catheter <who> out takes it out.
     • ?valve <who> [open|shut]: the same folk work the valve, never the one wearin' it (that's the point). Shut, nothin'
       gets past it: no seed for the stall, the traps or ?collect (catheterShut, 08-production.js), and the game itself
       holds their climaxes back. Opened after a good while shut, it all comes pourin' out, and the room sees it.
     • Shut a while, they feel it: privately, now and then (CFG.CATHETER.ACHE_MIN), worse the longer it's been.
     • Their SAFEWORD takes it out at once, as it does all the farm's gear.
  */
  if (!CFG.CATHETER) CFG.CATHETER = { HOURS: 12, ACHE_MIN: 40, LONG_MIN: 30 };
  LIMIT_WORDS.catheter = /\b(catheter\w*|urethr\w*|sounding)\b/i;
  const CATH_DESC = {
    shut: "A thin clear tube fitted snug and deep, with a little steel valve on the end, turned shut. Nothin' gets past it till somebody else says so, and it isn't theirs to open.",
    open: "A thin clear tube fitted snug and deep, with a little steel valve on the end, turned open. Whatever's in them runs free down the tube, like it or not.",
  };
  const cathLine = (key, t, by) => tFill(pickFor(t, "cath:"+key, CATH_LINES[key]), t, { c: by ? plainName(by) : "" });
  const cathDur = (m) => m >= 90 ? Math.round(m/60)+" hours" : Math.max(1, Math.round(m))+" minutes";
  function cathOf(mn){ const r = rec(mn), g = r && r.gear && r.gear.catheter; return g && g.src === "catheter" && g.until > Date.now() ? g : null; }
  function cathShutNow(mn){ const g = cathOf(mn); return !!(g && g.rec && g.rec.o === 1); }
  function cathWhyNot(mn){
    const r = rec(mn);
    if (!r || !r.roles || !r.roles.length) return "they're not on the books";
    if (!r.catheterOn) return "they haven't said ?catheter on";
    if (limitBlocks(mn, "catheter")) return "their limits rule it out";
    if (!charFor(mn)) return "they need to be here";
    if (!gearAllowed(mn)) return "their Companion's \"Farm can put real gear on me\" is off";
    if (gearBlocked(mn, "catheter")) return "it's on their \"Gear the farm leaves off me\" list";
    return null;
  }
  // who works it: a proprietor, a farmhand, their owner or a lover, or whoever fitted it. Never the one wearin' it.
  function cathHands(sender, t){ const r = rec(t); return sender !== t && (isProprietor(sender) || isStaff(sender) || trainKeyholder(sender, t) || !!(r && r.cath && r.cath.by === sender)); }
  // (the valve's in the piece's name, so the Companion makes it anew when it's turned, set the new way)
  function cathPut(mn, shut, mins){
    return gearOn(mn, "catheter", "Farm Catheter ("+(shut ? "shut" : "open")+")", CATH_DESC[shut ? "shut" : "open"], mins, "catheter", { items: ["Catheter"], only: true, rec: { l: 1, o: shut ? 1 : 0 } });
  }
  function cathFit(sender, t){
    const why = cathWhyNot(t); if (why) return why;
    const r = rec(t), now = Date.now(), had = !!cathOf(t);
    r.cath = { by: sender, fitAt: had && r.cath ? r.cath.fitAt : now, shutAt: now, ached: 0 };
    if (!cathPut(t, true, CFG.CATHETER.HOURS*60)) return "it wouldn't go in";
    emote("💧 "+cathLine(had ? "shut" : "fit", t, sender), t);
    tell(t, "💧 "+plainName(sender)+" fitted the farm's catheter, sugar, and the valve's shut. You can't open it: a proprietor, a farmhand, your owner or a lover can (?valve). ?catheter off takes it out and says no more; your safeword takes it out at once.");
    audit(sender, "CATHETER", t+" fit");
    return null;
  }
  // want: "open", "shut", or "" (turn it whichever way it isn't)
  function cathValve(sender, t, want){
    const g = cathOf(t); if (!g) return "no farm catheter in them";
    const r = rec(t), shut = !!(g.rec && g.rec.o === 1), now = Date.now();
    const toShut = want === "shut" ? true : want === "open" ? false : !shut;
    if (toShut === shut) return toShut ? "the valve's already shut" : "the valve's already open";
    const shutMin = shut && r.cath && r.cath.shutAt ? (now - r.cath.shutAt)/60000 : 0, long = shutMin >= CFG.CATHETER.LONG_MIN;
    r.cath = Object.assign(r.cath || { by: sender, fitAt: now }, toShut ? { shutAt: now, ached: 0 } : { shutAt: 0 });
    cathPut(t, toShut, Math.max(1, (g.until - now)/60000));
    emote("💧 "+cathLine(toShut ? "shut" : !long ? "open" : r.watersports ? "pourWs" : makesSemen(t) ? "pourSeed" : "pour", t, sender), t);
    if (long) arouse(t, 20);
    tell(t, "💧 "+plainName(sender)+(toShut ? " shut your valve. Nothin' gets past it now." : " opened your valve"+(shutMin >= 1 ? " after "+cathDur(shutMin)+" shut" : "")+"."));
    audit(sender, "CATHETER", t+" "+(toShut ? "shut" : "open")+(shutMin >= 1 ? " "+Math.round(shutMin)+"m" : ""));
    saveLedger();
    return null;
  }
  function cathOut(by, t, how){
    const r = rec(t), had = !!cathOf(t);
    if (r) r.cath = null;
    if (!had) return false;
    gearOff(t, "catheter", "catheter");
    if (how !== "self") emote("💧 "+cathLine("out", t, by), t);
    audit(by, "CATHETER", t+" out");
    return true;
  }
  // shut a while: they feel it, privately (the heartbeat, 17-heartbeat.js)
  function cathTick(now){
    now = now || Date.now();
    for (const [key, r] of Object.entries(L.people)){
      if (!r || !r.cath) continue;
      const mn = parseInt(key, 10);
      if (!cathOf(mn)){ r.cath = null; saveLedger(); continue; }   // (its time ran out, or a safeword took it)
      if (!r.cath.shutAt || !charFor(mn) || quietNow(mn)) continue;
      const m = (now - r.cath.shutAt)/60000;
      if (m < CFG.CATHETER.ACHE_MIN || now - (r.cath.ached || 0) < CFG.CATHETER.ACHE_MIN*60000) continue;
      r.cath.ached = now; saveLedger();
      privateLine(mn, cathLine(m >= 180 ? "ache3" : m >= 90 ? "ache2" : "ache1", mn), "emote");
      arouse(mn, 8, 90);
    }
  }
  function catheterCommand(sender, args, R){
    const r = rec(sender), a0 = String(args[0] || "").toLowerCase();
    if (!r || !r.roles || !r.roles.length){ R("That's just for folks on the books, sugar."); return true; }
    if (!a0){
      const g = cathOf(sender);
      R(switchStatus("catheter", !!r.catheterOn)+(g ? " The farm's catheter is in you, valve "+(cathShutNow(sender) ? "shut"+(r.cath && r.cath.shutAt ? " "+cathDur((Date.now() - r.cath.shutAt)/60000) : "") : "open")+"." : r.catheterOn ? " A proprietor, a farmhand, your owner or a lover can fit it: ?catheter <you>." : ""));
      return true;
    }
    if (/^(on|yes)$/.test(a0)){
      if (limitBlocks(sender, "catheter")){ R("Your hard limits rule that out, sugar, so I'll keep it off."); return true; }
      r.catheterOn = true; saveLedger(); audit(sender, "CATHETER", "on");
      R("💧 Catheter: ON. A proprietor, a farmhand, your owner or a lover can fit the farm's catheter (?catheter <you>) and work its valve (?valve <you> open or shut). You can't open it yourself. It needs your Companion's \"Farm can put real gear on me\". ?catheter off takes it out; your safeword takes it out at once.");
      return true;
    }
    if (/^(off|no)$/.test(a0)){ const was = cathOut(sender, sender, "self"); r.catheterOn = false; saveLedger(); audit(sender, "CATHETER", "off"); R("Catheter: off. "+(was ? "It's out, and it won't go in again." : "Nobody'll fit one.")); return true; }
    const t = /^(me|myself)$/.test(a0) ? sender : resolveTarget(args[0]);
    if (!t || !rec(t)){ R("?catheter on or off for yourself, or ?catheter <who> to fit the farm's catheter (?catheter <who> out to take it out), sugar."); return true; }
    if (t === sender){ R("Fittin' it is somebody else's job, sugar: a proprietor, a farmhand, your owner or a lover."+(r.catheterOn ? "" : " ?catheter on lets them.")); return true; }
    if (!cathHands(sender, t)){ R("Only a proprietor, a farmhand, or "+plainName(t)+"'s owner or a lover can do that, sugar."); return true; }
    if (/^(out|off|remove|take|pull)$/.test(String(args[1] || "").toLowerCase())){ R(cathOut(sender, t, "hand") ? "💧 It's out of "+plainName(t)+"." : plainName(t)+" hasn't got the farm's catheter in."); return true; }
    const had = !!cathOf(t), why = cathFit(sender, t);
    R(why ? "It won't go in "+plainName(t)+": "+why+"." : "💧 The farm's catheter is in "+plainName(t)+(had ? " again, shut, and its clock starts over" : ", valve shut")+", for "+CFG.CATHETER.HOURS+" hours. ?valve "+plainName(t)+" opens it.");
    return true;
  }
  function valveCommand(sender, args, R){
    const t = /^(me|myself)$/i.test(String(args[0] || "")) ? sender : resolveTarget(args[0]), a1 = String(args[1] || "").toLowerCase();
    if (!t || !rec(t)){ R("?valve <who> [open|shut], sugar: it turns the valve on the farm's catheter."); return true; }
    if (t === sender){ R("It isn't yours to turn, sugar. That's the point of it."); return true; }
    if (!cathHands(sender, t)){ R("Only a proprietor, a farmhand, or "+plainName(t)+"'s owner or a lover works that valve, sugar."); return true; }
    const why = cathValve(sender, t, /^(open|opened|loose|release)$/.test(a1) ? "open" : /^(shut|close|closed|lock)$/.test(a1) ? "shut" : "");
    if (why) R("💧 "+plainName(t)+": "+why+".");
    return true;
  }
  addCommand("catheter", { topic: "body", run: (c) => catheterCommand(c.sender, c.args, c.R) });
  addCommand("valve", { topic: "body", run: (c) => valveCommand(c.sender, c.args, c.R) });

  const CATH_LINES = {
    fit: [
      "%c fits a thin clear tube into %n, slow and careful and all the way in, and screws a little steel valve on the end. Click: shut.",
      "%n squirms as %c slides the farm's catheter home. A little steel valve on the end, and %c turns it shut with a smile.",
      "%c eases the catheter into %n till it's snug and deep, then gives the little valve a twist. Shut. Nothin' leaves %n now without say-so.",
    ],
    shut: [
      "%c turns %n's valve shut with a little click. Back to holdin' it.",
      "Click: %c shuts %n's valve again, and gives them a pat right where it aches.",
      "%c gives %n's valve a twist. Shut. %n whines.",
    ],
    open: [
      "%c opens %n's valve with a little click.",
      "%c turns %n's valve open, just like that.",
      "Click: %n's valve is open. %c doesn't say for how long.",
    ],
    pour: [
      "%c finally opens %n's valve, and %n sags with a long, shaky sigh as everything they've held back lets go at once.",
      "Click. %n's knees go weak as %c opens the valve at last, and the relief rolls through them in waves.",
      "%c turns the valve and %n melts, trembling, while it all drains out of them, slow and endless.",
    ],
    pourSeed: [
      "%c opens %n's valve at last, and everything they've been holdin' comes pumpin' down the tube in thick spurts, on and on, while %n shakes.",
      "Click. A heavy rope of seed shoots down %n's tube the second %c opens it, then another, and another. Hours of it.",
      "%n moans as %c turns the valve: all that backed-up seed comes pourin' out of them at once, thick and hot.",
    ],
    pourWs: [
      "%c opens %n's valve at last, and a hot golden stream runs down the tube, and keeps runnin', while %n goes red to the ears with relief.",
      "Click. %n whimpers as %c opens the valve and it all comes gushin' out of them, warm and golden and impossible to stop.",
    ],
    out: [
      "%c eases the farm's catheter out of %n, slow, and %n shivers all over.",
      "The catheter slides free of %n with a little gasp, and %c coils it up for next time.",
    ],
    ache1: [
      "%n shifts and squeezes their thighs together. The valve's shut, and somethin' in them is startin' to want out.",
      "A dull, full ache down low reminds %n the valve's still shut.",
      "%n fidgets. That little steel valve is all they can think about.",
    ],
    ache2: [
      "%n can't sit still. Everything's backed up behind that little steel valve, and it isn't theirs to open.",
      "The ache down low has gone heavy and hot. %n would beg, if beggin' worked on valves.",
      "%n presses their knees together and whimpers. Somebody else has to open it. Somebody else.",
    ],
    ache3: [
      "%n is achin' and full to burstin' behind that valve, and every step reminds them. Only somebody else can let it out.",
      "Hours shut. %n trembles, desperate and achin', squirmin' against the tube. The valve doesn't care.",
      "%n is past fidgetin' now: they're shakin'. The valve stays shut till somebody else says.",
    ],
  };
  if (W.__FARMHAND_TEST__) Object.assign(W, { __cathTick: (n) => cathTick(n), __cathOf: (mn) => cathOf(mn), __cathShutNow: (mn) => cathShutNow(mn), __catheterShut: (mn) => catheterShut(mn) });
