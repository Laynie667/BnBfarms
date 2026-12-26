// THE FARMHAND'S DEED, Dec 25: names, like BC+'s Relationships (Laynie: "good, like the relationships module"). Here: a
// name she sees in place of theirs (in the room and its chat, never in what goes to the server); marked the only name,
// their own doesn't go (a custom name with it in does, and OOC does); set by her, by whoever has the say-so (her owner),
// or whispered (!callme); a friend can't; odd names refused; her safeword lets her use their own names again; on
// somebody's page you set theirs.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, FRIEND = 703, PEER = 720;

(async () => {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], whispers = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [], WhiteList: [], FriendList: [FRIEND], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  const lana = C(OWNER, "Lana"), fren = C(FRIEND, "Fren");
  w.ChatRoomCharacter = [w.Player, lana, fren, C(PEER, "Peer")];
  w.ChatRoomData = { Name: "Hana Barn", Space: "X", MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = function () {};
  w.ChatRoomSendWhisper = (t, m) => whispers.push([t, m]);
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.CharacterNickname = function (c) { return c.Nickname || c.Name; };
  w.ChatRoomRun = function () { return w.CharacterNickname(lana); };
  w.CommandParse = function () {};
  w.eval(deedSrc);
  await wait(1300);
  const D = w.__deed;
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const wh = (from, t) => { D.resetGaps(); w.ChatRoomMessage({ Type: "Whisper", Sender: from, Content: t }); };
  const said = (msg) => { const n = sent.length; w.ServerSend("ChatRoomChat", w.ChatRoomGenerateChatRoomChatMessage("Chat", msg)); return sent.slice(n).some(([e, d]) => e === "ChatRoomChat" && d.Content === msg); };

  wh(OWNER, "!callme Mistress Lana");
  ok(D.nameFor(OWNER) && D.nameFor(OWNER).n === "Mistress Lana" && D.nameFor(OWNER).must && whispers.some(([t, m]) => t === OWNER && /They call you \u201cMistress Lana\u201d now/.test(m)), "her owner whispers !callme Mistress Lana: it's what she calls them now, and nothin' else");
  ok(local.some((h) => /Lana \(700\) says: Lana is \u201cMistress Lana\u201d, and it's the only name you may use/.test(h)), "...and she's told");
  ok(w.ChatRoomRun() === "Mistress Lana" && w.CharacterNickname(lana) === "Lana", "in the room she sees \u201cMistress Lana\u201d; anywhere else (what goes to the server) it's still Lana");
  local.length = 0;
  ok(!said("Lana, may I have some water?") && local.some((h) => /you call them \u201cMistress Lana\u201d: \u201cLana\u201d isn't yours to use/.test(h)), "she says \u201cLana\u201d: it doesn't go, and she's told why");
  ok(said("Mistress Lana, may I have some water?") && said("(lana brb)") && said("Lanara is a pretty name"), "\u201cMistress Lana\u201d goes; OOC goes; a word with the name inside it goes");
  wh(FRIEND, "!callme Boss");
  ok(!D.nameFor(FRIEND) && whispers.some(([t, m]) => t === FRIEND && /doesn't let you name/.test(m)), "a friend's !callme: no (it's her owner's say, to start with)");
  ok(D.setName(ME, FRIEND, "Fren-fren", false) === "" && w.ChatRoomRun.call(null) && said("Fren, come here"), "she names her friend herself, not the only name: she can still say \u201cFren\u201d");
  ok(D.setName(ME, FRIEND, "<b>x</b>", false) !== "" && D.setName(ME, FRIEND, "A name far too long for it", false) !== "", "odd names, or too long: refused");
  // the safeword
  local.length = 0;
  D.safeword("deed");
  ok(D.nameFor(OWNER).n === "Mistress Lana" && !D.nameFor(OWNER).must && said("Lana, thank you") && local.some((h) => /use everybody's own names again/.test(h)), "her safeword: she may say \u201cLana\u201d again; the name stays");
  // her Ties page
  const R = () => w.document.getElementById("farmhand-deed").shadowRoot;
  D.openScreen("ties"); await wait(150);
  ok(/What you call people/.test(R().textContent) && /Mistress Lana/.test(R().textContent) && /Fren-fren/.test(R().textContent), "her Ties page: who she calls what");
  D.closeWindow();
  // somebody's page
  hid(PEER, "deedHi", { ver: "0.27.0" });
  D.openFrom(PEER); await wait(150);
  const inp = (l) => R().querySelector("input[aria-label='" + l + "']");
  ok(/What they call people/.test(R().textContent) && inp("Member number") && inp("Their name"), "on their page: what they call people, and a form");
  inp("Member number").value = String(OWNER); inp("Member number").dispatchEvent(new w.Event("input", { bubbles: true }));
  inp("Their name").value = "Goddess"; inp("Their name").dispatchEvent(new w.Event("input", { bubbles: true })); await wait(30);
  sent.length = 0;
  [...R().querySelectorAll("button")].find((b) => b.textContent.trim() === "Name them").click(); await wait(30);
  const s = to(PEER, "deedNameSet").pop();
  ok(s && s.about === OWNER && s.name === "Goddess" && s.must === false, "name somebody for them: it goes to their Deed");
  hid(PEER, "deedNameSaid", { ok: true, why: "" });
  hid(PEER, "deedNames", { list: [[OWNER, { n: "Goddess", must: false, by: ME, t: Date.now() }]] }); await wait(50);
  ok(/Goddess/.test(R().textContent) && /for Lana #700/.test(R().textContent), "their list comes back");
  D.closeWindow();
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
