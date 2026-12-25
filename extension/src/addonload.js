/* WHAT'S IN THIS FILE (addonload.js)
   ADD-ONS IN ONE CLICK (Dec 23; Laynie: "BC plus was removed from FUSAM loader, so it might be helpful to maybe build
   something that installs BC plus and the other addons as a clickable button in the farmhand companion"). FUSAM's list
   dropped BC+ on Dec 16, 2026 without givin' a reason, and the farm's contracts run on BC+. So Settings › 🧩 Add-ons and links has
   an Install button for it. (The farm's own links and the BC Client's share the page: views/getlinks.js.)
   • Curated: a fixed list here, never a web address a player (or anybody talkin' them into it) types in.
   • Each one loads from its author's own site, the same file the author's own installer loads, and only the exact copy
     checked here: its fingerprint (sha384) rides along, and the browser refuses any other file. A changed file doesn't
     load till somebody's looked at the new one and a Companion release carries its fingerprint.
   • Remembered per browser (fhc-addons, a DEVICE key in acct.js), not per account: an add-on wants to load before
     login, the way its own installer would. In the BC Client each account has its own browser storage anyway.
   • Loaded a few seconds after the page opens, and only when nothin' else has: not when its global is there, the mod
     SDK lists it, or its own installer's script tag is already on the page. Somebody who still has it from a userscript,
     or from FUSAM if it ever comes back, gets one copy.
   • Loads even with the Companion's farm part switched off (About): these are the player's own picks.
   • Takin' one out stops it loadin' next time. A page can't let go of a script it's already run, so it's gone after a
     reload.
   DOGS and Littlish Club (both Zoi's) went off FUSAM's list on Dec 15, and their author took the files down too: there's
   nothin' left to load, so they aren't offered.
   THE DEED IN BC+'S PLACE (Dec 25; Laynie: "let's swap the bc plus install for the deeds install"). The button puts
   in The Farmhand's Deed, the farm's own rules, punishments, keyholders and contracts. BC+ isn't offered here any more:
   a browser that had it from here stops loadin' it, and the page says so once (it's still on its author's own page).
   The Deed is the farm's own, so it isn't pinned to one checked copy: it's fetched fresh from the farm's repo each time
   the game opens, the very file Tampermonkey updates from, and only run if it's the Deed (its own header says so).
   GitHub serves that file as plain text, which a script tag won't run, so it goes on the page as the script's text.
*/
import { h, card, title, muted, btn, chip } from "./dom.js";
import { LS } from "./acct.js";

const W = window;
const KEY = "fhc-addons";
const WAIT_MS = 5000;   // after the page opens: an add-on's own installer waits 2 s, then its file has to come down

const modListed = (name) => { try { const s = W.bcModSdk; return !!(s && typeof s.getModsInfo === "function" && s.getModsInfo().some((m) => m && m.name === name)); } catch (e) { return false; } };
const tagged = (part) => { try { return [...W.document.querySelectorAll("script[src]")].some((s) => String(s.src).includes(part) && !s.hasAttribute("data-fhc-addon")); } catch (e) { return false; } };

const DEED_SRC = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/farmhand-deed.user.js";
export const ADDONS = [
  {
    id: "deed", name: "The Farmhand's Deed", long: "the farm's own rules and contracts", author: "B&B Farm", version: "",
    src: DEED_SRC, own: true, check: /@name\s+BnB Farm\s+\S+\s+The Farmhand's Deed/,
    site: "https://github.com/Laynie667/BnBfarms",
    what: "Rules, punishments, curses, keyholders and contracts (Deeds), all in its own window (/deed). The farm's contracts come to you as Deeds.",
    why: "It takes BC+'s place here: the farm's own, built for the farm and the club.",
    extra: "The newest copy comes from the farm's own page each time the game opens, the same file Tampermonkey would update to, so there's nothin' to keep up to date.",
    // here already? its own global, the mod SDK's list, or a copy this page is still fetchin'
    present: () => !!W.FarmhandDeed || modListed("FarmhandDeed"),
    coming: () => tagged("farmhand-deed.user.js"),
    have: () => { const d = W.FarmhandDeed; return d && typeof d.version === "string" ? d.version : ""; },
  },
];
const GONE = ["bcplus"];   // (no longer offered here: Dec 25, BC+ swapped for the Deed)
const GONE_KEY = "fhc-addons-gone";
const byId = (id) => ADDONS.find((a) => a.id === id) || null;

