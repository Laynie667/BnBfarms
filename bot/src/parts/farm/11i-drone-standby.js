  /* WHAT'S IN THIS FILE (11i-drone-standby.js)
     Standby spots for drones between jobs (Dec 9, drone routines batch 1). Laynie: "maybe some better positions when idle?
     like the back of the map, i might never get seen, so having a few spots drones rotate to when standing by woud be
     good." Between jobs a drone moves on every so often, to a spot where folk actually are, so it gets looked at:
       • the spots: any the proprietors marked standby-<anything> with ?spot set (standby-<kind>-<anything> for one kind
         only), else the farm's own busy places (the barn door, the troughs, the milkin' stalls, the pond's edge, the yard),
         and always the kind's own post too
       • the pick: the most folk within sight (never countin' drones or the farm girl), not on top of another drone, not
         where it stood last; with nobody on the map to see it, it stays where it is
       • every 8 to 15 minutes between jobs; a job walks it off and it comes back to that spot after
       • its Companion's told where it's goin' and what the place is (the barn, the pond...), for its own lines there
       • ?drone send <who> here|<spot>: parks a drone where you stand (or at a spot) for half an hour, no jobs, no movin'
         on. ?drone send <who> back lets it go again. A proprietor, or the drone's own owner or lovers.
       • ?drone spots: the standby spots and who's standin' where
     A nugget comes out of its case for the walk and goes back in where it stops (11e-nugget.js). */
  const DS = {
    EVERY_MIN: [8, 15],    // between moves, between jobs
    FIRST_MIN: 4,          // the first move, after clockin' in
    SEEN: 7,               // folk this close can see it
    CROWD: 2,              // another drone this close is in the way
    PARK_MIN: 30,          // ?drone send: parked this long
  };
  // the farm's own busy places, while nobody's marked standby spots (the barn, the pasture and the pond are where folk are)
  const DS_DEFAULT = ["barn", "trough-2", "milking3", "water-1", "home"];
  const DS_KIND = { labour: ["trough-1", "trough-3"], milking: ["milking1", "milking2"], breeding: ["milking3"], sex: [], pony: [], kennel: [], nugget: [] };
  const DS_PLACE = { barn: "the barn door", trough: "the troughs", milking: "the milkin' stalls", pond: "the pond", yard: "the yard",
                     track: "the track", kennel: "the kennel", doll: "the doll displays", pasture: "the pasture", stocks: "the stocks" };
  function dsSpots(type){
    const names = Object.keys((L && L.spots) || {}), mine = [];
    for (const n of names){
      if (!n.startsWith("standby-")) continue;
      const k = n.slice(8).split("-")[0];
      if (!DRONE_TYPES[k] || k === type) mine.push(n);
    }
    const list = mine.length ? mine : DS_DEFAULT.concat(DS_KIND[type] || []);
    const out = [];
    for (const n of [...new Set(list)]){ const s = spotFor(n); if (s) out.push({ name: n, spot: s, mine: mine.length > 0 && n.startsWith("standby-"+type) }); }
    const post = dronePostOf(type);   // (its own post's always one of them)
    if (post && post.pt) out.push({ name: "post", spot: post.spot || post.pt, post });
    return out;
  }
  // what kind of place a tile is, for the drone's own lines there
  function dsPlaceOf(pt){
    if (!pt) return "yard";
    const near = (re, r) => Object.entries((L && L.spots) || {}).some(([n, s]) => re.test(n) && s && droneDist(s, pt) <= r);
    if (near(/^milking/, 2)) return "milking";
    if (near(/^trough/, 2)) return "trough";
    if (near(/^water/, 2)) return "pond";
    if (near(/^stocks$/, 2)) return "stocks";
    for (const [z, place] of [["track", "track"], ["kennel", "kennel"], ["doll", "doll"], ["pond", "pond"], ["pasture", "pasture"], ["feeding", "trough"], ["barn", "barn"]]){
      try { if (droneZones(z).some(zz => inZone(zz, pt))) return place; } catch(e){ /* no zone */ }
    }
    if (near(/^barn$/, 3)) return "barn";
    return "yard";
  }
  // folk who could look at it: on the map, not drones, not the farm girl
  const dsFolk = (mn) => roomFolk().filter(t => t !== mn && !onShiftDrone(t) && onMap(t)).map(posOf).filter(Boolean);
  function dsPick(d){
    const folk = dsFolk(d.mn); if (!folk.length) return null;   // (nobody to be seen by: it stays put)
    const mate = bondOf(d.mn), at = (x) => (x.post && x.post.stand && x.post.pt) || posOf(x.mn);
    const others = [...dronesNow().values()].filter(x => x !== d && x.mn !== mate && charFor(x.mn)).map(at).filter(Boolean);
    const md = mate && dronesNow().get(mate), mp = md && charFor(mate) ? at(md) : null;   // (its bonded mate, on shift: they stand by together, routines batch 2)
    let best = null;
    for (const c of dsSpots(d.type)){
      const seen = folk.filter(p => droneDist(p, c.spot) <= DS.SEEN).length;
      if (!seen) continue;
      const crowd = others.filter(p => droneDist(p, c.spot) <= DS.CROWD).length;
      const s = seen * 3 - crowd * 5 - (d.stand && d.stand.name === c.name ? 2 : 0) + (c.mine ? 2 : 0) + (mp && droneDist(mp, c.spot) <= DS.CROWD ? 8 : 0) + Math.random() * 2;
      if (!best || s > best.s) best = { s, c };
    }
    return best ? best.c : null;
  }
  const dsParked = (d, now) => !!(d.stand && d.stand.pin && d.stand.pin > (now || Date.now()));
  // walk it there, and tell its Companion where it's goin'
  function dsGo(d, name, spot, why, pin){
    const pt = droneNear(spot), place = dsPlaceOf(spot), now = Date.now();
    d.stand = { name, at: now, place, pin: pin || 0 };
    d.post = { pt, name, spot, stand: true }; d.postAt = now;
    if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "stand", place, word: DS_PLACE[place] || DS_PLACE.yard, X: pt.X, Y: pt.Y, pin: !!pin }, d.mn));
    if (droneAtPost(d.mn, d.post)) return false;
    if (d.type === "nugget" && d.cased){ d.cased = false; caseSend(d, false); }   // (out of the case for the walk; back in where it stops)
    lead(d.mn, pt, false, why || "to stand where folk can see it");
    return true;
  }
  // every 5 seconds, between jobs (droneTick): time to move on?
  function dsTick(d, now){
    if (d.job || d.prog || dsParked(d, now) || drHeld(d, now)) return false;
    if (!d.standNext){ d.standNext = now + DS.FIRST_MIN * 60000; return false; }
    if (now < d.standNext || now - (d.quietAt || 0) < 45000) return false;
    d.standNext = now + droneRand(DS.EVERY_MIN);
    const c = dsPick(d); if (!c) return false;
    if (d.stand && d.stand.name === c.name && droneAtPost(d.mn, d.post)) return false;
    if (c.post){ d.stand = null; d.post = c.post; d.postAt = now; const went = droneToPost(d); if (hasCompanion(d.mn)) enqueue(makeMsg("drone", { do: "stand", place: dsPlaceOf(c.post.pt), word: DS_PLACE[dsPlaceOf(c.post.pt)] || DS_PLACE.yard, X: c.post.pt.X, Y: c.post.pt.Y }, d.mn)); return went; }
    return dsGo(d, c.name, c.spot);
  }
  // ?drone send <who> here|<spot>|back · ?drone spots
  function dsSend(sender, a, R){
    const back = /^(back|free|go|release|off)$/i.test(a[a.length - 1] || "") && a.length >= 2;
    const where = back ? "" : (a.length >= 2 ? String(a[a.length - 1]).toLowerCase() : "here");
    const who = (back || a.length >= 2 ? a.slice(0, -1) : a).join(" ");
    const t = resolveTarget(who);
    if (!t) return R("?drone send <who> here: parks a drone where you're standin' for "+DS.PARK_MIN+" minutes, no jobs, no movin' on. ?drone send <who> <spot> sends it to one of the ?spot spots, ?drone send <who> back lets it go. For proprietors, and the drone's own owner and lovers.");
    const d = dronesNow().get(t);
    if (!d || !charFor(t)) return R(plainName(t)+" isn't on shift as a drone here, sugar.");
    if (!canReleaseDrone(sender, t)) return R("Only a proprietor, or "+plainName(t)+"'s own owner or lovers, can send that drone anywhere.");
    if (back){
      if (!dsParked(d)) return R(droneUnitName(d.unit)+" isn't parked, hon: it's already movin' on by itself.");
      d.stand.pin = 0; d.standNext = Date.now() + 60000;
      audit(sender, "DRONE_SEND", t+" back");
      return R("🤖 "+droneUnitName(d.unit)+" is let go: it picks its own standby spots again.");
    }
    let spot = null, name = where;
    if (where === "here"){ const C = charFor(sender); spot = C && C.MapData && C.MapData.Pos ? { X: C.MapData.Pos.X, Y: C.MapData.Pos.Y } : null; name = "by "+plainName(sender); if (!spot) return R("I can't see where you're standin', sugar: you need to be on the farm map."); }
    else { spot = spotFor(where); if (!spot) return R("There's no spot called "+where+", hon. Plain ?spot shows them, or say here."); }
    if (d.job){ try { droneEndJob(d); } catch(e){ /* fine */ } }
    dsGo(d, name, spot, "sent by "+plainName(sender), Date.now() + DS.PARK_MIN * 60000);
    audit(sender, "DRONE_SEND", t+" "+name);
    return R("🤖 "+droneUnitName(d.unit)+" is sent "+(where === "here" ? "to you" : "to "+where)+", and stays parked there "+DS.PARK_MIN+" minutes: no jobs, no movin' on. ?drone send "+plainName(t)+" back lets it go sooner.");
  }
  function dsList(R){
    const D = [...dronesNow().values()].filter(d => charFor(d.mn));
    const marked = Object.keys((L && L.spots) || {}).filter(n => n.startsWith("standby-")).sort();
    R("🤖 Standby spots: "+(marked.length ? marked.join(", ") : "none marked, so the farm's own busy places ("+DS_DEFAULT.filter(n => spotFor(n)).join(", ")+")")+", and each kind's own post."+
      "\n?spot set standby-1 marks one for any drone where you stand; standby-<kind>-1 (standby-sex-1, standby-nugget-1...) for one kind only."+
      (D.length ? "\n"+D.map(d => "  • "+droneLabel(d)+": "+(d.job ? "on a job" : d.stand ? (dsParked(d) ? "parked " : "standin' ")+"at "+(DS_PLACE[d.stand.place] || d.stand.name) : "at its post")).join("\n") : ""));
  }
  if (W.__FARMHAND_TEST__) W.__dstand = { DS, DS_DEFAULT, dsSpots, dsPlaceOf, dsPick, dsTick, dsGo, dsParked, dsSend };
