/* WHAT'S IN THIS FILE (dronescene.js)
   THE PROGRAM'S SCREEN (Dec 9, drones step 5 batch 4). Laynie liked the seven renders (scratch-previews, Dec 8) and said
   "I love it, please go ahead". A drone on shift sees its own body in uniform, in its kind's own scene, over the room's
   half of its screen:
     chore: gears turnin' over a grid floor, barns on the skyline · pony trainer: the track's lanes runnin' round it, its
     crop swingin' like a pendulum · kennel trainer: paw prints spirallin' in, the click ripplin' out, kennel bars either
     side · sex: a heart spiral in a pink bloom, USE printed faint over everything · breedin': two spirals turnin' against
     each other, strands twistin' up the sides · milkin': a slow creamy spiral, milk drippin' past, stanchions along the
     bottom · nugget: kept under a spotlight, the teleporter's gold rings turnin', a glass case with a placard sayin' not
     to tap the glass.
   Every kind has the same frame: USER: SUSPENDED and the shift clock up top; its protocols loadin' on the left (its own,
   from the farm's books); what it's doin' on the right; one word at a time fadin' in and out, never flashin'; COMPLIANCE
   fillin' along the bottom. The chat stays as it is (its own drone lines never show there anyway, drone.js).
   • ONLY ON SHIFT, ONLY ITS OWN SCREEN. Nobody else sees any of it.
   • SINKIN': the deeper it is (drone.js depthNow: the shift's length, "Sinks faster", its rank), the slower everything
     turns, the darker the edges, the stronger the words, and the deeper ones join in. The user goes SUSPENDED, then NOT
     FOUND.
   • STANDBY: somebody says its number in the room ("Unit 04", "PONY 04"): the screen dips and STANDBY comes up for a few
     seconds, the scene stopped dead. Its own keyholders and the farm's proprietors get a "Standby" out of its mouth too.
   • THE OTHER DRONES ON SHIFT (Laynie, Dec 9: "So the vr headset has the option so you can see other people with the vr
     headset, and click on them like normal. Wouldnt that be cool for the drones, so they can interact with eachother
     still, while on shift?"): every other drone on shift in the room (the farm tells it who, 11b-drones.js), smaller,
     down either side of its own body, their unit and kind over them in their own colours. A click opens them like a click
     on anybody in the room (the game's own ChatRoomFocusCharacter), and the screen steps aside while that's open.
   • STEPS ASIDE for a drone visor's own hypno (the visor maker's choice plays instead), an open dialog with somebody, any
     screen but the room's, and a peek (👁, 20 seconds, not in hardcore). Settings › 🤖 Drone duty switches it off
     (in hardcore, not till the shift's over). The safeword ends the shift, and this with it.
*/
import { keepAbove } from "./lift.js";
import { DRONE_TYPES, unitName } from "../../shared/drone.js";
import { protocolsFor, unitCalled } from "../../shared/dronepath.js";

const W = window;
const STANDBY_MS = 5000, PEEK_MS = 20000, VH = 1000;
const HUD = "Bahnschrift, 'Segoe UI', sans-serif", MONO = "Consolas, 'Cascadia Mono', monospace";
let ctx = null;   // { get(): the shift as drone.js has it (or null), s(): the farm's latest word }
const S = { el: null, bg: null, body: null, hud: null, fx: null, raf: 0, lastF: 0, lastB: 0, lastH: 0, clock: 0, lastT: 0, standbyUntil: 0, standbyBy: "",
  peekUntil: 0, cache: null, v: 1000, s: 1, kind: "", shown: false };

// ── the pure bits (tests) ──
const WORDS = {
  labour: [["WORK", "CARRY", "NEXT TASK", "OBEY", "USEFUL", "FETCH"], ["THOUGHTS NOT REQUIRED", "A TOOL ON A HOOK", "TASK"]],
  pony: [["DRILL", "AGAIN", "CORRECT IT", "HOLD THE LINE", "TROT ON"], ["A GOOD TRAINER DOES NOT THINK", "WALK ON", "WHOA"]],
  kennel: [["CLICK", "REWARD", "SIT", "STAY", "GOOD"], ["IT TRAINS. IT IS TRAINED.", "GOOD PET", "HEEL"]],
  sex: [["OPEN", "SERVE", "USE", "NEXT", "WET"], ["PLEASURE IS DUTY", "EMPTY AND EAGER", "HOLES ARE FOR FILLING"]],
  breeding: [["BREED", "PRESENT", "TAKE IT", "CARRY", "SWELL"], ["MORE", "SEED IN. HOLD IT.", "FULL IS GOOD"]],
  milking: [["MILK", "EMPTY THEM", "PRESENT", "LET DOWN", "DRIP"], ["PRODUCE", "SQUEEZE. RELEASE.", "STOCK IS FOR MILKING"]],
  nugget: [["STILL", "DISPLAY", "HOLD", "FULL", "FILL IT"], ["OBJECTS DO NOT MOVE", "ORNAMENT", "DO NOT TAP THE GLASS"]],
};
const EMPTY_WORDS = ["NOBODY HOME", "UNIT", "OBEY", "GOOD UNIT"];
// the words for a kind at a depth: its own; the deeper ones from depth 2; nobody home at the bottom
export function sceneWords(kind, depth) {
  const w = WORDS[kind] || WORDS.labour, d = depth | 0;
  return w[0].concat(d >= 2 ? w[1] : [], d >= 3 ? EMPTY_WORDS : []);
}
// how far under, 0-100: the shift's length (twice as fast sinkin' faster), never under where its rank starts it
export function compliance(st) {
  if (!st) return 0;
  if ((st.rank | 0) >= 5) return 100;
  const mins = Math.max(0, (Date.now() - (st.since || Date.now())) / 60000) * (st.deep ? 2 : 1);
  const base = Math.round(40 + 59 * (1 - Math.exp(-mins / 50)));
  return Math.max(base, [0, 0, 60, 70, 85][st.rank | 0] || 0, 40 + 15 * Math.max(0, Math.min(3, st.depth | 0)));
}
const USER = ["USER: FADING", "USER: SUSPENDED", "USER: SUSPENDED", "USER: NOT FOUND"];
export const userWord = (depth) => USER[Math.max(0, Math.min(3, depth | 0))];
const PANEL = { labour: ["TASK QUEUE", "TASKS DONE"], pony: ["LESSON", "LESSONS"], kennel: ["LESSON", "LESSONS"], sex: ["SERVICE QUEUE", "SERVED"],
  breeding: ["BREEDING", "BRED"], milking: ["DAIRY", "DONE"], nugget: ["EXHIBIT", "LOADS"] };
