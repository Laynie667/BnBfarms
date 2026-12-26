/* WHAT'S IN THIS FILE (perms.ts)
   WHO MAY DO WHAT (Stage 2, Dec 24). Each say-so is held by a place on the ladder (ladder.ts) and everybody above it,
   and says whether you hold it over yourself too. It works the way BCX's and BC+'s do, so their players know it:
   • Somebody may change a say-so only if they hold "Change who may do what" AND that say-so themselves.
   • Nobody gives a say-so a place higher than their own (a lover can't make somethin' owner-only), so nobody takes
     one away from the folk above them.
   • You can take your own say away (that's the Property preset), but you can't give it yourself back: somebody with
     the say does, or your safeword does, outside hardcore (safeword.ts). In hardcore your keyholders hold the say.
   • Your owner, and the farm if you're farm stock, can always see your Deed and read your Ledger (Laynie, Dec 24).
     Your blacklist and ghostlist never get anythin'.
   • Every change somebody else makes is shown to you and kept in your Ledger.
   The say-sos for rules come with the rules (Stage 3): they're added to PERMS, and everythin' here works for them.
   Remote view: a Deed in the room asks to see yours (deedPermAsk); if they may, yours answers (deedPerms) with what
   they may change, and they change it with deedPermSet or deedRoleSet. Their Deed only shows it: yours decides.
*/
import { me, myName, isMember, nameOf, who } from "./game";
import { MAX_KEYS, MAX_MISTRESSES } from "./config";
import { st, save, changed, type Say } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { RANKS, ix, isRank, type Rank } from "./ranks";
import { rankOf, ownerOf, UP_FROM } from "./ladder";
import { hardOn, isKey, keyholders, mirrorKeys } from "./ring";
import { onlyTheirs } from "./private";   // (ring.ts uses setRole for your Key ring)
import { sendTo, type Msg } from "./wire";

