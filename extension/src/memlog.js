// THE MEMORY LOG (Oct 15). Laynie's page kept dying ("crashed again, out of memory"), and a page that's died can't say
// what filled it. So every half minute the Companion writes down how big things are: the page's own memory, the
// game's pictures and what's on the graphics card, the drawn body's and the messes' keepings, and who's in the room.
// It keeps the last hour of it (in this browser only). After a crash, reload and type /farmmem: it shows how things
// grew, and copies the whole log so it can be pasted to whoever's looking into it.
import { drawnBodyMemory, drawnBodyPerfText, drawnBodyPerfTick, fitStoreStats, fitStoreClear, fitBackground } from "./drawnbody.js";
import { messMemory } from "./messes.js";
import { trimStats, cacheSize, leftLoaded } from "./trimpics.js";
import { VERSION } from "./version.js";
import { messDiag } from "./messes.js";
import { netText } from "./netguard.js";
import { lookSent } from "./look.js";
import { screenSkipped, screenLight, screenNapOn, screenNaps, screenNapping, screenSpecks } from "./botscreen.js";
import { allocLine } from "./allocwatch.js";
// what this page has sent of your look since it opened (look.js), and on the bot's account how much drawin' it skipped
function sentLine() {
  let t = "";
  try { const x = lookSent(); t = "Your look sent to the room: " + x.items + " single pieces, " + x.whole + " whole, " + x.merged + " changes gathered together"; } catch (e) { /* fine */ }
  try { if (screenLight()) t += " · the farm girl's screen skipped drawin' people " + screenSkipped() + " times, " + screenSpecks() + " kept a speck"; } catch (e) { /* fine */ }
  try { if (screenNapOn()) t += " · napped " + screenNaps() + " times" + (screenNapping() ? ", nappin' now" : ""); } catch (e) { /* fine */ }
  return t;
}

const W = window, KEY = "farmhand-memlog", MAX = 120;
// (Dec 29: /farmmem copied with the game window not in front, and the copy failin' later came up as a ModSDK crash
// screen) a copy that fails is fine, now or later
const copyQuiet = (t) => { try { const p = W.navigator.clipboard.writeText(t); if (p && p.catch) p.catch(() => {}); } catch (e) { /* no clipboard: fine */ } };
let log = [];
try { const v = JSON.parse(W.localStorage.getItem(KEY)); if (Array.isArray(v)) log = v.slice(-MAX); } catch (e) { log = []; }

