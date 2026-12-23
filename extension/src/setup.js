/* WHAT'S IN THIS FILE (setup.js)
   THE SETUP CHECK (Dec 2; Laynie: "setup check, yes", after her friend in Belgium couldn't hear a film). One list of
   what, on this player's own end, could stop the farm workin' for them: an old script, the game's sound off, a browser
   holdin' a film's sound back, visor switches off, LSCG not set for the trance, ECHS. Each line says how to put it right.
   • Shown on Settings › 🩺 Setup check. A proprietor can ask for it from afar (?setup <who>, 17b-updates.js): the
     Companion sends back this list and nothin' else, and the player is told who looked. Never the diagnostic logs:
     those are Laynie's alone, 221397.
   • Only read here: nothin' in this file changes a setting, ours or anybody else's.
*/
import { updateState } from "./update.js";
import { visorReadyOn, autoplayWord, READY_PREFS, filmMuted, FILM_VOL_DEFAULT } from "./visor.js";
import { lscgTodo } from "./trance.js";
import { drawnBodyOn } from "./drawnbody.js";
import { prefLocked, HARD_PREFS } from "./hardlock.js";
import { addonState } from "./addonload.js";

const W = window;
// the visor switches the ready switch turns on, as a player reads them
const READY_WORDS = { noVisor: "farm visors", noTrance: "the trance look", noAfter: "visor afterimages", noEyes: "spiral eyes", noVisorEmotes: "visor lines in the room", tranceSound: "trance sounds" };
const modOn = (name) => { try { const s = W.bcModSdk; return !!(s && typeof s.getModsInfo === "function" && s.getModsInfo().some((m) => m && m.name === name)); } catch (e) { return false; } };

// [{ s: "ok" | "warn" | "info", t: the line, fix?: { label, url } }]
export function setupLines(prefs) {
  const P = prefs || {}, out = [], add = (s, t, fix) => out.push(fix ? { s, t, fix } : { s, t });
  // the scripts
  const u = updateState();
  for (const sc of u.installed) {
    const b = u.behind.find((x) => x.file === sc.file);
    if (b) add("warn", sc.label + " " + sc.have + ": " + b.now + " is out. Update it, then reload the game.", { label: "Update " + sc.label, url: b.url });
    else if (u.latest) add("ok", sc.label + " " + sc.have + ", the newest.");
    else add("info", sc.label + " " + sc.have + " (GitHub not checked yet" + (u.err ? ": " + u.err : "") + ").");
  }
  if (!u.installed.some((x) => /dispensary/.test(x.file))) add("info", "No Farmhand's Dispensary in this browser: doses, potions and shots off the farm need it.");
  // BC+ (FUSAM's list dropped it Dec 16): the farm's contracts run on it, and Settings › 🧩 Add-ons and links puts it in (Dec 23)
  const bcp = addonState("bcplus");
  if (bcp && bcp.here) add("ok", "BC+" + (bcp.have ? " " + bcp.have : "") + " is loaded.");
  else if (bcp && bcp.failed) add("warn", "BC+ didn't load: Settings › 🧩 Add-ons and links says why, and can try again.");
  else if (bcp && bcp.want) add("info", "BC+ loads a few seconds after the game opens (Settings › 🧩 Add-ons and links).");
  else add("info", "No BC+ here: the farm's contracts run on it. FUSAM doesn't list it any more; Settings › 🧩 Add-ons and links puts it in with one click.");
  // sound
  const a = W.Player && W.Player.AudioSettings, vol = a && Number.isFinite(Number(a.Volume)) ? Math.round(Number(a.Volume) * 100) : null;
  if (vol === 0) add("warn", "The game's sound is off (the game's Preferences › Audio): a visor's trance sounds and bell follow it, so you won't hear them. Films have their own loudness.");
  else if (vol != null) add("ok", "The game's sound is at " + vol + "%.");
  // films
  const ap = autoplayWord();
  if (ap) add("warn", ap);
  else if (ap === "") add("ok", "Your browser lets a film's sound start on its own.");
  else add("info", "If a film ever starts silent with its 🔊 glowin', one click on it lets the sound in.");
  if (filmMuted()) add("warn", "Films are muted for you: the 🔊 on a theater visor, or 🎬 Ready for visors and films, unmutes them.");
  const fv = P.filmVol == null ? FILM_VOL_DEFAULT : Number(P.filmVol);
  if (fv < 30) add("warn", "Films play at " + fv + "%: raise it on Settings › Gear and marks.");
  // visor switches
  const off = Object.keys(READY_PREFS).filter((k) => !!P[k] !== READY_PREFS[k]);
  const held = off.filter((k) => prefLocked(k)), loose = off.filter((k) => !prefLocked(k));
  if (loose.length) add("warn", "Off for you: " + loose.map((k) => READY_WORDS[k] || k).join(", ") + ". Settings › Gear and marks: 🎬 Ready for visors and films turns them all on.");
  else if (!held.length) add("ok", "Visors and films: all their switches are on" + (visorReadyOn() ? " (🎬 Ready for visors and films)." : "."));
  if (held.length) add("info", "Held as they are while you're in hardcore: " + held.map((k) => (HARD_PREFS[k] || [READY_WORDS[k] || k])[0]).join(", ") + ".");
  // the trance: LSCG, then ECHS
  let t = { ok: true, text: "" }; try { t = lscgTodo(); } catch (e) { /* fine */ }
  if (/No LSCG here/.test(t.text)) add("info", "No LSCG: the farm runs its own trance for you. With LSCG, the farm's trance is LSCG's own.");
  else if (t.ok) add("ok", "LSCG is set for the farm's trance.");
  else add("warn", "LSCG: " + t.text);
  if (modOn("ECHS")) add("info", "ECHS is here: if the farm girl can't hypnotize you, check ECHS's hypnosis is on and she isn't Blocked on its Access tab. It only ever tells her you aren't open to it.");
  // the drawn body
  let db = null; try { db = drawnBodyOn(); } catch (e) { /* not loaded */ }
  if (db === false) add("info", "Your drawn body is off (Settings › Body and look), so the farm shows the game's own body for you.");
  else if (db) add("ok", "Your drawn body is on.");
  return out;
}
// the same, as plain text lines for sendin' (no links)
export const setupText = (prefs) => setupLines(prefs).map((l) => (l.s === "ok" ? "✔ " : l.s === "warn" ? "⚠ " : "• ") + l.t);
export const setupCounts = (lines) => ({ warn: lines.filter((l) => l.s === "warn").length, ok: lines.filter((l) => l.s === "ok").length });
