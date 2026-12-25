// THE FARMHAND'S DEED, STAGE 3, BATCH 2 (Dec 24): the senses and body rules. Harder of hearin' and to see, on top of
// your gear; those always heard and seen; words that get through (catch some words, hear like your animal); fully
// blind; kneel, held in a position, forbidden poses (never fightin' a pose your gear holds); leave slowly; your
// orgasms; secret arousal; when you're idle (only ever in a room: offline is never a break).
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana), with the game's pose, hearing and sight
// functions cut down to what the rules touch.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, LAYNIE = 221397, ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEYH = 709;
const LOWER = ["BaseLower", "LegsClosed", "Spread", "Kneel", "KneelingSpread"], UPPER = ["BaseUpper", "BackBoxTie", "BackElbowTouch", "BackCuffs", "Yoked", "OverTheHead"];

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body><textarea id=\"InputChat\"></textarea></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], shown = [], drawn = [], meters = [], updates = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  const expr = {};
  w.Player = { MemberNumber: ME, Name: "Hana", ID: 0, ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [], BlackList: [],
    IsPlayer: () => true, Appearance: [], ActivePose: ["BaseUpper", "BaseLower"], Effect: [], ArousalSettings: { Progress: 50 }, GameplaySettings: {}, _deaf: 0, _blind: 0, _stuck: [],
    GetDeafLevel() { return this._deaf; }, GetBlindLevel() { return this._blind; }, IsSlow() { return false; },
    IsKneeling() { return this.ActivePose.includes("Kneel") || this.ActivePose.includes("KneelingSpread"); } };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(STRANGER, "Stranger"), C(KEYH, "Keys"), C(LAYNIE, "Laynie"), C(BOT, "Farm Girl")];
  w.ChatRoomData = { Name: "Barn", Private: false };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ServerAccountBeep = function () {}; w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {}; w.ServerSendBeepMessage = function () {};
  w.ChatRoomSendWhisper = function (t, m) { w.ServerSend("ChatRoomChat", { Type: "Whisper", Target: t, Content: m }); return true; };
  // hearin': the game garbles what you hear by how deaf you are (ChatRoom.js, Speech.js)
  w.SpeechTransformGagGarble = function (text, n) { return n > 0 ? text.replace(/[a-z]/gi, "m") : text; };
  w.SpeechTransformDeafenIntensity = function () { const d = w.Player.GetDeafLevel(); return d >= 4 ? 8 : d * 2; };
  w.ChatRoomMessage = function (d) {
    let msg = d.Content;
    if (d.Type === "Chat" && w.Player.GetDeafLevel() > 0) msg = w.SpeechTransformGagGarble(msg, w.SpeechTransformDeafenIntensity(w.Player));
    shown.push({ from: d.Sender, msg, blind: w.Player.GetBlindLevel() });
  };
  // sight
  w.DrawCharacter = function (c) { drawn.push([c.MemberNumber, w.Player.GetBlindLevel()]); };
  w.DialogMenuButtonBuild = function () {}; w.ChatRoomCharacterViewClickCharacter = function () {};
  w.ChatRoomUpdateDisplay = function () { w.ChatRoomCharacterDrawlist = w.Player.GetBlindLevel() >= 3 ? [w.Player] : w.ChatRoomCharacter.slice(); w.ChatRoomCharacterViewCharacterCount = w.ChatRoomCharacterDrawlist.length; };
  w.DialogFacialExpressionsSelectedBlindnessLevel = 1;
  // poses (Pose.js): 2 always, 1 never without aid, 0 never; what your gear holds you in is _stuck
  w.PoseCanChangeUnaidedStatus = function (c, p) { return w.Player._stuck.length && !w.Player._stuck.includes(p) ? 0 : 2; };
  w.PoseCanChangeUnaided = function (c, p) { return w.PoseCanChangeUnaidedStatus(c, p) === 2; };
  w.PoseSetActive = function (c, p) { const cat = LOWER.includes(p) ? LOWER : UPPER.includes(p) ? UPPER : null; c.ActivePose = cat ? c.ActivePose.filter((x) => !cat.includes(x) && x !== "Hogtied" && x !== "AllFours").concat(p) : [p]; };
  w.ChatRoomCharacterUpdate = function (c) { updates.push(c.ActivePose.slice()); };
  // faces
  w.CharacterSetFacialExpression = function (c, g, e) { expr[g] = e; };
  w.WardrobeGetExpression = function () { return Object.assign({}, expr); };
  // leavin', orgasms, the arousal meter
  w.CurrentTime = 1000; w.ChatRoomSlowtimer = 0;
  w.ChatRoomMenuPerformAction = function (a) { if (a === "Exit" && w.Player.IsSlow()) w.ChatRoomSlowtimer = w.CurrentTime + 3000; };
  w.ActivityOrgasmPrepare = function (c) { w.__orgasm = { effect: c.Effect.slice(), resist: w.ActivityOrgasmGameResistCount }; };
  w.DrawArousalMeter = function (c) { meters.push(c.ID); };
  w.MouseIn = () => true;
  w.eval(deedSrc);
  return { w, sent, local, shown, drawn, meters, updates, expr, D: () => w.__deed };
}

