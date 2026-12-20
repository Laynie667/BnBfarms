/* WHAT'S IN THIS FILE (clientpage.js)
   THE COMPANION ON THE BC CLIENT'S FARM PAGE (Dec 20; Laynie, Dec 19: "build in some of the logic and such for the
   dispensary and the farmhand companion into the launcher"). In the BC Client, her desktop client for the game, the
   Companion hands the client a short look at you on the farm, the switches you'd flip in ⚙ Settings, and the farm's
   notices as desktop alerts while you're lookin' at another account. It all goes through the doors the panel uses:
   a farm switch is the very command you'd type (the farm girl still says no in hardcore), and your own switches go
   through the panel's setter (frozen in hardcore, same as in the panel).
   NEVER handed over: the record, the staff log, /farmmem and the rest of the diagnostics, staff and proprietor
   business. In a plain browser none of this runs (there's no client to hand it to).
*/
import { SWITCH_INFO } from "./views/livestock.js";
import { HARD_PREFS, hardNow, prefLocked, LOCKED_NOTE } from "./hardlock.js";
import { tranceStatus } from "./trance.js";
import { droneNow } from "./drone.js";
import { DRONE_TYPES } from "../../shared/drone.js";
import { wornVisor } from "./visor.js";

const W = window;
const ID = "FarmhandCompanion";
const agent = () => { try { const A = W.__bccAgent; return A && typeof A.provide === "function" ? A : null; } catch (e) { return null; } };

// how long till then, in plain words
function till(t) {
  const m = Math.round((t - Date.now()) / 60000);
  if (!(m > 0)) return "any minute";
  if (m < 60) return m + " min";
  if (m < 48 * 60) return Math.round(m / 6) / 10 + " h";
  return Math.round(m / 144) / 10 + " days";
}
const ml = (n) => (n >= 1000 ? Math.round(n / 100) / 10 + " L" : Math.round(n || 0) + " ml");
const of = (a, b) => ml(a) + (b ? " of " + ml(b) : "");

// your own switches the client may show: the ones hardcore freezes, plus farm notices in chat (never "off": switchin'
// the Companion off is done in the game, where it can be switched back on)
const PREFS = [
  ["gear", "rehello"], ["marks", ""], ["ink", "ink"], ["strip", "rehello"], ["shape", "rehello"], ["stir", "rehello"],
  ["noFace", "rehello"], ["noLead", "rehello"], ["noSlow", "rehello"], ["noTrance", "rehello"], ["brandOff", "brand"],
];

