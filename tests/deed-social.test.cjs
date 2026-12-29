// THE FARMHAND'S DEED, STAGE 3, BATCH 4 (Dec 24): the social rules and the game's settings, held. Greetings,
// farewells, hello to the club, listen to my voice; friends, blacklist, whitelist, friends hidden while blind;
// nickname and profile held (yours put back); emoticon; who may leash; owner, lovers and subs; activities, difficulty,
// maids, club slave work, GGTS, names and icons; time kept, money watched; the 20 pinned settings (never the game's
// safeword); hands off your own Rule book.
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, FRIEND = 703, STRANGER = 705, KEYH = 709, BOT = 260239;

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body><textarea id='InputChat'></textarea></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], queued = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", Nickname: "", Description: "my own words", Money: 100, ID: 0, ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [], FriendList: [FRIEND], BlackList: [], GhostList: [], IsPlayer: () => true, Appearance: [], _blind: 0, _bound: false,
    AllowedInteractions: 3,
    ArousalSettings: { Active: "Hybrid", AffectStutter: "All", DisableAdvancedVibes: false },
    GameplaySettings: { OfflineLockedRestrained: false, SensDepChatLog: "Normal", DisableAutoRemoveLogin: false, EnableSafeword: true },
    OnlineSharedSettings: { DisablePickingLocksOnSelf: false, AllowFullWardrobeAccess: true, BlockBodyCosplay: false, AllowPlayerLeashing: true, LockTimerLimit: "LockTimerLimitDefault" },
    OnlineSettings: { EnableAfkTimer: true },
    ImmersionSettings: { BlindAdjacent: false, ChatRoomMuffle: false, ReturnToChatRoom: true, StimulationEvents: true, AllowTints: true },
    GraphicsSettings: { AllowBlur: true, InvertRoom: true },
    GetBlindLevel() { return this._blind; }, GetDifficulty() { return 1; }, IsRestrained() { return this._bound; }, CanTalk() { return true; }, IsBlind() { return this._blind > 0; } };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, ID: mn, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(FRIEND, "Fren"), C(KEYH, "Keys")];
  w.ChatRoomData = { Name: "Barn", Admin: [] };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ServerAccountUpdate = { QueueData: (d, force) => queued.push([Object.keys(d).join(","), JSON.parse(JSON.stringify(d)), !!force]) };
  w.ServerCharacterNicknameRegex = /^[\p{L}\p{Nd}\p{Z}'\-]{1,20}$/u;
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {}; w.ServerSendBeepMessage = function () {};
  w.ChatRoomSync = function (d) { w.ChatRoomData = { Name: d.Name, Admin: [] }; };
  w.ChatRoomSyncMemberLeave = function () {};
  w.ChatRoomAddCharacterToChatRoom = function (c) { w.ChatRoomCharacter.push(c); };
  w.ChatRoomAttemptLeave = function () { w.__left = (w.__left || 0) + 1; };
  w.ChatRoomCanLeave = function () { return true; };
  w.ChatRoomListUpdate = function (list, adding, mn) { if (adding) list.push(mn); else list.splice(list.indexOf(mn), 1); };
  w.FriendListLoadFriendList = function () {
    w.document.body.insertAdjacentHTML("beforeend", "<div class='friend-list-row' id='r1'><span class='MemberName'>Fren</span><span class='MemberNumber'>703</span><button>Beep</button></div>"
      + "<div class='friend-list-row' id='r2'><span class='MemberName'>Keys</span><span class='MemberNumber'>709</span><button>Beep</button></div>");
  };
  w.DialogSelfMenuMapping = { Expression: { _ClickButton: function () { w.__emo = (w.__emo || 0) + 1; } } };
  w.ChatRoomCanBeLeashedBy = function () { return true; };
  w.ChatRoomOwnershipOption = ""; w.ChatRoomLovershipOption = "";
  w.ChatRoomOwnershipOptionIs = function (o) { return o === w.ChatRoomOwnershipOption; };
  w.ChatRoomLovershipOptionIs = function (o) { return o === w.ChatRoomLovershipOption; };
  w.ChatRoomSendOwnershipRequest = function (r) { w.__own = r; };
  w.ChatRoomSendLovershipRequest = function (r) { w.__love = r; };
  for (const f of ["ManagementCanBeReleasedOnline", "ManagementCanBreakTrialOnline", "ManagementCannotBeReleasedOnline", "ManagementCanBeReleased", "ManagementCannotBeReleased",
    "ManagementCanBreakDatingLoverOnline", "ManagementCanBreakUpLoverOnline"]) w[f] = function () { return true; };
  w.ManagementCannotBeReleasedExtreme = function () { return false; };
  w.DialogMenuButton = [];
  w.DialogMenuButtonBuild = function () { w.DialogMenuButton = ["Activity", "Remove", "Use"]; };
  w.PreferenceDifficultyLevel = null;
  w.PreferenceSubscreenDifficultyConfirm = function () { w.__diff = (w.__diff || 0) + 1; };
  w.CurrentTime = 1000;
  w.LogValue = function () { return null; };
  w.MainHallMaidsDisabledBegForMore = function () { return true; };
  w.ManagementCanBeClubSlave = function () { return true; };
  w.MouseIn = function () { return true; };
  w.AsylumGGTSClick = function () { w.__ggts = (w.__ggts || 0) + 1; };
  w.ChatRoomHideIconState = 0;
  w.ChatRoomCharacterViewDraw = function () { w.__drawnAt = w.ChatRoomHideIconState; };
  w.InventoryGet = function () { return w.__emote || null; };
  w.CharacterLoadCanvas = function () { w.__canvas = w.__emote && w.__emote.Property.Expression; w.__loads = (w.__loads || 0) + 1; };
  w.eval(deedSrc);
  return { w, sent, local, queued, D: () => w.__deed };
}

