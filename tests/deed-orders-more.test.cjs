// THE FARMHAND'S DEED, Dec 25: the rest of BCX's and BC+'s commands, as orders. Laynie said yes to: eyes and face ("we
// need to make it easy to use"), every pose, write lines, arousal on command, go to a room ("could be good as well for
// non-livestock"), say it now, and the club's own time-outs (the cell, the asylum, keys away, time left, serving drinks).
// Here: the whispers read, each order does what it says through the game's own doors, her Rule book still wins, lines
// hold her speech till they're written, the cell, the asylum and the drinks are nobody's till she says, her safeword
// lets her out of the asylum and gives her keys back, and the pad on somebody's page gives them with a tap.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, FRIEND = 703, STRANGER = 705, KEY = 707, PEER = 720;

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], face = [], poses = [], whispers = [], calls = [], log = {};
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom"; w.CurrentTime = Date.now();
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { ID: 0, MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [FRIEND], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, Effect: [], IsPlayer: () => true, CanWalk: () => true, CanTalk: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(FRIEND, "Fren"), C(STRANGER, "Stranger"), C(KEY, "Keya"), C(PEER, "Peer")];
  w.ChatRoomData = { Name: "Hana Barn", Background: "BarnInterior", Space: "X", Language: "EN", Admin: [ME], MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = (c, g, e) => face.push([g, e]);
  w.PoseCanChangeUnaided = () => true; w.PoseSetActive = (c, p) => { poses.push(p); }; w.ChatRoomCharacterUpdate = () => {};
  w.ChatRoomSendWhisper = (t, m) => { whispers.push([t, m]); };
  w.ActivitySetArousal = (c, v) => { c.ArousalSettings.Progress = v; calls.push("arousal " + v); };
  w.ActivityOrgasmPrepare = (c, ruin) => { calls.push("come" + (ruin ? " ruined" : "") + (c.Effect.includes("RuinOrgasms") ? " (ruin effect)" : "") + (w.ActivityOrgasmGameResistCount === 496.5 ? " (no holdin' back)" : "")); };
  w.LogAdd = (n, g, v) => { log[n + "/" + g] = v; }; w.LogValue = (n, g) => log[n + "/" + g] || 0; w.LogDelete = (n, g) => { delete log[n + "/" + g]; calls.push("logdelete " + n); };
  w.CellLock = (m) => { log["Locked/Cell"] = Date.now() + m * 60000; calls.push("cell " + m); w.CurrentScreen = "Cell"; };
  w.CommonSetScreen = (a, b) => { calls.push("screen " + b); w.CurrentScreen = b; };
  w.ChatRoomLeave = () => { calls.push("leave"); w.ChatRoomData = null; w.CurrentScreen = "ChatSearch"; };
  w.CharacterDeleteAllOnline = () => {};
  w.ChatSearchStart = async () => { w.CurrentScreen = "ChatSearch"; };
  w.ServerRoomJoin = async (n) => { calls.push("join " + n); return n === "Nowhere Yet" ? { error: { message: "CannotFindRoom" } } : { value: n, error: null }; };
  w.ReputationGet = () => 0;
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {};
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  return { w, sent, local, hid, to, face, poses, whispers, calls, log, D: () => w.__deed };
}

