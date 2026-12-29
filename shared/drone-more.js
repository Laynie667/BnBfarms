/* WHAT'S IN THIS FILE (shared/drone-more.js)
   MORE OF THE DRONES' OWN LINES (Dec 9, step 5 batch 4). Laynie: "make sure the drones lines dont repeat themselves too
   much. Variety is the spice of life, after all." The pools said the most (idle talk at every depth, back at its post,
   the hourly report, free use, an inspection's calls, the count, the troughs, the sex drone's service, the nugget's case
   and jar) get the most. shared/drone.js adds these onto its own pools (droneMore), and picks so nothin' comes round
   again till most of the rest have been said (freshPick).

   The format, so there's nothin' to escape:
     == kind key            the pool (kind: _ for every drone, or labour, pony, kennel, sex, breeding, milking, nugget)
     == kind idle 2         an idle pool at depth 0-3 (_ idle is mixed into every kind's own: nothin' in it needs a body)
     one line per line      the same %-names as the drone's own lines: %n their name, %u the unit, %t whoever it's with,
                            %k a number, %z a place or a spot, %c a cue or a protocol, %a an animal, %m an amount
   Drones are "it", never "I". No round brackets: hypno add-ons skip anything after one. */
export const MORE_TEXT_A = `
== _ idle 0
The visor hums, and somewhere under it %n almost says somethin'. The hum gets louder, and the somethin' goes away.
"%u is—" A pause, like it's checkin' a word it isn't sure it's allowed. "%u is online."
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
