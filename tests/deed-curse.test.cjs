// THE FARMHAND'S DEED, STAGE 3, BATCH 5b (Dec 25): curses. A slot held as it is: gear, clothes, or the body's own.
// Taken off, it comes back; somethin' else there is swapped back (or taken off, if it may be bare); kept just as it is,
// its colour and settings come back; locked (only if nothin' else has locked it); more things allowed; kept bare.
// When it holds, and its end (switched off or lifted). The "Curse you" say-so; slots never cursed; a punishment on
// the slot goes first; fought over and over it rests; the safeword switches them off (in hardcore only the game's
// own); somebody else's Deed asks.
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEYH = 709, PEER = 720;
const KNOWN = { ItemMouth: ["BallGag", "ClothGag"], ItemArms: ["LeatherArmbinder"], Cloth: ["TShirt", "Dress"], Eyes: ["Eyes1", "Eyes2"] };

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body><textarea id='InputChat'></textarea></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  const A = (g, n) => ({ Name: n, Description: n === "BallGag" ? "Ball Gag" : n, Group: { Name: g } });
  w.Player = { MemberNumber: ME, Name: "Hana", Nickname: "", ID: 0, ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [], FriendList: [], BlackList: [], GhostList: [], IsPlayer: () => true, AssetFamily: "Female3DCG",
    Appearance: [{ Asset: A("Eyes", "Eyes1"), Color: "#0000FF", Property: {} }],
    GetLoversNumbers() { return [LOVER]; }, GetBlindLevel() { return 0; }, IsRestrained() { return false; }, CanTalk() { return true; } };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, ID: mn, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(STRANGER, "Daisy"), C(KEYH, "Keys"), C(PEER, "Peer")];
  w.ChatRoomData = { Name: "Barn", Admin: [], Private: false };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {};
  w.ServerPlayerIsInChatRoom = () => true;
  w.AssetGroup = [{ Name: "ItemMouth", Category: "Item", Description: "Mouth", Family: "Female3DCG" }, { Name: "ItemArms", Category: "Item", Description: "Arms", Family: "Female3DCG" },
    { Name: "Cloth", Category: "Appearance", Clothing: true, Description: "Clothes", Family: "Female3DCG" },
    { Name: "Eyes", Category: "Appearance", Clothing: false, AllowCustomize: true, AllowNone: false, Description: "Eyes", Family: "Female3DCG" },
    { Name: "BodyUpper", Category: "Appearance", Clothing: false, AllowCustomize: false, AllowNone: false, Description: "Body", Family: "Female3DCG" }];
  w.AssetGet = (fam, g, n) => ((KNOWN[g] || []).includes(n) ? { Name: n, Group: { Name: g } } : null);
  w.InventoryGet = (c, g) => (c === w.Player ? w.Player.Appearance.find((i) => i.Asset.Group.Name === g) || null : null);
  w.InventoryRemove = (c, g) => { w.Player.Appearance = w.Player.Appearance.filter((i) => i.Asset.Group.Name !== g); };
  w.InventoryWear = (c, n, g, color, diff, mn, craft) => { w.InventoryRemove(c, g); const it = { Asset: A(g, n), Color: color ?? "Default", Difficulty: diff ?? 0, Property: {} }; if (craft) it.Craft = craft; w.Player.Appearance.push(it); return it; };
  w.InventoryDoesItemAllowLock = (it) => it.Asset.Group.Name.startsWith("Item");
  w.InventoryLock = (c, it, lock, by) => { it.Property = Object.assign({}, it.Property, { LockedBy: lock, LockMemberNumber: by && by.MemberNumber || -1 }); it.Property.Effect = [...(it.Property.Effect || []), "Lock"]; };
  w.InventoryUnlock = (c, it) => { if (it.Property) { delete it.Property.LockedBy; delete it.Property.LockMemberNumber; if (it.Property.Effect) it.Property.Effect = it.Property.Effect.filter((e) => e !== "Lock"); } };
  w.CharacterRefresh = () => {};
  w.ChatRoomCharacterUpdate = () => { w.__pushed = (w.__pushed || 0) + 1; };
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const last = (mn, type) => { const l = to(mn, type); return l[l.length - 1]; };
  return { w, sent, local, hid, last, D: () => w.__deed };
}

