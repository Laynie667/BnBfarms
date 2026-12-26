// THE FARMHAND'S DEED, Dec 25: the notebook. Laynie: "need a much higher messages character cap for longer messages. We
// could have a report button/command that when pressed makes them say it out loud to the room." Here: praise, scolds and
// notes up to 4,000 letters, written by whoever has the say-so (and only them); kept on the account under their own key;
// read out to the room in pieces the server takes, by a keyholder or whoever wrote it; whispers for those without the
// Deed; the safeword stops a readin'; taken out by the writer; both pages' screens.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, FRIEND = 703, KEY = 707, PEER = 720;

(async () => {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], whispers = [], synced = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [FRIEND], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(FRIEND, "Fren"), C(KEY, "Keya"), C(PEER, "Peer")];
  w.ChatRoomData = { Name: "Hana Barn", Space: "X", MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = (k) => synced.push(k); w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = function () {};
  w.ChatRoomSendWhisper = (t, m) => whispers.push([t, m]);
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.eval(deedSrc);
  await wait(1300);
  const D = w.__deed;
  D.st().keys.push(KEY);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const chats = () => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Type === "Chat").map(([, d]) => d.Content);
  const wh = (from, t) => { D.resetGaps(); w.ChatRoomMessage({ Type: "Whisper", Sender: from, Content: t }); };
  const sentence = "Good cow, you stood still for the whole milkin' and never once kicked the pail. ";
  const long = sentence.repeat(25).trim();   // (about 2,000 letters)

  // writin'
  hid(LOVER, "deedNote", { k: "praise", text: long });
  const n1 = D.notes().slice(-1)[0];
  ok(n1 && n1.k === "praise" && n1.by === LOVER && n1.text === long && to(LOVER, "deedNoteSaid").pop().ok === true, "her lover writes her praise, 2,000 letters of it: written whole");
  ok(local.some((h) => /Lov \(701\) wrote you praise/.test(h) && /the rest's in your Ledger's notebook/.test(h)), "she's told, the start of it, and where the rest is");
  ok(D.st().ledger.some((e) => e.k === "note" && e.by === LOVER && /^praise: \u201cGood cow/.test(e.what)), "...and it's in her Ledger");
  ok(synced.includes("FarmhandDeedNotes") && w.Player.ExtensionSettings.FarmhandDeedNotes, "kept on her account, under its own key");
  hid(OWNER, "deedNote", { k: "scold", text: "x".repeat(4500) });
  ok(D.notes().slice(-1)[0].text.length === 4000, "4,000 letters at most");
  hid(FRIEND, "deedNote", { k: "note", text: "Hi there" });
  ok(to(FRIEND, "deedNoteSaid").pop().ok === false && D.notes().length === 2, "a friend may not write in it (a lover's, to start with)");
  ok(!to(LOVER, "deedNotes").length, "...her lover hears it's written, but can't read the notebook (that's the Ledger's say-so, a keyholder's)");
  // reloaded from the account
  D.resetNotes();
  ok(D.notes().length === 2 && D.notes()[0].text === long, "a fresh load: both notes back from her account");

  // read out
  ok(D.pieces(long).length === 3 && D.pieces(long).every((p) => p.length <= 950) && D.pieces(long).join(" ") === long, "a long one's cut where sentences end, under the server's 1,000 letters a message");
  sent.length = 0;
  hid(FRIEND, "deedNoteRead", { id: n1.id });
  ok(to(FRIEND, "deedNoteSaid").pop().ok === false && !chats().length, "a friend can't have her read it out");
  hid(LOVER, "deedNoteRead", { id: D.notes()[1].id });
  ok(to(LOVER, "deedNoteSaid").pop().ok === false, "...nor her lover one somebody else wrote");
  hid(LOVER, "deedNoteRead", { id: n1.id }); await wait(100);
  ok(to(LOVER, "deedNoteSaid").pop().ok === true && sent.some(([e, d]) => e === "ChatRoomChat" && d.Type === "Action" && /Hana reads out praise Lov wrote for them:/.test(JSON.stringify(d.Dictionary))), "but her own, yes: the room's told who wrote it");
  await wait(6400);
  ok(chats().join(" ") === long && chats().length === 3, "...then hears it, every word, in three pieces");
  ok(D.notes().find((n) => n.id === n1.id).read === 1, "it's counted as read out once");

  // whispers
  wh(OWNER, "!scold You were late to the trough again.");
  ok(D.notes().slice(-1)[0].k === "scold" && D.notes().slice(-1)[0].text === "You were late to the trough again." && whispers.some(([t, m]) => t === OWNER && /Written in their notebook/.test(m)), "her owner whispers !scold: written, and told so");
  sent.length = 0;
  wh(KEY, "!readout"); await wait(1400);
  ok(chats().includes("You were late to the trough again.") && whispers.some(([t, m]) => t === KEY && /Readin' it out/.test(m)), "her keyholder whispers !readout: the newest, out loud");
  wh(FRIEND, "!praise Nice"); 
  ok(whispers.some(([t, m]) => t === FRIEND && /doesn't let you write/.test(m)), "a friend's whisper: told no");
  // the safeword stops a readin' halfway
  sent.length = 0; local.length = 0;
  hid(KEY, "deedNoteRead", { id: n1.id }); await wait(1400);
  ok(chats().length === 1 && D.readingNow(), "a long one, startin'");
  D.safeword("deed"); await wait(5000);
  ok(chats().length === 1 && !D.readingNow() && local.some((h) => /stop readin' that note out/.test(h)), "her safeword: she stops there");

  // taken out
  hid(FRIEND, "deedNoteDrop", { id: n1.id });
  ok(D.notes().some((n) => n.id === n1.id), "a friend can't take one out");
  hid(LOVER, "deedNoteDrop", { id: n1.id });
  ok(!D.notes().some((n) => n.id === n1.id) && local.some((h) => /took praise out of your notebook/.test(h)), "whoever wrote it can (and she's told)");

  // her own page: the notebook
  const R = () => w.document.getElementById("farmhand-deed").shadowRoot;
  D.openScreen("ledger"); await wait(150);
  const mine = R().querySelector("textarea[aria-label='The note']");
  ok(/Your notebook/.test(R().textContent) && /You were late to the trough/.test(R().textContent) && mine, "her Ledger page: her notebook, every note in full, and somewhere to write her own");
  mine.value = "Dear diary: I was good today."; mine.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(20);
  [...R().querySelectorAll("button")].find((b) => b.textContent.trim() === "Write it").click(); await wait(30);
  ok(D.notes().slice(-1)[0].by === ME && D.notes().slice(-1)[0].text === "Dear diary: I was good today.", "she writes one for herself");
  D.closeWindow();
  // their page: write them a note, and read theirs
  hid(PEER, "deedHi", { ver: "0.25.0" });
  D.openFrom(PEER); await wait(150);
  const btn = (t) => [...R().querySelectorAll("button")].find((b) => b.textContent.trim().includes(t));
  ok(/Their notebook/.test(R().textContent) && R().querySelector("textarea[aria-label='The note']"), "on their page: their notebook, with somewhere to write");
  const ta = R().querySelector("textarea[aria-label='The note']");
  btn("Scold").click(); await wait(20);
  ta.value = "Kick the pail again and you'll write lines."; ta.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(20);
  sent.length = 0; btn("Write it").click(); await wait(30);
  const s = to(PEER, "deedNote").pop();
  ok(s && s.k === "scold" && s.text === "Kick the pail again and you'll write lines.", "write a scoldin', one tap: it goes to their Deed");
  hid(PEER, "deedNoteSaid", { ok: true, why: "" });
  hid(PEER, "deedNotes", { list: [{ id: "abcd1234", t: Date.now(), by: ME, k: "scold", text: "Kick the pail again and you'll write lines.", read: 0 }] }); await wait(50);
  ok(/Kick the pail again/.test(R().textContent) && btn("Read it out") && btn("Take it out"), "their notebook comes back: yours in it, to have read out or take out");
  sent.length = 0; btn("Read it out").click(); await wait(20);
  ok(to(PEER, "deedNoteRead").pop().id === "abcd1234", "read it out: asked of their Deed");
  D.closeWindow();

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
