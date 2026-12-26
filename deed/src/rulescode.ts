/* WHAT'S IN THIS FILE (rulescode.ts)
   THE RULE BOOK AS A CODE (Dec 25, like BCX's export and import; Laynie said yes). The rules that are on, each with how
   it's set, enforced or logged, and its own "when", packed in a line of text to keep or pass about. Put back on (yours,
   or somebody's from their page, in one message) rule by rule through the Rule book's own doors, so what you may not
   set stays as it is: limits, rules a Deed holds, hardcore, and who has the say. Rules already on that the code hasn't
   are left alone. Punishments aren't in it (they're their own page).
*/
import { W, isMember } from "./game";
import { allDefs, setRule, type RulePatch } from "./rules/engine";
import { type RuleState } from "./rules/types";
import { sendTo, type Msg } from "./wire";
import { changed } from "./store";
import { oneLine } from "./text";

export const CODE_HEAD = "FDR1.", CODE_MAX = 30000;
const LZ = () => W.LZString || null;

export function codeOf(rules: Record<string, RuleState>): string {
  const out: Record<string, RulePatch> = {};
  const ids = new Set(allDefs().map((d) => d.id));
  for (const [id, s] of Object.entries(rules)) {
    if (!s || !s.on || !ids.has(id)) continue;
    out[id] = { on: true, enforce: !!s.enforce, log: !!s.log, set: s.set, own: !!s.own, ...(s.own ? { cond: s.cond } : {}) };
  }
  const z = LZ();
  return z ? CODE_HEAD + z.compressToBase64(JSON.stringify({ v: 1, rules: out })) : "";
}
export function readCode(code: string): Record<string, RulePatch> | null {
  const c = String(code || "").replace(/\s+/g, "");
  if (!c.startsWith(CODE_HEAD) || c.length > CODE_MAX) return null;
  try {
    const z = LZ(), txt = z && z.decompressFromBase64(c.slice(CODE_HEAD.length));
    const o = txt ? JSON.parse(txt) : null;
    if (!o || typeof o !== "object" || !o.rules || typeof o.rules !== "object") return null;
    const ids = new Set(allDefs().map((d) => d.id)), out: Record<string, RulePatch> = {};
    for (const [id, p] of Object.entries(o.rules as Record<string, unknown>).slice(0, 200)) {
      if (!ids.has(id) || !p || typeof p !== "object") continue;
      const x = p as Record<string, unknown>;
      out[id] = { on: true, enforce: x.enforce === true, log: x.log === true, ...(x.set && typeof x.set === "object" ? { set: x.set as Record<string, unknown> } : {}),
        own: x.own === true, ...(x.own === true && x.cond && typeof x.cond === "object" ? { cond: x.cond } : {}) } as RulePatch;
    }
    return out;
  } catch (e) { return null; }
}
export interface Put { done: number; same: number; skipped: number; why: string; }
export function putCode(by: number, code: string): Put {
  const r = readCode(code);
  if (!r) return { done: 0, same: 0, skipped: 0, why: "That isn't a Rule book code (they start " + CODE_HEAD + ")." };
  const out: Put = { done: 0, same: 0, skipped: 0, why: "" };
  for (const [id, p] of Object.entries(r)) {
    const why = setRule(by, id, p);
    if (!why) out.done++; else if (why === "same") out.same++; else out.skipped++;
  }
  return out;
}
export const putWords = (p: Put): string => p.why || (p.done ? p.done + " rule" + (p.done === 1 ? "" : "s") + " put on or changed" : "Nothin' changed")
  + (p.same ? ", " + p.same + " already so" : "") + (p.skipped ? ", " + p.skipped + " left as they were (a limit, a Deed holds it, or no say)" : "") + ".";

// ── somebody's, from their page ──
const answers: Record<number, { at: number; p: Put }> = {};
export const codeAnswer = (mn: number): Put | null => (answers[mn] && Date.now() - answers[mn].at < 120000 ? answers[mn].p : null);
export const sendCode = (mn: number, code: string): boolean => { delete answers[mn]; return sendTo(mn, "deedRulesCode", { code: String(code).replace(/\s+/g, "").slice(0, CODE_MAX) }); };
export function onCodeMsg(m: Msg): boolean {
  if (m.type === "deedRulesCode") { sendTo(m.from, "deedRulesCodeSaid", putCode(m.from, String(m.code || "")) as unknown as Record<string, unknown>); return true; }
  if (m.type === "deedRulesCodeSaid") {
    if (!isMember(m.from)) return true;
    const n = (v: unknown): number => (typeof v === "number" && v >= 0 && v < 1000 ? Math.floor(v) : 0);
    answers[m.from] = { at: Date.now(), p: { done: n(m.done), same: n(m.same), skipped: n(m.skipped), why: oneLine(m.why, 200) } };
    changed(); return true;
  }
  return false;
}
