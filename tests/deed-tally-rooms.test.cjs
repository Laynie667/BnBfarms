const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, PROP2 = 232922, ME = 600, OWNER = 700, STRANGER = 705;

function page(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { ID: 0, MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(STRANGER, "Stranger"), C(PROP2, "Pip"), C(BOT, "Farm Girl")];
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
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const root = () => { const h = w.document.getElementById("farmhand-deed"); return h ? h.shadowRoot : null; };
  const text = () => { const r = root(); return r ? r.textContent : ""; };
  const click = (label) => { const r = root(); const b = r && [...r.querySelectorAll("button")].find((x) => x.textContent.includes(label)); if (b) b.click(); return !!b; };
  return { w, sent, local, hid, to, root, text, click, D: () => w.__deed };
}

// THE TALLY (Dec 25): counts that last, made as each thing happens (the Ledger keeps only the last 400 lines).
// ROOMS: room setups kept as the game's own room code, put back on a room you're admin of, or opened in Create room.
(async () => {
  const P = page(); await wait(1300);
  const D = P.D();
  P.hid(BOT, "deedWelcome", { stock: true, staff: [] });
  ok(D.tallyAll().signed === 0 && D.tallyAll().since === 0, "a new Tally: nothin' counted, not even when it started");
  // Deeds: signed, ended by the farm (early), by time (kept), by the safeword
  const T = (id) => ({ id, title: "Farm " + id, note: "Be good.", writer: BOT, signer: ME, mins: 600, end: "farm", hard: false, puns: [], clauses: [{ k: "text", text: "Be good", pi: [], n: 1, win: 60, again: "stack" }] });
  for (const id of ["dfarm1001", "dfarm1002", "dfarm1003"]) { P.hid(BOT, "deedOffer", { c: T(id) }); D.sign(id); }
  ok(D.tallyCount("signed") === 3 && D.tallyAll().since > 0, "three Deeds signed: three counted, and the Tally's started");
  P.hid(PROP2, "deedEnd", { id: "dfarm1001" });
  ok(D.dealOf("dfarm1001").st === "ended" && D.tallyCount("early") === 1, "the farm ends one early: counted as let out early");
  D.endDeal("dfarm1002", "time", BOT);
  ok(D.tallyCount("kept") === 1, "one runs its time: kept to the very end");
  P.hid(BOT, "deedBroke", { id: "dfarm1003", n: 0 }); await wait(50);
  ok(D.tallyCount("clause") === 1, "a clause marked broken: counted");
  D.safeword("deed");
  ok(D.tallyCount("safeworded") === 1 && D.tallyCount("early") === 1, "the safeword ends the last: counted as the safeword's, not as early");
  // rules broken, punishments, lifted
  D.st().keys.push(OWNER); D.setSay(ME, "rules", "key"); D.setSay(ME, "punish", "key");
  D.setRule(OWNER, "speech.banned", { on: true });
  D.breach("speech.banned", "", false); D.breach("speech.banned", "", false);
  ok(D.tallyCount("broke") === 2, "two breaks, logged or not: two counted");
  const pn = D.makePun(OWNER, { kind: "lines", name: "Lines", text: "I obey", count: 3 });
  D.givePun(OWNER, pn.id);
  ok(D.tallyCount("pun") === 1, "a punishment given: counted");
  D.liftPun(OWNER, pn.id);
  ok(D.tallyCount("punLifted") === 1, "and lifted: counted as lifted early");
  // hardcore: times, and the time spent
  D.lock(1);
  D.st().hard.since -= 3 * 3600000;
  D.unlock(OWNER, "test");
  ok(D.tallyCount("hard") === 1 && D.tallyCount("hardMs") >= 3 * 3600000 - 1000, "locked in once for three hours: both counted");
  // it lasts: saved and read back
  const saved = JSON.parse(JSON.stringify(D.st().tally));
  ok(saved.signed === 3 && saved.hardMs > 0, "it's in what's saved");
  // the screen
  P.w.FarmhandDeed.open(); await wait(200);
  ok(P.click("Tally"), "the Tally's tile opens a screen now (not \"comin' later\")"); await wait(200);
  ok(/Signed\s*3/.test(P.text()) && /Kept to the very end\s*1/.test(P.text()) && /Rules broken.*2/.test(P.text()) && /3 h/.test(P.text()) && !/Comin' later/i.test(P.text()), "it shows the counts");
  // somebody who may read the Ledger sees the Tally with it
  D.setSay(ME, "ledger", "key");
  P.sent.length = 0;
  P.hid(OWNER, "deedLedgerAsk", {}); await wait(200);
  const lg = P.to(OWNER, "deedLedger").pop();
  ok(lg && lg.tally && lg.tally.signed === 3 && lg.tally.broke === 2, "her keyholder reads her Ledger: the Tally comes with it");

  // ROOMS
  ok(D.keepRoom("", false) === "" && D.roomList().length === 1, "she keeps the room she's in");
  const [id1, r1] = D.roomList()[0], s1 = D.roomDecode(r1.code);
  ok(r1.name === "Hana Barn" && !r1.map && s1.Limit === 12 && s1.Ban.join() === String(STRANGER) && s1.BlockCategory.join() === "Leashing" && s1.Custom.ImageURL && s1.MapData.Type === "Always" && !s1.MapData.Tiles,
    "kept: its name, size, bans, blocks and look; without its map's tiles unless asked");
  ok(D.keepRoom("Barn with map", true) === "" && D.roomDecode(D.roomList()[0][1].code).MapData.Tiles === "abc", "kept again with its map");
  // the room changes; she puts it back
  Object.assign(P.w.ChatRoomData, { Name: "Party", Description: "Wild", Limit: 20, Ban: [], Background: "Beach", Space: "X" });
  P.sent.length = 0;
  ok(D.putBack(id1, false) === "", "she puts the first back");
  const up = P.sent.filter(([e]) => e === "ChatRoomAdmin").pop();
  ok(up && up[1].Action === "Update" && up[1].MemberNumber === 0 && up[1].Room.Name === "Party" && up[1].Room.Limit === 12 && up[1].Room.Background === "BarnInterior" && up[1].Room.Ban.join() === String(STRANGER) && up[1].Room.Space === "X",
    "the room's updated (as the game itself sends it): its kept settings, this room's own name and space");
  ok(up && up[1].Room.MapData.Tiles === "abc", "kept without a map: this room's own map stays");
  D.putBack(id1, true);
  ok(P.sent.filter(([e]) => e === "ChatRoomAdmin").pop()[1].Room.Name === "Hana Barn", "with its name too, when she says");
  P.w.ChatRoomData.Admin = [OWNER]; P.sent.length = 0;
  ok(/not an admin/.test(D.putBack(id1, false)) && !P.sent.some(([e]) => e === "ChatRoomAdmin"), "not admin of this room: nothin' sent");
  P.w.ChatRoomData.Admin = [ME];
  // codes: the game's own, both ways
  ok(/isn't a room code/.test(D.keepCode("", "nonsense!!")), "a bad code: refused");
  ok(D.keepCode("From the editor", r1.code) === "" && D.roomList().length === 3, "a code from the room editor kept");
  D.renameRoom(D.roomList()[0][0], "Pasture"); ok(D.roomList()[0][1].name === "Pasture", "renamed");
  ok(D.dropRoom(D.roomList()[0][0]) && D.roomList().length === 2, "let go");
  // the lobby: the game's own Create room, filled in
  P.w.CurrentScreen = "ChatSearch"; let made = null, started = null;
  P.w.ChatAdminStart = (m) => { started = m; P.w.CurrentScreen = "ChatAdmin"; };
  P.w.ChatEditorAdminSettingsImport = (s) => { made = s; };
  let said = null;
  ok(D.openCreate(id1, (w) => { said = w; }) === "", "in the lobby: Create room opens");
  await wait(400);
  ok(started === "create" && made && made.Name === "Hana Barn" && made.Admin.includes(ME) && !("Space" in made) && said === "", "filled in with the kept room (she presses Create herself)");
  P.w.CurrentScreen = "ChatRoom";
  // limits: a dozen
  for (let i = 0; i < 10; i++) D.keepRoom("R" + i, false);
  ok(D.roomList().length === 12 && /12 rooms kept/.test(D.keepRoom("one more", false)), "twelve kept at most");
  // the screen
  P.w.FarmhandDeed.open("rooms"); await wait(200);
  ok(/Kept rooms \(12 of 12\)/.test(P.text()) && /Hana Barn/.test(P.text()) && /You're admin here/.test(P.text()), "/deed rooms: the kept rooms, and she's told she's admin here");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
