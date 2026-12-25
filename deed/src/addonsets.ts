/* WHAT'S IN THIS FILE (addonsets.ts)
   YOUR ADD-ON SETTINGS, FOR YOUR KEYHOLDERS (Dec 25, Laynie: "it would be helpful if keyholders could open the
   farmhand companion settings, dispensary settings, and deed settings to alter them ... of the ones they hold keys
   for"). Somebody your Deed says may ("Change your add-on settings": your owner and keyholders unless you say
   otherwise; any keyholder while you're in hardcore) opens your settings from your Deed's page:
   • The Companion: what the farm may do to you (real gear, marks, ink, strippin', your shape, your face...), and the
     farm's switches (breedable, traps, potions...), asked of the farm girl as if you'd said them.
   • The Dispensary: who can dose you, its clock, and which doses can take you.
   • Your Deed itself: its Rule book, punishments, shifts, orders and say-sos are on your Deed's page already, each
     with its own say-so.
   Never: your limits, your privacy, or how things look and sound on your own screen. Every change is shown to you and
   written in your Ledger. Outside hardcore, your safeword puts back every setting they changed (what was there before
   the first change since your last safeword), unless you've changed it yourself since.
     deedSetsAsk {} → deedSets { may, comp, disp, hard, said? }      deedSetsSet { comp?: {id: bool}, disp?: {who?, clock?, off?} }
*/
import { me, isMember, here, who } from "./game";
import { st, save, changed } from "./store";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { may } from "./perms";
import { hardOn } from "./ring";
import { companion, disp } from "./parts";
import { sendTo, type Msg } from "./wire";

export interface SetItem { id: string; label: string; on: boolean; hint?: string; }
export interface SetGroup { id: string; name: string; items: SetItem[]; }
export interface DispView { who: string; whoOpts: { id: string; label: string }[]; clock: string; doses: { id: string; label: string; on: boolean }[]; }
export interface SetsView { may: boolean; comp: SetGroup[] | null; disp: DispView | null; hard: boolean; said?: string[]; }
type DispWant = { who?: string; clock?: string; off?: Record<string, boolean> };

export const maySet = (by: number): boolean => isMember(by) && by !== me() && may(by, "settings");

// ── your side ──
function compView(): SetGroup[] | null {
  try {
    const C = companion();
    if (!C) return null;
    if (typeof C.remotePrefs === "function") return C.remotePrefs();
    const h = C.hardPrefs();   // (an older Companion: only the switches hardcore freezes)
    return [{ id: "farm", name: "What the farm may do to them", items: Object.entries(h || {}).filter(([id]) => id !== "off").map(([id, x]) => ({ id, label: String(x.label), on: !!x.on })) }];
  } catch (e) { return null; }
}
function dispView(): DispView | null {
  try {
    const D = disp();
    if (!D) return null;
    const s = D.keyState() as Record<string, unknown>, off = (s.off && typeof s.off === "object" ? s.off : {}) as Record<string, boolean>;
    const ladder = typeof D.ladder === "function" ? D.ladder() : [], book = typeof D.book === "function" ? D.book() : [];
    const whoNow = String(s.who || "");
    return { who: whoNow, whoOpts: ladder.length ? ladder : whoNow ? [{ id: whoNow, label: whoNow }] : [], clock: String(s.clock || "online"),
      doses: book.map((b) => ({ id: b.id, label: (b.icon ? b.icon + " " : "") + b.label, on: !off[b.id] })) };
  } catch (e) { return null; }
}
export const setsView = (by: number): SetsView => (maySet(by) ? { may: true, comp: compView(), disp: dispView(), hard: hardOn() } : { may: false, comp: null, disp: null, hard: hardOn() });

