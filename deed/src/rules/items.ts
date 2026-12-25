/* WHAT'S IN THIS FILE (rules/items.ts)
   THE ITEMS AND LOCKS RULES (Rule book, batch 3): BCX's and BC+'s, merged. Each one has a "on yourself" and an "on
   others" half, where BCX and BC+ kept two rules apiece.
   • Freein': no takin' off, strugglin' out of or escapin' your gear (low-difficulty bits can be let through; swappin'
     can be stopped too). Others can still free you.
   • Tyin' up: no puttin' gear on yourself, or on others (or only not on those more dominant than you).
   • Remotes, keys, pickin' locks, lockin': the game's own buttons for them go away.
   • Wardrobe: no changin' clothes, yours or theirs.
   • Only your own gear: you may use only what you own on others, not what they own.
   How: the game builds the buttons of the item menu in DialogMenuButtonBuild (DialogMenuButton), asks the item grid's
   clickStatusCallbacks whether an item may be used, asks Player.CanChangeClothesOn about the wardrobe, and builds the
   item grid from a character's inventory in DialogInventoryBuild. The rules answer there.
*/
import { W, type Mod } from "../game";
import { register, holds, setting } from "./engine";
import type { RuleDef } from "./types";

const both = (selfDef: boolean, othersDef: boolean) => [
  { id: "self", kind: "toggle" as const, label: "On yourself", def: selfDef }, { id: "others", kind: "toggle" as const, label: "On others", def: othersDef }];
const I = (d: Omit<RuleDef, "group" | "from" | "canEnforce" | "canLog"> & { from?: string }): RuleDef => ({ group: "items", from: "both", canEnforce: false, canLog: false, ...d });
export const ITEMS: RuleDef[] = [
  I({ id: "items.free", name: "Freein'", about: "No takin' off, strugglin' out of or escapin' gear. Somebody else can still free you.",
    settings: [...both(true, false), { id: "easy", kind: "toggle", label: "Low-difficulty things (toys, plushies) still come off", def: false },
      { id: "swap", kind: "toggle", label: "No swappin' one thing for another either", def: false }] }),
  I({ id: "items.tie", name: "Tyin' up", about: "No puttin' gear on yourself, or on others.",
    settings: [...both(true, false), { id: "dom", kind: "toggle", label: "On others: only not on those more dominant than you", def: true }] }),
  I({ id: "items.remote", name: "Remotes", about: "No remotes: no buzzin' yourself, or others.", settings: both(true, false) }),
  I({ id: "items.keys", name: "Keys", about: "No unlockin' locks, even with the key.", settings: both(true, false) }),
  I({ id: "items.pick", name: "Pickin' locks", about: "No pickin' locks.", settings: both(true, false) }),
  I({ id: "items.lock", name: "Lockin'", about: "No puttin' locks on.", settings: both(true, false) }),
  I({ id: "items.wardrobe", name: "Wardrobe", about: "No changin' clothes: somebody else dresses you.", settings: both(true, false) }),
  I({ id: "items.own", name: "Only your own gear", about: "On others you may use only what you own yourself, not what's theirs.", from: "BCX", settings: [] }),
];
register(...ITEMS);

const on = (id: string, self: boolean): boolean => holds(id) && !!setting(id, self ? "self" : "others");
const BUTTONS: Record<string, (b: string) => boolean> = {
  "items.free": (b) => b === "Remove" || b === "Struggle" || b === "Dismount" || b === "Escape",
  "items.remote": (b) => b === "Remote" || b.startsWith("RemoteDisabled"),
  "items.keys": (b) => b === "Unlock",
  "items.pick": (b) => b.startsWith("PickLock"),
  "items.lock": (b) => b === "Lock" || b === "LockMenu" || b === "LockDisabled",
};
type C = { ID?: number; IsPlayer?: () => boolean; FocusGroup?: { Name: string } | null; Inventory?: unknown[] };
const isMe = (c: C | null | undefined): boolean => !!c && (c.ID === 0 || (typeof c.IsPlayer === "function" && c.IsPlayer()));
function difficulty(c: C): number | null {
  if (!c.FocusGroup || typeof W.InventoryGet !== "function") return null;
  const it = W.InventoryGet(c, c.FocusGroup.Name) as { Asset?: { Difficulty?: number }; Property?: { Difficulty?: unknown } } | null;
  if (!it) return null;
  return ((it.Asset && it.Asset.Difficulty) || 0) + (it.Property && typeof it.Property.Difficulty === "number" ? it.Property.Difficulty : 0);
}
// which of the menu's buttons go, for this character (exported for the tests)
export function hidden(c: C): string[] {
  const self = isMe(c), out: string[] = [];
  for (const id of Object.keys(BUTTONS)) {
    if (!on(id, self)) continue;
    if (id === "items.free" && setting("items.free", "easy")) { const d = difficulty(c); if (d !== null && d <= 1) continue; }
    out.push(id);
  }
  return out;
}
// may this item be used on them? (null: yes; otherwise why not)
export function itemWhy(c: C, item: { Asset?: { Name?: string }; Craft?: unknown } | null, worn: { Asset?: { Name?: string }; Craft?: unknown } | null): string | null {
  const self = isMe(c);
  if (on("items.tie", self)) {
    if (self) return "Your Rule book: no tyin' yourself up.";
    const domMe = typeof W.ReputationCharacterGet === "function" ? W.ReputationCharacterGet(W.Player, "Dominant") : 0, domThem = typeof W.ReputationCharacterGet === "function" ? W.ReputationCharacterGet(c, "Dominant") : 0;
    if (!setting("items.tie", "dom") || domMe < domThem) return "Your Rule book: no tyin' them up.";
  }
  if (on("items.free", self) && setting("items.free", "swap") && worn && item && worn.Asset && item.Asset && (worn.Asset.Name !== item.Asset.Name || worn.Craft !== item.Craft)) return "Your Rule book: no swappin' it.";
  return null;
}
export function initItems(mod: Mod): void {
  const p = (name: string, prio: number, f: (args: any[], next: (a: any[]) => any) => any): void => { try { mod.hookFunction(name, prio, f); } catch (e) { /* an older game */ } };
  p("DialogMenuButtonBuild", 0, (args, next) => {
    const r = next(args), c = args[0] as C;
    try {
      const go = hidden(c);
      if (go.length && Array.isArray(W.DialogMenuButton)) for (let i = W.DialogMenuButton.length - 1; i >= 0; i--) if (go.some((id) => BUTTONS[id](String(W.DialogMenuButton![i])))) W.DialogMenuButton.splice(i, 1);
    } catch (e) { /* fine */ }
    return r;
  });
  // the item grid asks every one of these whether an item may be used (the game says they can be added freely)
  const tryAdd = (): boolean => {
    try {
      const m = W.DialogMenuMapping && W.DialogMenuMapping.items;
      if (!m || !m.clickStatusCallbacks) return false;
      (m.clickStatusCallbacks as Record<string, unknown>).FarmhandDeed = (c: C, item: never, worn: never) => itemWhy(c, item, worn);
      return true;
    } catch (e) { return false; }
  };
  if (!tryAdd()) { const t = setInterval(() => { if (tryAdd()) clearInterval(t); }, 5000); }
  p("Player.CanChangeClothesOn", 2, (args, next) => (on("items.wardrobe", isMe(args[0])) ? false : next(args)));
  p("DialogInventoryBuild", 1, (args, next) => {
    const c = args[0] as C | null;
    if (!c || isMe(c) || !holds("items.own")) return next(args);
    const keep = c.Inventory;
    try { c.Inventory = []; return next(args); } finally { c.Inventory = keep; }
  });
}