const clock = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m" : m + "m"; };
// the right-hand card: what it's doin' now, what it's done, the tally
export function scenePanel(st) {
  if (!st) return [];
  const p = PANEL[st.type] || PANEL.labour, out = [p[0]];
  const nug = st.type === "nugget";
  out.push(st.task ? "▸ " + st.task : nug ? "· on display" : "· waitin' at post");
  for (const d of (st.log || []).slice(-3).reverse()) out.push("✓ " + d);
  out.push("");
  if (nug) { out.push("ON DISPLAY  " + clock(Date.now() - (st.casedAt || st.since || Date.now()))); out.push("LOADS       " + (st.loads | 0)); out.push("CAPS        none"); }
  else out.push(p[1] + " THIS SHIFT  " + (st.done | 0));
  return out;
}
// somebody said its number: "Unit 04", "unit 4", "PONY 04", "#04"? (not a bare number: too easy to say by accident)
export function calledFor(text, unit, kind) {
  const t = String(text || ""), n = parseInt(String(unit || ""), 10);
  if (!Number.isFinite(n)) return false;
  if (unitCalled(t, unit)) return true;
  const word = (DRONE_TYPES[kind] || {}).word;
  return !!word && new RegExp("\\b" + word + "[\\s#-]*0*" + n + "\\b", "i").test(t);
}

// ── startin' up ──
export function initScene(c) { ctx = c; }
const st = () => { try { return ctx && ctx.get ? ctx.get() : null; } catch (e) { return null; } };
const farmS = () => { try { return (ctx && ctx.s && ctx.s()) || {}; } catch (e) { return {}; } };
const dialogOpen = () => W.CurrentCharacter != null;
const visorOn = () => !!(W.document && W.document.getElementById("fhc-visor"));
const offRoomNow = () => !!(W.CurrentScreen && W.CurrentScreen !== "ChatRoom");
// every second (drone.js tick): up, down, or out of the way
export function sceneSync() {
  const x = st();
  const want = !!(x && x.screen !== false && W.document && W.document.body);
  if (!want) { sceneOff(); return; }
  if (!S.el) build();
  if (!S.el) return;
  const hide = offRoomNow() || dialogOpen() || visorOn() || Date.now() < S.peekUntil;
  if (S.el.style.display !== (hide ? "none" : "")) S.el.style.display = hide ? "none" : "";
  S.shown = !hide;
  if (x.type !== S.kind) { S.kind = x.type; S.cache = null; colours(); }
  const pk = S.el.querySelector(".peek"); if (pk) pk.style.display = x.hard ? "none" : "";
  place();
}
export function sceneOff() {
  if (S.raf) { try { (W.cancelAnimationFrame || clearTimeout)(S.raf); } catch (e) { /* fine */ } S.raf = 0; }
  if (S.el) { try { S.el.remove(); } catch (e) { /* fine */ } }
  S.el = S.bg = S.body = S.hud = S.fx = null; S.cache = null; S.kind = ""; S.shown = false; S.standbyUntil = 0; S.peekUntil = 0; S.mateKey = "";
}
// its number, said in the room: STANDBY (and a peek's over: the number pulls it back under)
export function sceneStandby(by) {
  S.standbyUntil = Date.now() + STANDBY_MS; S.standbyBy = String(by || "").slice(0, 30); S.peekUntil = 0;
  if (S.el) { S.el.style.display = ""; S.lastH = 0; }
}
export const sceneNow = () => ({ on: !!S.el, shown: S.shown, kind: S.kind, standby: Date.now() < S.standbyUntil, by: S.standbyBy, peek: Date.now() < S.peekUntil });

function css() {
  const d = W.document; if (d.getElementById("fhc-drone-scene-css")) return;
  const s = d.createElement("style"); s.id = "fhc-drone-scene-css";
  s.textContent = "#fhc-drone-scene{position:fixed;z-index:59;overflow:hidden;background:#000;pointer-events:auto}" +
    "#fhc-drone-scene>*{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}" +
    "#fhc-drone-scene .body{filter:drop-shadow(0 0 14px var(--trim,#fff));animation:fhcDroneBreathe 9s ease-in-out infinite;transform-origin:50% 90%}" +
    "#fhc-drone-scene .scan{background:repeating-linear-gradient(to bottom,rgba(0,0,0,.18) 0,rgba(0,0,0,.18) 1px,transparent 1px,transparent 3px)}" +
    "#fhc-drone-scene .vig{transition:opacity 4s}" +
    "#fhc-drone-scene .mates>button{position:absolute;background:transparent;border:0;padding:0;cursor:pointer;pointer-events:auto;border-radius:10px}" +
    "#fhc-drone-scene .mates>button:hover{outline:1px solid var(--trim,#fff);background:rgba(255,255,255,.04)}" +
    "#fhc-drone-scene .mates>button.sync{width:auto;height:auto;font:13px " + MONO + ";color:#ddd;background:rgba(10,10,14,.75);border:1px solid rgba(255,255,255,.35);border-radius:6px;padding:1px 6px}" +
    "#fhc-drone-scene .mates>button.sync:hover{color:#fff;border-color:var(--trim,#fff)}" +
    "#fhc-drone-scene .peek{left:auto;top:auto;right:10px;bottom:10px;width:auto;height:auto;pointer-events:auto;cursor:pointer;font:12px " + MONO + ";background:rgba(10,10,14,.75);color:#ddd;border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:3px 8px}" +
    "@keyframes fhcDroneBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.006)}}";
  d.head.appendChild(s);
}
function build() {
  const d = W.document; if (!d || !d.body) return;
  css();
  const el = d.createElement("div"); el.id = "fhc-drone-scene";
  const add = (tag, cls) => { const x = d.createElement(tag); x.className = cls; el.appendChild(x); return x; };
  S.bg = add("canvas", "bg"); S.body = add("canvas", "body"); S.fx = add("canvas", "fx"); add("div", "vig"); add("div", "scan"); S.hud = add("canvas", "hud");
  const pk = add("button", "peek"); pk.type = "button"; pk.textContent = "👁 Peek"; pk.title = "See the room for 20 seconds. Your number pulls you back under.";
  pk.addEventListener("click", (e) => { e.stopPropagation(); S.peekUntil = Date.now() + PEEK_MS; sceneSync(); });
  // (the room under it can't be clicked: no walkin' about the map it can't see. The bar up top, with Clock out, is over it)
  el.addEventListener("mousedown", (e) => e.stopPropagation()); el.addEventListener("click", (e) => { if (e.target === el) e.stopPropagation(); });
  d.body.appendChild(el); S.el = el; S.clock = 0; S.lastT = 0; keepAbove(el);   // (other add-ons' windows stay on top of it: lift.js)
  const x = st(); S.kind = x ? x.type : "labour"; colours();
  place(); frame();
}
function colours() {
  if (!S.el) return;
  const T = DRONE_TYPES[S.kind] || DRONE_TYPES.labour;
  S.el.style.setProperty("--trim", T.trim);
  const v = S.el.querySelector(".vig"); if (v) v.style.background = "radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 30%," + rgba(mix(T.latex, "#000000", 0.6), 0.9) + " 100%)";
}
// over the room's half of the game (the chat stays where it is), as wide as the game's map has been dragged
function place() {
  const d = W.document, c = d.getElementById("MainCanvas"); if (!c || !S.el) return;
  let split = 1000;
  try { if (typeof W.ChatRoomMapViewIsActive === "function" && W.ChatRoomMapViewIsActive() && Number(W.ChatRoomMapViewSplitPosition) > 0) split = Math.max(500, Math.min(2000, Number(W.ChatRoomMapViewSplitPosition))); } catch (e) { /* half */ }
  const r = c.getBoundingClientRect(), w = r.width * split / 2000;
  Object.assign(S.el.style, { left: r.left + "px", top: r.top + "px", width: w + "px", height: r.height + "px" });
  const dpr = Math.min(2, W.devicePixelRatio || 1), cw = Math.max(50, Math.round(w * dpr)), ch = Math.max(50, Math.round(r.height * dpr));
  for (const cv of [S.bg, S.body, S.fx, S.hud]) if (cv && (cv.width !== cw || cv.height !== ch)) { cv.width = cw; cv.height = ch; S.cache = null; S.lastB = S.lastH = 0; }
  S.s = ch / VH; S.v = cw / S.s;
  const x = st(), vg = S.el.querySelector(".vig"); if (vg && x) vg.style.opacity = String(0.55 + 0.13 * Math.max(0, Math.min(3, x.depth | 0)));
}

