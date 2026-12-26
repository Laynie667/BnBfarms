// THE FARMHAND'S DEED, Dec 25: the Tally's time spent (from BC+'s Statistics; Laynie said yes). Here: once a minute, the
// game's own checks say what she is (bound, gagged, blind, deaf, chaste, plugged, kneelin', on the edge) and it's added;
// a sleepin' tab counts two minutes at most; each piece of gear's time (a craft by its name); every rule's breaks all
// told; somebody who may read her Ledger sees it all on her page, and so does she on her own.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, KEY = 707, PEER = 720;

(async () => {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  const is = { IsRestrained: true, IsGagged: true, IsBlind: false, IsDeaf: false, IsChaste: true, IsPlugged: false, IsVulvaFull: true, IsAssFull: false, IsKneeling: false };
  const item = (group, name, desc, craft) => ({ Asset: { Name: name, Description: desc, Group: { Name: group, Category: group.startsWith("Item") ? "Item" : "Appearance" } }, Craft: craft ? { Name: craft } : undefined });
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 95 }, IsPlayer: () => true, CanInteract: () => true,
    Appearance: [item("ItemArms", "HempRope", "Hemp Rope", "Barn Rope"), item("ItemMouth", "BallGag", "Ball Gag"), item("ItemPelvis", "MetalChastityBelt", "Chastity Belt"), item("Cloth", "Dress", "Dress")] };
  for (const k of Object.keys(is)) w.Player[k] = () => is[k];
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(KEY, "Keya"), C(PEER, "Peer")];
  w.ChatRoomData = { Name: "Hana Barn", Space: "X", MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = () => {};
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.eval(deedSrc);
  await wait(1300);
  const D = w.__deed;
  D.st().keys.push(KEY);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const T = () => D.st().tally, Wr = () => D.st().stats.wear;

  const s = D.stateNow();
  ok(s.boundMs && s.gaggedMs && s.chasteMs && s.pluggedMs && s.edgeMs && !s.blindMs && !s.deafMs && !s.kneelMs, "the game's own checks: bound, gagged, chaste, filled, on the edge; not blind, deaf or kneelin'");
  ok(D.gearNow().join() === "Barn Rope,Ball Gag,Chastity Belt", "her gear: the craft by its name, the rest by the game's (clothes aren't gear)");
  const t0 = Date.now(), base = Object.assign({}, T());
  D.statTick(t0); D.statTick(t0 + 60000);
  ok(T().boundMs - (base.boundMs || 0) === 60000 && T().gaggedMs - (base.gaggedMs || 0) === 60000 && T().edgeMs - (base.edgeMs || 0) === 60000 && !(T().blindMs > (base.blindMs || 0)), "a minute: a minute bound, gagged and edged; none blind");
  ok(Wr()["Barn Rope"] >= 60000 && Wr()["Ball Gag"] >= 60000 && !Wr()["Dress"], "...and a minute in each piece of gear");
  const b2 = T().boundMs;
  D.statTick(t0 + 60000 + 3600000);
  ok(T().boundMs - b2 === 120000, "an hour asleep: two minutes at most");
  is.IsRestrained = false; w.Player.CanInteract = () => false; is.IsKneeling = true;
  D.statTick(t0 + 60000 + 3600000 + 60000);
  ok(T().boundMs - b2 === 180000 && T().kneelMs >= 60000, "hands that can't do anythin' count as bound; kneelin' counts too");
  // breaks, all told (the rule book only remembers 50)
  D.setRule(OWNER, "speech.banned", { on: true, set: { words: ["no"] } });
  for (let i = 0; i < 55; i++) D.breach("speech.banned", "no", true);
  ok(D.st().stats.rules["speech.banned"] === 55 && D.st().breaks["speech.banned"].length === 50, "every break counted all told: 55 (the rule book keeps the last 50)");
  // her keyholder reads it
  hid(KEY, "deedLedgerAsk", {});
  const a = to(KEY, "deedLedger").pop();
  ok(a && a.tally.boundMs >= 180000 && a.lists.wear[0][0] && a.lists.rules[0][0] === "speech.banned" && a.lists.rules[0][1] === 55, "her keyholder asks for her Ledger: the times, the gear and the breaks come with it");
  // shown: on her own Tally
  const R = () => w.document.getElementById("farmhand-deed").shadowRoot;
  D.openScreen("tally"); await wait(150);
  ok(/Time spent/.test(R().textContent) && /Bound · arms or legs held4 min/.test(R().textContent) && /Worn longest/.test(R().textContent) && /Barn Rope/.test(R().textContent) && /Rules broken most, all told/.test(R().textContent) && /Forbidden words/.test(R().textContent),
    "her own Tally: time spent, worn longest, and rules broken most");
  D.closeWindow();
  // ...and somebody's, on their page
  hid(PEER, "deedHi", { ver: "0.26.0" });
  D.askLedger(PEER);
  hid(PEER, "deedLedger", { name: "Peer", list: [], tally: { boundMs: 7200000, gaggedMs: 5400000, since: Date.now() - 86400000 }, lists: { wear: [["Stall Collar", 36000000], ["<b>Sneaky</b>", 5]], rules: [["body.kneel", 4], ["Not A Rule!", 2]] } });
  D.openFrom(PEER); await wait(150);
  const tx = R().textContent;
  ok(/Bound · arms or legs held2 h/.test(tx) && /Gagged1 h 30 min/.test(tx) && /Stall Collar/.test(tx) && !/Sneaky/.test(tx) && !/Not A Rule/.test(tx), "their page: their time spent and gear (anything odd in it dropped)");
  D.closeWindow();
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
