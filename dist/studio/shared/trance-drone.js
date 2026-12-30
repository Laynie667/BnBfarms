/* WHAT'S IN THIS FILE (shared/trance-drone.js)
   THE DRONE SET IN THE TRANCE LIBRARY (Dec 9, drones step 5 batch 4). From the plan Laynie OK'd: "A drone set in the
   trance library: a "program loading" induction, "clearing the user" deepeners, protocol suggestions per kind, and a
   "shift end, restoring user" wake. The farm runs one at the post on a quiet stretch of a shift, and the visor's drone
   subroutine uses them too. You can edit them in the studio's trance editor like the rest."

   • Every block here is "for: drone" (any kind of drone) or "for: drone-<kind>" (drone-pony, drone-milking…): nobody but
     a drone on shift ever gets one, and a drone's own sessions use nothin' else (droneBlocks).
   • A quiet stretch (the Conditioning add-on, asked by the farm: 11h-drone-path.js) runs "Drone Quiet Stretch": the
     program loads, the user's cleared (Clearing the User for Fun, Clearing the User Deeper for Deep and No human left),
     every unit's suggestion and its own kind's, then the program resumes and it goes back to work a little further down.
   • "Drone Shift End" ends with Restoring the User: for a herd leader, owner or proprietor to run by name near a shift's
     end (?hyp <who> session drone shift end). ?hyp on a drone on shift runs the drone set, Drone Quiet Stretch if no
     session's named.
   • A drone visor (visor.js) runs Drone Quiet Stretch while its wearer's on shift, in place of its own sessions.
   • Fill-ins as the rest of the library, and {unit} ("Unit 04") and {kind} ("pony trainer drone").
   • If the studio's library Laynie pushed has no drone blocks of its own, these are used (droneBlocks).
*/
import { parseLibrary } from "./trance-script.js";

export const DRONE_TRANCE = `# ── the drone set (Dec 9): only ever for a drone on shift ──

=== induction: Program Loading
for: drone
pace: 30-40s
pick: 5
beats: alpha 10 → theta 6 over 3m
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
beats: theta → delta 3.5 over 4m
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

// is a block one of the drones'? ("for: drone" or "for: drone-<kind>")
export const isDroneBlock = (b) => !!(b && b.labels && Array.isArray(b.labels.for) && b.labels.for.some((f) => f === "drone" || /^drone-/.test(f)));
let OWN = null;
// a drone's blocks: the library's own, or this set if the library has none (one pushed from the studio before Dec 9)
export function droneBlocks(blocks) {
  const mine = (Array.isArray(blocks) ? blocks : []).filter((b) => !b.bad && isDroneBlock(b));
  if (mine.some((b) => b.kind !== "session")) return mine;
  return (OWN = OWN || parseLibrary(DRONE_TRANCE).blocks.filter((b) => !b.bad));
}
export const droneSpecies = (kind) => "drone-" + String(kind || "labour");
