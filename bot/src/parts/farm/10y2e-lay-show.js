  /* THE LAYIN' SHOW (Dec 29, from the live-test ideas: "196 eggs is a whole event")
     • A clutch of CFG.LAY_SHOW.MIN or more laid at the nest is a show: the farm girl rings the bell and the room's told.
       Everybody with a role within CFG.LAY_SHOW.NEAR steps is offered a bet on the count, against the farm girl's guess
       off the size of the belly: ?bet <ribbons> high|low (10y3-trap-ranks.js betCommand). The safeword hands stakes back.
     • BROOD QUEEN OF THE DAY: the biggest clutch laid on the farm today, anywhere. Beat it and the crown's yours, with
       CFG.LAY_SHOW.QUEEN_RIBBONS ribbons; the brood book counts the crowns. */
  const LAY_SHOW_LINES = {
    bell: [
      "The farm girl clangs the bell on the nest post. \"Layin'! %n's layin', and it's a big one!\" Heads turn all over the yard.",
      "Somebody's shouted it across the yard: %n's in the nest and their belly's droppin'. Folk drift over to lean on the rail and watch.",
      "\"Show's on!\" The farm girl drags a bench up to the nest for the watchers and slaps %n's rump. \"Go on. Give 'em somethin' to count.\"",
      "The bell on the nest post rings three times, the farm's call for a big clutch. %n's in the straw, and everybody on the farm knows it now.",
      "The hands down tools. %n's waddled into the nest with a belly like a sack of grain, and nobody wants to miss this.",
      "\"Get a bucket of water and a lot of straw!\" the farm girl hollers. \"%n's ready to drop the lot!\" The rail fills up with watchers."],
    queen: [
      "The farm girl hangs a straw crown on the nest post over %n's clutch: BROOD QUEEN OF THE DAY. %x eggs, and nobody's laid more today.",
      "%x eggs. The farm girl chalks it on the board in big letters under BROOD QUEEN OF THE DAY, and writes %n's name beside it.",
      "%n gets a crown of plaited straw jammed on their head, sticky with slime: Brood Queen of the Day, %x eggs. Beat that, the rest of you.",
      "Biggest clutch of the day so far: %x, out of %n. The farm girl ties a ribbon on their collar that says so."],
    queenNew: [
      "%x eggs. The farm girl rubs %c's name off the board and chalks up %n's instead: the new BROOD QUEEN OF THE DAY.",
      "The straw crown comes off %c's peg and goes on %n's. %x eggs beats anythin' else laid on this farm today.",
      "\"We've a new queen!\" %n's %x eggs knock %c off the top of the board. Brood Queen of the Day, for now.",
      "%c had the crown till now. %n just laid %x and took it off them, fair and square."],
    queenAgain: [
      "%n beats their own record: %x eggs. They were already the Brood Queen of the Day. Now there's no question.",
      "Another clutch, bigger still: %x. %n's crown gets a second ribbon tied round it.",
      "The farm girl just changes the number on the board: %x. %n's still the Brood Queen of the Day, and they're makin' sure of it."],
  };
  const lsLine = (key, mn, v) => tFill(pickFor(mn, "layshow:"+key, LAY_SHOW_LINES[key]), mn, v);
  // the laying's started at the nest (10y2-brood.js layScene)
  function layShowStart(mn, n){
    const C = CFG.LAY_SHOW || {};
    if (!(n >= (C.MIN || 8)) || !charFor(mn)) return;
    emote("📣 "+lsLine("bell", mn), mn);
    const near = (W.ChatRoomCharacter || []).map(c => c.MemberNumber).filter(m => m !== mn && m !== CFG.BOT_MEMBER && rec(m) && (rec(m).roles || []).length && !quietNow(m) &&
      (() => { const a = posOf(mn), b = posOf(m); return a && b && Math.max(Math.abs(a.X - b.X), Math.abs(a.Y - b.Y)) <= (C.NEAR || 8); })());
    if (!near.length) return;
    // the farm girl's guess, by the look of the belly: close, never right on
    let line = Math.max(1, Math.round(n * (0.7 + Math.random() * 0.6)));
    if (line === n) line = n > 1 && Math.random() < 0.5 ? n - 1 : n + 1;
    state.betsLay = state.betsLay || new Map();
    state.betsLay.set(mn, { what: "lay", line, kind: "lay", at: Date.now(), stakes: [] });
    for (const m of near) tell(m, "🎲 "+plainName(mn)+"'s layin' at the nest, and by the look of that belly the farm girl reckons "+line+" eggs. ?bet <ribbons> high if you think more, ?bet <ribbons> low if fewer. Up to "+CFG.BET_MAX+" ribbons, double back if you're right.");
  }
  // the laying's done (n eggs), or stopped (null: the stakes go back)
  function layShowEnd(mn, n){
    const bet = state.betsLay && state.betsLay.get(mn);
    if (!bet) return;
    state.betsLay.delete(mn);
    if (n == null){ for (const s of bet.stakes) earnRibbons(s.by, s.n, "a bet called off", 0, true); return; }
    settleBets(mn, bet, n > bet.line ? "high" : "low", n+" eggs against the farm girl's "+bet.line);
  }
  // every clutch, wherever it's laid (10x-trap-extras.js eggsLaid)
  function broodQueen(mn, n){
    const C = CFG.LAY_SHOW || {};
    if (!(n >= (C.QUEEN_MIN || 5)) || !rec(mn)) return;
    const day = new Date().toDateString();
    const q = L.broodQueen && L.broodQueen.day === day ? L.broodQueen : null;
    if (q && n <= q.n) return;
    const again = !!(q && q.mn === mn), was = q && !again ? q.mn : 0;
    L.broodQueen = { day, mn, n };
    const r = rec(mn);
    if (!again) r.broodQueens = (r.broodQueens || 0) + 1;
    const rib = C.QUEEN_RIBBONS || 3;
    earnRibbons(mn, rib, "Brood Queen of the Day ("+n+" eggs)", 0, true);
    if (was && rec(was) && charFor(was)) tell(was, "👑 "+plainName(mn)+" just laid "+n+" eggs and took your Brood Queen crown, sugar. You'll have to do better.");
    later(() => {
      if (charFor(mn)) emote("👑 "+lsLine(again ? "queenAgain" : was ? "queenNew" : "queen", mn, { x: String(n), c: was ? plainName(was) : "" }), mn);
      tell(mn, "👑 Brood Queen of the Day: "+n+" eggs, the biggest clutch laid on the farm today. "+rib+" ribbons, sugar.");
    }, 4000);
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __layShow: () => state.betsLay, __broodQueen: () => L.broodQueen });
