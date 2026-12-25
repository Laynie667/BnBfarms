/* WHAT'S IN THIS FILE (ring.ts)
   THE KEY RING AND HARDCORE, one for every farm add-on (moved here from the Dispensary, Dec 24). The rules are the ones
   Laynie set for the Dispensary (Nov 16-17), counted now on the server's clock:
   • Your keyholders: your owner, the proprietors if you're farm stock, and up to ten you add by member number. Only
     outside hardcore can you add or take one off: once you're locked in, who holds your key is locked in with you.
   • Only you switch hardcore on, for yourself, after a plain warning, and only with a keyholder. Then your own
     settings can't be changed by you, and your safeword asks your keyholders to let you out.
   • It ends on its end date (1 to 30 days), or, with none, after 30 days without a keyholder checkin' in. Bein' in the
     same room as one counts by itself (their add-on answers yours); they can check in by beep too.
   • A keyholder can check in, let you out (whatever's holdin' you is lifted: the Dispensary's doses today), set or take
     away the end date, or end it. Every change is shown to you and kept in your Ledger.
   • The game's own safeword always frees your body. In hardcore it doesn't end hardcore: it asks your keyholders.
   Keyholders who run the Deed get its words (deedHard, deedKey...); anybody else gets the Dispensary's (dispHard,
   dispKey...), which their Dispensary or Companion already understands. Beeps carry the same tags as the
   Dispensary's ([fd:check], [fd:letout], [fd:end]).
*/
import { me, myName, nameOf, here, isMember, type Mod } from "./game";
import { PROPRIETORS, CHECK_DAYS, MAX_DAYS, MAX_KEYS, DAY, ASK_GAP } from "./config";
import { st, save, changed, type Ward } from "./store";
import { now, serverKnown } from "./clock";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { ownerOf } from "./ladder";
import { sendTo, beep, read, type Msg } from "./wire";
import { runsDeed } from "./peers";
import { disp, companion } from "./parts";

export const hardOn = (): boolean => st().hard.on;
export function keyholders(): number[] {
  const out: number[] = [], o = ownerOf();
  if (o) out.push(o);
  if (st().stock) for (const p of PROPRIETORS) if (p !== me() && !out.includes(p)) out.push(p);
  for (const k of st().keys) if (k !== me() && !out.includes(k)) out.push(k);
  return out;
}
export const isKey = (mn: unknown): boolean => isMember(mn) && keyholders().includes(mn);
// when it lets go by itself: the end date, or 30 days after the last check-in
export function dueAt(): number { const H = st().hard; return H.until ? H.until : (H.checkAt || H.since || now()) + CHECK_DAYS * DAY; }
export const hardState = (): { on: true; until: number; due: number } | null => (hardOn() ? { on: true, until: st().hard.until, due: dueAt() } : null);

const who = (mn: number): string => (mn === me() ? "you" : nameOf(mn, st().wards[mn] ? st().wards[mn].name : ""));
const days = (n: number): string => n + " day" + (n === 1 ? "" : "s");
const clampDays = (v: unknown): number => Math.max(0, Math.min(MAX_DAYS, Math.round(Number(v) || 0)));

// the Dispensary keeps a copy, so it still holds you if the Deed's ever taken out
function mirror(): void {
  try { const D = disp(); if (D) { const H = st().hard; D.mirror({ on: H.on, since: H.since, until: H.until, checkAt: H.checkAt, keys: st().keys.slice() }); } } catch (e) { /* fine */ }
}
let onHard: () => void = () => {};
export function whenHardChanges(f: () => void): void { onHard = f; }
function hardChanged(): void { mirror(); announce(); try { onHard(); } catch (e) { /* fine */ } }

// ── your keyholders ──────────────────────────────────────
export type KeyWhy = "locked" | "number" | "self" | "already" | "full" | "none";
export function addKey(v: unknown): { ok: boolean; why?: KeyWhy } {
  const mn = Math.round(Number(v));
  if (hardOn()) return { ok: false, why: "locked" };
  if (!isMember(mn)) return { ok: false, why: "number" };
  if (mn === me()) return { ok: false, why: "self" };
  const S = st();
  if (S.keys.includes(mn) || keyholders().includes(mn)) return { ok: false, why: "already" };
  if (S.keys.length >= MAX_KEYS) return { ok: false, why: "full" };
  S.keys.push(mn);
  add(me(), "key", "added " + who(mn) + " (" + mn + ") as a keyholder");
  mirror();
  return { ok: true };
}
export function removeKey(v: unknown): { ok: boolean; why?: KeyWhy } {
  if (hardOn()) return { ok: false, why: "locked" };
  const S = st(), mn = Number(v), i = S.keys.indexOf(mn);
  if (i < 0) return { ok: false, why: "none" };
  S.keys.splice(i, 1);
  add(me(), "key", "took " + who(mn) + " (" + mn + ") off your keyholders");
  mirror();
  return { ok: true };
}

