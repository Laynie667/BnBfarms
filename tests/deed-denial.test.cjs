// THE FARMHAND'S DEED, Jan 2, 2027: the denial switch (Laynie: "denial switches keyholders can turn on and off, or that can
// be triggered from farm conditioning"). Here: the whispers read; a keyholder switches it on (for so long, or till it's
// switched off; on the edge, or ruined) and off; somebody who may not, can't; denied, the meter's held at the edge and
// nothin' goes through but a "make them come" from somebody who may lift it; the farm switches it on only for farm stock
// with the box left ticked, four hours at most, and never cuts a longer one short; it runs out on time; the safeword
// switches it off; whoever asks for the orders sees the switch too; and the pad on somebody's page flips it.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEY = 707, PEER = 720, BOT = 260239;

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], calls = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom"; w.CurrentTime = Date.now();
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { ID: 0, MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, Effect: [], IsPlayer: () => true, CanWalk: () => true, CanTalk: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(STRANGER, "Stranger"), C(KEY, "Keya"), C(PEER, "Peer"), C(BOT, "Farm Girl")];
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
  w.ActivityOrgasmPrepare = (c, ruin) => { calls.push("come" + (ruin ? " ruined" : "") + (c.Effect.includes("RuinOrgasms") ? " (ruin effect)" : "")); };
  w.LogAdd = () => {}; w.LogValue = () => 0; w.LogDelete = () => {};
  w.ReputationGet = () => 0;
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.ChatRoomSendChat = function () {};
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  return { w, sent, local, hid, to, calls, D: () => w.__deed };
}

