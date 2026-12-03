/* WHAT'S IN THIS FILE (looks.js)
   YOUR OWN LOOKS (Dec 3; Laynie: a player "had to load into the outfit from their wardrobe, then had to use the dressme
   button to get the full outfit they want, with no way to save it"). The game's wardrobe keeps clothes and body only,
   never a collar, cuffs or a harness, and only proprietors could save a farm outfit. So everybody gets their own:
   • "Save what I'm wearin'": the whole look, clothes and gear together (outfits.js captureOutfit: never the body or hair),
     add-on pieces by name (SCE's, Echo's). Up to LOOKS_MAX, each with its own name.
   • Wear: on in one go, unlocked (no farm padlocks: it's theirs). Their clothes swap for the look's, their gear stays
     unless the look brings somethin' for that spot, and nothin' locked on them moves (outfits.js wearOutfit).
   • One ticked for Dress me: Dress me puts that on, through the farm girl when she's here (index.js), so a uniform on
     shift and a contract's tack still come first (bot 10c-outfits.js dressLook).
   • Kept on their own account (the game's ExtensionSettings, under KEY): it follows them to any computer, and nobody
     else is ever sent it. A game without that keeps them in this browser instead (LS, each account its own).
*/
import { captureOutfit, wearOutfit } from "./outfits.js";
import { LS } from "./acct.js";

export const LOOKS_MAX = 3;
const KEY = "FarmhandLooks";        // Player.ExtensionSettings
const LS_KEY = "fhc-looks";         // the browser, when the game has no ExtensionSettings
const MAX_CHARS = 120000;           // all of them together: one message to the game's server stays well under its limit
const NAME_MAX = 30;

const P = () => window.Player;
const onAccount = () => !!(P() && P().ExtensionSettings && typeof P().ExtensionSettings === "object" && typeof window.ServerPlayerExtensionSettingsSync === "function");
const clean = (o) => {
  const looks = (o && Array.isArray(o.looks) ? o.looks : []).filter((l) => l && typeof l.data === "string" && l.data).slice(0, LOOKS_MAX)
    .map((l) => ({ name: String(l.name || "My look").slice(0, NAME_MAX), data: l.data, items: Math.max(0, l.items | 0), at: Number(l.at) || 0 }));
  const dress = Number.isInteger(o && o.dress) && o.dress >= 0 && o.dress < looks.length ? o.dress : -1;
  return { looks, dress };
};
// what's kept: { looks: [{ name, data, items, at }], dress: the one Dress me puts on, or -1 }
export function looksAll() {
  try {
    const raw = onAccount() ? P().ExtensionSettings[KEY] : LS.getItem(LS_KEY);
    if (typeof raw !== "string" || !raw) return clean(null);
    return clean(JSON.parse(window.LZString.decompressFromBase64(raw) || "null"));
  } catch (e) { return clean(null); }
}
function keep(o) {
  const text = window.LZString.compressToBase64(JSON.stringify({ v: 1, looks: o.looks, dress: o.dress }));
  if (text.length > MAX_CHARS) return "that's more than I can keep for you all together. Delete one first";
  if (onAccount()) { P().ExtensionSettings[KEY] = text; window.ServerPlayerExtensionSettingsSync(KEY); return ""; }
  try { LS.setItem(LS_KEY, text); return ""; } catch (e) { return "this browser won't let me keep it"; }
}
export const lookWhere = () => (onAccount() ? "account" : "browser");
// the look Dress me puts on, or null
export function lookDressing() { const o = looksAll(); return o.dress >= 0 ? Object.assign({ i: o.dress }, o.looks[o.dress]) : null; }

// save what they wear now as a look: into slot i (replacin' what's there), or the next free one. → { ok, i, items } or { ok: false, why }
export function lookSave(name, i) {
  const o = looksAll();
  const at = Number.isInteger(i) && i >= 0 && i < LOOKS_MAX ? Math.min(i, o.looks.length) : o.looks.length;
  if (at >= LOOKS_MAX) return { ok: false, why: "you've " + LOOKS_MAX + " looks kept already. Save over one, or delete one first" };
  let c;
  try { c = captureOutfit(); } catch (e) { return { ok: false, why: "I couldn't read what you're wearin' (" + e.message + ")" }; }
  if (!c.items) return { ok: false, why: "you're not wearin' any clothes or gear to save" };
  const nm = String(name || "").trim().slice(0, NAME_MAX) || (o.looks[at] && o.looks[at].name) || "Look " + (at + 1);
  o.looks[at] = { name: nm, data: c.data, items: c.items, at: Date.now() };
  const why = keep(o);
  return why ? { ok: false, why } : { ok: true, i: at, name: nm, items: c.items };
}
// put look i on → wearOutfit's answer, with its name
export function lookWear(i) {
  const o = looksAll(), l = o.looks[i];
  if (!l) return { ok: false, why: "there's no look kept there" };
  let r;
  try { r = wearOutfit(l.data, [], { noBackup: true }); } catch (e) { r = { ok: false, why: "the game wouldn't take it (" + e.message + ")" }; }
  return Object.assign({ name: l.name }, r);
}
// tick look i for Dress me (again: untick it)
export function lookDress(i) {
  const o = looksAll();
  if (!o.looks[i]) return { ok: false, why: "there's no look kept there" };
  o.dress = o.dress === i ? -1 : i;
  const why = keep(o);
  return why ? { ok: false, why } : { ok: true, dress: o.dress };
}
export function lookRename(i, name) {
  const o = looksAll(), nm = String(name || "").trim().slice(0, NAME_MAX);
  if (!o.looks[i] || !nm) return { ok: false, why: "give it a name first" };
  o.looks[i].name = nm;
  const why = keep(o);
  return why ? { ok: false, why } : { ok: true };
}
export function lookDelete(i) {
  const o = looksAll();
  if (!o.looks[i]) return { ok: false, why: "there's no look kept there" };
  o.looks.splice(i, 1);
  o.dress = o.dress === i ? -1 : o.dress > i ? o.dress - 1 : o.dress;
  const why = keep(o);
  return why ? { ok: false, why } : { ok: true };
}