export function initClientPage(d) {
  // d: { s() -> the farm's latest word on you, prefs(), setPref(k, v), ask(cmd), api, onBooks() }
  const A = agent(); if (!A) return null;
  const s = () => d.s() || {};

  function state() {
    const S = s(), now = Date.now(), cards = [];
    if (!S.onBooks) {
      cards.push({ title: "🌾 The farm", rows: [["On the books", "not yet", "warn"]], note: "Once the farm girl has you on her books, your farm shows here." });
      return { badge: "not on the books", cards };
    }
    const me = [];
    if (S.tier || S.species) me.push(["You", [S.tier, S.species].filter(Boolean).join(" ")]);
    if (S.herdLeader) me.push(["Herd", S.herdLeader + "'s"]);
    if (S.contract) me.push(["Contract", S.contract.title ? S.contract.title + (S.contract.until ? ", " + till(S.contract.until) + " left" : ", for good") : (S.contract.until ? till(S.contract.until) + " left" : "for good")]);
    me.push(["Ribbons", "🎀 " + (S.ribbons || 0)]);
    if (S.quietUntil && S.quietUntil > now) me.push(["Quiet", "🤫 " + till(S.quietUntil)]);
    cards.push({ title: "🐄 " + (S.name || "You"), rows: me });
    const body = [];
    if (S.milk) body.push(["Milk", of(S.milk.ml, S.milk.cap) + (S.milk.grade ? " · " + S.milk.grade : ""), S.milk.cap && S.milk.ml >= S.milk.cap ? "warn" : ""]);
    if (S.quota) body.push(["Quota", of(S.quota.ml, S.quota.goal) + (S.quota.streak ? " · ×" + S.quota.streak : ""), S.quota.goal && S.quota.ml >= S.quota.goal ? "ok" : ""]);
    if (S.semen) body.push(["Seed", of(S.semen.ml, S.semen.cap)]);
    if (S.holding && S.holding.ml > 0) body.push(["Holdin'", of(S.holding.ml, S.holding.cap), "warn"]);
    if (S.heatUntil && S.heatUntil > now) body.push(["Heat", "🔥 " + till(S.heatUntil) + " left", "warn"]);
    if (S.preg) body.push(["Bred", S.preg.due ? "due in " + till(S.preg.due) : "carryin'", "info"]);
    if (S.eggs && S.eggs.n) body.push(["Eggs", S.eggs.n + (S.eggs.layAt ? ", laid in " + till(S.eggs.layAt) : ""), "info"]);
    if (body.length) cards.push({ title: "🥛 Body", rows: body });
    const nowList = (S.now || []).filter((n) => n && (!n.until || n.until > now)).slice(0, 10);
    if (nowList.length) cards.push({ title: "Right now", rows: nowList.map((n) => [String(n.icon || "•"), String(n.text || "") + (n.until ? " · " + till(n.until) : ""), /🚫|🪵|⛓️|🚧|🔥/.test(n.icon) ? "warn" : ""]) });
    const mind = [];
    try { const t = tranceStatus(); if (t.under) mind.push(["Trance", t.ours ? "under, in the farm's voice" : "under", "info"]); else if (t.snooze && t.snooze > now) mind.push(["Trance", "not now, " + till(t.snooze)]); } catch (e) { /* fine */ }
    try { const dr = droneNow(); if (dr) mind.push(["Drone", (DRONE_TYPES[dr.type] ? DRONE_TYPES[dr.type].label : dr.type) + (dr.unit ? " " + dr.unit : "") + (dr.left ? " · " + till(dr.left) + " left" : "") + (dr.hard ? " · locked on" : ""), "info"]); } catch (e) { /* fine */ }
    try { const v = wornVisor(); if (v) mind.push(["Visor", "on" + (v.crafter ? ", " + v.crafter + "'s" : "")]); } catch (e) { /* fine */ }
    const hard = hardNow();
    if (hard && hard.on) mind.push(["Hardcore", "on" + (hard.until ? ", " + till(hard.until) + " left" : ""), "warn"]);
    if (mind.length) cards.push({ title: "🌀 Head", rows: mind });
    return { badge: S.tier || "on the books", cards };
  }

  function settings() {
    const S = s(), out = [], hard = hardNow(), locked = !!(hard && hard.on);
    if (S.onBooks && S.switches) {
      for (const [cmd, label, help] of SWITCH_INFO) {
        if (!(cmd in S.switches)) continue;
        out.push({ key: "sw:" + cmd, type: "bool", label, help, group: "🌾 Farm switches", value: !!S.switches[cmd],
          locked, why: locked ? "Hardcore: the farm girl keeps your switches as they were when you locked in." : "" });
      }
    }
    for (const [k] of PREFS) {
      const def = HARD_PREFS[k]; if (!def) continue;
      const [label, inv] = def, p = d.prefs() || {};
      out.push({ key: "pref:" + k, type: "bool", label, group: "🧺 On this computer", value: inv ? !p[k] : !!p[k], locked: prefLocked(k), why: prefLocked(k) ? LOCKED_NOTE.replace(/^🔒 /, "") : "" });
    }
    const p = d.prefs() || {};
    out.push({ key: "pref:chatToo", type: "bool", label: "Farm messages in chat too", group: "🧺 On this computer", value: p.chatToo !== false });
    return out;
  }

  function set(key, value) {
    const m = /^(sw|pref):(\w+)$/.exec(String(key)); if (!m) return { ok: false, why: "no such switch" };
    if (m[1] === "sw") {
      const S = s();
      if (!S.onBooks || !S.switches || !(m[2] in S.switches)) return { ok: false, why: "the farm hasn't given you that switch" };
      if (!SWITCH_INFO.some((x) => x[0] === m[2])) return { ok: false, why: "no such switch" };
      d.ask(m[2] + " " + (value ? "on" : "off"));
      return { ok: true, why: "asked the farm girl" };
    }
    const k = m[2];
    if (k === "chatToo") { d.setPref("chatToo", !!value); return { ok: true }; }
    const row = PREFS.find((x) => x[0] === k), def = HARD_PREFS[k];
    if (!row || !def) return { ok: false, why: "no such switch" };
    if (prefLocked(k)) return { ok: false, why: LOCKED_NOTE.replace(/^🔒 /, "") };
    d.setPref(k, def[1] ? !value : !!value);
    try {
      if (row[1] === "rehello" && d.api.rehello) d.api.rehello();
      if (row[1] === "ink") { if (d.api.inkSync) d.api.inkSync(); if (d.api.rehello) d.api.rehello(); }
      if (row[1] === "brand" && d.api.brandSync) d.api.brandSync();
    } catch (e) { /* the switch is set; the follow-up catches up next hello */ }
    return { ok: true };
  }

  A.provide(ID, { name: "Farmhand Companion", version: d.version, state, settings, set,
    acts: [["hello", "Sync with the farm now"]],
    act: (name) => { if (name === "hello" && d.api.rehello) { d.api.rehello(); return { ok: true }; } return { ok: false }; } });

  return {
    changed: () => { try { A.changed(ID); } catch (e) { /* fine */ } },
    // a farm notice you'd see in the panel (past the watch-over and drone filters), and the farm askin' you somethin'
    notice: (text, important) => { try { A.notify(ID, { title: important ? "The farm's askin' you somethin'" : "From the farm", body: String(text || "").slice(0, 300), important: !!important, kind: important ? "warn" : "info" }); } catch (e) { /* fine */ } },
  };
}
