  /* WHAT'S IN THIS FILE (10y2g-flavours.js)
     FLAVOURS (Dec 29, Laynie OK'd "flavoured gags and feed": "fun").

     • A FLAVOURED GAG: any gag whose crafted name or description says what it tastes of (strawberry, honey, chocolate,
       mint, bubblegum, cream, seed, the barn...). Whoever's wearin' it tastes it in their own chat now and then, and the
       room sees the drool come out the colour of it. A gag soaked in seed, or in cream, feeds a taste for it (Hooked,
       10y2f-hooked.js) for anybody who's switched that on: wearin' it all day is how you learn to want it.
     • FEED AT THE TROUGH: feedin' time (10-farm-life.js) serves somethin' in particular now, picked fresh each time:
       sweet oats and molasses, warm mash with honey, clover for the dairy (milk comes a little faster for two hours),
       apples, cream-soaked oats, and the season's own. Everybody fetched to the trough tastes it, and the room watches
       somebody eat it their kind's way. Anybody hooked on cum finds a second bowl set by for them: oats soaked in the stud
       barn's seed, and that's a fix.
     • ?feeding says what was served last.
  */
  const FLAVOURS = [
    { k: "seed",       re: /\b(cum|seed|semen|spunk|jizz|sperm)\b/, word: "seed",           drool: "thick and cloudy",  hook: "cum" },
    { k: "milk",       re: /\b(milk|cream|creamy)\b/,               word: "fresh cream",    drool: "milky white",       hook: "milk" },
    { k: "strawberry", re: /strawberr/,                             word: "strawberry",     drool: "pink" },
    { k: "cherry",     re: /cherr(y|ies)/,                          word: "cherry",         drool: "red" },
    { k: "raspberry",  re: /raspberr/,                              word: "raspberry",      drool: "pink" },
    { k: "blueberry",  re: /blueberr/,                              word: "blueberry",      drool: "purple" },
    { k: "grape",      re: /\bgrapes?\b/,                           word: "grape",          drool: "purple" },
    { k: "watermelon", re: /watermelon/,                            word: "watermelon",     drool: "pink" },
    { k: "apple",      re: /\bapples?\b/,                           word: "apple",          drool: "clear" },
    { k: "peach",      re: /\bpeach(es)?\b/,                        word: "peach",          drool: "clear" },
    { k: "lemon",      re: /\blemons?\b|\blemonade\b/,              word: "lemon",          drool: "clear" },
    { k: "orange",     re: /\borange (flavou?r|taste|cream|soda)|\btangerine/, word: "orange", drool: "orange" },
    { k: "banana",     re: /\bbananas?\b/,                          word: "banana",         drool: "creamy" },
    { k: "honey",      re: /\bhoney\b/,                             word: "honey",          drool: "golden" },
    { k: "caramel",    re: /caramel|butterscotch|toffee/,           word: "caramel",        drool: "golden-brown" },
    { k: "chocolate",  re: /chocolate|\bcocoa\b/,                   word: "chocolate",      drool: "brown" },
    { k: "vanilla",    re: /vanilla/,                               word: "vanilla",        drool: "creamy" },
    { k: "mint",       re: /\b(pepper|spear)?mint\b|menthol/,       word: "mint",           drool: "clear and cold" },
    { k: "candycane",  re: /candy ?canes?/,                         word: "candy cane",     drool: "pink-striped" },
    { k: "cinnamon",   re: /cinnamon/,                              word: "cinnamon",       drool: "red-brown" },
    { k: "bubblegum",  re: /bubble ?gum/,                           word: "bubblegum",      drool: "pink" },
    { k: "cottoncandy",re: /cotton ?candy|candy ?floss|fairy ?floss/, word: "cotton candy", drool: "pink" },
    { k: "coffee",     re: /\bcoffee|espresso|mocha\b/,             word: "coffee",         drool: "brown" },
    { k: "carrot",     re: /\bcarrots?\b/,                         word: "carrot",         drool: "orange" },
    { k: "barn",       re: /\b(salt ?lick|hay|the barn|grain)\b/,   word: "the barn: salt lick and hay", drool: "salty" },
  ];
  const MOUTH_GROUPS = /^ItemMouth[23]?$/;
  // the flavour of what's in their mouth, if anything says one
  function gagFlavour(mn){
    const C = charFor(mn); if (!C || !Array.isArray(C.Appearance)) return null;
    for (const it of C.Appearance){
      if (!it || !it.Asset || !it.Asset.Group || !MOUTH_GROUPS.test(it.Asset.Group.Name) || !it.Craft) continue;
      const t = craftText(it); if (!t) continue;
      const f = FLAVOURS.find(x => x.re.test(t));
      if (f) return Object.assign({ gag: String(it.Craft.Name || (it.Asset.Description || it.Asset.Name || "gag")) }, f);
    }
    return null;
  }

  const FLAVOUR_LINES = {
    first: ["👅 Oh. Your gag's flavoured: %f. Your mouth floods the second you notice.",
            "👅 The gag goes in and your tongue finds it straight off: %f. Somebody thought about this.",
            "👅 %F. The whole gag tastes of it, and you'll be tastin' it as long as it's in."],
    taste: ["👅 Your gag tastes of %f, and you can't stop workin' your tongue against it.",
            "👅 %F, every time you swallow round it.",
            "👅 The %f's soaked right into the gag. Even breathin' through your nose, it's all you can smell.",
            "👅 You suck on the gag without meanin' to. %F. Good thing it's nice, since it isn't comin' out.",
            "👅 Drool pools behind the gag, and all of it tastes of %f.",
            "👅 The taste of %f fades a little, then your tongue finds a fresh patch of it.",
            "👅 Your jaw aches round the gag, but the %f keeps your mouth waterin' anyway.",
            "👅 You catch yourself suckin' on the gag like candy. %F."],
    seed:  ["👅 The gag's been soaked in somebody's seed, salty and thick on your tongue every time you swallow.",
            "👅 You taste cum. You'll be tastin' cum till somebody takes this gag out, and your mouth keeps waterin' for more.",
            "👅 Every swallow round the gag is somebody's load gone cold and salty. Your belly flutters anyway.",
            "👅 The seed in the gag's gone tacky, and you work at it with your tongue to get the taste goin' again.",
            "👅 Cum. All you can taste is cum, and all you can smell is cum, and you've stopped mindin'."],
    milk:  ["👅 The gag's soaked in cream, sweet and rich, and it makes you think of the milkin' stall.",
            "👅 Milk. The gag tastes of fresh milk, and you suck at it like a calf at a teat.",
            "👅 Creamy and warm, every swallow. You'd forget it was a gag if your jaw didn't ache.",
            "👅 The cream in the gag's gone a little sour round the edges, and you suck it clean anyway."],
    barn:  ["👅 The gag tastes of the barn: salt lick, hay dust and leather. Like you belong here.",
            "👅 Salt and hay on your tongue. You taste like livestock now, inside and out.",
            "👅 You work your tongue on the gag and get salt lick and straw for it. Farm stock's flavour."],
    room:  ["%n's %f gag has them droolin' %d strings down their chin.",
            "A long %d string of drool slides off %n's gag and drips, and it smells of %f from a yard away.",
            "%n works their jaw round the gag, and the drool comes %d and sweet-smellin': %f.",
            "%n's chin's sticky and %d with drool off their %f gag.",
            "%n sucks at their gag and moans a little round it. Whatever it tastes of, they like it.",
            "Somebody walks past %n and sniffs. %F. It's the gag, and the drool runnin' %d off it."],
    roomSeed: ["%n's gag leaves their chin slick and cloudy, and it isn't just drool.",
               "%n's gag smells of seed from a yard off, and they keep suckin' at it.",
               "A thick, cloudy string slides off %n's gag. They lick at the corner of their mouth after it."],
    roomMilk: ["White drips off %n's gag. It's been soaked in cream and they can't stop suckin' it.",
               "%n's gag leaks milky drool down their chin and onto their chest."],
  };
  const FL = (s, f) => String(s).replace(/%F/g, f.word.charAt(0).toUpperCase() + f.word.slice(1)).replace(/%f/g, f.word).replace(/%d/g, f.drool);

  // every minute or so: flavoured gags
  function flavourTick(now){
    now = now || Date.now();
    if (now < (state.flavourAt || 0)) return;
    state.flavourAt = now + 60000;
    state.gagSeen = state.gagSeen || new Map();
    for (const C of (W.ChatRoomCharacter || [])){
      const mn = C.MemberNumber, r = rec(mn);
      if (mn === BOTMN() || !r || !onMap(mn)) { state.gagSeen.delete(mn); continue; }
      const f = gagFlavour(mn), seen = state.gagSeen.get(mn);
      if (!f){ state.gagSeen.delete(mn); continue; }
      if (quietNow(mn)) continue;
      if (!seen || seen.k !== f.k){
        state.gagSeen.set(mn, { k: f.k, next: now + (12 + Math.random() * 10) * 60000, room: now + (20 + Math.random() * 25) * 60000 });
        tell(mn, FL(pickFor(mn, "flFirst", FLAVOUR_LINES.first), f));
        continue;
      }
      if (now >= seen.next){
        seen.next = now + (CFG.FLAVOUR.TASTE_MIN + Math.random() * CFG.FLAVOUR.TASTE_MIN * 0.7) * 60000;
        const pool = f.k === "seed" ? FLAVOUR_LINES.seed : f.k === "milk" ? FLAVOUR_LINES.milk : f.k === "barn" ? FLAVOUR_LINES.barn : FLAVOUR_LINES.taste;
        tell(mn, FL(pickFor(mn, "flTaste:" + (f.hook || "x"), pool), f));
        // (soaked in seed or cream, worn long: a taste for it, for those who've switched Hooked on)
        if (f.hook) try { hookedDose(mn, 0, CFG.FLAVOUR.GAG_DOSE_ML, f.hook, "mouth"); } catch(e){ warn("gag taste:", e); }
      }
      if (now >= seen.room && now >= (state.flavourRoomAt || 0)){
        seen.room = now + (CFG.FLAVOUR.ROOM_MIN + Math.random() * CFG.FLAVOUR.ROOM_MIN * 0.5) * 60000;
        state.flavourRoomAt = now + 8 * 60000;   // (one gag line in the room at a time)
        const pool = f.k === "seed" ? FLAVOUR_LINES.roomSeed : f.k === "milk" ? FLAVOUR_LINES.roomMilk : FLAVOUR_LINES.room;
        emote(FL(pickFor(mn, "flRoom", pool), f).replace(/%n/g, plainName(mn)), mn);
      }
    }
  }

  /* ── FEED AT THE TROUGH ── */
  const FEEDS = [
    { k: "oats",   name: "sweet oats and molasses", taste: ["🌾 Sweet oats and molasses, sticky and warm. You lick the last of it off your lips.",
                                                             "🌾 Oats and molasses. It's sweet enough to make your teeth ache, and you eat every bit."] },
    { k: "mash",   name: "warm bran mash with honey", taste: ["🌾 Warm bran mash, honey stirred through it. It sits in your belly like a hug.",
                                                               "🌾 The mash is warm and sweet with honey, and you're full and drowsy after."] },
    { k: "clover", name: "fresh clover and alfalfa", milk: 1.1, taste: ["🌾 Clover and alfalfa, green and sweet. Dairy feed: your chest tingles a little after.",
                                                                         "🌾 Fresh clover. Good for the milk, the farm girl says, and you can feel it workin' already."] },
    { k: "apples", name: "chopped apples and carrots", taste: ["🌾 Apples and carrots, crunchy and cold. A treat, and you know it.",
                                                               "🌾 Chopped apple, sweet and sharp, and carrot. You eat it out of the trough with no hands."] },
    { k: "cream",  name: "oats soaked in the dairy's own cream", hook: "milk", taste: ["🌾 The oats are soaked in cream from the dairy, maybe even yours. It's rich and sweet and you can't stop.",
                                                                                        "🌾 Cream-soaked oats. You lap the bowl clean and want more."] },
    { k: "corn",   name: "cracked corn and barley", taste: ["🌾 Cracked corn and barley. Plain feed, and it fills you up proper.",
                                                            "🌾 Corn and barley, dry and nutty. Good honest feed for good honest stock."] },
  ];
  const SEASON_FEEDS = {
    11: { k: "candycane", name: "peppermint mash with crushed candy cane", taste: ["🌾 Peppermint mash with candy cane crushed through it. Christmas in a trough.",
                                                                                     "🌾 Cold and minty and sweet. The farm girl calls it a festive treat for festive stock."] },
    9:  { k: "pumpkin", name: "pumpkin mash", taste: ["🌾 Pumpkin mash, warm and spiced. Autumn tastes like this.", "🌾 Sweet pumpkin, mashed soft. You lick it off your nose."] },
    3:  { k: "greens",  name: "dandelions and spring greens", taste: ["🌾 Dandelions and spring greens, bitter and bright.", "🌾 New grass and dandelion heads. It tastes like spring."] },
  };
  const SEED_BOWL = ["🥣 There's a second bowl set by for you: oats soaked in seed from the stud barn. Salty and slick. You finish it, and the ache in you finally hushes.",
                     "🥣 The farm girl slides a bowl your way without a word: mash, wet with somebody's cum. You eat every bite, and your belly settles.",
                     "🥣 Your bowl's different from the others. It's soaked through with seed, and it's what you wanted."];
  const EAT_WAY = {
    cow: "chews slow at", bull: "chews slow at", goat: "noses through", sheep: "noses through", deer: "nibbles at",
    pig: "snuffles and gobbles at", pony: "lips up", horse: "lips up", pup: "wolfs down", dog: "wolfs down", wolf: "wolfs down", fox: "wolfs down",
    kitt: "laps daintily at", cat: "laps daintily at", bunny: "nibbles at", rabbit: "nibbles at", goblin: "grabs fistfuls of",
    dragon: "snaps up", rat: "scurries in and nibbles",
  };
  const FEED_ROOM = ["%n %w the %f in the trough, face first.",
                     "%n gets to the trough first and %w the %f like they've not eaten in a week.",
                     "%n %w the %f, and comes up with it all over their chin.",
                     "Down at the trough, %n %w the %f, and somebody shoves in beside them for their share."];

  function feedPick(){
    const m = new Date().getMonth(), s = SEASON_FEEDS[m];
    const pool = s ? FEEDS.concat([s, s]) : FEEDS;
    const last = L.life && L.life.feed && L.life.feed.k;
    const can = pool.filter(f => f.k !== last);
    return can[Math.floor(Math.random() * can.length)];
  }
  // the announce line's tail, and the meal a little after they've come (10-farm-life.js calls both)
  function feedServe(){
    const f = feedPick();
    L.life.feed = { k: f.k, name: f.name, at: Date.now() }; saveLedger();
    return f;
  }
  function feedEat(f, stock){
    const here = stock.filter(m => onMap(m) && rec(m));
    if (!here.length) return;
    const now = Date.now();
    for (const m of here){
      const p = prodOf(m);
      tell(m, pickFor(m, "feedTaste:" + f.k, f.taste));
      symbioteFed(m, "trough");   // (a symbiote eats at the trough too: 10v7-symbiote-deeper.js)
      if (f.milk && p && makesMilk(m)) p.feedX = { milk: f.milk, until: now + 2 * 3600000 };
      if (f.hook) try { hookedDose(m, 0, CFG.FLAVOUR.FEED_DOSE_ML, f.hook, "mouth"); } catch(e){ warn("feed taste:", e); }
      // the seed bowl: only for somebody already hooked on cum
      const h = hookOf(m);
      if (h && h.src && Object.keys(h.src).some(k => /^cum/.test(k) && hookStage(h.src[k].lv) >= 1))
        later(() => { if (!onMap(m)) return; tell(m, pickFor(m, "seedBowl", SEED_BOWL)); try { hookedDose(m, 0, CFG.FLAVOUR.SEED_BOWL_ML, "cum", "mouth"); } catch(e){ warn("seed bowl:", e); } }, 6000);
    }
    const who = here[Math.floor(Math.random() * here.length)];
    const way = EAT_WAY[speciesKey(who)] || "eats";
    emote("🌾 " + pickFor(BOTMN(), "feedRoom", FEED_ROOM).replace(/%n/g, plainName(who)).replace(/%w/g, way).replace(/%f/g, f.name), who);
    saveLedger();
  }

  if (W.__FARMHAND_TEST__) Object.assign(W, { __gagFlavour: (m) => gagFlavour(m), __flavourTick: (n) => { state.flavourAt = 0; flavourTick(n); },
    __lifeTick: () => lifeTick(), __feedServe: () => feedServe(), __feedEat: (f, s) => feedEat(f, s), __FEEDS: FEEDS, __FLAVOUR_LINES: FLAVOUR_LINES });
