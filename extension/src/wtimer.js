/* WHAT'S IN THIS FILE (wtimer.js)
   TIMERS THAT KEEP GOIN' IN A HIDDEN TAB (Dec 8, for the drones: "AFK toggles"). A browser slows a hidden tab's own
   timers to once a second, then once a minute; a timer kept in a little worker isn't slowed like that (the farm girl's
   own tab has done this since October: bot 07-send.js). wLater / wEvery / wClear work like setTimeout / setInterval /
   clearTimeout, and fall back to those where there's no worker.

   pumpHidden(): what the game itself only does while it's drawin' (and a hidden tab draws nothin'): finish a step on
   the map, tell the room where you are now, and send anything waitin' in the game's own queue. The drones call it
   while they're on shift, so a drone whose tab is tucked away still walks its rounds.
*/
const W = window;
let worker = null, seq = 0, tried = false;
const jobs = new Map();
function start() {
  if (tried) return worker; tried = true;
  try {
    if (typeof W.Worker !== "function" || typeof W.Blob !== "function" || !W.URL || typeof W.URL.createObjectURL !== "function") return null;
    const src = "const T={};onmessage=function(e){var d=e.data;if(d&&d.clear){clearTimeout(T[d.clear]);clearInterval(T[d.clear]);delete T[d.clear];return;}" +
      "if(d&&d.set){T[d.set]=(d.every?setInterval:setTimeout)(function(){if(!d.every)delete T[d.set];postMessage(d.set);},d.ms);}};";
    const w = new W.Worker(W.URL.createObjectURL(new W.Blob([src], { type: "application/javascript" })));
    w.onmessage = (e) => { const j = jobs.get(e.data); if (!j) return; if (!j.every) jobs.delete(e.data); try { j.fn(); } catch (err) { console.warn("[Farmhand Companion] timer:", err); } };
    worker = w;
  } catch (e) { worker = null; }
  return worker;
}
export function wLater(fn, ms) {
  const w = start(); if (!w) return { t: setTimeout(fn, ms) };
  const id = ++seq; jobs.set(id, { fn, every: false }); w.postMessage({ set: id, ms: Math.max(0, ms | 0), every: false });
  return { id };
}
export function wEvery(fn, ms) {
  const w = start(); if (!w) return { i: setInterval(fn, ms) };
  const id = ++seq; jobs.set(id, { fn, every: true }); w.postMessage({ set: id, ms: Math.max(1, ms | 0), every: true });
  return { id };
}
export function wClear(h) {
  if (!h) return;
  if (h.t) clearTimeout(h.t);
  if (h.i) clearInterval(h.i);
  if (h.id) { jobs.delete(h.id); try { if (worker) worker.postMessage({ clear: h.id }); } catch (e) { /* fine */ } }
}
export function pumpHidden() {
  try {
    if (!W.document || !W.document.hidden || W.CurrentScreen !== "ChatRoom") return false;
    if (W.ChatRoomMapViewMovement && typeof W.ChatRoomMapViewMovementProcess === "function") W.ChatRoomMapViewMovementProcess();
    if (typeof W.ChatRoomMapViewUpdatePlayerSync === "function") W.ChatRoomMapViewUpdatePlayerSync();
    if (typeof W.ServerSendQueueProcess === "function") W.ServerSendQueueProcess();
    return true;
  } catch (e) { return false; }
}
