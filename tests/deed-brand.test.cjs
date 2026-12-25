// THE BRAND (Dec 25). Pretend game pages run dist/farmhand-deed.user.js: Hana (600), her keyholder (700), a witness (720).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEYH = 709, PEER = 720;
const KNOWN = { ItemMouth: ["BallGag", "ClothGag"], ItemArms: ["LeatherArmbinder"], Cloth: ["TShirt", "Dress"], Eyes: ["Eyes1", "Eyes2"] };

function page(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body><textarea id='InputChat'></textarea></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  const A = (g, n) => ({ Name: n, Description: n === "BallGag" ? "Ball Gag" : n, Group: { Name: g } });
  w.Player = { MemberNumber: o.me || ME, Name: o.me ? "Mistress" : "Hana", Nickname: "", ID: 0, ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [], FriendList: [], BlackList: [], GhostList: [], IsPlayer: () => true, AssetFamily: "Female3DCG",
    Appearance: [{ Asset: A("Eyes", "Eyes1"), Color: "#0000FF", Property: {} }],
    GetLoversNumbers() { return [LOVER]; }, GetBlindLevel() { return 0; }, IsRestrained() { return false; }, CanTalk() { return true; } };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, ID: mn, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player].concat([[ME, "Hana"], [OWNER, "Mistress"], [LOVER, "Lov"], [STRANGER, "Daisy"], [KEYH, "Keys"], [PEER, "Peer"]].filter(([m]) => m !== (o.me || ME)).map(([m, n]) => C(m, n)));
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
  const text = () => { const h = w.document.getElementById("farmhand-deed"); return h && h.shadowRoot ? h.shadowRoot.textContent : ""; };
  return { w, sent, local, hid, last, to, text, D: () => w.__deed };
}
function relay(a, aMn, b, bMn) {
  const msgs = a.sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === bMn).map(([, d]) => d.Dictionary);
  for (let i = a.sent.length - 1; i >= 0; i--) if (a.sent[i][0] === "ChatRoomChat" && a.sent[i][1].Content === "FarmhandMsg" && a.sent[i][1].Target === bMn) a.sent.splice(i, 1);
  for (const m of msgs) { const { type, v, ...rest } = m; b.hid(aMn, type, rest); }
  return msgs.map((m) => m.type);
}