// ── drawin' ──
const rgba = (hex, a) => { const n = parseInt(String(hex).slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; };
const mix = (a, b, f) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); const c = (s) => Math.round(((x >> s) & 255) * (1 - f) + ((y >> s) & 255) * f); return "#" + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); };
const ctx2 = (cv) => { try { return cv && cv.getContext ? cv.getContext("2d") : null; } catch (e) { return null; } };
const mk = (w, h) => { const c = W.document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function frame() {
  // (the wall clock, not the frame's own time: that starts near nothin' on a fresh page, and the body and the frame would
  // wait half a second to show)
  const go = () => { S.raf = 0; if (!S.el) return; try { draw(Date.now()); } catch (e) { /* the next one */ } S.raf = frame(); };
  return (S.raf = typeof W.requestAnimationFrame === "function" ? W.requestAnimationFrame(go) : setTimeout(go, 40));
}
function draw(now) {
  if (!S.shown || now - S.lastF < 40) return;   // (about 25 a second, and nothin' while it's out of the way)
  const x = st(); if (!x) return;
  const dt = S.lastT ? Math.max(0, Math.min(0.2, (now - S.lastT) / 1000)) : 0; S.lastT = now; S.lastF = now;
  const standby = Date.now() < S.standbyUntil;
  // the deeper, the slower it all turns; on STANDBY it stops dead
  if (!standby) S.clock += dt * (1 - 0.13 * Math.max(0, Math.min(3, x.depth | 0)));
  const t = S.clock + 8.6;
  drawBg(x, t);
  if (now - S.lastB >= 150) { S.lastB = now; drawBody(x); }
  drawFx(x, t, standby);
  if (now - S.lastH >= 500) { S.lastH = now; drawHud(x, t, standby); }
}
// a fresh look at the kind's colours and the canvas's size: the turnin' things drawn once, turned every frame
function cache(x) {
  const key = x.type + "|" + (S.bg && S.bg.width) + "x" + (S.bg && S.bg.height);
  if (S.cache && S.cache.key === key) return S.cache;
  const T = DRONE_TYPES[x.type] || DRONE_TYPES.labour, s = S.s, c = { key, T };
  const layer = (R, fn) => { const cv = mk(2 * R * s, 2 * R * s), g = ctx2(cv); if (g) { g.setTransform(s, 0, 0, s, R * s, R * s); fn(g); } return { cv, R }; };
  try {
    if (x.type === "labour") {
      c.gears = [[280, 16], [125, 9], [100, 8]].map(([r, n]) => layer(r * 1.15, (g) => gear(g, 0, 0, r, n, rgba(T.trim, 1), 3)));
    } else if (x.type === "kennel") {
      c.spin = layer(760, (g) => { for (let a = 0; a < 3; a++) for (const [px, py, f] of armPts(0, 0, 0, a, 3, 22, 1.5, 720)) paw(g, px, py, 5 + f * 26, rgba(T.trim, 0.08 + f * 0.24)); });
      c.bars = layer(1, () => {});   // (drawn plain: they don't turn)
    } else if (x.type === "sex") {
      c.spin = layer(880, (g) => { for (let a = 0; a < 4; a++) for (const [px, py, f] of armPts(0, 0, 0, a, 4, 26, 1.6, 840)) heart(g, px, py, 4 + f * 26, rgba(f > 0.5 ? T.trim : T.latex, 0.12 + f * 0.25)); });
      c.tile = layer(900, (g) => { g.rotate(-0.35); g.font = "700 34px " + HUD; g.fillStyle = rgba(T.trim, 0.05); for (let y = -900; y < 900; y += 90) for (let xx = -1300; xx < 1300; xx += 150) g.fillText("USE", xx + (Math.round(y / 90) % 2) * 75, y); });
    } else if (x.type === "breeding") {
      c.a = layer(740, (g) => spiral(g, 0, 0, 2, T.trim, 0.32, 0, 2.6, 710, 9));
      c.b = layer(720, (g) => spiral(g, 0, 0, 2, T.eyes, 0.22, 0, 2.2, 690, 6));
    } else if (x.type === "milking") {
      c.spin = layer(800, (g) => { for (const [w, a] of [[44, 0.05], [30, 0.07], [16, 0.1], [6, 0.14]]) spiral(g, 0, 0, 3, T.trim, a, 0, 1.8, 780, w); });
    } else if (x.type === "nugget") {
      const v = S.v; c.dots = layer(Math.max(v, VH) / 2 + 20, (g) => { for (let yy = -VH / 2; yy < VH / 2; yy += 26) for (let xx = -v / 2; xx < v / 2; xx += 26) { g.fillStyle = rgba(T.trim, 0.035); g.fillRect(xx, yy, 2, 2); } });
    }
  } catch (e) { /* drawn plain, then */ }
  return (S.cache = c);
}
const turn = (g, L, cx, cy, a) => { if (!L || !L.cv) return; g.save(); g.translate(cx, cy); g.rotate(a); try { g.drawImage(L.cv, -L.R, -L.R, 2 * L.R, 2 * L.R); } catch (e) { /* fine */ } g.restore(); };
function drawBg(x, t) {
  const g = ctx2(S.bg); if (!g) return;
  const T = DRONE_TYPES[x.type] || DRONE_TYPES.labour, s = S.s, V = S.v, CX = V / 2, c = cache(x);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S.bg.width, S.bg.height);
  g.setTransform(s, 0, 0, s, 0, 0);
  const bg = g.createRadialGradient(CX, 460, 30, CX, 460, 1000); bg.addColorStop(0, mix(T.latex, "#000000", 0.55)); bg.addColorStop(1, mix(T.latex, "#000000", 0.93));
  g.fillStyle = bg; g.fillRect(0, 0, V, VH);
  const k = x.type;
  if (k === "labour") {
    const hz = 650; g.strokeStyle = rgba(T.trim, 0.22); g.lineWidth = 1.2;
    for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(CX + i * 18, hz); g.lineTo(CX + i * 150, VH); g.stroke(); }
    for (let i = 0; i < 14; i++) { const f = (i + (t * 0.6) % 1) / 14, y = hz + Math.pow(f, 2.2) * (VH - hz); g.strokeStyle = rgba(T.trim, 0.06 + f * 0.25); g.beginPath(); g.moveTo(0, y); g.lineTo(V, y); g.stroke(); }
    if (c.gears) { g.globalAlpha = 0.16; turn(g, c.gears[0], CX, 390, t * 0.08); g.globalAlpha = 0.13; turn(g, c.gears[1], CX + 330, 170, -t * 0.08 * 280 / 125 + 0.2); g.globalAlpha = 0.11; turn(g, c.gears[2], CX - 330, 195, -t * 0.08 * 280 / 100); g.globalAlpha = 1; }
    g.strokeStyle = rgba(T.latex, 0.55); g.lineWidth = 2;
    for (const [x0, w, hgt] of [[CX - 420, 120, 130], [CX + 300, 110, 105]]) { g.beginPath(); g.moveTo(x0, hz); g.lineTo(x0, hz - hgt * 0.55); g.lineTo(x0 + w / 2, hz - hgt); g.lineTo(x0 + w, hz - hgt * 0.55); g.lineTo(x0 + w, hz); g.stroke(); }
  } else if (k === "pony") {
    for (let i = 0; i < 7; i++) { const rx = 260 + i * 75, ry = rx * 0.27; if (g.setLineDash) g.setLineDash([26, 18]); g.lineDashOffset = -t * (60 - i * 4);
      g.strokeStyle = rgba(T.trim, 0.1 + (6 - i) * 0.035); g.lineWidth = 2 + i * 0.4; g.beginPath(); g.ellipse(CX, 740, rx, ry, 0, 0, 7); g.stroke(); }
    if (g.setLineDash) g.setLineDash([]);
    for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI, px = CX + Math.cos(a) * 760, py = 740 + Math.sin(a) * 205; g.strokeStyle = rgba(T.trim, 0.18); g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 28); g.stroke(); }
    const ang = Math.sin(t * 1.15) * 0.62, px = CX, py = -40, L = 420, ex = px + Math.sin(ang) * L, ey = py + Math.cos(ang) * L;
    for (let i = 1; i <= 6; i++) { const a2 = Math.sin((t - i * 0.07) * 1.15) * 0.62; g.strokeStyle = rgba(T.trim, 0.16 / i); g.lineWidth = 5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sin(a2) * L, py + Math.cos(a2) * L); g.stroke(); }
    g.save(); g.shadowColor = rgba(T.trim, 0.9); g.shadowBlur = 22 * s; g.strokeStyle = rgba(T.trim, 0.8); g.lineWidth = 5; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
    g.translate(ex, ey); g.rotate(-ang); g.fillStyle = rgba(T.trim, 0.85); g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.lineTo(13, 46); g.lineTo(-13, 46); g.closePath(); g.fill(); g.restore();
  } else if (k === "kennel") {
    turn(g, c.spin, CX, 420, -t * 0.12);
    for (let i = 0; i < 3; i++) { const f = ((t / 2.4) + i / 3) % 1, r = 60 + f * 560; g.strokeStyle = rgba(T.trim, (1 - f) * 0.32); g.lineWidth = 3 * (1 - f) + 1; g.beginPath(); g.arc(CX, 420, r, 0, 7); g.stroke(); }
    const f0 = (t / 2.4) % 1; if (f0 < 0.5) glow(g, "~click~", CX + 160, 270 - f0 * 40, "italic 600 30px Georgia, serif", T.trim, 0.55 * (1 - f0 * 2), 14, "left");
    for (const [x0, x1] of [[20, 230], [V - 230, V - 20]]) {
      for (let xx = x0; xx <= x1; xx += 30) { g.strokeStyle = "rgba(11,20,48,0.9)"; g.lineWidth = 9; g.beginPath(); g.moveTo(xx, 145); g.lineTo(xx, VH); g.stroke(); g.strokeStyle = rgba(T.trim, 0.2); g.lineWidth = 1.5; g.beginPath(); g.moveTo(xx + 3, 145); g.lineTo(xx + 3, VH); g.stroke(); }
      g.strokeStyle = rgba(T.trim, 0.25); g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - 10, 145); g.quadraticCurveTo((x0 + x1) / 2, 70, x1 + 10, 145); g.stroke(); g.fillStyle = "rgba(11,20,48,0.9)"; g.fillRect(x0 - 10, 525, x1 - x0 + 20, 13);
    }
  } else if (k === "sex") {
    const bl = g.createRadialGradient(CX, 420, 10, CX, 420, 580); bl.addColorStop(0, rgba(T.latex, 0.35)); bl.addColorStop(1, rgba(T.latex, 0)); g.fillStyle = bl; g.fillRect(0, 0, V, VH);
    turn(g, c.spin, CX, 420, t * 0.12);
    turn(g, c.tile, CX, 500, 0);
  } else if (k === "breeding") {
    turn(g, c.a, CX, 420, t * 0.18); turn(g, c.b, CX, 420, -t * 0.14 + 1.2);
    for (const x0 of [90, V - 90]) for (let y = 130; y < 960; y += 7) {
      const ph = y * 0.018 - t * 1.6, a = Math.sin(ph), b = Math.sin(ph + Math.PI);
      g.fillStyle = rgba(T.trim, 0.25 + 0.2 * (a + 1) / 2); g.fillRect(x0 + a * 48 - 2, y, 4, 4); g.fillStyle = rgba(T.eyes, 0.2 + 0.2 * (b + 1) / 2); g.fillRect(x0 + b * 48 - 2, y, 4, 4);
    }
  } else if (k === "milking") {
    const gl = g.createRadialGradient(CX, 400, 20, CX, 400, 620); gl.addColorStop(0, "rgba(255,244,214,0.16)"); gl.addColorStop(1, "rgba(255,244,214,0)"); g.fillStyle = gl; g.fillRect(0, 0, V, VH);
    turn(g, c.spin, CX, 400, t * 0.1);
    for (let i = 0; i < 22; i++) { const sx = (i * 397) % V, sp = 70 + (i * 53) % 90, y = ((t * sp + i * 211) % (VH + 80)) - 40, len = 10 + (i % 4) * 5; g.fillStyle = rgba(T.trim, 0.12 + (i % 3) * 0.06); g.beginPath(); g.ellipse(sx, y, 3 + (i % 2), len / 2, 0, 0, 7); g.fill(); }
    for (let xx = 30; xx < V; xx += 120) { g.strokeStyle = "rgba(170,170,180,0.18)"; g.lineWidth = 4; g.beginPath(); g.moveTo(xx, VH); g.lineTo(xx, 790); g.lineTo(xx + 30, 768); g.lineTo(xx + 60, 790); g.lineTo(xx + 60, VH); g.stroke(); }
  } else if (k === "nugget") {
    turn(g, c.dots, CX, VH / 2, 0);
    const sp = g.createLinearGradient(0, 0, 0, VH); sp.addColorStop(0, "rgba(255,236,190,0.22)"); sp.addColorStop(1, "rgba(255,236,190,0.02)");
    g.fillStyle = sp; g.beginPath(); g.moveTo(CX - 60, 0); g.lineTo(CX + 60, 0); g.lineTo(CX + 300, 845); g.lineTo(CX - 300, 845); g.closePath(); g.fill();
    for (let i = 0; i < 3; i++) { const a = t * (0.35 + i * 0.12) + i * 2; g.strokeStyle = rgba(T.trim, 0.28 - i * 0.05); g.lineWidth = 3 - i * 0.6; g.beginPath(); g.ellipse(CX, 480, 330 - i * 40, Math.abs(Math.sin(a)) * 130 + 18, 0.18 * Math.cos(a), 0, 7); g.stroke(); }
    g.fillStyle = "#3a0812"; g.fillRect(CX - 225, 845, 450, 66); g.fillStyle = rgba(T.trim, 0.55); g.fillRect(CX - 225, 843, 450, 4);
  }
}
// BC draws each character on a canvas of its own, 500 wide: room over the body for tall hair and hats, the body's own
// 1000, then a bit under the feet (as the visor reads it, visor.js bodyRect)
function bodyRect(src) {
  const up = src.height > 1000 ? Math.max(0, src.height - 1150) : 0, sy = Math.max(0, up - 120);
  return { up, sx: 0, sy, sw: src.width, sh: Math.min(src.height - sy, up + 1000 - sy) };
}
function drawBody(x) {
  const g = ctx2(S.body); if (!g) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S.body.width, S.body.height);
  const P = W.Player, src = P && P.Canvas; if (!src || !src.width || !src.height) return;
  const T = DRONE_TYPES[x.type] || DRONE_TYPES.labour, s = S.s, CX = S.v / 2, R = bodyRect(src), nug = x.type === "nugget";
  const hh = VH * (nug ? 0.70 : 0.87), bottom = VH * (nug ? 0.842 : 0.985), ww = hh * R.sw / R.sh, bx = CX - ww / 2, by = bottom - hh, k = hh / R.sh;
  g.setTransform(s, 0, 0, s, 0, 0);
  const fy = by + (R.up + 145 - R.sy) * k;
  const halo = g.createRadialGradient(CX, fy, 5, CX, fy, 160); halo.addColorStop(0, rgba(T.eyes, 0.28)); halo.addColorStop(1, rgba(T.eyes, 0)); g.fillStyle = halo; g.fillRect(CX - 200, fy - 200, 400, 400);
  try { g.drawImage(src, R.sx, R.sy, R.sw, R.sh, bx, by, ww, hh); } catch (e) { /* not drawn yet */ }
  try { drawMates(g, x); } catch (e) { /* next time */ }
}

