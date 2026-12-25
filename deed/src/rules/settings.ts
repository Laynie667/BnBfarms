/* WHAT'S IN THIS FILE (rules/settings.ts)
   THE GAME'S SETTINGS, HELD (Rule book, batch 4): BC+'s and BCX's pinned settings, merged. While one holds, that
   setting of the game's stays where the Rule book says (changed, it goes back within seconds); when it ends, yours
   comes back (the one from before is kept, across a relog too). The game's own safeword is never one of them.
   And Hands off your own Rule book (BCX's): while you're bound, or always, you can't change your own Rule book (your
   limits stay yours, and it only bites when you've an owner or keyholder who can).
*/
import { W } from "../game";
import { register, holds, setting, breach, memo, remember, whenSelfOff } from "./engine";
import { say } from "../perms";
import { keyholders } from "../ring";
import type { RuleDef } from "./types";

type V = string | number | boolean;
interface Pin { id: string; name: string; about: string; from: string; opts: { id: string; label: string; v: V }[]; def: string; get: (P: any) => V | undefined; set: (P: any, v: V) => void; }
const TOG = (on: string, off: string) => [{ id: "on", label: on, v: true }, { id: "off", label: off, v: false }];
const at = (o: string, k: string) => ({ get: (P: any): V | undefined => (P[o] ? P[o][k] : undefined), set: (P: any, v: V): void => { if (P[o]) P[o][k] = v; } });
export const PINS: Pin[] = [
  { id: "settings.items", name: "Who may use gear on you", about: "The game's item permission.", from: "both", def: "all",
    opts: [{ id: "all", label: "everybody", v: 0 }, { id: "noblack", label: "everybody but your blacklist", v: 1 }, { id: "doms", label: "your owner, lovers, whitelist and dominants", v: 2 },
      { id: "white", label: "your owner, lovers and whitelist", v: 3 }, { id: "lovers", label: "your owner and lovers", v: 4 }, { id: "owner", label: "your owner only", v: 5 }],
    get: (P) => P.AllowedInteractions, set: (P, v) => { P.AllowedInteractions = v; } },
  { id: "settings.picking", name: "Your locks can't be picked", about: "Whether locks on you can be picked.", from: "both", def: "on", opts: TOG("they can't be picked", "they can be picked"), ...at("OnlineSharedSettings", "DisablePickingLocksOnSelf") },
  { id: "settings.alone", name: "No single-player rooms while bound", about: "Bound, you can't go into the club's own rooms (where its maids could help you).", from: "both", def: "on", opts: TOG("not while bound", "always allowed"), ...at("GameplaySettings", "OfflineLockedRestrained") },
  { id: "settings.arousal", name: "Your arousal meter", about: "The game's sexual activities and arousal meter.", from: "both", def: "Hybrid",
    opts: [{ id: "Inactive", label: "no sexual activities", v: "Inactive" }, { id: "NoMeter", label: "activities, no meter", v: "NoMeter" }, { id: "Manual", label: "a meter you work yourself", v: "Manual" },
      { id: "Hybrid", label: "a hybrid meter", v: "Hybrid" }, { id: "Automatic", label: "a locked meter", v: "Automatic" }], ...at("ArousalSettings", "Active") },
  { id: "settings.stutter", name: "Stutterin' when you're worked up", about: "When your speech stutters.", from: "both", def: "All",
    opts: [{ id: "None", label: "never", v: "None" }, { id: "Arousal", label: "when you're aroused", v: "Arousal" }, { id: "Vibration", label: "when you're buzzin'", v: "Vibration" }, { id: "All", label: "aroused and buzzin'", v: "All" }], ...at("ArousalSettings", "AffectStutter") },
  { id: "settings.vibes", name: "Fancy vibrator modes", about: "The advanced vibrator modes (escalate, tease, edge and so on).", from: "both", def: "off", opts: TOG("blocked", "allowed"), ...at("ArousalSettings", "DisableAdvancedVibes") },
  { id: "settings.afk", name: "Your AFK bubble", about: "The bubble that shows you're away.", from: "both", def: "on", opts: TOG("shown", "hidden"), ...at("OnlineSettings", "EnableAfkTimer") },
  { id: "settings.body", name: "Others may change your whole body", about: "Whether others can change your body, not only your clothes.", from: "both", def: "on", opts: TOG("they may", "they may not"), ...at("OnlineSharedSettings", "AllowFullWardrobeAccess") },
  { id: "settings.cosplay", name: "Your ears, tails and wings", about: "Whether others can change your cosplay bits.", from: "both", def: "off", opts: TOG("kept from others", "others may change them"), ...at("OnlineSharedSettings", "BlockBodyCosplay") },
  { id: "settings.sensdep", name: "What you miss, blind and deaf", about: "The game's sensory deprivation setting.", from: "both", def: "Normal",
    opts: [{ id: "SensDepLight", label: "light", v: "SensDepLight" }, { id: "Normal", label: "normal", v: "Normal" }, { id: "SensDepNames", label: "names hidden", v: "SensDepNames" },
      { id: "SensDepTotal", label: "heavy", v: "SensDepTotal" }, { id: "SensDepExtreme", label: "total", v: "SensDepExtreme" }], ...at("GameplaySettings", "SensDepChatLog") },
  { id: "settings.adjacent", name: "Only those beside you, half blind", about: "Half blind, folk who aren't beside you are hidden.", from: "both", def: "on", opts: TOG("hidden", "always seen"), ...at("ImmersionSettings", "BlindAdjacent") },
  { id: "settings.muffle", name: "Room names garbled while blind", about: "Blind, room names and descriptions are garbled.", from: "both", def: "on", opts: TOG("garbled", "readable"), ...at("ImmersionSettings", "ChatRoomMuffle") },
  { id: "settings.relog", name: "Your gear stays on when you log back in", about: "Whether loggin' in again takes your gear off.", from: "both", def: "on", opts: TOG("it stays on", "it comes off"), ...at("GameplaySettings", "DisableAutoRemoveLogin") },
  { id: "settings.leashed", name: "Led to other rooms on a leash", about: "Leashed, whether you can be led out to another room.", from: "both", def: "on", opts: TOG("you can be", "you can't be"), ...at("OnlineSharedSettings", "AllowPlayerLeashing") },
  { id: "settings.rejoin", name: "Back to the room when you log in", about: "Whether loggin' in takes you back to the room you were in.", from: "both", def: "on", opts: TOG("back to the room", "the main hall"), ...at("ImmersionSettings", "ReturnToChatRoom") },
  { id: "settings.events", name: "Things happen while you're plugged", about: "The game's events while you're plugged or buzzin'.", from: "both", def: "on", opts: TOG("they happen", "they don't"), ...at("ImmersionSettings", "StimulationEvents") },
  { id: "settings.tints", name: "Gear may tint your view", about: "Whether gear can tint what you see.", from: "both", def: "on", opts: TOG("it may", "it may not"), ...at("ImmersionSettings", "AllowTints") },
  { id: "settings.blur", name: "Gear may blur your view", about: "Whether gear can blur what you see.", from: "both", def: "on", opts: TOG("it may", "it may not"), ...at("GraphicsSettings", "AllowBlur") },
  { id: "settings.flip", name: "Upside down, the room turns over", about: "Whether the room turns over when you're hung upside down.", from: "both", def: "on", opts: TOG("it turns over", "it stays upright"), ...at("GraphicsSettings", "InvertRoom") },
  { id: "settings.timers", name: "How long lock timers may run", about: "The longest a timer lock on you may be set for.", from: "BCX", def: "LockTimerLimitDefault",
    opts: [{ id: "LockTimerLimitDefault", label: "the game's own", v: "LockTimerLimitDefault" }, { id: "LockTimerLimitDay", label: "a day", v: "LockTimerLimitDay" }, { id: "LockTimerLimitWeek", label: "a week", v: "LockTimerLimitWeek" },
      { id: "LockTimerLimitMonth", label: "a month", v: "LockTimerLimitMonth" }, { id: "LockTimerLimitYear", label: "a year", v: "LockTimerLimitYear" }, { id: "LockTimerLimitUnlimited", label: "no end", v: "LockTimerLimitUnlimited" }],
    ...at("OnlineSharedSettings", "LockTimerLimit") },
];
const defs: RuleDef[] = PINS.map((p) => ({ id: p.id, group: "settings", name: p.name, about: p.about + " Held while this is on; yours comes back after.", from: p.from, canEnforce: false, canLog: true,
  settings: [{ id: "to", kind: "choice", label: "Held at", def: p.def, options: p.opts.map((o) => ({ id: o.id, label: o.label })) }, { id: "back", kind: "toggle", label: "Yours put back when it ends", def: true }] }));
