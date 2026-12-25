// THE FARMHAND'S DEED, STAGE 3, BATCH 1 (Dec 24): the Rule book's workings and its speech rules. Rules on and off,
// enforced (your message stays in your box and doesn't go) or only logged (it goes, the break's written down); OOC,
// beeps and the safeword never touched; when a rule holds (rooms, names, who's there, time of day, an end date); your
// limits; who may set your rules (your say-so, hardcore's keyholders, givin' your say away, the safeword givin' it
// back); a Deed in the room readin' and changin' yours; the Rule book's screens.
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, LAYNIE = 221397, ME = 600, OWNER = 700, LOVER = 701, WHITE = 702, FRIEND = 703, BLACK = 704, STRANGER = 705, PEER = 706, KEYH = 709;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64");

function page(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body><textarea id=\"InputChat\"></textarea></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], shown = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: o.ext || {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [WHITE], FriendList: [FRIEND], BlackList: [BLACK], IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(WHITE, "Whit"), C(FRIEND, "Fren"), C(BLACK, "Blackie"), C(STRANGER, "Stranger"),
    C(PEER, "Peer"), C(KEYH, "Keys"), C(LAYNIE, "Laynie"), C(BOT, "Farm Girl")];
  w.ChatRoomData = { Name: "Hana's Barn", Private: false, Visibility: ["All"] };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  const beeps = [];
  w.ChatRoomMessage = function (d) { shown.push(d); }; w.ServerAccountBeep = function (d) { beeps.push(d); };
  w.ServerSendBeepMessage = function (t, m) { sent.push(["Beep", { t, m }]); };
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.InformationSheetMenuButton = (id, onClick) => { const b = w.document.createElement("button"); b.id = id; b.addEventListener("click", onClick); return b; };
  w.confirm = () => true;
  // the game's send path, cut down (ChatRoom.js): your box, then chat, whisper or emote, each built by ChatRoomGenerateChatRoomChatMessage
  w.ChatRoomTargetMemberNumber = -1;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendEmote = function (msg) { const d = w.ChatRoomGenerateChatRoomChatMessage("Emote", msg.replace(/^\*/, "")); w.ServerSend("ChatRoomChat", d); };
  w.ChatRoomSendWhisper = function (t, msg) { const d = w.ChatRoomGenerateChatRoomChatMessage("Whisper", msg); d.Target = t; w.ServerSend("ChatRoomChat", d); d.Sender = ME; w.ChatRoomMessage(d); return true; };
  w.ChatRoomSendChatMessage = function (msg) { w.ServerSend("ChatRoomChat", w.ChatRoomGenerateChatRoomChatMessage("Chat", msg)); return true; };
  w.ChatRoomSendChat = function () {
    const box = w.document.getElementById("InputChat"), msg = box.value.trim();
    if (!msg) return;
    if (msg.startsWith("*")) w.ChatRoomSendEmote(msg);
    else if (w.ChatRoomTargetMemberNumber >= 0) w.ChatRoomSendWhisper(w.ChatRoomTargetMemberNumber, msg);
    else w.ChatRoomSendChatMessage(msg);
    box.value = "";
  };
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const last = (mn, type) => { const l = to(mn, type); return l[l.length - 1]; };
  const root = () => { const h = w.document.getElementById("farmhand-deed"); return h ? h.shadowRoot : null; };
  const text = () => { const r = root(); return r ? r.textContent : ""; };
  // type in your box and press Enter (whisperin' to somebody, or not); what went out
  const say = (msg, whisper) => {
    w.ChatRoomTargetMemberNumber = whisper || -1;
    const before = sent.length, box = w.document.getElementById("InputChat");
    box.value = msg; w.ChatRoomSendChat();
    w.ChatRoomTargetMemberNumber = -1;
    const went = sent.slice(before).filter(([e, d]) => e === "ChatRoomChat" && d.Content !== "FarmhandMsg").map(([, d]) => d);
    return { went: went.length > 0, text: went.length ? went[0].Content : null, box: box.value };
  };
  const beep = (t, m) => { const before = sent.length; w.ServerSendBeepMessage(t, m); return sent.slice(before).some(([e]) => e === "Beep"); };
  return { w, sent, local, shown, beeps, beep, hid, to, last, root, text, say, D: () => w.__deed };
}

