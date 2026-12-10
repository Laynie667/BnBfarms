/* WHAT'S IN THIS FILE (shared/drone-more4.js)
   The drones' lines for every drone's routines and for drones with drones (Dec 9, drone routines batch 2: bot
   11j-drone-routines.js and 11k-drone-pairs.js, the Companion's droneroutine.js and droneidle.js). Laynie OK'd the list
   ("most of that looks great"), and for the drone-on-drone ones, "with batch 2". Same format as shared/drone-more.js; these
   keys mix the kind's own with every drone's (shared/drone.js MIXED), except a nugget's, which are only its own.
     order.<kneel|attention|rise>.auto   its body obeys an order before it's thought about it (%t who gave it)
     order.unprog, order.ack             the program hasn't got it yet (%c the order); the program acknowledges for it
     insp.auto.<acknowledge|kneel|count> its program answers the three new protocols in an inspection
     reboot.start/again/done             a slip, out loud: REBOOTING
     ooo.on/idle/off                     the OUT OF ORDER sign
     charge.go/start/beat/done           to the charger, plugged in (%k its charge), full
     board.top                           the Unit of the shift
     sync.ask/on/beat/off                two drones in step (%t the other one)
     hand.brief/ack/give/take            the handover (%t the other one)
     senior.go/wait/collect/pass/fault   a senior's rounds (%t the other one, %k a count)
     bond.ask/made/broken/reboot         bonded pairs; duet.bond, the pair of them stood together
     heat.near                           a desperate drone close by stirs it up
     relief.*                            a sex drone sees to a needy drone (go/start/done/denied/lost: the sex drone;
                                         wait/taken/got/left: the one it sees to)
     dd.*                                a breedin' drone breeds a drone (go/mount/beat/done/refused/lost: the breedin'
                                         drone; wait/taken/bred/filled: the one it breeds; dd.case.*: a nugget in its case)
   Drones are "it", and nothin' out of a drone's mouth says I, me or my. No round brackets. */
export const MORE_TEXT_D = `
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
