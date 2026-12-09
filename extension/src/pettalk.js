/* WHAT'S IN THIS FILE (pettalk.js)
   ANIMAL SPEECH at the top of a trainin' path (Dec 8, drones step 5 batch 2: Laynie, "do what feels right, completely").
   With their own switch on (?path sounds on, or 🎓 Training in the panel) and their path's top rank made, what they say
   in the room on the farm comes out in their animal's sounds, a word or two leakin' through: "Moo... please... mooo".
   (shared/training.js animalSpeech)

   Always left exactly as typed:
   • whispers, emotes, beeps, and anything that isn't plain room chat
   • commands and out-of-character lines: anything startin' with ( [ ? ! . / - or *
   • a line with a safeword in it, or a cry for help (red, yellow, safe, mercy, stop, help, ooc)
   • off the farm (the farm girl isn't in the room), and while they're on drone duty (the drone's own speech wins)
*/
import { animalSpeech } from "../../shared/training.js";

const W = window;
export function initPetTalk(mod, trainNow, onFarm, onShift) {
  if (!mod || typeof mod.hookFunction !== "function") return;
  mod.hookFunction("ServerSend", 10, (args, next) => {
    try {
      const d = args[1];
      if (args[0] !== "ChatRoomChat" || !d || d.Type !== "Chat" || typeof d.Content !== "string") return next(args);
      if (/^\s*[(\[?!./\-*]/.test(d.Content)) return next(args);
      const t = trainNow();
      if (!t || !t.speaks || !onFarm() || onShift()) return next(args);
      const said = animalSpeech(d.Content, t.noise || "");
      if (said && said !== d.Content) return next([args[0], Object.assign({}, d, { Content: said })]);
    } catch (e) { /* said plain, then */ }
    return next(args);
  });
}
// (for the tests: what a line would come out as)
W.__farmPetTalk = (text, noise, rnd) => animalSpeech(text, noise, rnd);
