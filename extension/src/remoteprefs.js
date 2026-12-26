/* WHAT'S IN THIS FILE (remoteprefs.js)
   YOUR SWITCHES, FOR YOUR KEYHOLDERS (Dec 25, Laynie: "it would be helpful if keyholders could open the farmhand
   companion settings, dispensary settings, and deed settings to alter them ... of the ones they hold keys for").
   The Farmhand's Deed asks for these and passes their word on, only for somebody your Deed says may ("Change your
   add-on settings": your owner and keyholders unless you say otherwise; any keyholder while you're in hardcore). It
   tells you every change, writes it in your Ledger, and outside hardcore your safeword puts them back.
   • What the farm may do to you: the switches hardcore freezes (hardlock.js HARD_PREFS).
   • The farm's switches (breedable, traps, potions...): sent to the farm girl as if you'd said them, so her own rules
     still hold (in hardcore she keeps them as they were).
   Never here: whether the Companion runs at all, your limits, your privacy (the record, the relay, private feelings,
   logs), and what only changes how things look or sound on your own screen.
*/
import { HARD_PREFS, setHardPrefsOn } from "./hardlock.js";
import { SWITCH_INFO } from "./views/livestock.js";
// (Dec 25) their needs and clicker: [label, on when unset]
export const NEEDS_REMOTE = { needsOn: ["Needs: food, water, sleep, love", false], needsLow: ["Needs: feel it when one runs low", true], needsRoom: ["Needs: the room hears it too", true],
  needsDark: ["Needs: sleepy, the view darkens", true], needsDoze: ["Needs: out of sleep, dozin' off", true], needsShare: ["Needs: others see the bars", true], clickOn: ["Clicker trainin'", false] };

const cut = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
// groups of { id, label, on, hint }: "sw:<cmd>" for a farm switch
export function remotePrefsOf(prefs, switches) {
  const p = prefs || {};
  const groups = [{ id: "farm", name: "What the farm may do to them", items: Object.entries(HARD_PREFS).filter(([k]) => k !== "off").map(([k, [label, inv]]) => ({ id: k, label, on: inv ? !p[k] : !!p[k] })) }];
  groups.push({ id: "needs", name: "Their needs and clicker", items: Object.entries(NEEDS_REMOTE).map(([k, [label, def]]) => ({ id: k, label, on: p[k] == null ? def : !!p[k] })) });
  if (switches && typeof switches === "object") {
    groups.push({ id: "switches", name: "The farm's switches", items: SWITCH_INFO.map(([cmd, label, desc]) => ({ id: "sw:" + cmd, label, on: !!switches[cmd], hint: cut(desc, 160) })) });
  }
  return groups;
}
// their word: { id: true|false }. set(k, v) stores a pref, after(k) runs its follow-up, send(cmd) asks the farm girl.
// Gives back what changed, in words.
export function setRemoteOn(prefs, switches, want, set, after, send) {
  const said = [], hard = {}, sw = switches && typeof switches === "object" ? switches : null;
  for (const [k, v] of Object.entries(want || {})) {
    if (typeof v !== "boolean") continue;
    if (k === "off") continue;   // (whether the Companion runs at all is theirs alone)
    if (Object.prototype.hasOwnProperty.call(HARD_PREFS, k)) { hard[k] = v; continue; }
    if (Object.prototype.hasOwnProperty.call(NEEDS_REMOTE, k)) {
      const [label, def] = NEEDS_REMOTE[k], now = (prefs || {})[k] == null ? def : !!prefs[k];
      if (now !== v) { set(k, v); said.push("Companion \"" + label + "\" " + (v ? "on" : "off")); }
      continue;
    }
    const m = /^sw:([a-z]{2,20})$/.exec(k), info = m && SWITCH_INFO.find((x) => x[0] === m[1]);
    if (!info || !sw || !!sw[info[0]] === v) continue;
    send(info[0] + " " + (v ? "on" : "off"));
    said.push("farm switch \"" + info[1] + "\" " + (v ? "on" : "off") + " (asked of the farm girl)");
  }
  return setHardPrefsOn(prefs, hard, set, after).map((x) => "Companion " + x).concat(said);
}
