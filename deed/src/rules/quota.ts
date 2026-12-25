/* WHAT'S IN THIS FILE (rules/quota.ts)
   QUOTAS (Dec 25): a group of the Rule book, so who may set one, your limits, hardcore, when it holds and what missin'
   it brings are all the Rule book's own.
   • The farm's two, kept by the farm girl: your daily milk quota and your quota as a sex drone (uses a shift). Set here,
     your Deed tells her, from your own account (deedQuota). She judges them as she always has (milk at the farm's
     midnight, on days you were on the farm a proper while; the drone one at clock-off), and tells your Deed when you
     came up short (deedQuotaMiss, or with her welcome if you weren't in her room then). She takes a raise from
     anybody; a cut only when somebody else set it, never from you yourself, and never below what her staff set.
     Switched off here, it goes back to the farm's own (if it was the Deed's that was in).
   • The Deed's own, counted here: orgasms (at least, or no more than), bein' used, sayin' a line, time on your knees,
     time in gear, time on the farm, loads taken (your Dispensary counts those).
   A day is your clock's day. A day's judged only if you were in a room at least so long that day (each quota says how
   long); short, it's a break. "No more than" breaks each time you go over.
     you → her   deedQuota { milk?: mL | "default", drone?: uses | "default", by }
     her → you   deedQuotaOk { milk?: { ok, q, why }, drone?: { ok, n, why }, quota }   deedQuotaMiss { k, got, q, at }
                 deedWelcome { ..., quota: { milk: { q, got } | null, drone: { n, got } }, miss: [{ k, got, q, at }] }
*/
import { W, me, here, inRoom, isMember, type Mod } from "../game";
import { BOT } from "../config";
import { st } from "../store";
import { now } from "../clock";
import { note, oneLine } from "../text";
import { sendTo, type Msg } from "../wire";
import { whenWelcome } from "../farm";
import { disp } from "../parts";
import { register, holds, setting, state, breach, memo, remember, defOf } from "./engine";
import { spoken } from "./speech";
import { UNITS, amountIn } from "./punish";
import type { RuleDef, SetDef } from "./types";

const Q = (d: Omit<RuleDef, "group" | "canEnforce" | "canLog"> & { from?: string }): RuleDef => ({ group: "quota", canEnforce: false, canLog: true, from: "the farm", ...d });
const ON_FOR = (def: number): SetDef => ({ id: "minOn", kind: "number", label: "A day counts only if you're in a room at least (minutes)", def, min: 0, max: 600 });
const UNIT_OPTS = Object.keys(UNITS).map((k) => ({ id: k, label: UNITS[k][2] }));
const GEAR_OPTS = [{ id: "arms", label: "arms bound" }, { id: "gag", label: "gagged" }, { id: "blind", label: "blindfolded" }, { id: "chaste", label: "in chastity" }, { id: "any", label: "in any restraint" }];
export const MILK_MAX = 20000, DRONE_MAX = 30;

// ── what the Deed counts today ──
type Counts = { orgasm: number; used: number; say: number; kneel: number; gear: Record<string, number>; farm: number; on: number; l0: number };
const fresh = (): Counts => ({ orgasm: 0, used: 0, say: 0, kneel: 0, gear: {}, farm: 0, on: 0, l0: loadsNow() });
const dayOf = (t: number): string => { const d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
let C: Counts | null = null, cDay = "";
function counts(): Counts {
  if (!C) {
    try { const o = JSON.parse(String(memo("qCount") || "null")); if (o && typeof o === "object" && typeof o.d === "string") { C = Object.assign(fresh(), o.c || {}); cDay = o.d; } } catch (e) { /* fresh */ }
    if (!C) { C = fresh(); cDay = dayOf(now()); }
  }
  return C;
}
const keep = (soon?: boolean): void => remember("qCount", JSON.stringify({ d: cDay, c: counts() }), soon);
function loadsNow(): number { try { const d = disp(); return d && typeof d.loads === "function" ? Number(d.loads()) || 0 : -1; } catch (e) { return -1; } }
const loadsToday = (c: Counts): number => { const n = loadsNow(); return n < 0 || c.l0 < 0 ? 0 : Math.max(0, n - c.l0); };
const mins = (m: number): string => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h ? h + " h" + (r ? " " + r + " min" : "") : Math.round(m) + " min"; };

