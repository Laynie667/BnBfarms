  /* WHAT'S IN THIS FILE (12-guides.js)
     Every help text and guide the bot can show (?help and its topics, rules, consent, tour, doors,
     species, luxury).
  */
  /* ───────────── text ───────────── */

  const TEXT = {};

  TEXT.help = `🌾 THE FARM OFFICE · B&B FARM 🌾
Well hey there, %name%! I'm the gal behind the desk. 💕

📮 HOW TO REACH ME
  🗣️ Say ?command out loud on the farm (- ! and . work too)
  💬 Whisper me, if you're close by
  🔔 Beep me from anywhere, gagged or not
  🤖 /bot <command>, like /bot rules
  If you're here on the map I whisper back; if you're away I beep.

🔴 IF YOU NEED HELP
  ?safe stops everything · ?stuck if you're wedged
  ?staff asks for a hand · ?report <what> tells staff quietly

💡 THE SUGGESTION BOX
  ?suggest <an idea> · ?bug <what went wrong> · ?feedback <anything>
  ?feedback mine · what you've sent, and what came of it
  ?meh · the last farm line you got was off · ?more · loved it

📚 GUIDES · say ?help and a topic, like ?help breeding
  Gettin' started
    start · safety · keys · herds · tiers
  Milk & breedin'
    barn · breeding · pregnancy · heat
  Bodies
    body · cocks · shots · catheter
  Farm life
    life · fair
  Doin' more
    crafting · hypno · training · hooked · staffjob (workin' here)
  Farm extras
    ?addons lists them · ?help <name> explains one
  Everything
    me (every command you can use)`;

  TEXT.staffhelp = `🌾 STAFF GUIDES · say ?help and a topic, like ?help herd 🌾

📖 People
  books      applications, the roster, records
  herd       claimin', releasin', callin' your herd
  stock      tiers, stocks, vet cards, brands, tease lines
🥛 The barn
  barnstaff  milkin', collectin', jars, denial, heat
🗺️ The farm
  lifestaff  spots, leash walks, the tour
  work       clockin' in, chores, hours
  play       the prize wheel, beggin', judgin' the fair
🔑 Access
  keysstaff  grantin' and checkin' keys
  oncall     summons and bein' on call
👑 Proprietors
  setup      first-time farm setup
  owner      proprietor-only commands

Everything works out loud with ?, by whisper, by beep or with /bot.
Wherever a guide says <who>, a name or a member number both work.`;

  // ?help <topic>. Same layout everywhere: COMMANDS first, then GOOD TO KNOW.
  // Keep each under ~1,700 characters so it fits in two messages.
  const GUIDES = {
    start: `🌾 NEW HERE? WELCOME, SUGAR! 🌾

STEP BY STEP
  1. ?tour · I walk you round the farm, stop by stop (?tour stop ends it)
  2. ?rules and ?consent · short, and they really matter
  3. ?friend · puts me on your friend list so you can beep me from anywhere
  4. ?apply · twelve questions (fifteen for staff). Say skip to pass one,
     or quit to stop. Take all the time you need.
  5. Staff read every application. Once you're approved your keys go live.
  6. ?kit · the farm's add-ons and our launcher, with links

HANDY RIGHT AWAY
  ?record · your file      ?keys · what you can open
  ?who · who's on the farm  ?species · what we keep
  ?help me · every command you can use

Stuck on anything? ?help safety`,

    safety: `🔴 SAFETY 🔴

COMMANDS
  ?safe (or ?red, ?safeword) · everything stops, right now
  ?stuck · wedged in a wall or behind a door
  ?staff · asks for a hand, no fuss
  ?report <what happened> · tells staff quietly
     e.g. ?report someone ignored my limits in the barn

GOOD TO KNOW
  • ?safe calls it out loud, fetches staff and on-call hands, drops any
    leash, ends a tour, lets you out of the stocks, and frees you for
    half an hour if you're too full to move. You never owe a reason.
  • ?stuck calls staff, or pulls you out myself if nobody's around.
  • All of these work by beep too, gagged or bound, with no cooldown.
  • They only cover the farm. In another room, use the club's own
    safeword and that room's admins.`,

    keys: `🔑 KEYS & STANDING 🔑

COMMANDS
  ?keys · what you're holdin'
  ?doors · what opens what
  ?record · your file

THE KEYS
  🥉 Bronze · the safe room in the back of the barn. Stock, guests, staff.
  🥈 Silver · staff rooms and medical. Staff while they're on duty.
  🥇 Gold · the security wing. Proprietors, and herdmasters they trust.

GOOD TO KNOW
  • Your keys follow your standing and update all by themselves.
  • Bronze is yours to keep, day or night. Curfew never takes it.
  • Staff: ?pasture turns you out to graze (bronze only) till ?onduty.
  • Shifts set in The Farmhand's Deed do it for you, and put you back after. ?shifts shows who's on shift.`,

    herds: `🐄 HERDS 🐄

COMMANDS
  ?herd · your own herd, if you keep one
  ?herd <who> · somebody else's, like ?herd Daisy
  ?herd <who> <species> · just one kind, like ?herd Daisy cow
  ?record · who you belong to

GETTIN' CLAIMED
  • A staffer asks with ?claim and I check with you. Say yes or no.
    Nobody goes in a herd without sayin' yes, sweetie.
  • Temporary claims run out on their own. Permanent ones last till
    your leader lets you go, and only your leader can release you.

GOOD TO KNOW
  • Staff keep herds and pick their own word: herd, pack, pride, flock…
    Proprietors hold 20, herdmasters 15, farmhands 10.
  • Stock can belong to several herds; staff answer to one leader.
  • Your leader can call you, walk you on a lead, and brand you.`,

    tiers: `🎀 TIERS & THE STOCKS 🎀

THE TIERS, lowest to highest
  ⛓️ Degraded · 🔻 Naughty · punishment, set and lifted by staff
  🌱 New stock · where everybody starts
  🎀 Trained · 🏆 Prize · staff move you up

COMMANDS
  ?record · your tier      ?board · this week's top producers
  ?beg <the words> · knocks a quarter off your stocks time

MAKIN' PRIZE
  • Staff say so, top producer or best milk of the week, best in show
    at a fair, or 5 days in a row on your milk quota.

TITLES
  • Earned for milestones (Cream Queen, Brood Mother, Bottomless,
    Stud of the Farm…). Shown on ?who and ?stats.

THE STOCKS
  • A drop to naughty or degraded can come with time in the stocks.
  • Wander off and I'll scoot you right back, sugar.
  • Your safeword always lets you out.`,

    barn: `🥛 THE BARN 🥛

COMMANDS
  ?stats · your milk, cum, sizes, how full you are
  ?board · today's and this week's yield, and top sires
  ?milkable on|off · make milk (stock does by default)
  ?seedmilk on|off · the stall and milkin' traps take your seed too (on)
  ?futa on|off · make milk and cum both
  ?quota · your daily milk quota and streak

GETTIN' MILKED
  • Stand in a milkin' stall and it drains you a little at a time,
    or a staffer milks you by hand.
  • Nursin': emote somebody suckin' or drinkin' from your nipples or
    breasts (or the game's Suck or Nibble). About 300 mL, no grade hit,
    and it builds your supply. Too much leaves the drinker milk-drunk.
  • Everybody sees milkin' and nursin' as a room emote.

FILLIN' UP
  • Milk and cum fill by the hour, even while you're away. Cows fill
    twice as fast; pregnancy and a fresh birth faster still.
  • Full for a whole day and you start leakin', and everybody sees it.

QUOTA · stock owes the pail 1 L a day (staff can change yours)
  • 5 days in a row on quota moves you up a tier; a miss is a
    naughty mark. Only days you're on the farm count.
  • Capped teats (staff ?nomilk) mean no milkin' at all till it's up.

MILK GRADE (A+ to D) · the average of your last 5 milkin's
  Helps: milked every 6–16 hours, higher tier, fresh birth, heat,
         a milk-maker shot, or a "lactation" item
  Hurts: milked again inside 2 hours, left over 36 hours, leakin'
         for a day, a punishment tier`,

    breeding: `🐂 BREEDING 🐂

OPT IN FIRST · nobody gets bred who hasn't, sweetie
  ?breedable on|off · you can be bred and filled
  ?fertile on|off · you can catch (separate on purpose)
  ?freeuse on|off · any stud may have you without askin'
  ?jarok on|off · jar insemination (on: staff ask every time · off: never)
  ?yes / ?no · answer a stud or staff member who asked (whisper or beep works too)
  ?tally on|off · your tally marks on ?who and the board
  ?wash · clean off a paintin' (and the marks a trap seared on you, unless they're on for good)
  ?marks · the marks a trap seared on you · ?marks keep · on for good: ?wash leaves 'em
  (standin' in the water or a trough rinses a third of the mess off every few minutes)
  ?grooming on|off · the farm girl brushes you down when you stand next to her
  ?drain · empty yourself into the bucket (?drain butt for one hole)
  ?drain <who> · drain somebody beside you; they say yes first
  ?services · the farm's services: the vet, a salt soak, coaxin'
  ?praise on|off · ?degrade on|off · let staff's words count
  Hard limits always win.

COMMANDS · whoever sends it is the stud
  ?breed <who> [hole] · opens a scene (name one or more)
  ?breed status · your scene, and when your next load's ready
  ?breed stop · closes it (it closes itself after 2 quiet hours)
  ?cum <who> [hole] · finish by hand, e.g. ?cum Bessie butt
  ?rights · breedin' rights, see ?help pregnancy

HOLES
  vulva (pussy) · butt (ass, anal) · mouth (throat, oral)
  Leave it out and it's vulva. A double cock can say vulva+butt.
  ?cum <who> face (tits, belly, back, ass, hair…) paints 'em.

ROLEPLAY IT
  • Not free use? I ask them first, and the scene opens on their yes.
  • With a scene open, say cum, orgasm, breed, fill them up… in your
    own chat or emotes and I fill 'em, once a minute (30s for canine
    and draconic). Name the hole (deep in her ass) to pick it, or say
    all over her face, tits, belly… to paint 'em instead. Pounds or
    rough stretches 'em extra; slow or gentle doesn't stretch at all.
  • The game's Penetrate, or someone ridin' your cock, opens the scene.
  • A SEEDED STRAP-ON: one crafted with breeding, seeding or breeder
    in its name or description carries its crafter's seed, whoever
    wears it. When its wearer hits the edge, it pumps the crafter's
    load in, with the crafter's potency, even if they're not here.
    An amount in the craft (300 ml) is what it gives.
  • Fills, breedin' and conception show as room emotes, and everyone
    involved has to be here on the map.

BLOCKED?
  • A cage on the cock, or a belt, plug or gag on the hole (ring gags
    and piercings are fine). I tease you both about it, too.

THE LOAD
  • Past capacity it spills. It drains on its own: vulva halves every
    12h, butt 6h, mouth 1h. ?help cocks for knots and cumflation.`,

    pregnancy: `🍼 PREGNANCY & BREEDIN' RIGHTS 🍼

COMMANDS
  ?fertile on|off · whether you can catch
  ?species <animal> · sets your litter size and fertility
  ?species list · every animal and its numbers
  ?pedigree [who] · the stud book
  ?rights <who> [days] · ask for breedin' rights (a week by default)
  ?accept · say yes when somebody asks you
  ?rights · yours · ?rights off · ends it
  ?rights <who> allow <stud> · let another stud in (or disallow)
  ?rights <who> days <n> · change how long it lasts

HOW YOU CATCH
  • Every vulva load rolls the dice. Heat triples the odds, a knot tie
    or the breedin' stand helps, and Saturday is rut day: fills are
    twice as likely to take and studs get pent up twice as fast.
  • A second stud in the first day can add a second sire.
  • Under breedin' rights, only the holder's loads (and studs they
    allow) can take you.

WHILE YOU'RE EXPECTIN'
  • Due in a few days, longer or shorter by what you're carryin'
    (?belly says when). Your belly shows on ?stats and ?measure, and
    your udder swells a cup. No heat comes on while you're carryin',
    and the breedin' drones leave you be, unless a Brood Womb wants more.
  • ?quiet holds your labour still till you're ready. The sire hears
    when it took and when the young are born, wherever they are.
  • Here on the farm when you're due? Your water breaks and you're in
    labour your kind's own way: about 45 minutes, longer for a first
    litter or a big one, shorter once you've birthed twice. Then your
    young come (male, female or futa) and your milk comes in strong.
  • Now and then one comes turned crossways and everything waits till
    a midwife turns it (or the farm girl, after 10 minutes).
  • Midwives (staff, and anybody staff trust with it): ?checkup <who>
    feels how far along you are and how many; ?midwife <who> helps you
    through labour and cuts it short, and tends you after; ?induce
    <who> brings it on once you're nestin' (you're asked first).
    ?checkup off: no checkups on you. ?checkup on your own: a feel.
  • Not milkable? I'll ask if you want your milk to come in.

EGGS · ?eggs on|off
  • A draconic stud's load can leave a clutch of 2 to 6 eggs (likelier
    when tied). You lay 'em 2 to 3 days later, right on the farm.`,

    heat: `🔥 HEAT 🔥

COMMANDS
  ?naturalheat on|off · come into heat on your own every 7 days
  ?stats · shows how long your heat has left

HOW IT STARTS
  • Staff call it, a heat shot, or naturally if you've turned that on.

WHILE YOU'RE IN HEAT · 12 hours
  • I whisper you when it starts and your leader hears about it.
  • Everybody sees heat emotes now and then.
  • You're three times as likely to catch.
  • Studs within 2 tiles of you get pent up twice as fast. Ooh-wee!

HOW IT ENDS
  • On its own, a suppressant shot, or staff break it.
  • Hard limits that rule it out stop it cold.`,

    shots: FARM_SHOTS,   // (shared/farm-shots.js: the Dispensary shows the same text, Nov 24)

    body: `📏 BODY SIZES 📏

COMMANDS
  ?size · your sizes (only the parts you've got)
  ?size <part> <size> · set one, e.g. ?size udder DD · ?size cock 9
  ?measure · I measure you out loud for the room
  ?futa on|off · cock and pussy both, milk and cum both
  ?gender female|male|futa|femboy|nonbinary · how the farm sees you (picks your outfit)
  ?chest flat|tits · what's up top, as the farm's lines see you (nonbinary goes by your body otherwise)

THE PARTS
  Udder · bra cup, AA to H. Bigger makes and holds more milk.
  Balls · 1 to 10. Bigger makes bigger loads.
  Cock · inches, up to 14". Too big for a hole stretches it.
  Pussy / Ass · tight, snug, slightly gaped, gaped, loose… ruined.
    Stretched holes tighten a level a day; looser drains faster.
  Throat · gaggy to bottomless. Too big gags some back up, and every
    3 of those trains it a level.
  Cock and balls only show if you've got 'em; udder if you're milkable
  or have a pussy. ?help cocks for types and knots.

✨ HYPER (shots only)
  • Udder to an R cup, balls, gape and throat to 20, cock to 30".
  • A P cup or size-17 balls pins you where you stand till a reducer.

GOOD TO KNOW
  • Pent up: balls full for a day (12h caged) and your next load
    empties everything, half again more, and extra fertile.
  • Stamina: past 3 loads in an hour each one's smaller.
  • Swallow a big load and you fill faster for an hour.`,

    cocks: `🍆 COCKS, KNOTS & CUMFLATION 🍆

COMMANDS
  ?cock · your cock (?penis works too)
  ?cock types · the list
  ?cock <type> · set yours, e.g. ?cock equine

THE TYPES
  human · the usual
  canine · comes knotted
  equine · flared, bigger loads, stretches faster
  feline · barbed, every vulva fill rolls like heat
  draconic · ridged, stretches and trains throats faster
  double · ?cum <who> vulva+butt fills two at once
  ovipositor · lays a clutch of eggs every time, in anybody who's
    said ?eggs on, and its seed never catches
  Dogs, wolves and foxes start canine, horses equine, cats feline.

KNOTS · any type can carry one
  • A "knotting" shot gives it; knot growth, knot reducer and knot
    remover shots change it.
  • A knotted fill ties you: leashed to the stud 5 to 30 minutes
    (bigger knot, longer tie). Nothin' spills or drains, and it's
    likelier to take.

CUMFLATION
  • A knot keeps fillin' you past full. At 1.5x your capacity you're
    too swollen to move till it drains.
  • A plug left in seals a load in. Milkin' a cumflated girl squeezes
    some of the seed back out.

BREEDIN' STAND
  • Fills on the stand catch more, and a tie there draws an audience.`,

    life: `🌾 FARM LIFE 🌾

COMMANDS
  ?feeding · feedin' times      ?curfew · curfew hours
  ?weather · today's weather    ?tour · a walk round the farm
  ?beg <the words> · ask nicely for a treat
  ?notice · the farm's notice board

THE DAY
  🔔 Feedin' at 8:00 and 18:00 · stock heads to the trough
     (the barn on rainy days)
  🌙 Curfew 23:00–7:00 · stock sleeps in the barn
  🌤️ Rain and storms keep everyone inside
  🦮 Your herd leader can put you on a lead (you follow them)

BEGGIN'
  • Say ?beg and the magic words, like ?beg please, Farmhand.
    Get 'em wrong and I'll tell you what they are.
  • Ask properly for a quarter off your stocks time.
  • Once every 10 minutes, sugar.`,

    ribbons: `🎀 RIBBONS, THE STORE & POTIONS 🎀

RIBBONS are the farm's scrip. They keep day to day.
  Earn: make your milk quota (3) · a full stall session (1) ·
    a chore (2) · a glory shift (3) · a dare (2, reckless 4) ·
    placin' in a show · best milk or top sire of the week (10) ·
    staff hand 'em out for good behavior
  Lose: a missed quota (2) · a dare left undone (1) · staff fines
  Up to 40 a day from farm things. The Sunday till pays the
    week's top earner a bonus.
  ?ribbons · your purse · ?ribbons top · this week's board
  ?feats · your feats and how close the next tier is · ?feats <who>
  ?perks · what your feats give you · ?perks off|on <perk>
  ?myshots · what's workin' in you right now

THE STORE · ?store
  Spins, a lucky spin, a luxury day, skip a chore, quota grace,
  a greetin' of your own, a ribbon tag on ?who, a dedication,
  a bounty on a job, shots, and every potion.
  ?buy <item> · ?buy <potion> for <who> · ?gift <who> <potion>
  (a gift always asks them first, and you only pay on a yes)

POTIONS wear off. ?potions lists them all.
  Rewards: Clover Cream · Golden Hour · Blue Ribbon Musk ·
    Honey Tongue · Broodmare Tonic (eggs from anybody, huge litters)
  Punishments: Bitterroot · Heavy Udder Draught · Moo Juice ·
    Bell Tonic · Needy Nectar (?beg nicely to end it early)
  Just because: Hiccup Fizz · Featherlight · Wrong Barn ·
    Big Britches · Shrinking Violet · Echo Elixir · Heat Mist
  ?potions on lets staff, the wheel and gifts give you one.
  Your limits rule some out. Your safeword pours them all out.

DARES · ?dares on
  A dare to do in 30 minutes. ?dared when it's done (on your
  honor) · ?dare skip to chicken out (a ribbon).

THE USE BENCH · ?bench on
  Staff and the wheel can strap you over the use bench for a
  while, out in the open, and anybody standin' by can use you.
  ?bench me 30 · volunteer · ?bench · who's on it
  ?use [mouth|pussy|ass] · stand by them first
  ?bench top · the week's tally (it's on the ?board too)
  Your limits, your gear and ?breedable still count.
  Your safeword (or ?bench off) ends it at once.

TRAPS (your own switch)
  The farm's hidden traps spring for whoever switches them on,
  and nobody else, and somethin' lives in the water.
  ?traps on · they spring for you · ?traps off · they never do
  ?traps · what's out there · ?traps <name> · what one does
  ?traps skip <kind> · rule one out · ?traps allow <kind>
  ?traps theme · whole kinds, on or off: furry, monsters, goblins,
     pregnancy, milking, messy, restraint, latex, public, seasonal
     ?traps theme <kind> on|off · ?traps theme all on
  ?rate · what you've rated · ?rate <trap> loved|fine|no
     Loved it comes round more. Not for me comes round less (said
     twice, a lot less), but never stops it: ?traps skip does that.
     ?rate ask off · stop askin' after each one
  ?seasons · the farm's calendar, and what's on (?calendar too)
  ?trickortreat · Halloween: knock on the farm girl's door
  ?stocking · winter: what's in your stockin' on the hearth
  ?egghunt · Easter: hunt the farm for eggs (?egghunt board)
  ?quiet [minutes] · an hour where nothin' new starts on you
  ?tend <who> · help somebody lay (a ribbon in it)
  ?brood · your brood book: what's bred you, what you carried
  ?bet <ribbons> high|low · a flutter when a trap takes somebody, or on a big layin' at the nest
     near you (breaks|holds for the rack and the mirror)
  ?corruption · how much of the farm is in you, for good
  ?gauntlet · the timed trap run and its board
  ?lend me · put yourself up: the top ?bid picks three traps
  ?mysterybox · 4 ribbons: somethin' lovely that locks itself on
  ?album · your keepsakes · ?holes · what each hole has taken
  ?sit · brood the nest's eggs till they hatch · ?sit up
  ?vat · what's been milked from you · ?buy <potion> with milk
  ?stalldial gentle|steady|hard|punishing · how the stall milks you
  ?callme <names> · ?nevercall <names> · your words, in every line
  ?intensity tender|rough|filthy · how the farm talks about you
  ?kept · who's keepin' you this week · ?kept off
  ?bedrest on|off · bedded down when you're too big to walk
  ?struggle · one try at slippin' a trap that has you
  ?traps eager on · no breather between traps, no resets
  ?traps wild on · the farm's own hidden, movin' traps, NOT for the
    faint of heart: a whole kit kept on you till somebody else
    frees you · ?traps wild limbs on · ?traps wild laced on
    What it leaves grows in by the hour: snug, then takin', then fused,
    and a fused piece takes somebody else two goes to peel off
    All three off till you say so; off, a wild tile's an ordinary trap
    Spiders hide in the wild ones too: a trapdoor in the floor, a drider
    in the pasture trees, a weaver in the barn rafters. Cocooned, laid
    in, and paid for the silk. ?traps theme spiders off if they're not
    for you. And behind receivin', the doc's lab: a prototype to test.
  ?holler · stuck in a wild trap's kit? the room hears where you are,
    and the farm girl comes herself if nobody does
  ?free <who> · get a caught subject out · ?goad <who> · or don't
  ?fish <who> · the pond has somebody? fish them out from the bank:
    three bites, best two reels lands them (your Companion hands
    you the game's balance game, or say ?reel). Landed, they're on
    your line: ?fish weigh, ?fish milk or ?fish bucket. Snapped, the
    pond takes them back harder. On the hook: ?swim or ?sink
    ?bet <ribbons> landed|snaps while somebody's fishin'
  ?lay · on the nest, if you're carryin' eggs · ?hunt · ?pack
    A big clutch rings the bell: the watchers bet on the count.
    The day's biggest clutch is the Brood Queen of the Day 👑
  Your limits still rule, and your safeword stops a trap cold
  and keeps them all quiet for an hour.

THE PARASITE · ?parasite on
  Swallow a load at the glory stalls and, once in a long while,
  somethin' comes through the hole with it and seals over your
  mouth for 12 hours. It feeds you serum every half hour
  (fertility, growth, hyper pregnancy, capacity; the growth is
  for keeps) and turns every load you swallow into more.
  It comes in eight strains (Breeder, Grower, Glutton, Tyrant,
  Oozer, Weaver, Deep, Gloss), blooms over its twelve hours
  (lips, teats, below, each strain in its own order), gets
  urges, lays its own eggs at the end, and passes by a kiss or
  by nursin'. As it blooms it spreads over you as real clothes
  with the Companion: a tail, sleeves and stockings; the Oozer
  and the Gloss grow into a whole second skin, the Weaver spins
  a silk harness (and cocoons your arms now and then), the Deep
  wraps you in tentacles. Your limits rule strains out: slime,
  spider, tentacle, latex.
  ?parasite · how long is left. Your safeword takes it off.
  Gettin' it off the farm way: ?service purge (the vet, 3 ribbons),
  ?service soak (stand in the water with salt, 10 minutes), or a
  friend's ?coax <you> (it might hop onto them instead).

SYMBIOTES · ?symbiote on
  A livin' thing that bonds to you and gives somethin' back for
  as long as it's fed. Livin' latex spreads into a second skin:
  room to hold more, and it eats the mess off you; it feeds on
  every load and every climax. Milk moss grows on a milker's
  chest: up to three quarters more milk, and it feeds on bein'
  milked. The nestling curls low in your belly: you catch
  easier and hold more, and it feeds on loads below.
  Each grows over a few hours, into real clothes on you (glossy
  latex, a mossy flower bra), and they spread to others who said
  ?symbiote on: latex by a touch, moss in the milk, the nestling
  by a breedin'. Fed, it stays a day or more and
  leaves you a thank-you; starved, it goes. One at a time.
  ?symbiote take · at a symbiote-latex, -moss or -nestling spot
  Or one's waitin' after a trap: latex in the latex traps, moss
  in the milkers, the nestling in the breedin' ones.
  Grown, it gives back on its own: latex an aphrodisiac, moss a
  milk dose, the nestling fertility. Full grown a while, it roots
  in, and ?symbiote off takes askin' twice. It eats at the trough
  too, and a hungry one teaches you to crave what it eats.
  ?symbiote · how it's doin' · ?symbiote off · send it away
  Your safeword takes it off at once.

WATERSPORTS · ?watersports on
  Piss play. Off until you say so.

REAL GEAR
  With "Farm can put real gear on me" on in the Companion's
  Toggles, a trap's plug, cups, clamp, chain, rope or funnel
  is put on your character for real, and taken off when its
  time's up. Pull it off early and it goes back. Your safeword
  takes all of it off. The parasite needs no second switch.
  Some traps dress you head to toe: the rubber kennel zips you
  into a whole rubber pup (catsuit, pup hood, padded-paw petsuit,
  collar with a bone tag, leash, and a tail), and the collar and
  tag stay on half an hour after. Your own collar is never
  swapped; the leash and tag clip to yours.

CARRYIN' SLOWS YOU DOWN
  A pumped belly, a late litter or a clutch of eggs makes you
  walk slower on the map (with the Companion; it has a switch).`,

    fair: `🎪 THE COUNTY FAIR 🎪

COMMANDS
  ?fair · what's on and who's entered
  ?enter · step into the ring

THE CLASSES
  show · stock only, staff judge 1 to 10, best average wins
  udder, balls, cock, gape, throat · I measure everyone at the
    close; biggest wins, judges' scores break a tie
  load · studs ?enter, then ?cum; biggest single load wins

THE PRIZE
  • A blue ribbon and a week at prize tier. 🏆`,

    crafting: `🧵 CRAFTIN' FOR THE FARM 🧵
The game's craftin' (the Main Hall, or an item's own menu) lets you
name an item and write it a description. The farm reads both.

SHOTS & DOSES · on an injector, a drink, a treat, or worn
  lactation · virility · fertility · heat inducer · suppressant
  contraceptive · capacity (or stretching) · reducing (or shrinking)
  mpreg · egg laying · hyper pregnancy
  Each word does what it says. ?help shots has the farm's own.
  WORN, IT DOSES ON ITS OWN: put auto-injector in a collar, plug or
  belt's description and it doses you every half hour; a drip line
  keeps you topped up; "whenever she cums" or "each time she's bred"
  (milked, denied, trapped) waits for its moment; roulette picks.
  The Dispensary add-on reads far more: its page (Preferences ›
  Extensions › Dispensary) has "Crafting a dose" and every word.

A SEEDED STRAP-ON · breeding, seeding or breeder in its name or
  description: it carries your seed, whoever wears it. An amount
  in the craft (300 ml) is what it gives. ?help breeding

A FARM VISOR · the Companion's ⚙ Settings › 🌀 Visor maker: pick
  the sessions, the words, the pictures and how strong, and it
  hands you a line (farm visor: #code). Paste that line into the
  description of any headpiece you craft, and whoever wears it
  goes under. ?help hypno

BOWLS · a craft on the floor named bowl, trough, feeder or dish is
  somewhere to eat and drink, for the Companion's needs bars.

A FLAVOURED GAG · name a taste in a gag's name or description
  (strawberry, cherry, honey, chocolate, mint, bubblegum, caramel,
  candy cane, cream, seed, hay...) and whoever wears it tastes it,
  and drools the colour of it. Cream or seed feeds ?hooked.

WORDS ON GEAR · a collar, corset or belt whose description says
  what's written on it ("gold letters reading GOOD COW", lettered
  "Breed Me" in pink thread, engraved: PROPERTY) shows those words
  on the piece, for anybody running the Companion or Dispensary.
  Gold unless you name another colour (silver, pink, white, black,
  red, purple, blue). The farm's own collars say who you are.

SHARE IT · ?submit sends the farm a craft or an outfit code. The
  proprietors look it over, and the farm can use it after.`,

    hypno: `🌀 HYPNO & TRANCE 🌀

GOIN' UNDER
  ?hypno on · your herd leader or a proprietor can take you into
    a trance session · ?hypno off stops them
  ?depth fun|deep|nhl · how deep the farm may take you
  Your Companion's Livestock page: 🌀 Take me under now, any time.
  ?wake, or your safeword, ends a session.

WITH OTHER ADD-ONS
  LSCG · let the farm in (LSCG settings › Extensions › B&B Farm:
    Hypnosis and States) and tick Allow suggestions, and you go
    under LSCG's own trance.
  ECHS · the farm reaches for you through it now and then.
  ?lowpose kneel|fours · how a trigger puts you down

VISORS · a farm visor plays the farm's sessions on whoever wears
  it. Crafters make them: ?help crafting`,

    training: `🎓 TRAININ' PATHS & DRONES 🎓

TRAININ' PATHS · the farm's drones train you, a cue at a time
  ?path pony|pup|kitty|cow · start one (other kinds: the nearest)
  ?path · your rank, and how far each cue has sunk in
  ?path rest [hours] · a break · ?path ready · back on the list
  ?path off · stop (what you've learned stays)
  ?path corrections off|gentle|firm · ?path sounds on|off
  When a trainer drone calls a cue, do it: an emote with the word,
  or the move. Owners and lovers: ?path <who> pony puts a pet on.

DRONES · the farm's workforce, on shift
  The Companion's ⚙ Settings › 🤖 Drone duty clocks you on: pick a
  kind (milkin', pony trainer, kennel, chores and more), and the
  farm puts you to work. Its Clock out button ends a shift.
  ?drones · who's on shift right now`,

    hooked: `🍯 HOOKED 🍯
A taste for it, and then a need. Off till you say so.

  ?hooked on · every load in you, and every drink at somebody's
    teat, feeds a taste: for anybody's, and for that one person's
  ?hooked · what you're hooked on, how deep, how long since
  ?hooked mine · who's hooked on YOU
  ?hooked off · pause it all · ?hooked clear · wipe it clean
  ?hooked show on · the room sees you fidget when it's bad
  ?hooked quiet on · don't tell me who's hooked on me

HOW DEEP: got a taste · hooked · can't go without · owned by it
  A mouthful hooks faster than the other end. Time away fades it,
  slower the deeper it's sunk. Hooked and past, you crave it, and
  a fix brings the relief.

WHO KNOWS: you, and the one you're hooked on. Nobody else, not
  even the staff. Your safeword rests the cravings two hours.
  A limit with "addiction" in it keeps it off for good.`,

    catheter: `💧 THE FARM CATHETER 💧
A thin clear tube with a little steel valve, and somebody else
holds the say-so. Off till you say so.

  ?catheter on · a proprietor, a farmhand, your owner or a lover
    can fit it: ?catheter <you>. It goes in shut.
  ?valve <who> open|shut · they work the valve. Never you.
  ?catheter · is it in, and how long it's been shut
  ?catheter <who> out · they take it out
  ?catheter off · it comes out, and no more

SHUT: nothin' gets past it. No seed for the stall or the traps,
  and your climaxes are held back. The longer it's shut, the
  more you feel it. Opened after a good while, it all pours out.
It's real gear: it needs your Companion's "Farm can put real
  gear on me". Your safeword takes it out at once. A limit
  naming catheters keeps it off for good.`,

    staffjob: `👢 WORKIN' ON THE FARM: A FIRST LOOK 👢
For anybody thinkin' of applyin' as staff, and new hires.

WHO'S WHO, TOP DOWN
  👑 Proprietors · run the farm; hire staff; every key
  🎩 Herdmasters · senior staff; herds of 15; a gold key if the
     proprietors trust them; can archive and rebook folk
  👢 Farmhands and mandated staff · herds of 10; the barn work
  🐄 Livestock, 🏡 luxury guests, guests, and the glory stalls
  A proprietor's word beats a herdmaster's, and so on down. Your
  own owner and lovers still come first for your own body: they
  can take you off a path, or let a drone go, whatever your rank.

WHAT STAFF DO
  Milk and collect, run the stalls and the wheel, judge the fair,
  walk stock on a lead, claim stock into a herd (they say yes
  first), brand and tease their own herd, and take the farm's
  calls when somebody's stuck. Staff: ?help staff lists every guide.

PERKS
  🥈 the silver key while you're on duty · staff points for your
  herd's work (milk, loads, glory) · ribbons for chores and shifts
  ?pasture steps you back to graze (bronze only) till ?onduty.

HOW TO APPLY
  Whisper ?apply and answer staff (or both) when it asks what
  you're here as. The proprietors read it themselves.`,

    books: `📖 THE BOOKS (staff)

APPLICATIONS
  ?queue · who's waitin'
  ?app <n> · read one, e.g. ?app 1
  ?approve <who> <role…> · livestock, guest, luxury, gloryhole
     e.g. ?approve Bessie livestock luxury
     (hirin' staff is proprietors only)
  ?deny <who> · turn one down
  ?appclear <who> · clear a half-finished interview

THE ROSTER
  ?roster [group] · everybody, or one group: proprietor, herdmaster,
     mandated, farmhand, livestock, luxury, guest, gloryhole
  ?stock [species or who] · all the stock, one kind, or one animal
  ?find <name, number or species>

RECORDS
  ?record <who> · full file
  ?note <who> <text> · add a staff note
  ?edit <who> [field] [value] · fix a record (proprietors):
     name, species, gender, stay, depth, limits, triggers,
     aftercare, notes, or app.<question>; clear empties one
  ?signed <who> · flip their contract signed or not
  ?setup <who> · what on their end stops the farm workin' for them,
     from their Companion's setup check; they're told you looked (proprietors)
  ?addfriend <who> · friend 'em so my beeps reach 'em
  ?unregister <who> · archive (herdmasters and up)
  ?rebook <who> | recent [hours] · back on the books just as they were (herdmasters and up)
  ?away · who's been off the farm longest. Livestock and guests
     two weeks away come off the books on their own (never staff,
     the proprietors or a permanent contract)
  ?away hold <who> 30d [why] · pause their two weeks (a trip,
     exams, a hospital stay); it carries on after. off ends it
  ?renew · who'd like their contract again · ?renew offer <who>
     offers them the same one again (herdmasters and up)`,

    herd: `🐄 YOUR HERD (staff)

CLAIMIN'
  ?claim <who> [temp|perm] [days] · they have to say yes
     perm lasts till you let go (the default); temp runs out after
     7 days, or the days you give.
     e.g. ?claim Bessie · ?claim 123456 temp 3
  ?release <who> · only from your own herd

YOUR HERD
  ?myherd [species] · who's in it
  ?herdname <word> · herd, pack, pride, flock, stable…
  ?herdcall [message] · call them all
  ?herdsummon · pull in the away ones (herdmasters and up)

HANDLIN' 'EM
  ?walk <who> · leash them to you; say it again to let go
  ?reins <who> [minutes] · lead them at heel: they walk a step
     behind you wherever you go (their Companion walks them, or
     I hop them along). ?reins off [who] lets go; so does their
     safeword. An hour unless you say (up to 4)
  ?hitch <who> [post] [minutes|milk] · tie their lead to a post on
     the map (staff, their owner, or their herd's leader): parlour,
     barn door, stockade, pasture... Two steps and no further. Milk:
     till they're milked. ?unhitch <who> · ?hitch alone lists posts
  ?brand <who> <mark> · up to 12 characters, shows on ?who
     ?brand <who> clear takes it off
  ?turnout <who> [note] · keep claimed staff out in pasture
  ?letup <who> · let 'em back`,

    stock: `🎀 MANAGING STOCK (staff)

TIERS
  ?tier <who> · shows it
  ?tier <who> <tier> · degraded, naughty, new, trained, prize
  ?tier <who> naughty 30 · drop 'em and 30 minutes in the stocks

THE STOCKS
  ?stocks <who> [minutes] · 1 to 240, 30 if left out
  ?unstock <who> · let 'em out

CARDS
  ?vet <who> · limits, triggers, aftercare, tier, who bred 'em
  ?inspect <who> · a hands-on inspection, out loud for the room`,

    barnstaff: `🥛 THE BARN (staff)

MILKIN' & COLLECTIN'
  ?milk <who> [mL] · milk 'em by hand (all of it if left out)
  ?collect <who> [mL] · collect their cum, bottled as a seed jar
  ?stats <who> · anybody's numbers

SEED JARS
  ?jars · what's on the shelf
  ?inseminate <who> <jar> [hole] · asks them, then puts a jar in 'em on their yes
  ?machine load <who> <jar> [hole] · asks, then their fuck machine or Sybian empties it in while it runs

CONTROL
  ?edge <stud> · to the brink and stop; +25% next load, 3 = pent up
  ?drain <who> [hole] · pump out what they're holdin' (not while tied)
  ?denial <stud> <hours> · no fillin' anybody till it's up
  ?denial <stud> off · lift it
  ?ruin <stud> · waste a load, with a teasin' emote

MILK PLAY
  ?nomilk <who> <hours> · cap their teats (1 to 72) · ?nomilk <who> off
  ?quota <who> [mL|off|default|clear] · set a quota, or clear marks

HEAT
  ?heat <who> [hours] · start it (12 if left out)
  ?heat <who> off · break it
  ?heatline add <line> · ?heatline list · ?heatline remove <n>

GOOD TO KNOW
  • Milkin' stalls: stand on one and ?spot set milking1 (milking2…)
  • ?shotlog shows the last shots and the tags I read.`,

    lifestaff: `🗺️ FARM LIFE (staff)

SPOTS · stand on it, then ?spot set <name>
  home · where I stand when nothin's happenin'
  speaker-<name> · places I talk from (speaker-barn, speaker-pens…): set a few
      and the nearest one speaks for me: folks near it get the line, and I never move
  summon · where summoned folks land
  safe · where safeword help lands
  staff · where staff-call help lands
  rescue · where ?stuck drops people
  trough · barn · stocks · breedingstand
  milking1, milking2… · milkin' stalls
  ?spot · the list · ?spot clear <name> · ?spot go <name>
  The map studio (localhost:4780/map on the bot's PC) shows and
  edits them all on the map, and keeps whole layouts for events.
  ?layout <name> · its spots and zones in (paste its map too, with
  /mappaste) · ?layout · which is in · ?layout back · undo (proprietors)
  (herdmasters and up)

THE TOUR (herdmasters and up)
  ?tourstop add <line> · say it at each stop as you walk the route
  ?tourstop list · ?tourstop remove <n>

FINDIN' YOUR WAY
  ?where · your X,Y on the map
  ?setrescue · same as ?spot set rescue
  ?stucklog · where folks keep gettin' wedged`,

    work: `⏱️ WORK (staff)

SHIFTS
  ?clockin · start a shift (puts you on duty)
  ?clockout · end it
  Go quiet for 30 minutes or leave and I'll clock you out myself.

CHORES
  ?chores · your chore, the week's board, the list
  ?chore add <job> · e.g. ?chore add Polish the cowbells
  ?chore remove <n>
  ?done · when your chore's finished

HOURS
  ?hours · yours · ?hours <who> · somebody else's
  Proprietors get everybody's hours every week.`,

    play: `🎡 PLAY (staff)

THE PRIZE WHEEL
  ?wheel · list the slices (yours and the farm's)
  ?wheel add reward|punish|silly <text> [=> action]
     the action makes it happen: stocks 20 · pen 30 · milkstall 30 ·
     glory 30 · leash 20 · denial 2 · potion hiccup · dare reckless ·
     ribbons 3 · fine 2 · luxury 1 · grace · heat · release ·
     bench 20
     e.g. ?wheel add punish Off to the pen, %name% => pen 30
  ?wheel remove <n> · ?wheel farm on|off (the farm's own slices)
  ?spin <who> [reward|punish|silly|lucky] · skips anything against
     their limits or their switches (?potions, ?dares, ?glory, ?bench)

RIBBONS, POTIONS, DARES, THE CORRAL
  ?ribbon give <who> <n> [why] · ?ribbon fine <who> <n> [why]
     farmhands up to 5, herdmasters 15, proprietors any
  ?potion give <who> <potion> · ?potion end <who>
  ?dare <who> [reckless] [your own dare]
  ?corral <who> [minutes] [milking|spot] · ?uncorral <who>
     corral spots: ?spot set pen (pen-2, pen-3…)
  ?bench <who> [minutes, 5-120] · ?unbench <who>
     only for people who said ?bench on · bench spots:
     ?spot set bench (bench-2, bench-3…)
  ?subject · proprietors: who has traps switched on
  ?traps ratings · the herd's favourite traps, and the ones passed on
  ?seasons start <name|all> [2h, 3d, on] · proprietors: any season
     any time, for a party, a special day, or just because (on: till
     you stop it; several at once: ?seasons start halloween winter)
     ?seasons stop [name|all] · ?seasons costume on|off
  ?traps · the kinds, the spots, the water
     trap spots: ?spot set trap-<kind> (trap-milker-2…), or a
     plain ?spot set trap for pot luck. A pillory, a tickle rack
     that wants a ?beg, a mirror box, a hole in the fence…
     ?traps lists every kind,
     the ones with a wolf pack or a stallion waitin' in them too.
     Water the thing lives in:
     ?spot set pond (pool, creek, water, well, bath…)
  ?trap load <spot> <shot words> · fill an injector trap
  ?trap load <spot> <kind> [mild|strong|brutal] · gas, spray
     and needle traps: ?trap load trap-gas musk brutal
  ?trap spring <who> [kind] · proprietors: set one off by hand
  ?trap bait <spot> <ribbons> · pay the next one it catches
  ?hunt start [minutes] · ?hunt stop · proprietors
  ?pack on|off · the roamin' wolf pack (needs a trap-wolves den)
  ?gather · collect what's in the nest (?spot set nest)
  ?nest · walk to the nest (the Companion's 🥚 To the nest button too)
  ?spot set crate · a box only subjects can open
  ?cleanse <who> · 5 of your ribbons: 20 off their corruption
  ?whistle <which> <who> · call one of the farm's own to a subject
  ?trap make <name> <does> [strength] [words] | lines… · proprietors
  ?trap made · ?trap unmake <name>
  ?send <who> <trap> · ?dose <who> <words> · ?herdtraps · leaders
  ?keep <who> [tag|name|milk|breed|off] · keep one of your herd
  ?bringin <who> · tend a dry animal into milk (6 tendin's)
  ?sit <who> · set them on the nest · ?stalldial <who> <settin'>
  ?tend <who> · feed and milk somebody bedded down (a ribbon)
  ?mysterybox lift <who> · ?suit off <who>
  ?gauntlet pot <n> · proprietors (ends: gauntlet-start, -end)
  ?purge <who> · take a parasite off them
  ?parasite give <who> · proprietors (they need ?parasite on)
  ?brand <who> logo [place] · sear the B&B logo on (hip, thigh, belly, breast, shoulder)
  ?brand <who> species · their animal's brand (Hucow, Mare, Bitch...) · ?brand <who> stud · Stud Service
    (with "Farm can ink me" on in their Companion, any of these goes in their wardrobe's Farm Brand slot and heals over three days)
  ?brand <who> keep · the marks the pond, the pack and the boar left, seared on for good (?wash leaves 'em)
  ?brand <who> clear · takes the brand off, and every one of the farm's marks
  ?brand all logo [place] · proprietors: every livestock carries it · ?brand all clear
  ?symbiote give <who|me> latex|moss|nestling · proprietors, staff
  ?store approve|reject <who> · a bought greetin'

BEGGIN'
  ?begphrase · shows the words · ?begphrase <words> · sets them

THE FAIR
  ?score <who> <1-10> · e.g. ?score Bessie 8.5`,

    keysstaff: `🔑 KEYS (staff)

CHECKIN'
  ?keys <who> · what they hold
  ?keydump · the books against what everybody holds
  ?keysync · resend everybody's keys

HANDIN' OUT (herdmasters and up)
  ?grant <who> <bronze|silver|gold> [hours] · an extra key
     e.g. ?grant Bessie silver 2 (gold is proprietors only)
  ?revoke <who> <bronze|silver|gold> · take a granted key back
  Keys that come with their standing stay put.`,

    oncall: `🔗 ON CALL (staff)

COMMANDS
  ?forced · put yourself on call, or take yourself off
     (proprietors: ?forced <who>; mandated hands always are)
  ?summon · who's on call
  ?summon <who> [spot] · herdmasters and up:
      here already → right beside you (or the spot you name)
      on call, elsewhere → pulled in to the staff spot
      anybody else → a friendly invite, nobody's pulled
  ?summon all · everybody on call, to the staff spot

GOOD TO KNOW
  • Summons use BCX: add the bot's number to your
    "Ready to be summoned" rule.
  • Safewords pull on-call hands in automatically.`,

    setup: `🛠️ FIRST-TIME SETUP (proprietors)

  1. Make the bot a room admin.
  2. Stand on each place and ?spot set it: summon, safe, staff,
     rescue, trough, barn, stocks, breedingstand, milking1, milking2…
  3. Walk the tour route and ?tourstop add <line> at each stop.
  4. ?notice <text> · what everybody sees walkin' in.
  5. ?feeding on|off · ?curfew on|off
  6. Staff add chores, wheel slices, tease and heat lines.

Times follow the bot computer's clock, sugar.`,

    owner: `👑 PROPRIETORS

STAFF
  ?staffadd <who> [farmhand|mandated|herdmaster] · farmhand if left out
  ?staffremove <who>
  ?goldkey <herdmaster> [on|off]

THE FARM
  ?notice <text> · ?notice clear
  ?feeding on|off · ?curfew on|off (leave it out to flip)
  ?fair open [class] [title] · ?fair close
     classes: show, udder, balls, cock, gape, throat, load
     e.g. ?fair open udder Moo Off

YOU
  ?pasture · step back (bronze only) till ?onduty

UPKEEP
  ?backup · ?health`
  };
  const GUIDE_ALIAS = { ribbon:"ribbons", store:"ribbons", shop:"ribbons", potion:"ribbons", potions:"ribbons", dares:"ribbons", dare:"ribbons", bench:"ribbons", new:"start", rules:"start", key:"keys", doors:"keys", herd2:"herds", tier:"tiers", stocks:"tiers",
                        milk:"barn", milking:"barn", stats:"barn", nursing:"barn", breed:"breeding", scene:"breeding",
                        pregnant:"pregnancy", preg:"pregnancy", rights:"pregnancy", species:"pregnancy", litters:"pregnancy",
                        inflation:"cocks", cumflation:"cocks", knot:"cocks", knots:"cocks", penis:"cocks", cock:"cocks",
                        injector:"shots", injectors:"shots", tags:"shots", size:"body", sizes:"body", futa:"body", gape:"body", udder:"body",
                        feeding:"life", curfew:"life", beg:"life", tour:"life", staff:"staffmenu",
                        craft:"crafting", crafts:"crafting", crafted:"crafting", visor:"crafting", visors:"crafting",
                        hypnosis:"hypno", hypnotize:"hypno", path:"training", paths:"training", train:"training", drone:"training", drones:"training",
                        addiction:"hooked", addicted:"hooked", addict:"hooked", craving:"hooked", cravings:"hooked", orientation:"staffjob", job:"staffjob", jobs:"staffjob", hiring:"staffjob", hierarchy:"staffjob", ranks:"staffjob", valve:"catheter", catheters:"catheter" };
  function guideTopic(t){ t = String(t||"").toLowerCase(); return !!(GUIDES[GUIDE_ALIAS[t] || t]); }
  const STAFF_GUIDES = ["books","herd","stock","barnstaff","lifestaff","work","play","keysstaff","oncall","setup","owner"];

  function helpFor(sender, topic){
    const t0 = String(topic||"").toLowerCase();
    const t = GUIDE_ALIAS[t0] || t0;
    if (!t) return fill(TEXT.help, sender);
    if (t === "staffmenu") return isStaff(sender) ? TEXT.staffhelp : fill(TEXT.help, sender);
    if (t === "me") return myCommands(sender);
    if (STAFF_GUIDES.includes(t) && !isStaff(sender)) return GUIDES[t+"s"] || "Aw, that guide's just for staff, sugar. Say ?help to see the ones for you.";
    if (GUIDES[t]) return GUIDES[t];
    // an add-on, by its name, its label, or one of its commands (?help glory, ?help stalls)
    // a private add-on (one with an `only` list) is only for its own people, and never offered or guessed at for anybody
    // (Laynie, Oct 26: "help <wrong input> even shows things for my private addon, which it shouldnt")
    const seen = [...ADDONS.values()].filter(x => addonVisible(x, sender)), open = [...ADDONS.values()].filter(x => !x.only);
    const a = seen.find(x => x.name === t || x.label.toLowerCase() === t || x.commands[t]);
    if (a) return addonsText(a.name);
    // a typo (?help glorty, ?help bodyu, both seen live): one letter off a guide or an add-on, just open it
    if (t.length >= 4 && !helpFor.guessing){
      const names = Object.keys(GUIDES).concat(Object.keys(GUIDE_ALIAS), open.map(x => x.name), ...open.map(x => Object.keys(x.commands || {})));
      const dist = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
        for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1] === b[j-1] ? 0 : 1));
        return d[a.length][b.length]; };
      const best = names.filter(n => n.length >= 3 && dist(t, n) === 1)[0];
      if (best){ helpFor.guessing = true; try { return helpFor(sender, best); } finally { helpFor.guessing = false; } }
    }
    return "Hmm, I don't have a guide called '"+t0+"', hon. Try one of these: start, safety, keys, herds, tiers, barn, breeding, pregnancy, heat, body, cocks, shots, life, ribbons, fair or me"+
           (open.length ? ", or an add-on: "+open.map(x => x.name).join(", ") : "")+". For example: ?help breeding";
  }
  // every command they can use: the same groups the Companion's Guides tab shows (shared/guides.js),
  // plus the commands of whatever add-ons are runnin', for their rank
  function myCommands(mn){
    // seen live: someone read "safe" in this list and said it to find out what it does, which calls everybody running
    const line = (g) => "\n"+g.name+"\n  "+g.cmds.join(" · ")+(g.name === "Safety" ? "\n  (safe stops everything and fetches staff, so only say it when you need it. ?help safety explains)" : "");
    let o = "📋 EVERYTHING YOU CAN ASK ME, SUGAR\n"+PUBLIC_GROUPS.map(line).join("");
    if (isStaff(mn)) o += "\n\n🧑‍🌾 STAFF"+STAFF_GROUPS.map(line).join("");
    if (isProprietor(mn)) o += "\n\n👑 PROPRIETOR"+OWNER_GROUPS.map(line).join("");
    const extras = addonCommandGroups(mn);
    if (extras.length) o += "\n\n🧩 FARM EXTRAS (add-ons)"+extras.map(line).join("");
    return o+"\n\nSay ?help and a topic (like ?help breeding) and I'll explain any of it, hon. ?addons <name> explains an add-on.";
  }

  TEXT.rules = `🌾 B&B FARM — HOUSE RULES 🌾 (v1.0)

1. MIND YOUR MANNERS. With folks and stock both, sugar. Rough is fine. Cruel is fine when it's wanted. Bein' an ass behind the curtain ain't, ever.

2. THE CONTRACT IS THE CONSENT. Every animal here signed one, and it says what can be done to 'em and what can't.

3. STOCK IS STOCK. Any handler may work any animal in the pasture, pens or barn — lead 'em, tie 'em, milk 'em, breed 'em, use 'em. Their contract is the only fence, and it holds. Medical, security, or under a handler's active care — ask first.

4. NOTHIN' WALKS OFF THIS FARM. You can't steal stock, and please don't play at it either.

5. NO SWINGIN' JUST FOR THE SAKE OF IT. Kickin', slappin', strikin' — negotiated scenes only. "I was just jokin'" ain't a defense.

6. 🔴 RED STOPS THE WORLD. Anybody can call it. Beep me 'safe' or say ?safe and I'll call it for you.

7. THE PROPRIETORS' WORD GOES. Laynie and Alexia own this land, and staff speak with their voice.

8. TAKE THE HAT OFF OUTSIDE. Squabbles and personal business go elsewhere, hon.

🥉 THE BRONZE DOOR. There's a room in the back of the barn only registered stock can open. Nobody follows 'em through it. Ever. Punishment takes privileges — it don't take that.

🔔 THE OFFICE IS ALWAYS ON YOUR LIST. Every animal registered here gets me added automatically. However bound, however far off, however thoroughly muzzled — beep me and I'll hear you.

⚠️ We remove first and talk after. If it was genuinely murky, you'll get a fair hearin'.

Say ?consent for how the paperwork works, %name%.`;

  TEXT.consent = `🌾 ON CONSENT AT B&B FARM 🌾

Every animal and every hand on this property is here because they CHOSE to be, and signed to say so.

That contract ain't decoration, hon. It says what may be done to 'em and what may not, agreed to freely, with a clear head, by somebody who wanted it.

So when you see stock in the pens, in the stalls, or strung up in the barn — know they ASKED for that. Respect it. Don't second-guess it, don't check in out of character to make sure they're "really okay," and don't treat a collar like somethin' that happened TO somebody.

Respect works both directions. The contract's a fence and it holds both ways. What ain't in it, don't happen.

🔴 ?safe stops everything, anywhere, from anybody. No contract overrides that.
🔔 And beepin' me works from anywhere on the property — gagged, wedged, it don't matter.`;

  TEXT.tour = `🌾 THE GROUNDS 🌾
C'mon then, %name%, I'll show you 'round! Mind the ruts, sweetie.

🌾 THE PASTURE — Open ground, good grass, heart of the place. Four stalls along the side.

🏚️ THE BARN — Warm, dim, and smells just like it ought to. Where the stock sleeps and the machines live. There's a safe room off the back behind a bronze door — quiet, soft, and nobody follows you through it.

🕳️ THE PENS — Gloryhole stalls. Punishment, breedin', or just leavin' somethin' out for the guests to find.

🐕 THE KENNEL & RING — Pets, trainin', and the show ring. Locker room attached.

🏥 MEDICAL — Small office, one observation room. Checkups, injections, watchin' what develops. Silver key.

🚪 STAFF ROOM — Back of the pasture. Interviews and staff business. Silver key.

🔒 SECURITY WING — Down the back hall. Permanent displays. Gold doors, and no, sugar, you don't have one. 😉

🏡 THE CABIN — Laynie and Alexia's home, unless somebody books it. Then it's all yours, and the two of 'em go sleep in the barn with the rest of the stock.`;

  TEXT.doors = `🔑 WHAT OPENS WHAT

🥉 BRONZE — the safe room in the back of the barn.
   Registered stock, luxury guests, and everybody on staff.
   That door's protection, sugar. Nobody follows you through it —
   not guests, not handlers, not even when you're bein' punished.

🥈 SILVER — staff room, back hallway, medical, observation.
   Farmhands, mandated farmhands, herdmasters, proprietors.

🥇 GOLD — the security wing and the permanent displays.
   Laynie and Alexia, plus any herdmaster they trust with one.

Keys come with your standing and go when it changes. Anybody
turned out to pasture keeps bronze and nothin' else — even the
owners, when they're down in the herd with y'all.

Say ?keys to see what you're holdin', hon.`;

  TEXT.species = `🌾 WHAT WE KEEP 🌾

🐄 COWS — milked on one schedule, bred on another
🐂 BULLS — kept for service, collected regular
🐎 PONIES — tack, carts, gait work, the show ring
🐖 PIGS — mud, trough, and no dignity to speak of, bless 'em
🐕 PUPPIES — kennel, leash, and a whole lot of trainin'
🐈 KITTENS — less obedient, more trouble, still ours
🦌 DEER — skittish, and we like 'em that way
👺 GOBLINS — got in some years back, never left, breed like it's a sport
🐀 RATSLUTS — nest in the hayloft, squeak when they're caught, breed by the dozen
🎎 DOLLS — posed, displayed, kept behind gold
🕳️ GLORYHOLES — installed in the pens, left for whoever wanders past

🍼 Bred, you carry the SIRE's kind: his litter, his days, his young. A dog's leaves pups in three days, a stallion's one big foal in eight, whatever you are. ?species list shows every kind.

🧪 ?species picks your kind the first time, free. After that, changin' what you are takes a morphin' draught from the store: ?buy morph <animal>. Half an hour of ears, tail, hooves or paws and then the voice, and you're that kind for good, farm outfit and all, till the next one.

And if you're somethin' we ain't listed, say so anyhow, sugar. We've taken in stranger!`;

  TEXT.luxury = `🏡 THE CABIN — LUXURY STAY 🏡
Real bed. Real door. Real quiet. Ooh, it's lovely, %name%.

The cabin's Laynie and Alexia's home — right up until somebody books it. Then it's yours, and the two of 'em go sleep out in the barn with the rest of the stock.

WHAT YOU GET
🥉 A bronze key for the length of your stay
📜 A proper contract, signed and filed
🐄 The herd to look over and enjoy, within their paperwork
🏡 The cabin, and nobody knockin'

WHAT'S ASKED Next to nothin'. A rule or two, mostly for the look of the thing.

HOW LONG A night, a week, a season. Your call, hon.

Say ?apply and pick 'luxury guest'.

⚠️ Fair warnin', sugar — folks book the cabin meanin' to watch, and end up in the barn by Thursday. Happens more than you'd think! 😉`;

