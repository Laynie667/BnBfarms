/* WHAT'S IN THIS FILE (10y2d-use-tags.js)
   SEE NO EVIL, HEAR NO EVIL (Dec 8, Laynie for Alexia: she's "feeling a little overwhelmed seeing other users use me,
   impregnate me"; and "cum leaking too, it needs to catch that as well"). The farm's goings-on that put somebody's use
   on a body run inside useWith (07-send.js), so every line they say, then or a few beats later, carries the invisible
   tag (shared/usetag.js): who it's about, who did it, what. Somebody watchin' over that person keeps those lines off
   their own screen (the Companion's watchover.js).

   Nothin' here changes what happens: same loads, same catches, same lines, to the same people. Only the tag rides along.

   What's tagged (on: whose body · by: who · what):
     a load (doCum, cumInto, the use bench) · a jar (inseminate, the jar's stud and whoever did it) → bred
     a splatter (paint) → mess · a belly rub on a full belly → use
     the seed comin' back out: a knot slippin' free, sloshin', a seal comin' out, hips-up leaks, drips and the milkin'
       leak (those last two in 08-production.js) → leak
     it took (seedCaught, a climax that catches: 10h-body.js) → caught · showin', due soon (08-production.js) → carry
     labour, the birth, the farrowin' scene, eggs laid → birth (by the sires)
     the farm's own traps and scenes (springTrap and the trap packs, the Halloween fills) → trap, by the farm girl
     somebody else milkin' them by hand (?milk, ?collect: 15-commands.js) → milk / use
   Lines with no somebody behind them (a beast, a toy, the farm's machine) carry an empty "by".
*/
  function useWrap(fn, ctxOf){
    return function(...a){
      let c = null; try { c = ctxOf(...a); } catch(e){ c = null; }
      return c && c[0] ? useWith(c[0], c[1], c[2], () => fn.apply(this, a)) : fn.apply(this, a);
    };
  }
  const useStud = (mn) => { const p = prodOf(mn); return p && p.lastStud ? [p.lastStud] : []; };
  const useSires = (mn) => { const p = prodOf(mn); return p && p.preg && Array.isArray(p.preg.sires) ? p.preg.sires.slice() : []; };

  // loads, jars, splatters
  doCum = useWrap(doCum, (stud, t) => [t, stud, "bred"]);
  cumInto = useWrap(cumInto, (stud, t) => [t, stud, "bred"]);
  paint = useWrap(paint, (stud, t) => [t, stud, "mess"]);
  inseminate = useWrap(inseminate, (sender, t, jarId) => { const j = (L.jars || []).find(x => String(x.id) === String(jarId)); return [t, [sender].concat(j ? [j.stud] : []), "bred"]; });
  bellyRub = useWrap(bellyRub, (src, t) => [t, src, "use"]);
  benchUse = useWrap(benchUse, (sender, args) => {
    let t = 0;
    for (const a of (args || [])){ if (benchHole(a)) continue; const m = resolveTarget(a); if (m && benchedNow(m)) t = m; }
    if (!t){ const p = posOf(sender); t = benchedHere().find(m => { const q = posOf(m); return p && q && Math.max(Math.abs(p.X - q.X), Math.abs(p.Y - q.Y)) <= 2; }) || 0; }
    return t && t !== sender ? [t, sender, "bred"] : null;
  });
  // the seed comin' back out (Laynie, Dec 8: "cum leaking too")
  untie = useWrap(untie, (mn) => { const p = prodOf(mn); return [mn, p && p.tiedTo ? [p.tiedTo] : useStud(mn), "leak"]; });
  sloshTick = useWrap(sloshTick, (mn) => [mn, useStud(mn), "leak"]);
  sealWatch = useWrap(sealWatch, (mn) => [mn, useStud(mn), "leak"]);
  legsUpTick = useWrap(legsUpTick, (mn) => [mn, useStud(mn), "leak"]);
  // it took, carryin', the birth
  seedCaught = useWrap(seedCaught, (mn, sire) => [mn, [sire], "caught"]);
  startLabour = useWrap(startLabour, (mn) => [mn, useSires(mn), "birth"]);
  labourTick = useWrap(labourTick, (mn) => [mn, useSires(mn), "birth"]);
  giveBirth = useWrap(giveBirth, (mn) => [mn, useSires(mn), "birth"]);
  farrowScene = useWrap(farrowScene, (mn, count, kids, sires) => [mn, Array.isArray(sires) ? sires : useSires(mn), "birth"]);
  layScene = useWrap(layScene, (mn) => { const e = prodOf(mn).eggs; return [mn, e && e.by ? [e.by] : [], "birth"]; });
  // the farm's own traps and scenes
  springTrap = useWrap(springTrap, (mn) => [mn, [CFG.BOT_MEMBER], "trap"]);
  anthroScene = useWrap(anthroScene, (mn) => [mn, [CFG.BOT_MEMBER], "trap"]);
  customTrap = useWrap(customTrap, (mn) => [mn, [CFG.BOT_MEMBER], "trap"]);
  hwFill = useWrap(hwFill, (mn) => [mn, [CFG.BOT_MEMBER], "trap"]);
  if (W.__FARMHAND_TEST__) W.__useWith = (on, by, what, fn) => useWith(on, by, what, fn);
