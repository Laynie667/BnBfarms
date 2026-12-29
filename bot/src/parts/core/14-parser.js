  /* WHAT'S IN THIS FILE (14-parser.js)
     Readin' commands out of chat, whispers, beeps and /bot; which commands are public or staff-only;
     cooldowns (private commands wait their turn instead of bein' dropped).
  */
  /* ───────────── PARSER ───────────── */

  // how long someone waits between commands: panel clicks come quick, so they get a short gap
  const cooldownMs = (channel) => (channel === "companion" || channel === "local" ? CFG.COMPANION_COOLDOWN_S : CFG.USER_COOLDOWN_S) * 1000;
  function onCooldown(mn, cmd, channel){
    if ((commandOf(cmd) || {}).now) return false;   // safety never waits (01b-commands.js)
    const last = state.cooldowns.get(mn)||0;
    if (Date.now()-last < cooldownMs(channel)) return true;
    state.cooldowns.set(mn, Date.now());
    return false;
  }
  /* THE COMMAND QUEUE. A command that comes too soon after that person's last one waits its turn, in
     order, instead of vanishin'. Up to 10 wait per person (2 for room chat, so nobody floods the room);
     past that they're told to slow down. One runner handles everybody: a short timer, plus the heartbeat
     as a safety net, so a lost timer can never strand a command. Anything waitin' over 5 minutes is
     dropped as stale, and they're told. */
  function waitYourTurn(mn, raw, channel){
    state.cmdWaiting = state.cmdWaiting || new Map();
    const q = state.cmdWaiting.get(mn) || [];
    const cap = channel === "chat" ? 2 : 10;
    if (q.length >= cap){
      if (channel !== "chat") reply(mn, "Whoa there, sugar, that's a lot at once! I've got "+q.length+" of yours lined up already. Let me catch up, then send that one again.", channel);
      return;
    }
    q.push({ raw, channel, at: Date.now() }); state.cmdWaiting.set(mn, q);
    scheduleCommands();
  }
  function scheduleCommands(ms){
    if (state.cmdTimer) return;
    state.cmdTimer = later(() => { state.cmdTimer = null; runWaiting(); }, ms || 250);
  }
  function runWaiting(){
    const m = state.cmdWaiting; if (!m || !m.size) return;
    let more = false;
    for (const [mn, q] of m){
      if (!q.length){ m.delete(mn); continue; }
      const item = q[0];
      if (Date.now() - item.at > 5*60000){   // gone stale (the bot was busy or offline): say so
        q.shift(); more = more || q.length > 0;
        reply(mn, "Sorry, sugar, ?"+String(item.raw).slice(0,40)+" waited too long and I let it go. Send it again if you still need it.", item.channel);
        continue;
      }
      if (Date.now() - (state.cooldowns.get(mn)||0) < cooldownMs(item.channel)){ more = true; continue; }
      q.shift(); if (q.length) more = true; else m.delete(mn);
      handleCommand(mn, item.raw, item.channel, true);
    }
    if (more) scheduleCommands();
  }

  // Plain-English questions sent straight to the bot (whisper, beep, /bot).
  // Checked before bare-word commands, so "who are you?" no longer runs ?who.
  const NATURAL = [
    [/^(who|what) are you\b/,                                  "help"],
    [/\b(i'?m|im|i am|got) (stuck|wedged|trapped|caught)\b/,     "stuck"],
    [/\bwho('?s| is) (here|around|about|on duty)\b/,             "who"],
    [/\bwhat (keys|doors)\b|\bmy keys\b/,                       "keys"],
    [/\bwhere am i\b/,                                         "where"],
    [/\bmy (record|file|paperwork)\b/,                          "record"],
    [/\bhow do i (apply|join|sign up|stay)\b/,                  "apply"],
    [/\b(get|install|download|find) (the |your |a )?(companion|deed|dispensary|launcher|bc client|client|scripts?|add-?ons?|tampermonkey)\b|\bwhat (scripts|add-?ons) do i need\b/, "kit"],
    [/\b(house )?rules\b/,                                      "rules"],
    [/\bwhat opens\b/,                                          "doors"],
    [/\bwhat (animals|species)\b/,                              "species"],
    [/\b(i )?need (a hand|help|staff)\b|\bget (me )?(a )?staff\b/, "staff"],
    [/\bmy (herd|pack|pride|flock|stable|roster)\b/,             "herd"]
  ];
  // (Dec 28, seen live: "(how do I get a herd leader also how do I get fed?)" asked out loud, and nobody answered) a farm
  // question asked in the room, or whispered to me: I whisper back what to do, once in ten minutes for each question each
  const FARM_QUESTIONS = [
    [/\bherd ?leaders?\b|\b(get|join|find|be) (in(to)? )?(a |my )?(herd|pack|pride|flock|stable)\b/, "🐄 A herd leader is one of the staff who claims you for their herd. Ask staff to ?claim you (whisper me ?staff and I'll fetch one), and ?herd shows yours."],
    [/\b(get )?fed\b|\beat\b|\bfood\b|\bhungry\b|\bfeed\b|\bthirsty\b|\bdrink\b/, "🌾 Hungry? Stand on a trough spot and whisper me ?eat, or on a water spot and ?drink. ?needs on gives you a belly to keep full. Your Companion's needs bars have 🥣 Eat and 💧 Drink too, and a 🚶 button that walks you to the trough."],
    // (Dec 28, seen live: "How would I go about becoming staff?" whispered, and only the bare help came back)
    [/\b(becom(e|in'?g?)|be|join( the)?|work( as| here)?) (a |one of the |part of the )?(staff|farmhand|farm ?hand|handler|keeper|trainer|dairymaid|milkmaid|stable ?hand)s?\b/, "👢 Staff apply the same way as the stock: whisper me ?apply and answer \"staff\" (or \"both\") when it asks what you're here as. The proprietors look it over themselves."],
    [/\b(apply|sign up|join (the )?farm|become (live)?stock)\b/, "📝 Whisper me ?apply and I'll walk you through it, sugar."],
    // (Dec 28, seen live: "how does one get tied or presented like one of them?" asked out loud, and the room didn't know)
    [/\b(tied( up)?|presented|put on show|caught|trapped|collared|one of (them|those|the (cows|stock|animals|herd))|like (them|those ones|the (cows|stock|animals)))\b/, "🐮 Two ways in, sugar: whisper me ?apply to join the herd (the farm dresses, ties and shows off its own), or ?traps on and the farm's traps can catch you while you wander."],
    [/\b(stuck|wedged|can'?t (move|get (out|free|loose)))\b/, "🪢 Whisper me ?stuck and I'll get you loose. Your safeword always works too."],
    // (Dec 29, from the live-test ideas: more of what newcomers ask out loud)
    [/\b(get |be )?milk(ed)?\b|\bmilkin'?g?\b|\b(udders?|tits|teats|chest|boobs) (are |is |feel |feels |so )?(full|heavy|sore|achin'?g?|leakin'?g?)\b/, "🥛 Stand in a milkin' stall and it drains you a little at a time, or a staffer milks you by hand (whisper me ?staff). ?stats shows how full you are, and ?help barn has the rest."],
    [/\b(get |be )?(bred|knocked up|pregnant|impregnated|breedin'?g?)\b|\bbreed (me|with)\b/, "🐂 ?breedable on and ?fertile on, and then any stud can cover you (the traps and the glory stalls will too, if you let 'em). ?heat shows when you're likeliest to catch, and ?help breeding has the lot."],
    [/\blay(in'?g?)? (my |the |these |them |all |)?eggs\b|\b(get|push) (the |these |my )?eggs out\b/, "🥚 Carryin' a clutch? Go stand on the nest and whisper me ?lay. ?eggs shows what you're carryin'."],
    [/\b(get|break|wriggle|slip) (out|free|loose)\b|\bescape\b|\buntie (me|myself)\b|\bget (this|these|it|them) off( me)?\b/, "🪢 Caught in a trap? ?struggle has one go at slippin' it, anybody nearby can ?free you, and ?stuck fetches staff. Your safeword stops everything, every time."],
    [/\bcompanion\b|\bfarm ?panel\b|\b(the|that|this) panel\b/, "🌾 The Farmhand Companion is the farm's own add-on: your panel, your stats, your Deed contracts, and the farm's marks on your body. Whisper me ?kit and I'll hand you the links (in the BC Client, it's in the Add-ons list)."],
    [/\bribbons?\b/, "🎀 Ribbons are the farm's money. Quota days, traps, bets, chores and bein' good all earn 'em. ?ribbons shows your purse, and ?store spends it."],
    [/\b(turn|switch|get|put) (the )?traps?\b|\btraps? (on|off)\b|\bstop (the |these )?traps\b/, "🪤 ?traps on lets the farm's traps catch you as you wander, and ?traps off stops 'em. ?traps wild on is the hidden, harsher kind. Your safeword stops any trap cold."],
    [/\bhypno(tized|tised|sis|tize|tise)?\b|\btrance\b|\bgo under\b|\bvisors?\b/, "🌀 Your Companion's Livestock page has a \"Take me under now\" button, and ?hypno shows how the farm's trance is set for you. Ask staff about a visor: they're crafted."],
    [/\btrain(ed|in'?g?)?\b|\b(be|become) (a |an )?(drone|pony|pup|puppy|kitty|pet)\b/, "🎓 ?path shows the trainin' paths and how far along you are, and ?drone is for clockin' on as one of the farm's drones."],
    [/\bfish(in'?g?)?\b|\b(out of|from) the (pond|water)\b/, "🎣 When the thing in the pond has somebody, stand on the bank (three steps or closer) and ?fish <who>. It bites three times; two good reels lands them."],
  ];
  function farmQuestion(mn, text, channel){
    const t = String(text || "").toLowerCase();
    if (/^\s*[?!\/]/.test(t) || !/\b(how (do|can|does|would|should) (i|you|we|one|someone|somebody)|where (do|can) (i|you|we)|what do (i|you) do to|how to|what('?s| is| are| does| do) )\b/.test(t)) return false;
    if (channel !== "chat" && naturalCommand(text)) return false;   // (whispered "how do I apply": that one just runs ?apply)
    const hits = FARM_QUESTIONS.filter(([re]) => re.test(t)); if (!hits.length) return false;
    state.asked = state.asked || new Map();
    const fresh = hits.filter(h => Date.now() - (state.asked.get(mn+":"+FARM_QUESTIONS.indexOf(h)) || 0) > 600000);
    if (!fresh.length) return channel !== "chat";
    for (const h of fresh) state.asked.set(mn+":"+FARM_QUESTIONS.indexOf(h), Date.now());
    reply(mn, fresh.slice(0, 2).map(h => h[1]).join(" "), "whisper");
    return channel !== "chat";   // (in the room the line goes on as it would; whispered, that was the answer)
  }
  function naturalCommand(text){
    const low = String(text).toLowerCase().trim();
    if (!low.includes(" ")) return null;            // single words are commands already
    for (const [re, cmd] of NATURAL) if (re.test(low)) return { cmd, args:[], rest:"" };
    return null;
  }

  // the command they probably meant: a stray letter in front ("a-addons"), or one or two letters off ("adons")
  function nearestCommand(cmd, sender){
    const pool = commandWords(e => !e.staff).filter(c => !NURSERY_CMDS.includes(c) || !nurseryHidden(sender)).concat(isStaff(sender) ? commandWords(e => e.staff) : [], [...ADDON_CMDS].filter(([, x]) => addonVisible(x.addon, sender)).map(([w]) => w));   // (the nursery's words only for nursery folk)
    const strip = cmd.replace(/^[a-z][-.]/, "");
    if (strip !== cmd && pool.includes(strip)) return strip;
    if (cmd.length < 4) return null;
    const dist = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1] === b[j-1] ? 0 : 1));
      return d[a.length][b.length]; };
    let best = null, bd = 3;
    for (const c of pool){ const x = dist(cmd, c); if (x < bd){ bd = x; best = c; } }
    return bd <= (cmd.length >= 6 ? 2 : 1) ? best : null;
  }
  function parseCommand(raw, isWhisper, isBeep, noNatural){
    let text = String(raw).trim();
    if (!text) return null;
    // "/bot cert" typed into a beep (the game's /bot only works in the room): read it as "bot cert"
    if (/^\/(bot|farm|office)\b/i.test(text)) text = text.slice(1);
    const lower = text.toLowerCase();

    for (const wp of CFG.BOT_WORDS){
      if (lower === wp) return { cmd:"help", args:[], rest:"" };
      if (lower.startsWith(wp + " ")){
        text = text.slice(wp.length).trim();
        const parts = text.split(/\s+/);
        return { cmd: parts[0].toLowerCase().replace(/[,.!?]+$/,""), args: parts.slice(1), rest: parts.slice(1).join(" ") };
      }
    }

    // "*?rules": the emote star typed in front of a command (live, Oct 7: answered "I don't know ?*?rules")
    if (/^\*+\s*[?!.\-]/.test(text)) text = text.replace(/^\*+\s*/, "");
    // "(?contract show Nikto)", "(help claiming)": the game's out-of-character brackets around the whole thing
    // (live, Oct 8: answered "I don't know ?[?contract")
    { const m = text.match(/^\(\s*(.*?)\s*\)?$/); if (m && m[1]) text = m[1]; }
    if (CFG.PREFIXES.includes(text[0])){
      text = text.slice(1).trim();
      if (!text) return null;
      const low2 = text.toLowerCase();
      for (const wp of CFG.BOT_WORDS){
        if (low2.startsWith(wp + " ")) text = text.slice(wp.length).trim();
      }
      const parts = text.split(/\s+/);
      return { cmd: parts[0].toLowerCase().replace(/[,.!?]+$/,""), args: parts.slice(1), rest: parts.slice(1).join(" ") };
    }

    if (isWhisper || isBeep){
      const nat = noNatural ? null : naturalCommand(text);
      if (nat) return nat;
      const parts = text.split(/\s+/);
      return { cmd: parts[0].toLowerCase().replace(/[,.!?]+$/,""), args: parts.slice(1), rest: parts.slice(1).join(" ") };
    }
    return null;
  }


  // ?milk, ?edge and ?drain: stock can use them on other stock, with a yes first (stockPlay in 01b-commands.js; drain: Oct 29)
  function stockPlayOk(by, t){
    const r = rec(t); if ((r && r.freeuse) || droneExtra(t, "free")) return true;   // (a free-use drone on shift too, 11f-drone-shift.js)
    state.playOk = state.playOk || new Map();
    const u = state.playOk.get(t+":"+by); return !!(u && u > Date.now());
  }

  function parseRoles(args){
    const out=[];
    for (const a of args){
      switch (String(a).toLowerCase()){
        case "livestock": case "stock": out.push(ROLE.LIVESTOCK); break;
        case "guest": out.push(ROLE.GUEST); break;
        case "luxury": case "luxuryguest": out.push(ROLE.LUXURY); break;
        case "farmhand": out.push(ROLE.FARMHAND); break;
        case "mandated": case "mandatedfarmhand": out.push(ROLE.MANDATED); break;
        case "herdmaster": out.push(ROLE.HERDMASTER); break;
        case "gloryhole": out.push(ROLE.GLORYHOLE); break;
      }
    }
    return out;
  }

  // staffView: staff, or the record holder reading their own file
  // (staff notes stay staff-only either way)
  function recordText(mn, staffView, notesView){
    const r = rec(mn);
    if (!r) return plainName(mn)+" ain't on the books yet, sugar. Say ?apply to get started.";
    let o = "🌾 FARM RECORD — "+(r.name||plainName(mn))+" ("+mn+")\n";
    o += "\nStanding:  "+roleString(mn);
    o += "\nKeys:      "+keyString(mn);
    if (tierOf(mn)) o += "\nTier:      "+tierName(tierOf(mn));
    if (r.species)  o += "\nAnimal:    "+r.species;
    if (r.brand)    o += "\nBrand:     "+r.brand.mark+" (put there by "+plainName(r.brand.by)+")";
    if (r.stayType) o += "\nStay:      "+r.stayType;
    if ((r.herds||[]).length) o += "\nBelongs to: "+herdsLine(mn);
    if (canHoldHerd(mn)) o += "\nKeeps:     a "+herdWord(mn)+" of "+herdMembers(mn).length+"/"+herdCap(mn);
    if (r.pastureLock) o += "\nPasture:   🔒 kept out by "+plainName(r.pastureLock.by)+" — can't go on duty";
    if (isMandated(mn)) o += "\nOn call:   🔗 mandated — can't opt out";
    else if (r.forced)  o += "\nOn call:   🔗 yes — office can summon";
    o += "\nContract:  "+(r.contractSigned?"signed ✅":"not yet ⚠️");
    o += "\nOn books:  "+new Date(r.registeredAt).toLocaleDateString();
    if (r.limits) o += "\n\n🔴 Hard limits:\n"+r.limits;
    if (staffView && r.triggers)  o += "\n\n⚠️ Triggers (you and staff only):\n"+r.triggers;
    if (staffView && r.aftercare) o += "\n\n🤍 Aftercare:\n"+r.aftercare;
    if (notesView && r.notes)     o += "\n\n📝 Staff notes:\n"+r.notes;
    // what they're holdin' right now (a mouthful ends up in the stomach)
    if (staffView && r.prod && r.prod.held){
      const p = prodOf(mn), cap = capacity(mn), held = heldTotal(p);
      const parts = HOLES.filter(h => h !== "vulva" || hasVulva(mn) || (p.held.vulva||0) > 0)
                         .map(h => ({ vulva:"Pussy", butt:"Ass", mouth:"Swallowed" })[h]+" "+ml(p.held[h]||0));
      o += "\n\n🫙 Holding: "+parts.join(" · ")+" ("+Math.round(100*held/Math.max(1, cap))+"% full)";
    }
    // the application they filled in, kept when they were approved (staff, and they themselves)
    if (staffView && r.application) o += "\n\n"+applicationText(r.application, true);
    // not approved yet: the one still waitin' in the queue
    else if (staffView){ const q = (L.applications || []).filter(a => a.mn === mn).pop(); if (q) o += "\n\n⏳ Still in the queue\n"+applicationText(q, false); }
    return o;
  }

  function whoText(){
    const here = (W.ChatRoomCharacter||[]).map(c=>c.MemberNumber).filter(m=>m!==CFG.BOT_MEMBER);
    const staffHere=[], stockHere=[], guestsHere=[], otherHere=[];
    for (const m of here){
      if (isStaff(m) && onDuty(m)) staffHere.push(m);
      else if (hasRole(m,ROLE.LIVESTOCK) || (rec(m) && !onDuty(m))) stockHere.push(m);
      else if (hasRole(m,ROLE.GUEST)||hasRole(m,ROLE.LUXURY)) guestsHere.push(m);
      else otherHere.push(m);
    }
    let o = "🌾 WHO'S ABOUT\n";
    o += "\n👷 Staff on duty: "+(staffHere.length?staffHere.map(plainName).join(", "):"none");
    const offProps = CFG.PROPRIETORS.filter(p=>rec(p)&&rec(p).onDuty===false);
    if (offProps.length){
      const holder = offProps.map(p=>herdLeaderOf(p)).find(h=>h);
      let line = null;
      if (holder && rec(holder) && (rec(holder).cover||[]).length){
        const pool = rec(holder).cover;
        line = pool[Math.floor(Math.random()*pool.length)];
      }
      o += "\n   "+(line||"The proprietors are out grazin' in the pasture. Might be a while, hon!");
    }
    const extra = m => titleTag(m)+vanityTag(m)+(paintedText(m) ? " 💦" : "")+(tallyOn(m) && tallyToday(m) ? " ✏️"+tallyToday(m) : "");
    o += "\n\n🐄 Stock: "+(stockHere.length?stockHere.map(m=>plainName(m)+brandTag(m)+extra(m)).join(", "):"none about right now");
    if (guestsHere.length) o += "\n🏡 Guests: "+guestsHere.map(plainName).join(", ");
    if (otherHere.length)  o += "\n👤 Visitors: "+otherHere.map(plainName).join(", ");
    const oncall = forcedStaff().filter(m=>!charFor(m));
    if (oncall.length) o += "\n\n🔗 On call, away: "+oncall.length+" — ?summon to fetch 'em, sugar";
    return o;
  }