(async () => {
  const P = page(); await wait(1300);
  const D = P.D();
  D.st().keys.push(KEY);
  const order = (from, o, data) => { D.resetGaps(); P.hid(from, "deedOrder", Object.assign({ o }, data || {})); };
  const said = (from) => (P.to(from, "deedOrderSaid").pop() || {});
  const peak = () => { P.calls.length = 0; P.w.Player.ArousalSettings.Progress = 100; P.w.ActivityOrgasmPrepare(P.w.Player); };
  const left = () => { const d = D.denial(); return d.until ? Math.round((d.until - D.now()) / 60000) : 0; };

  // the whispers
  const R = (t) => D.readWhisper(t) || {};
  ok(R("!deny").o === "deny" && R("!deny 2h").text === "2h" && R("!deny ruin 30m").text === "ruin 30m" && R("!denial on 1h").o === "deny", "!deny, !deny 2h, !deny ruin 30m, !denial on 1h: denial on");
  ok(R("!undeny").o === "undeny" && R("!denial off").o === "undeny" && R("!deny off").o === "undeny", "!undeny, !denial off, !deny off: denial off");

  // who may
  order(STRANGER, "deny"); await wait(30);
  ok(said(STRANGER).ok === false && !D.denied(), "somebody who isn't hers can't switch it on");
  order(KEY, "deny", { n: 30 }); await wait(30);
  ok(said(KEY).ok === true && D.denied() && left() === 30 && D.denial().by === KEY && D.denial().how === "edge", "her keyholder switches it on for half an hour, on the edge");
  ok(P.local.some((h) => /switches your denial on/.test(h) && /held on the edge/.test(h)), "she's told, in her own chat");

  // denied
  peak(); await wait(10);
  ok(!P.calls.length && P.w.Player.ArousalSettings.Progress === 95, "right at the top: held on the edge, no orgasm");
  order(KEY, "climax"); await wait(30);
  ok(said(KEY).ok === true && P.calls.some((c) => /^come/.test(c)), "her keyholder's \"make them come\" still goes through: it's theirs to give");
  peak(); await wait(10);
  ok(!P.calls.length, "...one at a time: the next is held again");
  D.setOrder(ME, "undeny", "owner");
  order(KEY, "climax"); await wait(30);
  ok(said(KEY).ok === false && /liftin' it isn't yours/.test(said(KEY).why), "somebody who may not switch it off can't make her come past it");
  order(KEY, "undeny"); await wait(30);
  ok(said(KEY).ok === false && D.denied(), "...nor switch it off");
  order(OWNER, "undeny"); await wait(30);
  ok(said(OWNER).ok === true && !D.denied(), "her owner switches it off");
  order(OWNER, "undeny"); await wait(30);
  ok(said(OWNER).ok === false && /isn't on/.test(said(OWNER).why), "off already: nothin' to switch");
  D.setOrder(ME, "undeny", "key");

  // ruined, and till it's switched off
  order(KEY, "deny", { text: "ruin" }); await wait(30);
  ok(D.denied() && D.denial().until === 0 && D.denial().how === "ruin", "!deny ruin: every one ruined, till it's switched off");
  peak(); await wait(10);
  ok(P.calls.some((c) => /ruin effect/.test(c)) && !P.w.Player.Effect.includes("RuinOrgasms"), "the orgasm comes, ruined (and the ruin's only for that one)");

  // the farm: not farm stock, it may not
  P.hid(BOT, "deedDeny", { on: true, mins: 60, why: "after a Deep session" }); await wait(30);
  ok(D.denial().by === KEY && D.denial().until === 0, "the farm can't touch it for somebody who isn't farm stock");
  order(KEY, "undeny"); await wait(30);
  P.hid(BOT, "deedDeny", { on: true, mins: 60 }); await wait(30);
  ok(!D.denied(), "...nor switch it on");
  P.hid(BOT, "deedWelcome", { stock: true, staff: [] }); await wait(30);
  P.hid(STRANGER, "deedDeny", { on: true, mins: 60 }); await wait(30);
  ok(!D.denied(), "only the farm girl's own account is listened to");
  P.hid(BOT, "deedDeny", { on: true, mins: 999, why: "after a No human left session" }); await wait(30);
  ok(D.denied() && D.denial().by === BOT && left() === 240 && /No human left/.test(D.denial().why), "farm stock: the farm's conditioning switches it on, four hours at most");
  ok(P.local.some((h) => /The farm switches your denial on/.test(h)), "...and she's told it was the farm");
  P.hid(BOT, "deedDeny", { on: true, mins: 30 }); await wait(30);
  ok(left() === 240, "a shorter one from the farm never cuts a longer one short");
  order(KEY, "undeny"); await wait(30);
  ok(!D.denied(), "her keyholder can switch the farm's off");
  order(KEY, "deny", { n: 0 }); await wait(30);
  P.hid(BOT, "deedDeny", { on: true, mins: 60 }); await wait(30);
  ok(D.denial().until === 0 && D.denial().by === KEY, "the farm over her keyholder's till-switched-off one: it stays as it is, still her keyholder's");
  order(KEY, "undeny"); await wait(30);
  D.setFarmMay(false);
  P.hid(BOT, "deedDeny", { on: true, mins: 60 }); await wait(30);
  ok(!D.denied() && D.farmMay() === false, "her box unticked: the farm's conditioning may not");
  D.setFarmMay(true);
  D.setOrder(ME, "deny", "owner");
  ok(D.farmMay(), "ticked again");
  P.hid(BOT, "deedDeny", { on: true, mins: 60 }); await wait(30);
  ok(D.denied(), "the farm's above her owner on the ladder: it still may when only her owner may");
  order(KEY, "undeny"); await wait(30);
  D.setOrder(ME, "deny", "key");

  // it runs out
  order(KEY, "deny", { n: 10 }); await wait(30);
  const d0 = D.denial(); d0.until = D.now() - 1000; D.st().memo.deny = JSON.stringify(d0);
  await wait(5500);
  ok(!D.denied() && P.local.some((h) => /Your denial's over/.test(h)), "when its time's up it switches itself off, and she's told");

  // the safeword
  order(KEY, "deny", { n: 0 }); await wait(30);
  D.safeword("deed"); await wait(30);
  ok(!D.denied() && P.local.some((h) => /Safeword: your denial's switched off/.test(h)), "her safeword switches it off");

  // whoever asks sees the switch, if it's theirs to flip
  order(KEY, "deny", { n: 60 }); await wait(30);
  D.resetGaps(); P.hid(KEY, "deedOrdersAsk", {}); await wait(30);
  const ans = P.to(KEY, "deedOrders").pop() || {};
  ok(ans.deny && ans.deny.on === true && ans.deny.by === KEY && ans.list.some((x) => x.id === "deny" && x.may) && ans.list.some((x) => x.id === "undeny" && x.may), "her keyholder asks for the orders: Denial on and off, and the switch as it is");
  P.hid(LOVER, "deedOrdersAsk", {}); await wait(30);
  ok(!(P.to(LOVER, "deedOrders").pop() || {}).deny, "somebody who can't flip it isn't shown it");
  order(KEY, "undeny"); await wait(30);

  // a farm Deed signed before Jan 2, 2027 that held her orgasms: on its next start the Deed lets that clause go, and the rule
  // goes back how it was before she signed
  const fid = "dfarmold1", K = (rule, set) => ({ k: "rule", rule, set, text: "", pi: [0], n: 1, win: 60, again: "stack" });
  D.st().deeds.mine[fid] = { id: fid, title: "B&B Farm · Deep", note: "", writer: BOT, signer: ME, clauses: [K("social.greet", { words: "Moo!" }), K("body.orgasm", { mode: "edge" })], puns: [], mins: 10080, end: "farm", hard: false,
    st: "signed", at: D.now(), signedAt: D.now(), until: D.now() + 86400000, endedAt: 0, how: "", seen: D.now(), told: true, pmap: [], was: { "body.orgasm": null } };
  D.st().rules["body.orgasm"] = { on: true, enforce: false, log: false, set: { mode: "edge" }, own: false, cond: {}, by: BOT, at: D.now(), pun: { ids: [], n: 1, win: 60, again: "stack" }, ct: fid };
  ok(D.holds("body.orgasm"), "(an old farm Deed holdin' her on the edge)");
  D.cleanDeeds();
  const od = D.dealOf(fid);
  ok(!D.holds("body.orgasm") && od && od.st === "signed" && od.clauses[1].k === "text" && /let this clause go/.test(od.clauses[1].text) && od.clauses[0].rule === "social.greet", "the next start: the orgasm clause is let go (a line sayin' so), the rest of the Deed holds as it was");

  // the pad, on somebody's page
  P.hid(PEER, "deedHi", { ver: "0.34.0" });
  D.askOrders(PEER);
  const list = [{ id: "deny", label: "Denial on", may: true, min: "key" }, { id: "undeny", label: "Denial off", may: true, min: "key" }];
  P.hid(PEER, "deedOrders", { list, set: false, deny: { on: true, until: D.now() + 45 * 60000, how: "edge", by: 0 } });
  D.openFrom(PEER); await wait(150);
  const Rt = P.w.document.getElementById("farmhand-deed").shadowRoot;
  const btn = (t) => [...Rt.querySelectorAll("button")].find((b) => b.textContent.trim() === t);
  ok(/Denial: on, on the edge, 45 min left/.test(Rt.textContent) && btn("Switch it on again") && btn("Switch it off"), "the pad shows their switch: on, on the edge, 45 minutes left");
  P.sent.length = 0; btn("Switch it off").click(); await wait(30);
  ok((P.to(PEER, "deedOrder").pop() || {}).o === "undeny", "one tap: switched off");
  P.hid(PEER, "deedOrders", { list, set: false, deny: { on: false, until: 0, how: "edge", by: 0 } }); await wait(50);
  const rt2 = P.w.document.getElementById("farmhand-deed").shadowRoot;
  const b2 = (t) => [...rt2.querySelectorAll("button")].find((b) => b.textContent.trim() === t);
  ok(/Denial: off/.test(rt2.textContent) && b2("Switch denial on"), "off: the pad says so");
  const sel = rt2.querySelector("select[aria-label='Denial for how long']"), ruin = [...rt2.querySelectorAll("label")].find((l) => /ruin them/.test(l.textContent));
  sel.value = "180"; sel.dispatchEvent(new P.w.Event("change", { bubbles: true })); await wait(30);
  const box = ruin.querySelector("input"); box.checked = true; box.dispatchEvent(new P.w.Event("change", { bubbles: true })); await wait(30);
  P.sent.length = 0; b2("Switch denial on").click(); await wait(30);
  const s = P.to(PEER, "deedOrder").pop() || {};
  ok(s.o === "deny" && s.n === 180 && s.text === "ruin", "three hours, ruined: sent as one order");
  D.closeWindow();

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