// ── hardcore ─────────────────────────────────────────────
export function lock(d: unknown): { ok: boolean; why?: "on" | "nokey" } {
  if (hardOn()) return { ok: false, why: "on" };
  if (!keyholders().length) return { ok: false, why: "nokey" };
  const t = now(), n = clampDays(d), S = st();
  S.hard = { on: true, since: t, until: n ? t + n * DAY : 0, checkAt: t, ended: S.hard.ended };
  add(me(), "hard", n ? "locked in for " + days(n) : "locked in with no end date", true);
  note("🔒 Hardcore's on. " + (n ? "It ends in " + days(n) + "." : "With no end date, it lets go after " + CHECK_DAYS + " days without a keyholder checkin' in.") +
    " Your keyholders: " + keyholders().map(who).join(", ") + ".");
  hardChanged();
  return { ok: true };
}
export function unlock(by: number, why: string): boolean {
  if (!hardOn()) return false;
  const H = st().hard;
  H.on = false; H.until = 0; H.ended = now();
  add(by, "hard", "hardcore off: " + why, true);
  note("🔓 Hardcore's off (" + why + "). Your settings are yours again, and so is your safeword.");
  hardChanged();
  return true;
}
export function checkIn(by: number): boolean {
  if (!hardOn() || !isKey(by)) return false;
  const H = st().hard, t = now(), last = H.checkAt;
  H.checkAt = t;
  if (t - last > DAY) add(by, "key", "checked in"); else save();
  mirror();
  return true;
}
// every half minute, and only once the server's clock is known
export function tick(): void {
  if (!hardOn() || !serverKnown()) return;
  const H = st().hard, t = now();
  if (H.until && t >= H.until) unlock(me(), "the end date came");
  else if (!H.until && t - (H.checkAt || H.since || t) >= CHECK_DAYS * DAY) unlock(0, CHECK_DAYS + " days without a keyholder checkin' in");
}

// askin' to be let out (your safeword in hardcore, or the button)
let askedAt = 0;
export function askOut(): number {
  if (!hardOn()) return 0;
  const t = Date.now(), keys = keyholders(), name = myName();
  if (t - askedAt < ASK_GAP) { note("🗝️ Your keyholders have already been asked. Hardcore holds till one of them lets you out."); return 0; }
  askedAt = t;
  let n = 0;
  for (const k of keys) {
    if (sendTo(k, runsDeed(k) ? "deedAsk" : "dispAsk", { name })) n++;
    else if (beep(k, "🗝️ " + name + " (" + me() + ") is askin' to be let out of hardcore. With The Farmhand's Deed: open it, Key ring. With the Dispensary: its page, Keys you hold. With the Companion: /keys letout " + me() + ".")) n++;
  }
  add(me(), "ask", "asked to be let out");
  note("🗝️ Hardcore holds. " + (n ? "Your keyholders have been asked to let you out: " + keys.map(who).join(", ") + "." : "None of your keyholders could be reached just now."));
  return n;
}

// tell the keyholders in the room about your hardcore (their add-on checks in by itself)
export function announce(): void {
  const keys = keyholders(), H = st().hard;
  for (const k of keys) {
    if (!here(k)) continue;
    sendTo(k, runsDeed(k) ? "deedHard" : "dispHard", { on: H.on, until: H.until, due: H.on ? dueAt() : 0, keys, name: myName() });
  }
}

// ── a keyholder's word ───────────────────────────────────
type Proto = "deed" | "disp" | "beep";
function stateFor(): Record<string, unknown> {
  let extra: Record<string, unknown> = {};
  try { const D = disp(); if (D) extra = D.keyState() || {}; } catch (e) { extra = {}; }
  let comp: unknown = null; try { const C = companion(); comp = C ? C.hardPrefs() : null; } catch (e) { comp = null; }
  return Object.assign({}, extra, { until: st().hard.until, due: dueAt(), companion: comp });
}
function answer(by: number, proto: Proto, type: "hard" | "state"): void {
  if (proto === "beep") return;
  const deed = proto === "deed";
  if (type === "state") sendTo(by, deed ? "deedKeyState" : "dispKeyState", stateFor());
  else sendTo(by, deed ? "deedHard" : "dispHard", { on: hardOn(), until: st().hard.until, due: hardOn() ? dueAt() : 0, keys: keyholders(), name: myName() });
}
export function onKey(by: number, m: Record<string, unknown>, proto: Proto): boolean {
  if (!isKey(by) || !m) return false;
  const H = st().hard, nm = who(by), act = String(m.do || "");
  if (act === "check") { if (checkIn(by)) answer(by, proto, "hard"); return true; }
  if (!hardOn()) return false;   // outside hardcore your settings are yours
  if (act === "state") { answer(by, proto, "state"); checkIn(by); return true; }
  if (act === "letout") {
    const said: string[] = [];
    try { const D = disp(); if (D) { const n = D.letOut(by); said.push(n + " dose" + (n === 1 ? "" : "s") + " lifted"); } } catch (e) { /* fine */ }
    add(by, "key", "let you out" + (said.length ? " (" + said.join(", ") + ")" : ""), true);
    note("🗝️ " + nm + " let you out: whatever was holdin' you is lifted. Hardcore itself stays on.");
    checkIn(by); changed();
    return true;
  }
  if (act === "end") { checkIn(by); return unlock(by, "ended by " + nm); }
  if (act === "extend") {
    const n = clampDays(m.days), t = now();
    H.until = n ? t + n * DAY : 0; H.checkAt = t;
    add(by, "hard", n ? "set the end to " + days(n) + " from now" : "took the end date away", true);
    note("🗝️ " + nm + " " + (n ? "set your hardcore to end in " + days(n) + "." : "took your end date away. A keyholder checks in every " + CHECK_DAYS + " days instead."));
    hardChanged();
    return true;
  }
  if (act === "set") {
    const said: string[] = [];
    try { const D = disp(); if (D) said.push(...D.keySet(by, m)); } catch (e) { /* fine */ }
    try { const C = companion(); const want = m.companion; if (C && want && typeof want === "object") said.push(...C.setHardPrefs(want as Record<string, boolean>)); } catch (e) { /* fine */ }
    if (!said.length) return true;
    add(by, "set", "changed " + said.join(", "), true);
    note("🗝️ " + nm + " changed your settings: " + said.join("; ") + ".");
    checkIn(by);
    answer(by, proto, "state");
    return true;
  }
  return false;
}

