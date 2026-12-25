  /* WHAT'S IN THIS FILE (10uj-echs.js)
     THE FARM AND ECHS (the Erotic Chat Hypnosis Suite add-on). Laynie, Oct 23: "the bot needs to detect when someone has
     set ?hypno on and to send a request to hypnotise them, or have a button to encourage the bot to send the request.
     it would be fun for some traps to also trigger a session", and "need a way to release commands, and triggers from
     the bots end, like allowing them to cum, touch, etc."
     The farm girl goes through ECHS's front door, exactly like a human hypnotist: she sends ECHS's own request, the
     player's ECHS shows its own box (agree, ignore or fight) and decides everything from the player's own settings,
     and she speaks ordinary suggestions to them. Nothin' here writes ECHS's settings or calls its code, and
     /echs safeword always wins.
     • ?hypno on asks their ECHS straight away, and every ECHS_OFFER_EVERY_MIN after while they're around. ?hypnotize me
       (the Companion's "Ask my ECHS" button) asks now. Their herd leader or a proprietor: ?hypnotize <who>.
     • The lantern and the mirror box ask too, when they let go of somebody with ?hypno on.
     • Under: the Conditioning add-on runs its session through her, with ECHS's own phrases worked in (conditioning).
     • ?allow <who> cum|touch|move|follow|speak|hear|see|clothes|notice|all: she tells their ECHS to let go of what
       she put on them, and the farm lets go of its own denial. Their herd leader, staff and proprietors.
     • ECHS hears nothin' after a "(" (out of character), and on a map a whisper only carries one tile. So when she
       speaks to ECHS she steps right beside them and whispers in character (her map whispers usually start with "(").
     • ?safe ends a session she's running, and so does their own /echs safeword (ECHS tells her).
     Messages (ECHS src/messaging.ts, src/session.ts): ChatRoomChat Hidden, Content "HypnoMsg", Dictionary [{ message }].
     She sends session-attempt / session-continue / session-wake; their ECHS answers session-update { phase, depthBand,
     refusedReason, ended }.
  */
  const ECHS_TAG = "HypnoMsg";
  const ECHS_PATTER = [
    "Shh now. Just listen to the farm, sugar, nothin' else needs you right now.",
    "Breathe in the hay and the warm barn air, and let it out slow, slower than that.",
    "Every breath out, your shoulders drop a little lower, and your thoughts get a little quieter.",
    "The barn's warm and the straw is soft, and you don't have to hold yourself up any more.",
    "Your eyes are gettin' heavy. It's alright to let them close. The farm's watchin' over you.",
    "Sinkin' down now, slow and easy, like settlin' into a deep warm stall.",
    "Good. You're doin' so well. Just let go a little more for me.",
    "There's nothin' to decide and nothin' to do. Only my voice, and the sinkin' feelin'."];
  // ?allow: what she can tell their ECHS to let go of (ECHS's own release wording, src/voice.ts)
  const ECHS_RELEASE = {
    cum: ["You may cum now, sugar. Go on."],
    touch: ["You can touch yourself again.", "You can feel again."],
    move: ["You can move again. Your body is your own."],
    follow: ["You are free to go, sugar."],
    speak: ["You can speak again. Your voice is back."],
    hear: ["You can hear everyone again."],
    see: ["You can see again. Your vision clears."],
    clothes: ["You can change your clothes."],
    notice: ["You notice everything again."],
  };
  const echsOf = (mn) => { state.echs = state.echs || new Map(); return state.echs.get(mn) || null; };
  const echsUnder = (mn) => { const v = echsOf(mn); return !!(v && v.phase === "Hypnotized"); };
  function echsSend(mn, message){ send("ChatRoomChat", { Content: ECHS_TAG, Type: "Hidden", Target: mn, Dictionary: [{ message }] }); }
  // in character, right beside them, so their ECHS hears it. Only while I'm actually talkin' to their ECHS (the
  // induction minute, a session, an ?allow), and back where I was the moment that's over (Laynie, Oct 23: "why is the
  // bot moving from its home spot again?": 0.43.0 stepped over for every request, and with speaker spots set she
  // never walked back)
  // (Oct 24, a watch showed her sittin' beside a pet for a whole half-hour trance: "the bot is still teleporting from its
  // home spot". Now SHE never moves: the one goin' under is brought to her side instead, led on foot by their Companion
  // or teleported, once a session.)
  // (Nov 23, the suggestion box's #57, Crystal: "The hypno 'led along' and the big boobs locking you in place effects seem
  // to conflict resulting in a lot of teleporting around". Somebody the farm's holdin' where they are, too full to move,
  // in the stocks or a pen, on the bench, strapped in the stall, knotted, hitched or in a trap, was led to me for the
  // trance and put straight back by the hold, over and over. Now they're left where they're held, and I step over to
  // them for it instead, and back to my spot after: echsHome.)
  // (Dec 1, Laynie: "need to bring them to the farm girl instead of moving her to them", then "Yes, they should go to
  // her". Held in the stocks, a pen, on the bench, strapped in a stall, or too full to waddle: those holds are mine, so
  // while I have them under they let go (hypnoAway: the holds' own put-backs skip them), their Companion walks them over
  // to my side, and once it's over they're put straight back where they were held (hypnoBack). Hitched to a post (the
  // game's own tether holds them), knotted, or in a trap that's still runnin': I still step over for those.)
  function echsTied(mn){ try { return hitchedNow(mn) || ((prodOf(mn) || {}).tieUntil || 0) > Date.now() || heldByTrap(mn); } catch(e){ return true; } }
  function echsHeld(mn){ try { return heldElsewhere(mn) || !!(prodOf(mn) || {}).pin; } catch(e){ return false; } }
  // (Dec 25, the suggestion box's #85, Himari: "Hypno shouldn't move character to BnB Farms while milking". Somebody
  // bein' milked at a stall stays on it: I step over to them, like the knotted and the hitched.)
  function echsMilking(mn){ try { return !!(prodOf(mn) || {}).stall; } catch(e){ return false; } }
  function hypnoAway(mn){ const a = state.hypnoAway && state.hypnoAway.get(mn); return !!(a && a.until > Date.now()); }
  function hypnoBack(mn, why){
    const a = state.hypnoAway && state.hypnoAway.get(mn); if (!a) return false;
    state.hypnoAway.delete(mn);
    if (!charFor(mn)) return false;
    if (!echsHeld(mn)) return false;   // (whatever held them let go meanwhile: they stay where they are)
    teleport(mn, a.from, false, true);
    if (why !== "quiet") later(() => { if (charFor(mn)) whisper(mn, "🌀 You come up slow, and your feet carry you right back where you were bein' held."); }, 1500);
    return true;
  }
  function echsBeside(mn){
    if (!mapRoom()) return;
    const me = charFor(CFG.BOT_MEMBER), a = me && me.MapData && me.MapData.Pos, b = posOf(mn);
    if (!a || !b || b.X < 0 || Math.max(Math.abs(a.X - b.X), Math.abs(a.Y - b.Y)) <= 1) return;
    const v = echsOf(mn); if (v && v.broughtAt && Date.now() - v.broughtAt < 60000) return;
    if (v) v.broughtAt = Date.now();
    const milking = echsMilking(mn);
    if (echsHeld(mn) && !echsTied(mn) && !milking){
      state.hypnoAway = state.hypnoAway || new Map();
      if (!state.hypnoAway.has(mn)) state.hypnoAway.set(mn, { from: { X: b.X, Y: b.Y }, until: Date.now() + (CFG.HYPNO_AWAY_MAX_MIN || 45) * 60000 });
      const to = spotBeside(CFG.BOT_MEMBER); if (!to) return;
      try { teleport(mn, to, false, !canLead(mn)); } catch(e){ warn("echs bring:", e); }   // (led on foot by their Companion if it can, moved if not)
      return;
    }
    if (echsHeld(mn) || milking){
      const to = spotBeside(mn); if (!to) return;
      if (!state.echsFrom) state.echsFrom = { X: a.X, Y: a.Y };
      state.echsBusyUntil = Date.now() + 90000;
      me.MapData.Pos = { X: to.X, Y: to.Y }; send("ChatRoomCharacterMapDataUpdate", me.MapData);
      return;
    }
    const to = spotBeside(CFG.BOT_MEMBER); if (!to) return;
    try { teleport(mn, to, false); } catch(e){ warn("echs bring:", e); }
  }
  // nothin' left to say to anybody's ECHS: back to where I stood
  function echsHome(){
    if (!state.echsFrom || Date.now() < (state.echsBusyUntil || 0)) return;
    if ([...(state.echs || new Map()).values()].some(v => v.phase === "InductionInProgress" || v.phase === "Hypnotized")) return;
    const me = charFor(CFG.BOT_MEMBER), from = state.echsFrom; state.echsFrom = null;
    if (!me || !me.MapData || !mapRoom()) return;
    me.MapData.Pos = { X: from.X, Y: from.Y };
    send("ChatRoomCharacterMapDataUpdate", me.MapData);
  }
  function echsSay(mn, text){
    if (!charFor(mn)) return false;
    echsBeside(mn);
    const t = String(text).replace(/[()]/g, "").replace(/\s+/g, " ").trim().slice(0, 900);
    if (t) enqueue({ Content: t, Type: "Whisper", Target: mn });
    return true;
  }
  function echsCan(mn){
    const r = rec(mn);
    if (!r || !(r.roles || []).length) return "they're not on the books";
    if (!r.hypno) return "they haven't said ?hypno on";
    if (/\b(hypno|trance|mind)/i.test(r.limits || "")) return "hypnosis is in their limits";
    if (!charFor(mn)) return "they're not here";
    if (quietNow(mn)) return "they're on ?quiet";
    const v = echsOf(mn);
    if (v && v.phase && v.phase !== "Idle" && v.phase !== "AttemptFailed" && Date.now() - (v.at || 0) < 31 * 60000) return v.phase === "Hypnotized" ? "they're already under with me" : "I'm already reachin' for them";
    return "";
  }
  // send ECHS's own request: their ECHS shows them the box, and answers
  function echsAsk(mn, by, why){
    const no = echsCan(mn); if (no) return no;
    state.echs = state.echs || new Map();
    const prev = echsOf(mn), retry = prev && prev.phase === "AttemptFailed" && Date.now() - (prev.at || 0) < 30 * 60000;
    const v = { phase: "Asked", at: Date.now(), by: by || CFG.BOT_MEMBER, why: why || "", band: null, heard: false, patter: 0 };
    state.echs.set(mn, v);
    const r = rec(mn); r.echs = Object.assign(r.echs || {}, { askedAt: v.at }); saveLedger();   // (the request itself reaches them anywhere: no walkin' over for it)
    if (retry) echsSend(mn, { type: "session-continue" });
    else echsSend(mn, { type: "session-attempt", hypnotistName: plainName(CFG.BOT_MEMBER) || "The farm girl", skill: CFG.ECHS_SKILL });
    log("ECHS: asked "+mn+" ("+(why || "?")+")");
    // nothin' back: they haven't got ECHS running (or it's switched off)
    later(() => {
      const v2 = echsOf(mn); if (v2 !== v || v.heard) return;
      state.echs.delete(mn);
      if (v.by && v.by !== CFG.BOT_MEMBER) tell(v.by, "🌀 No ECHS answered from "+plainName(mn)+", sugar. They may not have it, or it's switched off.");
    }, CFG.ECHS_ANSWER_S * 1000);
    return "";
  }
  // safe: their safeword. ECHS 1.51 on (Dec 2026) takes a hypnotist's safeword ("session-safeword"): the trance, every
  // effect (the lastin' ones too) and any restraint the session put on, all gone, even with their own ECHS safeword
  // switched off. An older ECHS doesn't know it, so the plain wake goes right behind it (to a new one it's a no-op).
  function echsWake(mn, quiet, safe){
    const v = echsOf(mn); if (!v) return false;
    if (!quiet && v.phase === "Hypnotized") echsSay(mn, "Wake up now, sugar. Come back up, slow and easy. Wake up.");
    v.wakeSent = Date.now();
    if (safe) echsSend(mn, { type: "session-safeword" });
    echsSend(mn, { type: "session-wake" });
    return true;
  }
  // their ECHS talkin' back (only ever about a session with me)
  function onHypnoMsg(sender, data){
    const m = data && Array.isArray(data.Dictionary) && data.Dictionary[0] && data.Dictionary[0].message;
    if (!m || m.type !== "session-update") return;
    state.echs = state.echs || new Map();
    const v = echsOf(sender) || { at: Date.now(), by: CFG.BOT_MEMBER, why: "" }, was = v.phase;
    v.heard = true; v.at = Date.now(); v.phase = String(m.phase || "Idle"); v.band = m.depthBand || null;
    state.echs.set(sender, v);
    const r = rec(sender); if (r){ r.echs = Object.assign(r.echs || {}, { seen: Date.now() }); }
    const toBy = (t) => { if (v.by && v.by !== CFG.BOT_MEMBER && v.by !== sender) tell(v.by, t); };
    if (m.refusedReason){
      log("ECHS: "+sender+" refused: "+m.refusedReason);
      if (!/Already under/i.test(m.refusedReason)) { state.echs.delete(sender); hypnoBack(sender, "quiet"); toBy("🌀 "+plainName(sender)+"'s ECHS said no: "+m.refusedReason); }
      saveLedger(); return;
    }
    if (v.phase === was && v.phase !== "Hypnotized") return;
    if (v.phase === "AttemptMade" && was !== "AttemptMade") echsBeside(sender);   // their box is up: bring them to my side for the induction
    if (v.phase === "InductionInProgress" && was !== "InductionInProgress") echsPatter(sender, v);
    else if (v.phase === "Hypnotized" && was !== "Hypnotized"){
      v.underAt = Date.now();
      if (r) r.echs = Object.assign(r.echs || {}, { underAt: Date.now(), n: ((r.echs && r.echs.n) || 0) + 1 });
      toBy("🌀 "+plainName(sender)+" went under for me: "+(v.band || "under")+".");
      addonsEmit("echsUnder", sender, { by: v.by === CFG.BOT_MEMBER ? sender : v.by, why: v.why, band: v.band });
      later(() => { if (echsUnder(sender) && !v.taken) echsSay(sender, "That's it. So deep and so quiet. Stay right here with me a while."); }, 4000);
    }
    else if (v.phase === "AttemptFailed"){ hypnoBack(sender, "quiet"); toBy("🌀 "+plainName(sender)+" didn't go under this time."); }
    else if (v.phase === "Idle" && was && was !== "Idle"){
      state.echs.delete(sender);
      hypnoBack(sender);
      if (was === "Hypnotized") hypnoRest(sender);   // (a rest before I go after them again by myself)
      // not my wake and not ECHS's half hour: they came up themselves (their /echs safeword, most likely), so the farm stops too
      const self = !v.wakeSent && m.ended !== "timeout";
      addonsEmit("echsWoke", sender, { ended: m.ended || "", self });
      if (was === "Hypnotized") toBy("🌀 "+plainName(sender)+" is awake again"+(m.ended === "timeout" ? " (the trance ran its half hour)" : "")+".");
    }
    saveLedger();
  }
  // the minute ECHS gives an induction: every line from me counts toward their roll
  function echsPatter(mn, v){
    const lines = ECHS_PATTER.slice().sort(() => Math.random() - 0.5).slice(0, 5);
    lines.forEach((l, i) => later(() => { const v2 = echsOf(mn); if (v2 === v && v.phase === "InductionInProgress") { v.patter++; echsSay(mn, l); } }, 2500 + i * 11000));
  }
  // NOBODY LEFT UNDER WITH NOTHIN' GOIN' ON (Nov 24, the suggestion box's #58, Crystal: "hypno is a little odd. It says it
  // will fade in a few minutes, but the trance doesn't fade"). Their ECHS says that when they come back from a reload or a
  // greyscreen mid-trance: it'll fade if their hypnotist isn't back. I never leave the room, so it counted me as back and
  // kept them under, up to its own half hour, and the wake I'd sent at the end of their session had gone out while they
  // were gone. Now, once they're here again:
  //   • a wake of mine that didn't take goes again, every 2 minutes, a few times
  //   • a trance no session of the farm's took is woken after ECHS_IDLE_WAKE_MIN
  //   • No human left is meant to run out on its own (Conditioning marks it): that one's left be
  function echsLeftUnder(now){
    for (const [mn, v] of state.echs || new Map()){
      if (v.phase !== "Hypnotized" || v.nhl || !charFor(mn)) continue;
      if (v.wakeSent){
        if (now - v.wakeSent >= 120000 && (v.rewoke || 0) < 5){ v.rewoke = (v.rewoke || 0) + 1; echsWake(mn, true); log("ECHS: woke "+mn+" again (still under after my wake)"); }
        continue;
      }
      if (!v.taken && now - (v.underAt || v.at || now) >= (CFG.ECHS_IDLE_WAKE_MIN || 5) * 60000){ echsWake(mn); log("ECHS: woke "+mn+" (under with nothin' runnin')"); }
    }
  }
  if (W.__FARMHAND_TEST__) W.__echsLeftUnder = (t) => echsLeftUnder(t || Date.now());
  // ?hypno on folk who are around and idle get asked now and then
  // A REST BETWEEN MY SESSIONS (Dec 1, Laynie: "Sometimes it grabs us really quick. I think atleast a 30 minutes to a hour
  // would be good, unless triggered or some other means starts it"). Once any session of mine on somebody's over (through
  // ECHS, Conditioning's, or their visor's), I don't start another on them by myself for a while, HYPNO_REST_MIN, a
  // different stretch each time: not the pull collectin' them, not my ECHS offer (their visor keeps its own rest the same
  // way, visor.js). A trigger, a trap, their herd leader, a proprietor or ?hypnotize me still goes straight in.
  // (Dec 8) how long that rest is is theirs to say: "Often" is the half hour to an hour above, "Sometimes" two to three
  // hours, "Rarely" four to six (their Companion's ⚙ Trance card; HYPNO_OFTEN_REST)
  function hypnoRest(mn){
    const r = rec(mn); if (!r) return;
    const hs = state.hypnoState && state.hypnoState.get(mn), often = (hs && hs.often) || r.hypOften || "";
    const [a, b] = (CFG.HYPNO_OFTEN_REST && CFG.HYPNO_OFTEN_REST[often]) || CFG.HYPNO_REST_MIN || [30, 60];
    r.hypRest = Date.now() + (a + Math.random() * Math.max(0, b - a)) * 60000; saveLedger();
  }
  const hypnoResting = (mn) => ((rec(mn) || {}).hypRest || 0) > Date.now();
  // (Dec 8, Laynie: "I love having it on, but it tries to start up sessions way to often, and blurs messages to me and makes
  // them hard to read in the middle of conversations") WHAT THEIR OWN SWITCHES SAY RIGHT NOW. what: "start" (the farm
  // takin' them down by itself) or "nudge" (the pull's little touches). Back: why not, or "" to go ahead.
  //   "snooze":  Not now (an hour, three, or till mornin'): nothin' from the farm at all
  //   "never":   the farm never takes them down by itself (a trigger, a trap, their herd leader, a proprietor or ?hyp me
  //              still goes straight in, like the rest above)
  //   "talking": they've said somethin' in the last HYPNO_LULL_MIN, and "never mid-conversation" is on: it waits for a lull
  function hypnoHold(mn, what){
    const hs = state.hypnoState && state.hypnoState.get(mn), r = rec(mn) || {}, now = Date.now();
    if (Math.max((hs && hs.snooze) || 0, r.hypSnooze || 0) > now) return "snooze";
    if ((what === "start" || what === "drone") && ((hs && hs.often) || r.hypOften) === "never") return "never";
    const lull = hs ? hs.lull !== false : r.hypLull !== false;
    // ("drone": a drone's quiet stretch, batch 4. What its mouth says on shift is the program talkin', not them: no lull)
    if (lull && what !== "drone" && now - ((state.lastSpoke && state.lastSpoke.get(mn)) || 0) < (CFG.HYPNO_LULL_MIN || 3) * 60000) return "talking";
    return "";
  }
  if (W.__FARMHAND_TEST__) W.__hypnoHold = (mn, what) => hypnoHold(mn, what);
  if (W.__FARMHAND_TEST__) W.__hypnoRest = { rest: (mn) => hypnoRest(mn), resting: (mn) => hypnoResting(mn), away: (mn) => hypnoAway(mn), back: (mn) => hypnoBack(mn) };
  function echsTick(){
    echsHome();
    try { echsLeftUnder(Date.now()); } catch(e){ warn("echs left under:", e); }
    // brought out of a hold for a trance: put back once nothin' of mine has them any more (or it's run too long)
    for (const [mn, a] of state.hypnoAway || new Map()){
      const v = echsOf(mn), busy = v && (v.phase === "AttemptMade" || v.phase === "InductionInProgress" || v.phase === "Hypnotized" || v.phase === "Asked");
      if (!charFor(mn)){ state.hypnoAway.delete(mn); continue; }
      if (!busy || a.until <= Date.now()) hypnoBack(mn);
    }
    if (!CFG.ECHS_ON || !CFG.ECHS_OFFER_EVERY_MIN) return;
    const now = Date.now();
    if (now - (state.echsTickAt || 0) < 60000) return; state.echsTickAt = now;
    for (const C of (W.ChatRoomCharacter || [])){
      const mn = C.MemberNumber, r = rec(mn);
      if (!r || !r.hypno || mn === CFG.BOT_MEMBER || echsOf(mn)) continue;
      // LSCG set up for the farm (its hypnosis on, the farm let in): LSCG's theirs, and the farm's pull through the day does
      // the askin' now (Laynie, Nov 25: with LSCG, LSCG; and no more steppin' off her spot for it)
      const hs = state.hypnoState && state.hypnoState.get(mn);
      if (hs && hs.lscg && hs.on && (hs.scopes || []).includes("states")) continue;
      if (now - Math.max((r.echs && r.echs.askedAt) || 0, (r.echs && r.echs.underAt) || 0) < CFG.ECHS_OFFER_EVERY_MIN * 60000) continue;
      if (now - (state.lastSpoke.get(mn) || 0) > 20 * 60000) continue;   // away from the keyboard
      if (hypnoResting(mn)) continue;   // (a rest since my last session on them, above)
      if (hypnoHold(mn, "start")) continue;   // (Dec 8: Not now, never by myself, or mid-conversation)
      if (heldByTrap(mn) || (state.sceneRun && state.sceneRun.has(mn))) continue;
      echsAsk(mn, CFG.BOT_MEMBER, "offer");
      return;   // one at a time
    }
  }
  // ?hypnotize [me|who] · ?hypnotize stop <who>
  function hypnotizeCommand(sender, args, R){
    const a0 = String(args[0] || "me").toLowerCase();
    if (a0 === "stop" || a0 === "wake"){
      const t = args[1] ? resolveTarget(args[1]) : sender;
      if (!t) { R("Whose trance, sugar? ?hypnotize stop <who>"); return; }
      if (t !== sender && !isProprietor(sender) && !herdsOf(t).some(h => h.leader === sender) && !isStaff(sender)){ R("That's not yours to end, hon. Their own /echs safeword always works."); return; }
      R(echsWake(t) ? "🌀 Wakin' "+(t === sender ? "you" : plainName(t))+" up." : (t === sender ? "You're not under with me, sugar." : plainName(t)+" isn't under with me."));
      return;
    }
    const t = /^(me|myself|self)$/.test(a0) ? sender : resolveTarget(args[0]);
    if (!t || !rec(t)){ R("?hypnotize me asks your ECHS for a trance with the farm. Herd leaders: ?hypnotize <who>."); return; }
    if (t !== sender && !isProprietor(sender) && !herdsOf(t).some(h => h.leader === sender)){ R("Only "+plainName(t)+"'s herd leader, or a proprietor, can send me to them, sugar."); return; }
    const no = echsAsk(t, sender, t === sender ? "asked" : "herd");
    if (no){ R("🌀 Not right now: "+no+"."); return; }
    R(t === sender ? "🌀 I'm reachin' for you, sugar. Your ECHS will ask you: agree, ignore or fight. Nothin' happens if you haven't got ECHS." : "🌀 I'm reachin' for "+plainName(t)+". Their ECHS asks them, and they decide. I'll tell you how it goes.");
  }
  // ?allow <who> <what…> (?letgo too; ?release is the herd one)
  function releaseCommand(sender, args, R){
    const t = resolveTarget(args[0]);
    const all = Object.keys(ECHS_RELEASE);
    if (!t || !rec(t)){ R("?allow <who> "+all.join("|")+"|all · lets go of what the farm put on them: their denial here, and in their ECHS what I told it."); return; }
    if (t === sender && !isStaff(sender)){ R("Your safe word or /echs safeword lets go of everything, sugar. ?allow is for your herd leader and staff."); return; }
    if (!isStaff(sender) && !herdsOf(t).some(h => h.leader === sender)){ R("Only "+plainName(t)+"'s herd leader or staff can release them, hon."); return; }
    let want = args.slice(1).map(x => String(x).toLowerCase().replace(/[^a-z]/g, "")).map(x => ({ orgasm: "cum", come: "cum", climax: "cum", self: "touch", feel: "touch", walk: "move", leash: "follow", talk: "speak", voice: "speak", hearing: "hear", sight: "see", blind: "see", clothing: "clothes", dress: "clothes", aware: "notice", awareness: "notice", illusion: "notice", everything: "all" })[x] || x).filter(Boolean);
    if (!want.length){ R("Let "+plainName(t)+" do what again? ?allow "+plainName(t)+" "+all.join(" | ")+" | all"); return; }
    if (want.includes("all")) want = all.slice();
    const bad = want.filter(x => !ECHS_RELEASE[x]); if (bad.length){ R("I don't know how to release \""+bad.join(", ")+"\", sugar. "+all.join(", ")+", or all."); return; }
    const did = [], p = prodOf(t);
    // the farm's own
    if (want.includes("cum") && p && p.deniedUntil > Date.now()){ p.deniedUntil = 0; did.push("their denial here"); tell(t, "😮‍💨 "+plainName(sender)+" lifted your denial, sugar. You may."); }
    if (want.includes("notice") || want.length === all.length){ try { trance(t, 0); } catch(e){} }
    // their ECHS: only what I've had a hand in (a trance with me, or one lately)
    const e = (rec(t) || {}).echs || {}, mine = echsOf(t) || (e.underAt && Date.now() - e.underAt < 2 * 86400000);
    if (mine && charFor(t)){
      const lines = [].concat(...want.map(x => ECHS_RELEASE[x]));
      lines.forEach((l, i) => later(() => echsSay(t, l), i * 2500));
      did.push("in their ECHS: "+want.join(", "));
    }
    saveLedger(); audit(sender, "RELEASE", t+" "+want.join(","));
    R(did.length ? "🕊️ Released "+plainName(t)+": "+did.join("; ")+"." : "🕊️ Nothin' of the farm's had hold of "+plainName(t)+" for that"+(charFor(t) ? "" : ", and they're not here for me to tell their ECHS")+". Their own /echs safeword clears everything in ECHS.");
  }
  function echsStatus(sender, args, R){
    const t = args[0] ? resolveTarget(args[0]) : sender;
    if (!t || !rec(t)){ R("Whose, sugar? ?echs <who>"); return; }
    if (t !== sender && !isStaff(sender) && !herdsOf(t).some(h => h.leader === sender)){ R("Only staff or their herd leader look at somebody else's, hon."); return; }
    const v = echsOf(t), e = rec(t).echs || {}, ago = (x) => x ? Math.max(1, Math.round((Date.now() - x) / 60000))+" min ago" : "never";
    R("🌀 ECHS and the farm, "+plainName(t)+": "+(v ? ({ Asked: "I've just reached for them", AttemptMade: "their box is up", InductionInProgress: "goin' under", AttemptFailed: "it didn't take this time", Hypnotized: "under with me, "+(v.band || "under") })[v.phase] || v.phase : "nothin' runnin' with me")+
      " · ?hypno "+(rec(t).hypno ? "on" : "off")+" · ECHS last answered: "+ago(e.seen)+" · last under with me: "+ago(e.underAt)+(e.n ? " ("+e.n+" times)" : "")+".");
  }