// ── what the farm last said ──
type Farm = { milk: { q: number; got: number } | null; drone: { n: number; got: number } | null; at: number };
function farmWord(): Farm | null { try { const o = JSON.parse(String(memo("qFarm") || "null")); return o && typeof o === "object" ? o : null; } catch (e) { return null; } }
function heardFarm(q: unknown): void {
  if (!q || typeof q !== "object") return;
  const x = q as Record<string, any>, n = (v: unknown, hi: number): number => (typeof v === "number" && isFinite(v) ? Math.max(-1, Math.min(hi, Math.round(v))) : 0);
  const f: Farm = { milk: x.milk && typeof x.milk === "object" ? { q: n(x.milk.q, 1e6), got: n(x.milk.got, 1e6) } : null,
    drone: x.drone && typeof x.drone === "object" ? { n: n(x.drone.n, 100), got: n(x.drone.got, 1000) } : null, at: now() };
  remember("qFarm", JSON.stringify(f));
}
const milkWant = (): number => Math.min(MILK_MAX, Math.round(Number(setting("quota.milk", "amount")) * (UNITS[String(setting("quota.milk", "unit"))] || UNITS.ml)[0]));
const unitOf = (): string => String(setting("quota.milk", "unit") || "ml");

export const QUOTAS: RuleDef[] = [
  Q({ id: "quota.milk", name: "Milk quota", about: "Your milk quota at the farm, a day. The farm girl keeps it and judges it, as she always has; short is a naughty mark there, and a break here.",
    settings: [{ id: "amount", kind: "number", label: "How much a day", def: 1000, min: 0, max: MILK_MAX, dec: 2 }, { id: "unit", kind: "choice", label: "Measured in", def: "ml", options: UNIT_OPTS }],
    status: () => {
      if (!st().stock) return "Only for the farm's stock: you're not on its books.";
      const f = farmWord();
      if (!f) return "The farm girl hasn't said yet: she'll take it next time you're with her.";
      if (!f.milk) return "The farm says you don't make milk, so there's no quota to keep.";
      return "At the farm: " + amountIn(f.milk.got, unitOf()) + " of " + amountIn(f.milk.q, unitOf()) + " in the pail today (her word, " + mins((now() - f.at) / 60000) + " ago).";
    } }),
  Q({ id: "quota.drone", name: "Sex drone quota", about: "Your quota as a sex drone at the farm: uses a shift. Short when you clock off, you owe strokes there (if your corrections are on), and it's a break here.",
    settings: [{ id: "uses", kind: "number", label: "Uses a shift", def: 3, min: 0, max: DRONE_MAX }],
    status: () => {
      if (!st().stock) return "Only for the farm's stock: you're not on its books.";
      const f = farmWord();
      if (!f || !f.drone) return "The farm girl hasn't said yet: she'll take it next time you're with her.";
      return "At the farm: " + f.drone.n + " a shift" + (f.drone.got >= 0 ? ", " + f.drone.got + " so far this shift" : "") + ".";
    } }),
  Q({ id: "quota.orgasm", name: "Orgasms", about: "So many a day: at least that many (short at the day's end is a break), or no more than that many (each one over is a break). Ruined ones don't count.", from: "the Deed",
    settings: [{ id: "how", kind: "choice", label: "", def: "least", options: [{ id: "least", label: "at least" }, { id: "most", label: "no more than" }] },
      { id: "n", kind: "number", label: "Orgasms a day", def: 3, min: 0, max: 50 }, ON_FOR(60)],
    status: () => "Today: " + counts().orgasm + (setting("quota.orgasm", "how") === "most" ? ", no more than " : " of ") + setting("quota.orgasm", "n") + "." }),
  Q({ id: "quota.used", name: "Bein' used", about: "Things others do to you (any activity on you by somebody else), so many a day.", from: "the Deed",
    settings: [{ id: "n", kind: "number", label: "Times a day", def: 10, min: 1, max: 500 }, ON_FOR(60)],
    status: () => "Today: " + counts().used + " of " + setting("quota.used", "n") + "." }),
  Q({ id: "quota.say", name: "Say it", about: "Say this so many times a day (out loud or whispered: each message with it in counts once).", from: "the Deed",
    settings: [{ id: "line", kind: "text", label: "What to say", def: "I'm a good girl.", maxLen: 120 }, { id: "n", kind: "number", label: "Times a day", def: 5, min: 1, max: 100 }, ON_FOR(30)],
    status: () => "Today: " + counts().say + " of " + setting("quota.say", "n") + "." }),
  Q({ id: "quota.kneel", name: "Time on your knees", about: "So long on your knees, a day.", from: "the Deed",
    settings: [{ id: "mins", kind: "number", label: "Minutes a day", def: 30, min: 1, max: 1440 }, ON_FOR(60)],
    status: () => "Today: " + mins(counts().kneel) + " of " + mins(Number(setting("quota.kneel", "mins"))) + "." }),
  Q({ id: "quota.gear", name: "Time in gear", about: "So long bound, gagged, blindfolded or locked in chastity, a day.", from: "the Deed",
    settings: [{ id: "what", kind: "choice", label: "In what", def: "arms", options: GEAR_OPTS }, { id: "mins", kind: "number", label: "Minutes a day", def: 60, min: 1, max: 1440 }, ON_FOR(60)],
    status: () => "Today: " + mins(counts().gear[String(setting("quota.gear", "what"))] || 0) + " of " + mins(Number(setting("quota.gear", "mins"))) + "." }),
  Q({ id: "quota.farm", name: "Time on the farm", about: "So long in the farm girl's room, a day.", from: "the Deed",
    settings: [{ id: "mins", kind: "number", label: "Minutes a day", def: 60, min: 1, max: 1440 }, ON_FOR(30)],
    status: () => "Today: " + mins(counts().farm) + " of " + mins(Number(setting("quota.farm", "mins"))) + "." }),
  Q({ id: "quota.loads", name: "Loads taken", about: "So many loads a day, in any hole (your Dispensary counts them, so it needs the Dispensary).", from: "the Deed",
    settings: [{ id: "n", kind: "number", label: "Loads a day", def: 3, min: 1, max: 100 }, ON_FOR(60)],
    status: () => loadsNow() < 0 ? "Needs the Dispensary (0.37.0 or later) to count your loads." : "Today: " + loadsToday(counts()) + " of " + setting("quota.loads", "n") + "." }),
];
register(...QUOTAS);

