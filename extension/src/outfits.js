/* WHAT'S IN THIS FILE (outfits.js)
   Farm outfits on YOUR side: savin' what you wear, puttin' an outfit on after you say yes (high
   security padlocks on the locked pieces), and changin' back.
*/
// Farm outfits, done on the player's own screen after they say yes (so the game always allows it).
// Saved outfits hold clothes and restraints, plus which pieces were locked. Puttin' one on:
//   1. keep what they're wearin' now (for "change back")
//   2. swap their clothes for the outfit's and add its restraints. Body and hair are never touched,
//      and nothin' already locked on them is moved
//   3. every piece that was locked in the saved outfit gets a high security padlock keyed to the farm
import { BOT_MEMBER } from "./config.js";
import { commitLook } from "./look.js";
import { BODY_BITS } from "./marks.js";
import { LS, onAccount } from "./acct.js";   // each account its own (Nov 24)
const BACKUP_KEY = "fhc-outfit-backup";
// lock details are never saved or copied: the farm puts its own locks on
const LOCK_FIELDS = ["LockedBy", "LockMemberNumber", "LockMemberName", "LockMessage", "CombinationNumber", "Password", "Hint", "LockSet",
  "LockPickSeed", "RemoveTimer", "RemoveItem", "ShowTimer", "EnableRandomInput", "MemberNumberList", "MemberNumberListKeys", "RemoveOnUnlock"];

const P = () => window.Player;
const groupOf = (name) => (typeof window.AssetGroupGet === "function" ? window.AssetGroupGet(P().AssetFamily, name) : null);
const isClothes = (g) => !!(g && g.Clothing);
const isItem = (g) => !!(g && g.Category === "Item");
const lockedGroups = () => new Set(P().Appearance.filter((it) => it.Property && it.Property.LockedBy).map((it) => it.Asset.Group.Name));
function unlocked(prop) {
  const c = Object.assign({}, prop || {});
  for (const k of LOCK_FIELDS) delete c[k];
  if (Array.isArray(c.Effect)) c.Effect = c.Effect.filter((e) => e !== "Lock");
  return c;
}
// on you at once; the room hears it once, with whatever else changed on you in the same moment (look.js)
const commit = (bundle) => commitLook(bundle);

// ADD-ON PIECES (Dec 3; Laynie, on the Slime Clothing Extension: "to save users outfits if they want to"). An outfit keeps
// every piece by name, an add-on's too (SCE's, Echo's). A piece this game doesn't have (its add-on isn't loaded, or not
// yet) can't go on: the wearer's own clothes stay in that spot instead of comin' off for nothin', and they're told.
export const SCE_INSTALL = "https://proudkiller0015.github.io/sce/install.html";
const assetOf = (it) => { try { return typeof window.AssetGet === "function" ? window.AssetGet(P().AssetFamily || "Female3DCG", it.Group, it.Name) : null; } catch (e) { return null; } };
const known = (it) => !!(it && it.Group && it.Name && groupOf(it.Group) && assetOf(it));
// SCE's own, by its own list while it's loaded (window.SCE, the handle it keeps for the console and other add-ons): its
// pieces by "<group>/<name>", and everything in its second slots (Cloth_SCE and the rest)
export function sceOwn(b) {
  const S = window.SCE;
  if (!S || !S.pieces || typeof S.pieces.has !== "function") return false;
  return S.pieces.has(b.Group + "/" + b.Name) || !!(S.slots && typeof S.slots.has === "function" && S.slots.has(b.Group));
}
// a piece this game doesn't know, that looks like SCE's: every SCE piece is named Slime…, every second slot ends in _SCE
// (the game's own items never are: only ever asked of a piece the game doesn't have)
const sceLike = (b) => /_SCE$/.test(String(b.Group || "")) || /^Slime[A-Z]/.test(String(b.Name || ""));
const needOf = (miss) => ({ need: miss.length, needSce: miss.filter(sceLike).length });
// the pieces of an outfit this game can't put on: { need, needSce }
export function outfitNeeds(data) {
  let items = [];
  try { items = (JSON.parse(window.LZString.decompressFromBase64(String(data)) || "null") || {}).items || []; } catch (e) { return needOf([]); }
  return needOf(items.filter((it) => it && !known(it)));
}

