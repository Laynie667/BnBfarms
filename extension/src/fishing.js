/* WHAT'S IN THIS FILE (fishing.js)
   ?FISH: THE REEL (Dec 29: Laynie's idea, the game's own balance game, the one you get kneelin' or standin' with your
   legs bound). When the farm girl says it bites, this starts that game for the angler, at the farm's difficulty:
   keep your balance in the middle till the time's up and the reel's won. The answer goes back to the farm girl
   (bot 10z9c-fishing.js). In the middle of somethin' else (a wardrobe, another game), it says so and the farm girl
   asks for ?reel instead. Never clicked "start"? After a while it counts as lost, and you're back in the room.
*/
const W = window;
let busy = false;

export function onFishReel(m, toBot, toChat) {
  const id = String(m.id || "");
  let answered = false;
  const answer = (won, why) => { if (answered) return; answered = true; busy = false; toBot("fishReeled", { id, won: !!won, why }); };
  if (busy || typeof W.MiniGameStart !== "function" || W.CurrentScreen !== "ChatRoom" || W.CurrentCharacter) { answer(false, "busy"); return; }
  const diff = Math.max(0, Math.min(9, Math.round(Number(m.diff) || 0)));
  busy = true;
  toChat("🎣 It bites! Click to start, then keep your balance on the bank: click to lean, and stay in the middle till the time runs out.", "#5ba8c9", true);
  try {
    W.MiniGameStart("GetUp", diff, async () => {
      const won = !!W.MiniGameVictory;
      try { await W.CommonSetScreen("Online", "ChatRoom"); } catch (e) { console.warn("[Farmhand Companion] fish: back to the room:", e); }
      answer(won, "game");
    });
  } catch (e) { console.warn("[Farmhand Companion] fish:", e); answer(false, "busy"); return; }
  // never clicked start (20 s), or somethin' stuck (45 s): a lost reel, and back to the room
  const giveUp = () => {
    if (answered) return;
    if (W.CurrentScreen === "GetUp") {
      try { W.MiniGameVictory = false; W.MiniGameEnded = true; W.MiniGameEnd(); return; } catch (e) { try { W.CommonSetScreen("Online", "ChatRoom"); } catch (e2) { /* the game's own way out is still there */ } }
    }
    answer(false, "slow");
  };
  setTimeout(() => { if (!W.MiniGameStarted) giveUp(); }, 20000);
  setTimeout(giveUp, 45000);
}