(async () => {
  const p = page(); await wait(1300);
  const D = p.D(), P = p.w.Player, W = p.w;
  W.ServerInfo({ Time: Date.now() });
  ok(D.addKey(KEYH).ok, "a keyholder");
  const chats = () => p.sent.filter(([e, d]) => e === "ChatRoomChat" && (d.Type === "Chat" || d.Type === "Emote" || d.Type === "Whisper" || d.Type === "Action"));
  const say = (type, text) => { const d = W.ChatRoomGenerateChatRoomChatMessage(type, text); W.ServerSend("ChatRoomChat", d); };

  // ---- hello to the club (once, as the Deed starts)
  D.setRule(ME, "social.hello", { on: true, set: { members: [OWNER, KEYH], words: "I'm here" } });
  p.sent.length = 0; D.socialTick();
  const beeps = p.sent.filter(([e]) => e === "AccountBeep");
  ok(beeps.length === 2 && beeps[0][1].MemberNumber === OWNER && beeps[0][1].Message === "I'm here", "hello to the club: a beep to each, as you come in");
  D.socialTick();
  ok(p.sent.filter(([e]) => e === "AccountBeep").length === 2, "and only once");
  D.setRule(ME, "social.hello", { on: false });

  // ---- greet the room
  D.setRule(ME, "social.greet", { on: true, set: { words: "Good evenin', all.", how: "said" } });
  p.sent.length = 0; W.ChatRoomSync({ Name: "Den" });
  await wait(1700);
  ok(chats().some(([, d]) => d.Type === "Chat" && d.Content === "Good evenin', all."), "greet the room: said for you as you come in");
  p.sent.length = 0; W.ChatRoomSync({ Name: "Den" }); await wait(1700);
  ok(chats().length === 0, "not again for the same room (a reconnect)");
  // (Dec 28, seen live: droppin' and comin' back every minute, the room was greeted every minute)
  W.sessionStorage.setItem("deedGreeted", JSON.stringify({ room: "Pasture", at: Date.now() - 60000 }));
  p.sent.length = 0; W.ChatRoomSync({ Name: "Pasture" }); await wait(1700);
  ok(chats().length === 0, "...nor after the page reloads, when it greeted that room a minute ago");
  W.sessionStorage.setItem("deedGreeted", JSON.stringify({ room: "Meadow", at: Date.now() - 11 * 60000 }));
  p.sent.length = 0; W.ChatRoomSync({ Name: "Meadow" }); await wait(1700);
  ok(chats().some(([, d]) => d.Content === "Good evenin', all."), "...but greeted again after ten minutes away");
  D.setRule(ME, "social.greet", { set: { how: "first" } });
  W.ChatRoomSync({ Name: "Hayloft" });
  ok(W.document.getElementById("InputChat").value === "Good evenin', all.", "sayin' it first: it's put in your chat box");
  p.sent.length = 0;
  say("Chat", "moo"); say("Whisper", "psst");
  ok(chats().length === 1 && chats()[0][1].Type === "Whisper", "nothin' else said out loud before it (whispers still go)");
  say("Emote", "waves");
  ok(chats().length === 2, "emotes go, unless it says");
  say("Chat", "good evenin all");
  say("Chat", "moo");
  ok(chats().filter(([, d]) => d.Type === "Chat").map(([, d]) => d.Content).join("|") === "good evenin all|moo", "the greetin' goes, then anythin'");
  D.setRule(ME, "social.greet", { on: false });

  // ---- greet newcomers
  D.setRule(ME, "social.welcome", { on: true, set: { words: "Welcome, {name}.", rank: "" } });
  await wait(3100);   // past the room's own comin'-in (who's there as you come in isn't greeted)
  p.sent.length = 0;
  W.ChatRoomAddCharacterToChatRoom({ MemberNumber: STRANGER, Name: "Daisy", IsPlayer: () => false });
  await wait(2200);
  const wh = chats().filter(([, d]) => d.Type === "Whisper");
  ok(wh.length === 1 && wh[0][1].Target === STRANGER && wh[0][1].Content === "Welcome, Daisy.", "greet newcomers: a whisper to them, with their name");
  W.ChatRoomSyncMemberLeave({ SourceMemberNumber: STRANGER });
  W.ChatRoomCharacter = W.ChatRoomCharacter.filter((c) => c.MemberNumber !== STRANGER);
  W.ChatRoomAddCharacterToChatRoom({ MemberNumber: STRANGER, Name: "Daisy", IsPlayer: () => false });
  await wait(2200);
  ok(chats().filter(([, d]) => d.Type === "Whisper").length === 1, "back within ten minutes: not again");
  D.setRule(ME, "social.welcome", { set: { rank: "key" } });
  W.ChatRoomAddCharacterToChatRoom({ MemberNumber: 706, Name: "Bea", IsPlayer: () => false });
  await wait(2200);
  ok(chats().filter(([, d]) => d.Type === "Whisper").length === 1, "only those of the place it says");
  D.setRule(ME, "social.welcome", { on: false });

  // ---- farewell
  D.setRule(ME, "social.farewell", { on: true, set: { words: "*curtsies and goes" } });
  p.sent.length = 0; W.__left = 0;
  W.ChatRoomAttemptLeave(); W.ChatRoomAttemptLeave();
  ok(W.__left === 2 && chats().length === 1 && chats()[0][1].Type === "Emote" && chats()[0][1].Content === "curtsies and goes", "farewell: said (here, an emote) as you go, once a room");
  D.setRule(ME, "social.farewell", { on: false });

  // ---- listen to my voice
  D.setRule(ME, "social.voice", { on: true, set: { lines: ["You are a good cow.", "Moo for me."], mins: "2" } });
  p.local.length = 0; D._voiceDue(); D.socialTick();
  ok(p.local.length === 1 && /good cow|Moo for me/.test(p.local[0]) && /italic/.test(p.local[0]), "listen to my voice: one comes to you, only you see it");
  D.socialTick();
  ok(p.local.length === 1, "and not again till it's time");
  D.setRule(ME, "social.voice", { on: false });

  // ---- your lists
  D.setRule(ME, "social.friends", { on: true });
  W.ChatRoomListUpdate(P.FriendList, true, STRANGER); W.ChatRoomListUpdate(P.FriendList, false, FRIEND);
  ok(P.FriendList.join(",") === String(FRIEND), "your friends: none added, none taken off");
  D.setRule(ME, "social.friends", { set: { add: false } });
  W.ChatRoomListUpdate(P.FriendList, true, STRANGER);
  ok(P.FriendList.includes(STRANGER), "addin' let through, if it says");
  D.setRule(ME, "social.friends", { on: false });
  D.setRule(ME, "social.blacklist", { on: true, set: { rank: "key" } });
  W.ChatRoomListUpdate(P.BlackList, true, OWNER); W.ChatRoomListUpdate(P.GhostList, true, KEYH); W.ChatRoomListUpdate(P.BlackList, true, STRANGER);
  ok(P.BlackList.join(",") === String(STRANGER) && P.GhostList.length === 0, "your blacklist: your owner and keyholders can't go on it, or the ghost list; others can");
  D.setRule(ME, "social.blacklist", { on: false });
  D.setRule(ME, "social.whitelist", { on: true, set: { rank: "lover" } });
  W.ChatRoomListUpdate(P.WhiteList, true, STRANGER); W.ChatRoomListUpdate(P.WhiteList, true, LOVER);
  ok(P.WhiteList.join(",") === String(LOVER), "your whitelist: only lovers and up");
  D.setRule(ME, "social.whitelist", { on: false });
  D.setRule(ME, "social.unseen", { on: true, set: { members: [KEYH] } });
  W.FriendListLoadFriendList([]);
  ok(W.document.querySelector("#r1 .MemberNumber").textContent === "703", "friends hidden while blind: you can see, you see them");
  W.document.querySelectorAll(".friend-list-row").forEach((r) => r.remove());
  P._blind = 3; W.FriendListLoadFriendList([]);
  const r1 = W.document.querySelector("#r1"), r2 = W.document.querySelector("#r2");
  ok(r1.querySelector(".MemberNumber").textContent === "######" && r1.querySelector(".MemberName").textContent === "Someone" && r1.querySelector("button").disabled
    && r2.querySelector(".MemberNumber").textContent === "709" && !r2.querySelector("button").disabled, "blind: who's who is hidden and they can't be beeped, but those always seen");
  P._blind = 0;
  D.setRule(ME, "social.unseen", { on: false });

  // ---- nickname and profile
  D.setRule(ME, "social.nickname", { on: true, set: { name: "Bessie" } });
  p.queued.length = 0; D.socialTick();
  ok(P.Nickname === "Bessie" && p.queued.some(([k, d, f]) => k === "Nickname" && d.Nickname === "Bessie" && f), "your nickname: set, and saved to your account");
  P.Nickname = "Hana"; D.socialTick();
  ok(P.Nickname === "Bessie", "changed, it goes back");
  D.setRule(ME, "social.nickname", { set: { name: "B3ss!e<script>" } }); P.Nickname = "Bessie"; D.socialTick();
  ok(P.Nickname === "Bessie", "a nickname the game won't take isn't put on");
  // (Dec 28: "i can not change the name to unit 10 when i'm a drone") a name the farm holds steps aside for the farm's own
  // drone shift, its unit number and nothin' else; a name held by anybody else doesn't
  D.setRule(ME, "social.nickname", { set: { name: "Bessie" } });
  W.FarmhandCompanion = { droneNick: () => "Unit 10" };
  P.Nickname = "Unit 10"; D.socialTick();
  ok(P.Nickname === "Bessie" && W.FarmhandDeed.nameHeld(true) !== "" && W.FarmhandDeed.nameHeld(false) !== "", "a name you or your owner holds: a drone shift's number doesn't take it");
  D.ruleState("social.nickname").by = BOT;
  P.Nickname = "Unit 10"; D.socialTick();
  ok(P.Nickname === "Unit 10" && W.FarmhandDeed.nameHeld(true) === "" && W.FarmhandDeed.nameHeld(false) !== "", "a name the farm holds: the drone shift wears its unit number over it (and only a drone shift)");
  W.FarmhandCompanion = { droneNick: () => "Sir Bessie" }; D.socialTick();
  ok(P.Nickname === "Bessie", "...a name that isn't a unit number never does");
  W.FarmhandCompanion = { droneNick: () => "" }; P.Nickname = "Unit 10"; D.socialTick();
  ok(P.Nickname === "Bessie", "...and the shift over, the farm's name is back");
  delete W.FarmhandCompanion;
  D.setRule(ME, "social.nickname", { on: false }); D.socialTick();
  ok(P.Nickname === "" && D.memo("nick.own") === undefined, "off: yours (none) comes back");
  D.setRule(ME, "social.profile", { on: true, set: { how: "set", text: "Property of the farm." } });
  D.socialTick();
  ok(P.Description === "Property of the farm." && D.memo("profile.own") === "my own words", "your profile: set to this, yours kept");
  D.setRule(ME, "social.profile", { set: { how: "keep" } }); D.socialTick();
  ok(P.Description === "my own words", "or kept as it was");
  P.Description = "changed it"; D.socialTick();
  ok(P.Description === "my own words", "and changed, it goes back");
  D.setRule(ME, "social.profile", { set: { how: "set" } }); D.socialTick();
  D.setRule(ME, "social.profile", { on: false }); D.socialTick();
  ok(P.Description === "my own words", "off: yours comes back");

  // ---- emoticon, leash
  D.setRule(ME, "social.emoticon", { on: true });
  W.__emo = 0;
  W.DialogSelfMenuMapping.Expression._ClickButton({}, P, { Group: "Emoticon", Expression: "Afk" });
  W.DialogSelfMenuMapping.Expression._ClickButton({}, P, { Group: "Eyes", Expression: "Closed" });
  ok(W.__emo === 1, "your emoticon: it stays (your face still moves)");
  D.setRule(ME, "social.emoticon", { on: false });
  D.setRule(ME, "social.leash", { on: true, set: { rank: "owner", members: [FRIEND] } });
  p.sent.length = 0;
  ok(W.ChatRoomCanBeLeashedBy(STRANGER, P) === false && W.ChatRoomCanBeLeashedBy(OWNER, P) === true && W.ChatRoomCanBeLeashedBy(FRIEND, P) === true && W.ChatRoomCanBeLeashedBy(BOT, P) === true,
    "who may leash you: not a stranger; your owner, those named and the farm may");
  ok(chats().some(([, d]) => d.Type === "Action" && /leash slips out of/.test(d.Dictionary[0].Text)), "the room sees the leash slip");
  W.ChatRoomCanBeLeashedBy(STRANGER, P);
  ok(chats().filter(([, d]) => d.Type === "Action").length === 1, "(once a minute, not every tug)");
  D.setRule(ME, "social.leash", { on: false });

  // ---- owner, lovers, subs
  D.setRule(ME, "social.owner", { on: true });
  W.ChatRoomOwnershipOption = "CanStartTrial";
  ok(W.ChatRoomOwnershipOptionIs("CanStartTrial") === false && W.ManagementCanBeReleasedOnline() === false && W.ManagementCannotBeReleasedExtreme() === true, "your owner: no new one offered, no leavin' at the club's management");
  W.__own = ""; W.ChatRoomSendOwnershipRequest("Break"); W.ChatRoomSendOwnershipRequest("Accept");
  ok(W.__own === "", "no breakin' off, no takin' a new one");
  D.setRule(ME, "social.owner", { on: false });
  D.setRule(ME, "social.lovers", { on: true, set: { add: true, drop: true } });
  W.ChatRoomLovershipOption = "CanOfferBeginDating";
  W.__love = ""; W.ChatRoomSendLovershipRequest("Propose"); W.ChatRoomSendLovershipRequest("Break");
  ok(W.__love === "" && W.ChatRoomLovershipOptionIs("CanOfferBeginDating") === false && W.ManagementCanBreakUpLoverOnline() === false, "your lovers: no new ones, no breakin' up");
  D.setRule(ME, "social.lovers", { set: { add: false } });
  W.ChatRoomSendLovershipRequest("Propose");
  ok(W.__love === "Propose", "new ones let through, if it says");
  D.setRule(ME, "social.lovers", { on: false });
  D.setRule(ME, "social.subs", { on: true });
  W.ChatRoomOwnershipOption = "CanOfferStartTrial";
  W.__own = ""; W.ChatRoomSendOwnershipRequest("Propose"); W.ChatRoomSendOwnershipRequest("Release");
  ok(W.__own === "" && W.ChatRoomOwnershipOptionIs("CanOfferStartTrial") === false, "your subs: no new ones, no lettin' them go");
  D.setRule(ME, "social.subs", { on: false });

  // ---- activities, difficulty, maids, club slave, GGTS, names
  D.setRule(ME, "social.activities", { on: true, set: { self: false, others: true } });
  W.DialogMenuButtonBuild(P); const mine = W.DialogMenuButton.join(",");
  W.DialogMenuButtonBuild(W.ChatRoomCharacter[1]);
  ok(mine === "Activity,Remove,Use" && W.DialogMenuButton.join(",") === "Remove,Use", "no activities: on others, if it says (not on yourself)");
  D.setRule(ME, "social.activities", { on: false });
  D.setRule(ME, "social.difficulty", { on: true });
  W.__diff = 0; W.PreferenceDifficultyLevel = 1; W.PreferenceSubscreenDifficultyConfirm(); W.PreferenceDifficultyLevel = 3; W.PreferenceSubscreenDifficultyConfirm();
  ok(W.__diff === 1, "your difficulty: the same goes, a change doesn't");
  D.setRule(ME, "social.difficulty", { on: false });
  D.setRule(ME, "social.maid", { on: true }); D.setRule(ME, "social.slave", { on: true }); D.setRule(ME, "social.ggts", { on: true });
  W.__ggts = 0; W.AsylumGGTSClick();
  ok(W.LogValue("MaidsDisabled", "Maid") > 1000 && W.LogValue("Other", "Maid") === null && W.MainHallMaidsDisabledBegForMore() === false && W.ManagementCanBeClubSlave() === false && W.__ggts === 0,
    "no maid's rescue, no club slave work, no GGTS");
  D.setRule(ME, "social.maid", { on: false }); D.setRule(ME, "social.slave", { on: false }); D.setRule(ME, "social.ggts", { on: false });
  D.setRule(ME, "social.names", { on: true, set: { level: "names", emoticons: true } });
  W.ChatRoomCharacterViewDraw();
  ok(W.__drawnAt === 3 && W.ChatRoomHideIconState === 0, "names and icons hidden while the room's drawn, and the eye button left as it was");
  W.__emote = { Property: { Expression: "Afk" } }; W.CharacterLoadCanvas(P);
  ok(W.__canvas === null && W.__emote.Property.Expression === "Afk", "emoticons too, if it says (put back after)");
  W.__loads = 0; D.socialTick();
  ok(W.__loads === W.ChatRoomCharacter.length, "and everybody's drawn afresh when it changes");
  D.setRule(ME, "social.names", { on: false });

  // ---- time kept, money watched
  D.setRule(ME, "social.time", { on: true });
  D.socialTick();
  ok(/^Counted so far: 0 min\.$/.test(D.ruleStatus("social.time")), "time kept: counted, and shown on its page");
  D.setRule(ME, "social.money", { on: true });
  D.socialTick(); P.Money = 80; D.socialTick(); P.Money = 95; D.socialTick();
  const ml = D.st().ledger.filter((e) => /money/.test(e.what)).map((e) => e.what);
  ok(ml.length === 1 && ml[0] === "spent 20 money (80 left)", "money watched: what you spend, in your Ledger (not what you earn, unless it says)");
  D.setRule(ME, "social.money", { set: { earn: true } }); P.Money = 100; D.socialTick();
  ok(D.st().ledger.some((e) => e.what === "earned 5 money (100 now)"), "and what you earn, if it says");
  D.setRule(ME, "social.money", { on: false }); D.setRule(ME, "social.time", { on: false });
  D.socialTick();
  ok(D.memo("money.last") === undefined && D.memo("time.ms") === undefined, "off: forgotten");

  // ---- the game's settings, held
  const pinTo = { "settings.items": ["owner", () => P.AllowedInteractions, 5, 3], "settings.picking": ["on", () => P.OnlineSharedSettings.DisablePickingLocksOnSelf, true, false],
    "settings.alone": ["on", () => P.GameplaySettings.OfflineLockedRestrained, true, false], "settings.arousal": ["Inactive", () => P.ArousalSettings.Active, "Inactive", "Hybrid"],
    "settings.stutter": ["None", () => P.ArousalSettings.AffectStutter, "None", "All"], "settings.vibes": ["on", () => P.ArousalSettings.DisableAdvancedVibes, true, false],
    "settings.afk": ["off", () => P.OnlineSettings.EnableAfkTimer, false, true], "settings.body": ["off", () => P.OnlineSharedSettings.AllowFullWardrobeAccess, false, true],
    "settings.cosplay": ["on", () => P.OnlineSharedSettings.BlockBodyCosplay, true, false], "settings.sensdep": ["SensDepExtreme", () => P.GameplaySettings.SensDepChatLog, "SensDepExtreme", "Normal"],
    "settings.adjacent": ["on", () => P.ImmersionSettings.BlindAdjacent, true, false], "settings.muffle": ["on", () => P.ImmersionSettings.ChatRoomMuffle, true, false],
    "settings.relog": ["on", () => P.GameplaySettings.DisableAutoRemoveLogin, true, false], "settings.leashed": ["off", () => P.OnlineSharedSettings.AllowPlayerLeashing, false, true],
    "settings.rejoin": ["off", () => P.ImmersionSettings.ReturnToChatRoom, false, true], "settings.events": ["off", () => P.ImmersionSettings.StimulationEvents, false, true],
    "settings.tints": ["off", () => P.ImmersionSettings.AllowTints, false, true], "settings.blur": ["off", () => P.GraphicsSettings.AllowBlur, false, true],
    "settings.flip": ["off", () => P.GraphicsSettings.InvertRoom, false, true], "settings.timers": ["LockTimerLimitWeek", () => P.OnlineSharedSettings.LockTimerLimit, "LockTimerLimitWeek", "LockTimerLimitDefault"] };
  let allHeld = true, allBack = true;
  for (const [id, [to, get, v, before]] of Object.entries(pinTo)) {
    D.setRule(ME, id, { on: true, set: { to } }); D.pinTick();
    if (get() !== v) { allHeld = false; out("  not held: " + id); }
    D.setRule(ME, id, { on: false }); D.pinTick();
    if (get() !== before) { allBack = false; out("  not put back: " + id); }
  }
  ok(Object.keys(pinTo).length === 20 && allHeld, "all 20 settings are held where they're set");
  ok(allBack, "and each comes back to yours when it ends");
  ok(!Object.keys(D.st().rules).some((k) => /safeword/i.test(k)) && P.GameplaySettings.EnableSafeword === true, "(the game's safeword isn't one of them)");
  D.setRule(ME, "settings.arousal", { on: true, set: { to: "Inactive" } });
  p.queued.length = 0; D.pinTick();
  ok(p.queued.some(([k, d]) => /ArousalSettings/.test(k) && d.ArousalSettings.Active === "Inactive"), "held, it's saved to your account");
  p.local.length = 0; P.ArousalSettings.Active = "Manual"; D.pinTick();
  ok(P.ArousalSettings.Active === "Inactive" && p.local.some((h) => /put back/.test(h)), "changed, it goes back, and you're told");
  ok(D.memo("settings.arousal.was") === "Hybrid", "yours is remembered (across a relog too)");
  D.setRule(ME, "settings.arousal", { set: { back: false } });
  D.setRule(ME, "settings.arousal", { on: false }); D.pinTick();
  ok(P.ArousalSettings.Active === "Inactive" && D.memo("settings.arousal.was") === undefined, "with \u201cyours put back\u201d off, it stays where it was held");
  P.ArousalSettings.Active = "Hybrid";

  // ---- hands off your own Rule book
  D.setRule(ME, "settings.hands", { on: true, set: { when: "bound" } });
  ok(D.setRule(ME, "speech.banned", { on: true }) === null, "hands off: free, you may change your own Rule book");
  D.setRule(ME, "speech.banned", { on: false });
  P._bound = true;
  ok(D.handsOff() && D.setRule(ME, "speech.banned", { on: true }) === "yours" && D.setRule(OWNER, "speech.banned", { on: true }) === null, "bound, you can't; your owner can");
  ok(D.setLimit("speech.banned", "limited") === null, "your limits stay yours");
  D.setLimit("speech.banned", "open"); D.setRule(OWNER, "speech.banned", { on: false });
  const keepOwner = P.Ownership; P.Ownership = null; D.removeKey && D.removeKey(KEYH);
  const noOne = !D.handsOff();
  P.Ownership = keepOwner; D.addKey(KEYH);
  ok(noOne, "with no owner or keyholder to change things for you, it doesn't bite");
  D.setRule(OWNER, "settings.hands", { on: false });
  P._bound = false;

  // ---- the screens
  D.open("rules"); await wait(60);
  const R = W.document.getElementById("farmhand-deed").shadowRoot;
  ok(/Social/.test(R.textContent) && /Game settings/.test(R.textContent), "the Rule book has its Social and Game settings groups");
  D.closeWindow();
  D.open("rules"); await wait(60);
  const R2 = W.document.getElementById("farmhand-deed").shadowRoot;
  [...R2.querySelectorAll("h2")].find((h) => /Social/.test(h.textContent)).click(); await wait(60);
  [...R2.querySelectorAll("li")].find((li) => /Your profile/.test(li.textContent)).click(); await wait(60);
  const ta = R2.querySelector("textarea");
  ok(!!ta && Number(ta.getAttribute("maxlength")) === 4000, "the profile has a big box to write in");
  D.closeWindow();

  ok(p.local.length > 0 && p.local.every((h) => { const d = W.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