// ── the other drones on shift ──
// smaller, down either side of its own body (one a side; two a side on a room dragged wide), their unit and kind over
// them in their own colours; a click opens them like anybody in the room
const MATE_H = 330, MATE_FEET = 935;
export function mateSlots(n, V) {   // → the middle of each one's place, for up to n of them
  const per = V >= 1350 ? 2 : 1, out = [];
  for (let i = 0; i < Math.min(n, per * 2); i++) { const off = 105 + Math.floor(i / 2) * 175; out.push({ x: i % 2 ? V - off : off }); }
  return out;
}
function drawMates(g, x) {
  const room = W.ChatRoomCharacter || [];
  const list = (x.mates || []).map((m) => Object.assign({ C: room.find((c) => c && c.MemberNumber === m.mn) }, m)).filter((m) => m.C && m.C.Canvas && m.C.Canvas.width);
  const slots = mateSlots(list.length, S.v), hits = [];
  list.slice(0, slots.length).forEach((m, i) => {
    const src = m.C.Canvas, R = bodyRect(src), T = DRONE_TYPES[m.kind] || DRONE_TYPES.labour;
    const hh = MATE_H, ww = hh * R.sw / R.sh, cx = slots[i].x, bx = cx - ww / 2, by = MATE_FEET - hh;
    const halo = g.createRadialGradient(cx, MATE_FEET - 8, 4, cx, MATE_FEET - 8, 95); halo.addColorStop(0, rgba(T.trim, 0.35)); halo.addColorStop(1, rgba(T.trim, 0));
    g.fillStyle = halo; g.fillRect(cx - 100, MATE_FEET - 70, 200, 90);
    g.save(); g.globalAlpha = 0.9; try { g.drawImage(src, R.sx, R.sy, R.sw, R.sh, bx, by, ww, hh); } catch (e) { /* not drawn yet */ } g.restore();
    const synced = !!(x.rt && x.rt.sync && x.rt.sync.with === m.mn);
    const label = (m.bond ? "♥ " : "") + unitName(m.unit).toUpperCase() + " · " + T.label.replace(/ drone$/i, "").toUpperCase();
    spaced(g, label, cx, by + 4, "600 " + fitPx(g, label, 13, 1.5, 190) + "px " + HUD, T.trim, 0.9, 1.5, "center", 6 * S.s);
    if (synced) spaced(g, "SYNCED", cx, by + 24, "700 12px " + HUD, T.eyes, 0.9, 3, "center", 6 * S.s);
    else if (m.bond) spaced(g, "BONDED", cx, by + 24, "600 11px " + HUD, T.trim, 0.6, 3, "center");
    hits.push({ mn: m.mn, unit: m.unit, x: bx, y: by - 12, w: ww, h: hh + 12, label, name: String(m.C.Nickname || m.C.Name || ""), sync: !synced && m.kind !== "nugget" && x.type !== "nugget" });
  });
  mateButtons(hits);
}
// a see-through button over each, in the page's own pixels (only rebuilt when somethin' moves)
function mateButtons(hits) {
  if (!S.el) return;
  let box = S.el.querySelector(".mates");
  if (!box) { box = W.document.createElement("div"); box.className = "mates"; S.el.insertBefore(box, S.el.querySelector(".peek")); }
  const k = S.s / Math.min(2, W.devicePixelRatio || 1);
  const key = hits.map((h) => h.mn + "@" + Math.round(h.x * k) + "," + Math.round(h.y * k) + "," + Math.round(h.w * k) + (h.sync ? "s" : "")).join("|");
  if (key === S.mateKey) return;
  S.mateKey = key; box.textContent = "";
  for (const h of hits) {
    const b = W.document.createElement("button"); b.type = "button"; b.dataset.mn = String(h.mn);
    b.title = h.label + (h.name ? " · " + h.name : "") + ". Click to see them, like anybody in the room.";
    Object.assign(b.style, { left: Math.round(h.x * k) + "px", top: Math.round(h.y * k) + "px", width: Math.round(h.w * k) + "px", height: Math.round(h.h * k) + "px" });
    b.addEventListener("click", (e) => { e.stopPropagation(); openMate(h.mn); });
    box.appendChild(b);
    // (routines batch 2) ⇄: ask it to sync, five minutes side by side and in step (the farm asks it back if it's at the keyboard)
    if (h.sync && ctx && ctx.send) {
      const s = W.document.createElement("button"); s.type = "button"; s.className = "sync"; s.textContent = "⇄"; s.dataset.unit = String(h.unit);
      s.title = "Sync with " + unitName(h.unit) + ": five minutes side by side and in step. If it's at the keyboard, it has to ask you back.";
      Object.assign(s.style, { left: Math.round((h.x + h.w) * k - 6) + "px", top: Math.round(h.y * k - 4) + "px" });
      s.addEventListener("click", (e) => { e.stopPropagation(); try { ctx.send("drone sync " + h.unit); } catch (err) { /* fine */ } });
      box.appendChild(s);
    }
  }
}
// the game's own: the same as clickin' them in the room (the screen steps aside while that's open, sceneSync)
function openMate(mn) {
  const C = (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn); if (!C) return;
  try { if (typeof W.ChatRoomFocusCharacter === "function") W.ChatRoomFocusCharacter(C); else if (typeof W.CharacterSetCurrent === "function") W.CharacterSetCurrent(C); }
  catch (e) { console.warn("[Farmhand Companion] drone screen, openin' a drone:", e); }
  sceneSync();
}
function drawFx(x, t, standby) {
  const g = ctx2(S.fx); if (!g) return;
  const T = DRONE_TYPES[x.type] || DRONE_TYPES.labour, s = S.s, V = S.v, CX = V / 2, d = Math.max(0, Math.min(3, x.depth | 0));
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S.fx.width, S.fx.height);
  g.setTransform(s, 0, 0, s, 0, 0);
  if (x.type === "nugget") {
    const glass = x.display !== "jar";   // (the jar's its own glass, on its body)
    if (glass) {
      const x0 = CX - 205, x1 = CX + 205, y0 = 45, y1 = 843;   // (between the protocols and the exhibit card)
      g.fillStyle = "rgba(200,230,255,0.045)"; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
      for (const [o, w, a] of [[-120, 70, 0.07], [40, 26, 0.06], [260, 110, 0.04]]) { g.fillStyle = "rgba(255,255,255," + a + ")"; g.beginPath(); g.moveTo(x0 + o, y0); g.lineTo(x0 + o + w, y0); g.lineTo(x0 + o + w + 420, y1); g.lineTo(x0 + o + 420, y1); g.closePath(); g.fill(); }
      g.restore();
      g.strokeStyle = rgba(T.trim, 0.65); g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = rgba(T.trim, 0.8); g.fillRect(x0 - 12, y0 - 15, x1 - x0 + 24, 15);
    }
    g.fillStyle = "rgba(20,10,8,0.92)"; g.fillRect(CX - 205, 856, 410, 48); g.strokeStyle = rgba(T.trim, 0.7); g.lineWidth = 1.5; g.strokeRect(CX - 205, 856, 410, 48);
    glow(g, "EXHIBIT · " + unitName(x.unit).toUpperCase() + " · BREEDING NUGGET", CX, 876, "600 14px " + HUD, T.trim, 0.95, 0, "center");
    glow(g, "kept full · please do not tap the glass", CX, 895, "italic 14px Georgia, serif", "#f3e2c0", 0.8, 0, "center");
  }
  // the one word on screen at a time: up and gone over 2.4 s, never a flash. Stronger the deeper it is.
  if (!standby) {
    const words = sceneWords(x.type, d), per = 2.4, i = Math.floor(t / per) % words.length, f = (t % per) / per, a = Math.sin(f * Math.PI) * (0.36 + 0.1 * d);
    const w = words[i], long = w.length > 12;
    if (d > 0 || i % 2 === 0) spaced(g, w, CX, 545, "700 " + (long ? 42 : 70) + "px " + HUD, mix(T.trim, "#ffffff", 0.55), a, long ? 4 : 10, "center", 26 * s);
  }
  // (routines batch 2) rebootin', out of order, an order to do, plugged in at the charger
  const rt = x.rt || {};
  if (rt.mode === "reboot") {
    g.fillStyle = "rgba(0,0,0,0.82)"; g.fillRect(0, 0, V, VH);
    g.fillStyle = rgba(T.eyes, 0.04); for (let y = 0; y < VH; y += 5) g.fillRect(0, y, V, 2);
    spaced(g, "REBOOTING", CX, 470, "700 " + (V < 800 ? 58 : 78) + "px " + HUD, "#ffffff", 0.9, 14, "center", 22 * s);
    const bw = Math.min(520, V - 120), bx = CX - bw / 2;
    g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 2; g.strokeRect(bx, 510, bw, 22);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(bx + 4, 514, (bw - 8) * (rt.frac || 0), 14);
    spaced(g, "PROTOCOL FAULT · FIRST PERSON PURGED · " + Math.max(0, Math.ceil((rt.left || 0) / 1000)) + "s", CX, 566, "600 14px " + MONO, "#dddddd", 0.75, 2, "center");
    return;
  }
  if (rt.mode === "ooo") {
    g.fillStyle = "rgba(20,12,0,0.78)"; g.fillRect(0, 0, V, VH);
    const sw = Math.min(560, V - 80), sx = CX - sw / 2;
    g.fillStyle = "rgba(240,180,40,0.92)"; g.fillRect(sx, 400, sw, 150);
    g.fillStyle = "rgba(20,12,0,0.95)"; for (let i = 0; i < sw; i += 40) { g.beginPath(); g.moveTo(sx + i, 400); g.lineTo(sx + i + 20, 400); g.lineTo(sx + i, 420); g.closePath(); g.fill(); }
    spaced(g, "OUT OF ORDER", CX, 490, "800 " + (V < 800 ? 44 : 58) + "px " + HUD, "#1a1000", 0.95, 6, "center");
    spaced(g, "PLEASE DO NOT USE", CX, 530, "700 16px " + MONO, "#1a1000", 0.85, 4, "center");
    const mins = Math.max(1, Math.ceil((rt.left || 0) / 60000));
    spaced(g, (rt.by ? "SIGN HUNG BY " + String(rt.by).toUpperCase() + " · " : "") + mins + " MIN TO REPAIR", CX, 590, "600 14px " + MONO, "#f0b428", 0.8, 2, "center");
    return;
  }
  if (rt.order && !standby) {
    const o = rt.order, left = Math.max(0, Math.ceil(o.left / 1000));
    g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, 380, V, 220);
    spaced(g, "ORDER", CX, 420, "600 16px " + HUD, T.trim, 0.85, 6, "center");
    spaced(g, String(o.o).toUpperCase(), CX, 500, "700 " + (V < 800 ? 60 : 80) + "px " + HUD, o.done ? T.trim : T.eyes, 0.95, 16, "center", 24 * s);
    spaced(g, (o.done ? "EXECUTED · ACKNOWLEDGE" : "COMPLY · " + left + "s") + (o.by ? " · " + String(o.by).toUpperCase() : ""), CX, 548, "600 15px " + MONO, T.trim, 0.8, 2, "center");
  }
  if (rt.mode === "charge" && !standby) {
    const p = Math.max(0, Math.min(100, rt.charge | 0)), w = 220, bx = CX - w / 2, by2 = 760;
    g.strokeStyle = rgba(T.trim, 0.8); g.lineWidth = 3; g.strokeRect(bx, by2, w, 44); g.fillStyle = rgba(T.trim, 0.8); g.fillRect(bx + w, by2 + 13, 8, 18);
    const pulse = 0.55 + 0.3 * Math.sin(Date.now() / 1000 * Math.PI);
    g.fillStyle = rgba(T.trim, pulse); g.fillRect(bx + 5, by2 + 5, (w - 10) * p / 100, 34);
    spaced(g, "CHARGING · " + p + "%", CX, by2 - 14, "700 16px " + HUD, T.trim, 0.9, 4, "center", 8 * s);
  }
  // STANDBY: the screen dips (a soft wobble as it goes, never a strobe), the scene stops dead, the word holds
  if (standby) {
    const left = (S.standbyUntil - Date.now()) / STANDBY_MS, env = Math.max(0, Math.min(1, (1 - left) * 6, left * 3));
    const dip = 1 - 0.22 * Math.max(0, Math.sin((1 - left) * STANDBY_MS / 1000 * Math.PI * 2.2)) * Math.max(0, 1 - (1 - left) * 4);
    g.fillStyle = "rgba(0,0,0," + (0.58 * env) + ")"; g.fillRect(0, 0, V, VH);
    g.fillStyle = rgba(T.eyes, 0.05 * env); for (let y = 0; y < VH; y += 6) g.fillRect(0, y, V, 2);
    const pulse = (0.8 + 0.2 * Math.sin(t * 0 + Date.now() / 1000 * Math.PI * 1.6)) * dip;
    spaced(g, "STANDBY", CX, 500, "700 86px " + HUD, T.eyes, env * pulse, 18, "center", 30 * s);
    spaced(g, unitName(x.unit).toUpperCase() + " · HOLD STILL", CX, 552, "600 20px " + HUD, T.trim, env * 0.85, 4, "center");
    if (S.standbyBy) spaced(g, "CALLED BY " + S.standbyBy.toUpperCase(), CX, 588, "600 15px " + MONO, T.trim, env * 0.6, 2, "center");
  }
}
function drawHud(x, t, standby) {
  const g = ctx2(S.hud); if (!g) return;
  const T = DRONE_TYPES[x.type] || DRONE_TYPES.labour, s = S.s, V = S.v, d = Math.max(0, Math.min(3, x.depth | 0));
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S.hud.width, S.hud.height);
  g.setTransform(s, 0, 0, s, 0, 0);
  g.strokeStyle = rgba(T.trim, 0.55); g.lineWidth = 2;
  for (const [cx, cy, sx, sy] of [[18, 18, 1, 1], [V - 18, 18, -1, 1], [18, VH - 18, 1, -1], [V - 18, VH - 18, -1, -1]]) { g.beginPath(); g.moveTo(cx, cy + sy * 46); g.lineTo(cx, cy); g.lineTo(cx + sx * 46, cy); g.stroke(); }
  // who it is now (the farm girl's bar sits over the middle of the top: this sits under it)
  spaced(g, "B&B FARM · DRONE PROGRAM", 36, 70, "600 13px " + HUD, T.trim, 0.75, 3);
  spaced(g, unitName(x.unit).toUpperCase() + " · " + T.label.toUpperCase(), 36, 104, "700 " + (V < 800 ? 22 : 28) + "px " + HUD, mix(T.trim, "#ffffff", 0.35), 0.95, 2, "left", 12 * s);
  if (x.rankName) spaced(g, String(x.rankName).toUpperCase(), 36, 128, "600 13px " + HUD, T.eyes, 0.8, 3);
  const rt = x.rt || {};
  let ty = 150;
  if (rt.star) { spaced(g, "★ UNIT OF THE SHIFT", 36, ty, "700 13px " + HUD, "#f2c84b", 0.95, 3, "left", 8 * s); ty += 20; }
  if (rt.sync) spaced(g, "⇄ SYNCED · " + unitName(rt.sync.unit).toUpperCase() + (rt.sync.lead ? " · LEAD" : " · FOLLOW"), 36, ty, "600 13px " + HUD, T.eyes, 0.9, 3);
  const right = V - 36;
  spaced(g, standby ? "USER: STANDBY" : userWord(d), right, 70, "600 14px " + HUD, T.eyes, 0.85, 3, "right", 8 * s);
  const sh = Math.max(0, Math.floor((Date.now() - (x.since || Date.now())) / 1000)), hh = String(Math.floor(sh / 3600)).padStart(2, "0"), mm = String(Math.floor(sh / 60) % 60).padStart(2, "0"), ss = String(sh % 60).padStart(2, "0");
  spaced(g, "SHIFT " + hh + ":" + mm + ":" + ss, right, 94, "600 15px " + MONO, T.trim, 0.7, 1, "right");
  spaced(g, "DEPTH", right - 112, 118, "600 13px " + HUD, T.trim, 0.7, 2, "right");
  const lit = d + 1 + ((x.rank | 0) >= 5 ? 1 : 0);
  for (let i = 0; i < 5; i++) { g.fillStyle = rgba(T.trim, i < lit ? 0.8 : 0.18); g.fillRect(right - 96 + i * 20, 107, 14, 12); }
  // its battery (routines batch 2): red at 20 and under, a bolt on the charger
  const pw = Math.max(0, Math.min(100, rt.charge == null ? 100 : rt.charge | 0)), low = pw <= 20;
  spaced(g, "POWER" + (rt.charging ? " ⚡" : ""), right - 112, 144, "600 13px " + HUD, low ? "#ff5a4a" : T.trim, 0.7, 2, "right");
  g.strokeStyle = rgba(low ? "#ff5a4a" : T.trim, 0.7); g.lineWidth = 1.5; g.strokeRect(right - 96, 133, 94, 12); g.fillStyle = rgba(low ? "#ff5a4a" : T.trim, 0.75); g.fillRect(right - 94, 135, 90 * pw / 100, 8);
  // the left: its protocols, as the farm has them (or loadin', till the farm says)
  const fp = farmS().dronePath, own = fp && fp.kind === x.type && Array.isArray(fp.protos) ? fp.protos : null;
  const list = own || protocolsFor(x.type).map((p) => ({ say: p.say, v: null, id: p.id }));
  let y = 190 + (rt.star && rt.sync ? 14 : 0); spaced(g, "PROTOCOLS", 36, y, "700 14px " + HUD, T.trim, 0.85, 3); y += 10;
  const step = list.length > 14 ? 24 : list.length > 11 ? 26 : 30;
  for (const p of list.slice(0, 18)) {   // (sixteen at most since routines batch 3: a pony or kennel trainer's seven of its own, and nine for every drone)
    y += step;
    const v = p.v == null ? Math.min(79, 22 + d * 17 + ((p.say.length * 7) % 13)) : Math.max(0, Math.min(100, p.v | 0));
    const done = v >= 80, hot = standby && /standby/i.test(p.say);
    const name = "▸ " + String(p.say).toUpperCase();
    spaced(g, name, 36, y, "600 " + fitPx(g, name, 14, 1.5, 162) + "px " + HUD, hot ? T.eyes : done ? T.trim : mix(T.trim, "#ffffff", 0.3), hot ? 1 : done ? 0.6 : 0.95, 1.5);
    g.fillStyle = rgba(T.trim, 0.14); g.fillRect(36, y + 7, 200, 3); g.fillStyle = rgba(hot ? T.eyes : T.trim, done ? 0.45 : 0.9); g.fillRect(36, y + 7, 2 * v, 3);
    spaced(g, done ? "LOADED" : v + "%", 246, y, "600 14px " + MONO, T.trim, done ? 0.5 : 0.95, 0, "right");
  }
  // the right: what it's doin' (left out on a narrow room: it'd sit on the body)
  if (V >= 860) {
    const lines = scenePanel(x), px = V - 286; let py = 190;
    g.fillStyle = rgba(mix(T.latex, "#000000", 0.7), 0.55); g.fillRect(px - 16, py - 26, 266, 24 + 30 * lines.length); g.strokeStyle = rgba(T.trim, 0.35); g.lineWidth = 1; g.strokeRect(px - 16, py - 26, 266, 24 + 30 * lines.length);
    spaced(g, lines[0], px, py, "700 14px " + HUD, T.trim, 0.9, 3);
    for (const line of lines.slice(1)) { py += 30; if (!line) continue; spaced(g, line.length > 26 ? line.slice(0, 25) + "…" : line, px, py, "600 13px " + MONO, line.startsWith("▸") ? mix(T.trim, "#ffffff", 0.5) : T.trim, line.startsWith("·") ? 0.55 : 0.88, 0); }
  }
  // the bottom: how far under
  const comp = compliance(x), bx = 36, by = VH - 46, bw = V - 72;
  spaced(g, "COMPLIANCE", bx, by - 10, "700 13px " + HUD, T.trim, 0.8, 3); spaced(g, comp + "%", bx + bw, by - 10, "600 14px " + MONO, T.trim, 0.9, 0, "right");
  g.fillStyle = rgba(T.trim, 0.12); g.fillRect(bx, by, bw, 6);
  g.save(); g.shadowColor = rgba(T.trim, 0.9); g.shadowBlur = 10 * s; g.fillStyle = rgba(T.trim, 0.85); g.fillRect(bx, by, bw * comp / 100, 6); g.restore();
  for (let i = 1; i < 20; i++) { g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(bx + bw * i / 20, by, 2, 6); }
}

