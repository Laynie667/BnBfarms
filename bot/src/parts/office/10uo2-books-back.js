  /* WHAT'S IN THIS FILE (10uo2-books-back.js)
     YOUR BOOKS COME BACK (Nov 23; from the suggestion box, Nikto's #8 and #22: "i accidentally got wiped earlier and it
     reset all the toggles in "farm settings", also of course lost all my ribbons, had to redo the application and lost
     all the stats, achievements and so on"; Laynie: "yes, that seems fair").
     Somebody taken off the books (?unregister, a contract never signed, the farm girl never friended back) keeps their
     paperwork in the archive, but nothin' ever put it back: approved again, they started from nothin'. Now, when staff
     ?approve somebody the archive knows, what was THEIRS comes back before the new application goes on:
       • their ribbons, titles, feats, trophies, album, ink and brands, trained holes, their farm numbers (milk, loads,
         litters…), trap ranks, the marks against them, the passes they'd bought;
       • every switch they'd set (traps, breedin', hypno, potions, teasin', wild traps and the rest), their kinks, their
         words for themselves (species, gender, chest, the name they go by), their kryptonite;
       • their old application, so staff and the farm can see it again.
     Never: roles (staff give those), contracts, herds, keys, or anything that was happenin' to them right then (a trap,
     gear, a parasite, the bench, a roam pass in use). The new application's answers win over the old ones.
  */
  const BOOKS_BACK = ["species", "gender", "chest", "futa", "anthro", "callMe", "nameSet", "herdWord",
    "ribbons", "ribbonsEver", "buys", "roamPasses", "titles", "tier", "feats", "trophies", "album", "tats", "tatSeen", "brand", "branded",
    "holes", "prod", "studForms", "waterForms", "milkCums", "trapRank", "trapN", "trapLog", "wildN", "chainN", "quotaBest",
    "naughtyMarks", "praised", "degraded", "corr", "corrMarks", "corrBy", "corrGrew", "corrBrand", "corrWord", "corrNoise",
    "symbioteN", "parasiteN", "tentacled", "broodWomb", "bredBack",
    "teaseOptIn", "teaseMe", "trapsOn", "trapsOff", "trapKinds", "trapThemesOff", "trapEager", "trapRate", "trapSev", "trapQuiet", "intensity",
    "breedable", "freeuse", "fertile", "naturalHeat", "hypno", "echs", "potionsOn", "daresOn", "benchOn", "parasiteOn", "symbioteOn",
    "praiseMe", "degradeMe", "watersports", "mpreg", "messesOn", "chatlogOn", "jarok", "milkable", "seedMilk", "pinMe",
    "wildIn", "wildLimbs", "wildLaced", "lscgSplat", "stallDial", "ownOutfit", "rateAskOff", "neverCall", "noGroom", "noBed",
    "kryptonite", "kryptoSafe", "limits", "triggers", "aftercare"];
  // what was happenin' to them right then, inside their farm numbers: not brought back
  const PROD_NOW = ["eggs", "preg", "heat", "tieUntil", "tiedTo", "pin", "stall", "lastFill", "scent", "deniedUntil", "milkDeniedUntil", "pentUp", "toyAt"];
  // t: just made a fresh record for them. Returns what came back ({ n, ribbons, feats }) or null
  function booksBack(t){
    const r = rec(t), old = L.archive && L.archive[t];
    if (!r || !old || old === r || old.backAt) return null;   // (once: what came back isn't added a second time)
    let n = 0;
    for (const k of BOOKS_BACK){
      if (old[k] === undefined || old[k] === null || old[k] === "") continue;
      // (ribbons staff gave while they were off the books are added to the old purse, not lost under it)
      if ((k === "ribbons" || k === "ribbonsEver") && r[k] > 0){ r[k] = (Number(old[k]) || 0) + r[k]; n++; continue; }
      r[k] = JSON.parse(JSON.stringify(old[k])); n++;
    }
    if (r.prod){ for (const k of PROD_NOW) delete r.prod[k]; r.prod.held = { vulva: 0, butt: 0, mouth: 0 }; r.prod.boosts = {}; r.prod.last = Date.now(); }   // (empty, not gone: the farm counts on them)
    if (old.application) r.oldApplication = JSON.parse(JSON.stringify(old.application));
    r.booksBackAt = Date.now(); old.backAt = Date.now();
    saveLedger(); audit(CFG.BOT_MEMBER, "BOOKS_BACK", t+" "+n+" kept");
    return { n, ribbons: r.ribbons || 0, feats: r.feats ? Object.keys(r.feats).length : 0 };
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __booksBack: (t) => booksBack(t) });

  /* ?REBOOK (Dec 25): somebody the farm took off the books by itself (no contract in time, two weeks away, never friended
     back) goes straight back on, the whole record as it was: roles, keys, ribbons, everything. For when the farm got it
     wrong (that morning the books came back from five days before, and nineteen people came off at once for contracts
     they may well have signed in the days that were lost). Herdmasters and the proprietors.
       ?rebook <who> [who…]       those people
       ?rebook recent [hours]     everybody the farm itself took off in the last few hours (12 if you don't say) */
  function rebookOne(t, by){
    const old = L.archive && L.archive[t];
    if (!old || typeof old !== "object") return "nothin' in the archive";
    const now = L.people[t];
    if (now && now.roles && now.roles.length) return "already on the books";
    const r = JSON.parse(JSON.stringify(old));
    delete r.backAt;
    // what they'd been gifted while off goes on top
    if (now && now.ribbons > 0){ r.ribbons = (r.ribbons || 0) + now.ribbons; r.ribbonsEver = (r.ribbonsEver || 0) + now.ribbons; }
    r.mn = t; r.hereMin = awayClock().min; r.hereAt = Date.now(); r.awayWarned = 0;
    // a contract clock that ran out: a fresh 48 hours, with the reminders
    if (r.contractBy && r.contractBy < Date.now() + 3600000){ r.contractBy = Date.now() + CFG.CONTRACT_GRACE_H*3600000; r.contractWarned = {}; }
    L.people[t] = r; delete L.archive[t];
    saveLedger(); audit(by, "REBOOK", String(t)+" "+(r.roles || []).join("+"));
    try { syncKeys(t, true); } catch(e){}
    return "";
  }
  function rebookCommand(sender, args, R){
    if (!isHerdmaster(sender)){ R("Sorry, hon, puttin' folks back on the books is for herdmasters and proprietors."); return; }
    let list = [];
    if (String(args[0] || "").toLowerCase() === "recent"){
      const h = Math.min(24*14, Math.max(1, parseFloat(args[1]) || 12)), since = Date.now() - h*3600000, seen = new Set();
      for (const e of L.log || []){
        if (e.a !== "UNREGISTER" || e.by !== CFG.BOT_MEMBER || e.t < since) continue;
        const mn = parseInt(e.d, 10); if (mn > 0 && !seen.has(mn)){ seen.add(mn); list.push(mn); }
      }
      if (!list.length){ R("The farm hasn't taken anybody off the books by itself in the last "+h+" hours, sugar."); return; }
    } else {
      for (const a of args){ const t = resolveTarget(a); if (t) list.push(t); }
      if (!list.length){ R("Put who back, sugar? ?rebook <who> [who…] puts somebody back on the books just as they were before they came off. ?rebook recent [hours] does everybody the farm took off by itself lately (12 hours if you don't say)."); return; }
    }
    const ok = [], okMn = [], no = [];
    for (const t of list.slice(0, 40)){ const why = rebookOne(t, sender); if (why) no.push(plainName(t)+" ("+t+"): "+why); else { ok.push(plainName(t)+" ("+t+")"); okMn.push(t); } }
    if (ok.length) whitelistSync(true);
    for (const t of okMn) { beep(t, "📋 Sorry about that, sugar: you came off the farm's books by mistake. You're back on, just as you were, ribbons and all. 🌾"); }
    R((ok.length ? "📋 Back on the books, just as they were: "+ok.join(", ")+"." : "")+(no.length ? (ok.length ? "\n" : "")+"Not these: "+no.join("; ")+"." : ""));
  }
