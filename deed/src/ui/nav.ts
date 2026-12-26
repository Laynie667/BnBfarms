/* WHAT'S IN THIS FILE (ui/nav.ts)
   Where you are in the Deed's window: a stack of screens (the back arrow and Esc go one back, like BC+'s), and the
   window's own state (open, minimised, maximised, where it sits).
*/
export type ScreenId = "menu" | "keys" | "ledger" | "settings" | "soon" | "theirs" | "changelog" | "ties" | "rules" | "rule" | "rulewhen" | "punish" | "deeds" | "deed" | "tally" | "rooms" | "orders" | "brand" | "shifts" | "sets" | "dice";
export interface Screen { id: ScreenId; title: string; arg?: number | string; }
export const MENU: Screen = { id: "menu", title: "Main menu" };

// from: whose profile it was opened from (Dec 25, Laynie: "when i back out from their deed, it jumps into mine instead of
// back to their profile"): back from their page goes back to their profile
export const ui = { open: false, stack: [MENU] as Screen[], min: false, max: false, x: 40, y: 40, w: 760, h: 600, from: 0 };
let redraw: () => void = () => {};
let onClose: () => void = () => {};
let toProfile: (mn: number) => void = () => {};
export function setRedraw(f: () => void, close: () => void, profile?: (mn: number) => void): void { redraw = f; onClose = close; if (profile) toProfile = profile; }
export const backToProfile = (): boolean => !!ui.from && ui.stack.length <= 2;
export const draw = (): void => redraw();

export function go(s: Screen): void { ui.stack.push(s); ui.min = false; redraw(); }
export function back(): void {
  if (backToProfile()) { const mn = ui.from; onClose(); toProfile(mn); return; }
  if (ui.stack.length > 1) { ui.stack.pop(); redraw(); } else onClose();
}
export const current = (): Screen => ui.stack[ui.stack.length - 1] || MENU;