// what they're wearin' now, as a farm outfit: { data, items, locks, left }
// opts.skip(bundle): a piece left out (a proprietor's "Keep SCE pieces" unticked); left: how many were
export function captureOutfit(opts) {
  const skip = opts && typeof opts.skip === "function" ? opts.skip : null;
  const items = [];
  let locks = 0, left = 0;
  for (const it of P().Appearance) {
    const g = it.Asset && it.Asset.Group;
    if (!g || !(isClothes(g) || isItem(g))) continue;
    const b = window.ServerBundledItemFromAppearanceItem(it);
    if (skip && skip(b)) { left++; continue; }
    const locked = !!(it.Property && it.Property.LockedBy);
    if (locked) locks++;
    items.push(Object.assign({}, b, { Property: unlocked(b.Property), locked }));
  }
  return { data: window.LZString.compressToBase64(JSON.stringify({ v: 1, items })), items: items.length, locks, left };
}

// whether the game lets this piece take a lock (BC's InventoryDoesItemAllowLock, read off the asset)
function canLock(it) {
  try {
    const A = window.AssetGet && window.AssetGet(P().AssetFamily || "Female3DCG", it.Group, it.Name);
    if (!A) return false;
    const tr = it.Property && it.Property.TypeRecord;
    if (A.AllowLockType && tr && typeof tr === "object") return Object.entries(tr).some(([k, i]) => A.AllowLockType[k] && A.AllowLockType[k].has && A.AllowLockType[k].has(i));
    return !!A.AllowLock;
  } catch (e) { return false; }
}
// put a saved outfit on; keys = member numbers who may open the farm's locks
// opts.noBackup: their own look (looks.js), not the farm's: the change-back copy of what they wore before the farm
// dressed them stays as it was
export function wearOutfit(data, keys, opts) {
  const outfit = JSON.parse(window.LZString.decompressFromBase64(String(data)) || "null");
  if (!outfit || !Array.isArray(outfit.items)) return { ok: false, why: "that outfit didn't come through right" };
  const cur = window.ServerAppearanceBundle(P().Appearance), stuck = lockedGroups();
  // (a piece this game doesn't have can't go on: whatever they wear in its spot stays on them, Dec 3)
  const usable = outfit.items.filter(known), miss = outfit.items.filter((it) => it && !known(it));
  const mine = new Set(usable.map((i) => i.Group)), theirs = new Set(miss.map((i) => i.Group).filter((g) => !mine.has(g)));
  // clothes come off (unless locked on), restraints stay unless the outfit puts somethin' in that spot. Ears, tails and
  // wings are part of them, not clothes (marks.js BODY_BITS, Nov 23): they stay, unless the outfit brings its own
  const next = cur.filter((b) => {
    if (stuck.has(b.Group)) return true;
    const g = groupOf(b.Group);
    if (isClothes(g)) return (BODY_BITS.test(b.Group) && !mine.has(b.Group)) || theirs.has(b.Group);
    return !mine.has(b.Group);
  });
  let worn = 0, locks = 0, skipped = 0;
  const added = [];
  for (const it of usable) {
    const g = groupOf(it.Group);
    if (!g || !(isClothes(g) || isItem(g))) continue;
    if (stuck.has(it.Group)) { skipped++; continue; }
    const b = { Group: it.Group, Name: it.Name, Color: it.Color, Difficulty: it.Difficulty, Craft: it.Craft, Property: unlocked(it.Property) };
    // every piece the game lets take a lock gets the farm's high security padlock, so nothin' gets swapped out by accident
    // (Laynie, Oct 24: "the outfits need to come with high security locks so they dont accidentally get swapped out").
    // Most clothes can't take a lock in the game at all; the restraints, collars, mittens, gags and petsuits can.
    if ((it.locked || canLock(it)) && keys && keys.length) {
      b.Property.Effect = (b.Property.Effect || []).concat(["Lock"]);
      Object.assign(b.Property, { LockedBy: "HighSecurityPadlock", LockMemberNumber: P().MemberNumber, MemberNumberListKeys: keys.join(",") });
      locks++;
    }
    next.push(b); worn++;
    if (isItem(g)) added.push(it.Group);
  }
  // (opts.backupKey: a drone's uniform keeps its own change-back copy, so a farm outfit under it is never lost: drone.js, Dec 8)
  if (!(opts && opts.noBackup)) try { LS.setItem((opts && opts.backupKey) || BACKUP_KEY, JSON.stringify({ at: Date.now(), bundle: cur, added })); } catch (e) { /* no storage: no change-back */ }
  commit(next);
  return Object.assign({ ok: true, worn, locks, skipped }, needOf(miss));
}

