// THE FARMHAND'S DEED, Jan 2, 2027: more ways to say when a rule holds (Laynie: "set variables of when rules apply or dont,
// when certain conditions are met, certain people are there, for certain rooms, etc."). Here: each new piece on its own
// (days, your state, arousal, how many are there, the farm's room, map rooms), all-of or any-of, what a save or a message
// can't sneak in, the words; the Rule book's own "when" with a state in it; a Deed with a "when" (and a clause with its
// own) puts it on the rules it holds, and only goes to a Deed new enough to hold it.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEY = 707, PEER = 720, OLDIE = 721, BOT = 260239;

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], worn = {};
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom"; w.CurrentTime = Date.now();
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  const me = { talk: true, hands: true, walk: true, kneel: false, naked: false, chaste: false };
  w.Player = { ID: 0, MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, Effect: [], IsPlayer: () => true, Appearance: [],
    CanWalk: () => me.walk, CanTalk: () => me.talk, CanInteract: () => me.hands, IsKneeling: () => me.kneel, IsNaked: () => me.naked, IsChaste: () => me.chaste,
    GetBlindLevel: () => 0, GetDeafLevel: () => 0 };
  w.InventoryGet = (c, g) => worn[g] || null;
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(STRANGER, "Stranger"), C(KEY, "Keya"), C(PEER, "Peer"), C(OLDIE, "Oldie"), C(BOT, "Farm Girl")];
  w.ChatRoomData = { Name: "Hana Barn", Background: "BarnInterior", Space: "X", Language: "EN", Admin: [ME], MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = () => {}; w.PoseCanChangeUnaided = () => true; w.PoseSetActive = () => {}; w.ChatRoomCharacterUpdate = () => {};
  w.ChatRoomSendWhisper = () => {};
  w.ActivitySetArousal = (c, v) => { c.ArousalSettings.Progress = v; };
  w.ActivityOrgasmPrepare = () => {};
  w.LogAdd = () => {}; w.LogValue = () => 0; w.LogDelete = () => {};
  w.ReputationGet = () => 0;
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {};
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  return { w, sent, local, hid, to, me, worn, D: () => w.__deed };
}