(async () => {
  const p = page(); await wait(1300);
  const D = p.D(), P = p.w.Player, hear = (from, text) => { p.shown.length = 0; p.w.ChatRoomMessage({ Type: "Chat", Sender: from, Content: text }); return p.shown[0]; };
  p.w.ServerInfo({ Time: Date.now() });
  ok(D.addKey(KEYH).ok, "a keyholder");

  // ---- hearin'
  ok(hear(STRANGER, "hello there").msg === "hello there", "nothin' on: you hear it all");
  D.setRule(ME, "senses.deaf", { on: true, set: { level: "2" } });
  ok(P.GetDeafLevel() === 2 && hear(STRANGER, "hello there").msg === "mmmmm mmmmm", "harder of hearin': as if somethin's over your ears");
  P._deaf = 1;
  ok(P.GetDeafLevel() === 3, "on top of what you wear");
  P._deaf = 0;
  D.setRule(ME, "senses.heard", { on: true, set: { rank: "owner", members: [LOVER] } });
  ok(hear(OWNER, "good girl").msg === "good girl" && hear(LOVER, "hi love").msg === "hi love" && hear(KEYH, "check in").msg === "mmmmm mm", "always heard: your owner and those named come through clear");
  ok(hear(STRANGER, "hi").msg === "mm" && P.GetDeafLevel() === 2, "nobody else, and it's only while their message is shown");
  D.setRule(ME, "senses.heard", { set: { gagged: true } });
  p.shown.length = 0;
  p.w.ChatRoomMessage({ Type: "Chat", Sender: OWNER, Content: "mmph mmph", Dictionary: [{ Effects: ["gagGarble"], Original: "kneel now" }] });
  ok(p.shown[0].msg === "kneel now", "even when they're gagged, if their words came along");
  D.setRule(ME, "senses.heard", { on: false });
  D.setRule(ME, "senses.some", { on: true, set: { words: ["barn"], random: false } });
  ok(hear(STRANGER, "go to the barn now").msg === "mm mm mmm barn mmm", "catch some words: these come through the mumble");
  ok(hear(STRANGER, "go (OOC: hi) barn").msg === "mm (OOC: hi) barn", "(and OOC's left as the game leaves it)");
  D.setRule(ME, "senses.some", { on: false }); D.setRule(ME, "senses.deaf", { on: false });
  ok(hear(STRANGER, "hello there").msg === "hello there", "off again: clear");
  D.setRule(ME, "senses.animal", { on: true, set: { how: "4", words: ["Treat"] } });
  ok(hear(STRANGER, "Good girl, Hana, come here for a treat and some hay").msg === "Good girl, Hana, come here mmm m treat mmm mmmm mmm", "hear like your animal: your name and farm words get through, the rest is mumble");
  D.setRule(ME, "senses.animal", { on: false });
  ok(hear(STRANGER, "hello there").msg === "hello there", "and you hear again");

  // ---- sight
  D.setRule(ME, "senses.blind", { on: true, set: { level: "2" } });
  ok(P.GetBlindLevel() === 2, "harder to see");
  P._blind = 2;
  ok(P.GetBlindLevel() === 3, "on top of what you wear, fully blind at most");
  P.GameplaySettings.SensDepChatLog = "SensDepLight";
  ok(P.GetBlindLevel() === 2, "the game's light sensory deprivation setting is still respected");
  delete P.GameplaySettings.SensDepChatLog; P._blind = 0;
  D.setRule(ME, "senses.blind", { set: { level: "3" } });
  D.setRule(ME, "senses.seen", { on: true, set: { rank: "", members: [OWNER] } });
  p.drawn.length = 0;
  p.w.DrawCharacter({ MemberNumber: OWNER }); p.w.DrawCharacter({ MemberNumber: STRANGER });
  ok(p.drawn[0][1] === 0 && p.drawn[1][1] === 3, "always seen: your owner's drawn plain, a stranger's not");
  p.w.ChatRoomUpdateDisplay();
  ok(p.w.ChatRoomCharacterDrawlist.map((c) => c.MemberNumber).join(",") === ME + "," + OWNER && p.w.ChatRoomSenseDepBypass === true, "blind, the room shows only you, and her");
  ok(hear(OWNER, "look at me").blind === 0 && hear(STRANGER, "boo").blind === 3, "her messages are read as if you saw her");
  D.setRule(ME, "senses.seen", { on: false }); D.setRule(ME, "senses.blind", { on: false });
  D.setRule(ME, "senses.dark", { on: true });
  P.Effect = ["BlindLight"]; P._blind = 1;
  ok(P.GetBlindLevel() === 3, "fully blind: even a thin blindfold blinds you fully");
  P.Effect = ["BlindLight", "VRAvatars"];
  ok(P.GetBlindLevel() === 1, "(not a VR headset showin' you the room)");
  P.Effect = []; P._blind = 0;
  await wait(1100);
  ok(p.w.DialogFacialExpressionsSelectedBlindnessLevel === 3, "closed eyes blind you fully (the game's own eyes-shut setting, held)");
  D.setRule(ME, "senses.dark", { on: false });

  // ---- kneel
  const st = (pose) => p.w.PoseCanChangeUnaidedStatus(P, pose);
  ok(st("BaseLower") === 2, "nothin' on: you may stand");
  D.setRule(ME, "body.kneel", { on: true });
  ok(st("BaseLower") === 1 && st("Spread") === 1 && st("Kneel") === 2 && st("BackBoxTie") === 2, "kneel: you can't stand by yourself (the game's own pose check says so)");
  ok(p.w.PoseCanChangeUnaidedStatus({ MemberNumber: STRANGER, IsPlayer: () => false }, "BaseLower") === 2, "others aren't touched");
  p.local.length = 0;
  D.bodyTick();
  ok(P.IsKneeling() && p.updates.length === 1 && p.local.some((h) => /back on your knees/.test(h)), "standin', you're put back on your knees, and the room sees it");
  D.bodyTick();
  ok(p.updates.length === 1, "kneelin' already: left be");
  P.ActivePose = ["BaseUpper", "BaseLower"]; P._stuck = ["BaseLower"];
  D.bodyTick();
  ok(!P.IsKneeling(), "gear holdin' you up: the rule doesn't fight it");
  P._stuck = [];
  D.setRule(ME, "body.kneel", { enforce: false });
  ok(st("BaseLower") === 2, "only logged: it doesn't stop you");
  D.setRule(ME, "body.kneel", { on: false });

  // ---- held in a position, forbidden poses
  D.setRule(ME, "body.hold", { on: true, set: { upper: "BackBoxTie", lower: "KneelingSpread", full: "" } });
  ok(st("BaseUpper") === 1 && st("BackBoxTie") === 2 && st("Kneel") === 1 && st("KneelingSpread") === 2, "held: only the poses you're held in");
  D.bodyTick();
  ok(P.ActivePose.includes("BackBoxTie") && P.ActivePose.includes("KneelingSpread"), "and put back into them");
  D.setRule(ME, "body.hold", { on: false });
  D.setRule(ME, "body.poses", { on: true, set: { poses: ["AllFours", "Spread", "nonsense"] } });
  ok(D.ruleState("body.poses").set.poses.join(",") === "AllFours,Spread", "forbidden poses (only real ones kept)");
  ok(st("AllFours") === 1 && st("Spread") === 1 && st("Kneel") === 2, "not into these");
  D.setRule(ME, "body.poses", { set: { all: true } });
  ok(st("Kneel") === 1 && st("BaseUpper") === 1, "or no changin' your pose at all");
  D.setRule(ME, "body.poses", { on: false });

  // ---- leave slowly
  p.w.ChatRoomMenuPerformAction("Exit");
  ok(p.w.ChatRoomSlowtimer === 0, "nothin' on: you leave when you like");
  D.setRule(ME, "body.slow", { on: true, set: { secs: 45 } });
  ok(P.IsSlow(), "leave slowly: always slow, whatever you wear");
  p.w.ChatRoomMenuPerformAction("Exit");
  ok(p.w.ChatRoomSlowtimer === p.w.CurrentTime + 45000, "and it takes as long as it's set to");
  p.w.ChatRoomSlowtimer = 0;
  D.setRule(ME, "body.slow", { set: { always: false } });
  ok(!P.IsSlow(), "or only as slow as your gear makes you");
  D.setRule(ME, "body.slow", { on: false });

  // ---- orgasms
  D.setRule(ME, "body.orgasm", { on: true, set: { mode: "edge" } });
  p.w.__orgasm = null; P.ArousalSettings.Progress = 100;
  p.w.ActivityOrgasmPrepare(P);
  ok(p.w.__orgasm === null && P.ArousalSettings.Progress === 95, "edged: it never quite comes");
  D.setRule(ME, "body.orgasm", { set: { mode: "ruin" } });
  p.w.ActivityOrgasmPrepare(P);
  ok(p.w.__orgasm && p.w.__orgasm.effect.includes("RuinOrgasms") && !P.Effect.includes("RuinOrgasms"), "ruined (only for that orgasm)");
  D.setRule(ME, "body.orgasm", { set: { mode: "noresist" } });
  p.w.ActivityOrgasmPrepare(P);
  ok(p.w.__orgasm.resist === 496.5, "you can't resist it");
  p.w.ServerSend("ChatRoomChat", { Type: "Activity", Content: "OrgasmFailResist0" });
  ok(p.sent[p.sent.length - 1][1].Content === "OrgasmFailResist2", "and the room hears it the same way");
  D.setRule(ME, "body.orgasm", { on: false });
  p.w.__orgasm = null;
  p.w.ActivityOrgasmPrepare(P);
  ok(p.w.__orgasm && !p.w.__orgasm.effect.includes("RuinOrgasms"), "off: as your gear says");
  D.setRule(ME, "body.secret", { on: true });
  p.w.DrawArousalMeter(P); p.w.DrawArousalMeter({ ID: 3 });
  ok(p.meters.join(",") === "3", "secret arousal: your own meter isn't drawn, others' are");
  D.setRule(ME, "body.secret", { on: false });

  // ---- idle
  D.setRule(ME, "body.idle", { on: true, set: { mins: 5, afk: true, eyes: true, kneel: true, reply: "Away from the stall, back soon" } });
  P.ActivePose = ["BaseUpper", "BaseLower"];
  p.expr.Emoticon = "Smile"; p.expr.Eyes = "Open";
  D._idleFor(60000); D.bodyTick();
  ok(p.expr.Emoticon === "Smile", "a minute quiet isn't idle");
  const n = D.st().ledger.length;
  D._idleFor(6 * 60000); D.bodyTick();
  ok(p.expr.Emoticon === "Afk" && p.expr.Eyes === "Closed" && P.IsKneeling(), "five minutes quiet: the AFK face, closed eyes, and on your knees");
  ok(D.st().ledger.length === n + 1 && D.st().ledger[n].k === "broke", "logged: idle too long is written down");
  p.sent.length = 0;
  p.w.ChatRoomMessage({ Type: "Whisper", Sender: STRANGER, Content: "you there?" });
  p.w.ChatRoomMessage({ Type: "Whisper", Sender: STRANGER, Content: "hello?" });
  const rep = p.sent.filter(([e, d]) => d.Type === "Whisper" && d.Target === STRANGER);
  ok(rep.length === 1 && rep[0][1].Content === "(Away from the stall, back soon)", "a whisper gets the reply, once, as OOC");
  p.w.document.dispatchEvent(new p.w.Event("mousemove"));
  ok(p.expr.Emoticon === "Smile" && p.expr.Eyes === "Open", "you move: your face comes back");
  p.w.CurrentScreen = "Preference";
  D._idleFor(60 * 60000); D.bodyTick();
  ok(p.expr.Emoticon === "Smile", "outside a room it's never idle");
  p.w.CurrentScreen = "ChatRoom";
  D.setRule(ME, "body.idle", { on: false });

  // ---- the screens: the new groups, and tick boxes for poses
  D.open("rules");
  await wait(60);
  const R = p.w.document.getElementById("farmhand-deed").shadowRoot;
  ok(/Senses/.test(R.textContent) && /Body/.test(R.textContent), "the Rule book has its Senses and Body groups");
  D.open("rules"); await wait(30);
  p.w.__deed.closeWindow();

  ok(p.local.length > 0 && p.local.every((h) => { const d = p.w.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
