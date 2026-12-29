  /* WHAT'S IN THIS FILE (10v7-symbiote-deeper.js)
     SYMBIOTES, DEEPER (Dec 29, Laynie's list: "symbiote stages, hungry symbiotes", from the ideas folks gave her helper:
     symbiotes that take root, that dose, and that leave a craving when they're hungry).
     • IT DOSES: from its second stage, fed and content, now and then it gives its host a dose of its own makin'
       (every CFG.SYM.DOSE_MIN minutes or so): livin' latex an aphrodisiac (a sensitiser too once it's full grown),
       milk moss a lactation dose (let-down drops too once it's bloomed), the nestling fertility (a heat mist too once
       it's full grown). Their limits still rule, quiet time skips it, and a hungry one keeps it to itself.
     • IT ROOTS IN: full grown for CFG.SYM.ROOT_MIN minutes, it's rooted, and ?symbiote off takes askin' twice (the
       second within CFG.SYM.LETGO_MIN minutes): the first time it clings. The SAFEWORD still takes it off at once.
     • THE TROUGH FEEDS IT: eatin' at feedin' time (10y2g-flavours.js) feeds it a little: CFG.SYM.TROUGH_H hours, where
       a proper feed gives CFG.SYM.FEED_ADD_H.
     • HUNGER TEACHES A CRAVING: a hungry symbiote that's finally given a load it eats makes that load count
       CFG.SYM.HOOK_X times towards Hooked (only for somebody who said ?hooked on, 10y2f-hooked.js).
     • LIVIN' LATEX GROWS A FIFTH STAGE: it seals itself into a corset that pulls in with every breath.
     • LIVIN' LATEX TAKES HOLD (Dec 29, Laynie's list: "Living latex ... and restraints: improve them"). Grown to the body
       (CFG.SYM.BIND_AT, stage 3) and fed, now and then (about every CFG.SYM.BIND_MIN minutes) it flows into a restraint
       of its own for a while (about CFG.SYM.BIND_HOLD_MIN): mitts or a leg binder from the body stage, an armbinder
       from the heels, a sheath over the mouth once it's the corset. One at a time, and it melts back on its own. Their
       limits and their "Gear the farm leaves off me" list rule; quiet time, a trap, a pen, the bench or the stall skip
       it; the safeword, quiet time or ?symbiote off melts it at once (gear source "latex").
  */
  { const d = { DOSE_MIN: 45, DOSE_AT: 2, ROOT_MIN: 60, LETGO_MIN: 5, TROUGH_H: 1, HOOK_X: 1.5 }; for (const k in d) if (CFG.SYM[k] === undefined) CFG.SYM[k] = d[k]; }

  // ── livin' latex, stage five: the corset ──
  SYMBIOTES.latex.stages = 5;
  SYM_GEAR.latex.push({ at: 5, slot: "corset", name: "Livin' Latex (corset)", items: ["HeavyLatexCorset"], color: LATEX_BLACK,
    desc: "The livin' latex has thickened round the waist into a corset, glossy black and hard as boning. It draws in a little with every breath and never quite lets back out." });

  // ── livin' latex takes hold ──
  { const d = { BIND_MIN: 50, BIND_HOLD_MIN: 15, BIND_AT: 3 }; for (const k in d) if (CFG.SYM[k] === undefined) CFG.SYM[k] = d[k]; }
  const LATEX_BINDS = [
    { at: 3, slot: "mitts", x: "hands", name: "Livin' Latex (mitts)", items: ["LatexBondageMitts"], limit: /\b(mitt|restrain|bondage)/i, tell: "your hands are mitts.",
      desc: "The livin' latex has balled both hands into smooth black mitts, the fingers folded away inside. It'll give them back when it's ready." },
    { at: 3, slot: "legs", x: "legs", name: "Livin' Latex (leg binder)", items: ["SeamlessLegBinder"], limit: /\b(binder|restrain|bondage|immobil)/i, tell: "your legs are bound together.",
      desc: "The livin' latex has flowed both legs together into one glossy sheath, thigh to ankle. Little steps, or none." },
    { at: 4, slot: "arms", x: "arms", name: "Livin' Latex (armbinder)", items: ["SeamlessLatexArmbinder"], limit: /\b(armbinder|binder|restrain|bondage|immobil)/i, tell: "your arms are bound behind you.",
      desc: "The livin' latex has drawn both arms behind the back and sealed them into one seamless black sleeve, elbows touchin'. It hums." },
    { at: 5, slot: "lips", x: "mouth", name: "Livin' Latex (sheath)", items: ["LatexSheathGag"], limit: /\b(gag|mute|silen)/i, tell: "your mouth's sealed over.",
      desc: "A smooth black sheath of the livin' latex has closed over the mouth, a soft tongue of it pressed inside. Only noises now." },
  ];
  // symbioteTick (10v4-symbiotes.js) calls this for latex that's here: it lets go when its time's up, and takes hold again
  // now and then while it's fed
  function latexBindTick(mn, g, now, hungry){
    const F = CFG.SYM, r = rec(mn); if (!r || g.kind !== "latex" || !F.BIND_MIN) return false;
    const h = g.bind;
    if (h){
      if (now < h.until) return false;
      g.bind = null; g.bindAt = now + F.BIND_MIN*60000*(0.7 + Math.random()*0.6);
      const had = !!(r.gear && r.gear[h.slot] && r.gear[h.slot].src === "latex");
      if (had){ gearOff(mn, h.slot, "latex"); emote(SYMBIOTES.latex.icon+" "+symLine("latexLetGo", mn, { x: h.x }), mn); }
      saveLedger(); if (had) syncCompanions(true);
      return had;
    }
    if (hungry || g.stage < F.BIND_AT) return false;
    if (!g.bindAt){ g.bindAt = now + F.BIND_MIN*60000*(0.5 + Math.random()*0.5); return false; }
    const p = prodOf(mn);
    if (now < g.bindAt || quietNow(mn) || heldByTrap(mn) || r.penned || r.benched || (p && p.stall)) return false;
    g.bindAt = now + F.BIND_MIN*60000*(0.7 + Math.random()*0.6);
    const lim = String(r.limits || "");
    const can = LATEX_BINDS.filter(b => g.stage >= b.at && !b.limit.test(lim) && !(r.gear && r.gear[b.slot] && r.gear[b.slot].until > now) && !gearBlocked(mn, b.slot));
    if (!can.length){ saveLedger(); return false; }
    const b = can[Math.floor(Math.random()*can.length)], mins = F.BIND_HOLD_MIN*(0.7 + Math.random()*0.6);
    if (!gearOn(mn, b.slot, b.name, b.desc, mins + 2, "latex", { items: b.items, color: LATEX_BLACK, quiet: true })){ saveLedger(); return false; }
    g.bind = { slot: b.slot, x: b.x, until: now + mins*60000 };
    saveLedger(); syncCompanions(true); audit(BOTMN(), "LATEX_BIND", mn+" "+b.slot);
    emote(SYMBIOTES.latex.icon+" "+symLine("latexBind_"+b.slot, mn), mn);
    tell(mn, SYMBIOTES.latex.icon+" Your livin' latex has taken hold: "+b.tell+" It lets go in about "+Math.max(1, Math.round(mins))+" minutes. Your safeword melts it at once.");
    return true;
  }

  // ── it doses ──
  const SYM_DOSE = {
    latex:    { low: "aphrodisiac", top: "aphrodisiac sensitiser" },
    moss:     { low: "lactation", top: "lactation, let-down drops" },
    nestling: { low: "fertility", top: "fertility, heat mist" },
  };
  const symDoseText = (g) => { const D = SYM_DOSE[g.kind]; return D ? (g.stage >= SYMBIOTES[g.kind].stages ? D.top : D.low) : ""; };
  // symbioteTick (10v4-symbiotes.js) calls this for a fed one that's here
  function symDose(mn, g, now){
    const F = CFG.SYM, S = SYMBIOTES[g.kind];
    if (!F.DOSE_MIN || !S || g.stage < F.DOSE_AT || quietNow(mn)) return false;
    if (!g.doseAt){ g.doseAt = now + F.DOSE_MIN*60000*(0.4 + Math.random()*0.4); return false; }   // (the first a while after it's grown)
    if (now < g.doseAt) return false;
    g.doseAt = now + F.DOSE_MIN*60000*(0.8 + Math.random()*0.4);
    // (quietly: the shot's own lines talk about a needle, and there isn't one. Its own line instead.)
    const ok = applyShot(mn, BOTMN(), symDoseText(g), { auto: true, quiet: true, heatH: 1 });
    if (ok){
      g.doses = (g.doses || 0) + 1; audit(BOTMN(), "SYMBIOTE_DOSE", mn+" "+g.kind+" "+g.stage);
      emote(S.icon+" "+symLine("dose_"+g.kind, mn), mn);
      tell(mn, S.icon+" Your "+S.name+" dosed you: "+symDoseText(g)+".");
    }
    saveLedger();
    return ok;
  }

  // ── it roots in ──
  function symRooted(g, now){ const S = g && SYMBIOTES[g.kind]; return !!S && g.stage >= S.stages && (now || Date.now()) - (g.stageAt || 0) >= CFG.SYM.ROOT_MIN*60000; }
  // ?symbiote off when it's rooted: the first ask it clings (true: handled), the second within LETGO_MIN it lets go (false)
  function symLetGoHold(mn, R){
    const r = rec(mn), g = r && r.symbiote, now = Date.now();
    if (!g || !symRooted(g, now)) return false;
    if (g.letGo && now - g.letGo <= CFG.SYM.LETGO_MIN*60000){ g.letGo = 0; return false; }
    g.letGo = now; saveLedger();
    emote(SYMBIOTES[g.kind].icon+" "+symLine("cling_"+g.kind, mn), mn);
    R("It's rooted in deep, sugar, and it doesn't want to go. Say ?symbiote off once more in the next "+CFG.SYM.LETGO_MIN+" minutes and it'll let go, slow. Your safeword takes it off at once, as ever.");
    return true;
  }
  // ?symbiote's status, the new bits
  function symStatusMore(g){
    const now = Date.now(), D = SYM_DOSE[g.kind], bits = [];
    if (D && g.stage >= CFG.SYM.DOSE_AT) bits.push("Fed, it doses you now and then with "+symDoseText(g)+(g.doses ? ", "+g.doses+" so far" : "")+".");   // (no round brackets: a whisper turns them square)
    if (symRooted(g, now)) bits.push("It's rooted in: sendin' it off takes askin' twice.");
    if (g.kind === "latex" && g.bind && g.bind.until > now) bits.push("It's holdin' your "+g.bind.x+" just now, for about "+Math.max(1, Math.round((g.bind.until - now)/60000))+" more minutes.");
    else if (g.kind === "latex" && CFG.SYM.BIND_MIN && g.stage >= CFG.SYM.BIND_AT) bits.push("Now and then it takes hold of you for a while.");
    return bits.length ? " "+bits.join(" ") : "";
  }

  // ── hunger teaches a craving (hookedDose, 10y2f-hooked.js) ──
  function symHookX(mn, kind, hole){
    try {
      if (kind !== "cum" || !symOn(mn)) return 1;
      const g = rec(mn).symbiote, now = Date.now();
      if (!(g.kind === "latex" || (g.kind === "nestling" && (hole === "vulva" || hole === "butt")))) return 1;
      const hungry = now - g.fedAt > CFG.SYM.HUNGRY_MIN*60000 || now - (g.hungryFed || 0) < 60000;   // (or it was, a moment ago: whichever heard the load first)
      return hungry ? CFG.SYM.HOOK_X : 1;
    } catch(e){ return 1; }
  }

  Object.assign(SYM_LINES, {
    latexBind_mitts: ["%n's livin' latex ripples down their wrists and swallows both hands, foldin' the fingers away into smooth black mitts. It isn't askin'.",
      "The latex on %n's hands goes thick and close, and their fingers are gone into two glossy black paws. They flex them. Nothin' happens.",
      "Somethin' pleases the latex. It closes over %n's hands like a fist closin', and leaves them two round black mitts and no fingers at all.",
      "%n reaches for somethin', and the latex decides they won't. It folds their fingers down and seals over them, smooth and shinin'."],
    latexBind_legs: ["The latex on %n's legs runs together at the knees and keeps goin', till both legs are one glossy black sheath, thigh to ankle. They wobble.",
      "%n's legs are pulled together by the suit on them. The latex seals the gap and squeezes, and now there's only little hops and tiny steps.",
      "The livin' latex binds %n's legs into one, smooth and seamless, and gives a satisfied squeeze from hip to heel.",
      "%n takes a step and finds they can't: the latex has zipped their thighs together, then their knees, then their ankles, without a seam to show for it."],
    latexBind_arms: ["%n's arms are drawn back by their own latex, elbows pressed together, and it seals them into one long glossy sleeve behind their back. Their chest is pushed out. It likes that.",
      "The latex sleeves on %n's arms flow backwards and meet, and fuse, and pull. Their arms are folded away behind them in one seamless black binder.",
      "Without any warnin' at all, %n's arms are behind their back, wrapped in a single slick sheath of latex. It hums against them, pleased with itself.",
      "%n's elbows are tugged back, slow and firm, till they touch. The latex wraps them there, wrists to shoulders, and holds them like that."],
    latexBind_lips: ["The latex climbs %n's throat and closes over their mouth in a smooth black sheath. A soft tongue of it slides in and settles. Only noises now.",
      "%n opens their mouth to say somethin', and the latex takes the chance: it seals over their lips, slick and warm, with a plug of itself pressed inside.",
      "A gloss of black creeps up over %n's chin and seals their mouth shut. The latex has heard enough out of them for a while.",
      "The latex on %n's neck rises like a tide and covers their mouth, and a fat soft tongue of it fills it. They can hum. That's about all."],
    latexLetGo: ["The latex softens and gives %n back their %x, meltin' into the rest of itself like it was never anywhere else.",
      "With a slow, wet ripple, the latex lets go of %n's %x. It's had its fun. For now.",
      "%n's livin' latex goes slack where it was holdin' them and flows back into its place, and gives them back their %x.",
      "The latex loosens its grip on %n's %x all at once, and settles back to a shine on their skin, like nothin' happened."],
    grow_latex_5: [
      "The livin' latex thickens round %n's middle and draws itself in, tighter and tighter, till it's a corset that pulls in with every breath they take.",
      "%n gasps as the latex seals itself round their waist and cinches down hard. It's grown itself a corset, and it never asked.",
      "Glossy black bands harden round %n's waist and squeeze. The latex has made them a corset, and it takes a little more with every breath.",
    ],
    dose_latex: [
      "The livin' latex gives %n a slow, warm squeeze all over, and somethin' sweet seeps from it into their skin. They go pink and squirmy in a minute flat.",
      "%n's second skin tightens and tingles, and they feel it: the latex is feedin' them back, a little warm dose of want, right through the skin.",
      "A shiver runs all down %n's glossy black body. The latex has just dosed them with somethin' that makes every inch of it feel like a hand.",
      "The latex hugs %n tight and lets somethin' hot soak in everywhere it touches. They squirm, needy, and it seems very pleased with itself.",
    ],
    dose_moss: [
      "The milk moss hums and goes warm on %n's chest, and a heavy, achin' fullness starts up under it. It's fed them back somethin' to bring the milk.",
      "Tiny green fronds on %n's chest stir, and their nipples tingle and swell. The moss is dosin' them for more milk.",
      "{t}%n's tits go tight and heavy under the moss as it seeps somethin' sweet into them, and their teats bead up wet.",
      "{nt}%n's chest goes tight and heavy under the moss as it seeps somethin' sweet in, and their nipples bead up wet.",
      "The moss smells sweet all at once, and %n's chest swells warm and heavy under it, ready to give.",
    ],
    dose_nestling: [
      "Somethin' low in %n's belly stirs and goes warm, and a slow, achin' want spreads out from it. The nestling's gettin' them ready to catch.",
      "%n presses a hand low on their belly as the nestling shifts and sends a warm, heavy throb all through them. They're ripe, and they can feel it.",
      "The nestling curls tighter inside %n and somethin' warm blooms out from it. Their hips roll without them meanin' them to.",
      "A soft flutter deep in %n's belly, then warmth, then want. The nestling's dosed them to take.",
    ],
    cling_latex: [
      "%n tries to peel the latex loose and it only squeezes tighter, holdin' on everywhere at once. It's rooted in, and it isn't goin' for one askin'.",
      "The livin' latex shivers and clings, sealin' itself back down everywhere %n's fingers lift it. It wants to stay.",
      "%n tugs at their glossy second skin and it tugs right back, snug and stubborn. It's grown into them now.",
    ],
    cling_moss: [
      "%n tries to brush the moss away and it only digs its soft little roots in deeper, hummin' unhappily.",
      "The moss on %n's chest clings like it's grown there for years, and it's got no plans to go for one askin'.",
      "%n scrapes at the moss and it shivers and holds on tight, roots and all.",
    ],
    cling_nestling: [
      "%n tells the nestling it's time to go, and it curls up tighter and deeper, warm and stubborn, and stays put.",
      "Low in %n's belly the nestling squirms and settles deeper. It heard them. It just doesn't want to go.",
      "%n presses on their belly and the nestling presses back, snug and stubborn. Not yet, it seems to say.",
    ],
    trough_latex: [
      "The latex drinks up the slop that runs down %n's chin, every drop, and ripples happily.",
      "Every bit %n spills at the trough gets lapped up by the latex on their skin. It isn't fussy, so long as it's fed.",
      "The latex soaks up whatever %n doesn't swallow at the trough and goes warm and glossy.",
    ],
    trough_moss: [
      "The moss drinks the trough water that drips down %n's chest and perks right up.",
      "%n leans in to the trough and the moss on their chest drinks every splash, greener for it.",
      "The moss gets its share of %n's supper, everything that dribbles, and hums contentedly.",
    ],
    trough_nestling: [
      "The nestling stirs, content, as %n's belly fills up at the trough. A full host is a happy nestling.",
      "%n eats, and low in their belly the nestling settles, warm and fed for now.",
      "The nestling takes its share of %n's supper and curls up warm and quiet.",
    ],
  });
  if (W.__FARMHAND_TEST__) Object.assign(W, { __latexBind: (mn, hungry) => { const r = rec(mn), g = r && r.symbiote; return g ? latexBindTick(mn, g, Date.now(), !!hungry) : null; } });
  if (W.__FARMHAND_TEST__) Object.assign(W, { __symDose: (mn) => { const r = rec(mn); if (!r || !r.symbiote) return null; r.symbiote.doseAt = 1; return symDose(mn, r.symbiote, Date.now()); },
    __symRooted: (mn) => { const r = rec(mn); return !!(r && r.symbiote && symRooted(r.symbiote)); }, __symHookX: (mn, k, h) => symHookX(mn, k, h), __symbioteFed: (mn, how, hole) => symbioteFed(mn, how, hole) });
