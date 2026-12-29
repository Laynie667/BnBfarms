  /* WHAT'S IN THIS FILE (10y2f-hooked.js)
     HOOKED (Dec 29). Laynie: "for the addictions, like with cum, could be addicted to multiple sources and only the source
     and the addicted one would know/see it."

     • ?hooked on lets it start (off by default; a limit with addict/hooked/craving in it keeps it off for good). Every load
       that goes in them feeds a taste for it: one for anybody's cum, and one for that person's own, if it was a person.
       Nursin' off somebody does the same for milk. A mouthful counts half again: tastin' it is what hooks.
     • Each taste climbs through four stages: Got a taste (10), Hooked (35), Can't go without (65), Owned by it (90). The
       more hooked they are, the less each dose moves it. Time without fades it, slower the deeper it's sunk.
     • Hooked and past: hours without it and they crave. Their own chat hears it (stronger by the stage), a fix brings the
       relief, and the person it's for hears about it quietly, in their own chat (?hooked quiet stops that).
     • Who sees what: the hooked one sees their own list (?hooked); the one they're hooked on sees who's hooked on them
       (?hooked mine). Nobody else: not the staff, not the proprietors, not the Companion's shared state, not the log.
       ?hooked show on lets the room see them fidget when it's bad (never what for). Off by default.
     • ?hooked off pauses it all; ?hooked clear wipes it; a safeword rests the cravings two hours.
  */
  LIMIT_WORDS.hooked = /\b(addict\w*|hooked|dependen\w*|craving\w*|withdrawal\w*)\b/i;
  const HOOK_STAGES = [
    { at: 0,  name: "" },
    { at: 10, name: "got a taste" },
    { at: 35, name: "hooked" },
    { at: 65, name: "can't go without" },
    { at: 90, name: "owned by it" },
  ];
  const hookStage = (lv) => { let s = 0; for (let i = 1; i < HOOK_STAGES.length; i++) if (lv >= HOOK_STAGES[i].at) s = i; return s; };
  // what it's for, in words: "Rex's cum" · "anybody's cum" · "Moo's milk"
  function hookWhat(key){
    const [kind, who] = String(key).split(":");
    return (who ? plainName(Number(who)) + "'s " : "anybody's ") + kind;
  }
  const hookOf = (mn) => { const r = rec(mn); return r && r.hooked && r.hooked.on ? r.hooked : null; };

  const HOOK_LINES = {
    up: [null,
      ["🍯 Funny how you can still taste %c. It lingers. You'll be thinkin' about it a while.",
       "🍯 Somethin' about %c stays with you after. You catch yourself rememberin' the taste.",
       "🍯 You liked that more than you meant to. %c, of all things. Your tongue keeps goin' back to it."],
      ["🍯 You're hooked, sugar. It's %c, and your body's started countin' the hours between.",
       "🍯 There it is: the little pull. You want %c again, and you want it soon.",
       "🍯 Your body's learned what %c tastes like, and now it asks for it by name."],
      ["🍯 You can't go without it anymore. %c has its hooks in deep, and the gaps hurt now.",
       "🍯 It's not a treat anymore. You need %c, and your body won't let you forget it.",
       "🍯 Somewhere along the way, wantin' %c turned into needin' it. There's no goin' back from here easy."],
      ["🍯 Owned. There's no other word for it. You live for %c now.",
       "🍯 You belong to %c now, every achin' inch of you. You stopped fightin' that a while back.",
       "🍯 Nothin' else tastes like anything anymore. Only %c."],
    ],
    crave: [null, null,
      ["🍯 Your mouth's been waterin' a while now, and you know exactly what for: %c.",
       "🍯 It's been a while since your last taste of %c. You notice. You keep noticin'.",
       "🍯 Your mind wanders, and every time it lands on the same thing: %c.",
       "🍯 You lick your lips without meanin' to. Somethin's missin' from them: %c.",
       "🍯 A little itch at the back of your throat that nothin' scratches but %c.",
       "🍯 You keep swallowin' at nothin'. Your body's askin' for %c, politely, for now."],
      ["🍯 You need %c. Not want: need, and soon.",
       "🍯 Your hands won't keep still and your thoughts won't either. All roads lead back to %c.",
       "🍯 You'd crawl for it right now. You'd beg for %c and mean every word.",
       "🍯 The ache's settled in low and it won't shift. Only one thing fixes it: %c.",
       "🍯 You catch yourself starin' at nothin', mouth open, thinkin' about %c.",
       "🍯 Every hour without %c is a little worse than the last, and you're countin' every one."],
      ["🍯 There isn't much of you left that isn't wantin' %c.",
       "🍯 Every breath tastes wrong without it. Only %c makes the world sit right.",
       "🍯 You'd take it off the floor. You'd take it any way it comes. You're owned by %c, and you know it.",
       "🍯 Shakin', drippin', achin'. Your body's keepin' count of every hour since your last taste of %c.",
       "🍯 You belong to %c, and it's been too long. Somebody'd better feed you before you start beggin' strangers.",
       "🍯 It's all you are right now: a mouth, an ache, and the need for %c."],
    ],
    relief: [
      "🍯 Oh, that's it. That's the one. The ache lets go all at once, and you could cry with how good %c tastes.",
      "🍯 Relief floods through you, warm and heavy: %c, at last. You'd forgotten how much you needed it.",
      "🍯 The second it hits, everything in you goes soft and quiet and grateful for %c.",
      "🍯 You moan around it like it's the first meal in a week. That's %c, and your whole body unclenches for it.",
      "🍯 The shakin' stops. The itch stops. There's just %c, and the warm, stupid peace of havin' it.",
    ],
    // to the one they're hooked on: %n is who, %k is cum or milk
    srcUp: [
      "🍯 You've got %n hooked on your %k. Nobody else knows but the two of you.",
      "🍯 Psst: %n can't stop thinkin' about your %k. It's got its hooks in 'em now. Just so you know.",
      "🍯 %n's got a taste for your %k, and it's turnin' into a habit. That one's yours.",
    ],
    srcOwned: [
      "🍯 %n is owned by your %k now. Every hour without it, they ache. Be kind. Or don't.",
      "🍯 There's no hidin' it anymore: %n lives for your %k. You hold the only thing that settles 'em.",
    ],
    srcCrave: [
      "🍯 %n is cravin' your %k somethin' awful. They didn't say so. They didn't have to.",
      "🍯 %n's been too long without your %k, and it's startin' to show. Only you can fix that.",
      "🍯 Somebody's achin' for you: %n, for your %k. They'll be grateful. Very.",
    ],
    srcRelief: [
      "🍯 That hit the spot for %n. They needed your %k more than they'd ever say.",
      "🍯 %n goes soft all over the second your %k hits. You did that.",
    ],
    // the room (only with ?hooked show on), never what for
    room: [
      "%n keeps lickin' their lips, eyes driftin' to every lap in the barn.",
      "%n is fidgetin' somethin' fierce, rubbin' their thighs together, mouth half open.",
      "%n swallows hard at nothin' at all, and looks around like they've lost somethin'.",
      "%n is wound tight as a fence wire. Plain to anybody lookin': they need a fix of somethin'.",
      "%n's hands won't keep still. They keep touchin' their own lips, like they're checkin' somethin's missin'.",
    ],
  };
  const hookLine = (mn, key, pool, c) => pickFor(mn, key, pool).replace(/%c/g, c);

  // A DOSE: mn took ml of somebody's (from: a member, or ANON_STUD/0 for nobody in particular). how: "cum" | "milk".
  function hookedDose(mn, from, ml, how, hole){
    const h = hookOf(mn); if (!h || limitBlocks(mn, "hooked")) return;
    const kind = how === "milk" ? "milk" : "cum", now = Date.now();
    // (the person's own first: one load says one thing, and the most particular thing it can)
    const keys = Number(from) > 0 && Number(from) !== Number(mn) ? [kind + ":" + Number(from), kind] : [kind];
    h.src = h.src || {};
    let said = false;
    for (const key of keys){
      const s = h.src[key] = h.src[key] || { lv: 0, n: 0, st: 0 };
      const wasCrave = !!s.crave;
      let g = 2 + Math.min(6, Math.max(0, Number(ml) || 0) / (kind === "milk" ? 150 : 80));
      if (kind === "cum" && hole === "mouth") g *= 1.5;
      g *= symHookX(mn, kind, hole);   // (a hungry symbiote teaches them to want it: 10v7-symbiote-deeper.js)
      if (!s.n) g += 4;
      g *= Math.max(0.25, 1 - s.lv / 160) * (CFG.HOOKED.GAIN_X || 1);
      s.lv = Math.min(100, s.lv + g); s.n++; s.last = now; s.crave = 0;
      const st = hookStage(s.lv);
      if (st > (s.st || 0)){
        s.st = st;
        if (!said){ said = true; later(() => { try { tell(mn, hookLine(mn, "hookUp" + st, HOOK_LINES.up[st], hookWhat(key))); } catch(e){} }, 3000); }
        if (key.includes(":") && st >= 2) hookSrcTell(mn, key, st >= 4 ? "srcOwned" : "srcUp");
      } else if (wasCrave && (h.rest || 0) < now){
        if (!said){ said = true; later(() => { try { tell(mn, hookLine(mn, "hookRelief", HOOK_LINES.relief, hookWhat(key))); } catch(e){} }, 3000); }
        if (key.includes(":")) hookSrcTell(mn, key, "srcRelief");
      }
    }
    saveLedger();
  }
  // the one they're hooked on hears it, quietly, in their own chat (each kind of note once an hour a pair at most;
  // ?hooked quiet stops it all)
  function hookSrcTell(mn, key, pool){
    const [kind, who] = key.split(":"), src = Number(who), sr = rec(src);
    if (!sr || (sr.hookQuiet) || !onMap(src)) return;
    const h = hookOf(mn), s = h && h.src[key]; if (!s) return;
    const now = Date.now();
    s.told = s.told || {};   // (each kind of note its own hour: a stage-up mustn't swallow the cravin' right after it)
    if (pool !== "srcOwned" && now - (s.told[pool] || 0) < 3600000) return;
    s.told[pool] = now;
    later(() => { try { tell(src, pickFor(src, "hook-" + pool, HOOK_LINES[pool]).replace(/%n/g, plainName(mn)).replace(/%k/g, kind)); } catch(e){} }, 5000);
  }

  // every heartbeat: it fades with time, and the ones that are hooked start to crave
  function hookedTick(now){
    now = now || Date.now();
    if ((state.hookAt || 0) > now - 60000) return;   // once a minute is plenty
    const dtH = state.hookAt ? Math.min(6, (now - state.hookAt) / 3600000) : 0;
    state.hookAt = now;
    const H = CFG.HOOKED;
    for (const r of Object.values(L.people || {})){
      const h = r && r.hooked; if (!h || !h.on || !h.src) continue;
      const mn = r.mn, here = onMap(mn), resting = (h.rest || 0) > now;
      let worst = null;
      for (const [key, s] of Object.entries(h.src)){
        const st0 = hookStage(s.lv);
        s.lv = Math.max(st0 >= 4 ? H.OWNED_FLOOR : 0, s.lv - H.FADE_H[st0] * dtH);
        const st = hookStage(s.lv); if (st < (s.st || 0)) s.st = st;
        if (s.lv <= 0.5 && st === 0){ delete h.src[key]; continue; }
        const hrs = (now - (s.last || now)) / 3600000;
        const craving = st >= 2 && hrs >= H.CRAVE_H[st];
        if (craving && !s.crave){ s.crave = now; if (key.includes(":") && !resting) hookSrcTell(mn, key, "srcCrave"); }
        if (!craving) s.crave = 0;
        if (craving && (!worst || s.lv > worst.s.lv)) worst = { key, s, st };
      }
      if (!worst || resting || !here) continue;
      // their own chat, every so often (sooner, the deeper they're in)
      if (now - (h.saidAt || 0) >= H.CRAVE_EVERY_MIN[worst.st] * 60000){
        h.saidAt = now;
        tell(mn, hookLine(mn, "hookCrave" + worst.st, HOOK_LINES.crave[worst.st], hookWhat(worst.key)));
      }
      // the room sees it (never what for), if they let it, when it's bad
      if (h.show && worst.st >= 3 && now - (h.roomAt || 0) >= H.ROOM_EVERY_MIN * 60000){
        h.roomAt = now;
        emote(pickFor(mn, "hookRoom", HOOK_LINES.room).replace(/%n/g, plainName(mn)), mn);
      }
    }
  }
  function hookedRest(mn, hours){ const h = hookOf(mn); if (h){ h.rest = Date.now() + (hours || 2) * 3600000; saveLedger(); } }

  // ?hooked · ?hooked on|off|clear|show on|off|quiet on|off · ?hooked mine
  function hookedCommand(sender, args, R){
    const r = rec(sender); if (!r) return R("🍯 You'll need to be on the farm's books first, sugar.");
    const a = (args || []).map(x => String(x).toLowerCase()), w = a[0] || "";
    const h = r.hooked = r.hooked || { on: false, src: {} };
    if (w === "on"){
      if (limitBlocks(sender, "hooked")) return R("🍯 Your limits say no to that, sugar, so it stays off.");
      h.on = true; saveLedger(); audit(sender, "HOOKED", "on");
      return R("🍯 Hooked: ON. Every load that goes in you (and every drink at somebody's teat) feeds a taste for it now: anybody's, and that one person's own. Let it sink in deep enough and you'll crave it. Only you see what you're hooked on; the one you're hooked on hears about it too. ?hooked shows your list · ?hooked off pauses it · ?hooked clear wipes it. Your safeword rests the cravings.");
    }
    if (w === "off"){ h.on = false; saveLedger(); audit(sender, "HOOKED", "off"); return R("🍯 Hooked: off. No more cravings and nothin' new takes hold. What you had keeps till ?hooked on, or ?hooked clear wipes it."); }
    if (w === "clear" || w === "wipe"){ h.src = {}; h.saidAt = 0; saveLedger(); return R("🍯 Wiped clean, sugar. Not a taste for anything left in you."); }
    if (w === "show"){ h.show = a[1] === "on"; saveLedger(); return R(h.show ? "🍯 The room can see you fidget when it's bad now (never what for)." : "🍯 Your cravings stay between you and your own chat."); }
    if (w === "quiet"){ r.hookQuiet = a[1] !== "off"; saveLedger(); return R(r.hookQuiet ? "🍯 You won't hear about anybody bein' hooked on you." : "🍯 You'll hear about it when somebody's hooked on you again."); }
    if (w === "mine"){
      const me = [];
      for (const p of Object.values(L.people || {})){
        const ph = p && p.hooked; if (!ph || !ph.on || !ph.src || p.mn === sender) continue;
        for (const k of ["cum", "milk"]){ const s = ph.src[k + ":" + sender]; if (s && hookStage(s.lv) >= 1) me.push(plainName(p.mn) + " · your " + k + " · " + HOOK_STAGES[hookStage(s.lv)].name + (s.crave ? " · cravin' it" : "")); }
      }
      return R(me.length ? "🍯 HOOKED ON YOU (only you see this)\n" + me.join("\n") : "🍯 Nobody's hooked on you. Yet.");
    }
    if (!h.on) return R("🍯 Hooked: off. ?hooked on lets the farm get you hooked: on cum, on milk, on one person's in particular. Only you, and the one you're hooked on, ever know what it is.");
    const rows = Object.entries(h.src || {}).filter(([, s]) => hookStage(s.lv) >= 1).sort((x, y) => y[1].lv - x[1].lv).map(([k, s]) => {
      const hrs = Math.floor((Date.now() - (s.last || Date.now())) / 3600000);
      return hookWhat(k) + " · " + HOOK_STAGES[hookStage(s.lv)].name + " · last taste " + (hrs < 1 ? "this hour" : hrs + " h ago") + (s.crave ? " · CRAVIN'" : "");
    });
    return R("🍯 WHAT YOU'RE HOOKED ON (only you see this)\n" + (rows.length ? rows.join("\n") : "Nothin' yet. Give it time.") +
      ((h.rest || 0) > Date.now() ? "\nResting: the cravings are quiet a while." : "") + "\n?hooked off pauses · ?hooked clear wipes · ?hooked show on|off · ?hooked mine");
  }
  addCommand("hooked", { topic: "life", run: (c) => hookedCommand(c.sender, c.args, c.R) });

  if (W.__FARMHAND_TEST__) Object.assign(W, { __hookedDose: (...x) => hookedDose(...x), __hookedTick: (n) => hookedTick(n), __hookStage: hookStage, __HOOK_LINES: HOOK_LINES, __hookedRest: (m, h) => hookedRest(m, h) });
