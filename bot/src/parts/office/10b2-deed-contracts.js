  /* WHAT'S IN THIS FILE (10b2-deed-contracts.js)
     THE FARM'S CONTRACTS AS DEEDS (Dec 25). Somebody in the room who runs The Farmhand's Deed (0.14 or later) gets a
     farm contract as a Deed instead of a BC+ contract, once a proprietor has said ?deedcontracts on. The same template
     and the same rules, turned into the Deed's own (deedClausesFrom). If one can't be turned, or the offer says when the
     rules apply, it stays a BC+ contract. The farm writes it. Only the farm (the proprietors and me) ends it early,
     unless it's an "either side" one. A contract signed under BC+ finishes under BC+.
     • I keep the farm's copy and send it every ten minutes while they're here (deedKeep), so a wiped Deed gets it back.
       Their Deed tells me when it's over: time, the safeword, taken freedom, or wiped seal and all ("gone").
     • Asked to be let out: the proprietors and whoever offered it hear.
     • Pleas to the farm: anybody can ask the farm to free them from a Deed, or from hardcore (?plea, or their Deed's
       own button), with the reason why. The why goes to the proprietors only. ?plea yes|no <who> decides. A yes frees
       them the next time they're here with their Deed (deedFree), or releases a farm BC+ contract.
     • Here without their Deed: somebody holdin' a farm Deed is in the room three minutes and no Deed answers. The
       proprietors and whoever offered it are told (only the offerer, on a private one), once in six hours.
     Messages:  me → them  deedOffer { c } · deedKeep { c } · deedEnd { id } · deedBroke { id, n } · deedFree { id | hard } · deedWithdraw { id }
                them → me  deedHello { ver } · deedAnswer { id, ok, signedAt } · deedEnded { id, how } · deedGone { id }
                           deedOutAsk { id, title } · deedPlea { id, hard, title, why }
                staff's Deed → me  deedFarmAsk { mn } · deedFarmRelease { mn, key }   →   deedFarmList { mn, list, say, no }
  */
  const DEED_MIN_VER = "0.15.0";   // (0.15: punishment ladders; an older Deed would bring every step at once)
  const DEED_ANIMALS = ["cow", "bull", "pony", "horse", "pup", "dog", "kitty", "cat", "bunny", "rabbit", "pig", "goat", "sheep", "fox", "wolf", "deer", "goblin", "rat", "dragon"];
  const DEED_SHARE = { Sprinkle: { Low: 20, Medium: 35, High: 50, Max: 65 }, Replace: { Low: 50, Medium: 75, High: 90, Max: 100 } };
  const DEED_LEASH = { "BC Owner": "owner", "Co-Owner": "key", Lover: "lover", Mistress: "mistress", Whitelist: "white", Friend: "friend" };
  function verAtLeast(v, min){
    const a = String(v || "").split(".").map(n => parseInt(n, 10) || 0), b = String(min).split(".").map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    return true;
  }
  const deedNowMap = () => state.deedNow || (state.deedNow = {});
  // their Deed said hello since they came in (the map forgets anybody who leaves: deedContractTick)
  function deedHelloSeen(mn, m){ deedNowMap()[mn] = { ver: String((m && m.ver) || "").slice(0, 12), at: Date.now() }; }
  function deedRunsNow(mn){ const d = deedNowMap()[mn]; return !!(d && charFor(mn) && verAtLeast(d.ver, DEED_MIN_VER)); }
  // THE DENIAL SWITCH (Jan 2, 2027, Laynie: "denial switches keyholders can turn on and off, or that can be triggered from farm
  // conditioning"): the farm's conditioning switches it on in their Deed (0.34+) for a while. Their Deed decides whether the
  // farm may (its Orders page: who may give "Denial on", and its "the farm's conditioning may" box); four hours at most.
  const DEED_DENY_VER = "0.34.0";
  function deedDeny(mn, mins, why, how){
    const d = deedNowMap()[mn];
    if (!d || !charFor(mn) || !verAtLeast(d.ver, DEED_DENY_VER)) return false;
    const m = Math.max(5, Math.min(240, Math.round(Number(mins) || 30)));
    enqueue(makeMsg("deedDeny", { on: true, mins: m, how: how === "ruin" ? "ruin" : "edge", why: String(why || "the farm's conditioning").slice(0, 60) }, mn));
    audit(CFG.BOT_MEMBER, "DEED_DENY", mn+" "+m+"m "+String(why || "").slice(0, 40));
    return true;
  }
  // on unless a proprietor's switched it off (Laynie, Dec 25: "yes, turn it [on]", once the Companion installed the Deed in BC+'s place)
  const deedContractsOn = () => (L.deedContracts && typeof L.deedContracts.on === "boolean" ? L.deedContracts.on : CFG.DEED_CONTRACTS !== false);
  const newDealId = () => { let s = ""; while (s.length < 8) s += Math.random().toString(36).slice(2); return "d" + s.slice(0, 8); };
  function deedAnimal(mn){
    const r = rec(mn) || {}, k = speciesKeyOf(r.species) || String(r.species || "").toLowerCase();
    return DEED_ANIMALS.includes(k) ? k : k === "kitt" ? "kitty" : "cow";
  }
  // a farm contract's BC+ rules → the Deed's own (skip: the ones it can't turn, and then it stays a BC+ contract)
  function deedClausesFrom(rules, mn){
    const clauses = [], skip = [];
    let hard = false;
    const src = [];   // (each clause's farm rule, for a when's only=)
    let from = "";
    const add = (rule, set) => { clauses.push({ k: "rule", rule, set, text: "", pi: [], n: 1, win: 60, again: "stack" }); src.push(from); };
    const f = farmInfo();
    for (const [id, spec] of Object.entries(rules || {})){
      const s = (spec && spec.settings) || {};
      from = id;
      switch (id){
        case "pet.speech": add("speech.animal", { animal: deedAnimal(mn), share: (DEED_SHARE[s.mode] || DEED_SHARE.Sprinkle)[s.intensity] || 35 }); break;
        case "pet.hearing": add("senses.animal", { how: s.strength === "Heavy" ? "4" : "2", words: Array.isArray(s.words) ? s.words.slice(0, 40) : [] }); break;
        case "body.controlOrgasms": break;   // (Jan 2, 2027: no orgasm clause in a farm contract; the Deed's denial switch instead)
        case "body.secretOrgasms": add("body.secret", {}); break;
        case "control.leash": add("social.leash", { rank: DEED_LEASH[s.minimumRole] || "white", members: [] }); break;
        case "other.summon": {
          const who = [f.bot].concat(CFG.PROPRIETORS || [], Array.isArray(s.allowedMembers) ? s.allowedMembers : [], f.staff)
            .filter((m, i, a) => Number.isInteger(m) && m > 0 && a.indexOf(m) === i).slice(0, 20);
          add("rooms.summon", { rank: "", members: who, words: "summon", secs: Math.min(300, Math.max(5, parseInt(s.delay, 10) || 15)) });
          break;
        }
        case "control.nickname": add("social.nickname", { name: String(s.nickname || "").slice(0, 20), back: true }); break;
        case "control.profile": add("social.profile", { how: "keep", text: "", back: true }); break;
        case "social.greetRoom": add("social.greet", { words: String(s.greeting || "").slice(0, 200) }); break;
        case "social.farewell": add("social.farewell", { words: String(s.farewell || "").slice(0, 200) }); break;
        case "protect.hardcore": hard = true; break;
        case "settings.relogKeepsRestraints": add("settings.relog", { to: "on", back: true }); break;
        case "settings.roomRejoin": add("settings.rejoin", { to: "on", back: true }); break;
        case "items.freeingSelf": add("items.free", { self: true, others: false, easy: !!s.allowEasy, swap: false }); break;
        case "settings.lockpickingSelf": add("settings.picking", { to: "on", back: true }); break;
        case "chat.forbidLeaving": add("rooms.stay", { while: "always" }); break;
        default: skip.push(id);
      }
    }
    return { clauses, hard, skip, src };
  }
  // the farm's punishments, by depth (Laynie, Dec 25: "those punishment levels work"). Fun: none, it stays light. Deep:
  // a missed greetin' is ten lines, and "Kneel when staff come in" (marked broken by staff, ?contract broke) is fifteen
  // minutes on their knees. No human left: a missed greetin' is the farm's muzzle for half an hour, and the same kneel.
  // (No human left had no greetin' under BC+: its Deed greets the room in their own animal's voice.)
  // They climb (Dec 25, her pick): the same clause broken again inside a week brings the next one up the ladder (lines,
  // then kneelin', then the muzzle, then the stocks), and a clean week starts it back at the bottom.
  const KNEEL_CLAUSE = "Kneel when staff come in.";
  function farmPunish(depth, mn, clauses){
    if (depth !== "deep" && depth !== "nhl") return [];
    const animal = deedAnimal(mn), noise = ((NOISES[animal] || NOISES.cow)[0] || "moo").replace(/^./, (x) => x.toUpperCase());
    const P = {
      lines:  { kind: "lines", name: "Ten lines for the farm", text: "I'm a good "+animal+".", count: 10, quiet: true, mins: 30 },
      kneel:  { kind: "rule", name: "Fifteen minutes on your knees", rule: "body.kneel", mins: 15 },
      muzzle: { kind: "item", name: "The farm's muzzle, half an hour", group: "ItemMouth", from: "named", asset: "MuzzleGag", lock: "", off: true, mins: 30 },
      stocks: { kind: "item", name: "Half an hour in the stocks", group: "ItemDevices", from: "named", asset: "WoodenStocks", lock: "", off: true, mins: 30 } };
    const order = depth === "deep" ? ["lines", "kneel", "muzzle", "stocks"] : ["muzzle", "kneel", "stocks"];
    const puns = order.map((k) => P[k]), at = (k) => order.indexOf(k);
    const ladder = (list) => ({ pi: list.map(at), n: 1, win: 60, again: "stack", climb: true });
    let g = clauses.find((k) => k.rule === "social.greet");
    if (!g){ g = { k: "rule", rule: "social.greet", set: { words: noise+"!" }, text: "", pi: [], n: 1, win: 60, again: "stack" }; clauses.push(g); }
    Object.assign(g, ladder(depth === "deep" ? ["lines", "kneel", "muzzle", "stocks"] : ["muzzle", "stocks"]));
    clauses.push(Object.assign({ k: "text", rule: "", set: {}, text: KNEEL_CLAUSE }, ladder(["kneel", "muzzle", "stocks"])));
    return puns;
  }
  // WHEN ITS RULES HOLD (Jan 2, 2027, Laynie: "i love the idea of being able to set variables of when rules apply or dont,
  // when certain conditions are met, certain people are there, for certain rooms, etc."): the Deed's own conditions (0.35+),
  // typed as pairs after "when" (the old BC+ words still work):
  //   room=public|private · names=barn,farm · notnames=… · with=<member numbers> · without=… · role=owner|key|lover|mistress|white|friend
  //   (somebody that close or closer is there) · norole=… · time=20:00-06:00 · days=mon,fri|weekdays|weekends · alone=yes|no
  //   · people=2-6 (or 3+: how many others are there) · farm=in|out (the farm's room, where the bot is) · map=yes|no
  //   · arousal=50-100 (or 60+) · bound|legs|gagged|blind|deaf|kneeling|collared|leashed|naked|chaste|tranced|denied|shift=yes|no
  //   · any=yes (any one of these is enough, not all) · only=pet.speech,pet.hearing (just those rules get the when)
  const DEED_WHEN_VER = "0.35.0";
  const WHEN_STATES = { bound: "arms bound", legs: "legs bound", gagged: "gagged", blind: "blindfolded", deaf: "hearin' muffled", kneeling: "kneelin'",
    collared: "collared", leashed: "leashed", naked: "naked", chaste: "in chastity", tranced: "in a trance", denied: "denied", shift: "on a shift" };
  const WHEN_ROLES = { bcowner: "owner", owner: "owner", coowner: "key", key: "key", keyholder: "key", lover: "lover", mistress: "mistress", whitelist: "white", white: "white", friend: "friend" };
  const WHEN_DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const whenClock = (t) => { const m = /^(\d{1,2})(?::(\d\d))?$/.exec(String(t || "").trim()); if (!m) return null; const h = +m[1], mi = +(m[2] || 0); return h < 24 && mi < 60 ? h * 60 + mi : null; };
  function deedWhenFrom(text){
    const raw = String(text || "").trim(), errs = [];
    if (!raw) return { cond: null, only: null, errs, text: "" };
    const c = { any: false, rooms: "any", names: [], namesIn: true, who: "", whoHere: true, members: [], membersHere: true, from: -1, to: -1, until: 0,
                days: [], state: {}, arMin: 0, arMax: 100, pMin: 0, pMax: -1, farm: "", map: "" };
    const yes = (v) => /^(yes|y|on|true|1)$/i.test(v), no = (v) => /^(no|n|off|false|0)$/i.test(v);
    const range = (v) => { let m = /^(\d+)\s*-\s*(\d+)$/.exec(v); if (m) return [+m[1], +m[2]]; m = /^(\d+)\+?$/.exec(v); return m ? [+m[1], -1] : null; };
    let only = null, n = 0;
    for (const [k0, v0] of Object.entries(parsePairs(raw))){
      const k = k0.toLowerCase(), v = String(v0 == null ? "" : v0).trim();
      n++;
      if (k === "room" || k === "rooms"){ if (/^(public|private)$/i.test(v)) c.rooms = v.toLowerCase(); else errs.push("room= public or private"); }
      else if (k === "names" || k === "notnames"){ const w = v.split(/[,|]/).map((x) => x.trim().toLowerCase().slice(0, 40)).filter(Boolean).slice(0, 10); if (w.length){ c.names = w; c.namesIn = k === "names"; } else errs.push(k+"= needs bits of room names"); }
      else if (k === "with" || k === "without"){ const m = v.split(/[,|\s]+/).filter((x) => /^\d+$/.test(x)).map(Number).slice(0, 20); if (m.length){ c.members = m; c.membersHere = k === "with"; } else errs.push(k+"= needs member numbers"); }
      else if (k === "role" || k === "norole"){ const r = WHEN_ROLES[v.toLowerCase().replace(/[^a-z]/g, "")]; if (r){ c.who = r; c.whoHere = k === "role"; } else errs.push(k+"= owner, key, lover, mistress, white or friend"); }
      else if (k === "time"){ const [a, b] = v.split("-"), f = whenClock(a), e = whenClock(b); if (f != null && e != null && f !== e){ c.from = f; c.to = e; } else errs.push("time= like 20:00-06:00"); }
      else if (k === "days" || k === "day"){
        const l = v.toLowerCase(), d = l === "weekdays" ? [1, 2, 3, 4, 5] : l === "weekends" ? [0, 6] : l.split(/[,|\s]+/).filter(Boolean).map((x) => WHEN_DAYS.indexOf(x.slice(0, 3)));
        if (d.length && d.every((x) => x >= 0)) c.days = [...new Set(d)].sort(); else errs.push("days= like mon,wed,fri or weekdays or weekends");
      }
      else if (k === "alone"){ if (yes(v)){ c.pMin = 0; c.pMax = 0; } else if (no(v)) c.pMin = Math.max(1, c.pMin); else errs.push("alone= yes or no"); }
      else if (k === "people" || k === "others"){ const r = range(v); if (r && r[0] <= 50 && (r[1] < 0 || (r[1] >= r[0] && r[1] <= 50))){ c.pMin = r[0]; c.pMax = v === "0" ? 0 : r[1]; } else errs.push(k+"= like 2-6, 3+ or 0 (alone)"); }
      else if (k === "farm"){ if (/^(in|yes|here)$/i.test(v)) c.farm = "in"; else if (/^(out|no|away)$/i.test(v)) c.farm = "out"; else errs.push("farm= in or out"); }
      else if (k === "map"){ if (yes(v)) c.map = "map"; else if (no(v)) c.map = "flat"; else errs.push("map= yes or no"); }
      else if (k === "arousal"){ const r = range(v); if (r && r[0] <= 100 && (r[1] < 0 || (r[1] >= r[0] && r[1] <= 100))){ c.arMin = r[0]; c.arMax = r[1] < 0 ? 100 : r[1]; } else errs.push("arousal= like 50-100 or 60+"); }
      else if (WHEN_STATES[k]){ if (yes(v)) c.state[k] = true; else if (no(v)) c.state[k] = false; else errs.push(k+"= yes or no"); }
      else if (k === "any"){ n--; if (yes(v)) c.any = true; else if (!no(v)) errs.push("any= yes or no"); }
      else if (k === "only"){ n--; only = v.split(/[,|]/).map((x) => x.trim()).filter(Boolean).slice(0, 20); if (!only.length) errs.push("only= needs rules, like pet.speech"); }
      else errs.push("I don't know "+k+"=");
    }
    if (!errs.length && !n) errs.push("that says nothin' about when, sugar: try room=private or time=20:00-06:00");
    return { cond: errs.length ? null : c, only, errs, text: raw.slice(0, 400) };
  }
  const whenHHMM = (m) => String(Math.floor(m / 60)).padStart(2, "0")+":"+String(m % 60).padStart(2, "0");
  function deedWhenWords(c){
    if (!c) return "always";
    const b = [];
    if (c.rooms !== "any") b.push("in "+c.rooms+" rooms");
    if (c.names.length) b.push((c.namesIn ? "in rooms named " : "not in rooms named ")+c.names.map((x) => "“"+x+"”").join(" or "));
    if (c.farm) b.push(c.farm === "in" ? "in the farm's room" : "anywhere but the farm's room");
    if (c.map) b.push(c.map === "map" ? "in map rooms" : "in rooms without a map");
    if (c.who) b.push((c.whoHere ? "while " : "while no ")+c.who+" or higher is in the room");
    if (c.members.length) b.push((c.membersHere ? "while " : "while none of ")+c.members.map((m) => "#"+m).join(", ")+" is there");
    if (c.pMax === 0) b.push("while nobody else is there");
    else if (c.pMin > 0 && c.pMax > 0) b.push("while "+c.pMin+" to "+c.pMax+" others are there");
    else if (c.pMin > 0) b.push("while at least "+c.pMin+" other"+(c.pMin === 1 ? " is" : "s are")+" there");
    for (const k of Object.keys(WHEN_STATES)) if (typeof c.state[k] === "boolean") b.push((c.state[k] ? "while they're " : "while they're not ")+WHEN_STATES[k]);
    if (c.arMin > 0 && c.arMax < 100) b.push("while their arousal is "+c.arMin+" to "+c.arMax);
    else if (c.arMin > 0) b.push("while their arousal is "+c.arMin+" or more");
    else if (c.arMax < 100) b.push("while their arousal is "+c.arMax+" or less");
    if (c.from >= 0) b.push("from "+whenHHMM(c.from)+" to "+whenHHMM(c.to));
    if (c.days.length) b.push("on "+c.days.map((d) => WHEN_DAYS[d].replace(/^./, (x) => x.toUpperCase())).join(", "));
    return !b.length ? "always" : c.any && b.length > 1 ? "any of: "+b.join("; or ") : b.join(", ");
  }
  const whenSays = (w) => (w && w.cond ? deedWhenWords(w.cond)+(w.only ? " (just for "+w.only.join(", ")+")" : "") : "");
  // the farm's contract, as a Deed (null: it can't be one; { err }: it can't take its when)
  function deedDealFrom(c, mn, mins, depth, when){
    const t = deedClausesFrom(c.rules, mn);
    if (t.skip.length || !t.clauses.length) return null;
    const puns = farmPunish(depth, mn, t.clauses);
    if (t.clauses.length > 20) return null;
    const deal = { id: newDealId(), title: String(c.title || "B&B Farm contract").slice(0, 60), note: String(c.terms || "").slice(0, 1000),
             writer: CFG.BOT_MEMBER, signer: mn, clauses: t.clauses, puns, mins: Math.max(0, Math.min(43200, mins | 0)),
             end: c.policy === "either" ? "either" : "farm", hard: t.hard };
    if (when && when.cond){
      const copy = () => JSON.parse(JSON.stringify(when.cond));
      if (when.only){
        const hit = deal.clauses.filter((k, i) => k.k === "rule" && (when.only.includes(k.rule) || when.only.includes(t.src[i])));
        if (!hit.length) return { err: "only= matched none of this contract's rules, sugar. It has: "+[...new Set(t.src.filter(Boolean))].join(", ") };
        for (const k of hit) k.cond = copy();
      } else deal.cond = copy();
    }
    return deal;
  }
  // offerContract's Deed road: "" sent, a reason it can't go, or null for BC+ instead
  function offerDeedContract(sender, tpl, tplName, t, d, c, when){
    const hasWhen = !!(when && when.cond);
    if (!deedContractsOn() || !deedRunsNow(t))
      return hasWhen ? plainName(t)+" needs The Farmhand's Deed ("+DEED_WHEN_VER+" or newer) for a contract with a when, sugar. Offer it without the when, or once they've got it." : null;
    if (hasWhen && !verAtLeast(deedNowMap()[t].ver, DEED_WHEN_VER))
      return plainName(t)+"'s Deed is too old to hold a when (it'd hold the rules all the time): they need "+DEED_WHEN_VER+" or newer. Offer it without the when, or once they've updated.";
    const deal = deedDealFrom(c, t, d.min, tpl.base || "", when);
    if (!deal) return hasWhen ? "That contract can't be a Deed, so it can't take a when, sugar." : null;
    if (deal.err) return deal.err;
    contractsLedger();
    if (L.contracts.filter(x => x.mn === t && x.status === "signed" && (!x.until || x.until > Date.now())).length >= BCPLUS.LIMITS.MAX_ACTIVE)
      return plainName(t)+" already holds "+BCPLUS.LIMITS.MAX_ACTIVE+" farm contracts, sugar.";
    // (Dec 29, Laynie: "I need a way to retract offers... that would help solve the multiple contract issue") the same
    // contract offered again takes the old offer's place, so there's only ever one to sign
    for (const old of L.contracts.filter(x => x.mn === t && x.status === "offered" && x.tpl === String(tplName).toLowerCase())) withdrawOne(sender, old, true);
    enqueue(makeMsg("deedOffer", { c: deal }, t));
    const entry = { mn: t, by: sender, tpl: String(tplName).toLowerCase(), title: deal.title, depth: tpl.base || "custom",
                    durationMin: d.min, policy: c.policy, rules: Object.keys(c.rules), status: "offered", at: Date.now(), when: whenSays(when), whenText: hasWhen ? when.text : "",
                    nick: String((c.rules && c.rules["control.nickname"] && c.rules["control.nickname"].settings && c.rules["control.nickname"].settings.nickname) || "").slice(0, 40),
                    deed: deal.id, deal };
    const prepared = trackedContract(t, null, ["prepared"]);
    if (prepared) Object.assign(prepared, entry); else L.contracts.push(Object.assign({ key: Date.now().toString(36) }, entry));
    if (L.contracts.length > 300) L.contracts = L.contracts.slice(-300);
    saveLedger(); audit(sender, "CONTRACT_OFFER", t+" "+deal.title+" "+d.key+" (Deed)");
    tell(t, "📜 "+plainName(sender)+" offers you the farm contract \""+deal.title+"\" ("+d.label+") as a Deed. Read every line in your Deed (/deed deeds), and only sign if you want it. Nothin' applies till you do.");
    return "";
  }
  const deedEntry = (mn, id, statuses) => { contractsLedger(); return L.contracts.find(x => x.mn === mn && x.deed === id && (!statuses || statuses.includes(x.status))) || null; };
  // who hears about somebody's farm Deed: the proprietors and whoever offered it (only the offerer, on a private one)
  function deedTellFarm(x, text){
    const by = x.by && x.by !== x.mn && x.by !== CFG.BOT_MEMBER ? [x.by] : [];
    const to = privateHolder(x.mn) ? by : (CFG.PROPRIETORS || []).concat(by);
    for (const p of [...new Set(to)]) tell(p, text);
  }
  function onDeedContractMsg(mn, m){
    const id = typeof m.id === "string" && /^d[a-z0-9]{8}$/.test(m.id) ? m.id : "";
    switch (m.type){
      case "deedAnswer": {
        // signed after it was taken back (their Deed hadn't heard): ended straight back, so nothin' binds them
        const wd = m.ok === true && deedEntry(mn, id, ["withdrawn"]);
        if (wd){ enqueue(makeMsg("deedEnd", { id }, mn)); tell(mn, "📜 \""+wd.title+"\" was taken back before you signed it, sugar, so it's ended and nothin' in it binds you. Ask staff if you'd still like one."); return; }
        const x = deedEntry(mn, id, ["offered"]);
        if (!x) return;
        if (m.ok === true){
          const t = Date.now(), at = typeof m.signedAt === "number" && Math.abs(m.signedAt - t) < 3600000 ? m.signedAt : t;
          x.status = "signed"; x.signedAt = at; x.until = x.durationMin ? at + x.durationMin * 60000 : null;
          saveLedger(); audit(mn, "CONTRACT_SIGNED", x.title+" (Deed)");
          contractSignedFor(mn, x, x.title);
        } else { x.status = "declined"; saveLedger(); }
        return;
      }
      case "deedEnded": case "deedGone": {
        const x = deedEntry(mn, id, ["signed", "releasing", "offered"]);
        if (!x) return;
        const how = m.type === "deedGone" ? "gone" : String(m.how || "").slice(0, 20);
        x.status = "ended"; x.endedAt = Date.now(); x.how = how; saveLedger(); audit(mn, "CONTRACT_END", x.title+" (Deed: "+how+")");
        if (how === "gone") deedTellFarm(x, "📜 "+plainName(mn)+"'s Deed was wiped, seal and all, so the farm's Deed \""+x.title+"\" is gone from it. Walkin' away shows.");
        else if (how === "safeword") deedTellFarm(x, "📜 "+plainName(mn)+" used their safeword, and it ended the farm's Deed \""+x.title+"\". Go see they're all right.");
        else if (how === "freedom") deedTellFarm(x, "📜 "+plainName(mn)+" took their freedom from the farm's Deed \""+x.title+"\" after 30 days without a proprietor.");
        contractEndedNow(mn);
        return;
      }
      case "deedOutAsk": {
        const x = deedEntry(mn, id, ["signed"]);
        if (!x) return;
        if (Date.now() - (x.outAskAt || 0) < 5 * 60000) return;
        x.outAskAt = Date.now(); saveLedger(); audit(mn, "CONTRACT_OUTASK", x.title);
        deedTellFarm(x, "📜 "+plainName(mn)+" asks to be let out of the farm's Deed \""+x.title+"\". ?contract release "+plainName(mn)+" lets them go.");
        return;
      }
      case "deedPlea": takePlea(mn, { id, hard: m.hard === true, title: String(m.title || "").slice(0, 60), why: String(m.why || "").slice(0, 600) }); return;
    }
  }
  // ── pleas to the farm (Laynie, Dec 24: anybody can come to the proprietors or the bot and get out, IF they have a real need) ──
  function takePlea(mn, p){
    L.pleas = L.pleas || {};
    const was = L.pleas[mn];
    if (was && !was.ok && Date.now() - was.at < 10 * 60000) return;   // (once in ten minutes)
    if (Object.keys(L.pleas).length > 60 && !was) return;
    L.pleas[mn] = { id: p.id || "", hard: !!p.hard, title: p.title || "", why: p.why || "", at: Date.now() };
    saveLedger(); audit(mn, "PLEA", p.hard ? "hardcore" : (p.title || p.id || "a contract"));
    const what = p.hard ? "their hardcore" : p.title ? "\""+p.title+"\"" : "a contract";
    // the why is for the proprietors' eyes only (never the audit, never staff); a private holder's goes to nobody else
    if (privateHolder(mn)){ tell(mn, "📜 Your contracts are private, sugar, so your plea went to nobody: the one who made it can let you go."); return; }
    for (const pr of (CFG.PROPRIETORS || []).filter(x => x !== mn)) tell(pr, "🕊️ PLEA: "+plainName(mn)+" ("+mn+") asks the farm to free them from "+what+"."+(p.why ? " Why: "+p.why : "")+" ?plea yes "+mn+" or ?plea no "+mn+".");
    tell(mn, "🕊️ Your plea's with the proprietors, sugar. Only they read why. You'll hear when they've decided.");
  }
  function pleaCommand(c){
    const { sender, args, R } = c;
    L.pleas = L.pleas || {};
    const boss = (CFG.PROPRIETORS || []).includes(sender);
    const sub = String(args[0] || "").toLowerCase();
    if (boss && (sub === "yes" || sub === "no")){
      const t = resolveTarget(args[1]), p = t && L.pleas[t];
      if (!p){ R("There's no plea from them waitin', sugar. ?plea lists them."); return; }
      if (t === sender){ R("A plea of your own is for the other proprietor to answer, sugar."); return; }
      if (sub === "no"){
        delete L.pleas[t]; saveLedger(); audit(sender, "PLEA_NO", String(t));
        const words = args.slice(2).join(" ").slice(0, 200);
        beep(t, "🕊️ The farm's said no to your plea this time, "+plainName(t)+"."+(words ? " "+words : "")+" You can always ask again.");
        R("🕊️ Told "+plainName(t)+" no."); return;
      }
      p.ok = sender; p.okAt = Date.now(); saveLedger(); audit(sender, "PLEA_YES", String(t));
      // a farm BC+ contract I can let go of myself; a Deed or hardcore waits for their Deed
      const bc = !p.hard && L.contracts && L.contracts.find(x => x.mn === t && !x.deed && ["signed", "releasing"].includes(x.status) && (!p.title || x.title === p.title));
      if (bc && charFor(t)){ releaseContract(sender, t, bc.title); delete L.pleas[t]; saveLedger(); R("🕊️ Releasin' "+plainName(t)+" from \""+bc.title+"\"."); return; }
      beep(t, "🕊️ The farm's agreed to free you, "+plainName(t)+". It happens the next time you're on the farm with your Deed.");
      R("🕊️ Yes. "+plainName(t)+" is freed the next time they're here with their Deed.");
      deedContractTick(true);
      return;
    }
    if (boss && (!sub || sub === "list")){
      const list = Object.entries(L.pleas);
      R(list.length ? "🕊️ PLEAS\n"+list.map(([k, p]) => "  • "+plainName(+k)+" ("+k+"): "+(p.hard ? "hardcore" : p.title ? "\""+p.title+"\"" : "a contract")+(p.ok ? " · agreed, waitin' for them" : "")+(p.why ? " · why: "+p.why : "")).join("\n")+"\n?plea yes <who> · ?plea no <who> [words]" : "🕊️ No pleas waitin'.");
      return;
    }
    // anybody: ?plea [<Deed id> | hardcore] <why>
    let id = "", hard = false, rest = args.slice();
    if (/^d[a-z0-9]{8}$/.test(rest[0] || "")) id = rest.shift();
    else if (/^hard(core)?$/i.test(rest[0] || "")){ hard = true; rest.shift(); }
    const why = rest.join(" ").trim();
    if (!why){ R("🕊️ Tell the farm why, sugar: ?plea <why>, or ?plea hardcore <why>. Only the proprietors read it, and they can free you from a contract (anybody's, at your askin') or from hardcore."); return; }
    const x = id && L.contracts ? L.contracts.find(y => y.mn === sender && y.deed === id) : null;
    takePlea(sender, { id, hard, title: x ? x.title : "", why });
  }
  addCommand("plea pleas", { topic: "office", private: true, words: true, interview: true, run: (c) => pleaCommand(c) });
  addCommand("deedcontracts", { topic: "office", staff: true, private: true, run: (c) => {
    if (!(CFG.PROPRIETORS || []).includes(c.sender)){ c.R("That switch is the proprietors', sugar."); return; }
    const a = String(c.args[0] || "").toLowerCase();
    if (a === "on" || a === "off"){ L.deedContracts = { on: a === "on", by: c.sender, at: Date.now() }; saveLedger(); audit(c.sender, "DEEDCONTRACTS", a); }
    c.R("📜 Farm contracts as Deeds: "+(deedContractsOn() ? "ON. Anybody here with The Farmhand's Deed "+DEED_MIN_VER+" or later gets the farm's contracts as Deeds (BC+ for everybody else)." : "OFF. Every farm contract goes out through BC+.")+" ?deedcontracts on|off");
  } });
  // every minute (contractWatchTick): keep the farm's copies, notice a Deed that isn't there, and free anybody agreed
  function deedContractTick(force){
    const now = Date.now(), map = deedNowMap(), seen = state.deedPresent || (state.deedPresent = {}), kept = state.deedKept || (state.deedKept = {});
    for (const k of Object.keys(map)) if (!charFor(+k)) delete map[k];
    for (const k of Object.keys(seen)) if (!charFor(+k)) delete seen[k];
    contractsLedger();
    // (Dec 29, seen live: a cow holdin' two signed copies of the same farm Deed, and the proprietor told twice in the same
    // second) the ones missin' a Deed are told about once per person, each Deed's title once
    const missing = new Map();
    for (const x of L.contracts){
      if (!x.deed || x.status !== "signed" || !charFor(x.mn)) continue;
      if (x.until && x.until <= now) continue;
      if (!seen[x.mn]) seen[x.mn] = now;
      if (map[x.mn]){
        if (force || now - (kept[x.deed] || 0) > 10 * 60000){
          kept[x.deed] = now;
          enqueue(makeMsg("deedKeep", { c: Object.assign({}, x.deal, { signedAt: x.signedAt, until: x.until || 0, pmap: [] }) }, x.mn));
        }
      } else if (now - seen[x.mn] > 3 * 60000 && now - (x.noDeedAt || 0) > 6 * 3600000){
        x.noDeedAt = now; saveLedger(); audit(x.mn, "DEED_MISSING", x.title);
        const m = missing.get(x.mn) || { x, titles: [] }; if (!m.titles.includes(x.title)) m.titles.push(x.title); missing.set(x.mn, m);
      }
    }
    for (const [mn, m] of missing)
      deedTellFarm(m.x, "📜 "+plainName(mn)+" is here without their Deed runnin', and they hold the farm's Deed"+(m.titles.length > 1 ? "s " : " ")+m.titles.map(t => "\""+t+"\"").join(" and ")+".");
    // (Dec 25: the farm's contracts went through BC+ until today) an offer still waitin' in BC+ goes to their Deed
    // instead, once they're here with it on: BC+ may not even be loaded for them any more
    if (deedContractsOn()) for (const x of L.contracts.slice()){
      if (x.status !== "offered" || x.deed || x.when || !x.tpl || x.toDeedAt || !charFor(x.mn) || !deedRunsNow(x.mn)) continue;
      const d = BCPLUS.DURATIONS.find(y => y.min === x.durationMin); if (!d) continue;
      x.toDeedAt = now; x.status = "moved";
      const err = offerContract(x.by || CFG.BOT_MEMBER, x.tpl, x.mn, d.key);
      if (err){ x.status = "offered"; saveLedger(); warn("BC+ offer to the Deed: "+err); continue; }
      saveLedger(); audit(CFG.BOT_MEMBER, "CONTRACT_TO_DEED", x.mn+" "+x.title);
      tell(x.mn, "📜 Your farm contract \""+x.title+"\" was waitin' for you in BC+. The farm uses The Farmhand's Deed now, so I've moved it there: type /deed deeds to read it, and sign it if you want it.");
    }
    for (const [k, p] of Object.entries(L.pleas || {})){
      const mn = +k;
      if (p.ok && deedRunsNow(mn)){
        enqueue(makeMsg("deedFree", p.hard ? { hard: true } : { id: p.id }, mn));
        audit(p.ok, "PLEA_FREED", k); delete L.pleas[k]; saveLedger();
      } else if (!p.ok && now - p.at > 30 * 86400000){ delete L.pleas[k]; saveLedger(); }
    }
  }
  // (Dec 29) DEED 0.33.0'S FAULT: the farm bot's own Deed ended every farm Deed a few seconds after it was signed, from
  // that Deed goin' out till the bot's tab loaded 0.33.1. Laynie: send them all again. Once, each one ended that way gets
  // the same contract waitin' for them (it goes out by itself once they're back, autoContractTick), with a word why.
  const DEED_FAULT_FROM = 1798531902000, DEED_FAULT_TO = 1798574400000;
  function deedFaultRedo(){
    if (L.deedFaultRedo) return;
    contractsLedger();
    L.deedFaultRedo = Date.now();
    const done = new Set();
    for (const x of L.contracts.slice()){
      if (!x.deed || x.status !== "ended" || x.how !== "writer" || !x.signedAt || !x.endedAt) continue;
      if (x.signedAt < DEED_FAULT_FROM || x.signedAt > DEED_FAULT_TO || x.endedAt - x.signedAt > 120000) continue;
      if (done.has(x.mn) || !rec(x.mn) || !x.tpl || !BCPLUS.DURATIONS.some(y => y.min === (x.durationMin || 0))) continue;
      if (L.contracts.some(y => y !== x && y.mn === x.mn && (y.at || 0) > (x.at || 0) && ["offered", "prepared", "signed", "moved"].includes(y.status))) continue;
      done.add(x.mn);
      L.contracts.push({ key: Date.now().toString(36)+x.mn, mn: x.mn, by: x.by || CFG.BOT_MEMBER, tpl: x.tpl, title: x.title, depth: x.depth,
                         durationMin: x.durationMin || 0, policy: x.policy, rules: [], status: "prepared", at: Date.now(), auto: true, redoOf: x.key });
      audit(CFG.BOT_MEMBER, "CONTRACT_REDO", x.mn+" "+x.title+" (ended by the Deed fault)");
    }
    saveLedger();
  }
  // ?contract release, for a farm Deed: their Deed puts its rules back and tells me
  // TAKIN' AN OFFER BACK (Dec 29): before it's signed. A Deed offer is taken out of their Deed (or ended straight back
  // if they sign it anyway); a BC+ one or one still waitin' to go out just comes off the books
  function withdrawOne(sender, x, quiet){
    const was = x.status;
    x.status = "withdrawn"; x.endedAt = Date.now(); x.auto = false;
    if (was === "offered" && x.deed && charFor(x.mn)) enqueue(makeMsg("deedWithdraw", { id: x.deed }, x.mn));
    saveLedger(); audit(sender, "CONTRACT_WITHDRAW", x.mn+" "+x.title+(quiet ? " (offered again)" : ""));
    if (!quiet && was === "offered" && charFor(x.mn)) tell(x.mn, "📜 The farm's taken back its offer, \""+x.title+"\". Nothin' to sign there now.");
  }
  function withdrawContracts(sender, t, title){
    contractsLedger();
    const want = String(title || "").trim().toLowerCase();
    const all = want === "all" || !want;
    const list = L.contracts.filter(x => x.mn === t && (x.status === "offered" || x.status === "prepared") &&
      (all || x.title.toLowerCase().includes(want) || String(x.tpl || "").toLowerCase() === want));
    for (const x of list) withdrawOne(sender, x, false);
    return list;
  }
  function releaseDeedContract(sender, t, x){
    if (!charFor(t)) return plainName(t)+" has to be here in the room, sugar.";
    if (!deedRunsNow(t)) return plainName(t)+"'s Deed isn't answerin' me just now, sugar. Try again in a minute.";
    enqueue(makeMsg("deedEnd", { id: x.deed }, t));
    x.status = "releasing"; saveLedger(); audit(sender, "CONTRACT_RELEASE", t+" "+x.title+" (Deed)");
    return "";
  }
  // FROM SOMEBODY'S PAGE (Dec 25, Laynie: "i cant see the deed icon on other peoples pages, even as proprieter, so i can
  // release their contracts, or atleast verify they have them"): staff's Deed asks what the farm holds on somebody, and
  // herdmasters and proprietors release one from there. A private one shows only to the one holdin' it and whoever made it.
  const farmCid = (x) => String(x.deed || x.bcpId || x.key || x.at || "");
  function farmContractsFor(by, t){
    contractsLedger();
    return L.contracts.filter(x => x.mn === t && ["prepared", "offered", "signed", "releasing"].includes(x.status) && contractSeen(x, by)).slice(-10)
      .map(x => ({ key: farmCid(x), title: String(x.title || "").slice(0, 60), st: x.status, deed: !!x.deed, until: x.until || 0, signedAt: x.signedAt || 0 }));
  }
  function onFarmContractsAsk(mn, m){
    const t = parseInt(m.mn, 10);
    if (!(t > 0)) return;
    if (!isStaff(mn)){ enqueue(makeMsg("deedFarmList", { mn: t, no: "Only the farm's staff see the farm's contracts." }, mn)); return; }
    let say = "";
    if (m.type === "deedFarmRelease"){
      contractsLedger();
      const x = L.contracts.find(y => y.mn === t && farmCid(y) === String(m.key || "") && ["signed", "releasing"].includes(y.status) && contractSeen(y, mn));
      if (!isHerdmaster(mn)) say = "Only herdmasters and the proprietors release a farm contract.";
      else if (!x) say = "That contract isn't held any more.";
      else {
        const err = releaseContract(mn, t, x.title);
        say = err || "Released: "+(x.deed ? "their Deed" : "BC+")+" is puttin' their rules back how they were.";
        if (!err) tell(t, "📜 "+plainName(mn)+" released you from the farm contract \""+x.title+"\".");
      }
    }
    enqueue(makeMsg("deedFarmList", { mn: t, list: farmContractsFor(mn, t), say }, mn));
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __farmContractsAsk: (mn, m) => onFarmContractsAsk(mn, m) });
  // ?contract broke <who> [n]: a clause in the farm's own words, marked broken (no number: the first one, the kneel)
  function markDeedBroken(sender, t, n){
    const x = L.contracts && L.contracts.find(y => y.mn === t && y.deed && y.status === "signed");
    if (!x) return plainName(t)+" holds no farm Deed, sugar.";
    if (!(n > 0) && x.deal) n = x.deal.clauses.findIndex(k => k.k === "text") + 1;
    const k = x.deal && x.deal.clauses[n - 1];
    if (!k || k.k !== "text") return n > 0 ? "That Deed has no written clause "+n+", sugar." : "That Deed has no clause in the farm's own words, sugar (a fun one hasn't).";
    if (!deedRunsNow(t)) return plainName(t)+" needs to be here with their Deed for that.";
    enqueue(makeMsg("deedBroke", { id: x.deed, n: n - 1 }, t));
    audit(sender, "CONTRACT_BROKE", t+" "+x.title+" #"+n);
    return "";
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __deedContractTick: deedContractTick, __deedClausesFrom: deedClausesFrom,
    __autoContractTick: () => autoContractTick(), __deedFaultRedo: () => { delete L.deedFaultRedo; deedFaultRedo(); }, __autoSeen: () => state.autoSeen || (state.autoSeen = {}),
    __deedState: () => ({ now: deedNowMap(), present: state.deedPresent || (state.deedPresent = {}) }) });
