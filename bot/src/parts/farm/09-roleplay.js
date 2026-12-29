  /* WHAT'S IN THIS FILE (09-roleplay.js)
     Readin' the room: roleplay words in chat and emotes (cum words, belly touches), the game's own
     actions (penetrate, suckle, rub, inject), shots and what they do, stats text.
  */
  /* ── ROLEPLAY TRIGGERS ──
     Breedin': while a stud has a ?breed scene open, sayin' cum in their own chat or
     emotes fills the scene's hole (whoever they name, or the first partner).
     Nursin': an emote about suckin', drinkin' or nursin' from nipples, breasts or
     milk drains the milker a little at a time. Both only touch folks who opted in. */
  // who from the list is mentioned: full name, nickname, or just their first name
  // One word of somebody's name is enough to mean them ("Mira" for "BnB Cow Mira"), but not the words lots of
  // farm names share. Seen live: "BnB Cow Mira comes apart" went to BnB CuntBitch and BnB Dog Nikto too, and
  // every line with "the" in it went to Eve the Kitt, as whispers that looked meant for them.
  const NAME_FILLER = new Set(("the and of for with bnb b&b farm farms miss mister mistress master lady lord sir madam " +
    "little big good bad pet doll thing princess queen king girl boy babe baby " +
    "cow cows bull heifer pony horse mare stallion dog pup puppy doggy pig piglet sow cat kitty kitten kitt bunny rabbit " +
    "goat sheep ewe fox vixen wolf deer doe goblin hucow slave toy rat dragon drake").split(" "));
  function namedIn(text, list){
    const low = " "+text.toLowerCase().replace(/[^a-z0-9'\s]/g," ")+" ";
    const has = w => w.length > 1 && (low.includes(" "+w+" ") || low.includes(" "+w+"'s "));
    return list.find(mn => low.includes(" "+mn+" ") ||
      namesOf(mn).some(n => has(n) || n.split(/\s+/).some(w => w.length > 2 && !NAME_FILLER.has(w) && has(w))));
  }
  // the hole the stud's own words name ("cums deep in her ass"); both, for a double cock
  function holeFromRP(text, stud, t){
    const low = String(text).toLowerCase(), found = [];
    if (/\b(pussy|cunt|vulva|womb|vagina|slit|cervix)\b/.test(low) && hasVulva(t)) found.push("vulva");
    if (/\b(ass|asshole|butthole|butt|anus|rear|backdoor|bowels|rump)\b/.test(low)) found.push("butt");
    if (/\b(mouth|throat|tongue|gullet|lips)\b/.test(low)) found.push("mouth");
    if (!found.length) return null;
    if (found.length >= 2 && found.includes("vulva") && found.includes("butt") && makesSemen(stud) && typeInfo(stud).double) return ["vulva","butt"];
    return [found[0]];
  }
  // "*rubs against Laynie's belly", "*presses close to Moo and feels her tummy": a belly touch in words
  const BELLY_WORDS = /\b(belly|bellies|tummy|tum|stomach|womb|bump|baby bump)\b/i;
  const TOUCH_WORDS = /\b(rub\w*|stroke\w*|strok\w*|touch\w*|press\w*|pat\w*|pet\w*|caress\w*|feel\w*|felt|kiss\w*|nuzzl\w*|cuddl\w*|hug\w*|rest\w*|lay\w*|lean\w*|grind\w*|cradl\w*|hold\w*|massag\w*)\b/i;
  function bellyTouchFromRP(sender, text){
    if (!BELLY_WORDS.test(text) || !TOUCH_WORDS.test(text)) return;
    const others = (W.ChatRoomCharacter||[]).map(c => c.MemberNumber).filter(m => m !== sender && m !== CFG.BOT_MEMBER);
    const t = namedIn(text, others);
    if (t) bellyRub(sender, t);
  }
  function onRoleplay(sender, text, type){
    if (!text || /^[?!.\-\/]/.test(text.trim())) return;          // commands aren't roleplay
    try { potionHeard(sender, text, type); } catch(e){ warn("echo:", e); }   // Echo Elixir
    try { trapHeard(sender, text); } catch(e){ warn("mirror box:", e); }      // the mirror box wants its line said (10u4)
    try { parasiteHeard(sender, text); } catch(e){ warn("parasite beg:", e); }   // a Tyrant that wanted them beggin' (10v2)
    const now = Date.now();
    if (type === "Emote") { try { bellyTouchFromRP(sender, text); } catch(e){ warn("belly rp:", e); } }
    // breedin'
    const sc = state.scenes.get(sender);
    if (sc && now - (sc.lastSeen||sc.at) > CFG.SCENE_IDLE_MIN*60000){ state.scenes.delete(sender); }
    else if (sc){
      sc.lastSeen = now;
      const hit = CFG.RP_CUM_WORDS.test(text);
      log("RP scene", sender, type, hit ? "cum word ✓" : "no cum word", JSON.stringify(text.slice(0,60)));
      if (hit){
        const wait = sceneCooldown(sender) - Math.floor((now - (sc.lastCum||0))/1000);
        const t = namedIn(text, sc.with) || sc.with[0];
        if (wait > 0){
          if (!sc.toldWait || now - sc.toldWait > 20000){ sc.toldWait = now; whisper(sender, "⏳ Easy, sugar! You just filled 'em. Give it "+wait+" more seconds before the next load."); }
        } else if (t){
          sc.lastCum = now;
          // "deep in her ass" fills; "all over her face" paints; "on her back" with a hole named still fills
          const inside = /\b(in|inside|into|deep|up)\s+(?:(?:her|his|their|its|[a-z]+'s)\s+)?(?:\w+\s+)?(pussy|cunt|vulva|womb|vagina|slit|ass|asshole|butthole|butt|anus|mouth|throat|gullet)\b/i.test(text);
          const pm = !inside && text.match(PAINT_RX);
          if (pm) paint(sender, t, pm[1], msg => whisper(sender, msg));
          else cumInto(sender, t, holeFromRP(text, sender, t) || holesFrom(sc.hole) || ["vulva"], msg => whisper(sender, msg), true,
                       { rough: CFG.RP_ROUGH.test(text), gentle: !CFG.RP_ROUGH.test(text) && CFG.RP_GENTLE.test(text) });
        }
      }
    }
    // praise and degradation: staff talkin' to stock that opted in
    if (isStaff(sender)){
      const isPraise = CFG.RP_PRAISE.test(text), isDeg = !isPraise && CFG.RP_DEGRADE.test(text);
      if (isPraise || isDeg){
        const key = isPraise ? "praiseMe" : "degradeMe";
        const here = (W.ChatRoomCharacter||[]).map(c => c.MemberNumber).filter(m => m !== sender && m !== CFG.BOT_MEMBER && rec(m) && rec(m)[key]);
        const t = namedIn(text, here);
        if (t) praiseOrDegrade(sender, t, isPraise, text);
      }
    }
    // nursin'
    if (type === "Emote" && CFG.RP_NURSE_WORDS.test(text) && CFG.RP_NURSE_PARTS.test(text)){
      const here = (W.ChatRoomCharacter||[]).map(c => c.MemberNumber).filter(m => m !== sender && m !== CFG.BOT_MEMBER);
      const other = namedIn(text, here);
      const low = text.toLowerCase(), on = n => n && namesOf(n).some(x => low.includes(x+"'s") || low.includes(x.split(/\s+/)[0]+"'s"));
      // "drinks from Bessie's teat" → Bessie; "lets Daisy suckle" → the sender
      let milker = on(other) ? other : (rec(sender) && makesMilk(sender)) ? sender : other;
      if (!milker || !rec(milker) || !makesMilk(milker)) return;
      nurse(milker, milker === sender ? other : sender);
    }
  }
  // a let-down with nobody drinkin' (leeches, a pump that isn't the farm's), and somebody drinkin' it straight from them.
  // %m the milker, %d the drinker, %v how much, %t how it tastes ("rich, sweet and creamy", "thick, sweet cream that coats the tongue")
  const NURSE_LET = [
    "%m lets down %v of warm milk, %t.",
    "Warm milk lets down from %m in a slow rush, %v of it. It's %t.",
    "%m's teats ease and run: %v of warm milk, %t.",
    "%m sighs as the milk comes, %v all told. It's %t.",
    "%m drips, then runs, then pours: %v of warm milk, %t.",
    "Another let-down from %m, %v of it, and it's %t.",
  ];
  const NURSE_DRINK = [
    "%d drinks %v warm milk right from %m. It's %t.",
    "%d latches onto %m and drinks %v straight from the teat. It's %t.",
    "%d suckles %v from %m, slow and greedy. It's %t.",
    "%d nurses at %m till %v's gone down their throat. It's %t.",
    "%m lets %d drink their fill: %v, warm from the teat, %t.",
    "%d's mouth works at %m's teat and %v goes down, %t.",
  ];
  // someone drinks from the milker: a little at a time over a few seconds
  function nurse(milker, drinker){
    parasiteNurse(milker, drinker);   // it passes in milk (10v2-parasite-more.js)
    try { symbioteNurse(milker, drinker); } catch(e){ warn("symbiote nurse:", e); }   // milk moss spores (10v5-symbiote-spread.js)
    if (missing(milker, drinker)) return false;
    const p = prodOf(milker), now = Date.now();
    if (now - (p.lastNursed||0) < CFG.NURSE_COOLDOWN_S*1000 || p.milk < 1) return false;
    if (milkDenied(milker)){
      if (now - (p.capSaid||0) > 120000){ p.capSaid = now; emote("🚫 "+(drinker ? plainName(drinker)+" suckles and suckles, but" : "")+" not a drop comes out of "+plainName(milker)+". Those teats are capped, and full to achin'."); }
      return false;
    }
    p.lastNursed = now;
    const steps = 5, each = CFG.NURSE_ML/steps;
    let got = 0, n = 0;
    const tick = () => {
      got += drainMilk(milker, each, true);
      if (++n < steps && prodOf(milker).milk >= 1) return later(tick, CFG.NURSE_SECONDS*1000/steps);
      saveLedger(); audit(drinker||milker, "NURSE", milker+" "+Math.round(got));
      const taste = { "A+":"thick, sweet cream that coats the tongue", "A":"rich, sweet and creamy", "B":"smooth and creamy", "C":"a little thin, but sweet enough", "D":"thin and watery, poor thing" }[milkGrade(milker)] || "warm and sweet";
      // (Dec 28) a few ways to say it: leeches and nursin' come round often, and one fixed line read the same every time
      if (got >= 1) emote("🍼 "+pickFresh(drinker ? "nurse:drink" : "nurse:let", drinker ? NURSE_DRINK : NURSE_LET)
        .replace(/%d/g, drinker ? plainName(drinker) : "").replace(/%m/g, plainName(milker)).replace(/%v/g, ml(got)).replace(/%t/g, taste));
      if (got >= 1){
        const pm = prodOf(milker), wk = weekKey();
        if (!pm.nursed || pm.nursed.week !== wk) pm.nursed = { week:wk, n:0 };
        pm.nursed.n++;
      }
      if (got >= 1 && drinker) try { hookedDose(drinker, milker, got, "milk"); } catch(e){ warn("hooked:", e); }   // a taste for their milk (10y2f-hooked.js)
      if (got >= 1 && drinker) addonsEmit("nurse", milker, drinker, got, milkGrade(milker));   // milk-drunk etc. (add-ons)
      if (got >= 1 && drinker && rec(drinker)){
        const pd = prodOf(drinker), dk = dayKey();
        if (!pd.drank || pd.drank.day !== dk) pd.drank = { day:dk, ml:0, said:false };
        pd.drank.ml += got;
        if (pd.drank.ml >= CFG.MILK_DRUNK_ML && !pd.drank.said){
          pd.drank.said = true;
          emote("😴 "+plainName(drinker)+" is plumb milk-drunk, belly full of warm cream, eyes gone heavy and soft. They'd let anybody lead 'em anywhere right now.");
        }
      }
    };
    tick();
    return true;
  }

  /* BC ACTIVITY TRIGGERS (the right-click actions)
     When a stud uses Penetrate (slow or fast) on someone's vulva, butt or mouth, I open
     (or switch) their breedin' scene to that hole, same as ?breed. Then cum words fill it.
     When someone rides a stud's penis with their pussy or ass (LSCG), same thing the other way.
     When someone sucks or nibbles a milker's nipples, I drain a little milk, like a nursing emote. */
  function onBodyActivity(act, focus, src, tgt, toy){
    parasiteKiss(act, focus, src, tgt);   // a kiss on the mouth can pass the parasite on (10v-parasite.js)
    try { symbioteTouch(act, focus, src, tgt); } catch(e){ warn("symbiote touch:", e); }   // livin' latex flows across (10v5-symbiote-spread.js)
    if (!src || !tgt || src === tgt) return;
    let stud = null, bred = null, hole = null;
    if (/^penetrate(slow|fast)$/i.test(act) && ["ItemVulva","ItemButt","ItemMouth"].includes(focus)){
      stud = src; bred = tgt; hole = { ItemVulva:"vulva", ItemButt:"butt", ItemMouth:"mouth" }[focus];
    } else if (/^fuckwith(pussy|ass)$/i.test(act) && focus === "ItemPenis"){
      stud = tgt; bred = src; hole = /pussy/i.test(act) ? "vulva" : "butt";
    } else if (/^(caress|rub|massage|kiss|gaggedkiss|lick|pet|pat|nuzzle|cuddle|grope|tickle|scratch|hug|press|rest)/i.test(act) && ["ItemTorso","ItemTorso2","ItemPelvis"].includes(focus)){
      bellyRub(src, tgt); return;
    } else if (/^(suck|suckle|nibble|nurse|drink)/i.test(act) && (focus === "ItemNipples" || focus === "ItemBreast")){
      if (rec(tgt) && makesMilk(tgt)) nurse(tgt, src);
      return;
    } else return;
    // a strap-on loaded with its crafter's seed (Nov 23): the wearer's in them, and the crafter's seed goes in at the edge
    if (stud === src && toy && toy.AssetName && strapSeen(src, bred, hole, toy.AssetName, toy.GroupName)) return;
    if (!rec(stud) || !makesSemen(stud)) return;
    const rb = rec(bred);
    if (!rb || !rb.breedable || limitBlocks(bred)) return;
    if (hole === "vulva" && !hasVulva(bred)) return;
    if (bred === src) okBreed(stud, bred);                     // they climbed on: that's a yes
    else if (!breedConsent(stud, bred)){ askBreed(stud, bred, hole); return; }
    seePenis(stud);
    const sc = state.scenes.get(stud), now = Date.now();
    if (sc && sc.hole === hole && sc.with.includes(bred)){ sc.lastSeen = now; return; }   // already set up: stay quiet
    if (sc){
      sc.with = [bred].concat(sc.with.filter(x => x !== bred)); sc.hole = hole; sc.lastSeen = now;
    } else {
      state.scenes.set(stud, { with: [bred], hole, at: now, by: stud, lastCum: 0, lastSeen: now, fromActivity: true });
    }
    const where = hole === "mouth" ? "throat" : hole;
    emote("🐂 "+plainName(stud)+" is in "+plainName(bred)+"'s "+where+" now. The farm girl marks it in the stud book.");
    state.tipped = state.tipped || new Set();
    if (!state.tipped.has(stud)){ state.tipped.add(stud); whisper(stud, "🐂 Tip, sugar: when you cum in there, for real or in your chat or emotes (say cum), I'll fill them up. ?breed stop ends the scene."); }
  }


  // what everybody sees when a shot kicks in (%t = them, %s = the new size)
  const SHOT_LINES = {
    "udder+":  ["{t}%t's breasts swell and strain, heavier with every heartbeat, till they settle at %s.",
                "{t}%t gasps as their chest fills out, nipples stiffening while those tits plump up to %s.",
                "{nt}%t's chest goes hot and tight, the nipples puffin' up fat and sore while it fills out soft and heavy: %s now.",
                "{nt}%t groans as their flat chest swells into a pair of soft little mounds, nipples standin' proud: %s."],
    "udder-":  ["{t}%t's breasts tingle and draw in, perkier and lighter, down to %s.",
                "A cool ache, and %t's chest shrinks back to %s.",
                "{t}%t gasps as the weight lifts off their chest: those tits draw in high and tight, down to %s.",
                "{t}A prickly chill runs through %t's breasts, and they settle smaller and perkier: %s now.",
                "{t}%t's top suddenly hangs loose. Those tits have slimmed right down to %s.",
                "{nt}%t's chest goes cool and tight, the swell easin' back down to %s.",
                "%t lets out a long breath as their chest lightens, a size smaller and a lot easier to carry: %s."],
    "testes+": ["%t's balls throb and drop heavier, fat and churnin' (%s now). Somebody's gonna make bigger loads.",
                "%t groans as their sack tightens, then swells, heavy and churnin': %s."],
    "testes-": ["%t's balls draw up tight and shrink down to %s.",
                "A cold tingle, and %t's sack shrinks down to %s.",
                "%t shivers as their heavy sack draws up and lightens, down to %s.",
                "A cold little ache, and %t's balls settle smaller: %s. Lighter loads from here on.",
                "%t's balls tighten and tuck up close, smaller and snugger: %s now."],
    "penis+":  ["%t's cock thickens and lengthens, throbbin' with every pulse, till it hangs at %s.",
                "%t whimpers as their shaft swells, vein by vein, out to %s."],
    "penis-":  ["%t's cock tingles and shrinks, smaller and softer, down to %s.",
                "With a little shiver %t's shaft draws in to %s.",
                "A cool shiver runs down %t's shaft, and it settles a size smaller: %s now.",
                "%t watches their cock draw back in, inch by inch, till it settles at %s.",
                "%t's cock goes soft and tingly and comes back smaller: %s."],
    "knot+":   ["%t's knot swells fatter at the base, heavy and aching to lock into somebody: %s now."],
    "knot-":   ["%t's knot goes soft and shrinks down to %s.",
                "The fat swell at the base of %t's cock eases down to %s.",
                "%t's knot tingles and slims: %s now. It still ties, just not so tight."],
    "vulva+":  ["%t's pussy goes hot and slick as it loosens and opens up: %s now.",
                "%t squirms as their pussy relaxes and spreads, wetter and %s."],
    "vulva-":  ["%t's pussy clenches and tightens right up: %s again.",
                "%t gasps as their pussy draws in snug and tight: %s now.",
                "A tingle, a clench, and %t's pussy is %s again, like nobody ever stretched it.",
                "%t squirms as everything down there tightens back up: %s."],
    "butt+":   ["%t's ass loosens and opens, achin' to be filled: %s now.",
                "%t's hole relaxes and gapes a little wider, %s and ready."],
    "butt-":   ["%t's ass clenches up nice and tight: %s again.",
                "%t's hole draws in snug, the stretch easin' right out of it: %s.",
                "%t clenches, gasps, and their ass tightens back up: %s now."],
    "throat+": ["%t's throat relaxes and the gag reflex just melts away: %s now. Open wide, sugar.",
                "%t swallows, and swallows again, and the gag just isn't there any more: %s now.",
                "%t's throat goes slack and easy, open all the way down: %s."],
    "throat-": ["%t's throat tightens back up, gaggy as ever: %s.",
                "%t swallows hard as their throat closes up and the gag comes back: %s.",
                "%t coughs, and their throat goes snug again: %s. Takin' it deep is gonna be work again."],
    lactation: ["{t}%t's nipples tingle and bead with milk, breasts goin' heavy and achy to be milked.",
                "%t's nipples prickle and swell, and a bead of milk wells up on each. They'll be wantin' the pump soon.",
                "{t}%t's tits swell full and tight with milk, heavy enough to sway. The pump's gonna love 'em.",
                "{nt}%t's chest goes warm and tight, and their nipples puff up hard. A bead of milk wells on each one, flat chest or not.",
                "Warm prickles run out from %t's nipples, and in a minute they're wet. Milk's comin' in, sugar."],
    virility:  ["{c}%t's balls churn and swell with fresh seed. Somebody's gonna be a fountain for a day.",
                "{c}%t's balls draw up heavy and full, achin' already. Every load for a day comes out double.",
                "{c}A hot rush goes straight to %t's balls, and their cock gives a hard twitch. There's a lot more seed in there now.",
                "{c}%t's cock jumps and drips, and their sack swells fat and heavy. Somebody's gonna be messy for a day.",
                "{nc}The shot goes in warm and finds nothin' to work on: no balls on %t to fill. Somebody spent good ribbons on that."],
    fertility: ["{v}A warm, needy flush spreads through %t's belly. That womb is ripe and waitin'.",
                "{nv}A warm, needy flush spreads low in %t's belly. Whatever the farm's done in there, it's ripe and waitin' now.",
                "{v}%t's belly goes warm and heavy, and their pussy throbs once. Ripe as summer fruit, sugar.",
                "{nv}A low, needy warmth settles in %t. If anything in there can take, it's takin' now."],
    contraceptive: ["%t gets a cool little shiver. Nothin's takin' root in there for a couple of days.",
                "{v}A cool little shiver settles low in %t. That womb's shut for business for a couple of days.",
                "%t feels a cold tingle spread through their belly. Nothin's catchin' in there for two days, however full they get."],
    capacity:  ["%t's belly goes warm and stretchy, ready to hold even more.",
                "%t's belly loosens and stretches, warm and roomy. There's space for a good deal more in there now.",
                "A slow, deep stretch, low down: %t can hold more than they could, for good."],
    captemp:   ["%t's belly goes loose and warm and roomy, like it's been let out a notch. For an hour, anyway.",
                "The tonic hits, and %t's belly softens and stretches. There's room for a whole lot more in there, for now.",
                "%t feels their middle give, slow and stretchy. It won't last, so whatever goes in had best go in quick."],
    reducing:  ["%t's belly draws in tight, and anything extra comes spillin' out.",
                "%t's belly tightens up snug. It holds less from now on, and what doesn't fit trickles out.",
                "A cool cramp, and %t's belly draws in small and firm: less room in there for good."],
    suppressant: ["%t's heat breaks like a fever. They sag, flushed and finally calm.",
                "The heat drains out of %t like water out of a trough. They blink, cool and clear-headed, and a little disappointed.",
                "%t's flush fades and the ache lets go. The heat's broken, for now."],
    "knot+new":["A fat knot swells up at the base of %t's cock, throbbin' and ready to tie somebody down.",
                "%t's cock thickens at the root, and a knot swells up there, round and hard. Somebody's gettin' tied.",
                "A fat bulb fills out at the base of %t's cock, hot and tight. Next time they breed, they're stayin' put."],
    "knot-new":["%t's knot shrinks away to nothin'. No more tyin' anybody down.",
                "The swell at the base of %t's cock softens and goes. No more knot, no more stayin' put."],
    "type:canine":  ["%t's cock reshapes, tapered and red with a thick canine knot at the base.",
                     "%t's cock goes slick and red and tapers to a point, and a knot swells at the root like a hound's."],
    "type:equine":  ["%t's cock swells long and heavy, the head flaring wide like a stallion's.",
                     "%t's cock drops long and heavy, mottled and thick, with a broad flared head."],
    "type:feline":  ["Little barbs prickle up along %t's cock. That's gonna be felt on the way out.",
                     "%t's cock slims a little and sprouts soft barbs round the head. Pullin' out's gonna be felt."],
    "type:draconic":["Thick ridges rise along %t's cock, hard and scaled and wicked.",
                     "Scales and ridges rise along %t's cock, and it thickens in hard, knobbly rings."],
    "type:double":  ["%t's cock splits into two, both throbbin' and ready to fill two holes at once.",
                     "Somethin' twists and splits, and %t's got two cocks now, stacked and throbbin'."],
    "type:human":   ["%t's cock settles back into a plain human shape.",
                     "The shape drains out of %t's cock and it settles back to plain and human."]
  };
  function shotLine(key, t, part){
    const k = key === "knot+" ? "knot+new" : key === "knot-" ? "knot-new" : key;
    const L0 = SHOT_LINES[k]; if (!L0) return "";
    const sz = part ? (part === "udder" ? CFG.SIZES.udder.cups[udderLevel(t)-1]+" cup, "+CFG.SIZES.udder.names[udderLevel(t)-1]
                      : CFG.SIZES[part].inches ? sizeOf(t,part)+" inches" : sizeWord(part, sizeOf(t,part))+" "+sizeOf(t,part)+"/"+CFG.SIZES[part].max) : "";
    // (fitted to their body: a male cow given udder growth was told his "breasts swell". The voice sweep, Oct 14.)
    return bodyWords(t, pickFor(t, "shot:"+k, L0)).replace(/%t/g, plainName(t)).replace(/%s/g, sz);
  }

  // An "Inject" activity on someone: read the injector's crafted keywords.
  function onActivity(data){
    let meta = null;
    try {
      if (typeof W.ChatRoomMessageRunExtractors === "function")
        meta = W.ChatRoomMessageRunExtractors(data, charFor(data.Sender) || W.Player).metadata;
    } catch(e){}
    const dict = Array.isArray(data.Dictionary) ? data.Dictionary : [];
    const pick = k => { const e = dict.find(d => d && d[k] !== undefined); return e ? e[k] : undefined; };
    const act = pick("ActivityName") || (meta && meta.ActivityName) ||
                (String(data.Content||"").match(/-([A-Za-z]+)$/)||[])[1];
    if (act !== "Inject"){
      let src = pick("SourceCharacter"), tgt = pick("TargetCharacter");
      if (typeof src !== "number") src = data.Sender;
      if (typeof tgt !== "number"){ const old = dict.find(d => d && d.Tag === "TargetCharacter"); tgt = old && old.MemberNumber; }
      const focus = pick("FocusGroupName") || (String(data.Content||"").split("-")[1]);
      const toy = dict.find(d => d && d.Tag === "ActivityAsset") || null;   // what they did it with (a strap-on, a dildo…)
      try { onBodyActivity(String(act||""), focus, src, tgt, toy); } catch(e){ warn("body activity:", e); }
      try { shotTouch(tgt, src); } catch(e){ warn("hair trigger:", e); }   // a hair-trigger shot (10ur-shots-more.js)
      try { dpStroke(String(act||""), focus, src, tgt); } catch(e){ warn("drone stroke:", e); }   // a stroke a drone's countin' (11h-drone-path.js)
      return;
    }
    // BC puts the target in the dictionary as { TargetCharacter: <member number> }
    // (older style: { Tag:"TargetCharacter", MemberNumber })
    let target = pick("TargetCharacter");
    if (typeof target !== "number"){
      const old = dict.find(d => d && d.Tag === "TargetCharacter");
      target = (old && old.MemberNumber) || (meta && meta.TargetMemberNumber) || data.Sender;
    }
    const giver = charFor(data.Sender);
    const tool = giver && (giver.Appearance||[]).find(it => it && it.Asset && it.Asset.Group && it.Asset.Group.Name === "ItemHandheld");
    const raw = craftText(tool), text = dispStrip(target, raw);   // (their Dispensary's own doses are its to give: 10ur2-dispensary.js)
    const tags = tagsIn(text), sizeTags = sizeTagsIn(text), ptags = penisTagsIn(text);
    L.shotLog = (L.shotLog||[]).concat({ t:Date.now(), by:data.Sender, to:target,
                  item: tool ? ((tool.Craft && tool.Craft.Name) || tool.Asset.Name) : "(nothing in hand)",
                  tags: Array.from(tags).concat(sizeTags.map(([k,d]) => k+(d>0?" up":" down"))) }).slice(-15);
    dbg("INJECT", data.Sender, "→", target, "item:", text || "(no crafted item)", "tags:", Array.from(tags).join(",") || "none");
    if (!tags.size && !sizeTags.length && !ptags.type && !ptags.knot && !kryptoHit(target, text)){ saveLedger(); try { shotUnread(data.Sender, tool, raw, target); } catch(e){} return; }   // a plain injector: LSCG's business, not ours (10ur-shots-more.js says so when it looked like a farm shot)
    applyShot(target, data.Sender, text);
  }
  const stackWord = lv => lv <= 1 ? "doubled" : lv === 2 ? "tripled" : "runnin' "+(lv + 1)+" times over";
  // one dose of whatever a crafted item's words say. by: who gave it (the bot, for a trap or a toy that doses on its own)
  // how: nothin' for a needle in the hand, or { open: the line that opens the emote, from: "the auto-injector's dose", heatH }
  function applyShot(target, by, text, how){
    text = dispStrip(target, text);   // (one door per dose: 10ur2-dispensary.js)
    const tags = tagsIn(text), sizeTags = sizeTagsIn(text), ptags = penisTagsIn(text), krypto = kryptoHit(target, text);
    const x = shotTimes(text) * (kryptoNow(target) ? 2 : 1);   // a proprietor down to stock takes every shot double (10ur-shots-more.js)
    if (!tags.size && !sizeTags.length && !ptags.type && !ptags.knot && !krypto) return false;
    if (littleNow(target)){ if (by !== CFG.BOT_MEMBER) tell(by, "💉 "+plainName(target)+" isn't available for that right now, sugar."); return false; }   // little space (10up2-nursery.js)
    const r = rec(target);
    if (!r){ saveLedger(); if (by !== CFG.BOT_MEMBER) tell(by, "💉 That shot didn't take with me, hon: "+plainName(target)+" isn't on the farm books yet."); return false; }
    const p = prodOf(target), now = Date.now(), H = 3600000, done = [];
    const fx0 = [];
    if (tags.has("lactation"))   { { const lv = addBoost(p, "milk", 24*H, x); done.push("milk "+stackWord(lv)+" for a day"); }; fx0.push("lactation"); }
    if (tags.has("virility"))    { { const lv = addBoost(p, "semen", 24*H, x); done.push("semen "+stackWord(lv)+" for a day"); }; fx0.push("virility"); }
    if (tags.has("fertility"))   { { const lv = addBoost(p, "fert", 24*H, x); done.push("fertility "+stackWord(lv)+" for a day"); }; fx0.push("fertility"); }
    if (tags.has("eggs"))        { { const lv = addBoost(p, "eggs", 24*H, x); done.push("any stud can leave a clutch of eggs for a day"+(lv > 1 ? " (clutches "+lv+" times as big)" : "")); }; fx0.push("eggs"); }
    if (tags.has("mpreg"))       { p.boosts.mpreg = Math.max(p.boosts.mpreg || 0, now) + 7*24*H*x; done.push("a load in the ass can take for "+(x > 1 ? x+" weeks" : "a week")+" (mpreg)"); fx0.push("mpreg"); }
    if (tags.has("hyper"))       { { const lv = addBoost(p, "hyper", 24*H, x); done.push("hyper pregnancy for a day: huge litters"+(lv > 1 ? ", level "+lv : "")); }; fx0.push("hyper"); }
    if (tags.has("contraceptive")){ p.boosts.contra = Math.max(p.boosts.contra || 0, now) + 48*H*x; done.push("no catching for "+(2*x)+" days"); fx0.push("contraceptive"); }
    try { shotsMore(target, by, text, tags, x, done, fx0, how); } catch(e){ warn("shots more:", e); }   // aphrodisiac, denial, flood, futa, twins… (10ur-shots-more.js)
    if (tags.has("capacity")) fx0.push("capacity");
    if (tags.has("reducing")) fx0.push("reducing");
    // (Dec 2) as much room as it says ("Capacity Serum 2 L"), 250 mL if it doesn't, times its x (shared/capacity.js)
    if (tags.has("capacity"))    { const got = capGrow(target, capAmount(text, CFG.PROD.INJECT_CAPACITY) * x);
                                   done.push((got >= 1 ? "+"+ml(got)+" of room for good, " : "no more room to give, ")+"capacity now "+ml(capacity(target))); }
    if (tags.has("captemp"))     { const add = Math.min(CFG.PROD.MAX_CAPACITY, capAmount(text, CFG.PROD.TONIC_CAPACITY) * x); capTonic(target, add);
                                   done.push("+"+ml(add)+" of room for the hour, capacity now "+ml(capacity(target))); fx0.push("captemp"); }
    if (tags.has("reducing")){
      p.capBonus = Math.max(0, p.capBonus - CFG.PROD.REDUCE_CAPACITY*x);
      const over = heldTotal(p) - capacity(target);
      if (over > 0) for (const h of HOLES){ const cut = Math.min(p.held[h], over * p.held[h]/heldTotal(p)); p.held[h] -= cut; }
      done.push("capacity down to "+ml(capacity(target)));
    }
    if ((ptags.type || ptags.knot) && !makesSemen(target)){ done.push("no cock for that shot to change"); ptags.type = null; ptags.knot = 0; }
    if (ptags.type){ setPenisType(target, ptags.type); done.push("cock's turnin' "+CFG.PENIS_TYPES[ptags.type].label); fx0.push("type:"+ptags.type); }
    if (ptags.knot > 0){ p.knot = true; p.knotShot = true; done.push("a fat knot's swellin' in at the base"); fx0.push("knot+"); }
    if (ptags.knot < 0){ p.knot = false; p.knotShot = false; untie(target, true); done.push("knot's gone down for good"); fx0.push("knot-"); }
    const fx = [];
    for (const [part, d] of sizeTags){
      if (part === "knot" && !knotted(target)){ done.push("no knot to grow yet (that takes a knotting shot first)"); continue; }
      if (!hasPart(target, part)){ done.push("no "+((CFG.SIZES[part] || {}).label || part).toLowerCase()+" for the "+(d>0?"growth":"shrinkin'")+" to work on"); continue; }
      const S = CFG.SIZES[part], before = sizeOf(target, part);
      setSize(target, part, before + d*(S.step||1)*x, true);
      const word = part === "udder" && !bodyOf(target).tits ? "chest" : S.label.toLowerCase();   // (a flat chest is a chest, whatever the farm calls it)
      done.push(sizeOf(target, part) === before ? word+" can't go any "+(d>0?"bigger":"smaller")
                                                : word+" "+(d>0?"up":"down")+" to "+sizeName(target, part));
      if (sizeOf(target, part) !== before){ fx.push(shotLine(part+(d>0?"+":"-"), target, part)); if (tags.has("temp")) tempSizeAdd(target, part, sizeOf(target, part) - before, x); }   // temporary: it snaps back in an hour
    }
    if (tags.has("suppressant") && inHeat(p)){ p.heat = null; done.push("heat broken"); fx0.push("suppressant"); }
    if (tags.has("quicken")){ const q = quickenBooks(target, x); done.push(q ? q : "nothin' in there to hurry along, yet"); if (q) fx.push(quickenLine(target)); }   // the Quickening Draught (10ur3-breed-anywhere.js)
    if (tags.has("heat")){
      if (limitBlocks(target,"heat")) done.push("no heat, though, 'cause their limits rule it out");
      else {
        startHeat(target, by, how && how.heatH); done.push("heat");
        try { dispCall(target, "heat", { mins: Math.round(((how && how.heatH) || CFG.PROD.HEAT_H) * 60), by, hand: !how, quiet: true }); } catch(e){ warn("dispensary heat:", e); }   // (the simmer, in their Dispensary)
      }
    }
    if (tags.has("temp") && fx.length) fx.push(shotLine("temp", target));
    saveLedger(); audit(by,"INJECT",target+" "+Array.from(tags).concat(sizeTags.map(([k,d]) => k+(d>0?"+":"-"))).join(" "));
    if (krypto) kryptoStart(target, by, x, how && how.auto);   // their secret weakness, in the needle (10ur-shots-more.js)
    if (how && how.quiet) return true;   // a drip toppin' 'em up: no fuss
    const lines = fx0.map(k => shotsMoreLine(k, target)).concat(fx).filter(Boolean);
    if (lines.length && onMap(target)){
      emote("💉 "+(how && how.open ? how.open : target === by ? plainName(target)+" sinks the needle into their own skin and pushes the plunger home."
                                         : plainName(by)+" slides the needle into "+plainName(target)+" and pushes the plunger home.")+" "+lines.join(" ")+(x > 1 ? " A "+(x === 2 ? "double" : x === 3 ? "triple" : x+"-times")+" dose." : ""), target);
      if (done.length > lines.length) tell(target, "💉 Your shot: "+done.join(", ")+".");
    } else {
      tell(target, "💉 "+(how && how.from ? how.from : plainName(by)+"'s shot")+" is kickin' in, hon: "+done.join(", ")+".");
      if (target !== by && by !== CFG.BOT_MEMBER) tell(by, "💉 Your shot took on "+plainName(target)+": "+done.join(", ")+".");
    }
    return true;
  }

  // the parts that apply to this person
  function isStretcher(it){
    const flat = squash((it && it.Craft) ? craftText(it) : "");
    return !!flat && CFG.STRETCHER_WORDS.some(w => flat.includes(squash(w)));
  }
  function bodyParts(mn){
    const out = [];
    if (makesMilk(mn) || hasVulva(mn)) out.push("udder");
    if (makesSemen(mn)) out.push("penis","testes");
    if (makesSemen(mn) && knotted(mn)) out.push("knot");
    if (hasVulva(mn))   out.push("vulva");
    out.push("butt","throat");
    return out;
  }
  function hasPart(mn, part){ return bodyParts(mn).includes(part); }
  function noPartWhy(mn, part){
    if (part === "penis" || part === "testes") return "there's no cock on that one to measure, hon. Wear one, or ?futa on";
    if (part === "knot") return "no knot on that cock yet, hon! A \"knotting\" shot gives one, or ?cock canine comes knotted";
    if (part === "vulva") return "that one hasn't got a pussy, hon (futa: ?futa on)";
    if (part === "udder") return "that one hasn't got an udder, hon. ?milkable on gives one";
    return "that part's not there, hon";
  }
  function statsText(mn){
    const r = rec(mn), p = prodOf(mn), now = Date.now();
    if (!r) return "That one's not on the books yet, sugar.";
    const cap = capacity(mn), held = heldTotal(p), parts = bodyParts(mn);
    const ago = t => { if (!t) return "never"; const m = Math.round((now-t)/60000);
                       return m < 60 ? m+"m ago" : Math.floor(m/60)+"h "+(m%60)+"m ago"; };
    const hrsLeft = t => Math.ceil((t-now)/3600000)+"h";
    const out = ["🥛 "+(r.name||plainName(mn)).toUpperCase()+"'S STATS 🥛"];
    const sec = (title, lines) => { lines = lines.filter(Boolean); if (lines.length) out.push("", title, ...lines.map(l => "  "+l)); };

    // body: only what they've got
    const sz = k => CFG.SIZES[k].label+": "+sizeName(mn,k);
    sec("📏 BODY", [
      parts.includes("udder") && sz("udder"),
      parts.includes("penis") && "Cock: "+sizeName(mn,"penis")+", "+penisLabel(mn)+(parts.includes("knot") ? " · Knot: "+sizeWord("knot", sizeOf(mn,"knot")) : ""),
      parts.includes("testes") && sz("testes"),
      ["vulva","butt","throat"].filter(k => parts.includes(k)).map(k => CFG.SIZES[k].label+": "+sizeWord(k, sizeOf(mn,k))).join(" · "),
      bellyWord(mn) && "🤰 Belly: "+bellyWord(mn)
    ]);
    if (makesMilk(mn)) sec("🍼 MILK", [
      (p.milk < 1 ? "Dry · " : "")+ml(p.milk)+" of "+ml(milkCap(mn))+" · grade "+milkGrade(mn)+(p.milk >= milkCap(mn)-1 ? " · full and achin'" : ""),
      "Last milked "+ago(p.lastMilkAt),
      p.stall && p.stall.until && "In the milkin' stall: "+Math.max(0, Math.ceil((p.stall.until - Date.now())/60000))+" min till you're down to a quarter"
    ]);
    if (makesSemen(mn)) sec("💦 CUM", [
      ml(p.semen)+" of "+ml(semenCap(mn))+" · last collected "+ago(p.lastCollectAt),
      p.pentUp && "😤 Pent up: next load's a big one",
      p.deniedUntil > now && "🚫 Denied: no fillin' anybody for "+hrsLeft(p.deniedUntil),
      ...knotsIn(mn).map(k => "🔒 Your knot's locked in "+plainName(k.t)+" for "+Math.ceil((k.until-now)/60000)+" more minute"+(Math.ceil((k.until-now)/60000) === 1 ? "" : "s"))
    ]);
    // (Nov 23) knotted yourself: shown to anybody, cock or not (it sat in the cum section, so only a stud ever saw it)
    if (p.tieUntil > now) sec("🔒 KNOTTED", ["Tied to "+plainName(p.tiedTo)+" for "+Math.ceil((p.tieUntil-now)/60000)+" more minute"+(Math.ceil((p.tieUntil-now)/60000) === 1 ? "" : "s")]);
    // what they're holding, per hole they've got (a mouthful ends up in the stomach)
    const holeName = { vulva:"Pussy", butt:"Ass", mouth:"Swallowed" };
    const holding = HOLES.filter(h => h !== "vulva" || hasVulva(mn) || p.held.vulva > 0)
                         .map(h => holeName[h]+" "+ml(p.held[h]||0)).join(" · ");
    sec("🫙 HOLDING · "+Math.round(100*held/cap)+"% full", [
      holding,
      "Total "+ml(held)+" of "+ml(cap),
      p.totals && p.totals.nipLoads && "Loads taken in the tits: "+p.totals.nipLoads+(p.nipCream ? " (one's still in there, for the milk)" : ""),
      p.titEggs && "🥚 Eggs in your tits: "+p.titEggs.n+" (they come out when you're milked)",
      p.titPump && p.titPump.until > Date.now() && "🎈 Tits pumped full",
      p.pin && "🎈 "+(sizePinned(mn) ? "Too big to move" : "Too full to move")
    ]);
    sec("🐂 BREEDING", [
      "Breedable "+(r.breedable?"yes":"no")+" · Fertile "+(r.fertile?"yes":"no")+(r.futa ? " · Futa" : "")+(r.species ? " · "+r.species : ""),
      inHeat(p) && "🔥 In heat · "+hrsLeft(p.heat.until)+" left",
      isRipe(mn) && "🌸 Ripe today: every load takes twice as easy",   // (Nov 19, 10ur3-breed-anywhere.js)
      r.broodWomb && "🤰 Brood Womb: carryin', every load takes and adds to your litter",
      p.preg && "🍼 Bred by "+p.preg.sires.map(plainName).join(" & ")+" · carryin' "+(p.preg.count > 1 ? p.preg.count+" " : "a ")+carryWord(mn)+" · due "+new Date(p.preg.due).toLocaleDateString()+(dl => dl > 0 ? ", in "+dl+" "+dayS(dl) : ", any time now")(Math.ceil((p.preg.due-now)/86400000)),
      r.rights && r.rights.until > now && "🔏 Breedin' rights: "+plainName(r.rights.stud)+((r.rights.allow||[]).length ? " (also "+r.rights.allow.map(plainName).join(", ")+")" : "")+" till "+new Date(r.rights.until).toLocaleDateString(),
      p.offspring.litters && "👶 Litters: "+p.offspring.litters+" · "+p.offspring.male+" male, "+p.offspring.female+" female, "+p.offspring.futa+" futa",
      p.labour && "🍼 In labour right now!",
      p.eggs && "🥚 Carryin' a clutch of "+p.eggs.n+" from "+plainName(p.eggs.by)+" · lays in "+Math.max(0, Math.ceil((p.eggs.layAt-now)/3600000))+"h",
      p.offspring.eggs && "🥚 Eggs laid: "+p.offspring.eggs,
      r.freeuse ? "🔓 Free use: anybody may breed you" : "🔐 Studs ask first (?freeuse on to skip that)"
    ]);
    sec("🍑 TODAY", [
      tallyToday(mn) && "✏️ Used "+tallyToday(mn)+" time"+(tallyToday(mn)===1?"":"s")+" today"+(tallyOn(mn) ? " (on the board)" : ""),
      paintedText(mn) && "💦 Cum-covered: "+paintedText(mn)+" (?wash cleans up)",
      scentOf(mn) && "👃 Smellin' of "+plainName(scentOf(mn))+"'s seed",
      quotaOf(mn) && "🥛 Quota: "+ml(milkedOn(mn, dayKey()))+" of "+ml(quotaOf(mn))+" · streak "+(r.quotaStreak||0)+(r.naughtyMarks ? " · naughty marks "+r.naughtyMarks : ""),
      (r.praised || r.degraded) && "💗 Praised "+(r.praised||0)+" · 🥀 Degraded "+(r.degraded||0),
      p.edges && "😈 Edged "+p.edges+" time"+(p.edges===1?"":"s")+" · next load +"+Math.round(100*CFG.EDGE_X*Math.min(p.edges, CFG.EDGE_MAX))+"%",
      milkDenied(mn) && "🚫 Teats capped: no milkin' for "+Math.ceil((p.milkDeniedUntil-now)/3600000)+"h"
    ]);
    if (titleNames(mn).length) sec("🎖️ TITLES", [titleNames(mn).join(" · ")]);
    const b = [];
    for (const [k,label] of [["milk","milk"],["semen","cum"],["fert","fertility"],["contra","no catchin'"]])
      if (boosted(p,k)) b.push(label);
    const wt = Array.from(wornTags(mn));
    sec("✨ RIGHT NOW", [ b.length && "💉 Boosted: "+b.join(", "), wt.length && "🏷️ Wearing: "+wt.join(", ") ]);
    const t = p.totals;
    sec("📊 LIFETIME", [
      [makesMilk(mn) || t.milked ? "Milked "+ml(t.milked) : "", makesSemen(mn) || t.collected ? "Collected "+ml(t.collected) : "",
       "Took "+ml(t.received), (makesSemen(mn) || t.given) ? "Gave "+ml(t.given) : ""].filter(Boolean).join(" · "),
      t.sired && "Sired "+t.sired+" litter"+(t.sired===1?"":"s"),
      t.covers && "🐂 Stud record: "+(t.conceived||0)+" took from "+t.covers+" covers ("+Math.round(100*(t.conceived||0)/t.covers)+"%)"
    ]);
    return out.join("\n");
  }

