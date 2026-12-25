// THE FARMHAND'S DEED, STAGE 3, BATCH 3 (Dec 24): the items, locks and room rules. Freein', tyin' up, remotes, keys,
// pickin' locks, lockin' and the wardrobe, each on yourself and on others; only your own gear; no makin' rooms, only
// these rooms, no leavin' (bein' moved still works), come when called, the room admin screen, admin while bound,
// hand over admin, and always carry a suitcase.
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana), with the game's item menu and room
// functions cut down to what the rules touch.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, FRIEND = 703, STRANGER = 705, KEYH = 709;
const ALL = ["Remove", "Struggle", "Dismount", "Escape", "Remote", "Unlock", "PickLock", "Lock", "Use"];

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], screens = [], joins = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ID: 0, ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [FRIEND], BlackList: [],
    IsPlayer: () => true, Appearance: [], Inventory: ["mine"], _blind: false, _bound: false, FocusGroup: { Name: "ItemArms" },
    CanChangeClothesOn() { return true; }, IsBlind() { return this._blind; }, IsRestrained() { return this._bound; }, CanTalk() { return true; } };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, ID: mn, Appearance: [], Inventory: ["theirs"], IsPlayer: () => false, FocusGroup: { Name: "ItemArms" } });
  const owner = C(OWNER, "Mistress"), stranger = C(STRANGER, "Stranger");
  w.ChatRoomCharacter = [w.Player, owner, C(LOVER, "Lov"), C(FRIEND, "Fren"), stranger, C(KEYH, "Keys")];
  w.ChatRoomData = { Name: "Barn", Private: false, Admin: [ME] };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {}; w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {}; w.ServerSendBeepMessage = function () {};
  // the item menu (Dialog.js): its buttons, its grid's checks, the items worn
  w.DialogMenuButton = [];
  w.DialogMenuButtonBuild = function () { w.DialogMenuButton = ALL.slice(); };
  w.DialogMenuMapping = { items: { clickStatusCallbacks: {} } };
  w.__worn = { Asset: { Name: "Rope", Difficulty: 3 }, Property: {} };
  w.InventoryGet = function (c, g) { return g === "ItemMisc" ? w.__misc || null : w.__worn; };
  w.ReputationCharacterGet = function (c, k) { return c.MemberNumber === ME ? 10 : c.MemberNumber === OWNER ? 80 : 0; };
  w.DialogInventoryBuild = function (c) { w.__grid = c.Inventory.slice(); };
  w.CharacterAppearanceLoadCharacter = function () {};
  // rooms
  w.ChatAdminMode = "create";
  w.CommonSetScreen = function (m, s) { screens.push(m + "/" + s); return Promise.resolve(); };
  w.ChatSearchJoin = function (n) { joins.push(n); };
  w.ChatRoomCanLeave = function () { return true; };
  w.ChatRoomAttemptLeave = function () { w.__left = true; };
  w.ChatRoomMenuButtonVisualState = function () { return { state: "Default" }; };
  w.ChatAdminCanEdit = function () { return true; };
  w.ChatRoomAdminAction = function (a) { w.__admin = a; };
  w.ChatRoomClearAllElements = function () {};
  w.ChatRoomGetSettings = function (r) { return { Name: r.Name, Admin: r.Admin.slice(), Limit: 10 }; };
  w.ChatRoomPlayerIsAdmin = function () { return w.ChatRoomData.Admin.includes(ME); };
  w.ServerPlayerIsInChatRoom = function () { return w.CurrentScreen === "ChatRoom"; };
  w.ChatRoomLeave = function () { w.CurrentScreen = "ChatSearch"; };
  w.ChatSearchStart = async function () { w.CurrentScreen = "ChatSearch"; };
  w.ServerRoomJoin = async function (r) { joins.push("moved:" + r); return {}; };
  w.ReputationGet = function () { return 5; };
  w.KidnapLeagueOnlineBountyStart = function () { w.__suitcase = (w.__suitcase || 0) + 1; };
  w.eval(deedSrc);
  return { w, sent, local, screens, joins, owner, stranger, D: () => w.__deed };
}

