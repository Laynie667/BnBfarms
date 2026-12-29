  /* WHAT'S IN THIS FILE (08-production.js)
     The farm's body systems: milk and semen, sizes, holes and what blocks them, breedin' asks and
     consent, jar insemination (always asks), pregnancy, heat, milkin' stalls, belly rubs, praise and
     degradation, quotas.
  */
  /* ═══════════ PRODUCTION, BREEDING, HEAT ═══════════
     Per person, in r.prod. Everything is opt-in and limit-checked.
     Rates are per hour; amounts are mL. */

  // hard-limit words, by topic. Breeding words also rule out heat.
  const LIMIT_WORDS = {
    breed: /\b(breed\w*|pregnan\w*|impregnat\w*|inflat\w*|cum\w*|creampie\w*|seed\w*)\b/i,
    heat:  /\b(heat|breed\w*|pregnan\w*|impregnat\w*)\b/i,
    milk:  /\b(milk\w*|lactat\w*|udders?)\b/i,
    futa:  /\b(futa\w*|penis|cock)\b/i,
    eggs:  /\b(eggs?|ovipos\w*|clutch)\b/i,
    impact: TRAIN.IMPACT_WORDS,   // a trainer's corrections (11g-train-correct.js, shared/training.js)
    chest: TRAIN.CHEST_WORDS
  };
  const HOLES = ["vulva","butt","mouth"];
  function holeFrom(w){
    w = String(w||"").toLowerCase();
    if (/^(vulva|pussy|cunt|vagina|vaginal)$/.test(w)) return "vulva";
    if (/^(butt|ass|anus|anal)$/.test(w)) return "butt";
    if (/^(mouth|throat|oral)$/.test(w)) return "mouth";
    return null;
  }

  function prodOf(mn){
    const r = rec(mn);
    if (!r) return null;
    if (!r.prod) r.prod = { milk:0, semen:CFG.PROD.SEMEN_CAP, held:{vulva:0,butt:0,mouth:0}, capBonus:0,
                            heat:null, boosts:{}, preg:null, freshUntil:0,
                            offspring:{male:0,female:0,futa:0,litters:0},
                            totals:{milked:0,collected:0,received:0,given:0,sired:0},
                            hasPenis:false, last:Date.now(), lastHeatEmote:0, nextHeatAt:0 };
    return r.prod;
  }
  function limitBlocks(mn, kind){ const r = rec(mn); if (r && r.nursery && r.nursery.role === "little" && r.nursery.space) return true;   /* little space rules out every grown-up thing (10up2-nursery.js) */ return !!(r && LIMIT_WORDS[kind||"breed"].test(r.limits||"")); }
  function speciesKey(mn){
    const s = String((rec(mn)||{}).species||"").toLowerCase();
    const k0 = speciesKeyOf(s); if (k0 && CFG.SPECIES[k0]) return k0;   // "Kitty", "catgirl", "ratslut" (shared/species.js)
    return "default";   // (no more "anywhere inside the word": a "pirate" isn't a rat, a "scatterbrain" isn't a cat)
  }
  function speciesInfo(mn){ return CFG.SPECIES[speciesKey(mn)]; }
  const ml = n => n >= 1000 ? (n/1000).toFixed(1)+" L" : Math.round(n)+" mL";

  // a crafted description as anybody reads it (the game packs long ones, Dec 25: shared/craftdesc.js)
  function craftDesc(c){ return plainDesc(c && c.Description, W); }
  // crafted item text, decoded the same way LSCG does it
  function craftText(item){
    if (!item || !item.Craft) return "";
    let d = item.Craft.Description || "";
    try { if (W.CraftingDescription && typeof W.CraftingDescription.Decode === "function") d = W.CraftingDescription.Decode(d); } catch(e){}
    return ((item.Craft.Name||"")+" | "+d).toLowerCase();
  }
  // "heat inducer", "Heat-Inducer", "heat_inducer" and "heatinducer" all match
  function squash(t){ return String(t||"").toLowerCase().replace(/[^a-z0-9]/g,""); }
  // a body word and a grow/shrink word, in either order, up to 3 words apart:
  // "shrink penis", "penis shrinker", "grow balls", "Big Tit Growth Serum", "pussy stretching" all work
  const SHOT_PARTS = {
    udder:/^(udders?|breasts?|boobs?|tits?|titty|titties|chest|bust|jugs|melons)$/,
    testes:/^(balls?|testicles?|testes|nuts|sack|scrotum)$/,
    penis:/^(penis|penises|cocks?|dicks?|shaft|member)$/,
    knot:/^knots?$/,
    vulva:/^(pussy|pussies|vulva|vagina|vaginal|cunt|twat)$/,
    butt:/^(anal|anus|ass|asshole|butt|butthole|backdoor)$/,
    throat:/^(throat|gag)$/
  };
  const SHOT_UP = /^(grow|grows|growth|growing|enlarg\w*|enhanc\w*|bigger|boost\w*|swell\w*|expand\w*|expansion|inflat\w*|plump\w*|gape|gaper|gaping|stretch\w*|loosen\w*|widen\w*|trainer|training|relax\w*|increas\w*|hyper|engorg\w*|amplif\w*)$/;
  const SHOT_DOWN = /^(shrink\w*|reduc\w*|smaller|tighten\w*|restor\w*|decreas\w*|minimi\w*|slim\w*)$/;
  function partShots(text){
    const w = String(text||"").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), out = [], used = new Set();
    for (let i = 0; i < w.length; i++){
      const part = Object.keys(SHOT_PARTS).find(k => SHOT_PARTS[k].test(w[i]));
      if (!part || out.some(o => o[0] === part)) continue;
      let best = null;
      for (let d = 1; d <= 3 && !best; d++) for (const j of [i+d, i-d]){
        if (j < 0 || j >= w.length || used.has(j)) continue;
        if (SHOT_UP.test(w[j]))   { best = [j, +1]; break; }
        if (SHOT_DOWN.test(w[j])) { best = [j, -1]; break; }
      }
      if (best){ out.push([part, best[1]]); used.add(i); used.add(best[0]); }
    }
    return { pairs: out, rest: w.filter((x,k) => !used.has(k)).join(" ") };
  }
  // the Dispensary's names for my own shots (shared/dose-words.js): its book leaves these to me on my farm, so I read every
  // spellin' of them (Nov 19: "Needy Nectar", "needy-nectar", "Bitterroot", "Hiccup Fizz", "Featherlight", "Heat Mist",
  // "Cup Growth" all used to slip past me, and with me in the room their Dispensary left them to me: nothin' happened)
  const FARM_DOSE_TAG = { denial: "denial", sedative: "sedative", needy: "aphro", hairtrigger: "trigger", bitterroot: "bitterroot", moo: "mooserum",
    hiccup: "hiccup", feather: "feather", heat: "heat", suggestible: "obey", purge: "purge", quicken: "quicken" };
  const FARM_DOSE_SIZE = [["growcup", "udder"], ["growcock", "penis"], ["growballs", "testes"]];
  // (Nov 19; Laynie: "choose the best options for me") "Ass Growth" is my shot that opens the hole, the way my traps,
  // parasites and roulette use it, every spellin' of it (a pussy if it says so); a bigger behind is Booty Growth, the
  // Dispensary's (I keep no size for one). A "Reducing Serum" takes a size off (tits, or the cock or balls it names), the
  // way the Dispensary's does; "shrinking" and a plain "reducing" are still my hold-less shot.
  const gapePart = (t) => { const m = DOSE_WORDS.gape.exec(t); return m && /^(pussy|vulva|vaginal|cunt)/.test(m[0]) ? "vulva" : "butt"; };   // (the hole the phrase names: "PussyGape" too)
  const reducePart = (t) => /\b(cock|penis|dick|shaft)\b/.test(t) ? "penis" : /\b(balls?|testes|testicles?|nuts)\b/.test(t) ? "testes" : /\b(booty|hips?|rear|bum|ass|butt)\b/.test(t) ? null : "udder";
  function sizeTagsIn(text){
    const out = [], flat = squash(text);
    for (const [part, d] of Object.entries(CFG.SIZE_TAGS)){
      if (d.up.some(w => flat.includes(squash(w))))   out.push([part, +1]);
      else if (d.down.some(w => flat.includes(squash(w)))) out.push([part, -1]);
    }
    for (const pr of partShots(text).pairs) if (!out.some(o => o[0] === pr[0])) out.push(pr);
    const low = String(text || "").toLowerCase();
    for (const [id, part] of FARM_DOSE_SIZE) if (DOSE_WORDS[id] && DOSE_WORDS[id].test(low) && !out.some(o => o[0] === part)) out.push([part, +1]);
    if (DOSE_WORDS.gape && DOSE_WORDS.gape.test(low)){ const part = gapePart(low); if (!out.some(o => o[0] === part)) out.push([part, +1]); }
    if (DOSE_WORDS.reducing && DOSE_WORDS.reducing.test(low)){ const part = reducePart(low); if (part && !out.some(o => o[0] === part)) out.push([part, -1]); }
    return out;
  }
  function tagsIn(text){
    text = String(text || "").toLowerCase().replace(everyOf(DOSE_WORDS.reducing), " ");   // (a Reducing Serum is a size off, not my hold-less shot)
    // (Dec 2) a Stretch Tonic is room for an hour, and a belly trainer is worn gear that makes room every 12 hours:
    // neither is my capacity shot, though they say "stretching" and "capacity" (shared/capacity.js)
    const tonic = DOSE_WORDS.stretch.test(text);
    text = text.replace(everyOf(DOSE_WORDS.stretch), " ").replace(everyOf(TRAINER_WORDS), " ");
    // size phrases ("udder reducing", "pussy stretching") come out first so they don't also count as plain "reducing"
    let flat = squash(partShots(text).rest);
    for (const d of Object.values(CFG.SIZE_TAGS)) for (const w of d.up.concat(d.down)) flat = flat.split(squash(w)).join(" ");
    const out = new Set();
    for (const [tag, words] of Object.entries(CFG.TAG_WORDS))
      if (words.some(w => flat.includes(squash(w)))) out.add(tag);
    // and the way a description says it, in whole words (10ur-shots-more.js: "keeps her lactating", "makes him virile")
    const plain = String(partShots(text).rest || text || "").toLowerCase();
    for (const [tag, re] of Object.entries(CFG.TAG_RE || {})) if (re.test(plain)) out.add(tag);
    const low = String(text || "").toLowerCase();
    for (const [id, tag] of Object.entries(FARM_DOSE_TAG)) if (DOSE_WORDS[id] && DOSE_WORDS[id].test(low)) out.add(tag);
    if (tonic) out.add("captemp");
    return out;
  }
  // a message that reaches them anywhere on the map: beep if we're friends, whisper otherwise
  // a private word: a beep if it can reach them, otherwise a whisper (or held for later, see beep())
  function tell(mn, text){ text = wordsFor(mn, text);   /* their own names for themselves (10y7-udders.js) */ if (canBeep(mn)) beep(mn, text); else if (charFor(mn)) whisper(mn, text); else beep(mn, text); }
  const wornCache = new Map();
  function wornTags(mn){
    const hit = wornCache.get(mn), now = Date.now();
    if (hit && now - hit.t < 5000) return hit.v;
    const v = wornTagsNow(mn); wornCache.set(mn, { t:now, v }); return v;
  }
  function wornTagsNow(mn){
    const C = charFor(mn), out = new Set();
    for (const it of ((C && C.Appearance) || [])) for (const t of tagsIn(craftText(it))) out.add(t);
    return out;
  }
  function seePenis(mn){
    const C = charFor(mn); const p = prodOf(mn);
    if (!C || !p || !Array.isArray(C.Appearance)) return;
    p.hasPenis = C.Appearance.some(it => it && it.Asset && it.Asset.Group &&
                 it.Asset.Group.Name === "Pussy" && /penis/i.test(it.Asset.Name||""));
  }
  // how much their belly holds: their own room (shots, trainers, perks, a symbiote's: capBase) plus what they're wearin'
  // and a Stretch Tonic's hour (Dec 2: shared/capacity.js reads how much off each), never past CAP_CEIL
  function capacity(mn){
    return Math.min(CFG.PROD.CAP_CEIL, capBase(mn) + wornCap(mn) + capTempOf(mn));
  }
  function capBase(mn){
    const p = prodOf(mn);
    return CFG.PROD.BASE_CAPACITY + perkCap(mn) + (p ? p.capBonus : 0) + symbioteCap(mn);   // (a symbiote makes room: 10v4-symbiotes.js)
  }
  // a Stretch Tonic's room, while its hour lasts
  function capTempOf(mn){ const p = prodOf(mn), c = p && p.capTemp; return c && c.until > Date.now() ? Math.max(0, Number(c.ml) || 0) : 0; }
  // worn gear that says capacity: as much as it says while it's on (100 mL if it doesn't), times its x. Not a needle, a
  // drip, an injector or a trigger: those dose it (10ur-shots-more.js). And the belly trainers they've got on.
  const capWornCache = new Map();
  function capGear(mn){
    const hit = capWornCache.get(mn), now = Date.now();
    if (hit && now - hit.t < 5000) return hit.v;
    const C = charFor(mn);
    const v = C ? capWorn(C.Appearance, craftText, shotTimes, (it, text) => !tagsIn(text).has("capacity") && !capKinds(text).trainer || isDrip(text) || isInjector(text) || triggerOf(text).length > 0)
                : { worn: 0, trainers: [] };
    capWornCache.set(mn, { t: now, v }); return v;
  }
  function wornCap(mn){ return capGear(mn).worn; }
  // futa make milk and semen, and can breed and be bred
  // their ?gender says first: a male or a femboy has a cock and no pussy whatever the game's wardrobe shows (Oct 12:
  // a male with nothin' drawn between his legs was bein' told about his pussy)
  function makesSemen(mn){ const r = rec(mn), p = prodOf(mn); return !!(r && (r.futa || (p && p.hasPenis) || r.gender === "male" || r.gender === "femboy")); }
  function hasVulva(mn){ const r = rec(mn), p = prodOf(mn); return !!(r && (r.futa || (r.gender !== "male" && r.gender !== "femboy" && !(p && p.hasPenis)))); }

  // body sizes
  function sizeOf(mn, part){
    const p = prodOf(mn), S = CFG.SIZES[part]; if (!p) return S.start;
    if (!p.size) p.size = {};
    if (!p.size[part]) p.size[part] = S.start;
    return p.size[part];
  }
  // the udder swells while expecting and fresh
  function udderLevel(mn){
    const p = prodOf(mn), up = p && (p.preg || p.freshUntil > Date.now()) ? CFG.PREG_UDDER_UP : 0;
    return Math.min(CFG.SIZES.udder.max, sizeOf(mn,"udder") + up);
  }
  function sizeBase(mn, part){ const p = prodOf(mn); return (p.sizeBase && p.sizeBase[part]) || sizeOf(mn, part); }
  // permanent: their usual changes too (shots, ?size, training). Otherwise it's a stretch that tightens back.
  function setSize(mn, part, lvl, permanent){
    const p = prodOf(mn), S = CFG.SIZES[part];
    lvl = Math.max(1, Math.min(S.max, Math.round(lvl)));
    if (!p.size) p.size = {}; if (!p.sizeBase) p.sizeBase = {}; if (!p.gapeAt) p.gapeAt = {};
    if (permanent || !p.sizeBase[part]) p.sizeBase[part] = permanent ? lvl : sizeOf(mn, part);
    p.size[part] = lvl;
    p.gapeAt[part] = Date.now();
    return lvl;
  }
  function sizeWord(part, lvl){
    const S = CFG.SIZES[part];
    if (S.inches) return (S.words.find(w => lvl < w[0]) || S.words[S.words.length-1])[1];
    if (S.cups) return S.cups[lvl-1]+" cup, "+S.names[lvl-1];
    return S.names[lvl-1];
  }
  function isHyper(part, lvl){ return lvl > CFG.SIZES[part].natural; }
  function sizeName(mn, part){
    const S = CFG.SIZES[part], l = part === "udder" ? udderLevel(mn) : sizeOf(mn, part);
    const extra = part === "udder" && l > sizeOf(mn,"udder") ? ", swollen from carryin'" : "";
    if (S.inches) return l+"\" "+sizeWord(part,l)+(isHyper(part,l) ? " ✨" : "");
    return sizeWord(part,l)+" ("+l+"/"+S.max+(isHyper(part,l) ? " ✨hyper" : "")+extra+")";
  }
  // how much a size multiplies production: gentle up to natural, then hyper multiplies again
  function sizeX(part, lvl, perLevel){
    const nat = CFG.SIZES[part].natural;
    const x = Math.max(0.4, 1 + perLevel*(Math.min(lvl, nat)-3));
    return lvl > nat ? x * Math.pow(CFG.HYPER_X[part], lvl - nat) : x;
  }
  function udderX(mn){ return sizeX("udder", udderLevel(mn), CFG.UDDER_X_PER_LEVEL); }
  function testesX(mn){ return sizeX("testes", sizeOf(mn,"testes"), CFG.TESTES_X_PER_LEVEL); }
  function semenCap(mn){ return CFG.PROD.SEMEN_CAP * testesX(mn); }
  function halfLife(mn, h){
    if (h === "mouth") return CFG.PROD.HALF_LIFE_H[h];
    return CFG.PROD.HALF_LIFE_H[h] / (1 + CFG.GAPE_LEAK_X*(sizeOf(mn,h)-1));
  }
  // the gape (or throat) level a penis this long needs to fit comfortably
  function penisNeeds(inches){ return Math.max(1, Math.ceil(inches / CFG.INCHES_PER_GAPE)); }
  function loadWord(mlAmt){ return CFG.LOAD_WORDS.find(w => mlAmt < w[0])[1]; }
  // too big to move?
  function sizePinned(mn){
    for (const [part, at] of Object.entries(CFG.PIN_FROM_SIZE)){
      if (!at) continue;
      if (part === "udder" && makesMilk(mn) && udderLevel(mn) >= at) return "udder";
      if (part === "testes" && makesSemen(mn) && sizeOf(mn,"testes") >= at) return "balls";
    }
    return null;
  }
  // ── penis types and knots ──
  function penisType(mn){
    const p = prodOf(mn);
    if (p && p.ptype && CFG.PENIS_TYPES[p.ptype]) return p.ptype;
    return CFG.SPECIES_PENIS[speciesKey(mn)] || "human";
  }
  function typeInfo(mn){ return CFG.PENIS_TYPES[penisType(mn)]; }
  function knotted(mn){
    const p = prodOf(mn);
    if (p && typeof p.knot === "boolean") return p.knot;
    return !!typeInfo(mn).knot;
  }
  function penisLabel(mn){ return (knotted(mn) && penisType(mn) !== "canine" ? "knotted " : "")+typeInfo(mn).label; }
  function setPenisType(mn, type){
    const p = prodOf(mn);
    p.ptype = type;
    p.knot = !!CFG.PENIS_TYPES[type].knot || !!p.knotShot;
  }
  function penisTagsIn(text){
    let flat = squash(text);
    for (const d of Object.values(CFG.SIZE_TAGS)) for (const w of d.up.concat(d.down)) flat = flat.split(squash(w)).join(" ");
    const out = { type:null, knot:0 };
    if (CFG.KNOT_REMOVE_TAGS.some(w => flat.includes(squash(w)))){ out.knot = -1; for (const w of CFG.KNOT_REMOVE_TAGS) flat = flat.split(squash(w)).join(" "); }
    if (CFG.KNOT_ADD_TAGS.some(w => flat.includes(squash(w)))) out.knot = 1;
    for (const [type, words] of Object.entries(CFG.PENIS_TYPE_TAGS))
      if (words.some(w => flat.includes(squash(w)))){ out.type = type; break; }
    return out;
  }
  // "vulva+butt" (or vulva&butt, vulva,butt) → both; a single hole → [hole]
  function holesFrom(w){
    const hs = String(w||"").toLowerCase().split(/[+&,]/).map(x => holeFrom(x.trim()));
    return hs.length && hs.every(Boolean) ? Array.from(new Set(hs)) : null;
  }
  function holeText(hole){ return String(hole).split("+").map(h => HOLE_WORD[h] || h).join(" and "); }   // pussy, ass, throat (10g-scenes.js)
  function onBreedingStand(mn){
    const C = charFor(mn), pos = C && C.MapData && C.MapData.Pos, s = (L.spots||{})[CFG.BREEDING_STAND];
    return !!(pos && s && Math.abs(s.X-pos.X) <= 1 && Math.abs(s.Y-pos.Y) <= 1);
  }
  function isRut(){ return new Date().getDay() === CFG.RUT_DAY; }
  function sceneCooldown(stud){ return CFG.FAST_SCENE_TYPES.includes(penisType(stud)) ? CFG.FAST_SCENE_S : CFG.RP_CUM_COOLDOWN_S; }
  function bellyWord(mn){
    const p = prodOf(mn), f = heldTotal(p) / capacity(mn), now = Date.now();
    let w = f < 0.25 ? "" : f < 0.6 ? "a little soft" : f < 1 ? "round and full" : f < CFG.CUMFLATE_PIN_X ? "swollen and sloshin'" : "drum-tight";
    if (p.preg){
      const d = (now - p.preg.since) / 86400000;
      const pw = d < 1 ? "" : d < 3 ? "just startin' to show" : d < 4 ? "showin'" : "heavy and round with the litter";
      if (pw) w = w ? w+", "+pw : pw;
    }
    return w;
  }
  const RUT_LINES = [
    "🔥 It's rut day on the farm, and the air's thick with it. Every stud's achin' and every belly's hungry.",
    "🔥 Somewhere in the barn a stud groans and a pen gate rattles. Rut day's got everybody worked up.",
    "🔥 The whole farm smells like heat and hay today. Rut day, y'all. Fertile as all get out.",
    "🔥 Every stud on the farm's pacin' their pen today, heavy and achin', and every breeder's gone soft-eyed and waitin'. Rut day does that.",
    "🔥 You can hear it all over the barn: rails creakin', gates rattlin', somebody moanin' in the back stalls. Rut day's in full swing.",
    "🔥 The studs are swollen and leakin' and short-tempered with it, and the breeders keep backin' up to every fence. Rut day, sugar.",
    "🔥 Nobody's gettin' a lick of chores done today. It's rut day, and the whole farm's too busy breedin' to think straight.",
    "🔥 There's a heavy musk hangin' over the pens and it gets in everybody's blood. Loads are takin' twice as easy, so put 'em where they belong.",
    "🔥 Somebody's pinned to the barn wall and somebody else is waitin' their turn right behind. Rut day on the farm, and nobody's sorry about it.",
    "🔥 Every belly on this farm's hungry for a load and every stud's got more than enough to give. Rut day, y'all. Make it count."];
  function rutTick(){
    if (!isRut() || !inRoom()) return;
    const now = Date.now();
    if (L.rutDay !== dayKey()){ L.rutDay = dayKey(); L.rutSaid = now; saveLedger();
      announce("🔥 RUT DAY, y'all! All day today every fill is twice as likely to take, and studs get pent up twice as fast. Get breedin'! 🐂"); return; }
    if (now - (L.rutSaid||0) > CFG.RUT_EMOTE_MIN*60000*(0.75+Math.random()*0.5)){
      L.rutSaid = now; emote(RUT_LINES[Math.floor(Math.random()*RUT_LINES.length)].replace(/^🔥 /,"🔥 "));
    }
  }
  // stock in heat within a couple of tiles?
  function nearHeat(mn){
    const C = charFor(mn), pos = C && C.MapData && C.MapData.Pos;
    if (!pos) return null;
    for (const O of (W.ChatRoomCharacter||[])){
      const om = O.MemberNumber, op = O.MapData && O.MapData.Pos;
      if (om === mn || !op || !rec(om) || !inHeat(prodOf(om)) || prodOf(om).heat.quiet) continue;   // a quiet heat (an add-on's) isn't smelled
      if (Math.abs(op.X-pos.X) <= CFG.HEAT_SCENT_TILES && Math.abs(op.Y-pos.Y) <= CFG.HEAT_SCENT_TILES) return om;
    }
    return null;
  }
  // a knot lets go
  // who a stud's knot is locked in right now, and till when (Nov 23, Crystal's #74: "A timer in the status for when your
  // knot (not just the other party's knot) releases would be nice. In case of mutual ties and all that")
  function knotsIn(mn){
    const now = Date.now(), out = [];
    for (const k of Object.keys(L.people)){ const p = L.people[k] && L.people[k].prod; if (p && p.tiedTo === mn && p.tieUntil > now) out.push({ t: Number(k), until: p.tieUntil }); }
    return out;
  }
  function untie(mn, force){
    const p = prodOf(mn);
    if (!p || !p.tieUntil) return;
    if (!force && Date.now() < p.tieUntil - 1000) return;
    const stud = p.tiedTo;
    p.tieUntil = 0; p.tiedTo = 0;
    if (state.leashes.get(mn) === stud) state.leashes.delete(mn);
    saveLedger();
    if (charFor(mn)) emote("💧 With a slow, wet pop, "+plainName(stud)+"'s knot finally slips free of "+plainName(mn)+", and a warm trickle follows it out. They're untied.");
  }

  const PART_WORDS = { udder:/^(udders?|breasts?|boobs?|tits?|chest)$/, testes:/^(balls?|testes|testicles?|nuts)$/,
                       penis:/^(penis|cock|dick|shaft)$/, vulva:/^(vulva|pussy|cunt)$/, butt:/^(butt|ass|anus|anal)$/,
                       throat:/^(throat|mouth|oral)$/, knot:/^(knot)$/ };
  function partFrom(w){ w = String(w||"").toLowerCase(); for (const [k,re] of Object.entries(PART_WORDS)) if (re.test(w)) return k; return null; }

  // can the hole (or the stud's penis) actually be reached? Uses BC's own checks.
  function itemLabel(it){ return (it.Craft && it.Craft.Name) || it.Asset.Description || it.Asset.Name; }
  function findItem(C, groups, effects){
    return (C.Appearance||[]).find(it => {
      if (!it || !it.Asset || !it.Asset.Group) return false;
      const eff = [].concat((it.Property && it.Property.Effect) || [], it.Asset.Effect || []);
      const blk = [].concat((it.Property && it.Property.Block) || [], it.Asset.Block || []);
      return groups.includes(it.Asset.Group.Name) || effects.some(e => eff.includes(e)) || groups.some(g => blk.includes(g));
    });
  }
  // Is that hole (or the stud's penis) blocked? I look at what each item actually does
  // (its effects and the slots it covers). BC's own InventoryGroupIsBlocked() says
  // "blocked" for everybody in this room, so I don't trust it.
  //  vulva: a chastity belt or shield, anything coverin' the vulva slot, or a dildo/plug in it
  //  butt:  butt chastity, anything coverin' the butt slot, or anything in the butt slot (plugs, tail plugs)
  //  mouth: a gag that blocks the mouth (a ring or open gag is fine), or a hood coverin' it
  //  penis: a cage or belt over the front (that's the stud's check, kept separate)
  // Piercings, clamps and eggs don't block anything unless they're chastity pieces.
  function holeBlocked(mn, hole){
    if (!CFG.BLOCK_CHECK) return null;
    const C = charFor(mn);
    if (!C || !Array.isArray(C.Appearance)) return null;     // can't see 'em: trust the scene
    const items = C.Appearance.filter(x => x && x.Asset && x.Asset.Group);
    const grp = x => x.Asset.Group.Name;
    const eff = x => [].concat((x.Property && x.Property.Effect) || [], x.Asset.Effect || []);
    const blk = x => [].concat((x.Property && x.Property.Block) || [], x.Asset.Block || []);
    const FRONT = ["ItemVulva","ItemPelvis","ItemVulvaPiercings","ItemPenis"];
    // a hollow (fuckable) plug or dildo is a tunnel, not a stopper: a cock goes right through it. Told by the
    // item's own name, or by the words in a crafted one's name or description
    const hollow = x => /hollow|tunnel|fuck\s?-?able|fuck[\s-]?through|open[\s-]?(plug|ended)|speculum|gape\s?plug/i.test((x.Asset.Name||"")+" "+(x.Asset.Description||"")+" "+craftText(x));
    let it = null;
    if (hole === "vulva"){
      it = items.find(x => FRONT.includes(grp(x)) && eff(x).includes("Chaste")) ||
           items.find(x => grp(x) !== "ItemVulva" && blk(x).includes("ItemVulva")) ||
           items.find(x => grp(x) === "ItemVulva" && (eff(x).includes("FillVulva") || /dildo|plug/i.test(x.Asset.Name)) && !hollow(x));
    } else if (hole === "butt"){
      it = items.find(x => eff(x).includes("ButtChaste")) ||
           items.find(x => grp(x) !== "ItemButt" && blk(x).includes("ItemButt")) ||
           items.find(x => grp(x) === "ItemButt" && !hollow(x));
    } else if (hole === "mouth"){
      const MOUTH = ["ItemMouth","ItemMouth2","ItemMouth3"];
      // a fitted funnel gag is an open target, not a block
      const funnel = x => x.Asset.Name === "FunnelGag" && x.Property && (x.Property.Type === "Funnel" || (x.Property.TypeRecord && x.Property.TypeRecord.typed === 1));
      it = items.find(x => MOUTH.includes(grp(x)) && eff(x).includes("BlockMouth") && !eff(x).includes("OpenMouth") && !funnel(x)) ||
           items.find(x => !MOUTH.includes(grp(x)) && blk(x).includes("ItemMouth"));
    } else if (hole === "penis"){
      it = items.find(x => FRONT.includes(grp(x)) && (eff(x).includes("Chaste") || /chastity|cage/i.test(x.Asset.Name||"")));
    }
    return it ? itemLabel(it) : null;
  }

  function heldTotal(p){ return HOLES.reduce((a,h)=>a+(p.held[h]||0),0); }
  function inHeat(p){ return !!(p && p.heat && p.heat.until > Date.now()); }
  function boosted(p, k){ return !!(p && p.boosts && p.boosts[k] > Date.now()); }
  // boosts stack: level 1 is one dose, and every dose on top (or an "x3" on the needle) raises it, up to CFG.STACK_MAX
  function boostLevel(p, k){ return boosted(p, k) ? Math.max(1, Math.min(CFG.STACK_MAX, (p.boostX && p.boostX[k]) || 1)) : 0; }
  function addBoost(p, k, ms, x){
    const now = Date.now(), was = boostLevel(p, k);
    x = Math.max(1, Math.min(CFG.STACK_MAX, Math.round(Number(x) || 1)));
    p.boosts = p.boosts || {}; p.boostX = p.boostX || {};
    p.boostX[k] = Math.min(CFG.STACK_MAX, was + x);
    p.boosts[k] = Math.max(p.boosts[k] || 0, now + ms);
    return p.boostX[k];
  }
  // "x3", "x 3" or "×3" on a crafted needle, toy or trap: that many doses at once
  function shotTimes(text){ const m = String(text || "").toLowerCase().match(/(?:^|[^a-z0-9])[x×]\s?([1-9])(?![a-z0-9])/); return m ? Math.min(CFG.STACK_MAX, parseInt(m[1], 10)) : 1; }
  function milkCapNatural(mn){ return CFG.PROD.MILK_CAP * speciesInfo(mn).milk * udderX(mn) * perkMilkX(mn); }   // (Heavy Udders: 10us-feats.js)
  function milkCap(mn){ const p = prodOf(mn); return milkCapNatural(mn) + (p ? p.capBonus : 0); }
  // stock make milk unless they switch it off; anyone else can switch it on
  function makesMilk(mn){
    const r = rec(mn);
    if (!r) return false;
    if (r.milkable === true || r.milkable === false) return r.milkable;
    return (hasRole(mn, ROLE.LIVESTOCK) || !!r.futa) && !limitBlocks(mn,"milk");
  }

  // the second milkable switch (Laynie, Oct 26: "anyone wanting to be milked up top, but not down below doesnt have
  // their seed milked if they dont want it"): ?milkable seed off keeps the stall, the milkin' traps and ?collect off
  // their cock and balls. Breedin' still spends what they make; only the milkin' of it stops.
  function seedMilkable(mn){ const r = rec(mn); return !!r && makesSemen(mn) && r.seedMilk !== false && !catheterShut(mn); }
  // a closed catheter tube (the game's own Catheter, its end shut) keeps the seed in: nothin' for the stall, the traps or
  // ?collect to take (the suggestion box's #89, Dec 8)
  function catheterShut(mn){ try { if (cathShutNow(mn)) return true;   // (the farm's own, by the books: 10y2h-catheter.js)
    const it = wornItem(mn, "ItemVulvaPiercings", "Catheter"); return !!it && Number(typeRec(it).o) === 1; } catch(e){ return false; } }
  function seedMilkCommand(mn, r, v, R){
    if (!makesSemen(mn)){ R("You've no seed to milk, sugar, so there's nothin' to switch. (?milkable is the one for milk.)"); return; }
    if (!v){ R(switchStatus("seedmilk", r.seedMilk !== false)+" On: the stall, the milkin' traps and ?collect take your seed too. Off: they leave your cock and balls be."); return; }
    if (!["on","off","yes","no"].includes(v)){ R("Just say ?seedmilk on or ?seedmilk off, sweetie (or ?milkable seed on|off)."); return; }
    r.seedMilk = v === "on" || v === "yes"; saveLedger(); audit(mn, "SEEDMILK", r.seedMilk ? "on" : "off"); syncCompanions(true);
    R(r.seedMilk ? "🐂 Your seed gets milked too now, sugar: the stall, the milkin' traps and ?collect will take it."
                 : "🥛 Your seed's left be, sugar. The stall and the milkin' traps milk you up top only, and nobody can ?collect you. Breedin' still spends it, of course.");
  }
  function milkRate(mn){
    const p = prodOf(mn), now = Date.now();
    let r = CFG.PROD.MILK_PER_H * speciesInfo(mn).milk * udderX(mn);
    if (p.preg) r *= CFG.PROD.PREG_MILK_X;
    if (p.freshUntil > now) r *= CFG.PROD.FRESH_MILK_X;
    r *= 1 + boostLevel(p,"milk");       // a lactation shot doubles it; every dose stacked on top adds as much again
    r *= 1 + 2*potionX(mn, "heavy");     // Heavy Udder Draught (and it stacks)
    if (wornTags(mn).has("lactation")) r *= 1.5;
    if (p.feedX && p.feedX.until > now) r *= p.feedX.milk || 1;   // dairy feed at the trough, two hours (10y2g-flavours.js)
    if (tierOf(mn) === "prize") r *= 1.25;
    if (boosted(p,"hungry")) r *= CFG.HUNGRY_X;
    if (p.nursed && p.nursed.week === weekKey()) r *= 1 + Math.min(CFG.NURSE_SUPPLY_MAX, CFG.NURSE_SUPPLY_STEP * p.nursed.n);
    r *= symbioteX(mn, "milk");          // milk moss (10v4-symbiotes.js)
    return r * addonRateX(mn, "milk");   // add-ons (barn life: fed and groomed stock milk better)
  }
  function semenRate(mn){
    const p = prodOf(mn);
    let r = CFG.PROD.SEMEN_PER_H * testesX(mn);
    r *= 1 + boostLevel(p,"semen");
    r *= 1 + 2*potionX(mn, "heavy");
    if (wornTags(mn).has("virility")) r *= 1.5;
    if (boosted(p,"hungry")) r *= CFG.HUNGRY_X;
    return r * addonRateX(mn, "semen");
  }

  // yield board: today and this week
  function dayKey(d){ d = d||new Date(); return d.toISOString().slice(0,10); }
  function weekKey(d){
    d = new Date(d||Date.now()); d.setUTCHours(0,0,0,0);
    d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay()+6)%7));
    const w1 = new Date(Date.UTC(d.getUTCFullYear(),0,4));
    return d.getUTCFullYear()+"-W"+(1+Math.round(((d-w1)/86400000 - 3 + ((w1.getUTCDay()+6)%7))/7));
  }
  function rollBoard(){
    if (!L.yield) L.yield = { day:dayKey(), week:weekKey(), d:{}, w:{} };
    const Y = L.yield;
    if (Y.day !== dayKey()){ Y.d = {}; Y.u = {}; Y.day = dayKey(); }
    if (Y.week !== weekKey()){
      const top = Object.entries(Y.w).sort((a,b)=>b[1]-a[1])[0];
      if (top && CFG.PROD.WEEKLY_PRIZE){
        const mn = parseInt(top[0],10), r = rec(mn);
        if (r && !CFG.PUNISH_TIERS.includes(r.tier)){
          r.tier = "prize";
          audit(CFG.BOT_MEMBER,"TIER",mn+" → prize (top producer "+Y.week+")");
          beep(mn, "🏆 Top producer of the week, with "+ml(top[1])+"! You're prize stock now, sugar. So proud of you!");
          if (inRoom()) announce("🏆 Y'all give it up for this week's top producer: "+plainName(mn)+", with "+ml(top[1])+"! Prize stock now.");
        }
      }
      if (CFG.GRADE.WEEKLY_PRIZE && Y.g){
        const best = Object.entries(Y.g).filter(([,v]) => v.n >= CFG.GRADE.MIN_SESSIONS)
                     .map(([m,v]) => [parseInt(m,10), v.sum/v.n]).sort((a,b)=>b[1]-a[1])[0];
        if (best){
          const r = rec(best[0]);
          if (r && !CFG.PUNISH_TIERS.includes(r.tier)){
            r.tier = "prize";
            audit(CFG.BOT_MEMBER,"TIER",best[0]+" → prize (best milk "+Y.week+")");
            beep(best[0], "🏆 Best milk on the farm this week, grade "+gradeLetter(best[1])+"! You're prize stock now, sweetie. 🥛");
            earnRibbons(best[0], CFG.RIBBONS_FOR.weekBest, "the best milk of the week", CFG.BOT_MEMBER, true);
            if (inRoom()) announce("🏆 Best milk of the week goes to "+plainName(best[0])+", grade "+gradeLetter(best[1])+"! Prize stock, y'all. 🥛");
          }
        }
      }
      const sires = Object.entries(Y.s||{}).sort((a,b)=>b[1]-a[1]).slice(0, CFG.TOP_SIRES);
      if (sires.length && inRoom())
        announce("🐂 This week's top sires, y'all: "+sires.map(([m,n],i)=>(i+1)+". "+plainName(parseInt(m,10))+" ("+n+" caught)").join(", ")+". Somebody's been busy! 🍼");
      for (const [m] of sires.slice(0,1)){ beep(parseInt(m,10), "🐂 You're the top sire on the farm this week, sugar! Proud of you."); earnRibbons(parseInt(m,10), CFG.RIBBONS_FOR.weekBest, "bein' top sire of the week", CFG.BOT_MEMBER, true); }
      Y.w = {}; Y.g = {}; Y.s = {}; Y.week = weekKey();
    }
    saveLedger();
  }
  function credit(mn, amount){
    rollBoard();
    L.yield.d[mn] = (L.yield.d[mn]||0) + amount;
    L.yield.w[mn] = (L.yield.w[mn]||0) + amount;
    vatAdd(mn, amount);   // their own vat: it buys potions and shots (10y6-keepers.js)
  }

  // milkin' somebody who's still full of seed: %n them, %s whose seed, %a how much. Tagged for the body (10y9d-body-fit.js).
  const MILK_LEAK = [
    "{t}Every squeeze of %n's udder pushes a warm gush of %s seed back out of 'em (%a). What a mess, sugar.",
    "{t}They pull on %n's tits and the rest of 'em lets go too: a warm rush of %s seed, back out the way it went in (%a). Somebody fetch a rag.",
    "{t}%n's milkin' from the top and leakin' from the bottom, %s seed runnin' warm down their thighs with every pull (%a).",
    "{nt}Every pull on %n's chest pushes a warm gush of %s seed back out of 'em (%a). What a mess, sugar.",
    "{nt}They squeeze %n up top and %s seed comes out down below, a warm slow gush of it (%a). Full as a tick, that one.",
    "Squeeze %n anywhere and somethin' comes out. Right now it's %s seed, sluicin' back out of 'em warm (%a).",
    "%n's packed so full that milkin' 'em wrings %s seed back out too, a good warm splash of it on the straw (%a).",
  ];

  function drainMilk(mn, amount, nursing){
    const p = prodOf(mn);
    if (milkDenied(mn)) return 0;
    const take = Math.min(p.milk, amount);
    if (!(take >= 1)) return 0;
    try { shotTrigger(mn, "milked"); } catch(e){ warn("milked trigger:", e); }   // (10ur-shots-more.js)
    const now = Date.now();
    if (!nursing){
      const d = dayKey(); if (!p.mday || p.mday.day !== d) p.mday = { day:d, ml:0 };
      // milk pays by the litre, stingy: a ribbon every CFG.LITRE_RIBBON_ML, CFG.LITRE_RIBBON_DAY a day at most
      const was = Math.floor(p.mday.ml / CFG.LITRE_RIBBON_ML); p.mday.ml += take;
      try { quotaLive(mn); } catch(e){ warn("quota:", e); }   // the streak counts the moment the pail's full (Oct 24)
      const owe = Math.min(Math.floor(p.mday.ml / CFG.LITRE_RIBBON_ML) - was, CFG.LITRE_RIBBON_DAY + perkMilkRibbon(mn) - (p.mday.paid || 0));
      if (owe > 0){ p.mday.paid = (p.mday.paid || 0) + owe; later(() => earnRibbons(mn, owe, "every "+(CFG.LITRE_RIBBON_ML/1000)+" litres you're milked"), 2500); }
    }
    if (!nursing && (!p.lastMilkAt || now - p.lastMilkAt > CFG.GRADE.SESSION_GAP_MIN*60000)){
      const gapH = p.lastMilkAt ? (now - p.lastMilkAt)/3600000 : null;
      const sc = sessionScore(mn, gapH);
      p.grades = (p.grades||[]).concat(sc).slice(-20);
      rollBoard();
      const g = L.yield.g || (L.yield.g = {});
      g[mn] = g[mn] || { sum:0, n:0 }; g[mn].sum += sc; g[mn].n++;
    }
    if (!nursing) p.lastMilkAt = now;
    if (!nursing && take >= 20){ const g = rec(mn) && rec(mn).parasite; if (g && !g.drinking) parasiteUrgeDone(mn, "milked"); symbioteFed(mn, "milked"); }   // a parasite that wanted them milked (not its own drinkin': 10v2)
    p.milk -= take; p.totals.milked += take; credit(mn, take);
    // squeezin' someone who's cumflated pushes some of that load back out too
    const over = heldTotal(p) - capacity(mn);
    if (over > 0 && !(p.tieUntil > now)){
      const out = Math.min(over, take * CFG.MILK_LEAK_SHARE), tot = heldTotal(p);
      for (const h of HOLES) p.held[h] = Math.max(0, (p.held[h]||0) - out * (p.held[h]||0) / tot);
      p.leakAcc = (p.leakAcc||0) + out;
      if (charFor(mn) && now - (p.leakSaid||0) > 60000 && p.leakAcc >= 5){   // (seed in their tits comes out below: creamedMilk)
        p.leakSaid = now;
        const whose = p.lastStud ? plainName(p.lastStud)+"'s" : "somebody's";
        useWith(mn, p.lastStud, "leak", () => emote("💦 "+bodyWords(mn, pickFor(mn, "milkleak", MILK_LEAK)).replace(/%n/g, plainName(mn)).replace(/%s/g, whose).replace(/%a/g, ml(p.leakAcc))));   // (tagged: 10y2d-use-tags.js)
        p.leakAcc = 0;
      }
    }
    if (!nursing && take >= 20 && p.nipCream){ try { creamedMilk(mn); } catch(e){ warn("creamed milk:", e); } }
    if (!nursing && take >= 20 && p.titEggs){ try { titEggsOut(mn, "milked"); } catch(e){ warn("tit eggs:", e); } }   // eggs in their tits come out with it (10z7-nipple-traps.js)   // a load in their nipples comes back out with the milk (10ur2-dispensary.js)
    return take;
  }
  function drainSemen(mn, amount){
    const p = prodOf(mn);
    const take = Math.min(p.semen, amount);
    if (!(take >= 1)) return 0;
    p.lastCollectAt = Date.now();
    p.semen -= take; p.totals.collected += take; credit(mn, take);
    if (take >= 5){ const g = rec(mn) && rec(mn).parasite; if (g && !g.drinking) parasiteUrgeDone(mn, "milked"); }
    return take;
  }

  // heat
  function startHeat(mn, by, hours){
    const p = prodOf(mn);
    const already = inHeat(p);
    p.heat = { until: Date.now() + (hours||CFG.PROD.HEAT_H)*3600000, by };
    p.nextHeatAt = Date.now() + CFG.PROD.NATURAL_HEAT_EVERY_D*86400000;
    if (!already){
      if (charFor(mn)){ emote(plainName(mn)+" flushes hot all over, comin' into heat.", mn); face(mn, "heat", 90); }
      tell(mn, "🔥 Ooh, you've come into heat, "+plainName(mn)+"! Gonna be mighty hard to miss for "+((h => h === 1 ? "the next hour" : "the next "+h+" hours")(hours||CFG.PROD.HEAT_H))+", sweetie.");
      for (const h of herdsOf(mn)) beep(h.leader, "🔥 Heads up, hon: "+plainName(mn)+" just came into heat.");
    }
    saveLedger();
  }
  function heatLines(){ return (L.heatLines && L.heatLines.length) ? L.heatLines.map(x=>x.text) : CFG.HEAT_LINES; }

  // pregnancy
  // can a load in this hole take? the pussy always (if they have one); the ass with an "mpreg" item on or an mpreg shot in
  function mpregOn(mn){ const p = prodOf(mn), r = rec(mn); return !!(r && r.mpreg) || wornTags(mn).has("mpreg") || boosted(p, "mpreg"); }   // their ?mpreg switch, an item, or a shot
  // (Dec 25, Laynie: "improve breeding") the news, said fresh each time. %t carryin', %s the sire, %y what they're carryin'
  const TOOK_LINES = {
    new: [
      "It took! A soft, warm glow settles over %t: they're carryin' %s's %y now.",
      "Somethin' catches deep inside %t, a little flutter low in the belly, and that's that: %s's %y, settled in and growin'.",
      "%t goes still, one hand on their belly, like they felt it land. They did. %s's seed took, and there's %y on the way.",
      "The farm girl doesn't need a test to see it: %t has that sleepy, glowin' look. %s bred 'em proper, and %y are comin'.",
      "%s's load didn't just fill %t, it took root. Bred, and carryin' %y, whether they planned on it or not.",
      "A warm heaviness spreads through %t's belly and doesn't fade. %s's %y, caught and kept.",
      "That one counted. %t is carryin' %s's %y now, and the whole barn can smell the change on 'em by evenin'.",
      "%t lets out a long, shaky breath as it settles: bred and caught, %s's %y tucked away inside to grow.",
    ],
    extra: [
      "%s got one in too! %t is carryin' for two sires now.",
      "Another catch, right on top of the first: %s's seed found room in %t too. Two sires, one swollen belly.",
      "%t was already carryin', and %s's load took anyway. Whatever's born will have two daddies' blood in it.",
      "%s bred a belly that was already full, and it took. %t is carryin' a mixed litter now.",
      "Not done yet: %s's seed caught alongside the first. %t's belly has two sires' work in it.",
    ],
    jar: [
      "It took! A soft, warm glow settles over %t: they're carryin' %s's %y now, no stud required.",
      "Bottled seed, and it still caught: %t is carryin' %s's %y, and %s wasn't even in the room.",
      "The jar's empty and %t is bred. %s's %y, put in by hand and taken just as well.",
      "%t didn't need a stud to stand over 'em: %s's bottled load took, and there's %y on the way.",
      "One jar, one catch. %t carries %s's %y now, sired by seed that came out of a fridge.",
    ],
    show: [   // (%y with no verb after it: one calf or a whole litter, these read right)
      "%t rests a hand on that swellin' belly. %s's %y, really showin' now.",
      "%t's belly's round enough to rest a cup on. %s's %y, comin' along nicely.",
      "%t waddles more than walks these days, belly first, with %s's %y growin' every hour.",
      "Every so often %t stops and rubs slow circles on their belly, and somethin' in there kicks back. %s's %y, sure enough.",
      "%t's belly sits heavy and taut under the farm's hands. %s's %y won't stay small for long.",
      "%t lowers themselves onto the straw belly first, careful and slow, %s's %y makin' 'em clumsy.",
    ],
  };
  // (the sire's name, the mother's, and what they carry, with "is"/"are" for the show lines)
  function tookLine(key, mn, sire, young){
    return pickFresh("took:" + key, TOOK_LINES[key]).replace(/%t/g, plainName(mn)).replace(/%s/g, plainName(sire)).replace(/%y/g, young || carryWord(mn));
  }
  function canCatchIn(mn, hole){ return hole === "vulva" ? hasVulva(mn) : hole === "butt" ? mpregOn(mn) : false; }
  // carryin' already, and nothin' more can take (a Brood Womb takes more): no natural heat, no breedin' drone or stud handler sent (Dec 25)
  function carriedFull(mn){ const r = rec(mn), p = prodOf(mn); return !!(p && p.preg && !(r && r.broodWomb)); }
  function rollConception(mother, stud, amount, bonus, hole, anon){   // anon: what a nameless stranger was (10y2c-sired.js)
    const p = prodOf(mother), r = rec(mother);
    hole = hole === "butt" ? "butt" : "vulva";
    try { sireBottles(mother, stud); } catch(e){ warn("sire bottles:", e); }   // Sire's Claim and One Sire (10y9l-tile-care.js)
    if (!r.fertile || boosted(p,"contra")) return null;
    { const ss = sealsFor(mother); if (ss.length && !ss.some(s => s.by === stud)) return null; }   // a Breeder's Seal in them: only its maker's loads catch (10ur2-dispensary.js)
    { const sc = secondCarry(mother, stud, amount, bonus, hole); if (sc !== undefined) return sc; }   // a second litter in the other hole (10y7-udders.js)
    if (hole === "butt" && !mpregOn(mother)) return null;
    const now = Date.now();
    const sure = dispOn(mother, "surecatch") || !!state.rollSure;   // the Sure-Catch Serum, from their Dispensary: every load takes (10ur2-dispensary.js; rollSure: it was in them when an away load landed, Dec 5)
    const brood = sure || (!!r.broodWomb && !!p.preg) || (nuggetNoCaps(mother) && !!p.preg);   // (Nov 19) their Brood Womb: carryin', every load takes and adds to the litter (and a breedin' nugget on shift, Dec 8)
    if (p.preg){
      // a second father can join only in the first day, and never the same stud twice (not on Sure-Catch or a Brood Womb: every load)
      if (!brood && now - p.preg.since > CFG.PROD.EXTRA_SIRE_WINDOW_H*3600000) return null;
      if (!brood && p.preg.sires.includes(stud)) return null;
      if (p.preg.claimed && p.preg.claimed !== stud) return null;   // claimed by one sire (10y9l-tile-care.js)
    }
    let chance = CFG.PROD.CONCEIVE_BASE * speciesInfo(mother).fert *
                 (0.5 + Math.min(1, (p.held[hole]||0) / capacity(mother)));
    if (inHeat(p)) chance *= 3;
    chance *= 1 + boostLevel(p,"fert");
    chance *= perkFertX(mother) * perkCatchX(stud);   // Breeder's Belly, Prize Stud (10us-feats.js)
    if (wornTags(mother).has("fertility")) chance *= 1.5;
    chance *= symbioteX(mother, "fert");   // the nestling (10v4-symbiotes.js)
    if (wornTags(mother).has("hyper") || boosted(p, "hyper")) chance *= CFG.HYPER_FERT_X;
    if (bonus) chance *= bonus;
    if (isRut()) chance *= 2;
    // edged and achin' for it (?edge <who> pussy): likelier to take, and the edges are used up by this fill
    if (p.vEdges && now - (p.vEdgeAt||0) < CFG.VEDGE_HOURS*3600000) chance *= 1 + CFG.VEDGE_X * p.vEdges;
    p.vEdges = 0;
    // breedin' rights: only the rights-holder's loads can take
    if (r.rights && r.rights.until > now && r.rights.stud !== stud && !(r.rights.allow||[]).includes(stud)) return null;
    if (p.preg) chance *= CFG.PROD.EXTRA_SIRE_X;
    chance *= dangerX(mother).chance;
    chance *= openX(mother);
    chance *= ripeX(mother, state.rollAt || now);   // (Nov 19) their ripe days (10ur3-breed-anywhere.js)            // wide open for an hour after a birth or a layin' (10y7-udders.js)   // a Danger Draught (10z-trap-variants.js)
    chance = boosted(p, "ripe") || brood ? 1 : Math.min(nuggetNoCaps(mother) ? 1 : 0.95, chance);   // ripe from a shot: the next load that can take, takes (10ur-shots-more.js)
    if (Math.random() >= chance) return null;
    if (!sure && p.boosts && p.boosts.ripe) delete p.boosts.ripe;
    if (p.preg && brood) return sureMore(mother, stud);   // already carryin': it adds to the litter (10ur2-dispensary.js)
    if (p.preg){ p.preg.sires.push(stud); if (anon && stud === ANON_STUD && !p.preg.anon) p.preg.anon = anon; return "extra"; }
    // bred to HIS kind (Nov 23, #60): the sire's litter, the sire's days, the sire's young (10y2c-sired.js)
    const kind = pregKindFor(mother, stud, anon), [lo,hi] = (CFG.SPECIES[kind] || speciesInfo(mother)).litter;
    let count = lo + Math.floor(Math.random()*(hi-lo+1));
    if (lo === 1 && hi === 1 && Math.random() < CFG.PROD.TWIN_CHANCE + perkTwins(mother)) count = 2;   // twins first, so a hyper litter is never cut back down to two
    // hyper pregnancy: a worn "hyper" item, a hyper shot, or a Broodmare Tonic
    if (wornTags(mother).has("hyper") || boosted(p, "hyper")){
      const [a, b] = CFG.HYPER_LITTER_X, hx = 1 + 0.5*Math.max(0, boostLevel(p, "hyper") - 1);   // stacked hyper shots: bigger yet
      count = Math.min(litterMax(mother), Math.max(count + 2, Math.round(count * (a + Math.random()*(b - a)) * hx)));
    }
    // a twins shot: double, a triple dose triples (10ur-shots-more.js)
    if (boosted(p, "twins")){ count = Math.min(litterMax(mother), count * (1 + ((p.boostX && p.boostX.twins) || 1))); delete p.boosts.twins; }
    p.preg = { since:now, due: now + pregDays(kind)*86400000*perkPregX(mother), sires:[stud], count, warned:false, kind };
    try { bredBack(mother); } catch(e){ warn("bred back:", e); }
    if (hole === "butt") p.preg.via = "butt";   // carried in the ass (mpreg)
    if (anon && stud === ANON_STUD) p.preg.anon = anon;   // the stranger, named at birth
    try { oneSireAfter(mother, stud, "new"); } catch(e){ warn("one sire:", e); }
    return "new";
  }
  function giveBirth(mn, info){   // info (from labour): { midwife, helps, turnedBy, induced }
    info = info || {};
    const p = prodOf(mn), g = p.preg;
    const kids = { male:0, female:0, futa:0 };
    const [m,f] = CFG.PROD.SEX_SPLIT;
    for (let i=0;i<g.count;i++){
      const x = Math.random()*100;
      if (x < m) kids.male++; else if (x < m+f) kids.female++; else kids.futa++;
    }
    p.offspring.male += kids.male; p.offspring.female += kids.female; p.offspring.futa += kids.futa;
    p.offspring.litters++;
    for (const s of g.sires){ const sp = prodOf(s); if (sp) sp.totals.sired += 1; }
    if (!L.studbook) L.studbook = [];
    L.studbook.push(Object.assign({ t:Date.now(), dam:mn, sires:g.sires.slice(), kids }, g.kind ? { kind: g.kind } : {}, g.anon ? { anon: g.anon } : {}));
    if (L.studbook.length > 1000) L.studbook = L.studbook.slice(-1000);
    try { ddLitter(mn, g); } catch(e){ warn("drone litter:", e); }   // conceived to a drone on shift: written in by serial number (11k-drone-pairs.js)
    const sires = g.sires.slice();
    p.preg = null; p.freshUntil = Date.now() + CFG.PROD.FRESH_DAYS*86400000; openedUp(mn);
    saveLedger(); audit(CFG.BOT_MEMBER,"BIRTH",mn+" "+JSON.stringify(kids));
    later(() => addonsEmit("birth", mn, kids, sires, info), 1500);   // midwives, pregnancy add-on
    // in their kind's words (10y2b-birthing.js): "3 pups, 2 male and 1 female" · "a calf, a little female"
    // (the sire's young, Nov 23: the pregnancy's gone from them by now, so its kind is handed along)
    const siresTxt = sireNames(sires, g.anon), x = { count: g.count, kids, young: g.kind, v: { c: siresTxt, x: String(g.count) } };
    const what = birthKids(mn, g.count, g.kind) + ", " + (g.count === 1 ? birthSexOne(kids) : birthSexes(kids));
    const mw = info.midwife && info.midwife !== CFG.BOT_MEMBER ? info.midwife : 0;
    const msg = "🍼 Oh, y'all! "+plainName(mn)+" just delivered "+what+", sired by "+siresTxt+(mw ? ", with "+plainName(mw)+" as midwife" : "")+". Milk's comin' in strong now!";
    try { albumAdd(mn, "🍼", g.count === 1 ? "A "+birthWords(mn, g.kind).one+" delivered" : "A litter delivered", what+", sired by "+siresTxt+(mw ? ". Midwife: "+plainName(mw) : "")+"."); } catch(e){}   // a keepsake (10y6-keepers.js)
    if (info.away){   // (Nov 19) born away from the farm, in whatever room they were in: their Dispensary told it there
      tell(mn, "🍼 Your litter's on the books, sugar: "+what+", sired by "+siresTxt+(mw ? ", with "+plainName(mw)+" as midwife" : "")+". Milk's comin' in strong.");
      if (onMap(mn)) emote("🍼 The farm girl writes "+plainName(mn)+"'s litter into the stud book: "+what+", sired by "+siresTxt+", born away from the farm. Welcome home, mama.", mn);
    }
    else if (onMap(mn) && CFG.LAY_SCENE) farrowScene(mn, g.count, kids, sires, g.kind, g.anon);   // the birth, in beats (10y2-brood.js)
    else if (onMap(mn)) emote("🍼 "+birthLine(g.count === 1 ? "endOne" : "endMany", mn, x), mn);
    else beep(mn, msg);
    try { const split = revealSplit(mn, sires, g.count); if (split) L.studbook[L.studbook.length - 1].split = split; } catch(e){ warn("split:", e); }   // whose they were (10y7-udders.js)
    for (const h of herdsOf(mn)) beep(h.leader, msg);
    // the sires hear of it wherever they are (Dec 25); one standin' on the farm watched it happen
    for (const s of new Set(sires)) if (s > 0 && s !== mn && rec(s) && !onMap(s))
      tell(s, "🍼 Your get's born, sugar: "+plainName(mn)+" just delivered "+what+(new Set(sires).size > 1 ? ", sired by "+siresTxt : ", every one of 'em yours")+". It's in the stud book.");
    // a birth pays, stingy: a ribbon per CFG.BIRTH_RIBBON_PER young (rounded up), CFG.BIRTH_RIBBON_MAX at most
    later(() => earnRibbons(mn, Math.min(CFG.BIRTH_RIBBON_MAX, Math.ceil(g.count / CFG.BIRTH_RIBBON_PER)), "deliverin' "+g.count+" young"), 4000);
    // a nameless stranger's: who it was, a moment after (the birth scene says it at its own end)
    if (g.anon && sires.includes(ANON_STUD) && (info.away || !onMap(mn) || !CFG.LAY_SCENE)) later(() => { try { anonReveal(mn, g.anon, g.kind, g.count); } catch(e){ warn("reveal:", e); } }, 8000);
  }

  // Each milking session gets a score; the grade is the average of the last few.
  function sessionScore(mn, gapH){
    const p = prodOf(mn), now = Date.now(), G = CFG.GRADE;
    let sc = G.BASE + (G.TIER[tierOf(mn)||"new"] || 0);
    if (gapH === null) sc += 0;
    else if (gapH < G.TOO_SOON_H) sc += G.TOO_SOON;
    else if (gapH > G.TOO_LONG_H) sc += G.TOO_LONG;
    else if (gapH >= G.REGULAR_MIN_H && gapH <= G.REGULAR_MAX_H) sc += G.REGULAR;
    if (p.freshUntil > now) sc += G.FRESH;
    if (inHeat(p)) sc += G.HEAT;
    if (boosted(p,"milk")) sc += G.LACT_SHOT;
    if (wornTags(mn).has("lactation")) sc += G.LACT_WORN;
    if (p.fullSince && now - p.fullSince > CFG.PROD.OVERFULL_H*3600000) sc += G.LEAKING;
    return Math.max(0, Math.min(100, sc));
  }
  function gradeLetter(sc){ for (const [min,l] of CFG.GRADE.LETTERS) if (sc >= min) return l; return "D"; }
  function milkGrade(mn){
    const p = prodOf(mn);
    const h = (p && p.grades) || [];
    if (!h.length) return gradeLetter(CFG.GRADE.BASE + (CFG.GRADE.TIER[tierOf(mn)||"new"]||0) + perkGrade(mn));
    const last = h.slice(-CFG.GRADE.AVERAGE_OF);
    return gradeLetter(last.reduce((a,b)=>a+b,0)/last.length + perkGrade(mn));   // (Heavy Udders III+: 10us-feats.js)
  }

  /* ROOM IN THE BELLY (Dec 2; Laynie: "add some more cum capacity boosting items in the dispensary, following the ml, l,
     or gallons and dosing multipliers"). The amounts are read off the gear (shared/capacity.js); x2 to x5 multiplies.
     A capacity shot makes room for good (applyShot, 09-roleplay.js), a Stretch Tonic for an hour, worn capacity gear
     while it's on (capacity(), above), and a belly trainer for good every 12 hours worn (here). */
  // room for good: up to MAX_CAPACITY of their own. Returns how much it really grew
  function capGrow(mn, add){
    const p = prodOf(mn), b = p.capBonus || 0, top = CFG.PROD.MAX_CAPACITY - CFG.PROD.BASE_CAPACITY;
    p.capBonus = Math.max(b, Math.min(top, b + Math.max(0, Number(add) || 0)));
    return p.capBonus - b;
  }
  // a Stretch Tonic: its room for an hour, on top of any still in them (and the hour starts again)
  function capTonic(mn, add, until){
    const p = prodOf(mn), c = p.capTemp, now = Date.now(), live = c && c.until > now;
    p.capTemp = { ml: Math.min(CFG.PROD.MAX_CAPACITY, (live ? c.ml : 0) + Math.max(0, Number(add) || 0)), until: Math.max(live ? c.until : 0, until || now + CFG.PROD.TONIC_MIN * 60000) };
    return p.capTemp.ml;
  }
  const TRAINER_ON = [
    "🎈 %n's %g cinches on snug and starts its slow work: every twelve hours in it, that belly holds a little more, for good.",
    "🎈 On goes %n's %g. It doesn't hurt, exactly. It just won't stop askin' their belly for more room.",
    "🎈 %n's %g settles round their middle and gets to work, a patient, steady stretch they'll be wearin' for a while.",
  ];
  const TRAINER_GREW = [
    "🎈 Twelve hours in that %g and it shows: %n's belly holds %a more for good. %c all told now.",
    "🎈 %n's %g has done another stint of work. Their belly's learned to take %a more, for keeps: %c now.",
    "🎈 That %g isn't wasted on %n. Their belly stretches to fit %a more and stays that way. %c, and countin'.",
  ];
  function bellyTrainTick(mn, p, dtH){
    const tr = capGear(mn).trainers;
    if (!tr.length){ if (p.capTrain) p.capTrain.on = false; return; }
    const ct = p.capTrain || (p.capTrain = { ms: 0, on: false }), g = tr[0].name;
    if (!ct.on){ ct.on = true; if (onMap(mn)) emote(pickFor(mn, "trainon", TRAINER_ON).replace(/%n/g, plainName(mn)).replace(/%g/g, g), mn); }
    if (!(dtH > 0)) return;
    ct.ms = (ct.ms || 0) + dtH * 3600000;
    if (ct.ms < CFG.PROD.TRAINER_H * 3600000) return;
    ct.ms = 0;
    const got = capGrow(mn, tr.reduce((a, t) => a + t.ml, 0));
    if (!(got >= 1)) return;
    const line = pickFor(mn, "traingrew", TRAINER_GREW).replace(/%n/g, plainName(mn)).replace(/%g/g, g).replace(/%a/g, ml(got)).replace(/%c/g, ml(capacity(mn)));
    if (onMap(mn)) emote(line, mn); else tell(mn, line);
    saveLedger();
  }
  const TONIC_DONE = [
    "🎈 %n's stretch tonic wears off, and their belly draws back in. %a of what it was holdin' comes spillin' right back out, down their thighs.",
    "🎈 The tonic lets go of %n all at once. Their belly tightens, and out it comes: %a of it, warm and messy.",
    "🎈 %n's belly shrinks back to its usual size as the tonic fades, and it can't keep what it was holdin'. %a gushes out of 'em.",
  ];
  function tonicDone(mn, p, now){
    delete p.capTemp;
    if (p.tieUntil > now) return;   // (a knot keeps it all in)
    const free = HOLES.filter(h => h === "mouth" || !charFor(mn) || !(holeBlocked(mn, h) || sealIn(mn, h)));   // (a plug or a seal keeps theirs)
    const over = heldTotal(p) - capacity(mn), tot = free.reduce((a, h) => a + (p.held[h] || 0), 0);
    if (!(over >= 1) || !(tot > 0)) return;
    const out = Math.min(over, tot);
    for (const h of free) p.held[h] = Math.max(0, (p.held[h] || 0) - out * (p.held[h] || 0) / tot);
    if (onMap(mn) && out >= 5) emote(pickFor(mn, "tonicdone", TONIC_DONE).replace(/%n/g, plainName(mn)).replace(/%a/g, ml(out)), mn);
    saveLedger();
  }
  function prodTick(){
    const now = Date.now();
    for (const k in L.people){
      const mn = parseInt(k,10), r = L.people[k];
      if (!r.prod && !makesMilk(mn) && r.milkable !== true && !r.futa) continue;
      const p = prodOf(mn);
      if (charFor(mn)) seePenis(mn);
      const dtH = Math.max(0, (now - (p.last||now)) / 3600000);
      p.last = now;
      if (dtH > 0){
        const capM = milkCap(mn);
        if (makesMilk(mn)) p.milk = Math.min(capM, p.milk + milkRate(mn)*dtH);
        if (makesSemen(mn)) p.semen = Math.min(semenCap(mn), p.semen + semenRate(mn)*dtH);
        const tied = p.tieUntil > now;
        for (const h of HOLES){
          // a knot keeps every drop in; a plug seals that hole (only while they're here, wearin' it)
          if (tied) continue;
          if (h !== "mouth" && charFor(mn) && (holeBlocked(mn, h) || sealIn(mn, h))) continue;
          p.held[h] = (p.held[h]||0) * Math.pow(0.5, dtH / halfLife(mn, h));
        }
      }
      // a Breeder's Seal comes out: most of what it held gushes out with it (10ur2-dispensary.js)
      if (charFor(mn)) { try { sealWatch(mn, p); } catch(e){ warn("seal:", e); } }
      if (charFor(mn)) { try { legsUpTick(mn, p, now); } catch(e){ warn("legs up:", e); } }
      if (p.titEggs || p.titPump){ try { titTick(mn, p, now); } catch(e){ warn("tit eggs:", e); } }   // eggs in their tits, tits pumped full (10z7-nipple-traps.js)   // hips up after a load (10ur3-breed-anywhere.js)
      try { ripeTick(mn, r, p, now); } catch(e){ warn("ripe:", e); }
      // stretched holes slowly tighten back to their usual (a throat too, Nov 18: one held open never closed back)
      for (const h of ["vulva","butt","throat"]){
        const cur = sizeOf(mn, h), base = sizeBase(mn, h), at = (p.gapeAt && p.gapeAt[h]) || 0;
        if (cur > base && now - at > CFG.GAPE_TIGHTEN_H*3600000) setSize(mn, h, cur-1, false);
      }
      // a stretcher worn in the vulva or butt slot (or a mouth slot, for the throat) opens that hole
      // up a level the moment it goes in, and trains its usual a level every 12 hours worn, up to natural
      const Cs = charFor(mn);
      if (Cs && !dispHolesOn(mn)){   // (their Dispensary does their trainers, Nov 18: 10ur2-dispensary.js)
        if (!p.stretchMs) p.stretchMs = {};
        if (!p.stretchOn) p.stretchOn = {};
        for (const [h, groups] of [["vulva",["ItemVulva"]],["butt",["ItemButt"]],["throat",["ItemMouth","ItemMouth2","ItemMouth3"]]]){
          const it = (Cs.Appearance||[]).find(x => x && x.Asset && x.Asset.Group && groups.includes(x.Asset.Group.Name) && isStretcher(x));
          if (!it){ if (p.stretchOn[h]) p.stretchOn[h] = false; continue; }
          if (!p.stretchOn[h]){
            p.stretchOn[h] = true;
            const base = sizeBase(mn, h);
            if (sizeOf(mn, h) < base + 1 && base + 1 <= CFG.SIZES[h].max) setSize(mn, h, base + 1, false);
            if (onMap(mn)) emote(h === "throat"
              ? "😮 "+plainName(mn)+"'s "+itemLabel(it)+" works its way deep, holdin' that throat open: "+sizeWord(h, sizeOf(mn,h))+" for now."
              : "🍑 "+plainName(mn)+"'s "+itemLabel(it)+" spreads that "+(h === "vulva" ? "pussy" : "ass")+" wide and stays put, stretchin' it "+sizeWord(h, sizeOf(mn,h))+".");
          }
          if (!(dtH > 0)) continue;
          p.stretchMs[h] = (p.stretchMs[h]||0) + dtH*3600000;
          if (p.stretchMs[h] >= CFG.STRETCH_TRAIN_H*3600000){
            p.stretchMs[h] = 0;
            const base = sizeBase(mn, h);
            if (base < CFG.SIZES[h].natural){
              if (!p.sizeBase) p.sizeBase = {};
              p.sizeBase[h] = base + 1;
              if (sizeOf(mn,h) < base + 1) p.size[h] = base + 1;
              const where = h === "vulva" ? "pussy" : h === "butt" ? "ass" : "throat";
              if (onMap(mn)) emote("🍑 That "+itemLabel(it)+" has done its work: "+plainName(mn)+"'s "+where+" stays "+sizeWord(h, sizeOf(mn,h))+" for good now.");
              else tell(mn, "🍑 That stretcher's doin' its job, "+plainName(mn)+"! Your "+where+" stays "+sizeWord(h, sizeOf(mn,h))+" now.");
            }
          }
        }
      }
      // (Dec 2) a belly trainer worn: room for good every 12 hours (their Dispensary counts it, if they run one) · a
      // Stretch Tonic wearin' off: what doesn't fit any more spills
      if (Cs && !dispBellyOn(mn)) { try { bellyTrainTick(mn, p, dtH); } catch(e){ warn("belly trainer:", e); } }
      if (p.capTemp && !(p.capTemp.until > now)) { try { tonicDone(mn, p, now); } catch(e){ warn("tonic:", e); } }
      // pent up: semen full for a day (half that while caged)
      if (makesSemen(mn) && p.semen >= semenCap(mn) - 0.5){
        if (!p.semenFullSince) p.semenFullSince = now;
        const caged = !!holeBlocked(mn, "penis");
        if (isRut() && !p.pentUp) p.semenFullSince -= Math.min(now - (p.last2||now), CFG.HEARTBEAT_MS*2);
        const scent = nearHeat(mn);
        if (scent && !p.pentUp){
          // the time spent near heat counts double
          p.semenFullSince -= Math.min(now - (p.last2||now), CFG.HEARTBEAT_MS*2);
          if (!p.scentTold || now - p.scentTold > 3600000){ p.scentTold = now;
            emote("👃 "+plainName(mn)+" catches the scent of "+plainName(scent)+"'s heat, and those balls start achin' to empty.");
          }
        }
        const need = (caged ? CFG.PENTUP_CAGED_H : CFG.PENTUP_H) * 3600000;
        if (!p.pentUp && now - p.semenFullSince >= need){
          p.pentUp = true;
          tell(mn, "😤 You're all pent up, "+plainName(mn)+"! Next load's gonna be a big one, and extra potent too.");
        }
      } else if (p.semen < semenCap(mn) - 0.5) p.semenFullSince = 0;
      p.last2 = now;
      if (p.heat && p.heat.until <= now){ p.heat = null; whisper(mn, "Your heat's passed, "+plainName(mn)+". Bet you're feelin' a little calmer now, hon."); }
      // (Dec 25: not while they're carryin', unless a Brood Womb wants more; it comes back once they've birthed)
      if (r.naturalHeat && !limitBlocks(mn,"heat") && !inHeat(p) && p.nextHeatAt && now >= p.nextHeatAt && !carriedFull(mn)) startHeat(mn, 0);
      if (r.naturalHeat && !p.nextHeatAt) p.nextHeatAt = now + CFG.PROD.NATURAL_HEAT_EVERY_D*86400000;
      if (charFor(mn)){
        p.seenDay = dayKey(); scentTick(mn); sloshTick(mn);
        // minutes on the farm today (the milk quota only counts days they were really here)
        if (!p.seenMin || p.seenMin.day !== p.seenDay) p.seenMin = { day: p.seenDay, min: 0 };
        p.seenMin.min += CFG.HEARTBEAT_MS/60000;
      }
      if (p.painted && p.painted.until <= now) p.painted = null;
      checkTitles(mn);
      // milk denied: full and achin', and everybody can tell
      if (p.milkDeniedUntil){
        if (now >= p.milkDeniedUntil){ p.milkDeniedUntil = 0; tell(mn, "🥛 Your teats are uncapped, "+plainName(mn)+". Go get yourself milked, sugar!");
          if (onMap(mn)) emote("🥛 The caps come off "+plainName(mn)+"'s swollen teats, and milk starts beadin' right away. Somebody fetch a pail!"); }
        else if (makesMilk(mn) && p.milk >= milkCap(mn) - 1 && onMap(mn) && now - (p.achedAt||0) > CFG.MILK_ACHE_MIN*60000*(0.75+Math.random()*0.5)){
          p.achedAt = now;
          const ache = ["%n's udder is swollen tight and shiny, leakin' around the caps. They can't stop squirmin'.",
                        "%n whimpers and cups their achin' breasts, so full it hurts. Nobody's allowed to milk 'em.",
                        "A slow drip of milk runs down %n's belly from those capped, overfull teats."];
          emote("🚫 "+ache[Math.floor(Math.random()*ache.length)].replace(/%n/g, plainName(mn)));
        }
      }
      // eggs: laid when they're due (they wait for you to come to the farm, up to half a day)
      if (p.eggs && now >= p.eggs.layAt){
        const here = onMap(mn) && !(r.dispCarry && !dispFor(mn) && now - (p.dueOnMap || (p.dueOnMap = now)) < 120000);   // (their Dispensary first: it may have laid them away)
        if (here || now - p.eggs.layAt > (r.dispCarry ? CFG.LABOUR_WAIT_DISP_H : CFG.LABOUR_WAIT_H)*3600000){
          const e = p.eggs; p.eggs = null;
          p.offspring.eggs = (p.offspring.eggs||0) + e.n;
          eggsLaid(mn, e.n, false);   // the week's best layer (10x-trap-extras.js)
          if (!L.studbook) L.studbook = [];
          L.studbook.push({ t:now, dam:mn, sires:[e.by], kids:{ male:0, female:0, futa:0 }, eggs:e.n });
          saveLedger(); audit(CFG.BOT_MEMBER, "EGGS", mn+" "+e.n);
          useWith(mn, e.by, "birth", () => {   // (tagged: 10y2d-use-tags.js)
            if (here) emote("🥚 "+plainName(mn)+" squats and strains, belly rollin', and one by one pushes out "+e.n+" slick, warm eggs from "+plainName(e.by)+"'s clutch. The farm girl gathers 'em into a nest of straw.");
            else tell(mn, "🥚 You laid "+e.n+" eggs from "+plainName(e.by)+"'s clutch, sugar.");
          });
        }
      }
      if (p.preg){
        if (!p.preg.warned && p.preg.due - now < 86400000){
          p.preg.warned = true;
          useWith(mn, p.preg.sires, "carry", () => {   // (tagged: 10y2d-use-tags.js)
            beep(mn, "🍼 You're due in less than a day, "+plainName(mn)+"! Almost there, sweetie.");
            for (const h of herdsOf(mn)) beep(h.leader, "🍼 "+plainName(mn)+" is due in less than a day, hon.");
          });
        }
        // labour: on the farm when it's time, there's a show first, in their kind's own way (10y2b-birthing.js)
        if (p.labour) labourTick(mn, p, now);
        else if (now >= p.preg.due){
          // (Nov 19) with a Dispensary that births anywhere, it gets its say first: born away, it's in their hello
          const wait = r.dispCarry && !dispFor(mn) && now - (p.dueOnMap || (p.dueOnMap = now)) < 120000;
          if (onMap(mn) && !wait && !quietNow(mn)) startLabour(mn);   // (?quiet: it waits till they're ready, Dec 25)
          else if (!onMap(mn) && now - p.preg.due > (r.dispCarry ? CFG.LABOUR_WAIT_DISP_H : CFG.LABOUR_WAIT_H)*3600000) giveBirth(mn);
        }
        else if (p.dueOnMap) p.dueOnMap = 0;
      }
      if (p.tieUntil && now >= p.tieUntil) untie(mn, true);
      if (p.deniedUntil && now >= p.deniedUntil){ p.deniedUntil = 0; p.pentUp = true; tell(mn, "😤 Your denial's up, "+plainName(mn)+", and you're achin' with it. Next load's a big, pent-up one."); }
      // expectin' and showin': a little emote once a day from day 3
      if (p.preg && now - p.preg.since > 3*86400000 && charFor(mn) && now - (p.showSaid||0) > 86400000){
        p.showSaid = now;
        useWith(mn, p.preg.sires, "carry", () => emote("🤰 "+tookLine("show", mn, p.preg.sires[0], (p.preg.count || 1) === 1 ? birthWords(mn).one : birthWords(mn).many)));   // (a calf, not a litter; the lines take either) (tagged: 10y2d-use-tags.js)   // (a calf, not a litter) (tagged: 10y2d-use-tags.js)
      }
      // a loose hole drips its load now and then (not while plugged or tied)
      for (const h of ["vulva","butt"]){
        if (!charFor(mn) || sizeOf(mn,h) < CFG.LEAKY_GAPE || (p.held[h]||0) < 30 || p.tieUntil > now || holeBlocked(mn,h) || sealIn(mn,h)) continue;
        p.lastDrip = p.lastDrip || {};
        if (now - (p.lastDrip[h]||0) < CFG.LEAKY_EMOTE_MIN*60000*(0.75+Math.random()*0.5)) continue;
        p.lastDrip[h] = now;
        const out = p.held[h] * 0.1; p.held[h] -= out;
        useWith(mn, p.lastStud, "leak", () => emote("💧 "+plainName(mn)+"'s "+sizeWord(h, sizeOf(mn,h))+" "+(HOLE_WORD[h] || h)+" just can't hold it: "+ml(out)+" of "+(p.lastStud ? plainName(p.lastStud)+"'s" : "somebody's")+" seed dribbles down their thighs."));   // (Laynie, Dec 8: "cum leaking too, it needs to catch that as well") (tagged: 10y2d-use-tags.js)
      }
      // too full to move: pinned where they stand
      // what pins them: milk past its normal cap (held semen only if PIN_FROM_INFLATION), or a hyper udder or balls
      const swell = (CFG.PROD.PIN_FROM_INFLATION ? heldTotal(p) : 0) +
                    (CFG.PROD.PIN_FROM_MILK ? Math.max(0, p.milk - milkCapNatural(mn)) : 0);
      const bySize = sizePinned(mn);
      const cumflated = CFG.PROD.PIN_FROM_INFLATION && heldTotal(p) >= CFG.CUMFLATE_PIN_X * capacity(mn);
      // a Heavy Udder Draught makes you ache, never stuck: with the stalls refusin' you, its milk pinned you
      // somewhere you could never get milked (live, Oct 8: Laynie held at the stocks with 27 L in her)
      const heavy = potionOn(mn, "heavy");
      // only for somebody who said ?pinme on (Laynie, Nov 7: "some players seem really frustrated with the mechanic":
      // off until they switch it on, like the traps); everybody else just waddles
      const pinned = ((heavy ? 0 : swell) >= CFG.PROD.IMMOBILE_ML || !!bySize || (cumflated && !heavy)) && !(p.unpinUntil > now) && r.pinMe === true;
      const Cp = charFor(mn), pos = Cp && Cp.MapData && Cp.MapData.Pos;
      // and no pin lasts past PIN_MAX_MIN: the farm girl comes, milks 'em down where they stand (or lets the
      // swellin' ease), and they're free to move for an hour
      if (pinned && p.pin && p.pin.since && now - p.pin.since > CFG.PROD.PIN_MAX_MIN*60000){
        const over = Math.max(0, p.milk - milkCapNatural(mn));
        const got = over >= 1 ? drainMilk(mn, over) : 0;
        p.pin = null; p.unpinUntil = now + 60*60000; saveLedger();
        if (onMap(mn)) emote("🪣 The farm girl finally takes pity on "+plainName(mn)+", kneels with a pail right where they're stuck"+(got ? " and strips "+ml(got)+" out of those swollen teats by hand" : " and rubs the ache out of 'em")+". \"There. Go on, waddle.\"", mn);
        whisper(mn, "🪣 You can move again, "+plainName(mn)+". You've got an hour before it can pin you again.");
        continue;
      }
      // only where they really stand on the map (Nov 7: Exe's game half loaded, milked before they were all the way in,
      // and a pin taken off the map had me teleportin' them back to it every few seconds). A game still loadin' somebody
      // in has them at -1,-1: no pin there, and one taken there moves to where they stand once they're placed.
      if (pinned && pos && pos.X >= 0 && pos.Y >= 0){
        if (p.pin && (p.pin.X < 0 || p.pin.Y < 0)) p.pin = { X:pos.X, Y:pos.Y, since: p.pin.since };
        if (!p.pin){ p.pin = { X:pos.X, Y:pos.Y, since: now };
          if (cumflated && !bySize){ /* doCum already announced it */ }
          else whisper(mn, bySize
            ? "🎈 Oh my, your "+(bySize === "udder" ? "udder is" : "balls are")+" just too big to move with, "+plainName(mn)+"! You'll stay put right here till somebody gives you "+(bySize === "udder" ? "an udder" : "a ball")+" reducer shot."
            : "🎈 Oh my, you're too full to move, "+plainName(mn)+"! You'll stay put right here till you're milked down or somebody gives you a reducin' shot. Twenty minutes at most, sugar, and your safeword frees you any time."); }
        else if (pos.X !== p.pin.X || pos.Y !== p.pin.Y){
          if (hypnoAway(mn)){ /* at the farm girl's side for a trance: the pin stays put, and they're put back after (10uj-echs.js) */ }
          else if (p.tieUntil > now) p.pin = { X:pos.X, Y:pos.Y, since: p.pin.since };   // tied: the knot drags 'em along, the pin moves with 'em
          else teleport(mn, p.pin, false, true);   // pinned: held in place
        }
      } else if (p.pin && !pinned){
        p.pin = null; if (Cp) whisper(mn, "You can move again, "+plainName(mn)+"! Go on and stretch those legs.");
        if (Cp && heldTotal(p) > capacity(mn) * 0.5 && !bySize) useWith(mn, p.lastStud, "leak", () => emote("🎈 Enough has finally drained out of "+plainName(mn)+" that they can waddle again, belly still soft and sloshin'."));   // (tagged: 10y2d-use-tags.js)
      }
      // full past a day: leaking
      const capNow = milkCap(mn);
      if (makesMilk(mn) && p.milk >= capNow - 1){ if (!p.fullSince) p.fullSince = now; }
      else p.fullSince = 0;
      if (p.fullSince && now - p.fullSince > CFG.PROD.OVERFULL_H*3600000 && charFor(mn) &&
          now - (p.lastLeak||0) > CFG.PROD.LEAK_EMOTE_MIN*60000*(0.75+Math.random()*0.5)){
        p.lastLeak = now;
        emote(fill(pickFresh("leak", CFG.LEAK_LINES), mn), mn);   // from them, if their Companion can
      }
      // heat emotes for folks in heat on the farm
      if (inHeat(p) && charFor(mn) && now - p.lastHeatEmote > CFG.PROD.HEAT_EMOTE_MIN*60000*(0.75+Math.random()*0.5)){
        p.lastHeatEmote = now;
        const lines = heatLines();
        const line = lines[Math.floor(Math.random()*lines.length)];
        emote(fill(line, mn), mn);
      }
    }
    saveLedger();
  }

  // anyone standing on (or next to) a spot whose name starts with "milking" gets milked
  function milkingStallTick(){
    const stalls = Object.entries(L.spots||{}).filter(([n]) => n.startsWith("milking"));
    if (!stalls.length) return;
    const dtMin = CFG.HEARTBEAT_MS/60000;
    for (const C of (W.ChatRoomCharacter||[])){
      const pos = C.MapData && C.MapData.Pos;
      if (!pos || C.MemberNumber === CFG.BOT_MEMBER) continue;
      const on = stalls.some(([,s]) => Math.abs(s.X-pos.X) <= 1 && Math.abs(s.Y-pos.Y) <= 1);
      const mn = C.MemberNumber, now = Date.now();
      if (on && onShiftDrone(mn) && (dronesNow().get(mn) || {}).type === "milking") continue;   // a milkin' drone on shift milks itself (11d-drone-service.js)
      if (!on || !rec(mn)){
        // walked past, or stepped off: a session in progress just pauses for a minute before it ends
        const p0 = rec(mn) && prodOf(mn);
        if (p0 && p0.stall && on === false && stallHold(mn, p0)) continue;   // strapped in (?stallgear): straight back on the stall (10k3-stall-gear.js)
        if (p0){
          p0.stallSeen = 0; p0.stallWhyTold = false; p0.stallKeptTold = false;   // next visit they're told again
          if (p0.stall && now - (p0.stall.seenAt||now) > CFG.PROD.STALL_AWAY_GRACE_S*1000){
            // gone a while: the session's put on hold for 10 minutes, and comin' back picks it up quietly
            // (seen live: steppin' off for two minutes started a whole new session with a new announcement)
            p0.stallPaused = { until: now + 600000, st: p0.stall };
            p0.stall = null;
          }
        }
        continue;
      }
      const p = prodOf(mn);
      // the stall drains down to a quarter of what they can hold, then stops (CFG.PROD.STALL_LEAVE_SHARE)
      const keepM = milkCap(mn) * stallShare(mn), keepS = semenCap(mn) * stallShare(mn);   // (the dial: 10y7-udders.js)
      const doM = makesMilk(mn) && !milkDenied(mn) && !gearOf(mn).milk && p.milk > keepM;   // a pump they're wearin' does its own milkin' (gearTick)
      const doS = seedMilkable(mn) && p.semen > keepS;
      // standin' in the stall and it won't milk them: say why, once per visit (it used to say nothin' at all,
      // and folks thought the stall was broken)
      if (!p.stall && !doM && !doS){
        p.stallSeen = (p.stallSeen||0) + 1;
        if (p.stallSeen >= 2 && !p.stallWhyTold){
          p.stallWhyTold = true;
          let why;
          if (!makesMilk(mn) && !makesSemen(mn)) why = "you're not makin' milk right now. Say ?milkable on if you'd like to.";
          else if (makesMilk(mn) && milkDenied(mn)) why = "your teats are capped. Nothin' comes out till staff let it.";
          else if (makesMilk(mn) && gearOf(mn).milk) why = "the pump you're wearin' is already doin' the milkin'.";
          else {
            const rate = makesMilk(mn) ? milkRate(mn) : 0;
            const mins = rate > 0 ? Math.ceil((keepM - p.milk) / rate * 60) : 0;
            const when = mins > 0 ? (mins >= 90 ? " Come back in about "+Math.round(mins/60)+" hours." : " Come back in about "+Math.max(1, mins)+" minutes.") : "";
            why = makesMilk(mn)
              ? "you've only got "+ml(p.milk)+" in there, and the stall leaves you a quarter ("+ml(keepM)+"), so there's nothin' to take yet."+when
              : "there's not enough built up in you yet. The stall leaves you a quarter.";
          }
          tell(mn, "🥛 The stall's cups give you a sniff and let go, sugar: "+why);
        }
        continue;
      }
      // a stall that just finished with them rests a while; they're told once
      // Heavy Udder Draught: the stall won't take them, and they ache for it
      if (!p.stall && (doM || doS) && potionOn(mn, "heavy")){
        if (!p.stallHeavyTold || now - p.stallHeavyTold > 5*60000){ p.stallHeavyTold = now;
          privateTo(mn, "🥛 The cups sniff at "+plainName(mn)+"'s swollen, achin' "+(makesMilk(mn) ? "breasts" : "cock")+" and pull away. Not while that draught's in you, sugar. Just stand there and fill.", "emote"); }
        continue;
      }
      // kept stock is milked when their keeper says (10y7-udders.js)
      if (!p.stall && (doM || doS)){ const kb = keptMilkBlock(mn); if (kb){ if (!p.stallKeptTold){ p.stallKeptTold = true; tell(mn, "🥛 The cups sniff at you and let go, sugar. "+plainName(kb.by)+" has you milked at "+kb.milk.map(h => h+":00").join(" and ")+", and not before."); } continue; } }
      if (!p.stall && (doM || doS) && p.stallRest > now){
        if (p.stallRestTold !== p.stallRest){
          p.stallRestTold = p.stallRest;
          const left = Math.ceil((p.stallRest - now)/60000);
          tell(mn, "🥛 The stall's cups are restin' after your last go, sugar. Come back in about "+left+" minute"+(left === 1 ? "" : "s")+".");
        }
        continue;
      }
      if (!p.stall && (doM || doS)){
        // only someone who stays put gets milked: passin' by the stall does nothin'
        p.stallSeen = (p.stallSeen||0) + 1;
        if (p.stallSeen < 2) continue;
        // back to a session they stepped away from: the story carries on where it was, no new announcement
        if (p.stallPaused && p.stallPaused.until > now && p.stallPaused.st){ p.stall = p.stallPaused.st; p.stall.seenAt = now; }
        p.stallPaused = null;
      }
      if (!p.stall && (doM || doS)){
        // a session lasts 5 to 30 minutes dependin' on how full they are, and drains them down to a quarter
        const [lo, hi] = CFG.PROD.STALL_SESSION_RANGE;
        const fracM = doM ? (p.milk - keepM) / Math.max(1, milkCap(mn) - keepM) : 0;
        const fracS = doS ? (p.semen - keepS) / Math.max(1, semenCap(mn) - keepS) : 0;
        const mins = Math.max(2, Math.round((lo + (hi - lo) * Math.min(1, Math.max(fracM, fracS))) / dialRate(mn)));
        const total = { m: doM ? p.milk - keepM : 0, s: doS ? p.semen - keepS : 0 };
        p.stall = { since: now, seenAt: now, mins, total, got: { m:0, s:0 },
                    rateM: total.m / mins, rateS: total.s / mins,
                    kind: doM && doS ? "both" : doM ? "milk" : "cock",
                    nextBeat: now + 15000, nextOpen: now + CFG.PROD.STALL_LINE_MIN*60000, opens: 0, spot: { X: pos.X, Y: pos.Y } };
        sound(mn, "stall");
        if (rec(mn).stallGear) syncCompanions(true);   // strapped in: the stall's gear goes on (10k3-stall-gear.js)
        tell(mn, "🥛 The stall latches on. About "+mins+" minutes to drain you down to a quarter, sugar. Stay put.");
        try { addonsEmit("stall", mn); } catch(e){ warn("stall event:", e); }   // (Conditioning: the stall takin' them is somethin' a compulsion can answer to)
      }
      if (!p.stall) continue;
      const st = p.stall;
      st.seenAt = now;
      // a session from before an update carries on with sensible defaults
      st.got = st.got || { m:0, s:0 };
      st.total = st.total || { m: Math.max(0, p.milk - keepM), s: Math.max(0, p.semen - keepS) };
      st.kind = st.kind || (doM && doS ? "both" : doM ? "milk" : "cock");
      const rateM = st.rateM || CFG.PROD.STALL_MILK_PER_MIN, rateS = st.rateS || CFG.PROD.STALL_SEMEN_PER_MIN;
      st.until = now + Math.ceil(Math.max(doM ? (p.milk - keepM) / rateM : 0, doS ? (p.semen - keepS) / rateS : 0))*60000;
      // what's owed builds up tick by tick and comes out once it's a whole mL: balls drained at 1.5 mL a minute
      // owe half a mL a tick, and drainin' only whole mLs meant they never emptied (live, Oct 7: a futa cow
      // milked down to a quarter stayed strapped in for 25+ minutes, "30 min to go" the whole time)
      st.oweM = (st.oweM||0) + (doM ? Math.max(0, Math.min(rateM*dtMin, p.milk - keepM)) : 0);
      st.oweS = (st.oweS||0) + (doS ? Math.max(0, Math.min(rateS*dtMin, p.semen - keepS)) : 0);
      const gotM = doM && st.oweM >= 1 ? drainMilk(mn, Math.min(st.oweM, p.milk - keepM)) : 0;
      const gotS = doS && st.oweS >= 1 ? drainSemen(mn, Math.min(st.oweS, p.semen - keepS)) : 0;
      st.oweM = Math.max(0, st.oweM - gotM); st.oweS = Math.max(0, st.oweS - gotS);
      st.got.m += gotM; st.got.s += gotS;
      try { stallCumTick(mn, st, now); } catch(e){ warn("milk cum:", e); }   // milked till they cum (10y7-udders.js)
      const doneM = !makesMilk(mn) || milkDenied(mn) || gearOf(mn).milk || p.milk <= keepM + 1;
      const doneS = !makesSemen(mn) || p.semen <= keepS + 1;
      // never more than a quarter hour past what the session was meant to take
      const done = (doneM && doneS) || now - (st.since||now) > ((st.mins||30) + 15)*60000;
      // their own story, privately (like the glory stalls), about every 25 seconds (10i-stall-story.js)
      if (!done && now >= (st.nextBeat||0)){
        st.nextBeat = now + (15 + Math.random()*10)*1000;   // with 20-second ticks: a line every 20 to 40 seconds, about 27 on average
        const tb = (st.tailN = (st.tailN||0) + 1) % 5 === 0 ? tailBit(mn, null, null, "milk") : "";   // now and then, their tail (10r-looks.js)
        privateTo(mn, (st.kind === "cock" ? "🐂 " : "🥛 ")+(tb || dialBeat(mn, st) || stallBeat(mn, st)), "emote");
      }
      // for the room: an open line at most every STALL_LINE_MIN minutes, STALL_OPEN_MAX a session
      if (!done && now >= (st.nextOpen||0) && (st.opens||0) < CFG.PROD.STALL_OPEN_MAX){
        st.nextOpen = now + CFG.PROD.STALL_LINE_MIN*60000; st.opens = (st.opens||0) + 1;
        const n = plainName(mn);
        if (st.kind !== "cock"){
          emote("🥛 "+(addonLine("stallMilk", lineInfo(mn, { ml: ml(st.got.m) })) || ["The stall's cups pull at "+n+"'s breasts in a slow rhythm, and warm milk runs down the lines into the bucket.",
            "Milk streams from "+n+" into the stall's bucket. They shift their weight and let out a soft, happy sound."][Math.floor(Math.random()*2)]), mn);
        } else {
          const c = penisLabel(mn);
          const alt = addonLine("stallSemen", lineInfo(mn, { ml: ml(st.got.s), cock: c }));
          const L1 = [n+"'s "+c+" cock is sealed in the stall's wet suction sleeve, and it pumps and pulls in a slow, steady rhythm. Their hips twitch every time it squeezes.",
                      "The machine strokes "+n+" from root to tip, milkin' that "+c+" cock for every drop. Seed spurts into the collection jar in thick pulses.",
                      "A warm vibrating cup hugs "+n+"'s balls while the sleeve sucks their cock. "+n+" is a moanin', drippin' mess in the stall."];
          emote("🐂 "+(alt || L1[Math.floor(Math.random()*L1.length)]), mn);
        }
      }
      if (done){
        p.stall = null; p.stallPaused = null;
        if (rec(mn).stallGear) syncCompanions(true);   // the stall's gear comes off
        let dialEnd = ""; try { dialEnd = stallDialDone(mn, st) || ""; } catch(e){ warn("dial:", e); }   // (how far the dial took them: 10y7-udders.js)
        sound(mn, "unlatch");   // the cups let go
        if (st.got.m + st.got.s > 0) later(() => earnRibbons(mn, CFG.RIBBONS_FOR.stall, "a full session in the milkin' stall"), 3000);
        if (st.got.m + st.got.s > 0) { try { addonsEmit("milked", mn, st.got.m + st.got.s); } catch(e){ warn("milked:", e); } }   // (Conditioning: a milkin' feeds the farm's pull)
        try { subSay("milking", mn); } catch(e){ /* only a line */ }   // (now and then a line a player wrote for the stalls: 10q2-submissions.js)
        const R = CFG.PROD.STALL_REST_MIN; p.stallRest = now + (R[0] + Math.random()*(R[1]-R[0]))*60000;
        if (st.got.m + st.got.s > 0){
          privateTo(mn, (st.kind === "cock" ? "🐂 " : "🥛 ")+stallBeat(mn, st, true), "emote");
          const semenOnly = st.kind === "cock";
          const altDone = dialEnd ? "" : addonLine(semenOnly ? "stallDoneSemen" : "stallDone", lineInfo(mn));
          if (dialEnd && dialEnd !== "skip") emote("🥛 "+dialEnd, mn);
          else if (!dialEnd) emote(altDone ? (semenOnly ? "🐂 " : "🥛 ")+altDone : semenOnly
            ? "🐂 The stall wrings "+plainName(mn)+" down to the last quarter and lets go. Balls aching and light, legs wobbly. Good stud!"
            : "🥛 The milkin' stall eases off once "+plainName(mn)+" is down to a quarter, sore and drippin'. Good job, sweetie! Off you go.", mn);
        }
      }
    }
  }

  // the stud fills a hole: used by ?cum and by the breeding scene's auto-fill
  function doCum(stud, t, hole, R, auto, opt){
    opt = opt || {};
    // opt.strap { wearer, name }: a seeded strap-on (10y9w-strap-seed.js). The seed is the stud's (its crafter: their
    // potency, their line, their catch), but it's the wearer who's in them, so the crafter needn't be here, and their
    // own cock (locked up, denied, knotted, its size) has nothin' to do with it
    const S = opt.strap || null;
    if (!rec(stud)){ R("You need to be on the books for that, sugar. Say ?apply first!"); return false; }
    const rt = rec(t);
    if (!rt || !rt.breedable || limitBlocks(t)){ R(plainName(t)+" ain't breedable, hon. They'd have to say ?breedable on themselves (and their limits have to allow it)."); return false; }
    const gone = missing(S ? S.wearer : stud, t);
    if (gone){ R(gone === stud ? "You've gotta be here on the map for that, sugar." : plainName(t)+" isn't here on the map right now, hon. You both need to be in the room."); return false; }
    if (!opt.second && !breedConsent(stud, t)){ askBreed(stud, t, hole, S && S.wearer); R("I've asked "+plainName(t)+" first, sugar. Once they say yes, go right ahead."); return false; }
    const sp = prodOf(stud), tp = prodOf(t);
    if (!S) seePenis(stud); seePenis(t);
    if (hole === "vulva" && !hasVulva(t)){ R(plainName(t)+" doesn't have a pussy to fill, hon. Try their ass or mouth, like ?cum "+plainName(t)+" ass. (If they're futa, they can say ?futa on.)"); return false; }
    const penBlock = !S && makesSemen(stud) && holeBlocked(stud, "penis");
    if (penBlock){ R("Can't do it, sugar: your cock is locked up in "+penBlock+". Get it off first!"); blockedTease(stud, t, hole, penBlock, true); return false; }
    const seal = sealIn(t, hole), sealOpen = !!(seal && seal.by === stud);   // a Breeder's Seal opens for its maker alone (10ur2-dispensary.js)
    const holeBlock = seal ? (sealOpen ? null : seal.name) : holeBlocked(t, hole);
    if (holeBlock){ R("Whoa there, hon! "+plainName(t)+"'s "+({ vulva:"pussy", butt:"ass" }[hole] || hole)+" is blocked by "+holeBlock+". That'll have to come off before you can fill it."); blockedTease(stud, t, hole, holeBlock, false); return false; }
    // a pent-up stud empties everything, and then some
    if (!S && sp.deniedUntil > Date.now()){ R("🚫 Not yet, sugar. You're denied for "+Math.ceil((sp.deniedUntil-Date.now())/60000)+" more minutes. Ache for it."); return false; }
    const T = makesSemen(stud) ? typeInfo(stud) : CFG.PENIS_TYPES.human;
    const knot = !S && makesSemen(stud) && knotted(stud);
    const pent = opt.load ? !!opt.pent : !!sp.pentUp;
    let load = opt.load || 0, rest = 0;
    if (!opt.load){
      const base = pent ? sp.semen * CFG.PENTUP_LOAD_X
                        : Math.max(sp.semen * CFG.PROD.LOAD_SHARE, Math.min(sp.semen, CFG.PROD.MIN_LOAD));
      if (base < 1){ R(makesSemen(stud) ? "Aw, you're drained plumb dry, sugar. Nothin' left to give till you build back up." : "You've got no cum to give, sugar. Wear a cock (or say ?futa on) and it'll build up by the hour."); return false; }
      sp.semen = pent ? 0 : sp.semen - Math.min(sp.semen, base);
      if (pent){ sp.pentUp = false; sp.semenFullSince = 0; }
      load = base * (T.loadX || 1);            // a flared or ridged cock pumps more than it drains
      if (sp.edges){ load *= 1 + CFG.EDGE_X * Math.min(sp.edges, CFG.EDGE_MAX); opt.edged = sp.edges; sp.edges = 0; }
      load *= floodX(sp);   // a flood serum (10ur-shots-more.js)
      load *= perkLoadX(stud);   // Prize Stud (10us-feats.js)
      const rut = dispOn(stud, "rut");   // in rut (their Dispensary, 10ur2-dispensary.js): half again as big
      if (rut) load *= CFG.RUT_LOAD_X || 1.5;
      // stamina: a stud who's been busy this hour runs drier (pent up, a virility shot or rut skips it)
      sp.fills = (sp.fills||[]).filter(x => Date.now() - x < 3600000);
      if (!pent && !rut && !boosted(sp,"semen") && sp.fills.length >= CFG.STAMINA_FILLS)
        load *= Math.pow(CFG.STAMINA_X, sp.fills.length - CFG.STAMINA_FILLS + 1);
      sp.fills.push(Date.now());
      if (opt.half){ rest = load/2; load = load/2; }
    }
    sp.totals.given += load;
    const pen = S ? (S.size || 7) : sizeOf(stud, "penis"), need = penisNeeds(pen), tool = S ? "strap-on" : "cock";
    // a throat that's not ready for it gags and drools some back out, but it learns
    let gagged = 0, trained = false;
    const funnel = hole === "mouth" && funnelOn(t);   // straight down the funnel: no gaggin'
    // Deep Throat Drops (their Dispensary): no gaggin' at all, and the trainin' counts twice
    const loose = hole === "mouth" && !funnel && makesSemen(stud) && need > sizeOf(t,"throat") && dispOn(t, "deepthroat");
    if (hole === "mouth" && !funnel && makesSemen(stud) && need > sizeOf(t,"throat")){
      gagged = loose ? 0 : load * (1 - sizeOf(t,"throat") / need);
      tp.throatTrain = (tp.throatTrain||0) + (T.throatX || 1) * (loose ? 2 : 1);
      if (tp.throatTrain >= CFG.THROAT_TRAIN_EVERY && sizeBase(t,"throat") < CFG.SIZES.throat.natural){
        tp.throatTrain = 0; setSize(t, "throat", sizeOf(t,"throat")+1, true); trained = true;
      }
    }
    const room = holdRoom(t, Math.max(0, capacity(t) - heldTotal(tp)));   // (a nugget on shift holds it all: 11e-nugget.js)
    const fullBefore = heldTotal(tp) / capacity(t);
    // a knot plugs 'em up tight: not a drop spills, however full they get
    const kept = knot || sealOpen ? load - gagged : Math.min(load - gagged, room), spilt = load - gagged - kept;   // (a knot, or their own seal: not a drop spills)
    tp.held[hole] = (tp.held[hole]||0) + kept; tp.totals.received += kept;
    try { hookedDose(t, stud, kept, "cum", hole); } catch(e){ warn("hooked:", e); }   // a taste for it (10y2f-hooked.js)
    if (!funnel && kept + spilt >= 1) lscgSplatAt(t, HOLE_SPLAT[hole] || ["ItemVulva"], plainName(stud), kept + spilt);
    if (hole === "mouth") tp.milk = Math.min(milkCap(t), tp.milk + kept * CFG.PROD.SWALLOW_TO_MILK);
    if (hole === "mouth" && kept >= CFG.HUNGRY_ML){ tp.boosts = tp.boosts || {}; tp.boosts.hungry = Date.now() + 3600000; }
    // LIVE INK's counts (07b-companion-sync.js inkCounts): loads taken, who gave them (the 40 most recent studs), knots
    if (load >= 1){
      tp.totals.loads = (tp.totals.loads || 0) + 1;
      const by = tp.totals.by || (tp.totals.by = {}), e = by[stud] || (by[stud] = { n: 0, at: 0 });
      e.n++; e.at = Date.now();
      const ks = Object.keys(by); if (ks.length > 40) ks.sort((a, b) => by[a].at - by[b].at).slice(0, ks.length - 40).forEach(k => { delete by[k]; });
      if (knot) tp.totals.tied = (tp.totals.tied || 0) + 1;
    }
    const sc0 = state.scenes.get(stud);
    // the scene stays open till ?breed stop (or 2 quiet hours), even after a hand ?cum
    const F = L.life && L.life.fair;
    if (F && F.open && F.cls === "load" && F.entrants[stud]){ F.loads = F.loads || {}; F.loads[stud] = Math.max(F.loads[stud]||0, load); }
    tp.lastStud = stud;
    const flavor = { equine:" That flared head swells wide with every pulse.", feline:" Those barbs make sure every last drop counts.",
                     draconic:" Every ridge drags deliciously on the way.", double:opt.load || opt.half ? " Both cocks throb and unload at once." : "",
                     ovipositor:" The ovipositor swells in a slow wave from root to tip, and slick gel floods out ahead of what's comin'." }[penisType(stud)] || "";
    let o = "💦 "+(S ? plainName(S.wearer)+" hits the edge with "+S.name+" buried in "+plainName(t)+", and it pumps "+loadWord(load)+" ("+ml(load)+") of "+(stud === t ? plainName(t)+"'s own" : plainName(stud)+"'s")+" seed "
                    : (pent ? "All pent up, " : "")+plainName(stud)+" empties "+loadWord(load)+" ("+ml(load)+") ")+(funnel ? "down "+plainName(t)+"'s funnel gag, and it pours straight to their belly" : "into "+plainName(t)+"'s "+holeText(hole))+"."+(makesSemen(stud) && !S ? flavor : "")+" "+
            plainName(t)+" is "+Math.round(100*heldTotal(tp)/capacity(t))+"% full"+(spilt>0 ? ", and "+ml(spilt)+" spills out" : "")+".";
    if (sealOpen) o += " "+plainName(t)+"'s "+seal.name+" opens for "+plainName(stud)+" alone, and seals every drop in behind.";
    if (opt.edged) o += " Edged "+opt.edged+" time"+(opt.edged === 1 ? "" : "s")+" first, it just keeps on comin'.";
    if (hole === "mouth" && makesSemen(stud)) o += " "+seedTaste(stud, pent);
    if (gagged >= 1) o += " "+plainName(t)+" gags on that "+pen+"\" "+tool+" and drools "+ml(gagged)+" back up"+(trained ? ", but that throat's learnin': it's "+sizeWord("throat", sizeOf(t,"throat"))+" now" : "")+".";
    if (loose) o += " Dosed loose, "+plainName(t)+"'s throat takes every inch of that "+pen+"\" "+tool+" without a single gag"+(trained ? ", and it's learnin' fast: "+sizeWord("throat", sizeOf(t,"throat"))+" now" : "")+".";
    if (hole !== "mouth" && makesSemen(stud)){
      const gape = sizeOf(t, hole);
      const needK = need + (knot ? 1 : 0);    // a knot stretches 'em one more
      // gentle: no stretchin' at all · rough: an extra level on top
      let to = opt.gentle ? gape : needK > gape ? Math.min(needK, gape + CFG.STRETCH_PER_BREED * (T.stretchX || 1)) : gape;
      if (opt.rough) to = Math.min(CFG.SIZES[hole].max, to + 1);
      if (to > gape){
        setSize(t, hole, to, false);
        o += opt.rough ? " Pounded that hard, "+plainName(t)+"'s "+(hole === "vulva" ? "pussy" : "ass")+" is left "+sizeWord(hole, sizeOf(t,hole))+" and twitchin'!"
                       : " That "+pen+"\" "+sizeWord("penis", pen)+" "+tool+" leaves 'em "+sizeWord(hole, sizeOf(t,hole))+"!";
      } else if (opt.gentle && needK > gape) o += " Taken slow and sweet, so not one bit of stretchin'.";
    }
    let caught = null;
    if (canCatchIn(t, hole) && !(T && T.eggs)){   // (an ovipositor's seed never catches: it lays instead, Nov 24)
      const bonus = (pent ? CFG.PENTUP_FERT_X : 1) * (knot ? CFG.KNOT_FERT_X : 1) *
                    (T.heat && !inHeat(tp) ? 3 : 1) * (onBreedingStand(t) ? CFG.BREEDING_STAND_X : 1);
      tp.lastFill = { at: Date.now(), stud, ml: kept, hole };
      caught = rollConception(t, stud, kept, bonus, hole);
      sp.totals.covers = (sp.totals.covers||0) + 1;
      if (caught){ sp.totals.conceived = (sp.totals.conceived||0) + 1;
                   rollBoard(); const Y = L.yield; Y.s = Y.s || {}; Y.s[stud] = (Y.s[stud]||0) + 1; }
    }
    // Sure-Catch in them and it still didn't take: they hear why, the stud that it didn't (10ur2-dispensary.js, Dec 5)
    if (!caught && hole !== "mouth" && !(T && T.eggs) && dispOn(t, "surecatch")) sureMiss(t, stud, hole);
    if (load - gagged > 0){ parasiteLoad(stud, t, hole, kept); addonsEmit("bred", stud, t, hole, load - gagged, caught); }   // breedin' season keeps its stud book from these
    okBreed(stud, t);
    face(t, "bred", 40); sound(t, "wet");
    if (!opt.second){
      try { if (stud !== t) quotaCover(stud); } catch(e){ /* not a drone */ }   // a breedin' drone that breeds: a cover on its quota (11n-drone-dairy.js)
      tally(t);
      tp.scent = { stud, until: Date.now() + CFG.SCENT_H*3600000 };
      for (const h of herdsOf(t)){
        if (h.leader === stud) continue;
        tp.toldLeader = tp.toldLeader || {};
        const key = h.leader+":"+stud;
        if (Date.now() - (tp.toldLeader[key]||0) < 3600000) continue;
        tp.toldLeader[key] = Date.now();
        tell(h.leader, stud === t ? "👃 Heads up, hon: your "+plainName(t)+" just got bred with their own seed ("+holeText(hole)+"), off a strap-on they made themselves."
                                  : "👃 Heads up, hon: "+plainName(stud)+" just filled your "+plainName(t)+" ("+holeText(hole)+"). They smell of "+plainName(stud)+" now.");
      }
    }
    // a draconic stud can leave a clutch of eggs in somebody who said ?eggs on
    let clutch = 0;
    // an "eggs" item or shot (or a Broodmare Tonic): any stud can leave a clutch, and far likelier
    const eggBoost = wornTags(t).has("eggs") || boosted(tp, "eggs");
    // (an ovipositor, Nov 24: it lays every time, in somebody who's said ?eggs on)
    const ovi = !!(T && T.eggs) && makesSemen(stud);
    if (!opt.second && hole !== "mouth" && makesSemen(stud) && (penisType(stud) === "draconic" || ovi || eggBoost) && rt.eggs && !limitBlocks(t, "eggs") &&
        (ovi || Math.random() < Math.min(nuggetNoCaps(t) ? 1 : 0.95, (knot ? CFG.EGG_TIED_CHANCE : CFG.EGG_CHANCE) * (eggBoost ? CFG.EGG_BOOST_X : 1)))){
      const [lo,hi] = CFG.EGG_COUNT, [dl,dh] = CFG.EGG_DAYS;
      clutch = Math.round((lo + Math.floor(Math.random()*(hi-lo+1))) * Math.max(1, boostLevel(tp, "eggs")) * eggX(t));   // stacked egg shots, fertility, heat, Tentacle Musk: a bigger clutch
      clutch = Math.min(eggMax(t) - (tp.eggs ? tp.eggs.n : 0), clutch);
      if (tp.eggs) tp.eggs.n += clutch;   // clutches stack on what they're already carryin'
      else tp.eggs = { n:clutch, by:stud, since:Date.now(), layAt: Date.now() + (dl + Math.random()*(dh-dl))*86400000*perkEggDaysX(t) };
      eggTypesNote(tp, clutch, penisType(stud) === "draconic" ? -16 : stud);   // a draconic stud's are drake eggs
    }
    saveLedger(); audit(stud,"CUM",stud+"→"+t+" "+hole+" "+Math.round(load)+(S ? " strap-on worn by "+S.wearer : ""));
    if (!opt.second && Math.random() < 0.6){ const tb = tailBit(t, hole, stud); if (tb) o += " "+tb; }
    if (!opt.second && Math.random() < 0.7){ const pb = potionBit(t); if (pb) o += " "+pb; }   // a potion they're on (10m2)   // their tail, if they wear one (10r-looks.js)
    emote(o, t);   // about the one bred (the stud is named too, so both get it)
    if (clutch > 0) emote(ovi ? "🥚 "+plainName(stud)+"'s ovipositor pulses, and pulses again, and "+plainName(t)+" feels every one go in: a string of "+clutch+" slick eggs packed deep and settlin'. They'll be layin' them in a few days."
                              : "🥚 Deep inside "+plainName(t)+", something takes hold: "+plainName(stud)+"'s draconic seed has left a clutch of "+clutch+" eggs growin' in there. They'll be layin' in a few days.");
    if (sc0) sc0.lastCum = Date.now();
    // the knot ties 'em: leashed together till it goes down
    if (knot && !opt.second){
      // a bigger knot ties longer: a little one 5-15 minutes, an inescapable one 20-30
      const frac = (sizeOf(stud,"knot") - 1) / (CFG.SIZES.knot.max - 1), span = CFG.TIE_MAX_M - CFG.TIE_MIN_M;
      const lo = CFG.TIE_MIN_M + span*frac*0.6, hi = CFG.TIE_MIN_M + span*(0.4 + 0.6*frac);
      const mins = Math.round(lo + Math.random()*(hi - lo));
      const until = Date.now() + mins*60000, again = tp.tieUntil > Date.now() && tp.tiedTo === stud;
      tp.tieUntil = Math.max(tp.tieUntil||0, until); tp.tiedTo = stud;
      state.leashes.set(t, stud);
      emote(again
        ? "🔒 "+plainName(stud)+"'s knot swells even fatter, lockin' "+plainName(t)+" down tighter. Their tie runs another "+Math.round((tp.tieUntil-Date.now())/60000)+" minutes."
        : "🔒 "+plainName(stud)+"'s "+sizeWord("knot", sizeOf(stud,"knot"))+" knot swells and locks deep in "+plainName(t)+"'s "+(hole === "mouth" ? "throat" : hole)+
          ". They're tied together now, and "+plainName(t)+" is goin' wherever "+plainName(stud)+" goes for the next "+mins+" minutes.");
      later(() => untie(t, false), tp.tieUntil - Date.now() + 500);
      if (!again && onBreedingStand(t))
        emote("👀 Right up on the breedin' stand for the whole farm to see: "+plainName(t)+", knotted fast to "+plainName(stud)+" and squirmin' on it. Pull up a hay bale, y'all.");
    }
    // cumflation
    const fullNow = heldTotal(tp) / capacity(t);
    if (fullNow >= CFG.CUMFLATE_PIN_X && fullBefore < CFG.CUMFLATE_PIN_X)
      emote("🎈 "+plainName(t)+"'s belly is stretched round, tight and sloshin' with "+plainName(stud)+"'s seed, "+((rec(t) || {}).pinMe === true
        ? "way too swollen to waddle off. They're stuck right where they are till it drains."
        : "so swollen they can barely waddle, slow and sloshin' with every step."));   // (stuck only with ?pinme on)
    else if (fullNow > 1 && fullBefore <= 1)
      emote("🎈 "+plainName(t)+"'s belly starts to round out, warm and heavy with "+plainName(stud)+"'s load.");
    if (caught === "new") emote("🍼 "+tookLine("new", t, stud)+" "+dueWords(t));
    if (caught === "new" && !makesMilk(t) && !limitBlocks(t,"milk"))
      tell(t, "🍼 You're carryin' now, sugar. Want your milk to come in with the litter? Say ?milkable on and you'll start fillin' up. Leave it, and you'll stay dry.");
    if (caught === "extra") emote("🍼 "+tookLine("extra", t, stud));
    if (caught === "more") emote(sureLine(t, stud));   // Sure-Catch: another one took (10ur2-dispensary.js)
    if (caught){ for (const h of herdsOf(t)) beep(h.leader, "🍼 Guess what, sugar: "+plainName(t)+" caught from "+plainName(stud)+"!"); }
    return { load, rest, pent };
  }
  /* FREE USE: a stud only gets to fill somebody who said ?freeuse on, or who said yes to them */
  function breedConsent(stud, t){
    if (droneOpenToBreed(t)) return true;   // a sex, breedin' or nugget drone on shift says yes (11d-drone-service.js); breedable and limits still decide
    if (stud === t) return true;   // their own seed (a seeded strap-on they made, Dec 2): nobody to ask but themselves
    const r = rec(t); if (r && r.freeuse) return true;
    const u = state.breedOk.get(t+":"+stud); return !!(u && u > Date.now());
  }
  function okBreed(stud, t){ state.breedOk.set(t+":"+stud, Date.now() + CFG.BREED_OK_H*3600000); }
  // via: a seeded strap-on's wearer (10y9w-strap-seed.js): it's the stud's seed, in the wearer's strap-on
  function askBreed(stud, t, hole, via){
    const a = state.breedAsks.get(t), now = Date.now();
    if (a && a.stud === stud && now - a.at < 60000) return;
    state.breedAsks.set(t, { stud, hole: hole || null, at: now, via: via || 0 });
    askCard(t, "breed", (via
      ? "🐂 "+plainName(via)+"'s strap-on is loaded with "+plainName(stud)+"'s seed, and it's in your "+(hole ? holeText(hole) : "hole")+". Let "+plainName(stud)+"'s seed breed you, sugar? Say yes or no (?yes or ?no works too). "
      : "🐂 "+plainName(stud)+" wants to breed you"+(hole ? " ("+holeText(hole)+")" : "")+", sugar. Say yes or no (?yes or ?no works too). ")+
            "Say ?freeuse on if you'd rather never be asked.");
  }
  function answerBreed(t, yes){
    const a = state.breedAsks.get(t);
    if (!a || Date.now() - a.at > CFG.BREED_ASK_MIN*60000){ state.breedAsks.delete(t); return false; }
    state.breedAsks.delete(t);
    const stud = a.stud;
    // a seeded strap-on (10y9w-strap-seed.js): the answer goes to its wearer; the crafter's seed goes in at their edge
    if (a.via){
      if (!yes){ tell(t, "Understood, hon. None of "+plainName(stud)+"'s seed goes in you."); tell(a.via, "🐂 "+plainName(t)+" said no to "+plainName(stud)+"'s seed, sugar. Your strap-on stays dry in them."); return true; }
      okBreed(stud, t);
      tell(a.via, "🐂 "+plainName(t)+" said yes to "+plainName(stud)+"'s seed. Keep goin': when you hit the edge, that strap-on pumps it in.");
      try { strapCheck(a.via); } catch(e){ warn("strap-on:", e); }
      return true;
    }
    if (!yes){
      tell(t, "Understood, hon. I told "+plainName(stud)+" no.");
      tell(stud, "🐂 "+plainName(t)+" said no, sugar. Please leave it be.");
      return true;
    }
    okBreed(stud, t);
    const hole = a.hole || "vulva";
    const sc = state.scenes.get(stud), now = Date.now();
    if (sc){ if (!sc.with.includes(t)) sc.with.push(t); if (a.hole) sc.hole = a.hole; sc.lastSeen = now; }
    else state.scenes.set(stud, { with:[t], hole, at:now, by:stud, lastCum:0, lastSeen:now });
    if (onMap(t) && onMap(stud)) emote("🐂 "+plainName(t)+" nods and presents for "+plainName(stud)+". The farm girl opens the gate and marks it in the stud book ("+holeText(hole)+").");
    tell(stud, "🐂 "+plainName(t)+" said yes! Your scene's open ("+holeText(hole)+"). Say cum (or orgasm, breed, fill them up) in your chat or emotes.");
    return true;
  }

  /* JAR INSEMINATION: staff always ask first, and ?jarok off means never */
  function jarOk(t){ const r = rec(t); return !!r && r.jarok !== false; }
  // why it can't happen right now, or "" when it can
  function inseminateProblem(t, jar, hole){
    const rt = rec(t);
    if (!rt || !rt.breedable || limitBlocks(t)) return plainName(t)+" ain't breedable, hon. They'd have to say ?breedable on themselves (and their limits have to allow it).";
    if (!onMap(t)) return plainName(t)+" needs to be here on the map for that, hon.";
    if (hole === "vulva" && !hasVulva(t)) return plainName(t)+" doesn't have a pussy, sugar. Try their ass or mouth.";
    const blk = holeBlocked(t, hole);
    if (blk) return plainName(t)+"'s "+({ vulva:"pussy", butt:"ass" }[hole] || hole)+" is blocked by "+blk+". That has to come off first.";
    if (!jar) return "that jar's gone off the shelf, sugar.";
    return "";
  }
  function askJar(staff, t, jarId, hole, machine){
    state.jarAsks.set(t, { staff, jar: jarId, hole, machine: !!machine, at: Date.now() });
    askCard(t, "jar", "💉 "+plainName(staff)+" wants to "+(machine ? "load jar #"+jarId+" into the machine for you ("+holeText(hole)+"), so it empties into you while it runs" : "fill you from seed jar #"+jarId+" ("+holeText(hole)+")")+", sugar. Say yes or no (?yes or ?no works too). "+
            "Say ?jarok off if you'd rather never be asked.");
  }
  function answerJar(t, yes){
    const a = state.jarAsks.get(t);
    if (!a || Date.now() - a.at > CFG.BREED_ASK_MIN*60000){ state.jarAsks.delete(t); return false; }
    state.jarAsks.delete(t);
    if (!yes){
      tell(t, "Understood, hon. I told "+plainName(a.staff)+" no.");
      tell(a.staff, "💉 "+plainName(t)+" said no to the jar, sugar. Please leave it be.");
      return true;
    }
    showConsent(t, a.staff, a.machine ? "the breedin' machine" : "the jar");
    if (a.machine){   // it happens when the machine runs (gearTick)
      state.machineLoads = state.machineLoads || new Map();
      state.machineLoads.set(t, { staff: a.staff, jar: a.jar, hole: a.hole, at: Date.now() });
      tell(a.staff, "⚙️ "+plainName(t)+" said yes. Jar #"+a.jar+" is loaded; it goes in when their machine runs (within "+CFG.GEAR.MACHINE_LOAD_MIN+" minutes).");
      return true;
    }
    const err = inseminate(a.staff, t, a.jar, a.hole);
    if (err){ tell(t, "You said yes, hon, but it can't happen right now: "+err); tell(a.staff, "💉 "+plainName(t)+" said yes, but "+err); }
    return true;
  }
  // does it, after checkin' everything again; returns "" when done, or why not
  function inseminate(sender, t, jarId, hole, machine){
    L.jars = (L.jars||[]).filter(j => Date.now() - j.t < CFG.JAR_DAYS*86400000);
    const jar = L.jars.find(j => String(j.id) === String(jarId));
    const err = inseminateProblem(t, jar, hole);
    if (err) return err;
    const tp = prodOf(t);
    const room = holdRoom(t, Math.max(0, capacity(t) - heldTotal(tp))), kept = Math.min(jar.ml, room);
    tp.held[hole] = (tp.held[hole]||0) + kept; tp.totals.received += kept; tp.lastStud = jar.stud;
    try { hookedDose(t, jar.stud, kept, "cum", hole); } catch(e){ warn("hooked:", e); }
    L.jars = L.jars.filter(j => j !== jar);
    // counted now; told as a scene (10g-scenes.js), with the news at the end if it took
    let caught = null;
    if (canCatchIn(t, hole)){
      tp.lastFill = { at: Date.now(), stud: jar.stud, ml: kept, hole };
      caught = rollConception(t, jar.stud, kept, onBreedingStand(t) ? CFG.BREEDING_STAND_X : 1, hole);
      { const sp0 = rec(jar.stud) && prodOf(jar.stud); if (sp0) sp0.totals.covers = (sp0.totals.covers||0) + 1; }   // (a cover by jar: the stud's % never tops 100, Dec 25)
      if (caught) try { sireTold(t, jar.stud, caught, "a jar of their seed"); } catch(e){ warn("sire told:", e); }
      if (caught){ const sp = prodOf(jar.stud); sp.totals.conceived = (sp.totals.conceived||0) + 1;
                   rollBoard(); const Y = L.yield; Y.s = Y.s || {}; Y.s[jar.stud] = (Y.s[jar.stud]||0) + 1; }
    }
    const tookNews = () => caught && emote("🍼 "+tookLine(caught === "extra" ? "extra" : "jar", t, jar.stud), t);
    const vars = { n: plainName(t), b: plainName(sender), bMn: sender, m: machine || "", h: HOLE_WORD[hole] || hole, ml: ml(kept), stud: plainName(jar.stud), jar: jar.id, icon: machine ? "⚙️" : "💉" };
    if (!runScene(machine ? "machine" : "syringe", t, vars, tookNews)){
      emote(machine
        ? "⚙️ The "+machine+" under "+plainName(t)+" gives a wet click and empties jar #"+jar.id+" deep into their "+vars.h+": "+ml(kept)+" of "+plainName(jar.stud)+"'s seed, pumped in with every stroke."
        : "💉 "+plainName(sender)+" fills the syringe from jar #"+jar.id+" and slides it deep into "+plainName(t)+"'s "+vars.h+", pushin' "+ml(kept)+" of "+plainName(jar.stud)+"'s seed all the way in.", t);
      tookNews();
    }
    saveLedger(); audit(sender, "INSEMINATE", t+" jar"+jar.id+" "+Math.round(kept));
    return "";
  }
  // ?yes / ?no answer whichever ask came in last
  function answerPending(t, yes){
    const j = state.jarAsks.get(t), b = state.breedAsks.get(t);
    if (j && (!b || j.at >= b.at)) return answerJar(t, yes) || answerBreed(t, yes);
    return answerBreed(t, yes) || answerJar(t, yes);
  }

  /* CUM ON: paint 'em instead of fillin' 'em */
  const PAINT_AREAS = { face:"face", tits:"tits", titties:"tits", breasts:"tits", boobs:"tits", chest:"chest", belly:"belly", stomach:"belly",
                        tummy:"belly", back:"back", ass:"ass", butt:"ass", cheeks:"ass", hair:"hair", thighs:"thighs", feet:"feet", body:"body" };
  const PAINT_RX = /\b(?:on|over|across|onto|all over)\s+(?:(?:her|his|their|its|[a-z]+'s)\s+)?(?:\w+\s+)?(face|tits|titties|breasts|boobs|chest|belly|stomach|tummy|back|ass|butt|cheeks|hair|thighs|feet|body)\b/i;
  function paint(stud, t, area, R){
    if (!rec(stud)){ R("You need to be on the books for that, sugar. Say ?apply first!"); return false; }
    const rt = rec(t);
    if (!rt || !rt.breedable || limitBlocks(t)){ R(plainName(t)+" ain't breedable, hon. They'd have to say ?breedable on themselves (and their limits have to allow it)."); return false; }
    const gone = missing(stud, t);
    if (gone){ R(gone === stud ? "You've gotta be here on the map for that, sugar." : plainName(t)+" isn't here on the map right now, hon."); return false; }
    if (!breedConsent(stud, t)){ askBreed(stud, t); R("I've asked "+plainName(t)+" first, sugar. Once they say yes, go right ahead."); return false; }
    const sp = prodOf(stud), tp = prodOf(t), now = Date.now();
    seePenis(stud);
    const penBlock = makesSemen(stud) && holeBlocked(stud, "penis");
    if (penBlock){ R("Can't do it, sugar: your cock's locked up in "+penBlock+"."); return false; }
    if (sp.deniedUntil > now){ R("🚫 Not yet, sugar. You're denied for "+Math.ceil((sp.deniedUntil-now)/60000)+" more minutes."); return false; }
    const pent = !!sp.pentUp;
    const base = pent ? sp.semen * CFG.PENTUP_LOAD_X : Math.max(sp.semen * CFG.PROD.LOAD_SHARE, Math.min(sp.semen, CFG.PROD.MIN_LOAD));
    if (base < 1){ R("Aw, you're drained plumb dry, sugar."); return false; }
    sp.semen = pent ? 0 : sp.semen - Math.min(sp.semen, base);
    if (pent){ sp.pentUp = false; sp.semenFullSince = 0; }
    let load = base * ((makesSemen(stud) ? typeInfo(stud) : CFG.PENIS_TYPES.human).loadX || 1);
    if (sp.edges){ load *= 1 + CFG.EDGE_X * Math.min(sp.edges, CFG.EDGE_MAX); sp.edges = 0; }
    sp.totals.given += load; okBreed(stud, t);
    const a = PAINT_AREAS[String(area).toLowerCase()] || "body";
    const was = tp.painted && tp.painted.until > now ? tp.painted.areas : [];
    tp.painted = { areas: Array.from(new Set(was.concat(a))), until: now + CFG.PAINT_H*3600000, by: stud };
    lscgSplat(t, a, plainName(stud));
    tally(t); saveLedger(); audit(stud, "PAINT", stud+"→"+t+" "+a+" "+Math.round(load));
    const lines = {
      face:  "pulls out at the last second and paints %t's face: "+loadWord(load)+" ("+ml(load)+") in thick ropes across their cheeks, lips and lashes.",
      tits:  "pulls out and unloads all over %t's tits: "+loadWord(load)+" ("+ml(load)+") drippin' down the curves and off those nipples.",
      chest: "pulls out and splashes "+loadWord(load)+" ("+ml(load)+") across %t's chest.",
      belly: "pulls out and paints %t's belly with "+loadWord(load)+" ("+ml(load)+"), pooling warm in their navel.",
      back:  "pulls out and streaks "+loadWord(load)+" ("+ml(load)+") all up %t's back.",
      ass:   "pulls out and glazes %t's ass with "+loadWord(load)+" ("+ml(load)+"), drippin' down between their cheeks.",
      hair:  "pulls out and leaves "+loadWord(load)+" ("+ml(load)+") tangled in %t's hair.",
      thighs:"pulls out and spills "+loadWord(load)+" ("+ml(load)+") over %t's thighs.",
      feet:  "pulls out and coats %t's feet with "+loadWord(load)+" ("+ml(load)+").",
      body:  "pulls out and hoses %t down with "+loadWord(load)+" ("+ml(load)+")."
    };
    emote("💦 "+(pent ? "All pent up, " : "")+plainName(stud)+" "+lines[a].replace(/%t/g, plainName(t))+" "+plainName(t)+" is marked as "+plainName(stud)+"'s now, for everybody to see.");
    return { load, pent };
  }
  /* LSCG SPLATTERS. Players with LSCG's splatter feature on get the real thing drawn on them: LSCG applies a
     splat on their own game when it sees the "LSCG_Splat" action aimed at them (from someone their LSCG allows:
     with "lovers only" on, the bot needs to be on their LSCG splatter whitelist). It's sent to them alone, never
     the room, and only to people whose LSCG says splatters are on (nobody else would know what it is).
     LSCG's own line reads "<who> sprays all over <them>'s face": who is the stud, or "A stranger". */
  const SPLAT_SPOTS = { face:["ItemHead","ItemMouth"], hair:["ItemHead"], tits:["ItemBreast"], chest:["ItemBreast"], belly:["ItemPelvis"],
                        back:["ItemButt"], ass:["ItemButt"], thighs:["ItemVulva"], crotch:["ItemVulva"], feet:["ItemPelvis"], body:["ItemPelvis"] };
  const HOLE_SPLAT = { vulva:["ItemVulva"], butt:["ItemButt"], mouth:["ItemMouth"] };
  // Seen live: no splatter ever landed. The bot doesn't run LSCG, so nobody's LSCG settings were ever put on its
  // copy of them (that's LSCG's job, on games that have it). LSCG says them to the room in a hidden "LSCGMsg"
  // when someone comes in or changes something, and the Companion reports its player's own: both are kept here.
  function noteSplats(mn, on){
    state.lscgSeen = state.lscgSeen || new Map();
    state.lscgSeen.set(mn, { on: !!on, at: Date.now() });
    const r = rec(mn);
    if (r && !!r.lscgSplat !== !!on){ r.lscgSplat = !!on; saveLedger(); }
  }
  function noteLSCG(data){
    try {
      const d = Array.isArray(data.Dictionary) ? data.Dictionary[0] : null, m = d && d.message, s = m && m.settings;
      if (!s || typeof s !== "object" || !s.SplatterModule || typeof s.SplatterModule !== "object") return;
      const S = s.SplatterModule;
      noteSplats(data.Sender, s.enabled !== false && S.enabled && S.taker !== false);
    } catch(e){}
  }
  function lscgSplatsOn(mn){
    const C = charFor(mn);
    if (!C) return false;
    const S = C.LSCG && C.LSCG.SplatterModule;   // a bot account that does run LSCG has it right here
    if (S) return !!(S.enabled && S.taker !== false && (!C.LSCG.GlobalModule || C.LSCG.GlobalModule.enabled !== false));
    const k = state.lscgSeen && state.lscgSeen.get(mn);
    if (k) return k.on;
    const r = rec(mn); return !!(r && r.lscgSplat);
  }
  function lscgSplat(mn, area, who){
    return lscgSplatAt(mn, SPLAT_SPOTS[PAINT_AREAS[String(area||"").toLowerCase()] || "body"] || ["ItemPelvis"], who);
  }
  function lscgSplatAt(mn, groups, who, mlx){
    // the game's own splatters too, through their Companion (10s-marks.js), for anybody who said yes to it
    try { splatBody(mn, { ItemVulva: "vulva", ItemButt: "butt", ItemMouth: "mouth" }[groups[0]] || "body", mlx); } catch(e){}
    if (!CFG.LSCG_SPLATTERS || !lscgSplatsOn(mn)) return false;
    for (const group of groups){
      send("ChatRoomChat", { Content: "ChatOther-"+group+"-LSCG_Splat", Type: "Activity", Target: mn,
        // (Oct 11) the action now names a real character as its source: me. A source with only a name and no member
        // number left other mods lookin' up a character that isn't there, and crashed some players (ModSDK error).
        // The name line comes first, so the sentence still reads "A stranger sprays…".
        Dictionary: [ { Tag: "SourceCharacter", Text: who || "A stranger" }, { SourceCharacter: CFG.BOT_MEMBER }, { TargetCharacter: mn },
                      { Tag: "FocusAssetGroup", FocusGroupName: group }, { ActivityName: "LSCG_Splat" } ] });
    }
    return true;
  }
  // covered in it, from somewhere other than ?cum (a glory stall stranger who pulls out): shows on ?stats and ?who till ?wash
  function paintOn(t, area, by){
    const tp = prodOf(t); if (!tp) return;
    const now = Date.now(), a = PAINT_AREAS[String(area||"").toLowerCase()] || "body";
    const was = tp.painted && tp.painted.until > now ? tp.painted.areas : [];
    tp.painted = { areas: Array.from(new Set(was.concat(a))), until: now + CFG.PAINT_H*3600000, by: by || 0 };
    lscgSplat(t, a, by ? plainName(by) : null);
    try { splatBody(t, String(area || "body").toLowerCase()); } catch(e){}
    saveLedger();
  }
  function paintedText(mn){
    const p = prodOf(mn); return p && p.painted && p.painted.until > Date.now() ? p.painted.areas.join(", ") : "";
  }

  /* TALLY MARKS: how many times somebody's been used today */
  function tally(t){
    const p = prodOf(t), r = rec(t), d = dayKey();
    if (!p.tally || p.tally.day !== d) p.tally = { day:d, n:0 };
    p.tally.n++;
    rollBoard(); const Y = L.yield; Y.u = Y.u || {};
    try { droneCount(t, "uses"); } catch(e){ /* not a drone */ }   // (a drone's hourly report, 11f-drone-shift.js)
    const on = tallyOn(t);   // (their ?tally, or a drone's own pick for its shift)
    if (on) Y.u[t] = p.tally.n;
    if (on && [5,10,20,30,50,100].includes(p.tally.n) && onMap(t))
      emote("✏️ The farm girl adds another tally mark on "+plainName(t)+"'s thigh: "+p.tally.n+" today, and the day ain't over. Somebody's a popular little cumdump.");
  }
  function tallyToday(mn){ const p = prodOf(mn); return p && p.tally && p.tally.day === dayKey() ? p.tally.n : 0; }

  /* STUD SCENT: a fresh load leaves 'em smellin' of that stud for an hour */
  function scentOf(t){ const p = prodOf(t); return p && p.scent && p.scent.until > Date.now() ? p.scent.stud : 0; }
  function scentTick(mn){
    // a stud gets close to somebody who smells of another stud
    const C = charFor(mn), pos = C && C.MapData && C.MapData.Pos, p = prodOf(mn), now = Date.now();
    if (!pos || !makesSemen(mn)) return;
    p.smelled = p.smelled || {};
    for (const O of (W.ChatRoomCharacter||[])){
      const om = O.MemberNumber, op = O.MapData && O.MapData.Pos;
      if (om === mn || !op || !rec(om)) continue;
      const other = scentOf(om);
      if (!other || other === mn) continue;
      if (Math.abs(op.X-pos.X) > CFG.HEAT_SCENT_TILES || Math.abs(op.Y-pos.Y) > CFG.HEAT_SCENT_TILES) continue;
      if (now - (p.smelled[om]||0) < 3600000) continue;
      p.smelled[om] = now;
      useWith(om, [other, mn], "leak", () => emote("👃 "+plainName(mn)+" leans in close to "+plainName(om)+" and catches it: they reek of "+plainName(other)+"'s seed. Somebody's already been in there today."));   // (tagged: 10y2d-use-tags.js)
    }
  }

  /* SLOSHIN': a body full to burstin' wobbles when it walks */
  function sloshTick(mn){
    const C = charFor(mn), pos = C && C.MapData && C.MapData.Pos, p = prodOf(mn), now = Date.now();
    if (!pos) return;
    const moved = p.lastPos && (p.lastPos.X !== pos.X || p.lastPos.Y !== pos.Y);
    p.lastPos = { X:pos.X, Y:pos.Y };
    if (!moved || p.pin || now - (p.sloshAt||0) < CFG.SLOSH_MIN*60000*(0.75+Math.random()*0.5)) return;
    const full = heldTotal(p) / capacity(mn), milky = makesMilk(mn) && p.milk >= milkCap(mn)*0.9 && udderLevel(mn) >= 6;
    const n = plainName(mn);
    let line = null;
    if (full > 1) line = [n+" waddles along, belly round and tight, and you can hear every step slosh with "+(p.lastStud ? plainName(p.lastStud)+"'s" : "somebody's")+" seed.",
                          "Every step makes "+n+"'s swollen belly wobble and gurgle. A little dribble escapes down their thighs.",
                          n+" moves real careful, one hand on that sloshin' belly, cheeks pink."][Math.floor(Math.random()*3)];
    else if (milky) line = [n+"'s heavy, milk-swollen udder bounces and sways with every step. A drop beads at each nipple.",
                            n+" tries to walk without jigglin' those full, achin' breasts, and fails completely."][Math.floor(Math.random()*2)];
    if (!line) return;
    p.sloshAt = now;
    emote("💦 "+line, mn);
  }

  /* BELLY RUBS: a full or expectin' belly answers back */
  function bellyRub(src, t){
    if (!rec(t) || !onMap(t)) return;
    const p = prodOf(t), now = Date.now();
    if (now - (p.rubAt||0) < 120000) return;
    const a = plainName(src), n = plainName(t);
    let line = null;
    if (p.preg) line = [a+" rubs "+n+"'s round belly, and the litter kicks right back. "+n+" giggles and leans into the touch.",
                        "Under "+a+"'s palm, "+n+"'s belly shifts and flutters. "+p.preg.sires.map(plainName).join(" & ")+"'s young are wide awake in there."][Math.floor(Math.random()*2)];
    else if (p.eggs) line = a+" strokes "+n+"'s swollen belly and feels the eggs shift and clack together inside. "+n+" lets out a needy little whimper.";
    else if (heldTotal(p) > capacity(t)) line = a+" presses on "+n+"'s cum-swollen belly, and it gurgles. A warm trickle squeezes out of 'em. Messy!";
    if (!line) return;
    p.rubAt = now;
    emote("🤰 "+line, t);   // I step over to them, so the one rubbin' (and everybody close) sees it
  }

  /* PRAISE & DEGRADATION */
  function praiseOrDegrade(by, t, praise, text){
    const r = rec(t), p = prodOf(t), now = Date.now();
    const k = praise ? "praised" : "degraded";
    r[k] = (r[k]||0) + 1;
    saveLedger();
    if (now - ((p.pdAt||{})[k]||0) < 120000) return;
    p.pdAt = p.pdAt || {}; p.pdAt[k] = now;
    const n = plainName(t), a = plainName(by);
    const word = ((praise ? text.match(CFG.RP_PRAISE) : text.match(CFG.RP_DEGRADE))||[""])[0].toLowerCase();
    const lines = praise
      ? [n+" just glows at bein' called a "+word.replace(/^good /,"good ")+", squirmin' happy and pink all over.",
         "\""+word.charAt(0).toUpperCase()+word.slice(1)+"\" goes straight to "+n+"'s head. They melt, tail waggin' if they've got one.",
         n+" beams up at "+a+", practically purrin' from the praise."]
      : [n+" flushes red to the ears at bein' called a "+word+", and can't quite look "+a+" in the eye. They don't argue, either.",
         "The word \""+word+"\" lands, and "+n+" squirms, cheeks burnin' and thighs pressed together.",
         n+" bites their lip and nods. A "+word+". Yes. That's exactly what they are."];
    emote((praise ? "💗 " : "🥀 ")+lines[Math.floor(Math.random()*lines.length)], t);
  }

  /* TITLES */
  function earnedTitle(mn, key){
    const r = rec(mn), p = prodOf(mn); if (!r || !p) return false;
    const t = p.totals || {}, o = p.offspring || {};
    switch (key){
      case "cream":   return (t.milked||0) >= 100000;
      case "dump":    return (t.received||0) >= 50000;
      case "brood":   return (o.litters||0) >= 5;
      case "breeder": return (o.litters||0) >= 10;
      case "factory": return (o.litters||0) >= 20;
      case "bottom":  return ["vulva","butt"].some(h => sizeBase(mn,h) >= CFG.SIZES[h].natural);
      case "throat":  return sizeBase(mn,"throat") >= CFG.SIZES.throat.natural;
      case "stud":    return (t.covers||0) >= 50;
      case "sire":    return (t.sired||0) >= 10;
      case "eggs":    return (o.eggs||0) >= 10;
      case "triple":  return (r.triple||0) >= 1;
      case "bredback":return (r.bredBack||0) >= 1;
    }
    return false;
  }
  function checkTitles(mn){
    const r = rec(mn); if (!r) return;
    r.titles = r.titles || [];
    for (const T of CFG.TITLES){
      if (r.titles.includes(T.key) || !earnedTitle(mn, T.key)) continue;
      r.titles.push(T.key); saveLedger(); audit(CFG.BOT_MEMBER, "TITLE", mn+" "+T.key);
      if (onMap(mn)) emote("🎖️ Y'all hear that? "+plainName(mn)+" just earned the title "+T.name+" ("+T.why+"). The farm girl pins a ribbon right on 'em.");
      else tell(mn, "🎖️ You just earned the title "+T.name+" ("+T.why+"), sugar!");
    }
  }
  function titleNames(mn){ const r = rec(mn); return ((r && r.titles) || []).map(k => (CFG.TITLES.find(T => T.key === k)||{}).name).filter(Boolean); }
  function titleTag(mn){ const n = titleNames(mn); return n.length ? " «"+n[n.length-1]+"»" : ""; }

  /* MILK QUOTA: stock that makes milk owes the pail so much a day */
  function quotaOf(mn, day){
    const r = rec(mn); if (!r || !makesMilk(mn)) return 0;
    if (typeof r.quota === "number") return r.quota;
    return hasRole(mn, ROLE.LIVESTOCK) ? farmQuota(mn, day) : 0;
  }
  // SIZED TO THEIR BODY (Dec 29, from the live test: one flat litre a day was nothin' for a big-uddered cow and a long
  // day's work for a little goblin). The farm's own quota is about an hour and a half of what their body makes on its
  // own: their kind, their udder, a belly with somethin' in it, a prize ribbon. Shots, draughts and gear don't raise it,
  // so a dose is a head start, never more owed. Worked out once a day and kept (midnight judges the day by its own
  // number). Staff's ?quota and their Deed still set it outright. QUOTA_HOURS 0: the old flat MILK_QUOTA_ML.
  function farmQuota(mn, day){
    if (!(CFG.QUOTA_HOURS > 0)) return CFG.MILK_QUOTA_ML;
    const r = rec(mn), d = day || dayKey(), had = r && r.quotaAuto;
    if (had && had[d] > 0) return had[d];
    const p = prodOf(mn);
    let rate = CFG.PROD.MILK_PER_H * ((speciesInfo(mn) || {}).milk || 1) * udderX(mn);
    if (p && p.preg) rate *= CFG.PROD.PREG_MILK_X;
    if (tierOf(mn) === "prize") rate *= 1.25;
    const ml = Math.max(CFG.QUOTA_MIN_ML, Math.min(CFG.QUOTA_MAX_ML, Math.round(rate * CFG.QUOTA_HOURS / 50) * 50));
    if (r && d === dayKey()){ const keep = {}; if (had) for (const k of Object.keys(had).filter(k => k < d).sort().slice(-1)) keep[k] = had[k]; keep[d] = ml; r.quotaAuto = keep; }
    return ml;
  }
  function milkedOn(mn, d){ const p = prodOf(mn); return p && p.mday && p.mday.day === d ? p.mday.ml : 0; }
  // The streak (Oct 24, Laynie: "some players said that their milk streak hasn't updated"): it used to count only at the
  // farm's midnight (UTC, so 7 in the evening Central), only for a day they'd spent an hour on the farm, and it went back
  // to 0 every time they moved up a tier. Now it counts the moment today's pail reaches their quota, and keeps on
  // countin' past a tier. Midnight still checks the day: short of quota on a day they were here is a naughty mark and
  // the streak starts over (a quota grace forgives it).
  function quotaLive(mn){
    const q = quotaOf(mn), r = rec(mn), d = dayKey(); if (!q || !r || r.quotaMetDay === d) return;
    const got = milkedOn(mn, d); if (got < q) return;
    quotaCount(mn, d, got, q, false);
  }
  function quotaCount(mn, d, got, q, late){
    const r = rec(mn); r.quotaMetDay = d;
    r.quotaStreak = (r.quotaStreak||0) + 1; r.quotaBest = Math.max(r.quotaBest || 0, r.quotaStreak);   // (the Hard worker track: 10us-feats.js)
    earnRibbons(mn, CFG.RIBBONS_FOR.quota, "makin' your milk quota", 0, true);
    const tier = tierOf(mn), up = { new:"trained", trained:"prize" }[tier];
    if (r.quotaStreak >= CFG.QUOTA_STREAK_UP && r.quotaStreak % CFG.QUOTA_STREAK_UP === 0 && up){
      r.tier = up; audit(CFG.BOT_MEMBER, "TIER", mn+" → "+up+" (milk quota)");
      tell(mn, "🥛 "+r.quotaStreak+" days in a row on quota! You're "+tierName(up)+" now, sweetie. Good "+((() => { try { return ANIMAL_WORD[speciesKey(mn)] || "stock"; } catch(e){ return "stock"; } })())+".");
      if (onMap(mn)) emote("🎀 "+plainName(mn)+" has filled the pail every day for "+r.quotaStreak+" days, so the farm girl ties a "+tierName(up)+" ribbon on their collar. Such a good, productive "+((() => { try { return ANIMAL_WORD[speciesKey(mn)] || "animal"; } catch(e){ return "animal"; } })())+".");   // (Dec 28: a pig was called a cow)
    } else tell(mn, "🥛 Quota met"+(late ? " yesterday" : " for today")+" ("+ml(got)+" of "+ml(q)+"). That's "+r.quotaStreak+" day"+(r.quotaStreak===1?"":"s")+" in a row, sugar!");
    saveLedger(); syncCompanions(true);
  }
  function quotaTick(){
    const today = dayKey();
    if (L.quotaDay === today) return;
    const prev = L.quotaDay; L.quotaDay = today; saveLedger();
    if (!prev) return;
    for (const k in L.people){
      const mn = parseInt(k,10), r = L.people[k], q = quotaOf(mn, prev), p = r.prod;   // (yesterday's own number)
      if (!q || !p || p.seenDay !== prev) continue;     // only judged on days they were on the farm
      // ...for a proper while (seen live: a new cow got a naughty mark for a short first visit), and never the
      // day they signed up
      if (!p.seenMin || p.seenMin.day !== prev || p.seenMin.min < CFG.QUOTA_MIN_PRESENT) continue;
      if (r.registeredAt && dayKey(new Date(r.registeredAt)) === prev) continue;
      const got = milkedOn(mn, prev);
      if (got >= q){
        if (r.quotaMetDay !== prev) quotaCount(mn, prev, got, q, true);   // (met it, but nothin' counted it on the day)
      } else if (r.quotaGrace > 0){
        // quota grace from the store: forgiven, once
        r.quotaGrace--;
        tell(mn, "🥛 You only gave "+ml(got)+" of your "+ml(q)+" quota yesterday, sugar, but you had quota grace in your pocket. Forgiven, this once."+(r.quotaGrace ? " ("+r.quotaGrace+" left)" : ""));
      } else {
        fineRibbons(mn, 2, "a missed milk quota", CFG.BOT_MEMBER);
        r.quotaStreak = 0; r.naughtyMarks = (r.naughtyMarks||0) + 1;
        try { deedMiss(mn, "milk", got, q); } catch(e){ /* their Deed's quota (10ur2-dispensary.js) */ }
        tell(mn, "🥛 You only gave "+ml(got)+" of your "+ml(q)+" quota yesterday, sugar. That's a naughty mark ("+r.naughtyMarks+" now). Get yourself milked!");
        if (onMap(mn)) emote("📋 The farm girl taps her clipboard at "+plainName(mn)+": only "+ml(got)+" in the pail yesterday. A naughty mark goes on the board, and those udders get a disappointed little squeeze.");
      }
    }
    saveLedger();
  }

  /* MILK DENIAL: capped teats, nothin' comes out till staff say so */
  function milkDenied(mn){ const p = prodOf(mn); return !!(p && p.milkDeniedUntil > Date.now()); }

  // what a mouthful tastes like: the stud's animal, and how long they've been savin' it
  function seedTaste(stud, pent){
    const k = speciesKey(stud);
    const by = { cow:"rich and creamy", bull:"thick, salty and heavy", horse:"musky and endless", pony:"musky and sweet",
                 dog:"hot, thin and salty", pup:"hot and salty", wolf:"wild and gamey", fox:"sharp and musky",
                 cat:"tangy and sharp", kitt:"tangy", pig:"thick and earthy", goat:"strong and musky", sheep:"mild and creamy",
                 bunny:"sweet and light", rabbit:"sweet and light", deer:"clean and grassy", goblin:"funky and bitter", rat:"sharp and musky", dragon:"smoky and hot" }[k];
    return "It tastes "+(by || "salty and warm")+(pent ? ", and so thick from bein' pent up it clings to the throat" : "")+".";
  }

  // somebody tried, and the gear said no: tease 'em both (once every couple of minutes per pair)
  function blockedTease(stud, t, hole, item, studSide){
    state.teased = state.teased || new Map();
    const key = stud+":"+t, now = Date.now();
    if (now - (state.teased.get(key)||0) < 120000) return;
    state.teased.set(key, now);
    const where = hole === "mouth" ? "mouth" : hole === "vulva" ? "pussy" : "ass";
    if (studSide){
      if (onMap(stud)) emote("🔒 "+plainName(stud)+"'s cock strains and throbs against "+item+", achin' for "+plainName(t)+"'s "+where+", and can't do a thing about it. Poor thing.");
      return;
    }
    tell(t, "🔒 "+plainName(stud)+" wanted in, sugar, but your "+item+" said no.");
    if (onMap(t)) emote("🔒 "+plainName(stud)+" presses right up against "+plainName(t)+"'s "+where+", only to find "+item+" in the way. So close, and so locked up.");
  }

  // one hole, or two at once for a double cock
  function cumInto(stud, t, holes, R, auto, o2){
    o2 = o2 || {};
    if (holes.length > 1){
      if (!(makesSemen(stud) && typeInfo(stud).double)){ R("Two holes at once takes a double cock, sugar! Pick one, like ?cum "+plainName(t)+" "+(HOLE_WORD[holes[0]] || holes[0])+". (?cock double, or a double cock shot.)"); return false; }
      for (const h of holes){ const b = holeBlocked(t, h); if (b){ R("Whoa there, hon! "+plainName(t)+"'s "+(HOLE_WORD[h] || h)+" is blocked by "+b+". That'll have to come off first."); return false; } }
      const first = doCum(stud, t, holes[0], R, auto, Object.assign({ half:true }, o2));
      if (!first) return false;
      doCum(stud, t, holes[1], R, auto, Object.assign({ load:first.rest, pent:first.pent, second:true }, o2));
      return first;
    }
    return doCum(stud, t, holes[0], R, auto, o2);
  }

