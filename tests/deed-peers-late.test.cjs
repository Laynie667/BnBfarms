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
  const sheets = [];
  w.InformationSheetLoadCharacter = (C) => { sheets.push(C.MemberNumber); };
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const root = () => { const h = w.document.getElementById("farmhand-deed"); return h ? h.shadowRoot : null; };
  const text = () => { const r = root(); return r ? r.textContent : ""; };
  const click = (label) => { const r = root(); const b = r && [...r.querySelectorAll("button")].find((x) => x.textContent.includes(label)); if (b) b.click(); return !!b; };
  return { w, sent, local, hid, to, root, text, click, poses, whispers, sheets, D: () => w.__deed };
}

// A DEED THAT LOADS AFTER YOU'RE IN THE ROOM (Dec 25). Laynie: "when i open their deed, it says they dont have it when i
// know they do. also, when i back out from their deed, it jumps into mine instead of back to their profile. and they
// signed it, but I dont think they see anything updated on their side either." The Deed comes a moment after you land
// in your room, so nobody had said hi: now it says hi when it loads in a room, asks one person straight out when you
// open their page, asks anybody it hasn't heard from, and only notes "here without the Deed" after askin'.
(async () => {
  const P = page(); await wait(4600);
  const D = P.D();
  const roomHi = P.sent.filter(([e, d]) => e === "ChatRoomChat" && d && d.Content === "FarmhandMsg" && !d.Target && d.Dictionary && d.Dictionary.type === "deedHi");
  ok(roomHi.length >= 1, "loaded while already in the room: it says hi to the room");
  ok(P.to(BOT, "deedHello").length >= 1, "and hello to the farm girl");
  // her page: not heard from yet, so it asks her straight out
  P.sent.length = 0;
  D.openFrom(STRANGER); await wait(150);
  ok(P.to(STRANGER, "deedHi").length === 1 && /Askin' their Deed/.test(P.text()), "openin' their page: their Deed's asked straight out, and the page says it's askin'");
  P.hid(STRANGER, "deedHi", { ver: "0.19.0", re: 1 }); await wait(150);
  ok(/Runs the Deed v0\.19\.0/.test(P.text()) && !P.to(STRANGER, "deedHi").some((m) => m.re), "their Deed answers: it shows, and an answer isn't answered again");
  // back goes to their profile, not your own Deed
  P.root().querySelector('button[aria-label="Back"]').click(); await wait(100);
  ok(P.sheets[0] === STRANGER && !P.root(), "back from their page: the window closes and their profile opens again");
  // offerin' a Deed to somebody it hasn't heard from: it asks, and says to try again
  const id = D.newDraft().id; D.putDraft(id, { title: "Test", clauses: [{ k: "text", text: "Be good" }] });
  P.sent.length = 0;
  const said = D.offer(id, FRIEND);
  ok(/Checkin'/.test(said) && P.to(FRIEND, "deedHi").length === 1, "offerin' to somebody not heard from: their Deed's asked, try again in a moment");
  P.hid(FRIEND, "deedHi", { ver: "0.19.0", re: 1 }); await wait(50);
  ok(D.offer(id, FRIEND) === "", "it answered: the offer goes");
  // the background: anybody here a while who hasn't answered is asked, three a round
  D.peerTick();   // (the first round sees who's here: nobody's asked till they've been here 20 seconds)
  P.sent.length = 0;
  const realNow = P.w.Date.now; P.w.Date.now = () => realNow() + 60000;
  D.peerTick();
  const asked = P.sent.filter(([e, d]) => d && d.Target && d.Dictionary && d.Dictionary.type === "deedHi").map(([, d]) => d.Target);
  ok(asked.length === 3 && !asked.includes(BOT) && !asked.includes(STRANGER) && !asked.includes(FRIEND), "the background: three not heard from are asked (never the farm girl, nor anybody who's answered)");
  P.sent.length = 0; D.peerTick();
  const asked2 = P.sent.filter(([e, d]) => d && d.Target && d.Dictionary && d.Dictionary.type === "deedHi").map(([, d]) => d.Target);
  ok(asked2.length >= 1 && !asked2.some((m) => asked.includes(m)), "next round: the next ones, not the same again");
  P.w.Date.now = realNow;
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