// what they were before a keyholder's first change since your last safeword (outside hardcore): put back by it
interface Before { comp: Record<string, boolean>; disp: DispWant & { off: Record<string, boolean> }; set: Record<string, boolean | string>; }
const KEY = "kset";
function before(): Before {
  try { const v = st().memo[KEY]; if (typeof v === "string") { const o = JSON.parse(v); if (o && typeof o === "object") return { comp: o.comp || {}, disp: { ...(o.disp || {}), off: (o.disp && o.disp.off) || {} }, set: o.set || {} }; } } catch (e) { /* fine */ }
  return { comp: {}, disp: { off: {} }, set: {} };
}
const keep = (b: Before): void => { const s = JSON.stringify(b); if (s.length < 20000) st().memo[KEY] = s; };
function remember(comp: Record<string, boolean>, dw: DispWant): void {
  if (hardOn()) return;   // (in hardcore your keyholders' word holds: the safeword doesn't undo it)
  const b = before(), cv = compView(), dv = dispView();
  const nowOf = (id: string): boolean | undefined => { for (const g of cv || []) for (const it of g.items) if (it.id === id) return it.on; return undefined; };
  for (const [id, v] of Object.entries(comp)) { const was = nowOf(id); if (was !== undefined && was !== v && !(id in b.comp)) b.comp[id] = was; }
  if (dv) {
    if (typeof dw.who === "string" && dw.who !== dv.who && b.disp.who === undefined) b.disp.who = dv.who;
    if (typeof dw.clock === "string" && dw.clock !== dv.clock && b.disp.clock === undefined) b.disp.clock = dv.clock;
    for (const [id, v] of Object.entries(dw.off || {})) { const d = dv.doses.find((x) => x.id === id); if (d && !d.on !== v && !(id in b.disp.off)) b.disp.off[id] = !d.on; }
  }
  // (what they set it to: if you change it yourself after, the safeword leaves yours be)
  for (const [id, v] of Object.entries(comp)) b.set["c:" + id] = v;
  if (typeof dw.who === "string") b.set["d:who"] = dw.who;
  if (typeof dw.clock === "string") b.set["d:clock"] = dw.clock;
  for (const [id, v] of Object.entries(dw.off || {})) b.set["d:off:" + id] = v;
  keep(b);
}
// clean what they sent: only switches that exist, only true/false
function cleanComp(v: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {}, o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  for (const [k, x] of Object.entries(o).slice(0, 60)) if (/^(sw:)?[a-zA-Z]{2,20}$/.test(k) && k !== "off" && typeof x === "boolean") out[k] = x;   // (whether the Companion runs is theirs alone)
  return out;
}
function cleanDisp(v: unknown): DispWant {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {}, out: DispWant = {};
  if (typeof o.who === "string" && /^[a-z]{1,12}$/.test(o.who)) out.who = o.who;
  if (o.clock === "real" || o.clock === "online") out.clock = o.clock;
  if (o.off && typeof o.off === "object") { const f: Record<string, boolean> = {}; for (const [k, x] of Object.entries(o.off as Record<string, unknown>).slice(0, 60)) if (/^[a-zA-Z0-9_]{1,30}$/.test(k) && typeof x === "boolean") f[k] = x; out.off = f; }
  return out;
}
// a keyholder's word: what changed, in words ("" when it isn't theirs to say)
export function applySets(by: number, compW: unknown, dispW: unknown): string[] | null {
  if (!maySet(by)) return null;
  const comp = cleanComp(compW), dw = cleanDisp(dispW), said: string[] = [];
  remember(comp, dw);
  try { const C = companion(); if (C && Object.keys(comp).length) said.push(...(typeof C.setRemotePrefs === "function" ? C.setRemotePrefs(comp) : C.setHardPrefs(comp))); } catch (e) { /* fine */ }
  try { const D = disp(); if (D && (dw.who || dw.clock || dw.off)) said.push(...D.keySet(by, dw as Record<string, unknown>)); } catch (e) { /* fine */ }
  if (said.length) {
    add(by, "set", "changed your add-on settings: " + said.join(", "), true);
    note("🔧 " + who(by) + " changed your settings: " + said.join("; ") + "." + (hardOn() ? "" : " Your safeword puts them back."));
    changed();
  }
  return said;
}
// the safeword, outside hardcore: every setting a keyholder changed goes back as it was (unless you've changed it since)
export function setsSafeword(): string[] {
  if (hardOn()) return [];
  const b = before(), v = st().memo[KEY];
  if (typeof v !== "string") return [];
  delete st().memo[KEY]; save();
  const cv = compView(), dv = dispView(), said: string[] = [];
  const nowOf = (id: string): boolean | undefined => { for (const g of cv || []) for (const it of g.items) if (it.id === id) return it.on; return undefined; };
  const comp: Record<string, boolean> = {};
  for (const [id, was] of Object.entries(b.comp)) if (nowOf(id) === b.set["c:" + id]) comp[id] = was;
  const dw: DispWant = {};
  if (dv) {
    if (b.disp.who !== undefined && dv.who === b.set["d:who"]) dw.who = b.disp.who;
    if (b.disp.clock !== undefined && dv.clock === b.set["d:clock"]) dw.clock = b.disp.clock;
    const off: Record<string, boolean> = {};
    for (const [id, wasOff] of Object.entries(b.disp.off)) { const d = dv.doses.find((x) => x.id === id); if (d && !d.on === b.set["d:off:" + id]) off[id] = wasOff; }
    if (Object.keys(off).length) dw.off = off;
  }
  try { const C = companion(); if (C && Object.keys(comp).length) said.push(...(typeof C.setRemotePrefs === "function" ? C.setRemotePrefs(comp) : C.setHardPrefs(comp))); } catch (e) { /* fine */ }
  try { const D = disp(); if (D && (dw.who || dw.clock || dw.off)) said.push(...D.keySet(me(), dw as Record<string, unknown>)); } catch (e) { /* fine */ }
  if (said.length) add(me(), "safe", "the safeword put back your add-on settings: " + said.join(", "), true);
  return said;
}