// what this browser wants loaded: ["deed", …]
export function addonsWanted() {
  try { const v = JSON.parse(LS.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((id) => byId(id)) : []; } catch (e) { return []; }
}
// one this browser had from here that isn't offered any more (BC+): taken off its list, and said once on the page
function sweepGone() {
  try {
    const v = JSON.parse(LS.getItem(KEY) || "[]"); if (!Array.isArray(v)) return;
    const gone = v.filter((id) => GONE.includes(id)); if (!gone.length) return;
    LS.setItem(GONE_KEY, JSON.stringify(gone)); LS.setItem(KEY, JSON.stringify(v.filter((id) => !GONE.includes(id))));
  } catch (e) { /* fine: it just isn't loaded */ }
}
export function addonsGone() { try { const v = JSON.parse(LS.getItem(GONE_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function goneSeen() { try { LS.removeItem(GONE_KEY); } catch (e) { /* fine */ } changed(); }
function setWanted(list) { try { LS.setItem(KEY, JSON.stringify([...new Set(list)])); } catch (e) { /* storage full or blocked: it loads this time, not next */ } }

// this page only: "loading" | "loaded" | "failed", for the ones this file put on the page
const st = {};
let redraw = null;
const changed = () => { try { if (redraw) redraw(); } catch (e) { /* the page will catch up next time it's drawn */ } };

// the farm's own (the Deed): fetched fresh, checked it's the Deed, and put on the page as its text
function loadOwn(a) {
  st[a.id] = "loading";
  const fail = (why) => { st[a.id] = "failed"; console.warn("[Farmhand Companion] " + a.name + " didn't load (" + why + ")"); changed(); };
  W.fetch(a.src + "?t=" + Math.floor(Date.now() / 300000), { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" })
    .then((r) => (r && r.ok ? r.text() : Promise.reject(new Error("GitHub answered " + (r ? r.status : "nothin'")))))
    .then((code) => {
      if (!a.check.test(String(code).slice(0, 800))) return fail("that wasn't the Deed's file");
      if (a.present()) { st[a.id] = "loaded"; changed(); return; }   // (somethin' else brought it while this was on its way)
      const s = W.document.createElement("script");
      s.setAttribute("data-fhc-addon", a.id);
      s.textContent = code + "\n//# sourceURL=" + a.src;
      (W.document.head || W.document.body).appendChild(s);
      if (a.present()) { st[a.id] = "loaded"; console.log("[Farmhand Companion] " + a.name + " loaded"); changed(); }
      else fail("it didn't start");
    }, (e) => fail((e && e.message) || "offline, or somethin' blockin' it"));
  return true;
}
function load(a) {
  if (st[a.id] === "loading" || st[a.id] === "loaded") return false;
  if (a.present() || a.coming()) return false;
  if (a.own) return loadOwn(a);
  const s = W.document.createElement("script");
  s.src = a.src;
  s.integrity = a.integrity;   // only the copy checked here
  s.crossOrigin = "anonymous";   // (a fingerprint check needs it; the author's site allows it)
  s.setAttribute("data-fhc-addon", a.id);
  s.onload = () => { st[a.id] = "loaded"; console.log("[Farmhand Companion] " + a.name + " loaded"); changed(); };
  s.onerror = () => { st[a.id] = "failed"; s.remove(); console.warn("[Farmhand Companion] " + a.name + " didn't load (offline, blocked, or its file has changed since it was checked)"); changed(); };
  st[a.id] = "loading";
  (W.document.head || W.document.body).appendChild(s);
  return true;
}

export function addonInstall(id) {
  const a = byId(id); if (!a) return false;
  setWanted(addonsWanted().concat(id));
  if (st[id] === "failed") delete st[id];
  load(a); changed();
  return true;
}
export function addonRemove(id) {
  setWanted(addonsWanted().filter((x) => x !== id));
  changed();
}

// on the page openin': whatever this browser wants, unless somethin' else already brought it
export function initAddonLoad() {
  sweepGone();
  const want = addonsWanted();
  if (!want.length) return;
  setTimeout(() => { for (const id of addonsWanted()) { const a = byId(id); if (a) try { load(a); } catch (e) { console.warn("[Farmhand Companion] add-on " + id + ":", e); } } }, WAIT_MS);
}

// how one stands right now, for the page and the setup check
export function addonState(id) {
  const a = byId(id); if (!a) return null;
  const want = addonsWanted().includes(id), here = a.present(), ours = st[id] === "loaded" || (here && st[id] === "loading");
  const have = here ? a.have() : "";
  let kind, text;
  if (here && ours) { kind = "good"; text = "on" + (have ? " · v" + have : ""); }
  else if (here) { kind = "good"; text = "already here" + (have ? " · v" + have : ""); }
  else if (st[id] === "loading") { kind = null; text = "loadin'…"; }
  else if (st[id] === "failed") { kind = "alert"; text = "didn't load"; }
  else if (want) { kind = null; text = "loads a few seconds after the game opens"; }
  else { kind = null; text = "not installed"; }
  return { id, want, here, ours, have, kind, text, failed: st[id] === "failed" };
}

// Settings › 🧩 Add-ons and links (the first card)
export function addonCards(ctx) {
  redraw = () => { if (ctx.setUi) ctx.setUi({}); };
  return [
    card(title("🧩 Add-ons"),
      muted("Add-ons for the farm, in one click. Remembered on this computer (in the BC Client, for this account)."),
      addonsGone().includes("bcplus") ? h("div", { class: "fhc-box", style: { padding: "8px", marginTop: "8px", color: "#e0a050" } },
        "BC+ isn't put in from here any more: The Farmhand's Deed takes its place, just below. The BC+ you had from here stops loadin' from your next reload (it's still on its author's own page, if you want it).",
        h("div", { style: { marginTop: "6px" } }, btn("Got it", () => goneSeen()))) : null,
      ADDONS.map((a) => addonRow(a))),
    muted("BC+ isn't offered here since Dec 25: the farm's own Deed does its work. Zoi's DOGS and Littlish Club came off FUSAM's list on Dec 15, and their author took the files down, so there's nothin' to load."),
  ];
}
function addonRow(a) {
  const s = addonState(a.id);
  const buttons = [];
  if (!s.here && !s.want) buttons.push(btn("Install " + a.name, () => addonInstall(a.id), true));
  if (s.failed) buttons.push(btn("Try again", () => addonInstall(a.id), true));
  if (s.want) buttons.push(btn("Take it out", () => addonRemove(a.id)));
  return h("div", { class: "fhc-box", style: { padding: "8px", marginTop: "8px" } },
    h("div", { class: "fhc-kv" }, h("b", null, a.name + " · " + a.long), chip(s.text, s.kind)),
    muted(a.what),
    muted("By " + a.author + ". " + a.why),
    muted(a.extra),
    s.failed ? h("div", { style: { margin: "4px 0", color: "#e0a050" } }, a.own ? "It didn't load: this computer couldn't reach " + new URL(a.src).host + " (offline, or somethin' blockin' it). Try again in a moment." : "It didn't load. Either this computer couldn't reach " + new URL(a.src).host + " (offline, or somethin' blockin' it), or " + a.name + "'s file has changed since the farm checked it. The farm only loads the copy it checked (v" + a.version + "); a Companion update brings a newer one once it's been looked at.") : null,
    s.here && !s.ours && !s.want ? muted("Somethin' else on this computer loaded it already (a userscript, or another loader), so you don't need this.") : null,
    s.here && s.have && a.version && s.have !== a.version ? muted("This is v" + s.have + "; the farm last checked v" + a.version + ".") : null,
    !s.want ? null : muted(s.here ? "Takin' it out stops it loadin' from your next reload." : "It loads on its own each time the game opens on this computer."),
    s.ours && !s.want ? muted("Taken out: it's gone after your next reload.") : null,
    buttons.length ? h("div", { style: { marginTop: "6px" } }, buttons) : null,
    h("div", { style: { marginTop: "4px" } }, h("a", { href: a.site, target: "_blank", rel: "noopener noreferrer", class: "fhc-muted" }, "Its page and source")));
}
