/* WHAT'S IN THIS FILE (brand.ts)
   THE BRAND (Dec 25): hardcore's own ceremony, the Deed's answer to BC+'s weldin'. Three people, sealed on both sides:
   • The brander (a keyholder of yours while you're in hardcore, or the farm) offers their brand: a few words ("Property
     of B&B Farm"), and the gear of yours it welds on, if any.
   • You take it (or don't), and ask somebody else in the room with the Deed to witness it.
   • The witness says so: it's sealed. The room's told; the brand's on your Deed, and on the brander's (and the
     witness's) as one they gave or saw. Welded gear is cursed to you by the brander: take it off and it comes back.
   • It's borne till the brander (or the farm) takes it off. Your limits still hold (a slot you've said is never cursed
     isn't welded), the game's safeword still switches the welds off for now, and outside hardcore your safeword lifts
     the brand. Anybody may see whose brand you bear; on a private Deed, only the brander.
     deedBrandOffer { id, words, slots, name } → deedBrandSaid { id, ok, why }
     deedBrandWitnessAsk { id, words, byName, name } → deedBrandWitness { id }     deedBrandSealed { id, words, at, wName, name }
     deedUnbrand { id }      deedBrandAsk {} → deedBrandIs { on }
*/
import { W, me, isMember, here, nameOf, myName, who, inRoom } from "./game";
import { st, save, changed, type Brand } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { note, oneLine } from "./text";
import { rankOf } from "./ladder";
import { hardOn, isKey } from "./ring";
import { privateMe } from "./private";
import { sendTo, type Msg } from "./wire";
import { bump } from "./tally";
import { addCurse, unweld, slotName } from "./rules/curse";
import { sayAsDeed } from "./rules/speech";

