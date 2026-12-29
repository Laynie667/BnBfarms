  /* WHAT'S IN THIS FILE (10y-farm-gear.js)
     REAL GEAR the farm puts on somebody and takes off again: the plug a trap leaves in, growth cups, the clamp,
     the winch chain, the feed funnel, snare rope, and the parasite's lips or belt.
     The bot only keeps the list (r.gear: slot → { label, desc, until }). Their own Companion does the wearin':
     it makes their character match the list it's sent, so a piece goes on when it's listed and comes off the
     moment it isn't (time up, the trap's done, the safeword), and a piece pulled off early is put back.
     Trap gear only goes on somebody who switched "Farm can put real gear on me" on in their Companion's Toggles.
     The parasite needs no second switch: ?parasite on is the say-so.
     Slots (the Companion picks the game item): plug · dildo · belt · cups · leash · funnel · arms · legs · ropeFeet · lips · torso · tag · device (Companion 0.23.0+) · hood · mitts (Companion 0.42.0+) · collar (Companion 0.50.0+; never in place of their own)
     The items named on each piece are real game item names, read from the game's own list (Oct 12).
     A piece can name the game items it would rather be ("Tentacles", "Slime") and a colour.
  */
  // what each trap puts on. when: "hold" = while the trap has them · "after" = when it's done with them, for mins
  // slot may be a function of the member (which hole it used)
  const stopperFor = (mn, first) => { const h = openHole(mn, first); return h === "vulva" ? "dildo" : h === "butt" ? "plug" : null; };
  // items: game items to try first for this piece (the Companion falls back to the slot's usual one) · color: its colour
  const SLIME = "#5FAE3A", FLESH = "#C9577A";
  const TRAP_GEAR = {
    pump:     [{ when: "after", slot: mn => stopperFor(mn, "butt"), label: "Pump Bung", items: ["ButtPump", "HollowButtPlug", "InflatableVibeDildo"], mins: 10,
                 desc: "A fat black rubber bung, pumped up inside till it's swollen tight behind the rim, corking a belly the hose left round, taut and sloshin'. It doesn't come out until every drop has soaked in. Each step makes a wet gurgle, each bend makes them groan, and the belly sways heavy as a water skin at the least shift of the hips." }],
    eggs:     [{ when: "after", slot: mn => stopperFor(mn, "vulva"), label: "Egg Post Plug", items: ["EggVibePlugXXL", "PenisDildo"], mins: 15,
                 desc: "The egg post's parting gift: a thick ridged plug seated deep behind a fresh clutch, holdin' every egg in a stretched, slick hole while they settle. The eggs are warm and heavy and they shift at every step, clickin' together inside, and the belly bulges round and lumpy over them. Nothin' gets pushed out till the plug's gone." }],
    tentacle: [{ when: "hold", slot: "arms", label: "The Water's Grip", items: ["Tentacles"], color: FLESH,
                 desc: "Thick, wet, suckered arms wound tight round wrists and elbows, cold as the pond bottom and smellin' of weed and silt, holdin' them spread while the rest of it breeds them. The suckers kiss and pull at the skin, leavin' little round marks, and the coils squeeze in time with whatever's movin' deeper down." },
               { when: "hold", slot: "torso", label: "The Water's Embrace", items: ["TentacleSuit"], color: FLESH,
                 desc: "It has them round the middle too: thick wet arms wound over belly and ribs and across the chest, squeezin' slow, holdin' them up out of the water like a prize catch. Every breath has to push against it. The coils ripple, the suckers latch and let go, and now and then one slides lower just to feel how round the belly's gettin'." },
               { when: "hold", slot: "legs", label: "The Water's Coils", items: ["Tentacles"], color: FLESH,
                 desc: "Slick, muscled coils round both thighs, haulin' them wide apart and keepin' them there, the tips curled round the ankles for good measure. There's no closin' these legs until it has finished layin', and it's in no hurry. Pond water runs off the toes, and the coils tighten each time they try to kick." },
               { when: "after", slot: mn => stopperFor(mn, "vulva"), label: "Slime Seal", mins: 15, items: ["Tentacles", "DoubleEndDildo", "PenisDildo"], color: FLESH,
                 desc: "The thing left the tip of itself behind: a fat knot of livin' flesh buried to the root, warm and pulsin' like a heartbeat, sealin' in a belly packed full of its eggs. It flexes now and then all on its own, and it oozes a little slick. It won't let go till the eggs have settled where it wants them." }],
    boar:     [{ when: "after", slot: mn => stopperFor(mn, "vulva"), label: "Boar's Plug", items: ["FuckPlug", "PenisPlug", "PenisDildo"], mins: 20,
                 desc: "What a boar leaves so nothin' leaks: a hard, waxy plug of its own makin', thick as a wrist and set deep, with a bellyful of hog seed sloshin' behind it. It smells of the wallow, all mud and musk, and it's corked in so snug it'll be a good while softenin' before a drop gets past. The mud on their knees dries to a crust meanwhile." }],
    vines:    [{ when: "after", slot: mn => stopperFor(mn, "vulva"), label: "Seed Pod Stem", mins: 10, items: ["Tentacles", "PenisDildo"], color: "#3E8A3A",
                 desc: "A cut length of thick green vine, still rooted inside and drippin' sticky sap, holdin' its seed pods right where it planted them. Little tendrils curl and tickle along the rim, the pollen's left everything flushed and achin', and it smells like a hothouse in summer rain. The pods sit snug and heavy inside, waitin' to take." }],
    slime:    [{ when: "after", slot: "arms", label: "Slime Sleeves", mins: () => CFG.TRAP_STICKY_MIN, items: ["Slime"], color: SLIME,
                 desc: "Thick green slime still clingin' from fingertips to shoulders, warm and tacky as half-set jelly, stringin' between arm and ribs with every move and gluin' the wrists together if they get close. It ate the sleeves right off them and it's still hungry for more cloth. Everything they reach for comes away sticky and slow." },
               { when: "after", slot: "legs", label: "Slime Stockings", mins: () => CFG.TRAP_STICKY_MIN, items: ["Slime"], color: SLIME,
                 desc: "Slime coatin' both legs to the hip like green stockings, oozin' down the thighs and suckin' at the floor with every heavy step, so each stride leaves a wet print and a long string behind. It's slowed them to a waddle. Whatever bits of it crawled up inside are still in there too, wrigglin' warm." }],
    clamp:    [{ when: "after", slot: "belt", label: "Denial Clamp", items: ["SteelChastityPanties", "HeavyDutyBelt", "MetalChastityBelt"], mins: () => CFG.TRAP_DENY_MIN,
                 desc: "Cold steel locked down over everything worth touchin', a padlock danglin' at the front. Inside, somethin' soft licks and hums and stops, licks and hums and stops, over and over, always just shy of enough. Half an hour of that, kept right on the edge. No cumming until it lets go, and squirmin' only makes it slower." }],
    cups:     [{ when: "after", slot: "cups", label: "Growth Cups", items: ["NippleSuctionCups"], mins: 30,
                 desc: "Two wide glass bells suckin' hard at swollen teats, drawin' them long and dark and fat into the glass. The pull never lets up: a deep, achin' tug that throbs with the pulse and leaves the skin flushed tight. They stay on until these tits are a size bigger, and they'll be runnin' double by the time the cups pop off." }],
    milker:   [{ when: "hold", slot: "cups", label: "Trap Milker", items: ["LactationPump"], desc: "Steel milking cups latched on with a greedy, wet pull, nipples drawn long down the glass, pumpin' this animal dry whether there's anything left in 'em or not. The motor chugs a steady beat, the hoses jerk with every draw, and there's no slippin' out: shake a cup loose and it snaps right back on. Held right there till drained." }],
    winch:    [{ when: "after", slot: "leash", label: "Winch Chain", items: ["CollarChainShort", "CollarChainMedium"], mins: () => CFG.TRAP_WINCH_MIN,
                 desc: "The short winch chain that dragged them across the yard on their toes, in front of everybody, like a heifer goin' to market, and dumped them in the pen. It's still clipped on, cold links swingin' against the chest and rattlin' at every move, the end left danglin' for the next hand that wants to lead them somewhere." }],
    chute:    [{ when: "hold", slot: "funnel", label: "Feed Chute", items: ["FunnelGag"], desc: "A wide rubber funnel strapped between the teeth and buckled tight behind the head, the throat held open wide. A hopper of warm, sweet corn mash tips and pours down it, swallow after swallow after swallow, until this belly is round and tight as a drum. Whatever spills runs down the chin and gets scooped right back in." }],
    snare:    [{ when: "hold", slot: "arms", label: "Snare Rope", desc: "Rough hemp rope cinched round both wrists and hauled up overhead to a branch, stringin' them out on tiptoe, helpless while the little machine teases. Every twitch makes the knots bite a little deeper and the rope creak against the bark. Arms achin', body on show, and nothin' to do but take it and squirm." },
               { when: "hold", slot: "ropeFeet", label: "Snare Hobble", desc: "Rope looped round both ankles and staked out to either side, pullin' the legs wide apart and holdin' them there. Everything between them is on show to the whole pasture and right out of their own reach, which is just how the little machine likes it. Dew wets the rope, and it draws tighter as the minutes pass." }],
    breeder:  [{ when: "hold", slot: "arms", label: "Breedin' Frame Cuffs", items: ["SteelCuffs", "WristShackles", "LeatherCuffs"], desc: "Padded steel cuffs lockin' both wrists to the breeding frame, folded over a leather-topped bar with hips up and knees spread, held still for the machine like a mare tied for the stud. Every stroke of the machine shoves them forward against the cuffs and drags them back again, and the frame squeaks along in time." }],
    kennel:   [{ when: "hold", slot: "leash", label: "Kennel Lead", items: ["CollarLeash", "ChainLeash"], desc: "A short chain lead clipped from the collar to the ring at the back of the kennel. Long enough to get on all fours, long enough to present for the mastiff, not long enough to reach the door. The straw's flattened and warm, the bowl says GOOD PET, and the whole kennel smells of big dog." }],
    wolves:   [{ when: "after", slot: mn => stopperFor(mn, "vulva"), label: "Pack's Knot", items: ["PenisDildo", "PenisPlug"], mins: 10, color: "#B3323A",
                 desc: "The last wolf's knot, still swollen fat inside and throbbin', tyin' them to a bellyful of the whole pack's seed until it finally goes down. Every one of the wolf-men knotted them in turn, and this one's the stubbornest. It twitches with each heartbeat, and the little leak round it puddles under their knees." }],
    stallion: [{ when: "after", slot: mn => stopperFor(mn, "vulva"), label: "Stud's Stopper", items: ["HollowButtPlug", "PenisDildo"], mins: 10,
                 desc: "A stable hand's rubber stopper, shoved in quick after the stallion pulled out, to keep a mare's worth of horse cum from pourin' down their legs. The belly's swollen tight with it, sloshin' at every waddlin' step, and the stopper creaks under the pressure. The whole stall smells of horse and hay and sweat." }],
    pillory:  [{ when: "after", slot: "ropeFeet", label: "Pillory Spreader", items: ["SpreaderMetal", "HeavySpreaderMetal"], mins: () => CFG.TRAP_PILLORY_MIN,
                 desc: "A notched steel bar locked between the ankles, cranked open so the knees can't meet while they're bent over in the pillory. It leaves every hole on offer to whoever strolls up behind, and it stays clamped on a spell after the boards let go, so the walk home is wide-legged and slow." }],
  };
  function gearOn(mn, slot, label, desc, mins, src, x){
    const r = rec(mn); if (!r || !slot) return false;
    if (gearBlocked(mn, slot)) return false;   // a kind of gear on their "Gear the farm leaves off me" list (Nov 26, Sera's ask)
    r.gear = r.gear || {};
    // a piece a wild trap left (keep) stays till somebody else takes it off: another trap's gear doesn't push it out of its
    // spot; nor does it push out a piece of their progressive set (10z9b-gear-build.js), kept or not
    const held = r.gear[slot];
    if (held && (held.keep || held.src === "build") && !(x && x.keep) && held.until > Date.now()) return false;
    r.gear[slot] = { label: String(label).slice(0, 28), desc: String(desc || "").slice(0, CFG.GEAR_DESC_MAX), until: Date.now() + Math.max(0.5, mins || 5)*60000, src: src || "trap", at: Date.now() };   // (at: when it went on, for how far a kept piece has grown in: 10y1-gear-fuse.js)
    if (x && x.items) r.gear[slot].items = x.items.slice(0, 4); if (x && x.color) r.gear[slot].color = x.color;
    if (x && x.opt) r.gear[slot].opt = String(x.opt).slice(0, 30);   // how it's set: "Hogtied", "Wide"… (the Companion's GEAR_OPT has the usual)
    if (x && x.only) r.gear[slot].only = true;   // only the items it names, or nothin' (a costume piece the game might not have: Oct 27)
    if (x && x.keep) r.gear[slot].keep = true;   // stays till somebody else takes it off: what a wild trap leaves (10z8-wild-traps.js)
    // a modular item's settings (the stake: mud, a chain lead) and a sign's words ("Free / To / Breed"): Nov 20, the wild kits
    if (x && x.rec && typeof x.rec === "object") r.gear[slot].rec = Object.fromEntries(Object.entries(x.rec).filter(([k, v]) => /^[a-z]{1,3}$/.test(k) && Number.isInteger(v) && v >= 0 && v < 20).slice(0, 8));
    if (x && Array.isArray(x.text)) r.gear[slot].text = x.text.slice(0, 3).map(s => String(s).slice(0, 12));
    if (!(x && x.quiet)){ saveLedger(); syncCompanions(true); }   // (a whole kit goes on, then it's saved and sent once)
    return true;
  }
  function gearOff(mn, slot, src){
    const r = rec(mn); if (!r || !r.gear) return false;
    let did = false;
    for (const k of Object.keys(r.gear)) if ((!slot || k === slot) && (!src || r.gear[k].src === src)){ delete r.gear[k]; did = true; }
    if (did){ saveLedger(); syncCompanions(true); }
    return did;
  }
  // a trap starts on them / is done with them / is stopped short
  function trapGearStart(mn, kind){
    const g = TRAP_GEAR[kind]; if (!g) return null;
    const r = rec(mn), holdMin = r.penned && r.penned.trap ? Math.max(1, (r.penned.until - Date.now())/60000) : 3;
    // which slot each piece uses is settled now, before anything's on them
    const plan = g.map(x => Object.assign({}, x, { slot: typeof x.slot === "function" ? x.slot(mn) : x.slot }));
    for (const x of plan) if (x.when === "hold" && x.slot) gearOn(mn, x.slot, x.label, x.desc, holdMin + 0.5, "hold", x);
    return plan;
  }
  function trapGearDone(mn, plan){
    gearOff(mn, null, "hold");
    if (plan && wildOn(mn)){ wildGear(mn, plan); try { buildAfterTrap(mn, 2); } catch(e){ warn("gear build:", e); } return; }   // a wild trap: what it leaves stays till somebody else takes it off (10z8-wild-traps.js); and two pieces of a progressive set
    for (const x of (plan || [])) if (x.when === "after" && x.slot) gearOn(mn, x.slot, x.label, x.desc, tmin(mn, typeof x.mins === "function" ? x.mins() : x.mins), "trap", x);
    try { buildAfterTrap(mn, 1); } catch(e){ warn("gear build:", e); }   // the next piece of their progressive set (10z9b-gear-build.js)
  }
  function farmGearTick(now){
    for (const [k, r] of Object.entries(L.people)){
      if (!r.gear) continue;
      let did = false;
      let wild = false;
      for (const s of Object.keys(r.gear)) if (r.gear[s].until <= now){ if (r.gear[s].src === "wild") wild = true; delete r.gear[s]; did = true; }
      if (wild) wildDressSoon(Number(k));   // (a wild trap's kit, its days up: their clothes back, 10z8-wild-traps.js)
      if (did){ saveLedger(); state.gearDirty = true; }
    }
    if (state.gearDirty){ state.gearDirty = false; syncCompanions(true); }
  }
  // what their Companion should have on them right now
  function farmGearFor(mn){
    const r = rec(mn), now = Date.now(), out = [];
    for (const [slot, g] of Object.entries((r && r.gear) || {})) if (g.until > now) out.push(Object.assign({ slot, name: g.label, desc: g.desc, until: Math.ceil(g.until/60000)*60000 }, g.items ? { items: g.items } : {}, g.color ? { color: g.color } : {}, g.opt ? { opt: g.opt } : {}, g.only ? { only: true } : {}, g.keep ? { keep: true } : {}, g.rec ? { rec: g.rec } : {}, g.text ? { text: g.text } : {}));
    if (mn === CFG.BOT_MEMBER) for (const g of seasonCostume()) out.push(g);   // the farm girl dressed for the season (10y9m-seasons.js)
    if (parasiteOn(mn)) for (const g of parasiteGear(mn)) out.push(g);
    for (const g of stallGear(mn)) out.push(g);   // strapped into the milkin' stall, their own switch (10k3-stall-gear.js)
    if (suitOnNow(mn)) for (const g of suitGear(mn)) out.push(g);
    for (const g of symGear(mn)) out.push(g);   // a symbiote, as far as it's grown (10v5-symbiote-spread.js)   // the livin' suit, as far as it has spread (10y5-cursed.js)   // lips, suckers, root: whatever has bloomed (10v2-parasite-more.js)
    fuseGear(mn, out);   // what a wild trap left, as far as it's grown in (10y1-gear-fuse.js)
    // WORDS ON GEAR (Dec 29): the farm's own collars say who they're on, in gold letters across the front: their rank,
    // their unit number, their kind. Everybody's Companion reads it off the description and draws it (shared/ink/gearwords.js)
    if (CFG.GEAR_WORDS) for (let i = 0; i < out.length; i++){
      const g = out[i];
      if (g.slot !== "collar" || !g.desc || /\b(letter\w*|reading|engraved|embroidered)\b/i.test(g.desc)) continue;
      const w = gearWordFor(mn); if (!w) continue;
      const add = " Gold letters across the front read: " + w + ".";
      out[i] = Object.assign({}, g, { desc: descWith(g.desc, add) });
    }
    modelGear(mn, out);   // B&B Livestock's maker's mark on what the farm made, where it fits (10y1b-gear-model.js)
    return out;
  }
  // what the farm letters on their collar: a drone's unit, a broodmother's rank, a prize's ribbon, else their kind
  function gearWordFor(mn){
    try {
      const d = typeof dyDrone === "function" ? dyDrone(mn) : null;
      if (d && d.unit != null) return String(droneUnitName(d.unit)).toUpperCase().slice(0, 12);
      if (isSubject(mn) && rankOfSubject(mn) >= 2) return String(subjRankName(mn)).toUpperCase().slice(0, 12);
      if (!hasRole(mn, ROLE.LIVESTOCK)) return "PROPERTY";
      const a = String(ANIMAL_WORD[speciesKey(mn)] || "stock").toUpperCase();
      return (tierOf(mn) === "prize" ? "PRIZE " + a : a).slice(0, 12);
    } catch(e){ return "PROPERTY"; }
  }
  // the proprietors' own card: who's signed up, what's set, what's runnin'
  function trapAdminFor(){
    const subs = Object.values(L.people).filter(x => isSubject(x.mn));
    return { subjects: subs.map(x => ({ mn: x.mn, name: plainName(x.mn), here: !!charFor(x.mn), n: x.trapN || 0, paused: !!x.trapsOff })),
             spots: trapSpots().map(([n]) => n), water: waterSpots().map(([n]) => n), nest: (L.nest && L.nest.eggs) || 0,
             hunt: huntOn() ? { until: L.hunt.until, goal: L.hunt.goal, done: L.hunt.done.length } : null, pack: packOn() ? (L.pack ? L.pack.spot : "out") : null };
  }