// THE BRAND (Dec 25): hardcore's ceremony, three people. A keyholder (or the farm) offers it, she takes it, a witness
// seals it; it's on both Deeds, the room's told, welded gear is cursed to her by the brander. Off by the brander, the
// farm, or (outside hardcore) her safeword; her limits still hold.
(async () => {
  const H = page(), M = page({ me: OWNER }), X = page({ me: PEER });
  await wait(1300);
  const HD = H.D(), MD = M.D(), XD = X.D();
  H.w.InventoryWear(H.w.Player, "LeatherArmbinder", "ItemArms");
  // not in hardcore: a keyholder can't brand her yet
  HD.st().keys.push(OWNER);
  ok(MD.offerBrand(ME, "Property of Mistress", ["ItemArms"]) === "", "her keyholder offers a brand");
  relay(M, OWNER, H, ME);
  ok(!HD.brandOffer() && /hardcore/.test(H.last(OWNER, "deedBrandSaid").why), "not in hardcore: refused (a brand is hardcore's)");
  relay(H, ME, M, OWNER);
  // a stranger, in hardcore
  HD.lock(1);
  H.sent.length = 0;
  H.hid(STRANGER, "deedBrandOffer", { id: "bstrange01", words: "Mine now", slots: [] });
  ok(!HD.brandOffer() && H.last(STRANGER, "deedBrandSaid").ok === false && /keyholder/.test(H.last(STRANGER, "deedBrandSaid").why), "in hardcore, a stranger offers: refused (only a keyholder, or the farm)");
  // the ceremony
  MD.offerBrand(ME, "Property of Mistress", ["ItemArms", "ItemMouth"]);
  relay(M, OWNER, H, ME);
  const o = HD.brandOffer();
  ok(o && o.words === "Property of Mistress" && o.by === OWNER && o.slots.join() === "ItemArms,ItemMouth" && H.local.some((h) => /offers you their brand/.test(h)), "her keyholder, in hardcore: offered, and she's told");
  ok(/Take the brand first/.test(HD.askWitness(PEER)), "no witness before she's taken it");
  ok(HD.takeBrand() === "" && HD.brandOffer().st === "taken", "she takes it");
  ok(/somebody else/.test(HD.askWitness(OWNER)), "the brander can't witness their own brand");
  H.sent.length = 0;
  ok(HD.askWitness(PEER) === "", "she asks Peer to witness it");
  relay(H, ME, X, PEER);
  ok(XD.witnessAsks().length === 1 && X.local.some((h) => /asks you to witness/.test(h)), "Peer's Deed: asked to witness, and told");
  H.sent.length = 0;
  H.hid(STRANGER, "deedBrandWitness", { id: o.id });
  ok(!HD.brandOn(), "only the one asked can witness it");
  ok(XD.witnessBrand(XD.witnessAsks()[0][0]), "Peer witnesses it");
  relay(X, PEER, H, ME);
  const b = HD.brandOn();
  ok(b && b.st === "sealed" && b.witness === PEER && b.words === "Property of Mistress", "sealed: she bears it, witnessed by Peer");
  ok(b.slots.join() === "ItemArms,ItemMouth" && HD.curseList().filter((c) => c.by === OWNER).length === 2, "her arms (the armbinder) and her mouth (kept bare) are welded: cursed to her by the brander");
  ok(HD.tallyCount("brands") === 1 && HD.st().ledger.some((e) => e.k === "brand" && /witnessed by/.test(e.what)), "counted in her Tally, written in her Ledger");
  ok(H.sent.some(([e, d]) => e === "ChatRoomChat" && d.Type === "Action" && /bears Mistress's brand/.test(JSON.stringify(d.Dictionary))), "the room's told");
  relay(H, ME, M, OWNER); relay(H, ME, X, PEER);
  ok(MD.brandsGiven().length === 1 && MD.brandsGiven()[0].to === ME && MD.brandsGiven()[0].wName === "Peer", "sealed on the brander's side too: a brand they've given");
  ok(X.local.some((h) => /You witnessed it/.test(h)), "and the witness is told");
  // welded on: off it comes, back it goes
  H.w.InventoryRemove(H.w.Player, "ItemArms"); HD.curseTick(); await wait(50);
  ok(H.w.Player.Appearance.some((i) => i.Asset.Group.Name === "ItemArms"), "the armbinder comes off: it's put back on");
  // a second brand: no
  H.sent.length = 0;
  H.hid(OWNER, "deedBrandOffer", { id: "bsecond001", words: "Again", slots: [] });
  ok(/already/.test(H.last(OWNER, "deedBrandSaid").why), "one brand at a time");
  // anybody may see whose brand she bears
  H.sent.length = 0;
  H.hid(STRANGER, "deedBrandAsk", {});
  ok(H.last(STRANGER, "deedBrandIs").on.words === "Property of Mistress", "a stranger asks: they see whose brand she bears");
  // her safeword in hardcore: the brand stays
  HD.safeword("deed");
  ok(!!HD.brandOn(), "her safeword in hardcore: the brand stays");
  // only the brander (or the farm) takes it off
  H.hid(STRANGER, "deedUnbrand", { id: b.id });
  ok(!!HD.brandOn(), "a stranger can't take it off");
  H.sent.length = 0;
  MD.unbrandThem(ME, b.id); relay(M, OWNER, H, ME);
  ok(!HD.brandOn() && HD.curseList().filter((c) => c.by === OWNER).length === 0 && H.local.some((h) => /brand is off you/.test(h)), "the brander takes it off: gone, welds and all");
  relay(H, ME, M, OWNER);
  ok(MD.brandsGiven().length === 0, "and it's gone from the brander's side");
  ok(HD.tallyCount("brands") === 1, "the Tally remembers she bore one");
  // outside hardcore, her safeword lifts a brand (one the farm gave)
  HD.unlock(OWNER, "test");
  H.w.ChatRoomCharacter.push({ MemberNumber: 260239, Name: "Farm Girl", ID: 260239, Appearance: [], IsPlayer: () => false });
  H.hid(260239, "deedWelcome", { stock: true, staff: [] });
  H.sent.length = 0;
  H.hid(260239, "deedBrandOffer", { id: "bfarm00001", words: "B&B Farm", slots: [] });
  ok(H.last(260239, "deedBrandSaid").ok && HD.brandOffer(), "the farm may brand her, hardcore or not");
  HD.takeBrand(); HD.askWitness(PEER); H.hid(PEER, "deedBrandWitness", { id: "bfarm00001" });
  ok(HD.brandOn() && HD.brandOn().byName, "sealed");
  HD.safeword("deed");
  ok(!HD.brandOn() && H.local.some((h) => /brand's off you/.test(h)), "outside hardcore, her safeword lifts it");
  // the screens
  H.w.FarmhandDeed.open("brand"); await wait(200);
  ok(/hardcore's own ceremony/.test(H.text()) && /You bear no brand/.test(H.text()), "/deed brand");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