(async () => {
  const p = page(); await wait(1300);
  const D = p.D();
  p.w.ServerInfo({ Time: Date.now() });
  const kinds = () => D.st().ledger.map((e) => e.k);

  // ---- the Rule book starts empty, and never has the lines that never move
  ok(Object.keys(D.st().rules).length === 0 && !D.holds("speech.banned"), "a new Deed has no rules on");
  ok(p.say("hello there").text === "hello there", "with no rules on, you talk as you like");

  // ---- forbidden words, enforced
  ok(D.setRule(ME, "speech.banned", { on: true, set: { words: ["no", "stop it"] } }) === null && D.holds("speech.banned") && D.enforced("speech.banned"), "you put a rule on yourself: enforced and logged unless you say otherwise");
  ok(kinds().includes("rule"), "and it's in your Ledger");
  p.local.length = 0;
  let r = p.say("no, I won't");
  ok(!r.went && r.box === "no, I won't", "enforced: the message doesn't go, and stays in your box to fix");
  ok(p.local.some((h) => /stops that/.test(h) && /\u201cno\u201d/.test(h)), "and you're told why");
  ok(kinds().includes("broke"), "the break's written in your Ledger");
  ok(p.say("please don't STOP IT").went === false, "a forbidden phrase too, any case");
  ok(p.say("nobody knows").went, "only the whole word: nobody's fine");
  ok(p.say("(no, OOC is always yours)").went && p.say("yes Miss (no really)").went, "OOC is never checked: in brackets you say what you like");
  ok(p.say("*shakes her head no").went, "emotes aren't checked unless the rule says so");
  D.setRule(ME, "speech.banned", { set: { emotes: true } });
  ok(!p.say("*shakes her head no").went, "and then they are");
  D.setRule(ME, "speech.banned", { enforce: false });
  D._resetRules(); const n = D.st().ledger.length;
  ok(p.say("no").went && D.st().ledger.length === n + 1 && D.st().ledger[D.st().ledger.length - 1].k === "broke", "only logged: it goes, and the break's written down");
  p.say("no"); p.say("no");
  ok(D.st().ledger.length === n + 1 && D.st().breaks["speech.banned"].length >= 3, "once a minute in the Ledger, every break still counted");
  D.setRule(ME, "speech.banned", { log: false });
  ok(p.say("no").went, "neither enforced nor logged: it's only there for show");
  D.setRule(ME, "speech.banned", { on: false });
  ok(!D.holds("speech.banned") && p.say("no").went, "off again");

  // ---- retype it
  D.setRule(ME, "speech.must", { on: true, set: { words: ["Miss"] } });
  ok(!p.say("yes").went && p.say("yes Miss").went, "words you must say: one of them in every message");
  ok(p.say("(brb)").went, "a message that's only OOC always goes");
  D.setRule(ME, "speech.retype", { on: true });
  r = p.say("yes");
  ok(!r.went && r.box === "", "\u201cRetype it\u201d: a stopped message is wiped from your box");
  D.setRule(ME, "speech.retype", { on: false }); D.setRule(ME, "speech.must", { on: false });

  // ---- the other checks
  D.setRule(ME, "speech.doll", { on: true, set: { words: 3, len: 5 } });
  ok(p.say("dolly is good").went && !p.say("dolly is very good").went && !p.say("dolly wonderful").went, "doll talk: few words, short ones");
  D.setRule(ME, "speech.doll", { on: false });
  D.setRule(ME, "speech.least", { on: true, set: { words: 3 } });
  ok(!p.say("yes").went && p.say("yes I will").went, "say at least: no one-word answers");
  D.setRule(ME, "speech.least", { on: false });
  D.setRule(ME, "speech.phrases", { on: true });
  ok(p.say("Yes Miss.").went && p.say("thank you miss").went && !p.say("Yes Miss, gladly").went, "only set phrases (any case, any stops)");
  D.setRule(ME, "speech.phrases", { on: false });
  D.setRule(ME, "speech.sounds", { on: true, set: { sounds: ["moo", "mm"] } });
  ok(p.say("Moooo! moo mmmm").went && !p.say("moo hello").went, "only sounds, stretched as long as you like");
  D.setRule(ME, "speech.sounds", { on: false });
  D.setRule(ME, "speech.shout", { on: true });
  ok(p.say("HELLO EVERYONE").text === "hello everyone" && p.say("OK").text === "OK", "no shoutin': ALL CAPS comes out quiet (short words left)");
  D.setRule(ME, "speech.shout", { enforce: false });
  ok(p.say("HELLO EVERYONE").text === "HELLO EVERYONE", "only logged, it goes as it was");
  D.setRule(ME, "speech.shout", { on: false });

  // ---- out loud, emotes, whispers
  D.setRule(ME, "speech.talk", { on: true });
  ok(!p.say("hello").went && p.say("hello", OWNER).went && p.say("*waves").went && p.say("(OOC: brb)").went, "no speakin' out loud: whispers, emotes and OOC still go");
  D.setRule(ME, "speech.talk", { set: { mode: "limit", per: 2 } });
  ok(p.say("one").went && p.say("two").went && !p.say("three").went, "only now and then: so many a minute");
  D.setRule(ME, "speech.talk", { on: false }); D._resetSpeech();
  D.setRule(ME, "speech.emote", { on: true });
  ok(!p.say("*kneels").went && p.say("I kneel").went, "no emotes");
  D.setRule(ME, "speech.emote", { on: false });
  D.setRule(ME, "speech.whisper", { on: true, set: { rank: "owner", members: [FRIEND] } });
  p.shown.length = 0;
  ok(p.say("hi Miss", OWNER).went && p.say("hey", FRIEND).went, "whisperin': to your owner, and to those named");
  r = p.say("psst", STRANGER);
  ok(!r.went && !p.shown.some((d) => d.Type === "Whisper" && d.Content === "psst") && r.box === "psst", "not to a stranger: it doesn't go, isn't shown to you as sent, and stays in your box");
  ok(p.say("(sorry, can't whisper you)", STRANGER).went, "an OOC whisper always goes");
  D.setRule(ME, "speech.whisper", { on: false });
  D.setRule(ME, "speech.title", { on: true, set: { titles: [[String(OWNER), "Mistress"], ["junk", "x"]] } });
  ok(!p.say("yes", OWNER).went && p.say("yes Mistress", OWNER).went, "titles: whisperin' to them, the title comes with it");
  ok(D.ruleState("speech.title").set.titles.length === 1, "(a title that isn't for a member number is dropped)");
  D.setRule(ME, "speech.title", { on: false });
  D.setRule(ME, "speech.hear", { on: true, set: { rank: "lover" } });
  p.shown.length = 0;
  p.w.ChatRoomMessage({ Type: "Whisper", Sender: STRANGER, Content: "come here" });
  p.w.ChatRoomMessage({ Type: "Whisper", Sender: STRANGER, Content: "(OOC: you ok?)" });
  p.w.ChatRoomMessage({ Type: "Whisper", Sender: LOVER, Content: "hi love" });
  p.w.ChatRoomMessage({ Type: "Chat", Sender: STRANGER, Content: "hello room" });
  ok(p.shown.map((d) => d.Content).join("|") === "(OOC: you ok?)|hi love|hello room", "whispers to you: kept from you from below who you hear, never an OOC one, never the room");
  D.setRule(ME, "speech.hear", { on: false });

  // ---- the changes
  D.setRule(ME, "speech.swap", { on: true, set: { pairs: [["I", "this one"], ["me", "this one"]] } });
  ok(p.say("I want me (I mean it)").text === "this one want this one (I mean it)", "swapped words, OOC left as it is");
  D.setRule(ME, "speech.swap", { on: false });
  D.setRule(ME, "speech.animal", { on: true, set: { animal: "cow", share: 100 } });
  r = p.say("please let me out (OOC fine)");
  ok(r.went && /\(OOC fine\)$/.test(r.text) && !/please|out/.test(r.text.replace("(OOC fine)", "")) && /moo|mrrrm/i.test(r.text), "speak like your animal: all of it noises, OOC kept");
  D.setRule(ME, "speech.animal", { on: false });
  p.w.SpeechTransformGagGarble = (t, n) => "mmph(" + n + ")";
  D.setRule(ME, "speech.garble", { on: true, set: { level: 7 } });
  ok(p.say("hello").text === "mmph(7)" && p.say("*waves").text === "waves", "garbled speech, by the game's own gag garble; emotes left alone");
  D.setRule(ME, "speech.garble", { on: false });
  D.setRule(ME, "speech.falter", { on: true, set: { how: "4" } });
  ok(p.say("please please please please").text !== "please please please please", "falterin' speech");
  D.setRule(ME, "speech.falter", { on: false });

  // ---- when it holds
  D.setRule(ME, "speech.banned", { on: true, enforce: true, log: true, set: { words: ["no"], emotes: false }, own: true, cond: { rooms: "private" } });
  ok(!D.holds("speech.banned") && p.say("no").went, "its own \u201cwhen\u201d: only in private rooms, and this one's public");
  p.w.ChatRoomData = { Name: "Hana's Barn", Private: true };
  ok(D.holds("speech.banned") && !p.say("no").went, "in a private room it holds");
  D.setRule(ME, "speech.banned", { cond: { names: ["barn"], namesIn: false } });
  ok(!D.holds("speech.banned"), "never in rooms named \u201cbarn\u201d");
  D.setRule(ME, "speech.banned", { cond: { who: "owner", whoHere: true } });
  ok(D.holds("speech.banned"), "while your owner's in the room");
  const keep = p.w.ChatRoomCharacter;
  p.w.ChatRoomCharacter = keep.filter((c) => c.MemberNumber !== OWNER);
  ok(!D.holds("speech.banned"), "not when she's gone");
  p.w.ChatRoomCharacter = keep;
  D.setRule(ME, "speech.banned", { cond: { members: [PEER], membersHere: false } });
  ok(!D.holds("speech.banned"), "while none of these people is there");
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  D.setRule(ME, "speech.banned", { cond: { from: (nowMin + 60) % 1440, to: (nowMin + 120) % 1440 } });
  ok(!D.holds("speech.banned"), "only at a time of day that isn't now");
  D.setRule(ME, "speech.banned", { cond: { from: (nowMin + 1439) % 1440, to: (nowMin + 60) % 1440 } });
  ok(D.holds("speech.banned"), "and holds at a time that is (even round midnight)");
  D.setRule(ME, "speech.banned", { cond: { until: D.now() - 1000 } });
  ok(!D.holds("speech.banned"), "past its end date it doesn't hold");
  p.local.length = 0;
  D.tickRules();
  ok(!D.ruleState("speech.banned").on && p.local.some((h) => /came off: its time was up/.test(h)), "and the half-minute tick takes it off, and tells you");
  D.setRule(ME, "speech.banned", { on: true });
  D.setRule(ME, "speech.banned", { own: false, cond: {} });
  ok(D.setBookCond(ME, { who: "owner", whoHere: true }) === null && D.holds("speech.banned"), "the Rule book's own \u201cwhen\u201d, that every rule follows");
  p.w.ChatRoomCharacter = keep.filter((c) => c.MemberNumber !== OWNER);
  ok(!D.holds("speech.banned"), "so with your owner gone, the rule's quiet");
  p.w.ChatRoomCharacter = keep;
  D.setBookCond(ME, {});
  p.w.ChatRoomData = { Name: "Hana's Barn", Private: false, Visibility: ["All"] };

  // ---- your limits
  ok(D.setLimit("speech.banned", "never") === null && !D.holds("speech.banned") && !D.ruleState("speech.banned").on, "a limit of \u201cnever\u201d takes it off");
  ok(D.setRule(ME, "speech.banned", { on: true }) === "never" && D.setRule(OWNER, "speech.banned", { on: true }) === "never", "and nobody can put it on you");
  D.setLimit("speech.banned", "limited");
  ok(D.setRule(OWNER, "speech.banned", { on: true }) === null, "limited: those with the say-so for limited rules may (your owner, by default)");
  D.setRule(ME, "speech.banned", { on: false });
  D.setSay(ME, "rules", "key");
  ok(D.addKey(KEYH).ok, "a keyholder added");
  ok(D.setRule(KEYH, "speech.doll", { on: true }) === null && D.setRule(KEYH, "speech.banned", { on: true }) === "limited", "your keyholders may set your rules, but not the limited ones");
  ok(D.setRule(STRANGER, "speech.doll", { on: false }) === "nosay" && D.setRule(BLACK, "speech.doll", { on: false }) === "nosay", "nobody else may");
  D.setRule(ME, "speech.doll", { on: false });
  D.setLimit("speech.banned", "open");

  // ---- by message: a Deed in the room
  p.sent.length = 0; p.local.length = 0;
  p.hid(OWNER, "deedRuleSet", { id: "speech.must", patch: { on: true, set: { words: ["Mistress"] } } });
  ok(D.holds("speech.must") && D.ruleState("speech.must").by === OWNER, "your owner's Deed puts a rule on you");
  ok(p.local.some((h) => /Mistress \(700\) put \u201cWords you must say\u201d on you/.test(h)), "you're told who and what");
  ok(D.st().ledger.some((e) => e.k === "rule" && e.by === OWNER), "and it's kept in your Ledger");
  const back = p.last(OWNER, "deedRules");
  ok(back && back.may === true && back.rules["speech.must"].on === true, "her Deed's told how your Rule book stands now");
  p.hid(STRANGER, "deedRuleSet", { id: "speech.must", patch: { on: false } });
  ok(D.holds("speech.must") && p.last(STRANGER, "deedRulesNo").why === "nosay", "a stranger's Deed can't");
  p.hid(BLACK, "deedRulesAsk", {});
  ok(p.last(BLACK, "deedRulesNo").why === "view" && !p.last(BLACK, "deedRules"), "your blacklist doesn't even see it");
  p.hid(WHITE, "deedRulesAsk", {});
  ok(p.last(WHITE, "deedRules") && p.last(WHITE, "deedRules").may === false, "your whitelist sees it, and is told they can't change it");
  p.hid(OWNER, "deedRuleSet", { id: "speech.nonsense", patch: { on: true } });
  ok(p.last(OWNER, "deedRulesNo").why === "nosuch", "a rule that doesn't exist: refused");
  for (let i = 0; i < 35; i++) p.hid(OWNER, "deedRuleSet", { id: "speech.must", patch: { on: true } });
  ok(p.last(OWNER, "deedRulesNo").why === "slow", "thirty changes a minute at most");
  D._resetRules();
  p.hid(OWNER, "deedRuleSet", { id: "speech.must", patch: { on: false } });
  ok(!D.holds("speech.must"), "she takes it off again");

  // ---- givin' your say away, the safeword, hardcore
  D.setSay(ME, "rules", "owner");
  ok(D.putPreset("property") && D.setRule(ME, "speech.doll", { on: true }) === "yours", "the Property preset: you can't set your own rules");
  ok(D.setRule(OWNER, "speech.doll", { on: true }) === null, "your owner still can");
  p.w.ChatRoomSafewordRevert();
  ok(!D.holds("speech.doll") && D.setRule(ME, "speech.doll", { on: true }) === null, "your safeword gives your say back, and (outside hardcore) takes every rule off you");
  D.setRule(ME, "speech.doll", { on: false });
  ok(D.lock(3).ok, "locked in");
  ok(D.setRule(ME, "speech.doll", { on: true }) === "locked" && D.setLimit("speech.doll", "never") === "locked", "hardcore: not your rules, and your limits are frozen");
  ok(D.setRule(KEYH, "speech.doll", { on: true }) === null && D.holds("speech.doll"), "your keyholders hold your Rule book");
  D.unlock(OWNER, "test");
  D.setRule(ME, "speech.doll", { on: false });

  // ---- No OOC, and beeps: there for those who want them; your owner, keyholders and the farm always reached; the safeword lifts them
  D.setRule(ME, "speech.ooc", { on: true });
  ok(!p.say("(brb)").went && !p.say("yes Miss (I mean it)").went && p.say("yes Miss").went, "No OOC: nothin' in brackets, not even a message that's only OOC");
  ok(p.say("(help, I need a break)", OWNER).went && p.say("(please)", KEYH).went && p.say("(farm, help)", BOT).went && p.say("(help)", LAYNIE).went, "but your owner, keyholders and the farm can always be whispered OOC");
  p.shown.length = 0;
  r = p.say("(psst)", STRANGER);
  ok(!r.went && !p.shown.some((d) => d.Content === "(psst)"), "a stranger can't");
  D.setRule(ME, "speech.ooc", { set: { when: "gagged" } });
  p.w.Player.CanTalk = () => true;
  ok(p.say("(brb)").went, "only while gagged: ungagged, OOC goes");
  p.w.Player.CanTalk = () => false;
  ok(!p.say("(brb)").went, "gagged, it doesn't");
  delete p.w.Player.CanTalk;
  D.setRule(ME, "speech.ooc", { on: false });
  D.setRule(ME, "speech.whisper", { on: true, set: { rank: "owner", members: [] } });
  ok(p.say("yes", KEYH).went && p.say("yes", BOT).went && !p.say("yes", LOVER).went, "whisperin' to your owner only: your keyholders and the farm still can be");
  D.setRule(ME, "speech.whisper", { on: false });
  D.setRule(ME, "speech.beepOut", { on: true });
  ok(!p.beep(STRANGER, "hi") && !p.beep(LOVER, "") && p.beep(OWNER, "hi") && p.beep(KEYH, "hi") && p.beep(LAYNIE, "help") && p.beep(BOT, "help"), "beeps you send: none, but always to your owner, keyholders and the farm");
  D.setRule(ME, "speech.beepOut", { set: { mode: "plain" } });
  ok(p.beep(STRANGER, "") && !p.beep(STRANGER, "come get me"), "or beeps with no words in them");
  D.setRule(ME, "speech.beepOut", { on: false });
  D.setRule(ME, "speech.beepIn", { on: true });
  p.beeps.length = 0; p.sent.length = 0;
  p.w.ServerAccountBeep({ MemberNumber: STRANGER, BeepType: "", Message: "hey" });
  p.w.ServerAccountBeep({ MemberNumber: STRANGER, BeepType: "", Message: "hey again" });
  p.w.ServerAccountBeep({ MemberNumber: OWNER, BeepType: "", Message: "hi pet" });
  p.w.ServerAccountBeep({ MemberNumber: KEYH, BeepType: "", Message: "check in" });
  p.w.ServerAccountBeep({ MemberNumber: LAYNIE, BeepType: "", Message: "farm here" });
  p.w.ServerAccountBeep({ MemberNumber: STRANGER, BeepType: "Leash", Message: "" });
  ok(p.beeps.map((b) => b.Message).join("|") === "hi pet|check in|farm here|", "beeps to you: kept from you from below, never your owner's, keyholders' or the farm's, never a leash");
  const tells = p.sent.filter(([e, d]) => e === "AccountBeep" && d.MemberNumber === STRANGER);
  ok(tells.length === 1 && /didn't reach me/.test(tells[0][1].Message), "they're told once that it didn't reach you");
  ok(D.lock(3).ok && D.setRule(KEYH, "speech.ooc", { on: true }) === null && D.setRule(KEYH, "speech.doll", { on: true }) === null, "hardcore: a keyholder puts No OOC and doll talk on you");
  p.local.length = 0;
  p.w.ChatRoomSafewordRevert();
  ok(!D.holds("speech.ooc") && !D.holds("speech.beepIn") && D.holds("speech.doll") && p.local.some((h) => /you may talk again/.test(h)), "your safeword, even in hardcore, lifts the rules that keep you from talkin' (the rest stay)");
  D.unlock(OWNER, "test");
  D.setRule(ME, "speech.ooc", { on: true });
  p.w.ChatRoomSafewordRevert();
  ok(!D.holds("speech.ooc") && !D.holds("speech.doll"), "outside hardcore, your safeword lifts every rule");

  // ---- their Rule book, from yours
  p.hid(PEER, "deedRules", { name: "Peer", rules: { "speech.doll": { on: true } }, limits: {}, book: {}, may: true });
  ok(!D.theirRules(PEER), "an answer you didn't ask for is ignored");
  D.askRules(PEER);
  ok(p.last(PEER, "deedRulesAsk"), "you ask to see theirs");
  p.hid(PEER, "deedRules", { name: "Peer", rules: { "speech.doll": { on: true, set: { words: 999 } }, "evil.rule": { on: true } }, limits: { "speech.banned": "never" }, book: { rooms: "private" }, may: true, limited: false });
  const T = D.theirRules(PEER);
  ok(T && T.rules["speech.doll"].on && T.rules["speech.doll"].set.words === 30 && !T.rules["evil.rule"] && T.limits["speech.banned"] === "never" && T.book.rooms === "private", "their answer, checked: only real rules, settings in bounds");
  D.askRuleSet(PEER, "speech.doll", { on: false });
  ok(p.last(PEER, "deedRuleSet") && p.last(PEER, "deedRuleSet").patch.on === false, "and you change one, where they let you");

  // ---- kept, and a bad save
  D.setRule(ME, "speech.doll", { on: true, set: { words: 4 } });
  const saved = p.w.Player.ExtensionSettings.FarmhandDeed;
  const q = page({ ext: { FarmhandDeed: saved } }); await wait(1300);
  ok(q.D().holds("speech.doll") && q.D().ruleState("speech.doll").set.words === 4, "your rules are kept on your account");
  const bad = page({ ext: { FarmhandDeed: b64({ v: 1, rules: { "speech.doll": { on: true, set: { words: -5, len: "x" }, cond: { rooms: "<p>", members: ["x", 5], from: 9999 } }, "no.such": { on: true }, "<x>": {} }, limits: { "speech.banned": "never", "speech.must": "maybe" } }) } }); await wait(1300);
  const BD = bad.D();
  ok(BD.ruleState("speech.doll").set.words === 1 && BD.ruleState("speech.doll").set.len === 6 && BD.ruleState("speech.doll").cond.rooms === "any" && BD.ruleState("speech.doll").cond.from === -1, "a save with nonsense in it: settings put in bounds");
  ok(!("no.such" in BD.st().rules) && !("<x>" in BD.st().rules) && BD.st().limits["speech.banned"] === "never" && !("speech.must" in BD.st().limits), "unknown rules and limits dropped");

  // ---- the screens
  D.open("rules");
  await wait(60);
  ok(/Your Rule book/.test(p.text()) && /Speech/.test(p.text()) && /Forbidden words/.test(p.text()) && /never the Rule book's to take/.test(p.text()), "/deed rules: your Rule book, speech open");
  const R = p.root();
  [...R.querySelectorAll("li")].find((li) => /Say at least/.test(li.textContent)).click();
  await wait(60);
  ok(/Say at least/.test(p.text()) && /Your limit/.test(p.text()) && /When it holds/.test(p.text()), "a rule's own page: on, its settings, when it holds, your limit");
  const tick = [...R.querySelectorAll("label.tick")].find((l) => /\bOn\b/.test(l.textContent)).querySelector("input");
  tick.checked = true; tick.dispatchEvent(new p.w.Event("change", { bubbles: true }));
  await wait(60);
  ok(!D.holds("speech.least"), "nothin' changes till you save");
  [...R.querySelectorAll("button")].find((b) => b.textContent === "Save").click();
  await wait(60);
  ok(D.holds("speech.least") && /Saved/.test(p.text()), "saved: it's on");
  const lim = R.querySelector("select[aria-label='Your limit']");
  lim.value = "never"; lim.dispatchEvent(new p.w.Event("change", { bubbles: true }));
  await wait(60);
  ok(!D.holds("speech.least") && /never/.test(p.text()), "your limit, set from its page");
  D.setLimit("speech.least", "open");
  D.closeWindow();

  ok(p.local.length > 0 && p.local.every((h) => { const d = p.w.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
