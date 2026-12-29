  /* WHAT'S IN THIS FILE (10y2c-sired.js)
     BRED TO HIS KIND (Nov 23, the suggestion box's #60; Laynie: "the pregnancy by species impregnated by, and pregnancy
     lines"). A pregnancy used to be the mother's own kind all through: a cow bred by a dog carried a calf, five days like
     everybody. Now the SIRE's kind decides what's in there:
     • HOW MANY: his kind's litter (CFG.SPECIES[kind].litter). A rat leaves six to twelve; a stallion, one.
     • HOW LONG: his kind's days (CFG.SPECIES[kind].days). Bunnies, rats and goblins two days; pups, kittens, kits three;
       piglets four; lambs and kids five; fawns and hatchlings six; calves seven; foals eight. Her Mother's Hips perk still
       takes its bit off.
     • WHAT'S BORN: his kind's young. The labour stays hers (her place, her sounds, her own way of goin' about it), but
       what slides out is his: a cow strains in the calvin' pen and pushes out pups. When the young aren't her kind the
       crownin' and the after are lines of their own (BIRTH_CROSS), so nobody's licking "wobbly legs" on a pup.
     • A sire with no kind on file (a human, a stranger at the glory stalls) leaves it all to the mother's kind, as before.
       The farm's own studs in the traps are their kinds (TRAP_SIRE_KIND): the wolf pack's wolves, the stallion stud's a
       horse, the buck rabbits rabbits. Somethin' with no farm kind at all (the yeti, the naga, the thing in the corn)
       carries as the mother's kind.
     • A pregnancy from before this has no kind written on it: it goes on as the mother's.
     The lines along the way (cravings, kicks, nestin', by what they're carryin') are the breeding add-on's
     (addons/breeding/carrying.js): it asks api.labour.kind for what's in there.
  */
  const TRAP_SIRE_KIND = { [-10]: "wolf", [-11]: "horse", [-12]: "bull", [-13]: "rabbit", [-14]: "pig", [-15]: "cat", [-16]: "dragon",
    [-18]: "dog", [-20]: "goat", [-21]: "pig", [-22]: "horse", [-30]: "dog", [-33]: "deer", [-40]: "goblin", [-41]: "goblin", [-43]: "bull",
    [-44]: "wolf", [-45]: "fox", [-46]: "cat", [-47]: "sheep", [-62]: "dog", [-74]: "rabbit" };
  // the sire's kind, or null for none on file
  function sireKind(stud){
    const n = Number(stud); if (!isFinite(n) || !n) return null;
    if (n < 0){ const k = TRAP_SIRE_KIND[n]; return k && CFG.SPECIES[k] ? k : null; }
    if (!rec(n)) return null;
    const k = speciesKey(n); return k && k !== "default" ? k : null;
  }
  // A STRANGER, NAMED AT LAST (Dec 29, the glory stalls' mystery sire). A load from somebody with no name on the books
  // (ANON_STUD) can say what they were: a glory stall's visitor ({ type: "canine", size: "huge", stall: "2" }) or a trap's
  // strangers ({ name: "the farmhands", where: "the scarecrow post" }). rollConception keeps it on the pregnancy
  // (p.preg.anon); the young are the stranger's kind when there is one, and the birth says who it was.
  const ANON_KIND = { canine: "dog", equine: "horse", feline: "cat", draconic: "dragon", goblin: "goblin", bovine: "bull" };
  const anonKind = (a) => { const k = a && ANON_KIND[a.type]; return k && CFG.SPECIES[k] ? k : null; };
  const ANON_TYPE_WORD = { canine: "canine ", equine: "equine ", feline: "feline ", draconic: "draconic ", goblin: "goblin ", bovine: "minotaur ", orc: "orc " };
  const ANON_SIZE_WORD = { thick: "thick-cocked ", huge: "huge ", hyper: "absurdly hung " };
  function anonSireName(a){
    if (!a) return plainName(ANON_STUD);
    if (a.name) return a.name + (a.where ? " at " + a.where : "");
    if (a.type === "double") return "a pair of strangers from " + (a.stall ? "glory stall " + a.stall : "the glory stalls");
    const w = (ANON_SIZE_WORD[a.size] || "") + (ANON_TYPE_WORD[a.type] || "");
    return (/^[aeiou]/i.test(w) ? "an " : "a ") + w + "stranger from " + (a.stall ? "glory stall " + a.stall : "the glory stalls");
  }
  // the sires, for a birth line: "Bull & a huge canine stranger from glory stall 2"
  const sireNames = (sires, anon) => (sires || []).map((s) => s === ANON_STUD && anon ? anonSireName(anon) : plainName(s)).join(" & ");
  // ...and after the birth, the mother hears who it was, in her own chat
  const ANON_REVEAL = {
    kind: [   // the young are the stranger's kind: they give him away
      "🕳️ So that's who was at the hole. One look at the {y} and there's no doubt, sugar: it was %c, and he never once saw your face.",
      "🕳️ Mystery solved. The whole barn takes one look at the {y} and knows it: %c bred you right through the boards.",
      "🕳️ You never saw him and never heard his name, and now you're nursin' his {y}: %c, by the look of it.",
      "🕳️ The farm girl holds the {y} up to the light and laughs. \"Remember that stall, honey? That was %c.\"",
      "🕳️ All those days wonderin' who was on the other side of the boards, and the {y} answer it in one look: %c.",
    ],
    plain: [  // a stranger with nothin' to give him away
      "🕳️ Whoever he was, he's never comin' back for 'em. It was %c, and that's all anybody'll ever know.",
      "🕳️ The {y} have a stranger's eyes, sugar. It was %c: no name, no face, just a load through a hole and somethin' to show for it.",
      "🕳️ The stud book gets a line it doesn't often get: %c. Nobody's comin' to claim the {y}.",
    ],
    trap: [   // a trap's strangers
      "🕳️ The stud book says it plain: %c. You'll never know which one of 'em it was, sugar.",
      "🕳️ One of %c did this to you, and not a one of 'em will own up to it.",
      "🕳️ Somewhere out there, one of %c is the father of your {y}, and he'll never know it.",
    ],
  };
  function anonReveal(mn, anon, young, count){
    if (!anon || !rec(mn)) return;
    const pool = anon.name ? "trap" : anonKind(anon) ? "kind" : "plain", w = birthWords(mn, young);
    const line = pickFor(mn, "anonReveal-" + pool, ANON_REVEAL[pool]);
    tell(mn, line.replace(/%c/g, anonSireName(anon)).replace(/\{y\}/g, count === 1 ? w.one : w.many));
  }
  const pregKindFor = (mother, stud, anon) => (stud === ANON_STUD && anonKind(anon)) || sireKind(stud) || speciesKey(mother);
  const pregDays = (kind) => { const S = CFG.SPECIES[kind]; return S && S.days > 0 ? S.days : CFG.PROD.PREG_DAYS; };
  // what somebody's carryin' (their own kind for a pregnancy from before Nov 23, or when they aren't)
  function youngKindOf(mn){ const p = prodOf(mn); return (p && p.preg && p.preg.kind) || speciesKey(mn); }
  // "pups" · "foal" (a kind that has one at a time says it as one)
  // (Dec 28) by how many they're really carryin' (twins, a hyper litter, a twins shot), else what their kind usually has:
  // a cow with twins read "Carryin' 2 calf"
  function carryWord(mn){
    const k = youngKindOf(mn), S = CFG.SPECIES[k] || CFG.SPECIES.default, w = birthWords(mn), p = prodOf(mn), n = p && p.preg && p.preg.count;
    return (n ? n > 1 : S.litter[1] > 1) ? w.many : w.one;
  }
  // "Due in 3 days." · "Due tomorrow."
  function dueWords(mn){
    const p = prodOf(mn), g = p && p.preg; if (!g) return "";
    const d = Math.max(1, Math.round((g.due - Date.now()) / 86400000));
    return d === 1 ? "Due tomorrow." : "Due in " + d + " days.";
  }

  // when the young aren't the mother's kind: the crownin' and the after. %mine: the young of her own kind ("calf"),
  // and lines with it are only for a mother who has a kind of her own. The rest as in BIRTH_KIND_LINES.
  const BIRTH_CROSS = {
    crown: [
      "%n bears down with %sound, and what slides out into %place is no %mine: it's a slick, squirmin' %one, %c's through and through.",
      "One long push and a wet %one comes squallin' into the straw. There's not a bit of %n's kind in its looks. It's all %c's.",
      "The farm girl catches it as it comes: a damp little %one, its sire's kind, out of a body that was made for a %mine. She grins and lays it by %n.",
      "%n pants and pushes, and opens round a %one that was never meant for their kind. It comes slick and quick, %c's breed stamped all over it.",
      "%n lets out %sound, and out comes a %one, wet and blinkin'. %n stares at it, dazed: bred to another kind, and here's the proof.",
      "A last hard push and a %one slips free, %c's kind from its nose to its tail, and %n sags in %place with a shaky laugh.",
    ],
    endOne: [
      "%n curls round their one %one, %sexone, and it's %c's kind, not theirs. It roots for a teat all the same, and their milk comes in for it.",
      "It's done. One %one, %sexone, sired by %c, with nothin' of %n's kind in it. They nurse it anyway, dazed and drippin'.",
      "%n stares down at the %one on their chest, %sexone and %c's spittin' image, latched on and suckin' hard.",
      "%n lies back in %place with a %one tucked against them, %sexone, every inch its sire's breed. No %mine for this one. They were bred to %c's kind, and they've birthed it.",
    ],
    endMany: [
      "When it's over, %n lies in %place with %kids squirmin' at their teats, %sexes, every one of them %c's kind and not a %mine among them.",
      "%kids, %sexes, all %c's, and %n's body made every one. They lie in a heap against their mama nursin', and %n's milk lets down hard.",
      "The farm girl counts them off: %kids, %sexes, %c's breed through and through. %n just lies there, emptied out and leakin', bred proper to another kind.",
      "%n's belly's soft and empty and %kids are piled against them, %sexes, all %c's kind. %n strokes the nearest one and can't stop shakin'.",
      "It's done: %kids, %sexes, sired by %c and lookin' like it. %n gathers them in, a mama to a breed that isn't theirs.",
    ],
  };
  const CROSS_KEYS = new Set(Object.keys(BIRTH_CROSS));

  if (W.__FARMHAND_TEST__) Object.assign(W, { __sireKind: (s) => sireKind(s), __pregKindFor: (m, s, a) => pregKindFor(m, s, a), __anonSireName: (a) => anonSireName(a), __anonReveal: (m, a, y, n) => anonReveal(m, a, y, n), __ANON_REVEAL: ANON_REVEAL, __pregDays: (k) => pregDays(k),
    __youngKindOf: (mn) => youngKindOf(mn), __birthCross: () => BIRTH_CROSS });
