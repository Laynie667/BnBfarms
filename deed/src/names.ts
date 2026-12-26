/* WHAT'S IN THIS FILE (names.ts)
   NAMES (Dec 25, like BC+'s Relationships; Laynie: "good, like the relationships module"). What you call people: a name
   you see in place of theirs (in the room, its chat, and who you're whisperin'; never anything sent to the server), and,
   if it's to be the only one, their own name doesn't go when you say it (a custom name with it in, like "Mistress Lana",
   does). Set by you, or by whoever has "Name the people you know" (your owner, to start with). Whisper, for those
   without the Deed: !callme Mistress (the only name you may use for them), !callme off.
   Outside hardcore your safeword lets you use their own names again (the names others set stay, as names).
*/
import { W, me, nameOf, who, isMember, type Mod } from "./game";
import { now } from "./clock";
import { note, oneLine } from "./text";
import { add } from "./ledger";
import { may } from "./perms";
import { hardOn } from "./ring";
import { onlyTheirs } from "./private";
import { sendTo, type Msg } from "./wire";
import { st, save, changed } from "./store";
import { addCheck, hasWord, spoken } from "./rules/speech";

export interface Named { n: string; must: boolean; by: number; t: number; }
export const NAMES_MAX = 200, NAME_LEN = 20;
const book = (): Record<string, Named> => st().names;
export const nameFor = (mn: number): Named | null => book()[String(mn)] || null;
export const allNames = (): [number, Named][] => Object.entries(book()).map(([k, v]) => [Number(k), v] as [number, Named]).sort((a, b) => a[1].n.localeCompare(b[1].n));

