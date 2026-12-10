/* WHAT'S IN THIS FILE (shared/drone-more7.js)
   The drones' lines for daisy chains (Dec 10: bot 11o-drone-chain.js; my pitch "a breedin' drone breeds the nugget
   while a sex drone services the breeder", Laynie: "sure"). Same format as shared/drone-more.js. Every chain.* key is
   MIXED: a drone's own kind's lines and every drone's together (a nugget only its own).
     chain.head                    the front one, waitin' (%t the one right behind it, %k how many in the chain)
     chain.join                    goin' to its place (%t the one in front of it, %k how many)
     chain.<breed|mouth|ride|milk>.on/beat/done   the one givin' (%t the one it's givin' to; milk.done %m how much)
     chain.<breed|mouth|ride|milk>.took           the one it's done to, as it starts (%t the one givin')
     chain.take.beat               the one bein' had, along the way (%t the one givin')
     chain.mid                     a drone in the middle (%t the one in front, %c the one behind)
     chain.come, chain.denied      the one bein' had, at the end (%t the other one)
     chain.after                   comin' apart (%k how many)
     chain.ring                    the front one closin' it into a ring (%t the last one)
     chain.lost, chain.fizzle      somebody walked off (%t who), not enough came
   Drones are "it", and nothin' out of a drone's mouth says I, me or my. No round brackets. A nugget's lines never
   have it standin', kneelin' or walkin' anywhere. */
export const MORE_TEXT_G = `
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