// ── a day's end: each of the Deed's own quotas that holds, judged ──
const OWN = ["quota.orgasm", "quota.used", "quota.say", "quota.kneel", "quota.gear", "quota.farm", "quota.loads"];
function shortOf(id: string, c: Counts): [number, number, (n: number) => string] | null {
  const n = (k: string): number => Number(setting(id, k)) || 0, x = (v: number): string => String(v);
  switch (id) {
    case "quota.orgasm": return setting(id, "how") === "most" ? null : [c.orgasm, n("n"), x];
    case "quota.used": return [c.used, n("n"), x];
    case "quota.say": return [c.say, n("n"), x];
    case "quota.kneel": return [Math.floor(c.kneel), n("mins"), mins];
    case "quota.gear": return [Math.floor(c.gear[String(setting(id, "what"))] || 0), n("mins"), mins];
    case "quota.farm": return [Math.floor(c.farm), n("mins"), mins];
    case "quota.loads": return [loadsToday(c), n("n"), x];
  }
  return null;
}
function judge(c: Counts, day: string): string[] {
  const out: string[] = [];
  for (const id of OWN) {
    if (!holds(id) || c.on < (Number(setting(id, "minOn")) || 0)) continue;
    const s = shortOf(id, c);
    if (!s || s[0] >= s[1]) continue;
    const d = defOf(id);
    note("📊 Short on your quota \u201c" + (d ? d.name : id) + "\u201d " + (day === dayOf(now() - 86400000) ? "yesterday" : "on " + day) + ": " + s[2](s[0]) + " of " + s[2](s[1]) + ". That's a break.");
    breach(id, "", false);
    out.push(id);
  }
  return out;
}

