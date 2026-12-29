  /* WHAT'S IN THIS FILE (10y1b-gear-model.js)
     B&B LIVESTOCK, THE FARM'S OWN LINE (Dec 29, Laynie's list: "a B&B Livestock model line for gear, with model numbers
     and version marks", after a player's own branded line). The farm's made gear (steel, leather, rubber, latex, chain, glass)
     carries the maker's mark: B&B Livestock, a model (the piece's initials and a number: Growth Cups is GC-4) and a lot
     (the day of the year it went on), so it reads like stock off a line. Never on what's alive (tentacles, slime, vines,
     a parasite, a symbiote, silk), and only where it fits whole: the gear's own words come first.
     descWith (here, for 10y1-gear-fuse.js and the words on gear too): a line added to a description, the description
     cut back to its last whole sentence when they won't both fit.
  */
  function descWith(base, add){
    base = String(base || ""); add = String(add || ""); const max = CFG.GEAR_DESC_MAX;
    if (base.length + add.length <= max) return base + add;
    let cut = base.slice(0, Math.max(0, max - add.length - 1));
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "), cut.lastIndexOf(".\" "));
    cut = end > cut.length * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "") + "…";
    return cut + add;
  }
  const MADE_RE = /\b(steel|leather|rubber|latex|glass|chains?|buckle\w*|strap\w*|cuffs?|metal|padlock\w*|nylon|plastic|silicone|brass|iron|hemp|rope)\b/i;
  const ALIVE_RE = /\b(tentacle\w*|slime|vines?|flesh|sap|pods?|livin'?|living|alive|pulsin'?|pulsing|silk|webs?|cocoon\w*|leech\w*|parasite|symbiote|sucker\w*|knot)\b/i;
  const MODEL_LINES = [
    " Inside, small: the B&B Livestock maker's mark, model %m, lot %l.",
    " A little brass plate riveted on the side: B&B Livestock, model %m, lot %l.",
    " The maker's mark on the buckle: B&B Livestock, model %m, lot %l. Farm stock, made for stock.",
  ];
  const MODEL_SKIP = new Set(["the", "of", "a", "an", "and", "to"]);
  function modelOf(label, at){
    const words = String(label || "").replace(/['’]s\b/g, "").split(/[^A-Za-z]+/).filter(w => w && !MODEL_SKIP.has(w.toLowerCase()));
    let h = 0; for (const ch of String(label)) h = (h * 31 + ch.charCodeAt(0)) | 0;
    const code = (words.map(w => w[0].toUpperCase()).join("").slice(0, 3) || "BL") + "-" + (1 + Math.abs(h) % 9);
    // (the lot: the day of the year it went on; a piece the farm doesn't time, a fixed one of its own, so it never changes)
    const d = new Date(at || 0), lot = at ? Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) : 1 + Math.abs(h >> 4) % 365;
    return { code, lot: String(lot).padStart(3, "0"), h };
  }
  // their gear list (farmGearFor): the maker's mark on each made piece it fits on. In place.
  function modelGear(mn, out){
    if (!CFG.GEAR_MODEL) return out;
    const r = rec(mn), gear = (r && r.gear) || {};
    for (let i = 0; i < out.length; i++){
      const g = out[i], d = String(g.desc || "");
      if (!d || /B&B Livestock/.test(d) || !MADE_RE.test(d) || ALIVE_RE.test(d) || ALIVE_RE.test(String(g.name || ""))) continue;
      const src = gear[g.slot], m = modelOf(g.name, src && src.label === g.name ? src.at : 0);
      const line = MODEL_LINES[Math.abs(m.h) % MODEL_LINES.length].replace("%m", m.code).replace("%l", m.lot);
      if (d.length + line.length > CFG.GEAR_DESC_MAX) continue;   // (the gear's own words come first)
      out[i] = Object.assign({}, g, { desc: d + line });
    }
    return out;
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __descWith: (b, a) => descWith(b, a), __modelOf: (l, t) => modelOf(l, t) });
