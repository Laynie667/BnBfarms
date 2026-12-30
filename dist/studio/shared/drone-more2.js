/* WHAT'S IN THIS FILE (shared/drone-more2.js)
   More of the drones' own lines, part two (Dec 9, step 5 batch 4): the trainers (pony, kennel, the milkin' drone's
   lessons), the dairy's own work, and the breedin' drone. Same format as shared/drone-more.js. A trainer's miss is words
   only: a swat comes as its own correction, and only when the pupil's switched corrections on. */
export const MORE_TEXT_B = `
== pony on
The visor lights orange across %n's face, and their hand closes round a crop that wasn't there a moment ago. "%u. Trainer online. Bring the ponies."
%n's chin comes up, sharp, as the program takes hold. "%u reportin'. The track is open."
"%u: pony trainer program loaded." %n taps the crop once against their boot. Somethin' about how they stand isn't theirs any more.

== pony idle 0
%u clicks its tongue twice at nothin', the way you'd call a pony, then looks confused about it.
"Walk on—" The mask stops itself. "%u is ready to train."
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
"Good b— good pet. %u is ready." The visor smooths it over.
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
