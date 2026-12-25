/* WHAT'S IN THIS FILE (parts.ts)
   THE FARM'S OTHER ADD-ONS ON ONE KEY RING. Hardcore and your keyholders live in the Deed; the Dispensary and the
   Companion plug in:
   • The Dispensary (0.33.0 and up, its deedPart()): a keyholder lettin' you out lifts every dose in you; a keyholder's
     word on your Dispensary settings is passed to it; and it keeps a copy of your hardcore and keys, so it still holds
     if the Deed's ever taken out.
   • The Companion: its game-rule switches stay as they were while you're in hardcore, and a keyholder can set them.
*/
import { W } from "./game";

export interface DispPart {
  letOut(by: number): number;
  keySet(by: number, m: Record<string, unknown>): string[];
  keyState(): Record<string, unknown>;
  mirror(h: { on: boolean; since: number; until: number; checkAt: number; keys: number[] }): void;
  stock(): boolean;
  // 0.34.0 and up: the Deed's dose punishments go through the Dispensary's own "who can dose you"
  book?(): { id: string; label: string; icon: string; mins: number }[];
  mayDose?(mn: number): boolean;
  dose?(id: string, strength: string, by: number, also: number): { ok: boolean; id: string; why: string };
  endDoses?(ids: string[]): number;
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
}
export function companion(): CompanionPart | null {
  try {
    const C = W.FarmhandCompanion;
    return C && typeof C.hardPrefs === "function" && typeof C.setHardPrefs === "function" ? (C as CompanionPart) : null;
  } catch (e) { return null; }
}