(async () => {
  const p = page(); await wait(1300);
  const D = p.D(), P = p.w.Player, W = p.w;
  W.ServerInfo({ Time: Date.now() });
  ok(D.addKey(KEYH).ok, "a keyholder");
  const menu = (c) => { W.DialogMenuButtonBuild(c); return W.DialogMenuButton.join(","); };
  const grid = (c, item, worn) => Object.values(W.DialogMenuMapping.items.clickStatusCallbacks).map((f) => f(c, item, worn)).find((x) => x) || null;

  // ---- freein'
  ok(menu(P) === ALL.join(","), "nothin' on: every button's there");
  D.setRule(ME, "items.free", { on: true });
  ok(menu(P) === "Remote,Unlock,PickLock,Lock,Use" && menu(p.owner) === ALL.join(","), "freein': no Remove, Struggle, Dismount or Escape on yourself; others aren't touched");
  D.setRule(ME, "items.free", { set: { easy: true } });
  W.__worn = { Asset: { Name: "Plushie", Difficulty: 0 }, Property: {} };
  ok(menu(P) === ALL.join(","), "low-difficulty things still come off, if it says so");
  W.__worn = { Asset: { Name: "Rope", Difficulty: 3 }, Property: {} };
  ok(menu(P) === "Remote,Unlock,PickLock,Lock,Use", "but not rope");
  D.setRule(ME, "items.free", { set: { others: true, easy: false } });
  ok(menu(p.owner) === "Remote,Unlock,PickLock,Lock,Use", "and freein' others too");
  D.setRule(ME, "items.free", { set: { swap: true } });
  ok(/swappin/.test(grid(P, { Asset: { Name: "Chains" } }, W.__worn)) && grid(P, { Asset: { Name: "Rope" } }, W.__worn) === null, "no swappin': another thing for what you wear, no; the same, yes");
  D.setRule(ME, "items.free", { on: false });

  // ---- tyin'
  D.setRule(ME, "items.tie", { on: true });
  ok(/tyin' yourself/.test(grid(P, { Asset: { Name: "Rope" } }, null)) && grid(p.owner, { Asset: { Name: "Rope" } }, null) === null, "tyin' up: not yourself, others yes");
  D.setRule(ME, "items.tie", { set: { self: false, others: true, dom: true } });
  ok(grid(P, { Asset: { Name: "Rope" } }, null) === null && /tyin' them/.test(grid(p.owner, { Asset: { Name: "Rope" } }, null)) && grid(p.stranger, { Asset: { Name: "Rope" } }, null) === null,
    "on others: only not those more dominant than you");
  D.setRule(ME, "items.tie", { set: { dom: false } });
  ok(/tyin' them/.test(grid(p.stranger, { Asset: { Name: "Rope" } }, null)), "or nobody at all");
  D.setRule(ME, "items.tie", { on: false });

  // ---- remotes, keys, picks, locks
  for (const [id, gone] of [["items.remote", "Remote"], ["items.keys", "Unlock"], ["items.pick", "PickLock"], ["items.lock", "Lock"]]) {
    D.setRule(ME, id, { on: true });
    const m = menu(P).split(",");
    ok(!m.includes(gone) && m.length === ALL.length - 1 && menu(p.owner) === ALL.join(","), id.split(".")[1] + ": the " + gone + " button goes, on yourself only");
    D.setRule(ME, id, { set: { self: false, others: true } });
    ok(menu(P) === ALL.join(",") && !menu(p.owner).split(",").includes(gone), "  and on others only, if it says so");
    D.setRule(ME, id, { on: false });
  }

  // ---- wardrobe, only your own gear
  D.setRule(ME, "items.wardrobe", { on: true });
  ok(P.CanChangeClothesOn(P) === false && P.CanChangeClothesOn(p.owner) === true, "wardrobe: you can't change your own clothes, theirs you can");
  D.setRule(ME, "items.wardrobe", { set: { others: true } });
  ok(P.CanChangeClothesOn(p.owner) === false, "and theirs too, if it says so");
  D.setRule(ME, "items.wardrobe", { on: false });
  D.setRule(ME, "items.own", { on: true });
  W.DialogInventoryBuild(p.owner);
  ok(W.__grid.length === 0 && p.owner.Inventory.length === 1, "only your own gear: on others, what's theirs isn't offered (and their things aren't touched)");
  W.DialogInventoryBuild(P);
  ok(W.__grid.length === 1, "on yourself, all yours");
  D.setRule(ME, "items.own", { on: false });

  // ---- makin' rooms, only these rooms
  D.setRule(ME, "rooms.make", { on: true });
  p.local.length = 0;
  await W.CommonSetScreen("Online", "ChatAdmin");
  ok(p.screens.length === 0 && p.local.some((h) => /can't make a room/.test(h)), "no makin' rooms: the room-makin' screen doesn't open");
  W.ChatAdminMode = "edit";
  await W.CommonSetScreen("Online", "ChatAdmin");
  ok(p.screens.length === 1, "changin' a room you run still works");
  D.setRule(ME, "rooms.make", { on: false });
  D.setRule(ME, "rooms.only", { on: true, set: { names: [] } });
  W.ChatSearchJoin("Anywhere");
  ok(p.joins.includes("Anywhere"), "only these rooms, with none listed: not in force");
  D.setRule(ME, "rooms.only", { set: { names: ["B&B Farm", "Barn"] } });
  p.joins.length = 0;
  W.ChatSearchJoin("Dungeon"); W.ChatSearchJoin("b&b farm");
  ok(p.joins.join(",") === "b&b farm", "only the rooms listed (any case)");
  D.setRule(ME, "rooms.only", { on: false });

  // ---- no leavin'
  D.setRule(ME, "rooms.stay", { on: true, set: { while: "always" } });
  W.__left = false;
  ok(W.ChatRoomCanLeave() === false, "no leavin': the game's exit says no");
  W.ChatRoomAttemptLeave();
  ok(W.__left === false, "and a leave command doesn't take you");
  ok(typeof W.ChatRoomLeave === "function", "(bein' moved, a kick, a leash or the game's safeword never ask: they still take you)");
  D.setRule(ME, "rooms.stay", { set: { while: "key" } });
  ok(W.ChatRoomCanLeave() === false, "while a keyholder or higher's in the room");
  const keep = W.ChatRoomCharacter;
  W.ChatRoomCharacter = keep.filter((c) => c.MemberNumber !== OWNER && c.MemberNumber !== KEYH);
  ok(W.ChatRoomCanLeave() === true, "with them gone, you may go");
  W.ChatRoomCharacter = keep;
  D.setRule(ME, "rooms.stay", { enforce: false });
  W.__left = false; W.ChatRoomAttemptLeave();
  ok(W.ChatRoomCanLeave() === true && W.__left === true && D.st().ledger.some((e) => e.k === "broke"), "only logged: you go, and it's written down");
  D.setRule(ME, "rooms.stay", { on: false });
  W.ServerSend("x", {}); // (keep the page busy)

  // ---- come when called
  D.setRule(ME, "rooms.summon", { on: true, set: { rank: "owner", members: [FRIEND], words: "Come to me", secs: 5 } });
  p.local.length = 0; p.joins.length = 0;
  W.ServerAccountBeep({ MemberNumber: STRANGER, BeepType: "", Message: "summon", ChatRoomName: "Dungeon", ChatRoomSpace: "" });
  W.ServerAccountBeep({ MemberNumber: OWNER, BeepType: "", Message: "hello pet", ChatRoomName: "Den", ChatRoomSpace: "" });
  W.ServerAccountBeep({ MemberNumber: OWNER, BeepType: "", Message: "summon" });
  ok(!p.local.some((h) => /calls you/.test(h)), "not a stranger, not without the words, not without their room");
  W.ServerAccountBeep({ MemberNumber: OWNER, BeepType: "", Message: "Come to me, pet", ChatRoomName: "Den", ChatRoomSpace: "" });
  ok(p.local.some((h) => /calls you to \u201cDen\u201d/.test(h) && /5 seconds/.test(h)), "your owner calls with the words and her room: you're told");
  await wait(5400);
  ok(p.joins.includes("moved:Den"), "and taken there");
  W.CurrentScreen = "ChatRoom"; W.ChatRoomData = { Name: "Barn", Private: false, Admin: [ME] };
  D.setRule(ME, "rooms.summon", { on: false });

  // ---- the admin screen, admin while bound, hand over admin, the suitcase
  D.setRule(ME, "rooms.adminScreen", { on: true });
  ok(W.ChatRoomMenuButtonVisualState("RoomAdmin").state === "Default", "the room admin screen: open while you can see");
  P._blind = true;
  ok(W.ChatRoomMenuButtonVisualState("RoomAdmin").state === "Blocked" && W.ChatRoomMenuButtonVisualState("Exit").state === "Default", "closed while you're blind (nothin' else touched)");
  P._blind = false;
  D.setRule(ME, "rooms.adminScreen", { on: false });
  D.setRule(ME, "rooms.bound", { on: true });
  ok(W.ChatAdminCanEdit() === true, "admin while bound: free, you may");
  P._bound = true;
  W.__admin = null; W.ChatRoomAdminAction("Kick"); const k = W.__admin; W.__admin = null; W.ChatRoomAdminAction("MoveRight");
  ok(W.ChatAdminCanEdit() === false && k === "Kick" && W.__admin === null, "bound: kick and ban, nothin' else");
  P._bound = false;
  D.setRule(ME, "rooms.bound", { on: false });
  D.setRule(ME, "rooms.handover", { on: true, set: { rank: "key" } });
  p.sent.length = 0;
  D.roomTick();
  const promos = p.sent.filter(([e, d]) => e === "ChatRoomAdmin" && d.Action === "Promote").map(([, d]) => d.MemberNumber).sort();
  ok(promos.join(",") === [OWNER, KEYH].sort().join(","), "hand over admin: your owner and keyholders are given it");
  D.roomTick();
  ok(p.sent.filter(([e]) => e === "ChatRoomAdmin").length === 2, "once each");
  D.setRule(ME, "rooms.handover", { set: { drop: true } });
  W.ChatRoomData.Admin = [ME, OWNER];
  p.sent.length = 0; D.roomTick();
  const up = p.sent.find(([e, d]) => e === "ChatRoomAdmin" && d.Action === "Update");
  ok(up && up[1].Room.Admin.join(",") === String(OWNER) && up[1].Room.Limit === "10" && up[1].Room.Name === "Barn", "and you give yours up after, when it says (the room's own settings, without you)");
  D.setRule(ME, "rooms.handover", { on: false });
  D.setRule(ME, "rooms.suitcase", { on: true });
  D.roomTick();
  W.__misc = { Asset: { Name: "BountySuitcase" } }; D.roomTick();
  ok(W.__suitcase === 1, "always carry a suitcase: given one when the slot's empty, not when it's full");
  D.setRule(ME, "rooms.suitcase", { on: false });

  // ---- the screens
  D.open("rules"); await wait(60);
  const R = W.document.getElementById("farmhand-deed").shadowRoot;
  ok(/Items and locks/.test(R.textContent) && /Rooms/.test(R.textContent), "the Rule book has its Items and Rooms groups");
  D.closeWindow();

  ok(p.local.length > 0 && p.local.every((h) => { const d = W.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
