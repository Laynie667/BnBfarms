/* WHAT'S IN THIS FILE (safeword.ts)
   THE SAFEWORD. The game's own safeword (revert or release) always frees your body: the Deed never stands in its way.
   Outside hardcore, it's written in your Ledger, and any say over your own Deed you'd given away comes back to you
   (perms.ts giveBack: the Property preset, or a say-so somebody took off you). In hardcore it doesn't end hardcore:
   your keyholders are asked to let you out (ring.ts askOut), the way the Dispensary always has. /deed safeword does
   the same. Outside hardcore it also puts back the add-on settings a keyholder changed (addonsets.ts).
*/
import { me, type Mod } from "./game";
import { add } from "./ledger";
import { note } from "./text";
import { hardOn, askOut } from "./ring";
import { giveBack } from "./perms";
import { liftForSafeword } from "./rules/engine";
import { punSafeword } from "./rules/punish";
import { curseSafeword } from "./rules/curse";
import { dealsSafeword } from "./deeds";
import { ordersSafeword, locksSafeword } from "./orders";
import { notesSafeword } from "./notes";
import { namesSafeword } from "./names";
import { diceSafeword } from "./dice";
import { brandSafeword } from "./brand";
import { shiftSafeword } from "./shifts";
import { setsSafeword } from "./addonsets";
import { denySafeword } from "./denial";

export function safeword(from: "game" | "deed"): void {
  // outside hardcore every Deed on you ends first (its rules go back as they were), then punishments, then the rules
  const deals = hardOn() ? [] : dealsSafeword();
  if (deals.length) note("🕊️ Safeword: " + (deals.length === 1 ? "your Deed " + deals[0] + " is" : "your Deeds " + deals.join(", ") + " are") + " over. The writer's told.");
  if (denySafeword()) note("🕊️ Safeword: your denial's switched off. You may come.");
  if (ordersSafeword()) note("🕊️ Safeword: the order you'd been given is dropped.");
  if (notesSafeword()) note("🕊️ Safeword: you stop readin' that note out.");
  if (diceSafeword()) note("🕊️ Safeword: the dice stop.");
  if (namesSafeword()) note("🕊️ Safeword: you may use everybody's own names again (the names you were given stay, as names).");
  shiftSafeword();
  const ended = punSafeword(hardOn(), from);
  if (ended.length) note("🕊️ Safeword: " + (ended.length === 1 ? "your punishment's" : "your punishments are") + " over (" + ended.join(", ") + ").");
  const cursed = curseSafeword(hardOn(), from);
  if (cursed) note("🕊️ Safeword: " + (cursed === 1 ? "your curse is" : "your " + cursed + " curses are") + " switched off" + (hardOn() ? ". Your keyholders can switch them back on." : "."));
  if (hardOn()) {
    const freed = liftForSafeword(true);
    if (freed.length) note("🕊️ Safeword: you may talk again. Off: " + freed.join(", ") + ". Your keyholders can put them back.");
    add(me(), "safe", from === "game" ? "used the game's safeword: your body's free, and hardcore asks your keyholders" : "said the safeword in the Deed: hardcore asks your keyholders");
    askOut();
    return;
  }
  if (brandSafeword(false)) note("🕊️ Safeword: the brand's off you (and its welds).");
  const back = giveBack(), lifted = liftForSafeword(false), sets = setsSafeword();
  if (lifted.length) note("🕊️ Safeword: every rule's off you (" + lifted.join(", ") + ").");
  if (sets.length) note("🕊️ Safeword: the settings your keyholders changed are back as they were (" + sets.join("; ") + ").");
  if (locksSafeword()) note("🕊️ Safeword: the asylum's let you go, and your keys are back (where an order of your Deed's put them).");
  add(me(), "safe", (from === "game" ? "used the game's safeword" : "said the safeword in the Deed") + (back ? ": your say over your own Deed came back to you" : ""), true);
  if (back) note("🕊️ Safeword: your say over your own Deed is back with you. Your keyholders and owner can see that in your Ledger.");
  else if (from === "deed") note("🕊️ Nothin' in your Deed holds you just now. The game's own safeword frees your body any time.");
}
export function initSafeword(mod: Mod): void {
  for (const f of ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"]) {
    try { mod.hookFunction(f, 0, (args, next) => { const r = next(args); try { safeword("game"); } catch (e) { /* fine */ } return r; }); } catch (e) { /* an older game */ }
  }
}