(async () => {
  const p = page(); await wait(1300);
  const D = p.D(), P = p.w.Player, W = p.w;
  W.ServerInfo({ Time: Date.now() });
  ok(D.addKey(KEYH).ok, "a keyholder");
  const on = (g) => W.InventoryGet(P, g);
  const cur = (g) => D.curseList().find((c) => c.group === g);
  const tick = async () => { await wait(1250); D.curseTick(); };
  const wearIt = (g, n, color) => { const it = W.InventoryWear(P, n, g, color); return it; };

  // ---- cursin'
  wearIt("ItemMouth", "BallGag", ["#FF0000"]);
  ok(D.addCurse(STRANGER, "ItemMouth", {}) === "nosay", "a stranger can't curse you");
  ok(D.addCurse(OWNER, "ItemMouth", {}) === null && cur("ItemMouth").items[0].asset === "BallGag" && cur("ItemMouth").strict && !cur("ItemMouth").bare, "your owner curses your mouth: the gag on it is kept, just as it is");
  ok(D.addCurse(OWNER, "ItemMouth", {}) === "had", "not twice");
  ok(D.addCurse(OWNER, "Eyes", { lock: "MetalPadlock" }) === "body", "the body's own can't be locked");
  ok(D.addCurse(OWNER, "Nope", {}) === "bad", "not a slot");
  ok(p.local.some((h) => /Mistress.*cursed your Mouth/.test(h)) && D.st().ledger.some((e) => e.k === "curse"), "you're told, and it's kept in your Ledger");

  // ---- held
  W.InventoryRemove(P, "ItemMouth"); p.local.length = 0;
  await tick();
  ok(on("ItemMouth") && on("ItemMouth").Asset.Name === "BallGag" && on("ItemMouth").Color[0] === "#FF0000" && p.local.some((h) => /Ball Gag comes back/.test(h)), "taken off: it comes back, as it was");
  wearIt("ItemMouth", "ClothGag");
  await tick();
  ok(on("ItemMouth").Asset.Name === "BallGag", "somethin' else put there: swapped back");
  W.InventoryLock(P, on("ItemMouth"), "ExclusivePadlock", { MemberNumber: KEYH });
  on("ItemMouth").Color = ["#00FF00"];
  await tick();
  ok(on("ItemMouth").Color[0] === "#FF0000" && on("ItemMouth").Property.LockedBy === "ExclusivePadlock", "its colour changed: put back just as it was (its lock stays)");
  W.InventoryUnlock(P, on("ItemMouth"));
  D.setCurse(OWNER, "ItemMouth", { strict: false });
  on("ItemMouth").Color = ["#00FF00"];
  await tick();
  ok(on("ItemMouth").Color[0] === "#00FF00", "not kept just as it is: its colour may change");
  // locked
  D.setCurse(OWNER, "ItemMouth", { lock: "MetalPadlock" });
  await tick();
  ok(on("ItemMouth").Property.LockedBy === "MetalPadlock", "locked, it says: locked");
  W.InventoryUnlock(P, on("ItemMouth"));
  await tick();
  ok(on("ItemMouth").Property.LockedBy === "MetalPadlock", "unlocked: locked again");
  W.InventoryUnlock(P, on("ItemMouth")); W.InventoryLock(P, on("ItemMouth"), "ExclusivePadlock", { MemberNumber: KEYH });
  await tick();
  ok(on("ItemMouth").Property.LockedBy === "ExclusivePadlock", "somebody else's lock on it is left be");
  W.InventoryUnlock(P, on("ItemMouth"));
  await tick();
  // more things allowed
  wearIt("ItemMouth", "ClothGag");
  ok(D.allowWorn(OWNER, "ItemMouth") === null && cur("ItemMouth").items.length === 2, "your owner allows what's on now, too");
  await tick();
  ok(on("ItemMouth").Asset.Name === "ClothGag", "and it stays");
  // fought over
  // somethin' else takes it straight off every time it's put back
  p.local.length = 0;
  const realWear = W.InventoryWear;
  W.InventoryWear = (c, n, g, ...r) => { const it = realWear(c, n, g, ...r); W.InventoryRemove(c, g); return it; };
  W.InventoryRemove(P, "ItemMouth");
  for (let i = 0; i < 6; i++) await tick();
  W.InventoryWear = realWear;
  ok(p.local.some((h) => /can't hold just now, and rests a minute/.test(h)), "fought over and over: it rests a minute");
  ok(D.liftCurse(OWNER, "ItemMouth") === null && !cur("ItemMouth"), "lifted");

  // ---- kept bare, and bare allowed
  ok(!on("Cloth") && D.addCurse(OWNER, "Cloth", {}) === null && cur("Cloth").bare && !cur("Cloth").items.length, "nothin' on your clothes: they're cursed bare");
  wearIt("Cloth", "Dress");
  await tick();
  ok(!on("Cloth"), "somethin' put on: it comes off");
  D.liftCurse(OWNER, "Cloth");
  wearIt("Cloth", "TShirt");
  D.addCurse(OWNER, "Cloth", { bare: true });
  W.InventoryRemove(P, "Cloth");
  await tick();
  ok(!on("Cloth"), "may be bare too: taken off is fine");
  wearIt("Cloth", "Dress");
  await tick();
  ok(!on("Cloth"), "but somethin' else there comes off");
  D.liftCurse(OWNER, "Cloth");
  // the body's own: never bare, swapped back
  D.addCurse(OWNER, "Eyes", { bare: true });
  ok(!cur("Eyes").bare, "the body's own can't be bare");
  wearIt("Eyes", "Eyes2");
  await tick();
  ok(on("Eyes").Asset.Name === "Eyes1" && on("Eyes").Color === "#0000FF", "your eyes changed: put back");
  D.liftCurse(OWNER, "Eyes");

  // ---- when it holds, and its end
  wearIt("ItemArms", "LeatherArmbinder");
  D.addCurse(OWNER, "ItemArms", { cond: { rooms: "private" } });
  W.InventoryRemove(P, "ItemArms");
  await tick();
  ok(!on("ItemArms"), "only in private rooms: in a public one it doesn't hold");
  W.ChatRoomData.Private = true;
  await tick();
  ok(on("ItemArms"), "in a private room it does");
  D.setCurse(OWNER, "ItemArms", { cond: { rooms: "any", until: Date.now() - 1000 }, end: "off" });
  p.local.length = 0; D.curseTick();
  ok(cur("ItemArms") && !cur("ItemArms").on && p.local.some((h) => /has run out/.test(h)), "its time's up: switched off");
  D.setCurse(OWNER, "ItemArms", { on: true, cond: { until: Date.now() - 1000 }, end: "lift" });
  D.curseTick();
  ok(!cur("ItemArms"), "or lifted, if it says");
  W.ChatRoomData.Private = false;

  // ---- a punishment on the slot goes first
  W.InventoryWear(P, "BallGag", "ItemMouth");
  D.addCurse(OWNER, "ItemMouth", {});
  const pg = D.makePun(OWNER, { kind: "item", name: "Cloth gag", group: "ItemMouth", from: "named", asset: "ClothGag", mins: 5 });
  D.givePun(OWNER, pg.id);
  await tick(); await tick();
  ok(on("ItemMouth").Asset.Name === "ClothGag", "a punishment holds the slot: the curse waits");
  D.liftPun(OWNER, pg.id);
  await tick();
  ok(on("ItemMouth") && on("ItemMouth").Asset.Name === "BallGag", "and after, the curse puts its own back");

  // ---- switchin' off lets its lock go
  D.setCurse(OWNER, "ItemMouth", { lock: "MetalPadlock" });
  await tick();
  ok(on("ItemMouth").Property.LockedBy === "MetalPadlock", "locked");
  ok(D.setCurse(LOVER, "ItemMouth", { on: false }) === "nosay", "a lover can't switch it off");
  D.setCurse(OWNER, "ItemMouth", { on: false });
  ok(on("ItemMouth") && !on("ItemMouth").Property.LockedBy, "switched off: its lock comes off, the gag stays");
  W.InventoryRemove(P, "ItemMouth"); await tick();
  ok(!on("ItemMouth"), "and it holds no more");
  D.setCurse(OWNER, "ItemMouth", { on: true }); await tick();
  ok(on("ItemMouth"), "switched on again");

  // ---- your limits
  ok(D.setNever("ItemMouth", true) === null && !cur("ItemMouth"), "you mark your mouth never cursed: its curse is gone");
  ok(D.addCurse(OWNER, "ItemMouth", {}) === "never", "and nobody curses it");
  D.setNever("ItemMouth", false);

  // ---- the safeword
  D.addCurse(OWNER, "ItemMouth", {}); wearIt("Cloth", "TShirt"); D.addCurse(OWNER, "Cloth", {});
  p.local.length = 0;
  D.safeword("deed");
  ok(D.curseList().every((c) => !c.on) && p.local.some((h) => /2 curses are switched off/.test(h)), "outside hardcore, your safeword switches every curse off");
  D.setCurse(OWNER, "ItemMouth", { on: true }); D.setCurse(OWNER, "Cloth", { on: true });
  ok(D.lock(3).ok, "hardcore");
  ok(D.setCurse(ME, "Cloth", { on: false }) === "locked", "in hardcore they're not yours to switch off");
  D.safeword("deed");
  ok(D.curseList().every((c) => c.on), "your safeword in hardcore leaves them be");
  W.ChatRoomSafewordRelease();
  ok(D.curseList().every((c) => !c.on), "the game's own safeword switches them off, even in hardcore");
  ok(D.setCurse(KEYH, "Cloth", { on: true }) === null, "your keyholder can switch one back on");
  ok(D.setNever("Eyes", true) === "locked", "your limits are frozen in hardcore");
  D.unlock(OWNER, "test");

  // ---- somebody else's Deed asks
  p.hid(STRANGER, "deedCurseAsk", {});
  ok(p.last(STRANGER, "deedCurseNo") && p.last(STRANGER, "deedCurseNo").why === "view", "a stranger can't see them");
  p.hid(OWNER, "deedCurseAsk", {});
  ok(p.last(OWNER, "deedCurse") && p.last(OWNER, "deedCurse").curses.length === 2 && p.last(OWNER, "deedCurse").may, "your owner sees them, and may curse you");
  p.hid(LOVER, "deedCurseDo", { op: "lift", group: "Cloth" });
  ok(cur("Cloth") && p.last(LOVER, "deedCurseNo").why === "nosay", "a lover's ask is refused");
  wearIt("ItemArms", "LeatherArmbinder");
  p.hid(OWNER, "deedCurseDo", { op: "add", group: "ItemArms", set: { lock: "IntricatePadlock" } });
  ok(cur("ItemArms") && on("ItemArms").Property.LockedBy === "IntricatePadlock", "your owner's Deed curses your arms, locked");
  p.hid(OWNER, "deedCurseDo", { op: "lift", group: "ItemArms" });
  ok(!cur("ItemArms") && !on("ItemArms").Property.LockedBy, "and lifts it (its lock with it)");
  p.hid(PEER, "deedCurse", { curses: [{ group: "ItemMouth", items: [] }], never: [], may: true });
  ok(!D.theirCurses(PEER), "an answer you didn't ask for is ignored");
  D.askCurses(PEER);
  p.hid(PEER, "deedCurse", { curses: [{ group: "ItemMouth", items: [{ asset: "BallGag", name: "Gag" }] }, { group: "<x>", items: [] }, { group: "Cloth", items: [{ asset: "<b>" }] }], never: ["Eyes", 5], may: true });
  const t = D.theirCurses(PEER);
  ok(t && t.curses.length === 2 && t.curses[0].items.length === 1 && t.curses[1].items.length === 0 && t.never.join() === "Eyes", "their answer, checked: only proper curses");

  // ---- the screens
  D.open("punish"); await wait(80);
  const R = W.document.getElementById("farmhand-deed").shadowRoot;
  ok(/Curses/.test(R.textContent) && /Curse a slot/.test(R.textContent) && /Never cursed/.test(R.textContent), "the page has the curses, cursin' a slot, and your limits");
  ok(/Clothes/.test(R.textContent) && /Switch on/.test(R.textContent), "the cursed slots are listed");
  D.closeWindow();

  ok(p.local.length > 0 && p.local.every((h) => { const d = W.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
