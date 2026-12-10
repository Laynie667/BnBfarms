  /* WHAT'S IN THIS FILE (11o-drone-chain.js)
     DAISY CHAINS (Dec 10, the drone routines after batch 4). My pitch, Dec 9: "when three or more drones are idle
     together, the farm can set off a chain: a breedin' drone breeds the nugget while a sex drone services the breeder,
     with lines for each of them". Laynie: "sure".
     • THE FARM GIRL SETS ONE OFF now and then: every three minutes she looks, a third of the time she bothers, never
       more than one in forty minutes. It takes three or more drones on shift, each stood idle three minutes or more,
       within sixteen squares of the front one. A keyholder of every drone in it, or a proprietor, calls one any time:
       ?drone chain go [units, front first]. ?drone chain stop breaks one up.
     • THE CHAIN: the front one takes, and every drone after it gives to the one in front and takes from the one behind.
       The front one's the drone called out in heat, else a nugget on display (it's had where it's kept, the rest come to
       its case), else a sex drone, else whoever. A bonded mate goes right behind its mate. Up to six.
     • WHAT EACH LINK DOES, by what the giver is and what both said yes to:
         breed  a breedin' drone with a cock (the taker let breeders have it), or any drone with a cock (the taker let
                any drone): through the farm's own breedin', so breedable, Fertile, seals and limits still decide
         ride   a sex drone sinks onto the taker's cock (the taker let any drone); the load's in the sex drone
         mouth  any givin' drone's mouth on it, a cock's load swallowed (the taker let any drone; the giver's own oral
                limit rules it out)
         milk   a milkin' drone strips the taker's teats ("may milk me", on unless they said no), bottled with the
                milkin' drone's unit on the label
       The givers are the drones whose work it is: sex, breedin' and milkin' drones, and any drone that picked free use.
       It closes into a ring, most times, when the front one can give to the last.
     • HOW IT GOES: the farm girl calls it, they walk over and line up nose to tail (two and a half minutes to get
       there, or the late one's left out), they link up one at a time, five to eight beats, then it goes off down the
       line from the back: the loads are real (the stud book, a nugget's placard, a sex drone's quota, a milkin' drone's
       shelf and yield), and a denied drone's left right at the edge. After: a breedin' drone thanks its sire and a sex
       drone cleans up, if they're habit. Holdin' still for it is practice for Hold it in, Stay full, Position and
       Hold for the pump.
     • ANYBODY WALKIN' OFF breaks the chain there: the longer side carries on if it's still three, else it's over.
       ?safe from anybody in it ends it for everybody, at once and quietly.
     • ?drone chain: the one goin' now, the week's count, the longest yet, the last few, your own count.
       ?drone chain off keeps you out of them (the Companion: Settings › 🤖 Drones with drones).
  */
  const DCH = { SCAN_MS: 3 * 60000, CHANCE: 0.35, GAP_MS: 40 * 60000, AGAIN_MS: 60 * 60000, IDLE_MS: 3 * 60000, RANGE: 16, MIN: 3, MAX: 6,
    GATHER_MS: 150000, RELEAD_MS: 25000, LINK_MS: 4500, BEAT_MS: 12000, BEATS: [5, 8], FINISH_MS: 4500, NEAR: 2, BREAK: 3, RING_CHANCE: 0.6, KEEP: 12, MILK_SHARE: 0.7 };
  const chainNow = () => state.chain || null;
  const chainSeen = () => state.chainSeen || (state.chainSeen = new Map());
  const chainBoard = () => (L.droneChains = L.droneChains || { n: 0, week: { key: "", n: 0 }, best: null, last: [], lastAt: 0 });
  const chainOff = (mn) => { const r = rec(mn); return !!(r && r.noChain); };
  const inChain = (mn) => { const c = chainNow(); return !!(c && c.m.includes(mn)); };
  const chainUnit = (mn) => { const x = dronesNow().get(mn); return x ? droneUnitName(x.unit) : plainName(mn); };
  const NUM_WORD = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"];
  function chainDenied(mn){ const p = prodOf(mn); return quietNow(mn) || !!(p && p.deniedUntil > Date.now()); }

  // ── who may be in one ──
  // auto: the farm girl's own pick (idle a while, not in one lately); otherwise a keyholder called it
  function chainOk(x, now, auto){
    if (!x || !ddFree(x, now) || chainOff(x.mn) || limitBlocks(x.mn) || dsParked(x, now)) return false;
    if (x.type === "nugget" && !(x.cased && nuggetOpen(x))) return false;
    if (auto && (now - (chainSeen().get(x.mn) || 0) < DCH.AGAIN_MS || !x.idle0 || now - x.idle0 < DCH.IDLE_MS)) return false;
    return true;
  }
  const chainGiver = (g) => g.type === "sex" || g.type === "breeding" || g.type === "milking" || !!(g.x && g.x.free);
  const cockFree = (mn) => makesSemen(mn) && !holeBlocked(mn, "penis");
  const mouthFree = (mn) => sexHoles(mn).includes("mouth") && !holeBlocked(mn, "mouth");
  function rideHole(mn){ const h = sexHoles(mn).filter(x => x !== "mouth" && !holeBlocked(mn, x)); return h.includes("vulva") ? "vulva" : h[0] || null; }
  function chainMilkable(mn){ const p = prodOf(mn); return !!(p && makesMilk(mn) && !milkDenied(mn) && droneLet(mn, "milk") && !limitBlocks(mn, "milk") && p.milk >= 50); }
  // what g can do to t, both havin' said yes, the giver's own kind of work first
  function chainActs(g, t){
    if (!g || !t || g === t || !chainGiver(g)) return [];
    const useOk = droneUseOk(t.mn, "use"), cased = t.type === "nugget";
    const can = {
      breed: cockFree(g.mn) && !!ddHole(t.mn) && (g.type === "breeding" ? droneUseOk(t.mn, "breed") : useOk),
      ride: g.type === "sex" && useOk && !cased && cockFree(t.mn) && !!rideHole(g.mn),
      mouth: useOk && mouthFree(g.mn),
      milk: g.type === "milking" && chainMilkable(t.mn),
    };
    const order = g.type === "breeding" ? ["breed", "mouth"] : g.type === "sex" ? ["ride", "mouth", "breed"] : g.type === "milking" ? ["milk", "mouth", "breed"] : ["mouth", "breed"];
    return order.filter(a => can[a]);
  }
  function chainLink(g, t, act){ return { g: g.mn, t: t.mn, act, hole: act === "breed" ? ddHole(t.mn) : act === "ride" ? rideHole(g.mn) : act === "mouth" ? "mouth" : null }; }

  // ── the plan: front first ──
  function chainGrow(h, pool, range){
    const near = pool.filter(x => x !== h && droneDist(posOf(x.mn), posOf(h.mn)) <= range);
    const m = [h], links = [];
    while (m.length < DCH.MAX){
      const t = m[m.length - 1], last = links.length ? links[links.length - 1].act : "", mate = bondOf(t.mn);
      const cand = near.filter(x => !m.includes(x)).map(g => ({ g, acts: chainActs(g, t) })).filter(c => c.acts.length);
      if (!cand.length) break;
      // (its bonded mate first; then one that can be had in its turn, so the chain goes on; then one that does somethin' different)
      for (const c of cand) c.s = (c.g.mn === mate ? 10 : 0) + (near.some(y => y !== c.g && !m.includes(y) && chainActs(y, c.g).length) ? 3 : 0) + (c.acts[0] !== last ? 2 : 0) + Math.random() * 2;
      const c = cand.sort((a, b) => b.s - a.s)[0];
      const act = c.acts[0] === last && c.acts.length > 1 && Math.random() < 0.6 ? c.acts[1] : c.acts[0];
      links.push(chainLink(c.g, t, act)); m.push(c.g);
    }
    if (m.length < DCH.MIN) return null;
    let ring = null;
    if (Math.random() < DCH.RING_CHANCE){ const a = chainActs(h, m[m.length - 1]); if (a.length) ring = chainLink(h, m[m.length - 1], a[0]); }   // (a nugget never gives: no ring off one)
    return { m, links, ring };
  }
  function chainPlan(pool, range){
    const score = (x) => (heatCalled(x.mn) ? 4 : 0) + (x.type === "nugget" ? 3 : 0) + (x.type === "sex" ? 1 : 0) + (inHeat(prodOf(x.mn)) ? 1 : 0) + Math.random();
    let best = null;
    for (const h of pool.slice().sort((a, b) => score(b) - score(a)).slice(0, 4)){
      const p = chainGrow(h, pool, range);
      if (p && (!best || p.m.length > best.m.length)) best = p;
      if (best && best.m.length >= Math.min(DCH.MAX, pool.length)) break;
    }
    return best;
  }
  // a keyholder's own order, front first: every one has to be able to give to the one in front
  function chainFixed(list){
    const links = [];
    for (let i = 1; i < list.length; i++){
      const a = chainActs(list[i], list[i - 1]);
      if (!a.length) return { why: droneUnitName(list[i].unit) + " has nothin' it can do to " + droneUnitName(list[i - 1].unit) + " that they've both said yes to" };
      links.push(chainLink(list[i], list[i - 1], a[0]));
    }
    const ra = chainActs(list[0], list[list.length - 1]);
    return { m: list, links, ring: ra.length && Math.random() < DCH.RING_CHANCE ? chainLink(list[0], list[list.length - 1], ra[0]) : null };
  }

  // ── where they stand: nose to tail from the front one (a nugget: at its case) ──
  function chainSpot(p, taken){
    if (!p) return null;
    const near = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,1],[2,-1],[-2,-1],[1,2],[-1,2],[1,-2],[-1,-2]];
    for (const [dx, dy] of near){ const x = p.X + dx, y = p.Y + dy; if (x >= 0 && y >= 0 && !taken.has(x+","+y) && !droneBlocked(x, y)) return { X: x, Y: y }; }
    return { X: p.X, Y: p.Y };
  }

  // ── the farm girl's own lines (in the room, about the whole chain) ──
  // %h the front one, %e the last, %k how many (a word), %L every link, %b who called it or broke it up
  const CH_FARM = {
    call: [
      "The farm girl looks over the idle drones, counts %k of them stood about doin' nothin', and snaps her fingers. \"Nose to tail, the lot of you. %h's at the front.\"",
      "\"Idle drones are wasted drones,\" the farm girl says to nobody in particular, and starts pointin'. %k of them, lined up behind %h.",
      "The farm girl claps twice. Every idle visor in earshot turns her way. \"Daisy chain. %h, you're the front. The rest of you, fall in behind.\"",
      "A whistle from the farm girl, the one the drones all know. %k units stop what they weren't doin' and file over toward %h.",
      "The farm girl spots %k drones loafin' about and grins. \"Since you're all stood there anyway.\" She sends them to %h, one behind the other.",
      "\"Daisy chain,\" the farm girl announces, like she's callin' a square dance. %k drones go to it, %h at the head of the line.",
      "The farm girl's had enough of watchin' drones stand about. \"Chain up. %h first, then the rest of you, each one on the next.\"",
      "The farm girl jingles the keys on her belt. \"Right. %k of you, one long line, %h at the front. Go on.\"" ],
    callby: [
      "%b wants a chain, so the farm girl lines one up: %k drones, %h at the front.",
      "On %b's say-so the farm girl whistles up %k drones and sends them to %h, nose to tail.",
      "\"You heard %b,\" says the farm girl. \"Daisy chain. %h first.\" %k drones go to it.",
      "%b calls for a chain. The farm girl points: %h at the front, the rest behind, %k in all.",
      "The farm girl gets %b's nod and claps her hands. %k drones, one long line, startin' with %h.",
      "%b's orderin' up a daisy chain. The farm girl's happy to oblige: %k drones, %h leadin'." ],
    start: [
      "The chain's together: %L.",
      "There they go, %k drones joined up nose to tail: %L.",
      "The farm girl walks the length of it, checkin' every link: %L. She nods. \"Good. Get on with it.\"",
      "Linked up and workin': %L.",
      "%k drones and not a gap between 'em: %L.",
      "It's a proper daisy chain now. %L.",
      "The farm girl reads the chain off like a shoppin' list: %L. \"Lovely.\"" ],
    ring: [
      "And %h reaches back to %e and closes it: not a line now, a ring. No front, no back, just drones.",
      "%h won't be left out. It takes %e, and the chain closes into a circle.",
      "The ends meet. %h on %e, and the daisy chain's a daisy ring.",
      "\"Close it,\" says the farm girl, and %h does: the front of the chain takes the back, and round it goes.",
      "The chain bites its own tail: %h on %e. Every drone in it is givin' and gettin' now.",
      "A ring, now. %h gets %e, and there's nowhere in it to rest." ],
    beat: [
      "The whole chain rocks together, one long wet rhythm from %e back up to %h.",
      "Somewhere in the middle of the chain a visor flickers. The beat doesn't miss.",
      "The farm girl leans on a post and watches the chain work like it's the weather. \"Keep that pace.\"",
      "Every drone in the line is moanin' on the same beat now, %k mask speakers buzzin' in time.",
      "The chain's slick from one end to the other. Nobody in it's stopped once.",
      "Folk passin' slow down to look. %k drones, one long wet rhythm, and %h at the front takin' all of it.",
      "\"Steady,\" the farm girl says, and the chain steadies, every link at once.",
      "The noise the chain makes carries right across the barn: slaps and gasps and %k visors chimin' out of step." ],
    finish: [
      "It goes off down the line like a row of dominoes, %e first and %h last, and the chain sags apart in a warm, drippin' heap.",
      "One after another the whole chain finishes, back to front, till %h's the last one shakin'.",
      "The farm girl counts them off as they go: %k for %k. \"Good drones.\"",
      "And that's the chain spent. %k drones in a puddle, visors dim and blissed.",
      "The last of them comes with a shudder that runs right back up the line. Then it's quiet, apart from the drippin'.",
      "Done. The farm girl writes it in her book: %k drones, one chain, nothin' wasted.",
      "The chain comes apart slow, link by sticky link, and the farm girl's already lookin' for a mop." ],
    best: [
      "The farm girl chalks it on the barn door: %k in a chain, the longest yet.",
      "\"%k!\" The farm girl's impressed. \"That's a record. It's goin' on the board.\"",
      "A new best for the farm: %k drones in one chain. ?drone chain shows the board.",
      "That's the longest chain the farm's seen: %k. The farm girl writes it down twice to be sure.",
      "The farm girl whistles. %k in a row. Nobody's beaten that.",
      "Record chain, %k long. The farm girl's grinnin' like she made it herself. She sort of did." ],
    stop: [
      "%b breaks the chain up. The drones come apart, drippin' and dazed, and go back to their shifts.",
      "\"That'll do,\" says %b, and the chain comes apart, link by link.",
      "%b calls time on the chain. Every drone in it stops dead and lets go.",
      "The chain's broken up on %b's word. The drones unhook and blink at each other.",
      "%b claps once. The daisy chain falls apart into %k separate, very sticky drones.",
      "On %b's say-so the chain's done. Nobody finished. The drones go back to work achin'." ],
  };
  const ACT_WORDS = {
    breed: (g, t) => g + " buried in " + t,
    ride: (g, t) => g + " ridin' " + t + "'s cock",
    mouth: (g, t, ck) => g + "'s mouth on " + t + (ck ? "'s cock" : ""),
    milk: (g, t) => g + " strippin' " + t + "'s teats",
  };
  function chainWords(c){
    const say = (l) => ACT_WORDS[l.act](chainUnit(l.g), chainUnit(l.t), makesSemen(l.t));
    const parts = c.links.map(say);
    if (c.ring) parts.push("and " + say(c.ring) + " to close the ring");
    return chainUnit(c.m[0]) + " at the front, " + parts.join(", ");
  }
  function chainFarm(kind, c, by){
    const pool = CH_FARM[kind]; if (!pool || !c.m.length) return;
    const said = state.chainFarmSaid || (state.chainFarmSaid = []);
    const fresh = pool.filter(s => !said.includes(s)), from = fresh.length ? fresh : pool;
    const line = from[Math.floor(Math.random() * from.length)];
    said.push(line); if (said.length > 40) said.shift();
    const text = line.replace(/%L/g, chainWords(c)).replace(/%k/g, NUM_WORD[c.m.length] || String(c.m.length)).replace(/%h/g, chainUnit(c.m[0]))
      .replace(/%e/g, chainUnit(c.m[c.m.length - 1])).replace(/%b/g, by ? plainName(by) : "Somebody");
    emote("🌼 " + text.charAt(0).toUpperCase() + text.slice(1), c.m[0], c.m.slice(1));
  }

  // ── startin' one ──
  function chainStart(plan, by){
    const now = Date.now(), D = dronesNow();
    const c = state.chain = { id: now, at: now, by: by || 0, m: plan.m.map(x => x.mn), links: plan.links, ring: plan.ring, step: "gather", leg: now, next: 0, i: 0, fi: 0,
      beats: workRand(DCH.BEATS), spots: {}, anchor: null };
    const taken = droneTaken(); let prev = posOf(c.m[0]);
    c.anchor = prev ? { X: prev.X, Y: prev.Y } : null;
    for (let i = 1; i < c.m.length; i++){ const s = chainSpot(prev, taken); c.spots[c.m[i]] = s; if (s){ taken.add(s.X+","+s.Y); prev = s; } }
    c.m.forEach((mn, i) => {
      const x = D.get(mn); if (!x) return;
      x.job = { kind: "chain", free: true, at: now, chain: c.id, idx: i }; droneBusy(mn, true, "a daisy chain");
      chainSeen().set(mn, now);
      dyStat(x, "chain", (i + 1) + "/" + c.m.length);
    });
    chainBoard().lastAt = now;
    chainFarm(by ? "callby" : "call", c, by);
    const h = D.get(c.m[0]); if (h) dpSay(h, "chain.head", { k: c.m.length, t: chainUnit(c.m[1]) }, 2500);
    c.m.slice(1).forEach((mn, j) => {
      const x = D.get(mn); if (!x) return;
      dpSay(x, "chain.join", { t: chainUnit(c.m[j]), k: c.m.length }, 4000 + j * 1800);
      if (c.spots[mn]) lead(mn, c.spots[mn], false, "to a daisy chain");
    });
    audit(by || CFG.BOT_MEMBER, "DRONE_CHAIN", c.m.join(">"));
    return c;
  }

  // ── lettin' go ──
  function chainRelease(mn, c, key, vars, wait){
    const x = dronesNow().get(mn); if (!x) return;
    if (x.job && x.job.kind === "chain" && x.job.chain === c.id) droneEndJob(x, true);
    dyStat(x, "chain", "");
    if (key) dpSay(x, key, vars || {}, wait == null ? 1500 : wait);
  }
  // why: done (said its piece already), fizzle (never got goin'), lost (somebody walked off), stop (a keyholder), safe, error
  function chainEnd(c, why, by){
    if (!c || state.chain !== c) return;
    state.chain = null;
    if (why === "stop") chainFarm("stop", c, by);
    c.m.forEach((mn, i) => {
      const key = why === "fizzle" ? (i === 0 ? "chain.fizzle" : "") : why === "lost" ? "chain.lost" : "";
      chainRelease(mn, c, key, { t: c.goneUnit || "", k: c.m.length }, 1200 + i * 1500);
      if (why === "safe" && charFor(mn)) tell(mn, "🌼 The chain's come apart, sugar. Back to your shift.");
    });
  }
  // somebody's out of it (walked off, clocked off, late): the longer side carries on if it's still three
  function chainCut(c, idx, why){
    const goneMn = c.m[idx], front = c.m.slice(0, idx), back = c.m.slice(idx + 1);
    const keep = front.length >= back.length ? front : back, drop = c.m.filter(mn => mn !== goneMn && !keep.includes(mn));
    c.goneUnit = chainUnit(goneMn);
    chainRelease(goneMn, c, "");
    c.m = c.m.filter(mn => mn !== goneMn);
    if (keep.length < DCH.MIN){ chainEnd(c, c.step === "gather" ? "fizzle" : "lost"); return true; }
    for (const mn of drop) chainRelease(mn, c, c.step === "gather" ? "" : "chain.lost", { t: c.goneUnit }, 1500);
    c.links = c.links.filter(l => keep.includes(l.g) && keep.includes(l.t));
    if (c.ring && !(c.ring.g === keep[0] && c.ring.t === keep[keep.length - 1])) c.ring = null;
    c.m = keep; c.i = Math.min(c.i, c.links.length);
    c.m.forEach((mn, i) => { const x = dronesNow().get(mn); if (x && x.job && x.job.kind === "chain"){ x.job.idx = i; dyStat(x, "chain", (i + 1) + "/" + c.m.length); } });
    return false;
  }
  // somebody's walked off since it linked up: whoever's furthest from where they were put
  function chainBroken(c){
    const far = (a, b) => droneDist(posOf(a), posOf(b)) > DCH.BREAK;
    if (c.ring && far(c.ring.g, c.ring.t)) c.ring = null;   // (the ring comes open; the chain holds)
    const bad = c.links.filter(l => far(l.g, l.t)); if (!bad.length) return false;
    const home = (mn) => c.spots[mn] || c.anchor, off = (mn) => { const p = posOf(mn), h = home(mn); return p && h ? droneDist(p, h) : 0; };
    const who = [...new Set(bad.flatMap(l => [l.g, l.t]))].sort((a, b) => off(b) - off(a))[0];
    chainCut(c, c.m.indexOf(who), "walked");
    return true;
  }

  // ── every five seconds (droneTick, 11b-drones.js) ──
  function chainTick(now){
    const c = chainNow();
    if (c){ try { chainStep(c, now); } catch(e){ warn("daisy chain:", e); chainEnd(c, "error"); } return; }
    if (now < (state.chainScan || 0)) return;
    state.chainScan = now + DCH.SCAN_MS;
    if (W.__FARMHAND_TEST__ && !W.__chainAuto) return;   // (the tests: only the chain's own sets one off by itself, so no other test gets one by chance)
    if (!inRoom() || now - (chainBoard().lastAt || 0) < DCH.GAP_MS || Math.random() >= DCH.CHANCE) return;
    const pool = [...dronesNow().values()].filter(x => chainOk(x, now, true));
    if (pool.length < DCH.MIN) return;
    const plan = chainPlan(pool, DCH.RANGE);
    if (plan) chainStart(plan, 0);
  }
  function chainStep(c, now){
    const D = dronesNow();
    // off shift, off the map, or its job's not this chain any more (an order, a correction, the safeword)
    const lost = c.m.findIndex(mn => { const x = D.get(mn); return !x || !charFor(mn) || !onMap(mn) || !x.job || x.job.kind !== "chain" || x.job.chain !== c.id; });
    if (lost >= 0){ chainCut(c, lost, "gone"); return; }
    if (c.step === "gather"){
      const late = c.m.filter((mn, i) => i > 0 && droneDist(posOf(mn), posOf(c.m[i - 1])) > DCH.NEAR && !(c.spots[mn] && droneDist(posOf(mn), c.spots[mn]) <= 1));
      if (!late.length){ c.step = "link"; c.i = 0; c.next = now + 2500; chainFarm("start", c); return; }
      if (now - c.at > DCH.GATHER_MS){ chainCut(c, c.m.indexOf(late[0]), "late"); return; }
      if (now - c.leg > DCH.RELEAD_MS){ c.leg = now; for (const mn of late) if (c.spots[mn]) lead(mn, c.spots[mn], false, "to a daisy chain"); }
      return;
    }
    if (now < c.next) return;
    if (c.step === "link"){
      if (chainBroken(c)) return;
      const l = c.links[c.i];
      if (l){ chainLinkOn(c, l, false); c.i++; c.next = now + DCH.LINK_MS; return; }
      if (c.ring && !c.ringOn){ c.ringOn = true; chainLinkOn(c, c.ring, true); later(() => { if (chainNow() === c && c.ring) chainFarm("ring", c); }, 3500); c.next = now + DCH.LINK_MS + 2000; return; }
      c.step = "beat"; c.i = 0; c.next = now + DCH.BEAT_MS; return;
    }
    if (c.step === "beat"){
      if (chainBroken(c)) return;
      c.next = now + DCH.BEAT_MS;
      for (const mn of c.m) arouse(mn, 12, 95);
      const all = c.links.concat(c.ring && c.ringOn ? [c.ring] : []), l = all[c.i % all.length];
      if (l){
        const g = D.get(l.g), t = D.get(l.t), behind = c.m[c.m.indexOf(l.g) + 1], r = Math.random();
        if (behind && g && r < 0.3) dpSay(g, "chain.mid", { t: chainUnit(l.t), c: chainUnit(behind), k: c.m.length });
        else if (g && r < 0.65) dpSay(g, "chain." + l.act + ".beat", { t: chainUnit(l.t) });
        else if (t) dpSay(t, "chain.take.beat", { t: chainUnit(l.g) });
      }
      if (c.i % 3 === 2) chainFarm("beat", c);
      c.i++;
      if (c.i >= c.beats){ c.step = "finish"; c.fi = 0; c.order = c.links.slice().reverse().concat(c.ring && c.ringOn ? [c.ring] : []); c.next = now + 3000; }
      return;
    }
    if (c.step === "finish"){
      const l = c.order[c.fi++];
      if (l){ try { chainFinish(c, l); } catch(e){ warn("daisy chain finish:", e); } c.next = now + DCH.FINISH_MS; return; }
      c.step = "after"; c.next = now + 4000; chainFarm("finish", c); return;
    }
    if (c.step === "after"){ chainAfter(c, now); c.step = "done"; c.next = now + 2000 + c.m.length * 2200; return; }
    if (c.step === "done") chainEnd(c, "done");
  }
  // a link takes hold: the giver says what it's doin', the one it's doin' it to answers
  function chainLinkOn(c, l, ring){
    const D = dronesNow(), g = D.get(l.g), t = D.get(l.t); if (!g || !t) return;
    const behind = c.m[c.m.indexOf(l.g) + 1];
    dpSay(g, ring ? "chain.ring" : "chain." + l.act + ".on", { t: chainUnit(l.t), c: !ring && behind ? chainUnit(behind) : "", k: c.m.length });
    dpSay(t, "chain." + l.act + ".took", { t: chainUnit(l.g) }, 2500);
    arouse(l.g, 10, 95); arouse(l.t, 15, 95);
  }
  // the end of one link: real loads, real milk
  function chainFinish(c, l){
    const D = dronesNow(), g = D.get(l.g), t = D.get(l.t); if (!g || !t) return;
    if (droneDist(posOf(l.g), posOf(l.t)) > DCH.BREAK) return;
    const gu = chainUnit(l.g), tu = chainUnit(l.t), lg = (m) => log("Daisy chain, " + plainName(l.g) + " → " + plainName(l.t) + ": " + m);
    // (a load in the farm's own breedin' counts as a use of whoever took it; without one, it's counted here)
    if (l.act === "breed"){
      let bred = false;
      if (chainDenied(l.g)){ dpSay(g, "chain.denied", { t: tu }); arouse(l.g, 30, 95); }
      else {
        try { okBreed(l.g, l.t); bred = !!cumInto(l.g, l.t, [l.hole || ddHole(l.t) || "vulva"], lg, true); } catch(e){ warn("chain breed:", e); }
        dpSay(g, "chain.breed.done", { t: tu }); arouse(l.g, 100, 100); face(l.g, "afterglow", 60);
        if (bred) chainBred(g, t);
      }
      if (!bred) droneCount(l.t, "uses");
    } else if (l.act === "ride"){
      dpSay(g, "chain.ride.done", { t: tu }); arouse(l.g, 100, 100); face(l.g, "afterglow", 60);
      let got = false;
      if (!chainDenied(l.t)) try { got = !!cumInto(l.t, l.g, [l.hole || rideHole(l.g) || "vulva"], lg, true); } catch(e){ warn("chain ride:", e); }
      if (!got) droneCount(l.g, "uses");
    } else if (l.act === "mouth"){
      dpSay(g, "chain.mouth.done", { t: tu });
      let got = false;
      if (!chainDenied(l.t) && makesSemen(l.t)) try { got = !!cumInto(l.t, l.g, ["mouth"], lg, true); } catch(e){ warn("chain mouth:", e); }
      if (!got) droneCount(l.g, "uses");
    } else if (l.act === "milk"){
      const p = prodOf(l.t), keep = milkCap(l.t) * stallShare(l.t), left = p ? Math.max(0, p.milk - keep) : 0;
      const got = left >= 1 ? drainMilk(l.t, left * DCH.MILK_SHARE) : 0;
      dpSay(g, "chain.milk.done", { t: tu, m: ml(got) });
      if (got >= 1) later(() => { if (dronesNow().get(l.g) === g) dyBottle(g, l.t, got, "chain"); }, 3000);
      saveLedger();
    }
    // practice for holdin' still under it (11h-drone-path.js)
    try {
      const prac = t.type === "breeding" && l.act === "breed" ? "holdit" : t.type === "nugget" ? "full" : t.type === "sex" ? "position" : t.type === "milking" && l.act === "milk" ? "pump" : "";
      if (prac) dpGain(l.t, t.type, prac, "auto");
    } catch(e){ /* only practice */ }
    // the one it was done to: it comes, or it's left right at the edge (milked, it's just achin')
    later(() => {
      if (dronesNow().get(l.t) !== t) return;
      if (l.act === "milk"){ arouse(l.t, 40, 95); return; }
      if (chainDenied(l.t)){ dpSay(t, "chain.denied", { t: gu }); arouse(l.t, 30, 95); }
      else { dpSay(t, "chain.come", { t: gu }); arouse(l.t, 100, 100); face(l.t, "afterglow", 60); }
    }, 2200);
  }
  // bred in a chain: the stud book, a litter to come by number, a nugget's placard
  function chainBred(g, t){
    const S = ddStudOf(), k = g.mn + ">" + t.mn; S.pairs[k] = (S.pairs[k] || 0) + 1; S.n = (S.n || 0) + 1;
    const pg = prodOf(t.mn) && prodOf(t.mn).preg;
    if (pg && (pg.sires || []).includes(g.mn)){ pg.droneSires = pg.droneSires || {}; pg.droneSires[g.mn] = g.unit; }
    if (t.type === "nugget"){
      t.caseLoads = (t.caseLoads || 0) + 1; t.caseFrom = t.caseFrom || {};
      const w = droneUnitName(g.unit); t.caseFrom[w] = (t.caseFrom[w] || 0) + 1;
      const r = rec(t.mn); if (r){ r.drone = r.drone || { ms: 0, shifts: 0 }; r.drone.loads = (r.drone.loads || 0) + 1; }
      nuggetFilled(t.mn);
    }
    saveLedger();
  }
  // after: its manners (habit), the board, everybody's count
  function chainAfter(c, now){
    const D = dronesNow(), all = c.links.concat(c.ring && c.ringOn ? [c.ring] : []);
    c.m.forEach((mn, i) => {
      const x = D.get(mn); if (!x) return;
      const sire = all.find(l => l.t === mn && l.act === "breed"), had = all.find(l => l.g === mn && l.act !== "milk");
      let key = "chain.after", v = { k: c.m.length, t: "" };
      if (x.type === "breeding" && sire && dyHabit(mn, "breeding", "thanksire") && Math.random() < 0.7){ key = "insp.auto.thanksire"; v.t = chainUnit(sire.g); try { dpGain(mn, "breeding", "thanksire", "auto"); } catch(e){ /* practice */ } }
      else if (x.type === "sex" && had && dyHabit(mn, "sex", "cleanup") && Math.random() < 0.6){ key = "use.clean"; v.t = chainUnit(had.t); try { dpGain(mn, "sex", "cleanup", "auto"); } catch(e){ /* practice */ } }
      dpSay(x, key, v, 800 + i * 2200);
    });
    const B = chainBoard(), wk = weekKey();
    B.n = (B.n || 0) + 1;
    if (!B.week || B.week.key !== wk) B.week = { key: wk, n: 0 };
    B.week.n++;
    const units = c.m.map(mn => { const x = D.get(mn); return x ? x.unit : "00"; });
    const entry = { at: now, units, acts: c.links.map(l => l.act), ring: !!(c.ring && c.ringOn), by: c.by || 0 };
    B.last = (B.last || []).concat(entry).slice(-DCH.KEEP);
    const best = !B.best || units.length > B.best.len || (units.length === B.best.len && entry.ring && !B.best.ring);
    if (best) B.best = { len: units.length, units, ring: entry.ring, at: now };
    for (const mn of c.m){ const r = rec(mn); if (r){ r.drone = r.drone || { ms: 0, shifts: 0 }; r.drone.chains = (r.drone.chains || 0) + 1; } }
    if (best && B.n > 1) later(() => chainFarm("best", { m: c.m.slice(), links: c.links, ring: c.ring }), 9000);
    saveLedger();
  }
  // a chain member's own job: it waits on the chain (chainTick does the work); no chain, no job
  function chainMemberStep(d){ const c = chainNow(); if (!c || !d.job || d.job.chain !== c.id || !c.m.includes(d.mn)) droneEndJob(d, true); }
  // ?safe from anybody in it: over for everybody, at once, quietly (15-commands.js)
  function chainSafe(mn){
    const c = chainNow(); if (!c || !c.m.includes(mn)) return;
    chainRelease(mn, c, "");
    c.m = c.m.filter(x => x !== mn);
    chainEnd(c, "safe");
  }

  // ── ?drone chain [on|off|go [units]|stop] ──
  function chainCmd(sender, a, R){
    const w = String(a[0] || "").toLowerCase(), now = Date.now(), c = chainNow();
    if (/^(on|off|yes|no)$/.test(w)){
      const r = rec(sender); if (!r) return R("You need to be on the books for that, sugar. ?apply first!");
      r.noChain = /^(off|no)$/.test(w); saveLedger();
      if (r.noChain && inChain(sender)) chainSafe(sender);
      try { syncCompanions(true); } catch(e){ /* next time */ }
      return R(r.noChain ? "🌼 You're out of the daisy chains, sugar: on shift, the farm girl won't line you up in one. ?drone chain on lets her." :
        "🌼 You're in for daisy chains, sugar. On shift and stood idle with other drones about, the farm girl may line you up nose to tail with them. Who may have you is still your ?drone let drones. ?drone chain off keeps you out.");
    }
    if (/^(stop|break|end)$/.test(w)){
      if (!c) return R("🌼 There's no chain goin' right now, sugar.");
      if (!isProprietor(sender) && !c.m.some(mn => canReleaseDrone(sender, mn))) return R("Only a proprietor, or a keyholder of a drone in it, can break a chain up.");
      chainEnd(c, "stop", sender); audit(sender, "DRONE_CHAIN_STOP", c.m.join(">"));
      return R("🌼 Chain broken up. Nobody in it got to finish.");
    }
    if (/^(go|start|now|call|make)$/.test(w)){
      if (c) return R("🌼 There's a chain goin' already, sugar: " + chainWords(c) + ". ?drone chain stop breaks it up.");
      const names = a.slice(1).map(String).filter(Boolean);
      const mine = (x) => isProprietor(sender) || canReleaseDrone(sender, x.mn);
      let plan;
      if (names.length){
        const list = [];
        for (const n of names){
          const x = dronesNow().get(dyWho(n));
          if (!x) return R("🌼 " + n + " isn't a drone on shift, sugar.");
          if (list.includes(x)) continue;
          if (!mine(x)) return R("Only a proprietor, or a keyholder of every drone in it, can call a chain. " + droneUnitName(x.unit) + " isn't yours to order.");
          if (!chainOk(x, now, false)) return R("🌼 " + droneUnitName(x.unit) + " can't be in a chain just now: " + (chainOff(x.mn) ? "it said ?drone chain off" : x.job ? "it's busy" : x.type === "nugget" && !(x.cased && nuggetOpen(x)) ? "its case is shut" : "it's not free") + ".");
          list.push(x);
        }
        if (list.length < DCH.MIN) return R("🌼 A chain takes three drones or more, sugar, front one first: ?drone chain go 04 07 02.");
        plan = chainFixed(list.slice(0, DCH.MAX));
        if (plan.why) return R("🌼 That chain won't hold: " + plan.why + ". Try them in another order, or let the farm girl pick: ?drone chain go.");
      } else {
        const pool = [...dronesNow().values()].filter(x => chainOk(x, now, false) && mine(x));
        if (pool.length < DCH.MIN) return R("🌼 There aren't three free drones " + (isProprietor(sender) ? "" : "of yours ") + "on shift that'll make a chain, sugar.");
        plan = chainPlan(pool, Infinity);
        if (!plan) return R("🌼 Those drones can't make a chain between them, sugar: nobody's said yes to what the others can do. ?drone let drones decides.");
      }
      const s = chainStart(plan, sender);
      return R("🌼 Chain called: " + s.m.map(chainUnit).join(", then ") + ". They're on their way.");
    }
    // the board
    const B = chainBoard(), r = rec(sender), lines = ["🌼 Daisy chains: three or more drones on shift, idle near each other, lined up nose to tail by the farm girl. Each one gives to the one in front and takes from the one behind."];
    lines.push(c ? "Goin' now" + (c.step === "gather" ? ", gettin' together" : "") + ": " + chainWords(c) + "." : "None goin' right now.");
    lines.push("This week: " + (B.week && B.week.key === weekKey() ? B.week.n : 0) + ". All told: " + (B.n || 0) + ".");
    if (B.best) lines.push("The longest: " + B.best.len + " drones, " + B.best.units.map(droneUnitName).join(", ") + (B.best.ring ? ", closed into a ring" : "") + ".");
    const last = (B.last || []).slice(-3).reverse();
    if (last.length) lines.push("Lately: " + last.map(e => Math.max(1, Math.round((now - e.at) / 60000)) + " min ago, " + e.units.map(droneUnitName).join(" → ") + (e.ring ? ", a ring" : "")).join("; ") + ".");
    if (r) lines.push("You: in " + ((r.drone && r.drone.chains) || 0) + ". " + (r.noChain ? "You've said no to them: ?drone chain on." : "You're in for them on shift: ?drone chain off keeps you out."));
    lines.push("A keyholder of every drone in it, or a proprietor: ?drone chain go [units, front first] calls one; ?drone chain stop breaks one up.");
    R(lines.join("\n"));
  }
  const chainJobWords = (j) => (j && j.kind === "chain" ? "in a daisy chain" : "");
  if (W.__FARMHAND_TEST__) Object.assign(W, { __dchain: { DCH, CH_FARM, chainOk, chainActs, chainPlan, chainFixed, chainStart, chainTick, chainStep, chainEnd, chainCut, chainSafe, chainCmd,
    chainWords, chainBoard, chainNow: () => chainNow(), chainSeen } });