(async () => {
  const P = page(); await wait(1300);
  const D = P.D(), w = P.w, me = P.me;
  const met = (c) => D.condMet(D.cleanCond(c));
  const today = new Date().getDay(), other = (today + 3) % 7;

  // nothin' set
  const fresh = D.cleanCond({});
  ok(D.condWords(fresh) === "always" && D.condMet(fresh) && fresh.any === false && fresh.days.length === 0 && fresh.pMax === -1 && fresh.arMax === 100, "nothin' set: always");

  // days
  ok(met({ days: [today] }) && !met({ days: [other] }), "days: today holds, another day doesn't");
  ok(D.cleanCond({ days: [0, 1, 2, 3, 4, 5, 6] }).days.length === 0, "every day ticked is the same as none");

  // your state
  ok(!met({ state: { gagged: true } }) && met({ state: { gagged: false } }), "ungagged: 'while gagged' doesn't hold, 'while not gagged' does");
  me.talk = false;
  ok(met({ state: { gagged: true } }) && !met({ state: { gagged: false } }), "gagged: it flips");
  me.talk = true;
  me.hands = false; ok(met({ state: { bound: true } }), "arms bound: from the game's can't-interact"); me.hands = true;
  me.walk = false; ok(met({ state: { legs: true } }), "legs bound: from can't-walk"); me.walk = true;
  me.kneel = true; ok(met({ state: { kneeling: true } }), "kneelin'"); me.kneel = false;
  ok(!met({ state: { collared: true } }), "no collar on");
  P.worn.ItemNeck = { Asset: { Name: "LeatherCollar" } };
  ok(met({ state: { collared: true } }) && !met({ state: { leashed: true } }), "a collar on: collared, not leashed");
  P.worn.ItemNeckRestraints = { Asset: { Name: "CollarLeash" } };
  ok(met({ state: { leashed: true } }), "a leash on it: leashed");
  delete P.worn.ItemNeck; delete P.worn.ItemNeckRestraints;
  ok(!met({ state: { tranced: true } }), "no LSCG trance");
  w.Player.LSCG = { StateModule: { states: [{ type: "hypnotized", active: true }] } };
  ok(met({ state: { tranced: true } }), "LSCG says hypnotized: in a trance (read only)");
  w.Player.LSCG.StateModule.states[0].active = false;
  ok(!met({ state: { tranced: true } }), "...and out of it again");
  ok(!met({ state: { denied: true } }), "the denial switch off: not denied");
  D.denyOn(KEY, 30, "edge", "test");
  ok(met({ state: { denied: true } }), "switched on: denied");
  D.denyOff(KEY);
  me.naked = true; me.chaste = true; ok(met({ state: { naked: true, chaste: true } }), "naked and in chastity"); me.naked = false; me.chaste = false;
  ok(!met({ state: { shift: true } }) && met({ state: { shift: false } }), "not on a shift");

  // arousal
  w.Player.ArousalSettings.Progress = 70;
  ok(met({ arMin: 60 }) && !met({ arMin: 80 }) && met({ arMax: 75 }) && !met({ arMax: 50 }) && met({ arMin: 60, arMax: 80 }), "arousal 70: between the marks");
  w.Player.ArousalSettings.Progress = 0;

  // how many are there (the farm's bot doesn't count)
  ok(met({ pMin: 5 }) && !met({ pMin: 7 }) && !met({ pMax: 0 }) && met({ pMin: 2, pMax: 6 }), "six others and the farm girl: at least five, not seven, not alone");
  const room = w.ChatRoomCharacter.slice();
  w.ChatRoomCharacter.splice(1, w.ChatRoomCharacter.length - 2);   // only her and the farm girl
  ok(met({ pMax: 0 }) && D.condWords(D.cleanCond({ pMax: 0 })) === "while nobody else is there", "only the farm girl with her: alone");

  // the farm's room, map rooms
  ok(met({ farm: "in" }) && !met({ farm: "out" }), "the farm's bot is here: the farm's room");
  w.ChatRoomCharacter.splice(1, 1);
  ok(!met({ farm: "in" }) && met({ farm: "out" }), "the bot's gone: anywhere but");
  room.forEach((c, i) => { w.ChatRoomCharacter[i] = c; }); w.ChatRoomCharacter.length = room.length;
  ok(met({ map: "flat" }) && !met({ map: "map" }), "no map here");
  w.ChatRoomData.MapData = { Type: "Always" };
  ok(met({ map: "map" }) && !met({ map: "flat" }), "a map room");
  w.ChatRoomData.MapData = { Type: "Never" };

  // all or any
  ok(!met({ days: [other], state: { gagged: false } }) && met({ any: true, days: [other], state: { gagged: false } }), "one piece true, one false: all fails, any holds");
  ok(!met({ any: true, days: [other], state: { gagged: true } }), "...none true: any fails too");
  ok(!met({ any: true, days: [today], until: Date.now() - 1000 }), "an end date that's gone ends it, any or not");

  // outside a room: the room pieces can't hold
  w.CurrentScreen = "MainHall";
  ok(!met({ pMax: 0 }) && !met({ farm: "out" }) && met({ state: { gagged: false } }), "out of a room: room pieces don't hold, your state still can");
  w.CurrentScreen = "ChatRoom";

  // what a save or a message can't sneak in
  const bad = D.cleanCond({ any: "yes", days: [7, -1, 2.5, 3, 3], state: { bogus: true, gagged: "yes", blind: true }, arMin: 150, arMax: -4, pMin: 99, pMax: -9, farm: "maybe", map: 1, who: "self" });
  ok(bad.any === false && JSON.stringify(bad.days) === "[3]" && JSON.stringify(bad.state) === '{"blind":true}' && bad.arMin === 0 && bad.arMax === 100 && bad.pMin === 50 && bad.pMax === -1 && bad.farm === "" && bad.map === "" && bad.who === "",
    "bad pieces: dropped or kept in bounds");
  ok(D.cleanCond({ arMin: 80, arMax: 20 }).arMin === 20 && D.cleanCond({ pMin: 5, pMax: 2 }).pMin === 2, "back-to-front ranges put right");

  // the words
  const wd = D.condWords(D.cleanCond({ any: true, days: [0, 6], state: { gagged: true, kneeling: false }, arMin: 60 }));
  ok(/^any of: /.test(wd) && /while you're gagged/.test(wd) && /while you're not kneelin'/.test(wd) && /arousal is 60 or more/.test(wd) && /on Sun, Sat/.test(wd) && /; or /.test(wd), "the words: " + wd);
  ok(D.condWords(D.cleanCond({ until: Date.now() + 86400000 })).startsWith("until "), "only an end date: 'until …' as before");

  // the Rule book's own "when", with a state in it
  ok(D.setRule(ME, "speech.banned", { on: true, set: { words: ["moo"] } }) === null && D.holds("speech.banned"), "a rule on, always");
  ok(D.setBookCond(ME, { state: { gagged: true } }) === null && !D.holds("speech.banned"), "the Rule book holds only while she's gagged: it sleeps");
  me.talk = false;
  ok(D.holds("speech.banned"), "gagged: it holds");
  me.talk = true;
  D.setBookCond(ME, {}); D.setRule(ME, "speech.banned", { on: false });

  // a Deed with a "when", and a clause with its own
  P.hid(OWNER, "deedHi", { ver: "0.35.0" });
  const K = (rule, set, cond) => Object.assign({ k: "rule", rule, set, pi: [], n: 1, win: 60, again: "stack" }, cond ? { cond } : {});
  const dc = { id: "dwhen0001", title: "Gag time", note: "", writer: OWNER, signer: ME, mins: 1440, end: "writer", hard: false, puns: [],
    cond: { state: { gagged: true }, until: Date.now() + 5 * 60000 },
    clauses: [K("speech.doll", {}), K("social.greet", { words: "Hello, Mistress" }, { days: [other] }), { k: "text", text: "Be good", pi: [], n: 1, win: 60, again: "stack" }] };
  P.hid(OWNER, "deedOffer", { c: dc });
  const d1 = D.dealOf(dc.id);
  ok(d1 && d1.st === "offered" && d1.cond.state.gagged === true && d1.cond.until === 0, "offered with a when (its own end date dropped: the Deed's length is that)");
  ok(d1.clauses[1].cond && JSON.stringify(d1.clauses[1].cond.days) === "[" + other + "]" && !d1.clauses[0].cond && !d1.clauses[2].cond, "the greet clause has its own when; the rest follow the Deed's");
  ok(D.sign(dc.id) === "", "she signs");
  ok(D.ruleState("speech.doll").ct === dc.id && D.ruleState("speech.doll").own === true && D.ruleState("speech.doll").cond.state.gagged === true, "its rule carries the Deed's when");
  ok(!D.holds("speech.doll"), "ungagged: doll talk sleeps");
  me.talk = false;
  ok(D.holds("speech.doll") && !D.holds("social.greet"), "gagged: doll talk holds; the greetin' keeps its own day");
  me.talk = true;
  ok(D.setRule(ME, "speech.doll", { cond: {} }) !== null, "she can't change the when on a rule her Deed holds");

  // the writer's side: a when only goes to a Deed that can hold it
  P.hid(OLDIE, "deedHi", { ver: "0.34.0" }); P.hid(PEER, "deedHi", { ver: "0.35.0" });
  const dr = D.newDraft();
  ok(D.putDraft(dr.id, { title: "Evenings", clauses: [K("speech.banned", { words: ["no"] })], cond: { from: 20 * 60, to: 6 * 60 } }) === "" && D.dealOf(dr.id).cond.from === 1200, "a draft with a when");
  const w1 = D.offer(dr.id, OLDIE);
  ok(/too old/.test(w1) && D.dealOf(dr.id).st === "draft", "to a 0.34 Deed: refused, it stays a draft (" + w1.slice(0, 40) + "…)");
  P.sent.length = 0;
  ok(D.offer(dr.id, PEER) === "" && (P.to(PEER, "deedOffer").pop() || { c: {} }).c.cond.from === 1200, "to a 0.35 Deed: it goes, with its when");
  const dn = D.newDraft();
  D.putDraft(dn.id, { title: "Plain", clauses: [K("speech.banned", { words: ["no"] })] });
  ok(D.offer(dn.id, OLDIE) === "", "a Deed without a when still goes to an older Deed");

  out(fails ? "FAIL (" + fails + ")" : "ALL OK"); process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", (e && e.stack) || e); process.exit(1); });