function snap() {
  const s = { t: Date.now() };
  try { if (W.performance && W.performance.memory) s.heapMB = Math.round(W.performance.memory.usedJSHeapSize / 1e6); } catch (e) { /* not this browser */ }
  // the new game (R133 on): two picture caches, the graphics card's (people) and the screen's (the map, buttons)
  let newGame = false;
  try {
    const g = cacheSize(W.GLDrawImageCache), sc = cacheSize(W.DrawImageCache);
    if (g) { newGame = true; s.gamePics = g.n; s.madePics = g.made; s.madePicsKB = g.madeKB; s.textures = g.loaded; s.textureMB = g.mb; }
    if (sc) { newGame = true; s.scrPics = sc.n; s.scrMB = sc.mb; s.scrMade = sc.made; }
  } catch (e) { /* fine */ }
  // and every character the game has loaded (people who left should be let go), with their drawing canvases
  try {
    const cs = Array.isArray(W.Character) ? W.Character : []; let px = 0;
    for (const C of cs) for (const cv of [C && C.Canvas, C && C.CanvasBlink]) if (cv && cv.width) px += cv.width * cv.height;
    s.chars = cs.length; s.charMB = Math.round(px * 4 / 1e6); s.left = leftLoaded();
  } catch (e) { /* fine */ }
  // the old game (before R133)
  if (!newGame) try {
    const c0 = W.GLDrawImageCache, m = c0;
    if (m && typeof m.keys === "function") { s.gamePics = m.size; let d = 0, dk = 0; for (const k of m.keys()) if (typeof k === "string" && k.startsWith("data:")) { d++; dk += k.length; } s.madePics = d; s.madePicsKB = Math.round(dk / 1000); }
    const gl = W.GLDrawCanvas && W.GLDrawCanvas.GL, tc = gl && gl.textureCache;
    if (tc) { let px = 0; for (const v of tc.values()) px += (v.width || 0) * (v.height || 0); s.textures = tc.size; s.textureMB = Math.round(px * 4 / 1e6); }
  } catch (e) { /* fine */ }
  try { s.body = drawnBodyMemory(); } catch (e) { /* fine */ }
  try { const d = drawnBodyPerfTick(); if (d.n) { s.drawN = d.n; s.drawMax = d.max; } s.drawOff = d.off; } catch (e) { /* fine */ }   // (Nov 20: drawin' people, timed)
  try { s.mess = messMemory(); } catch (e) { /* fine */ }
  try { const ts = trimStats(); s.let = ts.trimmed; s.letPeople = ts.people; } catch (e) { /* fine */ }
  try { s.room = (W.ChatRoomCharacter || []).length; s.screen = W.CurrentScreen; } catch (e) { /* fine */ }
  // the page's own weight, which the number above doesn't count (Nov 7: the bot's tab climbed while that stayed flat):
  // lines in the chat log, and every element on the page
  try { const cl = W.document.getElementById("TextAreaChatLog"); if (cl) s.chat = cl.childElementCount; s.els = W.document.getElementsByTagName("*").length; } catch (e) { /* fine */ }
  return s;
}
function save() { try { W.localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) { log = log.slice(-30); } }
function tick() {
  const s = snap(), prev = log[log.length - 1];
  if (prev && s.t - prev.t > 5 * 60000) s.gap = true;   // a jump in time: the page was closed or died in between
  log.push(s); if (log.length > MAX) log = log.slice(-MAX); save();
}
const line = (s) => new Date(s.t).toTimeString().slice(0, 5) + (s.gap ? " (after a gap)" : "") +
  "  page " + (s.heapMB ?? "?") + " MB · game pictures " + (s.gamePics ?? "?") + " (" + (s.madePics ?? 0) + " ours, " + (s.madePicsKB ?? 0) + " KB) · graphics card " + (s.textureMB ?? "?") + " MB in " + (s.textures ?? "?") +
  (s.scrPics != null ? " · screen pictures " + s.scrPics + ", " + s.scrMB + " MB" + (s.scrMade ? " (" + s.scrMade + " made on the page)" : "") : "") +
  (s.chars != null ? " · " + s.chars + " characters loaded" + (s.left != null ? " (" + s.left + " who left the room)" : "") + ", " + s.charMB + " MB drawn" : "") +
  (s.letPeople ? " · " + s.letPeople + " who left let go" : "") +
  " · drawn bodies " + (s.body ? s.body.engines + ", keeping " + s.body.keptMB + " MB" : "?") +
  (s.drawN ? " · drew people " + s.drawN + " times, the slowest " + s.drawMax + " ms" : "") + (s.drawOff ? " (" + s.drawOff + " waited a frame so far)" : "") + " · messes " + (s.mess ? s.mess.pictures : "?") + " · " + (s.room ?? "?") + " in the room" + (s.let ? " · " + s.let + " old pictures let go" : "") +
  (s.chat != null ? " · chat log " + s.chat + " lines" : "") + (s.els != null ? " · " + s.els + " page elements" : "");