// BACK ON THE FARM UNDER A CONTRACT (Nov 23; Laynie: "also reapplying their farm outfits upon them returning, if contracted
// and anything is missing"). Only the outfit's pieces whose spot is EMPTY on them go back on: whatever's in a spot now (put
// there by them, staff or a keyholder) stays. Locked like the first time. Nothin' else is touched, and the change-back copy
// (what they wore before the farm first dressed them) is kept as it was. groups: the spots the farm saw empty.
export function topUpOutfit(data, keys, groups) {
  const outfit = JSON.parse(window.LZString.decompressFromBase64(String(data)) || "null");
  if (!outfit || !Array.isArray(outfit.items)) return { ok: false, why: "that outfit didn't come through right" };
  const cur = window.ServerAppearanceBundle(P().Appearance), have = new Set(cur.map((b) => b.Group)), only = new Set(groups || []);
  const next = cur.slice();
  let worn = 0, locks = 0;
  for (const it of outfit.items) {
    const g = groupOf(it.Group);
    if (!g || !(isClothes(g) || isItem(g)) || have.has(it.Group) || (only.size && !only.has(it.Group)) || !assetOf(it)) continue;
    const b = { Group: it.Group, Name: it.Name, Color: it.Color, Difficulty: it.Difficulty, Craft: it.Craft, Property: unlocked(it.Property) };
    if ((it.locked || canLock(it)) && keys && keys.length) {
      b.Property.Effect = (b.Property.Effect || []).concat(["Lock"]);
      Object.assign(b.Property, { LockedBy: "HighSecurityPadlock", LockMemberNumber: P().MemberNumber, MemberNumberListKeys: keys.join(",") });
      locks++;
    }
    next.push(b); have.add(it.Group); worn++;
  }
  if (worn) commit(next);
  return { ok: true, worn, locks };
}

// pieces never brought back as "your own", and taken off with the rest (Dec 26: a drone's uniform once it's clocked out, so a
// change-back copy saved with the uniform on, or a drone shift lost on another computer, never leaves it on them: drone.js
// sets this). Somebody else's lock on one: it stays.
let noRestore = null;
export function setNoRestore(f) { noRestore = typeof f === "function" ? f : null; }
const skipIt = (b) => { try { return !!(noRestore && b && noRestore(b)); } catch (e) { return false; } };

// back into what they wore before the farm dressed them (locked farm pieces stay till a keyholder opens 'em).
// farmLocks: the farm itself is the keyholder openin' them (the outfit wheel's timer ran out, Oct 26): the pieces the
// farm put on, under the farm's own padlock, come off too. Nothin' anybody else locked is ever touched.
export function changeBack(opts) {
  let bk = null;
  const KEY = (opts && opts.backupKey) || BACKUP_KEY;
  try { bk = JSON.parse(LS.getItem(KEY)); } catch (e) { /* none */ }
  if (!bk || !Array.isArray(bk.bundle)) return { ok: false, why: "I don't have your own clothes saved on this computer" };
  const stuck = lockedGroups(), cur = window.ServerAppearanceBundle(P().Appearance);
  if (opts && opts.farmLocks) for (const it of P().Appearance) {
    const pr = it.Property || {}, g = it.Asset.Group.Name, keys = String(pr.MemberNumberListKeys || "").split(",").map(Number);
    if (pr.LockedBy === "HighSecurityPadlock" && pr.LockMemberNumber === P().MemberNumber && keys.includes(BOT_MEMBER) &&
        ((bk.added || []).includes(g) || isClothes(groupOf(g)) || skipIt(cur.find((b) => b.Group === g)))) stuck.delete(g);
  }
  const next = cur.filter((b) => {
    if (stuck.has(b.Group)) return true;
    if (skipIt(b)) return false;
    const g = groupOf(b.Group);
    if (isClothes(g)) return false;
    return !(bk.added || []).includes(b.Group);
  });
  const have = new Set(next.map((b) => b.Group));
  for (const b of bk.bundle) {
    const g = groupOf(b.Group);
    if (have.has(b.Group) || stuck.has(b.Group) || skipIt(b)) continue;
    if (isClothes(g) || (isItem(g) && (bk.added || []).includes(b.Group))) next.push(b);
  }
  commit(next);
  try { LS.removeItem(KEY); } catch (e) { /* fine */ }
  return { ok: true, stillLocked: stuck.size };
}
export const hasBackup = () => { try { return !!LS.getItem(BACKUP_KEY); } catch (e) { return false; } };
