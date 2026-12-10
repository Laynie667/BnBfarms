/* WHAT'S IN THIS FILE (shared/drone-more5.js)
   The drones' lines for the chore drone's and the trainers' routines (Dec 9, drone routines batch 3: bot
   11l-drone-chores.js and 11m-drone-stable.js; Laynie OK'd the list, then "start the next batch"). Same format as
   shared/drone-more.js. These keys are each kind's own (a chore drone's, a pony trainer's, a kennel trainer's), and
   the few every drone can say are under _.
     muck.go/after/start/scrub/done        muckin' out (%c what's on the floor, %z where; after: %t the sex drone)
     clothes.go/fold/give/done             clothes back after a trap (%t who, %c what they had on)
     restock.go/empties, restock.jar.go/jar  jars to a drone that bottles (%t it, %k how many), full ones to a
                                           nugget's pump (%t the nugget, %k the jars' numbers)
     restock.got (every drone)             a crate of jars arrives (%t the chore drone, %k how many it has)
     case.jar.brought, case.polished       a nugget's: a jar at its pump, its glass polished (%t the chore drone)
     polish.go/start/beat/done             the nugget's glass (%t the nugget)
     furn.go/down/beat/up/done             a footrest (%t whose)
     table.go/down/beat/up                 a table (%t whose)
     order.furniture.auto                  "Unit 04, footrest" and its body does it
     insp.auto.<furniture|polish|tidy|lead|tack|praise|heel|stay|leash>   the new protocols, answered by the program
     seed.spill, use.spill (every drone)  no clean jar: the load on the floor (%t whose, %m how much)
     tack.bit/bridle/harness/none/done     a pony tacked up (%t, %a the animal word)
     laps.go/start/mark/slow/time/best/led a timed lap (%k: the marker, or the time)
     turnout.go/untack/done                ponies back to the stalls (%k how many)
     walk.go/clip/lead/at/sniff/pull/home/done, walk.pasture/pond/barn/track   walkies (%z the place)
     supper.call/eat/miss/done             supper at the bowls (%k how many, %t who)
     lockup.go/in/none/done                the kennels (%k minutes, or how many)
   Drones are "it", and nothin' out of a drone's mouth says I, me or my. No round brackets. A nugget's lines never
   have it standin', kneelin' or walkin' anywhere. */
export const MORE_TEXT_E = `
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
