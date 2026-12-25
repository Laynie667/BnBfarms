/* WHAT'S IN THIS FILE (update.js)
   A NEWER ONE'S OUT (Dec 2; Laynie: "update nudge, yes"). Tampermonkey looks for new versions about once a day, so a fix
   can take a day to reach somebody (her friend in Belgium waited on the film sound fix like that). Every few hours the
   Companion reads dist/versions.json on GitHub, the newest of each script, which the build writes, and if the Companion
   or the Dispensary in this browser is older, it says so once for each new version, with a click that hands the new one
   straight to Tampermonkey. The farm girl already told an old Companion on the farm (07-send.js); this works anywhere,
   for the Dispensary too, and within hours.
   • Nothin' is sent anywhere: it's one read of a public file, no cookies, no page named. On the bot's own account the
     bot looks after its own scripts (17b-updates.js), so this keeps quiet there.
*/
import { VERSION } from "./version.js";
import { LS } from "./acct.js";

const W = window;
export const DIST = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/";
export const VERSIONS_URL = DIST + "versions.json";
const EVERY_MS = 6 * 3600000, FIRST_MS = 45000, TOLD_KEY = "fhc-update-told";
const U = { latest: null, at: 0, err: "", timer: 0, first: 0, say: null };

// a.b.c newer than x.y.z?
export function newer(a, b) {
  const p = String(a || "").split(".").map(Number), q = String(b || "").split(".").map(Number);
  if (p.length !== 3 || q.length !== 3 || p.some((n) => !Number.isFinite(n)) || q.some((n) => !Number.isFinite(n))) return false;
  for (let i = 0; i < 3; i++) { if (p[i] !== q[i]) return p[i] > q[i]; }
  return false;
}
// the farm's scripts in this browser, and the version each is
export function installed() {
  const out = [{ file: "farmhand-companion.user.js", label: "Farmhand Companion", have: VERSION }];
  try { const d = W.FarmhandDispensary; if (d && typeof d.version === "string") out.push({ file: "farmhand-dispensary.user.js", label: "Farmhand's Dispensary", have: d.version }); } catch (e) { /* not here */ }
  // (the Deed: only a copy Tampermonkey keeps; one the Companion loads is fetched fresh every time, addonload.js)
  try { const d = W.FarmhandDeed; if (d && typeof d.version === "string" && !W.document.querySelector("script[data-fhc-addon=deed]")) out.push({ file: "farmhand-deed.user.js", label: "Farmhand's Deed", have: d.version }); } catch (e) { /* not here */ }
  return out;
}
// what's behind, by what GitHub says is newest (nothin' till it's been read)
export function behind() {
  if (!U.latest) return [];
  return installed().filter((s) => newer(U.latest[s.file], s.have)).map((s) => Object.assign({ now: U.latest[s.file], url: DIST + s.file }, s));
}
export const updateState = () => ({ latest: U.latest, at: U.at, err: U.err, behind: behind(), installed: installed() });

// one read of the versions file
export async function checkUpdates() {
  try {
    const r = await W.fetch(VERSIONS_URL + "?t=" + Math.floor(Date.now() / 600000), { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r || !r.ok) throw new Error("GitHub answered " + (r ? r.status : "nothin'"));
    const j = await r.json();
    if (!j || typeof j !== "object") throw new Error("not a list of versions");
    U.latest = j; U.at = Date.now(); U.err = "";
  } catch (e) { U.err = String((e && e.message) || e); }
  return behind();
}
// said once for each new version of each script (on every account in this browser that logs in: each its own)
function told() { try { return JSON.parse(LS.getItem(TOLD_KEY) || "{}") || {}; } catch (e) { return {}; } }
function tell(list) {
  if (!U.say || !list.length) return;
  const t = told(), fresh = list.filter((b) => t[b.file] !== b.now);
  if (!fresh.length) return;
  for (const b of fresh) t[b.file] = b.now;
  try { LS.setItem(TOLD_KEY, JSON.stringify(t)); } catch (e) { /* only the remembering */ }
  try { U.say(fresh); } catch (e) { /* fine */ }
}
async function round() { tell(await checkUpdates()); }
// a chat line of its own, with a click for each: Tampermonkey opens its update page for the file
export function nudgeLine(list) {
  const d = W.document.createElement("div");
  d.style.cssText = "color:#c9a35b;white-space:pre-wrap;margin:0.25em 0";
  d.appendChild(W.document.createTextNode("🌾 A newer one's out: "));
  list.forEach((b, i) => {
    if (i) d.appendChild(W.document.createTextNode(", "));
    const a = W.document.createElement("a");
    a.href = b.url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = b.label + " " + b.now;
    d.appendChild(a);
    d.appendChild(W.document.createTextNode(" (you have " + b.have + ")"));
  });
  d.appendChild(W.document.createTextNode(". Click it, press Update on Tampermonkey's page, then reload the game."));
  return d;
}
// start lookin': a little after the game's up, then every few hours
export function startUpdates(say) {
  U.say = say;
  if (U.timer) return;
  U.first = setTimeout(round, FIRST_MS);
  U.timer = setInterval(round, EVERY_MS);
}
if (W.__FARMHAND_TEST__) W.__farmUpdates = { round, U };   // (for the tests)
export function stopUpdates() { clearTimeout(U.first); clearInterval(U.timer); U.timer = 0; U.say = null; }
