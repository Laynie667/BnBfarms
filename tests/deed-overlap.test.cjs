// THE FARMHAND'S DEED, Dec 25: two Deeds with the same rule. Laynie: "first come, first serve maybe? instead of denying
// contracts because a duplicate rule exist." Here: a second Deed with a rule the first holds can be signed; its clause
// waits its turn (and says so on its page), and takes over the moment the first lets go; a few lists add up meanwhile
// (forbidden words); everything else is the first one's; the safeword ends them all with nobody takin' a turn.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, ME = 600, OWNER = 700, FRIEND = 703;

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
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(FRIEND, "Fren"), C(BOT, "Farm Girl")];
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
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.eval(deedSrc);
  await wait(1300);
  const D = w.__deed;
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const K = (rule, set) => ({ k: "rule", rule, set, pi: [], n: 1, win: 60, again: "stack" });
  const deal = (id, writer, title, clauses) => ({ id, title, note: "", writer, signer: ME, mins: 0, end: writer === BOT ? "farm" : "either", hard: false, puns: [], clauses });
  const said = (msg) => { const n = sent.length; w.ServerSend("ChatRoomChat", w.ChatRoomGenerateChatRoomChatMessage("Chat", msg)); return sent.slice(n).some(([e, d]) => e === "ChatRoomChat" && d.Content === msg); };

  // her owner's Deed first
  hid(OWNER, "deedOffer", { c: deal("downer001", OWNER, "Mistress's cow", [K("speech.banned", { words: ["no"] }), K("social.greet", { words: "Moo, Mistress." })]) });
  ok(D.sign("downer001") === "" && D.ruleState("speech.banned").ct === "downer001" && D.ruleState("social.greet").ct === "downer001", "her owner's Deed, signed first: it holds both rules");
  // then the farm's, with the same two
  hid(BOT, "deedOffer", { c: deal("dfarm0101", BOT, "B&B Farm · Light", [K("speech.banned", { words: ["can't"] }), K("social.greet", { words: "Moo! Mornin', y'all." })]) });
  ok(D.signCheck(D.dealOf("dfarm0101")) === null, "a second Deed with the same rules: not refused any more");
  D.openDeedPage("dfarm0101"); await wait(100);
  const page = () => w.document.getElementById("farmhand-deed").shadowRoot.textContent;
  ok(/Signed, this one waits its turn: \u201cMistress's cow\u201d \(Mistress \(700\)'s\) holds this rule first/.test(page()) && /its list adds to that one's/.test(page()), "its page says, before signin': these clauses wait their turn behind her owner's, and the forbidden words add up meanwhile");
  ok(D.sign("dfarm0101") === "", "she signs it");
  ok(D.ruleState("speech.banned").ct === "downer001" && D.ruleState("social.greet").ct === "downer001" && D.ruleState("social.greet").set.words === "Moo, Mistress.", "first come, first served: her owner's still hold both, with their own words");
  ok(!said("no thanks") && !said("I can't") && said("yes please"), "forbidden words add up: \"no\" (her owner's) and \"can't\" (the farm's) are both caught");
  // her owner lets her go: the farm's clauses take their turn
  local.length = 0;
  hid(OWNER, "deedEnd", { id: "downer001" }); await wait(50);
  ok(D.dealOf("downer001").st === "ended" && D.ruleState("speech.banned").ct === "dfarm0101" && D.ruleState("social.greet").ct === "dfarm0101" && D.ruleState("social.greet").set.words === "Moo! Mornin', y'all.",
    "her owner's Deed ends: the farm's takes both rules, with its own words");
  ok(local.filter((h) => /B&amp;B Farm · Light.*takes its turn: Forbidden words, Greet the room are its now/.test(h)).length === 1, "...and she's told, once");
  ok(said("no thanks") && !said("I can't"), "now only the farm's forbidden word is");
  D.openDeedPage("dfarm0101"); await wait(100);
  ok(!/waits its turn|Waitin' its turn/.test(page()), "its page no longer says it waits");
  // a third, then the safeword: all of them end, nobody takes a turn
  hid(FRIEND, "deedOffer", { c: deal("dfren0001", FRIEND, "Fren's", [K("social.greet", { words: "Hi Fren!" })]) });
  ok(D.sign("dfren0001") === "" && D.ruleState("social.greet").ct === "dfarm0101", "a third Deed with the greetin': it waits behind the farm's");
  local.length = 0;
  D.safeword("deed");
  ok(D.dealOf("dfarm0101").st === "ended" && D.dealOf("dfren0001").st === "ended" && !D.ruleState("social.greet").on && !D.ruleState("speech.banned").on && !local.some((h) => /takes its turn/.test(h)),
    "her safeword ends them all: the rules go, and nobody takes a turn");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
