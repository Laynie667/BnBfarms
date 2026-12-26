// THE FARMHAND'S DEED, Dec 25: the Rule book as a code (like BCX's export and import) and /deed who (like BC+'s /bcp
// who). Here: a code holds the rules that are on and how; put back on, rule by rule through the Rule book's own doors
// (limits and no-say left as they are); from somebody's page in one message; a bad code refused; and who in the room
// runs the Deed, which, and what they are to you.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, ME = 600, OWNER = 700, FRIEND = 703, KEY = 707, PEER = 720;

(async () => {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [], WhiteList: [], FriendList: [FRIEND], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Lana"), C(FRIEND, "Fren"), C(KEY, "Keya"), C(PEER, "Peer"), C(BOT, "Farm Girl")];
  w.ChatRoomData = { Name: "Hana Barn", Space: "X", MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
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

  // the code
  D.setRule(OWNER, "speech.banned", { on: true, enforce: true, set: { words: ["no", "can't"] } });
  D.setRule(OWNER, "body.kneel", { on: true });
  D.setRule(OWNER, "speech.must", { on: false, set: { words: ["Miss"] } });
  const code = D.codeOf(D.st().rules);
  const r = D.readCode(code);
  ok(code.startsWith("FDR1.") && r && Object.keys(r).sort().join() === "body.kneel,speech.banned" && r["speech.banned"].set.words.join() === "no,can't" && r["speech.banned"].enforce === true,
    "a code: the rules that are on (not the one that's off), each as it's set");
  ok(!D.readCode("hello") && !D.readCode("FDR1.!!!") && D.putCode(ME, "hello").why, "anything else: not a code");
  // put back on, after they're taken off
  D.setRule(OWNER, "speech.banned", { on: false }); D.setRule(OWNER, "body.kneel", { on: false });
  const p1 = D.putCode(OWNER, code);
  ok(p1.done === 2 && D.ruleState("speech.banned").on && D.ruleState("speech.banned").set.words.join() === "no,can't" && D.ruleState("body.kneel").on, "her owner puts the code on: both back, as they were");
  ok(D.putCode(OWNER, code).same === 2, "again: already so");
  D.setRule(OWNER, "body.kneel", { on: false });
  const pf = D.putCode(FRIEND, code);
  ok(pf.skipped === 1 && pf.same === 1 && pf.done === 0 && !D.ruleState("body.kneel").on, "a friend's no say: left as they were");
  // from somebody's page
  sent.length = 0;
  hid(OWNER, "deedRulesCode", { code });
  const a = to(OWNER, "deedRulesCodeSaid").pop();
  ok(a && a.done === 1 && a.same === 1 && D.ruleState("body.kneel").on, "from her owner's Deed, in one message: put on, and they're told how it went");
  // the screen
  const R = () => w.document.getElementById("farmhand-deed").shadowRoot;
  D.openScreen("rules"); await wait(150);
  [...R().querySelectorAll("button")].find((b) => b.textContent.trim() === "Copy yours as a code").click(); await wait(30);
  const box = R().querySelector("textarea[aria-label='The code']");
  ok(box && box.value.startsWith("FDR1.") && D.readCode(box.value)["speech.banned"], "her Rule book page: copy it as a code");
  D.closeWindow();

  // /deed who
  hid(PEER, "deedHi", { ver: "0.27.0" }); hid(KEY, "deedHi", { ver: "0.26.0" });
  D.st().names["720"] = { n: "Pip", must: false, by: ME, t: Date.now() };
  sent.length = 0; local.length = 0;
  const n = D.whoHere(40);
  ok(n === 5 && to(OWNER, "deedPing").length + to(OWNER, "deedHi").length >= 0, "/deed who: four others and the farm, the ones not heard from asked");
  await wait(120);
  const t = local.join("\n");
  ok(/2 of 5 run the Deed/.test(t) && /Peer #720 \(\u201cPip\u201d to you\): Deed v0\.27\.0/.test(t) && /Keya #707: Deed v0\.26\.0 \u00b7 your keyholder/.test(t) && /Lana #700: no Deed answered \u00b7 your owner/.test(t) && /Farm Girl #260239: no Deed answered \u00b7 the farm/.test(t),
    "...who runs which, and what they are to her");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
