// THE FARMHAND'S DEED, Dec 25: gear from anywhere, and shifts as punishments. Outfit codes (the game's, BCX's, LSCG's,
// MBS's) read and packed; crafts (the maker's own, or the wearer's shared ones; private ones only by their owner);
// punishments that put a whole outfit on and hold it, curse what's worn (or an outfit) and lift it at the end, owe a
// shift (bound: clocks in by itself on the farm, can't be taken off by hand, worked ends it), force a rule set its own
// way (put back after); made right from a rule's page; what others see of them, slim.
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEYH = 709;
const KNOWN = { ItemMouth: ["BallGag", "ClothGag"], ItemArms: ["LeatherArmbinder"], ItemFeet: ["LeatherBelt"], Cloth: ["Dress", "Shirt"], HairFront: ["HairFront1", "HairFront2"] };

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body><textarea id='InputChat'></textarea></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => { try { return Buffer.from(t, "base64").toString(); } catch (e) { return null; } } };
  const A = (g, n) => ({ Name: n, Description: n, Group: { Name: g } });
  w.Player = { MemberNumber: ME, Name: "Hana", Nickname: "", ID: 0, ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [], FriendList: [], BlackList: [], GhostList: [], IsPlayer: () => true, AssetFamily: "Female3DCG",
    Appearance: [{ Asset: A("HairFront", "HairFront1"), Color: "#000000", Property: {} }],
    Crafting: [
      { Item: "BallGag", Name: "Red Ruby", Description: "A red one", Color: "#FF0000", Private: false, MemberNumber: ME, MemberName: "Hana", Lock: "MetalPadlock" },
      { Item: "LeatherArmbinder", Name: "Secret Binder", Description: "", Private: true, MemberNumber: ME, MemberName: "Hana", Lock: "" },
      { Item: "Dress", Name: "Sunday Dress", Description: "", Private: false, MemberNumber: ME, MemberName: "Hana", Lock: "" },
    ],
    GetLoversNumbers() { return [LOVER]; }, GetBlindLevel() { return 0; }, IsRestrained() { return false; }, CanTalk() { return true; } };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, ID: mn, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(STRANGER, "Daisy"), C(KEYH, "Keys")];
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
  w.FarmhandCompanion = { droneShift: () => ({ ok: true }), droneShiftEnd: () => ({ ok: true }) };
  w.AssetGroup = [{ Name: "ItemMouth", Category: "Item", Description: "Mouth", Family: "Female3DCG" }, { Name: "ItemArms", Category: "Item", Description: "Arms", Family: "Female3DCG" },
    { Name: "ItemFeet", Category: "Item", Description: "Feet", Family: "Female3DCG" },
    { Name: "Cloth", Category: "Appearance", Clothing: true, Description: "Clothes", Family: "Female3DCG" },
    { Name: "HairFront", Category: "Appearance", Clothing: false, AllowCustomize: true, AllowNone: false, Description: "Hair", Family: "Female3DCG" }];
  w.AssetGet = (fam, g, n) => ((KNOWN[g] || []).includes(n) ? { Name: n, Description: n, Group: { Name: g } } : null);
  w.InventoryGet = (c, g) => (c === w.Player ? w.Player.Appearance.find((i) => i.Asset.Group.Name === g) || null : null);
  w.InventoryRemove = (c, g) => { w.Player.Appearance = w.Player.Appearance.filter((i) => i.Asset.Group.Name !== g); };
  w.InventoryWear = (c, n, g, color, diff, mn, craft) => { w.InventoryRemove(c, g); const it = { Asset: A(g, n), Color: color ?? "Default", Difficulty: diff ?? 0, Property: {} }; if (craft) it.Craft = craft; w.Player.Appearance.push(it); return it; };
  w.InventoryDoesItemAllowLock = (it) => it.Asset.Group.Name.startsWith("Item");
  w.InventoryLock = (c, it, lock, by) => { it.Property = Object.assign({}, it.Property, { LockedBy: lock, LockMemberNumber: by && by.MemberNumber || -1 }); it.Property.Effect = [...(it.Property.Effect || []), "Lock"]; };
  w.InventoryUnlock = (c, it) => { if (it.Property) { delete it.Property.LockedBy; delete it.Property.LockMemberNumber; if (it.Property.Effect) it.Property.Effect = it.Property.Effect.filter((e) => e !== "Lock"); } };
  w.CharacterRefresh = () => {};
  w.ChatRoomCharacterUpdate = () => {};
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
  const on = (g) => W.InventoryGet(P, g);
  const run = (id) => D.punRunning().find((r) => r.id === id);
  const code = (rows) => W.LZString.compressToBase64(JSON.stringify(rows));

  // ---- outfit codes
  const rows = [{ Group: "ItemMouth", Name: "BallGag", Color: "#00FF00", Property: { LockedBy: "MetalPadlock", LockMemberNumber: 1, Effect: ["GagHeavy", "Lock"] } },
    { Group: "Cloth", Name: "Dress" }, { Group: "HairFront", Name: "HairFront2" }, { Group: "ItemArms", Name: "Nope" }, { Group: "ItemMouth", Name: "ClothGag" }];
  let r = D.readOutfit(code(rows));
  ok(r.pieces.length === 3 && r.skipped === 2 && r.pieces.map((x) => x.kind).join() === "item,cloth,body", "an outfit code read: a restraint, clothes and the body's own (one the game doesn't know, and a slot twice, left out)");
  const gag = r.pieces.find((x) => x.group === "ItemMouth");
  ok(gag && !("LockedBy" in gag.item.property) && !("LockMemberNumber" in gag.item.property) && gag.item.property.Effect.join() === "GagHeavy" && [].concat(gag.item.color)[0] === "#00FF00", "its locks taken out, its own settings kept");
  ok(D.readOutfit(JSON.stringify(rows)).pieces.length === 3 && D.readOutfit(rows).pieces.length === 3, "plain JSON reads too, and rows as they are");
  ok(D.readOutfit([{ G: "Cloth", A: "Shirt" }, { Asset: "Female3DCG/ItemFeet/LeatherBelt" }]).pieces.map((x) => x.item.asset).join() === "Shirt,LeatherBelt", "other add-ons' shapes too");
  ok(D.readOutfit(D.packOutfit(r.pieces)).pieces.length === 3, "packed back to a code, it reads the same");
  ok(!D.readOutfit("not a code at all").pieces.length && !!D.readOutfit("garbage").why, "rubbish: nothin', and told why");
  P.Wardrobe = [rows.slice(0, 2)]; P.WardrobeCharacterNames = ["Barn day"];
  W.LSCG = { Outfits: () => ({ GetOutfitNames: () => ["Milkmaid"], GetOutfitCode: (n) => (n === "Milkmaid" ? code([{ Group: "Cloth", Name: "Shirt" }]) : null) }) };
  const kept = D.keptOutfits();
  ok(kept.some((k) => k.id === "lscg:Milkmaid") && kept.some((k) => k.id === "ward:0" && /Barn day/.test(k.label)), "kept outfits: her LSCG collection and her wardrobe, read");
  ok(D.keptOutfit("lscg:Milkmaid").pieces[0].item.asset === "Shirt" && D.keptOutfit("ward:0").pieces.length === 2, "...and one of them read as an outfit");

  // ---- crafts
  ok(D.myCrafts(false).map((c) => c.name).join() === "Red Ruby,Sunday Dress" && D.myCrafts(true).length === 3, "her crafting list: the private one only for herself");
  const cc = D.cleanCraft(P.Crafting[0], OWNER);
  ok(cc && cc.Lock === "" && cc.MemberNumber === OWNER && cc.Name === "Red Ruby", "a craft sent along: its own lock out, its maker's the one sendin' it");
  ok(D.specFrom({ from: "theirs", ci: 1, cn: "Secret Binder" }, "ItemArms", OWNER).why === "nocraft", "somebody else can't use her private craft on her");
  ok(D.specFrom({ from: "theirs", ci: 1, cn: "Secret Binder" }, "ItemArms", ME).spec.asset === "LeatherArmbinder", "she can, on herself");
  ok(D.specFrom({ from: "theirs", ci: 0, cn: "Renamed" }, "ItemMouth", OWNER).why === "nocraft", "the list changed since they looked: no");
  ok(D.specFrom({ from: "craft", craft: cc }, "ItemArms", OWNER).why === "nocraft", "a craft for a slot it won't go on: no");
  const own = D.makePun(OWNER, { kind: "item", name: "Ruby", group: "ItemMouth", from: "craft", craft: cc, lock: "MetalPadlock", mins: 10 });
  const theirs = D.makePun(OWNER, { kind: "item", name: "Dress", group: "Cloth", from: "theirs", ci: 2, cn: "Sunday Dress", mins: 10 });
  ok(!own.why && !theirs.why, "punishments from the maker's own craft and from hers");
  D.startPun(own.id, "test", "stack", OWNER);
  ok(on("ItemMouth") && on("ItemMouth").Craft && on("ItemMouth").Craft.Name === "Red Ruby" && on("ItemMouth").Craft.MemberNumber === OWNER && on("ItemMouth").Property.LockedBy === "MetalPadlock", "it goes on as that craft, locked as the punishment says");
  D.endPun(own.id, "lifted", OWNER);
  ok(!on("ItemMouth"), "lifted: off again (it wasn't on before)");

  // ---- an outfit, held
  const oc = D.makePun(OWNER, { kind: "outfit", name: "Barn clothes", from: "code", code: code(rows), kinds: ["item", "cloth"], lock: "MetalPadlock", off: true, mins: 30 });
  ok(!oc.why && D.punDefs().find((d) => d.id === oc.id).pieces.length === 2, "an outfit punishment: the sorts ticked (restraints and clothes, not her hair)");
  P.Appearance.push({ Asset: { Name: "Shirt", Description: "Shirt", Group: { Name: "Cloth" } }, Color: "Default", Property: {} });
  D.startPun(oc.id, "test", "stack", OWNER);
  ok(on("ItemMouth").Asset.Name === "BallGag" && on("ItemMouth").Property.LockedBy === "MetalPadlock" && on("Cloth").Asset.Name === "Dress" && on("HairFront").Asset.Name === "HairFront1", "it goes on: the gag locked, the dress in place of her shirt, her hair left be");
  W.InventoryRemove(P, "Cloth"); W.InventoryRemove(P, "ItemMouth");
  await wait(1300); D.punTick();
  ok(on("Cloth") && on("Cloth").Asset.Name === "Dress" && on("ItemMouth") && on("ItemMouth").Asset.Name === "BallGag", "taken off: back on, each piece");
  D.endPun(oc.id, "lifted", OWNER);
  ok(!on("ItemMouth") && !on("Cloth"), "over: off again (neither was on before as it is)");
  const worn = D.makePun(OWNER, { kind: "outfit", from: "worn", kinds: ["cloth"], mins: 10 });
  ok(worn.why === "empty", "from what she's wearin', of a sort she's none of: nothin' made");

  // ---- a curse
  W.InventoryWear(P, "LeatherArmbinder", "ItemArms"); W.InventoryWear(P, "Shirt", "Cloth");
  const cu = D.makePun(OWNER, { kind: "curse", name: "Cursed as she is", from: "now", kinds: ["item", "cloth"], strict: true, lock: "", mins: 30 });
  ok(!cu.why, "a curse punishment: everything she's wearin' of some sorts");
  D.startPun(cu.id, "test", "stack", OWNER);
  ok(D.punCursed(cu.id).sort().join() === "Cloth,ItemArms", "it starts: her binder and shirt cursed");
  ok(D.liftCurse(OWNER, "ItemArms") === "punning", "one it laid can't be lifted by hand: it goes when the punishment does");
  D.endPun(cu.id, "lifted", OWNER);
  ok(!D.punCursed(cu.id).length && !D.curseList().some((c) => c.group === "ItemArms"), "lifted: its curses go");
  const cn = D.makePun(OWNER, { kind: "curse", from: "code", code: code([{ Group: "ItemFeet", Name: "LeatherBelt" }]), kinds: ["item"], mins: 30 });
  D.startPun(cn.id, "test", "stack", OWNER);
  ok(on("ItemFeet") && on("ItemFeet").Asset.Name === "LeatherBelt" && D.punCursed(cn.id).join() === "ItemFeet", "or an outfit put on and cursed");
  D.endPun(cn.id, "lifted", OWNER);
  ok(!on("ItemFeet") && !D.punCursed(cn.id).length, "...off and lifted at the end");
  ok(D.curseMany(OWNER, ["item"], { strict: true }, null, false).n >= 1 && D.curseList().some((c) => c.group === "ItemArms"), "cursin' many at once by hand, too");

  // ---- a forced rule, set its own way
  const rs = D.makePun(OWNER, { kind: "rule", rule: "speech.doll", rset: { words: 3 }, mins: 20 });
  D.startPun(rs.id, "test", "stack", OWNER);
  ok(D.holds("speech.doll") && D.ruleState("speech.doll").set.words === 3, "a rule forced on, set its own way (three words at most)");
  D.endPun(rs.id, "lifted", OWNER);
  ok(!D.holds("speech.doll") && D.ruleState("speech.doll").set.words !== 3, "over: off, and its settings as they were");

  // ---- made right from a rule's page
  const pin = D.makePun(OWNER, { kind: "lines", text: "I will moo when told.", count: 2 });
  ok(D.pinToRule(OWNER, "speech.banned", pin.id) === null && D.ruleState("speech.banned").pun.ids.includes(pin.id), "a punishment made on a rule's page: breakin' that rule brings it");
  const pin2 = D.makePun(OWNER, { kind: "lines", text: "Moo.", count: 1 });
  ok(D.pinToRule(STRANGER, "speech.banned", pin2.id) !== null && !D.ruleState("speech.banned").pun.ids.includes(pin2.id), "...not by somebody without the say");

  // ---- a shift owed
  const sh = D.makePun(OWNER, { kind: "shift", name: "Extra milkin'", shift: { kind: "stock", mins: 30, pauses: 1 }, mins: 0 });
  ok(!sh.why, "a shift punishment: half an hour as livestock");
  D.startPun(sh.id, "test", "stack", OWNER);
  let bp = D.shiftPlans().find((x) => x.pun === sh.id);
  ok(bp && bp.mins === 30 && D.boundWords(bp) === "owed: a punishment", "it starts: on her Shifts page, owed");
  ok(D.dropPlan(ME, bp.id) !== "" && D.shiftPlans().some((x) => x.pun === sh.id), "she can't take it off by hand");
  D.shiftTick();
  ok(!D.onShift(), "off the farm: it waits");
  W.ChatRoomCharacter.push({ MemberNumber: BOT, Name: "Farm Girl", ID: BOT, Appearance: [], IsPlayer: () => false });
  D.shiftTick();
  ok(D.onShift() && D.onShift().id === bp.id, "on the farm: it clocks her in by itself");
  D.onShift().worked = 30 * 60000; D.shiftTick();
  ok(!D.onShift() && !run(sh.id) && !D.shiftPlans().some((x) => x.pun === sh.id), "worked: the shift and the punishment are done");
  const sh2 = D.makePun(OWNER, { kind: "shift", shift: { kind: "hand", mins: 60 }, mins: 120 });
  D.startPun(sh2.id, "test", "stack", OWNER);
  ok(D.shiftPlans().some((x) => x.pun === sh2.id && x.mins === 60), "another, to be worked within two hours");
  D.startPun(sh2.id, "test", "stack", OWNER);
  ok(D.shiftPlans().find((x) => x.pun === sh2.id).mins === 120, "given again while owed: the shift owed gets longer");
  D.endPun(sh2.id, "lifted", OWNER);
  ok(!D.shiftPlans().some((x) => x.pun === sh2.id), "lifted: the shift owed goes too");

  // ---- what somebody else sees
  D.setSay(ME, "punish", "key"); D.addKey(KEYH);
  const v = D.punViewFor(KEYH);
  ok(Array.isArray(v.crafts) && v.crafts.map((c) => c.name).join() === "Red Ruby,Sunday Dress", "her keyholder sees her shared crafts (not the private one), to use on her");
  ok(v.defs.every((d) => !d.pieces || typeof d.pieces === "number" || !d.pieces.length || !d.pieces[0].item || !d.pieces[0].item.property), "and her punishments slim: no outfit's every detail sent round");
  ok(!D.punViewFor(STRANGER).crafts || !D.punViewFor(STRANGER).crafts.length, "a stranger doesn't see her crafts");

  // ---- her safeword ends them
  const last = D.makePun(OWNER, { kind: "outfit", from: "code", code: code([{ Group: "ItemFeet", Name: "LeatherBelt" }]), kinds: ["item"], mins: 30 });
  D.startPun(last.id, "test", "stack", OWNER);
  ok(on("ItemFeet"), "one more outfit on");
  D.punSafeword(false, "deed");
  ok(!run(last.id), "her safeword: it's over");

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
