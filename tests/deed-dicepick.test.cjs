// THE FARMHAND'S DEED, Dec 26 (Laynie: "on super dice, need a easy way to open the challenge menu from the companion, in
// the play tab maybe. Then add a drop down of people you can challenge to a game"): who in the room could play, asked
// if their Deed hasn't answered; the Dice screen's drop-down opens their challenge card right there; and the two hooks
// the Companion uses.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg, x) => { out(msg + " -> " + (c ? "true" : "false") + (c || x === undefined ? "" : " " + JSON.stringify(x))); if (!c) fails++; };
const deedSrc = fs.readFileSync(path.join(__dirname, "../dist/farmhand-deed.user.js"), "utf8");
const HANA = 600, LANA = 700, MONA = 800;

const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
const w = dom.window, sent = [];
w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
w.console.warn = () => {}; w.console.log = () => {};
w.__FARMHAND_TEST__ = true;
w.CurrentScreen = "ChatRoom";
w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
w.Player = { MemberNumber: HANA, Name: "Hana", ExtensionSettings: {}, Ownership: null, Lovership: [], WhiteList: [], FriendList: [], BlackList: [],
  ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
w.ChatRoomCharacter = [w.Player, { MemberNumber: MONA, Name: "Mona", Appearance: [], IsPlayer: () => false }, { MemberNumber: LANA, Name: "Lana", Appearance: [], IsPlayer: () => false }, { MemberNumber: 260239, Name: "Farm girl", Appearance: [], IsPlayer: () => false }];
w.ChatRoomData = { Name: "Dice Den", Space: "X", MapData: { Type: "Never" } };
w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
w.ChatRoomSendLocal = () => {};
w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
w.CharacterSetFacialExpression = function () {};
w.InformationSheetMenuButtons = function () { return []; };
w.confirm = () => true;
w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
w.eval(deedSrc);
const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
const hiTo = (mn) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === "deedHi").length;
const shadow = () => { const host = w.document.getElementById("farmhand-deed"); return host && host.shadowRoot; };

(async () => {
  await wait(1300);
  const F = w.FarmhandDeed;
  ok(typeof F.diceFolk === "function" && typeof F.challenge === "function", "the Deed's page hooks: diceFolk and challenge");
  hid(LANA, "deedHi", { ver: "0.31.0" });
  sent.length = 0;
  const folk = F.diceFolk();
  ok(folk.map((p) => p.name + ":" + p.deed).join(",") === "Lana:true,Mona:false", "who could play: those whose Deed answered first, never you or the farm girl", folk);
  ok(hiTo(MONA) === 1 && hiTo(LANA) === 0, "...and one whose Deed hasn't answered yet is asked");
  F.diceFolk();
  ok(hiTo(MONA) === 1, "...but not asked again straight away (once a minute at most)");
  folk[0].name = "changed";
  ok(F.diceFolk()[0].name === "Lana", "what it hands out is a copy");

  // the Companion's button: the Dice screen, Lana picked
  F.challenge(LANA); await wait(50);
  let R = shadow();
  ok(R && /Challenge somebody/.test(R.textContent), "challenge(Lana) opens the Deed on its Dice screen, with the pick card");
  let sel = R && R.querySelector('select[aria-label="Who to challenge"]');
  ok(sel && sel.value === String(LANA) && [...sel.options].map((o) => o.textContent).join("|") === "Pick somebody in your room…|\u2705 Lana #700|Mona #800 (their Deed hasn't answered)", "...the drop-down lists the room, Lana picked", sel && [...sel.options].map((o) => o.textContent));
  ok(/Challenge them/.test(R.textContent) && /Rounds/.test(R.textContent), "...and her challenge card is right there");
  // the screen with nobody picked, then picking from the drop-down
  F.challenge(); await wait(50);
  R = shadow(); sel = R.querySelector('select[aria-label="Who to challenge"]');
  ok(sel.value === "0" && !/Challenge them/.test(R.textContent), "challenge() on its own: the Dice screen, nobody picked yet");
  sel.value = String(LANA); sel.dispatchEvent(new w.Event("change", { bubbles: true })); await wait(50);
  R = shadow();
  ok(/Challenge them/.test(R.textContent), "picking somebody from the drop-down opens their challenge card");
  // Mona hasn't got the Deed: her card says so
  sel = R.querySelector('select[aria-label="Who to challenge"]'); sel.value = String(MONA); sel.dispatchEvent(new w.Event("change", { bubbles: true })); await wait(50);
  ok(/they need the Deed/.test(shadow().textContent), "somebody whose Deed hasn't answered: their card says they need it");
  // nobody else in the room
  w.ChatRoomCharacter = [w.Player];
  F.challenge(); await wait(50);
  ok(/Nobody else is in your room/.test(shadow().textContent) && F.diceFolk().length === 0, "alone: says nobody else is here");
  out(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
})();
