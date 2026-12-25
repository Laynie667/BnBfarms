/* WHAT'S IN THIS FILE (shared/drone-more6.js)
   The drones' lines for the sex, breedin', milkin' and nugget drones' routines, and the dairy chain (Dec 10, drone
   routines batch 4: bot 11n-drone-dairy.js; Laynie: "yes please. do it quickly please"). Same format as
   shared/drone-more.js. Each kind's own, and the few every drone can say under _.
     bottles.go/pick/shelve (chore)        milk bottles from the stanchion to the dairy shelf (%k how many)
     quota.met/beg/set (sex)               its quota (%k: the number, or "2 of 5"; beg: %t who's passin')
     quota.met/set (nugget, breedin')      a nugget's uses and a breedin' drone's covers count too (Dec 25)
     bench.on/off, stall.go/in/out (sex)   the use bench, a glory stall shift (%k "2 of 5")
     use.thanks, use.clean (sex)           its protocols at work after a use
     heat.call (breedin')                  in heat, called out (%k how far along)
     check.belly/empty (breedin')          the hourly checkup (%m what it's holdin', %k what took)
     handle.go/lead/mount/done/refused/lost (breedin')   leadin' a stud to stock (%t the stud, %c the stock)
     pump.go/on/beat/done/dry/lost/late (milkin')   the pump on the hour (%m how much; late: %k the minute)
     bottle.done, yield.top (milkin')      a bottle labelled (%k its number, %m how much); top of the week's board
     visit.open/close, visit.thank, tap.react/many, placard.new (nugget)   (%t the visitor, %k the taps or the words)
     milked.start/seed/done (every drone)  bein' milked by a milkin' drone, the dairy chain (%t the milker)
     insp.auto.<thanks|cleanup|position|holdit|inheat|thanksire|strip|pump|moo|placard|visitor|full>
   Drones are "it", and nothin' out of a drone's mouth says I, me or my. No round brackets. A nugget's lines never
   have it standin', kneelin' or walkin' anywhere. */
export const MORE_TEXT_F = `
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
