  /* WHAT'S IN THIS FILE (01-config.js)
     CFG: every setting you can change without touchin' code. Room name, admins, proprietors, cooldowns,
     summoning, herds, tiers, teasing, milking gear rates, production and breedin' numbers, sizes,
     species, texts.
  */
  /* ═══════════════════════════════════════════════════════════
     CONFIGURATION
     ═══════════════════════════════════════════════════════════ */

  const RETIRED_ON = false;   // (the tease lines and herd voice lines, retired Oct 19: true brings the old commands back)

  const CFG = {
    ROOM_NAME: "B&B Farm",
    ROOM_DESC: "Bred & Bound. Bed & Breakfast. Say ?help out loud — or beep the farm office from anywhere.",
    ROOM_BG: "IndoorsBarn",
    ROOM_LIMIT: 20,
    ROOM_PRIVATE: false,

    ROOM_ADMINS: [221397, 232922, 260239],
    PROPRIETORS: [221397, 232922],
    // (Dec 25) a contract one of these holds is read only by them and whoever made it
    PRIVATE_CONTRACTS: [221397],
    LOG_READERS: [221397],          // who gets the Log tab: the record of what players see and send (10z9-chatlog.js)
    BOT_MEMBER: 260239,

    PREFIXES: ["?", "-", "!", "."],
    BOT_WORDS: ["bot", "farm", "office"],
    BARE_WHISPER_COMMANDS: true,

    CHAT_REPLY_BEEP: true,
    WHISPER_FIRST: false,        // true = whisper folks standin' on the map instead of beepin' 'em (some clients/mods hide bot whispers)
    CHAT_REPLY_SAY_MAX: 280,

    GREET_COOLDOWN_MIN: 90,
    SEND_INTERVAL_MS: 250,       // ONE queue for chat, beeps & hidden msgs (server kicks at 20/sec; 4/sec is plenty safe)
    QUEUE_MAX: 300,              // drop oldest routine messages past this
    BEEP_MAX_CHUNKS: 8,
    USER_COOLDOWN_S: 5,
    COMPANION_COOLDOWN_S: 1,
    HOME_AFTER_S: 90,
    SPEAKER_MODE: "voice",         // with speaker-* spots set: "voice" = the spot speaks for me and I never move · "walk" = I go stand on the nearest one
    SPEAKER_RANGE: 8,              // how far (tiles) from the speaker spot, or from whoever it's about, folks get the line              // after walkin' over to somethin', I head back to my home tile (?spot set home) this long after       // panel buttons: a short gap, and a click that comes too quick waits its turn
    APPLY_TIMEOUT_MIN: 0,        // 0 = interviews never time out (staff can ?appclear a stale one)
    CLAIM_ASK_TIMEOUT_MIN: 60,   // unanswered ?claim requests lapse after this
    ROOM_SNAPSHOT_MIN: 10,       // remember the map so a rebuilt room keeps it

    /* ── ANTI-IDLE ── */
    USE_WORKER_TIMER: true,      // browsers throttle setInterval in background tabs
    HEARTBEAT_MS: 20000,
    KEEPALIVE_MIN: 4,            // invisible server traffic every N minutes
    KEEPALIVE_NUDGE: false,      // also shuffle position occasionally (off Oct 24: the hidden keep-alive is enough, and the hop read as the bot leavin' its home spot)
    NUDGE_MIN: 11,
    WATCHDOG_MIN: 10,            // reload the page if broken this long (Nov 23: the bot reopens its own connection first, 06b-relog.js)
    WATCHDOG_ENABLED: true,

    KEY_SYNC_ENABLED: true,
    KEY_SYNC_ON_JOIN: true,
    KEY_RESYNC_MIN: 10,
    KEY_JOIN_DELAY_MS: 4000,
    TELL_ON_KEY_CHANGE: true,

    AUTO_FRIEND: true,
    FRIEND_ON_REGISTER: true,
    FRIEND_ON_BEEP: true,
    FRIEND_ON_JOIN: true,

    /* ── FORCED SUMMONING ── */
    SUMMON_ENABLED: true,
    // BCX "Ready to be summoned" only fires if the beep STARTS WITH the person's own
    // summon text, or is exactly "summon". Plain "summon" works for everyone.
    // They must also list the bot's member number in that rule's allowed members.
    SUMMON_MESSAGE: "summon",
    SUMMON_BEEPTYPE: "",
    SUMMON_COOLDOWN_MIN: 5,
    SUMMON_MAX_PER_CALL: 3,
    SUMMON_ON_SAFEWORD: true,
    SUMMON_ON_STUCK: false,
    SUMMON_ON_STAFF_CALL: false,

    /* ── HERDS ── */
    HERD_CAP: { PROPRIETOR:20, HERDMASTER:15, FARMHAND:10 },   // farmhand cap covers mandated too
    HERD_WORD_DEFAULT: "herd",
    HERDCALL_COOLDOWN_MIN: 2,

    /* ── PASTURE LOCK ── who can be turned out and kept off duty, and who
       (besides whoever has them in their herd) may lock them. Only their herd
       leader can let them back up; if nobody holds them, whoever locked them can. */
    PASTURE_LOCKABLE: { 221397: [232922] },    // Laynie: Alexia may lock too
    PASTURE_LOCK_CLAIMED_STAFF: true,          // any staff or proprietor in a herd can be turned out by their leader
    // People listed in PASTURE_LOCKABLE can always let that person up too,
    // even while a herd leader holds them (Alexia can always let Laynie up).

    /* ── TIERS ── lowest first. The bottom two are punishment tiers. Staff set them all. */
    TIERS: ["degraded","naughty","new","trained","prize"],
    TIER_PRETTY: { degraded:"⛓️ Degraded", naughty:"🔻 Naughty", new:"🌱 New stock", trained:"🎀 Trained", prize:"🏆 Prize" },
    PUNISH_TIERS: ["degraded","naughty"],

    /* ── TEASING ── opted-in stock get a random line now and then while they're here */
    TEASE_ENABLED: true,
    TEASE_MIN_GAP_MIN: 25,     // never closer together than this, per person
    TEASE_MAX_GAP_MIN: 70,     // ...and usually by this (the old tease: Tease Me now goes by ?teaseme light|steady|needy, 10uh-teaseme.js)
    TEASE_DAY_MAX: 40,         // Tease Me: never more than this many to one person in a day
    /* ── ECHS ── the hypnosis add-on, through its front door (10uj-echs.js) */
    ECHS_ON: true,
    /* ── ROAM ── passes off the farm for summonable contracts, and fetchin' them home (10uk-roam.js) */
    ROAM_ON: true,
    ROAM_PASSES: { fun: 0, deep: 0, nhl: 0, custom: 0, unknown: 0 },   // free one-hour passes a day, by the contract's level (Oct 24: none; they buy them)
    MORPH: { PRICE: 25, MINS: 30 },   // the morphin' draught: ribbons, and how long the change takes (10l4-morph.js, Nov 24)
    ROAM_PASS_PRICE: 30,         // ribbons for an hour's roam pass in the store (Laynie: "a high cost shop item")
    ROAM_PASS_HOLD: 3,           // most passes they can carry
    ROAM_PASS_MIN: 60,
    ROAM_PASS_PERM_MIN: 30,      // a permanent contract's pass: half an hour (Laynie, Nov 23: "might let perm contracts buy roaming passes, but theirs runs 30 minutes")
    ROAM_WARN_MIN: [10, 2],      // whispers before a pass runs out
    ROAM_GRACE_S: 60,            // off the farm with no pass left: this long, then summoned
    ROAM_RESUMMON_MIN: 5,        // still not home after a summon: try again this often
    ROAM_FINE: 1,                // ribbons, with a naughty mark, for bein' late or slippin' off
    ROAM_SAFE_MIN: 30,           // nobody's fetched for this long after their safeword
    ROAM_GATE_MIN: "0.40.1",     // the oldest Companion with the farm gate in it
    ECHS_SKILL: 0,              // the hypnotist skill I declare to their ECHS (their own setting decides whether it counts)
    ECHS_ANSWER_S: 20,          // no answer by then: they haven't got ECHS running
    ECHS_OFFER_EVERY_MIN: 120,  // ?hypno on folk who are around get asked this often (0: only when they ask, a trap, or their herd leader)
    HYPNO_REST_MIN: [30, 60],   // after any session of mine, I don't start another on them by myself for somewhere between these (10uj-echs.js)
    HYPNO_OFTEN_REST: { often: [30, 60], sometimes: [120, 180], rarely: [240, 360], never: [120, 180] },   // (Dec 8) that rest, by their own "how often" switch
    HYPNO_LULL_MIN: 3,          // (Dec 8) "never mid-conversation": said somethin' this recently, and the farm waits
    HYPNO_AWAY_MAX_MIN: 45,     // brought out of a hold to my side for a trance: put back by then at the latest

    /* ── PRODUCTION & BREEDING ── amounts in mL, rates per hour. See doc section 16. */
    /* ── MILKING GEAR ── worn anywhere on the farm, it milks at a rate to match the gear.
       Echo's pumps top out near 40 mL a minute, so the farm does too. */
    GEAR: {
      PUMP_ML: [0, 10, 20, 30, 40],          // BC Lactation Pump: Off, Low, Medium, High, Maximum (mL a minute)
      ECHO_ML_MIN: 15, ECHO_ML_MAX: 40,      // Echo's portable pump and milk vendor: calm → fully aroused
      PUMP_FULL_FRAC: 0.01,                  // and on top, flat out, this share of what's in them each minute (half as much
                                             // at half power): 50 L in a big udder lets down half a litre a minute at Max
      EMOTE_MIN: 5,                          // a gear emote about this often per person (with some wobble)
      MACHINE_LOAD_MIN: 30,                  // a jar loaded into a machine waits this long for it to run
    },
    PROD: {
      MILK_PER_H: 500, MILK_CAP: 8000,            // per species "milk" multiplier below
      SEMEN_PER_H: 5,  SEMEN_CAP: 60,
      BASE_CAPACITY: 200, WORN_CAPACITY: 100,
      INJECT_CAPACITY: 250, REDUCE_CAPACITY: 500, MAX_CAPACITY: 50000,   // shots stretch (or shrink) capacity for good
      // (Dec 2) a Stretch Tonic's room for an hour, a belly trainer's for good every 12 hours worn, when they don't say
      // how much; and the most a belly ever holds, all told (shared/capacity.js)
      TONIC_CAPACITY: 1000, TONIC_MIN: 60, TRAINER_CAPACITY: 250, TRAINER_H: 12, CAP_CEIL: 100000,
      IMMOBILE_ML: 5000,                           // this much swelling pins you where you are
      PIN_MAX_MIN: 20,                             // ...for this long at most; then the farm girl milks you down where you stand
      PIN_FROM_MILK: true,                         // milk past its normal cap counts toward it
      PIN_FROM_INFLATION: true,                    // held semen counts too: a stud can cumflate you till you can't move
                                                   // (a stud's own semen never pins)
      SAFEWORD_UNPIN_MIN: 30,                      // a safeword frees them for this long
      HALF_LIFE_H: { vulva:12, butt:6, mouth:1 },  // stored semen halves this often
      LOAD_SHARE: 0.6, MIN_LOAD: 5,                // ?cum moves 60% of the stud's semen
      SWALLOW_TO_MILK: 0.5,                        // swallowed loads feed the milk a little
      PREG_MILK_X: 1.5, FRESH_MILK_X: 2, FRESH_DAYS: 3,
      CONCEIVE_BASE: 0.15, EXTRA_SIRE_WINDOW_H: 24, EXTRA_SIRE_X: 0.5, TWIN_CHANCE: 0.10,
      PREG_DAYS: 5, SEX_SPLIT: [45, 45],           // male %, female %, the rest futa
      OVERFULL_H: 24, LEAK_EMOTE_MIN: 30,
      HEAT_H: 12, NATURAL_HEAT_EVERY_D: 7, HEAT_EMOTE_MIN: 20,
      STALL_MILK_PER_MIN: 250, STALL_SEMEN_PER_MIN: 5,   // only for a session started before an update; new ones pace themselves (STALL_SESSION_RANGE)
      STALL_SESSION_RANGE: [5, 30], // a stall session takes 5 minutes (just over a quarter full) up to 30 (full)
      STALL_LINE_MIN: 5,           // an open line in the room at most this often while they're in the stall (their own story is private)
      STALL_OPEN_MAX: 20,          // ...and at most this many in one session
      STALL_AWAY_GRACE_S: 60,
      STALL_REST_MIN: [10, 20],    // after a session, the stall rests this many minutes (random in between) before it takes them again      // steppin' off for less than this pauses the session instead of endin' it
      STALL_LEAVE_SHARE: 0.25,     // milkin' stalls drain you down to this much of your capacity, then stop
      WEEKLY_PRIZE: true                           // top producer each week goes prize tier
    },
    /* ── MILK GRADE ── each milking session is scored 0-100; the grade is the
       average of the last few sessions, so anybody can work their way up. */
    GRADE: {
      BASE: 55,
      TIER: { prize:15, trained:8, new:0, naughty:-12, degraded:-20 },
      REGULAR_MIN_H: 6, REGULAR_MAX_H: 16, REGULAR: 15,   // milked on a good rhythm
      TOO_SOON_H: 2, TOO_SOON: -10,                       // milked again too soon
      TOO_LONG_H: 36, TOO_LONG: -10,                      // left too long
      FRESH: 10, HEAT: 5, LACT_SHOT: 10, LACT_WORN: 5,
      LEAKING: -15,                                       // overfull and leaking for a day
      SESSION_GAP_MIN: 30,                                // drains closer than this are one session
      AVERAGE_OF: 5,
      LETTERS: [[85,"A+"],[70,"A"],[55,"B"],[40,"C"],[0,"D"]],
      WEEKLY_PRIZE: true, MIN_SESSIONS: 3                 // best average grade of the week goes prize too
    },
    /* ── BODY SIZES ── Udder, balls, gape and throat go by level; penis goes by inches.
       Anybody can set their own up to "natural". Past that is hyper, and only shots get you there. */
    SIZES: {
      udder:  { label:"Udder",  start:3, natural:10, max:20,   // udder = breasts; measured in bra cups
                cups:["AA","A","B","C","D","DD","E","F","G","H", "I","J","K","L","M","N","O","P","Q","R"],
                names:["flat","perky","handful","full","heavy","big","huge","massive","enormous","gigantic",
                       "hyper","beachball","bursting","colossal","barrel-sized","titanic","immobilizing","mountainous","room-filling","impossibly huge"] },
      testes: { label:"Balls",  start:3, natural:10, max:20,
                names:["tiny","small","average","full","heavy","big","huge","swollen","massive","enormous",
                       "hyper","melon-sized","sloshing","colossal","basketball-sized","titanic","immobilizing","mountainous","room-filling","impossibly huge"] },
      penis:  { label:"Cock",   start:6, natural:14, max:30, step:2, inches:true,   // inches; a shot adds or takes 2"
                words:[[3,"tiny"],[5,"small"],[7,"average"],[9,"big"],[12,"huge"],[16,"massive"],[20,"enormous"],[25,"monstrous"],[31,"hyper"]] },
      vulva:  { label:"Pussy",  start:1, natural:10, max:20, gape:true,
                names:["tight","snug","slightly gaped","gaped","loose","well-used","gaping","wide open","cavernous","ruined",
                       "hyper-gaped","fist-wide","yawning","arm-deep","sloppy and slack","bottomless","hollowed out","endless","abyssal","impossibly gaped"] },
      butt:   { label:"Ass",    start:1, natural:10, max:20, gape:true,
                names:["tight","snug","slightly gaped","gaped","loose","well-used","gaping","wide open","cavernous","ruined",
                       "hyper-gaped","fist-wide","yawning","arm-deep","sloppy and slack","bottomless","hollowed out","endless","abyssal","impossibly gaped"] },
      knot:   { label:"Knot",   start:3, natural:10, max:20,    // only for knotted cocks
                names:["little","modest","thick","fat","swollen","fist-sized","bulging","massive","huge","enormous",
                       "hyper","grapefruit-sized","lockin'","colossal","melon-sized","titanic","inescapable","mountainous","room-fillin'","impossibly huge"] },
      throat: { label:"Throat", start:2, natural:10, max:20,
                names:["gaggy","tight","learnin'","eager","practiced","trained","deep","greedy","no gag reflex","bottomless",
                       "hyper-trained","stretchy","endless","swallow-anything","cock sleeve","limitless","living funnel","insatiable","abyssal","impossibly deep"] }
    },
    SIZE_SELF_SET: true,          // folks can set their own sizes with ?size, up to "natural" (it's their character)
    UDDER_X_PER_LEVEL: 0.15,      // each udder level above/below 3: ±15% milk made and held, up to "natural"...
    TESTES_X_PER_LEVEL: 0.25,     // each ball level above/below 3: ±25% semen made and held, up to "natural"...
    HYPER_X: { udder:1.3, testes:1.5 },   // ...then each hyper level multiplies it again (hyper loads!)
    PIN_FROM_SIZE: { udder:17, testes:17 },   // this big and you can't move till it's reduced (0 = never)
    PREG_UDDER_UP: 1,             // udder swells this many sizes while expecting and fresh
    INCHES_PER_GAPE: 3,           // a penis needs one gape (or throat) level per 3"
    STRETCH_PER_BREED: 1,         // a penis bigger than the hole stretches it this many levels
    GAPE_TIGHTEN_H: 24,           // stretched holes tighten one level this often, back to their usual
    GAPE_LEAK_X: 0.15,            // each level looser than tight drains a held load 15% faster
    // worn in the vulva or butt slot (or a mouth slot for the throat), trains only that hole
    STRETCHER_WORDS: ["stretcher","stretching","stretch","gaper","gape","dilator","expander","spreader","trainer","widener","loosener"],
    STRETCH_TRAIN_H: 12,          // every 12 hours a stretcher's worn (on the farm), that hole's usual goes up one
    THROAT_TRAIN_EVERY: 3,        // this many throat loads from a too-big penis trains the throat up one
    PENTUP_H: 24, PENTUP_CAGED_H: 12,  // full this long (or this long while caged) = pent up
    PENTUP_LOAD_X: 1.5, PENTUP_FERT_X: 1.5,   // a pent-up stud empties everything, half again more, and more fertile
    LOAD_WORDS: [[5,"a little dribble"],[15,"a load"],[40,"a thick load"],[100,"a huge load"],[300,"a gushin' flood"],
                 [1000,"a belly-swellin' torrent"],[5000,"a hyper flood"],[Infinity,"an impossible, never-endin' flood"]],
    // shots that change sizes for good (one step per shot, and the only way into hyper).
    // Spaces, hyphens and capitals don't matter.
    SIZE_TAGS: {
      udder:  { up:["udder growth","udder boost","udder enlarger","breast growth","breast enlarger","boob growth"],
                down:["udder reducer","udder reducing","udder shrink","breast reducer","breast reducing","boob reducer"] },
      testes: { up:["ball growth","balls growth","testicle growth","testes growth","ball enlarger"],
                down:["ball reducer","ball reducing","ball shrink","testicle reducer","testes reducer"] },
      penis:  { up:["penis growth","penis enlarger","cock growth","dick growth"],
                down:["penis reducer","penis reducing","penis shrink","cock reducer"] },
      vulva:  { up:["vulva gape","pussy gape","vaginal gape"],
                down:["vulva tightener","pussy tightener","vaginal tightener"] },
      butt:   { up:["anal gape","butt gape","ass gape"],
                down:["anal tightener","butt tightener","ass tightener"] },
      knot:   { up:["knot growth","knot enlarger","knot swell"],
                down:["knot reducer","knot shrink"] },
      throat: { up:["throat trainer","throat relaxer","deep throat"],
                down:["throat tightener","gag reflex restorer"] }
    },
    FAIR_CLASSES: ["show","udder","balls","penis","gape","throat","load"],
    /* ── PENIS TYPES & KNOTS ── any type can also carry a knot (a shot gives one) */
    PENIS_TYPES: {
      human:   { label:"human",           loadX:1,   stretchX:1, throatX:1 },
      canine:  { label:"canine",          loadX:1.2, stretchX:1, throatX:1, knot:true },
      equine:  { label:"flared equine",   loadX:1.5, stretchX:2, throatX:1 },
      feline:  { label:"barbed feline",   loadX:1,   stretchX:1, throatX:1, heat:true },   // every vulva fill rolls like they're in heat
      draconic:{ label:"ridged draconic", loadX:1.2, stretchX:2, throatX:2 },
      double:  { label:"double",          loadX:1,   stretchX:1, throatX:1, double:true },  // ?cum <who> vulva+butt
      // (Nov 24, the suggestion box's #65; Laynie: "ovipositer as cock type"): it pumps a clutch of eggs into whoever's
      // said ?eggs on, every time, and seed that never catches. Thick, slick and long: it stretches like an equine.
      ovipositor:{ label:"ovipositor",    loadX:0.7, stretchX:1.5, throatX:1.5, eggs:true }
    },
    SPECIES_PENIS: { dog:"canine", pup:"canine", wolf:"canine", fox:"canine", horse:"equine", pony:"equine", cat:"feline", kitt:"feline" },
    // crafted shot words that change the type for good (spaces, hyphens and capitals don't matter)
    PENIS_TYPE_TAGS: { canine:["canine"], equine:["equine"], feline:["feline","barbed"], draconic:["draconic"],
                       double:["double cock","double penis","hemipenes","twin cock"], human:["humanizer","human cock"],
                       ovipositor:["ovipositor cock","ovipositor shot","ovipositor serum","egg-laying cock"] },
    KNOT_ADD_TAGS: ["knotting","add knot","knot shot"],
    KNOT_REMOVE_TAGS: ["knot remover","unknotting"],
    TIE_MIN_M: 5, TIE_MAX_M: 30,  // a knot ties the pair this long (random), and leashes them together
    NO_MOVE_MIN: 30,              // somebody whose game says no to my teleport: not moved again for this long (or till they come back in; 05-map.js)
    CHATLOG_KEEP: 500,            // the bot's own tab keeps this many chat lines on the page, the oldest go (17-heartbeat.js)
    KNOT_FERT_X: 1.5,             // a tied load is more likely to take
    CUMFLATE_PIN_X: 1.5,          // held semen past 1.5x your capacity pins you (only a knot gets you past full)
    BREEDING_STAND: "breedingstand", BREEDING_STAND_X: 1.5,
    // (Nov 19, breedin' anywhere) hips up within LEGS_UP_MIN minutes of a load: another chance for it to take, this much
    // likelier · RIPE: for anybody Fertile, two days in seven are ripe, and every load takes RIPE.X times as easy
    LEGS_UP_X: 1.5, LEGS_UP_MIN: 5, RIPE: { EVERY_D: 7, FROM_D: 3, DAYS: 2, X: 2 },   // fills on (or next to) that spot catch more
    HEAT_SCENT_TILES: 2,          // a stud this close to stock in heat gets pent up twice as fast
    MILK_LEAK_SHARE: 0.5,         // milkin' someone who's cumflated squeezes out this much semen per mL of milk
    TOP_SIRES: 3,                 // how many sires the weekly post names
    /* ── v0.9.23 ── */
    BREED_OK_H: 3,                // a yes to a stud lasts this long (each fill keeps it fresh)
    BREED_ASK_MIN: 10,            // a breedin' ask waits this long for a yes or no
    PAINT_H: 6,                   // cum-covered this long unless they ?wash
    SCENT_H: 1,                   // a stud's seed scent lasts this long
    MILK_QUOTA_ML: 1000,          // stock that makes milk should give this much a day (staff: ?quota), when QUOTA_HOURS is 0
    QUOTA_HOURS: 1.5,             // (Dec 29) or: about this many hours of what their own body makes, sized to each of them
    QUOTA_MIN_ML: 300, QUOTA_MAX_ML: 15000,   // ...never less, never more
    QUOTA_MIN_PRESENT: 60,        // the milk quota only counts a day they spent at least this many minutes on the farm
    QUOTA_STREAK_UP: 5,           // this many days in a row on quota moves 'em up a tier (new → trained → prize)
    LABOUR_MIN: 45,               // labour lasts this long before the litter comes (10y2b-birthing.js: and then…)
    LABOUR_FIRST_MIN: 15,         // …this much longer for a first litter
    LABOUR_OLD_HAND_MIN: 10,      // …this much shorter once they've birthed twice before
    LABOUR_PER_YOUNG: 3, LABOUR_BIG_MAX: 30,   // …and longer for every young past the first, up to this much more
    LABOUR_BEAT_MIN: [6, 10],     // a line from them every so many minutes while they labour on the farm
    LABOUR_FLOOR_MIN: 3,          // a midwife's help never brings the birth closer than this
    MIDWIFE_HELP_MIN: 5,          // what each lendin' of a midwife's hands takes off (the breeding add-on)
    STUCK_AT: 0.6, STUCK_CHANCE: [0.15, 0.4],   // past this far through labour, one may come turned crossways (a single, a litter)
    STUCK_WAIT_MIN: 10,           // nobody turns it in this long: the farm girl does it herself
    LABOUR_WAIT_H: 12,            // due but away from the farm this long: the litter comes without the show
    LABOUR_WAIT_DISP_H: 72,       // (Nov 19) with a Dispensary that births anywhere: three days for it to say it did
    EGG_CHANCE: 0.2, EGG_TIED_CHANCE: 0.4, EGG_COUNT: [2,6], EGG_DAYS: [2,3],
    // traps, the thing in the water, and toys that act on their own (10u-traps.js)
    TRAP_BEAT_S: 18,             // seconds between the beats of a trap's story (slow enough to read and to answer)
    WASH_BEAT_S: 8,              // seconds between the beats of a ?wash (10ug-wash.js)
    DANGER_CHANCE_X: 1.5,        // a Danger Draught: everything on a chance is this much likelier for them (timers double, triple with a second bottle)
    TRAP_COOLDOWN_MIN: 3,        // a breather for the subject between any two traps
    TRAP_RESET_MIN: 15,          // how long one trap spot takes to reset for the same subject
    TRAP_DENY_MIN: 30,           // the clamp
    STRUGGLE_CHANCE: 0.35, FREE_CHANCE: 0.5,   // ?struggle and ?free
    HUNT_MIN: 20, HUNT_RIBBONS: 3, PACK_MOVE_MIN: 60, CRATE_RESET_MIN: 30, SMELL_MIN: 10,
    NEST_MIN_H: 1, EGGS_PER_RIBBON: 4,
    TRAP_WRITE_CHANCE: 0.6,      // how often a trap writes on them what had them (for those who let the farm mark them)
    TRAP_PILLORY_MIN: 10, TRAP_WINCH_MIN: 5, TRAP_STICKY_MIN: 20, TRAP_WAIT_MIN: 6,   // the pillory · the pen after the winch · slow feet after glue or slime · how long the tickle rack and mirror box hold out
    TRAP_OVERFULL: 1.3,          // traps can fill a belly this far past capacity (1.5 would pin them)
    GEAR_MODEL: true,            // (Dec 29) the farm's made gear carries B&B Livestock's maker's mark, model and lot (10y1b-gear-model.js)
    GEAR_WORDS: true,            // (Dec 29) the farm's collars get gold letters: their rank, unit or kind (10y-farm-gear.js)
    GEAR_DESC_MAX: 383,          // the longest gear description: the game keeps 398 letters, less "BnB Farm gear. " in front (Dec 25)
    TENTACLE_CHANCE: 0.04,       // each time a subject wades into a water spot (and every TENTACLE_LINGER_MIN they stay)
    TENTACLE_LINGER_MIN: 5, TENTACLE_HYPER_CHANCE: 0.25,
    SIT_MIN: 20, SIT_LINE_MIN: 4, WHISTLE_COOLDOWN_MIN: 90, ALBUM_MAX: 60, HOLE_MORE_X: 0.15, HOLE_CAP_BONUS: 40, DREAM_EVERY_MIN: 25,
    LEADER_SHARE: 0.25, LEADER_REINS_MIN: 15, VAT_ML_PER_RIBBON: 500, VAT_DAY_MAX: 3,   // 10y6-keepers.js
    MILKCUM_AROUSAL: 70, MILKCUM_CHANCE: 0.06, MILKCUM_GAP_S: 180, MILKCUM_LETDOWN: 0.12, DIAL_SORE_MIN: 30, DIAL_SENSITIVE_MIN: 60, OVERDUE_H: [1, 3, 6],
    BODY_TAIL_CHANCE: 0.33, STRAIN_GEAR: true, TYRANT_EDGE_MIN: 15, SHAPE_UDDER_PER_STEP: 2, SHAPE_BUTT_PER_STEP: 4,   // 10y9d-body-fit.js, 10v3-parasite-strains.js
    BRINGIN_TENDS: 6, DOUBLE_CARRY: true, BREDBACK_MIN: 60, BREDBACK_X: 4, BED_TEND_MIN: 10, KEPT_DAYS: 7,   // 10y7-udders.js
    UNDER_STEP_MIN: 30, RAID_EVERY_MIN: 30, RAID_CHANCE: 0.1, GAUNTLET_POT: 5, GAUNTLET_MAX_MIN: 30, CLEANSE_COST: 5, LEND_BID_S: 180,   // 10y4-corruption.js
    SUIT_HOURS: 6, SUIT_WALK_MIN: 20, CURSE_BOX_PRICE: 4,   // 10y5-cursed.js
    CHAIN_CHANCE: 0.25, CHAIN_MAX: 3,   // one trap handin' a subject to the next: how often, and how many in a row
    BET_MAX: 5, BET_OPEN_S: 120,
    // the layin' show (10y2e-lay-show.js): a clutch this big at the nest rings the bell and opens bets; the day's biggest
    // clutch (at least QUEEN_MIN) is the Brood Queen of the Day
    LAY_SHOW: { MIN: 8, NEAR: 8, QUEEN_MIN: 5, QUEEN_RIBBONS: 3 },
    // a taste for it (10y2f-hooked.js): how fast it takes, how fast it fades an hour by stage (none, a taste, hooked,
    // can't go without, owned), how long without before the cravin' starts, how often it's said, and the floor once owned
    // (Dec 29) flavoured gags and the trough's feed (10y2g-flavours.js): a taste line about every TASTE_MIN minutes, a
    // drool line in the room about every ROOM_MIN; how much a seed or cream gag, the cream feed and the seed bowl count
    // toward Hooked
    FLAVOUR: { TASTE_MIN: 15, ROOM_MIN: 45, GAG_DOSE_ML: 8, FEED_DOSE_ML: 40, SEED_BOWL_ML: 60 },
    HOOKED: { GAIN_X: 1, FADE_H: [1, 0.6, 0.3, 0.15, 0.05], CRAVE_H: [0, 0, 8, 4, 2], CRAVE_EVERY_MIN: [0, 0, 45, 30, 20], ROOM_EVERY_MIN: 120, OWNED_FLOOR: 80 },
    // the trough leeches (10y2-brood.js): the first feed takes this share of the udder, then the two left latched (the
    // Trough Leeches gear, 20 min) take PER_MIN of what's left every minute, with a line about every EMOTE_MIN
    LEECH: { FIRST: 0.25, PER_MIN: 0.03, EMOTE_MIN: 5 },        // watchers' bets: the most ribbons, and how long the book stays open
    // ?fish (10z9c-fishing.js): the balance game's difficulty (0-9), how near the bank, the waits (s), the line (min),
    // the pick (s), the bait bucket (min), the pond sulkin' after a snap (min), the harder round's extra beats, an angler
    // pulled in after a clean sweep, and the ribbons for a catch
    FISH: { DIFF: 3, NEAR: 3, FIRST_S: 6, NEXT_S: 5, GAME_S: 50, REEL_S: 8, LINE_MIN: 15, PICK_S: 180, BUCKET_MIN: 5, QUIET_MIN: 10, DEEP_BEATS: 6, DRAG_CHANCE: 0.5, RIBBONS: 2 },
    LAY_SCENE: true,             // layin' and birthin' play out in beats (false: the old single line)
    BELLY_SEEN_MIN: 20, SCENT_WAIT_MIN: 2, SCENT_CHANCE: 0.15,   // how often a belly gets noticed; how soon and how surely a scent brings somethin'
    BELLY_GIVE: 0.85, BELLY_SETTLE_MIN: 10, SHAPE_HOLD_MIN: 15,   // a belly goes down a size only 15% under the line and after 10 min there; the farm's body sizes don't turn back inside 15 min (Nov 16)
    MUSK_WATER_X: 20,            // Tentacle Musk: the thing in the water is this many times likelier to come
    EGG_MAX: 400,                // the most eggs one body can carry (clutches stack; Laynie, Oct 15: 400)
    LITRE_RIBBON_ML: 2000, LITRE_RIBBON_DAY: 3,   // milk pays a ribbon every 2 litres, 3 a day at most (Laynie, Oct 15: stingy)
    BIRTH_RIBBON_PER: 2, BIRTH_RIBBON_MAX: 5,     // a birth pays a ribbon per 2 young (rounded up), 5 at most
    GATHER_MAX_RIBBONS: 12,      // the most one layer is paid at one gatherin' (Laynie, Oct 15: stingy, 12)
    AUTOINJECT_MIN: 30, OVI_MIN: 45, AUTOFEED_MIN: 10, AUTOFEED_ML: 150, TOYCOCK_MIN: 12, TOYCOCK_STRETCH_EVERY: 10,
    SLOW_MAX: 2.6,               // the most a full belly, a litter and a clutch can slow somebody's walkin'
    PISS_COLOR: "#D9C13A",
    // the parasite lips (10v-parasite.js)
    PARASITE_CHANCE: 0.03,       // each load swallowed at the glory stalls, for somebody who said ?parasite on
    PARASITE_HOURS: 12, PARASITE_DOSE_MIN: 30, PARASITE_LATCH_S: 12,
    PARASITE_PER_DANGER: 0.25,   // ...plus this for every Danger Draught in them (it stacks four deep: certain)
    PARASITE_KISS_CHANCE: 0.5,   // a mouth kiss with somebody carryin' it, for somebody who said ?parasite on
    CRAVE_HOURS: 12, CRAVE_AFTER_MIN: 45, CRAVE_LINE_MIN: 15,   // the cum cravin': how long it lingers after, how long without a load before it bites, how often it nags
    PARASITE_BLOOM_H: [4, 8],    // hours in: suckers on the teats, then a root below (the belt form blooms upward)
    PARASITE_SEED_CHANCE: 0.15,  // when it drops off by itself: the chance it grows back from inside within a day
    PARASITE_URGE_PUNISH_MIN: 60,
    PARASITE_BELT_AFTER: 3,      // from the fourth time on the same host it comes back as a belt
    PARASITE_BIG_ML: [80, 200],  // a swallowed load this big counts double / triple when it's turned to serum
    STACK_MAX: 5,          // shots stack: a second dose (or an "x3" tag on the needle) raises the level, up to this
    TITHE_FLOOR: 2,              // inches: the tithes never take a cock below this (10ul-tithes.js)
    PURITY_PRICE: 40, PURITY_EVERY_DAYS: 7,   // the Purity Tonic in the store: 20 corruption off and the newest mark lifted, once a week (10y4)
    CLEANSE_POOL_MIN: 15, CLEANSE_POOL_OFF: 10,   // standin' quiet in the cleansin' pool (?spot set cleanse-pool): this long, this much off, once a day
    CORR_FADE_DAYS: 3,           // a mark lifts by itself when their corruption sits 10 below it this long
    POTION_STACK_MAX: 3,   // ...and so do potions: another bottle while one's workin' makes it stronger and longer
    EGG_BOOST_X: 3,        // an "eggs" item or shot: any stud's load can leave a clutch, three times as likely
    HYPER_LITTER_X: [2,4], // a "hyper" item or shot: a litter comes in two to four times as big (up to HYPER_MAX)
    HYPER_MAX: 24, HYPER_FERT_X: 1.5,
    MILK_ACHE_MIN: 20,            // milk-denied and full: an achin' emote about this often
    /* ── v0.9.23 ── */
    RP_ROUGH: /\b(pound\w*|rail\w*|rough\w*|slam\w*|hammer\w*|brutal\w*|ravag\w*|wreck\w*|savage\w*|plow\w*|plough\w*|ruin\w*|hard)\b/i,
    RP_GENTLE: /\b(slow\w*|gentl\w*|tender\w*|soft\w*|loving\w*|careful\w*|sweet\w*)\b/i,
    SLOSH_MIN: 8,                 // a full, sloshin' body gets a waddle emote about this often when it moves
    EDGE_X: 0.25, EDGE_MAX: 4, EDGE_PENT: 3,   // each edge adds 25% to the next load (up to 4); 3 edges = pent up
    VEDGE_X: 0.2, VEDGE_HOURS: 3,
    AMBIENT_ON: true,                          // two animals standin' close share a small moment every 15–25 minutes              // a pussy edged: each edge makes the next breedin' 20% likelier to take, for 3 hours
    RP_PRAISE: /\bgood (girl|boy|cow|pet|pup|puppy|kitty|kitten|heifer|breeder|stud|pony|piggy|toy|slut|bitch|bull|mare|doll|thing|little \w+)\b/i,
    RP_DEGRADE: /\b(slut|whore|cumdump|cum dump|breeder|cow|heifer|bitch|cocksleeve|cock sleeve|fucktoy|fuck toy|sow|pig|breeding stock|brood ?mare|milk ?bag|onahole|cumrag|cum rag)\b/i,
    TITLES: [
      { key:"cream",  name:"Cream Queen",      why:"100 L milked" },
      { key:"dump",   name:"Farm Cumdump",     why:"50 L of seed taken" },
      { key:"brood",  name:"Brood Mother",     why:"5 litters" },
      { key:"breeder",name:"Prize Breeder",    why:"10 litters" },
      { key:"bottom", name:"Bottomless",       why:"a hole gaped to ruined for good" },
      { key:"throat", name:"Throat Goat",      why:"a bottomless throat" },
      { key:"stud",   name:"Stud of the Farm", why:"50 covers" },
      { key:"sire",   name:"Prolific Sire",    why:"sired 10 litters" },
      { key:"eggs",   name:"Egg Layer",        why:"10 eggs laid" },
      { key:"triple", name:"Triple-Carried",   why:"womb, ass and a clutch, all at once" },
      { key:"bredback", name:"Bred Back",      why:"caught again within the hour of bein' emptied" },
      { key:"factory",  name:"Baby Factory",   why:"20 litters" }   // (Laynie, Nov 19: "I want to be the best baby factory wherever I go")
    ],
    FAST_SCENE_TYPES: ["canine","draconic"], FAST_SCENE_S: 30,   // these can fill every 30 seconds in a scene
    STAMINA_FILLS: 3, STAMINA_X: 0.6,   // past 3 fills in an hour, each load is 60% of the one before (pent up / virility skip it)
    HUNGRY_ML: 50, HUNGRY_X: 1.25,      // swallow this much and your own milk and semen fill 25% faster for an hour
    NURSE_SUPPLY_STEP: 0.05, NURSE_SUPPLY_MAX: 0.5,   // each nursin' this week adds 5% to milk made, up to +50%
    JAR_DAYS: 3,                  // bottled seed keeps this long
    DRONE_VISIT_MIN: 30,          // a nugget's case opens this many minutes at the top of every hour (?drone hours sets one's own; routines batch 4)
    RUT_DAY: 6,                   // 0 Sunday … 6 Saturday: fertility doubles, studs pent up twice as fast
    RUT_EMOTE_MIN: 90,
    LEAKY_GAPE: 8,                // a hole this loose drips its load now and then
    LEAKY_EMOTE_MIN: 30,
    RIGHTS_DAYS: 7, RIGHTS_MAX_DAYS: 60,   // breedin' rights last this long unless the stud asks for other
    MILK_DRUNK_ML: 1000,          // drink this much milk in a day and you get sleepy and docile
    /* ── ROLEPLAY TRIGGERS ── what folks say in chat or emotes moves the numbers */
    RP_CUM_WORDS: /\b(cum|cums|cumming|cummin'?|cummed|creampies?|creampied|orgasms?|orgasming|orgasmed|climax(es|ed|ing)?|ejaculat(es?|ed|ing)|spurts?|spurting|unloads?|unloading|breeds?|seeds?|seeding|fills? (her|him|them|it) up|shoots? (her|his|their|a)? ?loads?)\b/i,
    RP_CUM_COOLDOWN_S: 60,        // one fill per minute per scene, however much they say it
    SCENE_IDLE_MIN: 120,          // an open breedin' scene closes itself after this long quiet
    RP_NURSE_WORDS: /\b(suck\w*|suckl\w*|nurs\w*|drink\w*|drank|feed\w*|fed|latch\w*)\b/i,
    RP_NURSE_PARTS: /\b(nipples?|teats?|breasts?|boobs?|tits?|udders?|milk|chest)\b/i,
    NURSE_ML: 300,                // one nursin' drains this much...
    NURSE_SECONDS: 15,            // ...a little at a time over this many seconds
    NURSE_COOLDOWN_S: 90,
    BLOCK_CHECK: true,            // ?cum checks the hole (and the stud's penis) isn't locked, plugged or gagged
    // matched against the species on file; litter = [fewest, most]; days = how long a pregnancy of their kind runs.
    // (Nov 23, Laynie: pregnancy "by species impregnated by". The SIRE's kind sets the litter and the days, and what's
    // born: a cow bred by a dog carries pups, quick, and a bunny bred by a stallion carries one foal, long. A sire with
    // no kind on file, a human, leaves it to the mother's own kind, as before. 10y2c-sired.js)
    SPECIES: {
      cow:{milk:2, fert:1.0, litter:[1,1], days:7},  bull:{milk:1, fert:1.0, litter:[1,1], days:7},
      pony:{milk:1, fert:0.8, litter:[1,1], days:8}, horse:{milk:1, fert:0.8, litter:[1,1], days:8},
      deer:{milk:1, fert:0.9, litter:[1,1], days:6}, pig:{milk:1, fert:1.3, litter:[4,10], days:4},
      pup:{milk:1, fert:1.2, litter:[3,8], days:3},  dog:{milk:1, fert:1.2, litter:[3,8], days:3},
      kitt:{milk:1, fert:1.2, litter:[2,6], days:3}, cat:{milk:1, fert:1.2, litter:[2,6], days:3},
      goblin:{milk:1, fert:1.6, litter:[2,5], days:2},
      bunny:{milk:1, fert:1.5, litter:[4,8], days:2}, rabbit:{milk:1, fert:1.5, litter:[4,8], days:2},
      fox:{milk:1, fert:1.1, litter:[2,5], days:3},   wolf:{milk:1, fert:1.1, litter:[3,6], days:3},
      goat:{milk:1.5, fert:1.1, litter:[1,3], days:5}, sheep:{milk:1, fert:1.0, litter:[1,2], days:5},
      rat:{milk:1, fert:1.7, litter:[6,12], days:2},   // (Oct 26: the ratsluts)
      dragon:{milk:1, fert:0.8, litter:[1,3], days:6},  // (Oct 29: the dragons; their own seed leaves clutches anyway)
      default:{milk:1, fert:1.0, litter:[1,2], days:5}
    },
    // keywords in a crafted item's name or description (worn, or on an injector)
    TAG_WORDS: {
      lactation:["lactation","lactating"], virility:["virility"], fertility:["fertility"],
      heat:["heat inducer","heat-inducer"], suppressant:["suppressant"],
      contraceptive:["contraceptive"], capacity:["capacity","stretching"], reducing:["reducing","shrinking"],
      // worn or injected: a clutch of eggs from any stud (and far likelier), and huge litters
      // worn or injected: a load in the ass can take (anal pregnancy); with a "hyper" tag too, a hyper one
      mpreg:["mpreg","male pregnan","anal pregnan","anal womb","ass womb","boywomb","boy womb","breedable ass","anal breed"],
      eggs:["egg laying","egg-laying","oviposit","ovipositor","clutch"], hyper:["hyper pregnancy","hyperpregnancy","hyper fertil","hyperfertil","broodmother","brood"]
    },
    LEAK_LINES: [
      "Oh my — milk's just drippin' from %name%, too full to hold another drop.",
      "%name% is leakin' again, bless their heart. Somebody be a sweetie and get 'em milked.",
      "A little wet patch is spreadin' under %name%. Somebody's way overdue for the milkin' stall!"
    ],
    HEAT_LINES: [
      "%name% squirms against the rails, all flushed and fidgety. Somebody's feelin' warm today!",
      "%name% just can't keep still, rubbin' up on anything that comes close. Shameless, sugar!",
      "A low, needy little sound slips out of %name%. Oh, honey.",
      "%name% presents without even bein' asked, tail up and not one bit shy about it.",
      "The air 'round %name% smells like heat, and y'all, everybody's noticin'.",
      "%name% keeps pressin' their thighs together and shiftin' their weight, cheeks gone pink. That itch has come on strong.",
      "%name%'s eyes follow every stud that walks past, breath short and hot, like they're pickin' which one gets to breed 'em first.",
      "%name% backs up against the nearest post and grinds on it, slow and shameless, achin' for somethin' to fill that empty.",
      "%name% is leavin' a damp spot everywhere they sit today, and they've plumb given up pretendin' not to notice.",
      "%name% whines at the pen gate and looks back over their shoulder at anybody passin', hopeful as a hungry pup. Somebody go see to 'em."
    ],

    /* ── FARM LIFE ── hours are the bot machine's local clock */
    FEED_HOURS: [8, 18],                 // trough spot ("barn" spot on indoor-weather days)
    CURFEW: { start: 23, end: 7 },       // stock to the barn spot overnight
    CURFEW_TAKES_BRONZE: false,          // bronze is never taken at curfew (house rule); true would hold it overnight
    STOCKS_DEFAULT_MIN: 30, STOCKS_MAX_MIN: 240,
    TOUR_STOP_S: 25,
    LEASH_TICK_MS: 3000,
    WEATHER: [
      { key:"sunny",  line:"Sun's out over the pasture, y'all! Perfect grazin' weather." },
      { key:"hot",    line:"Whew, hot as blazes today! Stock'll be huntin' for shade and water, so keep that trough full, sweeties." },
      { key:"breezy", line:"Nice little breeze today. Keeps the flies off and the hair a-flyin'." },
      { key:"rainy",  line:"Rain's comin' down, sugar. Stock eats in the barn today, nice and dry.", indoors:true },
      { key:"storm",  line:"Storm's rollin' in! Everybody into the barn and stay put till it passes, hear?", indoors:true },
      { key:"foggy",  line:"Fog's thick as gravy today. Can't see the far fence, so stay close to me, darlin's." }
    ],

    /* ── WORK & PLAY ── */
    SHIFT_IDLE_MIN: 30,                  // quiet this long on the clock = clocked out
    CHORE_EVERY_MIN: 45,
    CHORES: ["Refill the trough for me, hon.","Muck out the stalls. I know, I know, but somebody's gotta!",
             "Go check on the new stock and make 'em feel welcome.","Walk the fence line and make sure nobody's wandered off.",
             "Brush down whoever's in the barn. Gently, now!","Restock the milkin' room, sweetie.","Do a quick headcount out in the pasture."],
    BEG_PHRASE: "please, Farmhand",
    BEG_COOLDOWN_MIN: 10,
    TREATS: ["Here ya go, %name%, a sugar cube just for you. Don't say I never spoil ya!",
             "C'mere, %name%. A good long scratch behind the ears for my sweet animal.",
             "An apple slice for you, %name%. Chew it slow and savor it, hon.",
             "A pat on the flank, %name%. You asked so nice!"],
    FAIR_PRIZE_DAYS: 7,

    ANNIVERSARY_ENABLED: true,
    NOTICE_ON_JOIN: true,      // whisper the notice board to people as they walk in

    /* ── SAFETY ── */
    SAFETY_REQUIRE_IN_ROOM: true,    // ?safe / ?stuck only work for people inside the farm

    DEFAULT_CLAIM_TYPE: "perm",
    DEFAULT_TEMP_DAYS: 7,
    CLAIM_EXPIRY_WARN_H: 24,

    STUCK_COOLDOWN_MIN: 3,
    RESCUE_POINT: { X: 20, Y: 30 },

    GREET_ENABLED: true,
    LSCG_SPLATTERS: true,
    ORGASM_FILL_MIN: 3,
    // ribbons, the farm's scrip (10l-ribbons.js), potions and dares (10m-potions.js), the wheel's action slices (10n-wheel.js)
    RIBBONS_ON: true,
    RIBBON_DAY_CAP: 40,          // ribbons a day from farm things (staff grants don't count)
    DICE_CUT: 0.1,               // super dice with ribbons on it: the winner's share of the loser's purse (10l5-dice-kit.js)
    RIBBON_TOP_BONUS: 5,         // the Sunday till: the week's top earner gets this many more
    RIBBON_GRANT_MAX: { farmhand: 5, herdmaster: 15 },   // per ?ribbon give or fine (proprietors: any)
    RIBBONS_FOR: { quota: 3, stall: 1, chore: 2, gloryShift: 3, gloryPunish: 1, weekBest: 10, showWin: [5, 3, 2] },
    STORE_DAY_LIMIT: { luxury: 1, spin: 5, lucky: 3, grace: 1, greeting: 1, tag: 2 },
    FEEDBACK_PER_DAY: 10, FEEDBACK_MAX: 800,   // the suggestion box: how many a person can send a day, and how long each can be
    SUBMIT_PER_DAY: 5,                         // outfits, crafts, trap ideas and lines a person can send a day (10q2-submissions.js)
    AUTO_APPROVE: true,              // a whole stock application (name, species, depth; "livestock" or "both") is approved as livestock by itself, then its contract sent (Laynie, Dec 25). Taken off the books before, or blacklisted: staff decide
    AUTO_CONTRACT: true,
    DEED_CONTRACTS: true,            // a farm contract goes as a Deed to anybody here with The Farmhand's Deed 0.15+ (BC+ for the rest), till a proprietor says ?deedcontracts off
    SIGN_CEREMONY: true,             // a signed farm contract: the farm bell, the stamp, and their new name said to the room (never a private one)             // approved as stock with a whole application (name, species, length, depth): the contract they asked for goes out by itself (Laynie, Dec 25)
    CONTRACT_GRACE_H: 48,            // a new approval (stock, guests) has this long to sign a farm contract, or comes off the books
    AWAY_H: 3, LINGER_MIN: 5,        // "while you were gone" after 3 hours away · nudge lingerers after 5 minutes
    BENCH_MAX_MIN: 120, BENCH_REUSE_SEC: 60,   // the use bench: longest sentence; one person's turns at least a minute apart
    DARE_MIN: 30, DARE_RIBBONS: 2, DARE_RIBBONS_RECKLESS: 4,       // a stud who cums within 3 minutes of their last thrust in somebody fills them
    CONTRACT_NICKNAME: "BnB {Species} {name}",   // the nickname the farm's contracts give: {name} {Species} {species} {pet}          // finishes over somebody draw LSCG's splatters on them (if their LSCG has splatters on)
    SHOW_BADGE: true,
    DEBUG: true,
    LOG_HEARD: true
  };

