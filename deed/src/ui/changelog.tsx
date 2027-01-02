/* WHAT'S IN THIS FILE (ui/changelog.tsx)
   What's new in the Deed, newest first.
*/
const LOG: { v: string; what: string[] }[] = [
  { v: "0.35", what: [
    "More ways to say when a rule holds. On top of rooms, people and the time of day: certain days of the week, only while you're alone (or with so many others there), in the farm's room or anywhere but, in map rooms, while your arousal is so high, and while you're bound, gagged, blindfolded, kneelin', collared, leashed, naked, in chastity, in a trance, denied, or on a shift (or while you aren't).",
    "All of them, or any one of them: the new \u201cIt holds\u201d box picks which.",
    "A Deed can carry its own \u201cwhen\u201d now, for all its rules, and any rule clause can have one of its own. You read it before you sign. The farm's contracts can have one too, set by staff when they offer it.",
    "A Deed with a \u201cwhen\u201d only goes to somebody whose Deed is this new, so an older one never holds those rules all the time by mistake.",
  ] },
  { v: "0.34", what: [
    "The denial switch. Whoever may give \u201cDenial on\u201d and \u201cDenial off\u201d (your keyholders, to start with) flips it from their Deed's page for you (Orders, Arousal): for so long or till they switch it off, held on the edge or every one ruined. Whispered too: !deny, !deny 2h, !deny ruin 30m, !undeny. Their \u201cMake them come\u201d still works, one at a time.",
    "The farm's conditioning can switch it on for a while: an hour after a Deep session, three after No human left, a little while when a trigger with deny in it lands. Only for farm stock, four hours at most, and it never cuts a longer one short. Untick it on your Orders page if you'd rather it didn't.",
    "The farm's contracts don't hold your orgasms any more. One you've signed already lets that clause go by itself, and your orgasm rule goes back how it was before.",
    "Your safeword switches denial off (in hardcore, only the farm's).",
  ] },
  { v: "0.32", what: [
    "Challenge somebody to super dice from the Dice screen: a drop-down of everybody in your room (those whose Deed has answered marked \u2705), and their challenge card opens right there.",
    "The Companion's \u{1FAA4} Play tab has a \u{1F3B2} Super dice row: pick who, and the challenge opens in the Deed with them picked.",
  ] },
  { v: "0.31", what: [
    "Super dice has modes, picked when you challenge somebody: Normal (each round lost is paid, as ever), Free play (nothin' on it at all: no forfeits, no ribbons or money, and the dice kit's free for both of you), and Hard mode (no round costs as it's lost; whoever loses the match pays every round's forfeit, the rounds they won too; a draw, each pays the rounds they lost). Both Deeds need 0.31 or newer; an older one's yes calls the game off before a die's rolled.",
    "Buy buttons on the duel: on your turn every piece of the kit shows, and one you don't hold is bought and used in one click (money off the farm, ribbons on it, used as soon as the farm says it's yours). Off your turn, Stock up opens a shop for your next turn. In free play it's all free.",
    "Hard mode for a punishment's dice against the house: lose the match (the house takes a draw) and every round's forfeit is paid; win it and nothin' is.",
    "Lines you owe can be said out loud in the room's chat, word for word: each one sent counts. With quiet lines, the line itself goes through.",
  ] },
  { v: "0.30", what: [
    "The dice kit, for super dice, used on your turn before you roll: dice-ups (a d4, d6, d8 or d10 added to your roll, never past the die, and they can save a 1), a max roll (your roll lands one under the die, and nothin' cuts it), and sabotage (their next roll cut in half, or to a third).",
    "On the farm the kit's bought with ribbons and kept in the farm's books (the Dice page, ?buy, or the store's Dice kit shelf; ?dicekit shows yours). The farm takes one off you when you use it and tells both Deeds, so nobody can make one up. Anywhere else it's bought with the game's own money and kept in your Deed.",
    "Ribbons on it: tick it when you challenge somebody and the winner takes a tenth of the loser's ribbons (on the farm) or money (anywhere else). They see it before sayin' yes.",
    "The kit works against the house too.",
  ] },
  { v: "0.29", what: [
    "Super dice: each of you rolls when you're ready, so there's time to tease about who's goin' to lose. A Roll button on the duel and the Dice screen, or /deed roll on its own. Tick \"Roll for me\" to have your dice roll themselves; left 10 minutes, a roll goes by itself.",
    "The duel on screen: the two of you face to face over the room, nerve bars drainin' as the dice shrink, hearts for rounds won, the die tumblin' before it lands, and banners for each roll, each fall and the forfeit paid. The room gets the fanfare too. People watchin' with the Deed see the duel as well (switch that off on the Dice screen).",
    "Stakes made in the punishment maker: a piece (worn, named, your craft, their craft or an outfit code), an outfit, a curse, a dose, a rule set, lines or a shift. They see just what it'd be before sayin' yes.",
    "Super dice against the house, as a punishment: so many rounds, each lost one costin' what you set. Their own Deed plays the house, so nobody else need be there. It carries on after a reload, and the safeword stops it outside hardcore.",
  ] },
  { v: "0.28", what: [
    "Dice (a new tile): any dice rolled out loud to the room (1d20, 2d6+3, d100), or /deed roll 2d6.",
    "Super dice against somebody with the Deed, from their page: 1d100, then each rolls as many sides as the last came up, till somebody rolls a 1 and loses the round. Pick how many rounds (up to 10): each is a whole game, and the stakes stack.",
    "Stakes: you set what THEY pay for each round they lose, round by round: restraints (how many, how long), lines to write, a rule for a while, one of the punishments already made for them, or a Deed of yours they sign. Nothin' set, it's a restraint a round (or climbin': one more each round). They see it before sayin' yes and settin' yours; you see theirs, and may still back out before the first roll.",
    "Fair dice: neither Deed can pick the numbers, and each checks the other's rolls. Sayin' yes is your say-so for what's at stake (your limits still hold), and your safeword stops a game.",
  ] },
  { v: "0.27", what: [
    "What you call people (on your Ties): a name you see in place of theirs, in the room and its chat. Marked the only name, their own doesn't go when you say it (a name with it in, like \u201cMistress Lana\u201d, does; OOC does). You set them, or whoever has \u201cName the people you know\u201d (your owner, to start with); somebody without the Deed whispers !callme Mistress. Outside hardcore, your safeword lets you use their own names again.",
    "Your Rule book as a code: copy the rules that are on (each as it's set, and when it holds) as a line of text, and put a code on, yours or somebody's from their page. What may not be set stays as it is.",
    "/deed who: who in the room runs the Deed, which, and what they are to you.",
  ] },
  { v: "0.26", what: [
    "Time spent, in your Tally: how long you've been bound, gagged, blindfolded, deafened, chaste, plugged or filled, kneelin', and on the edge, counted once a minute while you're on.",
    "Worn longest: the time in each piece of gear (a craft by its name). And every rule's breaks all told, not just the last 50.",
    "Whoever may read your Ledger sees these on your page too (not a private Deed's writer).",
  ] },
  { v: "0.25", what: [
    "Your notebook, in your Ledger: praise, a scoldin', or a note, up to 4,000 letters each. Your lovers can write in it to start with (\u201cWrite in your notebook\u201d on your Ties), and you can write your own. The newest 60 are kept on your account.",
    "Read it out: your keyholders (\u201cMake you read a note out loud\u201d), or whoever wrote a note, can have your Deed say it to the room, who wrote it first, a long one in pieces. Your safeword stops it halfway.",
    "On somebody's page, their notebook: write them one, read theirs (if they let you read their Ledger), and have one read out. Without the Deed: !praise, !scold, !note, and !readout (the newest, or !readout 3).",
  ] },
  { v: "0.24", what: [
    "First come, first served: a Deed with a rule another of your Deeds holds already isn't turned away any more. You can sign it; that clause waits its turn (its page says so, and behind which Deed), and takes over the moment the first one lets you go. Whoever got there first keeps that rule, its settings and its punishments meanwhile.",
    "Some lists add up while they wait: forbidden words, titles you must use, words swapped for others, and the voice's lines. Both Deeds' count.",
  ] },
  { v: "0.23", what: [
    "The orders pad: on somebody's page, every order you may give them, one tap each, in sections (body, face, speech, arousal, rooms, time-outs).",
    "New orders: every pose the game lets you take yourself (arms down, arms spread, elbows or wrists behind, legs together); eyes, mouth and your emoticon; say it now; write lines (a sentence, up to 30 times, a minute a line: nothin' else you say goes till they're done); edge, make them come, ruin it, calm down, or set the meter; go to a room (made, private, if it isn't there), or back to the farm.",
    "The club's own time-outs: its isolation cell (up to an hour, and nothin' gets you out early), the asylum (up to a week), your keys locked away (up to a week), how long's left, and serving drinks for the maids. The cell, the asylum and the drinks are nobody's till you say so on your Orders page. Your safeword (outside hardcore) lets you out of the asylum and gives your keys back.",
    "Without the Deed, they're whispers, BCX's and BC+'s ways too: !eyes close, !mouth smile, !emoticon hearts, !arms elbows, !legs together, !saynow, !lines 10 I obey, !orgasm forced, !arousal 50, !goto, !goandwait, !cell 15m, !asylum 2h, !keys 1d, !timeleft, !drinks.",
  ] },
  { v: "0.22", what: [
    "Their settings: your owner and keyholders can open your Farmhand Companion's switches (what the farm may do to you, and the farm's own switches) and your Dispensary's (who can dose you, its clock, which doses can take you) from your Deed's page, and change them. It's the new \u201cChange your add-on settings\u201d say-so on Ties: narrow it, or keep it to yourself. Your limits, privacy and how things look on your screen stay yours.",
    "You're told every change, and it's in your Ledger. Outside hardcore, your safeword puts back what they changed (unless you've changed it yourself since). In hardcore any keyholder may, and it holds.",
  ] },
  { v: "0.21", what: [
    "Punishments made right on a rule's page: \u201cMake one just for this rule\u201d under what breakin' it brings, and that rule brings it.",
    "Gear from anywhere: a craft from your crafting list, one from theirs (the ones they haven't made private), what they're wearin', or one by its game name. A craft made in LSCG with \u201ccursed\u201d or \u201cenchanted\u201d in its name starts that LSCG curse from their own LSCG, if they've let its maker.",
    "Whole outfits as punishments: paste an outfit code (the game's, BCX's, LSCG's, MBS's or WCE's), or pick one you've kept (your LSCG outfit collection, MBS wheel outfits, your wardrobe, what you've on), restraints, clothes and the body's own as you tick. Held on, piece by piece, locked as you say; off after if it wasn't on before.",
    "Curses as punishments: everything they're wearin' of some sorts (BCX's \u201ccurse all\u201d, the bare slots too if you like), an outfit put on and cursed, or one thing put on one slot and cursed. They lift when the punishment ends.",
    "A forced rule set its own way while the punishment lasts (doll talk at three words, say), and put back as it was after.",
    "Shifts as punishments: a shift owed, as livestock, a farmhand or a drone, worked within a time or owed till it's worked. It clocks them in by itself on the farm; worked, the punishment's over; given again while owed, it's longer.",
    "Shifts in Deeds: a clause that's a shift, theirs for as long as the Deed binds. Leavin' it early breaks the clause.",
    "Curses: curse a slot with a craft (yours or theirs) or a thing by name, put on first; curse many at once (everything worn of some sorts, or an outfit); allow another thing on a cursed slot.",
    "Orders: told to say a line, nothin' else they say, whisper or emote goes till they've typed it out and sent it (OOC in brackets does, and whispers to their owner, keyholders and the farm). Five minutes on, their Deed says it for them, and it counts as missed.",
  ] },
  { v: "0.20", what: [
    "Shifts, part two: the farm dresses you for a shift (your stock outfit, or the farmhand uniform) and gives your own clothes back after, its padlocks opened. A tick on each shift turns it off; a drone shift keeps the drone card's own uniform.",
    "Their shifts on somebody's page: their owner and keyholders see them and the one they're on, and can let them off it. Whoever holds their \u201cSet your shifts\u201d say-so sets and takes off their shifts from their own Deed; they're told, and it's in their Ledger.",
  ] },
  { v: "0.19", what: [
    "Shifts (/deed shifts, and /deed shift to clock in or out): time you belong to the farm as livestock, a farmhand, or a drone. On set days and hours (it clocks in by itself while you're on), for a set length, or so many hours a week. The farm girl switches your farm role for it and back after, and her office board shows who's on shift. Time only counts while you're on; pauses for real life; leavin' early while on breaks \u201cKeep your shifts\u201d if it's on you, unless a keyholder lets you off; the safeword ends it and breaks nothin'. Every tile on the menu is open now.",
    "Fixed: somebody's page said they didn't run the Deed when they did, so you couldn't offer them a Deed, and a signed Deed's updates didn't reach them. The Deed loads a moment after you land in your room, so nobody had said hi. Now it says hi when it loads, asks them straight out when you open their page (\u201cAskin' their Deed\u2026\u201d), and asks anybody it hasn't heard from. \u201cHere without the Deed\u201d is only noted after their Deed's been asked and hasn't answered.",
    "Fixed: back from somebody's page takes you back to their profile, not to your own Deed.",
  ] },
  { v: "0.18", what: [
    "The Brand (/deed brand): hardcore's own ceremony, with three people. A keyholder of yours while you're in hardcore (or the farm) offers their brand, its words and any gear it welds on; you take it and ask somebody in the room to witness; they say so and it's sealed, on your Deed and theirs, and the room's told. Welded gear comes back if it's taken off. It's yours till the brander or the farm takes it off; your limits hold, and outside hardcore your safeword lifts it. Anybody can see whose brand you bear (on their page in the Deed).",
  ] },
  { v: "0.17", what: [
    "The Tally (/deed tally): counts that last. Deeds signed, kept to the end, let out early, ended by the safeword; rules broken, punishments, cursed gear put back; hardcore and the time spent in it; orders obeyed and missed. Whoever may read your Ledger sees it with it.",
    "Rooms (/deed rooms): keep the room you're in (its map too, if you like) or a code from the game's room editor. Put one back on a room you're admin of with a click, or open it in the game's Create room from the lobby.",
    "Orders (/deed orders): whisper !kneel, !stand, !spread, !fours, !back, !hands up, !come, !say and a line, !beg or !thank, or give them from their Deed's page. Each order says who may give it. Poses are done for you if you could take them yourself; the rest are yours to do in 90 seconds. A missed order counts, and breaks \u201cObey orders\u201d if it's on you.",
  ] },
  { v: "0.14", what: [
    "The farm's contracts can come as Deeds: written by the farm, ended early only by the farm (unless either side may), and if 30 days pass without a proprietor in your room, you're offered your freedom.",
    "Ask the farm to free you, from anybody's Deed or from hardcore: say why, and only the farm's proprietors read it. If they agree, you're freed the next time you're on the farm. The writer's told it ended, never why.",
    "Somebody bound by a Deed you wrote, or in hardcore with your key, in your room three minutes with no Deed answerin': you're told, once in six hours.",
    "A Deed can hold the game's settings too (gear kept on relog, back to the room, locks that can't be picked...), up to 20 clauses, with a longer note.",
  ] },
  { v: "0.13", what: [
    "Deeds: contracts that hold (/deed deeds). Write one: clauses that are the Rule book's rules (set how you want) or your own words, each with its own punishment; a length on the game server's clock (up to 30 days, or till it's released); who may end it early; and whether it needs hardcore. Offer it to somebody in the room with the Deed.",
    "Offered one, you read every line (how each rule's set, what each break brings) and sign it or turn it down. Signed, its rules and punishments are locked till it ends. The writer can always let you go; you can always ask to be let out.",
    "Both sides keep a copy. A wiped Deed gets it back the next time you share a room with the writer, with the time already served (a seal on your account remembers what you signed). Wipe that too and the writer's told: walkin' away shows.",
    "Your safeword ends a Deed, unless it holds you in hardcore (then it asks your keyholders). One till it's released offers you your freedom after 30 days without the writer in your room.",
    "On somebody's page: the Deeds bindin' them that they let you see.",
  ] },
  { v: "0.12", what: [
    "Quotas, a new group in the Rule book: who may set them, your limits, hardcore and what missin' one brings are the Rule book's own.",
    "The farm's two, your milk quota (any amount, in any unit) and your sex drone quota (uses a shift): set here, your Deed tells the farm girl, and she says how you're doin'. She takes a raise from anybody; under the farm's own number only from somebody else, never from you, and under what her staff set only from staff or your owner. Short at the farm, she tells your Deed, and it's a break.",
    "The Deed's own, counted on your Deed: orgasms (at least, or no more than), bein' used, sayin' a line, time on your knees, time in gear, time on the farm, and loads taken (your Dispensary counts those, 0.37.0 or later). Judged at your day's end, only on days you were in a room long enough (each one says how long).",
  ] },
  { v: "0.11", what: [
    "A load takes any amount, in mL, litres, ounces, cups, pints or gallons (up to what one hole takes).",
    "An addictive load: the one who takes it keeps thinkin' about whose seed it was, every so often, harder and oftener the more loads they take. The maker can write up to five lines of their own for those thoughts. Only they see them; deep in it, the room notices now and then. It wears off (half a day a load, a week at most); their safeword clears it, and they can switch it off in their Dispensary (\u201cAddictive seed can hook me\u201d). Needs the Dispensary 0.36.0.",
    "On a proprietor's Deed: their kryptonite as a punishment. The farm girl keeps the word and the clock; the Deed only asks her. Not with her, and it waits till they are (a day at most). Their safeword ends it.",
  ] },
  { v: "0.10", what: [
    "A dose punishment can hold up to four doses, each set up on its own: how strong (half, whole, double or triple), how long each lasts, and its own pick where it has one: where Fill-Out fills you out, which spot Tender makes tender, what the Statue Serum turns you to, which animal's tongue, which hole, how much more room.",
    "A load (the Seed dose): where it goes, how much, and whether it's an ovipositor's. An ovipositor's pumps a clutch of eggs into a pussy or an ass, for somebody who's said ?eggs on at the farm; the farm girl books the clutch.",
    "How it's given: once, as a time-release capsule, on an IV drip (kept in you the whole time the punishment runs, and it wears off soon after), or by an auto-injector (one now, then one every so many minutes while it runs). A drip or an injector shows under Runnin' now, and Lift takes it out.",
    "The Dispensary's own safeword takes a drip or an injector out too. Needs the Dispensary 0.35.0.",
  ] },
  { v: "0.9", what: [
    "A dose as a punishment: one of the Dispensary's (whole, half or double), given only if the one givin' it is on your Dispensary's own list of who may dose you, and only if you haven't switched that dose off there. It runs on the Dispensary's clock. Needs the Dispensary 0.34.0.",
    "Your safeword (outside hardcore) lifts the doses the Deed gave you. The game's own safeword is the Dispensary's to answer, as always.",
  ] },
  { v: "0.8", what: [
    "Curses: a slot of yours held as it is (gear, clothes, or your own hair and eyes). Taken off, it comes back; somethin' else put there is swapped back; kept just as it is, its colour and settings come back too. It can be locked (only if nothin' else has locked it), allow more than one thing, or keep the slot bare.",
    "A curse can hold only in some rooms, while somebody is there, or at certain times, and end on a date (switched off, or lifted).",
    "A new say-so, Curse you, for cursin', switchin' on and off, and liftin'. Your owner and keyholders can do it from their own Deed. Mark the slots that are never cursed: yours alone.",
    "A punishment holdin' the same slot goes first. Your safeword switches curses off outside hardcore, and the game's own safeword always does, even in hardcore.",
  ] },
  { v: "0.7", what: [
    "Punishments: made once and named. Gear put on you (taken from what you're wearin' there, just as it is, or named), locked if it says; a rule forced on you; or lines to write, with no talkin' out loud till they're written (whispers and brackets still go). Each lasts so long, or till it's lifted.",
    "Each rule says what breakin' it brings: which punishments, after how many breaks in how many minutes, and what happens when it's broken again while one's runnin' (it gets longer, starts over, or nothin' more). Every break counts, logged or not.",
    "Gear taken off goes back on, and comes off again when it's over if it wasn't on before. Somebody else's lock is left be, and somethin' fought over and over rests a minute. A rule forced on is put back as it was after.",
    "A new say-so, Punish you: who makes punishments, gives them, lifts them, and says what breakin' a rule brings. Your owner and keyholders can do it from their own Deed.",
    "Your safeword ends them: outside hardcore all of them, and in hardcore the lines and the ones that keep you from talkin'. The game's own safeword ends the gear ones too, even in hardcore.",
  ] },
  { v: "0.6", what: [
    "Social in the Rule book: greet the room (said for you, or you say it first), greet newcomers, a farewell, hello to the club, listen to my voice, your friends, blacklist and whitelist, friends hidden while blind, your nickname and profile held (yours put back after), your emoticon, who may leash you (the farm always may), your owner, lovers and subs, no activities, your difficulty, no maid's rescue, no club slave work, no GGTS, names and icons hidden, time kept, and money watched.",
    "Game settings in the Rule book: twenty of the game's own settings can be held where they're set (who may use gear on you, your arousal meter, what you miss blind and deaf, lock timers and more). Yours comes back when the rule ends. The game's safeword is never one of them.",
    "Hands off your own Rule book: while you're bound (or always), those with the say change it for you. Your limits stay yours.",
  ] },
  { v: "0.5", what: [
    "Items and locks in the Rule book, each on yourself or on others: freein' (low-difficulty things can still come off, and swappin' can be stopped too), tyin' up (or only not those more dominant than you), remotes, keys, pickin' locks, lockin', the wardrobe, and usin' only your own gear on others.",
    "Rooms in the Rule book: no makin' rooms, only these rooms, no leavin' (at all, or while somebody of a place is there), come when called (a beep with the words and their room), the room admin screen, admin while bound, hand over admin, and always carry a suitcase.",
    "No leavin' never stops you bein' moved (a leash, a kick, the game's own safeword), and closin' the tab always works.",
  ] },
  { v: "0.4", what: [
    "Senses in the Rule book: harder of hearing and harder to see (on top of what you wear), always heard and always seen (by place or by name), catch some words, hear like your animal (only farm words and your name get through), and fully blind (any blindfold, closed eyes).",
    "Body in the Rule book: kneel, held in a position (arms, legs, or all of you), forbidden poses, leave slowly, your orgasms (edged, ruined, or no resisting), secret arousal, and when you're idle (the AFK face, closed eyes, kneeling, a reply to whispers).",
    "Pose rules never fight your gear: where a restraint holds you, they leave it be. Idle only counts while you're in a room; being offline never does.",
  ] },
  { v: "0.3", what: [
    "The Rule book: BCX's and BC+'s rules in one book, starting with speech. Forbidden words, words you must say, doll talk, say at least, only set phrases, only sounds, speaking out loud, emotes, whispering, titles, swapped words, no shouting, speaking like your animal, faltering, garbled speech, whispers to you, and retype it.",
    "Each rule is on or off. When it's on it can be enforced (your message stays in your box and doesn't go) and logged (the break goes in your Ledger).",
    "When a rule holds: always, or only in public or private rooms, in rooms with a name (or never in them), while somebody of a place on your ladder is there (or isn't), while certain people are there, between two times of day, and until a date. Every rule follows the Rule book's own \"when\" unless it has its own.",
    "Your limits, rule by rule: open, limited (only those with the say-so for limited rules), or never. They're yours alone, and frozen in hardcore.",
    "Two new say-sos in Ties: who may put rules on you, and who may touch the ones you've marked limited.",
    "No OOC (at all, or while gagged), beeps you send (none, or no words in them) and beeps to you. Your owner, keyholders and the farm can always be whispered and beeped, and your safeword lifts these three even in hardcore.",
    "Your safeword, outside hardcore, takes every rule off you. The Rule book can never turn the safeword off.",
    "Every other rule leaves OOC (in brackets) alone, and a message that's only OOC always goes.",
    "Somebody else's Rule book, from their page: see it if they let you, and change it where you have the say. Every change is shown to them and kept in their Ledger.",
  ] },
  { v: "0.2", what: [
    "Ties: who you belong to, top to bottom (the farm for farm stock, your owner, keyholders, farm staff, lovers, mistresses, then the rest), and mistresses added by member number.",
    "Who may do what: each say-so goes to a place on the ladder and everybody above it. Nobody can give one a place higher than their own.",
    "Four presets: In charge, Switch, Livestock and Property. Property gives your own say away; somebody with the say gives it back, or your safeword does (outside hardcore).",
    "In hardcore your keyholders hold the say over your Deed.",
    "Somebody else's Deed: see who they belong to and who may do what, if they let you, and change what you're allowed to. Every change is shown to them and kept in their Ledger.",
    "Who reads your Ledger moved from Settings to Ties.",
  ] },
  { v: "0.1", what: [
    "The window: the main menu, the Key ring, the Ledger and Settings.",
    "One key ring and one hardcore switch for the farm's add-ons, brought over from the Dispensary with your keyholders, the keys you hold, and your hardcore if it's on.",
    "Every time counted on the server's clock.",
    "The Ledger: everything your Deed does, kept, and who may read it.",
  ] },
];

export function ChangelogScreen() {
  return (
    <div>
      {LOG.map((e) => (
        <div class="card">
          <h3>v{e.v}</h3>
          <ul>{e.what.map((w) => <li>{w}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
