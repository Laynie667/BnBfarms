/* WHAT'S IN THIS FILE (parts.ts)
   THE FARM'S OTHER ADD-ONS ON ONE KEY RING. Hardcore and your keyholders live in the Deed; the Dispensary and the
   Companion plug in:
   • The Dispensary (0.33.0 and up, its deedPart()): a keyholder lettin' you out lifts every dose in you; a keyholder's
     word on your Dispensary settings is passed to it; and it keeps a copy of your hardcore and keys, so it still holds
     if the Deed's ever taken out.
   • The Companion: its game-rule switches stay as they were while you're in hardcore, and a keyholder can set them.
*/
import { W } from "./game";

// a dose in the Dispensary's book: lscg (LSCG's own gives it, so no pick or length of ours), choices (its part, spot,
// stuff or animal: what a bottle's words would pick)
export interface BookDose { id: string; label: string; icon: string; mins: number; instant?: boolean; lscg?: boolean; choices?: { v: string; label: string }[];
  load?: { holes: { v: string; label: string }[]; amounts: { v: string; label: string }[] }; }   // (the Seed dose: where, how much)
export interface DispPart {
  letOut(by: number): number;
  keySet(by: number, m: Record<string, unknown>): string[];
  keyState(): Record<string, unknown>;
  mirror(h: { on: boolean; since: number; until: number; checkAt: number; keys: number[] }): void;
  stock(): boolean;
  // 0.34.0 and up: the Deed's dose punishments go through the Dispensary's own "who can dose you"
  book?(): BookDose[];
  mayDose?(mn: number): boolean;
  safeAt?(): number;   // when the Dispensary's own safeword last lifted every dose (Date.now)
  dose?(id: string, strength: string, by: number, also: number, how?: string, o?: { p?: string; mins?: number; hook?: string[] }): { ok: boolean; id: string; why: string; kept?: boolean };
  endDoses?(ids: string[]): number;
  // 0.37.0 and up: loads taken, ever (the quota for loads counts a day's)
  loads?(): number;
  // 0.40.0 and up: the words for "who can dose you"
  ladder?(): { id: string; label: string }[];
}
export const dosing = (): DispPart | null => { const d = disp(); return d && typeof d.dose === "function" && typeof d.book === "function" ? d : null; };
export function disp(): DispPart | null {
  try {
    const D = W.FarmhandDispensary, p = D && typeof D.deedPart === "function" ? D.deedPart() : null;
    return p && typeof p.letOut === "function" && typeof p.mirror === "function" ? (p as DispPart) : null;
  } catch (e) { return null; }
}
export interface CompanionPart {
  hardPrefs(): Record<string, { label: string; on: boolean }>;
  setHardPrefs(want: Record<string, boolean>): string[];
  // 0.124.0 and up: every switch a keyholder may set (addonsets.ts)
  remotePrefs?(): { id: string; name: string; items: { id: string; label: string; on: boolean; hint?: string }[] }[];
  setRemotePrefs?(want: Record<string, boolean>): string[];
}
export function companion(): CompanionPart | null {
  try {
    const C = W.FarmhandCompanion;
    return C && typeof C.hardPrefs === "function" && typeof C.setHardPrefs === "function" ? (C as CompanionPart) : null;
  } catch (e) { return null; }
}
