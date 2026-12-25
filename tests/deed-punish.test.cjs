// THE FARMHAND'S DEED, STAGE 3, BATCH 5a (Dec 25): punishments. Made once (gear taken from what's worn or named, a
// rule forced on, lines to write), brought by a broken rule (so many breaks in so many minutes; again while runnin':
// longer, over, or nothin'), given and lifted by hand with the "Punish you" say-so; gear put back if it comes off
// (restin' when it's fought), off again after only if it wasn't on before; a forced rule put back as it was; lines
// keep you quiet till they're written; the safeword ends them (in hardcore: the talkin' ones, and the game's own
// safeword the gear ones too); somebody else's Deed asks.
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEYH = 709, PEER = 720;
const KNOWN = { ItemMouth: ["BallGag", "ClothGag"], ItemArms: ["LeatherArmbinder"] };

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body><textarea id='InputChat'></textarea></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", Nickname: "", ID: 0, ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [], FriendList: [], BlackList: [], GhostList: [], IsPlayer: () => true, Appearance: [], AssetFamily: "Female3DCG",
    GetLoversNumbers() { return [LOVER]; }, GetBlindLevel() { return 0; }, IsRestrained() { return false; }, CanTalk() { return true; } };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, ID: mn, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(STRANGER, "Daisy"), C(KEYH, "Keys"), C(PEER, "Peer")];
  w.ChatRoomData = { Name: "Barn", Admin: [] };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {};
  w.ServerPlayerIsInChatRoom = () => true;
  // the game's gear, pretended
  w.AssetGroup = [{ Name: "ItemMouth", Category: "Item", Description: "Mouth" }, { Name: "ItemArms", Category: "Item", Description: "Arms" }, { Name: "Cloth", Category: "Appearance", Description: "Clothes" }];
  w.AssetGet = (fam, g, n) => ((KNOWN[g] || []).includes(n) ? { Name: n, Group: { Name: g } } : null);
  const A = (g, n) => ({ Name: n, Description: n === "BallGag" ? "Ball Gag" : n, Group: { Name: g } });
  w.InventoryGet = (c, g) => (c === w.Player ? w.Player.Appearance.find((i) => i.Asset.Group.Name === g) || null : null);
  w.InventoryRemove = (c, g) => { w.Player.Appearance = w.Player.Appearance.filter((i) => i.Asset.Group.Name !== g); };
  w.InventoryWear = (c, n, g, color, diff, mn, craft) => { w.InventoryRemove(c, g); const it = { Asset: A(g, n), Color: color ?? "Default", Difficulty: diff ?? 0, Property: {} }; if (craft) it.Craft = craft; w.Player.Appearance.push(it); w.__wore = (w.__wore || 0) + 1; return it; };
  w.InventoryDoesItemAllowLock = (it) => it.Asset.Name !== "ClothGag";
  w.InventoryLock = (c, it, lock, by) => { it.Property = Object.assign({}, it.Property, { LockedBy: lock, LockMemberNumber: by && by.MemberNumber || -1 }); it.Property.Effect = [...(it.Property.Effect || []), "Lock"]; };
  w.InventoryUnlock = (c, it) => { if (it.Property) { delete it.Property.LockedBy; delete it.Property.LockMemberNumber; if (it.Property.Effect) it.Property.Effect = it.Property.Effect.filter((e) => e !== "Lock"); } };
  w.CharacterRefresh = () => { w.__refresh = (w.__refresh || 0) + 1; };
  w.ChatRoomCharacterUpdate = () => { w.__pushed = (w.__pushed || 0) + 1; };
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const last = (mn, type) => { const l = to(mn, type); return l[l.length - 1]; };
  return { w, sent, local, hid, last, D: () => w.__deed };
}