(async () => {
  const P = page(); await wait(1300);
  const D = P.D();
  D.st().keys.push(KEY);
  const wh = (from, t) => { D.resetGaps(); P.w.ChatRoomMessage({ Type: "Whisper", Sender: from, Content: t }); };
  const order = (from, o, data) => { D.resetGaps(); P.hid(from, "deedOrder", Object.assign({ o }, data || {})); };
  const said = (from) => (P.to(from, "deedOrderSaid").pop() || {});

  // the whispers
  const R = (t) => D.readWhisper(t) || {};
  ok(R("!eyes close").o === "eyes" && R("!eyes close").text === "close" && R("!arms elbows").o === "elbows" && R("!legs together").o === "legsclosed" && R("!legs kneel").o === "kneel", "whispers read: !eyes close, !arms elbows, !legs together, !legs kneel");
  ok(R("!lines 10 I obey my keeper").o === "lines" && R("!lines 10 I obey my keeper").n === 10 && R("!lines 10 I obey my keeper").text === "I obey my keeper", "...!lines 10 and the sentence");
  ok(R("!orgasm forced").o === "climax" && R("!orgasm ruined").o === "ruin" && R("!orgasm stop").o === "calm" && R("!orgasm 40").n === 40 && R("!edge").o === "edge" && R("!cum").o === "climax", "...BCX's !orgasm forced/ruined/stop/40, !edge, !cum");
  ok(R("!goandwait Quiet Room").o === "goto" && R("!goandwait Quiet Room").n === 1 && R("!goto The Pub").n === 0 && R("!cell 15m").o === "cell" && R("!keydeposit 2h").o === "keys" && R("!saynow Moo").o === "saynow", "...!goto, !goandwait (made if it isn't there), !cell, !keydeposit, !saynow");
  ok(D.minutesIn("1h30m") === 90 && D.minutesIn("2d") === 2880 && D.minutesIn("15") === 15 && D.minutesIn("soon") === 0, "times: 1h30m, 2d, plain minutes");

  // face
  wh(OWNER, "!eyes close"); await wait(30);
  ok(P.face.some(([g, e]) => g === "Eyes" && e === "Closed") && P.local.some((h) => /closes your eyes/.test(h)), "her owner whispers !eyes close: her eyes close, and she's told");
  order(KEY, "mouth", { text: "tongue" }); await wait(30);
  ok(P.face.some(([g, e]) => g === "Mouth" && e === "Ahegao") && said(KEY).ok === true, "her keyholder, from their Deed: tongue out (and their Deed hears it's done)");
  order(KEY, "emoticon", { text: "hearts" }); await wait(30);
  ok(P.face.some(([g, e]) => g === "Emoticon" && e === "Hearts"), "...and hearts over her head");
  order(KEY, "eyes", { text: "sideways" }); await wait(30);
  ok(said(KEY).ok === false && /open, close, up, down/.test(said(KEY).why), "a face she can't make: refused, with the ones she can");
  wh(LOVER, "!mouth smile"); await wait(30);
  ok(P.face.some(([g, e]) => g === "Mouth" && e === "Smirk"), "her lover may set her face (a lover's, to start with)");
  wh(FRIEND, "!eyes close"); await wait(30);
  ok(P.whispers.some(([t, m]) => t === FRIEND && /may not give her that order/.test(m)), "a friend may not");

  // every pose
  wh(OWNER, "!arms elbows"); await wait(30); wh(KEY, "!legs together"); await wait(30); wh(LOVER, "!arms down"); await wait(30);
  ok(P.poses.includes("BackElbowTouch") && P.poses.includes("LegsClosed") && P.poses.includes("BaseUpper"), "the poses the game lets you take yourself: elbows behind, legs together, arms down");

  // say it now
  P.sent.length = 0;
  order(OWNER, "saynow", { text: "I'm a good cow" }); await wait(800);
  ok(P.sent.some(([e, d]) => e === "ChatRoomChat" && d.Type === "Chat" && d.Content === "I'm a good cow"), "say it now: her Deed says it out loud, there and then");

  // lines
  const typed = (type, msg, target) => { P.w.ChatRoomTargetMemberNumber = target || -1; const n = P.sent.length; P.w.ServerSend("ChatRoomChat", P.w.ChatRoomGenerateChatRoomChatMessage(type, msg)); return P.sent.slice(n).some(([e, d]) => e === "ChatRoomChat" && d.Content === msg); };
  order(KEY, "lines", { text: "I stay on the farm", n: 3 }); await wait(30);
  const pl = D.orderPending();
  ok(pl && pl.o === "lines" && pl.n === 3 && pl.until - Date.now() > 170000, "lines: three of them, three minutes");
  P.local.length = 0;
  ok(!typed("Chat", "can I go now") && P.local.some((h) => /your lines first/.test(h)), "anything else she says doesn't go till they're written");
  ok(typed("Chat", "(sorry, typing)"), "...OOC still does");
  ok(typed("Chat", "I stay on the farm") && D.orderPending().n === 2 && typed("Chat", "I stay on the farm.") && D.orderPending().n === 1, "each line, written out, counts (two of three)");
  ok(typed("Chat", "I stay on the farm, mostly") && D.orderPending().n === 1, "...one that isn't the sentence doesn't");
  ok(typed("Chat", "I STAY ON THE FARM") && !D.orderPending() && D.st().ledger.some((e) => e.k === "order" && /lines .*I stay on the farm.*\u00d73 \(done\)/.test(e.what)), "the last one: done, and in her Ledger");
  order(KEY, "lines", { text: "Too many", n: 99 }); await wait(30);
  ok(said(KEY).ok === false && !D.orderPending(), "more than " + 30 + " lines: refused");
  order(KEY, "lines", { text: "I listen", n: 2 }); await wait(30);
  D.orderPending().until = Date.now() - 1; P.local.length = 0; D.orderTick();
  ok(!D.orderPending() && P.local.some((h) => /2 of 2 still to write/.test(h)), "time's up with lines left: missed, and she's told how many");

  // arousal
  P.calls.length = 0;
  order(KEY, "edge"); await wait(30);
  ok(P.calls.includes("arousal 95"), "edge: right up to 95");
  order(KEY, "climax"); await wait(30);
  ok(P.calls.some((c) => /^come \(no holdin' back\)$/.test(c)), "make them come: an orgasm she can't hold back");
  P.w.ActivityOrgasmGameResistCount = 0;
  order(KEY, "ruin"); await wait(30);
  ok(P.calls.some((c) => /come ruined \(ruin effect\)/.test(c)) && !P.w.Player.Effect.includes("RuinOrgasms"), "ruin it: ruined (and the effect's only for that)");
  order(KEY, "arousal", { n: 40 }); await wait(30);
  ok(P.w.Player.ArousalSettings.Progress === 40, "set it at 40");
  order(KEY, "calm"); await wait(30);
  ok(P.w.Player.ArousalSettings.Progress === 0, "calm down: back to nothin'");
  D.setRule(OWNER, "body.orgasm", { on: true, set: { mode: "edge" } });
  order(KEY, "climax"); await wait(30);
  ok(said(KEY).ok === false && /keeps her on the edge/.test(said(KEY).why), "her Rule book keeps her on the edge: an order to come is refused");
  D.setRule(OWNER, "body.orgasm", { on: false });
  P.w.Player.ArousalSettings.Active = "Inactive";
  order(KEY, "edge"); await wait(30);
  ok(said(KEY).ok === false && /meter isn't on/.test(said(KEY).why), "no arousal meter: nothin' to do");
  P.w.Player.ArousalSettings.Active = "Hybrid";

  // time left, keys away (off-room ones last)
  order(OWNER, "keys", { n: 120 }); await wait(30);
  ok(P.log["KeyDeposit/Cell"] > Date.now() + 119 * 60000 && P.sent.some(([e, d]) => e === "ChatRoomChat" && d.Type === "Action" && /takes every key/.test(JSON.stringify(d.Dictionary))), "keys away for two hours: the game's own key deposit, and the room's told");
  order(KEY, "timeleft"); await wait(30);
  ok(said(KEY).ok === true && /keys back in 2 hours/.test(said(KEY).why), "time left: her keyholder's told");
  wh(KEY, "!timeleft"); await wait(30);
  ok(P.whispers.some(([t, m]) => t === KEY && /keys back in/.test(m)), "...in a whisper, without the Deed");
  // the cell, the asylum, the drinks: nobody's till she says
  order(OWNER, "cell", { n: 10 }); await wait(30);
  ok(said(OWNER).ok === false && !P.calls.some((c) => /^cell/.test(c)), "the cell: not even her owner's, till she says");
  ok(D.setOrder(ME, "asylum", "owner") === "" && D.setOrder(ME, "cell", "owner") === "", "she lets her owner send her to the asylum and the cell");
  order(OWNER, "cell", { n: 90 }); await wait(30);
  ok(said(OWNER).ok === false && /1 minute to an hour/.test(said(OWNER).why), "the cell's an hour at most");
  // safeword: the asylum and her keys
  order(OWNER, "asylum", { n: 60 }); await wait(800);
  ok(P.log["Committed/Asylum"] > Date.now() + 59 * 60000 && P.calls.includes("leave") && P.calls.includes("screen AsylumEntrance"), "the asylum for an hour: locked in the game's own, out of the room and in through its doors");
  P.w.ChatRoomData = { Name: "Asylum Lounge", Space: "Asylum", MapData: { Type: "Never" } }; P.w.CurrentScreen = "ChatRoom";   // (the asylum's own chat rooms)
  P.local.length = 0;
  D.safeword("deed");
  ok(!P.log["Committed/Asylum"] && !P.log["KeyDeposit/Cell"] && P.local.some((h) => /asylum's let you go, and your keys are back/.test(h)), "her safeword: out of the asylum, and her keys back");
  // go to a room (it isn't there: made, private, her and them its admins)
  P.w.ChatRoomData = { Name: "Hana Barn", Background: "BarnInterior", Space: "X", Language: "EN", Admin: [ME], MapData: { Type: "Never" } }; P.w.CurrentScreen = "ChatRoom";
  P.calls.length = 0; P.sent.length = 0;
  order(OWNER, "goto", { text: "Nowhere Yet", n: 1 }); await wait(900);
  const made = P.sent.find(([e]) => e === "ChatRoomCreate");
  ok(P.calls.includes("leave") && P.calls.includes("join Nowhere Yet") && made && made[1].Name === "Nowhere Yet" && made[1].Visibility.join() === "Admin" && made[1].Admin.join() === ME + "," + OWNER && P.sent.some(([e, d]) => e === "ChatRoomJoin" && d.Name === "Nowhere Yet"),
    "go and wait: off to it, and as it isn't there it's made, private, with her and her owner as admins");
  P.w.ChatRoomData = { Name: "Hana Barn", Background: "BarnInterior", Space: "X", Language: "EN", Admin: [ME], MapData: { Type: "Never" } }; P.w.CurrentScreen = "ChatRoom";
  D.setRule(OWNER, "rooms.only", { on: true, set: { names: ["Hana Barn", "B&B Farm"] } });
  order(OWNER, "goto", { text: "The Pub" }); await wait(50);
  ok(said(OWNER).ok === false && /won't let her into that room/.test(said(OWNER).why), "her Rule book's \"Only these rooms\": not that one");
  D.setRule(OWNER, "rooms.only", { on: false });

  // the pad, on somebody's page
  P.hid(PEER, "deedHi", { ver: "0.23.0" });
  P.hid(PEER, "deedOrders", { list: [{ id: "kneel", label: "Kneel", may: true, min: "key" }, { id: "eyes", label: "Eyes", may: true, min: "key" }, { id: "lines", label: "Write lines", may: true, min: "key" }, { id: "edge", label: "Edge", may: true, min: "key" }, { id: "cell", label: "The cell", may: false, min: "off" }], set: false });
  D.askOrders(PEER);
  P.hid(PEER, "deedOrders", { list: [{ id: "kneel", label: "Kneel", may: true, min: "key" }, { id: "eyes", label: "Eyes", may: true, min: "key" }, { id: "lines", label: "Write lines", may: true, min: "key" }, { id: "edge", label: "Edge", may: true, min: "key" }, { id: "cell", label: "The cell", may: false, min: "off" }], set: false });
  D.openFrom(PEER); await wait(150);
  const Rt = P.w.document.getElementById("farmhand-deed").shadowRoot;
  const btn = (t) => [...Rt.querySelectorAll("button")].find((b) => b.textContent.trim() === t);
  ok(btn("Kneel") && btn("Closed") && btn("Write lines") && btn("Edge") && !btn("The cell") && /Face/.test(Rt.textContent) && /Arousal/.test(Rt.textContent), "the pad: only what they may give, in sections (body, face, speech, arousal)");
  P.sent.length = 0; btn("Closed").click(); await wait(30);
  const s1 = P.to(PEER, "deedOrder").pop();
  ok(s1 && s1.o === "eyes" && s1.text === "close", "one tap: close their eyes");
  const inp = Rt.querySelector("input[aria-label='The line']");
  inp.value = "I obey"; inp.dispatchEvent(new P.w.Event("input", { bubbles: true })); await wait(30);
  btn("Write lines").click(); await wait(30);
  const s2 = P.to(PEER, "deedOrder").pop();
  ok(s2 && s2.o === "lines" && s2.text === "I obey" && s2.n === 5, "lines: the sentence and how many (five, to start)");
  D.closeWindow();

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
