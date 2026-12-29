  /* WHAT'S IN THIS FILE (10b-contracts.js)
     BC+ contracts: templates, buildin' a contract for one person, offerin' it the way BC+ expects,
     noticin' when they sign or decline, askin' their BC+ what they hold, releasin' it.
  */
  /* ═══════════ BC+ CONTRACTS ═══════════
     The farm writes BC+ contracts and I offer them, so BC+ records the farm as the author and only
     the farm can release 'em early. Nobody's bound till they read it in their own BC+ and countersign.
     Everything's checked against BC+'s own rule list first (shared/bcplus.js), because BC+ quietly
     drops any setting it doesn't like. */
  const DEFAULT_TERMS = {
    // (Oct 24: each one says how leavin' works now: a roam pass, or the farm girl fetches you home, 10uk-roam.js)
    fun:  "A light little contract with B&B Farm, %name%. You'll moo and wave, and you can end it whenever you like. You stay on the farm: an hour off it takes a roam pass from the store, and without one the farm girl fetches you home.",
    deep: "You're properly kept by B&B Farm for the length of this contract, %name%. Only the farm can end it early, and a safeword always reaches staff. You stay on the farm: an hour off it takes a roam pass, and late back or out without one, you're summoned home with a naughty mark.",
    nhl:  "No human left, %name%. You belong to B&B Farm as an animal for the length of this contract, and only the farm can end it early. A safeword always reaches staff, and they'll come check on you. Animals stay on the farm: an hour off it takes a roam pass, and strays are summoned home and marked."
  };
  function contractsLedger(){ L.contractTemplates = L.contractTemplates || {}; L.contracts = L.contracts || []; }
  // may this person read this contract? (CFG.PRIVATE_CONTRACTS: only the one holdin' it and whoever made it)
  const privateHolder = (mn) => (CFG.PRIVATE_CONTRACTS || []).includes(mn);
  function contractSeen(x, by){ return !privateHolder(x.mn) || by === x.mn || (!!x.by && by === x.by); }
  function farmInfo(){
    const staff = Object.keys(L.people).map(Number).filter(m => isStaff(m));
    return { bot: CFG.BOT_MEMBER, staff, rooms: (CFG.CONTRACT_ROOMS && CFG.CONTRACT_ROOMS.length) ? CFG.CONTRACT_ROOMS : [CFG.ROOM_NAME] };
  }
  // the three ready-made ones always exist; saved ones live in the ledger
  function contractTemplate(name){
    contractsLedger();
    const n = String(name||"").toLowerCase();
    if (L.contractTemplates[n]) return L.contractTemplates[n];
    const d = BCPLUS.depthFrom(n);
    if (d && d.key === n) return { title: "B&B Farm · "+d.label, terms: DEFAULT_TERMS[d.key], base: d.key, add: {}, remove: [] };
    return null;
  }
  // a template, made real for one person
  function buildContract(tpl, mn, durKey, when){
    const r = rec(mn) || {};
    // asked for: one contract, a nickname per person ("BnB Cow Vicky", "BnB Pet Rya"): {name}, {Species}… are
    // filled in when it's offered (see fillWho in shared/bcplus.js)
    const who = { name: shortName(mn), species: r.species || "" };
    const rules = tpl.base ? BCPLUS.templateRules(tpl.base, who, Object.assign(farmInfo(), { nickname: CFG.CONTRACT_NICKNAME })) : {};
    // Laynie, Oct 23: "anyone with a penis shouldn't have [the control orgasm] rule unless they specifically register as
    // non binary or as a male. all contracts should have the forbid leaving room rule, as well as keep restraints when
    // relogging, and return to chatrooms rules." (A template can still drop one of those on purpose: tpl.remove below.)
    let cock = false; try { cock = bodyOf(mn).cock; } catch(e){ cock = !!r.futa || makesSemen(mn); }
    if (cock && !["male", "nonbinary"].includes(r.gender)) delete rules["body.controlOrgasms"];
    // Oct 24: Forbid leaving the room is out, the farm girl is the fence instead (10uk-roam.js): every contract has them ready
    // to be summoned, roam passes let them out an hour at a time, and she fetches them home (Laynie: "pick when they roam,
    // which will need to figure out how to enforce the prevent leaving rules in a different way"). A template can still add it.
    delete rules["chat.forbidLeaving"]; delete rules["rooms.entry"];
    if (!rules["other.summon"]){ const f = farmInfo(); rules["other.summon"] = BCPLUS.makeSpec("other.summon", { allowedMembers: [f.bot].concat(f.staff).filter(m => Number.isInteger(m)).slice(0, 100), summonText: "summon", delay: "10" }); }
    rules["settings.relogKeepsRestraints"] = BCPLUS.makeSpec("settings.relogKeepsRestraints", { value: "Restraints kept" });
    rules["settings.roomRejoin"] = BCPLUS.makeSpec("settings.roomRejoin", { value: "Returns to the room" });
    for (const id of tpl.remove || []) delete rules[id];
    for (const [id, set] of Object.entries(tpl.add || {}))
      rules[id] = BCPLUS.makeSpec(id, Object.assign({}, rules[id] ? rules[id].settings : {}, JSON.parse(JSON.stringify(set))));
    // nothin' in a contract may block the roam passes: the farm girl's gate (the Companion) and her summon do the fencin'
    delete rules["chat.forbidLeaving"]; delete rules["rooms.entry"];
    // Laynie, Oct 26: "all contracts need the forbid freeing self rules, and locks cannot be picked rule. and any contracts
    // that are permanent need the forbid leaving room rule" (so a permanent one is past the roam passes: they stay put)
    rules["items.freeingSelf"] = BCPLUS.makeSpec("items.freeingSelf", { allowEasy: false });
    rules["settings.lockpickingSelf"] = BCPLUS.makeSpec("settings.lockpickingSelf", { value: "Locks cannot be picked", restore: true });
    const perm = (BCPLUS.durationFrom(durKey) || {}).key === "perm";
    if (perm) rules["chat.forbidLeaving"] = BCPLUS.makeSpec("chat.forbidLeaving", {});
    BCPLUS.fillRules(rules, who);
    if (when && when.conditions) BCPLUS.applyConditions(rules, when.conditions, when.only);   // when they apply (Oct 19: ?contract offer … when room=private)
    return BCPLUS.makeContract({ title: BCPLUS.fillWho(tpl.title, who), terms: BCPLUS.fillWho(fill(tpl.terms || "", mn), who)+(perm ? " This one is permanent: the door stays shut, and a roam pass only buys you half an hour off the farm. The farm girl walks you out, and whistles you home." : ""), duration: BCPLUS.durationFrom(durKey),
                                 depth: tpl.base, policy: tpl.policy, rules });
  }
  // "value as typed" → what BC+ wants for that setting
  function settingValue(setting, raw){
    const t = String(raw == null ? "" : raw).trim();
    switch (setting.type){
      case "checkbox": if (/^(on|yes|true|1)$/i.test(t)) return { value:true }; if (/^(off|no|false|0)$/i.test(t)) return { value:false }; return { err:"say on or off" };
      case "option": { const o = setting.options.find(x => x.toLowerCase() === t.toLowerCase()); return o ? { value:o } : { err:"pick one of: "+setting.options.join(", ") }; }
      case "text": return { value:t };
      case "stringList": return { value: t ? t.split("|").map(s => s.trim()).filter(Boolean) : [] };
      case "members": {
        if (/^farm$/i.test(t)) { const f = farmInfo(); return { value: [f.bot].concat(f.staff) }; }
        if (/^staff$/i.test(t)) return { value: farmInfo().staff };
        const v = t.split(/[,\s]+/).filter(Boolean).map(x => resolveTarget(x));
        return v.every(Number.isInteger) ? { value:v } : { err:"member numbers or names, separated by commas (or farm, or staff)" };
      }
    }
    return { err:"I don't know that kind of setting" };
  }
  // key=value pairs, with "quotes" for spaces: animal=Cow sentences="Good cow.|Moo for me."
  function parsePairs(text){
    const out = {}; const rx = /(\w+)=(?:"([^"]*)"|(\S+))/g; let m;
    while ((m = rx.exec(text))) out[m[1]] = m[2] !== undefined ? m[2] : m[3];
    return out;
  }
  function describeContract(c){
    const d = BCPLUS.DURATIONS.find(x => x.min === c.durationMin);
    const lines = ["📜 "+c.title+" · "+(d ? d.label : Math.round(c.durationMin/60)+" h")+" · ends early: "+(c.policy === "either" ? "either side" : "only the farm")];
    if (c.terms) lines.push("“"+c.terms+"”");
    for (const [id, spec] of Object.entries(c.rules)){
      const def = BCPLUS.RULES.get(id);
      const set = Object.entries(spec.settings || {}).filter(([,v]) => !(Array.isArray(v) && !v.length) && v !== "")
        .map(([k,v]) => k+"="+(Array.isArray(v) ? v.join("|") : v)).join(" ");
      lines.push("  • "+(def ? def.name : id)+(set ? " · "+set : "")+(spec.conditions ? " · only "+BCPLUS.describeConditions(spec.conditions) : ""));
    }
    return lines.join("\n");
  }
  // "when room=private time=20:00-06:00 only=pet.speech" → BC+'s conditions, or a reason it can't be
  function contractWhen(text){
    const t = String(text || "").trim(); if (!t) return { conditions: null, only: null, errs: [] };
    return BCPLUS.conditionsFrom(parsePairs(t));
  }
  function offerContract(sender, tplName, t, durText, whenText){
    const when = contractWhen(whenText);
    if (when.errs.length) return "I couldn't read when the rules apply, sugar:\n• "+when.errs.join("\n• ")+"\nLike: when room=private names=farm with=221397 role=owner time=20:00-06:00 only=pet.speech";
    contractsLedger();
    const tpl = contractTemplate(tplName);
    if (!tpl) return "There's no contract called '"+tplName+"', sugar. ?contract list shows them (fun, deep and nhl are always there).";
    const d = BCPLUS.durationFrom(durText);
    if (!d) return "How long, hon? Say 4h, 12h, 1d, 3d, 1w, 2w, 1m or perm (four hours is the shortest).";
    if (!charFor(t) && (!rec(t) || when.conditions)) return plainName(t)+" has to be here in the room for a contract offer, sugar. Contracts only go out in person.";
    const c = buildContract(tpl, t, d.key, when);
    // (Dec 29, Laynie: "release their contract and offer a 3 day one", for somebody who'd logged off) away: it waits
    // on the books and goes out in person the moment they're back (autoContractTick), after any release owed them
    if (!charFor(t)){
      const entry = { mn: t, by: sender, tpl: String(tplName).toLowerCase(), title: c.title, depth: tpl.base || "custom", durationMin: c.durationMin,
                      policy: c.policy, rules: [], status: "prepared", at: Date.now(), auto: true, queued: true };
      const prepared = trackedContract(t, null, ["prepared"]);
      if (prepared){ delete prepared.redoOf; Object.assign(prepared, entry); } else L.contracts.push(Object.assign({ key: Date.now().toString(36)+t }, entry));
      saveLedger(); audit(sender, "CONTRACT_QUEUED", t+" "+c.title+" "+d.key);
      const owed = L.contracts.some(x => x.mn === t && x.releaseOwed);
      return "📜 "+plainName(t)+" isn't here, so \""+c.title+"\" ("+d.label+") waits for them. It goes out the moment they're back"+(owed ? ", once their old one's released" : "")+". (?contract withdraw "+plainName(t)+" takes it back.)";
    }
    // (Dec 25) somebody here with The Farmhand's Deed gets it as a Deed, once that's switched on (10b2-deed-contracts.js)
    const asDeed = offerDeedContract(sender, tpl, tplName, t, d, c, when);
    if (asDeed !== null) return asDeed;
    const problems = BCPLUS.checkContract(c);
    if (problems.length) return "That one wouldn't work in BC+, sugar, so I didn't send it:\n• "+problems.join("\n• ");
    const mine = L.contracts.filter(x => x.mn === t && (x.status === "signed" || x.status === "offered"));
    if (mine.filter(x => x.status === "signed").length >= BCPLUS.LIMITS.MAX_ACTIVE) return plainName(t)+" already holds "+BCPLUS.LIMITS.MAX_ACTIVE+" farm contracts, and BC+ won't take more.";
    enqueue(BCPLUS.offerMsg(c, t, CFG.ROOM_NAME));
    const entry = { mn: t, by: sender, tpl: String(tplName).toLowerCase(), title: c.title, depth: tpl.base || "custom",
                    durationMin: c.durationMin, policy: c.policy, rules: Object.keys(c.rules), status: "offered", at: Date.now(),
                    nick: String((c.rules && c.rules["control.nickname"] && c.rules["control.nickname"].settings && c.rules["control.nickname"].settings.nickname) || "").slice(0, 40),
                    when: when.conditions ? BCPLUS.describeConditions(when.conditions)+(when.only ? " (for "+when.only.join(", ")+")" : "") : "" };
    const prepared = trackedContract(t, null, ["prepared"]);   // the one their application asked for
    if (prepared) Object.assign(prepared, entry); else L.contracts.push(Object.assign({ key: Date.now().toString(36) }, entry));
    if (L.contracts.length > 300) L.contracts = L.contracts.slice(-300);
    saveLedger(); audit(sender, "CONTRACT_OFFER", t+" "+c.title+" "+d.key);
    tell(t, "📜 "+plainName(sender)+" offers you the farm contract \""+c.title+"\" ("+d.label+"). Read it on your BC+ Contracts page, and only sign if you want it. Nothin' applies till you do.");
    return "";
  }
  // a contract entry we're tracking for someone, by title (newest first)
  function trackedContract(mn, title, statuses){
    contractsLedger();
    for (let i = L.contracts.length - 1; i >= 0; i--){
      const x = L.contracts[i];
      if (x.mn === mn && (!title || x.title === title) && (!statuses || statuses.includes(x.status))) return x;
    }
    return null;
  }
  // a farm contract was signed (BC+ told me, or their Deed did: 10b2-deed-contracts.js): the record, the news, the outfit
  function contractSignedFor(mn, x, title){
    contractSignedNow(mn);   // ?signed follows it (10t-contract-watch.js)
    if (!privateHolder(mn)) notifyStaff("📜 "+plainName(mn)+" signed the farm contract \""+title+"\".", true);
    if (!privateHolder(mn)) later(() => { try { signingCeremony(mn, x, title); } catch(e){ console.warn("[farm] ceremony", e); } }, 1500);
    else if (x && x.by && x.by !== mn) tell(x.by, "📜 "+plainName(mn)+" signed your contract \""+title+"\". It's between the two of you: nobody else sees it.");
    // the outfit that goes with it ("auto" picks theirs by species and gender), put on ONCE: the first contract they
    // accept dresses them, and nothin' dresses them again by itself after, so whatever staff change on them stays
    // changed. Somebody who brings their own outfit (?ownoutfit on) keeps the look they came in (Laynie, Oct 23).
    // A contract I can't find on my books (signed from BC+ by hand, or a title that doesn't match) still dresses them
    // "auto", and "dressed" is only written down once their Companion says the outfit is ON (outfitAnswer, 10c-outfits.js).
    // No Companion here right then: the outfit is owed and goes on the moment their Companion checks in (Oct 26:
    // "sometimes the outfit doesnt apply on contract signing").
    const tpl = x && contractTemplate(x.tpl), dress = tpl ? (tpl.outfit === undefined ? "auto" : tpl.outfit) : "auto";
    const slot = dress === "auto" ? outfitSlotFor(mn) : dress, r = rec(mn);
    // (Nov 24, #66: their own clothes stay theirs, but they're bound like any stock, as deep as the contract: 10c-outfits.js contractBindNow)
    if (slot && r && r.ownOutfit){
      const level = (x && ["fun", "deep", "nhl"].includes(x.depth)) ? x.depth : x ? "deep" : "fun";
      r.bindOwed = { slot, level, at: Date.now() }; saveLedger();
      later(() => tell(mn, "👗 You brought your own outfit, sugar, so your clothes stay yours. The farm's tack goes on over them all the same: "+(level === "fun" ? "your collar and its bell, marked as stock" : level === "nhl" ? "every restraint stock of your kind wears, gag and all" : "collar, harness, cuffs and the rest of your kind's tack")+". Anythin' already in a spot stays put. (?ownoutfit off and the farm dresses you whole for your next contract.)"), 3000);
      later(() => contractBindNow(mn), 3500);
    }
    else if (slot && r && !r.contractDressedAt){ r.outfitOwed = { slot, at: Date.now() }; saveLedger(); later(() => contractOutfitNow(mn), 3000); }
    else if (!slot && r && !r.contractDressedAt && !r.ownOutfit) notifyStaff("👗 "+plainName(mn)+" signed a contract but I have no outfit for their kind ("+(r.species||"no species")+", "+genderOf(mn)+"). ?outfit offer "+plainName(mn)+" <slot> to dress 'em by hand.", false);
  }
  // the signin' (Dec 25, her pick): the farm bell to everybody who can hear it, the stamp, and the name they go by now,
  // said to the room. Only for somebody here, and never for a contract that's private to its maker (privateHolder)
  const SIGN_LINES = [
    "🔔 The farm bell clangs out across the yard. {name} has put their mark to \"{title}\"{len}, and the farm's stamp comes down on it, THUNK, red and square.",
    "🔔 Ding, ding, ding goes the bell over the barn door. {name} signed \"{title}\"{len}. The ink's still wet when the stamp lands on it, and that's that.",
    "🔔 Somebody gives the old cowbell on the gatepost a good long shake. \"{title}\"{len}: signed by {name}, stamped by the farm, done.",
    "🔔 The bell rings, and the whole barn knows what it means. {name}'s signed \"{title}\"{len}. One heavy THUNK of the farm's stamp and it's on the books.",
    "🔔 Clang, clang goes the farm bell, and heads turn all down the stalls. {name} just signed \"{title}\"{len}, and the stamp's pressed down hard enough to rattle the desk.",
  ];
  const SIGN_NICK = [
    " From here on the farm calls them \"{nick}\".",
    " Their name on the farm's books now: \"{nick}\".",
    " Say hello to \"{nick}\", everybody.",
    " Nobody'll be callin' them {name} round here for a while: it's \"{nick}\" now.",
  ];
  const SIGN_END = [" Welcome to the herd.", " Another one for the herd.", " The herd's a head bigger.", ""];
  function signingCeremony(mn, x, title){
    if (CFG.SIGN_CEREMONY === false || !charFor(mn) || privateHolder(mn)) return;
    const pick = (a) => a[Math.floor(Math.random()*a.length)];
    const d = x && BCPLUS.DURATIONS.find(y => y.min === x.durationMin && y.min > 0), depth = x && BCPLUS.DEPTHS.find(y => y.key === x.depth);
    const len = (depth || d) ? " ("+[depth ? depth.label.toLowerCase() : "", d ? d.label : (x && x.durationMin === 0 ? "for good" : "")].filter(Boolean).join(", ")+")" : "";
    const nick = x && x.nick && x.nick !== plainName(mn) ? x.nick : "";
    const fillIn = (t) => t.replace(/\{name\}/g, plainName(mn)).replace(/\{title\}/g, title).replace(/\{len\}/g, len).replace(/\{nick\}/g, nick);
    try { sound(mn, "bell"); } catch(e){}
    emote(fillIn(pick(SIGN_LINES) + (nick ? pick(SIGN_NICK) : "") + pick(SIGN_END)), mn);
  }
  // BC+ tells the author in plain words when somebody signs, declines, or is let go
  function onBCPAction(data){
    const d = Array.isArray(data.Dictionary) ? data.Dictionary.find(e => e && typeof e.Text === "string") : null;
    if (!d) return false;
    const text = d.Text, mn = data.Sender;
    let m;
    if ((m = text.match(/has signed your contract "(.+)"\./))){
      const x = trackedContract(mn, m[1], ["offered"]);
      if (x){ x.status = "signed"; x.signedAt = Date.now(); x.until = x.durationMin ? Date.now() + x.durationMin*60000 : null; saveLedger(); audit(mn, "CONTRACT_SIGNED", x.title); }
      contractSignedFor(mn, x, m[1]);
      later(() => enqueue(BCPLUS.queryMsg(mn)), 2000);   // fetch BC+'s id for it, so we can release it later
      return true;
    }
    if ((m = text.match(/declined the contract "(.+)"\./))){
      const x = trackedContract(mn, m[1], ["offered"]);
      if (x){ x.status = "declined"; saveLedger(); }
      return true;
    }
    if ((m = text.match(/is no longer bound by the contract "(.+)"\./))){
      const x = trackedContract(mn, m[1], ["signed", "releasing"]);
      if (x){ x.status = "ended"; x.endedAt = Date.now(); saveLedger(); }
      contractEndedNow(mn);
      return true;
    }
    return false;
  }
  // BC+'s own list of the farm's contracts on somebody
  function onBCPMessage(m){
    if (m.message !== "ContractList" || !Array.isArray(m.contracts)) return;
    const mn = m.from, held = m.contracts;
    contractsLedger();
    for (const bc of held){
      const x = trackedContract(mn, bc.title, ["offered", "signed", "releasing"]) ||
                (L.contracts.push({ key: Date.now().toString(36), mn, title: bc.title, depth: "unknown", durationMin: bc.durationMin, policy: bc.policy,
                                    rules: Object.keys(bc.rules || {}), status: "signed", at: bc.signedAt }), L.contracts[L.contracts.length-1]);
      if (x.status === "offered"){ x.status = "signed"; contractSignedNow(mn); }
      x.bcpId = bc.id; x.signedAt = bc.signedAt; x.until = bc.until;
    }
    for (const x of L.contracts) if (x.mn === mn && (x.status === "signed" || x.status === "releasing") && x.bcpId && !held.some(bc => bc.id === x.bcpId)){ x.status = "ended"; x.endedAt = Date.now(); }
    saveLedger();
    if (held.length) contractSignedNow(mn); else contractEndedNow(mn);
  }
  function releaseContract(sender, t, title){
    const x = trackedContract(t, title || null, ["signed", "releasing"]);
    if (!x) return plainName(t)+" doesn't hold "+(title ? "a farm contract called \""+title+"\"" : "any farm contract")+" that I know of, hon. ?contract check "+plainName(t)+" asks their BC+.";
    // (Dec 29) away: it's done the moment they're back (owedReleaseTick), since their Deed or BC+ only listens in person
    if (!charFor(t) && x.status === "signed"){
      x.releaseOwed = { by: sender, at: Date.now() }; saveLedger(); audit(sender, "CONTRACT_RELEASE_OWED", t+" "+x.title);
      return "📜 "+plainName(t)+" isn't here, so I'll release \""+x.title+"\" the moment they're back, and tell 'em it was you.";
    }
    if (x.deed) return releaseDeedContract(sender, t, x);
    if (!charFor(t)) return plainName(t)+" has to be here in the room, sugar. BC+ only listens in person.";
    if (!x.bcpId){ enqueue(BCPLUS.queryMsg(t)); return "I'm askin' their BC+ for that contract's number first. Try again in a few seconds, sugar."; }
    enqueue(BCPLUS.releaseMsg(t, x.bcpId));
    x.status = "releasing"; saveLedger(); audit(sender, "CONTRACT_RELEASE", t+" "+x.title);
    // (Dec 29, seen live: a forever one from BC+ days, and no BC+ any more to answer) nobody answers in two minutes: there's
    // no BC+ holdin' it, so it comes off the farm's books all the same
    later(() => { if (x.status === "releasing"){ x.status = "ended"; x.endedAt = Date.now(); x.how = "no BC+"; saveLedger(); try { contractEndedNow(t); } catch(e){} } }, CFG.BCP_RELEASE_WAIT || 120000);
    return "";
  }
  // A RELEASE OWED (Dec 29): staff asked while they were away. Once they're here, it's done; a BC+ that never gives me
  // the contract's number in two minutes isn't there to hold it, so it comes off the farm's books all the same
  function owedReleaseTick(){
    const now = Date.now();
    for (const x of L.contracts){
      const o = x.releaseOwed; if (!o) continue;
      if (x.status !== "signed"){ delete x.releaseOwed; saveLedger(); continue; }
      if (!charFor(x.mn)){ delete o.askAt; continue; }
      const done = (how) => {
        delete x.releaseOwed; saveLedger(); audit(o.by, "CONTRACT_RELEASE", x.mn+" "+x.title+" (owed, "+how+")");
        tell(x.mn, "📜 "+plainName(o.by)+" released you from the farm contract \""+x.title+"\".");
        if (o.by !== CFG.BOT_MEMBER && o.by !== x.mn) tell(o.by, "📜 "+plainName(x.mn)+" is back, so I've released them from \""+x.title+"\" like you asked.");
      };
      if (!x.deed && !x.bcpId && o.askAt && now - o.askAt > (CFG.BCP_RELEASE_WAIT || 120000)){
        x.status = "ended"; x.endedAt = now; x.how = "no BC+"; try { contractEndedNow(x.mn); } catch(e){}
        done("no BC+ answered"); continue;
      }
      const err = releaseContract(o.by, x.mn, x.title);
      if (err){ if (!o.askAt) o.askAt = now; continue; }
      done("they came back");
    }
  }
  // ?contract from stock or a guest: their own farm contracts (seen live: livestock asked and were told it's staff-only)
  function myContractsText(mn){
    contractsLedger();
    const mine = L.contracts.filter(x => x.mn === mn && ["prepared","offered","signed","releasing"].includes(x.status));
    // (Dec 25, the suggestion box's #100: "it's hard to find where I could sign contract"; and the farm moved from BC+ to
    // its own Deed today, so an offer still sittin' in BC+ moves to their Deed once they're here with it: 10b2)
    const how = { prepared: "ready for staff to offer you", offered: "waitin' on you in BC+ (its menu › Contracts, then Accept). The farm uses The Farmhand's Deed now: no BC+ any more? Come to the farm with the Deed on and I'll move it there for you",
                  offeredDeed: "waitin' on you: type /deed deeds, read it, and press \"Sign it…\" if you want it",
                  signed: "signed", releasing: "bein' released" };
    if (!mine.length) return "📜 You haven't got a farm contract yet, sugar. A herdmaster or the proprietors offer one in person, and it turns up in your Deed "+
      "(type /deed deeds) for you to read and sign. Nothin' in it applies till you do. No Deed yet? The Companion's 🧩 Add-ons page installs it. Just ask staff if you'd like one.";
    return "📜 YOUR FARM CONTRACTS\n"+mine.map(x => "  • \""+x.title+"\" · "+how[x.status === "offered" && x.deed ? "offeredDeed" : x.status]+(x.deed ? " (a Deed)" : x.status === "signed" ? " (an old BC+ one, from before the Deed: it won't show in your Deed. Staff can let you out of it)" : "")+
      (x.status === "signed" && x.until ? " · "+Math.max(0, Math.round((x.until - Date.now())/3600000))+" h left" : "")).join("\n")+
      "\n\nStuck, or can't find it? Any of the staff can help. Staff can let you out of one any time too; just ask.";
  }
  function contractLine(x){
    const left = x.until ? Math.max(0, Math.round((x.until - Date.now())/3600000))+" h left" : (x.status === "signed" ? "permanent" : "");
    return plainName(x.mn)+" · \""+x.title+"\" · "+x.status+(left ? " · "+left : "")+(x.releaseOwed ? " · release waitin' for them" : x.queued && x.status === "prepared" ? " · goes out when they're back" : "");
  }