// ── little shapes (as in the preview Laynie saw) ──
function paw(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.35, s * 0.55, s * 0.45, 0, 0, 7); g.fill();
  for (const [dx, dy] of [[-0.62, -0.3], [-0.22, -0.62], [0.22, -0.62], [0.62, -0.3]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, s * 0.2, s * 0.26, dx * 0.6, 0, 7); g.fill(); } }
function heart(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s * 1.0, x, y - s * 0.45);
  g.bezierCurveTo(x + s * 0.45, y - s * 1.0, x + s * 1.1, y - s * 0.35, x, y + s * 0.35); g.fill(); }
function gear(g, x, y, r, teeth, col, w) { g.save(); g.translate(x, y); g.beginPath();
  for (let i = 0; i < teeth * 2; i++) { const a0 = i / (teeth * 2) * Math.PI * 2, a1 = (i + 1) / (teeth * 2) * Math.PI * 2, rr = i % 2 ? r : r * 1.12;
    g.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); g.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr); }
  g.closePath(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.32, 0, 7); g.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32); g.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); g.stroke(); }
  g.restore(); }
function armPts(cx, cy, rot, arm, arms, n, turns, grow) { const out = [];
  for (let i = 1; i <= n; i++) { const f = i / n, th = f * turns * Math.PI * 2, r = 14 + Math.pow(f, 1.35) * grow, a = th + rot + arm * Math.PI * 2 / arms; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, f]); }
  return out; }