export interface Perm {
  id: string; group: string; label: string; about: string;
  def: Say;
  floor: Rank;        // the highest place it can be kept to ("owner": your owner and the farm always have it)
  hasSelf: boolean;   // whether "you, over yourself" means anythin' for it
}
export const PERMS: Perm[] = [
  { id: "view", group: "Your Deed", label: "See your Deed", about: "Look at your Deed from theirs: who you belong to, who may do what, and your hardcore.",
    def: { min: "white", self: true }, floor: "owner", hasSelf: false },
  { id: "ledger", group: "Your Deed", label: "Read your Ledger", about: "Everythin' your Deed's written down. Whoever reads it is written in it too.",
    def: { min: "key", self: true }, floor: "owner", hasSelf: false },
  { id: "perms", group: "Your Deed", label: "Change who may do what", about: "These settings. Nobody can give a say-so a place higher than their own.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  { id: "rules", group: "Rule book", label: "Put rules on you", about: "Switch rules on and off, set them, and say when they hold. Your limits stay yours.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  { id: "rules.limited", group: "Rule book", label: "Rules you've marked limited", about: "The rules you've marked limited need this say-so as well.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  { id: "punish", group: "Rule book", label: "Punish you", about: "Make punishments, say what breakin' a rule brings, give them and lift them.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  { id: "curses", group: "Rule book", label: "Curse you", about: "Curse your slots (what's on them comes back), switch curses on and off, and lift them.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  { id: "orders", group: "Orders", label: "Say who may give which order", about: "Your Orders page: who may whisper you which order. Nobody sets one higher than their own place.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  { id: "shifts", group: "Shifts", label: "Set your shifts", about: "Your Shifts page: when you're on shift for the farm, as what, and its pauses.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  // (Dec 25, Laynie: "keyholders could open the farmhand companion settings, dispensary settings, and deed settings to
  // alter them ... of the ones they hold keys for"): addonsets.ts. You change your own in the add-ons themselves.
  { id: "settings", group: "Your add-ons", label: "Change your add-on settings", about: "Your Farmhand Companion's switches (what the farm may do to you, and the farm's own) and your Dispensary's (who can dose you, its clock, which doses can take you), from your Deed's page. Never your limits, your privacy, or how things look on your screen. You're told every change, and your safeword (outside hardcore) puts them back.",
    def: { min: "key", self: true }, floor: "self", hasSelf: false },
  // (Dec 25) the notebook in your Ledger, and readin' notes out to the room: notes.ts
  { id: "notes", group: "Your Ledger", label: "Write in your notebook", about: "Praise, a scoldin', or a note, up to 4,000 letters, in your Ledger's notebook. With it they can take notes out too; whoever wrote one can always take theirs.",
    def: { min: "lover", self: true }, floor: "owner", hasSelf: true },
  { id: "readout", group: "Your Ledger", label: "Make you read a note out loud", about: "Your Deed says a note from your notebook to the room for you, who wrote it first. Whoever wrote a note can always have it read.",
    def: { min: "key", self: true }, floor: "owner", hasSelf: false },
  // (Dec 25, like BC+'s Relationships) names.ts
  { id: "names", group: "Your Deed", label: "Name the people you know", about: "What you call somebody: the name you see in place of theirs, and whether it's the only one you may use for them.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
  { id: "roles", group: "Your Deed", label: "Change your keyholders and mistresses", about: "Add somebody or take them off, at their own place or below it. Keyholders stay as they are while you're in hardcore.",
    def: { min: "owner", self: true }, floor: "self", hasSelf: true },
];
const byId = (id: string): Perm | undefined => PERMS.find((p) => p.id === id);
export const say = (id: string): Say => { const P = byId(id), s = st().perms[id]; return s ? { min: s.min, self: s.self } : P ? { ...P.def } : { min: "self", self: true }; };

// may this person do this, by your Deed?
export function may(mn: number, id: string): boolean {
  const P = byId(id);
  if (!P) return false;
  const r = rankOf(mn);
  if (r === "blocked") return false;
  if (r === "self") {
    if (!P.hasSelf) return true;
    if (hardOn()) return false;   // in hardcore your settings are your keyholders' to change
    return say(id).self;
  }
  if (hardOn() && isKey(mn) && (id === "view" || id === "perms" || id === "roles" || id === "rules" || id === "rules.limited" || id === "punish" || id === "curses" || id === "settings")) return true;
  if (P.floor !== "self" && ix(r) <= ix(P.floor)) return true;
  return ix(r) <= ix(say(id).min);
}
// the highest place this person can give a say-so (you: any; anybody else: their own place)
const topFor = (by: number): number => { const r = rankOf(by); return r === "self" ? 0 : ix(r); };
export const placesFor = (by: number, id: string): Rank[] => {
  const P = byId(id);
  if (!P) return [];
  const lo = Math.max(ix(P.floor), topFor(by));
  return RANKS.filter((r) => r !== "blocked" && ix(r) >= lo);
};

// may somebody else change this say-so at all? (they hold "Change who may do what" and this one; in hardcore, any
// keyholder may)
export const hasSay = (by: number, id: string): boolean => rankOf(by) !== "self" && may(by, "perms") && (may(by, id) || (hardOn() && isKey(by)));
export type SayWhy = "nosuch" | "bad" | "blocked" | "locked" | "yours" | "nosay" | "floor" | "above" | "safeword" | "same";
export const SAY_WHY: Record<SayWhy, string> = {
  nosuch: "There's no such say-so.", bad: "That isn't a place on the ladder.", blocked: "You're blocked.",
  locked: "Not while you're in hardcore: your keyholders hold the say.", yours: "You've given that say away: somebody with the say gives it back, or your safeword does.",
  nosay: "You don't have the say for that.", floor: "Your owner (and the farm, for farm stock) always keep that one.",
  above: "Nobody can give a say-so a place higher than their own.", safeword: "You can't give it yourself back: somebody with the say does, or your safeword does.",
  same: "It's already that.",
};
export function canSet(by: number, id: string, min: unknown, self?: unknown): SayWhy | null {
  const P = byId(id);
  if (!P) return "nosuch";
  if (!isRank(min) || min === "blocked" || (self !== undefined && typeof self !== "boolean")) return "bad";
  const r = rankOf(by), cur = say(id);
  if (r === "blocked") return "blocked";
  if (r === "self") {
    if (hardOn()) return "locked";
    if (!say("perms").self) return "yours";
  } else if (!hasSay(by, id)) return "nosay";
  if (ix(min) < ix(P.floor)) return "floor";
  if (r !== "self" && ix(min) < ix(r)) return "above";
  const newSelf = P.hasSelf && typeof self === "boolean" ? self : cur.self;
  if (r === "self" && newSelf && !cur.self) return "safeword";
  if (min === cur.min && newSelf === cur.self) return "same";
  return null;
}
export function setSay(by: number, id: string, min: Rank, self?: boolean): SayWhy | null {
  const why = canSet(by, id, min, self);
  if (why) return why;
  const P = byId(id) as Perm, cur = say(id), S = st();
  const next: Say = { min, self: P.hasSelf && typeof self === "boolean" ? self : cur.self };
  S.perms[id] = next;
  S.preset = "";
  const bits: string[] = [];
  if (next.min !== cur.min) bits.push(UP_FROM[next.min].toLowerCase());
  if (next.self !== cur.self) bits.push(next.self ? "you have it over yourself again" : "you no longer have it over yourself");
  const what = "\u201c" + P.label + "\u201d: " + bits.join("; ");
  add(by, "perm", (by === me() ? "set " : nameOf(by) + " set ") + what, true);
  if (by !== me()) note("⚖️ " + who(by) + " changed your Deed: " + what + ".");
  return null;
}

// ── presets: every say-so at once (yours to put on, outside hardcore, while you have your own say) ──
export interface Preset { id: string; name: string; about: string; set: Record<string, Say>; }
export const PRESETS: Preset[] = [
  { id: "charge", name: "In charge", about: "Only you change your Deed. Your lovers can see it, and your owner reads your Ledger.",
    set: { view: { min: "lover", self: true }, ledger: { min: "owner", self: true }, perms: { min: "self", self: true }, roles: { min: "self", self: true },
      rules: { min: "self", self: true }, "rules.limited": { min: "self", self: true }, punish: { min: "self", self: true }, curses: { min: "self", self: true }, settings: { min: "self", self: true } } },
  { id: "switch", name: "Switch", about: "You and your owner change it. Your whitelist can see it, and your keyholders read your Ledger. (Where every Deed starts.)",
    set: { view: { min: "white", self: true }, ledger: { min: "key", self: true }, perms: { min: "owner", self: true }, roles: { min: "owner", self: true },
      rules: { min: "owner", self: true }, "rules.limited": { min: "owner", self: true }, punish: { min: "owner", self: true }, curses: { min: "owner", self: true }, settings: { min: "key", self: true } } },
  { id: "stock", name: "Livestock", about: "Your keyholders change it, and so can you. Your whitelist can see it.",
    set: { view: { min: "white", self: true }, ledger: { min: "key", self: true }, perms: { min: "key", self: true }, roles: { min: "key", self: true },
      rules: { min: "key", self: true }, "rules.limited": { min: "owner", self: true }, punish: { min: "key", self: true }, curses: { min: "key", self: true }, settings: { min: "key", self: true } } },
  { id: "property", name: "Property", about: "Your keyholders change it, and you can't: you've given your say away. Somebody with the say gives it back, or your safeword does (outside hardcore). Your lovers read your Ledger.",
    set: { view: { min: "white", self: true }, ledger: { min: "lover", self: true }, perms: { min: "key", self: false }, roles: { min: "key", self: false },
      rules: { min: "key", self: false }, "rules.limited": { min: "key", self: false }, punish: { min: "key", self: false }, curses: { min: "key", self: false }, settings: { min: "key", self: true } } },
];
export function canPreset(): "locked" | "yours" | null { return hardOn() ? "locked" : !say("perms").self ? "yours" : null; }
export function putPreset(id: string): boolean {
  const p = PRESETS.find((x) => x.id === id), S = st();
  if (!p || canPreset()) return false;
  for (const [k, v] of Object.entries(p.set)) S.perms[k] = { ...v };
  S.preset = p.id;
  add(me(), "perm", "put on the " + p.name + " preset", true);
  return true;
}
export const presetName = (): string => { const p = PRESETS.find((x) => x.id === st().preset); return p ? p.name : "your own"; };

// outside hardcore your safeword gives you back your say over your own Deed (safeword.ts)
export function giveBack(): number {
  const S = st();
  let n = 0;
  for (const P of PERMS) if (P.hasSelf && !say(P.id).self) { S.perms[P.id] = { ...say(P.id), self: true }; n++; }
  if (n) { S.preset = ""; save(true); }
  return n;
}

// ── your keyholders and mistresses, as places on the ladder ──
export type RoleId = "key" | "mistress";
export type RoleWhy = "number" | "self" | "already" | "none" | "full" | "locked" | "yours" | "nosay" | "above" | "bad";
export const ROLE_WHY: Record<RoleWhy, string> = {
  number: "That isn't a member number.", self: "Not yourself.", already: "They're already there.", none: "They aren't there.",
  full: "That list's full: take somebody off first.", locked: "Not while you're in hardcore.", yours: "You've given that say away: somebody with the say gives it back, or your safeword does.",
  nosay: "You don't have the say for that.", above: "Nobody can put somebody in a place higher than their own.", bad: "There's no such place.",
};
const ROLE_LIST = { key: "keys", mistress: "mistresses" } as const;
const ROLE_MAX = { key: MAX_KEYS, mistress: MAX_MISTRESSES } as const;
const ROLE_WORD = { key: "keyholder", mistress: "mistress" } as const;
export function canRole(by: number, role: unknown, v: unknown, on: boolean): RoleWhy | null {
  if (role !== "key" && role !== "mistress") return "bad";
  const mn = Math.round(Number(v));
  if (!isMember(mn)) return "number";
  if (mn === me()) return "self";
  const r = rankOf(by), S = st(), list = S[ROLE_LIST[role]];
  if (r === "blocked") return "nosay";
  if (role === "key" && hardOn()) return "locked";   // who holds your key is locked in with you
  if (r === "self") { if (hardOn()) return "locked"; if (!say("roles").self) return "yours"; }
  else { if (!may(by, "roles")) return "nosay"; if (ix(role) < ix(r)) return "above"; }
  if (on) {
    if (list.includes(mn) || (role === "key" && keyholders().includes(mn))) return "already";
    if (list.length >= ROLE_MAX[role]) return "full";
  } else if (!list.includes(mn)) return "none";
  return null;
}
export function setRole(by: number, role: RoleId, v: unknown, on: boolean): RoleWhy | null {
  const why = canRole(by, role, v, on);
  if (why) return why;
  const mn = Math.round(Number(v)), S = st(), list = S[ROLE_LIST[role]];
  if (on) list.push(mn); else list.splice(list.indexOf(mn), 1);
  const them = who(mn), word = ROLE_WORD[role];
  const what = on ? "added " + them + " as " + (role === "key" ? "a keyholder" : "a mistress") : "took " + them + " off your " + word + (role === "key" ? "s" : "es");
  add(by, role === "key" ? "key" : "perm", (by === me() ? "" : nameOf(by) + " ") + what, true);
  if (by !== me()) note("⚖️ " + who(by) + " " + what + ".");
  if (role === "key") mirrorKeys();
  return null;
}

// ── somebody else's Deed, seen from yours ──
export interface TheirSay { id: string; min: Rank; self: boolean; may: boolean; places: Rank[]; }
export interface TheirDeed {
  at: number; no: boolean; why: string; name: string; you: Rank; hard: boolean; preset: string; stock: boolean;
  perms: TheirSay[]; owner: number; keys: number[]; mistresses: number[]; roles: { key: boolean; mistress: boolean };
}
const theirs: Record<number, TheirDeed> = {};
export const theirDeed = (mn: number): TheirDeed | null => theirs[mn] || null;
const expect: Record<number, number> = {};   // only answers to an ask of ours, in the last minute, are kept
const expecting = (mn: number): boolean => !!expect[mn] && Date.now() - expect[mn] < 60000;
export const askDeed = (mn: number): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedPermAsk", {}); };
export const askSet = (mn: number, id: string, min: Rank, self?: boolean): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedPermSet", self === undefined ? { id, min } : { id, min, self }); };
export const askRole = (mn: number, role: RoleId, who: number, on: boolean): boolean => { expect[mn] = Date.now(); return sendTo(mn, "deedRoleSet", { role, mn: who, on }); };

// what one person may see of your Deed, and change
function viewFor(mn: number): Record<string, unknown> {
  const S = st();
  return {
    name: myName(), you: rankOf(mn), hard: hardOn(), preset: S.preset, stock: S.stock, owner: ownerOf(),
    keys: onlyTheirs(S.keys.slice(), mn, (k) => k === mn), mistresses: onlyTheirs(S.mistresses.slice(), mn, (k) => k === mn),   // (a private Deed: private.ts)
    perms: PERMS.map((P) => { const s = say(P.id); return { id: P.id, min: s.min, self: s.self, may: hasSay(mn, P.id), places: placesFor(mn, P.id) }; }),
    roles: { key: !hardOn() && may(mn, "roles") && ix("key") >= topFor(mn), mistress: may(mn, "roles") && ix("mistress") >= topFor(mn) },
  };
}
const members = (v: unknown, max: number): number[] => (Array.isArray(v) ? v.filter(isMember).slice(0, max) : []);
function cleanView(m: Msg): TheirDeed {
  const perms: TheirSay[] = [];
  for (const x of Array.isArray(m.perms) ? m.perms.slice(0, 200) : []) {
    const o = x && typeof x === "object" ? (x as Record<string, unknown>) : null;
    if (!o || !byId(String(o.id)) || !isRank(o.min)) continue;
    perms.push({ id: String(o.id), min: o.min, self: o.self !== false, may: o.may === true, places: Array.isArray(o.places) ? o.places.filter(isRank).filter((r) => r !== "blocked") : [] });
  }
  const roles = m.roles && typeof m.roles === "object" ? (m.roles as Record<string, unknown>) : {};
  return {
    at: now(), no: false, why: "", name: oneLine(m.name, 40), you: isRank(m.you) ? m.you : "public", hard: m.hard === true,
    preset: typeof m.preset === "string" ? oneLine(m.preset, 12) : "", stock: m.stock === true, perms,
    owner: isMember(m.owner) ? m.owner : 0, keys: members(m.keys, MAX_KEYS), mistresses: members(m.mistresses, MAX_MISTRESSES),
    roles: { key: roles.key === true, mistress: roles.mistress === true },
  };
}

// a few changes a minute from any one person, no more
const sent: Record<number, number[]> = {};
function slow(mn: number): boolean {
  const t = Date.now(), l = (sent[mn] = (sent[mn] || []).filter((x) => t - x < 60000));
  if (l.length >= 20) return true;
  l.push(t);
  return false;
}
const lookedAt: Record<number, number> = {};
export function onPermMsg(m: Msg): boolean {
  const from = m.from;
  if (m.type === "deedPermAsk") {
    if (!may(from, "view")) { sendTo(from, "deedPermNo", { why: "view" }); return true; }
    if (Date.now() - (lookedAt[from] || 0) > 3600000) { lookedAt[from] = Date.now(); add(from, "read", "looked at your Deed"); }
    sendTo(from, "deedPerms", viewFor(from));
    return true;
  }
  if (m.type === "deedPermSet" || m.type === "deedRoleSet") {
    if (slow(from)) { sendTo(from, "deedPermNo", { why: "slow" }); return true; }
    const why = m.type === "deedPermSet"
      ? setSay(from, String(m.id || ""), m.min as Rank, typeof m.self === "boolean" ? m.self : undefined)
      : setRole(from, m.role as RoleId, m.mn, m.on === true);
    if (why) sendTo(from, "deedPermNo", { why });
    if (may(from, "view")) sendTo(from, "deedPerms", viewFor(from));
    return true;
  }
  if (m.type === "deedPerms") {
    if (expecting(from)) { theirs[from] = cleanView(m); changed(); }
    return true;
  }
  if (m.type === "deedPermNo") {
    if (expecting(from)) {
      const why = typeof m.why === "string" ? m.why : "";
      const words = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute."
        : (SAY_WHY as Record<string, string>)[why] || (ROLE_WHY as Record<string, string>)[why] || "Their Deed said no.";
      const had = theirs[from];
      theirs[from] = had && why !== "view" ? { ...had, why: words } : { ...(had || cleanView({ type: "", from } as Msg)), no: why === "view", why: words };
      changed();
    }
    return true;
  }
  return false;
}
export const _resetPerms = (): void => { for (const k of Object.keys(sent)) delete sent[Number(k)]; for (const k of Object.keys(lookedAt)) delete lookedAt[Number(k)]; };
