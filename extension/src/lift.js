/* WHAT'S IN THIS FILE (lift.js)
   OTHER ADD-ONS' WINDOWS STAY ON TOP (Dec 25, Laynie: Freya's Better Maps "has a setting to hide map room chats, and
   brings up a floating chat window, but ... with the visors videos, the floating chat gets hidden behind the video").
   The farm's screens over the room (the visor, the drone program's screen, a doze) sit just above the game's room and no
   higher, so the game's own pop-ups, toasts and menus come over them. And while one's up, any other add-on's little
   window floatin' over it (a chat, a menu, a dialog) is lifted above it, and put back how it was once the screen's gone.
   Never lifted: anythin' of the farm's, the game's canvas and its room layer, see-through layers that only pass clicks
   through, and anythin' as big as the room itself (that's a layer, not a window).
*/
const W = window;
export const ROOM_Z = 60;   // (above the game's room layer, 10; under its reconnect screen, 80, and toasts, 100)
const watched = new Set(), lifted = new Map();   // element → its own z-index before
let timer = 0;

const ours = (e) => !!(e.id && /^(fhc-|farmhand-)/.test(e.id)) || !!(e.closest && e.closest("[id^='fhc-'],[id^='farmhand-']"));
const area = (r) => Math.max(0, r.width) * Math.max(0, r.height);
function overlap(a, b) { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? w * h : 0; }
const zOf = (cs) => { const z = parseInt(cs.zIndex, 10); return Number.isFinite(z) ? z : 0; };
const clear = (bg) => !bg || bg === "transparent" || /rgba\([^)]*,\s*0\)$/.test(bg);

// the other add-ons' windows floatin' over this screen, that it covers
export function coveredBy(el) {
  const d = W.document; if (!el || !el.isConnected || !d || !d.body) return [];
  const R = el.getBoundingClientRect(), RA = area(R); if (RA < 100) return [];
  const myZ = zOf(W.getComputedStyle(el)), out = [];
  for (const e of d.querySelectorAll("body > *, body > * > *, body > * > * > *")) {
    if (e === el || ours(e) || e.id === "MainCanvas" || e.id === "chat-room-wrapper" || e.id === "chat-room-content" || /^(SCRIPT|STYLE|LINK|META|CANVAS)$/.test(e.tagName)) continue;
    const r = e.getBoundingClientRect(), a = area(r);
    if (a < 900) continue;   // (smaller than a button: not a window)
    const o = overlap(r, R); if (o < a * 0.3 || o > RA * 0.85) continue;   // (barely over it, or as big as the room: a layer)
    const cs = W.getComputedStyle(e);
    if (!/^(fixed|absolute)$/.test(cs.position) || cs.display === "none" || cs.visibility === "hidden" || (cs.opacity !== "" && Number(cs.opacity) < 0.05)) continue;
    if (cs.pointerEvents === "none" && clear(cs.backgroundColor)) continue;   // (a see-through layer)
    if (zOf(cs) <= myZ) out.push(e);
  }
  return out;
}
function sweep() {
  for (const el of [...watched]) {
    if (!el.isConnected) { watched.delete(el); continue; }
    if (W.getComputedStyle(el).display === "none") continue;
    const z = zOf(W.getComputedStyle(el)) + 1;
    for (const e of coveredBy(el)) { if (!lifted.has(e)) lifted.set(e, e.style.zIndex || ""); e.style.zIndex = String(z); }
  }
  if (!watched.size) {
    for (const [e, z] of lifted) { try { e.style.zIndex = z; } catch (er) { /* fine */ } }
    lifted.clear(); clearInterval(timer); timer = 0;
  }
}
// keep other add-ons' windows above this screen while it's up (it's let go of by itself once it's taken away)
export function keepAbove(el) {
  if (!el) return;
  watched.add(el);
  try { sweep(); } catch (e) { /* fine */ }
  if (!timer) timer = setInterval(() => { try { sweep(); } catch (e) { /* fine */ } }, 1500);
}
export const liftState = { watched, lifted, sweep };
