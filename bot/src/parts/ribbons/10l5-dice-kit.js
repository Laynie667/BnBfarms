  /* WHAT'S IN THIS FILE (10l5-dice-kit.js)
     THE DICE KIT (Dec 26). Laynie: "players can bank their ribbons to buy a "Dice up" that adds a 1d4, 1d6, 1d8, or 1d10
     to their roll ... ribbon expensive. and the winner also recieves 10 percent of the losers ribbons"; "ribbons and dice
     ups on the farm, BC's money outside the farm"; "players could buy a "max roll" to make the dice roll only 1 down.
     Super pricey. maybe a sabotage or two for the roll to "cut it in half, to a third.""
     Super dice is played in the Deed (deed/src/dice.ts). On the farm its extras are bought with ribbons and kept here, in
     the farm's books (r.diceKit), so nobody can make one up: their Deed asks to use one, the farm takes it off them and
     tells every Deed in the room at once (one hidden message, so both players' dice count it the same).
       dice-up (d4/d6/d8/d10): that die added to your roll, never past the die you're rollin' (it can save a 1)
       max roll: your roll lands one under the die (a 1d68 comes up 67; a 1d2 stays a 2)
       sabotage, half or a third: their next roll cut down, rounded down (a 2 halved is a 1, and down they go)
     "Ribbons on it" (both said yes in their Deeds): the winner takes a tenth of the loser's ribbons, paid once both
     Deeds tell the farm the same winner.
     Bought with ?buy diceup6 (and so on, in the store's DICE KIT shelf) or from the Deed's Dice page. ?dicekit shows yours.
  */
  const KIT_IDS = { up4: "diceup4", up6: "diceup6", up8: "diceup8", up10: "diceup10", max: "maxroll", half: "sabotage-half", third: "sabotage-third" };
  const KIT_WORDS = { up4: "a d4 dice-up", up6: "a d6 dice-up", up8: "a d8 dice-up", up10: "a d10 dice-up", max: "a max roll", half: "a sabotage that halves", third: "a sabotage that cuts to a third" };
  const kitOf = (r) => { const k = r.diceKit && typeof r.diceKit === "object" ? r.diceKit : (r.diceKit = {}); return k; };
  const kitKey = (id) => Object.keys(KIT_IDS).find(k => KIT_IDS[k] === id) || "";
  function kitPrices(mn){ const out = {}; for (const it of storeItems()) { const k = kitKey(it.id); if (k && !it.off) out[k] = perkPrice(mn, it.price); } return out; }
  function kitSend(mn, extra){
    const r = rec(mn), kit = {};
    if (r) for (const k of Object.keys(KIT_IDS)) kit[k] = kitOf(r)[k] || 0;
    enqueue(makeMsg("deedDiceKit", Object.assign({ books: !!(r && r.roles && r.roles.length), kit, ribbons: r ? (r.ribbons || 0) : 0, prices: kitPrices(mn) }, extra || {}), mn), true);
  }
  // bought off the shelf (?buy, or their Deed's Dice page)
  function diceKitBuy(it, sender, price, R, done){
    const r = rec(sender), k = kitKey(it.id);
    if (!r || !k){ R("We don't stock that, hon."); return false; }
    if ((kitOf(r)[k] || 0) >= 20){ R("You've twenty of those already, sugar. Roll a few first."); return false; }
    if (!spendRibbons(sender, price, it.name)){ R("That's "+price+" ribbons, sugar, and you've only got "+ribbonsOf(sender)+"."); return false; }
    kitOf(r)[k] = (kitOf(r)[k] || 0) + 1;
    done("🎲 "+it.name+" in your dice kit ("+kitOf(r)[k]+" now). Your Deed's super dice lets you use it on your turn, here on the farm.");
    kitSend(sender);
    return true;
  }
  function diceKitText(mn){
    const r = rec(mn); if (!r) return "You're not on the books, sugar.";
    const have = Object.keys(KIT_IDS).filter(k => kitOf(r)[k]).map(k => kitOf(r)[k]+"× "+KIT_WORDS[k]);
    return "🎲 YOUR DICE KIT: "+(have.length ? have.join(", ") : "empty")+". "+(r.ribbons || 0)+" ribbons in your purse. ?store shows the DICE KIT shelf; use them in your Deed's super dice, on your turn.";
  }
  const usedAt = new Map();   // (a game's uses, so one sent twice is spent once)
  const results = new Map();  // g → { at, from: { mn: winner }, a, b, paid }
  function onDiceKitMsg(mn, m){
    switch (m.type){
      case "deedDiceKitAsk": kitSend(mn); return true;
      case "deedDiceBuy": {
        const id = KIT_IDS[m.k], it = id && storeItems().find(x => x.id === id);
        if (!it || it.off){ kitSend(mn, { no: "That's not on the shelf just now." }); return true; }
        const r = rec(mn);
        if (!r || !r.roles || !r.roles.length){ kitSend(mn, { no: "The farm store's for folks on the books." }); return true; }
        let said = "";
        diceKitBuy(it, mn, perkPrice(mn, it.price), (t) => { said = t; }, (t) => { said = t; audit(mn, "BUY", it.id+" (Deed)"); saveLedger(); });
        if (!/in your dice kit/.test(said)) kitSend(mn, { no: said });
        return true;
      }
      case "deedDiceUse": {
        const g = typeof m.g === "string" && /^[gh][a-z0-9]{1,17}$/.test(m.g) ? m.g : "", k = KIT_IDS[m.k] ? m.k : "", them = Number(m.them) || 0, u = typeof m.u === "string" ? m.u.slice(0, 12) : "";
        const r = rec(mn);
        if (!g || !k || !u){ return true; }
        const key = g+":"+mn+":"+u;
        if (usedAt.has(key)) return true;
        if (!r || !(kitOf(r)[k] > 0)){ kitSend(mn, { no: "You've no "+KIT_WORDS[k]+" in your dice kit.", g }); return true; }
        if (them && !charFor(them)){ kitSend(mn, { no: "They're not in the room with the farm.", g }); return true; }
        kitOf(r)[k]--; usedAt.set(key, Date.now()); saveLedger();
        if (usedAt.size > 300) for (const [x, t] of usedAt) if (Date.now() - t > 3600000) usedAt.delete(x);
        audit(mn, "DICEKIT", k+" in "+g+(them ? " vs "+them : ""));
        enqueue(makeMsg("deedDiceUsed", { g, mn, them, k, u }), true);   // (to the whole room at once: both Deeds hear it together)
        kitSend(mn);
        return true;
      }
      case "deedDiceResult": {
        const g = typeof m.g === "string" && /^g[a-f0-9]{10}$/.test(m.g) ? m.g : "", a = Number(m.a) || 0, b = Number(m.b) || 0, w = Number(m.w) || 0;
        if (!g || !a || !b || a === b || (mn !== a && mn !== b) || (w !== a && w !== b)) return true;
        for (const [x, v] of results) if (Date.now() - v.at > 900000) results.delete(x);
        const x = results.get(g) || { at: Date.now(), from: {}, a, b, paid: false };
        if (x.a !== a || x.b !== b) return true;
        x.from[mn] = w; results.set(g, x);
        if (x.paid || x.from[a] === undefined || x.from[b] === undefined) return true;
        x.paid = true;
        if (x.from[a] !== x.from[b]){ tell(a, "🎲 Your Deeds don't agree who won that super dice, sugar, so no ribbons change hands."); tell(b, "🎲 Your Deeds don't agree who won that super dice, sugar, so no ribbons change hands."); return true; }
        const loser = w === a ? b : a, rl = rec(loser), rw = rec(w);
        if (!rl || !rw || !rl.roles || !rl.roles.length || !rw.roles || !rw.roles.length){ for (const t of [a, b]) tell(t, "🎲 Ribbons only change hands between folks on the farm's books, sugar, so that game was for the fun of it."); return true; }
        const n = Math.floor((rl.ribbons || 0) * (CFG.DICE_CUT || 0.1));
        if (n <= 0){ tell(w, "🎲 You won, sugar, but "+plainName(loser)+"'s purse is too light to spare a ribbon."); return true; }
        rl.ribbons = (rl.ribbons || 0) - n; ribbonLog(loser, -n, "lost at super dice to "+plainName(w), w);
        rw.ribbons = (rw.ribbons || 0) + n; ribbonLog(w, n, "won at super dice off "+plainName(loser), loser);
        saveLedger(); audit(w, "DICEWIN", n+" ribbons off "+loser);
        tell(w, "🎀 +"+n+" ribbons, a tenth of "+plainName(loser)+"'s purse, for winnin' at super dice. That's "+rw.ribbons+" now, sugar.");
        tell(loser, "🎀 "+n+" of your ribbons go to "+plainName(w)+" for that super dice. "+(rl.ribbons || 0)+" left in your purse.");
        if (charFor(w) && charFor(loser)) emote("🎀 "+plainName(w)+" pockets "+n+" of "+plainName(loser)+"'s ribbons, the winner's tenth.");
        kitSend(w); kitSend(loser);
        return true;
      }
    }
    return false;
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __diceKit: (mn) => { const r = rec(mn); return r ? Object.assign({}, kitOf(r)) : null; } });