(async () => {
  const p = page(); await wait(1300);
  const D = p.D(), P = p.w.Player, W = p.w;
  W.ServerInfo({ Time: Date.now() });
  ok(D.addKey(KEYH).ok, "a keyholder");
  const chats = () => p.sent.filter(([e, d]) => e === "ChatRoomChat" && (d.Type === "Chat" || d.Type === "Whisper" || d.Type === "Emote"));
  const say = (type, text) => { const d = W.ChatRoomGenerateChatRoomChatMessage(type, text); W.ServerSend("ChatRoomChat", d); };
  const mouth = () => W.InventoryGet(P, "ItemMouth");
  const run = (id) => D.punRunning().find((r) => r.id === id);

  // ---- makin' them
  ok(D.makePun(ME, { kind: "item", group: "ItemMouth", from: "worn" }).why === "empty", "gear from what's worn: nothin' there, nothin' made");
  P.Appearance.push({ Asset: { Name: "BallGag", Description: "Ball Gag", Group: { Name: "ItemMouth" } }, Color: ["#FF0000"], Difficulty: 4,
    Property: { TypeRecord: { typed: 1 }, LockedBy: "MetalPadlock", LockMemberNumber: 700, Effect: ["GagHeavy", "Lock"] }, Craft: { Name: "Hana's Red Gag", MemberNumber: 700 } });
  const g = D.makePun(OWNER, { kind: "item", name: "Gagged", group: "ItemMouth", from: "worn", lock: "MetalPadlock", mins: 30, tell: true });
  const gd = D.punDefs().find((d) => d.id === g.id);
  ok(!g.why && gd && gd.item.asset === "BallGag" && gd.item.name === "Hana's Red Gag" && gd.item.color[0] === "#FF0000" && gd.item.difficulty === 4,
    "your owner makes one from the gag you've on: what it is, its colour, its craft");
  ok(gd && !("LockedBy" in gd.item.property) && !("LockMemberNumber" in gd.item.property) && gd.item.property.Effect.join() === "GagHeavy" && gd.item.property.TypeRecord.typed === 1,
    "taken down without its lock (its own settings kept)");
  P.Appearance = [];
  ok(D.makePun(OWNER, { kind: "item", group: "ItemMouth", from: "named", asset: "Nope" }).why === "unknown", "a thing the game doesn't know in that slot: refused");
  const arms = D.makePun(OWNER, { kind: "item", name: "Armbinder", group: "ItemArms", from: "named", asset: "LeatherArmbinder", mins: 0 });
  ok(!arms.why, "one named by its game name");
  ok(D.makePun(STRANGER, { kind: "lines", text: "x" }).why === "nosay", "a stranger can't make them");
  D.setLimit("speech.doll", "never");
  ok(D.makePun(OWNER, { kind: "rule", rule: "speech.doll" }).why === "never", "not a rule that's one of your limits");
  D.setLimit("speech.doll", "open");
  const doll = D.makePun(OWNER, { kind: "rule", name: "Doll talk", rule: "speech.doll", mins: 20 });
  const lines = D.makePun(OWNER, { kind: "lines", name: "Lines", text: "I will mind my manners on the farm.", count: 3, quiet: true, mins: 0 });
  ok(!doll.why && !lines.why && D.punDefs().length === 4, "a rule forced on, and lines to write");
  ok(D.st().ledger.some((e) => e.k === "pun" && /made the punishment/.test(e.what)), "it's kept in your Ledger");

  // ---- what breakin' a rule brings (the "Punish you" say-so)
  const cfg = { ids: [g.id], n: 2, win: 5, again: "stack" };
  ok(D.setRule(STRANGER, "speech.banned", { pun: cfg }) === "nosay", "a stranger can't say what breakin' a rule brings");
  D.setSay(ME, "punish", "key");
  ok(D.setRule(KEYH, "speech.banned", { pun: cfg }) === null && D.ruleState("speech.banned").pun.n === 2, "with the say-so to punish you, a keyholder says what breakin' it brings");
  ok(D.setRule(KEYH, "speech.banned", { on: true }) !== null, "but can't put the rule on without the Rule book say-so");
  D.setRule(OWNER, "speech.banned", { on: true, enforce: true, log: false, set: { words: ["moo"] } });
  ok(D.ruleState("speech.banned").pun.ids[0] === g.id, "the rule's own change leaves that be");
  D.setSay(ME, "punish", "owner");

  // ---- broken: so many times brings it
  p.local.length = 0; p.sent.length = 0;
  say("Chat", "moo");
  ok(!mouth() && D.st().breaks["speech.banned"].length === 1, "broken once: counted (logged or not), nothin' yet");
  say("Chat", "moo moo");
  const r1 = run(g.id);
  ok(r1 && mouth() && mouth().Asset.Name === "BallGag" && mouth().Property.LockedBy === "MetalPadlock" && mouth().Craft.Name === "Hana's Red Gag", "broken twice: the gag goes on you, locked");
  ok(r1 && r1.why === "speech.banned" && r1.until > Date.now() + 29 * 60000, "for half an hour, for breakin' that rule");
  ok(p.local.some((h) => /You broke/.test(h) && /Gagged/.test(h)) && p.sent.some(([e, d]) => e === "ChatRoomChat" && d.Type === "Action" && /is punished: Gagged/.test(JSON.stringify(d))), "you're told, and so's the room (it says to)");
  ok(W.__pushed > 0, "the change is sent to the room");
  const u1 = r1.until;
  say("Chat", "moo"); say("Chat", "moo");
  ok(run(g.id).until >= u1 + 29 * 60000, "broken again while it runs: it gets longer");
  D.setRule(OWNER, "speech.banned", { pun: { ...cfg, again: "restart" } });
  say("Chat", "moo"); say("Chat", "moo");
  ok(Math.abs(run(g.id).until - (Date.now() + 30 * 60000)) < 5000, "or starts over, if it says");
  D.setRule(OWNER, "speech.banned", { pun: { ...cfg, again: "ignore" } });
  const u2 = run(g.id).until; say("Chat", "moo"); say("Chat", "moo");
  ok(run(g.id).until === u2, "or nothin' more");
  D.setRule(OWNER, "speech.banned", { on: false });

  // ---- held on
  p.local.length = 0;
  W.InventoryRemove(P, "ItemMouth");
  await wait(1300); D.punTick();
  ok(mouth() && mouth().Asset.Name === "BallGag" && mouth().Property.LockedBy === "MetalPadlock" && p.local.some((h) => /goes back on/.test(h)), "taken off: it goes back on, locked");
  W.InventoryUnlock(P, mouth());
  await wait(1300); D.punTick();
  ok(mouth().Property.LockedBy === "MetalPadlock", "unlocked: locked again");
  mouth().Property.LockedBy = "ExclusivePadlock";
  await wait(1300); D.punTick();
  ok(mouth().Property.LockedBy === "ExclusivePadlock", "somebody else's lock on it is left be");
  // somethin' else takes it straight off every time it's put back
  const realWear = W.InventoryWear;
  W.InventoryWear = (c, n, g, ...r) => { const it = realWear(c, n, g, ...r); W.InventoryRemove(c, g); return it; };
  W.InventoryRemove(P, "ItemMouth");
  for (let i = 0; i < 6; i++) { await wait(1250); D.punTick(); }
  W.InventoryWear = realWear;
  ok(p.local.some((h) => /couldn't hold, and rests a minute/.test(h)), "fought over and over: it rests a minute");
  ok(D.liftPun(STRANGER, g.id) === "nosay", "a stranger can't lift it");
  W.InventoryWear(P, "BallGag", "ItemMouth"); W.InventoryLock(P, mouth(), "MetalPadlock", P);
  ok(D.liftPun(OWNER, g.id) === null && !run(g.id), "your owner lifts it");
  ok(p.local.some((h) => /Mistress.*lifted your punishment/.test(h)) && p.sent.some(([, d]) => /lifts Hana's punishment: Gagged/.test(JSON.stringify(d))), "you're told who, and so's the room");
  ok(!mouth(), "and the gag comes off (it wasn't on before)");
  // on already: left on after, only our lock off
  W.InventoryWear(P, "LeatherArmbinder", "ItemArms");
  D.setRule(OWNER, "speech.banned", { on: false });
  const al = D.makePun(OWNER, { kind: "item", name: "Binder", group: "ItemArms", from: "worn", lock: "IntricatePadlock", mins: 5 });
  ok(D.givePun(OWNER, al.id) === null && W.InventoryGet(P, "ItemArms").Property.LockedBy === "IntricatePadlock", "given by hand: what you had on is locked");
  D.liftPun(OWNER, al.id);
  ok(W.InventoryGet(P, "ItemArms") && !W.InventoryGet(P, "ItemArms").Property.LockedBy, "lifted: it stays (it was yours already), only the lock comes off");
  W.InventoryRemove(P, "ItemArms");
  // a thing that won't take a lock isn't fought over
  const cg = D.makePun(OWNER, { kind: "item", name: "Cloth", group: "ItemMouth", from: "named", asset: "ClothGag", lock: "MetalPadlock", mins: 5 });
  W.__pushed = 0;
  D.givePun(OWNER, cg.id); const pushed = W.__pushed;
  for (let i = 0; i < 3; i++) { await wait(1250); D.punTick(); }
  ok(mouth() && mouth().Asset.Name === "ClothGag" && W.__pushed === pushed, "a thing that can't be locked goes on unlocked, and isn't fought over");
  D.liftPun(OWNER, cg.id);
  // time's up
  D.givePun(OWNER, arms.id);
  ok(run(arms.id) && run(arms.id).until === 0 && W.InventoryGet(P, "ItemArms"), "till it's lifted: no end time");
  D.givePun(OWNER, g.id);
  D.st().running.find((r) => r.id === g.id).until = Date.now() - 1000;
  p.local.length = 0; D.punTick();
  ok(!run(g.id) && !mouth() && p.local.some((h) => /is over/.test(h)), "time's up: over, and off");
  D.liftPun(OWNER, arms.id);

  // ---- a rule forced on
  ok(!D.holds("speech.doll"), "doll talk's off you");
  D.givePun(OWNER, doll.id);
  ok(D.holds("speech.doll") && D.enforced("speech.doll"), "forced on, and enforced");
  D.st().rules["speech.doll"].on = false; D.punTick();
  ok(D.holds("speech.doll"), "switched off: it's put back on");
  D.liftPun(OWNER, doll.id);
  ok(!D.holds("speech.doll"), "lifted: put back as it was (off)");
  D.setRule(OWNER, "speech.doll", { on: true, enforce: false });
  D.givePun(OWNER, doll.id);
  ok(D.enforced("speech.doll"), "on but not enforced: enforced while it runs");
  D.liftPun(OWNER, doll.id);
  ok(D.holds("speech.doll") && !D.enforced("speech.doll"), "and back as it was after");
  D.setRule(OWNER, "speech.doll", { on: false });

  // ---- lines
  D.givePun(OWNER, lines.id);
  p.sent.length = 0; p.local.length = 0;
  say("Chat", "hello"); say("Whisper", "psst");
  ok(chats().length === 1 && chats()[0][1].Type === "Whisper" && p.local.some((h) => /lines to write first \(3 left\)/.test(h)), "lines owed: nothin' out loud (whispers go)");
  ok(D.writeLine("I will mind my manners") === "wrong", "the wrong line doesn't count");
  ok(D.writeLine("i will mind my manners on the farm") === "ok" && D.writeLine("I will mind my manners on the farm.") === "ok", "the line counts (caps and stops don't matter)");
  ok(D.writeLine("I will mind my manners on the farm.") === "done" && !D.owedLines(), "all written: it's over");
  say("Chat", "hello");
  ok(chats().some(([, d]) => d.Type === "Chat" && d.Content === "hello"), "and you talk again");

  // ---- the safeword
  D.givePun(OWNER, g.id); D.givePun(OWNER, doll.id); D.givePun(OWNER, lines.id);
  p.local.length = 0;
  W.ChatRoomSafewordRevert();
  ok(!D.punRunning().length && !mouth() && !D.holds("speech.doll") && p.local.some((h) => /Safeword: your punishments are over/.test(h)), "outside hardcore, your safeword ends every one");
  ok(D.lock(3).ok, "hardcore");
  D.givePun(KEYH, g.id); D.givePun(KEYH, doll.id); D.givePun(KEYH, lines.id);
  const ooc = D.makePun(KEYH, { kind: "rule", name: "No OOC", rule: "speech.ooc", mins: 10 });
  ok(!ooc.why && D.givePun(KEYH, ooc.id) === null && D.holds("speech.ooc"), "a keyholder punishes you in hardcore");
  ok(D.givePun(ME, g.id) === "locked", "in hardcore it's not yours to give");
  D.safeword("deed");
  ok(!D.owedLines() && !run(ooc.id) && run(g.id) && run(doll.id) && mouth(), "your safeword in hardcore: the lines and the talkin' ones end, the rest stay");
  W.ChatRoomSafewordRelease();
  ok(!run(g.id) && run(doll.id), "the game's own safeword ends the gear ones too");
  D.unlock(OWNER, "test");
  W.ChatRoomSafewordRevert();
  ok(!D.punRunning().length, "and out of hardcore, the rest");

  // ---- somebody else's Deed asks
  p.hid(STRANGER, "deedPunAsk", {});
  ok(p.last(STRANGER, "deedPunNo") && p.last(STRANGER, "deedPunNo").why === "view", "a stranger can't see them");
  p.hid(OWNER, "deedPunAsk", {});
  const v = p.last(OWNER, "deedPun");
  ok(v && v.defs.length >= 4 && v.may === true, "your owner sees them, and may punish you");
  p.hid(LOVER, "deedPunAsk", {});
  ok(p.last(LOVER, "deedPun") && p.last(LOVER, "deedPun").may === false, "a lover may see them, not punish you");
  p.hid(LOVER, "deedPunDo", { op: "give", id: g.id });
  ok(!run(g.id) && p.last(LOVER, "deedPunNo").why === "nosay", "and a lover's ask is refused");
  p.hid(OWNER, "deedPunDo", { op: "give", id: g.id });
  ok(run(g.id) && mouth(), "your owner's Deed gives it from theirs");
  p.hid(OWNER, "deedPunDo", { op: "lift", id: g.id });
  ok(!run(g.id), "and lifts it");
  W.InventoryWear(P, "ClothGag", "ItemMouth");
  p.hid(OWNER, "deedPunDo", { op: "make", def: { kind: "item", name: "Their cloth", group: "ItemMouth", from: "worn", mins: 5 } });
  ok(D.punDefs().some((d) => d.name === "Their cloth" && d.item.asset === "ClothGag"), "they make one from what you're wearin'");
  W.InventoryRemove(P, "ItemMouth");
  // theirs, from yours
  p.hid(PEER, "deedPun", { defs: [{ id: "pabc", kind: "lines", name: "L", text: "x", count: 2 }], running: [], may: true });
  ok(!D.theirPun(PEER), "an answer you didn't ask for is ignored");
  D.askPun(PEER);
  ok(p.last(PEER, "deedPunAsk"), "you ask to see theirs");
  p.hid(PEER, "deedPun", { defs: [{ id: "pabc", kind: "lines", name: "L", text: "x", count: 2 }, { id: "BAD", kind: "lines", text: "y" }, { id: "pdef", kind: "item", group: "ItemMouth", item: { asset: "<b>" } }],
    running: [{ id: "pabc", kind: "lines", name: "L", text: "x", count: 2, done: 1, start: 1, until: 0 }], may: true });
  const t = D.theirPun(PEER);
  ok(t && t.defs.length === 1 && t.running.length === 1 && t.may, "their answer, checked: only proper punishments");
  D.askPunDo(PEER, "give", { id: "pabc" });
  ok(p.last(PEER, "deedPunDo") && p.last(PEER, "deedPunDo").op === "give", "you give one of theirs");

  // ---- droppin' one
  ok(D.dropPun(OWNER, g.id) === null && !D.punDefs().some((d) => d.id === g.id), "dropped");
  ok(!D.ruleState("speech.banned").pun.ids.includes(g.id), "and taken off every rule that brought it");

  // ---- the screens
  D.givePun(OWNER, lines.id);
  D.open("punish"); await wait(80);
  const R = W.document.getElementById("farmhand-deed").shadowRoot;
  ok(/Runnin' now/.test(R.textContent) && /Punishments made/.test(R.textContent) && /Make one/.test(R.textContent), "the Punishments page: what's runnin', what's made, make one");
  ok(/Your lines/.test(R.textContent) && !!R.querySelector("input[aria-label='Your line']"), "and the box to write your lines in");
  const box = R.querySelector("input[aria-label='Your line']");
  box.value = "I will mind my manners on the farm."; box.dispatchEvent(new W.Event("input", { bubbles: true })); await wait(60);
  [...R.querySelectorAll("button")].find((b) => b.textContent === "Write it").click(); await wait(80);
  ok(D.owedLines() && D.owedLines().done === 1, "written in the box: one counted");
  D.liftPun(OWNER, lines.id);
  D.closeWindow();
  D.open("rules"); await wait(60);
  const R2 = W.document.getElementById("farmhand-deed").shadowRoot;
  // (Speech is open as the Rule book opens)
  [...R2.querySelectorAll("li")].find((li) => /Forbidden words/i.test(li.textContent)).click(); await wait(80);
  ok(/When it's broken/.test(R2.textContent) && /After how many breaks/.test(R2.textContent), "a rule's page says what breakin' it brings");
  D.closeWindow();

  ok(p.local.length > 0 && p.local.every((h) => { const d = W.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
