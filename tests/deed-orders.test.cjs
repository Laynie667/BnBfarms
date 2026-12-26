const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, PROP2 = 232922, ME = 600, OWNER = 700, LOVER = 701, FRIEND = 703, STRANGER = 705, KEY = 707, KEY2 = 708;

function page(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { ID: 0, MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [FRIEND], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(FRIEND, "Fren"), C(STRANGER, "Stranger"), C(KEY, "Keya"), C(KEY2, "Keyb"), C(BOT, "Farm Girl")];
  w.ChatRoomData = { Name: "Hana Barn", Description: "Moo", Background: "BarnInterior", Limit: 12, Admin: [ME], Whitelist: [OWNER], Ban: [STRANGER], BlockCategory: ["Leashing"],
    Game: "", Visibility: ["All"], Access: ["All"], Language: "EN", Space: "X", MapData: { Type: "Always", Fog: true, Tiles: "abc", Objects: "def" }, Custom: { ImageURL: "https://x/y.png" } };
  w.ChatRoomGetSettings = (r) => Object.fromEntries(["Name", "Description", "Admin", "Whitelist", "Ban", "Background", "Limit", "Game", "Visibility", "Access", "BlockCategory", "Language", "Space", "MapData", "Custom"].map((k) => [k, r[k]]));
  w.ChatRoomPlayerIsAdmin = () => w.ChatRoomData.Admin.includes(ME);
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = function () {};
  const poses = [], whispers = [];
  w.PoseCanChangeUnaided = () => !o.tied; w.PoseSetActive = (c, p) => { poses.push(p); }; w.ChatRoomCharacterUpdate = () => {};
  w.ChatRoomSendWhisper = (t, m) => { whispers.push([t, m]); };
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {};
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const root = () => { const h = w.document.getElementById("farmhand-deed"); return h ? h.shadowRoot : null; };
  const text = () => { const r = root(); return r ? r.textContent : ""; };
  const click = (label) => { const r = root(); const b = r && [...r.querySelectorAll("button")].find((x) => x.textContent.includes(label)); if (b) b.click(); return !!b; };
  return { w, sent, local, hid, to, root, text, click, poses, whispers, D: () => w.__deed };
}