// ── countin' ──
function bump(k: "orgasm" | "used" | "say"): void {
  const c = counts(); c[k]++; keep(true);
  if (k === "orgasm" && holds("quota.orgasm") && setting("quota.orgasm", "how") === "most" && c.orgasm > (Number(setting("quota.orgasm", "n")) || 0)) {
    note("📊 That's " + c.orgasm + " today: over your quota of " + setting("quota.orgasm", "n") + ". That's a break.");
    breach("quota.orgasm", "", false);
  }
}
const P = (): any => W.Player as any;
const is = (f: string): boolean => { try { const p = P(); return !!p && typeof p[f] === "function" && !!p[f](); } catch (e) { return false; } };
const geared = (k: string): boolean => k === "arms" ? !!P() && typeof P().CanInteract === "function" && !P().CanInteract() : k === "gag" ? is("IsGagged") : k === "blind" ? is("IsBlind") : k === "chaste" ? is("IsVulvaChaste") : is("IsRestrained");
let lastTick = 0;
export function quotaTick(): void {
  if (!me()) return;
  const t = now(), day = dayOf(t), c = counts();
  if (day !== cDay) {
    // (the day that ended: judged once, then a fresh count)
    if (memo("qJudged") !== cDay) { judge(c, cDay); remember("qJudged", cDay); }
    C = fresh(); cDay = day; keep();
  }
  const dt = lastTick ? Math.min(60, Math.max(0, (Date.now() - lastTick) / 1000)) / 60 : 0;
  lastTick = Date.now();
  if (dt > 0 && inRoom()) {
    c.on += dt;
    if (is("IsKneeling")) c.kneel += dt;
    for (const g of GEAR_OPTS) if (geared(g.id)) c.gear[g.id] = (c.gear[g.id] || 0) + dt;
    if (here(BOT)) c.farm += dt;
    keep();
  }
  if (c.l0 < 0) { c.l0 = loadsNow(); if (c.l0 >= 0) keep(); }
  sendFarm();
}

