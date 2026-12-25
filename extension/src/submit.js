/* WHAT'S IN THIS FILE (submit.js)
   SUBMISSIONS, the sender's side (Dec 1, Laynie: "I would love to have a way for my users to submit outfit designs,
   crafts and the like to the bot for review, or to improve the traps and wild traps", "should go by me first", and yes to
   all four kinds). Settings → 📬 Feedback and submissions (views/submit.js) builds what goes to the farm girl:
   • an outfit: what they're wearin' now (outfits.js captureOutfit: clothes and restraints, never the body), and the
     restraints in it as a wild trap kit (outfitKit): each piece in the farm's gear slot for its spot, under its craft name
     or the game's own, its colour, and how it's set (a typed item's option by name, a modular item's record)
   • a craft: one of their crafted items (craftPiece), as one piece of farm gear
   • a trap idea, or lines: their words
   The farm keeps it till a proprietor says yes (bot 10q2-submissions.js). The farm's own gear (its tag at the front of
   the description) is never sent as theirs.
*/
import { captureOutfit } from "./outfits.js";
import { plainDesc } from "../../shared/craftdesc.js";
const W = window;
const FARM_TAG = "BnB Farm gear.";
// where a restraint sits → the farm's gear slot for it (marks.js GEAR_SLOTS); clothes don't go in a wild kit
export const GROUP_SLOT = { ItemButt: "plug", ItemVulva: "dildo", ItemPelvis: "belt", ItemNipples: "cups", ItemNeckRestraints: "leash", ItemMouth: "gag", ItemMouth2: "gag2", ItemMouth3: "gag2",
  ItemArms: "arms", ItemLegs: "legs", ItemFeet: "feet", ItemTorso: "torso", ItemTorso2: "torso", ItemNeckAccessories: "tag", ItemBoots: "boots", ItemDevices: "device", ItemHood: "hood",
  ItemHands: "hands", ItemBreast: "chestbra", ItemNeck: "collar", ItemHead: "blind", ItemEars: "earplugs", ItemNose: "nose", ItemAddon: "addon" };
export const LINE_POOLS = [["trap:any", "any trap, as it lets go"], ["wild", "the wild traps"], ["milking", "the milkin' stalls"], ["pen", "the pens"], ["bench", "the breedin' bench"], ["feeding", "feedin' time"]];
const clip = (s, n) => String(s == null ? "" : s).replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const hexOf = (c) => { const a = Array.isArray(c) ? c : String(c || "").split(","); const h = a.map(String).find((x) => /^#[0-9a-fA-F]{6}$/.test(x.trim())); return h ? h.trim() : ""; };
// how a piece is set, the way the farm's gear sets it: a typed item's option by its name, a modular item's record
function settingOf(asset, record) {
  const out = {};
  try {
    if (!asset || !record || typeof record !== "object" || typeof W.ExtendedItemGetData !== "function") return out;
    const data = W.ExtendedItemGetData(asset, asset.Archetype);
    if (data && data.archetype === "typed" && Array.isArray(data.options) && Number.isInteger(record.typed) && data.options[record.typed]) out.opt = String(data.options[record.typed].Name).slice(0, 30);
    else if (data && data.archetype === "modular") { const rec = {}; for (const [k, v] of Object.entries(record)) if (/^[a-z]{1,3}$/.test(k) && Number.isInteger(v) && v >= 0 && v < 40) rec[k] = v; if (Object.keys(rec).length) out.rec = rec; }
  } catch (e) { /* as it comes */ }
  return out;
}
const farmGear = (craft) => !!(craft && plainDesc(craft.Description).startsWith(FARM_TAG));
// one worn restraint → a wild kit piece (or null)
export function pieceOf(it) {
  const g = it && it.Asset && it.Asset.Group && it.Asset.Group.Name, slot = GROUP_SLOT[g];
  if (!slot || farmGear(it.Craft)) return null;
  const p = { slot, label: clip((it.Craft && it.Craft.Name) || it.Asset.Description || it.Asset.Name, 28), items: [it.Asset.Name], desc: clip(it.Craft && plainDesc(it.Craft.Description), 380) };
  const col = hexOf(it.Color); if (col) p.color = col;
  return Object.assign(p, settingOf(it.Asset, it.Property && it.Property.TypeRecord));
}
// the restraints they're wearin', as a wild kit (one piece a slot)
export function outfitKit() {
  const P = W.Player, out = [], seen = new Set();
  for (const it of (P && Array.isArray(P.Appearance) ? P.Appearance : [])) { const p = pieceOf(it); if (!p || seen.has(p.slot)) continue; seen.add(p.slot); out.push(p); }
  return out.slice(0, 18);
}
// their crafted items that the farm could put on somebody (a restraint, in a slot it knows)
export function myCrafts() {
  const list = (W.Player && Array.isArray(W.Player.Crafting) ? W.Player.Crafting : []), out = [];
  list.forEach((c, i) => {
    if (!c || !c.Item || farmGear(c)) return;
    const all = Array.isArray(W.Asset) ? W.Asset : [], fam = (W.Player && W.Player.AssetFamily) || "Female3DCG";
    const a = all.find((x) => x && x.Name === c.Item && x.Group && x.Group.Family === fam && GROUP_SLOT[x.Group.Name]);
    if (!a) return;
    out.push({ i, name: clip(c.Name, 30) || a.Description || a.Name, desc: clip(c.Description, 200), item: a.Name, group: a.Group.Name, slot: GROUP_SLOT[a.Group.Name], color: hexOf(c.Color),
      set: settingOf(a, c.TypeRecord) });
  });
  return out;
}
// the message for the farm girl, or { why } when there's nothin' to send
export function submission(kind, f) {
  f = f || {};
  const base = { kind, title: clip(f.title, 60), credit: !!f.credit, note: clip(f.note, 400) };
  if (kind === "outfit") {
    let c; try { c = captureOutfit(); } catch (e) { return { why: "couldn't read what you're wearin' (" + e.message + ")" }; }
    if (!c.items) return { why: "you're not wearin' any clothes or restraints to send" };
    const kit = outfitKit();
    return Object.assign(base, { x: { data: c.data, items: c.items, locks: c.locks, kit, want: f.want || "" } });
  }
  if (kind === "craft") {
    const c = myCrafts().find((x) => x.i === Number(f.craft));
    if (!c) return { why: "pick one of your crafted items (a restraint or gear the farm could put on somebody)" };
    return Object.assign(base, { title: base.title || c.name, x: Object.assign({ name: c.name, desc: c.desc, item: c.item, group: c.group, slot: c.slot, color: c.color }, c.set) });
  }
  if (kind === "trap") {
    const lines = String(f.lines || "").split(/\n+/).map((l) => clip(l, 300)).filter((l) => l.length >= 8).slice(0, 8);
    if (!base.title) return { why: "give the trap a name" };
    if (!clip(f.catches, 400) && !clip(f.puts, 400)) return { why: "say how it catches them, or what it does to them" };
    return Object.assign(base, { x: { where: f.where || "anywhere", catches: clip(f.catches, 400), puts: clip(f.puts, 400), out: clip(f.out, 300), lines } });
  }
  if (kind === "lines") {
    const lines = String(f.lines || "").split(/\n+/).map((l) => clip(l, 300).replace(/[()]/g, "")).filter((l) => l.length >= 8).slice(0, 6);
    if (!lines.length) return { why: "write at least one line, a sentence or two, one to a line" };
    return Object.assign(base, { x: { pool: f.pool || "trap:any", lines } });
  }
  return { why: "pick what you're sendin'" };
}