// ORDERS (Dec 25): whispered orders ("!kneel", "!say ..."), and who may give which. A pose is done for her; come here,
// beg and thank are hers to do within 90 seconds, or they're missed (the Tally, and "Obey orders" if it's on); say holds
// everything else she says till she's typed it, and is said for her after 5 minutes.
(async () => {
  const P = page(); await wait(1300);
  const D = P.D();
  D.st().keys.push(KEY, KEY2);
  const wh = (from, t) => P.w.ChatRoomMessage({ Type: "Whisper", Sender: from, Content: t });
  ok(D.readWhisper("!Kneel.").o === "kneel" && D.readWhisper("!all fours").o === "fours" && D.readWhisper("!say Moo moo").text === "Moo moo" && !D.readWhisper("hello") && !D.readWhisper("!dance"), "whispers read: !kneel, !all fours, !say and its line; not plain talk or an order there isn't");
  const L0 = D.orderList(OWNER), L1 = D.orderList(STRANGER), L2 = D.orderList(LOVER);
  const OFF = ["cell", "asylum", "drinks"];   // (Dec 25: nobody's till she says)
  ok(L0.filter((x) => !OFF.includes(x.id)).every((x) => x.may) && L0.filter((x) => OFF.includes(x.id)).every((x) => !x.may) && L1.every((x) => !x.may) && L2.find((x) => x.id === "kneel").may && !L2.find((x) => x.id === "say").may, "at first: her owner may give any; a lover kneel, stand and thank; a stranger none");
  wh(OWNER, "!kneel"); await wait(50);
  ok(P.poses.includes("Kneel") && D.tallyCount("orders") === 1 && D.st().ledger.some((e) => e.k === "order" && /kneel \(done\)/.test(e.what)) && P.local.some((h) => /orders you: kneel/.test(h)), "her owner whispers !kneel: she kneels, it's counted and written, and she's told");
  wh(STRANGER, "!kneel"); await wait(50);
  ok(P.poses.length === 1 && P.whispers.some(([t, m]) => t === STRANGER && /may not give her that order/.test(m)), "a stranger: refused, and told so in a whisper");
  wh(OWNER, "!stand"); await wait(50);
  ok(P.poses.length === 1 && P.whispers.some(([t, m]) => t === OWNER && /a few seconds apart/.test(m)), "her owner again straight off: one at a time, a few seconds apart");
  wh(LOVER, "!say I'm a cow"); await wait(50);
  ok(!D.orderPending(), "a lover may not order her to say things (by default)");
  // say: her keyholder
  wh(KEY, "!say I'm a good cow"); await wait(50);
  const pd = D.orderPending();
  ok(pd && pd.o === "say" && pd.text === "I'm a good cow" && P.local.some((h) => /say \u201cI'm a good cow\u201d/.test(h) || /say .I'm a good cow/.test(h)), "her keyholder: say a line; she's told, with 90 seconds");
  P.w.ServerSend("ChatRoomChat", { Type: "Chat", Content: "I'm a GOOD cow!!" });
  ok(!D.orderPending() && D.tallyCount("orders") === 2, "she says it (any case, any marks): done, and counted");
  // a say order holds everything else she says (Dec 25): OOC, whispers to her owner and keyholders, and the farm's
  // ?commands still go; five minutes on, her Deed says it for her
  const typed = (type, msg, target) => { P.w.ChatRoomTargetMemberNumber = target || -1; P.w.ServerSend("ChatRoomChat", P.w.ChatRoomGenerateChatRoomChatMessage(type, msg)); return P.sent.some(([e, d]) => e === "ChatRoomChat" && d.Content === msg); };
  wh(KEY2, "!say Moo for my keeper"); await wait(50);
  ok(D.orderPending() && D.orderPending().until - Date.now() > 290000, "a say order gives her 5 minutes, not 90 seconds");
  P.local.length = 0;
  ok(!typed("Chat", "hello everyone") && P.local.some((h) => /say your order first/.test(h)), "anything else she says doesn't go, and she's told why");
  ok(!typed("Emote", "*waves at Fren"), "...nor an emote");
  ok(!typed("Whisper", "psst", FRIEND), "...nor a whisper to a friend");
  ok(typed("Chat", "(brb, doorbell)"), "OOC in brackets still goes");
  ok(typed("Whisper", "please, help", KEY), "a whisper to her keyholder always goes");
  ok(typed("Chat", "?wash"), "the farm's ?commands still go");
  ok(D.orderPending() && typed("Chat", "Moo for my keeper.") && !D.orderPending(), "she types the line out and sends it: it goes, and the order's done");
  ok(typed("Chat", "hello again"), "after: she talks freely");
  await wait(10100);
  wh(KEY, "!say I belong in the barn"); await wait(50);
  D.orderPending().until = Date.now() - 1000; P.local.length = 0;
  const missedBefore = D.tallyCount("ordersMissed");
  D.orderTick();
  ok(!D.orderPending() && P.sent.some(([e, d]) => e === "ChatRoomChat" && d.Type === "Chat" && d.Content === "I belong in the barn") && D.tallyCount("ordersMissed") === missedBefore + 1 && P.local.some((h) => /said it for you/.test(h)),
    "five minutes and not said: her Deed says it out loud for her, and it counts as missed");
  // a missed one, with "Obey orders" on
  D.setRule(OWNER, "social.orders", { on: true });
  wh(KEY2, "!beg"); await wait(50);
  D.orderPending().until = Date.now() - 1000; P.local.length = 0;
  const brokeBefore = D.tallyCount("broke");
  D.orderTick();
  ok(!D.orderPending() && D.tallyCount("ordersMissed") === 2 && D.tallyCount("broke") === brokeBefore + 1 && P.local.some((h) => /missed your order/.test(h)), "she doesn't beg in time: missed, counted, and it breaks \"Obey orders\"");
  ok(P.whispers.some(([t, m]) => t === KEY2 && /missed your order: beg/.test(m)), "the one who gave it is told (a whisper: they've no Deed)");
  // come here: map rooms only
  await wait(10100);
  P.w.ChatRoomData.MapData = { Type: "Never" };
  wh(KEY, "!come"); await wait(50);
  ok(!D.orderPending() && P.whispers.some(([t, m]) => t === KEY && /map rooms/.test(m)), "come here, in a plain room: refused");
  P.w.ChatRoomData.MapData = { Type: "Always" };
  P.w.Player.MapData = { Pos: { X: 1, Y: 1 } };
  P.w.ChatRoomCharacter.find((c) => c.MemberNumber === OWNER).MapData = { Pos: { X: 6, Y: 6 } };
  wh(OWNER, "!come"); await wait(50);
  D.orderTick();
  ok(D.orderPending() && D.orderPending().o === "come", "on a map: she's to come to them; still far off, it's waitin'");
  P.w.Player.MapData.Pos = { X: 5, Y: 7 }; D.orderTick();
  ok(!D.orderPending() && D.tallyCount("orders") === 4, "she walks over beside them: done");
  // her Rule book comes first
  D.setRule(OWNER, "body.kneel", { on: true });
  await wait(10100);
  wh(OWNER, "!stand"); await wait(50);
  ok(!P.poses.includes("BaseLower") && P.whispers.some(([t, m]) => t === OWNER && /Rule book won't let her/.test(m)), "made to kneel by her Rule book, an order to stand: her Rule book wins");
  // who may give which: from their Deed, up to their own place
  P.sent.length = 0;
  P.hid(KEY, "deedOrderSet", { o: "kneel", min: "farm" });
  ok(P.to(KEY, "deedOrderSaid").pop().ok === false, "a keyholder can't set an order higher than their own place (\"orders\" is the owner's say, too)");
  D.setSay(ME, "orders", "key");
  P.hid(KEY, "deedOrderSet", { o: "kneel", min: "off" }); await wait(50);
  ok(D.orderList(OWNER).find((x) => x.id === "kneel").may === false && P.local.some((h) => /changed who may order you to kneel: nobody/.test(h)), "with the say, her keyholder turns kneel off: nobody may, and she's told");
  ok(D.setOrder(ME, "kneel", "lover") === "" && D.orderList(LOVER).find((x) => x.id === "kneel").may, "she puts it back herself");
  // askin' what they may give
  P.sent.length = 0;
  P.hid(LOVER, "deedOrdersAsk", {}); P.hid(STRANGER, "deedOrdersAsk", {}); await wait(50);
  const a1 = P.to(LOVER, "deedOrders").pop(), a2 = P.to(STRANGER, "deedOrders").pop();
  ok(a1 && a1.set === false && a1.list.map((x) => x.id).join() === "kneel,stand,thank,armsdown,eyes,mouth" && a2 && a2.list.length === 0, "askin' what orders she takes: a lover hears kneel, stand, thank, arms down, eyes and mouth; a stranger, none");
  // from their Deed: an order and its answer
  await wait(10100);
  P.sent.length = 0;
  P.hid(KEY2, "deedOrder", { o: "thank" }); await wait(50);
  ok(P.to(KEY2, "deedOrderSaid").pop().ok === true && D.orderPending().deed === true, "an order from their Deed: taken, and they're told by their Deed");
  // the safeword clears it
  D.st().hard.on = false; D.safeword("deed");
  ok(!D.orderPending(), "her safeword: the order that was waitin' is dropped");
  // tied: a pose she couldn't take herself
  const T = page({ tied: true }); await wait(1300);
  T.w.ChatRoomMessage({ Type: "Whisper", Sender: OWNER, Content: "!fours" }); await wait(50);
  ok(!T.poses.length && T.whispers.some(([t, m]) => t === OWNER && /can't, the way she's tied/.test(m)), "tied so she can't: not forced, and they're told");
  // the screens
  P.w.FarmhandDeed.open("orders"); await wait(200);
  ok(/Who may give which/.test(P.text()) && /Kneel spread/.test(P.text()) && /missed/.test(P.text()), "/deed orders: who may give which, and lately");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