function spiral(g, cx, cy, arms, col, alpha, rot, turns, grow, width) {
  for (let a = 0; a < arms; a++) { const pts = armPts(cx, cy, rot, a, arms, 260, turns, grow);
    for (let i = 1; i < pts.length; i++) { g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]);
      g.strokeStyle = rgba(col, alpha * Math.min(1, pts[i][2] * 2.2)); g.lineWidth = width * (0.25 + pts[i][2]); g.stroke(); } } }
// the biggest size (px, down to 10) a spaced-out line fits in a width ("PRESENT THE UDDERS" beside its percentage)
function fitPx(g, txt, px, gap, maxW) {
  for (let s = px; s > 10; s--) { g.save(); g.font = "600 " + s + "px " + HUD; let w = 0; for (const ch of txt) w += g.measureText(ch).width + gap; g.restore(); if (w - gap <= maxW) return s; }
  return 10;
}
function glow(g, txt, x, y, font, col, alpha, blur, align) { g.save(); g.font = font; g.textAlign = align || "left"; g.textBaseline = "alphabetic";
  g.shadowColor = rgba(col, Math.min(1, alpha + 0.2)); g.shadowBlur = blur; g.fillStyle = rgba(col, alpha); g.fillText(txt, x, y); g.restore(); }
function spaced(g, txt, x, y, font, col, alpha, gap, align, blur) { g.save(); g.font = font; let w = 0; for (const ch of txt) w += g.measureText(ch).width + gap; w -= gap;
  let px = align === "center" ? x - w / 2 : align === "right" ? x - w : x; g.shadowColor = rgba(col, alpha); g.shadowBlur = blur || 0; g.fillStyle = rgba(col, Math.max(0, alpha));
  for (const ch of txt) { g.fillText(ch, px, y); px += g.measureText(ch).width + gap; } g.restore(); }

if (typeof W !== "undefined" && W.__FARMHAND_TEST__) W.__droneScene = { S, sceneSync, sceneOff, sceneStandby, sceneNow, sceneWords, compliance, scenePanel, calledFor, userWord, mateSlots, draw: (t) => { S.shown = true; S.lastF = S.lastB = S.lastH = 0; draw(t || 1e6); } };
