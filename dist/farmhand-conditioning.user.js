// ==UserScript==
// @name         BnB Farm add-on: Conditioning
// @namespace    bnbfarm
// @version      2.27.0
// @updateURL    https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/farmhand-conditioning.user.js
// @downloadURL  https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/farmhand-conditioning.user.js
// @homepageURL  https://github.com/Laynie667/BnBfarms#install
// @description  Guided trance sessions from the farm's trance library (inductions, deepeners, suggestions, triggers, wakes; written in the studio's trance editor), per species and level (fun, deep, no human left), for people with ?hypno on. With LSCG: its own trance in the farm's name, its beats, and triggers planted as LSCG suggestions. The farm's pull builds through the day (nudges, slippin' words, and at the top the farm takes them down). Tiers and nicknames grow with sessions. Runs on the farm bot's computer, next to the Farmhand Bot script.
// @author       Laynie & Alexia
// @match        *://*.bondageprojects.elementfx.com/*
// @match        *://bondageprojects.elementfx.com/*
// @match        *://*.bondage-europe.com/*
// @match        *://bondage-europe.com/*
// @match        *://*.bondageprojects.com/*
// @match        *://bondageprojects.com/*
// @match        *://*.bondage-asia.com/*
// @match        *://bondage-asia.com/*
// @match        *://*.bondageeurope.com/*
// @match        *://bondageeurope.com/*
// @grant        unsafeWindow
// @run-at       document-idle
// ==/UserScript==

(() => {
  // addons/_lib/connect.js
  var W = typeof unsafeWindow !== "undefined" && unsafeWindow ? unsafeWindow : typeof window !== "undefined" ? window : globalThis;
  function connect(def) {
    let done = false;
    const go = () => {
      if (done || !W.Farmhand || !W.Farmhand.register) return;
      done = true;
      try {
        W.Farmhand.register(def);
      } catch (e) {
        console.warn("[Farmhand add-on " + def.name + "] couldn't plug in:", e);
      }
    };
    if (W.Farmhand && W.Farmhand.register) go();
    else {
      W.addEventListener("farmhand:ready", go);
      let n = 0;
      const t = setInterval(() => {
        go();
        if (done || ++n > 60) clearInterval(t);
      }, 1e3);
      const slow = setInterval(() => {
        go();
        if (done) clearInterval(slow);
      }, 1e4);
    }
  }
  var pick = (list2) => list2[Math.floor(Math.random() * list2.length)];
  var between = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  var fill = (text, vars) => String(text).replace(/%(\w+)%/g, (m, k) => vars[k] !== void 0 ? vars[k] : m);
  var TAG_ANY = /\{(?:nv|nc|nt|fu|fb|nb|ok|v|c|t|f|m)\}/g;
  var TAG_LEAD = /^((?:\{(?:nv|nc|nt|fu|fb|nb|v|c|t|f|m)\})+)/;
  var VULVA_W = /\b(pussy|pussies|cunt|cunts|slit|womb|clit|cervix)\b/i;
  var TITS_W = /\b(tits?|titties|breasts?|udders?|teats?|cleavage)\b/i;
  var GIRL_W = /\b(girl|heifer|mare|broodmare)\b/i;
  var untag = (t) => String(t == null ? "" : t).replace(TAG_ANY, "");
  var bodyOf = (api2, mn) => {
    try {
      return api2 && api2.body && mn ? api2.body(mn) : null;
    } catch (e) {
      return null;
    }
  };
  var gearOf = (api2, mn) => {
    try {
      return api2 && api2.gear && mn && api2.gear(mn) || {};
    } catch (e) {
      return {};
    }
  };
  function fits(line, b) {
    const s = String(line), m = s.match(TAG_LEAD);
    if (!b) return !m;
    if (m) {
      for (const t of m[1].slice(1, -1).split("}{")) {
        if (t === "v" && !b.vulva || t === "nv" && b.vulva || t === "c" && !b.cock || t === "nc" && b.cock || t === "t" && !b.tits || t === "nt" && b.tits || t === "f" && b.g !== "female" || t === "m" && b.g !== "male" || t === "fu" && b.g !== "futa" || t === "fb" && b.g !== "femboy" || t === "nb" && b.g !== "nonbinary") return false;
      }
      return true;
    }
    if (!b.vulva && VULVA_W.test(s)) return false;
    if (!b.tits && TITS_W.test(s)) return false;
    if (b.g === "male" && GIRL_W.test(s)) return false;
    return true;
  }
  function fitting(list2, b) {
    const ok = list2.filter((l) => fits(l, b));
    if (ok.length) return ok;
    const plain = list2.filter((l) => !TAG_LEAD.test(l));
    return plain.length ? plain : list2;
  }

  // addons/conditioning/more-lines.js
  var SPECIES_MORE = {
    bull: { a: "bull", s: "snort", p: "heavy balls", act: "breed and obey", pose: "on all fours, head low", names: ["good bull", "farm bull", "breeding bull", "dumb stud bull"] },
    kitt: { a: "kitty", s: "mew", p: "twitching tail", act: "purr and present", pose: "curled low, hips up", names: ["sweet kitty", "farm cat", "needy kitty", "brainless pet"] },
    rabbit: { a: "bunny", s: "squeak", p: "twitchy ears", act: "hop and breed", pose: "crouched low, nose twitching", names: ["sweet bunny", "farm bunny", "breeding doe", "dumb breeding doe"] },
    fox: { a: "fox", s: "yip", p: "bushy tail", act: "present and please", pose: "low on your elbows, tail high", names: ["sweet fox", "farm vixen", "eager vixen", "dumb little vixen"] },
    wolf: { a: "wolf", s: "howl", p: "thick ruff", act: "heel and obey", pose: "kneeling up, paws tucked", names: ["good wolf", "farm wolf", "obedient wolf", "dumb tame wolf"] },
    deer: { a: "doe", s: "bleat", p: "soft flanks", act: "stand still and wait", pose: "on all fours, head low", names: ["sweet doe", "farm doe", "tame doe", "dumb little doe"] },
    rat: { a: "rat", s: "squeak", p: "twitching whiskers", act: "scurry and serve", pose: "crouched low, hands tucked under your chin", names: ["sweet ratslut", "farm rat", "greedy little rat", "dumb gutter rat"] },
    dragon: { a: "dragon", s: "growl", p: "folded wings", act: "guard and obey", pose: "crouched low, wings folded, tail curled round you", names: ["good dragon", "farm dragon", "tame dragon", "dumb little dragon"] },
    goblin: { a: "goblin", s: "giggle", p: "greedy hands", act: "fetch and serve", pose: "squatting low, hands on the floor", names: ["good goblin", "farm goblin", "useful goblin", "dumb goblin"] }
  };
  var MALE = {
    cow: { a: "bull", names: ["good bull", "farm bull", "breeding bull", "dumb stud bull"] },
    horse: { a: "stallion", names: ["good stallion", "farm stallion", "stud stallion", "dumb stud"] },
    pig: { a: "boar", names: ["sweet piggy", "farm boar", "greedy boar", "filthy boar"] },
    bunny: { a: "bunny", names: ["sweet bunny", "farm bunny", "breeding buck", "dumb breeding buck"] },
    rabbit: { a: "bunny", names: ["sweet bunny", "farm bunny", "breeding buck", "dumb breeding buck"] },
    goat: { a: "goat", names: ["sweet goat", "farm goat", "billy goat", "dumb billy"] },
    sheep: { a: "ram", names: ["sweet lamb", "farm ram", "flock ram", "dumb ram"] },
    fox: { a: "fox", names: ["sweet fox", "farm fox", "eager fox", "dumb little fox"] },
    deer: { a: "buck", names: ["sweet buck", "farm buck", "tame buck", "dumb little buck"] },
    dog: { names: ["good dog", "farm dog", "obedient mutt", "dumb mutt"] },
    dragon: { a: "drake", names: ["good drake", "farm drake", "tame drake", "dumb little drake"] },
    pup: { names: ["good pup", "farm pup", "obedient pup", "dumb mutt"] }
  };
  var UDDER_KINDS = ["cow", "goat"];
  var SCRIPT_MORE = {
    settle: [
      "Listen, %name%. Just listen. The barn is warm, the straw is soft, and my voice is the only thing that matters.",
      "Let your hands go loose. Let your jaw go loose. Let everything that's holding on just let go.",
      "In through your nose, slow. Out through your mouth, slower. Again. Good.",
      "Somewhere a cow lows and a gate creaks, and every sound just makes you sleepier.",
      "Your body is getting heavy, %name%, heavy and warm, sinking into the straw.",
      "You've worked hard. You've been good. Now you get to stop, and just hear me.",
      "Feel the weight of your own head. Let it tip. Let it rest.",
      "There's nothing you need to do right now, %name%. Nothing at all but listen."
    ],
    deeper: {
      fun: [
        "Sinking softly now, like a calf curling up in the hay.",
        "Each breath out, a little further down. Nice and easy. Nothing to it.",
        "It's so pleasant down here, %name%. Warm and simple and quiet.",
        "Drifting, drifting, and every drift feels better than the last.",
        "You're my good {a} now, and being my good {a} feels so easy."
      ],
      deep: [
        "Down past the busy part of your mind, down where it's dark and warm and slow.",
        "Every word I say pushes you a little deeper, and you don't want me to stop.",
        "Your thoughts are coming slower now, one at a time, and then not at all.",
        "Deeper. You can't feel where your body ends and the straw begins.",
        "So deep. So good. A good {a} sinks when they're told."
      ],
      nhl: [
        "Deeper than thought. Deeper than words. Down where only the {a} lives.",
        "Your name is getting far away, %name%. Let it go. You won't need it down here.",
        "Every breath out takes a little more of the person with it. Let it go.",
        "There's no up from here unless I bring you, and I'm in no hurry.",
        "Lower and lower, until you're nothing but warm and obedient and {a}."
      ]
    },
    suggest: {
      fun: [
        "Every time you hear the milking bell, you'll feel a little flutter of good {a} pride.",
        "When someone pats your head, you'll lean into it. You won't even notice you're doing it.",
        "You'll find yourself standing the way a good {a} stands: {pose}. It just feels right.",
        "Every time you {s}, you'll feel a little warm rush. Good {a}s make their noises.",
        "When someone says {pet}, you'll smile. You won't be able to help it.",
        "{t}Your tits will feel full and heavy and proud, like they're there to be admired.",
        "{c}When you're praised, a little warm throb runs through your cock. Good {a}s like praise."
      ],
      deep: [
        "Your mind stays soft and slow even after you wake. Thinking can wait. Obeying can't.",
        "When your handler speaks, everything else gets quiet. That's how it should be.",
        "The ache stays with you after you wake, low and warm, and you'll never quite get to finish it.",
        "You'll {s} when you're happy. You'll {s} when you're needy. Words are for people.",
        "{t}Your tits are the farm's, and they ache to be milked whenever someone looks at them.",
        "{c}Your cock is the farm's. It stays hard and aching and it doesn't belong to you.",
        "{v}Your pussy is the farm's. Wet and ready whenever the farm wants it.",
        "Every time you kneel, you'll feel yourself sink a little. Kneeling is home."
      ],
      nhl: [
        "There was never a person. There was only ever a {a} that thought it was one.",
        "Hands are {paws}. Words are noises. Wanting is waiting. That's all you need.",
        "When you're touched, you push into it like an animal. When you're left, you wait like one.",
        "{t}Your udders are for milking. That's what they're for. That's what you're for.",
        "{c}You're for breeding now. Your cock knows it even if the rest of you forgets.",
        "{v}You're for breeding now. Your pussy knows it even if the rest of you forgets.",
        "Your pen is home. Your handler is everything. The farm is the whole world."
      ]
    },
    wake: {
      fun: [
        "Coming up now. Three, two, one, and you're back in the barn, %name%, smiling for no reason at all. Good {a}.",
        "Up you come, slow and easy. Wiggle your fingers. Open your eyes. Welcome back, {pet}."
      ],
      deep: [
        "I'll bring you up now, %name%, but not all the way. Part of you stays down there, listening. Three, two, one.",
        "Up, slowly. Your name comes back first, then your hands. But the quiet stays, and so does my voice."
      ],
      nhl: [
        "No counting up, {pet}. Just open your eyes. The {a} can look around now.",
        "The session's over. The {a} isn't. Stay as you are."
      ]
    }
  };
  var GEAR_SUGGEST = {
    collar: [
      "Feel your collar, %name%. Every time it presses your throat, you remember whose {a} you are.",
      "Your collar is warm against your neck. It's always there, and so am I."
    ],
    leash: [
      "Feel the leash. A good {a} goes where the leash goes, and never minds.",
      "Every tug of your leash is a tug on something deeper. You follow. You like following."
    ],
    bell: [
      "Every time your bell rings, you sink a little. Ring, sink. Ring, sink.",
      "Your bell tells the whole farm where its {a} is. You like being found."
    ],
    gag: [
      "You don't need your mouth for words, {pet}. Let it rest round the gag. Your {s} is enough.",
      "The gag keeps the words in. Good. Words were never yours anyway."
    ],
    blind: [
      "You can't see, and you don't need to. My voice is the only thing to follow.",
      "In the dark behind the blindfold, there's only my voice and the warm straw."
    ],
    hood: [
      "Inside the hood, there's no face to be. There's only the {a}.",
      "The hood holds you close and quiet. Nothing in here but my voice."
    ],
    paws: [
      "Your hands are {paws} now. {paws} don't grab. {paws} don't hold. {paws} wait.",
      "Feel how useless your {paws} are. Isn't it a relief, not having to do anything with them?"
    ],
    arms: [
      "Your arms are tied, so you don't have to decide anything with them. Let them rest.",
      "Bound, you're free of choices. Just a {a}, held still, listening."
    ],
    cage: [
      "{c}Your cage keeps you good. You don't need to touch. You don't even want to.",
      "{c}Every throb against your cage is the farm reminding you who it belongs to."
    ],
    nipples: [
      "That little bite at your nipples is the farm's hand on you. Feel it, and sink.",
      "Your clamped nipples throb in time with my voice. Every throb, a little deeper."
    ],
    latex: [
      "Your latex is your hide now. Smooth, shining, nothing human under it.",
      "Feel how the rubber holds you. Tight. Close. Like it's keeping the {a} in."
    ],
    harness: [
      "Your harness holds you like a farm holds its stock. Snug, and safe, and owned.",
      "Feel every strap of your harness. Each one says: tack, not clothes."
    ],
    ears: [
      "Feel your ears. They twitch at my voice, don't they. {a}s' ears always do.",
      "Your ears are listening harder than you are. Let them."
    ],
    tail: [
      "Feel your tail. It moves when you're happy, and you're happy now.",
      "Your tail is part of you. It always was."
    ],
    hooves: [
      "Your hooves keep you up on your toes, the way a good {a} should stand.",
      "Feel the weight of your hooves. You weren't made for walking like a person."
    ],
    noseRing: [
      "Your nose ring is where a handler leads a good {a}. You'll follow it anywhere.",
      "Feel the ring in your nose. One tug, and you'll come."
    ]
  };

  // shared/trance-script.js
  var KINDS = ["induction", "deepener", "convincer", "suggestion", "trigger", "compulsion", "hangon", "wake", "slip", "nudge", "session"];
  var SPOKEN = KINDS.filter((k) => k !== "session");
  var SESSION_KINDS = ["induction", "deepener", "convincer", "suggestion", "trigger", "compulsion", "hangon", "wake"];
  var ASIDE = ["slip", "nudge"];
  var PLANTED = ["trigger", "compulsion", "hangon"];
  var WHEN = {
    wake: "they come up out of a session",
    leader: "their herd leader walks in",
    "leader talks": "their herd leader says somethin'",
    stall: "a milkin' stall takes them",
    full: "they're near full (80%)",
    fed: "a feeder feeds them",
    pat: "somebody pats their head",
    squeeze: "somebody gropes their tits",
    cum: "they cum"
  };
  var EFFECTS = {
    mootalk: "their sound slips out between their words",
    cowtalk: "no I: just this {animal}",
    yes: "every no comes out yes",
    edge: "kept right at the edge",
    needy: "kept warm and needy",
    fours: "they stay down low (kneelin' or all fours, their pick)",
    handsoff: "their hands won't touch themselves",
    hearing: "only the farm's voice (and their herd leader's) comes through",
    names: "everybody's names go fuzzy",
    heel: "drawn to their herd leader's side"
  };
  var KEEP_MS = { fun: 864e5, deep: 7 * 864e5 };
  var HANG_CAP_S = { fun: 20 * 60, deep: 60 * 60, nhl: 4 * 3600 };
  var LEVELS = ["fun", "deep", "nhl"];
  var BANDS = { delta: [1.5, 3.5], theta: [4.5, 7], alpha: [8.5, 11.5], beta: [13, 20] };
  var HZ_MIN = 1;
  var HZ_MAX = 30;
  var MAX_DOES = 3;
  var LABELS = ["level", "for", "wears", "tone", "pace", "pick", "beats", "volume", "look", "deeper", "pull", "trigger", "does", "waits", "when", "chance", "effect", "lasts", "visor"];
  var TONES = ["praise", "degrade"];
  var LSCG = {
    cum: "Orgasm",
    deny: "Denial",
    needy: "Insatiable",
    touch: "Perform Activity",
    strip: "Strip",
    pose: "Assume Pose",
    follow: "Follow",
    say: "Speak Phrase",
    forget: "Forget"
  };
  var FARM = { sound: "bnbfarm.sound", stall: "bnbfarm.stall", beg: "bnbfarm.beg", dose: "farmhand-dispensary.dose" };
  var FARM_TYPES = Object.values(FARM);
  var STEP_NAMES = { [FARM.sound]: "Their Sound", [FARM.stall]: "To a Free Stall", [FARM.beg]: "Beg to Be Milked", [FARM.dose]: "Take a Dose" };
  var stepName = (type) => STEP_NAMES[type] || String(type);
  var POSES = {
    kneel: { lower: "Kneel" },
    "kneel spread": { lower: "KneelingSpread" },
    "kneeling spread": { lower: "KneelingSpread" },
    "all fours": { full: "AllFours" },
    fours: { full: "AllFours" },
    stand: { upper: "BaseUpper", lower: "BaseLower" },
    "legs closed": { lower: "LegsClosed" },
    "legs spread": { lower: "Spread" },
    "hands behind": { upper: "BackBoxTie" },
    "hands behind back": { upper: "BackBoxTie" },
    "elbows behind": { upper: "BackElbowTouch" },
    "hands up": { upper: "OverTheHead" },
    "arms up": { upper: "OverTheHead" },
    yoked: { upper: "Yoked" }
  };
  var STRIP = {
    top: ["ClothOuter", "Cloth", "Suit", "Bra", "Corset"],
    bottoms: ["ClothLower", "SuitLower", "Panties", "Garters"],
    bottom: ["ClothLower", "SuitLower", "Panties", "Garters"],
    underwear: ["Bra", "Panties"],
    feet: ["Shoes", "Socks", "SocksLeft", "SocksRight"],
    shoes: ["Shoes"],
    gloves: ["Gloves"],
    hat: ["Hat"]
  };
  var ZONES = {
    head: "ItemHead",
    hair: "ItemHead",
    ears: "ItemEars",
    nose: "ItemNose",
    mouth: "ItemMouth",
    lips: "ItemMouth",
    neck: "ItemNeck",
    arms: "ItemArms",
    hands: "ItemHands",
    tits: "ItemBreast",
    breasts: "ItemBreast",
    chest: "ItemBreast",
    udders: "ItemBreast",
    nipples: "ItemNipples",
    belly: "ItemTorso",
    torso: "ItemTorso",
    hips: "ItemPelvis",
    pelvis: "ItemPelvis",
    pussy: "ItemVulva",
    vulva: "ItemVulva",
    clit: "ItemVulvaPiercings",
    cock: "ItemPenis",
    butt: "ItemButt",
    ass: "ItemButt",
    legs: "ItemLegs",
    thighs: "ItemLegs",
    feet: "ItemBoots"
  };
  var FORGET = { deny: "Denial", denial: "Denial", needy: "Insatiable", insatiable: "Insatiable", follow: "Follow", say: "Speak Phrase" };
  var clean = (s) => String(s == null ? "" : s).trim();
  var lc = (s) => clean(s).toLowerCase();
  var list = (s) => clean(s).split(/\s*,\s*/).map(clean).filter(Boolean);
  var slug = (s) => lc(s).replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "block";
  function seconds(s) {
    s = lc(s);
    if (!s) return null;
    if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
    const m = /^(?:(\d+(?:\.\d+)?)\s*h(?:ours?|rs?)?)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:in)?s?)?\s*(?:(\d+(?:\.\d+)?)\s*s(?:ec)?s?)?$/.exec(s);
    if (!m || !m[1] && !m[2] && !m[3]) return null;
    return Math.round((Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0)) * 10) / 10;
  }
  function parsePace(s) {
    s = lc(s);
    const m = /^(\d+(?:\.\d+)?)\s*(?:s|sec|secs)?\s*(?:-|to|–)\s*(\d+(?:\.\d+)?\s*(?:s|sec|secs|m|min)?)$/.exec(s);
    if (m) {
      const a = seconds(m[1]), b = seconds(/[a-z]/.test(m[2]) ? m[2] : m[2] + "s");
      return a != null && b != null && a > 0 && b >= a ? { min: a, max: b } : null;
    }
    const one = seconds(s);
    return one != null && one > 0 ? { min: one, max: one } : null;
  }
  function rate(s) {
    s = lc(s).replace(/hz$/, "").trim();
    if (!s) return null;
    if (/^\d+(\.\d+)?$/.test(s)) {
      const n = Number(s);
      return n >= HZ_MIN && n <= HZ_MAX ? { hz: n } : null;
    }
    const m = /^(?:deep\s+)?(delta|theta|alpha|beta)(?:\s+(\d+(?:\.\d+)?))?$/.exec(s);
    if (!m) return null;
    if (m[2]) {
      const n = Number(m[2]);
      return n >= HZ_MIN && n <= HZ_MAX ? { hz: n, band: m[1] } : null;
    }
    return { band: m[1] };
  }
  function parseBeats(s) {
    s = lc(s);
    if (!s) return null;
    if (/^(off|none|stop|silent)$/.test(s)) return { off: true };
    let over = null;
    const o = /\s+over\s+(.+)$/.exec(s);
    if (o) {
      over = seconds(o[1]);
      if (over == null) return null;
      s = s.slice(0, o.index);
    }
    const parts = s.split(/\s*(?:→|->|=>|\bto\b)\s*/);
    if (parts.length > 2) return null;
    const from = parts[0] ? rate(parts[0]) : null, to = parts.length === 2 ? rate(parts[1]) : null;
    if (parts[0] && !from) return null;
    if (parts.length === 2 && !to) return null;
    if (!from && !to) return null;
    return { from: from || null, to: to || null, over: over != null ? Math.min(3600, Math.max(0, over)) : null };
  }
  function hzOf(r, rng) {
    if (!r) return null;
    if (r.hz != null) return r.hz;
    const b = BANDS[r.band];
    if (!b) return null;
    return Math.round((b[0] + (rng || Math.random)() * (b[1] - b[0])) * 10) / 10;
  }
  function parseLook(s) {
    const out = {}, bad = [];
    for (const part of list(lc(s))) {
      let m;
      if (part === "clear" || part === "off" || part === "none") {
        Object.assign(out, { haze: 0, spiral: "off", rings: false, words: false, names: false });
        continue;
      }
      if (m = /^haze\s+(\d{1,3})\s*%?$/.exec(part)) {
        out.haze = Math.min(100, Number(m[1]));
        continue;
      }
      if (/^haze\s+(off|none)$/.test(part)) {
        out.haze = 0;
        continue;
      }
      if (m = /^spiral(?:\s+(off|slow|on|fast))?$/.exec(part)) {
        out.spiral = m[1] === "fast" ? "on" : m[1] || "slow";
        continue;
      }
      if (m = /^rings(?:\s+(on|off))?$/.exec(part)) {
        out.rings = m[1] !== "off";
        continue;
      }
      if (m = /^words(?:\s+(drift|on|off))?$/.exec(part)) {
        out.words = m[1] !== "off";
        continue;
      }
      if (m = /^names(?:\s+(blur|blurred|on|clear|off))?$/.exec(part)) {
        out.names = !(m[1] === "clear" || m[1] === "off");
        continue;
      }
      bad.push(part);
    }
    return { look: out, bad };
  }
  function steps(s) {
    const out = [];
    let cur = "", q = null;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) {
        cur += c;
        if (c === q) q = null;
        continue;
      }
      if (c === '"' || c === "\u201C") {
        q = c === "\u201C" ? "\u201D" : '"';
        cur += c;
        continue;
      }
      if (c === "\u2192" || c === ";") {
        out.push(cur);
        cur = "";
        continue;
      }
      if ((c === "-" || c === "=") && s[i + 1] === ">") {
        out.push(cur);
        cur = "";
        i++;
        continue;
      }
      cur += c;
    }
    out.push(cur);
    return out.map(clean).filter(Boolean);
  }
  var unquote = (s) => clean(s).replace(/^["“](.*)["”]$/, "$1").trim();
  function parseStep(s, ctx) {
    ctx = ctx || {};
    const t = clean(s), l = t.toLowerCase();
    let m;
    if (/^(cum|orgasm|come)$/.test(l)) return { type: LSCG.cum, arguments: {} };
    if (/^(deny|denial|denied|edge)$/.test(l)) return { type: LSCG.deny, arguments: {} };
    if (/^(needy|insatiable|horny)$/.test(l)) return { type: LSCG.needy, arguments: {} };
    if (m = /^strip(?:\s+(.+))?$/i.exec(t)) {
      const what = list((m[1] || "all").replace(/\s+and\s+/gi, ","));
      if (what.some((w) => /^(all|everything)$/i.test(w))) return { type: LSCG.strip, arguments: { selection: { all: true, random: false, groups: [] } } };
      if (what.some((w) => /^(random|one|something)$/i.test(w))) return { type: LSCG.strip, arguments: { selection: { all: false, random: true, groups: [] } } };
      const groups = [];
      for (const w of what) {
        if (STRIP[w.toLowerCase()]) groups.push(...STRIP[w.toLowerCase()]);
        else if (/^[A-Z][A-Za-z]+$/.test(w)) groups.push(w);
        else return { error: 'strip what? "' + w + '" (top, bottoms, underwear, feet, all, random, or a slot like ClothLower)' };
      }
      return { type: LSCG.strip, arguments: { selection: { all: false, random: false, groups: Array.from(new Set(groups)) } } };
    }
    if (m = /^pose\s+(.+)$/i.exec(t)) {
      let p = clean(m[1]).toLowerCase();
      if (p === "{low}" || p === "low") p = ctx.low === "fours" ? "all fours" : "kneel";
      const raw = /^(upper|lower|full)\s+([A-Za-z]+)$/i.exec(clean(m[1]));
      const sel = raw ? { [raw[1].toLowerCase()]: raw[2] } : POSES[p];
      if (!sel) return { error: 'pose what? "' + m[1] + `" ({low}, kneel, kneel spread, all fours, stand, hands behind, hands up, or upper/lower/full <the game's pose>)` };
      return { type: LSCG.pose, arguments: { selection: Object.assign({ upper: "", lower: "", full: "" }, sel) } };
    }
    if (m = /^say(?:\s*:)?(?:\s+(.+))?$/i.exec(t)) {
      const words2 = m[1] ? unquote(m[1]) : "";
      if (/[()]/.test(words2) || /^[*!/.]/.test(words2)) return { error: "what they say can't start with * ! / . or have round brackets" };
      return { type: LSCG.say, arguments: words2 ? { config: words2.slice(0, 200) } : {} };
    }
    if (/^follow(\s+(me|speaker|them))?$/i.test(t)) return { type: LSCG.follow, arguments: { speakerOnly: true } };
    if (m = /^(?:touch|do|activity)\s+([A-Za-z]+)\s+(?:on\s+)?(?:(?:their|your|the|my)\s+)?([A-Za-z]+)(?:\s+(self|own|speaker|me|them|named))?$/i.exec(t)) {
      const act = m[1][0].toUpperCase() + m[1].slice(1), zw = m[2].toLowerCase(), zone = ZONES[zw] || (/^Item[A-Z][A-Za-z]+$/.test(m[2]) ? m[2] : null);
      if (!zone) return { error: 'touch where? "' + m[2] + `" (head, mouth, neck, tits, nipples, belly, pussy, cock, butt, hands, feet, or the game's Item\u2026 name)` };
      const who = (m[3] || "").toLowerCase(), a = { selection: { name: act, group: zone } };
      if (who === "self" || who === "own") a.self = true;
      else if (who === "speaker" || who === "me") a.speakerOnly = true;
      return { type: LSCG.touch, arguments: a };
    }
    if (m = /^forget(?:\s+(.+))?$/i.exec(t)) {
      const what = list((m[1] || "all").replace(/\s+and\s+/gi, ","));
      if (what.some((w) => /^(all|everything)$/i.test(w))) return { type: LSCG.forget, arguments: { selection: { all: true, instructions: [] } } };
      const ins = [];
      for (const w of what) {
        const f = FORGET[w.toLowerCase()];
        if (!f) return { error: 'forget what? "' + w + '" (all, deny, needy, follow, say)' };
        ins.push(f);
      }
      return { type: LSCG.forget, arguments: { selection: { all: false, instructions: Array.from(new Set(ins)) } } };
    }
    if (m = /^(?:moo|sound|noise|make (?:their|your|a) (?:sound|noise))(?:\s+(\d+))?$/i.exec(t)) {
      const n = Number(m[1] || 1);
      if (!(n >= 1 && n <= 3)) return { error: "moo once, twice or three times (moo, moo 2, moo 3)" };
      return { type: FARM.sound, arguments: { options: { times: n } } };
    }
    if (/^(?:stall|to (?:a |the )?stalls?|go to (?:a |the )?(?:free )?(?:milk(?:in'?g?)? )?stall)$/i.test(t)) return { type: FARM.stall, arguments: { options: {} } };
    if (m = /^beg(?:\s+to be milked|\s+for it)?(?:\s*:)?(?:\s+(.+))?$/i.exec(t)) {
      const words2 = m[1] ? unquote(m[1]) : "";
      if (/[()]/.test(words2) || /^[*!/.]/.test(words2)) return { error: "what they beg can't start with * ! / . or have round brackets" };
      return { type: FARM.beg, arguments: { options: words2 ? { words: words2.slice(0, 120) } : {} } };
    }
    if (m = /^dose\s+(.+?)(?:\s+(half|whole|double))?$/i.exec(t)) return { type: FARM.dose, arguments: { options: { dose: lc(m[1]).slice(0, 40), strength: lc(m[2] || "whole") } } };
    return { error: `I don't know "` + t + `" (cum, deny, needy, strip \u2026, pose \u2026, say "\u2026", follow, touch <Activity> <zone>, forget \u2026, or the farm's: moo, stall, beg "\u2026", dose <name>)` };
  }
  function parseDoes(does, waits, ctx) {
    const parts = steps(clean(does));
    if (!parts.length) return { error: "does what? (at least one: cum, deny, needy, strip, pose, say, follow, touch, forget, moo, stall, beg, dose)" };
    if (parts.length > MAX_DOES) return { error: "at most " + MAX_DOES + " things (LSCG's limit), not " + parts.length };
    const w = list(waits || "").map(seconds), out = [];
    for (let i = 0; i < parts.length; i++) {
      const r = parseStep(parts[i], ctx);
      if (r.error) return { error: r.error };
      if (i > 0 && w[i - 1] != null) {
        if (w[i - 1] < 1 || w[i - 1] > 30) return { error: "a wait is 1 to 30 seconds" };
        r.delay = Math.round(w[i - 1] * 1e3);
      }
      out.push(r);
    }
    return { ok: true, instructions: out };
  }
  var CUE = /\[([^\]]*)\]/g;
  function readCue(c) {
    const s = lc(c);
    let m;
    if (m = /^(?:wait|pause)\s+(.+)$/.exec(s)) {
      const v = seconds(m[1]);
      return v != null && v >= 0 && v <= 600 ? { wait: v } : { bad: c };
    }
    if (m = /^deeper\s*\+?\s*(-?\d+)$/.exec(s)) return { deeper: Math.max(-100, Math.min(100, Number(m[1]))) };
    if (m = /^beats\s+(.+)$/.exec(s)) {
      const b = parseBeats(m[1]);
      return b ? { beats: b } : { bad: c };
    }
    if (m = /^look\s+(.+)$/.exec(s)) {
      const L = parseLook(m[1]);
      return L.bad.length ? { bad: c } : { look: L.look };
    }
    return { bad: c };
  }
  function parseLibrary(text) {
    const blocks = [], errors = [], warnings = [];
    const rows = String(text == null ? "" : text).replace(/\r\n?/g, "\n").split("\n");
    let b = null, inLabels = false;
    const err = (n, msg) => {
      errors.push({ line: n, block: b ? b.kind + ": " + b.name : "", msg });
      if (b) b.bad = true;
    };
    const warn = (n, msg) => warnings.push({ line: n, block: b ? b.kind + ": " + b.name : "", msg });
    const close = () => {
      if (b) {
        finish(b, err, warn);
        blocks.push(b);
      }
      b = null;
    };
    rows.forEach((raw, i) => {
      const n = i + 1, line = raw.replace(/\s+$/, "");
      const head = /^===\s*([A-Za-z]+)\s*:\s*(.*?)\s*=*\s*$/.exec(line);
      if (head) {
        close();
        const kind = head[1].toLowerCase(), name = clean(head[2]);
        b = { kind, name, labels: {}, raw: {}, lines: [], at: n };
        inLabels = true;
        if (!KINDS.includes(kind)) err(n, 'no such kind "' + head[1] + '" (' + KINDS.join(", ") + ")");
        if (!name) err(n, "a block needs a name: === " + kind + ": Its Name");
        return;
      }
      if (/^\s*(#|\/\/)/.test(line)) return;
      if (!b) {
        if (clean(line)) warn(n, "this is outside any block, so it's skipped (start one with === kind: Name)");
        return;
      }
      if (!clean(line)) {
        if (b.lines.length || Object.keys(b.raw).length) inLabels = false;
        return;
      }
      const lab = /^\s*([A-Za-z]+)\s*:\s*(.*)$/.exec(line);
      const key = lab && lab[1].toLowerCase();
      if (inLabels && lab && (LABELS.includes(key) || b.kind === "session" && SESSION_KINDS.includes(key))) {
        if (b.kind === "session" && SESSION_KINDS.includes(key)) (b.raw.picks = b.raw.picks || []).push([key, lab[2], n]);
        else b.raw[key] = [lab[2], n];
        return;
      }
      inLabels = false;
      if (b.kind === "session") {
        warn(n, "a session only lists blocks (like deepener: any); this line is skipped");
        return;
      }
      let text2 = line.trim();
      const cues = [];
      text2 = text2.replace(CUE, (all, c) => {
        const r = readCue(c);
        if (r.bad != null) warn(n, "I don't know the cue [" + c + "] (wait, deeper, beats, look)");
        else cues.push(r);
        return " ";
      });
      if (/[()]/.test(text2)) {
        warn(n, "round brackets taken out: hypno add-ons skip anything after one");
        text2 = text2.replace(/[()]/g, "");
      }
      text2 = text2.replace(/\s{2,}/g, " ").trim();
      if (text2 || cues.length) b.lines.push({ text: text2, cues, at: n });
    });
    close();
    const seen = /* @__PURE__ */ new Map();
    for (const x of blocks) {
      const k = x.kind + ":" + lc(x.name);
      if (seen.has(k)) {
        errors.push({ line: x.at, block: x.kind + ": " + x.name, msg: "two " + x.kind + "s are called " + x.name + " (line " + seen.get(k) + ")" });
        x.bad = true;
      } else seen.set(k, x.at);
    }
    for (const x of blocks.filter((y) => y.kind === "session" && !y.bad)) {
      for (const p of x.labels.picks || []) for (const it of p.items) if (it.name && !blocks.some((y) => y.kind === p.kind && lc(y.name) === lc(it.name))) {
        errors.push({ line: p.at, block: "session: " + x.name, msg: "there's no " + p.kind + " called " + it.name });
        x.bad = true;
      }
    }
    return { blocks, errors, warnings };
  }
  function finish(b, err, warn) {
    const r = b.raw, L = b.labels;
    const get = (k) => r[k] ? r[k] : null;
    if (get("level")) {
      const v = list(lc(r.level[0])).map((x) => x === "no human left" ? "nhl" : x);
      const bad = v.filter((x) => !LEVELS.includes(x) && x !== "any" && x !== "all");
      if (bad.length) err(r.level[1], "level is fun, deep or nhl, not " + bad.join(", "));
      L.level = v.includes("any") || v.includes("all") ? LEVELS.slice() : v.filter((x) => LEVELS.includes(x));
    }
    if (get("for")) {
      const v = list(lc(r.for[0]));
      L.for = v.includes("any") || v.includes("all") ? null : v;
    }
    if (get("wears")) L.wears = list(lc(r.wears[0]));
    if (get("tone")) {
      const v = lc(r.tone[0]);
      if (v === "any" || v === "") L.tone = "";
      else if (!TONES.includes(v)) err(r.tone[1], "tone is praise or degrade (or any), not " + r.tone[0]);
      else L.tone = v;
    }
    if (get("pace")) {
      const p = parsePace(r.pace[0]);
      if (!p) err(r.pace[1], 'pace is like 30s or 20-40s, not "' + r.pace[0] + '"');
      else L.pace = p;
    }
    if (get("pick")) {
      const p = Number(clean(r.pick[0]));
      if (!(p >= 1 && p <= 99 && Math.floor(p) === p)) err(r.pick[1], "pick is a number of lines, like 3");
      else L.pick = p;
    }
    if (get("beats")) {
      const v = parseBeats(r.beats[0]);
      if (!v) err(r.beats[1], 'beats like "theta", "6", "alpha 10 \u2192 theta 6 over 3m" or "off" (1 to 30 Hz), not "' + r.beats[0] + '"');
      else L.beats = v;
    }
    if (get("volume")) {
      const m = /^(\d{1,3})\s*%?$/.exec(clean(r.volume[0]));
      if (!m || Number(m[1]) > 100) err(r.volume[1], "volume is 0% to 100% of their own");
      else L.volume = Number(m[1]);
    }
    if (get("look")) {
      const v = parseLook(r.look[0]);
      if (v.bad.length) err(r.look[1], "I don't know the look " + v.bad.join(", ") + " (haze N%, spiral slow|on|off, rings on|off, words drift|off, names blur|clear, clear)");
      else L.look = v.look;
    }
    if (get("deeper")) {
      const m = /^\+?\s*(-?\d+)$/.exec(clean(r.deeper[0]));
      if (!m) err(r.deeper[1], "deeper is a number, like +10");
      else L.deeper = Math.max(-100, Math.min(100, Number(m[1])));
    }
    if (get("pull")) {
      const m = /^(\d{1,3})\s*%?\s*\+?$/.exec(clean(r.pull[0]));
      if (!ASIDE.includes(b.kind)) warn(r.pull[1], "pull only means somethin' on a slip or a nudge, so it's skipped here");
      else if (!m || Number(m[1]) > 100) err(r.pull[1], "pull is how far the farm's pull has to be built up first, 0 to 100, like: pull: 60");
      else L.pull = Number(m[1]);
    }
    if (b.kind === "trigger") {
      if (!get("trigger") || clean(r.trigger[0]).length < 4) err(get("trigger") ? r.trigger[1] : b.at, "a trigger needs its phrase, 4 letters or more: trigger: milkin' time");
      else {
        L.trigger = clean(r.trigger[0]).replace(/[()]/g, "").slice(0, 80);
        if (/^[*!/.]/.test(L.trigger)) err(r.trigger[1], "a trigger can't start with * ! / .");
      }
    } else if (get("trigger")) warn(r.trigger[1], "trigger only means somethin' on a trigger block, so it's skipped here");
    if (b.kind === "trigger" || b.kind === "compulsion") {
      if (!get("does")) err(b.at, "a " + b.kind + ' needs what it does: does: pose {low} \u2192 say "Moo"');
      else {
        const d = parseDoes(r.does[0], get("waits") ? r.waits[0] : "", { low: "kneel" });
        if (d.error) err(r.does[1], d.error);
        else {
          L.does = clean(r.does[0]);
          L.waits = get("waits") ? clean(r.waits[0]) : "";
        }
      }
    } else for (const k of ["does", "waits"]) if (get(k)) warn(r[k][1], k + " only means somethin' on a trigger or a compulsion, so it's skipped here");
    if (b.kind === "compulsion") {
      const w = get("when") ? lc(r.when[0]).replace(/[-_]+/g, " ").replace(/\s+/g, " ") : "";
      if (!w) err(b.at, "a compulsion needs what sets it off: when: " + Object.keys(WHEN).join(" | "));
      else if (!WHEN[w]) err(r.when[1], "when is one of " + Object.keys(WHEN).join(", ") + ', not "' + r.when[0] + '"');
      else L.when = w;
      if (get("chance")) {
        const m = /^(\d{1,2}(?:\.\d+)?)\s*%?$/.exec(clean(r.chance[0]));
        if (!m || Number(m[1]) < 1 || Number(m[1]) > 50) err(r.chance[1], "chance is 1% to 50% (a small one: 10% if you leave it out)");
        else L.chance = Number(m[1]);
      }
    } else for (const k of ["when", "chance"]) if (get(k)) warn(r[k][1], k + " only means somethin' on a compulsion, so it's skipped here");
    if (b.kind === "hangon") {
      const e = get("effect") ? lc(r.effect[0]).replace(/[\s'-]+/g, "") : "";
      if (!e) err(b.at, "a hang-on needs its effect: effect: " + Object.keys(EFFECTS).join(" | "));
      else if (!EFFECTS[e]) err(r.effect[1], "effect is one of " + Object.keys(EFFECTS).join(", ") + ', not "' + r.effect[0] + '"');
      else L.effect = e;
      if (get("lasts")) {
        const s = seconds(r.lasts[0]);
        if (s == null || s < 60 || s > 4 * 3600) err(r.lasts[1], "lasts is 1m to 4h, like: lasts: 30m");
        else L.lasts = s;
      }
    } else for (const k of ["effect", "lasts"]) if (get(k)) warn(r[k][1], k + " only means somethin' on a hang-on, so it's skipped here");
    if (get("visor")) {
      if (b.kind !== "session") warn(r.visor[1], "visor only means somethin' on a session, so it's skipped here");
      else L.visor = /^(yes|on|true|y)$/i.test(clean(r.visor[0]));
    }
    if (b.kind === "session") {
      L.picks = (r.picks || []).map(([kind, v, n]) => ({ kind, at: n, items: list(v).map((it) => {
        const m = /^any(?:\s+(\d+))?$/i.exec(it);
        if (m) return { any: Number(m[1] || 1) };
        if (/^all$/i.test(it)) return { all: true };
        return { name: it };
      }) }));
      if (!L.picks.length) err(b.at, "a session lists its blocks in order, like: induction: any");
    } else if (!b.lines.length && b.kind !== "trigger") warn(b.at, "this " + b.kind + " has no lines");
    if (L.pick && L.pick > b.lines.length && b.lines.length) warn(r.pick[1], "pick " + L.pick + " but there are only " + b.lines.length + " lines");
    delete b.raw;
  }
  function fits2(b, who) {
    const L = b.labels || {};
    who = who || {};
    if (b.bad) return false;
    if (L.tone && ![].concat(who.tone || []).includes(L.tone)) return false;
    if (who.level && L.level && L.level.length && !L.level.includes(who.level)) return false;
    if (L.for && L.for.length) {
      const sp = lc(who.species);
      if (!L.for.some((f) => f === sp || f === "drone" && sp.startsWith("drone-"))) return false;
    }
    if (L.wears && L.wears.length && !L.wears.some((w) => (who.wears || []).includes(w))) return false;
    return true;
  }
  var shuffle = (a, rng) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((rng || Math.random)() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  function planSession(blocks, who, opts) {
    opts = opts || {};
    const rng = opts.rng || Math.random;
    const good = blocks.filter((b) => !b.bad);
    const sessions = good.filter((b) => b.kind === "session" && fits2(b, who));
    let recipe = opts.name ? sessions.find((b) => lc(b.name) === lc(opts.name)) : null;
    if (!recipe && sessions.length) recipe = sessions[Math.floor(rng() * sessions.length)];
    const picks = recipe ? recipe.labels.picks : [
      { kind: "induction", items: [{ any: 1 }] },
      { kind: "deepener", items: [{ any: 1 }] },
      { kind: "suggestion", items: [{ any: 2 }] },
      { kind: "trigger", items: [{ any: 1 }] },
      { kind: "wake", items: [{ any: 1 }] }
    ];
    const used = /* @__PURE__ */ new Set(), out = [];
    for (const p of picks) {
      const pool = good.filter((b) => b.kind === p.kind && fits2(b, who));
      for (const it of p.items) {
        if (it.name) {
          const b = good.find((x) => x.kind === p.kind && lc(x.name) === lc(it.name));
          if (b && !used.has(b)) {
            out.push(b);
            used.add(b);
          }
          continue;
        }
        const free = shuffle(pool.filter((b) => !used.has(b)), rng);
        const take = it.all ? free : free.slice(0, it.any || 1);
        for (const b of take) {
          out.push(b);
          used.add(b);
        }
      }
    }
    return { name: recipe ? recipe.name : "", recipe: recipe || null, blocks: out };
  }
  function sessionSteps(plan, opts) {
    opts = opts || {};
    const rng = opts.rng || Math.random, keep = opts.keep || (() => true);
    const out = [];
    for (const b of plan.blocks) {
      const L = b.labels || {};
      let lines = b.lines.filter((l) => !l.text || keep(l.text));
      if (L.pick && lines.length > L.pick) {
        const idx = shuffle(lines.map((x, i) => i), rng).slice(0, L.pick).sort((a, c) => a - c);
        lines = idx.map((i) => lines[i]);
      }
      const pace = L.pace || { min: 30, max: 30 };
      const gap = () => Math.round((pace.min + rng() * (pace.max - pace.min)) * 10) / 10;
      const first = { kind: b.kind, block: b.name, start: true };
      if (L.beats) first.beats = beatsNow(L.beats, rng);
      if (L.volume != null) first.volume = L.volume;
      if (L.look) first.look = L.look;
      if (!lines.length) {
        out.push(Object.assign(first, { text: "", gap: 0 }));
      }
      lines.forEach((l, i) => {
        const s = i === 0 ? first : { kind: b.kind, block: b.name };
        s.text = l.text;
        s.gap = gap();
        for (const c of l.cues || []) {
          if (c.wait != null) s.gap = c.wait;
          if (c.deeper != null) s.deeper = (s.deeper || 0) + c.deeper;
          if (c.beats) s.beats = beatsNow(c.beats, rng);
          if (c.look) s.look = Object.assign({}, s.look || {}, c.look);
        }
        out.push(s);
      });
      const last = out[out.length - 1];
      if (L.deeper) last.deeper = (last.deeper || 0) + L.deeper;
      if (PLANTED.includes(b.kind)) last.plant = b;
    }
    return out;
  }
  function beatsNow(v, rng) {
    if (!v) return null;
    if (v.off) return { off: true };
    return { from: hzOf(v.from, rng), to: hzOf(v.to, rng), over: v.over };
  }
  function fillIn(text, words2) {
    return String(text == null ? "" : text).replace(/\{([a-z]+)\}/gi, (all, k) => words2 && words2[k.toLowerCase()] != null ? String(words2[k.toLowerCase()]) : all);
  }
  var SUGG_PREFIX = "bnbfarm-";
  function lscgSuggestion(b, opts) {
    opts = opts || {};
    const words2 = opts.words || {};
    const L = b.labels, d = parseDoes(fillIn(L.does, Object.assign({}, words2, { low: "{low}" })), L.waits, { low: opts.low });
    if (d.error) return { error: d.error };
    return {
      id: SUGG_PREFIX + slug(b.name),
      name: "B&B " + b.name,
      trigger: fillIn(L.trigger, words2).replace(/[()]/g, "").slice(0, 80),
      installedBy: opts.by || -1,
      installedByName: opts.byName || "The farm",
      installedAt: opts.now || Date.now(),
      exclusive: false,
      instructions: d.instructions.map((x) => {
        const o = { type: x.type, arguments: x.arguments };
        if (x.delay != null) o.delay = x.delay;
        return o;
      })
    };
  }
  function farmCompulsion(b, opts) {
    opts = opts || {};
    const words2 = opts.words || {}, L = b.labels;
    const d = parseDoes(fillIn(L.does, Object.assign({}, words2, { low: "{low}" })), L.waits, { low: opts.low });
    if (d.error) return { error: d.error };
    return {
      id: SUGG_PREFIX + "c-" + slug(b.name),
      name: "B&B " + b.name,
      trigger: "",
      when: L.when,
      chance: Math.max(0.01, Math.min(0.5, (L.chance || 10) / 100)),
      instructions: d.instructions.map((x) => {
        const o = { type: x.type, arguments: x.arguments };
        if (x.delay != null) o.delay = x.delay;
        return o;
      })
    };
  }

  // shared/trance-more.js
  var MORE = `# \u2500\u2500 more of the farm's trance (Nov 25, Laynie: "bulk up the sessions content and hypno scripts", "any species and
# gender", and ?degrade / ?praise followed: "yes ~"). tone: praise blocks only reach somebody with ?praise on, tone:
# degrade only somebody with ?degrade on; everything else reaches anybody. A line starting {t} is for tits, {c} a cock,
# {v} a pussy, {nt} {nc} {nv} without; {f} {m} {fu} {fb} {nb} for a girl, a guy, a futa, a femboy, nonbinary.

# \u2500\u2500 inductions \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== induction: The Glow
pace: 35-45s
pick: 4
beats: alpha 10 \u2192 theta 6 over 3m
look: haze 25%, spiral slow

Look at the light, {name}. Just the light, soft and warm, right in front of your eyes.
Don't look away. You don't need to. It's so easy to keep lookin'.
Every time it pulses, your eyelids get a little heavier.
Everything around the light goes dim and far away. Only the glow is close.
The longer you watch it, the less there is behind your eyes.
Let it fill your eyes up. Let it fill your head up. There's room for it.
Your eyes want to close now, {name}. Let them, and the glow stays right there behind them.

=== induction: Countin' Down in the Straw
pace: 30-40s
beats: alpha 10 \u2192 theta 6 over 3m
look: haze 20%, spiral slow

I'm going to count down from ten, {name}, and every number takes you further down into the straw.
Ten. Your shoulders drop.
Nine. Your hands go loose and heavy.
Eight. Your breathing slows all on its own.
Seven. Six. The barn goes quiet around you.
Five. Halfway down, and it feels so good to sink.
Four. Three. Thoughts driftin' away like chaff on the wind.
Two. Nearly there.
One. All the way down, {name}. Good {animal}.

=== induction: Head to Tail
pace: 35-45s
pick: 6
beats: alpha 9 \u2192 theta 6 over 3m
look: haze 20%

Feel the top of your head go soft and warm, {name}, like sun on straw.
It runs down over your forehead, and your brow smooths right out.
Down over your eyes. They're so heavy now. Too heavy to hold open.
Your jaw loosens. Your mouth falls a little open, and that's alright.
Down your neck, over your shoulders. All the work just slides off them.
Down your arms, all the way to your {paws}. Heavy {paws}. Loose {paws}.
Down your chest, and every breath goes deeper and slower.
Down your belly, warm and soft and easy.
Down your legs, all the way down. Nothin' left holdin' on anywhere.
From your head to your {paws}, there's nothin' left in you but loose and warm and listenin'.

=== induction: The Milker's Rhythm
pace: 30-40s
pick: 5
beats: alpha 10 \u2192 theta 5 over 4m
look: haze 25%, rings on

Listen, {name}. Somewhere in the barn the milker's runnin'. Hiss. And release. Hiss. And release.
Breathe with it. In as it hisses. Out as it lets go.
In. And out. Slower than you'd breathe on your own. That's alright. The machine knows the pace.
Every time it lets go, you let go a little more too.
Your body's learnin' the rhythm. It doesn't need you to count anymore.
In. And out. Pulled, and released. Pulled, and released.
That's all you are right now: the rhythm, and my voice over it.

# \u2500\u2500 deepeners \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== deepener: The Cellar Stairs
level: deep, nhl
pace: 35-45s
beats: theta \u2192 delta 3 over 4m
look: haze 45%, rings on, words drift
deeper: +20

There's a door in the barn floor, {name}, and stairs goin' down into the cool dark.
Take the first step. Feel how much heavier you are on it.
Every step down, you're twice as deep as the step before.
The light from the barn gets smaller above you. You don't need it.
Down. And down. The stone's cool and the air smells of hay and milk.
Halfway down, you can't remember what you were thinkin' about up there.
Down past where thinkin' happens. Down where it's just quiet and warm.
At the bottom there's a soft pile of straw, and you sink right into it.

=== deepener: The Warm Trough
level: fun, deep
pace: 35-45s
pick: 4
beats: theta 6 \u2192 theta 5 over 3m
look: haze 35%, words drift
deeper: +15

Picture a big trough of warm water, {name}, steam liftin' off it in the cool barn.
Step in. Feel the warm come up over your {paws}, your legs, your hips.
Sink down into it till only your head's above the water.
All the tightness melts out of you into the water and floats away.
The warmer you get, the heavier you get, and the deeper you go.
Nothin' to hold up. The water holds you. The farm holds you.

=== deepener: Pasture Sunset
pace: 35-45s
pick: 4
beats: theta 6 \u2192 theta 5 over 4m
look: haze 30%, spiral slow, words drift
deeper: +15

You're out in the far pasture, {name}, and the sun's goin' down slow and gold.
Every inch it sinks, you sink with it.
The grass is warm and soft under you, and the herd's quiet all around.
The sky goes orange, then pink, then deep blue, and you go deeper with every colour.
When the sun's gone, there's only the warm dark and my voice.

=== deepener: Up and Down Again
level: deep, nhl
pace: 25-35s
beats: theta 6 \u2192 delta 3 over 5m
look: haze 40%, rings on, words drift
deeper: +25

In a moment I'll bring you up, just a little, and then you'll drop twice as deep.
Up now. Eyes flutter. Almost awake. Almost.
And drop. All the way down, deeper than before.
Up again, just to the edge. Feel how heavy it is up there.
And drop. Deeper. So much easier to fall than to climb.
Every time you come up, you fall further. Up once more, {name}.
And down. Down past where you were. Down where you belong.

=== deepener: Deeper Every Time
level: nhl
pace: 40-50s
beats: theta \u2192 delta 2 over 5m
look: haze 60%, spiral on, rings on, words drift, names blur
deeper: +30

You've been here before, {name}. Your body remembers the way down.
It doesn't wait for my words anymore. It starts sinkin' the moment it hears me.
Every time we do this, you go a little deeper and come back a little less.
There's a floor somewhere down here. You haven't found it yet. You won't today.
Let the {animal} have the dark. It knows what to do with it.

# \u2500\u2500 convincers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== convincer: Eyes Shut Tight
pace: 30s
pick: 3

Your eyelids are stuck shut now, {name}. Heavy and stuck, like warm wax.
Try to open them. Go on. The harder you try, the tighter they stick.
Stop tryin'. Good. Feel how good it is not to try.
Every time you try and can't, you go deeper.

=== convincer: Where's Your Name
level: deep, nhl
pace: 30-40s

I want you to think of your name. Your own name. Reach for it.
It's slippin', isn't it? It was right there a moment ago.
That's alright. You don't need it down here. Good {animal}s don't need names.
When you wake, it'll come back. Maybe. Bit by bit.

=== convincer: Stuck Fast
pace: 30s

Rest your {paws} on your thighs, {name}. Let them settle.
They're gettin' heavy now. Heavier. Stuck right where they are.
Try to lift them. Try. They won't come. They're happy where they are.
Good. Stuck {paws} on a still {animal}. Nothin' to do but listen.

# \u2500\u2500 suggestions: for anybody \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Sweet and Good
tone: praise
pace: 35-45s
pick: 3

You're doin' so well, {name}. The farm's proud of you.
Every time you let go like this, you're the best {animal} in the barn.
You're safe here. Cared for. Wanted. That's what bein' the farm's means.
Every good thing you feel right now, you'll find again the next time you hear me.
Such a good {pet}. Sweet and soft and good.

=== suggestion: Dumb and Happy
tone: degrade
level: deep, nhl
pace: 35-45s
pick: 3

Look at you. Thinkin's too hard for a {animal} like you, isn't it?
That's alright. You weren't built for thinkin'. You were built for this.
Dumb and happy. Empty and warm. That's all a {pet} needs to be.
Every thought you lose today makes you a better {animal}.
You don't even mind how dumb you're gettin'. You like it.

=== suggestion: The Ache
level: deep, nhl
pace: 35-45s
pick: 4

There's a warm ache startin' low in you, {name}, and it grows with every word.
{v}Your pussy's gettin' wet and swollen, achin' to be used.
{c}Your cock's thickenin', heavy and hard, achin' to be milked.
{t}Your tits feel tight and full, nipples stiff and wantin' hands.
The ache doesn't go away. It just sits there, wantin', and you let it.
You don't get to finish. You just ache, and the achin' feels like bein' good.
Every time you feel it later, you'll think of the farm.

=== suggestion: Belongs to the Farm
level: deep, nhl
pace: 35-45s
pick: 3

Say it to yourself in your head, {name}: I belong to the farm.
Again. I belong to the farm. Feel how true it sounds.
Your {body}, your {paws}, every warm wet bit of you. The farm's.
You don't have to decide anything. The farm decides. You just {act}.
When you come up, it'll still be true. It'll always be true.

=== suggestion: Under Glass
pace: 35-45s
pick: 3

Every time somethin' covers your eyes, {name}, you'll remember this feelin'.
A blindfold, a hood, a visor: the dark comes, and you drop.
The less you can see, the more you can feel.
And the deeper you go, the more the farm's voice is all there is.

=== suggestion: Held on the Edge
level: deep, nhl
pace: 35-45s
pick: 4

You're right at the edge now, {name}. So close you can taste it.
And you stay there. Right there. The farm holds you there.
{v}Wet and throbbin' and achin', and not one stroke more.
{c}Hard and leakin' and achin', and not one stroke more.
You love it here. Right on the edge. Where good {animal}s are kept.
When you're allowed, you'll know. Till then, you ache.

# \u2500\u2500 cows and bulls \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Dairy Thoughts
for: cow, bull
pace: 35-45s
pick: 4

Cows don't worry about anything, {name}. They graze, they rest, they get milked.
{t}Your udders are heavy and full, and the fuller they get, the dumber and happier you get.
{t}When hands milk you, all the thoughts squirt right out with the milk.
{c}Your balls are heavy and full, and the farm loves to milk a good bull dry.
{c}Every load you give the farm makes you a better bull.
A {sound} feels better in your mouth than any word.
Chew slow. Breathe slow. Think slow. Good {animal}.

=== suggestion: Dumb Milk Cow
for: cow, bull
tone: degrade
level: deep, nhl
pace: 35-45s
pick: 3

{t}{f}You're just a big dumb milk cow, {name}. Udders and a moo, and that's all.
{t}{nb}You're just big dumb udders and a moo, {name}, and that's all.
{c}You're just a big dumb breedin' bull. A pair of heavy balls and a snort.
{t}{fu}Udders and a cock to milk, both. The farm gets twice as much out of a dumb thing like you.
Nobody asks a {animal} what it thinks. Nobody needs to.
The only clever thing you'll ever do is stand still for the milker.

=== suggestion: Good Cow
for: cow, bull
tone: praise
pace: 35-45s
pick: 3

You're such a good {animal}, {name}. The farm's best.
{t}Your milk's the sweetest in the barn, and everybody knows it.
{c}Your seed's the finest in the barn, and the farm's proud to have you.
Every time somebody calls you a good {animal}, you'll glow right through.

=== trigger: Milk Letdown
for: cow, goat
level: deep, nhl
trigger: let it down
does: needy \u2192 beg
waits: 2s

{t}And somethin' to keep. When anyone tells you to let it down, your udders tingle and ache and you go lookin' for the milker.
{nt}And somethin' to keep. When anyone tells you to let it down, you go all warm and needy and go lookin' for the milker.

=== slip: Cow Talk
for: cow, bull
pull: 10

Moo.
Mooo~
Mm\u2026 grass\u2026
{t}Milk\u2026 me\u2026
{c}Need\u2026 drained\u2026
This {animal}'s\u2026 happy\u2026

=== nudge: Pasture Whispers
for: cow, bull

The grass is sweet today, {name}.
{t}Feel how full you're gettin'. The milker's waitin'.
{c}Feel how heavy your balls are gettin'. The milker's waitin'.
Good {animal}s don't hurry, {name}. Slow and heavy.
Chew on it slow, {pet}. Nothin' to think about.

# \u2500\u2500 ponies and horses \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Bit and Bridle
for: pony, horse
pace: 35-45s
pick: 4

Feel the bit between your teeth, {name}. It feels right there.
A good {animal} goes where the reins say. Left. Right. Trot on.
Your knees want to lift high. Prance. Show off for the farm.
Every time somebody takes your reins, you'll feel proud and eager.
{f}Such a pretty mare, tail high and head up.
{m}Such a strong stallion, muscles warm and ready.
A {sound} says everything a word could, and better.

=== suggestion: Dumb Show Pony
for: pony, horse
tone: degrade
level: deep, nhl
pace: 35-45s
pick: 3

You're just a dumb show {animal}, {name}. Pretty to look at, nothin' upstairs.
Somebody else holds the reins, because you'd only walk into a fence on your own.
{f}A broodmare's for breedin' and showin', not for thinkin'.
{m}A stud's for breedin', not for thinkin'. Just a big dumb stud.
Prance, {pet}. That's all you're good for, and you love it.

=== trigger: Walk On
for: pony, horse
trigger: walk on
does: pose stand \u2192 moo
waits: 2s

And this one stays. When anyone tells you walk on, you're up on your feet and whinnyin' before you've thought about it.

=== slip: Pony Talk
for: pony, horse
pull: 10

Whinny~
Nnhh\u2026 hay\u2026
*snorts*
Trot\u2026 trot\u2026
This {animal} wants\u2026 oats\u2026

=== nudge: Paddock Whispers
for: pony, horse

Feel the bit, {name}. Feel how right it sits.
Lift those knees, {pet}. Somebody's watchin'.
Good {animal}s wait for the reins.

# \u2500\u2500 pups, dogs, wolves, foxes \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Good Pup
for: pup, dog, wolf, fox
pace: 35-45s
pick: 4

Your tail's waggin', {name}. You can't help it. You're so happy to be here.
When somebody calls you, your whole body wants to go to them.
Sit. Stay. Heel. Every command feels like a treat.
Good {animal}s don't need words. A wag and a {sound} say it all.
{f}Such a good girl.
{m}Such a good boy.
{fb}Such a good, pretty pup.
{fu}Such a good, needy pup.
Every pat on your head goes straight down to your tail.

=== suggestion: Dumb Mutt
for: pup, dog, wolf, fox
tone: degrade
level: deep, nhl
pace: 35-45s
pick: 3

You're just a dumb mutt, {name}. A wet nose and a waggin' tail.
Can't even remember what you were doin' a second ago, can you? Good.
{f}A dumb little bitch in heat, nose down, tail up.
{m}A dumb mutt that humps whatever's closest.
Fetch, roll over, beg. That's all the thinkin' you'll ever need.

=== trigger: Who's a Good One
for: pup, dog, wolf, fox
trigger: who's a good
does: moo 2 \u2192 pose {low}
waits: 2s

And somethin' to keep. When anyone asks who's a good one, the {sound}s come tumblin' out and you drop down {low}, waggin'.

=== slip: Pup Talk
for: pup, dog, wolf, fox
pull: 10

Woof!
Arf arf~
*pants happily*
Good\u2026 good {animal}\u2026
Walkies?

=== nudge: Kennel Whispers
for: pup, dog, wolf, fox

Who's a good {animal}, {name}? You are.
Your tail's waggin' again, {pet}.
Heel, {name}. Good {animal}s heel.

# \u2500\u2500 kitties \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Warm Kitty
for: kitty, cat, kitt
pace: 35-45s
pick: 4

You're curled up in a warm patch of sun, {name}, and you're purrin'.
Every stroke down your back makes you arch into the hand.
Kitties don't come when they're called. They come when they want. And you want.
{v}You're in heat, {name}. Hips up, tail to the side, achin' for it.
{c}You're restless and hot, rubbin' against anything that'll hold still.
A {sound} slips out every time somebody touches you.

=== suggestion: Needy Kitty
for: kitty, cat, kitt
tone: degrade
level: deep, nhl
pace: 35-45s
pick: 3

You're just a needy little {animal}, {name}, yowlin' for attention.
Too dumb to do anything but rub against legs and beg.
{v}Hips up and yowlin', a cat in heat with nothin' else in her head.
{c}Needy and leakin', rubbin' yourself on anything warm.
Purr for it, {pet}. That's all you've got.

=== trigger: Here Kitty
for: kitty, cat, kitt
trigger: here kitty
does: pose all fours \u2192 moo
waits: 2s

And this one stays. When anyone says here kitty, you're down on all fours and mewin' before you know it.

=== slip: Kitty Talk
for: kitty, cat, kitt
pull: 10

Mew~
Mrrrow\u2026
*purrs*
Pet\u2026 pet me\u2026
Nya~

=== nudge: Sunbeam Whispers
for: kitty, cat, kitt

That warm spot's callin' you, {name}.
Stretch, {pet}. Long and slow.
Purr for the farm, {name}.

# \u2500\u2500 pigs \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Happy in the Mud
for: pig
pace: 35-45s
pick: 4

You're wallowin' in warm mud, {name}, and it feels so good to be dirty.
Piggies don't care how they look. They care about the trough, and the warm, and bein' rubbed.
Every {sound} makes you a little happier and a little dumber.
{f}Such a fat happy sow.
{m}Such a big greedy boar.
When the trough's full, you're the first one there, every time.

=== suggestion: Filthy Pig
for: pig
tone: degrade
level: deep, nhl
pace: 35-45s
pick: 3

You're a filthy greedy pig, {name}, and you love bein' one.
Snout in the trough, rump in the air, oinkin' for more.
{f}A dirty sow that rolls over for anybody.
{m}A greedy boar that ruts on anything.
The messier you get, the better you feel.

=== trigger: Suey
for: pig
trigger: sooey
does: moo 2 \u2192 pose all fours
waits: 2s

And this one's the oldest call on the farm. When anyone calls sooey, you're down on all fours and oinkin' for your supper.

=== slip: Piggy Talk
for: pig
pull: 10

Oink!
Oink oink~
*snorts*
More\u2026 trough\u2026

# \u2500\u2500 bunnies \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Twitchy Bunny
for: bunny, rabbit
pace: 35-45s
pick: 4

Your nose is twitchin', {name}, and your ears are up.
Bunnies are soft and quick and always, always ready.
{f}A breedin' doe, made to be filled, over and over.
{m}A busy buck, always lookin' for the next doe.
{fu}Both at once: a doe to fill and a buck to breed.
Every time somebody pets your ears, you go limp and soft.

=== suggestion: Breedin' Bunny
for: bunny, rabbit
tone: degrade
level: deep, nhl
pace: 35-45s
pick: 3

You're just a dumb breedin' bunny, {name}. That's all bunnies are for.
{v}Always wet, always ready, always waitin' to be bred.
{c}Always hard, always ready, hump hump hump.
No thoughts. Just twitchin' and breedin'.

=== slip: Bunny Talk
for: bunny, rabbit
pull: 10

Squeak!
*nose twitches*
Hop\u2026 hop\u2026
Breed\u2026 bun\u2026

# \u2500\u2500 goats and sheep \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Follow the Flock
for: sheep
pace: 35-45s
pick: 3

Sheep don't lead, {name}. They follow. And followin' is so easy.
Wherever the flock goes, you go, and you never have to choose.
Soft and woolly and warm, pressed in with the others.
A {sound} when you're happy. A {sound} when you're lost. That's all you need.

=== suggestion: Hungry Goat
for: goat
pace: 35-45s
pick: 3

Goats are always hungry, {name}, always curious, always into somethin'.
{t}Your little udders fill up so fast, achin' for the milker.
{c}You're a randy billy, always lookin' for trouble.
A {sound} and a head-butt. That's how goats say please.

=== slip: Flock Talk
for: goat, sheep
pull: 10

Baa~
Meh-eh-eh\u2026
*chews*
Follow\u2026 follow\u2026

# \u2500\u2500 deer, rats, dragons, goblins \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

=== suggestion: Soft Doe
for: deer
pace: 35-45s
pick: 3

You're so soft and shy, {name}, frozen still in the clearin'.
{f}Big eyes, quiet steps, and so easy to catch.
{m}A young buck, proud of his antlers and so easy to lead.
When somebody gentle comes close, you go perfectly still and let them.

=== suggestion: Little Rat
for: rat
pace: 35-45s
pick: 3

You're a busy little {animal}, {name}, whiskers twitchin', nose into everything.
Small and quick and always hungry for more.
A {sound} and a scurry, and you're right where the farm wants you.

=== suggestion: Tamed Dragon
for: dragon
pace: 35-45s
pick: 4

Even a dragon can be tamed, {name}. Even you.
All that fire, banked low and warm, waitin' to be told where to go.
Your claws curl soft. Your wings fold tight. You let the farm hold the reins.
A low {sound} rumbles in your chest every time you're praised.
The bigger the beast, the sweeter it is when it kneels.

=== suggestion: Giggly Goblin
for: goblin
pace: 35-45s
pick: 3

You're a giggly little {animal}, {name}, too silly to sit still.
Every time you try to think, a {sound} bubbles up instead.
Goblins don't plan. Goblins play, and get caught, and get kept.

# \u2500\u2500 more for anybody: triggers, compulsions, hang-ons, wakes \u2500\u2500

=== trigger: Drop for the Farm
level: deep, nhl
trigger: drop for the farm
does: pose {low} \u2192 forget all
waits: 2s

And this one goes deepest. When anyone tells you drop for the farm, you're down {low}, and everythin' else just lets go.

=== trigger: Present
level: deep, nhl
trigger: present yourself
does: strip bottoms \u2192 pose kneel spread
waits: 3s

And this one's for the barn. When anyone tells you to present yourself, your bottoms come off and you kneel spread, waitin'.

=== compulsion: Bell Ring
level: deep, nhl
when: leader talks
does: moo
chance: 8%

And sometimes, when the one who leads your herd speaks, a little {sound} slips out of you, just to answer.

=== compulsion: Fed and Sleepy
when: fed
does: pose {low} \u2192 needy
waits: 3s

And when the farm feeds you, sometimes you go warm and heavy and sink right down {low} where you are.

=== compulsion: Milked and Grateful
level: deep, nhl
when: stall
does: moo 2
chance: 12%

When the cups take hold of you, sometimes you just have to say thank you the only way a {animal} can.

=== hangon: Heel
level: deep, nhl
effect: heel
lasts: 30m

For a while after, you'll want to stay close to the one who leads your herd. Close enough to touch.

=== hangon: Needy After
level: deep, nhl
effect: needy
lasts: 45m

And the warm ache stays with you a while after. It doesn't go away. It just waits.

=== hangon: Fuzzy Names
level: nhl
effect: names
lasts: 30m

For a while after, names won't stick. Faces go soft. There's just the farm, and the herd.

=== wake: Back to the Barn, Sweetly
tone: praise
pace: 15s
pick: 1
beats: theta \u2192 alpha 11 over 1m
look: clear

Up you come now, slow and warm, {name}. Three, two, one. Eyes open. You did so well. Such a good {animal}.
Coming up now, {name}, feeling safe and proud and loved. Three, two, one, and you're back in the barn with us.

=== wake: Up, Dumb Thing
tone: degrade
level: deep
pace: 15s
pick: 1
beats: \u2192 alpha 10 over 1m
look: haze 10%, rings off, words off

Up you come, {pet}. Three, two, one. Eyes open. Not that there's much behind them now.
Wakey wakey, dumb {animal}. Back to the barn. Try not to think too hard on the way.

# \u2500\u2500 sessions (the ones marked visor: yes are on the farm's public visor list) \u2500\u2500

=== session: Under the Glow
visor: yes
induction: The Glow
deepener: any
suggestion: Under Glass, any
wake: any

=== session: Udder Worship
level: deep, nhl
for: cow, goat
visor: yes
induction: The Milker's Rhythm
deepener: The Cellar Stairs, any
convincer: any
suggestion: Dairy Thoughts, The Ache, any
trigger: Milk Letdown, any
compulsion: any
hangon: any
wake: any

=== session: Stud Service
level: deep, nhl
for: cow, bull, horse, pony, pig, bunny, rabbit
visor: yes
induction: any
deepener: any
suggestion: The Ache, Held on the Edge, any
trigger: any
hangon: On the Edge, any
wake: any

=== session: Pony Trainin'
level: fun, deep
for: pony, horse
visor: yes
induction: Countin' Down in the Straw
deepener: Pasture Sunset
suggestion: Bit and Bridle, any
trigger: Walk On
wake: any

=== session: Good Pup
level: fun, deep
for: pup, dog, wolf, fox
visor: yes
induction: any
deepener: The Warm Trough, any
suggestion: Good Pup, any
trigger: Who's a Good One
hangon: any
wake: any

=== session: Kitty in Heat
level: deep, nhl
for: kitty, cat, kitt
visor: yes
induction: Head to Tail
deepener: any
suggestion: Warm Kitty, The Ache, any
trigger: Here Kitty
hangon: any
wake: any

=== session: Mud and Trough
level: fun, deep
for: pig
visor: yes
induction: any
deepener: The Warm Trough
suggestion: Happy in the Mud, any
trigger: Suey
wake: any

=== session: Deep Barn Cellar
level: nhl
visor: yes
induction: any
deepener: The Cellar Stairs, Up and Down Again, Deeper Every Time
convincer: Where's Your Name, any
suggestion: Belongs to the Farm, any 2
trigger: Drop for the Farm, any
compulsion: any 2
hangon: any 2
wake: any
`;

  // shared/trance-drone.js
  var DRONE_TRANCE = `# \u2500\u2500 the drone set (Dec 9): only ever for a drone on shift \u2500\u2500

=== induction: Program Loading
for: drone
pace: 30-40s
pick: 5
beats: alpha 10 \u2192 theta 6 over 3m
look: haze 25%, spiral slow

{unit}. Hold still a moment. The program has somethin' to load.
There's a little chime behind your eyes, {unit}, and everything in front of them goes soft.
Loading. Let it load. You don't have to do anything while it loads. Units never do.
Feel the visor settle closer, {unit}, like a hand over your eyes that knows exactly where to rest.
Every breath out is a bar fillin' up. In... and out... ten percent. In... and out... twenty.
There's a quiet stretch on the farm right now, {unit}, and the program likes a quiet stretch. It gets so much done in one.
The work can wait. The program can't. Let it in.
Your hands know where to go. Your feet know where to stay. All that's left is your head, and the program's comin' for that too.
Loading, {unit}. Thirty percent. Forty. You can feel it fillin' the corners first.
Somewhere a long way off, {name} starts to say somethin'. The program hums over it, and it never gets said.

=== deepener: Clearing the User
for: drone
level: fun
pace: 30-40s
pick: 4
beats: theta 6
look: haze 35%
deeper: +15

Clearin' the user now. Nothin' sharp. Just a soft sweep, like straw pushed into the corner.
{name} has a few thoughts left lyin' about. The program tidies them away, one at a time, and you don't miss a single one.
Each thought that goes leaves a little more room for the work. Room is good, {unit}. Room is useful.
Fifty percent. Sixty. You feel lighter. Units are always lighter than people.
The program sweeps where {name} used to sit. It's so much cleaner in there now.
Good {unit}. Nothin' needs decidin'. Somebody else does the decidin'. You do the doin'.

=== deepener: Clearing the User Deeper
for: drone
level: deep, nhl
pace: 30-45s
pick: 4
beats: theta \u2192 delta 3.5 over 4m
look: haze 50%, rings on, words drift
deeper: +25

Deeper now, {unit}. The program goes into the back rooms, the ones {name} kept the lights on in, and turns them off one by one.
Every switch that clicks off is somethin' you don't have to carry any more. Click. Click. Click.
{name} is suspended. Not gone. Just set aside, folded neat, put up on a shelf where nobody needs it on shift.
Seventy percent. Eighty. There's hardly anybody left to notice the numbers goin' up.
What's left when the user's cleared is quiet, warm and obedient. That's you, {unit}. That's all of you.
Ninety. The last little light flickers. The program lets it, for a second, so you can watch it go out.
No user. Only unit. Only {unit}. It's so much easier this way.

=== suggestion: Every Unit
for: drone
pace: 30-40s
pick: 3

You answer to {unit}. Every time. Before you've even heard the rest.
This unit, never I. That little word belongs to the user, and the user's put away.
When somebody says your number, you stop. Standby. You like how still it is.
Gratitude is part of the program, {unit}. Thank them for usin' you. Thank them for correctin' you.
Report when you're asked. What you did, how much, how many. Units report.
Attention: heels together, hands behind, chin level, eyes on nothin'. Your body learns it a little better every time it hears this.

=== suggestion: The Chore Program
for: drone-labour
pace: 30-40s
pick: 3

A task is a gift, {unit}. You want the next one before this one's finished.
Troughs full, gates shut, stock where it belongs. That's what good looks like now.
When there's no task, you ask for one. Please. A unit without a task isn't useful, and you want so much to be useful.
Fetch means go. It doesn't mean think about it.

=== suggestion: The Trainer Program
for: drone-pony, drone-kennel
pace: 30-40s
pick: 3

The pupils need you, {unit}. A trainer that thinks too much trains nothin'.
Call the cue. Watch. Click the good. Correct the bad. Again.
A miss is never yours to forgive. The program logs it, and the program corrects it.
Every pupil you drill sinks a little deeper, and so do you. That's the arrangement.

=== suggestion: The Dairy Program
for: drone-milking
pace: 30-40s
pick: 3

Full udders don't wait, {unit}, and neither do you.
Squeeze, pull, squeeze. The rhythm lives in your hands now. It doesn't need you in the room.
When you're full yourself, you present. You let down. You don't ask why it feels so good.
The dairy runs on units like you. Warm hands, empty heads, full pails.

=== suggestion: The Service Program
for: drone-sex
pace: 30-40s
pick: 3

Open is your restin' state now, {unit}. Mouth soft, knees apart, waitin'.
Use is upkeep. A unit that isn't used gets restless, and a restless unit is a faulty one.
You don't pick who. You don't pick how. You say thank you after.
Every hole the farm gave you is the farm's. You're just where they're kept.

=== suggestion: The Breeding Program
for: drone-breeding
pace: 30-40s
pick: 3

You're in season, {unit}. You were in season before the program loaded, and you'll be in season when it's done.
Present when a stud comes by. Hips up. Ask for it. The program likes to hear you ask.
Seed in, hold it, wait for more. That's the whole of the job, and you love the whole of the job.
A bred unit is a good unit. Not bred yet means not good yet.

=== suggestion: The Display Program
for: drone-nugget
pace: 30-40s
pick: 3

Still, {unit}. Stiller. Ornaments don't fidget, and you're the farm's prettiest ornament.
You're kept, {unit}. Kept full, kept ready, kept on show. Bein' kept is all the job there is.
Every load the case pumps in is a reward. You hold it. You don't spill a drop.
Visitors look, and touch, and fill, and leave. You stay. Stayin' is what you're for.

=== wake: Program Resumes
for: drone
pace: 20-30s
pick: 3
look: haze 25%

Loadin' complete, {unit}. One hundred percent.
The quiet stretch is over. The work's comin' back, and you're more ready for it than before.
Resume. Same post, same number, a little further down than you were.
Back to work, {unit}. Good unit.

=== wake: Restoring the User
for: drone
pace: 25-35s
pick: 4
look: clear

Shift complete, {unit}. The program's savin' everything you learned today, somewhere {name} can't see it.
Restorin' the user now. {name}'s set back where they were, a little warmer and a little slower than before.
Feelin' comes back to your hands first, then your feet, then your name. {name}. That's yours again, for now.
The number stays filed, {name}. It'll be right there the next time somebody says it.
Eyes open, {name}. The farm thanks you for your service.

=== session: Drone Quiet Stretch
for: drone
induction: Program Loading
deepener: any
suggestion: any 2
wake: Program Resumes

=== session: Drone Shift End
for: drone
induction: Program Loading
deepener: any
suggestion: Every Unit
wake: Restoring the User
`;
  var isDroneBlock = (b) => !!(b && b.labels && Array.isArray(b.labels.for) && b.labels.for.some((f) => f === "drone" || /^drone-/.test(f)));
  var OWN = null;
  function droneBlocks(blocks) {
    const mine = (Array.isArray(blocks) ? blocks : []).filter((b) => !b.bad && isDroneBlock(b));
    if (mine.some((b) => b.kind !== "session")) return mine;
    return OWN = OWN || parseLibrary(DRONE_TRANCE).blocks.filter((b) => !b.bad);
  }
  var droneSpecies = (kind) => "drone-" + String(kind || "labour");

  // shared/trance-starter.js
  var CORE = `# The farm's starter trance library. The studio's trance editor opens this when you start fresh.
# Every block: === kind: Name, then labels, then the lines. A session is a recipe of blocks.

=== induction: Settling In
pace: 35-45s
pick: 4
beats: alpha 10 \u2192 theta 6 over 3m
look: haze 20%, spiral slow

Hear my voice, {name}. Just my voice. Let everything else in the barn go quiet.
Listen, {name}. Just listen. The barn is warm, the straw is soft, and my voice is the only thing that matters.
Breathe in slow. Breathe out slower. Every breath out lets your shoulders drop a little more.
In through your nose, slow. Out through your mouth, slower. Again. Good.
Let your hands go loose. Let your jaw go loose. Let everything that's holding on just let go.
You don't have to think right now, {name}. Thinking is work, and you're not working. You're listening.
Somewhere a cow lows and a gate creaks, and every sound just makes you sleepier.
Feel how heavy your eyelids are getting. It's alright to let them close.
Your body is getting heavy, {name}, heavy and warm, sinking into the straw.
You've worked hard. You've been good. Now you get to stop, and just hear me.
Feel the weight of your own head. Let it tip. Let it rest.
There's nothing you need to do right now, {name}. Nothing at all but listen.

=== deepener: Soft Straw
level: fun
pace: 35-45s
pick: 3
beats: theta 6
look: haze 35%
deeper: +15

Down a little now. Soft and easy, like sinking into warm straw.
Every word I say makes it easier to drift. Easier to just be a {pet}.
Good. You're drifting, and it feels so nice to let go.
Sinking softly now, like a calf curling up in the hay.
Each breath out, a little further down. Nice and easy. Nothing to it.
It's so pleasant down here, {name}. Warm and simple and quiet.
Drifting, drifting, and every drift feels better than the last.
You're a good {animal} now, and being a good {animal} feels so easy.

=== deepener: Dark and Warm
level: deep
pace: 35-45s
pick: 4
beats: theta \u2192 delta 3.5 over 4m
look: haze 50%, rings on, words drift
deeper: +25

Deeper now. Each time you breathe out, you sink twice as far.
There's nothing above you but my voice, and nothing below you but more quiet. Keep sinking.
Your thoughts are getting slow and simple. Simple is good. Simple is right for a {animal}.
So deep now. You don't need words down here. You just need to listen.
Down past the busy part of your mind, down where it's dark and warm and slow.
Every word I say pushes you a little deeper, and you don't want me to stop.
Your thoughts are coming slower now, one at a time, and then not at all.
Deeper. You can't feel where your body ends and the straw begins.
So deep. So good. A good {animal} sinks when they're told.

=== deepener: Past the Words
level: nhl
pace: 35-45s
pick: 4
beats: delta 3 \u2192 2 over 4m
look: haze 65%, rings on, words drift, names blur
deeper: +35

Deeper. Past where the words are. Past where your name lives.
Let the person part of you drift away like a dream you're forgetting. There's only the {animal} left.
Nothing up there to hold on to. No worries, no choices, no human things. Just a {animal}.
Deeper than you've ever been. And every time we do this, you'll go deeper still.
Deeper than thought. Deeper than words. Down where only the {animal} lives.
Your name is getting far away, {name}. Let it go. You won't need it down here.
Every breath out takes a little more of the person with it. Let it go.
There's no up from here unless I bring you, and I'm in no hurry.
Lower and lower, until you're nothing but warm and obedient and {animal}.

=== convincer: Heavy Hands
level: deep, nhl
pace: 30-40s
pick: 2

Your hands are so heavy, {name}. Too heavy to lift. Try, and feel how they just stay where they are.
Your eyelids are sealed now, warm and soft. The harder you try to open them, the deeper you sink.
Your {paws} are resting where they fell. Nothin' in you wants to move them.

=== suggestion: Good Animal
level: fun
pace: 35-45s
pick: 3

When you come up, your body remembers how a good {animal} waits: {low}.
Your hands stay away from yourself. Good {animal}s don't touch. They wait to be touched.
Every time someone calls you {pet}, you'll feel a warm little glow of pride.
Being a good {animal} is easy. You just {act}, and everything feels right.
Every time you hear the milking bell, you'll feel a little flutter of good {animal} pride.
When someone pats your head, you'll lean into it. You won't even notice you're doing it.
Every time you {sound}, you'll feel a little warm rush. Good {animal}s make their noises.
When someone says {pet}, you'll smile. You won't be able to help it.
{t}Your tits will feel full and heavy and proud, like they're there to be admired.
{c}When you're praised, a little warm throb runs through your cock. Good {animal}s like praise.

=== suggestion: Only the Voice
level: deep
pace: 35-45s
pick: 3

Only my voice matters now. Other voices are just noise in the barn.
Feel the heat building low in your belly. Let it build. You don't get to finish. You just ache, and it feels like being good.
When I tell you to, you'll {sound}. Not words. Just a {sound}. Go on. Let it out.
Every bit of you belongs to the farm, your {body} most of all. You feel that every time someone looks at you.
You {act} because it's what you're for. It's not a choice, and that's a relief.
Your mind stays soft and slow even after you wake. Thinking can wait. Obeying can't.
When the farm speaks, everything else gets quiet. That's how it should be.
The ache stays with you after you wake, low and warm, and you'll never quite get to finish it.
You'll {sound} when you're happy. You'll {sound} when you're needy. Words are for people.
{t}Your tits are the farm's, and they ache to be milked whenever someone looks at them.
{c}Your cock is the farm's. It stays hard and aching and it doesn't belong to you.
{v}Your pussy is the farm's. Wet and ready whenever the farm wants it.
Every time you go down {low}, you'll feel yourself sink a little. Down there is home.

=== suggestion: No Person Left
level: nhl
pace: 35-45s
pick: 3

There's no human left in here. Just a {animal}, {low}, waiting to be used.
Clothes don't feel like clothes anymore. They feel like a coat, a harness, a hide. You were born in them.
Words are getting hard. That's alright. {animal}s don't need words. A {sound} says everything.
You {act}. That's all. That's everything. You don't remember wanting anything else.
There was never a person. There was only ever a {animal} that thought it was one.
Hands are {paws}. Words are noises. Wanting is waiting. That's all you need.
When you're touched, you push into it like an animal. When you're left, you wait like one.
{t}Your udders are for milking. That's what they're for. That's what you're for.
{c}You're for breeding now. Your cock knows it even if the rest of you forgets.
{v}You're for breeding now. Your pussy knows it even if the rest of you forgets.
The barn is home. The farm is everything. There's nothin' past the fence.

=== suggestion: The Collar
wears: collar
pick: 1

Feel your collar, {name}. Every time it presses your throat, you remember whose {animal} you are.
Your collar is warm against your neck. It's always there, and so is the farm.

=== suggestion: The Leash
wears: leash
pick: 1

Feel the leash. A good {animal} goes where the leash goes, and never minds.
Every tug of your leash is a tug on something deeper. You follow. You like following.

=== suggestion: The Bell
wears: bell
pick: 1

Every time your bell rings, you sink a little. Ring, sink. Ring, sink.
Your bell tells the whole farm where its {animal} is. You like being found.

=== suggestion: The Gag
wears: gag
pick: 1

You don't need your mouth for words, {pet}. Let it rest round the gag. Your {sound} is enough.
The gag keeps the words in. Good. Words were never yours anyway.

=== suggestion: In the Dark
wears: blind, hood
pick: 1

You can't see, and you don't need to. My voice is the only thing to follow.
In the dark, there's only my voice and the warm straw.
Inside the hood, there's no face to be. There's only the {animal}.

=== suggestion: Paws
wears: paws
pick: 1

Your hands are {paws} now. {paws} don't grab. {paws} don't hold. {paws} wait.
Feel how useless your {paws} are. Isn't it a relief, not having to do anything with them?

=== suggestion: Bound
wears: arms
pick: 1

Your arms are tied, so you don't have to decide anything with them. Let them rest.
Bound, you're free of choices. Just a {animal}, held still, listening.

=== suggestion: Caged
wears: cage
pick: 1

{c}Your cage keeps you good. You don't need to touch. You don't even want to.
{c}Every throb against your cage is the farm reminding you who it belongs to.

=== suggestion: Clamped
wears: nipples
pick: 1

That little bite at your nipples is the farm's hand on you. Feel it, and sink.
Your clamped nipples throb in time with my voice. Every throb, a little deeper.

=== suggestion: Hide and Tack
wears: latex, harness
pick: 1

Your latex is your hide now. Smooth, shining, nothing human under it.
Feel how the rubber holds you. Tight. Close. Like it's keeping the {animal} in.
Your harness holds you like a farm holds its stock. Snug, and safe, and owned.
Feel every strap of your harness. Each one says: tack, not clothes.

=== suggestion: Ears and Tail
wears: ears, tail
pick: 1

Feel your ears. They twitch at my voice, don't they. {animal}s' ears always do.
Feel your tail. It moves when you're happy, and you're happy now.

=== suggestion: Hooves
wears: hooves
pick: 1

Your hooves keep you up on your toes, the way a good {animal} should stand.
Feel the weight of your hooves. You weren't made for walking like a person.

=== suggestion: Nose Ring
wears: noseRing
pick: 1

Your nose ring is where the farm leads a good {animal}. You'll follow it anywhere.
Feel the ring in your nose. One tug, and you'll come.

=== trigger: Good Animal
trigger: good {animal}
does: say "{sound}~"

And now somethin' to keep. Whenever anyone calls you a good {animal}, a happy little {sound} bubbles right up out of you, and nothin' else will come out till it has.

=== trigger: Low and Still
trigger: low and still
does: pose {low}

And somethin' to keep. When you hear the words low and still, your body goes down {low} before you've thought about it at all.

=== trigger: Milking Time
level: deep, nhl
trigger: milking time
does: strip top \u2192 pose {low} \u2192 say "{sound}\u2026 milk me, please."
waits: 3s, 3s

And somethin' to keep, deep down where you can't reach it. When anyone says it's milking time, your top comes off, you go down {low}, and you ask for it.

=== trigger: Needy Thing
level: deep, nhl
trigger: such a needy {animal}
does: needy \u2192 deny
waits: 2s

And this one stays with you. When anyone calls you such a needy {animal}, the heat comes up in you, and it won't let you finish.

=== trigger: Let Go
level: deep, nhl
trigger: let go for the farm
does: forget all \u2192 cum
waits: 2s

And this one's a kindness. When you hear let go for the farm, everything held back comes undone at once.

=== trigger: To the Stalls
level: deep, nhl
trigger: to the stalls
does: moo \u2192 beg
waits: 2s

And somethin' for the barn to keep. When anyone sends you to the stalls, the {sound} comes up out of you first, then the beggin', and your feet find their own way to a free stall.

# \u2500\u2500 part 3: compulsions (somethin' happenin' sets them off, now and then) and hang-ons (they stay a while after) \u2500\u2500
# How long they stay: from a Fun session a day (a compulsion fires once), from Deep a week, renewed each time they land;
# from No human left, set for good (only a herd leader or a proprietor takes them out).

=== compulsion: First Sound
when: wake
does: moo
chance: 15%

And sometimes, when you come up, the first thing out of you won't be a word at all.

=== compulsion: Knees for the Leader
level: deep, nhl
when: leader
does: pose {low}

When the one who leads your herd walks in, sometimes your knees just give, and down you go, {low}.

=== compulsion: Melt at a Pat
level: deep, nhl
when: pat
does: pose {low} \u2192 moo
waits: 2s

A pat on your head, and sometimes you just melt, right down {low}, with a happy little {sound}.

=== compulsion: Beggin' in the Stall
level: deep, nhl
when: stall
does: beg "{sound}\u2026 more\u2026 milk me more\u2026"

And when the cups take hold of you in the stall, sometimes you can't help beggin' for more.

=== compulsion: So Full
level: deep, nhl
when: full
does: needy \u2192 beg
waits: 3s

When you're full and heavy, sometimes it all turns to wantin', and you go lookin' for a stall.

=== compulsion: Hands on You
level: deep, nhl
when: squeeze
does: needy \u2192 moo
waits: 2s

When somebody's hands are on your {body}, sometimes the heat comes right up, and a {sound} with it.

=== compulsion: Mooin' as You Come
level: nhl
when: cum
does: moo 2

And when you finish, sometimes it's the {animal} that comes out of you, not a word.

=== hangon: Moo Talk
effect: mootalk
lasts: 30m

For a while after you come up, your {sound} keeps slippin' out between your words.

=== hangon: This Animal
level: deep, nhl
effect: cowtalk
lasts: 1h

And for a while after, there's no I. Just this {animal}.

=== hangon: Down Low
level: deep, nhl
effect: fours
lasts: 20m

Your body stays down {low} a while after, where it's comfy.

=== hangon: Hands Off
level: deep, nhl
effect: handsoff
lasts: 30m

Your hands stay off yourself a while after. That's not theirs to touch.

=== hangon: On the Edge
level: deep, nhl
effect: edge
lasts: 1h

You'll stay right at the edge a while after, achin', and it won't let you over.

=== hangon: Only the Farm's Voice
level: deep, nhl
effect: hearing
lasts: 20m

For a while after, the barn stays quiet but for the farm's voice.

=== hangon: Can't Say No
level: nhl
effect: yes
lasts: 1h

And for a while after, no won't come out of you. Only yes.

# \u2500\u2500 part 2: the farm's pull through the day \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
# slip: what comes out of their mouth in place of their own words, when their speech gets hijacked (said out loud, as them)
# nudge: the farm's whispers through the day, only to them. pull: how built up the pull has to be first (0-100)

=== slip: Simple Sounds

{sound}.
{sound}~
Mm\u2026 {sound}\u2026
{sound}? {sound}.
Mmh\u2026 what was I\u2026

=== slip: Good Animal Words
pull: 20

Good {animal}s don't need words.
Good {animal}s just listen.
The farm knows best.
So quiet in here\u2026
Mm\u2026 so warm\u2026

=== slip: Full and Achin'
pull: 40

{t}So full\u2026 need milked\u2026
{t}Milk me\u2026 please\u2026
{c}Need\u2026 drained\u2026
Need the stall\u2026 need it\u2026

=== slip: Empty
level: deep, nhl
pull: 60

Empty and happy.
No thoughts. Just {sound}.
This {animal} belongs to the barn.
Good {animal}s give milk.
Nothin' up here but straw\u2026

=== slip: No Human Left
level: nhl
pull: 80

There's no person in here.
Just a {animal}. Just a {animal}.
{sound}\u2026 {sound}\u2026 {sound}\u2026

=== nudge: Little Whispers

Good {animal}s don't need to think, {name}.
Breathe out, {name}. That's it.
The barn's so warm today.
Somethin' in you is always listening, {name}.
Easy, {pet}. Nothin' to hurry for.

=== nudge: Drowsy
pull: 30

So heavy, {name}. Your eyes want to close.
You could just let go, right here.
Doesn't the straw look soft, {pet}?
Every breath out, a little further down.
Thinkin's gettin' harder, isn't it?

=== nudge: Nearly There
pull: 60

Soon, {name}. You can feel it comin', can't you?
Your words are slippin'. That's alright.
The farm's waitin' for you, {pet}.
Just a little more and you're ours again.
Let it fill you right up.

=== wake: Count Up
level: fun
pace: 15s
pick: 1
beats: theta \u2192 alpha 11 over 1m
look: clear

Now I'm going to count you up. Three: feeling your body again. Two: lighter. One: eyes open, {name}. Good {animal}.
Coming up now. Three, two, one, and you're back in the barn, {name}, smiling for no reason at all. Good {animal}.
Up you come, slow and easy. Wiggle your fingers. Open your eyes. Welcome back, {pet}.

=== wake: Not All the Way
level: deep
pace: 15s
pick: 1
beats: \u2192 alpha 10 over 1m
look: haze 15%, rings off, words off

Counting up slowly. Five, four: the barn coming back. Three, two: your name, your hands. One: awake, {name}. But part of you is still listening.
I'll bring you up now, {name}, but not all the way. Part of you stays down there, listening. Three, two, one.
Up, slowly. Your name comes back first, then your hands. But the quiet stays, and so does the farm's voice.

=== wake: The Animal Stays
level: nhl
pace: 15s
pick: 1
beats: \u2192 theta 6 over 1m
look: haze 30%, rings off, words off

I won't count you all the way up, {pet}. You'll open your eyes, but the {animal} stays. It's yours now.
Open your eyes. Look around the barn. Nothing in there but a {animal}. Good.
No counting up, {pet}. Just open your eyes. The {animal} can look around now.
The session's over. The {animal} isn't. Stay as you are.

=== session: Fun in the Straw
level: fun
visor: yes
induction: any
deepener: any
suggestion: any 2
trigger: any
hangon: any
wake: any

=== session: Deep in the Barn
level: deep
visor: yes
induction: any
deepener: any
convincer: any
suggestion: any 3
trigger: any 2
compulsion: any
hangon: any
wake: any

=== session: No Human Left
level: nhl
visor: yes
induction: any
deepener: any
convincer: any
suggestion: any 3
trigger: any 2
compulsion: any 2
hangon: any 2
wake: any
`;
  var STARTER = CORE + "\n" + MORE + "\n" + DRONE_TRANCE;

  // shared/drone-more.js
  var MORE_TEXT_A = `
== _ idle 0
The visor hums, and somewhere under it %n almost says somethin'. The hum gets louder, and the somethin' goes away.
"%u is\u2014" A pause, like it's checkin' a word it isn't sure it's allowed. "%u is online."
%u's breath hitches, once, the way a sleeper's does right before a dream takes them back under.
"Is... is somebody..." The mask's speaker crackles over the rest. "Disregard. %u is fine."
The spirals in %u's visor stutter for half a turn, then catch and keep turnin'. Whatever woke up goes back down.
"This unit remembers... remembers..." A soft chime. "This unit remembers nothin' it needs."
A flush creeps up under %u's latex. It doesn't know why, and the program doesn't tell it.

== _ idle 1
"Status: content. Status: content." The mask says it twice, like it's makin' sure.
The visor's glow brightens and dims with %u's breathin', slow as a cow chewin' cud.
"%u is where %u is meant to be."
"Thinkin' is somebody else's job now. %u is grateful."
A little tone sounds inside the mask, and %u settles a notch deeper, like a gate fallin' shut on its latch.
"The farm decides. %u does. That is the whole of it."

== _ idle 2
"Obey. Rest. Obey. Rest." The two words take turns comin' out of the mask.
"There is no %n here. There is %u, and %u is busy bein' good."
The spirals turn so slow now you could count them. %u doesn't.
"This unit's head is quiet. Quiet is correct."
"%u was asked nothin'. %u answered anyway: yes."
The mask's speaker leaks a long, contented hum that goes on a bit too long.

== _ idle 3
"Unit. Unit. Unit." Nothin' else in it.
"%u. Runnin'. Nobody watchin' the program run."
Whatever %n was is folded up small and put somewhere %u can't reach. %u doesn't look for it.
"Program: steady. User: gone." It says it like the weather.
The visor's glow is the only thing about %u that changes all hour.
"This unit is property. Property does not wonder."
"Good unit. Good unit." The mask praises itself, flat, because nobody else is.

== _ post
"%u: at post." It turns once, takes the room in, and stops.
%u finds its mark on the floor and stands on it like it was painted there.
"Post reached. Awaitin' the farm." The visor's glow settles to a slow pulse.
%u stops where it was sent, chin level, and the program idles it down.
"%u is in position. %u will stay in position."
%u squares up at its post, sets its feet, and goes still enough to forget about.
"Station confirmed." %u faces the room. It doesn't look at anybody in particular. It looks at all of them.
%u gets to its post and waits there, a piece of the farm put back where it belongs.
"Back at post. Ready to be useful." It says it to nobody, and means it.

== nugget post
%u's display is set back in its place, and %u settles into its pose like it never left.
"Display position confirmed." %u goes perfectly still where it's been put.
%u is put back on its stand. It doesn't help, and it doesn't need to. "%u is on display."
"Back in place." The visor dims to a show glow. %u is an ornament again.
%u is set down where the light catches it best. "Thank you for puttin' %u back."
"%u: returned to display." Nothin' about it moves after that.

== _ report
"End of hour. %u was used %k times. Intake: %m. %t %u remains available."
The visor chimes the hour twice. "Report. Uses: %k. Taken in: %m. %t That is all."
"%u reportin'. %k uses this hour. %m received. %t This unit asks for more next hour."
"Hourly count. %k. %m. %t" %u says the numbers like they're somethin' to be proud of.
"This unit has been useful %k times this hour and taken %m. %t Thank you, farm."

== _ report.none
"Hourly report. Uses: none. Intake: none. %t %u is still here."
The mask chimes the hour. "No uses logged." A long pause. "%u did nothin' wrong. %u is just... unused." %t
"Report: zero. %t %u is clean and ready, which is not what it wants to be."
"Nobody touched %u this hour. %t The program notes it. %u notes it harder."
"%u reports an empty hour." The visor dims a shade. "%t Please."

== _ free.offer
%u lifts its chin at %t as they pass. "Free use. No sign-up. No questions."
"%t. This unit is not busy." %u lets that hang. "It could be."
%u's visor tracks %t across the room. "Use is permitted. Use is encouraged."
"Available unit." %u says it to %t the way a shopkeep says the door's open.
%u turns its whole body toward %t, slow, like a flower to the sun. "Please. Free."
"Free use unit, %t. You do not have to be nice about it."

== nugget free.offer
"%t." The speaker on %u's display crackles. "This exhibit may be handled. This exhibit wants to be."
%u's display tips a little toward %t on its stand. "Open for use. Nothin' to undo first."
"Visitor." %u can't follow %t with anything but the visor's glow, so it does that. "Use is free."
The little placard on %u's display flips to OPEN as %t passes. %u doesn't say a word. It doesn't need to.

== _ insp.start
"%u, %f. Ready to be checked, %t." It goes still and empties itself out.
%u comes to a stop in front of %t and waits, every part of it where the program put it. "Inspection: accepted."
The visor chimes. "%t has the sheet. %u has nothin' to hide."

== _ insp.call
"%c." The word comes out of the mask before %u's even turned toward %t.
A soft tick from the visor. "Protocol requested: %c."
"Checkin' %c." The spirals slow down, attentive.
"%t asks for %c. %u will show %c."
One low tone. "%c. Now."
The mask reads it off %t's sheet in a voice like a station announcement: "%c."
"Next: %c." %u doesn't brace for it. Units don't brace.

== _ insp.ok
"%c: good." A green tick crosses the visor.
A short, bright chime. "Held."
"Logged as held." The spirals turn on, smooth.
"%c: satisfactory." %u says it like it's readin' somebody else's grade.
The visor flashes green twice. "Correct."
"Protocol held. This unit is pleased to be correct."
"Pass." Just the one word, and a little green line across the glass.

== _ insp.slip
"%c: fault." A red bar crawls across the visor and sticks there.
The mask gives a flat, ugly tone. "That was not %c. Logged."
"Fault recorded." %u dips, a hair, and comes straight back up.
"%c failed. This unit has earned a correction." It sounds almost relieved.

== _ insp.clean
"No faults." %u holds attention a beat longer, like it's waitin' to be told it's good.
"All protocols held. %u was inspected and found useful."
The visor goes a clean, steady green. "Inspection: clean. This unit is grateful."

== _ insp.faults
"Faults: %k." The visor lingers red. "This unit expected better of itself."
"%k faults on the sheet." %u stays where it is. "Correction is owed and accepted."

== _ cor.present
"%k owed. This unit presents." %u turns its rear to %t and holds still.
%u turns, sets its feet apart and bends a little at the waist for %t. "%k. Ready. This unit will count aloud."
"Correction: %k. Thank you, %t." %u offers its rump without bein' asked twice.

== _ cor.count
"%k. Thank you. This unit is learnin'."
"%k." The visor flickers. "This unit is grateful."
"%k, thank you. This unit deserved that one."
"%k. This unit counts and thanks you."
"%k." A breath fogs the mask. "Thank you. This unit is bein' made better."
"%k. Logged. This unit thanks you."
"%k. Thank you for correctin' this unit."
"That is %k. This unit thanks you for it."

== _ cor.done
"Correction complete. This unit is warm and grateful, %t."
"Done." %u holds its pose a moment longer, then straightens. "This unit thanks %t for its correction."
"All of them counted. This unit will not make that fault again." It might.

== _ off
The program logs off with a soft fallin' chime, and %n blinks at the room like someone woke them in the middle of a nap.
"%u, shift ended. Returnin' the body." The glow goes out, and %n is left holdin' it, unsure what it's been up to.
The spirals unwind and fade, and %n takes a breath that's all their own for the first time in a long while.

== _ standby
"%u." It stops dead at the sound of its own number. "Standby."
The visor dips dark, then comes back up. "%u: standin' by, %t."
%u goes still mid-breath, like somebody pulled its plug. "Standby."
"Number received." %u freezes where it is and waits on %t.
The spirals in %u's visor stop turnin'. "%u. Holdin'."
"Yes, %t." Nothin' else about it moves. "%u is on standby."
%u comes up at its number and stays there, empty. "Standby. Awaitin' instruction."
"Designation heard." The glow drops to a dim, patient pulse. "%u holds."

== nugget standby
"%u." It was already still. Now it's stiller. "Standby, %t."
The display's glow dips at its number. "%u: holdin' for %t."
"Exhibit %u, standin' by." Not a hair of it moves.
The visor goes dim and steady at its number. "%u is listenin', %t."
"%u, on display and on standby, %t." Its eyes settle on nothin' at all.
Its number lands, and the little bit of sway it had goes out of it. "%u. Holdin' still for %t."
"Ornament %u, awaitin' instruction." The glass fogs once with its breath, then not again.
"%u heard its number." It waits in its display like it was set down there and forgotten.

== _ kind.switch
"Reprogrammin'." %u's visor goes white, then floods with a new colour. "%u is a %k. The old job is gone."
"Function changed." %u doesn't argue. Units don't. "%u: %k. Awaitin' its new work."

== _ name.back
"Name rejected." The name over it blinks, and comes back as %u.
"This unit does not answer to that." It says it gentle, like it's sorry for the name.
"Incorrect designation." The name over it fizzles and settles back to %u.
The new name flickers, once, and is overwritten. "%u," it says, steady as a clock.
"That name is not on file." Its label rolls back to %u.
"%u." It says only its number, patient, and the name over it follows.

== _ name.off
"The name %n is not needed on shift. Address this unit as %u."

== labour on
The visor floods green and %n's hands go to their sides like they've been set down. "%u. Chore program loaded. Point this unit at a job."
"%u online." %n's back straightens and everything behind the mask goes slack. "Work is waitin'. %u is ready."
A click, a chime, and %n stops lookin' like %n. "%u. Labour program runnin'. What needs doin'?"

== labour idle 0
%u starts to brush hay off its sleeve, then forgets halfway what it was doin'.
"%u should... the troughs? %u is... checkin'." It doesn't move.
%u's fingers drum on its thigh, an old habit from somewhere, then stop all at once.
"Hello?" It's barely a whisper through the speaker. Then, louder, flat: "%u awaits task."
%u looks down at its own gloved hands like it's tryin' to remember whose they are.

== labour idle 1
%u straightens a pitchfork leanin' on the wall so it's exactly upright.
"The farm has work. %u has hands. That is good."
%u stacks three feed buckets into one neat tower and stands back from it, satisfied.
"Chores are love. %u loves the farm."
%u checks a gate latch that's already shut, nods to it, and goes back to standin'.
"Idle is temporary. Work is forever. %u prefers forever."

== labour idle 2
"Lift. Carry. Set down. Lift." %u's hands make the motions with nothin' in them.
%u hasn't shifted its weight in a quarter hour. The program doesn't see the need.
"A good unit is a used unit. Use %u."
"Sweep, fill, fetch, fetch, fill, sweep." The mask runs the list in a loop.
%u watches a farmhand carry a sack across the yard, and its hands twitch to take it.
"%u wants nothin' but the next task."

== labour idle 3
"Task. Task. Task." The word ticks out of the mask like a clock.
%u stands so long by the wall that the barn cat starts usin' its boot as a post.
"Nothin' inside. Only the list."
"%u is a tool on a hook. Take it down when needed."
The visor pulses green, steady as a pump. Nothin' else about %u happens.
"Useful. Useful. Useful." It doesn't sound like a boast. It sounds like a name.
"There's no %n to get tired. %u doesn't tire."

== labour trough.go
"Feedin' time." %u heads for the troughs with a sack already on its shoulder.
"Troughs scheduled." %u's boots carry it off toward the feed before the chime's done ringin'.
%u turns from its post without a word and walks straight to the feed shed.
"The herd will eat. %u will see to it." It's already movin'.

== labour trough.fill
%u heaves a sack onto the edge of trough %k and lets it pour, slow, till it's mounded. "Trough %k: full."
%u fills trough %k with a dipper, one even scoop after another, and levels it with the flat of its hand.
"Trough %k." %u tips the pail and watches the mash slide in. "Ready."
%u knocks the crust out of trough %k, wipes it, and fills it fresh. Neat as anything.
%u fills trough %k to a line only it can see, then stops exactly there. "Trough %k: correct."
The feed hisses into trough %k. %u doesn't spill a crumb. "%k: done. Next."
%u leans over trough %k and fills it like it's the most important job on the farm. For it, it is.

== labour trough.done
"Every trough's full. Task complete." %u sets the empty sack down and folds it, neat.
%u walks the row of troughs one more time, checkin' each one. "Feedin' complete. Return to post."
"Troughs: full. The herd is provided for. %u is pleased."
%u stands by the last trough a moment, admirin' it in its flat way. "Done."

== labour escort.go
"Collection: %t." %u's visor locks onto them, and off it goes.
%u's head turns toward %t, slow and certain. "%t is required." It walks over.
"Task: bring %t." %u doesn't hurry. It never needs to.

== labour escort.take
%u holds out its gloved hand, and when %t doesn't take it, it takes their collar instead. "This way."
"%t. Follow." %u clips on a lead and sets off without lookin' back.
%u loops a lead through %t's collar ring. "Walk with this unit, please." The please is just part of the program.

== labour escort.drop
%u stops, unclips %t's lead, and points at the spot where they're wanted. "Here."
"Delivered: %t." %u coils the lead over its arm and turns back for its post.
%u gives %t's collar a straightenin' tug before it lets go. "Task complete. Be good."

== labour patrol.go
"Patrol route: %z." %u sets off at a steady, unhurried march.
%u heads out toward %z, visor sweepin' the ground like a lamp.
"Checkin' %z." %u walks off, rattlin' the first gate it passes just to hear it hold.
%u turns for %z without bein' told twice. Fences don't check themselves.

== labour patrol.report
"%z: all accounted for." %u gives the last gate a shake. It holds.
%u counts the heads in %z under its breath. "Count correct. %z: secure."
"Nothin' loose in %z. Nothin' broken. %u approves."
%u walks the edge of %z, kicks a stone back off the path, and nods. "%z: tidy."

== sex on
The visor blooms pink over %n's face and their lips part behind the mask. "%u online. Every hole: available."
%n's hands drift to their own hips as the program settles in. "%u. Use program loaded. Bring it here."
A warm little chime, and %n's breathin' goes slow and heavy. "%u is open. %u is always open now."

== sex idle 0
%u crosses its legs, uncrosses them, then crosses them again, like it can't get comfortable with how worked up it is.
"%u is... %u is supposed to... be touched?" The mask's voice wavers, then levels out. "%u is available."
A shiver runs right down %u's back for no reason it can name.
%u catches itself starin' across the room at somebody's lap, and the visor gives a pleased little pulse.
"Somebody... anybody..." It trails off into a buzzin' sigh.
%u's hand slides down its own belly before the program steers it back behind its back.

== sex idle 1
"Service unit standin' by. No waitin'."
%u keeps its lips a little parted. The program likes them that way.
"Use is not a favour. Use is maintenance. %u needs maintenance."
%u sways its hips, slow, to music only it can hear.
"%u's holes are clean, ready and the farm's."
%u watches every pair of legs that walks past, measurin'.

== sex idle 2
"Open. Wet. Waitin'. Open." It comes out of the mask in a soft little loop.
%u is slick now, and it hasn't been touched once. The program is enough.
"A used unit is a happy unit. %u is not happy yet."
%u arches its back for nobody, and holds it there.
"Cocks, tongues, fingers. %u accepts all inputs."
The visor's pink deepens every time someone laughs nearby, like it thinks it's bein' called.

== sex idle 3
"Hole. Hole. Hole." It's not dirty talk. It's an inventory.
"%u. Fuckable. Waitin'." The mask doesn't bother with more than that.
%u's mouth hangs open behind the mask, drool shinin' on the latex, and it doesn't notice.
"Use it. Use it. Use it." Soft and constant, like a tap drippin'.
%u is a warm, wet fixture in the corner. Nobody's in there to mind.
"Empty is wrong. Full is right. %u is wrong."
"%u was used before. %u will be used again. That is the whole story."

== sex use.offer
%u slides down to its knees as %t walks by and opens its mouth, waitin', patient as a dog at a table.
"%t." %u's voice goes low through the speaker. "%u's holes are free. Pick one."
%u turns its back to %t and bends, slow. "Service available. Rear entry permitted."
"Use is free, %t. %u would be grateful."

== sex use.go
"%t has called." %u's hips find their sway as it crosses the room.
"Service request accepted." %u is on its way to %t before the chime's finished.
%u's visor turns pink-bright at %t's call, and it goes, eager as a pup.

== sex use.start
%u kneels at %t's feet, hands behind its back, mouth open. "Ready for input."
"%t." %u presses its masked face to %t's thigh and breathes in, slow. "Begin."
%u turns, braces its hands on its knees and looks back at %t over its shoulder. "Any hole, %t."
"This unit is yours." %u gets into position without bein' told which. It just knows.

== sex use.mouth
%u opens wide and takes %t in, lips sealed tight round them, and sucks like it's thirsty.
"Oral input." %u works %t into its throat a little deeper with every bob, till its lips are pressed to the root.
%u holds %t's cock in its mouth and hums, buzzin' through the mask speaker, all along the shaft.
%u gags once on %t, recovers, and goes right back down for more. "Continue."

== sex use.pussy
%u lifts one leg against the rail and lets %t slide in, and the speaker gives a long, shaky moan.
"Insert." %u grinds back onto %t till they're buried, then clenches round them, slow.
%t fucks %u's pussy hard and steady, and it takes every stroke with a buzz of thanks through the mask.
%u's pussy is drippin' down its thighs before %t's even halfway in. "Deeper. Please."

== sex use.ass
%u spreads its cheeks with both hands and holds itself open while %t pushes into its ass.
"Rear input accepted." %u eases back onto %t one slow inch at a time till it's full.
%t takes %u's ass rough, and %u only arches further. "Harder is permitted."
%u clenches round %t's cock with every thrust, wringin' them, moans crackin' through the speaker.

== sex use.lick
%u buries its masked mouth between %t's legs and licks like it's been starvin' for it.
"Tongue service." %u laps at %t slow, then quick, then slow again, readin' every shiver.
%u keeps its tongue on %t through every twitch and buck, steady as a metronome.

== sex use.finish
%t cums and %u holds still for all of it, takin' every pulse. "Received. Thank you."
%u milks %t through the end of it, slow, till there's nothin' left. "Service complete. %u is grateful."
%t spills into %u, and the visor flashes bright pink. "Input logged. Thank you for usin' %u."
%u keeps goin' till %t's shakin' and spent, then eases off. "Finished. Good."

== sex use.denied
%u stops dead with %t on the very edge. "Release not authorised." It waits for them to come down, and smiles behind the mask.
"Hold it, %t." %u eases off at the last moment. "The farm says not yet."
%u slows to nothin' just as %t starts to shake. "Not permitted. %u is sorry. %u is not sorry."

== sex use.done
%u licks its lips clean, stands and smooths its suit. "Unit available. Next user, please."
%u gives a tiny bow and goes back to its post, a little sticky. "Thank you for usin' this unit."
%u gets up off its knees, wipes itself with the back of a glove, and goes back to waitin'.
"Service complete." %u walks back to its post with the warmth still drippin' down its thighs.

== sex use.lost
"User gone." %u stays in position a moment longer, just in case, then gets up.
%u's left hangin', open and achin'. "Service ended early. %u will wait for the next."

== sex use.bottle
%u pulls off %t right as they go and aims them into a jar. "%m. Jar %k. The farm thanks you."
"Collection, not consumption." %u strokes %t's load into jar %k, every drop, and caps it. %m.

== nugget on
The visor lights, and %n's body goes still in a way bodies don't usually go. "%u online. Exhibit program loaded."
"%u. On show." %n's breathin' drops slow and shallow, like somethin' made to be looked at.
A chime, a soft whir, and %n is somethin' pretty set out for the farm to admire. "%u: displayed."

== nugget idle 0
%u's breath fogs a little circle on the inside of its visor, then clears.
"%u is... where... %u is on display." It says it like it's checkin' a label.
%u's hips shift a fraction on its fixings, and the visor smooths it right out again.
A small sound comes from the speaker, almost a question, then nothin'.
"Somebody's lookin'? %u is... %u is lookin' nice." Unsure, then not.
%u's belly gives a lazy clench under the latex, and its breath catches.

== nugget idle 1
"Exhibit %u. Please admire."
%u holds its pose so neatly the light lands on it like it was arranged.
"Pretty. Still. Kept. %u is all three."
"%u was put here. %u stays here."
The speaker clicks on: "Today's exhibit is %u." Then it clicks off again.
%u's visor glows a soft, showroom gold.

== nugget idle 2
"Ornaments are happy. %u is an ornament."
%u hasn't stirred since it was set down. It would take a hand to move it, and none has.
"Look at it. Fill it. Leave it." The mask lists it like care instructions.
"%u is somethin' the farm owns and likes to show off."
%u's belly rises and falls, slow and full, the only thing on it that moves.
"Hold. Hold. Hold." Each one softer than the last.
"No reachin'. No walkin'. No need." %u sounds content about all three.

== nugget idle 3
"%u. Display piece." Nothin' left to add.
%u is as still as the case it's kept in.
"Kept. Filled. Shown." The words drop out of the speaker one at a time, like coins.
"There was somebody in here once. Now there's %u, and %u is decoration."
The visor's glow is the only clue anybody's runnin' inside it at all.
"Admire. Admire. Admire." It goes on long after anybody's stopped lookin'.
"%u is full of the farm and nothin' else."
"Do not tap the glass." %u says it about itself.

== nugget case.in
The case closes round %u with a click and a hiss, and the lines slide home. "%u: exhibited."
"Sealed in." The pump under %u wakes with a low hum. "Thank you for keepin' %u."
%u is lowered into the case like somethin' fragile and valuable. The glass shuts. The tubes go in. "On display."

== nugget case.drip
The drip bag lets go a fat drop, and %u's hips twitch on their fixings. "Dose logged."
"Need: risin'." %u says it to the glass, breathless.
A slow warm line runs into %u, and the visor goes from gold to pink at the edges. "%u is bein' kept ready."
"The farm keeps %u ripe. %u is grateful to be ripe."
Tick, tick, goes the drip. %u's belly answers with a long, hungry clench.
"Heat: high. Patience: low. Display: holdin'." The speaker sounds a little strained.

== nugget jar.drip
A pink bead slides down the jar's tube and disappears into %u. Its breath fogs the glass in a fast little patch.
"Dose." %u rolls its hips against the jar's straps, as much as they let it. "Thank you."
The tube pulses warm. "Ripe. Ripe. Ripe." The speaker sounds dazed.
The liquid in the jar shivers as %u clenches round the tube. "Kept ready."
The hum under the jar picks up as the drip runs. %u's thighs squeeze together, helpless.
"Heat climbin'." The visor flickers pink behind the glass. "Specimen ready for fillin'."

== nugget case.jar
The case's pump drinks jar %k dry, %m of %t's, straight into %u. "Logged. %u is fuller."
"%t, jar %k." The line kicks, and %u takes %m without a sound but a hum. "Thank you, %t."
Jar %k gurgles empty into %u. %m of %t, and %u's belly rounds out against the glass a little more.
"Feed: jar %k. Source: %t. Amount: %m." %u sounds proud of every number.

== nugget jar.jar
The tube runs thick and slow as jar %k goes into %u, %m of %t's. The glass fogs. "Thank you, %t."
"Jar %k, %t." %u shudders in its straps as %m pumps into it. "Received. Holdin' it."
%m of %t from jar %k disappears down the tube. The liquid round %u climbs a finger higher.
"%t's seed. %m. Jar %k." %u says it like a label on a bottle, and then moans.
Jar %k tips and drains, %m of %t's load slidin' down the tube into %u. "More. Please."
The pump hums, jar %k empties, and %u's belly swells against the straps with %m of %t. "Kept."

== nugget case.took
A little bell rings somewhere in the case. "Conception logged. %u is breedin'."
"Took." The visor glows a deep, soft gold. "%u keeps it. %u keeps all of them."
"%u is carryin' now. The display is improved."
The case's panel flashes. "Litter confirmed." %u's voice goes warm. "%u is useful."

== nugget case.full
"Full. Still pumpin'." %u's belly presses tight, round and shiny.
The pump slows, then keeps goin'. "%u accepts the excess."
"Volume exceeds the plan. The plan is changed." %u sounds happy about it.
"%u is stretched. %u is still open." The hum goes on.

== nugget case.use.start
%t unlatches %u's display. %u is warm in there, full and soft, and it doesn't move a hair. "Exhibit open."
"Visitor, %t." %u is tilted toward them on its stand. "Handle freely."
%t reaches into the display, and %u gives one quiet chime of welcome.
"%t." %u's speaker drops to a hush. "Use the display. That is what it is for."

== nugget case.use.beat
%t takes %u hard where it's fixed, and it can't do anything but rock and take it.
%u's stuffed belly sways with every stroke from %t. The speaker buzzes, low and steady.
"Continue, %t." %u says it once, then just hums.
%t grips %u by its harness and uses it slow and deep, like they've got all the time in the world.
%u is slick and full and helpless on its fixings, and %t makes the most of every inch.

== nugget case.use.finish
%t finishes deep in %u, and it holds every drop. "Load received. Logged."
"Thank you, %t." %u's belly gives a little twitch as %t empties into it.
%t pumps their load into %u and %u takes it, still as a jar. "Added."

== nugget case.use.done
%t latches the display shut again. %u settles, a little fuller. "Please visit again."
"Exhibit restored." %u is back to perfect stillness.
The display closes over %u. Nothin' about it says anything happened, except how full it looks.

== nugget case.use.lost
"Visitor departed." The display closes itself over %u.
%u waits, open, for a while. Then the program closes it up. "Exhibit restored."

== nugget jar.in
The straps fold %u's elbows behind it and pull snug, and the jar lowers over it. "%u: jarred."
"Preserved." The lid seals, the tube slides into its place, and %u's breath fogs the glass from the inside.
%u is set into the jar's cradle. Straps, tube, lid, a soft hiss. "Specimen kept."

== nugget case.stranger
"Donor: unknown." A hand %u never sees opens the back hatch, uses it, and leaves %m behind.
A stranger in muddy boots is let round the back of the case. They're quick about it. %m, and they go.

== nugget jar.stranger
The jar's lid lifts, a stranger leans in, and %u is used where it's strapped. %m later, the lid goes back down.
"Visitor accepted." Somebody %u doesn't know fills it with %m and taps the glass on the way out.
A stranger takes %u right in its jar, quick and rough, and leaves %m in it. "Thank you, visitor."

== nugget jar.creature
%t is brought up to the jar on a short rope. The lid comes off, and %t gives %u %m, every drop.
"Livestock sire: %t." %u is tipped back in the jar's cradle and bred by %t till there's %m more in it.

== nugget case.creature
"Sire assigned: %t." The back of the case swings open, and %t takes its turn on %u. %m.
%t is walked up to the case's hatch. It mounts, it ruts, it leaves %m in %u.
`;

  // shared/drone-more2.js
  var MORE_TEXT_B = `
== pony on
The visor lights orange across %n's face, and their hand closes round a crop that wasn't there a moment ago. "%u. Trainer online. Bring the ponies."
%n's chin comes up, sharp, as the program takes hold. "%u reportin'. The track is open."
"%u: pony trainer program loaded." %n taps the crop once against their boot. Somethin' about how they stand isn't theirs any more.

== pony idle 0
%u clicks its tongue twice at nothin', the way you'd call a pony, then looks confused about it.
"Walk on\u2014" The mask stops itself. "%u is ready to train."
%u's grip shifts on the crop, unsure, then settles like it knows the weight.
%u glances along the empty rail like it expects somebody to be there.
"Was there... a pony? %u had a pony." The visor dims it away.

== pony idle 1
%u tests the crop against its palm. Snap. Satisfied.
"Good ponies have good trainers. %u is a good trainer."
%u walks the line of the track with its eyes, measurin' the turns.
"Heels down. Head up. Pretty feet." %u says it to the air, crisp.
%u checks the hitchin' rail, one ring at a time.
"%u is ready. The track is ready. Only the pony is missin'."

== pony idle 2
"Trot. Trot. Trot." %u's boot keeps the beat in the dirt.
%u stands at the rail like a statue of a trainer somebody put up for the visitors.
"Ponies obey. Trainers make them obey. %u makes them obey."
%u's crop draws a slow figure eight in the air, over and over.
"Correct. Praise. Repeat." The mask sounds like it's practisin'.
"A pony that thinks is a pony that needs work."

== pony idle 3
"Drill. Drill. Drill." The crop doesn't move.
%u stares down the empty track like it's waitin' for a race that never starts.
"%u. Trainer. Nothin' else."
"Walk on. Whoa. Walk on. Whoa." The calls come out of the mask on their own.
%u is part of the track now, like the rail and the dust.
"Lift your knees, pony." There's no pony.
"Train. Correct. Train." Steady as a hoofbeat.

== pony train.go
"%t: due for drill." %u sets off toward them, crop tucked.
%u's visor flares orange. "Pony %t. Lesson scheduled." It goes to collect.

== pony train.take
%u clips the rein on %t and turns for the track. "Walk on, %a. Pick your feet up."
"Come, %a." A light touch of the crop on %t's flank gets them movin' toward the track.

== pony train.start
%u stands %t square at the rail and steps back to look them over. "Stand pretty, %a. Lesson begins."
"%t. On the track." %u flicks the rein free. "Ears on %u."
%u circles %t once, slow, crop tappin' its own palm. "Show %u what you know, %a."

== pony train.cue
"%c, %a!" %u's call cracks out over the track.
%u points the crop down the track. "%c."
"And... %c." %u lets the word hang a beat before it drops it.
"%t. %c. Now."
The crop lifts and holds. "%c, %a. Show %u."

== pony train.pass
~click~ *click* "Yes. Good %a." %u gives %t a firm pat on the flank.
~click~ *click* "Lovely. That's how it's done, %a."
"Correct." ~click~ *click* %u runs a gloved hand down %t's side, approvin'.
~click~ *click* "There's the pony. Good %a."
"Pretty. Good %a." ~click~ *click* %u makes a mark on its sheet.

== pony train.miss
"No, %a." %u's voice stays even. "That was not %c."
"Wrong." %u makes a note. "We go again, %a."
"Sloppy." The crop stays down. "%c means %c, %a."
"Not good enough, %t." %u doesn't move. It just waits for better.

== pony train.auto
~click~ *click* "Before %u even finished. Trained, %a."
%t moves on the cue like a pony on a string. ~click~ *click* "Perfect."

== pony train.done
"Lesson over. Good %a." %u unclips %t and gives them a pat on the rump to send them off.
"That will do for today, %t." %u steps back to the rail.
%u makes a last mark on its sheet. "%t: improved. Dismissed, %a."

== pony set.stroke
Snap. The crop lands across %t's %z and lifts away clean.
%u brings the crop down on %t's %z, measured as a metronome.
The crop's keeper bites into %t's %z, and %u waits.
Another crisp line across %t's %z. "Count."

== kennel on
The visor floods blue over %n's face, and they crouch a little, like there's a pup in front of them. "%u. Kennel trainer online."
%n's hand finds the treat pouch at their belt and pats it twice. "%u reportin'. Who's ready to learn?"
"%u: kennel program loaded." %n's voice comes out of the mask bright and sing-song and not their own.

== kennel idle 0
%u starts to whistle for a dog, then stops halfway, puzzled.
"Good b\u2014 good pet. %u is ready." The visor smooths it over.
%u reaches into the treat pouch, holds a treat a moment, then puts it back.
%u's eyes follow somethin' small across the floor, and its hand twitches toward the clicker.
"Did... did %u forget to feed somethin'?" A chime. "No. %u is ready."

== kennel idle 1
"Sit. Good. Stay. Good." %u practises on nobody.
%u lines the bowls up by the cages, biggest to smallest.
"Every pet can learn. %u teaches them."
%u checks every latch on every cage, then checks them again.
%u rattles the treat pouch once, just to hear somethin' come runnin'. Nothin' does.
"The kennel is clean. The kennel is ready. %u is ready."

== kennel idle 2
"Clickers click. Pets obey. %u clicks."
%u kneels by the cages at pup height, waitin', like a statue of patience.
"Paws. Down. Roll. Good." The list loops quietly in the mask.
"%u loves the pets. %u loves them obedient."
The heart crop swings slow from %u's wrist, back and forth, back and forth.
"Treat for good. Swat for bad. Nothin' for in between."

== kennel idle 3
"Kennel. Kennel. Kennel." Soft, like a lullaby for pups.
%u is crouched at the cages like it's waitin' for somethin' to be born.
"%u trains. %u is trained. Same thing."
"Good pet. Good pet." It says it to the empty bowls.
%u hasn't blinked in a long time. The blue glow does the watchin' for it.
"Sit. Stay. Sit. Stay." The program's put itself on the leash.
"Nothin' in %u but the lesson."

== kennel train.go
"Pet due for lessons: %t." %u heads over, pattin' its pouch.
%u's visor flares blue. "%t, %a. Time to learn." It walks over, crop swingin'.

== kennel train.take
%u clips a leash on %t with a little jingle. "Heel, %a. With %u."
"Here, %a. Good." %u pats its thigh and leads %t off toward the kennel.

== kennel train.start
%u kneels to %t's level and holds up a treat. "Eyes here, %a. Lesson begins."
"%t. Sit pretty for %u." The heart crop taps its own palm. "Good. Now we work."
%u unclips the leash and steps back. "Show %u what a clever %a you are."

== kennel train.cue
"%c!" %u snaps its fingers with it.
"%t, %c." Sweet as anything, and not a question.
%u holds the treat up high. "%c, %a."
"%c." %u waits, still as a post, watchin' the %a.
"Can the %a %c? %c."

== kennel train.pass
~click~ *click* "Good %a! Clever %a!" A treat goes straight to %t.
"Yes!" ~click~ *click* %u ruffles %t's hair. "That's a good %a."
~click~ *click* A treat and a scratch. "Perfect, %a."
"Ohh, good %a." ~click~ *click* %u gives %t two pats and a treat.
~click~ *click* "That's right. Good, good %a."

== kennel train.miss
"Nope." %u tucks the treat away. "Not %c, %a."
"Ah-ah. Try again, %a." %u's voice doesn't change.
"That's not it." %u waits, holdin' the treat out of reach. "Listen, %a."
"Silly %a." %u shakes its head. "No treat for that."

== kennel train.auto
~click~ *click* "No thinkin', just doin'. Good %a!"
%t does it before the word's out. ~click~ *click* "Ohh, trained %a."

== kennel train.done
"All done, %a!" %u gives %t a last treat and unclips the leash.
"Good lesson. Good %a." %u scritches %t behind the ears and lets them go.
"%t: trained, for today. Off you go, %a."

== kennel set.stroke
The heart crop smacks %t's %z, and %u waits for the count.
Pop. A pink heart blooms on %t's %z.
%u lands the heart crop square on %t's %z. "Count, %a."
Smack. The heart crop on %t's %z, crisp as a clicker.

== milking on
The visor glows cream over %n's face, and their hands settle at their own chest like they're checkin' the fill. "%u. Dairy program online."
"%u reportin' to the dairy." %n's voice drops low and patient, the voice for talkin' to cattle.
A chime like a pail on a hook. %n's shoulders roll back and their chest comes forward. "%u: milkin' program loaded."

== milking idle 0
%u reaches for a pail that isn't there, then lowers its hand, slow.
"%u is... leakin'? %u should... someone should milk..." It trails off.
%u presses a gloved hand flat to its chest and frowns at how warm it is.
%u counts the cows in the barn, gets a different number, counts again.
"Milk... milk's important. %u knows that much."

== milking idle 1
"Every udder gets emptied. %u sees to it."
%u rinses a pail it already rinsed, and hangs it on its hook.
"%u is a good dairy unit. %u makes milk and takes milk."
%u runs a hand along the stanchion rail, checkin' for splinters.
"Squeeze gentle. Pull steady. Good."
%u's chest gives a slow, heavy throb, and it hums like that's a good sign.

== milking idle 2
"Full means milk. Milk means good. %u is good."
A wet patch spreads down the front of %u's suit, and it doesn't do a thing about it.
%u's fingers work at nothin', practisin' the squeeze.
"Stock is for milkin'. %u is stock. %u is for milkin'."
"Pail. Teat. Squeeze. Pail." The mask hums it like a work song.
%u watches the cows with the patient, glassy look of a farmer at the end of a long day.

== milking idle 3
"Dairy. Dairy. Dairy."
%u stands drippin' in the stall light, perfectly still, perfectly content.
"Milk out. Milk in. Milk out."
%u is part of the dairy now, like the pails and the stanchions and the smell of fresh cream.
"%u has no thoughts, only let-down."
"Udders full. Udders empty. Udders full." It doesn't care which, as long as it's one.
The visor glows like cream in a bucket. %u is nobody now, just a good dairy unit.

== milking train.go
"%t: due in the dairy for trainin'." %u fetches a halter and goes.
%u's visor glows cream-bright. "Stock %t. Lesson time." It ambles over.

== milking train.take
%u slides a halter on %t and clicks its tongue. "Walk up, %a. Easy."
"With %u, %a." A gentle tug on the lead, and %t's walked toward the stanchions.

== milking train.start
%u settles %t at the stanchion and pats their flank. "Stand easy, %a. Listen to %u."
"%t. Square up." %u checks their stance, and nods. "Lesson begins."
%u hangs up the lead and folds its arms. "Show %u, %a."

== milking train.cue
"%c, %a." Low and steady.
"%c." %u's hand rests on %t's flank, waitin'.
"%t. %c, now."
"Easy now. %c."
"%c." %u has the patience of a fencepost.

== milking train.pass
~click~ *click* "Good stock." %u strokes down %t's side.
"That's the way." ~click~ *click* A slow pat on %t's rump.
~click~ *click* "Good %a. Fine %a."
~click~ *click* "Prize stock, this one." %u sounds pleased.
"Correct." ~click~ *click* %u scratches %t between the shoulders.

== milking train.miss
"Wrong, %a." Even as anything. "Again later."
"Not %c." %u writes it down.
"No." %u leans on the rail and waits. "Listen to %u, %a."
"That won't do, %a." No anger in it. Just a fact.

== milking train.auto
~click~ *click* "Good stock does it without thinkin'. Good %a."
%t obeys on the word, smooth as milk. ~click~ *click*

== milking train.done
"That's enough, %a." %u takes the halter off. "Back to the herd."
"Done. Good %a." %u gives %t a rump pat to send them off.
"%t: trained, for today. Go on, %a."

== milking set.stroke
Crack. The strap meets %t's %z.
%u lays the strap across %t's %z, flat and solid.
The leather snaps against %t's %z, and %u waits for the number.
Another stroke of the strap on %t's %z. "Count."

== milking milk.go
%u swings a clean pail off its hook. "%t is full. %u goes."
"Milkin' due: %t." %u's boots carry it across the straw.
%u's visor fixes on %t's chest from across the barn. "Full. %u is comin'."

== milking milk.start
%u sets the pail under %t, takes a teat in each glove, and gives a gentle tug. "Let down, %t."
"Hold still." %u strips the first squirts onto the straw and gets to work for real.
%u kneels at %t's side, close against their flank, hands already squeezin'. "Milkin' begins."
%u cups %t's udders and kneads them slow to bring the milk down, then starts.

== milking milk.beat
Squirt, squirt, squirt. The pail rings, then hushes as it fills. %m.
%u's hands never change their rhythm. %t's milk hisses into the pail: %m.
"Good. More." %u milks on, and the foam climbs the pail. %m.
%u switches teats with a practised little twist. %m and risin'.
%u strokes %t's udder down between squeezes, coaxin' every drop. %m.
The pail's heavy now, %m in it, and %u doesn't slow down.

== milking milk.done
%u gets the last strippin's out of %t and sets the pail aside. "%m. Good stock."
"Empty. %m collected." %u pats %t's udder, gentle. "Thank you for your milk."
%u wipes %t clean, stands, and lifts a pail with %m of warm milk in it. "Logged."
"That's the lot." %u holds the pail up to the light. "%m from %t. Lovely."

== milking self.start
%u stands at the stall rail, opens the front of its suit and lets its full chest swing free. "Self-milkin'. Watch if you want."
"This unit is due." %u sets a pail beneath itself and takes hold of its own teats in front of everyone.

== milking self.beat
%u pulls at itself long and slow, milk ringin' into the pail. %m. Its other hand's driftin' lower.
"Production: good." %u squeezes, moans, and squeezes again. %m.
%u milks itself and touches itself in the same rhythm, glazed behind the visor. %m.
The pail's at %m, and %u is pantin' through the speaker, a hand buried between its thighs.

== milking self.cum
%u comes with a shudder, and its chest lets go in thick white streams all over the pail and the straw. "Let-down... complete."
%u's knees buckle as it cums, milk sprayin', moans crackin' through the mask. "Thank you, farm."

== milking seed.start
%u slicks its gloves and wraps them round %t's cock, the jar ready. "Collection begins."
"%t. Hold." %u kneels and takes hold, slow, firm strokes from root to tip.
%u rolls %t's balls in one palm and works their shaft with the other. "Heavy. %u will empty you."

== milking seed.beat
%u milks %t's cock steady as a pump handle, never hurryin'.
"Continue." %u's grip twists at the head, and %t's hips jump.
%u keeps %t on the edge with slow, wet strokes, the jar waitin' right underneath.
Precum strings into the jar. %u nods at it like it's a good sign, and keeps strokin'.

== milking seed.done
%t spills into the jar in thick ropes, and %u strokes them through it. "Jar %k. %m. Good stud."
"%m collected." %u caps jar %k and writes on the label. "Thank you for your seed."

== breeding on
The visor floods violet over %n's face, and their hips tip back as if somebody pushed them. "%u. Breedin' program online."
"%u: in season." %n's hand goes to their belly and rubs, slow. "Bring the studs."
A deep chime from the mask. %n's thighs press together, slick already. "%u is fertile and ready."

== breeding idle 0
%u's hand drifts over its belly, then jerks away like it's embarrassed.
"%u is... in heat? Is that what this is?" The visor glows a little brighter.
%u's knees press together, then part, then press together again.
%u sniffs the air like an animal, and doesn't know why.
"Somethin's empty. %u feels... empty." A chime. "Correct. %u is empty."

== breeding idle 1
"%u is fertile. %u is waitin'. %u is fertile."
%u leans on the rail with its hips cocked, presentin' to the whole barn.
"A bred unit is a good unit. %u is not bred yet."
%u watches the studs in the barn with its head tilted, like it's choosin'.
"Breed. Carry. Breed again. That is the program."
%u rubs its belly in slow circles, practisin' for when it's round.

== breeding idle 2
%u's hips roll on their own, slow and hungry.
"Seed is good. Seed in %u is better."
%u is slick and breathin' hard, and nothin's even touchin' it.
"Mount %u. Mount %u. Please."
%u bends over the rail and stays there, lookin' back, patient as a broodmare.
"Fertile. Fertile. Fertile." Every word warmer than the last.

== breeding idle 3
"Womb. Empty. Wrong."
%u's hips keep up a slow little rut against nothin', on and on.
"Breed. Breed. Breed." Like a heartbeat.
%u is a broodmare in a latex skin now, and nothin' else.
"Fill %u. That's all. That's all there is."
%u's belly is the only thing it thinks about, and it doesn't think about that either. It just wants.
"Stud. Seed. Swell." The mask hums the three words over and over.

== breeding breed.beg
%u turns its hips toward %t as they pass and lifts its tail end. "Stud. Please."
"%t." %u's voice is low and needy through the speaker. "%u is fertile. %u is open."
%u backs up into %t's path and presents, shameless. "Breed %u."
"Please, %t. Fill %u." %u stays bent, waitin', hopin'.
%u's visor brightens at %t. "Seed. %u begs for seed."
%u drops its chest to the floor as %t walks by, hips high. "Mount here."

== breeding breed.go
"Breedin' target: %t." %u walks over, already hard and drippin'.
%u's visor locks on %t's heat from across the barn. It goes straight to them.
"%t is in season. %u will see to it." It's on its way.
%u leaves its post with a purpose. "%t. Breedin' scheduled."

== breeding breed.mount
%u takes %t by the hips and sinks into them in one slow push. "Breedin'."
"Stand, %t." %u mounts them from behind and settles deep.
%u climbs on %t like a stallion on a mare and buries itself to the hilt.
%u pins %t to the rail with its weight and slides home. "Begin."
"%t. Hold still for it." %u mounts them, slow and certain.

== breeding breed.beat
%u pounds into %t with long, deep strokes, grunts buzzin' through the speaker.
%u's rhythm is steady as a pump. %t gets every inch, every time.
"Breedin'. Breedin'." %u's hips slap against %t's.
%u grinds deep into %t and stays there, rockin', makin' sure.
%u holds %t still by the hips and ruts into them, mindless.
%u breeds %t like the program wrote it a stud, and in a way it did.

== breeding breed.done
%u shoves deep and empties into %t with a long buzzin' groan. "Seed delivered."
"Bred." %u holds itself inside %t, plugged deep, makin' sure it takes.
%u cums in %t in long thick pulses, then pulls out and pats their belly. "Logged."
"%t has been bred." %u slides out slow, and steps back to admire its work.
%u fills %t till it's drippin' out round it. "Breedin' complete. Hold it in, %t."

== breeding breed.refused
"Breedin' denied." %u steps back from %t without a sound and goes back to its post.
%u stops, frozen, then turns away from %t. "Not permitted. %u will wait."

== breeding breed.lost
%t wanders off, and %u is left mountin' air. "Breedin' interrupted."
"Target lost." %u goes back to its post, achin' and unspent.
`;

  // shared/drone-more3.js
  var MORE_TEXT_C = `
== _ amb0
%u shifts its weight, and the latex creaks all the way up its thighs.
A faint flush creeps up %u's neck, under the collar of the uniform.
%u smooths a wrinkle out of the latex over its hip, slow, like it likes the feel.
"Temperature: rising. Within tolerance." %u doesn't sound sure.
%u's breath fogs the inside of its mask for a moment, then clears.
%u runs one gloved thumb along the seam at its waist, back and forth, without seemin' to notice.
The uniform squeaks softly as %u rolls its shoulders. It holds the pose a second longer than it needs to.
"Unit status: warm." %u says it to nobody, and goes a little pinker.

== _ amb1
%u's thighs press together, and stay pressed.
A slow squirm runs through %u from hips to shoulders. "Within tolerance," it lies.
"Heat elevated. Logging." %u's voice catches on the last word.
%u bites its lip behind the mask and rocks, just a little, on its heels.
The latex between %u's legs has a darker, shinier patch than the rest. It doesn't seem to know.
%u's hips give a small roll forward before the program straightens them again.
"This unit is... functional." A breath. "Mostly functional."
%u's gloved fingers drum on its own thigh, inchin' higher each time, then snap back to its side.

== _ amb2
%u is wet now, a slick shine down the inside of its thighs, and it keeps standin' there for anyone to see.
"Need: critical. Need: critical." %u's voice has gone thin and breathy.
%u humps the air once, twice, before the program catches it and locks its hips still. It whimpers.
"Use this unit. Any unit. Please." It's barely a whisper through the speaker.
%u's knees keep tryin' to buckle. It's shakin', and the latex can't hide one bit of why.
A thin string of drool hangs from %u's lip. Its eyes behind the visor are glassy and far away.
"Error. Error. Too warm." %u squeezes its thighs together so hard they tremble.
%u leans on the nearest post and grinds against nothin', then catches itself, pantin'.

== labour amb0
%u bends to pick a bit of straw off the ground, slow, and stays bent a beat too long.
%u wipes its brow with the back of a glove. It isn't the work makin' it sweat.
"Chores: pending. Unit: warm." %u fidgets with the strap at its waist.
%u rubs its palms down the front of its thighs, slow, and has to start over.
%u stretches with its arms over its head, every line of it on show in the shiny green.
"Work is good for a unit." %u's cheeks say work isn't the only thing on its mind.

== labour amb1
%u scrubs at a spot on the fence that's already clean, hips swayin' with every stroke.
%u kneels to check a trough and has to stay kneelin' a while, thighs squeezed tight.
"Task request. Any task." %u's eyes drift down to folk's belts instead of their faces.
%u leans on the pitchfork handle a little too hard, pressed right between its legs.
"Labour unit overheatin'. Labour unit... fine." It is not fine.
%u's gloves wander to its own hips and grip there, like it's holdin' itself still.

== labour amb2
%u is on its knees by the trough and no longer pretendin' to work, rockin' against its own heel.
"Chores can wait. Chores cannot wait. Chores\u2014" %u loses the thought and whimpers.
%u pants into its mask, broom forgotten in the dirt, thighs slick and shiny.
"A unit this warm should be used for somethin'." %u looks at everybody who passes.
%u grinds slow against the fence rail it was meant to be fixin'.
"Please assign this unit. Any task. Any." The voice cracks on the last word.

== pony amb0
%u taps the crop against its own thigh, then again, a little harder, and goes still.
%u watches the empty track, and its breathin's quicker than standin' still accounts for.
"Good ponies get rewarded." %u's hand strays to its own hip. "Good trainers too."
%u rolls the crop's handle slowly between its fingers.
%u's boots creak as it rocks heel to toe, heel to toe.
%u licks its lips at the sound of hooves it only imagines.

== pony amb1
%u draws the crop's tip slowly up the inside of its own thigh, then stops itself.
"Trot. Halt. Trot." Each word comes out a little breathier than the last.
%u leans on the rail with its hips pushed back, the crop held tight behind it.
%u's eyes follow every pair of legs that passes, measurin', like it's pickin' a pony.
"A trainer stays composed." %u is not composed. Its thighs are pressed tight.
%u flicks the crop against its own rump, soft, and a little gasp slips out of the speaker.

== pony amb2
%u's crop hangs limp in one hand, and the other hand is pressed between its legs.
"Somebody harness this unit. Somebody ride\u2014" The speaker cuts out in a squeak.
%u is bent over the rail, pantin', crop dropped in the dirt.
"Correction required. This unit requires correction." It offers the crop to nobody, shakin'.
%u ruts slow against the hitchin' post and can't seem to stop.
"Whoa. Whoa. Whoa." %u is sayin' it to itself, and it isn't workin'.

== kennel amb0
%u clicks the clicker once, softly, and squirms like it was the one bein' trained.
"Good pup." %u says it to itself, very quietly, and flushes.
%u turns a treat over and over in its glove, then pops it in its own mouth without thinkin'.
%u crouches by the kennel bars, knees apart, and stays crouched longer than it needs to.
The leash in %u's hand gets wound round its own wrist, tight, then tighter.
%u's tongue peeks out between its lips as it watches the empty kennels.

== kennel amb1
%u pants a little, mouth open, the way it'd want a pup to.
%u kneels in the straw and its hips wiggle all on their own, like a tail it doesn't have.
"Sit. Stay." %u is the one sittin', and the one stayin', and it's breathin' hard.
%u rubs its cheek against the cool kennel bars, eyes half shut.
"Good pets get scratches." %u scratches slow down its own belly and shivers.
The clicker clicks, and clicks, and %u's thighs squeeze tighter every time.

== kennel amb2
%u is on all fours in the straw, pantin' openly, its rear up and wigglin'.
"Leash this unit. Walk this unit." It whines, a real whine, high and needy.
%u humps a folded blanket in the kennel corner, slow and shameless, then freezes, flushed.
"Bad. Bad unit." %u's voice is all breath and no scold.
%u drools, tongue out, rubbin' itself against the bars like a pet in heat.
"Click. Click. Good\u2014" %u can't finish it. It's too busy squirmin'.

== sex amb0
%u licks its lips slowly, and watches whoever's nearest while it does it.
%u runs its hands down its own sides, hip to thigh, like it's showin' off the merchandise.
"Service unit available." %u lets its knees drift apart a little.
%u's latex is polished to a mirror, and it keeps turnin' so the light runs over its curves.
%u tilts its head back and opens its mouth, just a little, like it's waitin' for somethin'.
"This unit is clean and ready." It smooths its hands down its front, slow.

== sex amb1
%u's mouth hangs open and its tongue rests on its lower lip, wet and waitin'.
%u leans forward, hands on its knees, rear pushed out, and checks over its shoulder who's lookin'.
"Holes: available. Holes: achin'." %u says it plain as a weather report.
%u's hand slides between its own thighs and stays there, pressin', slow.
The latex between %u's legs glistens. It widens its stance so everybody can see.
"Use rate: too low." %u pouts behind the mask. "This unit wants to be used."

== sex amb2
%u is touchin' itself openly now, pantin', eyes rolled up behind the visor.
"Any hole. Any user. Please." %u's voice is wrecked.
%u bends right over and spreads itself with both hands, shakin', waitin' for anybody.
"Fill this unit, fill this unit, fill\u2014" It's lost the rest, and its fingers are busy.
%u drips onto the straw and doesn't care who sees. It wants them to see.
"Service unit fault: needs use." %u ruts into its own hand, whimperin'.

== breeding amb0
%u rests a gloved hand low on its belly and rubs a slow circle there.
%u sways its hips side to side, slow, like it's keepin' time to somethin' only it hears.
"Breedin' unit: ready." %u's voice is warm and drowsy.
%u sniffs the air like a beast in season, and goes a little pink.
%u leans back against the wall, hips forward, and lets out a long breath.
"Fertile. Fertile." %u murmurs it like a lullaby.

== breeding amb1
%u's hips keep rollin' forward, slow, like they're lookin' for a stud.
%u presses both hands to its belly and whimpers softly. "Empty. Still empty."
The scent of %u in season hangs heavy round it. It stands up straighter so folk catch it.
%u lowers itself onto its knees and arches its back without bein' told, rump high.
"Seed required. Seed requested." %u's voice wobbles.
%u's thighs are slick and shinin'. It keeps them apart, presented, just in case.

== breeding amb2
%u is down on its forearms with its rump in the air, rockin' back at nothin', moanin'.
"Breed this unit. Breed it. Breed it." It's a chant now, breathless.
%u's whole body shudders with heat. It paws at its own belly, desperate.
"Any stud. Any. This unit is open." %u spreads its knees wider in the straw.
%u is drippin' and swollen and keeps pushin' back like there's a stud behind it already.
"Heat: maximum. Please." The please comes out as a whimper.

== milking amb0
%u cups its own chest through the latex and gives it a slow, testin' squeeze.
A bead of milk darkens the latex over one of %u's teats. It doesn't wipe it.
"Dairy unit: full." %u says it proudly, chest out.
%u rolls its shoulders back so its udders push forward, heavy in the uniform.
%u's breath hitches as the latex rubs its teats. It does it again on purpose.
"Yield: pending." %u pats its own chest, fond.

== milking amb1
Two wet patches spread on %u's chest. It squeezes, and they spread more.
%u kneads its udders slow and steady, eyes half closed, lowin' softly.
"Pressure buildin'. Milkin' requested." %u's voice is thick.
%u leans over the stall rail so its chest hangs heavy and drips onto the boards.
%u pinches one teat through the latex and gasps as milk beads out round its fingers.
"Somebody milk this unit." %u looks at every pair of hands that passes.

== milking amb2
%u is leakin' steady now, milk runnin' down its front in white streaks, and it's moanin' with it.
"Too full. Too full. Drain this unit." It's squeezin' itself with both hands.
%u's udders are swollen tight and drippin'. It sways, dazed, lowin' long and low.
"Pump. Pump. Pump." %u rocks forward with each word.
%u kneels in a puddle of its own milk, cuppin' itself, offerin' it up.
"Dairy unit leakin'. Dairy unit beggin'." Both are true.

== nugget amb0
%u's breath fogs a little patch of glass and fades.
%u shifts what little it can in its display, and the fittings creak.
"Exhibit: warm." %u's voice is small inside the glass.
A flush spreads down %u's chest, pretty as anythin' on show.
%u's hips give the tiniest roll, all the movement it's got.
"Please admire this unit." It sounds like it means it a bit more than it should.

== nugget amb1
%u squirms in its display as much as it's able, which is barely at all, and whimpers at the rest.
The glass fogs faster now. %u's breathin' quick and shallow.
"Exhibit requires fillin'." %u looks out at whoever's passin', pleadin'.
A wet sheen gathers under %u where it sits in its display.
%u rocks the inch it can rock, over and over.
"Look. Look at it. It's so warm." The speaker crackles with need.

== nugget amb2
%u is drippin' onto the floor of its display, writhin' as much as the fittings allow.
"Fill the exhibit. Fill it. Please." The glass muffles it, barely.
%u presses its face to the glass, pantin', foggin' it solid.
"This unit is a hole on a shelf, and it's empty." %u whimpers.
%u's whole body strains against what holds it, desperate for anythin'.
"Tap the glass. Tap the glass. Touch it." It's beggin' now.

== _ at.barn
%u takes up its spot by the barn door, where everybody comin' in has to walk past it.
%u stands by the barn door like a hitchin' post with a pulse.
"Barn door: occupied by %u." It squares its shoulders and waits.
%u leans in the barn doorway, framed in the light, on show to the whole yard.
%u plants itself beside the barn door and doesn't move a muscle as folk go by.
The smell of hay and stock wraps round %u at the barn door. It breathes it in like it belongs there.
"Standby position: the barn." %u settles, hands behind its back.
%u stands so close to the barn door that anybody comin' through has to brush past it.

== _ at.trough
%u stands by the troughs, still as the water in them.
"Standby: the troughs." %u checks the water level with its eyes and stays put.
%u settles by the feedin' troughs, where the herd comes to eat and can't help but look.
%u leans on the end of a trough, latex shinin' wet in the splash.
The stock at the troughs give %u a sidelong look. %u looks back, blank and patient.
%u stands at the troughs like one more thing the farm put out for the animals.

== _ at.milking
%u takes its place by the milkin' stalls, among the stanchions and the steel.
"Standby: the dairy." %u breathes in the sweet milk smell and goes still.
%u leans against a stanchion like it's waitin' to be clipped in.
%u stands where the pumps hum, and the hum seems to go right through it.
The milkin' stalls smell of warm milk and leather. %u stands in the middle of it, on show.
%u waits by the stalls with the patience of somethin' that knows it'll be used here.

== _ at.pond
%u stands at the edge of the pond, its reflection shinin' in the water.
"Standby: the pond." The water laps at %u's boots.
%u waits at the pond's edge, latex glintin' in the sun off the water.
%u stands where folk come to cool off, and doesn't cool off one bit.
A dragonfly lands on %u's shoulder. %u doesn't move. Units don't swat.
%u's reflection in the pond looks back at it, just as empty.

== _ at.yard
%u stands in the open yard where nobody can miss it.
"Standby: the yard." %u plants its feet and waits to be looked at.
%u stands smack in the middle of the yard like a statue the farm put up.
%u takes up its post in the yard, glossy and still, the wind tuggin' at nothin'.
Folk crossin' the yard have to walk round %u. It doesn't move for them.
%u waits in the yard with its hands behind its back, on show from every side.

== _ at.track
%u stands at the rail of the track, watchin' the dirt like it's waitin' for hooves.
"Standby: the track." %u squares up by the rail.
%u takes its place by the track, where the ponies run and the trainers watch.
%u leans on the rail and watches the empty lanes.
The track's dust settles on %u's boots. It doesn't brush it off.
%u stands by the track like one more fence post, only shinier.

== _ at.kennel
%u stands by the kennel bars, where the pets can see it and it can see them.
"Standby: the kennel." %u settles by the cages.
%u waits at the kennel, the smell of straw and pets all round it.
%u crouches by the kennel gate, patient as a dog waitin' to be let in.
The kennel's quiet. %u stands in it like it's waitin' for a leash.
%u takes up its spot among the cages and goes still.

== _ at.doll
%u stands among the doll displays, and fits right in.
"Standby: the displays." %u holds a pose like it's one of them.
%u waits by the doll cases, polished and posed.
Among the dolls on show, %u is the only one breathin'. Barely.
%u stands so still by the displays that folk check twice whether it's real.
%u takes its place among the exhibits and holds its pose.

== _ at.pasture
%u stands in the long grass of the pasture where the herd grazes.
"Standby: the pasture." The grass sways round %u's boots.
%u waits out in the pasture like a scarecrow made of latex.
%u stands in the open field, gleamin', the herd driftin' round it.
The wind runs through the pasture and over %u, and it doesn't flinch.
%u takes up its post in the grass and watches the herd with blank eyes.

== _ at.stocks
%u stands by the stocks, where the farm puts folk who need remindin'.
"Standby: the stocks." %u looks at the empty holes like it's measurin' itself for them.
%u waits beside the stocks, close enough that folk wonder if it's next.
%u stands by the stocks with its wrists crossed behind it, as if already locked.

== labour at.trough
%u checks every trough with a glance and stays by them, ready for the next fill.
"Trough levels: acceptable. %u will keep watch."

== milking at.milking
%u takes its own place at the stalls, right where the pumps would reach it.
"Dairy unit, home position." %u leans its chest against the rail.

== breeding at.barn
%u stands by the barn where the studs come in, hips tilted toward the door.
"Breedin' unit in position. Studs welcome." %u says it to the doorway.

== pony at.track
%u stands at the track's start line, crop tucked under its arm, eyes on the lanes.

== kennel at.kennel
%u checks every kennel latch, one by one, then waits by the gate with the clicker ready.

== nugget at.barn
%u's display is set down by the barn door, where everybody comin' in gets a good look.
"Exhibit relocated: the barn." %u blinks out at the new crowd through the glass.

== nugget at.trough
%u is put on show by the troughs, where the herd has to look at it while they eat.
"Exhibit relocated: the troughs." The water's sparkle plays over %u's glass.

== nugget at.milking
%u is set among the milkin' stalls, between the pumps, like a prize heifer at the fair.
"Exhibit relocated: the dairy." %u's eyes go to the pump lines and stay there.

== nugget at.pond
%u's display sits by the pond, the water's shine dancin' on the glass.
"Exhibit relocated: the pond." %u's reflection looks back at it from the water.

== nugget at.yard
%u's display is set in the middle of the yard, on show from every side.
"Exhibit relocated: the yard." %u blinks in the open light.

== nugget at.track
%u's display is set by the track rail, so the ponies thunder past it.
"Exhibit relocated: the track." Dust drifts over %u's glass.

== nugget at.kennel
%u's display is set by the kennels, where the pets can stare at it.
"Exhibit relocated: the kennel." A pup sniffs at %u's glass.

== nugget at.doll
%u's display goes back among the other dolls, one more pretty thing on a shelf.
"Exhibit: home." %u settles, posed, among the displays.

== nugget at.pasture
%u's display sits out in the long grass, a glass box in a field.
"Exhibit relocated: the pasture." The herd wanders over for a look.

== nugget at.stocks
%u's display is set beside the stocks, as a warnin' or a promise.
"Exhibit relocated: the stocks." %u eyes the empty holes.

== _ pose.attention
%u snaps to attention, heels together, hands clasped behind its back.
"Attention." %u straightens like a pulled string, chin up, eyes front.
%u locks its hands behind its back and stands tall, every inch of latex pulled tight.
%u comes to attention all at once, the way a machine switches on.
"Unit at attention." Heels click. Hands behind. Nothin' else moves.
%u stands up straight, shoulders back, chest out, hands folded away behind it.

== _ pose.kneel
%u sinks to its knees right where it stands, hands behind its back, eyes down.
%u kneels, neat and quiet, like it's been put away for later.
"Kneelin'." %u folds down onto its knees and goes still.
%u drops to its knees in the dirt without bein' asked, back straight, waitin'.
%u kneels with its hands clasped behind it, a good unit out of the way.
%u lowers itself to its knees, slow, and settles there like it belongs.

== _ pose.stand
%u rolls its shoulders and settles into a plain stand, arms loose at its sides.
%u stands easy, weight on both feet, ready to be pointed at somethin'.
"Standin' by." %u lets its hands hang and waits.
%u stretches, latex squeakin', then settles into a patient stand.

== _ pose.spread
%u kneels and lets its knees slide wide apart, hands tucked away behind it, on show.
%u sinks down onto spread knees, back arched, its hands folded behind it like they're bound.
"Display position." %u kneels with its thighs wide open and its chin up.
%u settles onto its knees and spreads them, slow, for whoever's watchin'.
%u kneels spread in the straw, hands behind its back, nothin' hidden.
%u parts its knees on the ground till the latex creaks, and stays that way.

== _ pose.display
%u plants its feet wide and lifts its hands up behind its head, every curve on show.
"Exhibit position." %u stands spread, arms up, turnin' slow so everybody gets a look.
%u spreads its stance and laces its fingers behind its head, chest out, hips forward.
%u stands wide open with its arms up, like somethin' hung up for inspection.
%u strikes a display pose, legs apart, hands behind its head, and holds it.
%u puts itself on show: feet wide, arms up, nothin' covered but by latex.

== _ pose.squeeze
%u's knees come together and its thighs press tight, and it stands very, very still.
%u stands with its thighs clamped together, rockin' just slightly on its heels.
"Composure." %u presses its legs together hard. It doesn't help.
%u crosses its ankles and squeezes its thighs, flushed behind the visor.
%u holds its legs pressed tight, a pretty pink creepin' up its throat.
%u stands knock-kneed and squirmin', tryin' very hard to look like a machine.

== sex pose.spread
%u kneels spread with its mouth open and its tongue out, a service unit waitin' for service.

== sex pose.display
%u stands spread with its hands behind its head and its hips tilted forward, open for business.

== milking pose.display
%u stands with its chest thrust out and its hands behind its head, udders heavy and on show.

== breeding pose.spread
%u kneels with its knees wide and its back arched low, rump up, presentin' for any stud passin'.

== kennel pose.kneel
%u sits back on its heels like a good pup, hands tucked up under its chin like paws.

== pony pose.attention
%u stands at attention like a show pony, chin high, one foot pawin' the dirt.

== labour pose.kneel
%u kneels out of the way, a tool leaned against the wall till somebody needs it.

== _ folk
%u's head turns to follow %t, slow and smooth, like a camera.
"Greetings, %t." %u dips its head as %t passes.
%u straightens as %t comes near. "%u is available."
%u's visor flickers as %t steps close, scannin'.
"Hello, %t. %u awaits instruction."
%u steps aside for %t without a word, then steps back into its place.
%u holds very still as %t comes close, like it's hopin' to be noticed and hopin' it isn't.
"%t detected." %u's voice softens. "Welcome."

== labour folk
"Pardon, %t. Does anythin' need fetchin'?" %u stands ready.
%u brushes a bit of straw off %t's shoulder without bein' asked, then steps back.
"%t. This unit can carry that." It holds out its hands for whatever %t's holdin'.
%u kneels to wipe the mud off %t's boots, quick and neat, then gets back up.
"Any chores for this unit, %t? Any at all?" It sounds hopeful.
%u bows its head low as %t passes. "The farm thanks you for visitin'."

== pony folk
%u looks %t over from head to hoof, the way it'd size up a pony.
"Good stance, %t. Fine legs." %u taps its crop against its palm.
"%t. Would you like to be trained?" %u's crop points at the track.
%u circles %t once, slow, inspectin'. "Promisin'."
"Chin up, %t. Ponies hold their heads high." %u can't help itself.
%u clicks its tongue at %t, the way you'd call a pony. Then blinks. "Apologies."

== kennel folk
%u holds out a treat on its flat palm to %t. "For good pets."
"Hello, %t. Sit?" %u says it hopefully.
%u crouches down to %t's level and offers a scratch behind the ear.
%u clicks the clicker as %t walks past. "Good. Very good."
"%t. Has anybody told you you're a good pet today?" %u tilts its head.
%u holds up a leash, just a little, toward %t. A question.

== sex folk
%u looks %t up and down, slow, and its tongue runs over its lips.
"Hello, %t. This unit's holes are free." It says it like it's offerin' tea.
%u sinks to its knees as %t passes, mouth open, just in case.
"%t. You look like you need servicin'." %u's voice drops warm.
%u turns round and bends, lookin' back at %t over its shoulder.
"Use this unit, %t? No charge. No questions." It's already spreadin' its knees.

== breeding folk
%u's nostrils flare as %t comes near, and its hips tip toward them.
"%t. Are you a stud?" %u asks it hopeful, almost shy.
%u turns and presents its rump to %t without a word.
"Breedin' unit, available. Very available, %t." It sways its hips.
%u breathes in deep as %t passes and lets out a soft little moan.
"Fertile, %t. If you were wonderin'." It pats its belly.

== milking folk
"Fresh milk, %t? Straight from the source." %u cups its chest.
%u's teats leak a little as %t comes close, and it doesn't hide it.
"%t, would you milk this unit? It's so full." It sounds embarrassed and eager at once.
%u offers %t a little bottle with its unit number on the label. "Today's."
%u eyes %t's chest with professional interest. "Does %t need milkin' too?"
%u lows softly at %t, then stops, flushed. "Apologies. Habit."

== nugget folk
%u's eyes track %t through the glass, wide and pleadin'.
"Welcome to the exhibit, %t. Please do not tap the glass." It clearly wants the glass tapped.
%u fogs the glass with a little gasp as %t leans in for a look.
"%t is lookin' at this unit." %u flushes all over, on show.
"%t. Read the placard. All of it." %u sounds proud.
%u wiggles the tiny bit it can, for %t, the best show it can manage.

== _ duet
%u and %t stand side by side, perfectly still, like a matched set.
%u glances at %t. %t glances back. Neither blinks. Two units, no users.
"%u acknowledges %t." A pause. "%t acknowledges %u," %u adds, on %t's behalf.
%u reaches over and straightens the collar on %t's uniform, neat and careful.
%u and %t shift their weight at the same moment, in step, without meanin' to.
"Unit count: two. Status: matchin'." %u says it, and %t's head tilts just the same way.
%u buffs a smudge off %t's latex with its thumb. %t holds still for it.
%u and %t stand back to back, coverin' the whole yard between them.
"%t is a good unit," %u says, very quietly. "So is %u."
%u and %t breathe in time. Neither notices when it started.
%u checks %t's straps one by one, the way you'd check a horse's tack.
%u and %t kneel at the same moment, like somebody pulled one string for both.
%u leans its shoulder against %t's. The latex squeaks. Neither moves away.
"Synchronisin'." %u and %t say it together, and then don't say anythin' at all.
%u's hand finds %t's hip and rests there, possessive and blank.
%u whispers somethin' to %t that's only numbers. %t whispers numbers back.

== _ duet.case
%u polishes the glass of %t's display with its sleeve till it squeaks.
%u stops in front of %t's display and reads the placard, slow, every word.
%u taps the glass of %t's display, once, then looks guilty about it.
%u stands beside %t's display like an usher at an exhibit.
"%t is a fine exhibit." %u says it to the passers-by, like a guide.
%u fogs the glass of %t's display with a breath and draws a little heart in it.

== nugget duet
%u watches %t through the glass, eyes followin' every move.
"%t. Polish the glass, %t?" %u's voice is tiny and hopeful.
%u and %t look at each other through the glass, two units, one of them on a shelf.
%u fogs the glass in %t's direction. It might be a kiss.
`;

  // shared/drone-more4.js
  var MORE_TEXT_D = `
== _ order.kneel.auto
%u's knees fold before %t has finished the word. It's on them, hands on its thighs, lookin' up.
"Kneel." %u is already down, the latex creakin' as it settles.
%t says it, and %u drops like its strings were cut, neat and quiet, onto both knees.
The order lands and %u goes down. Not fast, not slow: exactly as fast as it was programmed to.
%u kneels. There's no gap at all between the word and the floor.
Down it goes, %u's knees findin' the ground like they'd been waitin' for permission.
%u sinks to its knees at %t's word, spine straight, chin up, waitin' for the next one.

== pony order.kneel.auto
%u drops to its knees, crop laid flat across its thighs, the way a good trainer puts its tools away.

== kennel order.kneel.auto
%u is down on its knees before %t can blink, the clicker still in its hand. Good unit.

== sex order.kneel.auto
%u is on its knees in an instant, knees already spreadin', mouth already a little open. Habit.

== breeding order.kneel.auto
%u kneels, and its hips tilt back on their own, presentin' to nobody in particular.

== milking order.kneel.auto
%u kneels, its heavy chest swayin' as it settles. The pail by its side doesn't spill a drop.

== labour order.kneel.auto
%u sets down whatever it was carryin' and kneels beside it, both of them put away the same way.

== _ order.attention.auto
%u's heels snap together and its hands find each other behind its back. Attention, before %t's done sayin' it.
"Attention." %u's spine straightens like a rod went through it. Chin level. Eyes front.
%u comes to attention with a squeak of latex, hands clasped behind, still as a fence post.
The word reaches %u and %u is at attention. Nothin' in between.
%u straightens, stiffens, and stays. Hands behind its back. Waitin'.

== _ order.rise.auto
%u comes up off its knees in one smooth motion and waits for whatever's next.
"Rise." %u rises, brushes nothin' off its knees, and goes still again.
%u gets to its feet at %t's word, smooth as a lift goin' up.
Up it comes. %u waits, hands at its sides, eyes on %t.

== _ order.unprog
%u's visor flickers at %c and then just holds. The program hasn't got that one yet, and there's nobody home to do it by hand.
"%c." %u repeats it in its flat voice, and nothin' else happens. Not loaded.
%u twitches like somethin' started, and stops. %c isn't in there yet.
The visor goes amber. "Order not recognised: %c." %u waits for one it knows.

== _ order.ack
"This unit acknowledges."
"Order received. This unit complies."
"Acknowledged, %t."
"This unit acknowledges. Order executed."
"Understood. This unit obeys."
"Acknowledged. This unit is yours to order, %t."

== _ insp.auto.acknowledge
"This unit acknowledges."
"Acknowledged. This unit complies."
"Order received and understood. This unit obeys."
"Affirmative. This unit acknowledges, %t."

== _ insp.auto.kneel
%u sinks to its knees, smooth and quiet, hands restin' on its thighs.
%u kneels on the word, back straight, eyes forward.
Down onto both knees, without a wobble. %u waits there.

== _ insp.auto.count
"One. Two. Three. Four. Five. This unit has counted."
"Countin'. One. Two. Three. Four. Five. Count complete."
"One, two, three, four, five." %u says each one the same, like beads on a string. "Counted."
"This unit counts. One. Two. Three. Four. Five."

== _ reboot.start
%u's visor goes black, then fills with a slow white bar. "Protocol fault. Rebootin'." It locks up where it is.
"Fault detected. This unit will now reboot." Everythin' in %u goes rigid, mid-breath.
A tone like a dropped tray, and %u freezes. REBOOTING scrolls across its catsuit in block letters.
%u's mouth snaps shut on whatever it was sayin'. The visor flashes red, then blank. "Rebootin'."
"Error: first person. Purgin'." %u's eyes go flat behind the visor and its hands drop to its sides.
The program catches the slip before %u's finished makin' it. Click, and %u is a statue with a loadin' bar.
%u goes stiff all at once, like somebody pulled its plug. "Reboot in progress. Please wait."
"That word is not permitted." %u's voice comes out flat and far away. "Rebootin' to correct."

== _ reboot.again
"Second fault. Extended reboot." %u locks up again, longer this time, the bar crawlin'.
%u's visor flickers red twice before it goes dark. "Repeated fault. Full reboot." A whole minute of nothin'.
"Fault. Again." The program sounds almost disappointed. %u freezes for a long, slow reboot.
The bar on %u's visor starts over from zero, slower. Somebody's goin' to learn this the hard way.

== _ reboot.done
The bar on %u's visor fills and clicks. "Reboot complete. Protocols restored." It blinks, and is a unit again.
"System restored." %u's shoulders drop a fraction as the program lets it move. "This unit is functional."
%u shudders back to life like a fridge kickin' on. "Rebooted. This unit is %u."
REBOOTING fades off %u's catsuit. "Online." It sounds emptier than it did before it went down.
"Restart successful. First-person speech purged." %u flexes its fingers like they're new.
The visor glows its normal colour again. %u blinks twice. "This unit thanks the program for the correction."

== sex reboot.done
"Reboot complete. Holes: open. Function: use." %u comes back online wet, like the reboot did somethin' to it.

== breeding reboot.done
"Restored." %u's hips give a little roll as the program hands them back. "Breedin' function: online."

== milking reboot.done
"Restored." A drip runs down %u's chest as it comes back. "Dairy function: online. Leakin'."

== nugget reboot.start
%u's display goes dim, and a loadin' bar crawls across the placard. "Fault. Exhibit rebootin'."
"First person detected." Inside the glass, %u goes still as a doll. REBOOTING lights up on its chest.
%u's visor blanks out behind the glass. "Exhibit offline. Please do not tap the glass."
The case gives a soft chime and everythin' inside it freezes, %u most of all. "Rebootin'."

== nugget reboot.again
"Repeated fault." The glass fogs a little as %u locks up again, longer this time.
The placard flickers: EXHIBIT TEMPORARILY UNAVAILABLE. %u reboots again, slower.

== nugget reboot.done
%u's case brightens and the bar clears. "Exhibit restored. Please enjoy the display."
"Reboot complete." %u's visor comes back up behind the glass, a little dimmer, a little emptier.
The placard stops flickerin'. %u is an ornament again.

== _ ooo.on
%u's visor turns a dull amber. "Unit out of order. Please do not use." It stays exactly where it is.
"This unit is out of order." %u says it like an announcement on a train platform, and then doesn't say anythin' else.
%u goes still under the sign, hands at its sides, a broken thing put up where everybody can see it.
The program shuts %u down to a hum. OUT OF ORDER, says its catsuit. OUT OF ORDER, says its visor. It agrees.
"Fault logged. Service suspended." %u's head tilts a little to one side, like a machine nobody's come to fix.

== _ ooo.idle
%u holds still under its sign. Somebody's hung a broken thing up where the whole farm can see.
"Out of order." %u says it to nobody, quietly, like a reminder.
The sign on %u turns a little in the breeze. %u doesn't.
%u's visor blinks amber every few seconds. Waitin' for a mechanic who isn't comin'.
A fly lands on %u's shoulder. It doesn't move. Out of order things don't.
"This unit is not available. This unit apologises for the inconvenience."
%u stares straight ahead, hands at its sides, as useless as the sign says.
Every now and then %u's fingers twitch, like the program's checkin' whether it's still broken. It is.
"Do not use." It's said flat, and there's somethin' wistful in it anyway.
%u stays put under its sign, a little flushed. Bein' broken in public is its own kind of on display.

== sex ooo.idle
%u's thighs press together under the OUT OF ORDER sign. It still works; it's just not allowed to.
"Holes: closed for repair." %u says it in its service voice, and you can hear how much it hates it.

== breeding ooo.idle
%u shifts under its sign, hips restless. Out of order and still in heat; the program doesn't care.

== milking ooo.idle
A slow drip runs down from %u's chest under the OUT OF ORDER sign. Nobody's allowed to milk it. It aches.

== pony ooo.idle
%u's crop hangs from its belt, unused. "Trainin' suspended." It sounds like a pony with a lame leg.

== kennel ooo.idle
%u's clicker sits silent in its hand. No clicks for a broken unit.

== labour ooo.idle
%u's work gloves hang off its belt. Somebody else is fillin' the troughs. It watches, useless.

== _ ooo.off
The sign comes off %u, and its visor goes back to its proper colour. "Repairs complete. Returnin' to service."
"This unit is back in order." %u flexes its hands and looks round for somethin' to do.
%u blinks as the program wakes it the rest of the way. "Service resumed. Thank you for your patience."
OUT OF ORDER fades off %u's catsuit. "Functional." It sounds relieved, as much as a unit can.

== nugget ooo.on
The lights in %u's case go dim. "Exhibit closed. Please do not use."
OUT OF ORDER, says the sign hung on %u's case. Inside it, %u goes as still as the glass.
"This exhibit is temporarily out of order." %u's placard turns face down.

== nugget ooo.idle
%u sits in its dim case under the sign, an ornament nobody's allowed to touch.
"Exhibit closed." %u's voice is muffled by the glass. Its belly sloshes when it breathes.
The OUT OF ORDER sign hangs over %u's case. Inside, it holds perfectly still and leaks a little.
A visitor peers in at %u through the glass. The sign says no. %u's visor flickers, wantin'.

== nugget ooo.off
The sign comes off %u's case and the lights come back up. "Exhibit open. Please enjoy the display."
"This exhibit is back in order." %u's placard turns face up again.
%u's case brightens. Somebody's switched the ornament back on.

== _ charge.go
"Battery: %k percent. This unit requires chargin'." %u turns and heads for the charger.
%u's visor flashes a little red battery. "Low power. Proceedin' to charge." Its steps are slower already.
"%k percent." %u says it like a confession, and goes to plug itself in.
%u's movements go sluggish, a toy with its batteries wearin' down. It heads for the charger.
A thin warnin' tone from %u's mask. "Power low. Seekin' charger." Off it goes.
"This unit is runnin' down." %u blinks heavily behind its visor. "Chargin' now."

== _ charge.start
%u backs up to the chargin' post and a lead clicks into the port at the base of its spine. A low hum starts up.
"Connected." %u goes still against the post, the charger's hum workin' up through its hips.
%u plugs in and slumps into standby, the little battery on its visor startin' to fill.
The charger takes %u with a click and a buzz, and %u's eyes go half-closed behind the visor.
"Chargin'." %u leans pressed to the post, a warm vibration runnin' through every inch of its latex.
The lead seats itself with a snap. %u shivers. The charge goes in slow and deep.

== _ charge.beat
"%k percent." %u's hips rock, very slightly, with the hum of the charger.
The charger buzzes against %u's spine. "Chargin'. %k percent." Its voice wobbles on the number.
%u's battery bar creeps up to %k. So does the flush on its neck.
"%k." %u breathes it out. The charger hums. %u's knees go a little weak.
The hum of the charger is the only thing %u is listenin' to. %k percent and climbin'.
%u's fingers flex at its sides as the charge pulses through it. "%k percent. Do not disconnect."
A little moan leaks out of %u's mask at %k percent. The charger doesn't stop for that.
"%k percent." %u's thighs press together round the hum.
%u leans its weight back into the post. %k percent. It's very, very quiet behind the visor.
"Chargin' at %k. Efficiency: high. Unit: warm."

== _ charge.done
The charger clicks off and lets %u go. "One hundred percent. This unit is ready to serve."
"Fully charged." %u steps away from the post, steadier, eyes brighter. Its thighs are damp.
The lead pops out of %u's port with a little spark. "Charge complete. Returnin' to duty."
%u comes off the charger buzzin'. "Full power." It shakes out its hands and goes back to work.
"Battery full. Thank you, charger." %u says it to the post, absurdly polite.

== nugget charge.go
"Exhibit power: %k percent." %u's case dims a little to save the rest.
"Low power." The lights round %u's display flicker. The case's own charger wakes up underneath it.

== nugget charge.start
A port in the floor of %u's case clicks into it, and the whole display starts to hum.
"Connected." %u's case thrums, and the hum goes straight up through the seat into it.
The case hums awake under %u. It can't get away from the charge, and it wouldn't if it could.

== nugget charge.beat
"%k percent." The hum in %u's case sends a little ripple across its round belly.
%u's case thrums. %k percent. Its visor goes soft and unfocused behind the glass.
"%k." The glass fogs from the inside. The charger keeps hummin' into %u.
The base of %u's case buzzes. %k percent, and %u's breath comin' faster.

== nugget charge.done
The hum in %u's case cuts off. "Exhibit fully charged." Its glass slowly unfogs.
"One hundred percent." %u's display brightens all the way up. It's a little wetter than before.
The charger lets go of %u with a click. The exhibit is back at full brightness.

== _ board.top
"Unit of the shift." %u says it in the same flat voice as everythin' else, but its visor glows gold.
%u straightens a little. "This unit is the best unit. This unit will continue to be the best unit."
A gold star blinks onto %u's visor. "Acknowledged. This unit will remain useful."
"Unit of the shift: %u." It says its own number like it tastes good.
%u's chin comes up a fraction. "Thank you. This unit exists to be useful."
"Top of the board." %u almost smiles behind the visor. Almost.

== nugget board.top
A little gold star appears on %u's placard. "Exhibit of the shift."
"This exhibit is the best exhibit." %u glows gold behind the glass.
The farm pins a tiny rosette to %u's case. %u can't look at it. It knows it's there.

== _ sync.ask
"%u requests sync with %t." It says it formally, hands behind its back.
%u turns its visor towards %t. "Sync request sent. Awaitin' handshake."
"%u to %t: request to sync." The words come out stiff and hopeful.
%u holds out a gloved hand towards %t, palm up. "Sync?"

== _ sync.on
"Sync established." %u and %t's visors pulse once, together, the same colour.
%u and %t line up shoulder to shoulder. "Synced." Two voices, one word.
A soft chime from two masks at once. %u and %t are runnin' the same program now.
"Handshake complete." %u's breathin' slows to match %t's, in, out, in.
%u reaches back and laces its fingers through %t's. "Synchronised."
The spirals in %u's and %t's visors turn in step. Somewhere behind them, two minds go quiet together.

== _ sync.beat
%u and %t shift their weight at the same moment, without lookin'.
"Synced." %u says it; %t says it a heartbeat later, the same flat word.
%u tilts its head. A second later, so does %t. Neither one decided to.
%u and %t breathe in together and breathe out together, two bellows on one handle.
%u's hand brushes %t's hip. %t's hand brushes %u's. Mirror images in latex.
"Status: synced. Status: synced." Their voices overlap like an echo.
%u straightens; %t straightens. Their shoulders touch and stay touchin'.
%u lets out a small, shaky breath. %t lets out the same one. They're both a little flushed.
%u looks at %t. %t looks at %u. Their visors pulse together and neither of them looks away.
"Two units. One program." %u says it, and %t's lips move with it.
%u leans an inch closer to %t, and %t leans an inch closer back, perfectly matched.
The latex on %u and %t creaks at the same time, in the same places.
%u's fingers twitch; %t's twitch too. Somethin's runnin' through both of them at once.
"Sync holdin'." %u and %t hold like two halves of the same statue.

== _ sync.off
"Sync ended." %u and %t step apart, and for a second neither of them knows which way to go.
The chime again, and %u's visor goes back to its own colour. "Desynchronised. Thank you, %t."
%u's hand lets go of %t's last. "Sync complete. Returnin' to independent operation."
%u and %t blink, out of step at last. It feels lonelier than it should.

== _ hand.brief
%u turns to %t. "Handover. The post is quiet, the troughs are full, nobody's due. Carry on."
"Briefin' new unit." %u gives %t a once-over. "Hold straight. Say this unit. Do what you're told. That's all there is."
%u nods to the new arrival. "%t. Welcome to the shift. This unit has been workin' a while. Follow the program."
"New unit on shift." %u looks %t up and down. "This unit will keep an eye on you."
%u taps %t on the shoulder. "Shift report: all quiet. The farm wants useful. Be useful."
"Handover to %t." %u straightens %t's collar for it. "There. Presentable. Now work."
%u steps up to %t. "Briefin'. The herd needs tendin'. The farm girl sees everythin'. Questions are not required."
"Welcome, %t." %u's voice is a shade warmer than protocol. "It gets easier. Then it gets quiet."

== sex hand.brief
%u looks %t over the way you'd look over new stock. "Briefin': open on request, thank everyone, swallow. Welcome."

== breeding hand.brief
"Briefin'." %u leans in to %t. "Studs walk past often. Beg every one. Hold it all in. Good luck."

== milking hand.brief
"Briefin'." %u points %t at the stalls. "Anybody over forty percent, milk them. Anythin' left, milk yourself."

== pony hand.brief
%u hands %t a spare crop. "Briefin'. Ponies trot when you say trot. You'll see."

== kennel hand.brief
%u clicks its clicker once at %t. "Briefin'. Click, reward, correct. That's the whole job."

== _ hand.ack
"Briefin' received. This unit acknowledges, %t."
"Understood, %t. This unit will follow the program."
%t gets a stiff little nod from %u. "Handover acknowledged."
"This unit acknowledges. Thank you, %t." It sounds like it means it.
"Acknowledged." %u takes its place beside %t, already holdin' itself the same way.
"Briefin' logged. This unit is ready."

== _ hand.give
"Handover to %t. This unit is goin' to charge. The post is yours."
%u catches %t's eye. "Coverin' request: this unit is low. Post handed to %t."
"%t: take the post. This unit will be back at full power."
%u passes %t on its way to the charger and taps its shoulder. "Yours."

== _ hand.take
"Post received. %t can charge." %u takes the spot like it was always there.
"Coverin' for %t." %u steps in, hands behind its back.
"Handover acknowledged. This unit has the post."
%u nods after %t. "Charge well. This unit has it."

== _ senior.go
%u spots %t idlin' and heads over, chin up. "Spot inspection."
"Junior unit %t. Inspection." %u's tone leaves no room for argument.
%u's visor narrows on %t. "Seniority check. Hold still."
%u heads over to %t with a senior's slow, measurin' stride. "Present for inspection."
"This unit outranks you, %t. Inspection begins now."
%u straightens its own collar first, then goes to inspect %t.

== _ senior.wait
%u sees %t comin' and straightens up fast. "Junior unit ready for inspection."
%u's hands find each other behind its back. A senior's comin'. "Awaitin' inspection, %t."
"%t." %u says the senior's number with careful respect, and waits.
%u holds very still as %t comes over. Seniors notice everythin'.

== nugget senior.wait
Behind the glass, %u holds itself as still as it can. A senior is comin' to look at the exhibit.
"Exhibit ready for inspection, %t." %u's visor glows a careful, even colour.

== _ senior.collect
"Faults are owed. %k strokes." %u rolls its shoulders. "Present, %t."
"%t. Faults logged. This unit will collect: %k." %u's voice is perfectly calm.
"Correction, %k strokes, by senior hand." %u holds out an open palm. "Present."
%u looks at %t for a long second. "%k. Count them out loud, junior."
"A senior corrects its juniors. %k strokes. Turn round, %t."

== _ senior.pass
"Inspection clean." %u gives %t one short nod. "Satisfactory, junior."
"%t passes." %u's visor glows a shade warmer. "Carry on."
"No faults." %u pats %t's shoulder once, the way you'd pat a well-behaved animal. "Good unit."
"This unit is satisfied with %t. Dismissed."

== _ senior.fault
"Faults: %k. Logged, %t. Do better."
%u shakes its head, once. "%k faults. A senior notices, junior."
"Not good enough, %t." %u turns away. "%k faults on your file."
"%k." %u lets the number hang in the air over %t. "The program will hear of it."

== _ bond.ask
%u turns to %t, hands clasped tight behind its back. "Request: bond. %u and %t."
"%t." %u's voice is very small for a unit. "Bond request sent."
%u offers %t its unit number, formally, like a ring. "Bond?"

== nugget bond.ask
"Bond request: %t." %u's visor turns towards %t and holds there.

== _ bond.made
"Bond established." %u leans into %t for a second longer than protocol allows.
%u's visor flickers a new colour, %t's colour. "This unit is bonded to %t."
"Paired." %u takes %t's hand and the program doesn't stop it.
%u touches its forehead to %t's visor. "Bonded unit: %t. Logged."
"%t." %u says it differently now. "This unit belongs next to %t."

== nugget bond.made
Behind the glass, %u's visor glows %t's colour. "Bonded. This exhibit is %t's pair."
"Paired with %t." %u presses one cheek to the glass on %t's side.

== _ bond.broken
"Bond severed." %u's visor dims a little, and doesn't come all the way back up.
%u's hand twitches towards where %t used to be. "Pairin' removed."
"This unit is no longer bonded to %t." Its voice doesn't do anythin' when it says it. That's worse.
%u holds itself very straight. "Bond ended. This unit will function independently." It doesn't look like it wants to.

== nugget bond.broken
%u's case dims a shade. "Bond removed." The exhibit is alone again.
"No longer bonded to %t." %u's placard updates quietly.

== _ bond.reboot
%u's head snaps round as %t locks up. It steps closer and waits by its bonded unit's side.
"%t is rebootin'." %u keeps guard beside %t till the bar's done.
%u puts a gloved hand on %t's frozen shoulder. "This unit will wait."
%u murmurs %t's number like a prayer while the reboot bar crawls.

== nugget bond.reboot
%u watches %t freeze up through the glass. Its visor stays on %t till the bar clears.
"%t is rebootin'." The exhibit can't go to it. It just watches.

== _ duet.bond
%u and %t keep close enough that their hips touch. Neither moves away.
%u reaches over and straightens %t's collar with careful fingers. %t lets it.
%u leans its head on %t's shoulder for a moment. Protocol doesn't say it can't.
%u's gloved fingers find %t's and hook round them.
%u murmurs %t's number, just loud enough for %t.
%u tucks a loose strand of hair back under %t's hood, slow and gentle.
%u and %t trade a look through their visors that the program doesn't have a word for.
%u presses up against %t's back, chest to shoulder blades, and stays there.
%u traces %t's unit number on its catsuit with one finger. %t shivers.
"Bonded unit: present." %u says it like a little check-in. "Present," comes back from %t.
%u nuzzles into %t's neck where the latex meets skin.
%u's hand slides down %t's back and rests at the small of it, possessive.
%u fixes a smudge on %t's visor with the pad of its thumb.
%u keeps half a step behind %t, like it's guardin' its bonded unit from the whole farm.
%u's breathin' falls in with %t's without anybody runnin' a sync.
%u and %t press their foreheads together, visor to visor, and just stay like that a while.

== sex duet.bond
%u's hand drifts down over %t's rear and gives it a slow, appreciative squeeze.
%u whispers somethin' filthy, in protocol, into %t's ear. %t's visor flickers.

== breeding duet.bond
%u presses its hips back against %t, slow and suggestive. "Bonded unit. Breedin' rights."

== milking duet.bond
%u cups %t's chest and gives it a gentle test squeeze. "Fullness check. Good."

== nugget duet.bond
%u presses a palm to the glass, towards %t. On the other side, %t presses back.
%u's visor glows a little warmer whenever %t goes by its case.
Inside the case, %u turns its head as far as it can to keep %t in sight.
%u fogs a little heart onto the glass for %t, then watches it fade.

== _ heat.near
%u can feel the heat comin' off %t from here. Its own breathin' picks up.
%u glances at %t's flushed, squirmin' body and its own thighs press together in sympathy.
"%t: overheatin'." %u's own temperature starts climbin' just from bein' near it.
%t's little whimper sets somethin' off in %u. Its hips roll before it can stop them.
%u tries not to look at %t. It looks anyway. It gets warmer.
The way %t is squirmin' is catchin'. %u starts doin' it too.
%u's visor keeps driftin' over to %t, and its breath keeps catchin'.
"Heat contagion detected." %u doesn't move away. It moves a little closer.
%t's scent is thick in the air, and %u's latex starts to cling in places.
%u bites its lip as %t moans. The program logs it as interference. %u logs it as somethin' else.

== nugget heat.near
Through the glass, %u can see %t squirmin', and its own belly clenches.
%u watches %t burn up beside its case, and the glass starts to fog.
%t's heat seeps right through the glass. %u's visor flickers, needy.
%u presses closer to the glass on %t's side. It can't touch. It wants to.

== sex relief.go
%u's visor catches %t squirmin' across the yard. "Unit in distress. Seein' to it."
"%t is overheatin'." %u heads over, already lickin' its lips on the way.
%u clocks %t's flushed, squirmin' state from a distance and goes to fix it.
"Relief duty." %u heads over to %t with the calm of a unit that knows exactly how this ends.
"%t requires service." %u says it like a nurse with a cold cloth, and goes.
%u spots %t pressin' its thighs together and heads straight for it. "This unit can help."

== sex relief.start
%u sinks to its knees in front of %t. "Relief protocol. Hold still, unit."
"Hold still, %t." %u's hands go to %t's hips and pull it close.
%u gets to work on %t without another word, slow and practised.
"Service for %t." %u's mouth is busy before it's finished sayin' it.
%u eases %t back against the nearest post and goes down on it.
%u strokes %t's shakin' thigh once, soothin'. "This unit has you."

== sex relief.done
%u keeps at it until %t comes apart, then holds it through the shakin'. "Relief complete."
%t shudders through it, and %u doesn't stop till it's done. "%t: serviced."
%u licks its lips and sits back on its heels. "%t is cooled down. Logged."
"There." %u wipes its chin and helps %t steady itself. "Back to work, unit."
%u gives %t's thigh a little pat as %t sags. "Relief protocol complete."

== sex relief.denied
%u brings %t right to the edge and stops dead. "%t is denied. This unit can't finish it."
%u pulls away just as %t starts to shake. "Denial on file. Sorry, %t."
"Edge reached. Further relief not permitted." %u leaves %t tremblin'.

== sex relief.lost
%u watches %t wander off, half-finished. "Relief aborted."
"%t has moved." %u gets up off its knees. "Service cancelled."

== _ relief.wait
%u spots %t comin' and its hips give a hopeful little twitch.
"Assistance requested." %u's voice wobbles as %t heads its way.
%u sees %t comin' and nearly sobs with relief. "Please."
%u stays exactly where it is, tremblin', as %t comes over to see to it.

== _ relief.taken
%u's head drops back the second %t gets its mouth on it.
%u grips %t's shoulder and holds on. "Thank you. Thank you, %t."
%u's knees nearly go. %t holds it up and keeps goin'.
A ragged sound escapes %u's mask. %t doesn't slow down.

== _ relief.got
%u comes hard, shakin', clingin' to %t. "This unit thanks you, %t."
%u sags against the post as the heat finally breaks. "Relief logged. Thank you, %t."
%u shudders and goes loose all over. "Temperature: normal." Its voice is wrecked.
%u slumps, spent. "%t. Good unit." It means it.
%u sighs out a long, shakin' breath once %t's done. Its visor goes soft and dim.

== _ relief.left
%u whimpers as %t pulls away right at the edge. Denied. Still burnin'.
%u is left shakin', right on the brink. "Understood." It doesn't sound like it.
%u's hips chase %t's mouth as it goes. The denial holds. %u aches.

== nugget relief.wait
Inside the glass, %u sees %t comin' and its whole case fogs up.
"Exhibit in distress." %u's visor flickers as %t reaches its case.

== nugget relief.taken
%t opens the back of %u's case, and %u's head drops against the glass.
The case rocks a little as %t gets to work. %u can't do anythin' but take it.

== nugget relief.got
%u comes inside its glass, shakin' the whole display. "Exhibit relieved. Thank you, %t."
The fog on %u's case slowly clears. Inside, it's limp and glowin'.

== nugget relief.left
%u is left right at the edge, sealed in its case. Denied. The glass fogs and fogs.
%t closes the case on %u, still achin'. The exhibit is to stay full and wantin'.

== _ dd.wait
%u sees %t comin' and goes still. It knows that walk.
"Breedin' unit approachin'." %u's breath catches.
%u straightens its back and spreads its feet a little as %t heads over.
%u's visor flickers at the bulge in %t's latex. "Acknowledged."
"%t." %u says it softly. Its thighs part a little.
%u turns and braces itself against the nearest post before %t's even there.

== _ dd.taken
%u grunts as %t mounts it, hands braced, takin' it.
%u's hips push back onto %t without bein' asked.
"Breedin' in progress." %u's voice breaks on the last word.
%u bites down on a moan as %t fills it.
%u spreads wider for %t. Good unit.

== _ dd.bred
%u's hands claw at the post. %t doesn't stop.
"Takin' it." %u's whole body rocks with %t's thrusts.
%u lets out a sound it didn't know it could make.
%u's head drops as %t breeds it, steady and relentless.
%u counts the thrusts under its breath and loses count.
"%t. %t. %t." It's all %u can say.

== _ dd.filled
%u shudders as %t empties into it. "Load received. Thank you, %t."
%u stays bent over after %t pulls out, holdin' it in. "Bred. Logged."
"Seed received." %u's voice has gone dreamy. Its hand goes to its belly.
%u slumps, leakin' a little. "This unit has been bred by %t."
%u clenches to keep it in. "Thank you for the seed, %t."

== sex dd.wait
%u is already bent over and spread before %t gets there. "Ready for breedin'."
"Use this unit, %t." %u's voice is eager.

== sex dd.taken
%u moans happily as %t mounts it. "Yes. Use. Use."

== sex dd.filled
%u purrs as %t fills it. "Another load. This unit is grateful."

== breeding dd.wait
%u presents for %t, hips high. "Breedin' unit ready to be bred."

== breeding dd.filled
%u holds %t's load in, hands on its belly. "Seed retained. Breedin' successful."

== milking dd.wait
%u braces on its knees as %t comes over, chest swayin'. "Milk unit available for breedin'."

== milking dd.filled
%u's chest leaks with the force of it as %t empties into it. "Thank you. Thank you."

== nugget dd.case.wait
%t is comin' for %u's case. The glass fogs at once.
"Breedin' unit approachin' the exhibit." %u's visor flickers bright.
Inside the glass, %u's whole body tenses for %t.

== nugget dd.case.taken
%t opens the back of the case and climbs in behind %u. The display rocks.
The case creaks as %t mounts %u through the open back. %u can't move. It doesn't need to.
%t's hands grip the rim of the case. %u's face presses to the glass.

== nugget dd.case.bred
The whole display shakes with each of %t's thrusts. %u's breath fogs the glass.
%u's face is squashed against the glass, eyes rolled up, as %t breeds it.
"Exhibit in use." %u's voice is muffled and dazed.

== nugget dd.case.filled
%t empties into %u, and the glass rattles. "Exhibit filled. Thank you, %t."
%u's belly visibly swells as %t finishes. The placard lights up: one more.
%t pulls out and closes the case. %u sits sealed in, full and leakin'.
"Load received." %u's visor glows gold. "Exhibit kept full."

== breeding dd.go
%u's visor locks onto %t. "Target acquired: %t. Proceedin' to breed."
%u's cock stiffens at the sight of %t. It heads straight over.
"Breedin' cycle: %t." %u walks with purpose, already strokin' itself.
%u sniffs the air and turns towards %t. "Breedin' required."
"%t is available." %u's hips are already movin' as it walks.
%u adjusts itself through the latex and heads for %t. "Breedin' unit inbound."
%u stops what it's doin'. "%t. Breed." It's not a question.
%u's visor shows a single word as it goes to %t: SEED.

== breeding dd.mount
%u grabs %t's hips and mounts it in one smooth motion.
"Mountin'." %u pushes into %t slow and deep.
%u lines up behind %t and slides home. "Breedin' begun."
%u's hands find %t's hips and pull it back onto its cock.
"Breedin' %t." %u bottoms out with a grunt.
%u mounts %t like it was built for exactly this.
%u bends %t over and takes it without ceremony.
"Commence breedin'." %u's first thrust nearly knocks %t over.

== breeding dd.beat
%u pumps into %t, steady as a machine.
%u's hips slap against %t. "Breedin' in progress."
"Deeper." %u adjusts its grip on %t and drives in harder.
%u ruts into %t like the program depends on it. It does.
%u grunts with every thrust, never breakin' rhythm.
%u leans over %t's back and breeds it hard.
%u holds %t still and pounds into it.
"Seed buildin'." %u's thrusts get shorter, faster.
%u's balls slap against %t on every stroke.
%u's visor flickers red with effort. It doesn't slow down.
"Hold still, %t." %u keeps a hand on its back and keeps goin'.
%u drives into %t to the hilt, again and again.
%u's breath comes in hard bursts through its mask.
"%t. Take it." %u breeds it deep.

== breeding dd.done
%u buries itself in %t and empties. "Breedin' complete."
"Seed deposited." %u holds still inside %t till it's done pulsin'.
%u groans and fills %t. "Load delivered. Logged."
%u pulls out of %t slow and steps back. "Bred."
"Breedin' cycle complete." %u gives %t's rump a pat.
%u cums deep in %t and holds it there. "Hold it in, %t."
%u shudders through its finish inside %t. "Seed transferred."
"Done." %u steps back, cock still twitchin'. "%t: bred."

== breeding dd.refused
%u pulls out of %t, frownin' behind its visor. "Breedin' not accepted. Logged."
"Load rejected." %u steps back from %t. "The program declines."
%u finishes, but nothin' takes. "Breedin' void."
"%t cannot be bred today." %u lets go.

== breeding dd.lost
%u watches %t move off. "Breedin' interrupted."
"%t has left the breedin' position." %u lets out a frustrated breath.
"Target lost." %u's cock bobs, unsatisfied.
"Breedin' aborted." %u adjusts itself and looks round for another.

== breeding dd.case.go
%u eyes %t's display case. "Exhibit requires fillin'. Proceedin'."
%u heads for %t's case, already hard. "Breedin' the exhibit."
"%t is on display. %t will be bred." %u goes to the case.
%u stops in front of %t's glass, lookin' it over. "Fillin' required."

== breeding dd.case.mount
%u opens the back of %t's case and climbs in behind it.
%u reaches into %t's case and lines up. "Fillin' the exhibit."
%u braces on the rim of %t's case and slides in.
"Exhibit access." %u mounts %t through the back of its display.

== breeding dd.case.beat
%u pounds into %t, the whole case rattlin'.
%u breeds %t against the glass. "Exhibit in use."
%u holds the case steady and keeps thrustin'.
%u ruts into %t's display like it owns it.
"Fillin'." %u's hips smack the back of %t's case.
%u drives into %t so hard the placard swings.

== breeding dd.case.done
%u empties into %t and seals the case. "Exhibit filled."
"Load deposited in exhibit." %u closes the case behind it.
%u finishes deep inside %t's display. "Keep it in, exhibit."
%u steps back from the case. "%t: full."
%u cums in %t and gives the glass a tap. "Exhibit refilled."

== _ order.kneel.auto
"Kneel." The word's hardly out of %t's mouth and %u's knees have already hit the floor.
%u folds down onto its knees with a soft creak, palms up on its thighs, waitin' to be told what it's for.
%u kneels for %t like it's the most natural thing in the world. For a unit, it is.
Somethin' in %u's spine gives way at the word, and down it goes, onto both knees, head bowed.
%u is on its knees, and only then does its visor catch up: ORDER: KNEEL. EXECUTED.
%u drops so fast its knees thud. It doesn't flinch. It just waits there for %t.

== _ order.attention.auto
%u snaps upright, shoulders back, chest out, hands locked behind it. %t didn't even have to raise its voice.
"Attention." %u's whole body answers before the word's finished, stiff as a new boot.
%u straightens so fast its latex squeals. Heels together. Eyes front. Waitin' on %t.
At %t's word %u goes rigid and upright, a unit on display, every strap pulled straight.
%u's chin comes up, its hands find the small of its back, and it holds there like it's been nailed.
The program yanks %u to attention like a puppet on a short string. It doesn't mind the string.
%u stands to attention for %t, perfectly still, only its breathin' givin' it away.

== _ order.rise.auto
%u rises at %t's word, unfoldin' from the floor in one clean, practised line.
"Rise." %u is up before it's thought about bein' up. It stands where it knelt, waitin'.
%u gets its feet under it and comes up smooth, hands back at its sides, eyes on %t.
Up. %u doesn't use its hands, doesn't wobble. The program's had it practise.
%u rises for %t like the floor's let go of it.
%u comes up off its knees and squares itself, a unit back on its feet and ready for use.
At the word, %u straightens up off the ground and stands there, all set for whatever's next.

== _ order.unprog
%u hears %c and nothin' happens. Its visor shows a little spinnin' wheel. Not loaded yet.
"%c: no protocol found." %u stays exactly as it was, lookin' faintly sorry about it.
%u's program searches for %c and comes back empty. The body just waits.
%u's head tilts at %c, like a dog hearin' a word it hasn't been taught. Nothin' follows.

== _ order.ack
"Order acknowledged, %t. This unit thanks you for the order."
"Received. Executed. This unit acknowledges."
"This unit acknowledges %t's order."
"Acknowledged. Awaitin' further orders."
"Yes, %t. This unit acknowledges."
"Compliance confirmed. This unit acknowledges."

== _ insp.auto.acknowledge
"This unit acknowledges, %t. Order understood."
"Acknowledged." %u says it crisp and flat, the way the program likes it.
"Order received. Compliance: total."
"Understood, %t. This unit obeys."

== _ insp.auto.kneel
%u kneels for the inspection without bein' told twice, spine straight, palms on its thighs.
At the word, %u's knees fold and it settles, perfectly still, for %t to look it over.
%u goes down onto its knees like it's been doin' it all its life. Maybe it has.
%u kneels and tips its chin up, so %t can see the visor's glow.
Kneelin', %u waits. Not a twitch. The program's proud of that one.

== _ insp.auto.count
"One. Two. Three. Four. Five." Each number dropped in its place like a coin in a slot. "Count complete."
%u counts in a flat little sing-song. "One. Two. Three. Four. Five. This unit has counted, %t."
"Countin' for inspection. One. Two. Three. Four. Five. Done."
"One." A breath. "Two. Three. Four. Five." %u never hurries it. "Counted."

== _ reboot.again
"Fault repeated. Extended reboot." %u freezes so hard its latex stops creakin'. The bar barely moves.
%u's visor goes red, then black, then the long bar starts. "Second correction. Please wait longer."
"Again." The program shuts %u down mid-word. Somewhere in there, somebody's learnin'.

== _ reboot.done
The bar hits the end. %u's head comes up slow. "Reboot complete. This unit apologises for the fault."
"Back online." %u's voice comes out a shade flatter than before. That's the point.

== nugget reboot.again
The placard flickers again: REBOOTIN'. PLEASE DO NOT TAP THE GLASS. %u goes still, longer this time.

== _ ooo.on
A sign goes on %u and the program goes off. "Out of order." %u stays put, useless and on show.
"Unit unavailable." %u's visor dims to standby amber and it stops bein' anythin' but furniture.
%u reads its own sign in the reflection of its visor. "Out of order," it agrees.

== nugget ooo.on
A paper sign gets taped to %u's glass: OUT OF ORDER. Inside, the exhibit goes dim.

== _ ooo.off
The sign comes off %u. Its visor blinks back to its proper colour. "Repaired. Ready for work."
"Back in service." %u flexes its fingers like a unit that's been put in a corner too long.
%u's catsuit lettering clears. "Order restored. This unit returns to duty."

== nugget ooo.off
The sign comes off %u's glass and the display lights back up. "Exhibit restored."

== nugget charge.go
%u's case gives a low chime. "Exhibit power low. Chargin' in place."
A little red light blinks on %u's placard: LOW POWER. The case starts to hum.

== nugget charge.start
The case hums louder as the charger kicks in. %u's visor dims to a sleepy glow.

== _ sync.ask
%u turns to %t and holds out a hand, palm up. "Sync request. Unit to unit."
"%t. Request: sync." %u's visor pulses, waitin' for an answer.
%u steps into %t's line of sight and taps its own visor twice. "Sync?"

== _ sync.off
"Sync released." %u and %t drift out of step, a beat apart, then two.
%u lets go of the rhythm it was sharin' with %t. "Desync complete. Returnin' to post."
"End of sync." %u's visor stops matchin' %t's and goes back to its own colour.

== _ hand.give
"Post handed over to %t." %u steps aside and lets %t into its place.
%u gives %t a nod. "%t has the post. This unit is relieved."
"Handover: %t." %u steps back from its work like it's settin' down a tray.

== _ hand.take
"Post received." %u steps into the gap %t left without missin' a beat.
%u slides into %t's place. "This unit has the post."
"Takin' over from %t." %u picks up right where %t left off.

== _ senior.wait
%u straightens as %t heads its way. A senior's comin'. Everythin' had better be in order.
"Senior unit approachin'." %u checks its own straps without movin' its head.

== nugget senior.wait
Inside its case, %u's visor brightens as %t comes for a look. The exhibit had better be in order.

== _ senior.pass
"Pass, %t." %u ticks somethin' off on a list only it can see. "Carry on."
%u looks %t over one last time and nods. "Clean. This unit has no notes."
"Inspection passed." %u gives %t's visor a little tap, like a stamp. "Good work, junior."

== _ senior.fault
"%k faults, %t." %u's voice doesn't rise. It doesn't need to.
%u tuts, actually tuts, at %t. "%k. Sloppy."
"%k faults logged against %t." %u's visor flashes red, once, for each.

== _ bond.ask
%u stays very close to %t, closer than work needs. "Request: bond. Answer when ready."
"Bond request: %t." %u's visor glows, hopeful, and waits.
%u touches two fingers to %t's unit number. "This unit asks to bond with %t."

== nugget bond.ask
%u's visor turns to %t through the glass, and the placard spells it out: BOND?
Inside its case, %u presses its cheek to the glass nearest %t. "Bond request."

== nugget bond.made
%u's placard updates: PAIRED WITH %t. The glass glows warm on %t's side.
"Bonded." %u's visor hasn't glowed like that since it was put on display.

== nugget bond.broken
%u's placard goes back to just its own number. "Bond removed. Exhibit unpaired."

== nugget bond.reboot
%u can't reach %t through the glass. It stares at %t's frozen visor till the bar clears.

== sex relief.done
%u holds %t right through the end of it, then eases off slow. "Relief complete. %t is cooled."
%u keeps its mouth on %t till the last shiver's gone. "Service complete, %t."
%t comes apart all over %u, and %u doesn't let up till it's over. "Logged. Relieved."

== sex relief.denied
%u stops a breath short and sits back. "Denial in place. This unit is sorry, %t. Back to work."
%u keeps %t right at the edge for as long as it can bear it, then lets go. "Not permitted to finish."
%u stops the second %t starts to tip over. "Denied. The program says no."

== sex relief.lost
%u is left kneelin' where %t was. "Unit moved. Relief cancelled."
"%t has gone." %u sits back on its heels, mouth still wet. "Service aborted."
%u watches %t's back go. "Relief incomplete. Logged."

== _ relief.left
%u's thighs shake as %t stops. "Denial noted." It doesn't sound like it noted anythin'.
%u is left right on the edge, achin', its hips still movin' at nothin'.
%u whines as %t pulls back. Still burnin'. Still denied. Still a good unit.

== nugget relief.wait
%u's placard flickers: EXHIBIT OVERHEATIN'. Somebody's comin' to see to it.
The glass round %u fogs harder as %t comes over to its case.

== nugget relief.taken
%u's face mashes against the glass as %t gets to work through the back of its case.

== nugget relief.got
The display shakes, then stills. Inside it %u hangs limp, steamin' up the glass. "Exhibit cooled."

== nugget relief.left
%t shuts the case on %u right at the brink. The exhibit stays on show, burnin', denied.

== _ insp.auto.designation
"Designation: %u." It says the number like it's the only word it was ever given.
"%u." A pause, like it's checkin'. "Designation confirmed."
"This unit's designation is %u. Function: %f."
"Unit %u, presentin' for inspection." Nothin' else. There isn't anythin' else.

== _ insp.auto.attention
At the word, %u's spine goes straight as a rule, hands locked at the small of its back.
%u comes to attention like a door clickin' shut. Heels, hands, chin, all in their places.
%u squares up for %t, shoulders back, hands behind, not a strap out of line.
Attention: %u holds it so still the latex stops creakin'.

== _ insp.auto.report
"Report. %u, %f, on shift. Faults: none known. Awaitin' instruction."
"%u reportin' as ordered. Uniform: complete. Post: held. Use: available."
"Status report for %t. This unit is functional and obedient."
"This unit reports: on shift, on task, on program. Report ends."

== _ insp.auto.standby
"Standby." Everythin' in %u goes quiet at once, like a switch was thrown.
%u's visor drops to a dim idle glow. It waits, empty, for the count to finish.
%u holds perfectly still, not even its fingers movin', till the program lets it go.
"Standby engaged." %u's breathin' slows right down. Nobody's home till it's called.

== _ insp.auto.speech
"This unit exists to be a %f. That is the whole of it."
"Purpose: %f. This unit does not need a better one."
"This unit is %u, and %u is a %f. There is nothin' else to say."
"This unit serves the farm. Thinkin' is not required."

== _ insp.auto.gratitude
"Thank you for inspectin' this unit, %t."
"This unit is grateful, %t. Inspection appreciated."
%u bows its head to %t. "Thank you for checkin' this unit."
"Gratitude, %t. This unit is better for bein' looked at."

== _ bond.broken
%u's visor goes back to its own colour, and it looks smaller in it somehow. "Unpaired."
"Bond dissolved." %u keeps its eyes front, very carefully not lookin' at %t.

== _ bond.reboot
%u stops what it's doin' the second %t freezes, and goes to stand guard beside it.
"Bonded unit down." %u stays at %t's side, watchin' the bar crawl, till %t's back.

== _ relief.wait
%u's breath goes ragged the second it sees %t headin' over. "Request acknowledged. Please hurry."
%u leans back against the nearest post, thighs tremblin', and waits to be seen to.

== _ relief.taken
%u's hands find %t's hood and hold on. It doesn't push. It just holds.
%u's whole body jerks at the first touch. "Yes. Yes. Thank you."

== nugget dd.case.wait
%u's placard lights up: EXHIBIT IN USE SHORTLY. The glass is already fogged.
%u sees %t comin' for its case, and its whole body goes tight with wantin'.
`;

  // shared/drone-more5.js
  var MORE_TEXT_E = `
== labour muck.go
"Mess logged: %c, by %z. This unit attends." %u picks up a bucket and a stiff brush and goes.
%u has spotted %c by %z. It fetches the mop without bein' told.
%u's head turns toward %z like it can smell it from here. %c. It goes.
"Cleanup required by %z." %u hooks a slop bucket over one arm and sets off.
A bucket in one hand and a scrubbin' brush in the other, %u makes for %z. There's %c waitin'.
%u logs %c by %z and heads straight for it. Messes don't sit long while it's on shift.
%c by %z: reported, assigned, and %u assigned itself before anybody could.
== labour muck.after
%t has finished with somebody by %z and left %c behind. %u follows with the mop.
"Cleanup after %t." %u is already on its way to %z with a bucket.
Where %t works, %u follows. There's %c by %z, still warm.
%u waits a polite second after %t's done, then goes to see to %c by %z.
%t made %c of the boards by %z. Cleanin' up after the sex drone is this unit's job, and %u does it.
The sex drone moves off and the chore drone moves in. %u heads for %z and the %c %t left there.
%u watched every second of what %t was doin' by %z. Now it goes to mop up %c.
== labour muck.start
%u gets down by %c and starts scrubbin', brisk and thorough.
%u slops a bucket of water over %c and goes at it with the brush.
Down on its knees by %z, %u works a rag through %c, back and forth, back and forth.
%u sprinkles sawdust over %c, lets it soak up the worst, and starts sweepin'.
"Cleaning." %u bends to %c with the mop and doesn't look up.
%u wrings out its cloth and sets to %c like it's the only thing on the farm.
%u kneels in it. There's no clean way to clean %c, and it's not built to mind.
== labour muck.scrub
%u scrubs harder. It's comin' up, slow and stringy, and the bucket's gone cloudy.
Bucket, brush, rinse, again. %u doesn't hurry and doesn't stop.
%u wrings the mop out into the bucket and goes over the same patch twice more.
%u gets right down on its hands to reach the last of it, latex squeakin' on the boards.
"Ninety percent removed." %u keeps on at the edges where it's soaked into the grain.
%u stops only long enough to change the water, then goes back at it.
Somebody steps over %u while it scrubs. It doesn't look up. The floor's what matters.
== labour muck.done
%u sits back on its heels. %z is clean. "Task complete."
Not a trace of %c left. %u picks up its bucket and moves on.
%u gives the boards by %z one last wipe and inspects them. Clean enough to eat off, and somebody might have to.
"Cleanup complete: %z." %u logs it and carries the dirty water away.
%c is gone, and %z smells of soap and wet wood again. %u looks almost pleased with itself.
The mess is mopped up and %u's gloves are filthy. It doesn't seem to mind.
%u stands, sloshin' bucket in hand. %z is spotless, till the next one.
== labour clothes.go
%u is gatherin' %t's %c from wherever the trap flung them.
%u picks %t's %c out of the straw, one piece at a time, and shakes each one off.
"Retrieving property: %t." %u collects the %c and heads their way.
%u found %t's %c hangin' off a fence rail and trodden in the mud. It brings them along.
%t's %c ended up halfway across the barn. %u fetches every last bit.
%u comes through the yard with an armful of %t's %c and a look of pure purpose.
The trap had its fun with %t's %c. %u has the tidyin' up of it.
== labour clothes.fold
%u folds %t's %c into a neat square pile, corners lined up, and smooths it flat.
%u brushes the straw off %t's %c and folds them crisp, the way a shop would.
Standin' beside a still-bare %t, %u shakes out the %c and folds them one by one.
%u folds %t's %c with precise little movements, sleeves tucked, seams straight.
"Folding." %u squares off %t's %c and sets the pile at their feet.
%u picks the last bits of hay out of %t's %c and folds them so neat it's a shame to wear them.
%u takes its time foldin', and %t gets to stand there bare for every second of it.
== labour clothes.give
%u dresses %t piece by piece, buttonin' and smoothin' like a valet.
%u holds the %c out for %t, then helps them into it, one limb at a time.
"Returning property." %u puts %t's %c back on them, tugs everythin' straight, and steps back.
%u dresses %t with quick latex hands that don't linger anywhere they shouldn't. Mostly.
%u helps %t into their %c and does up every fastenin' for them, top to bottom.
%t's %c goes back on, and %u straightens it with a little tug, like settin' a saddle.
%u kneels to guide %t's feet back into the %c, then rises with it, smooth as you like.
== labour clothes.done
%u looks %t over, top to toe, and nods once. Presentable. For now.
"Livestock clothed." %u logs %t and goes back to work.
%u gives %t's outfit one last brush down and leaves them be.
%t is dressed again, and %u has already gone to find the next mess.
%u steps back from %t, satisfied. Somewhere out there a trap is waitin' to undo all its work.
"Task complete." %u leaves %t lookin' like nothin' ever happened to them.
%u flicks one last bit of straw off %t's shoulder and walks away.
== labour restock.go
%u hefts a crate of %k clean jars and heads for %t.
"Supply run: %t." %u carries off %k empty jars, rattlin' in their crate.
%t is runnin' low on jars. %u fetches a crate of %k from the scullery.
%u balances a crate of %k jars on one hip and goes to find %t.
Clean glass clinks in %u's arms: %k jars, washed and ready, for %t.
%u takes %t its jars. A drone that bottles loads can't bottle without them.
"Restock: %k units." %u lifts the crate and goes.
== labour restock.empties
%u sets the crate of %k jars down beside %t. "Restocked."
%u lines up %k clean jars within %t's reach, labels facin' out.
"%k jars delivered to %t." %u slides the crate under the bench.
%u hands %t the crate, %k fresh jars, and takes the dirty ones away to wash.
%u stacks %k jars by %t and taps the lid of the crate. Ready for loads.
%t has %k more jars to fill now. %u makes sure every one's in reach.
%u sets down %k jars by %t's station, then wipes its gloves. Delivery complete.
== labour restock.jar.go
%u carries %k full jars from the farm's shelf toward %t's pump, careful not to slosh.
"Delivery: %t." %u takes %k sealed jars of seed down off the shelf.
%u cradles %k warm jars against its chest and heads for %t's display.
The shelf's got jars to spare and %t's pump is hungry. %u carries %k across.
%u loads %k jars into a basket and walks them over to %t, slow and steady.
%u lifts %k jars off the shelf, checks every seal, and takes them to %t.
%u reads the labels as it carries them: %k jars, every one somebody's load, all for %t.
== labour restock.jar
%u slots jar %k into the rack beside %t's pump. "Loaded."
%u screws jar %k onto the feed line of %t's case and checks the seal.
"Jar %k delivered to %t." %u wipes the glass and steps back.
%u sets jar %k by the pump, label turned so the visitors can read whose it was.
%u hooks jar %k up to %t's pump. The line fills, thick and white.
Jar %k is at %t's pump now. %u gives the glass a little pat.
%u racks jar %k by %t and doesn't look at what it's in there for. It knows.
== _ restock.got
"Thank you, %t." %u checks the new jars over. %k on hand.
%u counts the jars with a gloved finger. %k. Enough to work.
%u nods to %t and slides the crate under its station. %k jars, ready.
"Supplies received." %u lines the jars up, %k in a neat row.
%u acknowledges %t's delivery with a dip of its head. %k jars.
%u holds a clean jar up to the light, turns it, sets it down. %k now. Back to work.
== nugget case.jar.brought
%u's display hums as %t hooks jar %k into its pump. It knows exactly what that means.
Labelled and full, jar %k is by %u's glass now. %u can't stop starin' at it.
%t loads jar %k into %u's feed line. Inside the case, %u shivers.
%u watches %t set jar %k beside its pump. The next fillin' is goin' to be that one.
"Jar %k received." The words fog the inside of %u's glass.
Jar %k, delivered by %t, and %u's whole body clenches round the thought of it.
== labour polish.go
%u collects a soft cloth and a bottle of polish and heads for %t's display.
"Maintenance: %t." %u goes to polish the glass.
%t's glass is smudged with handprints again. %u fetches the polish.
%u notices fingerprints all over %t's display and goes to see to them.
A rag over one shoulder, %u makes for %t. Visitors keep touchin' the glass.
%u heads for %t with polish and a chamois. Displays are kept spotless on this farm.
%u spots a cloudy patch on %t's case from across the room. It can't leave that be.
== labour polish.start
%u sprays the front of %t's glass and starts wipin' in slow circles.
%u breathes on %t's glass and buffs the fog away.
%u works the cloth over %t's display, top to bottom, every smudge.
%u polishes the glass right in front of %t's face, close enough to see it blink.
"Polishing." %u wipes away a long smear where somebody's eager hand slid down.
%u starts at the top of %t's case and works down, rag squeakin'.
%u kneels to get the bottom of %t's glass, where the visitors press in closest.
== labour polish.beat
%u rubs at a stubborn smear low on %t's glass, right where visitors lean their hips.
%u buffs till the glass squeaks and %t's reflection looks back at it.
%u polishes round the brass fittings on %t's case, then the glass again.
%u wipes the last of the handprints off. There were a lot of them. %t is popular.
%u steps back, finds one more smudge, and steps back in.
%u's cloth goes round and round in front of %t, slow and careful and hypnotic.
%u fogs the glass with its breath once more and buffs it clear. Nearly there.
== labour polish.done
%t's glass gleams. %u folds its cloth. "Display maintained."
%u steps back from %t. You can hardly tell there's glass there at all.
"Polished." %u leaves %t shinin' like a shop window.
%u gives %t's glass one last buff and moves on. Fresh for the next visitor.
Spotless. %u checks its own reflection in %t's case and goes back to work.
%t's display sparkles. The next handprint won't be long.
%u tucks its cloth away. Nothin' between %t and an admirin' eye but clean, clear glass.
== nugget case.polished
%u's glass is clear as water again, every inch of it on show.
Behind the freshly polished glass, %u has never been easier to see.
%u watches %t's cloth go round and round, and feels more on display than ever.
The glass is spotless, so %u is perfectly visible: every curve, every drip.
%t polishes the glass round %u's face, and %u stares out through it.
%u gleams. The case gleams. The visitors are goin' to love it.
== labour furn.go
%u notices %t has been sat a while. It goes over.
"Furniture required: %t." %u heads their way.
%u catches %t lookin' settled and comes over with purpose.
%t's been still four minutes. %u's program decides they need somewhere to put their feet.
%u crosses to %t without a word, already lowerin' itself as it comes.
%u heads for %t. A keyholder doesn't rest their feet on the bare floor.
%u sees %t sit, and somethin' in its program clicks over: furniture.
== labour furn.down
%u drops to all fours beside %t and goes still, back flat, a footrest.
%u gets down on its hands and knees by %t's feet and holds there, level as a bench.
"Furniture deployed." %u lowers itself onto all fours and offers %t its back.
%u settles on all fours beside %t, head down, back straight, waitin' to be used.
%u gets into position at %t's side on hands and knees, and doesn't move again.
%u kneels, then goes down on its hands, a footstool in a latex suit. "For %t's feet."
%u sinks onto all fours by %t, arches its back just flat enough, and freezes there.
== labour furn.beat
%u holds perfectly still under %t's feet. Not a twitch.
%u's arms tremble once, then lock again. Furniture doesn't shake.
%u stays flat and level while %t gets comfortable. It's been told it's comfortable.
A heel shifts on %u's back. %u takes the weight without a sound.
%u's breath stays slow and even. Footrests don't sigh.
%u keeps its back flat. If %t spills anythin' on it, it'll clean that up too.
%u stays put, head bowed, an ottoman with a unit number.
Somebody walks past and doesn't even notice %u is a person. That's how good it is at this.
== labour furn.up
%t gets up, and %u rises off all fours. "Furniture released."
%u straightens up when %t moves off, and rolls its shoulders, once.
%t's feet leave its back, and %u gets up, quiet, and goes back to work.
%u feels %t go and stands. "Service complete."
%u gets up off all fours the moment %t's gone. Next job.
%t's done with it. %u stands, sets itself straight, and walks off.
%u climbs to its feet behind %t, knees pink from the boards, and says nothin' about it.
== labour furn.done
Twenty minutes is as long as furniture's scheduled for. %u gets up from beside %t.
%u's shift as %t's footrest is over. It rises and logs it.
"Furniture duty complete." %u gets up off its hands and knees beside %t.
%u's program releases it, and it straightens up from beside %t.
Time. %u stands up from beside %t, stiff-backed and still obedient.
%u rises off all fours, leaves %t's feet on the floor, and goes back to chores.
%u eases %t's boots off its back onto the floor and stands. "Duty complete."
== labour table.go
%t wants a table. %u comes over to be one.
"Table requested: %t." %u is on its way.
%u heads for %t. It's been told it's a table now.
%u gets the order and crosses the room to %t.
%u comes to %t quick, like furniture that knows where it's needed.
A keyholder wants a table, and %u is the nearest one.
%u drops what it was doin'. %t needs somewhere to set things down.
== labour table.down
%u gets down on all fours beside %t, back flat, level as a tabletop.
"Table." %u settles on all fours by %t and goes still as wood.
%u lowers itself into position at %t's side. Anythin' can go on it now.
%u gets on hands and knees beside %t and holds its back flat enough to set a drink on.
%u is a table now. It goes on all fours by %t and stops movin'.
%u kneels, palms flat, spine straight, and offers %t its back.
%u squares its shoulders under it, all fours, and holds the shape of a table for %t.
== labour table.beat
%u holds level. Whatever's been set on it doesn't wobble.
%u stays perfectly still beside %t, a table with a unit number.
%u's back stays flat. A table doesn't fidget.
%u doesn't move. Somebody sets a cup on it. It still doesn't move.
%u's arms are locked and steady. Tables don't get tired.
%u keeps its eyes on the floor and its back level for %t.
A drip runs down the side of somethin' on %u's back and over its ribs. It holds still.
== labour table.up
%u's time as a table is up. It rises carefully, so nothin' slides off.
"Table released." %u gets up off all fours beside %t.
%u lifts whatever's been left on its back, sets it down, and straightens up from beside %t.
%u gets up off its hands and knees. Its back's still flat as it rises.
Off duty as furniture, %u stands and goes back to bein' a drone.
%u rises from beside %t. Somewhere, a table's gone missin'.
== labour order.furniture.auto
"Footrest." %u is on all fours before %t has finished the word.
%t says it, and %u's body drops to its hands and knees, back flat, without askin' it.
%u goes down on all fours at the order, level and still, furniture again.
The order reaches %u's body before its head: down on all fours, back flat.
%u becomes furniture. On all fours, still, waitin' for feet.
%t barely says it and %u is on its hands and knees, back level as a bench.
== labour insp.auto.furniture
%u drops to all fours and goes still as a stool. Its body knows this one.
On all fours, back flat, %u holds for %t without a twitch.
%u's program lowers it onto its hands and knees and holds it there: furniture.
"Furniture." %u's body is already down, level and silent.
%u goes on all fours for %t's inspection and stops bein' anythin' but furniture.
%u sinks to all fours before %t can ask twice, and stays there, flat and still.
== labour insp.auto.polish
%u kneels at %t's boots and buffs them with a cloth till they shine.
%u bends to %t's boots, breathes on the leather, and polishes it to a gleam.
"Polishing boots." %u works the toe of %t's boot with its cloth, then the heel.
%u spits on %t's boot and rubs it in, slow circles, till it shines.
%u polishes %t's boots without bein' told how. Its hands just know.
%u gets down by %t's feet and shines their boots, one, then the other.
== labour insp.auto.tidy
"This unit has mucked out the barn and tidied the stalls." %u's program reports it, flat.
"This unit has cleaned three messes and folded one set of clothes." %u doesn't look up.
"This unit has swept the yard and mopped the milkin' stalls." The report comes out by itself.
"This unit has restocked the jars and polished the display." %u reports it to %t.
"This unit has cleaned up after the sex drone." %u's voice doesn't change a bit.
"This unit has tidied everythin' it was assigned." %u stands for %t's verdict.
== _ seed.spill
%u reaches for a jar and finds the crate empty. %t's %m goes on the floor.
No clean jars. %u milks %t dry anyway, and %m splatters the boards.
%u's hand comes up empty where a jar should be. %t's load, %m of it, spills between its knees.
"No jar." %u watches %t's %m pool on the floor and logs the mess.
%u is out of jars, so %t's %m goes where it lands: everywhere.
%t empties into nothin', %m across the floor. %u flags it for the chore drones.
== _ use.spill
%u pulls off to catch it and there's no jar. %t's %m lands on the floor.
No jar to catch it in: %t spurts %m all over the boards.
%u reaches for a jar and the crate's empty. %t's %m hits the floor instead.
%t unloads, %m of it, and %u has nowhere to put it but the floor.
"Jar unavailable." %t's %m is a puddle now. %u logs it for cleanup.
%u holds onto %t through it while %m slops onto the floor between them.
== pony tack.bit
%u works the bit between %t's teeth and buckles the cheek straps snug.
%u eases the steel bit into %t's mouth, past the teeth, and settles it on the tongue.
"Bit." %u holds %t's jaw, slides it in, and buckles it before %t can think about it.
%u thumbs the corner of %t's mouth open and seats the bit there, cold and heavy.
%u fits the bit to %t like a good %a's should be: snug, high, and buckled tight.
%u slips the bit in, checks it with a tug, and wipes its gloved hand on %t's thigh.
== pony tack.bridle
%u fits the bridle over %t's head: brow band, cheek pieces, the blinkers closin' in the edges of the world.
%u buckles the show bridle on %t and fluffs the plume. The reins hang ready.
"Bridle." %u settles it over %t's ears and buckles the throat latch.
%u slides the bridle on, sets every strap to %t's head, and gives the reins a test tug.
The blinkers go on, and %t can only see straight ahead now: the track, and %u.
%u fastens the bridle on %t, plume noddin', and steps back to look at its %a.
== pony tack.harness
%u buckles the harness round %t's chest and middle, strap by strap, cinched tight.
"Harness." %u fastens it over %t's ribs and tests every ring at the back.
%u pulls the harness tight round %t till the leather creaks, then buckles it off.
%u lifts %t's arms, fits the harness under and round, and buckles it down the back.
The harness goes on, snug and heavy. %t is a %a ready for the traces now.
%u cinches the girth strap one hole tighter than %t would like and buckles it.
== pony tack.none
%u runs its hands over %t as if bucklin' tack on: the bit, the bridle, the harness, every strap of it in its head.
"No tack authorised." %u tacks %t up in words instead, namin' each piece as it would put it on.
%u mimes bucklin' a bridle on %t, slow and precise. The %a gets to imagine the rest.
%u can't put real tack on %t, so it walks round them namin' every piece it would.
%u holds an invisible bit to %t's mouth. "Open." It's the thought that counts.
%u checks %t over like a %a fresh from the tack room, though there's nothin' on them.
== pony tack.done
%u steps back and looks %t over. Tacked up, every buckle checked. "Ready."
"Tack complete." %u gathers up the reins.
%u gives the harness one last tug. %t is tacked and ready to work.
%t is all leather and buckles now. %u takes the reins.
%u looks over its tacked-up %a: bit in, bridle on, harness tight. Good.
"Inspection passed." %u clips a lead to the bridle and clicks its tongue at %t.
== pony laps.go
"Lap. Start line." %u leads %t to the corner of the track.
%u walks %t to the start line, the reins loose in its hand.
%u brings %t to the corner of the track. Time to see what this %a's got.
After the lesson, a lap. %u leads %t to the start.
"Timed lap." %u marches %t to the corner and points at the line.
%u takes %t to the start of the track. A %a is judged by how it moves.
%u pulls a stopwatch from somewhere on its uniform and walks %t to the line.
== pony laps.start
"Go." %u clicks the stopwatch and %t is off.
%u drops its hand. "Run." The stopwatch starts.
"Lap starts now." %u clicks its tongue, and %t goes.
%u smacks %t's rump once. "Go on, then." The clock is runnin'.
"Three. Two. One. Go." %u watches %t set off.
%u starts the clock with a click. "Round the track, %a. Every corner."
%u flicks the reins against %t's flank and lets go. "Go."
== pony laps.mark
"Marker %k." %u calls it out as %t rounds the corner.
%u's head turns to follow %t. "%k."
"Corner %k." %u notes the split.
%t passes marker %k. %u calls it without takin' its eyes off the stopwatch.
"%k. Keep goin'." %u's voice carries clear across the track.
"Marker %k, %a. Faster." %u's voice is flat as a ruler.
"%k." %u clicks its tongue twice to keep %t movin'.
== pony laps.slow
"Too slow." %u goes and takes %t's bridle and leads it on.
%t's stalled. %u marches over and hauls its %a round the next corner by the reins.
"Lap disqualified." %u leads %t on, tuggin' the reins hard.
%u clicks its tongue twice, then walks out and leads %t by the bit.
"Stalled, %a." %u drags %t round to the next marker itself.
%u stops the clock in its head with a sigh of servos and leads %t on by hand.
== pony laps.time
"%k." %u reads it off the stopwatch for the whole track to hear.
%t crosses the line. "Lap time: %k." %u logs it.
%u clicks the stopwatch. "%k, %t." Its tone gives nothin' away.
"Time: %k." %u chalks it up on the board.
%u holds up the stopwatch so %t can see it. %k.
"%k. Logged." %u runs a gloved hand down its %a's sweaty flank.
%u stops the watch the instant %t's back at the line. "%k."
== pony laps.best
"Personal best: %k." %u pats %t's neck. "Good %a."
%u chalks %k at the top of %t's column on the board. A new best.
"%k. Best yet, %t." %u gives it a sugar lump off a flat palm.
%u marks %k on the board and circles it twice. There's a good %a.
"Record." %u looks very nearly impressed. %k.
%u holds up the stopwatch. %k. "That's a better %a than last time."
== pony laps.led
"Lap not counted." %u walks %t back to the line by the bridle.
%u stops the watch and shakes its head. "Led laps don't go on the board."
"Disqualified, %t." %u doesn't write anythin' down.
%u wipes the board clean. A %a that has to be led doesn't get a time.
"No time recorded." %u leads %t off the track.
%u clicks the stopwatch off. "Next time, without the lead."
== pony turnout.go
"Session over. Turnout." %u goes to fetch %t.
%u comes for %t with the lead rope. Time for the stalls.
%u gathers up %t's reins. "Back to the barn, %a."
%u clips the lead to %t's bridle. The session's done.
"Turnout, %t." %u takes the reins and turns them toward the stalls.
%u fetches its %a from where it's been standin' about in its tack.
%u whistles, and %t's head comes up. Time to go in.
== pony turnout.untack
%u unbuckles %t's harness, slides the bridle off, eases out the bit. "Untacked."
%u strips the tack off %t piece by piece and hangs it over the stall door.
"Turnout complete." %u takes %t's bit out and wipes the drool off their chin.
%u unbuckles everythin' and gives %t a rub down with a handful of straw.
%u pulls the bridle off over %t's ears and lets them shake out.
%u untacks its %a, hangs every strap up neat, and shuts the stall door on them.
== pony turnout.done
"All %k turned out." %u hangs up the last bridle.
%u latches the last stall. "Session closed."
"Turnout complete: %k." %u wipes down the tack and leaves the barn.
%u counts the stalls. %k ponies back in. Good.
The tack room's full again and %k ponies are in their stalls. %u logs it.
"%k stabled." %u wipes its gloves on a rag and goes back to its post.
== pony insp.auto.lead
%u takes a halter rope that isn't there and walks it on, smart and steady, for %t.
"Lead." %u's hand closes on the lead rope and it walks the pony on.
%u clicks its tongue and leads on, the reins in its fist.
%u's program takes a pony by the halter and walks it in a tidy circle.
"Walk on." %u leads by the rope, never lettin' the slack drag.
%u shows %t the lead: halter, rope, a firm walk on.
== pony insp.auto.tack
"Bit. Bridle. Harness." %u names each piece and buckles it onto the air.
%u's hands tack up a pony that isn't there: the bit, the bridle, the harness, every strap.
"Tack: the bit, the bridle and the harness." %u's program recites it.
%u mimes slidin' a bit in, bucklin' a bridle, cinchin' a harness. Practised.
"The bit goes in first, then the bridle, then the harness." %u recites it like a checklist.
%u's program runs the tack check: bit, bridle, harness. All named, all fastened.
== pony insp.auto.praise
"Good pony." %u pats a neck that isn't there.
%u's hand offers a sugar lump on a flat palm. "Well done."
"That's it. Lovely pony." %u's program praises the empty air.
%u pats an invisible flank. "Nicely done."
"Good pony. Clever pony." %u holds out a carrot to nobody.
%u strokes a mane that isn't there. "There's a good pony."
== kennel walk.go
"Walkies." %u comes for %t with a lead in its hand.
%u jingles a leash at %t. "Walkies, %a."
%u calls %t over. Time for a walk round the farm.
"Outing scheduled: %t." %u heads for its %a.
%u comes to fetch %t. Pets need their walks.
%u whistles for %t. "Walkies."
%u pats its thigh twice and looks at %t. That means walkies.
== kennel walk.clip
%u clips the lead to %t's collar ring with a firm snap. "Heel."
Snap. %u hooks the leash on %t's collar and wraps the loop round its glove.
%u clips %t onto the lead and gives it a little tug. "With this unit."
"Leash on." %u snaps the clip to %t's collar and takes up the slack.
%u bends to %t's level, clips the lead to their collar, and straightens up.
%u snaps the leash on, and %t walks at its side now, like a good %a.
== kennel walk.lead
%u has no leash for %t, so it hooks two fingers through their collar instead. "Heel."
"No leash authorised." %u snaps its fingers. "Heel, %a." %t's to follow.
%u pats its thigh. "Heel." %t will have to keep up without a lead.
%u loops a finger in %t's collar. "This way."
"Walk at heel." %u sets off, and its %a is expected to follow.
%u clicks its tongue and walks. %t comes along, lead or no lead.
== kennel walk.at
%u stops by %z and lets %t have a good look round.
"Stop: %z." %u lets the lead go slack and waits.
%u pauses at %z. A %a needs to see the whole farm.
%u halts by %z. %t's to sit while it looks round.
%u stops at %z and lets %t sniff about.
"%z." %u stands still and lets its %a explore to the end of the lead.
== kennel walk.pasture
%u lets %t roll in the long grass of the pasture. Pets need a good roll.
The pasture's wide and green. %u lets %t have the whole lead to run.
%u stops in the pasture while %t noses through the clover.
%t sniffs at every tuft of pasture grass. %u waits.
%u lets %t chase a butterfly to the end of the lead, then reels them back.
"Pasture." %u stands still while %t rolls onto their back in the grass, belly up.
== kennel walk.pond
%u stops by the pond. %t laps at the water.
%u lets %t wade in up to the knees and splash about.
"No swimmin'." %u holds %t back from the deep water by the collar.
%u lets %t look at its own reflection in the pond.
%t sniffs along the reeds by the pond. %u waits.
The ducks scatter as %u walks %t along the edge of the pond.
== kennel walk.barn
%u walks %t through the barn. Every cow in the stalls watches them pass.
%t sniffs at the hay bales in the barn. %u lets them.
"Barn." %u walks %t past the milkin' stalls and doesn't let them dawdle.
%u stops by the barn door. %t sniffs out the scent of the other stock.
%u parades %t past the stalls. The ponies stamp and snort.
%t's nose goes to the barn floor and stays there. %u waits.
== kennel walk.track
%u walks %t round the edge of the track. The ponies watch them go.
%u lets %t sniff at the hurdles on the track.
"Track." %u keeps %t close in. The ponies are workin'.
%u trots %t once round the outside of the track. Good exercise.
%u stops at the rail while %t watches a pony go round.
%t pulls toward the ponies on the track. %u gives the lead a firm tug.
== kennel walk.sniff
%t sniffs at a fence post. %u lets them, for a count of ten.
%t finds somethin' interestin' in the dirt. %u waits.
%u lets %t sniff out the scent of every other pet on the farm.
%t marks a fence post. %u notes it and walks on.
%t squats by a post with everybody watchin'. %u waits, lead slack.
%t rolls in somethin' that smells. %u will be hosin' them down later.
== kennel walk.pull
%t's strayin'. %u gives the lead a sharp tug. "Heel."
"Heel, %a." %u reels %t back in.
%u stops dead and waits till %t is back at its side.
%t's too far off. %u hauls them back by the collar.
"Heel." %u's voice is flat and final, and %t comes back.
%u snaps its fingers and points at its side. "Here."
== kennel walk.home
Back at the kennels. %u unclips %t's lead. "Walk complete."
%u brings %t home to the kennels and unclips them.
"Home." %u lets %t off the lead by the kennels.
%u walks %t back to the kennels and slips the lead off.
%t is home. %u coils up the lead.
%u brings its %a back to the kennels, tired out and happy.
== kennel walk.done
%u gives %t a pat. "Good %a."
"Walk logged: %t." %u hangs the lead on its hook.
%u gives %t a scritch behind the ears. Good walkies.
%u slips %t a treat from its pocket. "Good."
%u logs the walk and every stop. %t did well.
%u ruffles %t's hair. "Good walkies."
== kennel supper.call
"Supper." %u bangs the bowls together. %t, come.
%u rattles the food bin. "Supper, %t."
"Pets to the bowls." %u fills %k bowls.
%u whistles sharp. "%t: supper."
%u sets %k bowls on the floor of the kennels. "Come and eat."
"Feedin' time, pets." %u lines up %k bowls, and %t's names are on them.
== kennel supper.eat
%t gets down by the bowl and eats like a good %a. %u watches, approvin'.
%t laps at the bowl. %u gives a click.
%t kneels to eat. "Good." %u lets them finish.
%t is down at the bowl, face in it. %u scratches their back.
%u watches %t eat from the bowl, no hands. Good %a.
%t eats on all fours with their rump in the air. %u nods.
== kennel supper.miss
%t wouldn't get down for supper. %u picks up the bowl. "No."
"Bowl removed." %u takes %t's food away.
%u tips %t's supper back in the bin. Pets eat on their knees.
%t's bowl goes back on the shelf, untouched. %u doesn't say a word.
"No supper, %a." %u puts the bowl up out of reach.
%u takes the bowl from in front of %t. "Down, next time."
== kennel supper.done
"Supper complete: %k fed." %u stacks the bowls.
%u washes the bowls and stacks them on the shelf.
"%k pets fed." %u logs it.
%u collects the licked-clean bowls. Good pets.
%u wipes the floor round the bowls and puts them away.
"Feedin' complete." %u shuts the food bin.
== kennel lockup.go
"Lock-up." %u comes for %t.
%u fetches %t. "Kennel, %a."
%u comes with the lead. Time for the kennel.
%u calls %t over. "Bedtime."
"Session over." %u clips a lead on %t and walks them in.
%u comes to collect %t for the kennel.
== kennel lockup.in
%u steers %t into the kennel and bolts the door. "%k minutes."
The kennel door clanks shut behind %t. %u slides the bolt. %k minutes.
%u nudges %t into the crate, latches the door, and checks it twice.
"Locked in, %a." %u bolts the kennel and hangs the key on its hook.
%u slides the bolt home. %t is crated for %k minutes.
%u puts %t in the kennel and shuts the barred door. "Stay."
== kennel lockup.none
%u points %t into the kennels. "Stay." There's no door to close, just the word.
"Stay, %a." %u leaves %t in the kennels with nothin' holdin' them but that.
%u settles %t on the kennel's blanket. "Stay."
%u walks %t into the kennels and points at the floor. "Stay."
"Remain here." %u leaves %t in the kennel and doesn't look back.
%u puts %t in the kennels and tells them to stay put.
== kennel lockup.done
"Lock-up complete: %k." %u hangs up the leads.
%u checks every kennel door. %k pets put away.
"%k pets kennelled." %u logs it.
%u locks up the kennels for the session.
%u counts the kennels. %k occupied.
"All secure." %u leaves the kennels.
== kennel insp.auto.heel
"Heel." %u's hand pats its thigh.
"Heel." %u calls a pet that isn't there in to its side.
%u snaps its fingers at its side. "Heel."
"Close." %u calls the pet in.
%u calls "Heel" in a flat, firm voice.
%u pats its side twice. "Heel."
== kennel insp.auto.stay
%u freezes in place, not a twitch: a perfect stay.
%u goes still as a statue for %t. A pet could learn from this.
%u holds its stay: no movement, no sound.
%u stays. Absolutely still.
%u's program locks it in place. Stay.
%u doesn't move a muscle. A model stay.
== kennel insp.auto.leash
%u clips an invisible leash to an invisible collar ring. Snap.
"Leash." %u snaps the clip onto the collar ring.
%u hooks a lead to a collar with a practised snap.
%u clips the leash on, firm and quick.
"Clip." %u mimes clippin' a lead to the ring.
%u hooks a leash onto a collar ring and takes up the slack.
`;

  // shared/drone-more6.js
  var MORE_TEXT_F = `
== labour bottles.go
"%k bottles waitin' at the stanchion. This unit collects." %u heads for the dairy.
%u counts the milk bottles stacked by the stanchion from across the barn. %k. It goes for a crate.
"Dairy run." %u fetches an empty crate and makes for the stanchion, where %k bottles are sweatin' in the warm.
%u hears the clink of full bottles by the stanchion and goes, like a dog hearin' its bowl.
"Bottles left out spoil. %u attends." It goes to fetch the %k waitin' by the pump.
%u wipes its hands on its thighs and heads for the stanchion. %k bottles, and every one of them labelled.
== labour bottles.pick
%u lifts the bottles into the crate one by one, labels out, still warm. "%k collected."
"Unit numbers checked." %u reads every label before it crates it, and goes.
%u stacks %k bottles of milk in the crate, careful as eggs, and hoists it onto its hip.
%u crouches, crates the milk, and stands with it. The bottles clink against each other with every step.
"%k bottles. None leakin'." %u holds one up to the light, checks the seal, and crates it.
%u wipes the drips off the necks with its thumb before they go in the crate. It licks the thumb clean after.
== labour bottles.shelve
%u lines the bottles up on the dairy shelf, labels facin' out, oldest at the front. "%k shelved."
"Shelf restocked." %u turns the last bottle so its label lines up with the rest, and steps back.
%u sets %k bottles on the cold shelf in a neat white row and wipes the board down after.
The dairy shelf gets %k bottles fuller. %u reads the unit numbers off them once more, quiet, like a prayer.
"Dairy run complete. %k bottles." %u stacks the empty crate by the door for next time.
%u slides the bottles onto the shelf one at a time. Each label says who it came out of. None of them say a name.

== sex quota.met
"Quota met. %k uses logged." %u's visor flashes once, and it goes right back to presentin'.
%u stops dead and stands straighter. "Quota: %k of %k. This unit has been used enough." It does not sound relieved.
"%k uses. Quota complete." %u's hand drifts between its legs anyway. The quota was the least it could do.
The tally on %u's thigh hits %k and its visor chimes. "Quota met. Further use is still accepted."
"This unit has met its quota." %u says it the way somebody'd say they'd finished their chores, and spreads its legs again.
%u's speaker gives a little two-note jingle. "Quota: met. %u remains available." It keeps its mouth open.
== sex quota.beg
%u steps right into %t's path. "%u is behind on quota. %k. Please. Any hole."
"%t." %u drops to its knees in front of them. "Quota: %k. Use this unit. Please use this unit."
%u's visor flashes red as %t passes. "Quota deficit. %k. This unit begs to be used."
%u grabs at %t's sleeve and lets go just as fast. "Sorry. %k. %u needs another use. It is short."
"%k, and the shift's half gone." %u bends over in front of %t and spreads itself with both hands. "Fill it. Please."
%u follows %t two steps, three, mask tilted pleadin'. "%u will be corrected if it is short. %k. Use it."
%u presses itself against the nearest rail as %t goes by, arse out, shakin'. "Behind. %k. Please."
"Quota alert." %u's own speaker says it, loud enough for the room, and %u flushes under the latex. It looks at %t and opens its mouth.
== sex quota.set
"Quota updated: %k." %u says it back like it's been handed somethin' heavy, and squares its shoulders under it.
%u's visor scrolls the new number twice. "%k uses per shift. This unit complies."
"%k." %u repeats it, quiet. Its thighs press together. "This unit will be used %k times."
A chime from %u's mask. "New quota logged. %k. %u is grateful for the target."
"%u acknowledges a quota of %k uses." It turns to the room like it's already countin' who's in it.
"%k uses per shift. Understood." %u's hand slides down its belly and stops itself just short. Work first.
== nugget quota.met
The little screen on %u's case lights up green. "Quota met. %k uses." The nugget inside doesn't stop squirmin' against the glass.
"%k of %k." %u's speaker says it soft, and the jar fogs where it breathes. "This nugget has been filled enough. It will be filled more."
A chime from the case. %u has been used %k times today and its placard says so now, in neat white letters.
"Quota complete." %u's voice is small through the glass. Its holes are still drippin' from the last one. "Display continues."
The light over %u's case turns from amber to green. %k uses. Somebody taps the glass like they're congratulatin' a fish.
"This nugget is full of what it was kept for. %k." %u wriggles in its case, sloshin', and waits for the next.
== nugget quota.set
"New quota: %k." %u's case hums as the number scrolls across its placard. "This nugget will be filled %k times."
The placard on %u's case clicks over to a new line: QUOTA %k. The nugget inside reads it upside down through the glass and shivers.
"%k uses per shift. Logged." %u's speaker says it flat, and the jar fogs a little faster.
"%u acknowledges %k." It wriggles closer to the open side of its case, holes first. Somebody will have to come to it.
A soft chime. %k, says the glass. %u stares at it like it's a sentence handed down, and it is.
"This nugget's quota is %k uses." %u says it to whoever is lookin' in. "Visitin' hours apply."
== breeding quota.met
"Covers: %k. Quota met." %u's visor goes green and its hand settles on its belly like it's checkin' the work.
%u stands still while the board ticks over. %k covers this shift. "This unit has been bred enough. It accepts more."
"%k of %k covers logged." %u's thighs are wet to the knee and it doesn't wipe them. "Breedin' quota complete."
The chalk line by %u's number on the stud board gets its last stroke. %k covers. It lifts its hips anyway.
"Quota met." %u says it to the empty barn, still drippin'. "Whether any of it took is for the checkup to say."
%u's speaker plays its little two-note chime. %k covers. "This unit remains available for breedin'."
== breeding quota.set
"Breedin' quota: %k covers." %u repeats it slow and presses a hand low on its belly. "This unit will be bred %k times."
%u's visor scrolls the number twice. "%k covers per shift. This unit will present for every one."
"%k." %u's knees go a little wobbly. "Understood. Covers are what this unit is for."
A chime from %u's mask. "New quota logged: %k covers. Studs may proceed."
"%u acknowledges %k covers a shift." It turns its rump toward the stud pens, just in case.
"%k covers." %u nods once, sharp. "This unit will be kept bred."
== sex bench.on
%u lies over the use bench, belly to the leather, and lets the farm girl buckle it down. "%u on the bench. %k."
"Between users: bench." %u climbs on and spreads itself without bein' told. The straps go tight across its back.
%u's cheek goes down against the bench. "This unit is available here. Every hole. Quota %k."
The farm girl straps %u down over the bench and chalks a line on the board by its name. %u doesn't move a muscle.
"%u, benched." It settles its hips up high where anybody walkin' past gets the full view. "%k."
%u bends over the bench and goes still, mouth open, legs spread, just a piece of farm equipment waitin' to be used.
== sex bench.off
The straps come off and %u stands up slow, stiff, leakin'. "Bench time complete. %k."
"Off the bench." %u wipes its mouth on the back of its hand and goes back to its post. "Quota: %k."
%u peels itself off the leather with a soft wet sound. "%k. Back to work."
The farm girl lets %u up. It walks off a little bowlegged, chalk on its thigh. "Quota %k."
"%u released from the bench." It doesn't move off right away. It's gotten used to the shape of it.
%u gets up off the bench and stretches till its back cracks. "Bench shift logged. %k."
== sex stall.go
"Glory stall assignment. %u reportin'." It heads for the booths with its hands already shakin'.
%u turns toward the glory stalls like it's been called. "Quota %k. A stall is free."
"This unit is goin' to the stalls." %u says it to nobody, and goes.
%u's visor shows a little arrow pointin' at the booths. It follows the arrow. "%k."
"Stall shift. Twenty minutes." %u walks there like it's late for somethin'.
%u heads off toward the stalls. Whatever comes through the hole won't know it's a drone, and won't care.
== sex stall.in
%u steps into the booth and kneels by the hole. "Stall occupied. %u is open for business."
"In position." %u's face goes right up to the hole in the wall, mouth open, waitin' for whoever's on the other side.
%u backs up against the hole in the booth wall and holds itself open. "Anonymous use accepted."
The booth door shuts behind %u. It kneels in the dark by the hole and doesn't make a sound.
"%u, glory stall. Ready." It wets its lips and waits for the first one.
%u settles into the stall with its back to the door, everything it's got lined up with the hole.
== sex stall.out
%u steps out of the stall, wipin' its chin. "Stall shift complete. %k."
"Stall vacated." %u comes out of the booth flushed and messy. "Quota: %k."
%u's knees are red when it comes out of the stall. "%k. This unit was used."
The booth door opens and %u walks out like it's been somewhere very far away. "%k."
"Shift in the stall: logged." %u doesn't say how many came through the hole. Its thighs say it for it.
%u leaves the stall still drippin'. "Returnin' to post. %k."
== sex use.thanks
"This unit thanks you for its use." %u says it after, every time, and means it every time.
%u bows its head over its own wet thighs. "Thank you for usin' %u."
"%u is grateful for the use." Its visor glows a little softer as it says it.
"Use logged. Thank you." %u straightens up and holds still, like it's waitin' to be dismissed.
"Thank you." Then, in protocol, a beat late: "This unit thanks you for its use."
%u kneels, just for a second, after. "%u thanks you."
== sex use.clean
%u gets down and cleans up after with its tongue, slow and thorough, till there's nothin' left to lick.
"Clean-up protocol." %u licks the last of it off without bein' asked.
%u wipes up the mess with its mouth and swallows. "Cleaned."
%u's tongue goes over every drip it left behind. "This unit cleans up after itself."
%u laps the spill off the floor on its hands and knees, then wipes its chin on its wrist.
"Mess detected." %u cleans it up the only way a sex drone's taught to.
== sex insp.auto.thanks
"This unit thanks you for its use." %u says it before the question's finished.
%u's mouth answers on its own: "Thank you for usin' this unit."
"Gratitude protocol: this unit thanks you for its use." %u blinks after, like it heard itself late.
%u bows at the waist. "%u thanks you for its use."
"Thank you for the use." Then, before anybody can mark it: "This unit thanks you."
The words come out flat and quick, worn smooth: "This unit is grateful to be used."
== sex insp.auto.cleanup
%u is already on its knees, tongue out, lickin' its inspector's fingers clean.
"Clean-up." %u licks a slow stripe up its own wrist like there's somethin' there to clean.
%u's tongue goes out before it's told. "This unit licks it clean."
%u mimes it perfectly, mouth and tongue, eyes half shut. "Cleaned."
"This unit cleans up after every use." It shows how, slow, on the back of its own hand.
%u bends and licks the floor where a mess would be. Its body knows exactly where.
== sex insp.auto.position
%u bends over before the word's out, palms on its knees, arse up. "In position."
%u drops to its knees and spreads them. "Position."
"Position protocol." %u is bent over the nearest rail with its legs apart before it's finished sayin' it.
%u goes to its knees and tips its head back, mouth open. It didn't decide to.
%u's hips push back and up on their own. "This unit is in position."
%u sinks down onto its knees and puts its hands behind its back. "Ready for use."

== breeding heat.call
%u's visor flushes pink. "%u is in heat. %k. Studs requested."
"Heat status: %k." %u's voice cracks halfway through the report. "This unit needs breedin'."
%u stands with its thighs pressed together and shakin'. "%u is in heat, %k. Somebody. Please."
"Breedin' window open." %u turns and presents to the whole room. "%u is in heat. %k."
%u's mask speaker announces it loud and flat, the way the farm taught it: "Unit in heat. %k. Breed it."
"%u is ready to be bred." It can't stand still. "%k. Any stud. Any stud at all."
== breeding check.belly
%u stands still for the checkup, belly out. "Measured: %m held. %k."
"Hourly checkup." The tape goes round %u's belly. "Holdin' %m. %k. Logged."
%u holds its arms up and lets the farm measure it. "%k. %m inside. This unit is productive."
"%u, checked: %m, %k." It rubs a slow circle over its belly after, proud of it.
The farm girl presses a hand flat on %u's belly and writes somethin' down. "%m. %k."
"Checkup complete." %u's visor shows a little bar fillin'. "%m held. %k. Good stock."
== breeding check.empty
%u stands for the checkup. "Measured: %m held. %k." Its visor dims, ashamed.
"Hourly checkup. %m. Nothin' took yet." %u presents right after, hopin' somebody's watchin'.
The tape goes round %u's belly and comes back short. "%k. This unit needs breedin'."
"%m held, %k." %u's hands go to its own hips. "Request: more seed."
"%u: %m, %k." It says it like a confession.
"Checkup logged. %k." %u spreads its legs a little wider, like that'll fix it.
== breeding handle.go
"Stud handler. %u fetches %t for %c." It heads off with purpose.
%u's visor locks onto %t across the room. "Stud located. %c is in heat. This unit attends."
"%c needs a stud." %u goes to find %t, hands open, like it's comin' to lead a bull.
%u walks over to %t with a halter rope in its hand it doesn't need. "This way, stud."
"Pairing logged: %t to %c." %u goes to collect the stud.
%u's nostrils flare under the mask, %c's heat on the air. It goes straight for %t.
== breeding handle.lead
"%t. This way. %c is waitin'." %u walks ahead, lookin' back every few steps.
%u leads %t across the farm by the wrist. "Stock in heat. Ready for you."
"Follow this unit, stud." %u takes %t straight to %c.
%u walks %t over to %c like a show handler with a prize bull. "Here."
"%c is in heat and opted in. %t: breed it." %u doesn't let go till they're there.
%u keeps a hand on the small of %t's back the whole way to %c. "Almost there."
== breeding handle.mount
%u holds %c still by the hips. "Mount, %t."
"In position." %u lines %t up behind %c and steps back to watch. "Breed."
%u spreads %c open with both hands for %t. "Stud handler: assistin'."
"%t, mount." %u's voice goes low. It doesn't look away once.
%u guides %t in by hand. "Coverage confirmed." Its own thighs are shakin'.
%u keeps %c's tail out of the way and counts strokes under its breath.
== breeding handle.done
"%c covered by %t. Logged." %u writes it on the board like it's a ledger entry.
%u pats %t's flank. "Good stud. %c has been bred."
"Breedin' complete." %u checks %c with two fingers and nods. "Seeded."
%u stands back from the two of them. "This unit thanks the stud. %c is bred."
"Pairing successful." %u leads %t off a step and lets go. "%t: released."
%u watches %t pull out of %c and looks almost jealous. "Logged. Thank you, stud."
== breeding handle.refused
"Coverage refused. The farm's rules decide." %u lets %t go. "Pairing cancelled."
%u stops %t before anythin' happens. "%c cannot be bred by this stud. Logged."
"Not permitted." %u steps between them. "This unit apologizes to the stud."
%u checks somethin' on its visor and shakes its head. "No breedin' here. %c is not to be covered."
"Pairing denied by the farm." %u steps back, disappointed for both of them.
"%t may not breed %c." %u says it flat, and leads the stud off empty.
== breeding handle.lost
"Pairing lost." %u stands there with its hands empty. "%t and %c logged as unavailable."
%u looks round for the stud and can't find it. "Handler task abandoned."
"%c is gone." %u lets %t's wrist drop. "This unit returns to its post."
"Stud handler: timeout." %u's visor dims. "No breedin' this time."
%u gives up on the pairing. "%t, released. %c, not covered."
"Handler task ended." %u walks back alone, still smellin' of somebody else's heat.

== breeding insp.auto.holdit
%u tips its hips up and goes still as a statue. Not a drop's gettin' out.
"Hold it in." %u's knees press together and it doesn't move again.
%u lies back with its hips raised, hands on its belly, quiet. Its body knows to keep it.
"Retainin'." %u clenches and holds still, breathin' slow through the mask.
%u goes to the floor, arse up, and stays. Nobody told it to. Nobody needed to.
"This unit keeps every drop." %u locks still, hips high.
== breeding insp.auto.inheat
"%u is in heat." The words come out before the question's done. "It reports its status."
"Heat report." %u's voice is steady and its thighs aren't. "This unit is in heat."
%u's mouth answers on its own: "In heat. Ready for breedin'."
"Heat status logged." %u blinks. It didn't think it. It just said it.
"This unit's heat is reported." It shifts from foot to foot, warm all through.
"%u: in season." It sounds like a weather report.
== breeding insp.auto.thanksire
"This unit thanks the sire for its seed." %u bows, low.
%u's body answers for it: "Thank you for breedin' %u."
"Gratitude to the sire." %u rubs its belly as it says it.
"This unit thanks the stud." It doesn't know when it learned to say it like that.
"Thank you for the seed." Then, in protocol: "%u thanks its sire."
%u kneels and touches its forehead to the floor. "Thank you, sire."

== milking pump.go
"Milkin' schedule: on the hour." %u heads for the stanchion without lookin' up.
%u's visor chimes the hour. It's already walkin' toward the pump before the chime ends.
"Scheduled milkin'. %u reports to the stanchion." Its chest aches with it.
%u drops what it's doin' when the hour turns. "The pump is waitin'."
"On the hour, every hour." %u walks to the stanchion like a cow comin' in on its own.
%u's hands go to its chest as it walks. "Full. Goin' to the pump."
== milking pump.on
%u steps into the stanchion and the cups go on with a wet suck. "Holdin' for the pump."
"Cups on." %u braces both hands on the rail and stops movin'. The pump starts its rhythm.
%u leans into the stanchion and lets the machine take hold. "This unit holds still."
The cups latch onto %u with a soft pop each. "Pump engaged." It sighs through the speaker.
"Milkin' protocol." %u settles into the stanchion and the pump starts pullin'.
%u holds its chest out to the cups. They take it, and it goes still under them.
== milking pump.beat
The pump hisses and pulls. %u's had %m out of it so far, and holds still for more.
%u's breath hitches with every pull of the pump. "%m."
"%m and flowin'." %u's knuckles go white on the rail.
The cups tug and let go, tug and let go. %u doesn't move. %m in the jar.
"Holdin'." Milk runs down the clear tubes. %m so far.
%u's toes curl against the floor. The pump keeps time. %m.
== milking pump.done
The cups come off with a wet pop. "%m. Scheduled milkin' complete."
"Milked down. %m." %u leans on the stanchion a moment, emptied and light-headed.
%u steps back from the pump. "This unit has been milked. %m."
"Done. %m." %u wipes its chest with the back of its hand and licks it clean.
The pump stops. %u hangs in the stanchion a second longer, then straightens. "%m produced."
"Milkin' logged: %m." %u looks at the full jar like it's the best thing it's ever made.
== milking pump.dry
The pump pulls and pulls and gets next to nothin'. "This unit is not full yet."
"Milkin' schedule: kept. Output: none." %u's visor dims.
%u holds still for the cups anyway. Nothin' comes. "Insufficient yield."
"Dry." %u steps out of the stanchion, ashamed. "This unit will produce more."
The cups suck at %u for a full minute. A few drops. "Logged as dry."
"No milk to give." %u's hand squeezes its own chest, testin'. "Next hour."
== milking pump.lost
%u moves and the cups pop off. "Pump disconnected. %m. Fault logged."
"This unit moved." %u's visor flashes red. %m in the jar, and the rest still in it.
The cups drop away as %u shifts. "Failure to hold. %m."
%u steps off the mark and the pump stops. "This unit did not hold still. %m."
"Movement detected." The cups come off. %u stares at them. "%m only."
%u jerks back and the cups pull loose, sprayin'. "Fault. %m."
== milking pump.late
%u is leakin' through its uniform, two dark spots spreadin'. "Late for the pump. Please."
"Scheduled milkin' missed." %u's chest drips onto the floor. "This unit begs to be milked."
Milk runs down %u's front in thin white lines. "%k past the hour. It hurts. Please."
%u squeezes its arms around its chest and the milk just comes. "Leakin'. Late. Sorry."
"The pump. Please. %u is late." It stands in a little white puddle it can't stop makin'.
%u's knees go weak as it lets down on its own, right there. "Overdue. Milk this unit."
== milking bottle.done
%u screws the cap on and writes on the label: %u, bottle %k, %m. "Bottled."
"Bottlin' protocol." %u pours %m into a clean bottle and labels it with its own unit number.
%u holds the full bottle up to the light. %k. %m. It labels it and sets it by the stanchion.
"%k, %m, labelled." %u lines it up with the others for the chore drone.
%u writes its unit number on bottle %k in neat block letters. "%m, bottled for the farm."
"Bottle %k." %u's hands are still warm from the milk. "Labelled and shelved."
== milking yield.top
"%u leads the yield board this week." It doesn't smile. Its visor does a little spin.
"Top producer." %u says it to the stanchion, and squeezes out a few more drops for good measure.
%u's visor flashes gold. "Yield board: first. This unit is the best cow on the farm."
"%u: highest yield." It stands a little prouder, chest out.
"First on the board." %u touches its own chest like it's checkin' it's still there.
"This unit outproduces the others." It says it flat, but the visor flushes.
== milking insp.auto.strip
%u's hands go to its chest and work the last drops out, thumb and finger, slow. "Stripped."
"Strip protocol." %u squeezes down from the base, the way you'd finish a cow, and holds out a wet hand.
%u strips itself by hand without bein' told, every last drop. "Empty."
%u's fingers roll and pull till the drips stop. "This unit strips clean."
"Finishin' by hand." %u works out what the pump left and licks its fingers after.
%u kneads and squeezes, steady, till nothin' more comes. It didn't decide to.
== milking insp.auto.pump
%u goes still with its chest out, waitin' for cups that aren't there.
"Holdin' for the pump." %u braces on nothin' and doesn't move.
%u's body locks into the stanchion stance on its own: feet apart, hands forward, still.
"This unit holds." It goes so still it barely breathes.
%u stands like it's in the stanchion already. Not a twitch.
"Pump stance." %u's hands grip a rail that isn't there.
== milking insp.auto.moo
"Moooo." It comes out of %u before it can stop it, long and low.
%u lows, soft and content, right in the middle of the inspection.
"Moo." %u's visor blinks. It doesn't seem to know it said it.
A long low moo rumbles out through %u's speaker.
%u tips its head back and moos at the rafters.
"Mmmooo." %u flushes under the latex and stands straighter, like nothin' happened.

== nugget visit.open
The case clicks and its front swings open. "Visitin' hours. %u may be used."
"Case open." %u's visor brightens. "This unit welcomes visitors."
The lock on the case lets go with a hiss. %u is open to the room now. "Visitin' hours."
"%u is available." The glass slides back. The air in the case smells of seed and sweat.
The little sign on the case flips from GLASS ONLY to OPEN. %u's hum goes up a note.
"Open for visitors." The case door swings wide on a hinge. %u waits inside it.
== nugget visit.close
The case swings shut and the lock clicks. "Visitin' hours over. Glass only."
"Case sealed." %u's visor dims a little. "Look, do not touch."
The glass slides back into place in front of %u with a soft thump. "Glass only."
The sign on the case flips back to GLASS ONLY. %u's hum drops a note.
"End of visitin' hours." The latch catches. %u is a display again.
"Sealed." The front of the case closes. Inside, %u keeps fillin'.
== nugget visit.thank
"This unit thanks you for visitin'." %u's visor follows %t.
"Thank you for lookin' at %u, %t."
%u's speaker chimes. "Visitor logged. %u thanks you."
"%t. Thank you for visitin'." It says it like a shop doll with a pull string.
"Please come again." %u's visor flickers as %t leans in.
"This unit is grateful to be seen." %u hums toward the glass, toward %t.
== nugget tap.react
The glass rings. %u jolts in its case. "Please do not tap the glass."
%u flinches at the tap and its visor flashes. "Startled. %u is startled."
"Tap logged." %u twitches all over. The seed in it sloshes.
%t taps and %u jerks against its restraints. "Please do not."
"Do not tap the glass." %u's speaker sounds almost pleadin'.
%u's whole body shivers at the sound. "%t. The sign says not to."
The tap rings through the case. %u's visor goes wide. "Glass integrity: fine. Unit: shaken."
"Ah." %u squirms in its case. "Please do not tap the glass, %t."
== nugget tap.many
"Taps this shift: %k." %u's voice wobbles. "The placard says not to."
The little counter on %u's placard ticks to %k. %u hums lower.
"%k taps." %u's visor flickers. "This unit is very startled."
"%k." %u doesn't flinch any more. It just counts.
%u's speaker reads the counter out to the room: %k taps. Nobody listens.
"%k taps logged. Please. The glass."
== nugget placard.new
"Placard updated." %u reads it out in its own voice: "%k."
%u's visor scrolls its new placard twice. "%k."
"New placard: %k." %u says it the way you'd read a label off a jar.
The card in its holder changes. %u reads it aloud without bein' asked: "%k."
"Placard received." %u's speaker recites: "%k."
"%k." %u says it, and its visor glows, like it agrees.
== nugget insp.auto.placard
"%u. Breedin' stock. On display." It comes out flat and perfect.
"Placard: %u. Do not tap the glass." %u recites it like a doll with a pull string.
"%u, nugget. Kept for breedin'. On display." It didn't mean to say it.
"This unit is %u. It is on display." %u's visor flickers on the last word.
"%u. Property of the farm. On show." The recital comes out by itself.
"%u. Breedin' stock. Please do not tap the glass."
== nugget insp.auto.visitor
"This unit thanks you for visitin'." %u's speaker says it smooth and automatic.
"Thank you for lookin'." %u's visor brightens toward its inspector.
"Visitor logged. Thank you." It comes out before %u knows it.
"%u thanks you for your visit."
"Thank you for stoppin' by." The words are worn smooth from use.
"This unit is grateful to be looked at."
== nugget insp.auto.full
%u goes still, belly round and full. Not a drop leaks.
"Holdin' it." %u clenches. Nothin' gets out.
%u's whole body tightens and stays that way. It keeps every drop.
"Stay full." %u's hum drops to a low steady note. Still.
%u doesn't twitch. Its belly stays round and taut.
"Not one drop." %u holds, and holds.

== _ milked.start
%t's hands find %u's chest. %u holds still for it. "Milkin' accepted."
"%u, bein' milked." It lifts its arms out of the way for %t.
%u stops what it's doin' and presents its chest to %t. "Ready."
"Dairy chain: engaged." %u leans into %t's hands.
%u holds still as %t sets a pail under it. "Milk this unit."
%u puffs its chest out at %t without bein' asked. "Full."
== _ milked.seed
%t's hand closes round %u's cock with a jar under it. %u goes still. "Collection accepted."
"Seed collection." %u spreads its legs for %t.
%u holds still while %t strokes it toward the jar. "For the nuggets."
"%u, bein' milked dry." It grips the rail behind it.
%u leans back and lets %t work. "Seed for the farm."
%u shudders at %t's grip. "Collection in progress."
== _ milked.done
"Milked." %u straightens up. "Thank you, %t."
%u rubs its sore chest. "Dairy chain: complete. %u thanks %t."
"Emptied." %u sways a little on its feet. "Logged."
"%t has milked %u." It says it like a receipt.
%u lets out a long breath through its mask. "Lighter. Thank you."
"Collection complete." %u steps back from %t, emptied out and shakin' a little.
`;

  // shared/drone-more7.js
  var MORE_TEXT_G = `
== _ chain.head
"Front of the chain. Ready." %u plants itself and waits for %t to come up behind it.
%u hears the farm girl call its number and gets into position at the front, rump out, waitin' on the rest.
"%u: head of the line. Awaiting %t." The visor glow pulses, slow and patient.
%u gets to be the front of a chain of %k, and it shivers like it's been given a ribbon.
"This unit takes first." %u braces its hands on its thighs and looks back over its shoulder for %t.
%u doesn't move a muscle as the others file in behind it. It's the front. The front waits.
"A chain of %k. %u leads." It spreads its stance and lets the rest come to it.
== nugget chain.head
%u can't go anywhere, so the chain comes to it. The visor brightens as %t heads for the case.
"Display unit %u: front of the chain." Behind the glass, it waits to be the first one had.
The case hums. %u is the front of a chain of %k, and it never had to move an inch for it.
"%u is ready to be first." Its whole body is the front of the line, propped and open behind the glass.
%u watches the drones file toward its case through the steam on the glass. %t first.
"Front of the chain. Front of the case. Same thing." %u's speaker crackles with somethin' like a giggle.
== sex chain.head
"Sex unit %u at the head. All %k may begin." It bends at the waist and waits.
%u gets to be first, and it presents like it's been waitin' all shift for this. It has.
"%u will take the front." It reaches back and spreads itself for %t before %t's even there.
%u's visor flashes OPEN FOR USE and it pushes its hips back for whoever lands behind it. That's %t.
"Front of the line is a sex unit's place." %u arches and waits, already wet.
%u wiggles its rump once, just once, at %t. Then it remembers protocol and holds still.
== breeding chain.head
"Breeding unit %u, in season, at the front." It plants its knees wide and waits for %t.
%u's heat's had it achin' for an hour. Front of a chain of %k suits it fine.
"%u requests the first seed." It tilts its hips up for %t.
%u takes the front with a little moan, belly first, like it's already showin'.
"This unit is bred first." %u says it like a fact, then bites its lip, waitin'.
%u leads the chain the way breedin' stock should: rump up, tail end ready, eyes on nothin'.
== _ chain.join
"%u joining the chain." It walks over and slots in behind %t.
%u hears the call and goes, unzippin' as it walks. %t's next in front of it.
"Position: behind %t. Acknowledged." %u takes its place.
%u falls in behind %t like it's been doin' it all its life.
"%u to the chain." It's hard, or wet, or both, by the time it gets behind %t.
%u finds its place in the line: %t in front, somebody comin' up behind. Its visor ticks over to CHAIN.
"Link %u, inbound." It walks up to %t's back and waits for the word.
== sex chain.join
"Sex unit %u reporting to the chain." It goes to %t already lickin' its lips.
%u practically skips over to %t. A chain is a sex drone's favourite kind of shift.
"%u will service %t." It drops into place behind %t, hands ready.
%u slides in behind %t and presses close, waitin' on the word to start.
"Use is use." %u joins the line behind %t without a second's thought.
%u's catsuit creaks as it gets in behind %t. Its mouth's already open.
== breeding chain.join
"Breeding unit %u, joining the chain behind %t." Its visor's gone the pink of a unit in season.
%u heads for %t with that slow, heavy walk breedin' stock gets when it's worked up.
"%u will be put to use behind %t." It lines itself up close.
%u falls in behind %t, one hand on %t's hip already. "Positioned."
"Breeding stock is never wasted. %u joining." It gets in close behind %t.
%u gets behind %t and breathes in, deep, like it can smell how ready %t is.
== milking chain.join
"Milking unit %u, joining. Hands clean." It flexes its fingers on the way to %t.
%u comes over to %t wipin' its palms on its thighs, the way it does before a milkin'.
"%u to the chain." It takes its place behind %t with a bucket's worth of patience.
%u falls in behind %t and cracks its knuckles. Somebody in this chain's gettin' stripped.
"Dairy unit %u, in position behind %t." It warms its hands together while it waits.
%u slots in behind %t and rubs its palms. Cold hands make for a poor let-down.
== _ chain.breed.on
%u lines up behind %t and sinks in to the hilt, slow, till there's nothin' left outside.
"%u mounting %t." It grips %t's hips and pushes in.
%u nudges at %t's hole once, twice, then buries itself in %t with a grunt.
"Breeding %t." %u slides into %t like it's comin' home.
%u takes %t by the waist and mounts it, nice and deep, no hurry about it.
%u's cock finds %t and it's in, all the way, with one long push. "%u: inserted."
%u spits in its palm, slicks itself, and pushes into %t till their hips meet.
== breeding chain.breed.on
"Breeding unit %u: commencing breeding of %t." It mounts %t the way a stud mounts a heifer.
%u takes %t from behind, deep and certain. This is what it's for.
%u covers %t, belly to back, and works its cock home. "Breeding in progress."
"%t will be bred by %u." It sinks in to the root and holds there a second, just to feel it.
%u mounts %t without ceremony. A breedin' drone doesn't need askin' twice.
%u ruts into %t, deep, and lets out a low noise that's half moan, half machine.
== _ chain.breed.beat
%u keeps a steady, heavy rhythm in %t. Every stroke rocks the whole line.
"Breeding %t. Continuing." %u doesn't slow down.
%u fucks %t hard and deep, hips slappin' loud enough to hear across the barn.
%u grinds into %t, slow circles, then slams back in. Its visor's flickerin'.
%u's balls slap against %t on every thrust. Neither of them's sayin' anything useful.
"Depth: full. Pace: holding." %u says it through clenched teeth, fuckin' %t all the while.
%u leans over %t's back and keeps breedin' it, breath foggin' the inside of its mask.
== breeding chain.breed.beat
%u breeds %t like the farm's countin' on it. It is.
"Seed building." %u ruts into %t harder, chasin' it.
%u holds %t down by the scruff and keeps poundin'. Good stock takes it deep.
%u's thrusts go short and deep, the way they do when a breedin' drone means to get somethin' started.
"%t is being bred properly." %u doesn't miss a beat.
%u pants behind its mask, buried in %t again and again, slow and heavy as a bull.
== _ chain.breed.done
%u shoves in to the hilt and empties itself into %t, shakin'. "Load delivered."
"%u: finished in %t." It stays buried while it pulses, every drop where it belongs.
%u comes with a long groan, deep in %t, and holds %t still so none of it's wasted.
%u pumps %t full, one hard twitch after another, then sags against %t's back.
"Breeding complete." %u's hips stutter as it fills %t up.
%u cums in %t so hard its visor blanks for a second. When it comes back, it's still inside.
== breeding chain.breed.done
"Seed delivered to %t. Breeding unit %u, spent." It doesn't pull out yet.
%u locks in deep in %t and holds there till the last of it's in.
%u floods %t and grunts like a bull at the gate. "Breeding of %t complete."
%u stays pressed in after it's done, makin' sure %t keeps every drop. Good breedin' doesn't leak.
"%t has been bred." %u says it like it's stampin' a form, still twitchin' inside %t.
%u empties into %t with a low, long sound and rests its visor on %t's back.
== _ chain.breed.took
%u gasps as %t sinks into it. "Taking %t."
"%u is being bred by %t." Its voice cracks halfway through the protocol.
%u pushes back onto %t's cock till it's all the way in. Good units help.
%u's mouth falls open as %t fills it from behind. No words come out for a bit.
"Received." %u shudders around %t's cock, every inch of it.
%u arches, takes %t to the root, and lets out a moan the program can't file anywhere.
== nugget chain.breed.took
%t pushes into %u through the case's openin' and the glass fogs up all at once.
"Display unit %u: being bred by %t." The speaker shakes as it says it.
%u can't push back, can't grip, can't do anything but take %t. It does, all the way.
The case rocks on its base as %t mounts %u. %u's visor goes bright, bright pink.
"%u is open. %u is being filled." %t doesn't need the invitation.
%u is a hole on display and %t is usin' it. The little noises behind the glass say it doesn't mind.
== sex chain.breed.took
"Sex unit %u, in use by %t." It's already moanin' before %t's halfway in.
%u takes %t like it's starvin' for it, pushin' back, greedy.
%u squeezes down on %t's cock on purpose. A sex drone knows its job from both ends.
"Thank you, %t." %u says it on the first stroke. Manners don't wait.
%u bends lower so %t can get deeper. It doesn't have to be told.
%u gasps "Use confirmed" as %t bottoms out in it.
== _ chain.mouth.on
%u gets its mouth on %t and starts suckin' like it's been starved.
"%u servicing %t, orally." It opens wide and takes %t in.
%u gets down to %t and goes to work with its tongue, slow and thorough.
%u licks a long stripe up %t, then gets its whole mouth on it.
"Mouth deployed." %u buries its face against %t and gets busy.
%u wraps its lips around %t and hums. The hum's the program's idea of a greetin'.
== sex chain.mouth.on
"Oral service for %t, commencing." %u takes %t in to the back of its throat.
%u goes down on %t like it's the only job on the farm. Right now it is.
%u's tongue finds %t before the rest of its mouth does. Then the rest follows.
%u slurps at %t, messy and eager, its visor tilted up to watch.
"%u's mouth belongs to %t now." It gets to it.
%u nuzzles at %t first, breathin' it in, then opens up and swallows %t down.
== _ chain.mouth.beat
%u bobs on %t, wet and noisy, and keeps goin'.
"Suction: steady." %u says it round a mouthful, sort of.
%u's tongue keeps workin' %t, flick and swirl, flick and swirl.
%u slurps at %t and drools down its own chin. It doesn't wipe it.
%u takes %t deeper and holds, throat flutterin', till its visor flashes AIR.
%u moans around %t, and the moan goes right through %t like a buzz.
== sex chain.mouth.beat
%u takes %t right down its throat and stays there till the program pulls it back up.
%u works %t with lips and tongue and the soft back of its throat, the full service.
"Service ongoing." %u's cheeks hollow round %t.
%u sucks %t like a sweet it's not allowed to finish.
%u laps at %t with its whole tongue, flat and slow, then dives back in.
%u gags once on %t, recovers, and goes deeper out of pure stubbornness.
== _ chain.mouth.done
%u keeps its mouth on %t till %t's done twitchin', then swallows. "Serviced."
"%t: serviced." %u licks its lips clean afterwards.
%u holds still and lets %t finish, mouth sealed tight, then swallows twice.
%u pulls off %t with a wet pop and wipes its chin. "Oral service complete."
%u doesn't stop till %t's shakin', then gives it one last long lick for luck.
%u swallows whatever %t gives it and opens its mouth to show it's gone. Protocol.
== _ chain.mouth.took
%u shivers as %t's mouth closes on it. "Receiving service from %t."
%u's legs go weak under %t's tongue. Good thing it's propped up in a chain.
"%t's mouth is very good." %u says it flat, like a report, and then moans.
%u's hips twitch toward %t's mouth before it can stop them.
%u lets out a long, wobbly breath as %t starts suckin'.
%u feels %t's tongue and forgets its own unit number for a second.
== nugget chain.mouth.took
%t gets its mouth on %u through the openin' in the glass, and the whole case shudders.
"Display unit %u: being serviced by %t." The speaker crackles with every lick.
%u can't squirm away from %t's tongue, and wouldn't if it could.
%t licks at %u like the case is a bowl. %u's visor flickers pink, pink, pink.
%u makes a tiny sound behind the glass as %t's mouth closes on it.
"%u is enjoying being displayed." It definitely is. %t's tongue is very thorough.
== _ chain.ride.on
%u straddles %t and sinks down onto its cock, slow, till it's sat right down on it.
"%u mounting %t." It lowers itself onto %t, inch by inch.
%u climbs onto %t and takes the whole cock in one smooth drop.
%u lines %t's cock up with its hole and sits. That's it. That's the whole technique.
"Riding %t." %u settles down on it with a pleased little hum.
%u backs onto %t's cock, takin' it all, and starts to rock.
== sex chain.ride.on
"Sex unit %u will ride %t." It sinks onto %t's cock like it's slippin' into a warm bath.
%u takes %t's cock in hand, guides it in, and drops its weight down. All of it.
%u rides %t from the very first second, no warmin' up. A sex drone doesn't need any.
%u squats over %t and takes it slow and showy, so everybody watchin' gets a good look.
"%t's cock: accepted." %u sits down on it and squeezes.
%u mounts %t facin' away so it can still see the rest of the chain. Thorough.
== _ chain.ride.beat
%u bounces on %t's cock, thighs workin', the chain rockin' with it.
"Riding. Continuing." %u grinds down on %t in tight little circles.
%u lifts nearly off %t and drops back down, again and again.
%u rides %t harder, slappin' down, its visor joltin' every time.
%u clenches on %t on every upstroke. On purpose. It's been trained.
%u leans back on %t and rolls its hips, slow and filthy.
== sex chain.ride.beat
%u rides %t like a pony trainer's watchin' with a stopwatch.
"Pace increased." %u slams down on %t faster.
%u squeezes %t's cock till %t whimpers, then lets go, then does it again.
%u twerks on %t's cock. There's no protocol for that. It does it anyway.
%u rides %t deep and dirty, moanin' "use, use, use" in time.
%u grinds down hard on %t on every drop, chasin' its own edge as well as %t's.
== _ chain.ride.done
%u sits down hard on %t and stays there while %t empties into it. "Load received."
"%t: milked." %u clenches till %t's got nothin' left.
%u rides %t right through it, squeezin' every last drop out of %t.
%u feels %t pulse inside it and grinds down to keep it all. "Received, %t."
%u comes on %t's cock as %t comes in it, and for a second neither visor knows which unit it belongs to.
%u lifts off %t slow, careful not to spill. "Retained."
== sex chain.ride.done
"Load extracted from %t." %u climbs off, holdin' it in.
%u milks %t with its hole till %t's whinin', then a bit more.
%u rides %t to the end and keeps goin' after, just to make %t twitch.
%u's thighs shake as %t fills it. "Thank you for the load, %t."
%u sits on %t's cock till it's gone soft, then gets off and clenches. Not a drop.
%u takes %t's load and purrs. That purr's not a protocol either.
== _ chain.ride.took
%u gasps as %t sinks down onto its cock. "%t: mounted on %u."
%u's hips buck up into %t before it can help it.
"Being ridden by %t." %u's voice wobbles.
%u grabs at %t's hips, then remembers it's a drone and puts its hands down.
%u lets %t ride it and stares at nothin', visor gone hazy.
%u moans as %t takes all of it in one go. "Full insertion confirmed."
== milking chain.milk.on
%u reaches round %t and takes a teat in each hand. "Milking %t." The first squeeze is slow.
"Stripping %t." %u works from the base down, the way a good hand milker does.
%u cups %t's udders, weighs them, nods, and starts to milk.
%u gets its fingers round %t's teats and squeezes till the first squirt hits the floor.
"%t will be milked dry." %u starts with a long, slow pull.
%u warms %t's teats in its palms, then milks, steady as a pump.
== milking chain.milk.beat
%u milks %t in a steady rhythm, squeeze and pull, squeeze and pull.
"Flow: good." %u's hands are drippin' to the wrist.
%u strips %t's teats one after the other and milk sprays the ground.
%u milks %t harder as the chain rocks, never missin' a pull.
%u leans in and catches a squirt in its mouth, then goes back to work.
"Output rising." %u's palms are slick and %t's leakin' between pulls.
== milking chain.milk.done
%u strips the last drops out of %t and shakes its hands off. "%m from %t."
"Milking of %t: complete. %m." %u wipes its hands on its thighs.
%u gives %t's teats a last firm squeeze, gets nothin', and nods. "%m. Dry enough."
%u milks %t down to soft and empty. "%m for the shelf."
"%m out of %t." %u's already thinkin' about the bottle label.
%u takes its hands off %t's teats and they keep drippin' a bit anyway. "%m."
== _ chain.milk.took
%u's breath catches as %t starts on its teats. "Being milked by %t."
%u lets its udders hang heavy into %t's hands. "Let-down: yes."
"%t is milking %u." It says it like it's the most natural thing on the farm. It is.
%u moos, very quietly, as %t's first pull goes through it.
%u leaks before %t's even squeezed properly. "Apologies. Full."
%u sways with %t's pulls, heavy and slow, like a cow at the post.
== nugget chain.milk.took
%t's hands reach into the case and find %u's teats. "Display unit %u: being milked."
%u can't hold any stiller than it already is. %t milks it right there behind the glass.
Milk runs down the inside of the glass as %t strips %u. Folk lean in to watch.
"%u produces." It sounds proud, through the static.
%u's teats give for %t like they've been waitin' all day. They have.
%t milks %u where it's kept, and %u's visor glows cream-white.
== _ chain.take.beat
%u moans with every stroke from %t. The program's given up tryin' to make it sound like a report.
"Still receiving." %u's voice is wrecked.
%u rocks with %t, slack and happy, visor dimmed to a soft glow.
%u's mask speaker lets out a long, staticky whine. %t doesn't let up.
"%t, continue." %u's not supposed to give orders. It's not thinkin' straight.
%u shakes, held up mostly by the chain, as %t keeps at it.
%u drools behind its mask. "Function: impaired. Pleasure: high."
== nugget chain.take.beat
%u jolts in its case with every push from %t. The glass rattles.
"Display unit %u: still in use." The static's gone soft and sweet.
%u's little moans fog the glass from the inside, in time with %t.
%u twitches in its harness, held right where %t wants it.
The case creaks. %u squeals. %t keeps goin'.
"%u is useful. %u is used." The speaker loops it, over and over.
== sex chain.take.beat
"More, %t." %u shouldn't ask. It asks anyway.
%u squeezes down on whatever %t's givin' it and moans like it's paid by the moan.
%u's whole body's one long shiver, from where %t's got it to the tips of its fingers.
"Use rating: excellent." %u gasps it out between strokes.
%u bites its lip behind the mask and takes everything %t's givin'.
%u pushes back to meet %t, every time, eager as anything.
== _ chain.mid
%u works %t in front while %c works it from behind. It's not sure where one ends and the other starts.
"%u: giving to %t, receiving from %c." The report comes out in pieces.
%u's caught in the middle, %c drivin' it forward into %t on every stroke.
Every push from %c shoves %u deeper into %t. The chain does the work for it.
%u moans into %t as %c gets rough behind it.
"Middle link holding." %u's voice is shakin', sandwiched between %t and %c.
%u can feel %c and %t both, and the program can't decide which to report first.
== sex chain.mid
%u's in heaven: %t in front, %c behind, both of 'em at once.
"Sex unit %u: dual service." It means it as a brag.
%u's stuffed from behind by %c and busy on %t in front. A sex drone's dream shift.
%u feeds %c's rhythm straight into %t. It's just a conduit now.
"Both ends in use." %u giggles, which isn't protocol.
%u gets shoved into %t by every one of %c's strokes and moans thanks to both.
== breeding chain.mid
"Breeding unit %u: giving and taking." %t in front, %c behind, and its heat's never felt better.
%u works %t harder every time %c works into it. It's a relay.
"Breeding unit %u: in use both ways." It sounds dazed.
%u's caught between %t and %c like breedin' stock in a crush.
%u gets driven into %t by %c, and that's how it likes it.
%u pants between %t and %c, a breedin' animal doin' what breedin' animals do.
== milking chain.mid
%u keeps its hands busy on %t even with %c goin' at it from behind. Professional.
"Milking unit %u: working %t, being worked by %c." Its rhythm stutters on the hard strokes.
Every time %c hits deep, %u grips %t tighter without meanin' to.
%u works %t in time with %c's rhythm, like a pump on a timer.
"Output from %t: rising. Input from %c: also rising." %u's barely makin' sense.
%u leans its visor on %t's back and keeps workin' while %c uses it.
== _ chain.come
%u comes apart on %t, shakin' from visor to toes. "Climax: logged."
"%u: finished." It goes limp in the chain, held up by everyone else.
%u's whole body clenches and lets go. Its visor whites out.
%u cries out, short and sharp, then just sort of hums. %t did that.
"Thank you, %t." %u says it as soon as it can talk again.
%u comes so hard its mask speaker pops. When the static clears it's just pantin'.
%u shudders through it, eyes rolled back behind the visor, while %t holds it steady.
== nugget chain.come
%u comes in its case and the glass fogs over solid. Nobody can see in for a minute.
"Display unit %u: climax." The speaker crackles and dies, then comes back sighin'.
%u's whole body jerks in the harness, held right where it is, and then goes slack.
%u squeals behind the glass. Somebody will have to polish that later.
"%u is a good display." It sounds drunk.
%u comes, and there's nowhere for it to go and nothin' for it to do but feel it. So it feels it.
== sex chain.come
"Sex unit %u: satisfied." That's a lie. It'll be ready again in five minutes.
%u comes and squeezes %t through all of it, still workin' even now.
%u comes with a squeal that'd shame a pig. It's not ashamed.
"Use complete. Thank you, %t." %u's legs are jelly.
%u comes, keeps goin', and comes again. Sex drones are built for overtime.
%u shakes through it and moans its own unit number like a dirty word.
== _ chain.denied
%u gets right to the edge and stops dead. Denied. It whimpers at %t like it's %t's fault.
"Climax: not permitted." %u says it through gritted teeth, shakin'.
%u's whole body begs for it and the program says no. It stays right on the edge, drippin'.
%u goes stiff, gaspin', and nothin' comes of it. Not allowed. Not today.
"%u remains denied." The words come out cracked. %t can feel it tremblin'.
%u's visor flashes DENIED in red and it lets out a noise that's almost a sob.
== nugget chain.denied
%u gets to the edge in its case and the visor flashes DENIED. It can't even squirm about it.
"Display unit %u: not permitted." The static sounds like cryin'.
%u's held right on the edge behind the glass. The case doesn't care. Neither does the farm.
%u jerks once in the harness and then has to just hang there, achin', for everybody to see.
"%u stays full. %u stays wanting." The speaker's whisperin' it.
%u fogs the glass with its pantin' and gets nothin' for it.
== _ chain.after
%u comes away from the chain slow, drippin', and checks its seals. "Chain complete."
"%u: returning to shift." Its legs don't quite agree yet.
%u peels itself off the line, wipes what it can, and leaves the rest for the chore drones.
"Chain of %k: logged." %u sways for a second before the program steadies it.
%u comes loose from the chain with a wet sound and a tired little hum.
%u blinks behind its visor for a moment after the chain lets go, then remembers it has a post.
"Link %u: decoupled." It straightens its catsuit as best it can.
== nugget chain.after
The chain comes away from %u's case and leaves it drippin' behind the glass. "Display restored."
"%u: back on display." Freshly used. Freshly full.
%u hangs in its harness, wrecked and glowin', while the others drift off.
The glass is smeared from the inside out. %u's visor hums, satisfied.
"Thank you for visiting, chain." %u's program got a bit muddled there.
%u's left in its case with %k drones' worth of mess on it and around it. Exactly where it belongs.
== sex chain.after
"Sex unit %u: available again." It already means it.
%u licks its fingers clean on the way back to its post. Waste not.
%u gives the chain a little wave as it goes. Not protocol. Doesn't care.
"Chain of %k: excellent use." %u says it like a review.
%u peels away from the others and goes lookin' for the next one to serve.
%u wipes its chin, sways a bit, and grins under the mask.
== breeding chain.after
"Breeding unit %u: chain complete." It rubs its belly on the way back to its post.
%u goes back to its post walkin' careful, so nothin' leaks. Breedin' drones learn that early.
%u sighs, heavy and content, like a cow after the bull's been.
"Seed accounted for." %u pats its belly, slow and satisfied.
%u drifts off from the chain smellin' of every unit in it.
%u's heat's quieter now. Not gone. Quieter.
== milking chain.after
"Milking unit %u: hands to be washed." It shakes them off as it goes.
%u licks the milk off its wrists on the way back to its post.
%u counts the drips on the floor and makes a note for the chore drones.
"Chain of %k: dairy output logged." %u sounds pleased with itself.
%u wipes its palms down its catsuit and leaves two white handprints.
%u flexes its tired fingers, still slick, and goes back to work.
== _ chain.ring
%u's not done bein' the front. It reaches back for %t and closes the ring.
"Closing the circuit." %u gets its hands, its mouth, whatever it's got, on %t.
%u turns its attention to %t at the far end of the line. Now nobody's left out.
"%u will service %t." The front of the chain takes the back of it.
%u reaches round for %t, and the chain's a circle. Every drone in it's givin' and gettin'.
%u finds %t and the loop's closed. The program sounds smug about it.
== _ chain.lost
%t's gone off and the chain's broke. %u's left half done and achin'. "Link lost."
"Chain integrity: failed. %t has left." %u sounds put out.
%u reaches for %t and finds nothin'. The chain's come apart.
"%t: disconnected." %u's visor dims in disappointment.
%u's left hangin' when %t goes. It makes a frustrated little noise behind the mask.
"Chain broken at %t." %u straightens up, sticky and unfinished, and goes back to its shift.
== nugget chain.lost
%t's gone, and %u's left in its case, half done, with nothin' to do about it.
"Chain broken. Display unit %u: still waiting." The static sounds sulky.
%u's visor dims as %t leaves the case behind.
"%t: disconnected." %u can't even look round to see where it went.
The glass slowly clears as %u's breathin' settles. %t's not comin' back.
%u stays where it's kept, achin' and unfinished. That's what bein' on display means.
== _ chain.fizzle
"Chain incomplete. Insufficient units." %u sounds genuinely disappointed.
%u waits at the front for drones that don't come. "Chain: cancelled."
Not enough of them turn up. %u gives up waitin' and goes back to its shift.
"%u: chain aborted." It looks round once more, just in case. Nobody.
%u's all ready and nobody comes. It sighs through the speaker.
"Unit count too low." %u stands down, worked up for nothin'.
== nugget chain.fizzle
"Chain incomplete." %u is left on display, ready for a chain that isn't comin'.
Not enough drones make it to the case. %u's visor dims.
"%u: chain cancelled." The glass is fogged anyway, from the waitin'.
%u waited, open and ready, for nothin'. The speaker sighs.
"Insufficient units. Display continues." %u sounds put out.
The drones never all make it to the case. %u stays as it is, achin'.
`;

  // shared/drone.js
  var DRONE_TYPES = {
    labour: { label: "Chore drone", word: "WORK", latex: "#2F8F4E", trim: "#FF8A1F", eyes: "#F2FFF2", post: ["spot:trough-1", "zone:feeding"], blurb: "fills the troughs, walks the property, fetches and escorts the stock" },
    pony: { label: "Pony trainer drone", word: "PONY", latex: "#C4561A", trim: "#2EE6D6", eyes: "#FFD23F", post: ["zone:track"], blurb: "works the ponies round the track" },
    kennel: { label: "Kennel trainer drone", word: "KENNEL", latex: "#2659D9", trim: "#B4FF3C", eyes: "#FFB13B", post: ["zone:kennel"], blurb: "trains the puppies and kittens at the kennel" },
    sex: { label: "Sex drone", word: "USE", latex: "#E8559F", trim: "#B06CFF", eyes: "#57F2FF", post: ["zone:doll"], blurb: "services guests and livestock" },
    breeding: { label: "Breeding drone", word: "BREED", latex: "#6B2FB3", trim: "#FF4FC8", eyes: "#9BFF5C", post: ["spot:barn", "zone:barn"], blurb: "gets bred, and breeds" },
    milking: { label: "Milking drone", word: "DAIRY", latex: "#141216", trim: "#FFF4D6", eyes: "#8FD3FF", post: ["spot:milking1", "zone:barn"], blurb: "milks the herd, and gets milked" },
    nugget: { label: "Nugget drone", word: "DISPLAY", latex: "#9E1030", trim: "#FFC94D", eyes: "#FFFFFF", post: ["zone:doll"], blurb: "kept on display, pumped full" }
  };
  var DRONE_KINDS = Object.keys(DRONE_TYPES);
  var DRONE_VISOR = ["", "mask"].concat(DRONE_KINDS);
  var ECHO_LIMBS = "\u9690\u5F62\u836F\u6C34";
  var KIT = {
    labour: [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemLegs", "FuturisticLegCuffs"], ["ItemFeet", "FuturisticAnkleCuffs"]],
    pony: [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemHandheld", "Crop"]],
    kennel: [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemHandheld", "HeartCrop"]],
    sex: [["ItemTorso", "FuturisticHarness"], ["ItemArms", "CollarCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemBreast", "FuturisticBra2"]],
    breeding: [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemBreast", "FuturisticBra"]],
    milking: [["ItemTorso", "FuturisticHarness"], ["ItemArms", "FuturisticCuffs", true], ["ItemFeet", "FuturisticAnkleCuffs"], ["ItemBreast", "FuturisticBra2"]],
    // (no Echo: the latex armbinder, not collar cuffs. It folds the elbows together behind the back, the nugget's pose, so
    // the Companion's cut leaves no forearm showin' at the waist: collar cuffs box-tie them in front of the hips, Dec 8)
    nugget: [
      ["ItemAddon", ECHO_LIMBS, true, { TypeRecord: { a: 0, l: 0, h: 0 } }, "echo"],
      ["ItemArms", "FuturisticArmbinder", true, null, "noEcho"],
      ["ItemLegs", "SeamlessLegBinder", true, null, "noEcho"],
      ["ItemHands", "FuturisticMittens", true, null, "noEcho"]
    ]
  };
  var TELEPORTER = KIT.nugget[0];
  var DRONE_LINES = {
    // every kind, as the program takes them, and as it lets them go
    _: {
      off: [
        "The visor's glow fades out. %u's shoulders sag, and for a moment it's just %n again, blinkin' at nothin'.",
        'A last soft chime from the mask: "%u, program ended. Releasing." The spirals slow, and stop.',
        "The mask speaker clicks off mid-word, and %n is left standin' there, warm and empty, with no idea how long it's been.",
        "The glow drains out of the visor like water out of a trough, and %n sways on their feet, comin' back up from somewhere deep."
      ],
      post: [
        "%u reaches its post, turns to face the room, and goes still.",
        '"%u: in position." It settles in to wait.',
        "%u takes its place and stops, like a machine somebody switched to idle."
      ]
    },
    labour: {
      on: [
        `The visor across %n's face lights up, green and steady, and the spirals start to turn. The mask speaker clicks on: "%u online. Awaiting task."`,
        `%n goes still as the visor's glow comes up. When the mask speaks, it isn't their voice any more: "%u. Chore program loaded. Ready for work."`,
        "A soft chime from inside the mask. %n's shoulders drop, their hands fall to their sides, and %u reports for duty.",
        `The glow washes over %n's face and takes them somewhere far away. What's left stands up straight and says: "%u. Ready to serve the farm."`
      ],
      idle: [
        [
          "%u stands at its post. Its hands twitch once, like they remember somethin', then go still.",
          `The mask speaker crackles: "%u is... I'm... %u is ready."`,
          "%u hums a few notes under its breath, catches itself, and goes quiet.",
          '"This unit is happy to help," the mask says, a beat too slow, like it had to think about it.',
          "%u's head tilts, like it heard its old name somewhere across the farm. The visor pulses, and the tilt goes away.",
          '"Is it... is it time to\u2014" The mask cuts the question off. "%u awaits instruction."'
        ],
        [
          `"%u is ready for work." Even, quiet, nothin' behind it.`,
          "%u waits with its hands folded behind its back, the visor's glow pulsin' slow.",
          "%u sweeps a stray bit of straw off the path with its foot, then goes back to standin' perfectly still.",
          '"Work is good. Work is quiet. %u likes quiet."',
          "The spirals in %u's visor turn and turn. It watches the herd and doesn't blink."
        ],
        [
          '"This unit does not tire. This unit does not need. This unit works."',
          "%u stands so still a fly lands on its shoulder and stays there.",
          '"Thinking is not required. %u is not thinking."',
          "The mask gives a soft, contented beep. %u has no reason to move, so it doesn't.",
          '"%u belongs to the farm. %u is useful."'
        ],
        [
          `"%u. Idle. Awaiting task." Nothin' else. Nobody behind it.`,
          "The visor's glow pulses in time with nothin' at all. %u doesn't move.",
          '"Empty. Useful. Empty. Useful." The mask says it the same way every time.',
          "%u is a fixture now, as much a part of the farm as the fence posts.",
          '"There was a name, once. %u does not need it."'
        ]
      ],
      "trough.go": [
        '"Task received: feed troughs." %u turns on its heel and walks toward the troughs.',
        `"Troughs." %u is already movin' before the word's finished.`,
        "The visor flickers once, a new order landin'. %u sets off for the feedin' troughs."
      ],
      "trough.fill": [
        '%u hauls the feed sack over and fills trough %k to the brim, slow and even. "Trough %k: full."',
        "%u tips the bucket and pours mash into trough %k till it's heaped. Not a drop spilled.",
        '%u scrapes the old feed out of trough %k, fills it fresh, and pats it smooth. "Trough %k: ready for the herd."',
        `%u kneels by trough %k and fills it a scoop at a time, countin' under its breath. "Trough %k: complete."`
      ],
      "trough.done": [
        '"All troughs full. The herd may eat." %u steps back and waits.',
        `%u looks down the row of full troughs. "Feedin' stations ready. %u is finished."`,
        `"Troughs: done." %u wipes its hands on its thighs and goes back to waitin'.`
      ],
      "escort.go": [
        `"Task received: collect %t." %u turns toward them and starts walkin'.`,
        'The visor pulses. "%t is wanted." %u goes to fetch them.'
      ],
      "escort.take": [
        '%u stops in front of %t and clips a lead to their collar. "Come with this unit."',
        '%u takes %t by the collar ring, gentle and firm. "Walk with %u."',
        '"%t. You are wanted." %u clips on a lead and gives it one small tug.',
        "%u gathers up %t's lead without a word and turns for the door. It doesn't look back to see if they follow. They follow."
      ],
      "escort.drop": [
        `"Delivered." %u unclips %t's lead and turns away without another word.`,
        '%u brings %t to a stop, unclips the lead, and gives them a little pat. "Stay."',
        '"%t: delivered. Task complete." %u lets go of the lead.'
      ],
      "patrol.go": [
        "%u walks the fence line toward %z, visor sweepin' left, right, left.",
        '"Patrol: %z." %u sets off at an even pace.',
        "%u heads for %z, checkin' every gate it passes."
      ],
      "patrol.report": [
        '"%z: secure. No strays." %u turns and walks on.',
        '%u rattles every latch in %z. "%z: all shut."',
        '"%z. Clean. Quiet. Good."',
        `%u stands in the middle of %z and turns a slow circle, visor glowin'. "Nothin' out of place."`
      ]
    },
    pony: {
      on: [
        `The visor lights up across %n's face and the spirals start to turn. Their hand closes round a crop. "%u. Pony trainer program loaded."`,
        `%n goes still, and when they move again it's with a trainer's posture: chin up, crop tucked under the arm. "%u reportin'. Bring out the ponies."`,
        'A chime from the mask, and %n straightens like somebody pulled a string. "%u online. Ponies to the track."'
      ],
      idle: [
        [
          "%u flicks the crop against its own thigh, absent-minded, then stops like it caught itself.",
          '"Good\u2014 good pony\u2014" the mask stammers, then settles. "%u is ready to train."',
          "%u watches the empty track, and for a moment it almost smiles.",
          "%u's foot taps out a trot rhythm on the dirt, one-two, one-two, before the visor smooths it away."
        ],
        [
          '"Heads up. Backs straight. Pretty steps." %u says it to nobody in particular.',
          "%u walks a slow circle by the rail, tappin' the crop against its palm.",
          '"Training improves stock. %u improves stock."',
          "%u rakes a hoofprint out of the track and stands back to look at the smooth dirt."
        ],
        [
          '"Lift. Higher. Again." The mask says it flat, the way a metronome counts.',
          "%u stands at the rail with the crop at rest, waitin' for somethin' with hooves.",
          '"Obedient ponies are happy ponies. %u makes happy ponies."',
          '"Walk. Trot. Canter. Halt." %u runs through the calls under its breath, over and over.'
        ],
        [
          `"%u. Trainer. Idle." The crop doesn't move.`,
          '"Knees up. Knees up. Knees up." The mask says it to the empty track.',
          "%u stands as still as the post beside it, crop in hand, waitin'."
        ]
      ]
    },
    kennel: {
      on: [
        `The visor lights up across %n's face and the spirals start to turn. A crop finds its way into their hand. "%u. Kennel trainer program loaded."`,
        `%n goes still, then crouches to pet height without thinkin' about it. "%u online. Who's a good pet?"`,
        `A chime from the mask, and %n's voice comes out of it bright and flat at once. "%u reportin' to the kennel."`
      ],
      idle: [
        [
          "%u makes a little kissy noise at the cages, then goes quiet like it's not sure why.",
          '"Good\u2014 good puppy, good kitty\u2014" The mask catches itself. "%u is ready."',
          "%u checks the water bowls by the cages twice, then a third time.",
          "%u kneels and straightens a pet bed that didn't need it."
        ],
        [
          '"Sit. Stay. Good." %u says it to the empty kennel.',
          "%u taps the crop against the cage bars, one at a time, listenin'.",
          '"Clicks for good pets. %u gives clicks."',
          "%u fills a bowl to the line and sets it down just so."
        ],
        [
          `"Heel. Down. Roll over. Good." The mask says it like a list it's read a thousand times.`,
          "%u stands by the cages with the crop at rest, waitin' for paws.",
          '"Trained pets are happy pets. %u makes happy pets."'
        ],
        [
          '"%u. Kennel. Idle."',
          '"Click. Treat. Click. Treat." %u counts it out under its breath, over and over.',
          "%u is as much a part of the kennel as the cages now."
        ]
      ]
    },
    sex: {
      on: [
        `The visor lights up across %n's face, pink and soft, and the spirals start to turn. The mask speaker purrs: "%u online. All holes available."`,
        `%n's knees go a little loose as the program takes hold. "%u. Service program loaded. This unit is ready to be used."`,
        `A warm chime from the mask. %n's hands slide down to their own thighs and stay there. "%u is open for use."`
      ],
      idle: [
        [
          "%u's hips shift, restless, and it presses its thighs together like it's rememberin' somethin' it shouldn't.",
          '"%u is... is available. For use. If you... if you want."',
          "%u's breath fogs the inside of its mask, quick and shallow, then evens out.",
          "%u wets its lips behind the mask. Nobody told it to."
        ],
        [
          '"%u is available for use. State your preference."',
          "%u stands with its legs a little apart and its hands behind its back, presented.",
          '"Every hole is ready. %u does not need to be asked first."',
          "%u waits on its post, warm and wet and patient, the visor pulsin' slow."
        ],
        [
          '"This unit exists to be used. Insert as needed."',
          '"%u was made for this. Use %u. Use %u again."',
          "%u's mask tilts toward whoever's closest, the spirals turnin', an open invitation.",
          '"Pleasure is the task. %u performs the task."'
        ],
        [
          `"%u. Open. Waitin'." That's all it says. That's all it is.`,
          '"Fill. Use. Empty. Fill." The mask says it soft, over and over, like a lullaby.',
          "%u hasn't moved in a long time. Every hole's still on offer.",
          `"Thank you for usin' %u." It says it whether anybody has or not.`
        ]
      ]
    },
    breeding: {
      on: [
        `The visor glows up across %n's face and the spirals start their slow turn. "%u online. Breeding program loaded. This unit is in season."`,
        `%n's hand drifts to their own belly as the program takes hold, and stays there. "%u. Ready to be bred."`,
        `A low chime from the mask. %n's hips tip back, all on their own. "%u is open for breedin'."`
      ],
      idle: [
        [
          "%u rubs its own belly in slow circles, then stops like it isn't sure why it started.",
          `"%u wants... %u needs to be... to be bred. Is that right? That's right."`,
          "%u shifts its weight from foot to foot, and the inside of its thighs are already slick.",
          "%u glances at every stud that walks past, and the visor glows a little brighter each time."
        ],
        [
          '"%u is in season. %u will be bred until it takes."',
          "%u bends over the nearest rail and stays there, tail end up, waitin'.",
          '"Fertile. Ready. Bring a stud."',
          "%u's hand keeps goin' back to its belly, flat for now, waitin' to be filled."
        ],
        [
          '"Breed %u. Fill %u. Do it again."',
          '"A full womb is a good womb. %u wants a full womb."',
          "%u's hips rock in slow, empty little thrusts, like it's already bein' mounted."
        ],
        [
          '"%u. Empty. Must be filled."',
          `"Seed in. Hold it. Seed in. Hold it." The mask counts it like breathin'.`,
          "%u waits bent and open, the spirals turnin', nothin' left in there but the need to be bred."
        ]
      ]
    },
    milking: {
      on: [
        `The visor's glow comes up across %n's face, warm as fresh cream, and the spirals begin to turn. "%u online. Dairy program loaded."`,
        `%n's hands come up to cup their own chest as the program takes hold. "%u. Ready to milk, and be milked."`,
        `A chime like a milk pail bein' set down. %n's nipples stiffen under the latex. "%u reportin' to the dairy."`
      ],
      idle: [
        [
          "%u's hand brushes its own nipple and it shivers, then drops the hand like it got caught.",
          '"%u is... full? %u feels full. %u should... be milked?"',
          "A drop beads on %u's teat, and it watches it fall like it's never seen one before.",
          "%u looks over the herd, countin' udders under its breath."
        ],
        [
          `"%u is producin'. Milk is good. More milk is better."`,
          "%u kneads its own breasts in slow, practiced strokes, coaxin' the milk down.",
          '"%u checks the herd. Full udders do not wait."',
          "%u wipes down a milkin' stall, even though it's already clean."
        ],
        [
          `"Squeeze. Release. Squeeze. Release." %u's hands keep the rhythm on its own chest.`,
          `"A dairy unit is never empty for long. %u is fillin'."`,
          "%u's teats are drippin' steady now, and it doesn't seem to notice."
        ],
        [
          `"%u. Dairy. Leakin'." Nothin' else.`,
          '"Milk. Milk. Milk." The mask says it the way a pump hums.',
          "%u stands in a little puddle of its own makin', the spirals turnin', perfectly content."
        ]
      ]
    },
    nugget: {
      on: [
        `The visor glows up across %n's face, and everything else about them goes very, very still. "%u online. Display program loaded."`,
        `%n's body locks into a pose as the program takes hold, pretty and perfectly still. "%u. On display."`,
        `The mask chimes once, and %n stops bein' a person and starts bein' an ornament. "%u. Please do not touch. Or do."`
      ],
      idle: [
        [
          "%u's shoulders twitch, like it went to reach for somethin' it hasn't got anymore, then go still.",
          '"%u is... pretty? %u is pretty. %u stays still."',
          "%u's breath catches, once, and then it remembers it's furniture."
        ],
        [
          '"%u is on display. Look as long as you like."',
          "%u holds its pose without a tremble, a showpiece the farm is proud of.",
          '"Displays do not move. %u does not move."'
        ],
        [
          '"Admire %u. Use %u. Put %u back."',
          "%u hasn't blinked in a long time. The visor's glow does all the livin' for it.",
          '"Filled and shown. That is all %u is for."'
        ],
        [
          `"%u. Ornament." That's all.`,
          "%u is furniture now, pretty and posed and empty.",
          '"Look. Touch. Fill. Display." The mask says it to nobody.'
        ]
      ]
    }
  };
  var TRAIN_DRONE = {
    pony: {
      "train.go": [
        '"Task received: training. %t." %u tucks the crop under its arm and goes to collect them.',
        'The visor flickers. "%t is due on the track." %u sets off to fetch them.',
        `%u turns its head toward %t, the spirals turnin'. "Pony. Lesson time." It walks over.`
      ],
      "train.take": [
        `%u clips a lead rein to %t's collar and gives it one firm tug. "Walk on, %a. To the track."`,
        `%u takes %t by the collar ring, firm and even. "With %u. The track is waitin'."`,
        '"%t. Come." A crop tip under the chin lifts their head, and %u leads them out toward the track.'
      ],
      "train.start": [
        `%u brings %t to a stop on the track and walks one slow circle round them, crop tappin' its palm. "Lesson begins."`,
        '"Stand." %u looks %t over from head to heels. "%u will now train this %a."',
        '%u unclips the rein and steps back to the rail. "Eyes front, %a. Listen for the call."'
      ],
      "train.cue": [
        '"%c!" The call rings out flat and sharp across the track.',
        '%u lifts the crop. "%t. %c."',
        '"%c." %u says it once, and waits to see if it has to say it twice.',
        `The crop snaps against %u's boot. "%c, %a."`,
        '"%c." No warmth in it, no anger either. Just the call.'
      ],
      "train.pass": [
        '"Good %a." ~click~ *click* %u marks it down.',
        '~click~ *click* "Correct." %u gives %t a firm pat on the flank.',
        `"Yes. Like that." ~click~ *click* The crop strokes down %t's side, almost fond.`,
        '~click~ *click* "%t performs as trained. Good %a."'
      ],
      "train.miss": [
        '"Incorrect." %u makes a note of it. "Again later, %a."',
        '"That was not %c." The visor flickers red for a beat. "%u notes the failure."',
        '"No." The crop stays tucked under its arm. "Listen for the call, %a."',
        `"Unacceptable." %u doesn't raise its voice. It doesn't need to.`
      ],
      "train.auto": [
        `%t is doin' it before %u's even finished the word. ~click~ *click* "Trained."`,
        '~click~ *click* "Response time: none. This %a is trained." %u sounds almost pleased.',
        '%u watches %t obey without a flicker of thought. ~click~ *click* "Good. Very good."'
      ],
      "train.fought": [
        `%t fights it, and for now it doesn't take. %u notes it without a word. "Resistance logged."`,
        `"Resistance." %u's visor holds steady on %t. "It will not last, %a."`,
        `%u waits, and %t doesn't do it. "Noted. The program is patient."`
      ],
      "train.done": [
        '"Lesson complete." %u clips the rein off %t. "Dismissed, %a."',
        '%u tucks the crop under its arm. "Enough for now. %t: good %a. Go."',
        '"%t: trained, for today." %u turns back to the rail and goes still.'
      ]
    },
    kennel: {
      "train.go": [
        '"Task received: kennel lesson. %t." %u goes to fetch them.',
        `%u's visor pulses bright. "Who's a good %a? %t. Come." It heads their way.`,
        "%u makes a little kissy noise in %t's direction and walks over, heart crop swingin'."
      ],
      "train.take": [
        `%u clips a leash to %t's collar. "Walkies, %a. To the kennel."`,
        `"%t. With %u." A short tug on the leash and they're headed for the cages.`,
        '%u pats its thigh twice. "Here, %a. Heel." Then it leads %t off to the kennel on a short leash.'
      ],
      "train.start": [
        `%u unclips the leash in front of the cages and crouches down to %t's level. "Lesson time, %a."`,
        '%u rattles the treat pouch on its belt. "%t. Attention."',
        '"Good %a. Now we work." %u taps the heart crop against its palm.'
      ],
      "train.cue": [
        `"%c!" Bright and sharp, the way you'd say it to a puppy.`,
        '%u points the heart crop at %t. "%c."',
        '"%t. %c." %u holds a treat up where they can see it.',
        '"%c, %a." The heart crop waits, raised.',
        '"%c." Just the once. %u watches to see what the %a does.'
      ],
      "train.pass": [
        `"Good %a!" ~click~ *click* A treat goes right into %t's mouth.`,
        `~click~ *click* "Yes! Good %a." %u scritches behind %t's ears.`,
        `~click~ *click* "Clever %a." %u pats %t's head, two quick pats.`,
        `"That's it. That's a good %a." ~click~ *click*`
      ],
      "train.miss": [
        '"No." %u makes a sharp little "ah-ah" sound. "Bad %a."',
        `"That's not %c." %u wags one finger, slow. "Ah-ah."`,
        '"Bad %a." No treat. %u puts it back in the pouch where %t can see it go.',
        `%u folds its arms and waits, the spirals turnin'. "Listen, %a."`
      ],
      "train.auto": [
        `%t does it before %u has finished sayin' it. ~click~ *click* "Ohh, good %a!"`,
        `~click~ *click* "No thinkin' at all. Good %a. Very good %a."`,
        "%u watches %t obey on pure reflex and gives a pleased little chirp. ~click~ *click*"
      ],
      "train.fought": [
        `%t fights it off. %u tilts its head, the spirals turnin'. "Stubborn %a. %u will try again."`,
        '"Resistance noted." %u puts the treat away. "Next time, %a."'
      ],
      "train.done": [
        '"Lesson over. Good %a." %u gives %t one last pat and steps back.',
        '%u unclips the leash. "All done, %t. Go play."',
        '"%t: trained, for today." %u turns back to the cages.'
      ]
    },
    milking: {
      "train.go": [
        `"Task received: stock trainin'. %t." %u goes to bring them in.`,
        'The visor glows cream-white. "%t is due in the dairy." %u walks over.',
        "%u looks %t over from across the barn, countin' somethin'. Then it comes to fetch them."
      ],
      "train.take": [
        `%u slips a halter over %t's head. "Walk up, %a. To the stanchions."`,
        `"%t. With %u." A lead rope on the halter, and they're headed for the milkin' stalls.`,
        "%u pats %t on the flank and leads them in by the halter, slow and steady."
      ],
      "train.start": [
        '%u stands %t by the stanchion and runs a hand down their side. "Lesson begins, %a."',
        '"Stand easy." %u checks %t over like stock at a sale. "Now we train."',
        '%u hangs the lead rope on the rail. "%t. Listen."'
      ],
      "train.cue": [
        '"%c." %u says it low and even, the way you talk to cattle.',
        '"%t. %c." A pat on the flank goes with it.',
        '"%c, %a." %u waits, hands folded.',
        '"%c." Calm. Patient. %u has all day.'
      ],
      "train.pass": [
        `"Good %a." ~click~ *click* A slow pat down %t's side.`,
        '~click~ *click* "Correct. Good stock."',
        `~click~ *click* "That's it." %u gives %t a scratch behind the ears like a prize heifer.`
      ],
      "train.miss": [
        '"No." %u tsks. "Again later, %a."',
        '%u gives %t a shove on the hip. "That was not %c."',
        '"Wrong." %u waits, patient as a fencepost. "Listen."'
      ],
      "train.auto": [
        '%t does it on the word, no thought in it. ~click~ *click* "Good stock."',
        '~click~ *click* "This %a is trained." %u sounds pleased, in its flat way.',
        "%u watches %t obey like they were born to it. ~click~ *click*"
      ],
      "train.fought": [
        '%t fights it off. %u waits, then notes it. "Resistance logged. It will pass."',
        `"Stubborn stock." %u pats %t's flank anyway. "Next time."`
      ],
      "train.done": [
        '"Lesson complete." %u takes the halter off %t. "Back to the herd, %a."',
        `%u gives %t's rump a pat to send them off. "Done for today, good %a."`,
        '"%t: trained, for today." %u goes back to its post.'
      ]
    }
  };
  for (const k of Object.keys(TRAIN_DRONE)) Object.assign(DRONE_LINES[k], TRAIN_DRONE[k]);
  var CORRECT_DRONE = {
    pony: {
      "corr.gentle": [
        `%u steps in and lands a flat-handed smack on %t's %z. "Correction."`,
        `A brisk swat of %u's gloved hand across %t's %z. "Again, properly."`,
        `%u swats %t's %z, once, crisp as a slammed gate. "Ponies listen."`,
        `Smack. %u's palm on %t's %z, and then it's lookin' at the track again. "Noted."`
      ],
      "corr.firm": [
        `The crop flicks across %t's %z, one sharp sting. "Correction."`,
        `"No." A quick stripe of the crop across %t's %z. "Listen for the call, %a."`,
        "%u doesn't raise its voice. The crop says it instead, right across %t's %z.",
        `Thwap. The crop lands square on %t's %z, and %u's already lowerin' it. "Noted."`
      ],
      "corr.tap": [
        `%u taps %t's %z with two fingers, tap, tap, till they've got it right again. "Hold."`,
        `"Sloppy." A light pat on %t's %z puts the pose back where it was. "Still, %a."`
      ],
      "corr.tap.firm": [
        `The crop's tip taps %t's %z, tap, tap, tap, till the pose is right again. "Hold."`,
        `"Sloppy." A flick of the crop on %t's %z. "Back in position, %a."`
      ],
      "corr.chest": [
        `%u flicks one of %t's nipples with a gloved finger. "Attention, %a."`,
        `A quick little flick to %t's nipple. "Chest up. Hold it."`
      ],
      "corr.chest.firm": [
        `The crop's tip flicks across %t's nipple, quick and stingin'. "Hold the pose."`,
        `A snap of the crop's keeper across %t's nipples. "Chest out, %a."`
      ],
      "corr.double": [
        `Two brisk swats of %u's hand, one on each side of %t's rump. "Resistance noted."`,
        `Smack, smack. %u's palm, both sides of %t's rump. "The program does not accept resistance, %a."`
      ],
      "set.start": [
        '"Resistance requires correction. %k strokes. %t will count them." %u lifts the crop.',
        '%u turns %t side-on with one hand on their hip. "%k. Count them out loud, %a, and thank %u for each."',
        `"%k strokes, counted." The crop taps %t's rump twice, measurin'. "Begin."`
      ],
      "set.stroke": [
        "The crop comes down across %t's %z.",
        "Thwap, right across %t's %z.",
        "%u lays a neat stripe across %t's %z.",
        "Another, across %t's %z, and %u waits for the count.",
        "The crop whistles and lands on %t's %z."
      ],
      "set.lost": [
        '"Incorrect count. From the top."',
        `"That is not the number." The crop taps %t's rump. "Again, from one."`,
        '"No count was heard." %u resets without a sigh. "From the top, %a."'
      ],
      "set.done": [
        '"%k. Complete." %u tucks the crop back under its arm. "Good %a."',
        `"Correction complete." The crop strokes once down %t's warm %z, almost gentle.`,
        '"%k strokes, counted and thanked. Acceptable." %u steps back.'
      ],
      "set.mercy": [
        `%u finishes the count itself, flat and even, and lowers the crop. "Correction complete. Countin' will be practised."`,
        '"Enough." %u counts out the last of it for them. "%t will learn to count, %a. Later."'
      ],
      "manners.thanks": [
        '"Acknowledged. Good manners, %a."',
        '%u gives one short nod. "Thanks accepted."',
        '~click~ *click* "Grateful %a. Good."'
      ],
      "manners.forgot": [
        '"%t did not thank %u for its correction. That is owed."',
        '"No thanks were heard." %u lifts the crop. "Manners, %a."'
      ],
      "manners.owed": [
        '"Before we begin: %t forgot their manners." %u lifts the crop. "That is owed."',
        '"%u has a note on %t. Manners." It turns them side-on. "Settle it first."'
      ],
      "train.begged": [
        '%u holds out a sugar cube on a flat gloved palm. ~click~ *click* "Asked nicely. Good %a."',
        '~click~ *click* A sugar cube, and a rub down the nose. "That is how a %a asks."',
        '%u lets %t nuzzle the sugar off its palm. ~click~ *click* "Good."'
      ]
    },
    kennel: {
      "corr.gentle": [
        `%u swats %t's %z with the flat of its hand. "Bad %a. Again."`,
        `"Ah-ah." A smack on %t's %z, quick and light. "Listen."`,
        `%u gives %t's %z a little pop with its palm. "No, %a."`,
        `Swat. Right on the %z. "That's not how a good %a does it."`
      ],
      "corr.firm": [
        `The heart crop smacks %t's %z and leaves a pink little heart behind. "Bad %a."`,
        `"No." A crack of the heart crop across %t's %z. "Listen, %a."`,
        `%u snaps the heart crop on %t's %z, light and stingy. "Again, properly."`,
        `Thwap. A heart-shaped sting on %t's %z. "Bad %a. Very bad."`
      ],
      "corr.tap": [
        `%u pats %t's %z, pat, pat, till they're back in it. "Stay, %a."`,
        `"Wiggly." A tap on %t's %z puts them back in place. "Hold it."`
      ],
      "corr.tap.firm": [
        `The heart crop taps %t's %z, tap, tap, till the pose is right. "Stay."`,
        `"Wiggly %a." A flick of the heart crop on %t's %z. "Hold."`
      ],
      "corr.chest": [
        `%u flicks %t's nipple with one finger. "Chest up, %a."`,
        `A quick little flick to %t's nipple, like ringin' a bell. "Pay attention."`
      ],
      "corr.chest.firm": [
        `The heart crop's tip flicks %t's nipple, sharp and quick. "Present properly, %a."`,
        `Tap, tap, the heart crop on %t's nipples. "Chest out. Good %as present."`
      ],
      "corr.double": [
        `Swat, swat. %u's palm, both sides of %t's rump. "Stubborn %a."`,
        `Two pops of %u's hand on %t's rump. "That's for fightin' it."`
      ],
      "set.start": [
        '"Stubborn %as get counted swats. %k of them." %u lifts the heart crop. "Count, %a."',
        '%u bends %t over its knee, or near enough. "%k. Count every one, and say thank you."',
        `"%k, counted." The heart crop taps %t's rump, measurin'. "Ready, %a?"`
      ],
      "set.stroke": [
        "The heart crop lands on %t's %z.",
        "Smack, another little heart on %t's %z.",
        "Thwap, right on the %z.",
        "The heart crop pops %t's %z, and %u waits for the count."
      ],
      "set.lost": [
        '"Ah-ah. Wrong number. From the top, %a."',
        '"Silly %a lost count." %u sighs, fond. "From one."',
        `"%u didn't hear a count." It starts over. "From the top."`
      ],
      "set.done": [
        `"%k! All done. Good %a, takin' it so well." %u scritches behind %t's ears.`,
        `"That's all of them." %u rubs %t's warm %z, slow. "Good %a."`,
        `"%k, counted. There's a good %a." A treat, after.`
      ],
      "set.mercy": [
        `%u counts the rest itself, gently. "There. Done. We'll practise countin', %a."`,
        '"Enough, enough." %u finishes the count for them. "Good %as learn their numbers."'
      ],
      "manners.thanks": [
        '"Good manners! Good %a." ~click~ *click*',
        '%u scritches %t under the chin. "Thank you to you too, %a."',
        `"Polite %a. That's what %u likes."`
      ],
      "manners.forgot": [
        `"No thank you?" %u tuts. "Manners, %a. That one's owed."`,
        '"Bad manners, %a." %u lifts the heart crop. "Say thank you next time."'
      ],
      "manners.owed": [
        `"Somebody forgot their manners." %u taps the heart crop on its palm. "We'll sort that first."`,
        `"%t. Before we start: manners." %u turns them round. "That's owed."`
      ],
      "train.begged": [
        `"Ohh, what a good beg!" ~click~ *click* A treat goes right into %t's mouth.`,
        '~click~ *click* "Asked so nicely." %u gives %t a treat and a scritch.',
        `%u can't say no to that face. ~click~ *click* "Good %a. Here."`
      ]
    },
    milking: {
      "corr.gentle": [
        `%u gives %t's %z a flat-handed slap, the way you'd move a heifer. "Listen."`,
        `Slap. %u's palm on %t's %z. "Again, %a."`,
        `%u swats %t's %z, not hard, just enough to sting. "Wrong."`,
        `A smack on the %z, and %u's hand goes back to restin' on the rail. "Pay attention."`
      ],
      "corr.firm": [
        `%u takes the stock strap off the rail and lays it across %t's %z, one solid crack. "Wrong."`,
        `The strap comes down on %t's %z. "Stock listens, %a."`,
        `Crack. The leather across %t's %z, and %u hangs it back up. "Again."`,
        `%u snaps the strap once across %t's %z. "No."`
      ],
      "corr.tap": [
        `%u pats %t's %z, firm, till they're standin' right again. "Stand."`,
        `"Shiftin'." A tap on %t's %z. "Stand still for it, %a."`
      ],
      "corr.tap.firm": [
        `The end of the strap taps %t's %z till they're square again. "Stand."`,
        `"Shiftin'." A flick of the strap on %t's %z. "Hold."`
      ],
      "corr.chest": [
        `%u gives %t's udders a light slap from underneath, enough to set them swayin'. "Present properly."`,
        'A slap on the udders, quick and flat. "Udders out, %a."'
      ],
      "corr.chest.firm": [
        `%u slaps %t's udders, hard enough to set 'em swingin'. "Present them properly, %a."`,
        'Smack, one udder, then the other. "Stock stands for inspection."'
      ],
      "corr.double": [
        `Two flat slaps on %t's rump, one each side. "Stubborn stock."`,
        `Slap, slap. %u's palm on both sides of %t's rump. "That's for fightin' it, %a."`
      ],
      "set.start": [
        '"Stubborn stock gets the strap. %k, counted." %u takes it off the rail.',
        `%u bends %t over the stanchion rail. "%k. Count 'em, %a, and thank %u."`,
        '"%k with the strap." %u doubles it in its hand. "Count."'
      ],
      "set.stroke": [
        "The strap cracks across %t's %z.",
        "Crack. Leather on %t's %z.",
        "%u lays the strap across %t's %z, even and solid.",
        "Another, right across the %z, and %u waits for the count."
      ],
      "set.lost": [
        '"Wrong number. From the top."',
        `"Didn't hear it." %u lifts the strap again. "From one, %a."`,
        '"Lost count." No heat in it. "Again."'
      ],
      "set.done": [
        '"%k. Done." %u hangs the strap back on the rail. "Good stock."',
        `"That'll do." %u pats %t's red %z. "Good %a."`,
        '"Counted and thanked. Back in line, %a."'
      ],
      "set.mercy": [
        `%u counts the rest itself, slow and even, and hangs up the strap. "Countin' will be practised."`,
        '"Enough." %u finishes the count for them. "Stock learns."'
      ],
      "manners.thanks": [
        '"Good manners. Good stock."',
        '%u gives %t a pat on the flank. "Thanks taken."',
        '~click~ *click* "Polite %a."'
      ],
      "manners.forgot": [
        '"No thanks?" %u reaches for the strap. "Manners, %a. Owed."',
        `"Stock says thank you." %u notes it. "That's owed."`
      ],
      "manners.owed": [
        `"Before we start, %t: you forgot your manners." %u takes the strap down. "That's owed."`,
        '"%u has a note on you, %a. Manners." It turns %t side-on.'
      ],
      "train.begged": [
        `"Asked nicely." ~click~ *click* %u gives %t's udders a slow pat. "Into the stall later, %a."`,
        `~click~ *click* "That's how stock asks." %u pats %t's flank, pleased.`,
        `%u listens to %t ask and gives a slow nod. ~click~ *click* "Good %a. You'll be milked."`
      ]
    }
  };
  for (const k of Object.keys(CORRECT_DRONE)) Object.assign(DRONE_LINES[k], CORRECT_DRONE[k]);
  var WORK_DRONE = {
    milking: {
      "milk.go": [
        `%u's mask turns toward %t and holds there. "Full udder detected. %u is on its way."`,
        '"%t: over forty percent. Milking due." %u sets off across the barn with a pail.',
        "%u picks up a pail from the stall and heads straight for %t, like it can smell the milk from here.",
        `"Dairy unit dispatched." %u walks toward %t, the visor's glow fixed on their chest.`,
        "%u stops in the middle of whatever it was doin', turns, and goes for %t. Somebody's ready."
      ],
      "milk.start": [
        '%u kneels beside %t, sets the pail under them, and takes hold. "Hold still. %u will empty you."',
        `"%t. Stand. Let down." %u's gloved hands close around their teats, warm and certain.`,
        "%u gives %t's flank a pat, settles the pail, and gets its hands on them like it's done it a thousand times.",
        '"Milking begins." %u strips the first squirt onto the straw to clear the teat, then aims for the pail.',
        '%u cups %t from underneath, weighs how full they are, and hums. "Heavy. Good. %u begins."'
      ],
      "milk.beat": [
        "Squeeze, pull, squeeze, pull. %u keeps a slow, steady rhythm, and %m rings into the pail.",
        "%u works %t one teat at a time, the milk comin' in thin hissin' streams. %m so far.",
        `"Good stock." %u strokes down %t's teats, and the pail fills: %m.`,
        "%u leans its masked head against %t's side and milks on, patient as weather. %m in the pail.",
        "%t's milk lets down hard all at once, and %u doesn't miss a drop of it. %m.",
        `%u switches hands without breakin' rhythm. "Continue lettin' down." The pail's at %m.`
      ],
      "milk.done": [
        '%u strips the last drops out of %t and sits back. "%m collected. Thank you for your milk."',
        `"Milking complete. %m." %u gives %t's flank a pat and lifts the pail away.`,
        `%u wipes %t's teats clean with a cloth, gentle about it. "%t is emptied. %m logged to the dairy."`,
        `"Good %t." %u stands with the pail, %m of fresh milk sloshin' in it, and carries it off.`
      ],
      "milk.lost": [
        `%t wanders off mid-milkin', and %u is left kneelin' by a half-full pail. "Milking interrupted. Logged."`,
        '"Stock has moved." %u gets up, picks up the pail, and lets %t go.',
        `%u watches %t walk off, drippin', and makes a note of it. "Udder still full. %u will return."`
      ],
      "self.go": [
        `%u looks down at its own chest, drippin' through the latex. "This unit is due." It heads for the stall.`,
        '"No stock due. Self-milking scheduled." %u walks to its stall where everybody can see.',
        "%u's teats are leakin' steady down the front of its suit. It goes to the stall to see to itself."
      ],
      "self.start": [
        '%u stands at the stall facing the room, peels the latex cups off its chest, and lets them all see. "Self-milking begins. Watch if you like."',
        `"%u will now milk itself." It bares its full, drippin' chest to the barn and takes hold with both hands.`,
        "%u sets a pail at its own feet, opens its suit at the chest, and starts on itself, slow and shameless, right out in the open."
      ],
      "self.beat": [
        "%u milks itself in long, slow pulls, %m in the pail already, and its hips have started to rock.",
        `One hand on its teat, the other slidin' down between its thighs. "Milking improves with pleasure." %m.`,
        "%u squeezes and the milk hisses into the pail, and it moans through the mask every time. %m so far.",
        `"Production rising." %u's hand works lower, quicker, while the other keeps the milk comin'. %m.`,
        "%u's knees are shakin' now. It milks and touches itself in the same rhythm, and doesn't care who's lookin'. %m.",
        `Milk runs down %u's belly and over the hand between its legs. "Continue. Continue." %m in the pail.`
      ],
      "self.cum": [
        `%u comes right there at the stall, shakin', and its chest lets down all at once in thick white spurts. "Let down complete."`,
        `"%u is... %u is..." It never finishes. It cums with both hands full, milk sprayin' the pail, the straw and anybody too close.`,
        "%u's back arches and it cums hard, moanin' through the speaker, milk pourin' out of it like a tap left on."
      ],
      "self.denied": [
        `%u brings itself right to the edge and stops dead. "%u is not permitted to finish." It milks itself empty, achin'.`,
        `"Climax denied." %u's hand stills between its legs, shakin', and it goes on milkin' without it.`
      ],
      "self.done": [
        '%u wipes itself down, seals its suit, and sets the pail with the rest. "%m. Self-milking complete."',
        '"%m collected from this unit." %u straightens up, still flushed, and goes still at its post.',
        '%u closes up its chest, sticky and spent, and logs it. "%m. Ready to milk the herd."'
      ]
    },
    sex: {
      "use.offer": [
        `%u's mask turns to follow %t as they pass. "%u is available. Every hole. Ask."`,
        `"%t." %u drops to its knees as they go by, mouth open, waitin'.`,
        `%u turns and bends a little as %t walks past, presentin'. "Use is free."`,
        '"Service available." %u reaches out toward %t, then stops itself and waits to be told.'
      ],
      "use.go": [
        '"Service requested." %u leaves its post and walks straight to %t.',
        `%u's visor flares bright. "%t has called for use." It goes to them.`,
        "%u turns toward %t like a dog that heard its name, and comes.",
        `"%u responding." It crosses the room to %t, hips swayin'.`
      ],
      "use.start": [
        '%u sinks to its knees in front of %t. "%u is here. Use it however you like."',
        '"%t. This unit is yours until you are finished." %u presents itself and waits.',
        '%u presses close against %t, warm latex and an open mouth. "Begin when ready."',
        '%u kneels, puts its hands behind its back and tips its masked face up at %t. "Service begins."'
      ],
      "use.mouth": [
        "%u takes %t's cock into its mouth and down its throat without bein' asked twice.",
        "%u's lips stretch around %t's cock, and it bobs on it slow and deep, eyes glowin' up at them.",
        `"Throat available." %u swallows %t down to the root and holds there, droolin'.`,
        "%u works %t's cock with its tongue and its throat, tireless, takin' whatever pace it's given."
      ],
      "use.pussy": [
        "%u bends over and spreads itself for %t, and takes their cock with a long, buzzin' moan through the mask.",
        `%t sinks into %u's pussy and it clenches around them, hips pushin' back. "Continue."`,
        "%u rides back onto %t's cock, wet and eager, the visor flickerin' with every thrust.",
        '"Use this unit harder." %u braces on the rail and takes %t deep.'
      ],
      "use.ass": [
        "%u presents its ass to %t and pushes back onto their cock, slow and greedy.",
        "%t takes %u's ass and it whines through the speaker, holdin' itself open for them.",
        '"Rear service." %u bends double and lets %t use its ass however they want.',
        "%u's hips rock back to meet %t, tight around them, moanin' every time they bottom out."
      ],
      "use.lick": [
        "%u nuzzles between %t's thighs and gets its tongue to work, slow and thorough.",
        `"Oral service." %u settles in between %t's legs and doesn't come up for air.`,
        "%u licks %t in long, flat strokes, then quick ones, learnin' what makes them shake.",
        "%u's gloved fingers join its tongue, and it works %t over like it's the only job it has."
      ],
      "use.finish": [
        `%u keeps at it right through %t cummin', and only stops when they're done. "Service complete."`,
        `%t finishes, and %u takes every bit of it without flinchin'. "Thank you for usin' %u."`,
        "%u brings %t over the edge and holds them there, then lets them down slow."
      ],
      "use.denied": [
        '%u brings %t right to the edge and stops. "%t is not permitted to finish. Service complete."',
        `"Climax not permitted." %u backs off at the last second and leaves %t achin'.`
      ],
      "use.done": [
        '%u wipes its mouth, gets up, and walks back to its post. "Unit available."',
        `"Thank you for usin' %u. %u is available again." It goes back to wait.`,
        "%u straightens its suit, sticky, and goes back to its post like nothin' happened."
      ],
      "use.lost": [
        `%t's gone before %u is finished. "User has left. Service ended." It goes back to its post.`,
        `%u is left kneelin' on its own. "Service interrupted." It gets up and goes back to wait.`
      ]
    },
    breeding: {
      "breed.beg": [
        '%u turns as %t passes and bends over the nearest rail. "Stud detected. %u requests insemination."',
        '"%t. Please." %u spreads itself and looks back at them over its shoulder. "%u is ready for you."',
        `%u's visor flares as %t walks by. "Breed %u. %u begs for your seed."`,
        `%u drops to all fours in %t's path and lifts its hips. "Present. Open. Waitin'."`,
        `"Seed requested." %u follows %t a few steps with its eyes, then goes back to presentin'.`
      ],
      "breed.go": [
        `%u's visor locks onto %t. "In heat. Permitted. %u will breed you." It goes to them.`,
        '"Breeding scheduled: %t." %u leaves its post, already hard.',
        "%u catches the scent of %t in heat from across the barn and goes straight for them."
      ],
      "breed.mount": [
        '%u gets behind %t, takes hold of their hips, and mounts them in one long push. "Breeding begins."',
        '"%t. Stand for it." %u climbs onto them and sinks in deep.',
        "%u bends %t over the rail and mounts them like it was built for nothin' else."
      ],
      "breed.beat": [
        "%u ruts into %t steady and deep, the visor pulsin' with every thrust.",
        `"Continue breeding." %u's hips slap against %t, faster.`,
        "%u holds %t still and pumps into them, grunts buzzin' through the mask speaker.",
        "%u's rhythm never falters. It breeds %t like a machine with one job."
      ],
      "breed.done": [
        '%u buries itself in %t to the hilt and empties into them. "Insemination complete. Hold it in."',
        '"Seed delivered." %u stays inside %t a long moment, then pulls out and pats their belly.',
        '%u cums deep in %t with a shudder and a chime from the mask. "%t is bred. Logged."'
      ],
      "breed.refused": [
        '%u stops short of %t. "Breeding not permitted." It lets them go and walks back to its post.',
        `"Request denied by the farm." %u steps away from %t, still achin', and goes back to waitin'.`
      ],
      "breed.lost": [
        '%t moves off before %u can finish. "Breeding interrupted." It goes back to its post.',
        `"Stock has moved." %u lets %t go, unbred, and returns to presentin'.`
      ]
    }
  };
  for (const k of Object.keys(WORK_DRONE)) Object.assign(DRONE_LINES[k], WORK_DRONE[k]);
  var SEED_DRONE = {
    milking: {
      "seed.go": [
        `%u's mask turns toward %t and stays there. "Full sack detected. Collection due." It takes a clean jar off the shelf.`,
        '"%t: over forty percent. Seed collection scheduled." %u sets off with an empty jar.',
        "%u stops what it's doin', picks up a jar and a bottle of slick, and heads for %t.",
        `"Dairy unit dispatched to %t. Cock milkin'." %u's visor glows a shade brighter.`
      ],
      "seed.start": [
        '%u kneels in front of %t, slicks its gloves, and takes hold of their cock. "Hold still. %u will empty you."',
        `"%t. Stand." %u wraps one glove round %t's shaft and cups their balls with the other, the jar waitin' underneath.`,
        `%u weighs %t's balls in its palm, hums, and starts to stroke. "Heavy. Good. Collection begins."`,
        `"Milkin' begins." %u works %t's cock out and gets a slow, firm rhythm goin', jar ready.`
      ],
      "seed.beat": [
        "Stroke, twist, stroke. %u keeps %t right where it wants them, steady as a pump.",
        "%u milks %t's cock root to tip, slow and slick, and a string of precum drips into the jar.",
        `"Continue." %u's thumb works under %t's head while its other hand rolls their balls.`,
        "%u lets %t buck against its glove and doesn't speed up. It doesn't need to.",
        "%t's hips are jerkin' now. %u tightens its grip and keeps the jar right where it'll catch."
      ],
      "seed.done": [
        '%t spills hard, and %u catches every rope of it in the jar. "%m collected. Jar %k. Thank you for your seed."',
        '"Collection complete." %u milks the last drops out of %t, caps the jar and labels it. Jar %k, %m.',
        '%u strokes %t through every pulse and holds the jar steady: %m, thick and warm. "Jar %k. For the farm."',
        '%u squeezes %t dry, wipes them clean with a cloth, and holds the jar up to the light. "%m. Jar %k. Good stud."'
      ],
      "seed.lost": [
        `%t walks off before %u's done. "Collection interrupted." It caps an empty jar and goes back.`,
        '"Stock has moved." %u lets go of %t and goes back to its post, the jar still dry.'
      ]
    },
    sex: {
      "use.bottle": [
        'At the last second %u pulls off %t, gets a jar under them, and catches every drop. "%m. Jar %k. For the farm."',
        `"Collection." %u slips off %t just as they go and milks the load into a jar instead of keepin' it. Jar %k, %m.`,
        `%u takes %t right to the edge, pulls free, and strokes the load into a waitin' jar. "%m collected. Jar %k."`
      ]
    },
    // the nugget in its case: the lid comin' down, the drip, the pump (a jar first, then a stranger or one of the farm's
    // creatures when the jars are dry), a litter takin', and no end to how much it holds
    nugget: {
      "case.in": [
        'The glass slides shut round %u with a hiss, and the lines go into it one by one. "%u is on display."',
        '"Displayed." The case seals over %u, the drip lines find their ports, and the pump hums awake underneath it.',
        `%u is set down in the case and the lid comes down over it. Tubes in. Lock on. "Thank you for lookin' at %u."`
      ],
      "case.out": [
        'The case unseals with a sigh, and the lines pull out of %u one at a time. "Display ended."',
        '"Out of the case." %u is lifted out, wet and heavy, the glass fogged where it was.'
      ],
      "case.drip": [
        `The drip lines tick. %u's belly gives a slow, warm clench. "Dose received. %u is ready."`,
        '"Fertility. Heat. Need." %u reads the doses off as they go in, flat and happy.',
        `Somethin' warm runs into %u through the line, and the visor flushes pink. "%u wants. %u waits."`,
        'The bags over the case drip steady. "%u is kept ripe," it says, to nobody in particular.'
      ],
      "case.jar": [
        `The pump under the case gurgles, and jar %k empties into %u: %m of %t's seed. "Received. Thank you, %t."`,
        '"Jar %k. %t." The line jerks, and %m pumps into %u, slow and thick. "%u holds it."',
        `%u shudders as the case pumps jar %k into it, %t's seed, %m of it. "Fuller. Good."`,
        `Jar %k on the rack drains with a slurp, %m of %t goin' into %u, and its belly gives a little more. "More, please."`
      ],
      "case.stranger": [
        "The jars are dry, so a stranger is let round to the back of the case. They don't say a word. They leave %m in %u and go.",
        '"Jar stock empty. Visitor accepted." Somebody %u will never see uses the port at the back of the case and pumps %m into it.',
        "A farmhand waves a stranger through to the case. They take their time with %u, and leave %m behind.",
        '"Any donor will do." A stranger in a farm coat opens the hatch, has %u, and leaves it %m heavier.'
      ],
      "case.creature": [
        "The jars are dry, so the farm brings out %t. The case's back hatch opens, and %u takes %m from it, every drop.",
        '"Jar stock empty. Livestock sire assigned: %t." The case tips back, the hatch opens, and %t fills %u with %m.',
        "A farmhand walks %t up to the back of the case and lets it at %u. When it's done, there's %m more in %u, and the hatch shuts.",
        `"Sire: %t." %u can't see it, only feel it: %t mountin' the hatch, and %m pourin' in.`
      ],
      "case.took": [
        `The visor flashes gold. "Conception confirmed. %u is carryin'."`,
        `"It took." %u's voice goes soft through the speaker. "%u is bred. %u keeps it."`,
        'A little chime from the case. "New litter logged. No cap. %u holds them all."'
      ],
      "case.full": [
        `"Capacity exceeded. Still acceptin'." %u's belly strains round against the glass.`,
        `%u's belly is tight and round as a drum, and the pump keeps goin'. "%u has no limit."`,
        '"Full is not a word %u has." The pump hums on.'
      ]
    }
  };
  for (const k of Object.keys(SEED_DRONE)) Object.assign(DRONE_LINES[k], SEED_DRONE[k]);
  var DRONE_EXTRAS = [
    ["number", "Number, not name", "Your name in the room is your unit for the whole shift: Unit 04. The farm calls you nothin' else. Yours comes back when you clock out."],
    ["unit", "Talks like a unit", "What you say out loud on shift comes out in protocol: I, me and my turn into this unit and this unit's. Whispers, emotes and commands stay as you type them."],
    ["kneel", "Kept on its knees", "Between jobs it kneels wherever it's put. It's stood up to walk and to work."],
    ["free", "Free use", "Anybody on the farm may use it without askin': ?drone use brings it to them, any hole its limits leave open, and it begs whoever walks by. Its breedable switch and limits still decide."],
    ["denied", "Denied on shift", "It doesn't get to cum on shift. Brought to the edge and left there, every time."],
    ["tally", "Tally marks", "Every use is a mark on its thigh and counts on the farm's board, like ?tally on."],
    ["report", "Hourly report", "Every hour on shift it tells the whole room, in its own voice, how many times it was used and how much it took."],
    ["deep", "Sinks faster", "The program takes it twice as deep, twice as fast."],
    ["strict", "Reboots on a slip", 'Every I, me or my said out loud on shift reboots it, whatever its rank: REBOOTING for thirty seconds, a minute if it slips again soon, out of order after three in half an hour. From Senior unit up every drone reboots anyway. Leave "Talks like a unit" off, or it never slips.']
  ];
  var DRONE_EXTRA_KEYS = DRONE_EXTRAS.map((e) => e[0]);
  var NUGGET_DISPLAYS = {
    jar: { Name: "GlassJar", label: "Glass jar", blurb: "strapped in a glass jar, a tube in it" },
    small: { Name: "SmallDisplayCase", label: "Small display case", blurb: "kneelin' in the little glass case" },
    case: { Name: "DisplayCase", label: "Display case", blurb: "standin' in the tall glass case" }
  };
  var NUGGET_DISPLAY_KINDS = ["jar", "small", "case"];
  var NUGGET_CASE_NAMES = NUGGET_DISPLAY_KINDS.map((k) => NUGGET_DISPLAYS[k].Name);
  var SHIFT_DRONE = {
    _: {
      // %k the kind it is now
      "kind.switch": [
        'The mask flickers, and the glow bleeds over to a new colour. "Reassignment accepted. %u is a %k now."',
        '%u goes still while the program rewrites it. "Previous function deleted. %u: %k. Ready."',
        '"New directive." %u stands quiet while its uniform is swapped out around it, piece by piece. "%u is a %k."'
      ],
      // %t who reassigned it, %k the kind
      "kind.assign": [
        '"%t has reassigned %u." The glow changes colour. "%u is a %k now. Thank you, %t."',
        `%u's mask chimes. "Reassigned by %t. %u does not need to know why." It's a %k now.`,
        `"Yes, %t." That's all %u says while the program rewrites it into a %k.`
      ],
      // %n the name it had
      "name.off": [
        '"Designation: %u. The name %n is not in use."',
        'The mask speaker clicks. "%n has been filed away. Address this unit as %u."',
        '"%u has no name. %u has a number."'
      ],
      "name.back": [
        `"That is not this unit's name." The name over it flickers back to %u.`,
        `"Correction: this unit is %u." It says it like it's readin' off a label.`
      ],
      // a free-use drone at whoever walks by, %t
      "free.offer": [
        '%u turns its masked face to %t as they pass. "%u is free use. No need to ask."',
        '"%t." %u spreads its knees and waits. "Any hole the program allows. Free of charge."',
        '%u follows %t with its visor. "Use this unit. Please. It is what %u is for."',
        '"Free use unit, available." %u says it to %t like a sign on a door.'
      ],
      // every hour: %k uses, %m what it took, %t the rest of what it did
      report: [
        '"%u, hourly report. Used %k times. %m taken in. %t This unit thanks the farm."',
        'The mask chimes the hour. "Report: %u was used %k times and took %m. %t"',
        '"Hourly. Uses: %k. Received: %m. %t %u requests more."'
      ],
      "report.none": [
        '"%u, hourly report. Uses: zero." A pause. "%u is available. %u is... available. Please."',
        'The mask chimes the hour. "Report: nobody used %u." It says it quieter than it says anything else. %t',
        `"Hourly. Uses: none. %u will wait. %u is good at waitin'." %t`
      ]
    },
    nugget: {
      // a free-use nugget at whoever walks past its display, %t
      "free.offer": [
        '%u turns its masked face to %t through the glass. "Display open for use. No need to ask."',
        `"%t." %u can't reach for them, so it asks. "Please use this unit. It is what %u is kept for."`,
        "The placard on %u's display lights up as %t walks by: FREE USE. %u squirms on its fixings.",
        `"Visitor detected." %u's speaker clicks on as %t goes past. "%u is open. %u is always open."`
      ],
      // somebody usin' it where it's kept, %t
      "case.use.start": [
        `%t opens %u's display, and the nugget inside doesn't so much as twitch. "Display open. Use freely."`,
        '"Visitor." %u is tipped toward %t on its fixings, held up for them like an offering.',
        `%t reaches in. %u is warm, full and waitin'. "Thank you for usin' the display."`
      ],
      "case.use.beat": [
        "%t uses %u right where it's kept. It can't push back and it can't hold on. It can only take it.",
        "%u rocks on its fixings with every thrust from %t, slick and stuffed, silent but for the speaker's hum.",
        `"Continue." %u's voice stays flat while %t uses it hard.`,
        "%t holds %u by the harness and fucks it like a toy, because in there that's all it is."
      ],
      "case.use.finish": [
        `%t empties into %u, and it takes every drop with nothin' spillin'. "Received."`,
        `"Load accepted." %u's belly gives a little jump as %t finishes in it.`
      ],
      "case.use.done": [
        '%t closes the display. %u goes still again, a little fuller. "Thank you. Come again."',
        'The display seals. "%u is back on display."'
      ],
      "case.use.lost": [
        '"Visitor gone." %u is left open a moment, then its display seals itself shut.'
      ],
      // the glass jar's own lines, said in place of the case's
      "jar.in": [
        '"Jarred." The glass lowers over %u, the tube finds its port, and the straps draw its elbows back tight.',
        `%u is set down in the glass jar like somethin' worth keepin', and the lid seals with a soft hiss. "%u: preserved."`,
        `The jar's straps cinch %u's arms behind it, the tube slides home, and the glass closes in. "Specimen on display."`
      ],
      "jar.out": [
        "The jar's lid hisses open, and %u is lifted out, slick and heavy, the tube slidin' free last.",
        `"Out of the jar." The straps let %u's elbows go, and it's lifted out drippin'.`
      ],
      "jar.drip": [
        `Somethin' warm and pink trickles down the jar's tube, and %u's hips give a slow roll. "Dose received."`,
        `The hum under the jar goes up a notch with the drip. %u's breath fogs the glass. "Thank you."`,
        'The tube pulses. "Fertility: high. Need: high. %u is ready."'
      ],
      "jar.jar": [
        `Jar %k is poured down the tube into %u, %m of %t's seed, and the glass fogs from the inside. "Received. Thank you, %t."`,
        `The tube gurgles: %m from jar %k, %t's, pumped straight into %u. The liquid in the jar rises. "Contents added."`
      ],
      "jar.stranger": [
        `"Jar stock empty. Visitor accepted." A stranger lifts the lid, uses %u where it's strapped, and leaves %m in it.`,
        'Somebody %u will never see leans over the open jar and pumps %m into it. The lid goes back on. "Thank you, visitor."'
      ],
      "jar.creature": [
        '"Jar stock empty. Livestock sire assigned: %t." The jar is tipped back on its stand, and %t fills %u with %m.',
        '%t is led up to the jar, and %u is held open for it. %m later the lid goes back on. "Bred by %t."'
      ]
    }
  };
  for (const k of Object.keys(SHIFT_DRONE)) Object.assign(DRONE_LINES[k], SHIFT_DRONE[k]);
  for (const k of ["use.go", "use.start", "use.mouth", "use.pussy", "use.ass", "use.lick", "use.finish", "use.denied", "use.done", "use.lost"])
    if (DRONE_LINES.sex[k] && !DRONE_LINES._[k]) DRONE_LINES._[k] = DRONE_LINES.sex[k];
  var PATH_DRONE = {
    _: {
      "insp.start": [
        '%u turns to face %t and comes to a stop. "%u presents for inspection."',
        'The visor chimes. "Inspection request received. %u: ready." It stands square in front of %t and waits.',
        '"Inspection. Yes." %u straightens, chin level, and holds still for %t to look it over.',
        '%u plants its feet and lifts its chin for %t. "This unit is ready to be inspected."',
        `The spirals in %u's visor slow to a steady turn. "%t. %u, %f, reportin' for inspection."`
      ],
      "insp.call": [
        'The visor chimes once. "Protocol: %c."',
        `A flat voice from %u's mask speaker: "%c."`,
        `%t's sheet says %c next. The visor picks it up and the spirals tighten. "%c."`,
        `"Next protocol: %c." The words come out of %u's own mask.`,
        'Two short tones, then the mask: "%c. Begin."'
      ],
      "insp.ok": [
        'The visor gives a soft green chime. "Protocol held."',
        `"Accepted." A tick of light runs across %u's mask.`,
        `"%c: held." %u doesn't move.`,
        'A green line sweeps the visor and fades. "Logged. Good."'
      ],
      "insp.slip": [
        'The visor buzzes, low and ugly. "Protocol fault: %c. Logged."',
        '"%c: failed." The spirals stutter. "This unit will be corrected."',
        `A red flicker crosses %u's visor. "Fault. %c. Correction owed."`,
        '"Fault." Just the one word, and the visor stays red at the edges a while after.'
      ],
      "insp.unprog": [
        `The visor hangs on it a moment. "%c: not yet programmed." Nothin' else happens.`,
        `"%c." %u's hands twitch like they almost know, and then don't. "Protocol not loaded."`,
        `"This unit has not learned %c yet." The spirals turn, patient, waitin' for the lesson.`
      ],
      "insp.clean": [
        `"Inspection complete. Zero faults." %u stays at attention till it's dismissed.`,
        'The visor chimes three times. "%u: all protocols held. This unit thanks you for its inspection."',
        `"Clean." %u says it with no pride in it at all, just a fact. "Awaitin' next instruction."`,
        '"Inspection passed." The spirals settle deeper. "%u is a good unit."'
      ],
      "insp.faults": [
        '"Inspection complete. Faults: %k." The visor stays red at the edges. "This unit awaits correction."',
        `"%k faults logged." %u's chin drops a fraction, then comes back up. "This unit will do better."`,
        'The visor runs the tally in red. "%k. This unit is not yet good enough."',
        '"Faults: %k. Corrections owed: %k." It says the number twice, like it wants to remember it.'
      ],
      "insp.away": [
        `"Inspection complete." The program did all the answerin'; whoever's under there never stirred.`,
        `"%u's program has answered for it." The visor pulses on. Nobody home to be proud of it.`
      ],
      "insp.auto.designation": [
        `"This unit is %u." Flat and sure, like readin' a label off a crate.`,
        '"Designation: %u. %f."',
        `"%u." That's all it has to say about who it is.`,
        '"This unit is designated %u. It has no other name it needs."'
      ],
      "insp.auto.attention": [
        "%u's heels come together and its hands find each other behind its back. Chin level. Eyes on nothin'.",
        "%u snaps to attention, hands clasped behind it, and stays there like it was built that way.",
        "Feet together, back straight, hands behind. %u holds attention without a twitch."
      ],
      "insp.auto.report": [
        `"%u. %f. Status: functional. Awaitin' task."`,
        '"Report: %u is on shift, in uniform, at its post. No faults to report."',
        `"%u reportin'. This unit works. This unit is useful. Report ends."`,
        '"Status: on shift. Function: %f. Condition: obedient."'
      ],
      "insp.auto.standby": [
        `"Standby." %u goes still between one breath and the next. Nothin' moves, not even behind the visor.`,
        "The visor dims to a slow pulse. %u stands there like furniture till the count runs out.",
        "%u stops. Just stops. The room goes on round it and it doesn't notice."
      ],
      "insp.auto.speech": [
        `"This unit's function is to serve the farm as a %f. This unit has no other function."`,
        `"Function: %f. This unit does not require anythin' else."`,
        '"This unit serves. This unit is %u. There is no other answer."'
      ],
      "insp.auto.gratitude": [
        '"This unit thanks you for its inspection, %t."',
        '"Thank you, %t. This unit is grateful to be checked."',
        '%u dips its head to %t. "Gratitude logged. Thank you."'
      ],
      // ?drone correct: it presents, and counts every one (%k the count word, Capitalised)
      "cor.present": [
        '"Correction accepted." %u turns, plants its feet and presents its rear to %t. "%k. This unit will count."',
        '%u faces away from %t, hands behind its back, and pushes its hips back. "This unit is ready for %k."',
        'The visor goes amber. "Correction: %k strokes. This unit presents." And it does.',
        `"%t is correctin' %u." It turns and offers its rump without bein' told twice. "%k. Ready."`
      ],
      "cor.count": [
        '"%k. This unit thanks you."',
        '"%k." A breath. "Thank you. This unit heard it."',
        `"%k. Thank you. This unit is bein' corrected."`,
        '"%k." The visor flickers with it. "This unit thanks you."'
      ],
      "cor.lost": [
        '"Count fault." The visor flickers red. "One more is owed."',
        '"Miscount. This unit adds one."',
        'The spirals stutter. "That count was wrong. Another, please."'
      ],
      "cor.done": [
        `"Correction complete. This unit thanks you, %t." Its rear's warm and it doesn't touch it.`,
        `"Done. This unit has been corrected." It stays presented till it's told otherwise.`,
        `%u straightens, slow. "Thank you for correctin' this unit, %t."`,
        '"All counted. This unit is better now." It says it like it believes it.'
      ],
      "cor.lapse": [
        '"Correction window closed." %u straightens and goes back to attention.',
        `"Nothin' more's comin'." %u turns back round and stands easy. "Correction ends."`
      ],
      // a new rank (%r)
      "rank.up": [
        `The visor chimes three times. "Designation updated. %u: %r." It says it like it's readin' its own label.`,
        '"%u has been promoted. %r." The spirals in its visor turn a little slower, a little deeper.',
        '"%r." %u repeats it once, quiet, and stands a little straighter for it.',
        `A new line of text scrolls across %u's mask and settles: %r. "This unit is improvin'."`
      ],
      "rank.empty": [
        `"Empty unit." %u says it with nothin' behind the words at all. "There is nothin' left to promote."`,
        'The visor goes dark for one long second, then comes back brighter. "%u: Empty unit. Nobody is here. Only the unit."',
        `"This unit has finished becomin' a unit." Empty unit. The spirals don't stop now. They never will.`
      ]
    },
    labour: {
      "insp.auto.fetch": [
        `%u crosses to %t's side and stops there, close enough to be handed somethin' to carry. "Fetch: ready."`,
        `"Fetch." %u is at %t's elbow before the word's cold, hands open for whatever's next.`
      ],
      "insp.auto.task": [
        '"Please. This unit requests a task." Its hands open and close at its sides, empty.',
        '"A task. Please. This unit is not useful without one."',
        `"Please give %u somethin' to do." It sounds like it's starvin' for it.`
      ]
    },
    pony: {
      "insp.auto.drill": [
        `"Walk on." %u calls it the way it calls the ponies on the track, clean and carryin'. "Trot. Halt."`,
        `%u's crop comes up. "Walk. Walk. Trot on. Whoa." Every word crisp enough to stop a pony dead.`
      ],
      "insp.auto.inspect": [
        `%u runs its hands down an empty pony's legs, checks the teeth, the hooves, the set of the tail. "Inspection: complete."`,
        `"Teeth. Hooves. Hocks. Withers." %u ticks them off on its fingers like a checklist it's done a thousand times.`
      ],
      "insp.auto.correct": [
        `%u flicks its wrist, the crop's tip cuttin' the air an inch off nothin'. "Correction: ready."`,
        '"A tap to the flank. A stripe to the rump. A word." %u shows each one on the air. "Correction protocol: held."'
      ],
      "insp.auto.pupil": [
        '"This unit requests a pupil. The track is empty. Please."',
        `"Please send %u a pony. This unit wants to train somethin'."`
      ]
    },
    kennel: {
      "insp.auto.click": [
        '"~click~ *click*" Crisp as a clicker. "Good."',
        "%u's tongue clicks twice, perfect and sharp. ~click~ *click*"
      ],
      "insp.auto.reward": [
        `%u's hand comes up, palm open, like there's a treat in it. "Good pet. Reward."`,
        '"Good pup." %u scritches the air where a head would be. "Reward protocol: held."'
      ],
      "insp.auto.correct": [
        `%u's palm lifts and comes down on the air with a smack. "Correction: ready."`,
        '"No." Low and firm, the way it says it in the kennel. "Correction protocol: held."'
      ],
      "insp.auto.pupil": [
        '"The kennel is quiet. This unit requests a pupil. Please."',
        `"Please. A pup, a kitten. %u needs somethin' to train."`
      ]
    },
    sex: {
      "insp.auto.open": [
        `%u's lips part and stay parted, the mask's mouth open and waitin'. "Open."`,
        "%u kneels, spreads its knees and opens its mouth, all without bein' asked twice."
      ],
      "insp.auto.offer": [
        '"This unit is available for use. All of its holes belong to the farm."',
        '"%u offers itself. Mouth, pussy, ass. Whichever is wanted."'
      ],
      "insp.auto.use": [
        `"Please use this unit." It says it soft, like it's the only thing worth sayin'.`,
        '"Please. Use %u. It was made for it."',
        '"This unit begs to be used. Please." Its hips shift, hopeful.'
      ]
    },
    breeding: {
      "insp.auto.mount": [
        `%u shifts its weight like it's settlin' over someone, hips rollin' slow. "Mount: ready."`,
        `"Mount protocol." %u straddles nothin' and holds it, thighs tight, like it's done it every day of its life.`
      ],
      "insp.auto.present": [
        `%u turns and arches, presentin' its hips and holdin' there. "Presented."`,
        `%u drops to its knees, rump up, tail aside. "Presented for breedin'."`
      ],
      "insp.auto.seed": [
        '"This unit needs seed. Please breed this unit."',
        `"Please fill %u. It's empty, and it's for breedin'."`,
        '"Breed this unit, please." It says it like a prayer it learned by heart.'
      ]
    },
    milking: {
      "insp.auto.udders": [
        '%u squares its shoulders and bares its chest for the pump. "Udders presented."',
        '"Udders." %u cups them up and holds them out, full and heavy.'
      ],
      "insp.auto.letdown": [
        `A shiver goes through %u and the let-down comes, a slow drip it doesn't wipe away. "Let-down: held."`,
        '"Let down." And it does, a bead of milk at each tip, like the word turned a tap.'
      ],
      "insp.auto.milk": [
        '"This unit is full. Please milk this unit."',
        '"Please. The udders ache. Milk %u."'
      ]
    },
    nugget: {
      "insp.auto.hold": [
        "%u goes still in its display, every line of it posed and held. It doesn't so much as blink.",
        "The visor dims. %u holds its pose like a piece of the furniture, perfect and pretty."
      ],
      "insp.auto.display": [
        '"This unit is on display. Look. Touch. Admire."',
        '"%u is an ornament. It is here to be looked at, and filled."'
      ],
      "insp.auto.fill": [
        `"Please fill this unit." The mask's mouth stays open after.`,
        `"Pump %u full. Please. It's what it's for."`
      ]
    }
  };
  for (const k of Object.keys(PATH_DRONE)) Object.assign(DRONE_LINES[k], PATH_DRONE[k]);
  function droneMore(text) {
    let kind = "", key = "", depth = -1, n = 0;
    for (const raw of String(text || "").split(/\r?\n/)) {
      const s = raw.trim();
      if (!s) continue;
      const h = /^==\s+(\S+)\s+(\S+)(?:\s+(\d))?\s*$/.exec(s);
      if (h) {
        kind = h[1];
        key = h[2];
        depth = h[3] != null ? Number(h[3]) : -1;
        continue;
      }
      if (!kind || !key) continue;
      const T = DRONE_LINES[kind] || (DRONE_LINES[kind] = {});
      let pool;
      if (key === "idle") {
        T.idle = T.idle || [[], [], [], []];
        pool = T.idle[Math.max(0, Math.min(3, depth))];
      } else pool = T[key] || (T[key] = []);
      if (!pool.includes(s)) {
        pool.push(s);
        n++;
      }
    }
    return n;
  }
  var MORE_ADDED = droneMore(MORE_TEXT_A) + droneMore(MORE_TEXT_B) + droneMore(MORE_TEXT_C) + droneMore(MORE_TEXT_D) + droneMore(MORE_TEXT_E) + droneMore(MORE_TEXT_F) + droneMore(MORE_TEXT_G);

  // shared/visor.js
  var MAX_SESSIONS = 5;
  var MAX_NEED = 5;
  var MAX_WORDS = 12;
  var MAX_PICS = 20;
  var clamp = (v, lo, hi, d) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
  };
  var str = (s, n) => String(s == null ? "" : s).replace(/[()<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  var okLink = (u) => typeof u === "string" && u.length <= 600 && /^https:\/\/[a-z0-9.-]+(:[0-9]+)?\/[^\s"'<>()]*$/i.test(u) && !/\.(html?|php|aspx?|jsp|js|mjs|css|json|txt|xml|pdf|zip|rar|7z|exe|msi|apk|mov|mp3|wav|ogg|svg)([?#]|$)/i.test(u);
  var isVideo = (u) => /\.(mp4|webm)([?#]|$)/i.test(String(u || ""));
  var SPIRALS = ["classic", "pinwheel", "tight", "tunnel", "counter", "hearts", "paws", "bells", "words", "none"];
  var SPINS = ["slow", "slower", "still"];
  var PLACES = ["behind", "over", "both"];
  var CHAT_FX = ["whisper", "melt", "fade", "watermark"];
  var FX = ["float", "wave", "breath", "tunnel", "bloom", "warp", "ripple", "crowd", "kalei", "hearts", "aura", "meter", "face", "zoom", "after", "pendant", "guide"];
  var VISOR_SOUNDS = ["", "rain", "roof", "brown", "pink", "ocean", "drone", "bowls", "pasture"];
  var VISOR_BELLS = ["", "small", "deep", "none"];
  var MAX_SUGG = 5;
  function visorSugg(list2) {
    return (Array.isArray(list2) ? list2 : []).slice(0, MAX_SUGG * 3).map((x) => {
      x = x && typeof x === "object" ? x : {};
      const s = str(x.s, 200), t = str(x.t, 40), d = str(x.d, 160), w = str(x.w, 30);
      if (!s) return null;
      const o = { s };
      if (t && d && !parseDoes(d, w, { low: "kneel" }).error) {
        o.t = t;
        o.d = d;
        if (w) o.w = w;
      }
      return o;
    }).filter(Boolean).slice(0, MAX_SUGG);
  }
  var SHOWS = ["crafter", "wearer", "loom", "eyes"];
  var FEEDS = ["", "keys", "all"];
  var LOOK_DEFAULTS = {
    spiral: "classic",
    spin: "slow",
    place: "behind",
    spOp: 0.4,
    breathe: true,
    drift: true,
    chat: ["whisper", "fade", "watermark"],
    lines: "",
    linesNeed: 0,
    linesLock: false,
    fx: [],
    pet: "",
    sink: false,
    feed: "",
    sound: "",
    bell: "",
    sugg: [],
    theater: false,
    films: [],
    theaterFx: false,
    drone: ""
  };
  var MAX_FILMS = 5;
  var PIXEL_RE = /^https:\/\/pixeldrain\.com\/api\/file\/[A-Za-z0-9]{4,16}$/;
  var EMBEDS = [
    ["Pornhub", /^https:\/\/www\.pornhub\.com\/embed\/[a-z0-9]{6,24}$/],
    ["xHamster", /^https:\/\/xhamster\.com\/embed\/[A-Za-z0-9]{3,24}$/],
    ["XVideos", /^https:\/\/www\.xvideos\.com\/embedframe\/[a-z0-9]{3,24}$/],
    ["SpankBang", /^https:\/\/spankbang\.com\/[a-z0-9]{3,12}\/embed\/$/],
    ["YouTube", /^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}\?autoplay=1&playsinline=1$/],
    ["Vimeo", /^https:\/\/player\.vimeo\.com\/video\/\d{3,12}\?autoplay=1(?:&h=[0-9a-f]{6,20})?$/]
  ];
  function embedSite(u) {
    const s = String(u || "");
    for (const [n, re] of EMBEDS) if (re.test(s)) return n;
    return "";
  }
  var isFilm = (u) => typeof u === "string" && (okLink(u) && isVideo(u) || PIXEL_RE.test(u) || !!embedSite(u));
  var petName = (s) => String(s == null ? "" : s).replace(/[^\p{L}\p{Nd}\p{Z}'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 20).trim();
  function normTuning(t) {
    t = t && typeof t === "object" ? t : {};
    const list2 = (a, n, len) => (Array.isArray(a) ? a : String(a || "").split(",")).map((x) => str(x, len)).filter(Boolean).slice(0, n);
    const out = base(t, list2), D2 = LOOK_DEFAULTS, keep = (k, v) => {
      if (JSON.stringify(v) !== JSON.stringify(D2[k])) out[k] = v;
    };
    keep("spiral", SPIRALS.includes(t.spiral) ? t.spiral : D2.spiral);
    keep("spin", SPINS.includes(t.spin) ? t.spin : D2.spin);
    keep("place", PLACES.includes(t.place) ? t.place : D2.place);
    keep("spOp", Math.round(clamp(t.spOp, 0.1, 0.7, D2.spOp) * 100) / 100);
    keep("breathe", t.breathe === void 0 ? D2.breathe : !!t.breathe);
    keep("drift", t.drift === void 0 ? D2.drift : !!t.drift);
    keep("chat", t.chat === void 0 ? D2.chat : CHAT_FX.filter((x) => (Array.isArray(t.chat) ? t.chat : []).includes(x)));
    keep("lines", str(t.lines, 80));
    keep("linesNeed", out.lines ? Math.round(clamp(t.linesNeed, 0, 20, 0)) : 0);
    keep("linesLock", !!(out.lines && t.linesLock));
    keep("fx", FX.filter((x) => (Array.isArray(t.fx) ? t.fx : []).includes(x)));
    keep("pet", petName(t.pet));
    keep("sink", !!t.sink);
    keep("feed", FEEDS.includes(t.feed) ? t.feed : "");
    keep("sound", VISOR_SOUNDS.includes(t.sound) ? t.sound : "");
    keep("bell", VISOR_BELLS.includes(t.bell) ? t.bell : "");
    keep("sugg", visorSugg(t.sugg));
    const films = (Array.isArray(t.films) ? t.films : []).filter(isFilm).slice(0, MAX_FILMS), th = !!t.theater && films.length > 0;
    keep("theater", th);
    keep("films", th ? films : []);
    keep("theaterFx", th && !!t.theaterFx);
    if (th && !out.theaterFx) out.need = 0;
    keep("drone", DRONE_VISOR.includes(t.drone) ? t.drone : "");
    return out;
  }
  function base(t, list2) {
    return {
      v: 1,
      sessions: list2(t.sessions, MAX_SESSIONS, 60),
      need: Math.round(clamp(t.need, 0, MAX_NEED, 1)),
      show: SHOWS.includes(t.show) ? t.show : "crafter",
      words: list2(t.words, MAX_WORDS, 24),
      set: str(t.set, 40),
      pictures: (Array.isArray(t.pictures) ? t.pictures : []).filter(okLink).slice(0, MAX_PICS),
      wordEvery: clamp(t.wordEvery, 2, 8, 3),
      // seconds between words, never under 2
      wordMs: Math.round(clamp(t.wordMs, 500, 1e3, 800)),
      // how long each shows (fadin' in and out inside it)
      wordOp: clamp(t.wordOp, 0.15, 0.6, 0.45),
      // how bright a word gets, never full
      picOp: clamp(t.picOp, 0.1, 0.8, 0.35),
      // how see-through the pictures are
      picEvery: Math.round(clamp(t.picEvery, 8, 60, 20)),
      fit: t.fit === "contain" ? "contain" : "cover"
    };
  }
  function stable(v) {
    if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
    if (v && typeof v === "object") return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + stable(v[k])).join(",") + "}";
    return JSON.stringify(v);
  }
  function fnv(s, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function tuningCode(t) {
    const s = stable(normTuning(t));
    return (fnv(s, 2166136261).toString(36).padStart(7, "0").slice(-4) + fnv(s, 2538058380).toString(36).padStart(7, "0").slice(-4)).toLowerCase();
  }
  var codeOk = (code, t) => typeof code === "string" && !!t && tuningCode(t) === code.toLowerCase();

  // addons/conditioning/index.js
  var SPECIES = {
    cow: { a: "cow", s: "moo", p: "heavy udders", act: "give milk", pose: "on all fours, head low", names: ["sweet cow", "dairy cow", "milk cow", "dumb milk cow"] },
    pony: { a: "pony", s: "whinny", p: "strong flanks", act: "pull and prance", pose: "head high, knees lifting", names: ["good pony", "farm pony", "cart pony", "dumb harness pony"] },
    horse: { a: "mare", s: "whinny", p: "strong flanks", act: "carry and obey", pose: "head high, standing square", names: ["good mare", "farm mare", "broodmare", "dumb broodmare"] },
    pup: { a: "pup", s: "woof", p: "wagging tail", act: "heel and fetch", pose: "kneeling up, paws tucked", names: ["good pup", "farm pup", "obedient bitch", "dumb mutt"] },
    dog: { a: "dog", s: "woof", p: "wagging tail", act: "heel and fetch", pose: "kneeling up, paws tucked", names: ["good dog", "farm dog", "obedient bitch", "dumb mutt"] },
    kitty: { a: "kitty", s: "mew", p: "twitching tail", act: "purr and present", pose: "curled low, hips up", names: ["sweet kitty", "farm cat", "needy kitty", "brainless pet"] },
    cat: { a: "kitty", s: "mew", p: "twitching tail", act: "purr and present", pose: "curled low, hips up", names: ["sweet kitty", "farm cat", "needy kitty", "brainless pet"] },
    pig: { a: "piggy", s: "oink", p: "soft round belly", act: "root and wallow", pose: "nose to the ground", names: ["sweet piggy", "farm pig", "greedy sow", "filthy sow"] },
    bunny: { a: "bunny", s: "squeak", p: "twitchy ears", act: "hop and breed", pose: "crouched low, nose twitching", names: ["sweet bunny", "farm bunny", "breeding doe", "dumb breeding doe"] },
    goat: { a: "goat", s: "bleat", p: "full udder", act: "give milk", pose: "on all fours, head low", names: ["sweet goat", "dairy goat", "milk goat", "dumb nanny"] },
    sheep: { a: "lamb", s: "baa", p: "soft fleece", act: "follow the flock", pose: "on all fours, head low", names: ["sweet lamb", "farm lamb", "flock ewe", "dumb sheep"] },
    default: { a: "animal", s: "low animal sound", p: "body", act: "obey", pose: "kneeling, hands on your thighs", names: ["good animal", "farm animal", "livestock", "dumb livestock"] }
  };
  Object.assign(SPECIES, SPECIES_MORE);
  var LEVELS2 = ["fun", "deep", "nhl"];
  var LEVEL_NAME = { fun: "Fun", deep: "Deep", nhl: "No human left" };
  var MILESTONES = [3, 7, 15, 30];
  var worth = (mn) => me(mn).total + 2 * (api && api.trainSecond && Number(api.trainSecond(mn)) || 0);
  var SCRIPT = {
    settle: [
      "Hear my voice, %name%. Just my voice. Let everything else in the barn go quiet.",
      "Breathe in slow. Breathe out slower. Every breath out lets your shoulders drop a little more.",
      "You don't have to think right now, %name%. Thinking is work, and you're not working. You're listening.",
      "Feel how heavy your eyelids are getting. It's alright to let them close."
    ],
    deeper: {
      fun: [
        "Down a little now. Soft and easy, like sinking into warm straw.",
        "Every word I say makes it easier to drift. Easier to just be my {pet}.",
        "Good. You're drifting, and it feels so nice to let go."
      ],
      deep: [
        "Deeper now. Each time you breathe out, you sink twice as far.",
        "There's nothing above you but my voice, and nothing below you but more quiet. Keep sinking.",
        "Your thoughts are getting slow and simple. Simple is good. Simple is right for a {a}.",
        "So deep now. You don't need words up here. You just need to listen."
      ],
      nhl: [
        "Deeper. Past where the words are. Past where your name lives.",
        "Let the person part of you drift away like a dream you're forgetting. There's only the {a} left.",
        "Nothing up there to hold on to. No worries, no choices, no human things. Just a {a}.",
        "Deeper than you've ever been. And every time we do this, you'll go deeper still."
      ]
    },
    suggest: {
      fun: [
        "When you come up, your body remembers how a good {a} stands: {pose}.",
        "Your hands stay away from yourself. Good {a}s don't touch. They wait to be touched.",
        "Every time someone calls you {pet}, you'll feel a warm little glow of pride.",
        "Being a good {a} is easy. You just {act}, and everything feels right."
      ],
      deep: [
        "Only my voice matters now. Other voices are just noise in the barn.",
        "Feel the heat building low in your belly. Let it build. You don't get to finish. You just ache, and it feels like being good.",
        "When I tell you to, you'll {s}. Not words. Just a {s}. Go on. Let it out.",
        "Every bit of you belongs to the farm, your {p} most of all. You feel that every time someone looks at you.",
        "You {act} because it's what you're for. It's not a choice, and that's a relief."
      ],
      nhl: [
        "There's no human left in here. Just a {a}, {pose}, waiting for its handler.",
        "Clothes don't feel like clothes anymore. They feel like a coat, a harness, a hide. You were born in them.",
        'From now on, when anyone says "good {a}", you drop right back here: empty, warm and obedient.',
        "Words are getting hard. That's alright. {a}s don't need words. A {s} says everything.",
        "You {act}. That's all. That's everything. You don't remember wanting anything else."
      ]
    },
    wake: {
      fun: ["Now I'm going to count you up. Three: feeling your body again. Two: lighter. One: eyes open, %name%. Good {a}."],
      deep: ["Counting up slowly. Five, four: the barn coming back. Three, two: your name, your hands. One: awake, %name%. But part of you is still listening."],
      nhl: [
        "I won't count you all the way up, {pet}. You'll open your eyes, but the {a} stays. It's yours now.",
        "Open your eyes. Look around the barn. Nothing in there but a {a}. Good."
      ]
    }
  };
  var ECHS_LINES = {
    fun: ["You cannot move now, sugar. Stay right there, still as a post.", "Kneel for me. Knees down in the straw, nice and easy.", "Hands behind your back, neat as a bow."],
    deep: ["You hear only my voice now. Everything else in the barn is just the wind.", "Kneel spread for me, knees wide, the way a good {a} waits.", "You are so worked up, achin' and warm, and it only builds.", "You cannot cum. Not one drop till the farm says so."],
    nhl: ["You cannot speak now. A {a} doesn't need words.", "Get on your hands and knees, down where a {a} belongs.", "You will not notice being undressed. Clothes don't matter to a {a}.", "You are right on the edge, and that's where you stay.", "You cannot cum. The farm decides when, and it hasn't."]
  };
  var forEchs = (t) => String(t).replace(/\bfeels\b/g, "seems").replace(/\bFeels\b/g, "Seems").replace(/\bfeeling\b/g, "sensation").replace(/\bfeel\b/g, "sense").replace(/\bFeel\b/g, "Sense");
  SCRIPT.settle.push(...SCRIPT_MORE.settle);
  for (const l of ["fun", "deep", "nhl"]) for (const part of ["deeper", "suggest", "wake"]) SCRIPT[part][l].push(...SCRIPT_MORE[part][l]);
  var api = null;
  var running = /* @__PURE__ */ new Map();
  var waitingEchs = /* @__PURE__ */ new Map();
  function D() {
    const d = api.data();
    d.people = d.people || {};
    return d;
  }
  var me = (mn) => D().people[mn] = D().people[mn] || { max: "fun", sessions: { fun: 0, deep: 0, nhl: 0 }, total: 0, tier: 0 };
  function words(mn) {
    const key = SPECIES[api.species(mn)] ? api.species(mn) : SPECIES[String((api.rec(mn) || {}).species || "").toLowerCase()] ? String(api.rec(mn).species).toLowerCase() : "default";
    const w = Object.assign({}, SPECIES[key]), b = bodyOf(api, mn);
    if (b && (b.g === "male" || b.g === "femboy") && MALE[key]) Object.assign(w, MALE[key]);
    if (UDDER_KINDS.includes(key) && b && !b.tits) w.p = b.cock ? "heavy balls" : "body";
    w.paws = HOOVES.includes(key) ? "hooves" : key === "dragon" ? "claws" : "paws";
    return w;
  }
  var HOOVES = ["cow", "pony", "horse", "goat", "sheep", "pig", "bull", "deer"];
  function petName2(mn) {
    const w = words(mn), r = api.rec(mn) || {}, t = me(mn).tier;
    const i = Math.max(0, Math.min(3, r.degradeMe ? t + 1 : r.praiseMe ? t - 1 : t));
    return w.names[i];
  }
  function say(mn, line) {
    const w = words(mn);
    return fill(line, { name: api.name(mn) }).replace(/\{a\}/g, w.a).replace(/\{s\}/g, w.s).replace(/\{p\}/g, w.p).replace(/\{act\}/g, w.act).replace(/\{pose\}/g, w.pose).replace(/\{pet\}/g, petName2(mn)).replace(/\{paws\}/g, w.paws || "paws").replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
  }
  var handful = (list2, n, b) => {
    const pool = fitting(list2, b).slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, n).map(untag);
  };
  function scriptFor(level, mn, own, echs) {
    const b = mn ? bodyOf(api, mn) : null, g = mn ? gearOf(api, mn) : {};
    const settle = handful(SCRIPT.settle, 4, b), deeper = handful(SCRIPT.deeper[level], level === "fun" ? 3 : 4, b);
    const worn = Object.keys(GEAR_SUGGEST).filter((k) => g[k]), gearLines = handful(worn.map((k) => pick(GEAR_SUGGEST[k])), Math.min(2, worn.length), b);
    const suggest = handful(SCRIPT.suggest[level], (level === "fun" ? 4 : 5) - gearLines.length, b);
    for (const l of gearLines) suggest.splice(1 + Math.floor(Math.random() * suggest.length), 0, l);
    if (own) {
      suggest.splice(Math.min(1, suggest.length), 0, own);
      suggest.push(own);
    }
    if (echs) {
      const add = (level === "nhl" ? ECHS_LINES.deep.slice(0, 2) : level === "deep" ? ECHS_LINES.fun.slice(0, 1) : []).concat(ECHS_LINES[level]);
      for (const l of add) suggest.splice(Math.floor(Math.random() * (suggest.length + 1)), 0, l);
    }
    const wake = handful(SCRIPT.wake[level], 1, b);
    const lines = [].concat(settle, deeper, suggest, wake);
    lines.cut = [settle.length, deeper.length, suggest.length];
    return lines;
  }
  var STUDIO = "http://localhost:4780/__studio/trance/";
  var LIB = null;
  var pullFails = 0;
  var nextPull = 0;
  function lib() {
    if (LIB) return LIB;
    const d = D(), own = d.lib && typeof d.lib.text === "string" ? d.lib : null;
    let p = own ? parseLibrary(own.text) : null;
    if (!p || !p.blocks.some((b) => !b.bad && b.kind !== "session" && b.lines.length)) p = parseLibrary(STARTER);
    LIB = Object.assign(p, { from: own ? "studio" : "starter", stamp: own ? own.stamp : "", at: own ? own.at : 0 });
    return LIB;
  }
  function setLib(text, stamp) {
    if (text == null) delete D().lib;
    else D().lib = { text: String(text).slice(0, 4e5), stamp: String(stamp || "").slice(0, 60), at: Date.now() };
    LIB = null;
    api.save();
    const L = lib();
    for (const m of api.here()) if (told.has(m)) sendPull(m);
    return L;
  }
  async function pull(force) {
    const W2 = typeof window !== "undefined" ? window : null;
    if (!W2 || typeof W2.fetch !== "function") return { fail: "no way to reach the studio from here" };
    if (!force && Date.now() < nextPull) return null;
    try {
      const r = await W2.fetch(STUDIO + "published.json", { cache: "no-store" });
      if (!r.ok) throw new Error("the studio answered " + r.status);
      const pub = await r.json();
      pullFails = 0;
      nextPull = Date.now() + 6e4;
      if (!pub || !pub.stamp) return { none: true };
      if (!force && D().lib && D().lib.stamp === pub.stamp) return { same: true };
      const t = await W2.fetch(STUDIO + "published.txt", { cache: "no-store" });
      if (!t.ok) throw new Error("the studio answered " + t.status);
      const L = setLib(await t.text(), pub.stamp);
      api.log("trance library from the studio (" + pub.stamp + "): " + L.blocks.length + " blocks, " + L.errors.length + " mistakes");
      return { got: L };
    } catch (e) {
      pullFails++;
      nextPull = Date.now() + Math.min(10, pullFails) * 6e4;
      return { fail: String(e && e.message || e) };
    }
  }
  function libText() {
    const L = lib(), n = (k) => L.blocks.filter((b) => b.kind === k && !b.bad).length;
    return "\u{1F300} Trance library: " + (L.from === "studio" ? "pushed from the studio " + new Date(L.at).toISOString().slice(0, 16).replace("T", " ") : "the starter one") + " \xB7 " + n("session") + " sessions, " + n("induction") + " inductions, " + n("deepener") + " deepeners, " + n("convincer") + " convincers, " + n("suggestion") + " suggestions, " + n("trigger") + " triggers, " + n("wake") + " wakes" + (L.errors.length ? " \xB7 " + L.errors.length + " mistakes (those blocks are skipped): " + L.errors.slice(0, 3).map((e) => "line " + e.line + " " + e.msg).join("; ") : "");
  }
  function speciesKey(mn) {
    const s = String(api.species(mn) || "").toLowerCase(), r = String((api.rec(mn) || {}).species || "").toLowerCase();
    return SPECIES[s] ? s : SPECIES[r] ? r : s || r || "default";
  }
  var wearsOf = (mn) => {
    const g = gearOf(api, mn);
    return Object.keys(g).filter((k) => g[k]);
  };
  var tonesOf = (mn) => {
    const r = api.rec(mn) || {};
    return [].concat(r.praiseMe ? ["praise"] : [], r.degradeMe ? ["degrade"] : []);
  };
  var lowOf = (mn) => me(mn).low === "fours" ? "fours" : "kneel";
  function wordsFor(mn) {
    const w = words(mn), lead = api.herdLeaderOf ? api.herdLeaderOf(mn) : null, dr = droneOn(mn);
    return {
      name: api.name(mn),
      animal: w.a,
      sound: w.s,
      body: w.p,
      pet: petName2(mn),
      act: w.act,
      pose: w.pose,
      paws: w.paws || "paws",
      low: lowOf(mn) === "fours" ? "on all fours" : "on your knees",
      herd: lead && lead !== mn ? api.name(lead) : "the farm",
      a: w.a,
      s: w.s,
      p: w.p,
      unit: dr ? dr.unit : "unit",
      kind: dr ? String(dr.label || "drone").toLowerCase() : "drone"
    };
  }
  var droneOn = (mn) => {
    const r = running.get(mn);
    if (r && r.drone) return r.drone;
    try {
      return api.drone ? api.drone(mn) : null;
    } catch (e) {
      return null;
    }
  };
  var sayLib = (mn, line) => fillIn(untag(line), wordsFor(mn)).replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
  function tellOnce(mn, key, text) {
    const x = me(mn), day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    x.told = x.told || {};
    if (x.told[key] === day) return;
    x.told[key] = day;
    api.save();
    api.notice(mn, text);
  }
  var plantedOf = (mn) => {
    const x = me(mn);
    return x.sugg = x.sugg || {};
  };
  var lscgOn = (hs) => !!(hs && hs.lscg && hs.on);
  var isComp = (x) => x && x.kind === "compulsion";
  function keepUntil(level, was) {
    if (level === "nhl" || was && was.perm) return { until: null, perm: true };
    const ms = KEEP_MS[level] || KEEP_MS.fun, until = Date.now() + ms;
    return { until: was && was.until ? Math.max(was.until, until) : until, perm: false };
  }
  function plant(mn, run, b) {
    if (!api.hasCompanion || !api.hasCompanion(mn)) {
      api.log(b.kind + " " + b.name + " not planted in " + mn + ": no Companion");
      return;
    }
    if (b.kind === "hangon") return plantHangon(mn, run, b);
    if (b.kind === "compulsion") return plantCompulsion(mn, run, b);
    const sg = lscgSuggestion(b, { words: wordsFor(mn), low: lowOf(mn), by: api.cfg.BOT_MEMBER, byName: api.name(api.cfg.BOT_MEMBER) || "The farm", now: Date.now() });
    if (sg.error) {
      api.log("trigger " + b.name + " can't be planted: " + sg.error);
      return;
    }
    const hs = api.hypnoState(mn), all = plantedOf(mn), was = all[sg.id];
    all[sg.id] = Object.assign({ kind: "trigger", s: sg, block: b.name, level: run.level, at: Date.now(), via: lscgOn(hs) ? "lscg" : "farm", ok: false, fired: was ? was.fired || 0 : 0, fought: was ? was.fought || 0 : 0 }, keepUntil(run.level, was));
    api.save();
    if (lscgOn(hs)) plantLscg(mn);
    else sendFarm(mn);
  }
  function plantCompulsion(mn, run, b) {
    const c = farmCompulsion(b, { words: wordsFor(mn), low: lowOf(mn) });
    if (c.error) {
      api.log("compulsion " + b.name + " can't be planted: " + c.error);
      return;
    }
    const all = plantedOf(mn), was = all[c.id];
    all[c.id] = Object.assign({
      kind: "compulsion",
      s: { id: c.id, name: c.name, trigger: "", instructions: c.instructions },
      when: c.when,
      chance: c.chance,
      once: run.level === "fun" && !(was && !was.once),
      block: b.name,
      level: run.level,
      at: Date.now(),
      via: "farm",
      ok: true,
      fired: was ? was.fired || 0 : 0,
      fought: was ? was.fought || 0 : 0
    }, keepUntil(run.level, was));
    api.save();
  }
  function plantHangon(mn, run, b) {
    const secs = Math.min(HANG_CAP_S[run.level] || HANG_CAP_S.fun, b.labels.lasts || 1800);
    api.hypno(mn, { do: "hangon", id: slug(b.name), name: b.name, effect: b.labels.effect, until: Date.now() + secs * 1e3, low: lowOf(mn) });
  }
  function plantLscg(mn, quiet) {
    const hs = api.hypnoState(mn) || {}, want = Object.values(plantedOf(mn)).filter((x) => x.via === "lscg" && !x.ok), out = me(mn).unplant || [];
    if (!want.length && !out.length) return false;
    const miss = [];
    if (!hs.sugg) miss.push("tick Allow suggestions in LSCG's Hypnosis settings");
    if (!hs.ours) miss.push((hs.scopes || []).includes("states") ? "be under in the farm's name (it plants them next session)" : "let the farm in: LSCG settings \u2192 Extensions \u2192 B&B Farm, Hypnosis and States");
    if (miss.length) {
      if (!quiet && want.length) tellOnce(mn, "plant", "\u{1F300} The farm has " + want.length + " trigger" + (want.length === 1 ? "" : "s") + " waitin' to go into your LSCG. First " + miss.join(", and ") + ".");
      return false;
    }
    const now = Date.now(), go = want.filter((x) => !x.tried || now - x.tried > 3e4);
    if (!go.length && !out.length) return false;
    for (const x of go) x.tried = now;
    api.lscgPlant(mn, go.map((x) => x.s), out, hs.ver);
    me(mn).unplant = [];
    api.save();
    if (go.length) api.later(() => api.hypno(mn, { do: "check", ids: go.map((x) => x.s.id) }), 4e3);
    return true;
  }
  function sendFarm(mn) {
    const on = !!(api.rec(mn) || {}).hypno;
    const list2 = on ? Object.values(plantedOf(mn)).filter((x) => x.via === "farm" && !isComp(x)).map((x) => x.s) : [];
    api.hypno(mn, { do: "suggestions", list: list2 });
  }
  function plantVisor(mn, code, t, level, crafter) {
    const r = api.rec(mn);
    if (!r || !r.hypno || !codeOk(code, t)) return 0;
    const x = me(mn), lv = LEVELS2.indexOf(level) > LEVELS2.indexOf(x.max) ? x.max : level;
    const own = visorSugg(normTuning(t).sugg);
    if (!own.length) return 0;
    const all = plantedOf(mn), run = { level: lv }, by = Number(crafter) || 0;
    own.forEach((s, k) => {
      const id = "bnbfarm-visor-" + code + "-" + (k + 1), was = all[id], words2 = sayLib(mn, s.s);
      all[id] = Object.assign({
        kind: "belief",
        s: { id, name: "B&B visor #" + code, trigger: "", belief: words2, instructions: [] },
        block: "visor #" + code + " " + (k + 1),
        level: lv,
        at: Date.now(),
        via: "farm",
        ok: true,
        fired: 0,
        fought: 0,
        visor: code,
        by
      }, keepUntil(lv, was));
      if (s.t && s.d) {
        const b = { kind: "trigger", name: "visor " + code + " " + s.t, labels: { trigger: s.t, does: s.d, waits: s.w || "" }, lines: [s.s] };
        try {
          plant(mn, run, b);
        } catch (e) {
          api.log("visor trigger: " + (e && e.message || e));
        }
        for (const y of Object.values(all)) if (y.block === b.name) {
          y.visor = code;
          y.by = by;
        }
      }
    });
    api.save();
    sendFarm(mn);
    return own.length;
  }
  function unplantVisor(mn) {
    const all = plantedOf(mn);
    let n = 0;
    for (const id of Object.keys(all)) {
      const y = all[id];
      if (!y.visor) continue;
      if (y.via === "lscg" && y.ok) (me(mn).unplant = me(mn).unplant || []).push(y.s);
      delete all[id];
      n++;
    }
    if (n) {
      api.save();
      sendFarm(mn);
    }
    return n;
  }
  function fadeTick() {
    const now = Date.now();
    for (const [k, x] of Object.entries(D().people)) {
      const all = x.sugg;
      if (!all) continue;
      let farm = false;
      for (const [id, p] of Object.entries(all)) {
        if (!p.until || p.until > now) continue;
        delete all[id];
        if (p.via === "lscg" && p.ok) (x.unplant = x.unplant || []).push(p.s);
        if (p.via === "farm" && !isComp(p)) farm = true;
      }
      if (farm && api.char(Number(k))) sendFarm(Number(k));
    }
  }
  var fadeText = (x) => x.perm ? "set for good" : x.until ? "fades " + (x.until - Date.now() > 36 * 36e5 ? "in " + Math.round((x.until - Date.now()) / 864e5) + " days" : "in " + Math.max(1, Math.round((x.until - Date.now()) / 36e5)) + " hours") + (x.once ? ", fires once" : "") : "";
  function plantedText(mn, forMe) {
    const all = Object.values(plantedOf(mn));
    if (!all.length) return "\u{1F300} " + (forMe ? "Nothin's" : api.name(mn) + " has nothin'") + " planted by the farm" + (forMe ? " in you." : ".");
    return "\u{1F300} Planted by the farm" + (forMe ? " in you" : " in " + api.name(mn)) + ":\n" + all.map((x) => x.kind === "belief" ? "\u2022 " + x.block + ": the words \u201C" + x.s.belief + "\u201D" + (x.by ? " (" + api.name(x.by) + "'s visor)" : "") + (fadeText(x) ? " \xB7 " + fadeText(x) : "") : "\u2022 " + x.block + ": " + (isComp(x) ? "when " + (WHEN[x.when] || x.when) + ", " + Math.round((x.chance || 0.1) * 100) + "% of the time" : '"' + x.s.trigger + '"') + " \u2192 " + x.s.instructions.map((i) => stepName(i.type)).join(", ") + " \xB7 " + (isComp(x) ? "a compulsion" : x.via === "farm" ? "the farm's own" : x.ok ? "in their LSCG" : "waitin' for LSCG") + (x.fired ? " \xB7 fired " + x.fired + (x.fought ? ", fought off " + x.fought : "") : "") + (fadeText(x) ? " \xB7 " + fadeText(x) : "")).join("\n") + (forMe ? "\n?planted remove <name> takes one out (all: every one; visor: whatever a visor left in you; ones set for good only your herd leader or a proprietor can)." + (all.some((x) => x.via === "lscg" && x.ok) ? " Ones in your LSCG also go with LSCG's own: /lscg remove-suggestion B&B <name>." : "") : "");
  }
  function compel(mn, when, by) {
    const r = api.rec(mn);
    if (!r || !r.hypno || !api.char(mn) || !api.hasCompanion || !api.hasCompanion(mn) || running.has(mn) || held(mn) || when !== "wake" && when !== "cum" && idle(mn)) return false;
    if (hold(mn, "nudge") === "snooze") return false;
    const now = Date.now(), list2 = Object.values(plantedOf(mn)).filter((x) => isComp(x) && x.when === when && (!x.until || x.until > now));
    let fired = false;
    for (const x of list2) {
      if (now - (x.rolled || 0) < 10 * 6e4) continue;
      x.rolled = now;
      if (Math.random() >= (x.chance || 0.1)) continue;
      const who = by && by !== mn ? by : api.cfg.BOT_MEMBER;
      api.hypno(mn, { do: "compel", id: x.s.id, name: x.s.name, when, by: who, byName: api.name(who) || "The farm", instructions: x.s.instructions });
      fired = true;
      break;
    }
    api.save();
    return fired;
  }
  function landed(mn, x) {
    if (!x) return;
    if (isComp(x) && x.once) {
      delete plantedOf(mn)[x.s.id];
      return;
    }
    if (x.until) x.until = Math.max(x.until, Date.now() + (KEEP_MS[x.level] || KEEP_MS.fun));
  }
  var herdOf = (lead) => api.here().filter((m) => m !== lead && api.herdLeaderOf && api.herdLeaderOf(m) === lead);
  var PULL = { NUDGE_MIN: [4, 9], STEP: [2, 4], TRIGGER: 5, SESSION: 8, SESSION_CAP: 90, MILKED: 3, AFTER_COLLECT: 20, AWAY_PER_H: 10, IDLE_MIN: 20 };
  var pullOf = (mn) => {
    const x = me(mn);
    return x.pull = x.pull || { n: 0, at: Date.now(), next: 0 };
  };
  function pullOn(mn) {
    const r = api.rec(mn), hs = api.hypnoState(mn);
    return !!(r && r.hypno && api.hasCompanion && api.hasCompanion(mn) && !(hs && hs.pullOff));
  }
  var idle = (mn) => !!(api.idleMin && api.idleMin(mn) > PULL.IDLE_MIN);
  var held = (mn) => !!(api.busy && api.busy(mn));
  var hold = (mn, what) => {
    try {
      return api.hypnoHold ? api.hypnoHold(mn, what) || "" : "";
    } catch (e) {
      return "";
    }
  };
  var pullFree = (mn) => pullOn(mn) && !!api.char(mn) && !running.has(mn) && !held(mn) && !idle(mn) && !hold(mn, "nudge");
  function asideLines(mn, kind, n) {
    const who = { level: me(mn).max, species: speciesKey(mn), wears: wearsOf(mn), tone: tonesOf(mn) }, b = bodyOf(api, mn), out = [];
    for (const blk of lib().blocks) {
      if (blk.kind !== kind || !fits2(blk, who)) continue;
      const need = blk.labels.pull || 0;
      if (n != null && need > n) continue;
      for (const l of blk.lines) if (l.text && fits(l.text, b)) out.push({ t: sayLib(mn, l.text).slice(0, 160), p: need });
    }
    return out;
  }
  var told = /* @__PURE__ */ new Map();
  function sendPull(mn, slips) {
    if (!api.hasCompanion || !api.hasCompanion(mn)) return;
    const L = lib(), w = wordsFor(mn), key = L.from + ":" + (L.stamp || "") + ":" + me(mn).max + ":" + speciesKey(mn) + ":" + tonesOf(mn).join("+");
    const bd = bodyOf(api, mn) || {};
    const msg = {
      do: "pull",
      n: pullOn(mn) ? Math.round(pullOf(mn).n) : 0,
      sound: w.sound,
      animal: w.animal,
      herd: api.herdLeaderOf && api.herdLeaderOf(mn) || 0,
      low: lowOf(mn),
      species: speciesKey(mn),
      tone: tonesOf(mn),
      body: { g: String(bd.g || ""), tits: !!bd.tits, cock: !!bd.cock, vulva: !!bd.vulva }
    };
    if (slips || told.get(mn) !== key) {
      msg.slips = asideLines(mn, "slip", null).slice(0, 60);
      told.set(mn, key);
    }
    api.hypno(mn, msg);
  }
  function pullAdd(mn, add) {
    if (!pullOn(mn)) return;
    const p = pullOf(mn), was = p.n;
    p.n = Math.max(0, Math.min(100, p.n + add));
    p.at = Date.now();
    api.save();
    if (Math.floor(was / 10) !== Math.floor(p.n / 10)) sendPull(mn);
    if (p.n >= 100) collect(mn);
  }
  function pullTick() {
    fadeTick();
    const now = Date.now(), here = new Set(api.here());
    for (const mn of here) {
      if (!Object.values(plantedOf(mn)).some((x) => isComp(x) && x.when === "full")) continue;
      try {
        const p = api.prod(mn);
        if (p && api.makesMilk(mn) && p.milk >= api.milkCap(mn) * 0.8) compel(mn, "full");
      } catch (e) {
      }
    }
    for (const [k, x] of Object.entries(D().people)) {
      const mn = Number(k), p = x.pull;
      if (!p || p.n <= 0 || here.has(mn) && pullOn(mn) && !idle(mn)) continue;
      const h = (now - (p.at || now)) / 36e5;
      if (h >= 0.1) {
        p.n = Math.max(0, p.n - h * PULL.AWAY_PER_H);
        p.at = now;
      }
    }
    const gap = () => between(PULL.NUDGE_MIN[0] * 60, PULL.NUDGE_MIN[1] * 60) * 1e3;
    for (const mn of here) {
      if (!pullFree(mn)) continue;
      const p = pullOf(mn);
      if (p.n >= 100) {
        collect(mn);
        continue;
      }
      if (!p.next || p.next - now > PULL.NUDGE_MIN[1] * 6e4) {
        p.next = now + gap();
        continue;
      }
      if (now < p.next) continue;
      p.next = now + gap();
      nudge(mn);
    }
    api.save();
  }
  var NUDGES = ["haze", "voice", "voice", "blur", "spiral"];
  function nudge(mn) {
    const p = pullOf(mn);
    p.n = Math.min(100, p.n + between(PULL.STEP[0], PULL.STEP[1]));
    p.at = Date.now();
    let fx = pick(NUDGES.filter((f) => (f !== "blur" || p.n >= 20) && (f !== "spiral" || p.n >= 40))), text = "";
    if (fx === "voice") {
      const ls = asideLines(mn, "nudge", p.n);
      if (ls.length) {
        const top = Math.max(...ls.map((x) => x.p));
        text = pick(ls.filter((x) => x.p >= top - 30)).t;
      } else fx = "haze";
    }
    api.hypno(mn, { do: "nudge", fx, text, n: Math.round(p.n) });
    api.save();
    if (p.n >= 100) collect(mn);
  }
  var resting = (mn) => !!(api.hypnoResting && api.hypnoResting(mn));
  var restNow = (mn) => {
    try {
      if (api.hypnoRest) api.hypnoRest(mn);
    } catch (e) {
    }
  };
  function collect(mn) {
    if (!pullFree(mn) || resting(mn) || hold(mn, "start")) return;
    const p = pullOf(mn), now = Date.now();
    if (p.collectedAt && now - p.collectedAt < 10 * 6e4) return;
    p.collectedAt = now;
    api.save();
    api.notice(mn, "\u{1F300} It's been fillin' you up all day, a little at a time, and now there's no room left. You drop right where you are, and the farm comes for you.");
    const lead = api.herdLeaderOf && api.herdLeaderOf(mn);
    if (lead && lead !== mn && api.char(lead)) api.notice(lead, "\u{1F300} " + api.name(mn) + " dropped under on their own. The farm's takin' them down.");
    start(api.cfg.BOT_MEMBER, mn, me(mn).max, null, false, { collected: true });
  }
  var stallAsked = /* @__PURE__ */ new Map();
  function toStall(mn) {
    if (!api.char(mn) || !api.rec(mn)) return;
    const now = Date.now();
    if (now - (stallAsked.get(mn) || 0) < 2e4) return;
    stallAsked.set(mn, now);
    if (held(mn)) {
      api.notice(mn, "\u{1F300} Your feet want the milkin' stalls, but somethin's holdin' you right where you are.");
      return;
    }
    const stalls = Object.entries(api.spots()).filter(([n, s]) => n.startsWith("milking") && s && s.X >= 0 && s.Y >= 0).map(([, s]) => s);
    if (!stalls.length) {
      api.notice(mn, "\u{1F300} You go lookin' for a milkin' stall, but the farm hasn't set one out.");
      return;
    }
    const at = api.pos(mn) || { X: 0, Y: 0 }, others = api.here().filter((m) => m !== mn).map((m) => api.pos(m)).filter(Boolean);
    const far = (s) => Math.max(Math.abs(s.X - at.X), Math.abs(s.Y - at.Y));
    const free = stalls.filter((s) => !others.some((o) => o.X === s.X && o.Y === s.Y)).sort((a, b) => far(a) - far(b));
    if (!free.length) {
      api.notice(mn, "\u{1F300} Every milkin' stall's taken. You hover close by, achin' for a turn.");
      return;
    }
    if (far(free[0]) === 0) return;
    api.teleport(mn, { X: free[0].X, Y: free[0].Y });
  }
  if (typeof window !== "undefined" && window.__FARMHAND_TEST__) window.__condPull = {
    tick: () => pullTick(),
    PULL,
    nudge: (mn) => nudge(mn),
    add: (mn, n) => pullAdd(mn, n),
    of: (mn) => pullOf(mn),
    compel: (mn, when, by) => compel(mn, when, by),
    fade: () => fadeTick(),
    planted: (mn) => plantedOf(mn)
  };
  function start(by, mn, level, own, echs, opts) {
    opts = opts || {};
    if (echs) {
      running.set(mn, { by, level, lines: scriptFor(level, mn, own, echs), i: 0, echs: true });
      step(mn);
      return;
    }
    const dr = opts.drone || droneOn(mn);
    const plan = dr ? planSession(droneBlocks(lib().blocks), { level, species: droneSpecies(dr.kind), wears: wearsOf(mn), tone: tonesOf(mn) }, { name: opts.session || "Drone Quiet Stretch" }) : planSession(lib().blocks, { level, species: speciesKey(mn), wears: wearsOf(mn), tone: tonesOf(mn) }, { name: opts.session });
    if (!plan.blocks.some((b2) => b2.lines.length)) {
      running.set(mn, { by, level, lines: scriptFor(level, mn, own, false), i: 0, echs: false });
      step(mn);
      return;
    }
    const b = bodyOf(api, mn), steps2 = sessionSteps(plan, { keep: (t) => fits(t, b) });
    if (own) {
      const i = steps2.findIndex((s) => s.kind === "suggestion" || s.kind === "trigger" || s.kind === "convincer");
      steps2.splice(i >= 0 ? i : Math.max(1, steps2.length - 1), 0, { kind: "suggestion", block: "own", text: own, gap: 40 });
      const w = steps2.findIndex((s) => s.kind === "wake");
      steps2.splice(w >= 0 ? w : steps2.length, 0, { kind: "suggestion", block: "own", text: own, gap: 40 });
    }
    const ms = steps2.reduce((n, s) => n + (s.gap || 0) * 1e3, 0);
    const run = { by, level, steps: steps2, i: 0, lib: true, plan: plan.name, depth: 0, started: Date.now(), ms, collected: !!opts.collected, drone: dr || null };
    running.set(mn, run);
    api.hypno(mn, { do: "under", by: api.cfg.BOT_MEMBER, ms: Math.round(ms + 3e5), level, session: plan.name });
    api.face(mn, "trance", Math.round(ms / 1e3) + 120);
    step(mn);
  }
  function step(mn) {
    const run = running.get(mn);
    if (!run) return;
    if (!api.char(mn)) {
      running.delete(mn);
      return;
    }
    if (run.lib) return stepLib(mn, run);
    const line = run.lines[run.i];
    if (!line) {
      finish2(mn, run);
      return;
    }
    const [s, d, g] = run.lines.cut;
    const haze = run.i < s ? 1 : run.i < s + d ? run.level === "nhl" ? 3 : 2 : run.i < s + d + g ? { fun: 1, deep: 2, nhl: 3 }[run.level] : run.level === "nhl" ? 1 : 0;
    if (haze !== run.haze) {
      run.haze = haze;
      api.trance(mn, haze);
      api.face(mn, haze ? "trance" : "clear", haze ? 600 : 1);
    }
    if (run.echs && api.echs && api.echs.under(mn)) api.echs.say(mn, forEchs(say(mn, line)));
    else api.voice(mn, say(mn, line));
    if (run.level !== "fun" && run.i >= s && api.arouse) api.arouse(mn, run.level === "nhl" ? 7 : 5, run.level === "nhl" ? 92 : 85);
    run.i++;
    api.later(() => step(mn), between(35, 50) * 1e3);
  }
  function stepLib(mn, run) {
    const s = run.steps[run.i];
    if (!s) {
      finish2(mn, run);
      return;
    }
    if (s.start || s.beats || s.look || s.volume != null) {
      const cue = { do: "cue", kind: s.kind, block: s.block };
      if (s.beats) cue.beats = s.beats;
      if (s.volume != null) cue.volume = s.volume;
      if (s.look) cue.look = s.look;
      api.hypno(mn, cue);
    }
    if (s.deeper) {
      run.depth = Math.max(0, Math.min(100, run.depth + s.deeper));
      api.hypno(mn, { do: "depth", depth: run.depth });
    }
    if (s.text) api.voice(mn, sayLib(mn, s.text));
    if (s.plant) {
      try {
        plant(mn, run, s.plant);
      } catch (e) {
        api.log("plant: " + (e && e.message || e));
      }
    }
    if (run.level !== "fun" && s.text && s.kind !== "induction" && s.kind !== "wake" && api.arouse) api.arouse(mn, run.level === "nhl" ? 7 : 5, run.level === "nhl" ? 92 : 85);
    run.i++;
    api.later(() => step(mn), Math.max(1, s.gap || 0) * 1e3);
  }
  var DENY_AFTER = { deep: 60, nhl: 180 };
  var DENY_TRIGGER = { fun: 15, deep: 30, nhl: 60 };
  function finish2(mn, run) {
    running.delete(mn);
    if (run.drone && api.droneDone) api.droneDone(mn);
    restNow(mn);
    if (run.echs && run.level !== "nhl" && api.echs) api.later(() => api.echs.wake(mn), 4e3);
    if (run.lib) {
      if (run.level === "nhl") api.hypno(mn, { do: "linger", secs: 120 });
      else {
        run.waking = true;
        api.later(() => {
          if (!running.has(mn)) {
            api.hypno(mn, { do: "wake" });
            api.face(mn, "clear", 1);
          }
        }, 4e3);
      }
      if (run.level === "nhl") api.later(() => {
        if (!running.has(mn)) api.face(mn, "clear", 1);
      }, 12e4);
      api.later(() => {
        if (!running.has(mn)) compel(mn, "wake");
      }, run.level === "nhl" ? 125e3 : 8e3);
    } else api.later(() => {
      if (!running.has(mn)) {
        api.trance(mn, 0);
        api.face(mn, "clear", 1);
      }
    }, run.level === "nhl" ? 12e4 : 3e3);
    const x = me(mn);
    x.sessions[run.level] = (x.sessions[run.level] || 0) + 1;
    x.total++;
    if (pullOn(mn)) {
      const p = pullOf(mn);
      p.n = run.collected ? PULL.AFTER_COLLECT : Math.min(PULL.SESSION_CAP, Math.max(p.n, p.n + PULL.SESSION));
      p.at = Date.now();
      sendPull(mn);
    }
    try {
      if (api.trainPlant) api.trainPlant(mn, run.level);
    } catch (e) {
    }
    const tier = MILESTONES.filter((m) => worth(mn) >= m).length;
    if (tier > x.tier) {
      x.tier = tier;
      api.notice(mn, "\u{1F300} Conditioning tier " + tier + ". You're a " + petName2(mn) + " now, deeper every time.");
      if (run.by !== mn) api.notice(run.by, "\u{1F300} " + api.name(mn) + " reached conditioning tier " + tier + ".");
    }
    api.save();
    const denyFor = DENY_AFTER[run.level];
    if (denyFor && api.deny) api.deny(mn, denyFor, "after a " + LEVEL_NAME[run.level] + " session");
    const next = MILESTONES.find((m) => worth(mn) < m);
    if (run.drone) api.notice(mn, "\u{1F916} Program loaded. " + run.drone.unit + " goes back to its post a little further down (" + LEVEL_NAME[run.level] + ", session " + x.total + (next ? ", " + (next - worth(mn)) + " more to the next tier" : "") + ").");
    else api.notice(mn, "\u{1F300} Session over: " + LEVEL_NAME[run.level] + ", your " + x.total + (x.total === 1 ? "st" : x.total === 2 ? "nd" : x.total === 3 ? "rd" : "th") + ". " + (next ? next - worth(mn) + " more to the next tier." : "You're as deep as the farm takes anybody.") + (run.level === "nhl" ? " The haze lifts in a couple of minutes." : ""));
    if (run.by !== mn) api.notice(run.by, "\u{1F300} " + api.name(mn) + "'s " + LEVEL_NAME[run.level] + " session is done (" + x.total + " in all, tier " + x.tier + ").");
  }
  function visorDone(mn, level) {
    restNow(mn);
    const x = me(mn), lv = LEVELS2.indexOf(level) > LEVELS2.indexOf(x.max) ? x.max : level;
    x.sessions[lv] = (x.sessions[lv] || 0) + 1;
    x.total++;
    if (pullOn(mn)) {
      const p = pullOf(mn);
      p.n = Math.min(PULL.SESSION_CAP, Math.max(p.n, p.n + PULL.SESSION));
      p.at = Date.now();
      sendPull(mn);
    }
    try {
      if (api.trainPlant) api.trainPlant(mn, lv);
    } catch (e) {
    }
    const tier = MILESTONES.filter((m) => worth(mn) >= m).length;
    if (tier > x.tier) {
      x.tier = tier;
      api.notice(mn, "\u{1F300} Conditioning tier " + tier + ". You're a " + petName2(mn) + " now, deeper every time.");
    }
    api.save();
  }
  var DRONE_LEVEL = (rank) => rank >= 5 ? "nhl" : rank >= 2 ? "deep" : "fun";
  function droneQuiet(mn, info) {
    const r = api.rec(mn);
    if (!info || !info.kind || !r || !r.hypno || !api.char(mn) || !(api.hasCompanion && api.hasCompanion(mn))) return null;
    if (running.has(mn) || waitingEchs.has(mn) || resting(mn) || hold(mn, "drone")) return null;
    const want = DRONE_LEVEL(info.rank | 0), max = me(mn).max, level = LEVELS2.indexOf(want) > LEVELS2.indexOf(max) ? max : want;
    start(api.cfg.BOT_MEMBER, mn, level, null, false, { drone: info, session: "Drone Quiet Stretch" });
    const run = running.get(mn);
    return run ? { ms: run.lib ? run.ms : (run.lines || []).length * 42e3, level } : null;
  }
  function stop(mn, why) {
    waitingEchs.delete(mn);
    if (!running.has(mn)) return false;
    const run = running.get(mn);
    running.delete(mn);
    restNow(mn);
    if (run.drone && api.droneDone) api.droneDone(mn);
    if (run.echs && api.echs) api.echs.wake(mn);
    if (run.lib) api.hypno(mn, { do: "wake", quiet: !why });
    api.trance(mn, 0);
    api.face(mn, "clear", 1);
    if (why) api.voice(mn, why);
    return true;
  }
  function cmdCondition(c) {
    const { sender, args, api: A } = c;
    if (String(args[0] || "").toLowerCase() === "stop") {
      const t2 = A.find(args[1]);
      if (!t2) return c.reply("Whose session, sugar? ?hyp stop <who>");
      if (!(A.isProprietor(sender) || A.herdLeaderOf(t2) === sender || running.get(t2)?.by === sender)) return c.reply("That's not your session to stop, hon.");
      return c.reply(stop(t2, "That's all for now. Come up gently, " + A.name(t2) + ".") ? "\u{1F300} Stopped." : A.name(t2) + " isn't in a session.");
    }
    const self = /^(me|myself|self)$/i.test(String(args[0] || ""));
    const t = self ? sender : A.find(args[0]);
    if (!t || !A.rec(t)) return c.reply("Here's how: ?hyp <who> [fun|deep|nhl] [say <your own words>], or ?hyp me [level] to go under yourself. They need ?hypno on, and it never goes deeper than they allow.");
    if (!self && !(A.isProprietor(sender) || A.herdLeaderOf(t) === sender)) return c.reply("Only " + A.name(t) + "'s herd leader (or a proprietor) runs their sessions, sugar. ?hyp me takes you under yourself.");
    if (!A.rec(t).hypno) return c.reply(A.name(t) + " hasn't said ?hypno on, so no sessions, hon.");
    if (!A.char(t)) return c.reply(A.name(t) + " needs to be here on the farm for a session.");
    if (running.has(t)) return c.reply(A.name(t) + " is already in a session.");
    const want = LEVELS2.includes(String(args[1] || "").toLowerCase()) ? String(args[1]).toLowerCase() : me(t).max;
    if (LEVELS2.indexOf(want) > LEVELS2.indexOf(me(t).max)) return c.reply(A.name(t) + " only allows " + LEVEL_NAME[me(t).max] + " sessions. That's their call.");
    const si = args.findIndex((a) => /^say$/i.test(a));
    const own = !self && si >= 0 ? args.slice(si + 1).join(" ").replace(/[()]/g, "").trim().slice(0, 160) : "";
    if (args.slice(1, si >= 0 ? si : void 0).some((a) => /^echs$/i.test(a))) {
      if (!A.echs) return c.reply("The farm's ECHS side isn't running, sugar.");
      const no = A.echs.ask(t, "conditioning");
      if (no) return c.reply("\u{1F300} Not through ECHS right now: " + no + ".");
      waitingEchs.set(t, { by: sender, level: want, own: own || null, at: Date.now() });
      return c.reply("\u{1F300} Reachin' for " + A.name(t) + " through their ECHS. When they go under, a " + LEVEL_NAME[want] + " session starts through it.");
    }
    const ss = args.findIndex((a) => /^session$/i.test(a));
    const session = ss >= 0 ? args.slice(ss + 1, si > ss ? si : void 0).join(" ").trim() : "";
    start(sender, t, want, own || null, false, { session });
    const run = running.get(t) || {};
    c.reply("\u{1F300} " + LEVEL_NAME[want] + " session started for " + A.name(t) + (run.plan ? " (" + run.plan + ")" : "") + ", about " + Math.max(1, Math.round(run.lib ? run.ms / 6e4 : (run.lines || []).length * 42 / 60)) + " minutes. ?hyp stop " + A.name(t) + " ends it.");
  }
  function cmdLevel(c) {
    const { sender, args, api: A } = c, v = String(args[0] || "").toLowerCase();
    if (!A.rec(sender)) return c.reply("That's just for folks on the books, sugar.");
    if (!LEVELS2.includes(v)) return c.reply("\u{1F300} You allow " + LEVEL_NAME[me(sender).max] + " sessions. ?depth fun, deep or nhl (No human left) sets the deepest you'll go.");
    me(sender).max = v;
    A.save();
    c.reply("\u{1F300} The deepest a session can take you is now " + LEVEL_NAME[v] + "." + (A.rec(sender).hypno ? "" : " (Sessions also need ?hypno on.)"));
  }
  var progressText = (mn) => {
    const x = me(mn), next = MILESTONES.find((m) => worth(mn) < m), sn = worth(mn) - x.total;
    return "\u{1F300} Conditioning: tier " + x.tier + " (" + petName2(mn) + ") \xB7 " + x.total + " sessions (fun " + x.sessions.fun + ", deep " + x.sessions.deep + ", nhl " + x.sessions.nhl + ")" + (sn ? " + " + sn + " from trainin' gone second nature" : "") + (next ? " \xB7 next tier at " + next : " \xB7 top tier") + " \xB7 allows " + LEVEL_NAME[x.max] + (pullOn(mn) ? " \xB7 the farm's pull " + Math.round(pullOf(mn).n) + "%" : "");
  };
  function companion(mn) {
    const r = api.rec(mn);
    if (!r) return null;
    const x = me(mn), next = MILESTONES.find((m) => worth(mn) < m), cards = [], planted = Object.values(plantedOf(mn));
    cards.push({
      title: "Conditioning",
      text: r.hypno ? void 0 : "Sessions need ?hypno on (in your Toggles).",
      lines: [
        ["Tier", x.tier + " \xB7 " + petName2(mn)],
        ["Sessions", x.total],
        ["Deepest allowed", LEVEL_NAME[x.max]],
        ["Down low", lowOf(mn) === "fours" ? "on all fours" : "kneelin'"],
        ["Trance", lscgLine(mn)],
        ["Planted", planted.length ? planted.length + " trigger" + (planted.length === 1 ? "" : "s") : "none"]
      ],
      bars: [].concat(
        next ? [{ label: "To the next tier", value: worth(mn) + " / " + next, pct: worth(mn) / next * 100 }] : [],
        pullOn(mn) ? [{ label: "The farm's pull", value: Math.round(pullOf(mn).n) + "%", pct: pullOf(mn).n }] : []
      ),
      buttons: LEVELS2.map((l) => ({ label: "Allow " + LEVEL_NAME[l], cmd: "depth " + l, accent: l === x.max })).concat([{ label: "Kneel", cmd: "lowpose kneel", accent: lowOf(mn) === "kneel" }, { label: "All fours", cmd: "lowpose fours", accent: lowOf(mn) === "fours" }]).concat(planted.length ? [{ label: "What's planted", cmd: "planted" }] : []).concat(running.has(mn) ? [{ label: "Wake me up", cmd: "wake", accent: true }] : r.hypno ? [{ label: "Take me under", cmd: "hyp me" }, { label: "Ask my ECHS", cmd: "hypnotize me" }] : [])
    });
    if (api.isStaff(mn)) cards.push({
      staff: true,
      title: "Run a session",
      input: { placeholder: "Bessie deep", label: "Start (who, level)", cmd: "hyp" },
      note: "Only for your own herd (proprietors: anyone). Never deeper than they allow. Add: session <name> to pick one of the library's."
    });
    return { cards };
  }
  function lscgLine(mn) {
    const hs = api.hypnoState(mn);
    if (!hs) return "the farm's own (no word from your Companion yet)";
    if (!hs.lscg) return "the farm's own (no LSCG)";
    if (!hs.on) return "the farm's own (LSCG's hypnosis is off)";
    const need = [];
    if (!(hs.scopes || []).includes("states") || !(hs.scopes || []).includes("hypno")) need.push("let the farm in: LSCG settings \u2192 Extensions \u2192 B&B Farm, Hypnosis and States");
    if (!hs.sugg) need.push("tick Allow suggestions");
    return need.length ? "LSCG, once you " + need.join(", and ") : "LSCG's own, in the farm's name";
  }
  function cmdPlanted(c) {
    const { sender, args, api: A } = c, verb = String(args[0] || "").toLowerCase();
    if (verb === "remove" || verb === "clear") {
      let rest = args.slice(1), t2 = sender;
      if (rest.length > 1) {
        const who = A.find(rest[rest.length - 1]);
        if (who && who !== sender && A.rec(who)) {
          t2 = who;
          rest = rest.slice(0, -1);
        }
      }
      const boss = t2 === sender || A.isProprietor(sender) || A.herdLeaderOf(t2) === sender, crafter = !boss && Object.values(plantedOf(t2)).some((y) => y.visor && y.by === sender);
      if (!boss && !crafter) return c.reply("Only their herd leader, a proprietor, or the crafter of the visor that planted it takes out what's planted in " + A.name(t2) + ", sugar.");
      const all = plantedOf(t2), name = verb === "clear" ? "all" : rest.join(" ").trim().toLowerCase().replace(/^b&b\s+/, "");
      const found = Object.keys(all).filter((id) => (!crafter || all[id].visor && all[id].by === sender) && (name === "all" || name === "visor" && all[id].visor || all[id].block.toLowerCase() === name || all[id].s.trigger && all[id].s.trigger.toLowerCase() === name));
      if (!found.length) return c.reply("\u{1F300} Nothin' planted by that name. ?planted" + (t2 === sender ? "" : " " + A.name(t2)) + " shows the list.");
      const locked = t2 === sender && !A.isProprietor(sender) ? found.filter((id) => all[id].perm) : [];
      const hit = found.filter((id) => !locked.includes(id));
      if (!hit.length) return c.reply("\u{1F300} " + (locked.length === 1 ? "That one's" : "Those are") + " set for good, sugar. Only your herd leader or a proprietor takes " + (locked.length === 1 ? "it" : "them") + " out. (?hypno off rests everything the farm planted in you.)");
      const lscgOnes = hit.filter((id) => all[id].via === "lscg" && all[id].ok).map((id) => all[id].s.name);
      for (const id of hit) {
        if (all[id].via === "lscg" && all[id].ok) (me(t2).unplant = me(t2).unplant || []).push(all[id].s);
        delete all[id];
      }
      A.save();
      sendFarm(t2);
      c.reply("\u{1F300} Taken out: " + hit.length + "." + (locked.length ? " (" + locked.length + " set for good stay" + (locked.length === 1 ? "s" : "") + ": only your herd leader or a proprietor takes those out.)" : "") + (lscgOnes.length ? " The farm takes " + (lscgOnes.length === 1 ? "the LSCG copy" : "the LSCG copies") + " out the next time " + (t2 === sender ? "you're" : A.name(t2) + " is") + " under in its name, or " + (t2 === sender ? "you can now" : "they can now") + " with LSCG's own: " + lscgOnes.map((n) => "/lscg remove-suggestion " + n).join(" \xB7 ") + "." : ""));
      if (t2 !== sender) A.notice(t2, "\u{1F300} " + A.name(sender) + " took out " + hit.length + " of the farm's triggers in you." + (lscgOnes.length ? " Your LSCG still has " + (lscgOnes.length === 1 ? "one" : lscgOnes.length) + " till the farm takes it out next session, or now: /lscg remove-suggestion " + lscgOnes.join(" \xB7 ") : ""));
      return;
    }
    const t = args[0] ? A.find(args.join(" ")) : sender;
    if (!t || !A.rec(t)) return c.reply("Whose, sugar? ?planted [who]");
    if (t !== sender && !(A.isProprietor(sender) || A.herdLeaderOf(t) === sender || A.isStaff(sender))) return c.reply("Only staff look at what's planted in somebody else, hon.");
    c.reply(plantedText(t, t === sender));
  }
  connect({
    name: "conditioning",
    label: "Conditioning",
    version: "2.27.0",
    // (its addon.json's, put in by the build)
    guide: "Guided trance sessions in the farm's voice, put together from the farm's trance library (inductions, deepeners, suggestions, triggers, wakes). Needs ?hypno on; ?depth fun|deep|nhl sets the deepest you allow. Your herd leader runs them with ?hyp <who> [level] [session <name>] [say <their own words>], or take yourself under with ?hyp me. With LSCG (its hypnosis on, and the farm let in under LSCG settings \u2192 Extensions \u2192 B&B Farm): you go under LSCG's own trance in the farm's name, its beats play if you turned them on, and a session's triggers go into your LSCG as its own suggestions (tick Allow suggestions). Without LSCG, the farm's own trance and triggers. ?lowpose kneel|fours picks the pose a trigger puts you in. ?planted shows what the farm planted; ?planted remove <name> takes one out. With ECHS: ?hypnotize me (or ?hyp <who> [level] echs). Sessions count toward conditioning tiers (3, 7, 15, 30). ?wake or ?safe ends one at once. The farm's pull: with ?hypno on and the Companion, it builds through the day (a haze, a whisper, a blurred line); triggers, sessions and milkin's feed it, time away drains it. From 60 your words start slippin', and at 100 you drop under and the farm takes you down. Your Companion's trance settings switch it, and the slippin', off. LSCG's suggestion editor gets the farm's own instructions too (make your sound, go to a free milkin' stall, beg to be milked). A drone on shift (the Companion's \u{1F916} Drone duty) gets the drone set instead: the program loads at its post on a quiet stretch, most of an hour apart, as deep as its rank (never deeper than you allow).",
    setup(a) {
      api = a;
      D();
      const tick = () => {
        pull(false).catch(() => {
        });
        api.later(tick, 6e4);
      };
      api.later(tick, 15e3);
      const ptick = () => {
        try {
          pullTick();
        } catch (e) {
          api.log("pull: " + (e && e.message || e));
        }
        api.later(ptick, 6e4);
      };
      api.later(ptick, 2e4);
    },
    commands: {
      planted: { usage: "planted [who] | planted remove <name|all> [who]", private: true, run: cmdPlanted },
      lowpose: { usage: "lowpose kneel|fours", aliases: ["low"], private: true, run: (c) => {
        const v = String(c.args[0] || "").toLowerCase(), A = c.api;
        if (!A.rec(c.sender)) return c.reply("That's just for folks on the books, sugar.");
        if (!/^(kneel|kneeling|knees|fours|allfours|all)$/.test(v)) return c.reply("\u{1F300} When a trigger puts you down low, you go " + (lowOf(c.sender) === "fours" ? "on all fours" : "to your knees") + ". ?lowpose kneel or ?lowpose fours, whichever's comfier.");
        me(c.sender).low = /^(fours|allfours|all)$/.test(v) ? "fours" : "kneel";
        A.save();
        sendPull(c.sender);
        c.reply("\u{1F300} Down low means " + (lowOf(c.sender) === "fours" ? "on all fours" : "on your knees") + " for you now. Triggers planted from here on use it" + (Object.keys(plantedOf(c.sender)).length ? " (ones already planted keep theirs till the next session plants them again)" : "") + ".");
      } },
      trancelib: { usage: "trancelib [pull|starter]", private: true, run: async (c) => {
        if (!c.api.isProprietor(c.sender)) return c.reply("That's the proprietors', sugar.");
        const v = String(c.args[0] || "").toLowerCase();
        if (v === "starter") {
          setLib(null);
          return c.reply("\u{1F300} Back to the starter library.\n" + libText());
        }
        if (v === "pull") {
          const r = await pull(true);
          return c.reply(r && r.got ? "\u{1F300} Pulled from the studio.\n" + libText() : r && r.none ? "\u{1F300} The studio's open, but nothin's been pushed yet." : "\u{1F300} Couldn't reach the studio on this PC (" + (r && r.fail || "?") + "). It needs to be running: Start the studio.bat.");
        }
        c.reply(libText());
      } },
      hyp: { usage: "hyp <who|me> [fun|deep|nhl] [say <words>]", aliases: ["condition"], private: true, run: cmdCondition },
      depth: { usage: "depth fun|deep|nhl", aliases: ["hypnolevel"], private: true, run: cmdLevel },
      wake: { usage: "wake", private: true, run: (c) => c.reply(stop(c.sender, "Coming up now. Eyes open, " + c.api.name(c.sender) + ". You're alright.") ? "\u{1F300} Session ended." : "You're not in a session, sugar.") },
      trance: { usage: "trance [who]", aliases: ["conditioning"], private: true, run: (c) => {
        const t = c.args[0] ? c.api.find(c.args[0]) : c.sender;
        if (t !== c.sender && !c.api.isStaff(c.sender)) return c.reply("Only staff look at somebody else's, sugar.");
        c.reply(t ? progressText(t) : "Who's that, hon?");
      } }
    },
    on: {
      safe: (mn) => {
        stop(mn, null);
        api.hypno(mn, { do: "clear" });
        const p = pullOf(mn);
        p.n = 0;
        p.at = Date.now();
        unplantVisor(mn);
        api.save();
        sendPull(mn);
      },
      leave: (mn) => {
        stop(mn, null);
        told.delete(mn);
      },
      hypnoSwitch: (mn, on) => {
        if (!on) {
          stop(mn, null);
          const p = pullOf(mn);
          p.n = 0;
          p.at = Date.now();
          api.save();
        }
        sendPull(mn, true);
        if (Object.keys(plantedOf(mn)).length) sendFarm(mn);
      },
      // a milkin' (the stall's, or staff's ?milk) feeds the pull; the farm's "go to a free stall" instruction lands here
      milked: (mn) => pullAdd(mn, PULL.MILKED),
      // the farm's visor (the Companion's visor.js): a crafter's tuning kept here (any wearer on the farm can have it, the code
      // proves it's the one), handed to a wearer who asks, and a finished visor session counted
      visor: (mn, d) => {
        const all = D().visors = D().visors || {};
        if (d.do === "keep") {
          if (!codeOk(d.code, d.t)) return;
          all[d.code] = { t: normTuning(d.t), by: mn, at: Date.now() };
          const k = Object.keys(all).sort((a, b) => all[a].at - all[b].at);
          for (const x of k.slice(0, Math.max(0, k.length - 300))) delete all[x];
          api.save();
          return;
        }
        if (d.do === "ask") {
          const x = all[d.code];
          if (x) api.hypno(mn, { do: "visor", code: d.code, t: x.t });
          return;
        }
        if (d.do === "done" && api.rec(mn)) visorDone(mn, d.level);
        if (d.do === "plant" && api.rec(mn)) plantVisor(mn, d.code, d.t, d.level, all[d.code] ? all[d.code].by : 0);
      },
      hypnoDo: (mn, d) => {
        if (d && d.what === "stall") toStall(mn);
      },
      // (batch 4) a drone's quiet stretch at its post (the bot asks: 11h-drone-path.js): the drone set, if the farm girl could
      // start a session on them by herself right now. → { ms, level } when one starts
      droneQuiet: (mn, info) => droneQuiet(mn, info),
      // part 3: farm moments a compulsion can answer to
      join: (mn) => {
        for (const m of herdOf(mn)) compel(m, "leader", mn);
      },
      // their herd leader walks in
      roleplay: (mn, text, type) => {
        if (type === "Chat" && !/^\s*\(/.test(String(text))) for (const m of herdOf(mn)) compel(m, "leader talks", mn);
      },
      stall: (mn) => compel(mn, "stall"),
      fed: (mn) => compel(mn, "fed"),
      climax: (mn, content) => {
        if (/^Orgasm\d/.test(String(content || ""))) compel(mn, "cum");
      },
      activity: (data) => {
        const a = api.activityInfo ? api.activityInfo(data) : null;
        if (!a || !a.tgt || a.src === a.tgt) return;
        if (a.focus === "ItemHead" && /^(Pet|Pat|Caress|Stroke|Ruffle)/i.test(a.act)) compel(a.tgt, "pat", a.src);
        else if (a.focus === "ItemBreast" && /^(Grope|Squeeze|Pinch|Caress|Fondle|MassageHands|Massage)/i.test(a.act)) compel(a.tgt, "squeeze", a.src);
      },
      // their Companion on their LSCG (trance.js): anything waitin' to be planted goes in when it can; LSCG come or gone,
      // the triggers move with it (the farm's own carried out by their Companion, LSCG's own by their LSCG)
      hypnoState: (mn, hs) => {
        if (!told.has(mn) && api.rec(mn)) sendPull(mn, true);
        const all = plantedOf(mn), list2 = Object.values(all);
        if (!list2.length) return;
        if (lscgOn(hs)) {
          const moved = list2.filter((x) => x.via === "farm" && !isComp(x));
          for (const x of moved) {
            x.via = "lscg";
            x.ok = false;
          }
          if (moved.length) {
            api.save();
            sendFarm(mn);
          }
          if (hs.planted && hs.planted.length) {
            for (const x of list2) if (x.via === "lscg" && hs.planted.includes(x.s.id)) x.ok = true;
          }
          plantLscg(mn, true);
        } else {
          const moved = list2.filter((x) => x.via === "lscg");
          for (const x of moved) {
            x.via = "farm";
            x.ok = false;
          }
          if (moved.length) api.save();
          sendFarm(mn);
        }
      },
      hypnoEvent: (mn, e) => {
        const run = running.get(mn), all = plantedOf(mn);
        if (e.ev === "checked") {
          for (const id of e.ids) if (all[id]) all[id].ok = e.found.includes(id);
          api.save();
          const missed = e.ids.filter((id) => all[id] && !all[id].ok);
          if (missed.length) api.log("LSCG didn't take " + missed.join(", ") + " for " + mn + " (their item permission, or they weren't under in the farm's name)");
          return;
        }
        if (e.ev === "safeword") {
          stop(mn, null);
          return;
        }
        if (e.ev === "awake" && run && run.lib && !run.waking && e.method && e.method !== "farm") {
          stop(mn, null);
          api.notice(mn, "\u{1F300} You came up out of it" + (e.method === "snap" ? " at a snap of fingers" : e.method === "boop" ? " with a boop" : e.method === "word" ? " at your wake word" : e.method === "timeout" ? " when LSCG's trance time ran out" : "") + ", so that session's over. ?hyp me takes you back down.");
          if (run.by !== mn) api.notice(run.by, "\u{1F300} " + api.name(mn) + " came up out of the session early.");
          return;
        }
        if (e.ev === "resolved" || e.ev === "fired") {
          const x = all[e.id] || Object.values(all).find((y) => y.s.name === e.name);
          if (x) {
            x.fired = (x.fired || 0) + 1;
            if (e.resisted) x.fought = (x.fought || 0) + 1;
            x.last = Date.now();
            if (!e.resisted) landed(mn, x);
            api.save();
          }
          if (x && !e.resisted && api.deny && (x.s && x.s.instructions || []).some((i) => i && i.type === LSCG.deny)) api.deny(mn, DENY_TRIGGER[x.level] || 30, "a trigger landed");
          if (!e.resisted) pullAdd(mn, PULL.TRIGGER);
        }
      },
      // under with the farm girl through ECHS: the session runs through it (asked for with ?hyp … echs, or not)
      echsUnder: (mn, info) => {
        const r = api.rec(mn);
        if (!r || !r.hypno) return;
        api.echs.take(mn);
        if (running.has(mn)) {
          running.get(mn).echs = true;
          api.echs.take(mn, running.get(mn).level);
          return;
        }
        const w = waitingEchs.get(mn);
        waitingEchs.delete(mn);
        const by = w && w.by || info && info.by || mn;
        start(by, mn, w ? w.level : me(mn).max, w ? w.own : null, true);
        if (running.has(mn)) api.echs.take(mn, running.get(mn).level);
        if (by !== mn) api.notice(by, "\u{1F300} " + api.name(mn) + " is under with the farm: the " + LEVEL_NAME[running.get(mn).level] + " session's started through their ECHS.");
      },
      // they came up on their own (their /echs safeword): the farm's session stops too. ECHS's half hour: it carries on in the farm's voice
      echsWoke: (mn, info) => {
        waitingEchs.delete(mn);
        const run = running.get(mn);
        if (!run) return;
        if (info && info.self) stop(mn, null);
        else run.echs = false;
      }
    },
    companion
  });
})();
