  /* WHAT'S IN THIS FILE (10y1-gear-fuse.js)
     GEAR THAT FUSES (Dec 29, Laynie's list: "gear that fuses the longer it's worn", for the wild traps' gear). What a
     wild trap leaves on somebody (keep: it stays till somebody ELSE takes it off, 10z8-wild-traps.js) grows in by the hour:
       • snug (CFG.FUSE.SNUG_H, 1 h): warm as skin, and it fits like it grew there
       • takin' (TAKE_H, 3 h): the edges have gone soft and started to grow into the skin
       • fused (FUSED_H, 6 h): part of them now. Somebody else has to work at it twice: the first go, it peels half away
         and creeps back (their Companion says so and puts it back: marks.js fusedTug); a second go within TRY_GAP_MIN
         minutes and it comes away, slow, and leaves the skin pink and tender (wildGearFreed says so)
     Each stage adds a line to the piece's description, so anybody inspectin' it reads how far it's gone. One line a
     piece, picked by its name and when it went on, so the description only changes when the stage does.
     The symbiotes, the parasite and the livin' suit grow by their own stages already. Their SAFEWORD takes it all off
     at once, fused or not, as ever.
  */
  if (!CFG.FUSE) CFG.FUSE = { SNUG_H: 1, TAKE_H: 3, FUSED_H: 6, TRY_GAP_MIN: 5 };
  const FUSE_LINES = {
    1: ["It's warmed to their skin now and sits snug, like it was made on them.",
        "It's taken their shape: warm, close, and in no hurry to go anywhere.",
        "Hours on, it's gone warm as skin and fits like it grew there.",
        "It doesn't feel like somethin' put on them any more. It feels like somethin' they've always had."],
    2: ["The edges have gone soft and started to take. Where it touches, it's growin' into the skin.",
        "It's knittin' in at the edges, soft and warm, and it tugs at the skin when they move.",
        "Somewhere along the way it stopped bein' somethin' they wear. The edges are takin' hold.",
        "Run a finger round the edge and there's no edge left to find, only a warm ridge where it's growin' in."],
    3: ["It's part of them now, fused right in. It'd take somebody else two goes to peel it loose.",
        "There's no seam left where it meets the skin. It's theirs now, or they're its. Gettin' it off takes somebody else, and more than one try.",
        "Fused. It moves when they breathe, warm and settled. Somebody else would have to work at it twice to get it off.",
        "It's grown in for good. The skin's taken it like a brand takes. It'll take two goes from somebody else to free them."],
  };
  // how far a kept piece has grown in: 0 (fresh) to 3 (fused)
  function fuseStage(g, now){
    if (!g || !g.keep) return 0;
    now = now || Date.now();
    if (!g.at) g.at = now;   // (a piece from before Dec 29: counted from when the farm first noticed it)
    const h = (now - g.at) / 3600000, F = CFG.FUSE;
    return h >= F.FUSED_H ? 3 : h >= F.TAKE_H ? 2 : h >= F.SNUG_H ? 1 : 0;
  }
  // their gear list (farmGearFor), each kept piece with how far it's grown in: its stage line, and fuse: n. In place.
  function fuseGear(mn, out){
    const r = rec(mn); if (!r || !r.gear) return out; const now = Date.now();
    for (let i = 0; i < out.length; i++){
      const g = out[i], src = r.gear[g.slot]; if (!src || !src.keep || String(src.label) !== String(g.name)) continue;
      const n = fuseStage(src, now); if (!n) continue;
      const pool = FUSE_LINES[n], key = String(src.label) + "|" + src.at;
      let h = 0; for (let k = 0; k < key.length; k++) h = (h * 31 + key.charCodeAt(k)) | 0;
      const line = " " + pool[Math.abs(h) % pool.length];
      out[i] = Object.assign({}, g, { fuse: n, desc: descWith(g.desc, line) });   // (cut back to a whole sentence if need be: 10y1b-gear-model.js)
    }
    return out;
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __fuseStage: (g, t) => fuseStage(g, t) });
