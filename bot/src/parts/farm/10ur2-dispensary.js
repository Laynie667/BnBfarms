  /* WHAT'S IN THIS FILE (10ur2-dispensary.js)
     THE FARMHAND'S DISPENSARY, FROM THE FARM GIRL'S SIDE (Laynie, Nov 17: "have the farm girl 'call' on the extension
     to apply shots", "anything to make the farmgirls load a little lighter"). The Dispensary is a player's own add-on
     (dist/farmhand-dispensary.user.js, docs/DISPENSARY.md). When somebody runnin' it takes a farm shot, I still read the
     needle and keep the books (their deniedUntil, their sedate boost), but I don't narrate it: I send their game one
     hidden "dose", and it does what they feel and says the line from their own game. Without one, I do it all, as ever.
       them → me   dispHello { ver, farm, lscg, off, hard }   is the farm on their ladder, is LSCG there, what they've
                                                         switched off, are they in hardcore
       me → them   dispWelcome { farm, stock }           who the farm is (the proprietors and staff), for their ladder;
                                                         are they on my books (then the proprietors hold their hardcore key)
       me → them   dose { id, dose, x, mins, by, line, hand, quiet }
       them → me   doseDone { id, ok, why }              didn't take (LSCG has it switched off): I take my side back off
       them → me   doseDone ... left                    took: whole minutes it holds by their count (LSCG counts where the needle went in)
       them → me   doseLeft { dose, left }              LSCG's catch came after my call and made it longer: I match my clock to theirs
       them → me   dispSafeword {}                       their safeword: the farm's side of their doses goes too
       me → them   dispClear {}                          my safeword (?safeword): every dose in them lifted
       them → me   dispSeed { ep, id, loads, held }      (Nov 19) seed: every load that landed in them, and whose
       me → them   dispSeedOk { id, seed } | { id, none } my numbers back (what's in them, how much they hold)
     Step 1 (Nov 17): the Denial Serum and the Sedative (10ur-shots-more.js calls dispCall for them).
  */
  const DISP_TTL_MS = 3 * 3600000, DISP_WAIT_MS = 2 * 60000;
  const dispMap = () => state.disp || (state.disp = new Map());
  // their Dispensary, if it's runnin' and they're here
  function dispFor(mn){ const d = dispMap().get(mn); return d && Date.now() - d.at < DISP_TTL_MS && charFor(mn) ? d : null; }
  function dispFarmList(){
    const out = [CFG.BOT_MEMBER].concat(CFG.PROPRIETORS || []);
    for (const k of Object.keys(L.people || {})){ const mn = Number(k); if (mn && !out.includes(mn) && isStaff(mn)) out.push(mn); }
    return out.slice(0, 300);
  }
  /* NOV 17, MORE: the Dispensary's own doses, the ones Laynie picked ("I love it"). Their hello says what's in them now
     (on) and, if they've switched cravings on, what they're cravin' (crave). I read two of them on the farm:
       Deep Throat Drops   a dosed throat takes a load without gaggin', and the trainin' counts twice (08-production.js)
       Rut                 a stud in rut loads half again as big, and doesn't run dry from a busy hour
       Sure-Catch Serum    (Nov 18; Laynie, Nov 17: "a effect that makes every load take ~ for hyper pregnancy reasons")
                           every load that can catch, does (08-production.js rollConception; the Fertile switch, a
                           contraceptive, breedin' rights and a sire's claim still count). Already carryin', every load
                           after adds to the litter (two with a hyper item or shot), any stud, the same one again too, up
                           to the farm's hyper sizes, and brings the litter on a little, so the belly swells with each.
     Cravings: when somebody's cravin', I notice (at most every 45 minutes) and offer; ?fix and I call their Dispensary
     for it, like any of my calls. Only ever for somebody who switched cravings on, for themselves. */
  const DISP_LABEL = { denial: "Denial Serum", sedative: "Sedative", needy: "Needy Nectar", hairtrigger: "Hair Trigger", bitterroot: "Bitterroot",
    moo: "Moo Juice", hiccup: "Hiccup Fizz", feather: "Featherlight", heat: "Heat", letdown: "Let-Down", fillout: "Fill-Out",
    airhead: "Airhead Elixir", babble: "Babble Brew", deepthroat: "Deep Throat Drops", rut: "Rut", tender: "Tender",
    // (Nov 18) the poses and senses, and my own four voice potions from a crafted bottle (bought at my store, they're mine)
    weakknees: "Weak Knees", allfours: "Down Girl", blinder: "Blinder Drops", cotton: "Cotton Ears", tunnel: "Tunnel Vision", haze: "Haze",
    honey: "Honey Tongue", golden: "Golden Hour", musk: "Blue Ribbon Musk", echo: "Echo Elixir", statue: "Statue Serum",
    surecatch: "Sure-Catch Serum", dilator: "Nipple Dilator", seed: "Seed" };
  // SURE-CATCH: already carryin', another load took. One more in the litter (two for a hyper one), its stud a sire too,
  // and the litter brought on a little (never past two hours from due), so the belly shows it
  const SURE_STEP = 0.06;
  function sureMore(mother, stud){
    const p = prodOf(mother), g = p && p.preg; if (!g) return null;
    const now = Date.now(), hyper = wornTags(mother).has("hyper") || boosted(p, "hyper");
    g.full = (g.count || 1) >= litterMax(mother);   // (a breedin' nugget on shift has no cap, Dec 8)
    g.count = Math.min(litterMax(mother), (g.count || 1) + (hyper ? 2 : 1));
    if (!g.sires.includes(stud)) g.sires.push(stud);
    const step = (g.due - g.since) * SURE_STEP;
    if (g.due - step > now + 2 * 3600000){ g.since -= step; g.due -= step; }
    g.sure = (g.sure || 0) + 1;
    return "more";
  }
  const SURE_LINES = [
    "🍼 It takes, again. %t's belly gives a little push outward as %s's load settles in with the rest. The litter's %c strong now, and growin'.",
    "🍼 Another one catches. %t can feel it, a warm swell low down, and the litter's %c now.",
    "🍼 Every drop of %s's load takes. %t's belly rounds out a little more: %c in there now.",
    "🍼 %t's womb grabs %s's load and keeps it. One more in the litter, %c all told, and %t's belly's showin' it.",
    "🍼 %s's seed takes on top of what's already there. %t's carryin' %c now, and still hungry for more.",
  ];
  const SURE_FULL = [
    "🍼 %s's load takes too, but %t's as full as a body can get: %c in there, and not one more will fit. It only brings 'em on sooner.",
    "🍼 %t's packed full, %c deep, and still the load catches. There's no more room, so it just hurries the litter along.",
  ];
  function sureLine(t, stud){
    const g = (prodOf(t) || {}).preg || {};
    return pickFresh("sure:" + (g.full ? "full" : "more"), g.full ? SURE_FULL : SURE_LINES).replace(/%t/g, plainName(t)).replace(/%s/g, plainName(stud)).replace(/%c/g, String(g.count || 1));
  }
  if (W.__FARMHAND_TEST__) W.__sureLine = (t, s) => sureLine(t, s);
  /* WHEN SURE-CATCH STILL DOESN'T TAKE (Dec 5; Laynie: a breedin' baster with her seed was "not impregnating, even though
     its got sure-catch serum going"). Sure-Catch makes the roll itself a sure thing, but a few things still stop a load
     before it's rolled: the Fertile switch, a contraceptive, somebody else's seal, an ass without mpreg, a litter claimed
     by one sire, somebody else's breedin' rights. Nobody was told, so it looked broken. Now the mother hears why, and the
     sire hears that it didn't take (not why: that's the mother's business). Once in half an hour for the same reason. */
  function catchBlock(mother, stud, hole, sealWas){
    const p = prodOf(mother), r = rec(mother), now = Date.now();
    if (!r || !p) return null;
    if (!r.fertile) return { k: "fertile" };
    if (boosted(p, "contra")) return { k: "contra", left: p.boosts.contra - now };
    const ss = sealsFor(mother), other = ss.find(s => s.by !== stud);
    if (other && !ss.some(s => s.by === stud)) return { k: "seal", who: other.by, g: other.name };
    if (sealWas) return { k: "seal", was: true };   // (somebody else's was in when it landed, off the farm)
    if (hole === "butt" && !mpregOn(mother)) return { k: "mpreg" };
    if (p.preg && p.preg.claimed && p.preg.claimed !== stud) return { k: "claim", who: p.preg.claimed };
    if (r.rights && r.rights.until > now && r.rights.stud !== stud && !(r.rights.allow || []).includes(stud)) return { k: "rights", who: r.rights.stud };
    return null;
  }
  const leftSay = (ms) => ms >= 90 * 60000 ? Math.round(ms / 3600000) + " hours" : Math.max(1, Math.round(ms / 60000)) + " minutes";
  function sureMiss(mother, stud, hole, sealWas){
    const b = catchBlock(mother, stud, hole, sealWas); if (!b) return false;
    const seen = state.sureMissAt || (state.sureMissAt = new Map()), key = mother + ":" + b.k, now = Date.now();
    if (now - (seen.get(key) || 0) < 30 * 60000) return false;
    seen.set(key, now);
    const s = stud === mother ? "your own" : sireName(stud) + "'s", who = b.who ? sireName(b.who) : "somebody";
    const why = {
      fertile: "🍼 Sure-Catch had your womb wide open for " + s + " seed, sugar, but you're not Fertile on my books, so nothin' can take. Say ?fertile on if you want it to.",
      contra: "🍼 Sure-Catch had you achin' for it, sugar, but the contraceptive in you kept " + s + " seed from takin'. It wears off in about " + leftSay(b.left || 0) + ".",
      seal: b.was ? "🍼 Somebody else's seal was in you when " + s + " seed went in, sugar: only its maker's seed can catch past one, Sure-Catch or not."
                  : "🍼 " + who + "'s " + (b.g || "seal") + " is in you, sugar: only " + who + "'s seed can catch while it's in, Sure-Catch or not.",
      mpreg: "🍼 That load went in your ass, sugar, and your ass can't carry without ?mpreg on (or an mpreg item or shot). Sure-Catch can't change that.",
      claim: "🍼 Your litter's claimed by " + who + ", sugar: nobody else's seed can join it, Sure-Catch or not.",
      rights: "🍼 " + who + " holds your breedin' rights right now, sugar: only their loads, and whoever they allow, can take. Sure-Catch or not.",
    }[b.k];
    tell(mother, why);
    if (stud !== mother && stud > 0 && charFor(stud)) tell(stud, "🍼 Your seed didn't take in " + plainName(mother) + ", sugar. Sure-Catch or not, somethin' in them's stoppin' it. They've been told what.");
    audit(mother, "NOCATCH", b.k + " from " + stud);
    return true;
  }
  if (W.__FARMHAND_TEST__) W.__catchBlock = (m, s, h) => catchBlock(m, s, h || "vulva");
  // the Dispensary's own needle words (shotUnread stays quiet about them: their Dispensary reads them, not me), straight
  // out of its book (shared/dose-words.js), so every spellin' counts: "Rut Serum", "rut-serum", "RutSerum"
  const DISP_ONLY = Object.keys(DOSE_WORDS).filter(id => !FARM_DOSES.includes(id));
  const DISP_WORDS = { test: (t) => { const s = String(t || "").toLowerCase(); return DISP_ONLY.some(id => DOSE_WORDS[id].test(s)) || (DOSE_WORDS.reducing.test(s) && /\b(booty|hips?|rear|bum)\b/.test(s)); } };   // (a Reducing Serum for a behind is the Dispensary's too)
  // ONE DOOR PER DOSE (Nov 19; Laynie: "need to double check that everything gets routed correctly"). For somebody
  // runnin' the Dispensary, its own doses' words come out of a needle's text before I read it: "Deep Throat Drops" and
  // "Throat Relaxer" read as my throat trainin' too, a "Pussy Tightener" as my tightenin' shot, "Sure-Catch" as my
  // ripenin' one, so they happened twice. Their Dispensary gives those, and tells me what I keep (the hello, the hole
  // books). Without a Dispensary I read it all, my own way, as ever.
  function dispStrip(mn, text){
    if (!text || !dispFor(mn)) return text;
    let t = String(text).toLowerCase();
    for (const id of DISP_ONLY) t = t.replace(everyOf(DOSE_WORDS[id]), " ");
    return t;
  }
  const CRAVE_OFFER_MS = 45 * 60000;
  const CRAVE_OFFERS = [
    "💉 You've got that look, sugar. Itchin' for another %d? Say ?fix and I'll see to it.",
    "💉 Somebody's fidgety. Want a little %d to take the edge off, hon? ?fix, and it's yours.",
    "💉 I know that face. That's a %d face. Say ?fix and I'll fetch you one.",
    "💉 Lookin' a bit flat there, sugar. I could fix you up with some %d. Just say ?fix.",
  ];
  function dispOn(mn, id){ const d = dispFor(mn); return !!(d && Array.isArray(d.on) && d.on.includes(id)); }
  function craveOffer(mn, d){
    if (!d.crave || !DISP_LABEL[d.crave]) return;
    const seen = state.dispCraveAt || (state.dispCraveAt = new Map()), now = Date.now();
    if (now - (seen.get(mn) || 0) < CRAVE_OFFER_MS) return;
    seen.set(mn, now);
    tell(mn, CRAVE_OFFERS[Math.floor(Math.random() * CRAVE_OFFERS.length)].replace(/%d/g, DISP_LABEL[d.crave]));
  }
  function fixCommand(mn, R){
    const d = dispFor(mn);
    if (!d) return R("That's for folks runnin' The Farmhand's Dispensary, sugar, with cravings switched on.");
    if (!d.crave || !DISP_LABEL[d.crave]) return R("You're not cravin' anything right now, hon. Good for you.");
    const dose = d.crave, dc = dispCall(mn, dose, { x: 1, by: CFG.BOT_MEMBER });
    if (dc === "sent"){ d.crave = ""; audit(mn, "FIX", dose); return R("💉 There you go, sugar: " + DISP_LABEL[dose] + ". That should take the edge off."); }
    return R(dc === "ladder" ? "Your Dispensary doesn't take doses from the farm, hon, so I can't fix you up." : "You've switched " + DISP_LABEL[dose] + " off in your Dispensary, sugar, so I'll leave it be.");
  }
  addCommand("fix", { topic: "play", private: true, run: (c) => fixCommand(c.sender, c.R) });
  function onDispHello(mn, m){
    const had = dispMap().has(mn);
    const ids = (a) => Array.isArray(a) ? a.filter(x => typeof x === "string" && /^[a-z]{2,20}$/.test(x)).slice(0, 40) : [];
    dispMap().set(mn, { ver: String(m.ver || "?").slice(0, 20), farm: m.farm !== false, lscg: !!m.lscg,
                        off: Array.isArray(m.off) ? m.off.filter(x => typeof x === "string").slice(0, 40) : [], hard: m.hard === true, at: Date.now(),
                        on: ids(m.on), crave: typeof m.crave === "string" && DISP_LABEL[m.crave] ? m.crave : "", holes: m.holes === 1, seed: m.seed === 1, breed: m.breed === 1, belly: m.belly === 1 });   // (holes: it counts their hole trainin' · seed: their loads and seals, Nov 19 · belly: their belly trainers, Dec 2)
    try { craveOffer(mn, dispMap().get(mn)); } catch(e){ warn("crave:", e); }
    if (m.breed === 1){ try { carryHello(mn, m); } catch(e){ warn("carry:", e); } }
    if (m.nips != null) nipsHeard(mn, m.nips);   // (Nov 19: their nipples, open or not, for the traps)   // (Nov 19: a birth or a layin' done away, for my books)
    if (!had) log("Dispensary hello from "+mn+" (v"+String(m.ver || "?").slice(0, 20)+")");
    const r = rec(mn);
    // their hardcore, kept on their record: it holds even when their Dispensary isn't here to say so, till it lets go
    if (r){
      const was = JSON.stringify(r.dispHard || null);
      if (m.hard === true) r.dispHard = { on: true, due: Math.min(Number(m.due) || 0, Date.now() + 31 * 86400000),
        keys: Array.isArray(m.keys) ? m.keys.filter(x => Number.isInteger(x) && x > 0).slice(0, 12) : [], at: Date.now() };
      else delete r.dispHard;
      if (JSON.stringify(r.dispHard || null) !== was){ saveLedger(); audit(mn, "DISPHARD", m.hard === true ? "on" : "off"); }
    }
    enqueue(makeMsg("dispWelcome", { farm: dispFarmList(), stock: !!(r && Array.isArray(r.roles) && r.roles.length), species: r ? String(speciesKey(mn) || "").toLowerCase() : "",
      holes: m.holes === 1 ? dispHoleSizes(mn) : undefined, seed: m.seed === 1 ? seedNumbers(mn) : undefined,
      ripe: m.breed === 1 ? ripeWire(mn) : undefined, cock: m.breed === 1 ? cockWire(mn) : undefined, carry: m.breed === 1 ? carryWire(mn) : undefined }, mn));   // (Nov 19: their ripe days and their cock, for breedin' anywhere)   // (seed: what's in them, and how much they hold)   // (species: their animal, for Moo Juice · holes: my numbers for their holes)
  }
  // THE FARMHAND'S DEED (Dec 24, deed/src/farm.ts): one key ring for the farm's add-ons. Their Deed tells me their
  // hardcore (kept on their record like the Dispensary's, so it holds when their Deed isn't here to say), and I tell it
  // whether they're on my books (farm stock: the proprietors hold a key to them, and the farm sits above their owner),
  // and for farm stock who my staff are
  function onDeedHello(mn, m){
    deedHelloSeen(mn, m);   // (their Deed's here and answerin': farm contracts can go to it, 10b2-deed-contracts.js)
    const r = rec(mn);
    if (r){
      const was = JSON.stringify(r.dispHard || null);
      if (m.hard === true) r.dispHard = { on: true, due: Math.min(Number(m.due) || 0, Date.now() + 31 * 86400000),
        keys: Array.isArray(m.keys) ? m.keys.filter(x => Number.isInteger(x) && x > 0).slice(0, 12) : [], at: Date.now() };
      else if (r.dispHard && !dispMap().has(mn)) delete r.dispHard;   // (their Dispensary, if they've one here too, says the same)
      if (JSON.stringify(r.dispHard || null) !== was){ saveLedger(); audit(mn, "DISPHARD", m.hard === true ? "on (Deed)" : "off (Deed)"); }
    }
    // farm stock get the farm's staff too (the same list a Dispensary gets): "farm staff" on their ladder, below their
    // owner and keyholders (Laynie, Dec 24)
    const stock = !!(r && Array.isArray(r.roles) && r.roles.length);
    const staff = stock ? dispFarmList().filter(x => x !== CFG.BOT_MEMBER && !(CFG.PROPRIETORS || []).includes(x) && x !== mn).slice(0, 150) : [];
    // (Dec 25) their quotas as I keep them, and any they came up short on while they weren't with me
    let miss;
    if (r){
      if (Date.now() - (r.deedSeen || 0) > 3600000){ r.deedSeen = Date.now(); saveLedger(); }
      if (Array.isArray(r.deedMiss) && r.deedMiss.length){ miss = r.deedMiss.slice(-6); delete r.deedMiss; saveLedger(); }
    }
    enqueue(makeMsg("deedWelcome", { stock, staff, quota: stock ? deedQuotaWord(mn) : undefined, miss }, mn));
  }
  // QUOTAS FROM THEIR DEED (Dec 25, deed/src/rules/quota.ts): their milk quota and their quota as a sex drone, set in
  // their Deed's Rule book. It comes from their own account, their Deed havin' checked that whoever set it has the say
  // (by). The farm's own number stays underneath (my staff's, or the farm's default): above it, whatever their Deed
  // says; below it, only somebody else (never the cow herself), and below what my staff or their owner set, only staff
  // or their owner. "default": back to the farm's own.
  const quotaStaffish = (x) => isProprietor(x) || isStaff(x);
  function deedQuotaWord(mn){
    const r = rec(mn); if (!r) return null;
    const d = dyDrone(mn), q = dqOf(mn);
    return { milk: makesMilk(mn) ? { q: Math.round(quotaOf(mn)), got: Math.round(milkedOn(mn, dayKey())) } : null,
             drone: { n: q.n, got: d && quotaKind(d) ? (d.quotaGot || 0) : -1 } };
  }
  function milkFloor(mn){
    const r = rec(mn), s = r.quotaDeed ? r.quotaStaff : r.quota;
    return typeof s === "number" ? { n: s, by: r.quotaBy || 0, set: true } : { n: hasRole(mn, ROLE.LIVESTOCK) ? CFG.MILK_QUOTA_ML : 0, by: 0, set: false };
  }
  function droneFloor(mn){
    const q = (rec(mn) || {}).droneQuota, was = q && q.deed ? q.was : q;
    return was && Number.isFinite(was.n) ? { n: was.n, by: was.by || 0, set: true } : { n: DY.QUOTA_DEF, by: 0, set: false };
  }
  function quotaMayLower(mn, by, floor){
    if (by === mn) return "self";
    if (floor.set && floor.by !== by && !quotaStaffish(by) && !canReleaseDrone(by, mn)) return "staff";
    return "";
  }
  function deedQuota(mn, m){
    const r = rec(mn), out = {};
    if (!r){ enqueue(makeMsg("deedQuotaOk", { why: "books" }, mn)); return; }
    const who = (v) => Number.isInteger(v) && v > 0 && v < 1e9 ? v : mn;
    if (m.milk !== undefined){
      const by = who(m.byMilk || m.by);
      if (!makesMilk(mn)) out.milk = { ok: false, why: "nomilk" };
      else if (m.milk === "default"){
        if (r.quotaDeed){ if (typeof r.quotaStaff === "number") r.quota = r.quotaStaff; else delete r.quota; delete r.quotaDeed; delete r.quotaStaff; audit(mn, "QUOTA", "Deed's off"); }
        out.milk = { ok: true };
      } else {
        const want = Math.max(0, Math.min(20000, Math.round(Number(m.milk) || 0))), fl = milkFloor(mn);
        const why = want < fl.n ? quotaMayLower(mn, by, fl) : "";
        if (why) out.milk = { ok: false, why };
        else {
          if (!r.quotaDeed){ if (typeof r.quota === "number") r.quotaStaff = r.quota; r.quotaDeed = 1; }
          if (r.quota !== want){ r.quota = want; audit(mn, "QUOTA", want + " (Deed, by " + by + ")"); }
          out.milk = { ok: true };
          try { quotaLive(mn); } catch(e){ /* fine */ }
        }
      }
    }
    if (m.drone !== undefined){
      const by = who(m.byDrone || m.by), q = r.droneQuota;
      if (m.drone === "default"){
        if (q && q.deed){ if (q.was) r.droneQuota = q.was; else delete r.droneQuota; audit(mn, "DRONE_QUOTA", "Deed's off"); }
        out.drone = { ok: true };
      } else {
        const want = Math.max(0, Math.min(DY.QUOTA_MAX, Math.round(Number(m.drone) || 0))), fl = droneFloor(mn);
        const why = want < fl.n ? quotaMayLower(mn, by, fl) : "";
        if (why) out.drone = { ok: false, why };
        else {
          const was = q && q.deed ? q.was : q;
          if (!q || !q.deed || q.n !== want) audit(mn, "DRONE_QUOTA", want + " (Deed, by " + by + ")");
          r.droneQuota = { n: want, by, at: Date.now(), deed: 1, was: was && Number.isFinite(was.n) ? { n: was.n, by: was.by || 0, at: was.at || 0 } : undefined };
          const d = dyDrone(mn); if (d) quotaShow(d);
          out.drone = { ok: true };
        }
      }
    }
    saveLedger();
    enqueue(makeMsg("deedQuotaOk", Object.assign(out, { quota: deedQuotaWord(mn) }), mn));
  }
  // short on one: their Deed's told now if they're with me, else when they next are (only for those with a Deed)
  function deedMiss(mn, k, got, q){
    const r = rec(mn); if (!r || !(Date.now() - (r.deedSeen || 0) < 14 * 86400000)) return;
    const x = { k, got: Math.round(got), q: Math.round(q), at: Date.now() };
    if (charFor(mn)) enqueue(makeMsg("deedQuotaMiss", x, mn));
    else { r.deedMiss = (Array.isArray(r.deedMiss) ? r.deedMiss : []).concat([x]).slice(-6); saveLedger(); }
  }
  const dispWhy = (why) => why === "ladder" ? "their Dispensary doesn't take doses from the farm" : "they've switched it off in their Dispensary";
  // a dose for their Dispensary to give. Returns "sent", null (no Dispensary: do it yourself), or why it can't take
  // ("ladder", "off": count it as a limit). o: { x, mins, by, line, hand (a needle in somebody's hand), quiet, undo }
  function dispCall(mn, dose, o){
    const d = dispFor(mn); if (!d) return null;
    if (!d.farm) return "ladder";
    if (d.off.includes(dose)) return "off";
    const id = state.dispSeq = (state.dispSeq || 0) + 1, P = state.dispPending || (state.dispPending = new Map()), now = Date.now();
    for (const [k, c] of P) if (now - c.at > DISP_WAIT_MS) P.delete(k);   // no answer in time: it stays as I counted it
    P.set(id, { mn, dose, undo: o.undo, side: o.side, at: now });
    enqueue(makeMsg("dose", { id, dose, x: o.x || 1, mins: o.mins, by: o.by, line: o.quiet ? undefined : o.line, hand: !!o.hand, quiet: !!o.quiet }, mn), true);
    return "sent";
  }
  function onDoseDone(mn, m){
    const P = state.dispPending, id = Number(m.id), c = P && P.get(id);
    if (!c || c.mn !== mn) return;
    P.delete(id);
    dbg("DOSE", mn, c.dose, m.ok ? "took" : "didn't take", m.why || "");
    if (m.ok){
      if (c.side){ c.at = Date.now(); (state.dispLast || (state.dispLast = new Map())).set(mn+"|"+c.dose, c); dispAlign(mn, c, Number(m.left)); }
      return;
    }
    try { if (typeof c.undo === "function") c.undo(); } catch(e){ warn("dose undo:", e); }
    saveLedger(); syncCompanions(true);
    if (m.why === "lscg-off") tell(mn, "💉 That "+c.dose+" didn't take, sugar: it's switched off in LSCG's Drug Enhancements.");
  }
  // (Dec 28) LSCG counts where a needle goes in: a piercing or the neck makes a dose up to twice as long, the feet a
  // bit shorter. My own clock for it (denial, the sedative, a hair trigger) follows their Dispensary's count, never
  // below what they had before this shot, and they're told the real time when it's more than a few minutes off.
  function spanWords(mins){
    const h = Math.floor(mins / 60), m = mins % 60, parts = [];
    if (h) parts.push(h+" hour"+(h === 1 ? "" : "s"));
    if (m || !h) parts.push(m+" minute"+(m === 1 ? "" : "s"));
    return parts.join(" and ");
  }
  function dispAlign(mn, c, left){
    if (!c || !c.side || !(left > 0)) return;
    const now = Date.now(), had = c.side.get(), want = Math.max(c.side.was || 0, now + Math.min(48 * 60, left) * 60000);
    if (Math.abs(want - had) < 5 * 60000) return;
    c.side.set(want); saveLedger(); syncCompanions(true);
    dbg("DOSE", mn, c.dose, "matched to their Dispensary:", left, "min");
    tell(mn, "💉 Where that needle went in changes things, sugar: "+c.side.say+" for "+spanWords(Math.round((want - now) / 60000))+" now, by your Dispensary's count.");
  }
  function onDoseLeft(mn, m){
    const L = state.dispLast, c = L && L.get(mn+"|"+String(m.dose || ""));
    if (!c || Date.now() - c.at > 30000) return;
    dispAlign(mn, c, Number(m.left));
  }
  // their safeword, from their Dispensary: the farm's side of its doses goes too
  function dispSafeSide(mn){ const p = prodOf(mn); if (!p) return; p.deniedUntil = 0; if (p.boosts) delete p.boosts.sedate; saveLedger(); syncCompanions(true); }
  function onDispSafeword(mn){ dispSafeSide(mn); audit(mn, "DISPSAFE", ""); }
  // my safeword (?safeword): if they've a Dispensary, every dose in it is lifted, and its farm side with it. In
  // HARDCORE (they switched it on, for themselves) their doses stay till a keyholder lets them out: the proprietors are
  // fetched like any safeword, and hold the key for farm stock.
  function dispSafe(mn){
    const d = dispFor(mn); if (!d) return;
    enqueue(makeMsg("dispClear", {}, mn), true);
    if (d.hard){ tell(mn, "🔒 Your Dispensary's in hardcore, sugar: your doses stay till a keyholder lets you out. Help's on its way all the same."); return; }
    dispSafeSide(mn);
  }
  /* HARDCORE ON MY SIDE (Laynie, Nov 17: "hardcore would generally lock their settings how they want currently have them,
     or have them set by someone else that is a keyholder. i think limits are theirs period, but hardcore locks them and
     keeps them from being changed"). While somebody's Dispensary is in hardcore (they switched it on, for themselves):
       - their own farm switches stay as they are: any "?<switch> on|off" from them is turned down
       - their keyholders can set them for them: ?ward <who> <switch> on|off (their limits still rule, as ever)
       - their limits are frozen: nobody changes them, staff and keyholders included
     It lets go when their Dispensary says so, or on its own date (an end date, or 30 days without a check-in), so an
     uninstalled Dispensary can't leave anybody frozen. Safety commands never wait on any of this. */
  function hardFor(mn){ const r = rec(mn), h = r && r.dispHard; return !!(h && h.on && h.due > Date.now()); }
  const hardKeys = (mn) => (hardFor(mn) && rec(mn).dispHard.keys) || [];
  const HARD_NOTE = "🔒 You're in hardcore, sugar: your switches stay as they are till it's over. Your keyholders can change them (?ward), or ask to be let out from your Dispensary.";
  // a command they sent about themselves that would flip one of their own switches
  function hardGate(sender, cmd, args, entry, R){
    if (!hardFor(sender) || state.hardBypass === sender) return false;
    if (entry && (entry.safety || entry.now || entry.staff)) return false;
    const v = String(args[0] || "").toLowerCase();
    if (!/^(on|off|yes|no)$/.test(v)) return false;   // askin' what it's set to is fine
    R(HARD_NOTE); audit(sender, "HARDGATE", cmd + " " + v);
    return true;
  }
  function wardCommand(sender, args, R){
    const t = resolveTarget(args[0] || ""), sw = String(args[1] || "").toLowerCase(), v = String(args[2] || "").toLowerCase();
    if (!t || !sw || !/^(on|off)$/.test(v)) return R("?ward <who> <switch> on|off: set a farm switch for somebody whose hardcore key you hold. Their limits still rule.");
    if (!hardFor(t)) return R(plainName(t) + " isn't in hardcore, sugar: their switches are theirs to flip.");
    if (!hardKeys(t).includes(sender)) return R("You don't hold " + plainName(t) + "'s key, hon.");
    const entry = commandOf(sw);
    if (!entry || entry.staff || entry.safety) return R("That isn't one of their switches, sugar. Try one like breedable, traps, potions, dares.");
    state.hardBypass = t; state.cooldowns.delete(t);
    try { handleCommandInner(t, sw + " " + v, "whisper"); } catch(e){ warn("ward:", e); } finally { state.hardBypass = 0; }
    audit(sender, "WARD", t + " " + sw + " " + v);
    tell(t, "🗝️ " + plainName(sender) + " (your keyholder) set your " + sw + " " + v + ".");
    R("🗝️ Done: " + plainName(t) + "'s " + sw + " is " + v + ", if their limits allow it (they've been told what came of it).");
  }
  addCommand("ward", { topic: "play", private: true, run: (c) => wardCommand(c.sender, c.args, c.R) });

  /* STEP 3 (Nov 17): the potions and shots that work anywhere. Their Dispensary does the feelin' and says the farm's
     own lines for them (shared/potion-voice.js), the moment they drink and every few minutes after, so I don't have to.
     A potion is still the farm's (its consent, its clock, its books): if their Dispensary won't take it (the farm off
     their list, that dose switched off), I do it the old way. */
  const DISP_POTIONS = { needy: "needy", hiccup: "hiccup", feather: "feather", heatmist: "heat", moo: "moo", bitterroot: "bitterroot" };
  // a potion just given: true if their Dispensary took it (then don't say its line, or its moments)
  function dispPotion(mn, P, f, by, line, quiet){
    const dose = DISP_POTIONS[P.id]; if (!dose || !dispFor(mn)) return false;
    const dc = dispCall(mn, dose, { mins: P.mins, x: 1, by: by || CFG.BOT_MEMBER, line: line || undefined, quiet: !!quiet, hand: false, undo: () => { f.disp = false; } });
    if (dc === "sent"){ f.disp = true; return true; }
    return false;
  }
  // is their Dispensary sayin' this potion's moments (so I don't)
  function dispTook(mn, id){ const r = rec(mn), f = r && r.fx && r.fx[id]; return !!(f && f.disp && dispFor(mn)); }

  // NIPPLE LOADS (Nov 18; Laynie: "its own count"): somebody came in their stretched nipple, and their Dispensary says
  // so. I keep the count (loads in the tits, and whose), and it comes back out with their milk the next time they're milked.
  function onNipLoad(mn, m){
    const p = prodOf(mn), by = Number(m.by) || 0; if (!p || !rec(mn)) return;
    p.totals.nipLoads = (p.totals.nipLoads || 0) + 1;
    const nb = p.totals.nipBy = p.totals.nipBy || {}; if (by) nb[by] = (nb[by] || 0) + 1;
    const ks = Object.keys(nb); if (ks.length > 40) delete nb[ks[0]];
    p.nipCream = { by: by || (p.nipCream && p.nipCream.by) || 0, n: ((p.nipCream && p.nipCream.n) || 0) + 1, at: Date.now() };
    saveLedger();
  }
  const CREAMED_MILK = [
    "🥛 The first squirts out of %n's tits come out thick and streaky: %s seed, pumped in earlier, comin' back out with the milk.",
    "🥛 %n's milk runs creamy-white and stringy for the first few pulls. That's %s load, still in there, gettin' milked out with the rest.",
    "🥛 Whoever drinks %n's milk today's gettin' it creamed: %s seed's mixed right in.",
  ];
  // they're bein' milked, and there's seed in their tits: it comes out (08-production.js drainMilk)
  function creamedMilk(mn){
    const p = prodOf(mn), c = p && p.nipCream; if (!c) return;
    p.nipCream = null;
    if (charFor(mn)) emote(pickFresh("creamedmilk", CREAMED_MILK).replace(/%n/g, plainName(mn)).replace(/%s/g, c.by ? plainName(c.by) + "'s" : "somebody's"), mn);
  }
  /* HOLE TRAININ' ANYWHERE (Nov 18; Laynie: "if we can do the hole training better, i would love to explore that idea",
     then all seven: it trains anywhere, the toy's size matters, a trainer that grows, use counts, stretched and trained
     both shown, a heal switch, the room notices). The books are mine: their pussy, ass and throat sizes (p.size is how
     open now, p.sizeBase their usual). Their Dispensary (shared/holes.js, dispensary/src/holes.js) counts what happens
     anywhere, their trainers on the farm too (so I leave a stretcher on them to it: 08-production.js), and hands me
     the changes, all in one go under one number, when they're in my room:
       them → me   dispHoles { ep, id, ops: [{ h, up | down | tight | set | st }] }
       me → them   dispHolesOk { id, sizes: { vulva: [now, usual], ... }, has } (or { id, none } off my books)
     A number I've had already isn't counted twice. My own stretchin' (a cock too big, the traps, ?size, the shots)
     goes on as ever, and they get my numbers back each time. */
  const DISP_HOLES = ["vulva", "butt", "throat"];
  function dispHoleSizes(mn){
    const r = rec(mn), p = r && r.prod; if (!p) return undefined;
    const has = DISP_HOLES.filter(h => CFG.SIZES[h] && (h !== "vulva" || hasVulva(mn))), sizes = {};
    for (const h of has) sizes[h] = [sizeOf(mn, h), sizeBase(mn, h)];
    return { sizes, has };
  }
  // one change: up (usual + k, to natural) · down (usual - k) · tight (usual - k, and closed to it) · set (their own
  // pick, like ?size) · st (stretched to at least k)
  function dispHoleOp(mn, o){
    const h = String((o && o.h) || ""), S = CFG.SIZES[h];
    if (!DISP_HOLES.includes(h) || !S || (h === "vulva" && !hasVulva(mn))) return false;
    const p = prodOf(mn), k = (key) => Math.max(0, Math.min(20, Math.round(Number(o[key]) || 0)));
    if (!p.size) p.size = {}; if (!p.sizeBase) p.sizeBase = {}; if (!p.gapeAt) p.gapeAt = {};
    let base = sizeBase(mn, h), cur = sizeOf(mn, h);
    if (typeof o.set === "number"){ const v = Math.max(S.start, Math.min(S.natural, k("set"))); base = v; cur = v; }
    if (o.up) base = Math.max(base, Math.min(S.natural, base + k("up")));
    if (o.down) base = Math.max(S.start, base - k("down"));
    if (typeof o.tight === "number"){ base = Math.max(S.start, base - k("tight")); cur = base; p.gapeAt[h] = Date.now(); }
    if (o.st){ const v = Math.min(S.max, k("st")); if (v > cur){ cur = v; p.gapeAt[h] = Date.now(); } }
    if (cur < base) cur = base;
    p.sizeBase[h] = base; p.size[h] = cur;
    return true;
  }
  function onDispHoles(mn, m){
    const r = rec(mn), p = r && r.prod, id = Math.max(0, Math.floor(Number(m.id) || 0));
    if (!p){ enqueue(makeMsg("dispHolesOk", { id, none: true }, mn)); return; }
    const ep = typeof m.ep === "string" ? m.ep.slice(0, 16) : "";
    if (ep && ep !== r.dispHoleEp){ r.dispHoleEp = ep; r.dispHoleSeq = 0; }   // (a fresh Dispensary: its numbers start again)
    if (id > (r.dispHoleSeq || 0) && Array.isArray(m.ops)){
      let n = 0; for (const o of m.ops.slice(0, 60)){ try { if (dispHoleOp(mn, o)) n++; } catch(e){ warn("holes:", e); } }
      r.dispHoleSeq = id; saveLedger();
      if (n){ dbg("HOLES", mn, n + " change(s)"); try { syncCompanions(true); } catch(e){ /* fine */ } }
    }
    const hs = dispHoleSizes(mn);
    enqueue(makeMsg("dispHolesOk", { id, sizes: hs.sizes, has: hs.has }, mn));
  }
  // their Dispensary does their trainers (and says so): I don't count a stretcher on them twice
  function dispHolesOn(mn){ const d = dispFor(mn); return !!(d && d.holes); }
  // ...and their belly trainers (Dec 2): the room they make comes to me with their loads (onDispSeed)
  function dispBellyOn(mn){ const d = dispFor(mn); return !!(d && d.belly); }
  if (W.__FARMHAND_TEST__) W.__dispHoleOp = (mn, o) => dispHoleOp(mn, o);
  /* SEED AND THE BREEDER'S SEAL (Nov 19; Laynie: "Definitely the insemination and breeders seal, and I would love if the
     crafter can specify how much it deposits in which every hole, nipples, ass, pussy, or mouth in ml, l, or gallons").
     The seed is a crafted item's crafter's own (their Dispensary reads it: dispensary/src/seed.js, shared/seed.js), and
     the books are mine: every load their Dispensary counted is handed to me (dispSeed), and I book it as that crafter's
     load, like any stud's. It can catch (my own rules: breedable, Fertile, breedin' rights, Sure-Catch), with them as
     sire. Loads that landed while they were in my room go in the way a stud's does (what fits, or every drop behind
     their own seal); loads from elsewhere were counted by their Dispensary, so I take its numbers for what's left.
     I count one load a crafter every ten minutes (more seed still fills them, it just doesn't count again or roll).
     A BREEDER'S SEAL (gear that says so, in a hole's slot; a belt seals both below) keeps that hole's load in, opens
     only for its maker (08-production.js doCum), and while it's in, only its maker's loads can catch (rollConception).
     It comes out, and most of what it held gushes out with it. */
  const SEED_HOLES_FARM = ["vulva", "butt", "mouth", "nips"];
  const sealCache = new Map();
  // the seals on somebody here: [{ holes, by (its maker), name }]
  function sealsFor(mn){
    const now = Date.now(), c = sealCache.get(mn);
    if (c && now - c.t < 5000) return c.v;
    const C = charFor(mn), v = C ? sealsOnGear(C.Appearance, craftText) : [];
    sealCache.set(mn, { t: now, v });
    return v;
  }
  function sealIn(mn, h){ return sealsFor(mn).find(s => s.holes.includes(h)) || null; }
  const dispSeedOn = (mn) => { const d = dispFor(mn); return !!(d && d.seed); };
  // a crafter's name, for one I've never seen: what their crafted item called them
  const seedNames = () => state.seedNames || (state.seedNames = new Map());
  function sireName(mn){ const n = plainName(mn); return /^#\d+$/.test(n) && seedNames().get(mn) ? seedNames().get(mn) : n; }
  // what's in them, and how much they hold (for their Dispensary's copy)
  function seedNumbers(mn){
    const r = rec(mn), p = r && r.prod; if (!p) return undefined;
    // cap: all they hold here, now · capB: their own room, without the gear they've got on or a tonic (their Dispensary
    // reads those itself, Dec 2) · capT: a Stretch Tonic's room and when it ends
    const c = p.capTemp && p.capTemp.until > Date.now() ? { ml: Math.round(p.capTemp.ml), until: p.capTemp.until } : undefined;
    return { held: { vulva: Math.round(p.held.vulva || 0), butt: Math.round(p.held.butt || 0), mouth: Math.round(p.held.mouth || 0) }, cap: Math.round(capacity(mn)), capB: Math.round(capBase(mn)), capT: c, by: p.lastStud || 0, nm: p.lastStud ? sireName(p.lastStud) : "" };
  }
  // one load, booked as its crafter's. Returns what came of it (null, or rollConception's "new"/"extra"/"more")
  function seedBook(mn, l, now){
    const p = prodOf(mn), sire = Math.floor(Number(l && l.by) || 0), ml = Math.max(0, Math.min(20000, Number(l && l.ml) || 0));
    let h = String((l && l.h) || "");
    if (!(sire > 0) || !SEED_HOLES_FARM.includes(h) || !(ml >= 1)) return null;
    if (typeof l.nm === "string" && l.nm) seedNames().set(sire, l.nm.slice(0, 40));
    const gaps = state.seedGap || (state.seedGap = new Map()), key = mn + ":" + sire, fresh = now - (gaps.get(key) || 0) >= SEED_GAP_MS;
    if (fresh) gaps.set(key, now);
    if (h === "nips"){   // in their tits: my own count, and it comes back out with their milk (creamedMilk)
      if (fresh){ p.totals.nipLoads = (p.totals.nipLoads || 0) + 1; const nb = p.totals.nipBy = p.totals.nipBy || {}; nb[sire] = (nb[sire] || 0) + 1; const ks = Object.keys(nb); if (ks.length > 40) delete nb[ks[0]]; }
      p.totals.nipMl = (p.totals.nipMl || 0) + ml;
      p.nipCream = { by: sire, n: ((p.nipCream && p.nipCream.n) || 0) + 1, at: now };
      return null;
    }
    if (h === "vulva" && !hasVulva(mn)) h = "butt";
    const seal = sealIn(mn, h);
    if (l.here && seal && seal.by !== sire) return null;   // (somebody else's seal: it doesn't open)
    let kept;
    if (l.here){
      const room = holdRoom(mn, Math.max(0, capacity(mn) - heldTotal(p)));   // (a nugget on shift holds it all: 11e-nugget.js)
      kept = (seal && seal.by === sire) || p.tieUntil > now ? Math.min(ml, Math.max(0, CFG.PROD.MAX_CAPACITY - heldTotal(p))) : Math.min(ml, room);
      p.held[h] = (p.held[h] || 0) + kept;
      if (h === "mouth" && kept > 0) p.milk = Math.min(milkCap(mn), p.milk + kept * CFG.PROD.SWALLOW_TO_MILK);
    } else kept = Math.min(ml, p.held[h] || 0);   // (from elsewhere: what's left of it, by their Dispensary's count)
    p.lastStud = sire;
    if (kept > 0 && l.here) try { hookedDose(mn, sire, kept, "cum", h); } catch(e){ warn("hooked:", e); }   // a taste for it (10y2f-hooked.js)
    if (!fresh) return null;
    const bonus = l.up ? CFG.LEGS_UP_X : 1;   // (hips up after, off the farm: 10ur3-breed-anywhere.js)
    p.totals.received += Math.min(ml, 5000);
    p.totals.loads = (p.totals.loads || 0) + 1;
    const by = p.totals.by || (p.totals.by = {}), e = by[sire] || (by[sire] = { n: 0, at: 0 }); e.n++; e.at = now;
    const ks = Object.keys(by); if (ks.length > 40) ks.sort((a, b) => by[a].at - by[b].at).slice(0, ks.length - 40).forEach(k => { delete by[k]; });
    const sp = rec(sire) ? prodOf(sire) : null;
    if (sp) sp.totals.given += Math.min(ml, 5000);
    audit(mn, "SEED", h + " " + Math.round(ml) + " from " + sire + (l.here ? "" : " (elsewhere)"));
    // (Dec 25) an ovipositor's load, set up in their Deed: it lays a clutch instead of catchin' (the same as an ovipositor
    // stud's, 08-production.js), only in somebody who's said ?eggs on, and only in a pussy or an ass
    if (l.ov) return oviBook(mn, sire, h, now, !l.here);
    // (Dec 5) Sure-Catch in them when it landed: their Dispensary marks it on the load itself, so it counts however long
    // it took to reach me, and whether or not their hello beat it here
    const sure = !!l.sure || dispOn(mn, "surecatch");
    if (l.nc || !canCatchIn(mn, h)){ if (sure) sureMiss(mn, sire, h, !!l.nc); return null; }
    // (Dec 5) a load that went in gets its roll even if they were already full and it all ran back out, the same as a
    // stud's in my room does (08-production.js doCum). It never got one before: a baster's second load never could catch
    p.lastFill = { at: now, stud: sire, ml: kept, hole: h };
    if (sp) sp.totals.covers = (sp.totals.covers || 0) + 1;
    state.rollAt = l.here ? 0 : Math.min(now, Number(l.at) || now);   // (ripe or not when it landed)
    state.rollSure = !!l.sure;
    let caught = null;
    try { caught = rollConception(mn, sire, kept >= 1 ? kept : ml, bonus, h); } finally { state.rollAt = 0; state.rollSure = false; }
    if (caught){
      if (sp){ sp.totals.conceived = (sp.totals.conceived || 0) + 1; rollBoard(); const Y = L.yield; Y.s = Y.s || {}; Y.s[sire] = (Y.s[sire] || 0) + 1; }
      seedCaught(mn, sire, caught, !l.here);
    } else if (sure) sureMiss(mn, sire, h);
    return caught;
  }
  function oviBook(mn, sire, h, now, late){
    const r = rec(mn), p = prodOf(mn);
    if (!r || !r.eggs || limitBlocks(mn, "eggs") || (h !== "vulva" && h !== "butt")) return null;
    const [lo, hi] = CFG.EGG_COUNT, [dl, dh] = CFG.EGG_DAYS;
    let n = Math.round((lo + Math.floor(Math.random() * (hi - lo + 1))) * eggX(mn));
    n = Math.min(eggMax(mn) - (p.eggs ? p.eggs.n : 0), n);
    if (!(n > 0)) return null;
    if (p.eggs) p.eggs.n += n;   // (clutches stack on what they're already carryin')
    else p.eggs = { n, by: sire, since: now, layAt: now + (dl + Math.random() * (dh - dl)) * 86400000 * perkEggDaysX(mn) };
    eggTypesNote(p, n, sire);
    audit(mn, "EGGS", n + " from " + sire + "'s ovipositor load (their Dispensary)");
    const line = "🥚 " + (late ? "Somethin' took hold: " : "") + sireName(sire) + "'s ovipositor load left " + plainName(mn) + " carryin' a clutch of " + n + " egg" + (n === 1 ? "" : "s") +
      (p.eggs.n > n ? ", " + p.eggs.n + " in all now" : "") + ". They'll come out in a couple of days, one slick egg at a time.";
    if (onMap(mn)) emote(line, mn); else tell(mn, line);
    return "eggs";
  }
  // the sire hears their seed took, when they weren't there to see it (Dec 25): a jar, a late catch, a Dispensary load,
  // a nugget on display. Strangers' loads have no sire to tell.
  function sireTold(mn, sire, caught, how){
    if (!(sire > 0) || sire === mn || !rec(sire) || onMap(sire)) return;
    if (caught !== "new" && caught !== "extra") return;
    tell(sire, "🍼 Your seed took, sugar: " + plainName(mn) + " is carryin' your " + carryWord(mn) + " now" + (how ? ", from " + how : "") + (caught === "extra" ? ", alongside another sire's" : "") + ".");
  }
  function seedCaught(mn, sire, caught, late){
    try { sireTold(mn, sire, caught, late ? "seed left in them earlier" : ""); } catch(e){ warn("sire told:", e); }
    const s = sireName(sire), t = plainName(mn);
    let line = caught === "new" ? (late ? "🍼 Somethin' took: the seed " + s + " left in " + t + " earlier has caught. They're carryin' " + s + "'s " + carryWord(mn) + " now. " + dueWords(mn)
                                        : "🍼 It took! A soft, warm glow settles over " + t + ": they're carryin' " + s + "'s " + carryWord(mn) + " now. " + dueWords(mn))
             : caught === "extra" ? "🍼 " + s + "'s seed got one in too! " + t + " is carryin' for two sires now."
             : caught === "more" ? sureLine(mn, sire) : "";
    if (!line) return;
    line = line.split("#" + sire).join(s);
    if (onMap(mn)) emote(line, mn); else tell(mn, line);
    if (caught === "new" && !makesMilk(mn) && !limitBlocks(mn, "milk"))
      tell(mn, "🍼 You're carryin' now, sugar. Want your milk to come in with the litter? Say ?milkable on and you'll start fillin' up. Leave it, and you'll stay dry.");
    for (const hd of herdsOf(mn)) beep(hd.leader, "🍼 Guess what, sugar: " + t + " caught from " + s + "!");
  }
  function onDispSeed(mn, m){
    const r = rec(mn), id = Math.max(0, Math.floor(Number(m.id) || 0));
    const answer = (x) => enqueue(makeMsg("dispSeedOk", Object.assign({ id }, x), mn));
    if (!r){ answer({ none: "books" }); return; }
    const ep = typeof m.ep === "string" ? m.ep.slice(0, 16) : "";
    if (ep && ep !== r.dispSeedEp){ r.dispSeedEp = ep; r.dispSeedSeq = 0; }   // (a fresh Dispensary: its numbers start again)
    // (Dec 2) room they made away, or with a belly trainer: a capacity shot's for good (once, by this number), a
    // Stretch Tonic's for what's left of its hour. Not breedin', so it counts whether they're breedable or not.
    if (id > (r.dispSeedSeq || 0)){ try { capFromDisp(mn, m); } catch(e){ warn("capacity:", e); } }
    if (!r.breedable || limitBlocks(mn)){ if (id > (r.dispSeedSeq || 0)){ r.dispSeedSeq = id; saveLedger(); } answer({ none: "breedable", capB: Math.round(capBase(mn)) }); return; }
    if (id > (r.dispSeedSeq || 0)){
      r.dispSeedSeq = id;
      const loads = (Array.isArray(m.loads) ? m.loads : []).slice(0, 30).filter(l => l && typeof l === "object"), p = prodOf(mn), now = Date.now();
      // none of these landed here: their Dispensary's count of what's in them is the truer one
      if (!loads.some(l => l.here) && m.held && typeof m.held === "object")
        for (const h of HOLES){ const v = Math.max(0, Math.min(CFG.PROD.MAX_CAPACITY, Number(m.held[h]) || 0)); if (v > (p.held[h] || 0)) p.held[h] = v; }
      for (const l of loads){ try { seedBook(mn, l, now); } catch(e){ warn("seed:", e); } }
      if (Number(m.quick) > 0){ try { quickenBooks(mn, Math.min(20, Math.round(Number(m.quick)))); } catch(e){ warn("quicken:", e); } }   // (a Quickening Draught off the farm)
      saveLedger(); try { syncCompanions(true); } catch(e){ /* fine */ }
    }
    answer({ seed: seedNumbers(mn), carry: dispFor(mn) && dispFor(mn).breed ? carryWire(mn) : undefined });
  }
  // their Dispensary's room: m.cap (mL for good) · m.capT { ml, until } (a tonic still in them)
  function capFromDisp(mn, m){
    const add = Math.max(0, Math.min(CFG.PROD.MAX_CAPACITY, Math.round(Number(m.cap) || 0)));
    if (add >= 1){ const got = capGrow(mn, add); audit(mn, "CAPACITY", "+" + Math.round(got) + " from their Dispensary"); }
    const t = m.capT && typeof m.capT === "object" ? m.capT : null, now = Date.now();
    if (t){
      const tml = Math.max(0, Math.min(CFG.PROD.MAX_CAPACITY, Math.round(Number(t.ml) || 0))), until = Math.min(Number(t.until) || 0, now + 6 * 3600000);
      const p = prodOf(mn), c = p.capTemp, live = c && c.until > now;
      if (tml >= 1 && until > now) p.capTemp = { ml: Math.max(live ? c.ml : 0, tml), until: Math.max(live ? c.until : 0, until) };   // (the same tonic, told again: not twice the room)
    }
  }
  // a seal they had in has come out: most of what it held gushes out (they're told by their Dispensary, if they run
  // one; otherwise I say it)
  function sealWatch(mn, p){
    const on = p.sealOn || (p.sealOn = {});
    for (const h of ["vulva", "butt"]){
      const s = sealIn(mn, h);
      if (s){ on[h] = s.by; continue; }
      if (!on[h]) continue;
      delete on[h];
      if ((p.held[h] || 0) < 30) continue;
      const out = p.held[h] * 0.6; p.held[h] -= out;
      if (!dispSeedOn(mn) && onMap(mn)) emote("💦 Out comes " + plainName(mn) + "'s seal, and " + ml(out) + " of " + (p.lastStud ? sireName(p.lastStud) + "'s" : "somebody's") + " seed gushes out right behind it, down their thighs.", mn);
    }
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __deedMiss: (mn, k, got, q) => deedMiss(mn, k, got, q), __deedQuotaWord: (mn) => deedQuotaWord(mn) });
  if (W.__FARMHAND_TEST__) Object.assign(W, { __sealsFor: (mn) => { sealCache.delete(mn); return sealsFor(mn); }, __seedBook: (mn, l) => seedBook(mn, l, Date.now()), __sealWatch: (mn) => { sealCache.delete(mn); sealWatch(mn, prodOf(mn)); } });
  function onDispensaryMsg(mn, m){
    if (m.type === "dispSeed"){ onDispSeed(mn, m); return true; }
    if (m.type === "dispHoles"){ onDispHoles(mn, m); return true; }
    if (m.type === "dispNipLoad"){ onNipLoad(mn, m); return true; }
    if (m.type === "dispNips"){ nipsHeard(mn, m.n); return true; }   // whose nipples are open, for the traps (10z7-nipple-traps.js)
    if (m.type === "dispNipsOpenOk") return true;
    if (m.type === "dispHello"){ onDispHello(mn, m); return true; }
    if (m.type === "deedHello"){ onDeedHello(mn, m); return true; }   // The Farmhand's Deed (Dec 24)
    if (m.type === "deedShift"){ deedShiftFrom(mn, m); return true; }   // shifts set in their Deed (10b3-deed-shifts.js)
    if (/^deed(Answer|Ended|Gone|OutAsk|Plea)$/.test(m.type)){ onDeedContractMsg(mn, m); return true; }
    if (m.type === "deedFarmAsk" || m.type === "deedFarmRelease"){ onFarmContractsAsk(mn, m); return true; }   // staff, from somebody's page (10b2-deed-contracts.js)   // the farm's contracts as Deeds (10b2-deed-contracts.js)
    if (m.type === "deedKrypto"){ deedKrypto(mn, m); return true; }
    if (m.type === "deedQuota"){ deedQuota(mn, m); return true; }
    if (/^deedDice(KitAsk|Buy|Use|Result)$/.test(m.type)) return onDiceKitMsg(mn, m);   // super dice's kit and the winner's tenth (10l5-dice-kit.js)   // quotas set in their Deed's Rule book   // a punishment in their own Deed: their kryptonite (10ur-shots-more.js)
    if (m.type === "doseDone"){ onDoseDone(mn, m); return true; }
    if (m.type === "doseLeft"){ onDoseLeft(mn, m); return true; }
    if (m.type === "dispSafeword"){ onDispSafeword(mn); return true; }
    return false;
  }