// ── somebody else's (you hold their key) ──
const theirs: Record<number, SetsView & { at: number }> = {};
const asked: Record<number, number> = {};
export const theirSets = (mn: number): (SetsView & { at: number }) | null => theirs[mn] || null;
export function askSets(mn: number): boolean { asked[mn] = Date.now(); return sendTo(mn, "deedSetsAsk", {}); }
export function sendSets(mn: number, comp: Record<string, boolean> | null, dw: DispWant | null): boolean {
  asked[mn] = Date.now();
  const m: Record<string, unknown> = {};
  if (comp) m.comp = comp;
  if (dw) m.disp = dw;
  return sendTo(mn, "deedSetsSet", m);
}
// what came back, cleaned (it's their Deed's word, shown to you as text only)
function readView(m: Msg): SetsView {
  const groups = Array.isArray(m.comp) ? (m.comp as unknown[]).slice(0, 6).map((g) => {
    const o = (g && typeof g === "object" ? g : {}) as Record<string, unknown>;
    return { id: oneLine(o.id, 20), name: oneLine(o.name, 60), items: (Array.isArray(o.items) ? o.items : []).slice(0, 60).map((x) => {
      const i = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
      return { id: oneLine(i.id, 30), label: oneLine(i.label, 60), on: i.on === true, hint: i.hint ? oneLine(i.hint, 160) : undefined };
    }).filter((i) => i.id && i.label) };
  }) : null;
  const d = m.disp && typeof m.disp === "object" ? (m.disp as Record<string, unknown>) : null;
  const dv: DispView | null = d ? {
    who: oneLine(d.who, 12), clock: oneLine(d.clock, 10),
    whoOpts: (Array.isArray(d.whoOpts) ? d.whoOpts : []).slice(0, 12).map((x) => { const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>; return { id: oneLine(o.id, 12), label: oneLine(o.label, 60) }; }).filter((x) => x.id),
    doses: (Array.isArray(d.doses) ? d.doses : []).slice(0, 60).map((x) => { const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>; return { id: oneLine(o.id, 30), label: oneLine(o.label, 60), on: o.on === true }; }).filter((x) => x.id),
  } : null;
  return { may: m.may === true, comp: groups, disp: dv, hard: m.hard === true, said: Array.isArray(m.said) ? (m.said as unknown[]).slice(0, 20).map((x) => oneLine(x, 160)) : undefined };
}

export function onSetsMsg(m: Msg): boolean {
  if (m.type === "deedSetsAsk") { if (here(m.from)) sendTo(m.from, "deedSets", setsView(m.from) as unknown as Record<string, unknown>); return true; }
  if (m.type === "deedSetsSet") {
    const said = here(m.from) ? applySets(m.from, m.comp, m.disp) : null;
    sendTo(m.from, "deedSets", { ...setsView(m.from), said: said || [] } as unknown as Record<string, unknown>);
    return true;
  }
  if (m.type === "deedSets") {
    if (!asked[m.from] || Date.now() - asked[m.from] > 120000) return true;
    theirs[m.from] = { ...readView(m), at: Date.now() };
    changed();
    return true;
  }
  return false;
}