// ── keys you hold (you're somebody's keyholder) ──────────
export const wards = (): Record<string, Ward> => st().wards;
const wardStates: Record<number, Record<string, unknown>> = {};
export const wardState = (mn: number): Record<string, unknown> | null => wardStates[mn] || null;
function onWardHard(from: number, m: Msg, deed: boolean): void {
  const keys = Array.isArray(m.keys) ? m.keys : [];
  const w = wards();
  if (!keys.includes(me()) || !m.on) { if (w[from]) { delete w[from]; save(); } return; }
  const was = w[from], t = now();
  w[from] = { name: oneLine(m.name, 40), until: Number(m.until) || 0, due: Number(m.due) || 0, seen: t, checked: was ? was.checked : 0, asked: was ? was.asked : 0, deed };
  save();
  // checkin' in by bein' here: at most once an hour each
  if (!was || t - (was.checked || 0) > 3600000) { w[from].checked = t; keyDo(from, "check"); }
}
function onWardAsk(from: number): void {
  const w = wards()[from];
  if (!w) return;
  w.asked = now(); save();
  note("🗝️ " + who(from) + " is askin' to be let out of hardcore. Open the Deed (Key ring, Keys you hold) to let them out.");
}
// from the window's buttons: in the room a hidden word, otherwise a beep with a tag
export function keyDo(mn: number, what: "check" | "letout" | "end" | "extend" | "state", data?: Record<string, unknown>): "room" | "beep" | null {
  const w = wards()[mn], deed = runsDeed(mn) || !!(w && w.deed);
  if (sendTo(mn, deed ? "deedKey" : "dispKey", Object.assign({ do: what }, data || {}))) return "room";
  const words: Record<string, string> = { check: "checked in on your hardcore", letout: "let you out", end: "ended your hardcore" };
  if (!words[what]) return null;
  return beep(mn, "🗝️ " + myName() + " " + words[what] + ". [fd:" + what + "]") ? "beep" : null;
}

export function initRing(mod: Mod, more: (m: Msg) => boolean): void {
  try {
    mod.hookFunction("ChatRoomMessage", 11, (args, next) => {
      try {
        const data = args[0];
        if (data && data.Type === "Hidden" && data.Sender !== me()) {
          const m = read(data);
          if (m) {
            if (m.type === "deedKey" || m.type === "dispKey") onKey(m.from, m, m.type === "deedKey" ? "deed" : "disp");
            else if (m.type === "deedHard" || m.type === "dispHard") onWardHard(m.from, m, m.type === "deedHard");
            else if (m.type === "deedKeyState" || m.type === "dispKeyState") { if (wards()[m.from]) { wardStates[m.from] = m; changed(); } }
            else if (m.type === "deedAsk" || m.type === "dispAsk") onWardAsk(m.from);
            else more(m);
          }
        }
      } catch (e) { console.warn("[Deed] a message:", e); }
      return next(args);
    });
  } catch (e) { console.warn("[Deed] keyholders can't reach you:", e); }
  // a keyholder's beep with the tag: do it, and tidy the tag off before the game shows it
  try {
    mod.hookFunction("ServerAccountBeep", 11, (args, next) => {
      try {
        const d = args[0], t = d && typeof d.Message === "string" ? /\s*\[fd:(check|letout|end)\]\s*$/.exec(d.Message) : null;
        if (d && t) { if (isKey(d.MemberNumber)) onKey(d.MemberNumber, { do: t[1] }, "beep"); d.Message = d.Message.slice(0, t.index); }
      } catch (e) { /* the beep as it is */ }
      return next(args);
    });
  } catch (e) { /* beeps can't carry it: the room still does */ }
}
// (for the tests)
export const _resetAsk = (): void => { askedAt = 0; };