const B = () => st().brand;
const newId = (): string => "b" + Math.random().toString(36).slice(2, 10).padEnd(8, "0");
export const brandOn = (): Brand | null => B().on;
export const brandOffer = (): Brand | null => B().offer;
export const brandsGiven = () => B().given;
// may this person brand you? Hardcore's ceremony: a keyholder of yours while you're in it, or the farm
export function mayBrand(mn: number): string {
  if (!isMember(mn) || mn === me()) return "self";
  if (rankOf(mn) === "farm") return "";
  if (!hardOn()) return "nohard";
  return isKey(mn) ? "" : "nokey";
}
export const BRAND_WHY: Record<string, string> = {
  self: "Nobody brands themselves.", nohard: "A brand is hardcore's: they're not in hardcore.", nokey: "Only a keyholder of theirs (or the farm) may brand them.",
  had: "They bear a brand already.", words: "A brand needs its words.", away: "You both need to be in the room.", nosuch: "There's no such brand.",
};
const tellRoom = (text: string): void => {
  if (!inRoom() || typeof W.ServerSend !== "function") return;
  sayAsDeed(() => W.ServerSend!("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
};

// ── the one bein' branded: their Deed holds the ceremony ──
function offered(from: number, m: Msg): void {
  const id = typeof m.id === "string" && /^b[a-z0-9]{6,12}$/.test(m.id) ? m.id : "", words = oneLine(m.words, 100);
  const why = !id ? "nosuch" : B().on ? "had" : !words ? "words" : mayBrand(from);
  if (why) { sendTo(from, "deedBrandSaid", { id, ok: false, why: BRAND_WHY[why] || why }); return; }
  const slots = (Array.isArray(m.slots) ? m.slots : []).filter((g): g is string => typeof g === "string" && /^[A-Za-z0-9]{1,40}$/.test(g)).slice(0, 12);
  B().offer = { id, by: from, byName: oneLine(m.name, 40) || nameOf(from), words, slots, at: now(), witness: 0, wName: "", st: "offered", asked: 0 };
  note("🔥 " + who(from) + " offers you their brand: \u201c" + words + "\u201d" + (slots.length ? ", weldin' on your " + slots.map(slotName).join(", ") : "") + ". /deed brand to take it or not.");
  sendTo(from, "deedBrandSaid", { id, ok: true, why: "" });
  save(); changed();
}
export function takeBrand(): string {
  const o = B().offer;
  if (!o || o.st !== "offered") return BRAND_WHY.nosuch;
  if (!here(o.by)) return BRAND_WHY.away;
  const w = mayBrand(o.by);
  if (w) return BRAND_WHY[w];
  o.st = "taken";
  sendTo(o.by, "deedBrandSaid", { id: o.id, ok: true, why: "taken" });
  save(); changed();
  return "";
}
export function refuseBrand(): boolean {
  const o = B().offer;
  if (!o) return false;
  sendTo(o.by, "deedBrandSaid", { id: o.id, ok: false, why: myName() + " didn't take your brand." });
  B().offer = null; save(); changed();
  return true;
}
// the witness: anybody else in the room
export function askWitness(mn: number): string {
  const o = B().offer;
  if (!o || o.st !== "taken") return "Take the brand first.";
  if (!isMember(mn) || mn === me() || mn === o.by) return "The witness is somebody else: not you, not the brander.";
  if (!here(mn)) return BRAND_WHY.away;
  o.asked = mn;
  sendTo(mn, "deedBrandWitnessAsk", { id: o.id, words: o.words, byName: o.byName, name: myName() });
  save(); changed();
  return "";
}
function sealed(witness: number, wName: string): void {
  const o = B().offer;
  if (!o) return;
  const welded: string[] = [], not: string[] = [];
  for (const g of o.slots) { const w = addCurse(o.by, g, { strict: true }); if (!w || w === "had") welded.push(g); else not.push(g); }
  B().on = { ...o, st: "sealed", at: now(), witness, wName: wName || nameOf(witness), slots: welded };
  B().offer = null;
  bump("brands");
  add(o.by, "brand", "took " + nameOf(o.by) + "'s brand \u201c" + o.words + "\u201d, witnessed by " + nameOf(witness) + (welded.length ? "; welded on: " + welded.map(slotName).join(", ") : ""), true);
  note("🔥 Sealed: you bear " + who(o.by) + "'s brand, \u201c" + o.words + "\u201d. " + who(witness) + " witnessed it." + (not.length ? " Not welded (your limits, or nothin' there): " + not.map(slotName).join(", ") + "." : ""));
  tellRoom("🔥 " + myName() + " bears " + nameOf(o.by) + "'s brand: \u201c" + o.words + "\u201d. Witnessed by " + nameOf(witness) + ".");
  const msg = { id: o.id, words: o.words, at: now(), wName: nameOf(witness), name: myName() };
  sendTo(o.by, "deedBrandSealed", msg); sendTo(witness, "deedBrandSealed", { ...msg, witnessed: true });
  save(true); changed();
}
// it comes off: the brander, the farm, or (outside hardcore) your safeword
export function unbrand(by: number, why: string): boolean {
  const b = B().on;
  if (!b) return false;
  for (const g of b.slots) unweld(g, b.by);
  B().on = null;
  add(by, "brand", nameOf(b.by) + "'s brand \u201c" + b.words + "\u201d taken off (" + why + ")", true);
  note("🔥 " + nameOf(b.by) + "'s brand is off you (" + why + ").");
  sendTo(b.by, "deedBrandSaid", { id: b.id, ok: true, why: "off" });
  save(true); changed();
  return true;
}
export function brandSafeword(hard: boolean): boolean {
  if (hard) return false;
  const had = !!B().offer;
  if (had) { B().offer = null; save(); changed(); }
  return unbrand(me(), "your safeword") || had;
}

// ── the brander's and the witness's side ──
const sent: Record<number, string> = {};   // the brand you offered somebody, waitin' to be sealed
const asks: Record<string, { from: number; words: string; byName: string; name: string; at: number }> = {};
export const witnessAsks = () => Object.entries(asks).filter(([, a]) => here(a.from) && Date.now() - a.at < 3600000);
let said: { from: number; ok: boolean; why: string } | null = null;
export const brandSaid = () => said;
const seen: Record<number, { at: number; on: { byName: string; words: string; at: number; wName: string } | null }> = {};
export const theirBrand = (mn: number) => seen[mn] || null;
export function offerBrand(mn: number, words: string, slots: string[]): string {
  const w = oneLine(words, 100);
  if (!w) return BRAND_WHY.words;
  if (!here(mn)) return BRAND_WHY.away;
  const id = newId();
  sent[mn] = id;
  sendTo(mn, "deedBrandOffer", { id, words: w, slots: slots.slice(0, 12), name: myName() });
  return "";
}
export function witness(id: string): boolean {
  const a = asks[id];
  if (!a || !here(a.from)) return false;
  sendTo(a.from, "deedBrandWitness", { id });
  delete asks[id]; changed();
  return true;
}
export function takeOff(mn: number, id: string): boolean { return sendTo(mn, "deedUnbrand", { id }); }
export function askBrand(mn: number): boolean { return sendTo(mn, "deedBrandAsk", {}); }

export function onBrandMsg(m: Msg): boolean {
  switch (m.type) {
    case "deedBrandOffer": offered(m.from, m); return true;
    case "deedBrandWitness": {
      const o = B().offer;
      if (o && o.st === "taken" && o.id === m.id && o.asked === m.from && here(o.by)) sealed(m.from, nameOf(m.from));
      return true;
    }
    case "deedUnbrand": {
      const b = B().on;
      if (b && b.id === m.id && (m.from === b.by || rankOf(m.from) === "farm")) unbrand(m.from, m.from === b.by ? "the brander took it off" : "the farm took it off");
      return true;
    }
    case "deedBrandAsk": {
      const b = B().on;
      if (rankOf(m.from) === "blocked") return true;
      sendTo(m.from, "deedBrandIs", { on: b && (!privateMe() || m.from === b.by) ? { byName: b.byName, words: b.words, at: b.at, wName: b.wName } : null });
      return true;
    }
    // (the brander's and the witness's Deeds)
    case "deedBrandWitnessAsk":
      if (typeof m.id === "string" && /^b[a-z0-9]{6,12}$/.test(m.id)) {
        asks[m.id] = { from: m.from, words: oneLine(m.words, 100), byName: oneLine(m.byName, 40), name: oneLine(m.name, 40) || nameOf(m.from), at: Date.now() };
        note("🔥 " + who(m.from) + " asks you to witness " + (asks[m.id].byName || "somebody") + "'s brand on them: \u201c" + asks[m.id].words + "\u201d. /deed brand to witness it.");
        changed();
      }
      return true;
    case "deedBrandSealed":
      if (m.witnessed) { note("🔥 You witnessed it: " + nameOf(m.from) + " bears the brand \u201c" + oneLine(m.words, 100) + "\u201d."); return true; }
      if (sent[m.from] === m.id) {
        delete sent[m.from];
        B().given = [...B().given.filter((g) => g.to !== m.from), { id: String(m.id), to: m.from, name: oneLine(m.name, 40) || nameOf(m.from), words: oneLine(m.words, 100), at: now(), wName: oneLine(m.wName, 40) }].slice(-30);
        note("🔥 Sealed: " + who(m.from) + " bears your brand, \u201c" + oneLine(m.words, 100) + "\u201d, witnessed by " + oneLine(m.wName, 40) + ".");
        save(); changed();
      }
      return true;
    case "deedBrandSaid":
      said = { from: m.from, ok: m.ok === true, why: oneLine(m.why, 200) };
      if (m.why === "off") { B().given = B().given.filter((g) => !(g.to === m.from && g.id === m.id)); save(); }
      changed();
      return true;
    case "deedBrandIs": {
      const o = m.on && typeof m.on === "object" ? (m.on as Record<string, unknown>) : null;
      seen[m.from] = { at: Date.now(), on: o ? { byName: oneLine(o.byName, 40), words: oneLine(o.words, 100), at: typeof o.at === "number" ? o.at : 0, wName: oneLine(o.wName, 40) } : null };
      changed();
      return true;
    }
  }
  return false;
}