defs.push({ id: "settings.hands", group: "settings", name: "Hands off your own Rule book", from: "BCX", canEnforce: false, canLog: false,
  about: "You can't change your own Rule book: those with the say do it for you. Your limits stay yours, and it only bites when you've an owner or keyholder.",
  settings: [{ id: "when", kind: "choice", label: "When", def: "bound", options: [{ id: "bound", label: "while you're bound" }, { id: "always", label: "always" }] }] });
register(...defs);

function sync(): void {
  try {
    const P = W.Player as any, u = (W as any).ServerAccountUpdate;
    if (!P || !u || typeof u.QueueData !== "function") return;
    u.QueueData({ ArousalSettings: P.ArousalSettings, GameplaySettings: P.GameplaySettings, ImmersionSettings: P.ImmersionSettings, OnlineSettings: P.OnlineSettings,
      OnlineSharedSettings: P.OnlineSharedSettings, GraphicsSettings: P.GraphicsSettings, AllowedInteractions: P.AllowedInteractions });
  } catch (e) { /* fine */ }
}
const held = new Set<string>();
export function pinTick(): void {
  const P = W.Player as any;
  if (!P || !P.MemberNumber) return;
  let dirty = false;
  for (const p of PINS) {
    const key = p.id + ".was";
    if (holds(p.id)) {
      const o = p.opts.find((x) => x.id === setting(p.id, "to")), cur = p.get(P);
      if (!o || cur === undefined) continue;
      if (memo(key) === undefined) remember(key, cur);
      if (cur !== o.v) {
        if (held.has(p.id)) breach(p.id, "Your Rule book holds \u201c" + p.name + "\u201d: it's put back.", true);
        p.set(P, o.v); dirty = true;
      }
      held.add(p.id);
    } else {
      held.delete(p.id);
      const was = memo<V>(key);
      if (was === undefined) continue;
      if (setting(p.id, "back") && p.get(P) !== undefined && p.get(P) !== was) { p.set(P, was); dirty = true; }
      remember(key, undefined);
    }
  }
  if (dirty) sync();
}
// hands off: only with somebody besides you to change things (BCX keeps the same safety)
export function handsOff(): boolean {
  if (!holds("settings.hands")) return false;
  const P = W.Player as any;
  if (setting("settings.hands", "when") === "bound" && !(P && typeof P.IsRestrained === "function" && P.IsRestrained())) return false;
  if (say("rules").min === "self") return false;
  return !!(P && P.Ownership && P.Ownership.MemberNumber) || keyholders().length > 0;
}
export function initSettings(): void {
  whenSelfOff(handsOff);
  setInterval(pinTick, 2500);
}