// ── the farm's two: told to the farm girl when they change ──
let askedAt = 0;
function farmSig(): Record<string, unknown> {
  const m = state("quota.milk"), d = state("quota.drone"), o: Record<string, unknown> = {};
  o.milk = m.on ? milkWant() : "default";
  o.drone = d.on ? Math.max(0, Math.min(DRONE_MAX, Number(setting("quota.drone", "uses")) || 0)) : "default";
  return o;
}
export function sendFarm(force?: boolean): boolean {
  if (!st().stock || !here(BOT)) return false;
  const o = farmSig(), sig = JSON.stringify(o), was = memo("qSent");
  if (!force && sig === was) return false;
  if (was === undefined && o.milk === "default" && o.drone === "default") return false;   // (nothin' of the Deed's ever went in)
  if (!force && Date.now() - askedAt < 60000) return false;
  askedAt = Date.now();
  const m = state("quota.milk"), d = state("quota.drone");
  const by = (s: { by: number }): number => (isMember(s.by) ? s.by : me());
  return sendTo(BOT, "deedQuota", { milk: o.milk, drone: o.drone, byMilk: by(m), byDrone: by(d), by: by(m.at >= d.at ? m : d) });
}
const REFUSE: Record<string, string> = {
  self: "you can raise your own, never lower it",
  staff: "the farm's staff set it, and only they (or your owner) lower it",
  nomilk: "the farm says you don't make milk",
  books: "you're not on the farm's books",
};
function onQuotaOk(m: Msg): void {
  remember("qSent", JSON.stringify(farmSig()));
  heardFarm(m.quota);
  const f = farmWord();
  for (const k of ["milk", "drone"] as const) {
    const r = m[k] as { ok?: boolean; why?: string } | undefined;
    if (!r || r.ok) continue;
    const at = k === "milk" ? (f && f.milk ? amountIn(f.milk.q, unitOf()) : "") : (f && f.drone ? f.drone.n + " a shift" : "");
    note("📊 The farm kept your " + (k === "milk" ? "milk" : "sex drone") + " quota" + (at ? " at " + at : "") + ": " + (REFUSE[String(r.why)] || "it wouldn't take that") + ".");
  }
  if (m.why === "books") note("📊 The farm girl says you're not on her books, so she keeps no quota of yours.");
}
function missed(x: unknown): void {
  if (!x || typeof x !== "object") return;
  const o = x as Record<string, unknown>, at = Number(o.at) || 0;
  if (at && at <= (Number(memo("qMissAt")) || 0)) return;
  if (at) remember("qMissAt", at);
  const id = o.k === "milk" ? "quota.milk" : o.k === "drone" ? "quota.drone" : "";
  if (!id || !holds(id)) return;
  const got = Number(o.got) || 0, q = Number(o.q) || 0;
  note("📊 The farm girl says you came up short on your " + (id === "quota.milk" ? "milk quota: " + amountIn(got, unitOf()) + " of " + amountIn(q, unitOf()) : "sex drone quota: " + got + " of " + q + " uses that shift") + ". That's a break.");
  breach(id, "", false);
}
export function onQuotaMsg(m: Msg): boolean {
  if (m.from !== BOT) return false;
  if (m.type === "deedQuotaOk") { onQuotaOk(m); return true; }
  if (m.type === "deedQuotaMiss") { missed(m); return true; }
  return false;
}

// ── watchin' for what counts ──
export function initQuotas(mod: Mod): void {
  whenWelcome((m) => { heardFarm(m.quota); if (Array.isArray(m.miss)) for (const x of m.miss.slice(0, 10)) missed(x); });
  try {
    mod.hookFunction("ActivityOrgasmStart", 5, (args, next) => {
      const c = args[0] as any, ruined = !!(W as any).ActivityOrgasmRuined;
      const r = next(args);
      try { if (c && typeof c.IsPlayer === "function" && c.IsPlayer() && !ruined) bump("orgasm"); } catch (e) { /* fine */ }
      return r;
    });
  } catch (e) { /* an older game */ }
  mod.hookFunction("ChatRoomMessage", 9, (args, next) => {
    const r = next(args), d = args[0] as Record<string, any>;
    try {
      if (d && me()) {
        if (d.Type === "Activity" && typeof d.Sender === "number" && d.Sender !== me() && Array.isArray(d.Dictionary)) {
          const e = d.Dictionary.find((x: any) => x && x.TargetCharacter != null);
          if (e && Number(e.TargetCharacter) === me()) bump("used");
        } else if (d.Sender === me() && (d.Type === "Chat" || d.Type === "Whisper") && typeof d.Content === "string" && holds("quota.say")) {
          const want = plain(String(setting("quota.say", "line") || ""));
          if (want && plain(spoken(d.Content)).includes(want)) bump("say");
        }
      }
    } catch (e) { /* fine */ }
    return r;
  });
}
const plain = (t: string): string => oneLine(t, 400).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();

// (the tests)
export const _quota = { counts: (): Counts => counts(), day: (): string => cDay, setDay: (d: string): void => { cDay = d; }, judge: (): string[] => judge(counts(), cDay), reset: (): void => { C = null; cDay = ""; lastTick = 0; askedAt = 0; }, bump };
