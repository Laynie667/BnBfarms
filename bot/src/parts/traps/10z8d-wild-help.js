  /* WHAT'S IN THIS FILE (10z8d-wild-help.js)
     HOLLERIN' FOR HELP, AND A RESCUE (Dec 29, from the systems review Laynie OK'd: "wild traps: a call for help, and a
     rescue after a long time alone"). What a wild trap leaves on somebody stays till somebody ELSE takes it off
     (10z8-wild-traps.js). Now:
     • ?holler: whoever's stuck in it tells the room where they are and that they need a hand; the staff on duty, their
       herd leader, and their owner and lovers in the room hear it in their own chat too. Once every 10 minutes. Gagged, it
       comes out muffled, but it comes out.
     • Nobody comes: the farm girl does. 45 minutes after a holler nobody answered, or 2 hours on the farm in it without
       one, she finds them and takes the kit off (their clothes go back on, as ever). Time off the farm doesn't count.
  */
  if (!CFG.WILD_HELP) CFG.WILD_HELP = { EVERY_MIN: 10, AFTER_HOLLER_MIN: 45, ALONE_MIN: 120 };
  const WILD_HELP_LINES = {
    holler: [
      "📣 %n hollers from %w: a wild trap's kit has them, and they can't get it off themselves. Somebody lend a hand!",
      "📣 \"Help!\" That's %n, from %w, stuck fast in what a wild trap left on 'em. It'll take somebody else to get 'em loose.",
      "📣 %n is callin' for help from %w, trussed up by a wild trap and goin' nowhere on their own.",
      "📣 %n's voice carries from %w: they're caught in a wild trap's kit, and they'd be mighty grateful for a pair of hands.",
      "📣 \"Anybody? Please?\" %n, over in %w, still wearin' everything a wild trap put on 'em.",
    ],
    muffled: [
      "📣 A muffled holler comes from %w: %n, gagged and stuck in a wild trap's kit, makin' all the noise they can. Somebody go see.",
      "📣 \"Mmmph! MMPH!\" %n's hollerin' round a gag from %w. A wild trap's got 'em good, and they need a hand.",
      "📣 Somethin' between a whimper and a shout drifts over from %w: %n, gagged and trussed by a wild trap, doin' their best.",
    ],
    rescue: [
      "🧺 The farm girl finds %n still stuck in %w, clucks her tongue, and unbuckles the lot. \"Nobody came for you, honey? Well, I did.\"",
      "🧺 Long enough. The farm girl comes out with her keys and a blanket, frees %n from the wild trap's kit, and rubs their wrists till the feelin' comes back.",
      "🧺 The farm girl spots %n across %w, still trussed up where the wild trap left 'em, and marches over to set 'em loose. \"Y'all just walked past 'em?\"",
      "🧺 The farm girl kneels by %n with her ring of keys, works every lock the wild trap left, and leaves 'em with a pat and a drink of water.",
    ],
    rescueHoller: [
      "🧺 The farm girl heard %n hollerin'. Nobody else came, so she did: keys out, kit off, and a cluck at everybody who didn't.",
      "🧺 \"I heard you the first time, sugar.\" The farm girl comes runnin' to %w and has %n out of the wild trap's kit in no time.",
      "🧺 Somebody had to answer %n's hollerin', and it ended up bein' the farm girl. She frees 'em and gives the room a look.",
    ],
    staff: "📣 %n is hollerin' for help from %w: a wild trap's kit, and it'll take somebody else to get it off. The farm girl goes herself in %m minutes if nobody does.",
  };
  // where they are, in words: the wild group's own label, else the zone's name, else just "the farm"
  function wildWhere(mn){
    const zs = zonesOf(mn);
    const g = zs.find(z => CFG.WILD.ZONES[z.group]);
    if (g) return CFG.WILD.ZONES[g.group].label;
    return zs.length ? "the " + zs[0].name.replace(/[-_]/g, " ") : "the farm";
  }
  const wildFill = (t, mn, m) => t.replace(/%n/g, plainName(mn)).replace(/%w/g, wildWhere(mn)).replace(/%m/g, String(m || ""));
  function wildHoller(sender, R){
    const r = rec(sender); if (!r) return R("📣 You'll need to be on the farm's books first, sugar.");
    if (!wildLeftOn(sender)) return R("📣 Nothin' a wild trap left is holdin' you, sugar. ?stuck if somethin' else is.");
    const now = Date.now(), H = CFG.WILD_HELP;
    if (now - (r.wildHoller || 0) < H.EVERY_MIN * 60000) return R("📣 You hollered already. Give folk a minute to come runnin'. The farm girl will come herself if nobody does.");
    r.wildHoller = now; saveLedger();
    const gagged = !!holeBlocked(sender, "mouth");
    emote(wildFill(pickFor(sender, gagged ? "wildMuffled" : "wildHoller", gagged ? WILD_HELP_LINES.muffled : WILD_HELP_LINES.holler), sender), sender);
    // the staff on duty, their herd leader, their owner and lovers, if they're here: in their own chat
    const told = new Set([sender, BOTMN()]);
    const leader = herdLeaderOf(sender);
    for (const C of (W.ChatRoomCharacter || [])){
      const m = C && C.MemberNumber; if (!m || told.has(m)) continue;
      const staff = isStaff(m) && (rec(m) || {}).onDuty !== false;
      if (staff || m === leader || trainKeyholder(m, sender)){ told.add(m); tell(m, wildFill(WILD_HELP_LINES.staff, sender, H.AFTER_HOLLER_MIN)); }
    }
    audit(sender, "WILDHOLLER", wildWhere(sender));
    return R("📣 You holler for help. Anybody about heard it. If nobody comes in " + H.AFTER_HOLLER_MIN + " minutes, the farm girl will.");
  }
  // every heartbeat: time in it on the farm adds up, and nobody comin' means she does
  function wildHelpTick(now){
    now = now || Date.now();
    const dt = state.wildHelpAt ? Math.min(120000, now - state.wildHelpAt) : 0; state.wildHelpAt = now;
    const H = CFG.WILD_HELP, here = new Set((W.ChatRoomCharacter || []).map(C => C && C.MemberNumber));
    for (const r of Object.values(L.people || {})){
      if (!r || !(r.wildAlone || r.wildHoller || (r.gear && Object.values(r.gear).some(g => g && g.src === "wild")))) continue;
      const mn = r.mn;
      if (!wildLeftOn(mn)){ if (r.wildAlone || r.wildHoller){ r.wildAlone = 0; r.wildHoller = 0; } continue; }
      if (!here.has(mn) || heldByTrap(mn)) continue;   // off the farm, or somethin' else has them right now
      r.wildAlone = (r.wildAlone || 0) + dt;
      const hollered = r.wildHoller && now - r.wildHoller >= H.AFTER_HOLLER_MIN * 60000;
      if (!hollered && r.wildAlone < H.ALONE_MIN * 60000) continue;
      const line = wildFill(pickFor(mn, hollered ? "wildRescueH" : "wildRescue", hollered ? WILD_HELP_LINES.rescueHoller : WILD_HELP_LINES.rescue), mn);
      r.wildAlone = 0; r.wildHoller = 0;
      emote(line, mn);
      audit(BOTMN(), "WILDRESCUE", mn + (hollered ? " after a holler" : " after a long while alone"));
      later(() => { try { wildLetGo(mn); } catch(e){ warn("wild rescue:", e); } }, 2500);
    }
  }
  addCommand("holler", { topic: "traps", run: (c) => wildHoller(c.sender, c.R) });
  if (W.__FARMHAND_TEST__) Object.assign(W, { __trapWhyNot: (m, k) => trapWhyNot(m, k), __wildHelpTick: (n) => wildHelpTick(n), __wildWhere: (m) => wildWhere(m), __WILD_HELP_LINES: WILD_HELP_LINES });