// and every three seconds, a quick look (the last two minutes): a page that fills up all at once, between two half-minute
// looks, still leaves its last seconds behind. /farmmem shows the last of these from the page before this one.
const FAST = "farmhand-memfast", born = Date.now();
let fast = []; try { const v = JSON.parse(W.localStorage.getItem(FAST)); if (Array.isArray(v)) fast = v.slice(-40); } catch (e) { fast = []; }
const lastPage = fast.filter((x) => x.t < born).slice(-12);
function quick() {
  const x = { t: Date.now() };
  try { if (W.performance && W.performance.memory) x.h = Math.round(W.performance.memory.usedJSHeapSize / 1e6); } catch (e) { /* fine */ }
  try {
    const a = W.GLDrawImageCache, b = W.DrawImageCache, gl = W.GLDrawCanvas && W.GLDrawCanvas.GL, tc = gl && gl.textureCache;
    if (a && a.cache instanceof Map) x.p = a.cache.size + (b && b.cache instanceof Map ? b.cache.size : 0);
    else if (tc) x.p = tc.size;
  } catch (e) { /* fine */ }
  try { x.r = (W.ChatRoomCharacter || []).length; x.s = W.CurrentScreen; } catch (e) { /* fine */ }
  try { const a = allocLine(); if (a) x.a = a; } catch (e) { /* fine */ }   // the bot tab's flight recorder (allocwatch.js)
  fast.push(x); if (fast.length > 40) fast = fast.slice(-40);
  try { W.localStorage.setItem(FAST, JSON.stringify(fast)); } catch (e) { /* fine */ }
}
const quickLine = (x) => new Date(x.t).toTimeString().slice(0, 8) + "  page " + (x.h ?? "?") + " MB · " + (x.p ?? "?") + " pictures · " + (x.r ?? "?") + " in the room · " + (x.s || "") + (x.a ? " · " + x.a : "");
// a line in your own chat log, as text (never as page code), like every other notice the Companion shows (Dec 24)
function asText(t) { const d = W.document.createElement("div"); d.style.cssText = "white-space:pre-wrap"; d.textContent = String(t); return d.outerHTML; }
export function memlogText(n) { return log.slice(-(n || 20)).map(line).join("\n"); }
export function initMemlog() {
  setTimeout(tick, 20000); setInterval(tick, 30000); setInterval(quick, 3000);
  if (typeof W.CommandCombine === "function") {
    W.CommandCombine([{ Tag: "farmmem", Description: ": the Farmhand Companion's memory log (the last hour), and copies it", Action: () => {
      tick();
      let drawing = ""; try { drawing = drawnBodyPerfText(); } catch (e) { /* fine */ }   // (Nov 20: what drawin' people takes on this browser)
      let net = ""; try { net = netText(); } catch (e) { /* fine */ }   // (Nov 21: the drops, and the busiest second sent)
      drawing = (net ? net + "\n" : "") + drawing;
      const text = "Companion v" + VERSION + "\n" + sentLine() + (drawing ? "\n" + drawing : "") + "\n" + memlogText(24) + (lastPage.length ? "\nThe last seconds of the page before this one:\n" + lastPage.map(quickLine).join("\n") : "");
      copyQuiet((drawing ? drawing + "\n" : "") + JSON.stringify(log));
      if (typeof W.ChatRoomSendLocal === "function") W.ChatRoomSendLocal(asText("Farmhand memory log (copied, paste it to Claude):\n" + text), 120000);
      else console.log(text);
    } }, { Tag: "farmfits", Description: ": the drawn body's saved fits on this computer (/farmfits clear starts them over, /farmfits bg on|off fits in the background)", Action: (args) => {
      // (Nov 23, #44: fitted pieces are saved in this browser so they're ready after a reload; this says how many, and clears them)
      const say = (t) => { if (typeof W.ChatRoomSendLocal === "function") W.ChatRoomSendLocal(asText(t), 30000); else console.log(t); };
      if (/^\s*clear\b/i.test(String(args || ""))) { fitStoreClear().then(() => say("Saved fits cleared. Everything gets fitted fresh, and saved again as it goes.")); return; }
      // (Nov 30: fittin' in the background, on or off on this computer)
      const bgm = /^\s*bg\b\s*(on|off)?/i.exec(String(args || ""));
      if (bgm) { const b = fitBackground(bgm[1] ? bgm[1].toLowerCase() === "on" : null);
        say("Fitting in the background is " + (b.on ? "on: in a chat room, somebody's last picture stays up while their new clothes are fitted, a piece at a time, so the page doesn't stand still for it." : "off: everything's fitted at once, the old way.") + " /farmfits bg " + (b.on ? "off" : "on") + " to switch it."); return; }
      const f = fitStoreStats();
      say(f.on ? "Saved fits on this computer: " + f.count + ", " + f.mb + " MB. Used " + f.taken + " since the page opened, saved " + f.kept + " new." + (f.waiting ? " " + f.waiting + " waiting to save." : "") + " /farmfits clear starts them over."
        : "Saved fits are off on this computer" + (f.why ? ": " + f.why : "") + ". The drawn body still works, it just fits everything fresh after a reload.");
    } }, { Tag: "farmmess", Description: ": where the farm's messes on you got to (for Claude)", Action: () => {
      let text = ""; try { text = messDiag(); } catch (e) { text = "couldn't check: " + e.message; }
      text = "Companion v" + VERSION + "\n" + text;
      copyQuiet(text);
      if (typeof W.ChatRoomSendLocal === "function") W.ChatRoomSendLocal(asText("Farmhand messes (copied, paste it to Claude):\n" + text), 120000); else console.log(text);
    } }]);
  }
}