export function goodName(n: string): boolean {
  const rx = (W as unknown as { ServerCharacterNicknameRegex?: RegExp }).ServerCharacterNicknameRegex;
  return n.trim() === n && n.length > 0 && n.length <= NAME_LEN && (rx instanceof RegExp ? rx.test(n) : /^[\p{L}\p{N} '-]+$/u.test(n));
}
// set (or with no name, take off) what you call somebody
export function setName(by: number, mn: number, name: string, must: boolean): string {
  if (!isMember(mn) || mn === me()) return "Somebody else, by their member number.";
  if (by !== me() && !may(by, "names")) return "Their Deed doesn't let you name the people they know.";
  if (by === me() && !may(by, "names")) return "You've given away your say over what you call people.";
  const had = nameFor(mn), n = oneLine(name, 40).trim();
  if (!n) {
    if (!had) return "";
    delete book()[String(mn)]; save(true);
    add(by, "set", (by === me() ? "" : nameOf(by) + " ") + "took off the name for " + nameOf(mn, had.n) + " (\u201c" + had.n + "\u201d)", true);
    if (by !== me()) note("\u{1F465} " + who(by) + " took off what you call " + nameOf(mn) + ": you see their own name again.");
    return "";
  }
  if (!goodName(n)) return "Up to 20 letters, the kind a name in the game can have.";
  if (!had && Object.keys(book()).length >= NAMES_MAX) return "That's as many names as your Deed keeps.";
  book()[String(mn)] = { n, must: !!must, by, t: now() };
  save(true);
  const what = nameOf(mn) + " is \u201c" + n + "\u201d" + (must ? ", and it's the only name you may use" : "");
  add(by, "set", (by === me() ? "named " : nameOf(by) + " named ") + what.replace(/ is /, ": "), true);
  if (by !== me()) note("\u{1F465} " + who(by) + " says: " + what + ".");
  return "";
}
export function namesSafeword(): number {
  if (hardOn()) return 0;
  let n = 0;
  for (const x of Object.values(book())) if (x.must && x.by !== me()) { x.must = false; n++; }
  if (n) save(true);
  return n;
}

// a real name used when it isn't yours to use (a custom name with it in is fine)
export function nameBreak(said: string): string | null {
  const text = spoken(said);
  if (!text) return null;
  const B = book(), customs = Object.values(B).map((x) => x.n);
  for (const c of (Array.isArray(W.ChatRoomCharacter) ? W.ChatRoomCharacter : []) as { MemberNumber?: number; Name?: string; Nickname?: string }[]) {
    const mn = c && c.MemberNumber;
    if (!isMember(mn) || mn === me()) continue;
    const e = B[String(mn)];
    if (!e || !e.must) continue;
    for (const real of [c.Name, c.Nickname]) {
      if (typeof real !== "string" || !real || real.toLowerCase() === e.n.toLowerCase() || !hasWord(text, real)) continue;
      if (customs.some((x) => hasWord(x, real) && hasWord(text, x))) continue;
      return "you call them \u201c" + e.n + "\u201d: \u201c" + real + "\u201d isn't yours to use";
    }
  }
  return null;
}

// ── seen in place of theirs: in the room, its chat, who you're whisperin' (BC+'s way: never in what goes to the server) ──
let swap = 0;
export function initNames(mod: Mod): void {
  addCheck((type, msg) => (type === "Chat" || type === "Whisper" || type === "Emote" ? (() => { const why = nameBreak(msg); return why ? { id: "names", why, force: true } : null; })() : null));
  const hook = (fn: string, prio: number, f: (args: unknown[], next: (a: unknown[]) => unknown) => unknown): void => { try { mod.hookFunction(fn, prio, f as never); } catch (e) { /* an older game */ } };
  hook("CharacterNickname", 4, (args, next) => {
    const c = args[0] as { MemberNumber?: number } | undefined;
    if (swap && c && isMember(c.MemberNumber) && c.MemberNumber !== me()) { const e = nameFor(c.MemberNumber); if (e) return e.n; }
    return next(args);
  });
  const scoped = (fn: string, when: (args: unknown[]) => boolean): void => hook(fn, 0, (args, next) => {
    const on = when(args);
    if (on) swap++;
    try { return next(args); } finally { if (on) swap--; }
  });
  scoped("ChatRoomRun", () => true);
  scoped("ChatRoomMessage", (args) => { const d = args[0] as { Type?: string } | undefined; return !!d && ["Action", "Chat", "Whisper", "Emote", "Activity", "ServerMessage"].includes(String(d.Type)); });
  scoped("CommandParse", () => typeof W.ChatRoomTargetMemberNumber === "number" && W.ChatRoomTargetMemberNumber >= 0);
}

// ── from somebody else's Deed ──
export interface TheirNames { at: number; no: boolean; list: [number, Named][]; }
const theirs: Record<number, TheirNames> = {};
const askedAt: Record<number, number> = {};
const answers: Record<number, { ok: boolean; why: string }> = {};
export const theirNames = (mn: number): TheirNames | null => theirs[mn] || null;
export const nameAnswer = (mn: number): { ok: boolean; why: string } | null => answers[mn] || null;
export const askNames = (mn: number): boolean => { askedAt[mn] = Date.now(); return sendTo(mn, "deedNamesAsk", {}); };
export const sendName = (mn: number, about: number, name: string, must: boolean): boolean => { askedAt[mn] = Date.now(); delete answers[mn]; return sendTo(mn, "deedNameSet", { about, name, must }); };
const listFor = (mn: number): [number, Named][] => onlyTheirs(allNames(), mn, ([, x]) => x.by === mn).slice(0, 60);
export function onNameMsg(m: Msg): boolean {
  const from = m.from;
  switch (m.type) {
    case "deedNameSet": {
      const why = setName(from, Number(m.about), String(m.name || ""), m.must === true);
      sendTo(from, "deedNameSaid", { ok: !why, why });
      if (may(from, "view")) sendTo(from, "deedNames", { list: listFor(from) });
      return true;
    }
    case "deedNamesAsk":
      if (!may(from, "view")) { sendTo(from, "deedNamesNo", {}); return true; }
      sendTo(from, "deedNames", { list: listFor(from) }); return true;
    case "deedNames": {
      if (!askedAt[from] || Date.now() - askedAt[from] > 60000) return true;
      const list = (Array.isArray(m.list) ? m.list : []).slice(0, 60).map((p) => {
        const a = Array.isArray(p) ? p : [], x = (a[1] && typeof a[1] === "object" ? a[1] : {}) as Record<string, unknown>;
        return [Number(a[0]), { n: oneLine(x.n, NAME_LEN), must: x.must === true, by: isMember(x.by) ? (x.by as number) : 0, t: typeof x.t === "number" ? x.t : 0 }] as [number, Named];
      }).filter(([k, x]) => isMember(k) && x.n);
      theirs[from] = { at: now(), no: false, list }; changed(); return true;
    }
    case "deedNamesNo": if (askedAt[from]) { theirs[from] = { at: now(), no: true, list: [] }; changed(); } return true;
    case "deedNameSaid": if (askedAt[from]) { answers[from] = { ok: m.ok === true, why: oneLine(m.why, 200) }; changed(); } return true;
  }
  return false;
}
// a whisper: !callme <name> (the only name she may use for you), !callme off
export function readNameWhisper(from: number, text: string): string | null {
  const m = /^\s*!callme\b\s*(.*)$/i.exec(text || "");
  if (!m) return null;
  const rest = m[1].trim();
  if (!rest) return "Say what you're to be called: !callme Mistress (or !callme off).";
  if (from !== me() && !may(from, "names")) return "Their Deed doesn't let you name the people they know.";
  const off = /^(off|none|stop)$/i.test(rest);
  return setName(from, from, off ? "" : rest, true) || (off ? "They see your own name again." : "\u{1F465} They call you \u201c" + rest + "\u201d now, and nothin' else.");
}
