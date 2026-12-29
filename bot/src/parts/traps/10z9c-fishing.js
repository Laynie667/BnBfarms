  /* WHAT'S IN THIS FILE (10z9c-fishing.js)
     ?FISH: FISHIN' SOMEBODY OUT OF THE POND (Dec 29: Laynie loved the pitch, and her idea for the reelin' was the game's
     own balance game, the one you get kneelin' or standin' with your legs bound)
       • ?fish <who>: when the thing in the water has somebody (anybody on the books can fish, from a few steps off). The
         line goes in, and three times it bites. Each bite, the angler's Companion starts that balance game: stay in the
         middle till the time's up and the reel's won. No Companion (or it can't right now): ?reel, quick.
       • The one in the water has a say: ?swim helps (the next reel's easier), ?sink lets it keep them (harder).
       • Two reels won: LANDED. The water lets go (before it's laid what it meant to), the catch is on the angler's line
         for 15 minutes, and the angler picks one: ?fish weigh (the cattle scale, read out), ?fish milk (milked on the
         bank) or ?fish bucket (the bait bucket, a short pen). An Angler feat (10us-feats.js), and Catch of the Day for the
         fullest catch landed that day.
       • Two lost: SNAP. The pond pulls them back down for a harder round (every hole and both nipples, twice the eggs),
         and nobody can fish them out for 10 minutes. Lost both without winnin' one, and the angler has traps on: the
         pond pulls them in too.
       • Whoever's about can ?bet <ribbons> landed|snaps (the trap bets, 10y3-trap-ranks.js).
     The Companion's side is extension/src/fishing.js.
  */
  const FISH_LINES = {
    cast: [
      "%c wades out to the edge, gives the old hook pole a swing, and lands the line right where %n went under. It sinks, and sinks, and somethin' down there takes an interest.",
      "%c baits the hook with a twist of sweet hay and a dab of somethin' warm, casts it out over the ripples where %n disappeared, and settles in to wait.",
      "The farm girl's spare rod is leanin' on the fence. %c grabs it, casts, and the float bobs once over the spot where %n's bubbles are still comin' up.",
      "%c leans out over the water with the hook pole, feelin' about for %n like fishin' a bucket out of a well. Somethin' feels about for the hook right back.",
      "%c whirls the line round twice and lets it fly. It drops in with a plop right over %n, and the whole pond goes very, very still.",
      "\"Hold on, I've got you,\" %c calls, and casts the line out to where %n's hand last broke the surface. Down below, somethin' that isn't %n gets hold of it first.",
      "%c ties on the biggest hook in the tackle box, the one the farm girl uses for the bull's nose ring, and drops it in over %n. The line goes taut before it's even settled.",
      "%c casts. The float sits there, bob, bob, and then slides under all at once, like somethin' down there was waitin' for exactly this.",
    ],
    bite: [
      "🎣 IT BITES! The float goes under so hard the rod bends double.",
      "🎣 IT BITES! The line sings off the reel. Somethin' down there has %n and doesn't want to share.",
      "🎣 IT BITES! A big swirl, a flash of %n's thigh, and a tentacle wrapped round it, pullin' the other way.",
      "🎣 IT BITES! The rod near jumps out of %c's hands. The water boils where %n is.",
      "🎣 IT BITES! The line goes tight as a fiddle string, and %n comes up gaspin' for half a second before the thing pulls them back under.",
      "🎣 IT BITES! The hook's caught in %n's collar and the thing's got %n by the hips, and it's a proper tug-of-war now.",
      "🎣 IT BITES! The reel screams. Bubbles, a wet slap, and a moan that comes up through the water.",
      "🎣 IT BITES! The thing gives one long hard yank, testin' how much %c wants them.",
      "🎣 IT BITES! The pond heaves. Whatever's down there's twice the size %c thought it was.",
      "🎣 IT BITES! The line saws sideways through the reeds, draggin' %n along the bottom with it.",
    ],
    reelWin: [
      "%c leans back and cranks, and %n comes up a good arm's length closer to the bank, streamin' water and slime.",
      "%c gets their heels in the mud and hauls, and the thing loses its grip on one of %n's legs.",
      "A big steady pull from %c, and %n's head breaks the surface, coughin', closer than before.",
      "%c reels like their life depends on it, and the thing lets go of %n's waist with a wet, sulky pop.",
      "%c holds the line steady through the thrashin', and inch by inch %n comes toward the shallows.",
      "%c gives it one sharp tug at just the right moment, and the tentacle round %n's chest slides off.",
      "Line in, line in, line in. %c's arms are burnin', but %n's knees are touchin' the bottom now.",
      "%c plants the rod against their hip and walks backwards up the bank, draggin' %n halfway out with it.",
    ],
    reelLose: [
      "%c loses their footin' in the mud, and the thing takes back every inch, and a few more.",
      "The line slips through %c's fingers. %n goes under again with a long, muffled moan.",
      "%c pulls, but the thing pulls harder, and wraps another arm round %n for good measure.",
      "The rod bucks, %c fumbles, and %n's dragged back out into the deep part, eyes wide.",
      "%c heaves and the thing just laughs at them, or what passes for laughin' when you're mostly slime and suckers.",
      "Too slow. The thing feels %c's grip go slack and reels %n back down like it's the one doin' the fishin'.",
      "%c yanks too hard, too early, and the hook slips out of %n's collar. It catches again by luck, but %n's further out now.",
      "Somethin' thick slides round %n's belly and squeezes, and all of %c's hard work slides back into the pond.",
    ],
    swim: [
      "%n kicks for the bank, all heart, and the line goes a little easier in %c's hands.",
      "%n grabs the line with both hands and pulls themselves along it, hand over hand.",
      "%n twists free of one arm and paddles toward %c's voice, splutterin'.",
      "%n gets a foot on the bottom and shoves off it toward the shallows, helpin' all they can.",
      "%n claws at the reeds, haulin' themselves toward the bank while %c reels.",
    ],
    sink: [
      "%n goes limp in the water and lets it have them. The line drags heavy as a sack of wet grain.",
      "%n stops strugglin' and sinks back into the thing's arms with a happy little bubble. %c's line goes heavy.",
      "%n wraps their own legs round the tentacle and holds on. They don't want fishin' out, and the rod can tell.",
      "%n sighs, spreads their thighs for it, and drifts down deeper. The line goes taut and wrong in %c's hands.",
      "%n lets go of the line on purpose. %c feels it, and so does the thing in the water.",
    ],
    landed: [
      "🎣 LANDED! %c hauls %n out onto the bank in one long slither, like a prize catfish. They lie there drippin' and gaspin' and smellin' of pond.",
      "🎣 LANDED! With a last heave %n flops out onto the grass at %c's feet, streakin' slime, belly round with whatever the water left in them.",
      "🎣 LANDED! The thing lets go with a sulky slurp, and %c drags %n up the bank by the collar. What a catch.",
      "🎣 LANDED! %n comes out of the pond all at once, sprawled and shinin' wet on the bank, and %c stands over them with the rod like a proper angler with a trophy fish.",
      "🎣 LANDED! %c gets %n into the shallows and then right out, and the pond goes quiet and sulky behind them.",
      "🎣 LANDED! Up the bank %n comes, coughin' pondwater, slick from neck to knees, and %c's hook still caught in their collar ring.",
      "🎣 LANDED! %c wins. %n lands on the grass in a heap, belly first, eggs and all, and the thing in the water slides back down to wait for next time.",
      "🎣 LANDED! A last tug, a big wet splash, and %n's out, lyin' on their back on the bank with their legs still twitchin'.",
    ],
    line: [
      "%c keeps the fishin' line tied to %n's collar. Catch of the day goes where the angler goes.",
      "The line stays hooked through %n's collar ring. %c gives it a tug, and the catch follows.",
      "%c winds the end of the line round their fist. %n's on it like a leash now, and it's %c's leash.",
      "%n's still on the line, and %c's in no hurry to unhook them.",
    ],
    snap: [
      "🎣 SNAP! The line goes, the rod flies back, and %n's dragged under so fast there isn't even a splash. The thing's angry now.",
      "🎣 SNAP! The line parts with a crack like a whip, and %n vanishes in a boil of bubbles and arms. Somethin' down there didn't like bein' fished.",
      "🎣 SNAP! %c's left holdin' an empty rod. Out in the pond, %n comes up once, wide-eyed, and the thing pulls them back down by both ankles.",
      "🎣 SNAP! The hook tears free of %n's collar, and the whole pond seems to take a breath and pull them back in.",
      "🎣 SNAP! The line slices loose, and the thing hauls %n back to the deep part with every arm it's got. It means to finish what it started, twice over.",
      "🎣 SNAP! There goes the line, there goes the float, and there goes %n, back down where it's dark and warm and busy.",
      "🎣 SNAP! %c lands on their backside in the mud with half a rod. %n doesn't land anywhere. %n goes down.",
      "🎣 SNAP! The thing in the pond yanks once, very hard, to show %c who %n belongs to.",
    ],
    deep: [
      "Every arm it has finds a way in at once: %n's mouth, their %h, their ass, and two little suckers latched on each nipple, pullin'.",
      "It isn't in any hurry now. It fills %n slow from both ends, and holds them under just long enough to make them grateful for the air.",
      "Two of its thinner arms wind round %n's tits and squeeze, and the little mouths at the tips suckle each nipple in time.",
      "It pumps somethin' thick into every hole it's got hold of at once, and %n's belly swells round against the slime.",
      "It takes %n's arms and spreads them wide, takes their legs and spreads those wider, and goes on fillin' every hole it can reach.",
      "The suckers on %n's nipples pull harder and harder until milk clouds up in the water round them, and the thing drinks that too.",
      "Another egg. And another. It packs them into %n's %h one after another, and the ones that won't fit go in their ass.",
      "%n comes, and comes again, and it doesn't stop for either one. It's teachin' them what happens when they try to leave.",
      "It holds %n down at the bottom and ruts in every hole it's in, slow and deep, like it's got all the time in the world. It has.",
      "Bubbles come up from %n's mouth around the arm in it, and the pond shudders, and two more eggs go in.",
      "It wraps %n up tight as a parcel, nothin' showin' but their stretched holes and their sucked-on nipples, and gets back to work.",
      "Up near the surface %n gets one breath, one, and then it pulls them back down and fills their throat again.",
    ],
    dragged: [
      "And the line wasn't the only thing that went: %c's wrapped in the wet coil of it, and the thing hauls them in too. Two in the pond.",
      "%c leans out too far, and a fat arm whips up out of the water, gets them round the waist and pulls. Splash. Two for the pond.",
      "The broken line wraps round %c's ankle as it whips back, and the pond reels the angler in. Now it has two.",
      "%c doesn't let go of the rod in time. In they go, rod and all, right after %n.",
      "\"Oh no,\" says %c, about a second before the pond says \"oh yes\" and pulls them in head first.",
    ],
    weigh: [
      "%c drags the catch up onto the cattle scale by the barn, slime and all. The farm girl reads it out: %x.",
      "Up onto the scale %n goes, drippin' on the boards, while %c holds the line and the farm girl squints at the dial: %x.",
      "\"Let's see what you've caught,\" the farm girl says, and weighs %n on the big scale like a prize marrow: %x.",
      "%c hoists %n onto the cattle scale for the barn board. The needle swings and settles: %x.",
    ],
    bank: [
      "%c kneels on the bank, gets a pail under %n's chest and milks them right there in the grass, pondwater and all. %x into the pail.",
      "Right there on the bank, %c strips %n's teats into the bait pail, rough and quick, with %n still coughin' up pond. %x.",
      "%c props %n up against the fence post and milks them dry on the bank. The pail fills, %x, and %n's teats are sore and pink after.",
      "No stall, no pump. %c just squats down on the bank and milks the catch by hand till the pail's got %x in it.",
      "%c milks %n like a bucket-fed calf, right where they landed. %x, warm and frothy, into the fishin' pail.",
    ],
    bucket: [
      "%c tips %n into the bait bucket by the pens to dry off, and drops the lid on. Catch, kept.",
      "Into the bait bucket %n goes, folded up with the worms and the cold water, to wait till %c's ready for them.",
      "%c drags the catch over to the bait bucket and dumps them in. It's cramped and wet and it smells of worms. %n'll keep.",
      "The bait bucket's big enough for a calf, and just about big enough for %n. In they go.",
    ],
    catchDay: [
      "🏆 CATCH OF THE DAY: %n, pulled out of the pond by %c with %x in them. The farm girl chalks it up on the barn door.",
      "🏆 The barn board has a new CATCH OF THE DAY: %n, landed by %c, %x on board. Nobody's beat that today.",
      "🏆 CATCH OF THE DAY! %n, fished out by %c, carryin' %x. Somebody fetch the camera.",
      "🏆 %c's caught the CATCH OF THE DAY: %n, fat with %x. The farm girl gives the bell a ring for it.",
    ],
  };

  const FISH_KINDS = /^(tentacle|well)$/;
  const fishLine = (key, mn, v) => tFill(pickFor(mn, "fish:"+key, FISH_LINES[key]), mn, v);
  const nearBy = (a, b, n) => { const p = posOf(a), q = posOf(b); return !!(p && q && Math.max(Math.abs(p.X - q.X), Math.abs(p.Y - q.Y)) <= n); };
  // in the water right now: the thing in the pond (or the well) is the trap that has them
  function pondHas(mn){ const run = state.trapRuns && state.trapRuns.get(mn); return !!(run && FISH_KINDS.test(run.kind)); }
  function fishOf(mn){ state.fish = state.fish || new Map(); return state.fish.get(mn) || null; }
  function anglerOf(by){ state.fish = state.fish || new Map(); for (const [t, f] of state.fish) if (f.by === by) return t; return null; }
  // how hard the next reel is (the game's balance game: 0 easy, 9 hard)
  function fishDiff(t, f){
    const p = prodOf(t) || {}, eggs = (p.eggs && p.eggs.n) || 0;
    let d = CFG.FISH.DIFF + (eggs >= 60 ? 2 : eggs >= 20 ? 1 : 0) + (f.mod || 0) - (perkLv(f.by, "angler") >= 2 ? 1 : 0) - (perkLv(f.by, "angler") >= 4 ? 1 : 0);
    try { if (dangerX(t).chance > 1) d++; } catch(e){}
    return Math.max(0, Math.min(9, Math.round(d)));
  }

  // ── ?fish <who> ──
  function fishCast(sender, args, R){
    const a0 = String(args[0] || "").toLowerCase();
    if (a0 === "weigh" || a0 === "milk" || a0 === "bucket") return fishPick(sender, a0, R);
    const t = args[0] ? resolveTarget(args[0]) : (W.ChatRoomCharacter || []).map(c => c.MemberNumber).find(m => m !== sender && pondHas(m) && nearBy(sender, m, CFG.FISH.NEAR));
    if (!t || !pondHas(t)){ R("🎣 There's nobody in the water to fish for, sugar. When the thing in the pond has somebody, ?fish <who> from the bank."); return; }
    if (t === sender){ R("🎣 You can't fish yourself out, sugar. Holler for somebody with a rod. ?swim helps whoever does."); return; }
    if (!rec(sender) || !(rec(sender).roles || []).length){ R("🎣 The rods are for folk on the books, sugar. ?apply first."); return; }
    if (!nearBy(sender, t, CFG.FISH.NEAR)){ R("🎣 Get down to the water's edge first, sugar: within "+CFG.FISH.NEAR+" steps of "+plainName(t)+"."); return; }
    if (fishOf(t)){ R("🎣 "+plainName(fishOf(t).by)+"'s already got a line out for "+plainName(t)+", sugar. ?bet on how it goes."); return; }
    if (anglerOf(sender)){ R("🎣 One rod at a time, sugar. You've a line out for "+plainName(anglerOf(sender))+" already."); return; }
    const r = rec(t);
    if ((r.fishQuietUntil || 0) > Date.now()){ R("🎣 The pond's not lettin' go of "+plainName(t)+" for another "+Math.ceil((r.fishQuietUntil - Date.now())/60000)+" minutes, sugar. It's sulkin'."); return; }
    const f = { by: sender, t, id: Date.now().toString(36), n: 0, won: 0, lost: 0, mod: 0, wait: null, at: Date.now() };
    state.fish.set(t, f);
    audit(sender, "FISH", String(t));
    emote("🎣 "+fishLine("cast", t, { c: plainName(sender) }), t);
    tell(t, "🎣 "+plainName(sender)+"'s fishin' for you, sugar. ?swim to help them land you, or ?sink if you'd rather it kept you.");
    fishBets(t);
    later(() => fishBite(t, f), CFG.FISH.FIRST_S*1000);
    R("🎣 Line's in. When it bites, "+(fishGame(sender) ? "your Companion hands you the reel: keep your balance in the middle till the time's up." : "say ?reel, quick.")+" Best two of three lands them.");
  }
  // can their Companion run the balance game? (it says so when it says hello: fishing.js)
  function fishGame(mn){ const c = state.companions && state.companions.get(mn); return !!(hasCompanion(mn) && c && c.fish); }

  // ── a bite ──
  function fishBite(t, f){
    if (fishOf(t) !== f) return;
    if (!pondHas(t) || !charFor(t)){ fishEnd(t, "out"); return; }
    if (!charFor(f.by)){ fishEnd(t, "gone"); return; }
    f.n++; const id = f.id+":"+f.n; f.wait = id; f.game = fishGame(f.by);
    const v = { c: plainName(f.by) };
    emote(fishLine("bite", t, v)+" "+plainName(f.by)+", reel!", t);
    if (f.game) enqueue(makeMsg("fishReel", { id, diff: fishDiff(t, f), who: plainName(t) }, f.by), true);
    else tell(f.by, "🎣 IT BITES! ?reel, quick!");
    later(() => fishReelDone(t, id, false, "slow"), (f.game ? CFG.FISH.GAME_S : CFG.FISH.REEL_S)*1000);
  }
  // the Companion's answer: the balance game won or lost (or it couldn't start one: then ?reel, the old way)
  function fishFromCompanion(mn, m){
    const t = anglerOf(mn), f = t && fishOf(t); if (!f || String(m.id || "") !== f.wait) return;
    if (m.why === "busy"){ f.game = false; f.waitAt = Date.now(); tell(mn, "🎣 Your hands are full, sugar. ?reel, quick!"); later(() => fishReelDone(t, m.id, false, "slow"), CFG.FISH.REEL_S*1000); return; }
    fishReelDone(t, String(m.id), m.won === true, "game");
  }
  // ?reel: the no-Companion way (a quick enough answer, and a roll against how hard it's pullin')
  function fishReelCmd(sender, R){
    const t = anglerOf(sender), f = t && fishOf(t);
    if (!f || !f.wait){ R(f ? "🎣 Wait for the bite, sugar." : "🎣 You've no line out, sugar. ?fish <who> when the pond has somebody."); return; }
    if (f.game){ R("🎣 Your Companion's got the reel for you, sugar: keep your balance in the middle."); return; }
    const won = Math.random() < Math.max(0.15, Math.min(0.9, 0.85 - fishDiff(t, f)*0.07));
    fishReelDone(t, f.wait, won, "reel");
  }
  function fishReelDone(t, id, won, how){
    const f = fishOf(t); if (!f || f.wait !== id) return;
    f.wait = null;
    if (won) f.won++; else f.lost++;
    const v = { c: plainName(f.by) };
    if (charFor(t)) emote("🎣 "+(how === "slow" && !won ? plainName(f.by)+" isn't quick enough. " : "")+fishLine(won ? "reelWin" : "reelLose", t, v), t);
    if (f.won >= 2) return fishLanded(t, f);
    if (f.lost >= 2) return fishSnap(t, f);
    f.mod = 0;
    later(() => fishBite(t, f), (CFG.FISH.NEXT_S + Math.random()*CFG.FISH.NEXT_S)*1000);
  }
  function fishEnd(t, why){
    const f = fishOf(t); if (!f) return;
    state.fish.delete(t);
    const bet = state.betsFish && state.betsFish.get(t);
    if (bet){ state.betsFish.delete(t); for (const s of bet.stakes) earnRibbons(s.by, s.n, "a bet called off", 0, true); }
    if (why === "out" && charFor(f.by)) tell(f.by, "🎣 "+plainName(t)+"'s out of the water, sugar. Reel in.");
  }
  // ?swim / ?sink: the one on the hook has a say
  function fishSay(cmd, sender, R){
    const f = fishOf(sender);
    if (!f){ R(cmd === "swim" ? "🏊 Nobody's fishin' for you right now, sugar. ?struggle is for gettin' yourself out." : "🌊 Nobody's fishin' for you right now, sugar."); return; }
    f.mod = cmd === "swim" ? -2 : 2;
    if (cmd === "sink") rec(sender).fishSank = (rec(sender).fishSank || 0) + 1;
    emote((cmd === "swim" ? "🏊 " : "🌊 ")+fishLine(cmd, sender, { c: plainName(f.by) }), sender);
    R(cmd === "swim" ? "🏊 You kick for the bank. The next reel's easier." : "🌊 You let it have you. The next reel's harder.");
  }

  // ── landed ──
  function fishLanded(t, f){
    state.fish.delete(t);
    const r = rec(t), ra = rec(f.by), p = prodOf(t) || {}, eggs = (p.eggs && p.eggs.n) || 0, v = { c: plainName(f.by) };
    // the eggs bet on the water's clutch is off: it never got to lay
    { const eb = state.bets && state.bets.get(t); if (eb){ state.bets.delete(t); for (const s of eb.stakes) earnRibbons(s.by, s.n, "a bet called off", 0, true); } }
    trapStop(t, 0);
    emote(fishLine("landed", t, v), t);
    later(() => { if (charFor(t)) emote("🎣 "+fishLine("line", t, v), t); }, 2500);
    // on the line: a lead, for a quarter of an hour
    state.leashes.set(t, f.by);
    const leashAt = Date.now();
    later(() => { if (state.leashes.get(t) === f.by && Date.now() - leashAt >= CFG.FISH.LINE_MIN*60000 - 1000){ state.leashes.delete(t); if (charFor(t)) tell(t, "🎣 "+plainName(f.by)+" unhooks you at last, sugar. Off you go, drippin'."); } }, CFG.FISH.LINE_MIN*60000);
    ra.fishLanded = (ra.fishLanded || 0) + 1; r.fishCaught = (r.fishCaught || 0) + 1;
    earnRibbons(f.by, CFG.FISH.RIBBONS, "landin' "+plainName(t)+" out of the pond");
    try { featCheck(f.by); } catch(e){ warn("fish feat:", e); }
    // Catch of the Day: the fullest landed today
    const day = new Date().toDateString(), cd = L.fishDay;
    if (eggs > 0 && (!cd || cd.day !== day || eggs > cd.eggs)){
      L.fishDay = { day, mn: t, by: f.by, eggs };
      later(() => { if (charFor(t)) emote(fishLine("catchDay", t, { c: plainName(f.by), x: eggs+" eggs" }), t); }, 5000);
      r.catchOfDay = (r.catchOfDay || 0) + 1;
    }
    saveLedger();
    state.fishPick = state.fishPick || new Map();
    state.fishPick.set(f.by, { t, until: Date.now() + CFG.FISH.PICK_S*1000 });
    tell(f.by, "🎣 You landed "+plainName(t)+"! They're on your line for "+CFG.FISH.LINE_MIN+" minutes. What'll you do with your catch? ?fish weigh (the cattle scale), ?fish milk (right here on the bank) or ?fish bucket (the bait bucket, to dry off).");
    tell(t, "🎣 Landed! You're on "+plainName(f.by)+"'s line for "+CFG.FISH.LINE_MIN+" minutes, sugar. Your safeword unhooks you.");
    fishBetsSettle(t, "landed", "Landed");
  }
  function fishPick(sender, what, R){
    const pk = state.fishPick && state.fishPick.get(sender);
    if (!pk || pk.until < Date.now() || !charFor(pk.t)){ R("🎣 You've no fresh catch to deal with, sugar."); return; }
    state.fishPick.delete(sender);
    const t = pk.t, v = { c: plainName(sender) };
    if (what === "weigh"){
      v.x = weighIn(t);
      emote("⚖️ "+fishLine("weigh", t, v), t);
      const r = rec(t); r.fishWeighed = { at: Date.now(), what: v.x, by: sender }; saveLedger();
      R("⚖️ Weighed and written up on the barn board.");
    } else if (what === "milk"){
      if (!makesMilk(t) || milkDenied(t)){ R("🥛 Nothin' to milk out of that one right now, sugar. Weigh 'em or bucket 'em instead."); state.fishPick.set(sender, pk); return; }
      prodTick();
      const got = drainMilk(t, Infinity); saveLedger(); audit(sender, "MILK", t+" "+Math.round(got)+" fish");
      v.x = ml(got);
      emote("🥛 "+fishLine("bank", t, v), t);
      if (got >= 1000) earnRibbons(sender, Math.min(3, Math.floor(got/1000)), "milkin' your catch on the bank");
      R("🥛 "+ml(got)+" off your catch, right there on the bank.");
    } else {
      const where = penIn(t, CFG.FISH.BUCKET_MIN, sender);
      if (!where){ R("🪣 There's no pen to stand the bait bucket in, sugar (?spot set pen). Weigh 'em or milk 'em instead."); state.fishPick.set(sender, pk); return; }
      if (state.leashes.get(t) === sender) state.leashes.delete(t);
      emote("🪣 "+fishLine("bucket", t, v), t);
      R("🪣 In the bait bucket for "+CFG.FISH.BUCKET_MIN+" minutes.");
    }
  }

  // ── the line snaps ──
  function fishSnap(t, f){
    state.fish.delete(t);
    const r = rec(t), v = { c: plainName(f.by) };
    r.fishQuietUntil = Date.now() + CFG.FISH.QUIET_MIN*60000; r.fishSnapped = (r.fishSnapped || 0) + 1;
    emote(fishLine("snap", t, v), t);
    fishHard(t);
    fishBetsSettle(t, "snaps", "The line snapped");
    // a clean sweep for the pond, and an angler with traps on: in they go
    if (f.won === 0 && isSubject(f.by) && !quietNow(f.by) && !heldByTrap(f.by) && nearBy(f.by, t, CFG.FISH.NEAR + 1) && Math.random() < CFG.FISH.DRAG_CHANCE){
      later(() => {
        if (!charFor(f.by) || heldByTrap(f.by)) return;
        emote("🌊 "+fishLine("dragged", t, v), f.by);
        const why = springTrap(f.by, "tentacle", "", true); if (!why){ rec(f.by).trapAt = Date.now(); saveLedger(); }
      }, 3500);
    }
    saveLedger();
  }
  // the harder round: if the water still has them, more beats go in where it's at; if it's done with them, it starts again
  function fishHard(t){
    state.fishHard = state.fishHard || new Set();
    state.fishHard.add(t);
    const run = state.trapRuns && state.trapRuns.get(t);
    const deep = FISH_LINES.deep.slice().sort(() => Math.random() - 0.5).slice(0, CFG.FISH.DEEP_BEATS).map(x => [x]);
    if (run && FISH_KINDS.test(run.kind)){
      run.beats.splice(run.i, 0, ...deep);
      const r = rec(t); if (r.penned && r.penned.trap) r.penned.until += deep.length*CFG.TRAP_BEAT_S*1000;
    } else later(() => { if (charFor(t) && !heldByTrap(t)){ const why = springTrap(t, "tentacle", "", true); if (!why){ rec(t).trapAt = Date.now(); saveLedger(); const run2 = state.trapRuns && state.trapRuns.get(t); if (run2) run2.beats.splice(Math.min(2, run2.beats.length - 1), 0, ...deep); } } }, 3000);
  }
  // (the thing in the water asks, when it lays: twice the eggs after a snapped line, 10u-traps.js tentacleScene)
  function fishHardEggs(mn){ return !!(state.fishHard && state.fishHard.delete(mn)); }

  // ── bets: landed or snaps (?bet, 10y3-trap-ranks.js) ──
  function fishBets(t){
    const near = (W.ChatRoomCharacter || []).map(c => c.MemberNumber).filter(m => m !== t && m !== CFG.BOT_MEMBER && rec(m) && (rec(m).roles || []).length && !quietNow(m) && nearBy(t, m, 6));
    if (!near.length) return;
    state.betsFish = state.betsFish || new Map();
    state.betsFish.set(t, { what: "fish", line: 0, kind: "fish", at: Date.now(), stakes: [] });
    const f = fishOf(t);
    for (const m of near) if (!f || m !== f.by) tell(m, "🎲 "+plainName(f ? f.by : 0)+"'s fishin' "+plainName(t)+" out of the pond. ?bet <ribbons> landed or ?bet <ribbons> snaps. Up to "+CFG.BET_MAX+" ribbons, double back if you're right.");
  }
  function fishBetsSettle(t, result, how){
    const bet = state.betsFish && state.betsFish.get(t); if (!bet) return;
    state.betsFish.delete(t);
    settleBets(t, bet, result, how);
  }

  addCommand("fish angle", { topic: "traps", run: (c) => fishCast(c.sender, c.args, c.R) });
  addCommand("reel", { topic: "traps", run: (c) => fishReelCmd(c.sender, c.R) });
  addCommand("swim sink", { topic: "traps", run: (c) => fishSay(c.cmd, c.sender, c.R) });
  if (W.__FARMHAND_TEST__) Object.assign(W, { __fish: () => state.fish || new Map(), __fishDiff: (t) => fishDiff(t, fishOf(t) || { by: 0 }), __fishLines: () => FISH_LINES });
