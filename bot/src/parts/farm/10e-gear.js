  /* WHAT'S IN THIS FILE (10e-gear.js)
     Milkin' gear read off people: BC Lactation Pump, Echo's pump and milk vendor (only when switched
     on), fuck machine / Sybian (and a jar loaded into them), funnel gags. Milks at matchin' rates with
     emotes.
  */
  /* ═══════════ MILKING GEAR ═══════════
     What people are wearin' anywhere on the farm, read straight off them:
       BC Lactation Pump (ItemNipples) · Echo's portable breast pump (ItemTorso "便携乳泵") ·
       Echo's milk vendor (ItemDevices "奶贩") · BC Fuck Machine and Sybian (ItemDevices) · BC Funnel Gag
     Pumps and the vendor milk 'em at CFG.GEAR rates, with emotes now and then. Machines can carry a
     loaded seed jar (?machine load), and a fitted funnel gag is a fine place to finish. */
  const typeRec = it => (it && it.Property && it.Property.TypeRecord) || {};
  function wornItem(mn, group, name){
    const C = charFor(mn);
    return C && Array.isArray(C.Appearance) ? C.Appearance.find(x => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === group && x.Asset.Name === name) || null : null;
  }
  function funnelOn(mn){
    const C = charFor(mn);
    return !!(C && Array.isArray(C.Appearance) && C.Appearance.find(x => x && x.Asset && x.Asset.Name === "FunnelGag" &&
      x.Property && (x.Property.Type === "Funnel" || typeRec(x).typed === 1)));
  }
  // { milk: { kind, name, level 1-4, ml a minute }, machine: { name, intensity 0-3 }, funnel }
  function gearOf(mn){
    const C = charFor(mn), g = {};
    if (!C) return g;
    const pump = wornItem(mn, "ItemNipples", "LactationPump");
    if (pump){
      let lv = Math.min(4, Number(pump.Property && pump.Property.SuctionLevel) || Number(typeRec(pump).typed) || 0);
      // (Dec 29, seen live: the leeches' "Udder Cups" took the place of a runnin' pump, came on switched off, and the farm
      // told them their pump "isn't runnin'") cups the farm put on itself are the farm's: they milk at their middle setting
      // (and read the way the game packs long descriptions: the raw one didn't start with the tag, Dec 29)
      if (lv <= 0 && pump.Craft && /^\s*BnB Farm gear\./.test(String(craftDesc(pump.Craft) || ""))) lv = 2;
      if (lv > 0) g.milk = { kind: "pump", name: "milk pump", level: lv, ml: CFG.GEAR.PUMP_ML[lv] };
      else g.idle = "milk pump";   // worn but switched off (gearTick tells them, once)
    }
    // Echo's pump and vendor: the cup bein' attached ("s"/"m" module) isn't the same as runnin'.
    // They're vibratin'-type items, so the strength they're set to (Intensity, -1 = off) is what counts.
    const arousal = Math.max(0, Math.min(100, (C.ArousalSettings && C.ArousalSettings.Progress) || 0));
    const intensityOf = it => (it && it.Property && typeof it.Property.Intensity === "number") ? it.Property.Intensity : -1;
    const echo = (name, it) => {
      const i = intensityOf(it);   // 0-3 once it's switched on
      const mix = Math.min(1, 0.6*i/3 + 0.4*arousal/100);   // mostly the setting, a bit how worked up they are
      return { kind: "echo", name, level: i + 1, ml: Math.round(CFG.GEAR.ECHO_ML_MIN + (CFG.GEAR.ECHO_ML_MAX - CFG.GEAR.ECHO_ML_MIN)*mix) };
    };
    const ep = wornItem(mn, "ItemTorso", "便携乳泵");
    if (ep && !g.milk){ if (typeRec(ep).s === 0 && intensityOf(ep) >= 0) g.milk = echo("portable breast pump", ep); else g.idle = g.idle || "portable breast pump"; }
    const ev = wornItem(mn, "ItemDevices", "奶贩");
    if (ev && !g.milk){ if (typeRec(ev).m === 1 && intensityOf(ev) >= 0) g.milk = echo("milk vendor", ev); else g.idle = g.idle || "milk vendor"; }
    for (const [n, label] of [["FuckMachine", "fuck machine"], ["Sybian", "Sybian"]]){
      const m = wornItem(mn, "ItemDevices", n), i = m && m.Property && typeof m.Property.Intensity === "number" ? m.Property.Intensity : -1;
      if (m) g.machine = { name: label, intensity: i };
    }
    g.funnel = funnelOn(mn);
    return g;
  }

  const GEAR_LINES = {
    // (Dec 25) these go out as written, never fitted to the body: so nipples, which everybody has, and no {tags}
    pump: [
      ["The milk pump on %n%'s nipples gives a soft, steady little tug. Milk beads and drips into the bottles, +%ml%.",
       "%n%'s pump hums along nice and gentle, coaxin' out warm milk a drop at a time, +%ml%.",
       "The little pump on %n% sucks so lazy it's more of a nuzzle, and a thin white bead rolls into each bottle, +%ml%.",
       "%n%'s nipples sit snug in the pump's cups gettin' a slow, sleepy suckle, and the bottles warm up a drop at a time, +%ml%.",
       "Tick, tug, rest. %n%'s pump is set soft, and the milk slips out of 'em without hardly a fuss, +%ml%."],
      ["The milk pump pulls in a slow, firm rhythm, and %n%'s nipples stretch into the cups with every draw, +%ml%.",
       "Milk runs in steady streams down the pump's tubes from %n%'s swollen nipples, +%ml%.",
       "%n%'s pump has settled into a good farm rhythm, and the milk answers every pull with a warm little spurt, +%ml%.",
       "The bottles on %n%'s pump slosh every time they shift, and the pump keeps pullin', steady as a heartbeat, +%ml%.",
       "%n% can feel every draw of the pump right down in their chest, a firm tug and then a warm rush, +%ml%."],
      ["The pump on %n% sucks hard, stretchin' those nipples long, and the bottles fill fast. %n% squirms in it, +%ml%.",
       "%n%'s milk pump is cranked up high. Every pull wrings a hot spurt of milk out of 'em, +%ml%.",
       "%n%'s pump is chatterin' on its hoses, haulin' their nipples long and dark, and milk spits into the bottles in hot jets, +%ml%.",
       "There's no rest in %n%'s pump at this settin'. It yanks and yanks, and they whimper with every hot spurt, +%ml%.",
       "%n%'s nipples are swollen fat in the pump's cups, and every hard pull drags a fresh squirt of milk out of them, +%ml%."],
    ],
    echo: [
      ["The %g% on %n% sighs along, and a thin line of milk creeps up the hose, +%ml%.",
       "%n%'s %g% works slow and patient. Drip, drip, into the tank, +%ml%.",
       "The %g% barely whispers on %n%, a soft tug now and then, and a few warm drops wander up toward the tank, +%ml%.",
       "%n% hardly notices the %g% is on till they look down and see the milk creepin' along the hose, +%ml%.",
       "The %g% suckles at %n% like a sleepy calf, and the tank gets a lazy little splash, +%ml%."],
      ["Milk flows steady up the %g%'s hose from %n%'s nipples, and the tank's fillin' nicely, +%ml%.",
       "The %g% has %n% let down good now: warm milk pulses up the line with every pull, +%ml%.",
       "The %g% hums along on %n% at a good workin' pace, and the tank fills with a soft, steady gurgle, +%ml%.",
       "%n% has gone dreamy in the %g%, and the milk keeps climbin' the hose a warm pulse at a time, +%ml%.",
       "The %g%'s tank is fillin' up white, and %n%'s nipples tingle every time the pull comes round again, +%ml%."],
      ["%n% is so worked up the %g% can barely keep up. Milk gushes up the hoses into the tank, +%ml%.",
       "The %g%'s tank sloshes as %n%, flushed and needy, pours milk into it, +%ml%.",
       "The %g% is goin' flat out on %n%, hoses jumpin', and the tank fills so fast it foams, +%ml%.",
       "%n% is moanin' over the %g%'s racket, and it hauls milk out of them in hot, heavy gulps, +%ml%.",
       "Every hard pull of the %g% wrings a squeal and a gush out of %n%, and the tank's near brimmin', +%ml%."],
    ],
    machine: [
      "The %g% under %n% ticks over slow, just enough to keep 'em squirmin'.",
      "The %g% works %n% in a steady rhythm. They can't sit still.",
      "The %g% pounds away at %n%. They're a moanin', shakin' mess on it.",
      "The %g% is flat out, and %n% is wailin'. Somebody's gonna have to peel 'em off it.",
    ],
  };
  function gearLine(mn, kind, level, name, mlGot){
    const alt = addonLine(kind, lineInfo(mn, { level, gear: name, ml: ml(mlGot || 0) }));   // the dairy add-on's lines, if it's in
    if (alt) return alt;
    const set = kind === "machine" ? GEAR_LINES.machine : GEAR_LINES[kind][level <= 1 ? 0 : level <= 2 ? 1 : 2];
    const raw = kind === "machine" ? set[Math.max(0, Math.min(3, level))] : set[Math.floor(Math.random()*set.length)];
    return raw.replace(/%n%/g, plainName(mn)).replace(/%g%/g, name).replace(/%ml%/g, ml(mlGot || 0));
  }

  // every heartbeat: pumps and the vendor milk, machines run (and may carry a loaded jar), with emotes now and then
  function gearTick(){
    const dtMin = CFG.HEARTBEAT_MS/60000, now = Date.now();
    state.machineLoads = state.machineLoads || new Map();
    for (const C of (W.ChatRoomCharacter||[])){
      const mn = C.MemberNumber;
      if (mn === CFG.BOT_MEMBER || !rec(mn)) continue;
      const g = gearOf(mn), p = prodOf(mn), jitter = () => CFG.GEAR.EMOTE_MIN*60000*(0.75 + Math.random()*0.5);
      if (g.milk && makesMilk(mn) && !milkDenied(mn)){
        // (Dec 29, Laynie OK'd: pumps scale with how full they are) on top of the gear's own trickle, it pulls a share of
        // what's in there each minute, by how hard it's set: a brimmin' udder gushes, a near-empty one gives drops
        const pull = g.milk.ml + (CFG.GEAR.PUMP_FULL_FRAC || 0) * Math.max(0, Math.min(4, g.milk.level || 1)) / 4 * Math.max(0, p.milk || 0);
        const got = drainMilk(mn, pull * dtMin);
        p.gearMl = (p.gearMl || 0) + got;
        if (got > 0 && now >= (p.gearNext || 0)){ p.gearNext = now + jitter(); emote("🥛 "+gearLine(mn, g.milk.kind, g.milk.level, g.milk.name, p.gearMl), mn); sound(mn, "pump"); p.gearMl = 0; }
        if (got > 0 && p.milk < 1 && !p.gearDry){ p.gearDry = true; emote("🥛 "+(addonLine("gearDry", lineInfo(mn, { gear: g.milk.name })) || "The "+g.milk.name+" pulls "+plainName(mn)+" plumb dry. Every last drop's in the tank, sugar."), mn); }
        // (Dec 28, seen live: "Portable doesnt seem to work", put on right after a milkin' left them empty.) Runnin' on
        // nothin' from the start said nothin' at all, so it looked broken: they're told, once, till they fill back up.
        else if (got <= 0 && p.milk < 1 && !p.gearDry){ p.gearDry = true; tell(mn, "🥛 Your "+g.milk.name+"'s runnin', sugar, but there's nothin' in you to give just now. It starts pullin' again on its own once you fill back up."); }
        if (p.milk >= 1) p.gearDry = false;
      }
      // the same for a pump that can't milk them at all: once each time it goes on, so they know it isn't broken
      const note = !g.milk ? (g.idle ? "idle" : "") : !makesMilk(mn) ? "notMilk" : milkDenied(mn) ? "denied" : "";
      if (!g.milk && !g.idle) p.gearNote = null;
      else if (note && p.gearNote !== note){
        p.gearNote = note;
        const nm = (g.milk || {}).name || g.idle;
        tell(mn, note === "idle" ? "🥛 Your "+nm+"'s on you, but it isn't runnin': fit its cup and switch it on in its own settings, and the farm counts every drop it pulls."
          : note === "notMilk" ? "🥛 Your "+nm+"'s runnin', but the farm doesn't have you down as makin' milk, so it pulls nothin'. ?milkable on changes that."
          : "🥛 Your "+nm+"'s runnin', but your milk's bein' held back right now, so it pulls nothin' till that's over.");
      } else if (!note && g.milk) p.gearNote = null;
      if (g.machine && g.machine.intensity >= 0){
        const load = state.machineLoads.get(mn);
        if (load && now - load.at > CFG.GEAR.MACHINE_LOAD_MIN*60000) state.machineLoads.delete(mn);
        else if (load){
          state.machineLoads.delete(mn);
          const err = inseminate(load.staff, mn, load.jar, load.hole, g.machine.name);
          if (err) tell(load.staff, "⚙️ The "+g.machine.name+" couldn't do it: "+err);
        }
        if (now >= (p.machineNext || 0)){ p.machineNext = now + jitter(); emote("⚙️ "+gearLine(mn, "machine", g.machine.intensity, g.machine.name), mn); sound(mn, "machine"); }
      }
    }
  }

